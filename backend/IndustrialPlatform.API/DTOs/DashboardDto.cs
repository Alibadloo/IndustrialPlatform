namespace IndustrialPlatform.API.DTOs;

public class DashboardDto
{
    public int TotalMachines { get; set; }
    public int RunningMachines { get; set; }
    public int FaultMachines { get; set; }
    public int IdleMachines { get; set; }
    public int MaintenanceMachines { get; set; }
    public int ActiveOrders { get; set; }
    public int PendingOrders { get; set; }
    public int CompletedToday { get; set; }
    public double AverageOee { get; set; }
    public int TotalPartsToday { get; set; }
    public int TotalDowntimeMinutes { get; set; }
    public int ActiveOperators { get; set; }
    public List<MachineDto> TopMachines { get; set; } = new();
    public List<OeeDto> OeeTrend { get; set; } = new();
}

public class OeeDto
{
    public int MachineId { get; set; }
    public string MachineName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Shift { get; set; } = string.Empty;
    public double Availability { get; set; }
    public double Performance { get; set; }
    public double Quality { get; set; }
    public double Oee { get; set; }
    public double DowntimeMinutes { get; set; }
    public int TotalParts { get; set; }
    public int GoodParts { get; set; }
}

public class DowntimeReportDto
{
    public int MachineId { get; set; }
    public string MachineName { get; set; } = string.Empty;
    public int EventId { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
    public DateTime? EndedAt { get; set; }
    public double? DurationMinutes { get; set; }
    public bool IsActive => !EndedAt.HasValue;
}
