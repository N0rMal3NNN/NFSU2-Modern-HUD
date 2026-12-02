# FRONTVEX agent instructions

Read `.specify/memory/constitution.md`, `docs/development/BASELINE.md`, the relevant source code, and the active feature specification before changing anything. Treat these documents as maintained project context, not proof that a feature exists. Verify actual build and deployment state. After each change, update the relevant specification and task status, record evidence and unresolved limitations. Never mark tests passed unless run.

Work in a development branch. Do not update main, public ZIP archives, version metadata, or production infrastructure without explicit release authorization. The public repository must not contain private server implementation, credentials, private admin configuration or confidential operational details. Use a separately authorized private workspace for those specifications.

For CLI initialization see `docs/development/SPEC-KIT-SETUP.md`.
