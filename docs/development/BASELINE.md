# FRONTVEX development baseline

Recorded 2026-12-02.

- Public release: desktop v0.12.8.19 Public LIVE BETA; mobile Userscript BETA 5 unchanged.
- Main baseline: `9412b2e0a035092d51cca478ce5031b916e56168`.
- Public release details: [release notes](../../RELEASE_NOTES_v0.12.8.19.md).
- Download and upgrade references: [downloads](../../DOWNLOADS.md), [installation](../../INSTALLATION.md).
- Current online policy documents: [legal](../../legal/README.md). Documentation does not establish production behavior; inspect and test the relevant implementation.
- Verified 2026-12-02: the public ZIP from the file library matches the GitHub Latest ZIP exactly by Git blob SHA-1: `4afd35c5ed36414fe4a37b22a4fffe41bf3eaf15`. Size 1,997,870 bytes; SHA-256 `cdf5296c9bed0625cc04e060ebfd54eed55d57b42c152f9f289d5dbd96b4d672`. ZIP CRC integrity check passed; embedded manifest is 0.12.8.19 (91 files).
- Main and feature/driving-coach-local-core checked-in manifests still declare 0.12.8.12. The .19 ZIP includes additional coach tuning, comparison, insights and advanced v2 modules. Use the verified public .19 ZIP, not those older source trees, as the client development baseline. Reconcile source in a development workspace before feature edits. No live runtime or server test performed.
- Existing draft PRs are not automatically merged. Production deployment, private admin/server specifications and confidential test evidence belong in an authorized private workspace.

## Candidate next-version client work

Target v0.12.8.20; all items below are planned, not implemented or verified.

- Review compatibility with official Car Feed and View Feed, game-state handling, clutch display and feed diagnostics.
- Verify AI settings persistence and telemetry input validation.
- Review dynamic 3D lighting.
- Investigate reported Rain behavior and preserve existing windshield effects and performance.
- Correct 3D Driver Head placement during Look Back; evaluate reuse of windshield tracking as supplemental stabilization, not a replacement for body anchoring. Verify camera changes, recovery and absence of double-applied movement. Preserve Render Quality settings.
- Private administration, account lifecycle and server-security work require separate private specifications and review; do not publish operational details here.

For each bounded feature or bug, create a separate specification, plan, task checklist and evidence record. Record owner-approved decisions and unresolved questions.
