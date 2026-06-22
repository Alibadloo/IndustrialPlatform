namespace IndustrialPlatform.API.Models;

public enum ShiftType { Morning, Afternoon, Night }

public class Shift
{
    public int Id { get; set; }
    public ShiftType Type { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public int OperatorId { get; set; }
    public Operator Operator { get; set; } = null!;
    public int? MachineId { get; set; }
    public Machine? Machine { get; set; }
    public string Notes { get; set; } = string.Empty;
}
