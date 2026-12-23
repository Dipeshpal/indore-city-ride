# Codex project setup

The repository entry point is [AGENTS.md](../AGENTS.md). It links the
[rules](RULES.md) and the shared [.agents](../.agents/) workspace.
Use `$indore-map` for geographic work and `$indore-ride-review` for browser review.

Keep the source of each skill in one place under `.agents/skills/`.
Install [Shipyard](https://github.com/Dipeshpal/shipyard) separately if needed.
Local credentials, approval settings, session history and user profiles belong
in the user's own environment.
