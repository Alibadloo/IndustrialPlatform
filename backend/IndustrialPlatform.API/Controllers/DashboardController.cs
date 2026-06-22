using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Models;
using IndustrialPlatform.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly OeeService _oeeService;

    public DashboardController(AppDbContext db, OeeService oeeService)
    {
        _db = db;
        _oeeService = oeeService;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var machines = await _db.Machines.ToListAsync();
        var orders = await _db.ProductionOrders.ToListAsync();
        var today = DateTime.UtcNow.Date;

        var downtimeToday = await _db.DowntimeEvents
            .Where(d => d.StartedAt >= today)
            .ToListAsync();

        double totalDowntime = downtimeToday
            .Sum(d => d.EndedAt.HasValue ? (d.EndedAt.Value - d.StartedAt).TotalMinutes : (DateTime.UtcNow - d.StartedAt).TotalMinutes);

        int activeOps = await _db.Shifts
            .Where(s => s.StartTime <= DateTime.UtcNow && s.EndTime >= DateTime.UtcNow)
            .Select(s => s.OperatorId).Distinct().CountAsync();

        var topMachines = await _db.Machines
            .Include(m => m.ProductionLine)
            .OrderByDescending(m => m.TotalPartsToday)
            .Take(5)
            .Select(m => new MachineDto
            {
                Id = m.Id, Name = m.Name, Code = m.Code,
                Type = m.Type.ToString(), Status = m.Status.ToString(),
                ProductionLineId = m.ProductionLineId,
                ProductionLineName = m.ProductionLine.Name,
                CurrentSpeed = m.CurrentSpeed, Temperature = m.Temperature,
                TotalPartsToday = m.TotalPartsToday, GoodPartsToday = m.GoodPartsToday,
                IdealCycleTime = m.IdealCycleTime, LastUpdated = m.LastUpdated
            })
            .ToListAsync();

        double avgOee = machines.Any(m => m.TotalPartsToday > 0)
            ? machines.Where(m => m.TotalPartsToday > 0)
                .Average(m => m.GoodPartsToday > 0 ? (double)m.GoodPartsToday / m.TotalPartsToday : 0)
            : 0;

        return Ok(new DashboardDto
        {
            TotalMachines = machines.Count,
            RunningMachines = machines.Count(m => m.Status == MachineStatus.Running),
            FaultMachines = machines.Count(m => m.Status == MachineStatus.Fault),
            IdleMachines = machines.Count(m => m.Status == MachineStatus.Idle),
            MaintenanceMachines = machines.Count(m => m.Status == MachineStatus.Maintenance),
            ActiveOrders = orders.Count(o => o.Status == OrderStatus.InProgress),
            PendingOrders = orders.Count(o => o.Status == OrderStatus.Pending),
            CompletedToday = orders.Count(o => o.Status == OrderStatus.Completed && o.CompletedAt >= today),
            AverageOee = Math.Round(avgOee * 100, 1),
            TotalPartsToday = machines.Sum(m => m.TotalPartsToday),
            TotalDowntimeMinutes = (int)totalDowntime,
            ActiveOperators = activeOps,
            TopMachines = topMachines
        });
    }

    [HttpGet("oee")]
    public async Task<IActionResult> GetOeeTrend([FromQuery] int? machineId, [FromQuery] int days = 7)
    {
        var from = DateTime.UtcNow.Date.AddDays(-days);
        var query = _db.OeeRecords.Include(r => r.Machine).Where(r => r.Date >= from);
        if (machineId.HasValue) query = query.Where(r => r.MachineId == machineId.Value);

        var records = await query
            .OrderBy(r => r.Date).ThenBy(r => r.Shift)
            .Select(r => new OeeDto
            {
                MachineId = r.MachineId, MachineName = r.Machine.Name,
                Date = r.Date, Shift = r.Shift.ToString(),
                Availability = r.Availability, Performance = r.Performance,
                Quality = r.Quality, Oee = r.Oee,
                DowntimeMinutes = r.DowntimeMinutes, TotalParts = r.TotalParts, GoodParts = r.GoodParts
            })
            .ToListAsync();
        return Ok(records);
    }

    [HttpGet("downtime")]
    public async Task<IActionResult> GetDowntimeReport([FromQuery] int days = 7)
    {
        var from = DateTime.UtcNow.AddDays(-days);
        var events = await _db.DowntimeEvents
            .Include(d => d.Machine)
            .Where(d => d.StartedAt >= from)
            .OrderByDescending(d => d.StartedAt)
            .Select(d => new DowntimeReportDto
            {
                MachineId = d.MachineId, MachineName = d.Machine.Name,
                EventId = d.Id, Reason = d.Reason.ToString(), Notes = d.Notes,
                StartedAt = d.StartedAt, EndedAt = d.EndedAt, DurationMinutes = d.DurationMinutes
            })
            .ToListAsync();
        return Ok(events);
    }
}
