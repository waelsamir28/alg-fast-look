using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Text;
using System.Windows.Forms;

namespace ALG.FastLock.PreviewHandler;

internal sealed class PreviewSurface : Control
{
    private static readonly HashSet<string> ImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".png", ".jpg", ".jpeg", ".bmp", ".gif", ".tif", ".tiff", ".ico"
    };

    private static readonly HashSet<string> TextExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".txt", ".md", ".markdown", ".json", ".xml", ".csv", ".log", ".cs", ".js", ".ts",
        ".tsx", ".jsx", ".css", ".html", ".htm", ".yaml", ".yml", ".ini", ".config", ".ps1",
        ".bat", ".cmd", ".py", ".sql", ".sh", ".properties", ".toml", ".c", ".cpp", ".h", ".java"
    };

    private Image? _image;
    private string _title = "ALG-FASTLOCK";
    private string _details = "Select a supported image or text file.";
    private string? _text;
    private Font _bodyFont;
    private Color _background = Color.FromArgb(15, 19, 27);
    private Color _foreground = Color.FromArgb(231, 237, 248);
    private Color _accent = Color.FromArgb(56, 189, 248);
    private string _path = string.Empty;

    internal PreviewSurface()
    {
        SetStyle(ControlStyles.AllPaintingInWmPaint | ControlStyles.UserPaint |
                 ControlStyles.OptimizedDoubleBuffer | ControlStyles.ResizeRedraw, true);
        BackColor = _background;
        ForeColor = _foreground;
        Font = new Font("Segoe UI", 9f, FontStyle.Regular, GraphicsUnit.Point);
        _bodyFont = new Font("Consolas", 9f, FontStyle.Regular, GraphicsUnit.Point);
        TabStop = true;
    }

    internal void SetPalette(uint background, uint foreground)
    {
        _background = ColorFromColorRef(background);
        _foreground = ColorFromColorRef(foreground);
        BackColor = _background;
        ForeColor = _foreground;
        Invalidate();
    }

    internal void SetPreviewFont(NativeLogFont nativeFont)
    {
        var face = string.IsNullOrWhiteSpace(nativeFont.FaceName) ? "Segoe UI" : nativeFont.FaceName;
        var size = Math.Clamp(Math.Abs(nativeFont.Height), 8, 32);
        try
        {
            var replacement = new Font(face, size, nativeFont.Weight >= 600 ? FontStyle.Bold : FontStyle.Regular, GraphicsUnit.Point);
            var old = _bodyFont;
            _bodyFont = replacement;
            old.Dispose();
            Invalidate();
        }
        catch (ArgumentException)
        {
            // An unavailable shell-provided font must not prevent the preview from opening.
        }
    }

    internal void LoadFile(string path)
    {
        DisposeImage();
        _path = path;
        _text = null;
        try
        {
            var info = new FileInfo(path);
            _title = info.Name;
            _details = $"{FormatSize(info.Length)}   ·   Modified {info.LastWriteTime.ToString("g")}";
            var extension = info.Extension;

            if (ImageExtensions.Contains(extension))
            {
                LoadImage(path, info.Length);
            }
            else if (TextExtensions.Contains(extension))
            {
                LoadText(path, info.Length);
            }
            else
            {
                _text = "This format is not supported by the ALG-FASTLOCK preview handler.\n\nSupported: common images and plain-text source/document files.";
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or OutOfMemoryException)
        {
            _text = $"Preview unavailable\n\n{ex.Message}";
        }
        Invalidate();
    }

    private void LoadImage(string path, long length)
    {
        if (length > 64L * 1024 * 1024)
        {
            _text = "This image is larger than the 64 MB preview safety limit.";
            return;
        }

        // Decode from memory so Explorer does not keep the source file locked.
        var bytes = File.ReadAllBytes(path);
        using var stream = new MemoryStream(bytes, writable: false);
        using var decoded = Image.FromStream(stream, useEmbeddedColorManagement: true, validateImageData: true);
        _image = new Bitmap(decoded);
        _details = $"{_image.Width:N0} × {_image.Height:N0} px   ·   {FormatSize(length)}";
    }

    private void LoadText(string path, long length)
    {
        if (length > 2L * 1024 * 1024)
        {
            _text = "This text file is larger than the 2 MB preview safety limit.";
            return;
        }

        using var stream = File.OpenRead(path);
        using var reader = new StreamReader(stream, Encoding.UTF8, detectEncodingFromByteOrderMarks: true);
        var content = reader.ReadToEnd();
        _text = content.Length > 80_000 ? content[..80_000] + "\n\n… preview truncated …" : content;
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        base.OnPaint(e);
        var graphics = e.Graphics;
        graphics.Clear(_background);
        graphics.SmoothingMode = SmoothingMode.HighQuality;
        graphics.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;

        const float left = 24;
        const float top = 18;
        const float headerHeight = 54;
        using var titleFont = new Font("Segoe UI", 12f, FontStyle.Bold, GraphicsUnit.Point);
        using var titleBrush = new SolidBrush(_foreground);
        using var mutedBrush = new SolidBrush(Color.FromArgb(150, _foreground));
        using var accentBrush = new SolidBrush(_accent);
        using var rulePen = new Pen(Color.FromArgb(52, 255, 255, 255));
        using var headerFormat = new StringFormat { Trimming = StringTrimming.EllipsisCharacter, FormatFlags = StringFormatFlags.NoWrap };

        graphics.FillEllipse(accentBrush, left, top + 5, 8, 8);
        graphics.DrawString(_title, titleFont, titleBrush, new RectangleF(left + 18, top, Math.Max(0, Width - left - 42), 26), headerFormat);
        graphics.DrawString(_details, Font, mutedBrush, new RectangleF(left + 18, top + 28, Math.Max(0, Width - left - 42), 20), headerFormat);
        graphics.DrawLine(rulePen, left, top + headerHeight, Math.Max(left, Width - left), top + headerHeight);

        var content = new RectangleF(left, top + headerHeight + 16, Math.Max(0, Width - left * 2), Math.Max(0, Height - top - headerHeight - 36));
        if (_image is not null)
        {
            DrawImage(graphics, content);
        }
        else if (_text is not null)
        {
            using var bodyBrush = new SolidBrush(_foreground);
            using var format = new StringFormat { Trimming = StringTrimming.EllipsisWord, FormatFlags = StringFormatFlags.LineLimit };
            graphics.DrawString(_text, _bodyFont, bodyBrush, content, format);
        }
        else
        {
            using var emptyFont = new Font("Segoe UI", 10f, FontStyle.Regular, GraphicsUnit.Point);
            using var emptyBrush = new SolidBrush(Color.FromArgb(170, _foreground));
            graphics.DrawString("Waiting for file…", emptyFont, emptyBrush, content);
        }
    }

    private void DrawImage(Graphics graphics, RectangleF bounds)
    {
        if (_image is null || bounds.Width <= 0 || bounds.Height <= 0) return;
        var scale = Math.Min(bounds.Width / _image.Width, bounds.Height / _image.Height);
        var width = _image.Width * scale;
        var height = _image.Height * scale;
        var target = new RectangleF(bounds.Left + (bounds.Width - width) / 2, bounds.Top + (bounds.Height - height) / 2, width, height);
        using var border = new Pen(Color.FromArgb(72, 255, 255, 255));
        graphics.InterpolationMode = InterpolationMode.HighQualityBicubic;
        graphics.PixelOffsetMode = PixelOffsetMode.HighQuality;
        graphics.DrawImage(_image, target);
        graphics.DrawRectangle(border, target.X, target.Y, target.Width, target.Height);
    }

    private static Color ColorFromColorRef(uint color) => Color.FromArgb(
        (int)(color & 0xff), (int)((color >> 8) & 0xff), (int)((color >> 16) & 0xff));

    private static string FormatSize(long bytes) => bytes switch
    {
        < 1024 => $"{bytes} B",
        < 1024 * 1024 => $"{bytes / 1024d:0.#} KB",
        _ => $"{bytes / (1024d * 1024d):0.#} MB"
    };

    private void DisposeImage()
    {
        _image?.Dispose();
        _image = null;
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            DisposeImage();
            _bodyFont.Dispose();
        }
        base.Dispose(disposing);
    }
}
