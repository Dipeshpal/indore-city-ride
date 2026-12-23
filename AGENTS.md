# Indore City Ride

Start with [project rules](.codex/RULES.md) and [handoff](.agents/HANDOFF.md).
Use [project context](.agents/PROJECT-CONTEXT.md) for architecture and history.
Read [contributing](CONTRIBUTING.md) before preparing a PR.

## Browser work

Before any browser task run `bc recall <site>` using Shipyard browser control.
On Windows, if bc is missing from PATH, use
`python "$env:USERPROFILE/.agents/skills/shipyard-browser-control/scripts/bc.py" recall <site>`
with the actual domain. Record corrected mistakes and successful multi-step
flows with `bc learn`. Keep personal browser memory outside the repository.

## Project skills

- [indore-map](.agents/skills/indore-map/SKILL.md) for map extraction, buildings, shop signs and clearance.
- [indore-ride-review](.agents/skills/indore-ride-review/SKILL.md) for gameplay, visual and mobile review.
- [indore-graphics](.agents/skills/indore-graphics/SKILL.md) for lighting, materials, post-processing, actors and frame budgets.

See [shared memory](.agents/memories/README.md) for durable project decisions.
