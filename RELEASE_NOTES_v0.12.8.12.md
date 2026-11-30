# FRONTVEX v0.12.8.12 — 3D Characters Public RC

Desktop Chromium release candidate, 30 November 2026. Mobile Userscript BETA 5 is unchanged.

## 3D Characters
- Phone → 3D Characters: optional Driver Head and Passenger (3D / 3D Animation), separate settings inside the phone.
- Optional model downloads directly from GitHub Raw, verified against fixed SHA-256 hashes and stored locally. No model download traffic is routed through Cloudflare. Delete removes downloaded resources while retaining calibration.
- Independent parked references for both passenger models; initial calibration waits for a stable stopped vehicle. Manual Set parked reference remains available while stopped.
- Animated passenger speed 100–200% (default 150%); render quality 80–150% (default 100%).
- Experimental Skyline cockpit calibration; behavior on other cars, cameras and devices may vary.

**Known issue — Driver Head / Look Back:** The optional 3D Driver Head may obstruct the view when using the game's Look Back camera. A fix is planned for the next version. Until then, disable Driver Head if it interferes with driving.

## Credits and licenses
[Third-party model credits and licenses](3d-assets/LICENSES/CREDITS.txt). CC0 and CC BY 4.0 are asset-specific and do not change the software license. The model packages are free. The static model is split for GitHub browser upload; the client reconstructs and validates the original bytes.

## Online services and limitations
Existing legal/security policy 2026-11-30.3 remains unchanged. The public extension does not deploy the private Web Admin Panel or change live Server Controls. This RC requires in-game verification of model downloads, rendering and calibration after publishing. Preserve local settings by upgrading the existing unpacked extension folder; see [installation guide](INSTALLATION.md).
