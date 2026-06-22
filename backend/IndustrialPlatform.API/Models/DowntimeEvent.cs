namespace IndustrialPlatform.API.Models;

public enum DowntimeReason
{
    Breakdown, PlannedMaintenance, SetupChangeover,
    NoParts, NoOperator, QualityIssue, PowerFailure, Other
}

public class DowntimeEvent
{
    public int Id { get; set; }
    public int MachineId { get; set; }
    public Machine Machine { get; set; } = null!;
    public DowntimeReason Reason { get; set; } = DowntimeReason.Other;
    public string Notes { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? EndedAt { get; set; }

    public double? DurationMinutes => EndedAt.HasValue
        ? (EndedAt.Value - StartedAt).TotalMinutes
        : null;
}
