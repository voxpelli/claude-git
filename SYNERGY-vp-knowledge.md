# SYNERGY-vp-knowledge

Tracking cross-project synergy with [vp-knowledge](https://github.com/voxpelli/vp-claude).

## Shared Patterns

- **Plugin scaffolding shape** (2026-05-04) — Both plugins share:
  `.claude-plugin/plugin.json` manifest, `package.json` with `npm run check`
  orchestrator (vp-git: `run-p check:*`; vp-knowledge: sequential `&&` —
  diverges here), root-level `validate-plugin.mjs`, MIT license, `voxpelli`
  author, identical remark devDeps stack (`remark-cli`, `remark-frontmatter`,
  `remark-preset-lint-consistent`, `remark-preset-lint-recommended`,
  `js-yaml`, `npm-run-all2`).
  Status: aligned · Last verified: 2026-05-19

- **`validate-plugin.mjs` tool-reference audit** (2026-05-04) — Both
  plugins maintain a root-level `validate-plugin.mjs` that audits
  `mcp__*__*` tool patterns mentioned in skill prose against declared
  `allowed-tools` frontmatter. From vp-claude's side: 358 lines vs
  vp-git's 330 (28-line gap, plugin-specific extensions including the
  gardener read-only invariant and `KNOWN_MCP_PREFIXES` allowlist). Strong
  extraction candidate alongside vp-beads's mirror entry — see
  `SYNERGY-vp-beads.md` Extraction Candidates ("Paired bundle:
  `@voxpelli/claude-plugin-tools`").
  Status: drifting · Last verified: 2026-05-06

## Divergences

- **Hooks/agents/skills scope** (2026-05-04) — vp-claude has 14 skills, 4
  agents, 5 hooks. vp-git has 2 skills (`rebase-validate`, `stack-cascade`),
  0 agents, 0 hooks. Domain choice — vp-git is a focused git-safety-skill
  plugin with no runtime intervention surface; vp-claude is a multi-skill
  BM platform.
  Convergence path: accept-difference · Reason: different plugin domains
  justify different scope.

## Extraction Candidates

- **`check-portability.mjs` portability lint** (2026-05-06) — vp-git ships
  a root-level portability lint (warn-only) flagging `${CLAUDE_PLUGIN_ROOT}`
  and `../` references that won't resolve outside Claude Code, with
  `claude-only: true` opt-out. Reciprocates vp-knowledge's "adopt-soon"
  entry on their side. Strong co-extraction candidate alongside
  `plugin-utils.mjs` for a `@voxpelli/claude-plugin-tools` bundle.
  Source: `check-portability.mjs` · Readiness: ready · Effort: trivial

- **`plugin-utils.mjs` shared utility module** (2026-05-06) — vp-git
  extracted `ROOT`, `formatError`, `formatWarn`, `extractFrontmatter` into
  a separate module consumed by both `validate-plugin.mjs` and
  `check-portability.mjs`. vp-knowledge inlines the same helpers in its
  358-line validator. Reciprocates vp-knowledge's "consider" entry —
  co-extract with check-portability.mjs.
  Source: `plugin-utils.mjs` · Readiness: ready · Effort: trivial

- **`skill-check` spec validator (pilot)** (2026-05-06) — vp-git runs
  `npx --yes skill-check check --no-security-scan` as `check:spec`, with
  `skill-check.config.json` suppressing two rules that conflict with
  Claude Code conventions (`allowed_tools_format`, `unknown_fields`).
  Framed as a pilot per commit `b021249` — reassess adoption after a
  release cycle. Reciprocates vp-knowledge's "consider" entry.
  Source: `package.json` `check:spec` + `skill-check.config.json` ·
  Readiness: proof-of-concept · Effort: trivial

## They Have / We Don't

_No entries yet._
