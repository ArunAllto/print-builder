using Microsoft.AspNetCore.Mvc;
using PrintBuilder.Api.Models.DTOs;
using PrintBuilder.Api.Services;

namespace PrintBuilder.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ExportController : ControllerBase
{
    private readonly IPdfExportService _pdfService;

    public ExportController(IPdfExportService pdfService)
    {
        _pdfService = pdfService;
    }

    [HttpPost("pdf")]
    public IActionResult ExportPdf(ExportPdfRequest request)
    {
        var pdfBytes = _pdfService.GeneratePdf(request);
        return File(pdfBytes, "application/pdf", "template-export.pdf");
    }
}
