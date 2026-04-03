using System.Text.Json;

namespace PrintBuilder.Api.Models.DTOs;

public class TemplateListItemDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; }
}

public class TemplateDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public JsonElement Data { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateTemplateRequest
{
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public JsonElement Data { get; set; }
}

public class UpdateTemplateRequest
{
    public string? Name { get; set; }
    public string? Category { get; set; }
    public JsonElement? Data { get; set; }
}

public class ExportPdfRequest
{
    public JsonElement Data { get; set; }
    public string PaperSize { get; set; } = "A4";
    public string Orientation { get; set; } = "portrait";
    public int Copies { get; set; } = 1;
    public string ColorMode { get; set; } = "color";
    public string Quality { get; set; } = "high";
    public bool IncludeBleed { get; set; } = true;
    public bool CropMarks { get; set; } = true;
}
