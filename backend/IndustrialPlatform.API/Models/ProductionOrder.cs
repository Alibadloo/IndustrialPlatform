namespace IndustrialPlatform.API.Models;

public enum OrderStatus { Pending, InProgress, Paused, Completed, Cancelled }

public class ProductionOrder
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public int TargetQuantity { get; set; }
    public int ProducedQuantity { get; set; } = 0;
    public int GoodQuantity { get; set; } = 0;
    public int DefectQuantity { get; set; } = 0;
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }

    public int ProductionLineId { get; set; }
    public ProductionLine ProductionLine { get; set; } = null!;
    public int? MachineId { get; set; }
    public Machine? Machine { get; set; }
    public int? OperatorId { get; set; }
    public Operator? Operator { get; set; }
}
