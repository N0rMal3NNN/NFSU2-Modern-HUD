# December game feed compatibility

Status: scoped development work; public implementation and release not authorized. The public baseline remains unchanged. A local experimental implementation has been prepared; it is not evidence of compatibility in the live game.

## Specification
- Use only documented, read-only Car and View Feeds. Exclude Snow and Snowstorm until a supported interface is documented and verified.
- Improve cockpit overlay anchoring by reusing car-local camera geometry from windshield tracking, preserving calibration and existing visual settings. Retain the previous behavior when tracking data are unavailable or invalid.
- Position the Modern HUD using the documented game picture bounds when available; keep existing offsets and fallback behavior. Do not assume the game's separate HUD aspect setting is exposed.
- Treat missing/contradictory weather data as unknown. Improve local coaching without changing the existing recording schema or blaming necessary speed reduction in sharp turns.
- Reduce redundant per-frame computations and UI writes without skipping telemetry events or changing storage, permissions, or online behavior.

## Acceptance and release gates
- [ ] Verify the actual target client baseline before integrating public source changes.
- [ ] Validate cockpit look-back, calibration, rain preview/drying, HUD placement, racing overlays, and local AI against the live game.
- [ ] Compare frame performance under identical game settings; do not claim unmeasured FPS gains.
- [ ] Verify in-place upgrade retains identity, ODO, profiles, contacts and settings.
- [ ] Review owner approval before any public archive, release metadata, or production deployment changes.

Rollback: keep the existing archive and installation directory; preserve storage and reload the prior version if a regression occurs. Detailed experimental implementation/evidence remains in the local test workspace. Official Specify CLI execution is not represented by this documentation update.
