using IndustrialPlatform.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SimulatorController : ControllerBase
{
    private readonly PlcSimulatorService _sim;
    public SimulatorController(PlcSimulatorService sim) => _sim = sim;

    [HttpGet("status")]
    public IActionResult GetStatus() => Ok(new { isRunning = _sim.IsRunning });

    [HttpPost("start")]
    public IActionResult Start() { _sim.StartSimulation(); return Ok(new { message = "PLC Simulator started" }); }

    [HttpPost("stop")]
    public IActionResult Stop() { _sim.StopSimulation(); return Ok(new { message = "PLC Simulator stopped" }); }
}
