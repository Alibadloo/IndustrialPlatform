using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlertsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AlertsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool unacknowledgedOnly = false, [FromQuery] int limit = 50)
    {
        var q = _db.Alerts.Include(a => a.Machine).OrderByDescending(a => a.CreatedAt).AsQueryable();
        if (unacknowledgedOnly) q = q.Where(a => !a.IsAcknowledged);
        var alerts = await q.Take(limit).Select(a => new AlertDto
        {
            Id = a.Id, MachineId = a.MachineId, MachineName = a.Machine.Name,
            Type = a.Type.ToString(), Severity = a.Severity.ToString(),
            Message = a.Message, CreatedAt = a.CreatedAt,
            IsAcknowledged = a.IsAcknowledged, AcknowledgedAt = a.AcknowledgedAt
        }).ToListAsync();
        return Ok(alerts);
    }

    [HttpPost("{id}/acknowledge")]
    public async Task<IActionResult> Acknowledge(int id)
    {
        var alert = await _db.Alerts.FindAsync(id);
        if (alert == null) return NotFound();
        alert.IsAcknowledged = true;
        alert.AcknowledgedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok();
    }

    [HttpPost("acknowledge-all")]
    public async Task<IActionResult> AcknowledgeAll()
    {
        var unacked = await _db.Alerts.Where(a => !a.IsAcknowledged).ToListAsync();
        foreach (var a in unacked) { a.IsAcknowledged = true; a.AcknowledgedAt = DateTime.UtcNow; }
        await _db.SaveChangesAsync();
        return Ok(new { count = unacked.Count });
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var count = await _db.Alerts.CountAsync(a => !a.IsAcknowledged);
        return Ok(new { count });
    }
}
