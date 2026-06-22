namespace IndustrialPlatform.API.Models;

public enum OperatorRole { Operator, Supervisor, Technician, QualityInspector, Maintenance }

public class Operator
{
    public int Id { get; set; }
    public string EmployeeId { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public OperatorRole Role { get; set; } = OperatorRole.Operator;
    public string Department { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Shift> Shifts { get; set; } = new List<Shift>();
    public ICollection<ProductionOrder> Orders { get; set; } = new List<ProductionOrder>();
}
