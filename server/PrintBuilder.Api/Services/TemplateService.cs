using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PrintBuilder.Api.Data;
using PrintBuilder.Api.Models;
using PrintBuilder.Api.Models.DTOs;

namespace PrintBuilder.Api.Services;

public class TemplateService : ITemplateService
{
    private readonly AppDbContext _db;

    public TemplateService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<TemplateListItemDto>> GetAllAsync()
    {
        return await _db.Templates
            .OrderByDescending(t => t.UpdatedAt)
            .Select(t => new TemplateListItemDto
            {
                Id = t.Id,
                Name = t.Name,
                Category = t.Category,
                UpdatedAt = t.UpdatedAt
            })
            .ToListAsync();
    }

    public async Task<TemplateDto?> GetByIdAsync(Guid id)
    {
        var t = await _db.Templates.FindAsync(id);
        if (t == null) return null;
        return MapToDto(t);
    }

    public async Task<TemplateDto> CreateAsync(CreateTemplateRequest request)
    {
        var template = new Template
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Category = request.Category,
            DataJson = request.Data.GetRawText(),
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.Templates.Add(template);
        await _db.SaveChangesAsync();
        return MapToDto(template);
    }

    public async Task<TemplateDto?> UpdateAsync(Guid id, UpdateTemplateRequest request)
    {
        var template = await _db.Templates.FindAsync(id);
        if (template == null) return null;

        if (request.Name != null) template.Name = request.Name;
        if (request.Category != null) template.Category = request.Category;
        if (request.Data.HasValue) template.DataJson = request.Data.Value.GetRawText();
        template.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return MapToDto(template);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var template = await _db.Templates.FindAsync(id);
        if (template == null) return false;

        _db.Templates.Remove(template);
        await _db.SaveChangesAsync();
        return true;
    }

    private static TemplateDto MapToDto(Template t)
    {
        return new TemplateDto
        {
            Id = t.Id,
            Name = t.Name,
            Category = t.Category,
            Data = JsonSerializer.Deserialize<JsonElement>(t.DataJson),
            CreatedAt = t.CreatedAt,
            UpdatedAt = t.UpdatedAt
        };
    }
}
