# FRONTVEX 0.12.8.23 — Official Telemetry TEST

- Official signed turbo boost (−1 to +1); no invented PSI/BAR. Hides for non-turbo cars and missing/invalid feed data. Existing gauges and layout settings retained. Legacy simulation controls hidden. S2000 uses the former decorative temperature bar for boost.
- Optional independent Speedometer and Standalone light strips: headlights, high beam, left/right signals, hazards. Both default OFF. Hide inactive defaults ON; size 50–150%. Blinking follows `signals.lit`. Modern interior slot only if free; otherwise safe adjacent placement. If no clear slot exists, strip stays hidden.
- Responsive phone/laptop fit accounts for body/lift and guards invalid clamp ranges when Keep within screen is enabled.
- No new permissions or server protocol changes. No Desktop changes.

## Owner testing
Reload the unpacked extension in its existing folder and reload the game page. Keep the previous ZIP as rollback. In HUD settings enable Speedometer lights & turn signals; in Independent 2026 Status HUD enable Standalone headlights & turn signals. Test turbo/non-turbo, signals, hazards, high beam and your actual custom layouts. Test phone size at your real resolution.

## Validation and limitations
JavaScript syntax checked; Chromium offline synthetic Car Feed fixture tested positive and negative boost, non-turbo, lamp states and settings UI. Public fixture exercised style selector and 2D phone at 300% requested scale, 1920×1080, 1366×768, 1024×768. Real game, actual custom HUD placements, live account/network functions, and 3D phone/laptop are not certified. No deployment or GitHub push.
