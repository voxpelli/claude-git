# SYNERGY-vp-beads

Tracking cross-project synergy with [vp-beads](https://github.com/voxpelli/claude-beads).

## Shared Patterns

- **Plugin scaffolding shape** (2026-05-06) — Both plugins share:
  `.claude-plugin/plugin.json` manifest, `package.json` with `npm run check`
  orchestrator (`run-p check:*`), root-level `validate-plugin.mjs`, MIT
  license, `voxpelli` author, identical remark devDeps stack (`remark-cli`,
  `remark-frontmatter`, `remark-preset-lint-consistent`,
  `remark-preset-lint-recommended`, `js-yaml`, `npm-run-all2`).
  Status: aligned · Last verified: 2026-05-06

- **`validate-plugin.mjs` tool-reference audit** (2026-05-06) — Both
  plugins maintain a root-level `validate-plugin.mjs` that audits
  `mcp__*__*` tool patterns in skill/agent prose against declared
  `allowed-tools`/`tools` frontmatter. vp-beads 435 lines (recent
  additions: workflow N (Name) convention audit, post-Wave-5 polish) vs
  vp-git 330 — 105-line gap, the largest validator drift across the
  three plugins. Cross-references vp-beads's existing `SYNERGY-vp-knowledge.md`
  entry and the proposed `@voxpelli/claude-plugin-tools` bundle.
  Status: drifting · Last verified: 2026-05-06

- **`run-p check:*` parallel CI orchestration** (2026-05-06) — Both use
  `npm-run-all2`'s `run-p check:*` for parallel check execution.
  vp-knowledge diverges (sequential `&&` chaining) — already tracked on
  vp-beads's `SYNERGY-vp-knowledge.md`. Between vp-git and vp-beads, this
  is the matched pair.
  Status: aligned · Last verified: 2026-05-06

## Divergences

- **Hooks/agents/skills scope** (2026-05-06) — vp-beads: 4 hooks, 1 agent,
  7 skills (sprint orchestration platform). vp-git: 0 hooks, 0 agents, 1
  skill (focused git-safety plugin). Mirrors the parallel divergence with
  vp-knowledge.
  Convergence path: accept-difference · Reason: different plugin domains
  justify different scope.

## Extraction Candidates

- **`check-portability.mjs` portability lint** (2026-05-06) — vp-git ships
  a root-level portability lint (warn-only) flagging `${CLAUDE_PLUGIN_ROOT}`
  and `../` references that won't resolve outside Claude Code, with
  `claude-only: true` opt-out. vp-beads uses `${CLAUDE_PLUGIN_ROOT}`
  heavily in 4 hook scripts — direct beneficiary. Co-extraction candidate
  alongside the `@voxpelli/claude-plugin-tools` bundle already tracked on
  vp-beads's side.
  Source: `check-portability.mjs` · Readiness: ready · Effort: trivial

- **`plugin-utils.mjs` shared utility module** (2026-05-06) — vp-git
  extracted `ROOT`, `formatError`, `formatWarn`, `extractFrontmatter` into
  a separate module consumed by both `validate-plugin.mjs` and
  `check-portability.mjs`. vp-beads's 435-line validator has the same
  helper-function patterns inline. Extraction reduces three independent
  re-implementations to one across the vp-plugins marketplace.
  Source: `plugin-utils.mjs` · Readiness: ready · Effort: trivial

- **`skill-check` spec validator (pilot)** (2026-05-06) — vp-git runs
  `npx --yes skill-check check --no-security-scan` as `check:spec`, with
  `skill-check.config.json` suppressing two rules that conflict with
  Claude Code conventions. vp-beads has 7 skills with substantial
  frontmatter — would benefit from spec validation. Marked
  proof-of-concept since vp-git is still piloting.
  Source: `package.json` `check:spec` + `skill-check.config.json` ·
  Readiness: proof-of-concept · Effort: trivial

## They Have / We Don't

_No entries yet._
