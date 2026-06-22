namespace IndustrialPlatform.API.Models;

public class OeeRecord
{
    public int Id { get; set; }
    public int MachineId { get; set; }
    public Machine Machine { get; set; } = null!;
    public DateTime Date { get; set; }
    public ShiftType Shift { get; set; }

    // OEE components (0.0 – 1.0)
    public double Availability { get; set; }
    public double Performance { get; set; }
    public double Quality { get; set; }
    public double Oee { get; set; }

    // Raw data used in calculation
    public double PlannedMinutes { get; set; }
    public double DowntimeMinutes { get; set; }
    public int TotalParts { get; set; }
    public int GoodParts { get; set; }
    public double IdealCycleTime { get; set; }
}
