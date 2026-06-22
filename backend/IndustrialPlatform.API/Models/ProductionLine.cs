namespace IndustrialPlatform.API.Models;

public class ProductionLine
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Machine> Machines { get; set; } = new List<Machine>();
    public ICollection<ProductionOrder> Orders { get; set; } = new List<ProductionOrder>();
}
