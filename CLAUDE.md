@AGENTS.md

For work transferred from Codex, read @.agents/HANDOFF.md and check the local
diff and GitHub branch state before continuing. Shared skills are linked in
AGENTS.md. Read the relevant SKILL.md directly if it is not in your skill picker.

Claude Code project files live in `.claude/`: `settings.json` holds shared
permissions (personal overrides go in the ignored `settings.local.json`), and
`.claude/skills/*` are thin entry points to the shared `.agents/skills/*`.
