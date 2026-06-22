namespace IndustrialPlatform.API.Models;

public enum MachineStatus { Running, Idle, Fault, Maintenance, Offline }
public enum MachineType { CNC, Press, Lathe, Conveyor, Robot, Welding, Assembly, Packaging, Other }

public class Machine
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public MachineType Type { get; set; } = MachineType.Other;
    public MachineStatus Status { get; set; } = MachineStatus.Offline;
    public int ProductionLineId { get; set; }
    public ProductionLine ProductionLine { get; set; } = null!;

    // Live metrics (updated by PLC simulator)
    public double? CurrentSpeed { get; set; }       // units/hour
    public double? Temperature { get; set; }         // °C
    public double? Vibration { get; set; }           // mm/s
    public int TotalPartsToday { get; set; } = 0;
    public int GoodPartsToday { get; set; } = 0;
    public double IdealCycleTime { get; set; } = 30; // seconds per part
    public DateTime? LastUpdated { get; set; }

    public ICollection<DowntimeEvent> DowntimeEvents { get; set; } = new List<DowntimeEvent>();
    public ICollection<ProductionOrder> Orders { get; set; } = new List<ProductionOrder>();
}
