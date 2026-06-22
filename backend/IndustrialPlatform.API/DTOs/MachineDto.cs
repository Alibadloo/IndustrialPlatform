using IndustrialPlatform.API.Models;

namespace IndustrialPlatform.API.DTOs;

public class MachineDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int ProductionLineId { get; set; }
    public string ProductionLineName { get; set; } = string.Empty;
    public double? CurrentSpeed { get; set; }
    public double? Temperature { get; set; }
    public double? Vibration { get; set; }
    public int TotalPartsToday { get; set; }
    public int GoodPartsToday { get; set; }
    public double IdealCycleTime { get; set; }
    public DateTime? LastUpdated { get; set; }
    public double? OeeToday { get; set; }
}

public class MachineStatusUpdate
{
    public int MachineId { get; set; }
    public string MachineName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public double? CurrentSpeed { get; set; }
    public double? Temperature { get; set; }
    public double? Vibration { get; set; }
    public int TotalPartsToday { get; set; }
    public int GoodPartsToday { get; set; }
    public double OeeToday { get; set; }
    public DateTime Timestamp { get; set; }
}

public class CreateMachineDto
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public MachineType Type { get; set; } = MachineType.Other;
    public int ProductionLineId { get; set; }
    public double IdealCycleTime { get; set; } = 30;
}

public class CreateDowntimeDto
{
    public int MachineId { get; set; }
    public DowntimeReason Reason { get; set; }
    public string Notes { get; set; } = string.Empty;
}
