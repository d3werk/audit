using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.Net.Http.Headers;

internal sealed class WorkspaceStore(string directory)
{
    private readonly string workspacePath = Path.Combine(directory, "workspace.json");
    private readonly SemaphoreSlim accessLock = new(1, 1);

    public async Task<byte[]?> ReadAsync(CancellationToken cancellationToken)
    {
        await accessLock.WaitAsync(cancellationToken);
        try
        {
            return await ReadFileAsync(cancellationToken);
        }
        finally
        {
            accessLock.Release();
        }
    }

    public static EntityTagHeaderValue GetETag(byte[]? data)
    {
        return data is null
            ? new EntityTagHeaderValue("\"empty\"")
            : new EntityTagHeaderValue($"\"{Convert.ToHexString(SHA256.HashData(data))}\"");
    }

    public async Task<EntityTagHeaderValue?> SaveAsync(
        JsonElement workspace,
        IList<EntityTagHeaderValue>? preconditions,
        CancellationToken cancellationToken)
    {
        var data = JsonSerializer.SerializeToUtf8Bytes(workspace);
        await accessLock.WaitAsync(cancellationToken);
        var temporaryPath = Path.Combine(directory, $"workspace-{Guid.NewGuid():N}.tmp");
        try
        {
            if (preconditions is not null)
            {
                var current = await ReadFileAsync(cancellationToken);
                var currentVersion = GetETag(current);
                if (!preconditions.Any(condition => condition.Equals(EntityTagHeaderValue.Any)
                    ? current is not null
                    : condition.Compare(currentVersion, useStrongComparison: true)))
                {
                    return null;
                }
            }

            Directory.CreateDirectory(directory);
            await using (var output = new FileStream(temporaryPath, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                await output.WriteAsync(data, cancellationToken);
            }
            cancellationToken.ThrowIfCancellationRequested();
            File.Move(temporaryPath, workspacePath, overwrite: true);
            return GetETag(data);
        }
        finally
        {
            try
            {
                if (File.Exists(temporaryPath))
                {
                    File.Delete(temporaryPath);
                }
            }
            finally
            {
                accessLock.Release();
            }
        }
    }

    private async Task<byte[]?> ReadFileAsync(CancellationToken cancellationToken)
    {
        try
        {
            return await File.ReadAllBytesAsync(workspacePath, cancellationToken);
        }
        catch (FileNotFoundException)
        {
            return null;
        }
        catch (DirectoryNotFoundException)
        {
            return null;
        }
    }
}
