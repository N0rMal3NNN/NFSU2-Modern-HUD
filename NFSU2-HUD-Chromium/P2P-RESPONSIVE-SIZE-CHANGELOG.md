# FRONTVEX 0.12.8.20 — Public BETA

- P2P protocol 2 keeps communication alive without Car Feed when authorized by the server. Legacy fallback is retained. Driving-only race/performance packets and AI remain feed-gated.
- Responsive Phone base size follows viewport dimensions above 1920 × 1080; existing smaller-screen fit rules remain. Manual size range is 50–300%. Existing Keep within screen setting limits effective size.
- Correct version labels in manifest and popup.
- This build is for controlled testing until real two-client message delivery, viewport fit, and the server rollout are verified. The server currently allows protocol 2 only for explicitly listed account IDs. No Admin functions were imported into the public build.
