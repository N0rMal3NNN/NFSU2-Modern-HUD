# FRONTVEX v0.12.5 — Public Release Candidate

Desktop Chromium release candidate for the independent FRONTVEX gaming companion. Mobile Userscript BETA 5 is unchanged.

## What's new since v0.11.91

- **Live online services:** pseudonymous Frontvex number registration, Cloudflare Turnstile verification, optional communication and server-confirmed Rules & Privacy acceptance (policy 2026-11-29.1). Existing users must accept the updated policy.
- **Resource synchronization:** automatic checks and manual refresh for approved HUD icons, notification sounds, interior rain audio, credits and licenses. SHA-256 verification, local caching and bundled fallback. No remote executable code is downloaded.
- **Account Recovery (optional):** generate and securely save a recovery secret outside the extension. Recovery can replace the account device key; it does not restore local settings, contacts or messages.
- **Cloud Backup / Restore (optional):** save one server snapshot of supported HUD settings, profiles, odometers and aggregate driving statistics. Messages, friends, private/recovery keys and raw GPS/track traces are excluded. Backups use HTTPS but are not end-to-end encrypted. Close all game tabs before saving or restoring. Keep an independent local backup.
- **Interface and resource licensing:** updated navigation, resource status and bundled licensing information.

## Release status

Production registration and resource synchronization were confirmed in live testing. Account Recovery, Cloud Backup/Restore and resource rollback remain release-candidate features; comprehensive production verification is not documented. Online services may be interrupted or restricted. Global Leaderboards are not available.

## Installation

Download the public Chromium ZIP from [Downloads](DOWNLOADS.md). Extract it and load the NFSU2-HUD-Chromium folder. For upgrades, back up your data, replace the files in the existing installed folder and reload the extension rather than removing it. Preserve your browser profile. Do not share your recovery secret.

Read [Rules & Privacy](NFSU2-HUD-Chromium/RULES-AND-PRIVACY.txt) and the [Installation & Upgrade Guide](INSTALLATION.md). Support and privacy requests: contact@frontvex.com.

FRONTVEX is an independent fan project, not affiliated with or endorsed by Electronic Arts or NFSU2.xyz.
