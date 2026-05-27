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
  `allowed-tools`/`tools` frontmatter. vp-beads ~525 lines vs vp-git ~333
  (gap widened from the 435/330 logged 2026-05-06). The shared core (~200
  lines — plugin.json/marketplace/hooks blocks, `validateMcpPrefixes`,
  `auditToolReferences`, report tail) is real but **shrinking as a fraction**:
  each plugin's extensions (vp-beads workflow/synergy/vendor audits; vp-git
  instanceof-guard hardening) dominate and accelerate. Extraction into a shared
  package is **refuted as premature** (validated 2026-05-21) — freezing a shared
  API mid-divergence costs more than the duplication. Note: the per-plugin
  `KNOWN_MCP_PREFIXES` allowlist (vp-git's `mcp__sem__`, vp-knowledge's
  `mcp__socket-mcp__`/`mcp__homebrew__`) is **accept-difference, not drift** —
  each plugin must allowlist only the MCP servers its own skills use, or the
  audit loses its purpose.
  Status: accept-difference (was drifting) · Revival trigger: shared core stable
  2+ sprints AND a 3rd plugin needs a core-level change · Last verified: 2026-05-21

- **`run-p check:*` parallel CI orchestration** (2026-05-06) — Both use
  `npm-run-all2`'s `run-p check:*` for parallel check execution.
  vp-knowledge diverges (sequential `&&` chaining) — already tracked on
  vp-beads's `SYNERGY-vp-knowledge.md`. Between vp-git and vp-beads, this
  is the matched pair.
  Status: aligned · Last verified: 2026-05-06

## Divergences

- **Hooks/agents/skills scope** (2026-05-27) — vp-beads: 4 hooks, 1 agent,
  7 skills (sprint orchestration platform). vp-git: 0 hooks, 0 agents, 3
  skills (`rebase-validate`, `stack-cascade`, `tag-audit` — focused
  git-safety plugin). Mirrors the parallel divergence with vp-knowledge.
  Convergence path: accept-difference · Reason: different plugin domains
  justify different scope.

## Extraction Candidates

- **`check-portability.mjs` portability lint** (2026-05-06) — vp-git ships
  a root-level portability lint (warn-only) flagging `${CLAUDE_PLUGIN_ROOT}`
  and `../` references that won't resolve outside Claude Code, with
  `claude-only: true` opt-out. vp-beads uses `${CLAUDE_PLUGIN_ROOT}`
  heavily in 4 hook scripts — the one real potential beneficiary, but has not
  adopted even a copied version in the weeks since logging. **Convergence path:
  copy-on-demand, not an npm package** (validated 2026-05-21): a 106-line
  self-contained file with no shared state — when vp-beads wants it, copy the
  file (or git-subtree); publishing a dependency for a single consumer fails
  platform-proximity.
  Source: `check-portability.mjs` · Readiness: ready (copy-on-demand) · Effort: trivial

- **`plugin-utils.mjs` shared utility module** (2026-05-06) — vp-git
  extracted `ROOT`, `formatLocation`, `extractFrontmatter` (NOT
  `formatError`/`formatWarn` — those were collapsed into `formatLocation`) into
  a module consumed by `validate-plugin.mjs` and `check-portability.mjs`. The
  shared surface is ~18 lines of platform-native boilerplate, and it exists
  ONLY in vp-git — the siblings have no copy, so this is greenfield adoption,
  not de-duplication. **Refuted as premature** (validated 2026-05-21): a
  versioned 3-repo npm dependency to share ~18 lines violates
  simplicity-over-correctness and the ASK-FIRST dependency gate.
  Source: `plugin-utils.mjs` · Readiness: refuted (accept-difference) · Revival
  trigger: a 2nd plugin needs the helpers AND the shared surface exceeds ~50
  stable lines — even then prefer copy/subtree over a published dependency

- **`tag-audit` SHA-grouped safety-tag triage** (2026-05-27) — vp-git's
  new `/tag-audit` skill audits accumulated safety tags by sorting on SHA
  (not name) to expose duplicates, cross-references against current branch
  refs, applies a per-tag decision tree, and gates deletion behind a
  KEEP/DROP proposal. Defaults conservatively to `safety/*`; supports
  widening to `pre-*`, `post-*`, `backup-*`, `stack-*` as opt-in. Not
  coupled to stack-cascade's namespace — usable as aftercare for any
  tag-leaving git operation. vp-beads has no tag-creation workflow today, but if a
  future sprint-orchestration skill creates per-sprint anchors, this is
  ready to consume. **Convergence path: copy-on-demand** — the skill is
  self-contained (one SKILL.md + one references sidecar, no shared
  utilities). Source: `skills/tag-audit/` · Readiness: ready
  (copy-on-demand) · Effort: trivial

- **`skill-check` spec validator (pilot)** (2026-05-06) — vp-git runs
  `npx --yes skill-check check --no-security-scan` as `check:spec`, with
  `skill-check.config.json` suppressing two rules that conflict with
  Claude Code conventions. After the 0.7.0 release cycle, 100/100 with zero
  findings is **weak signal** — vp-git's own `validate-plugin.mjs` already
  covers frontmatter shape and tool-prefix audits, so skill-check is largely
  redundant for a small plugin; single-maintainer + `npx --yes` (unpinned) is a
  supply-chain caution. **Graduation gate** (validated 2026-05-21): promote to
  siblings only after skill-check flags one real issue vp-git's own validator
  missed; otherwise reconsider dropping it next cycle.
  Source: `package.json` `check:spec` + `skill-check.config.json` ·
  Readiness: proof-of-concept (graduation-gated) · Effort: trivial

## They Have / We Don't

_No entries yet._
