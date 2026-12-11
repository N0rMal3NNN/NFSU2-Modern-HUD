# FRONTVEX v0.12.8.29 — Connection & Messages Hotfix

**Public BETA (Chromium) · December 11, 2026**

- News API connectivity repaired on the existing server.
- Messages lists now display saved or pending conversations only. Deleting the final message hides the empty conversation; Friends remain unchanged.
- Opening a conversation marks incoming messages as read locally, including while offline. Read receipts remain queued for current friends.
- Preserve Read status when a P2P read receipt arrives before the delivery acknowledgment.
- Prevent a displaced game tab from automatically taking over the signaling connection again after renewal or storage updates. Explicit Communication activation or manual registration can reconnect.
- Restore communication after a persisted browser page restore (BFCache); existing backoff, policy requirements and car-feed rules remain in place.
- Includes the continuous AI Tutorial and performance/stability improvements from the unpublished PC builds.
- No additional browser permissions, registration protocol changes, Mobile update or Cloudflare changes in this client release.
- Mobile Userscript BETA 5 remains the public mobile version.

**Validation:** 30/30 local simulated tests passed across private Admin and public Chromium builds, including ECDSA registration signatures, simulated Turnstile frame binding, receipt validation, reconnect and Messages regressions. JavaScript syntax, manifest references and ZIP integrity checked. Live registration/Turnstile and two-player P2P testing remain pending.

**Public ZIP SHA-256:** `db77db5f140535df69bb94966cd4d9f21dfaaf3a5f2531fb7047d3b22e3f3834`

Update the existing unpacked extension folder in place; do not uninstall or erase storage. See [Installation & update guide](INSTALLATION.md).
