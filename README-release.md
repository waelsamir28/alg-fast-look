# ALG-FASTLOCK Windows distribution

## What this repository can release today

This checkout contains a Vite/React product demonstration plus a .NET 10 in-process COM preview handler for Windows File Explorer. The NSIS installer packages both: the browser demo and the native preview component. The handler previews common image files and plain-text/source files (including TXT, MD, JSON, CSV, source code, PNG, JPEG, BMP, GIF, TIFF, and ICO) inside Explorer's Preview Pane. The website's release panel checks the public GitHub Releases API and links to published assets. The COM host is framework-dependent because .NET COM hosting does not support self-contained publishing; install the x64 .NET 10 Windows Desktop Runtime before using Explorer integration. The installer prompts with the official runtime download page if it is missing. This is not yet a full QuickLook-style resident/tray application; Spacebar quick-preview, PDF/media engines, and a background updater are not part of the native handler.

The installer offers optional desktop and per-user sign-in shortcuts, registers the Explorer handler for the current user under HKCU, and adds an uninstall entry under that user's Apps list. It installs without administrator privileges and removes its COM/extension registration, files, shortcuts, and startup entry when uninstalled. In File Explorer, enable Preview Pane with Alt+P and select a supported file. Windows 11's DWM rounded-corner preference is requested where supported; Windows 10 keeps its normal window frame.

## Brand assets

- Editable vector: `public/assets/alg-fastlock.svg`
- PNG: `public/assets/alg-fastlock.png`
- Multi-size ICO (16, 32, 48, 256 px): `public/assets/app.ico`
- NSIS bitmaps: `installer/assets/`

Regenerate PNG/ICO with Python 3 and Pillow installed: `python scripts/render-brand.py`. The release job uses ImageMagick to regenerate the NSIS welcome/header BMPs.

## Build / publish

- Pushes to the Arena working branch also run the Windows build and upload `ALG-FASTLOCK-Setup.exe`, `SHA256SUMS.txt`, and release notes as a 14-day GitHub Actions artifact. Download it from the completed run's **Artifacts** section.
- Push a semantic version tag such as `v1.2.3`, or run **Actions → Windows installer release → Run workflow** and enter `v1.2.3` (leave blank to generate a unique `v0.0.<run>` tag), to create a GitHub Release.
- The `windows-latest` job installs Node, NSIS, and ImageMagick; builds the static bundle; compiles the per-user NSIS setup; optionally signs it; and computes SHA-256.
- Generated release notes call out the package scope, Windows and .NET Desktop Runtime requirements, signature state, install steps, and checksum. The handler is a native Explorer COM preview extension, but this is not a full resident/tray QuickLook application.

The workflow accepts only `vMAJOR.MINOR.PATCH` tags. It creates the tag for a manual run if that tag does not already exist.

## Trusted Authenticode signing

Configure repository Actions secrets:

- `WINDOWS_PFX_BASE64`: base64 encoding of a trusted code-signing PFX (for example, `certutil -encode` output needs the PEM wrapper removed; provide the raw base64 bytes).
- `WINDOWS_PFX_PASSWORD`: password protecting that PFX.

The workflow imports the certificate only into the ephemeral runner's current-user store, requires a private-key code-signing EKU, signs the setup with SHA-256 plus an RFC 3161 timestamp, verifies it, and removes the temporary PFX. Without both secrets the installer is released unsigned and this is stated in the release description. No self-signed certificate is generated: a self-signed publisher is not trusted by Windows and does not improve SmartScreen reputation; it could mislead users into believing the build has a trusted publisher. A real, reputation-bearing certificate is needed for that.

The workflow Authenticode-signs the installer plus the managed preview-handler DLL and its COM host DLL when a trusted PFX is configured. The browser frontend remains static HTML/CSS/JavaScript; Explorer activates the preview handler in-process through the generated .NET COM host.

## Verify a download

Download `SHA256SUMS.txt` beside the setup and run:

```powershell
Get-FileHash .\ALG-FASTLOCK-Setup.exe -Algorithm SHA256
```

Compare the resulting hash to the `ALG-FASTLOCK-Setup.exe` row in the checksum file and release page.
