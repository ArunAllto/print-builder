using System.Text.Json;
using PrintBuilder.Api.Models.DTOs;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using SkiaSharp;

namespace PrintBuilder.Api.Services;

public class PdfExportService : IPdfExportService
{
    private static readonly Dictionary<string, (float W, float H)> PaperSizes = new()
    {
        ["A4"] = (595f, 842f),
        ["A3"] = (842f, 1191f),
        ["A5"] = (420f, 595f),
        ["Letter"] = (612f, 792f),
        ["Legal"] = (612f, 1008f)
    };

    public byte[] GeneratePdf(ExportPdfRequest request)
    {
        var paperKey = PaperSizes.ContainsKey(request.PaperSize) ? request.PaperSize : "A4";
        var (pw, ph) = PaperSizes[paperKey];
        if (request.Orientation == "landscape") (pw, ph) = (ph, pw);

        var doc = Document.Create(container =>
        {
            var pages = new List<JsonElement>();
            if (request.Data.TryGetProperty("pages", out var pagesEl) && pagesEl.ValueKind == JsonValueKind.Array)
            {
                foreach (var page in pagesEl.EnumerateArray())
                    pages.Add(page);
            }

            if (pages.Count == 0)
            {
                container.Page(page =>
                {
                    page.Size(pw, ph, Unit.Point);
                    page.Margin(0);
                    page.Content().Column(c => { });
                });
                return;
            }

            foreach (var pageData in pages)
            {
                container.Page(page =>
                {
                    page.Size(pw, ph, Unit.Point);
                    page.Margin(0);
                    page.Content().Layers(layers =>
                    {
                        layers.Layer().Canvas((canvas, size) =>
                        {
                            var skCanvas = (SKCanvas)canvas;
                            // White background
                            skCanvas.DrawRect(0, 0, (float)size.Width, (float)size.Height, new SKPaint { Color = SKColors.White });

                            if (!pageData.TryGetProperty("elements", out var elements)) return;

                            foreach (var el in elements.EnumerateArray())
                            {
                                RenderElement(skCanvas, el);
                            }
                        });
                    });
                });
            }
        });

        return doc.GeneratePdf();
    }

    private void RenderElement(SKCanvas canvas, JsonElement el)
    {
        var type = el.GetProperty("type").GetString() ?? "";
        var x = GetFloat(el, "x");
        var y = GetFloat(el, "y");
        var w = GetFloat(el, "w");
        var h = GetFloat(el, "h");
        var color = el.TryGetProperty("color", out var c) ? c.GetString() ?? "#000000" : "#000000";
        var opacity = GetFloat(el, "opacity", 1f);
        var visible = !el.TryGetProperty("visible", out var vis) || vis.GetBoolean();
        if (!visible) return;

        switch (type)
        {
            case "text":
                RenderText(canvas, el, x, y, w, h);
                break;
            case "line":
                using (var paint = new SKPaint { IsAntialias = true, Color = ParseColor(color, opacity) })
                    canvas.DrawRect(x, y, w, Math.Max(h, 2), paint);
                break;
            case "shape":
            case "block":
            case "columns":
                RenderShape(canvas, el, x, y, w, h, color, opacity);
                break;
            case "header":
                RenderHeader(canvas, x, y, w, h, opacity);
                break;
            case "footer":
                RenderFooter(canvas, x, y, w, h);
                break;
            case "image":
                RenderImagePlaceholder(canvas, x, y, w, h);
                break;
            case "qr":
                RenderQR(canvas, x, y, w, h);
                break;
            case "barcode":
                RenderBarcode(canvas, x, y, w, h);
                break;
            case "table":
            case "totals":
                RenderTable(canvas, el, x, y, w, h);
                break;
            case "chart":
                RenderChart(canvas, x, y, w, h);
                break;
            case "icon":
                using (var paint = new SKPaint { IsAntialias = true, Color = ParseColor(color, opacity), TextSize = 30 })
                    canvas.DrawText("\u2605", x + w / 2 - 8, y + h / 2 + 10, paint);
                break;
        }
    }

    private void RenderText(SKCanvas canvas, JsonElement el, float x, float y, float w, float h)
    {
        var text = el.TryGetProperty("text", out var t) ? t.GetString() ?? "" : "";
        if (string.IsNullOrEmpty(text)) return;

        var fontSize = GetFloat(el, "fontSize", 14);
        var color = el.TryGetProperty("color", out var c) ? c.GetString() ?? "#000000" : "#000000";
        var bold = el.TryGetProperty("bold", out var b) && b.GetBoolean();
        var italic = el.TryGetProperty("italic", out var it) && it.GetBoolean();
        var fontFamily = el.TryGetProperty("fontFamily", out var ff) ? ff.GetString() ?? "Arial" : "Arial";
        var opacity = GetFloat(el, "opacity", 1f);

        var bgColor = el.TryGetProperty("bgColor", out var bg) ? bg.GetString() ?? "transparent" : "transparent";
        if (bgColor != "transparent")
        {
            using var bgPaint = new SKPaint { Color = ParseColor(bgColor, opacity) };
            canvas.DrawRect(x, y, w, h, bgPaint);
        }

        var style = SKFontStyle.Normal;
        if (bold && italic) style = SKFontStyle.BoldItalic;
        else if (bold) style = SKFontStyle.Bold;
        else if (italic) style = SKFontStyle.Italic;

        using var paint = new SKPaint
        {
            IsAntialias = true,
            Color = ParseColor(color, opacity),
            TextSize = fontSize,
            Typeface = SKTypeface.FromFamilyName(fontFamily, style)
        };

        var underline = el.TryGetProperty("underline", out var u) && u.GetBoolean();
        var strikethrough = el.TryGetProperty("strikethrough", out var s) && s.GetBoolean();
        var align = el.TryGetProperty("align", out var a) ? a.GetString() ?? "left" : "left";

        var lines = text.Split('\n');
        float lineY = y + fontSize + 4;
        foreach (var line in lines)
        {
            if (lineY > y + h) break;
            float textX = x + 4;
            var textWidth = paint.MeasureText(line);
            if (align == "center") textX = x + (w - textWidth) / 2;
            else if (align == "right") textX = x + w - textWidth - 4;

            canvas.DrawText(line, textX, lineY, paint);

            if (underline)
            {
                using var lp = new SKPaint { Color = paint.Color, StrokeWidth = 1 };
                canvas.DrawLine(textX, lineY + 2, textX + textWidth, lineY + 2, lp);
            }
            if (strikethrough)
            {
                using var lp = new SKPaint { Color = paint.Color, StrokeWidth = 1 };
                canvas.DrawLine(textX, lineY - fontSize / 3, textX + textWidth, lineY - fontSize / 3, lp);
            }

            lineY += fontSize * 1.4f;
        }
    }

    private void RenderShape(SKCanvas canvas, JsonElement el, float x, float y, float w, float h, string color, float opacity)
    {
        using var paint = new SKPaint { IsAntialias = true, Color = ParseColor(color, opacity) };
        var radius = GetFloat(el, "borderRadius");
        if (radius > 0)
            canvas.DrawRoundRect(new SKRoundRect(new SKRect(x, y, x + w, y + h), radius), paint);
        else
            canvas.DrawRect(x, y, w, h, paint);
    }

    private void RenderHeader(SKCanvas canvas, float x, float y, float w, float h, float opacity)
    {
        using var paint = new SKPaint { IsAntialias = true, Color = ParseColor("#2563EB", opacity) };
        canvas.DrawRoundRect(new SKRoundRect(new SKRect(x, y, x + w, y + h), 3), paint);

        using var textPaint = new SKPaint
        {
            IsAntialias = true,
            Color = SKColors.White,
            TextSize = 14,
            Typeface = SKTypeface.FromFamilyName("Arial", SKFontStyle.Bold)
        };
        canvas.DrawText("Company Name", x + 12, y + h / 2 + 5, textPaint);

        using var subPaint = new SKPaint
        {
            IsAntialias = true,
            Color = new SKColor(255, 255, 255, 200),
            TextSize = 9
        };
        canvas.DrawText("GSTIN: XXXXX", x + w - 80, y + h / 2 + 3, subPaint);
    }

    private void RenderFooter(SKCanvas canvas, float x, float y, float w, float h)
    {
        using var bgPaint = new SKPaint { Color = ParseColor("#F8FAFC", 1) };
        canvas.DrawRect(x, y, w, h, bgPaint);

        using var borderPaint = new SKPaint { Color = ParseColor("#E2E8F0", 1), Style = SKPaintStyle.Stroke, StrokeWidth = 1 };
        canvas.DrawRect(x, y, w, h, borderPaint);

        using var textPaint = new SKPaint { IsAntialias = true, Color = ParseColor("#64748B", 1), TextSize = 9 };
        var txt = "Terms & Conditions | Authorized Signatory";
        var tw = textPaint.MeasureText(txt);
        canvas.DrawText(txt, x + (w - tw) / 2, y + h / 2 + 3, textPaint);
    }

    private void RenderImagePlaceholder(SKCanvas canvas, float x, float y, float w, float h)
    {
        using var bgPaint = new SKPaint { Color = ParseColor("#F1F5F9", 1) };
        canvas.DrawRoundRect(new SKRoundRect(new SKRect(x, y, x + w, y + h), 4), bgPaint);

        using var borderPaint = new SKPaint
        {
            Color = ParseColor("#94A3B8", 1),
            Style = SKPaintStyle.Stroke,
            StrokeWidth = 1.5f,
            PathEffect = SKPathEffect.CreateDash(new float[] { 4, 4 }, 0)
        };
        canvas.DrawRoundRect(new SKRoundRect(new SKRect(x, y, x + w, y + h), 4), borderPaint);

        using var textPaint = new SKPaint { IsAntialias = true, Color = ParseColor("#94A3B8", 1), TextSize = 10 };
        var txt = "Image";
        var tw = textPaint.MeasureText(txt);
        canvas.DrawText(txt, x + (w - tw) / 2, y + h / 2 + 4, textPaint);
    }

    private void RenderQR(SKCanvas canvas, float x, float y, float w, float h)
    {
        using var bgPaint = new SKPaint { Color = SKColors.White };
        canvas.DrawRect(x, y, w, h, bgPaint);

        using var borderPaint = new SKPaint { Color = ParseColor("#1e293b", 1), Style = SKPaintStyle.Stroke, StrokeWidth = 2 };
        canvas.DrawRect(x, y, w, h, borderPaint);

        var cellW = (w - 12) / 9f;
        using var qrPaint = new SKPaint { Color = ParseColor("#1e293b", 1) };
        int[] filled = { 0, 1, 2, 6, 7, 8, 9, 10, 11, 15, 16, 17, 18, 19, 20, 24, 25, 26, 54, 55, 56, 60, 61, 62, 63, 64, 65, 69, 70, 71, 72, 73, 74, 78, 79, 80, 40, 30, 50, 32, 44, 48 };
        for (int i = 0; i < 81; i++)
        {
            if (filled.Contains(i))
            {
                int row = i / 9, col = i % 9;
                canvas.DrawRect(x + 6 + col * cellW, y + 6 + row * cellW, cellW - 1, cellW - 1, qrPaint);
            }
        }
    }

    private void RenderBarcode(SKCanvas canvas, float x, float y, float w, float h)
    {
        using var bgPaint = new SKPaint { Color = SKColors.White };
        canvas.DrawRect(x, y, w, h, bgPaint);

        using var barPaint = new SKPaint { Color = ParseColor("#1e293b", 1) };
        int[] bars = { 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2 };
        float bx = x + 8;
        for (int i = 0; i < bars.Length; i++)
        {
            if (i % 2 == 0) canvas.DrawRect(bx, y + 4, bars[i], h - 8, barPaint);
            bx += bars[i];
        }
    }

    private void RenderTable(SKCanvas canvas, JsonElement el, float x, float y, float w, float h)
    {
        if (!el.TryGetProperty("tableData", out var td)) return;

        var headers = new List<string>();
        if (td.TryGetProperty("headers", out var hdrs))
            foreach (var hdr in hdrs.EnumerateArray())
                headers.Add(hdr.GetString() ?? "");

        var rows = new List<string[]>();
        if (td.TryGetProperty("rows", out var rowsEl))
            foreach (var row in rowsEl.EnumerateArray())
            {
                var cells = new List<string>();
                foreach (var cell in row.EnumerateArray())
                    cells.Add(cell.GetString() ?? "");
                rows.Add(cells.ToArray());
            }

        if (headers.Count == 0) return;

        var colW = w / headers.Count;
        var totalRows = rows.Count + 1 + (el.GetProperty("type").GetString() == "totals" ? 1 : 0);
        var rowH = h / totalRows;
        var type = el.GetProperty("type").GetString();

        // Header
        using (var headerBg = new SKPaint { Color = ParseColor("#2563EB", 1) })
            canvas.DrawRect(x, y, w, rowH, headerBg);

        using (var headerText = new SKPaint { IsAntialias = true, Color = SKColors.White, TextSize = 11, Typeface = SKTypeface.FromFamilyName("Arial", SKFontStyle.Bold) })
            for (int ci = 0; ci < headers.Count; ci++)
                canvas.DrawText(headers[ci], x + ci * colW + 6, y + rowH / 2 + 4, headerText);

        // Data rows
        using var cellBorder = new SKPaint { Color = ParseColor("#E2E8F0", 1), Style = SKPaintStyle.Stroke, StrokeWidth = 1 };
        using var cellText = new SKPaint { IsAntialias = true, Color = ParseColor("#1e293b", 1), TextSize = 10 };

        for (int ri = 0; ri < rows.Count; ri++)
        {
            var ry = y + rowH * (ri + 1);
            for (int ci = 0; ci < rows[ri].Length && ci < headers.Count; ci++)
            {
                canvas.DrawRect(x + ci * colW, ry, colW, rowH, cellBorder);
                canvas.DrawText(rows[ri][ci], x + ci * colW + 6, ry + rowH / 2 + 3, cellText);
            }
        }

        // Totals row
        if (type == "totals")
        {
            var totalY = y + rowH * (rows.Count + 1);
            using var totalBg = new SKPaint { Color = ParseColor("#F0F9FF", 1) };
            canvas.DrawRect(x, totalY, w, rowH, totalBg);

            using var totalText = new SKPaint { IsAntialias = true, Color = ParseColor("#1e293b", 1), TextSize = 11, Typeface = SKTypeface.FromFamilyName("Arial", SKFontStyle.Bold) };
            canvas.DrawText("Total", x + (headers.Count - 1) * colW - 40, totalY + rowH / 2 + 4, totalText);

            using var amtPaint = new SKPaint { IsAntialias = true, Color = ParseColor("#2563EB", 1), TextSize = 11, Typeface = SKTypeface.FromFamilyName("Arial", SKFontStyle.Bold) };
            canvas.DrawText("\u20b90.00", x + (headers.Count - 1) * colW + 6, totalY + rowH / 2 + 4, amtPaint);
        }
    }

    private void RenderChart(SKCanvas canvas, float x, float y, float w, float h)
    {
        using var bg = new SKPaint { Color = SKColors.White };
        canvas.DrawRoundRect(new SKRoundRect(new SKRect(x, y, x + w, y + h), 6), bg);

        using var border = new SKPaint { Color = ParseColor("#E2E8F0", 1), Style = SKPaintStyle.Stroke, StrokeWidth = 1 };
        canvas.DrawRoundRect(new SKRoundRect(new SKRect(x, y, x + w, y + h), 6), border);

        using var titlePaint = new SKPaint { IsAntialias = true, Color = ParseColor("#475569", 1), TextSize = 9, Typeface = SKTypeface.FromFamilyName("Arial", SKFontStyle.Bold) };
        canvas.DrawText("Sales Chart", x + 6, y + 14, titlePaint);

        float[] values = { 60, 38, 82, 50, 72, 44, 90 };
        var chartArea = h - 24;
        var barW = (w - 12) / values.Length - 3;
        using var barPaint = new SKPaint { Color = ParseColor("#2563EB", 1), IsAntialias = true };

        for (int i = 0; i < values.Length; i++)
        {
            var barH = chartArea * values[i] / 100f;
            var bx = x + 6 + i * (barW + 3);
            var by = y + h - 6 - barH;
            canvas.DrawRoundRect(new SKRoundRect(new SKRect(bx, by, bx + barW, y + h - 6), 2), barPaint);
        }
    }

    private static SKColor ParseColor(string hex, float opacity)
    {
        hex = hex.TrimStart('#');
        if (hex.Length == 3)
            hex = $"{hex[0]}{hex[0]}{hex[1]}{hex[1]}{hex[2]}{hex[2]}";
        if (hex.Length < 6) hex = "000000";

        var r = Convert.ToByte(hex[..2], 16);
        var g = Convert.ToByte(hex[2..4], 16);
        var b4 = Convert.ToByte(hex[4..6], 16);
        var a = (byte)(opacity * 255);
        return new SKColor(r, g, b4, a);
    }

    private static float GetFloat(JsonElement el, string prop, float def = 0)
    {
        if (el.TryGetProperty(prop, out var val) && val.ValueKind == JsonValueKind.Number)
            return (float)val.GetDouble();
        return def;
    }
}
