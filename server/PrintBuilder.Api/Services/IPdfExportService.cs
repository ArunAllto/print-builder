using PrintBuilder.Api.Models.DTOs;

namespace PrintBuilder.Api.Services;

public interface IPdfExportService
{
    byte[] GeneratePdf(ExportPdfRequest request);
}
