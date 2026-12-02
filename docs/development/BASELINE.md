# FRONTVEX development baseline

Recorded 2026-12-02.

- Public release: desktop v0.12.8.19 Public LIVE BETA; mobile Userscript BETA 5 unchanged.
- Main baseline: `9412b2e0a035092d51cca478ce5031b916e56168`.
- Public release details: [release notes](../../RELEASE_NOTES_v0.12.8.19.md).
- Download and upgrade references: [downloads](../../DOWNLOADS.md), [installation](../../INSTALLATION.md).
- Current online policy documents: [legal](../../legal/README.md). Documentation does not establish production behavior; inspect and test the relevant implementation.
- Public ZIP and checked-in source may differ. Identify the precise source snapshot for the installed public binary before starting implementation. The release archive was uploaded separately; do not assume a development branch matches it.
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
