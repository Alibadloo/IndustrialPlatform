using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OperatorsController : ControllerBase
{
    private readonly AppDbContext _db;
    public OperatorsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var ops = await _db.Operators
            .OrderBy(o => o.FullName)
            .Select(o => new {
                o.Id, o.EmployeeId, o.FullName, o.Role, o.Department, o.IsActive
            })
            .ToListAsync();
        return Ok(ops);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Operator dto)
    {
        var op = new Operator
        {
            EmployeeId = dto.EmployeeId,
            FullName = dto.FullName,
            Role = dto.Role,
            Department = dto.Department
        };
        _db.Operators.Add(op);
        await _db.SaveChangesAsync();
        return Ok(op);
    }

    [HttpGet("{id}/shifts")]
    public async Task<IActionResult> GetShifts(int id)
    {
        var shifts = await _db.Shifts
            .Include(s => s.Machine)
            .Where(s => s.OperatorId == id)
            .OrderByDescending(s => s.StartTime)
            .Select(s => new { s.Id, s.Type, s.StartTime, s.EndTime, MachineName = s.Machine!.Name ?? "" })
            .ToListAsync();
        return Ok(shifts);
    }

    [HttpPost("{id}/shifts")]
    public async Task<IActionResult> AssignShift(int id, [FromBody] Shift dto)
    {
        var shift = new Shift
        {
            OperatorId = id,
            Type = dto.Type,
            StartTime = dto.StartTime,
            EndTime = dto.EndTime,
            MachineId = dto.MachineId,
            Notes = dto.Notes
        };
        _db.Shifts.Add(shift);
        await _db.SaveChangesAsync();
        return Ok(shift);
    }
}
