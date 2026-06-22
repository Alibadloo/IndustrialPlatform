using IndustrialPlatform.API.DTOs;
using IndustrialPlatform.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace IndustrialPlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductionOrdersController : ControllerBase
{
    private readonly ProductionService _svc;
    public ProductionOrdersController(ProductionService svc) => _svc = svc;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _svc.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var o = await _svc.GetByIdAsync(id);
        return o == null ? NotFound() : Ok(o);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderDto dto)
    {
        var o = await _svc.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = o.Id }, o);
    }

    [HttpPost("{id}/start")]
    public async Task<IActionResult> Start(int id, [FromBody] StartOrderDto dto)
    {
        var o = await _svc.StartAsync(id, dto);
        return o == null ? BadRequest("Cannot start order") : Ok(o);
    }

    [HttpPost("{id}/pause")]
    public async Task<IActionResult> Pause(int id)
    {
        var o = await _svc.PauseAsync(id);
        return o == null ? BadRequest("Order is not in progress") : Ok(o);
    }

    [HttpPost("{id}/complete")]
    public async Task<IActionResult> Complete(int id)
    {
        var o = await _svc.CompleteAsync(id);
        return o == null ? NotFound() : Ok(o);
    }

    [HttpPatch("{id}/progress")]
    public async Task<IActionResult> UpdateProgress(int id, [FromQuery] int produced, [FromQuery] int good)
    {
        var o = await _svc.UpdateProgressAsync(id, produced, good);
        return o == null ? NotFound() : Ok(o);
    }
}
