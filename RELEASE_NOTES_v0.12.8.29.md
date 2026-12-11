# FRONTVEX — PC Connection & Messages Hotfix

- News API connection repaired on the existing server.
- Messages list displays real saved/pending conversations; deleted empty chats disappear; Friends are unchanged.
- Automatically mark opened conversations as read, including offline; queue P2P receipts.
- Preserve read status when a read receipt arrives before a delivery ACK.
- Prevent an automatically renewed or storage-updated displaced game tab from repeatedly taking over the signaling socket; explicit Communication activation or manual registration can reconnect.
- Resume the connection on a persisted page restore (BFCache); retain existing rate limits and car-feed gating.
- Includes the continuous AI Tutorial and performance stability improvements from the previous unpublished PC builds.
- No Mobile, Cloudflare, permissions, registration protocol, or server changes in this package.
- Real two-player registration/P2P/Turnstile smoke test is still required.
