namespace IndustrialPlatform.API.Models;

public enum AlertSeverity { Info, Warning, Critical }
public enum AlertType { MachineFault, HighTemperature, LowOEE, LongDowntime, ProductionBehindTarget, QualityAlert }

public class Alert
{
    public int Id { get; set; }
    public int MachineId { get; set; }
    public Machine Machine { get; set; } = null!;
    public AlertType Type { get; set; }
    public AlertSeverity Severity { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsAcknowledged { get; set; } = false;
    public DateTime? AcknowledgedAt { get; set; }
}
