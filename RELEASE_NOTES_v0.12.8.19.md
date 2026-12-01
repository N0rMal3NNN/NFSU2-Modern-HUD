# FRONTVEX v0.12.8.19 — Driving Coach & Advanced AI Public LIVE BETA

**Released: December 2, 2026**

A major FRONTVEX update introducing intelligent driving analysis, advanced vehicle configuration, improved performance testing and an optional cloud-powered AI service.

## Local AI Driving Coach

- Free local driving analysis without AI credits.
- Driving session recording with selectable race types and driving goals.
- Detailed driving reports with strengths, weaknesses and recommendations.
- Route and corner analysis.
- Analysis of acceleration, braking, cornering and driving consistency.
- Reference runs and driving performance comparisons.
- Vehicle-specific upgrade and Dyno recommendations.
- Analysis confidence and accuracy warnings.
- Adaptive Local AI based on saved driving evidence and user feedback.

## Advanced AI Driving Coach

- Cloud-powered AI analysis using Google Gemma 4 through Cloudflare Workers AI.
- Detailed driving reports and personalized recommendations based on recorded game metrics.
- Analysis of vehicle configuration, installed upgrades, Dyno settings and driving conditions.
- Estimated corner profiles with optional manual corrections.
- Support for up to three previous structured report summaries.
- Full data preview and explicit consent before each AI request.
- AI report progress indicator, completion notification and optional sound.
- Initial daily allowance of four AI requests per registered player, subject to service availability and global limits.

## AI History & Memory

- Up to 50 Local AI reports.
- Up to 50 Advanced AI reports.
- Up to 50 feedback entries.
- Report filtering, viewing, exporting and individual deletion.
- Configurable AI memory and adaptive learning.
- Driving profile reset.
- Complete AI memory deletion.
- Previously generated reports can be viewed without consuming AI credits.

## Custom Local AI

- Custom declarative AI rule editor.
- Copy AI code template and generation instructions.
- Test custom rules against recorded driving metrics.
- Apply custom analysis rules locally.
- Restore the default Local AI algorithm at any time.
- No execution of arbitrary custom JavaScript.

## Vehicle Intelligence

- Reference catalog covering 34 vehicles.
- Extended vehicle configuration and physics profiles.
- Improved recording of installed and available performance upgrades.
- Unique upgrade availability tracking.
- Vehicle-specific reference gear ratios.
- Improved vehicle and setup comparison context.

## Dyno Setup

- Dedicated Dyno Setup section.
- Save and manage manually declared tuning profiles.
- Confirm whether saved Dyno settings match the game.
- Integration with Performance Tests and AI Driving Coach.
- Compare measured results before and after tuning adjustments.

## Improved Performance Lab

- New guided four-step comparison workflow:
  1. Record baseline Run 1.
  2. Change or confirm the vehicle setup.
  3. Record comparison Run 2.
  4. Compare the two recorded runs.
- Start a new comparison without deleting previous tests.
- Improved test-condition tracking.
- Improved filtering of extreme G-force samples.
- Extended performance and vehicle setup comparisons.

## Interface & Quality of Life

- New expandable Driving Coach window.
- Movable and resizable AI interface.
- Adjustable interface scale.
- Improved My Car navigation.
- Persistent navigation tabs.
- New Keep Phone Within Screen option.
- Improved phone positioning when resizing the browser.
- Updated account recovery and backup instructions.

## Software Update System

- Automatic update checks every 60 minutes.
- Five-minute manual update request cooldown.
- One update notification per release and browser profile.
- Improved Software Update interface.
- Built-in safe update instructions.
- Updates remain manually installed.

## Privacy & Security

- New optional [Advanced AI Privacy Notice](legal/2026-12-01.1/Advanced-AI-Notice.txt).
- Explicit consent required before each Advanced AI request.
- Structured game metrics are sent to the AI provider without account identifiers or raw location coordinates.
- Local AI remains available without cloud AI processing.
- Existing mandatory online policy remains unchanged.
- Improved warnings about account recovery and extension reinstallation.

## Important

FRONTVEX Driving Coach is an experimental gaming analysis tool. AI recommendations may be inaccurate and should be evaluated through multiple controlled in-game tests.

**Do not uninstall your existing FRONTVEX extension when updating.** Save your Recovery Key and replace the files inside your existing extension folder.

Mobile Userscript BETA 5 remains unchanged.

FRONTVEX is an independent fan project and is not affiliated with Electronic Arts or NFSU2.xyz.

## Updating safely

Download the [latest Chromium archive](downloads/NFSU2_Modern_HUD_LATEST_Chromium.zip) or the [numbered v0.12.8.19 archive](downloads/NFSU2_Modern_HUD_v0_12_8_19_Chromium.zip). Save your Recovery Key privately and make a local safety backup before updating. Close the game tabs, replace files in the existing extension folder, and reload the existing extension entry. Do not uninstall or register a new account just to update. See the [installation guide](INSTALLATION.md).

## Privacy and limitations

Advanced AI is optional and requires explicit consent before report generation. Local analysis can be used independently. Reports and simulated or estimated telemetry should not be treated as verified real-world vehicle measurements. Online services remain experimental; availability, report accuracy and in-game performance are not guaranteed. See the [current legal documents](legal/README.md). Legal review remains pending.

FRONTVEX is an independent fan project and is not affiliated with or endorsed by EA or NFSU2.xyz. Feedback and privacy requests: contact@frontvex.com.
