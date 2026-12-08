# FRONTVEX v0.12.8.26 Public BETA — Advanced AI Intelligence & Official Telemetry

**Release candidate: December 8, 2026 · Chromium desktop extension**

A cumulative read-only integration of the documented NFSU2.xyz Car Feed and View Feed. It does not alter game physics or add game controls.

## What's new

- **Drag HUD:** dedicated customizable speedometer, launch and run information, reactive shift indicators, Over-Rev Meter, independent layout controls, and stable Power / Mass through race start. No predictive shift indicators.
- **My Car:** game-reported engine power, mass, power-to-weight, drivetrain, gear ratios, final drive, torque curve and drift summaries. Clearer number formatting and units in Driving Coach.
- **Advanced AI Intelligence 2.0:** local sampled RPM and gear usage, estimated RPM transitions, engine load, normalized boost, throttle/brake/handbrake, nitrous, wheel slip, suspension travel, acceleration and nominal torque/power curve utilization. Up to eight selected corner summaries with entry/exit gear, braking lead, throttle recovery and matched-reference deltas where available. Unavailable data remains unknown; peaks and corner metrics are estimates, not proof of causation.
- **Drift-aware Advanced AI (server-side):** distinguishes normal driving, free-roam drift handling, assisted drift, drift events and mixed/unknown conditions. Clarifies wheel-slip velocity (m/s), slip angle (degrees), and sampled G-force; intentional drift is not automatically a driving error. Requires the corresponding server update.
- **Schema V3:** optional bounded same-session telemetry and two user-selected existing Performance Lab test summaries; exact preview and separate affirmative consent; no raw samples, vehicle instance identifiers or coordinates in AI payloads. Existing V2 servers remain compatible. A compatible server deployment and capability flags are required to send V3. Until then extended information remains local. Existing quotas and one-request generation are unchanged.
- **Performance Lab:** recorded vehicle and test-condition context, map, race, traffic, drift handling and impact/reset information. Existing comparisons retain their original context, and P2P share format is unchanged.
- **Map & race context:** official map/district and race-state detection, subject to available map datasets. No new map datasets.
- **View integration:** camera/Look Back handling, HUD visibility, rain/wetness, picture alignment and bounded feed recovery. Visual effects remain configurable and are not removed because of the game's Enhanced Graphics. Special camera states are internal checks.
- **Notification Center and privacy:** bounded session history, unread count, read/clear actions, race-aware suppression and controls for previews/history and optional official AI telemetry. No separate repair history, repair notifications or damage HUD. Existing Limp Mode remains unchanged.
- **Local Report stability:** improved recovery and diagnostics, local history failures do not prevent displaying a generated report.

## Validation and limitations

- Public candidate: 89 automated tests, 20 Advanced AI browser fixture checks and 7 full content-script offline integration checks passed. Admin candidate: 96 automated tests; corresponding AI and full content-script fixtures passed. Server contract fixture: 3/3 passed. These are not full live or FPS benchmarks.
- Official Vehicle Data and extended driving telemetry were confirmed in live gameplay on the private build. A live Schema V3 Advanced AI report completed successfully after the server gateway and JSON response hotfixes. A subsequent server-side drift-aware analysis update was merged; its production deployment and live AI response quality have not been independently verified. Full public regression and FPS benchmarks remain pending.
- No extra extension permissions, Police Pursuit HUD, Music integration or mobile Userscript update. Mobile BETA 5 remains unchanged.
- [Updated optional Advanced AI privacy notice](legal/2026-12-08.1/Advanced-AI-Notice.txt). Review status and applicable provider conditions are described in the notice. The existing registration policy version is unchanged.

## Updating

Replace files in the existing unpacked extension folder, reload the extension and refresh the game. Do not uninstall the extension to update. Keep the Recovery Key and local backup private. See [Installation & Update Guide](INSTALLATION.md).
