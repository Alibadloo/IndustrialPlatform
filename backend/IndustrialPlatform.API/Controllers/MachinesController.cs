using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MachinesController : ControllerBase
{
    private readonly AppDbContext _db;

    public MachinesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var machines = await _db.Machines
            .Include(m => m.ProductionLine)
            .OrderBy(m => m.ProductionLineId).ThenBy(m => m.Name)
            .Select(m => ToDto(m))
            .ToListAsync();
        return Ok(machines);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var m = await _db.Machines.Include(m => m.ProductionLine).FirstOrDefaultAsync(m => m.Id == id);
        return m == null ? NotFound() : Ok(ToDto(m));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateMachineDto dto)
    {
        var machine = new Machine
        {
            Name = dto.Name,
            Code = dto.Code,
            Type = dto.Type,
            ProductionLineId = dto.ProductionLineId,
            IdealCycleTime = dto.IdealCycleTime,
            Status = MachineStatus.Offline
        };
        _db.Machines.Add(machine);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = machine.Id }, ToDto(machine));
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var machine = await _db.Machines.FindAsync(id);
        if (machine == null) return NotFound();
        if (Enum.TryParse<MachineStatus>(status, out var s)) machine.Status = s;
        await _db.SaveChangesAsync();
        return Ok(ToDto(machine));
    }

    [HttpGet("{id}/downtime")]
    public async Task<IActionResult> GetDowntime(int id, [FromQuery] int days = 7)
    {
        var from = DateTime.UtcNow.AddDays(-days);
        var events = await _db.DowntimeEvents
            .Include(d => d.Machine)
            .Where(d => d.MachineId == id && d.StartedAt >= from)
            .OrderByDescending(d => d.StartedAt)
            .Select(d => new DowntimeReportDto
            {
                MachineId = d.MachineId,
                MachineName = d.Machine.Name,
                EventId = d.Id,
                Reason = d.Reason.ToString(),
                Notes = d.Notes,
                StartedAt = d.StartedAt,
                EndedAt = d.EndedAt,
                DurationMinutes = d.DurationMinutes
            })
            .ToListAsync();
        return Ok(events);
    }

    [HttpPost("{id}/downtime")]
    public async Task<IActionResult> LogDowntime(int id, [FromBody] CreateDowntimeDto dto)
    {
        var machine = await _db.Machines.FindAsync(id);
        if (machine == null) return NotFound();

        // Close any open downtime
        var open = await _db.DowntimeEvents.FirstOrDefaultAsync(d => d.MachineId == id && d.EndedAt == null);
        if (open != null) { open.EndedAt = DateTime.UtcNow; }

        _db.DowntimeEvents.Add(new DowntimeEvent
        {
            MachineId = id,
            Reason = dto.Reason,
            Notes = dto.Notes,
            StartedAt = DateTime.UtcNow
        });
        await _db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("{id}/downtime/resolve")]
    public async Task<IActionResult> ResolveDowntime(int id)
    {
        var open = await _db.DowntimeEvents.FirstOrDefaultAsync(d => d.MachineId == id && d.EndedAt == null);
        if (open == null) return NotFound("No open downtime event");
        open.EndedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok();
    }

    private static MachineDto ToDto(Machine m) => new()
    {
        Id = m.Id,
        Name = m.Name,
        Code = m.Code,
        Type = m.Type.ToString(),
        Status = m.Status.ToString(),
        ProductionLineId = m.ProductionLineId,
        ProductionLineName = m.ProductionLine?.Name ?? "",
        CurrentSpeed = m.CurrentSpeed,
        Temperature = m.Temperature,
        Vibration = m.Vibration,
        TotalPartsToday = m.TotalPartsToday,
        GoodPartsToday = m.GoodPartsToday,
        IdealCycleTime = m.IdealCycleTime,
        LastUpdated = m.LastUpdated
    };
}
