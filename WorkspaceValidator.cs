using System.Globalization;
using System.Text.Json;

internal static class WorkspaceValidator
{
    private static readonly string[] Collections = ["units", "audits", "findings", "actions"];
    private static readonly string[] RiskLevels = ["Kritisch", "Hoch", "Mittel", "Niedrig"];
    private static readonly string[] AuditStatuses = ["Geplant", "In Durchführung", "In Review", "Abgeschlossen"];
    private static readonly string[] FindingStatuses = ["Offen", "In Bearbeitung", "Abgeschlossen"];
    private static readonly string[] ActionStatuses = ["Offen", "In Bearbeitung", "Zu verifizieren", "Abgeschlossen"];

    public static string? Validate(JsonElement workspace)
    {
        if (workspace.ValueKind != JsonValueKind.Object)
        {
            return "Der Arbeitsstand muss ein JSON-Objekt sein.";
        }

        var knownIds = new Dictionary<string, HashSet<string>>(StringComparer.Ordinal);
        foreach (var collection in Collections)
        {
            if (!workspace.TryGetProperty(collection, out var items) || items.ValueKind != JsonValueKind.Array)
            {
                return $"Die Sammlung „{collection}“ fehlt oder ist ungültig.";
            }

            var ids = new HashSet<string>(StringComparer.Ordinal);
            knownIds.Add(collection, ids);
            foreach (var item in items.EnumerateArray())
            {
                if (item.ValueKind != JsonValueKind.Object)
                {
                    return $"Jeder Eintrag in „{collection}“ muss ein JSON-Objekt sein.";
                }

                var id = ReadText(item, "id");
                if (string.IsNullOrWhiteSpace(id) || id.Length > 100)
                {
                    return $"Jeder Eintrag in „{collection}“ benötigt eine gültige Kennung.";
                }

                if (!ids.Add(id))
                {
                    return $"In „{collection}“ kommt die Kennung „{id}“ mehrfach vor.";
                }

                var error = CheckText(item, "title", 180)
                    ?? CheckText(item, "owner", 120)
                    ?? (collection switch
                    {
                        "units" => ValidateUnit(item),
                        "audits" => ValidateAudit(item, knownIds["units"]),
                        "findings" => ValidateFinding(item, knownIds["audits"]),
                        _ => ValidateAction(item, knownIds["findings"])
                    });

                if (error is not null)
                {
                    return $"Eintrag „{id}“ in „{collection}“: {error}";
                }
            }
        }

        return null;
    }

    private static string? ValidateUnit(JsonElement item) =>
        CheckText(item, "organization", 120)
        ?? CheckText(item, "category", 100)
        ?? CheckChoice(item, "risk", RiskLevels)
        ?? CheckDate(item, "lastAudit", optional: true)
        ?? CheckInteger(item, "cycle", 1, 120)
        ?? CheckText(item, "description", 4000, optional: true);

    private static string? ValidateAudit(JsonElement item, HashSet<string> unitIds) =>
        CheckReference(item, "unitId", unitIds, optional: true)
        ?? CheckText(item, "organization", 120)
        ?? CheckText(item, "framework", 120)
        ?? CheckChoice(item, "status", AuditStatuses)
        ?? CheckDate(item, "start")
        ?? CheckDate(item, "due")
        ?? (string.CompareOrdinal(ReadText(item, "start"), ReadText(item, "due")) > 0
            ? "Das geplante Ende liegt vor dem Beginn."
            : null)
        ?? CheckText(item, "scope", 4000, optional: true)
        ?? CheckText(item, "objectives", 4000, optional: true)
        ?? CheckText(item, "notes", 4000, optional: true);

    private static string? ValidateFinding(JsonElement item, HashSet<string> auditIds) =>
        CheckReference(item, "auditId", auditIds)
        ?? CheckChoice(item, "severity", RiskLevels)
        ?? CheckChoice(item, "status", FindingStatuses)
        ?? CheckDate(item, "due")
        ?? CheckText(item, "reference", 180, optional: true)
        ?? CheckText(item, "description", 4000)
        ?? CheckText(item, "evidence", 4000, optional: true)
        ?? CheckText(item, "recommendation", 4000, optional: true);

    private static string? ValidateAction(JsonElement item, HashSet<string> findingIds) =>
        CheckReference(item, "findingId", findingIds)
        ?? CheckChoice(item, "status", ActionStatuses)
        ?? CheckDate(item, "due")
        ?? CheckInteger(item, "progress", 0, 100)
        ?? CheckText(item, "description", 4000, optional: true);

    private static string? CheckReference(JsonElement item, string name, HashSet<string> targets, bool optional = false)
    {
        var error = CheckText(item, name, 100, optional);
        if (error is not null)
        {
            return error;
        }

        var id = ReadText(item, name);
        return (optional && string.IsNullOrEmpty(id)) || (id is not null && targets.Contains(id))
            ? null
            : $"Die Zuordnung „{name}“ verweist auf keinen vorhandenen Eintrag.";
    }

    private static string? CheckText(JsonElement item, string name, int maxLength, bool optional = false)
    {
        if (optional && !item.TryGetProperty(name, out _))
        {
            return null;
        }

        var value = ReadText(item, name);
        return value is not null && value.Length <= maxLength && (optional || !string.IsNullOrWhiteSpace(value))
            ? null
            : $"Das Textfeld „{name}“ fehlt oder ist ungültig.";
    }

    private static string? CheckChoice(JsonElement item, string name, string[] values) =>
        values.Contains(ReadText(item, name), StringComparer.Ordinal)
            ? null
            : $"Das Auswahlfeld „{name}“ ist ungültig.";

    private static string? CheckDate(JsonElement item, string name, bool optional = false)
    {
        if (optional && (!item.TryGetProperty(name, out _) || ReadText(item, name) == string.Empty))
        {
            return null;
        }

        return DateOnly.TryParseExact(ReadText(item, name), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date)
            && date.Year is >= 1900 and <= 2200
            ? null
            : $"Das Feld „{name}“ benötigt ein gültiges Datum im Format JJJJ-MM-TT.";
    }

    private static string? CheckInteger(JsonElement item, string name, int minimum, int maximum) =>
        item.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.Number
            && field.TryGetInt32(out var value) && value >= minimum && value <= maximum
            ? null
            : $"Das Feld „{name}“ benötigt eine ganze Zahl zwischen {minimum} und {maximum}.";

    private static string? ReadText(JsonElement item, string name) =>
        item.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
}
