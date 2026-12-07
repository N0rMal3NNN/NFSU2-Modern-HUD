# Internal light indicators — local test build
- Per-style compact transparent instrument-panel slots; custom gauge geometry or insufficient space uses external collision-checked fallback.
- Shared low/high beam slot; left/right arrows and hazard icon retain fixed positions.
- Standalone light toggle independent. Existing normalized Turbo feed preserved.
- Apply selected HUD profile preserves Phone/Laptop settings and current light switches. Full JSON import retains full restore behavior. Corner anchor fixed across HUD profile changes; explicit device size/placement/avoidance or viewport changes recalculate it.
- No server, permission, authentication, P2P or Desktop changes.
- Local fixture testing only; live game visual acceptance still required.
