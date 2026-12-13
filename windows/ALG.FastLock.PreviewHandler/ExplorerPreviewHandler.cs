using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace ALG.FastLock.PreviewHandler;

[ComVisible(true)]
[Guid("4D38E3E1-7B36-4A95-8C58-E3216DCE4B10")]
[ProgId("ALG.FastLock.PreviewHandler")]
[ClassInterface(ClassInterfaceType.None)]
[ComDefaultInterface(typeof(IPreviewHandler))]
public sealed class ExplorerPreviewHandler : IPreviewHandler, IInitializeWithFile, IPreviewHandlerVisuals, IObjectWithSite
{
    public const string ClassId = "4D38E3E1-7B36-4A95-8C58-E3216DCE4B10";

    private IntPtr _parent;
    private NativeRect _rect;
    private string? _filePath;
    private object? _site;
    private PreviewSurface? _surface;
    private uint _backgroundColor = 0x001B120F;
    private uint _textColor = 0x00F8EDE7;
    private NativeLogFont _font;

    public void Initialize(string filePath, uint mode)
    {
        if (string.IsNullOrWhiteSpace(filePath))
            throw new COMException("The shell did not provide a file path.", unchecked((int)0x80070057));
        _filePath = filePath;
    }

    public void SetWindow(IntPtr hwnd, ref NativeRect rect)
    {
        if (hwnd == IntPtr.Zero)
            throw new COMException("The Explorer preview host window is invalid.", unchecked((int)0x80004003));
        _parent = hwnd;
        _rect = rect;
        UpdateSurfaceBounds();
    }

    public void SetRect(ref NativeRect rect)
    {
        _rect = rect;
        UpdateSurfaceBounds();
    }

    public void DoPreview()
    {
        if (_parent == IntPtr.Zero)
            throw new COMException("SetWindow must be called before DoPreview.", unchecked((int)0x8000FFFF));
        if (string.IsNullOrWhiteSpace(_filePath))
            throw new COMException("Initialize must be called before DoPreview.", unchecked((int)0x8000FFFF));

        Application.EnableVisualStyles();
        _surface ??= new PreviewSurface();
        _surface.SetPalette(_backgroundColor, _textColor);
        if (!string.IsNullOrWhiteSpace(_font.FaceName)) _surface.SetPreviewFont(_font);
        _surface.LoadFile(_filePath);

        var handle = _surface.Handle;
        var style = NativeMethods.GetWindowLongPtr(handle, NativeMethods.GwlStyle).ToInt64();
        style = (style & ~NativeMethods.WsPopup) | NativeMethods.WsChild |
                NativeMethods.WsClipSiblings | NativeMethods.WsClipChildren;
        NativeMethods.SetWindowLongPtr(handle, NativeMethods.GwlStyle, new IntPtr(style));
        NativeMethods.SetParent(handle, _parent);
        UpdateSurfaceBounds();
        _surface.Show();
        NativeMethods.SetFocus(handle);
    }

    public void Unload()
    {
        if (_surface is not null)
        {
            _surface.Hide();
            _surface.Dispose();
            _surface = null;
        }
        _filePath = null;
        _parent = IntPtr.Zero;
    }

    public void SetFocus()
    {
        if (_surface is { IsDisposed: false }) NativeMethods.SetFocus(_surface.Handle);
    }

    public void QueryFocus(out IntPtr hwnd) => hwnd = NativeMethods.GetFocus();

    public int TranslateAccelerator(ref NativeMessage message) => 1; // S_FALSE: Explorer handles the key.

    public void SetBackgroundColor(uint color)
    {
        _backgroundColor = color;
        _surface?.SetPalette(_backgroundColor, _textColor);
    }

    public void SetTextColor(uint color)
    {
        _textColor = color;
        _surface?.SetPalette(_backgroundColor, _textColor);
    }

    public void SetFont(ref NativeLogFont font)
    {
        _font = font;
        _surface?.SetPreviewFont(font);
    }

    public void SetSite(object? site) => _site = site;

    public void GetSite(ref Guid interfaceId, out IntPtr site)
    {
        site = IntPtr.Zero;
        if (_site is null)
            throw new COMException("No site has been set.", unchecked((int)0x80004005));

        var unknown = Marshal.GetIUnknownForObject(_site);
        try
        {
            var hr = Marshal.QueryInterface(unknown, ref interfaceId, out site);
            if (hr < 0) Marshal.ThrowExceptionForHR(hr);
        }
        finally
        {
            Marshal.Release(unknown);
        }
    }

    private void UpdateSurfaceBounds()
    {
        if (_surface is null || _surface.IsDisposed || !_surface.IsHandleCreated || _parent == IntPtr.Zero)
            return;

        var width = Math.Max(0, _rect.Right - _rect.Left);
        var height = Math.Max(0, _rect.Bottom - _rect.Top);
        NativeMethods.SetWindowPos(_surface.Handle, IntPtr.Zero, _rect.Left, _rect.Top, width, height,
            NativeMethods.SwpNoZOrder | NativeMethods.SwpNoActivate | NativeMethods.SwpShowWindow);
    }
}
