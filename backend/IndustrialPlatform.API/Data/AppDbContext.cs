using Microsoft.EntityFrameworkCore;
using IndustrialPlatform.API.Models;

namespace IndustrialPlatform.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<ProductionLine> ProductionLines => Set<ProductionLine>();
    public DbSet<Machine> Machines => Set<Machine>();
    public DbSet<Operator> Operators => Set<Operator>();
    public DbSet<Shift> Shifts => Set<Shift>();
    public DbSet<ProductionOrder> ProductionOrders => Set<ProductionOrder>();
    public DbSet<DowntimeEvent> DowntimeEvents => Set<DowntimeEvent>();
    public DbSet<OeeRecord> OeeRecords => Set<OeeRecord>();
    public DbSet<Alert> Alerts => Set<Alert>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Machine>()
            .HasIndex(m => new { m.ProductionLineId, m.Code });

        mb.Entity<ProductionOrder>()
            .HasIndex(o => o.OrderNumber)
            .IsUnique();

        mb.Entity<DowntimeEvent>()
            .HasIndex(d => new { d.MachineId, d.StartedAt });

        mb.Entity<OeeRecord>()
            .HasIndex(r => new { r.MachineId, r.Date, r.Shift });

        mb.Entity<Alert>().HasIndex(a => new { a.MachineId, a.CreatedAt });
    }
}
