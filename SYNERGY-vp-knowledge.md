# SYNERGY-vp-knowledge

Tracking cross-project synergy with [vp-knowledge](https://github.com/voxpelli/vp-claude).

## Shared Patterns

- **Plugin scaffolding shape** (2026-05-04) — Both plugins share:
  `.claude-plugin/plugin.json` manifest, `package.json` with `npm run check`
  orchestrator (`run-p check:*`), root-level `validate-plugin.mjs`, MIT
  license, `voxpelli` author, identical remark devDeps stack
  (`remark-cli`, `remark-frontmatter`, `remark-preset-lint-consistent`,
  `remark-preset-lint-recommended`, `js-yaml`, `npm-run-all2`).
  Status: aligned · Last verified: 2026-05-04

- **`validate-plugin.mjs` tool-reference audit** (2026-05-04) — Both
  plugins maintain a root-level `validate-plugin.mjs` that audits
  `mcp__*__*` tool patterns mentioned in skill prose against declared
  `allowed-tools` frontmatter. From vp-claude's side: 358 lines vs
  vp-git's 330 (28-line gap, plugin-specific extensions including the
  gardener read-only invariant and `KNOWN_MCP_PREFIXES` allowlist). Strong
  extraction candidate alongside vp-beads's mirror entry — see
  `SYNERGY-vp-beads.md` Extraction Candidates ("Paired bundle:
  `@voxpelli/claude-plugin-tools`").
  Status: drifting · Last verified: 2026-05-04

## Divergences

- **Hooks/agents/skills scope** (2026-05-04) — vp-claude has 14 skills, 4
  agents, 5 hooks. vp-git has 1 skill (`rebase-validate`), 0 agents, 0 hooks.
  Domain choice — vp-git is a focused git-safety-skill plugin with no runtime
  intervention surface; vp-claude is a multi-skill BM platform.
  Convergence path: accept-difference · Reason: different plugin domains
  justify different scope.

## Extraction Candidates

_No entries yet._

## They Have / We Don't

_No entries yet._
