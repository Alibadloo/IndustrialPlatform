using IndustrialPlatform.API.Data;
using IndustrialPlatform.API.Hubs;
using IndustrialPlatform.API.Models;
using IndustrialPlatform.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly PlcSimulatorService _sim;
    private readonly IHubContext<FactoryHub> _hub;

    public AdminController(AppDbContext db, PlcSimulatorService sim, IHubContext<FactoryHub> hub)
    {
        _db = db; _sim = sim; _hub = hub;
    }

    [HttpPost("reset")]
    public async Task<IActionResult> Reset()
    {
        _sim.StopSimulation();
        _sim.ClearStates();

        // Remove all operational/transactional data
        _db.ProductionOrders.RemoveRange(await _db.ProductionOrders.ToListAsync());
        _db.DowntimeEvents.RemoveRange(await _db.DowntimeEvents.ToListAsync());
        _db.Alerts.RemoveRange(await _db.Alerts.ToListAsync());
        _db.OeeRecords.RemoveRange(await _db.OeeRecords.ToListAsync());

        // Reset machine runtime metrics — keep the machines themselves
        var machines = await _db.Machines.ToListAsync();
        foreach (var m in machines)
        {
            m.TotalPartsToday = 0;
            m.GoodPartsToday = 0;
            m.CurrentSpeed = 0;
            m.Temperature = null;
            m.Vibration = null;
            m.Status = MachineStatus.Idle;
            m.LastUpdated = null;
        }

        await _db.SaveChangesAsync();

        await _hub.Clients.All.SendAsync("SystemReset", new
        {
            message = "System reset to production mode. All simulation data cleared."
        });

        return Ok(new
        {
            message = "Reset complete. Simulator stopped. System ready for real production use.",
            machinesReset = machines.Count
        });
    }

    [HttpGet("status")]
    public IActionResult GetStatus() => Ok(new { simulatorRunning = _sim.IsRunning });
}
