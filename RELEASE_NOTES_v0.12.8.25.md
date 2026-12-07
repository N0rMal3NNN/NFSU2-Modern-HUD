# FRONTVEX v0.12.8.25 — Official Telemetry & HUD Update

**December 7, 2026 · Public BETA · Chromium**

## New and improved
- **Official Turbo Feed:** replaces the simulated boost estimate with the game's signed, normalized boost value (−1 to +1). Supports vacuum, zero boost and positive boost; automatically hides the gauge on non-turbo cars. No inferred BAR/PSI values.
- **Light indicators:** headlights, high beam, left/right turn signals and hazards are synchronized with the official Car Feed. Turn signal blinking follows `signals.lit`. Separate optional controls for Speedometer and Standalone HUD, with adjustable size and inactive visibility.
- **Instrument layout:** calibrated internal slots for all 12 default speedometer styles, symmetric left/right arrows around a shared central low/high-beam icon, fixed slots and safe external fallback for custom layouts.
- **Phone & Laptop:** light indicators remain active while FRONTVEX Phone, Laptop or Settings is open and the corresponding HUD is visible. Applying a Speedometer Profile preserves device positions, sizes and light settings. Improved responsive device fitting.

## Compatibility & validation
- Local Chromium fixture: all 12 default speedometer styles passed internal placement and arrow symmetry checks; Phone/Laptop open, feed-driven blinking, independent HUD visibility, profile persistence and no JavaScript runtime errors passed in both builds. Live-game owner acceptance is pending.
- No changes to server protocol, account registration, P2P, permissions or Desktop application. Existing online service availability remains subject to server configuration. Mobile Userscript BETA 5 is unchanged.
- Update the existing unpacked extension folder and reload it; do not uninstall or erase local storage. Keep the previous version as rollback.
