# Spec Kit adoption (Codex)

Status: documentation bootstrap only. Official Specify CLI and Codex integration have not been initialized or executed in this repository by the chat environment.

This branch starts from the published v0.12.8.19 baseline. It adds a project-specific constitution and agent instructions without changing runtime code, release binaries or version metadata.

## Initialize locally

Prerequisites: Git, uv, Codex CLI, authorized repository access. In a clean local clone:

```powershell
git fetch origin
git switch development/speckit-adoption
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.6
specify init --here --force --integration codex --script ps
git status
git diff
```

For a new local tracking branch, use `git switch --track origin/development/speckit-adoption`. Use `--script sh` for Bash if appropriate. Review generated files and preserve the existing constitution and AGENTS instructions before committing. Do not merge to main automatically. Verify installed Codex skills and CLI availability.

In Codex, use the installed Spec Kit skills (e.g. `$speckit-specify`, `$speckit-plan`, `$speckit-tasks`), inspect their actual availability, then proceed one bounded feature at a time. For existing bugs use the supported bug-fix workflow or scoped specification, with recorded reproduction and verification evidence.

Official references:
- https://github.com/github/spec-kit
- https://github.com/github/spec-kit/blob/main/docs/how-to/existing-projects.md
- https://github.com/github/spec-kit/blob/main/docs/integrations/codex.md

Do not add private server/admin architecture or secrets to this public repository, including development branches.
