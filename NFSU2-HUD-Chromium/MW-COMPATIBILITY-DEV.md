# FRONTVEX — Most Wanted compatibility, Phase 1 (DEV only)

One Chromium extension; the existing Underground 2 entries are unchanged. A narrowly scoped content script for `https://nfsrevived.com/mw/*` subscribes to the documented read-only car feed and mounts a minimal test HUD only in `#ext-overlay` under `#stage`. It shares the existing extension HUD enable switch. No police integration, cloud calls, synthetic input, game memory access or page-storage access. No release version or download metadata changes.

This is a bootstrap probe, not full compatibility. The supplied feed documentation uses `nfsu2` message tags; the live MW endpoint and field semantics have not been verified. Unknown protocols fail closed. The existing U2 scripts must not be enabled on MW wholesale before auditing them.

## Manual acceptance gates
- Load this branch unpacked as one extension; open both games, separately and concurrently. Verify U2 is unchanged and MW has no old U2 scripts.
- In MW, start Free Roam; verify HUD appears only after documented feed-ready and valid car messages, with correct speed/units, RPM, gear and map.
- Test countdown, pause, menu, replay, finish, loading, tab visibility and fullscreen. Check stale HUD disappears and feed recovers after returning.
- Toggle existing popup HUD checkbox; both games should honor it. Check no DOM roots outside documented overlay, no game-site storage writes, no synthesized inputs and no extra network traffic.
- Compare FPS and console errors with extension disabled/enabled. Do not claim zero anti-cheat marks until validated.
- Verify U2 regression before expanding shared modules. Audit game-specific storage, map coordinates, race kinds, Cloud/backend origin checks and settings before enabling each module.
- Police features deferred. No public release or main merge in Phase 1.
