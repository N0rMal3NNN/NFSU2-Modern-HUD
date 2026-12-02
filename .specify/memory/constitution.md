# FRONTVEX Development Constitution

Version 1.0.0 — 2026-12-02 — initial development draft

## I. Preserve user data and compatibility
Existing FVX identity, odometer (ODO), profiles, settings, contacts and locally retained history must survive supported in-place upgrades. Changes to storage schemas require compatible migration, regression tests and recovery guidance. Never require uninstalling an extension for routine upgrades.

## II. Performance first
Reuse existing feeds and rendering work where practical. Avoid unnecessary polling, duplicate frame loops and unbounded storage. Measure actual browser/game performance for changes that affect rendering, telemetry or analysis. Record unmeasured performance as unknown.

## III. Evidence-based telemetry
Use supported read-only game telemetry. Explicitly distinguish observed values, estimates, missing or stale data and manually declared values. Do not fabricate metrics or assume a feed is available. Keep local functionality usable when online services are unavailable.

## IV. Privacy and security by design
Keep public client code and documentation separate from private operational implementation. Never publish credentials, recovery secrets, private keys or confidential infrastructure details. Preserve consent and existing policy requirements. Any privileged functionality must be authorized server-side; client UI alone is not an access control.

## V. Specification and regression testing
Before implementation, define scope, acceptance criteria, dependencies, migration and rollback needs. Inspect the actual baseline and preserve unaffected behaviors. Test happy paths, failure paths and regressions. Distinguish automated tests, manual browser tests and production verification. Do not invent evidence.

## VI. Controlled releases
Development is isolated from public release. Explicit owner approval is required before publishing a new build or changing public update metadata. Verify archive identity, installation, version, documentation and compatibility. Keep previous releases and rollback guidance. Never merge an unrelated or stale branch to publish a binary release.

## Governance
Read these principles before changing the project. Track decisions, changes and outstanding issues in versioned documents. Changes to these principles require owner review and a dated version update. Where actual code or tests conflict with a specification, report the conflict and resolve it explicitly rather than silently assuming compliance.
