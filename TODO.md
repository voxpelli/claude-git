# TODO

Actionable open chores. Roadmap items live in `VISION.md`; cross-plugin items
live in the `SYNERGY-*.md` files. This file is only for concrete, do-able tasks
that would otherwise get lost in retro prose.

## sem MCP activation (cross-environment)

The 0.7.0 sem MCP integration is not fully activated everywhere. The skill's
graceful degradation *masks* an incomplete setup — a run on an unprovisioned
machine looks identical to "sem not installed" — so close these explicitly:

- **Open** — Paste the 6 `mcp__sem__*` entries into `~/.claude/settings.json`
  `permissions.allow` (the file is harness-protected, so this is a manual edit):
  `sem_entities`, `sem_diff`, `sem_blame`, `sem_impact`, `sem_log`, `sem_context`.
- **Open** — Push the sem routing stanza committed to the dotfiles repo `main`
  (currently unpushed → other environments don't get it).
- **Open** — Verify activation on each machine with `claude mcp list | grep sem`.

## Validator self-test (pre-existing gap)

- **Open** — Add a `--test` self-test to `validate-plugin.mjs` covering
  `validateMcpPrefixes` (known prefix passes, unknown prefix errors) and
  `auditToolReferences` (a prose `mcp__*__*` token missing from `allowed-tools`
  errors), following the `check-portability.mjs --test` precedent. Coordinate
  with the vp-beads validator convergence noted in `SYNERGY-vp-beads.md` rather
  than growing a bespoke vp-git-only test.
