using PrintBuilder.Api.Models.DTOs;

namespace PrintBuilder.Api.Services;

public interface ITemplateService
{
    Task<List<TemplateListItemDto>> GetAllAsync();
    Task<TemplateDto?> GetByIdAsync(Guid id);
    Task<TemplateDto> CreateAsync(CreateTemplateRequest request);
    Task<TemplateDto?> UpdateAsync(Guid id, UpdateTemplateRequest request);
    Task<bool> DeleteAsync(Guid id);
}
