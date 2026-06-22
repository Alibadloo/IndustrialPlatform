namespace IndustrialPlatform.API.DTOs;

public class AlertDto
{
    public int Id { get; set; }
    public int MachineId { get; set; }
    public string MachineName { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Severity { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public bool IsAcknowledged { get; set; }
    public DateTime? AcknowledgedAt { get; set; }
}
