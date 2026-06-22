using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductionLinesController : ControllerBase
{
    private readonly AppDbContext _db;
    public ProductionLinesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var lines = await _db.ProductionLines
            .Include(l => l.Machines)
            .OrderBy(l => l.Code)
            .Select(l => new
            {
                l.Id, l.Name, l.Code, l.Description, l.IsActive,
                MachineCount = l.Machines.Count,
                RunningCount = l.Machines.Count(m => m.Status == MachineStatus.Running)
            })
            .ToListAsync();
        return Ok(lines);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProductionLine dto)
    {
        var line = new ProductionLine { Name = dto.Name, Code = dto.Code, Description = dto.Description };
        _db.ProductionLines.Add(line);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new { id = line.Id }, line);
    }
}
