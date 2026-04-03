using Microsoft.AspNetCore.Mvc;
using PrintBuilder.Api.Models.DTOs;
using PrintBuilder.Api.Services;

namespace PrintBuilder.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TemplatesController : ControllerBase
{
    private readonly ITemplateService _service;

    public TemplatesController(ITemplateService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<TemplateListItemDto>>> GetAll()
    {
        return await _service.GetAllAsync();
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        if (result == null) return NotFound();
        return result;
    }

    [HttpPost]
    public async Task<ActionResult<TemplateDto>> Create(CreateTemplateRequest request)
    {
        var result = await _service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> Update(Guid id, UpdateTemplateRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        if (result == null) return NotFound();
        return result;
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var success = await _service.DeleteAsync(id);
        if (!success) return NotFound();
        return NoContent();
    }
}
