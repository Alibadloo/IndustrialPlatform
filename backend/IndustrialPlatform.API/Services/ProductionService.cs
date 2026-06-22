using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Models;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Services;

public class ProductionService
{
    private readonly AppDbContext _db;
    private static int _orderCounter = 1000;

    public ProductionService(AppDbContext db) => _db = db;

    public async Task<List<ProductionOrderDto>> GetAllAsync()
    {
        return await _db.ProductionOrders
            .Include(o => o.ProductionLine)
            .Include(o => o.Machine)
            .Include(o => o.Operator)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => ToDto(o))
            .ToListAsync();
    }

    public async Task<ProductionOrderDto?> GetByIdAsync(int id)
    {
        var o = await _db.ProductionOrders
            .Include(o => o.ProductionLine)
            .Include(o => o.Machine)
            .Include(o => o.Operator)
            .FirstOrDefaultAsync(o => o.Id == id);
        return o == null ? null : ToDto(o);
    }

    public async Task<ProductionOrderDto> CreateAsync(CreateOrderDto dto)
    {
        var order = new ProductionOrder
        {
            OrderNumber = $"WO-{Interlocked.Increment(ref _orderCounter):D5}",
            ProductName = dto.ProductName,
            ProductCode = dto.ProductCode,
            TargetQuantity = dto.TargetQuantity,
            ProductionLineId = dto.ProductionLineId,
            MachineId = dto.MachineId,
            OperatorId = dto.OperatorId,
            Status = OrderStatus.Pending
        };
        _db.ProductionOrders.Add(order);
        await _db.SaveChangesAsync();
        return await GetByIdAsync(order.Id) ?? ToDto(order);
    }

    public async Task<ProductionOrderDto?> StartAsync(int id, StartOrderDto dto)
    {
        var order = await _db.ProductionOrders.FindAsync(id);
        if (order == null || order.Status == OrderStatus.Completed) return null;

        if (dto.MachineId.HasValue) order.MachineId = dto.MachineId;
        if (dto.OperatorId.HasValue) order.OperatorId = dto.OperatorId;
        order.Status = OrderStatus.InProgress;
        order.StartedAt ??= DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<ProductionOrderDto?> PauseAsync(int id)
    {
        var order = await _db.ProductionOrders.FindAsync(id);
        if (order == null || order.Status != OrderStatus.InProgress) return null;
        order.Status = OrderStatus.Paused;
        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<ProductionOrderDto?> CompleteAsync(int id)
    {
        var order = await _db.ProductionOrders.FindAsync(id);
        if (order == null) return null;
        order.Status = OrderStatus.Completed;
        order.CompletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<ProductionOrderDto?> UpdateProgressAsync(int id, int produced, int good)
    {
        var order = await _db.ProductionOrders.FindAsync(id);
        if (order == null) return null;
        order.ProducedQuantity = produced;
        order.GoodQuantity = good;
        order.DefectQuantity = produced - good;
        if (produced >= order.TargetQuantity)
        {
            order.Status = OrderStatus.Completed;
            order.CompletedAt = DateTime.UtcNow;
        }
        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    private static ProductionOrderDto ToDto(ProductionOrder o) => new()
    {
        Id = o.Id,
        OrderNumber = o.OrderNumber,
        ProductName = o.ProductName,
        ProductCode = o.ProductCode,
        TargetQuantity = o.TargetQuantity,
        ProducedQuantity = o.ProducedQuantity,
        GoodQuantity = o.GoodQuantity,
        DefectQuantity = o.DefectQuantity,
        Status = o.Status.ToString(),
        CreatedAt = o.CreatedAt,
        StartedAt = o.StartedAt,
        CompletedAt = o.CompletedAt,
        ProductionLineId = o.ProductionLineId,
        ProductionLineName = o.ProductionLine?.Name ?? "",
        MachineId = o.MachineId,
        MachineName = o.Machine?.Name,
        OperatorId = o.OperatorId,
        OperatorName = o.Operator?.FullName
    };
}
