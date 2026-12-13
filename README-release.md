# ALG-FASTLOCK Windows distribution

## What this repository can release today

This checkout contains a Vite/React browser-based product demonstration, not a Windows desktop application. There is currently no .NET project, native Explorer preview handler, tray process, or self-updater executable to publish. The workflow therefore packages the built static demo in an NSIS installer named `ALG-FASTLOCK-Setup.exe`; installed shortcuts open its local `index.html` in the user's default browser. It does **not** install native Explorer integration or provide an in-app binary updater. The web page's release panel checks the public GitHub Releases API and links to published assets.

The installer offers optional desktop and per-user sign-in shortcuts, registers an uninstall entry under the current user's Add/Remove Programs registry key, installs without administrator privileges, and removes its files/shortcuts/startup entry when uninstalled. Windows 11's DWM rounded-corner preference is requested where supported; Windows 10 keeps its normal window frame.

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
- Generated release notes call out the exact package scope, Windows requirements, signature state, install steps, and checksum. Review them before treating the demo installer as a native app release.

The workflow accepts only `vMAJOR.MINOR.PATCH` tags. It creates the tag for a manual run if that tag does not already exist.

## Trusted Authenticode signing

Configure repository Actions secrets:

- `WINDOWS_PFX_BASE64`: base64 encoding of a trusted code-signing PFX (for example, `certutil -encode` output needs the PEM wrapper removed; provide the raw base64 bytes).
- `WINDOWS_PFX_PASSWORD`: password protecting that PFX.

The workflow imports the certificate only into the ephemeral runner's current-user store, requires a private-key code-signing EKU, signs the setup with SHA-256 plus an RFC 3161 timestamp, verifies it, and removes the temporary PFX. Without both secrets the installer is released unsigned and this is stated in the release description. No self-signed certificate is generated: a self-signed publisher is not trusted by Windows and does not improve SmartScreen reputation; it could mislead users into believing the build has a trusted publisher. A real, reputation-bearing certificate is needed for that.

Only the installer is Authenticode-signable in this checkout. The web application is a static HTML/CSS/JavaScript bundle, not a Windows executable. When a native `.exe` or `.msi` project is added, sign that output in the same signing step before producing the installer.

## Verify a download

Download `SHA256SUMS.txt` beside the setup and run:

```powershell
Get-FileHash .\ALG-FASTLOCK-Setup.exe -Algorithm SHA256
```

Compare the resulting hash to the `ALG-FASTLOCK-Setup.exe` row in the checksum file and release page.
