using System.Text.Json;
using Microsoft.Net.Http.Headers;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddProblemDetails();
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 2 * 1024 * 1024);

var dataDirectory = Path.GetFullPath(
    builder.Configuration["Audit:DataDirectory"] ?? "App_Data",
    builder.Environment.ContentRootPath);
builder.Services.AddSingleton(new WorkspaceStore(dataDirectory));

var app = builder.Build();
app.UseExceptionHandler();
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "no-referrer";
    await next(context);
});
app.UseDefaultFiles();
app.UseStaticFiles();

var api = app.MapGroup("/api");
api.MapGet("/workspace", async (HttpResponse response, WorkspaceStore store, CancellationToken cancellationToken) =>
{
    response.Headers.CacheControl = "no-store";
    var data = await store.ReadAsync(cancellationToken);
    response.GetTypedHeaders().ETag = WorkspaceStore.GetETag(data);
    return data is null ? Results.NoContent() : Results.Bytes(data, "application/json");
});

api.MapPut("/workspace", async (
    HttpRequest request,
    HttpResponse response,
    WorkspaceStore store,
    CancellationToken cancellationToken) =>
{
    if (!request.HasJsonContentType())
    {
        return Results.Problem("Der Arbeitsstand muss als JSON gesendet werden.", statusCode: 415);
    }

    JsonElement workspace;
    try
    {
        workspace = await request.ReadFromJsonAsync<JsonElement>(cancellationToken);
    }
    catch (JsonException)
    {
        return Results.BadRequest(new { error = "Der Arbeitsstand enthält ungültiges JSON." });
    }

    var error = WorkspaceValidator.Validate(workspace);
    if (error is not null)
    {
        return Results.BadRequest(new { error });
    }

    IList<EntityTagHeaderValue>? preconditions = null;
    if (request.Headers.ContainsKey(HeaderNames.IfMatch) &&
        (!EntityTagHeaderValue.TryParseStrictList(request.Headers.IfMatch, out preconditions) ||
            preconditions.Count == 0))
    {
        return Results.BadRequest(new { error = "If-Match enthält keine gültige Versionskennung." });
    }

    var version = await store.SaveAsync(workspace, preconditions, cancellationToken);
    if (version is null)
    {
        return Results.Problem("Der Arbeitsstand wurde inzwischen geändert.", statusCode: 412);
    }

    response.Headers.CacheControl = "no-store";
    response.GetTypedHeaders().ETag = version;
    return Results.NoContent();
});

app.Run();
