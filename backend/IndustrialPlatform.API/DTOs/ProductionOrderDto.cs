using IndustrialPlatform.API.Models;

namespace IndustrialPlatform.API.DTOs;

public class ProductionOrderDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public int TargetQuantity { get; set; }
    public int ProducedQuantity { get; set; }
    public int GoodQuantity { get; set; }
    public int DefectQuantity { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public int ProductionLineId { get; set; }
    public string ProductionLineName { get; set; } = string.Empty;
    public int? MachineId { get; set; }
    public string? MachineName { get; set; }
    public int? OperatorId { get; set; }
    public string? OperatorName { get; set; }
    public double ProgressPercent => TargetQuantity > 0 ? Math.Round((double)ProducedQuantity / TargetQuantity * 100, 1) : 0;
}

public class CreateOrderDto
{
    public string ProductName { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public int TargetQuantity { get; set; }
    public int ProductionLineId { get; set; }
    public int? MachineId { get; set; }
    public int? OperatorId { get; set; }
}

public class StartOrderDto
{
    public int? MachineId { get; set; }
    public int? OperatorId { get; set; }
}
