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
  `allowed-tools` frontmatter. vp-knowledge ~368 lines vs vp-git ~333 (was
  358/330). The shared core (~200 lines) is real but shrinking as a fraction —
  each plugin's extensions (vp-knowledge's gardener read-only invariant +
  `SKILL_KNOWN_FIELDS`; vp-git's instanceof-guard hardening) dominate.
  Extraction is **refuted as premature** (validated 2026-05-21). The per-plugin
  `KNOWN_MCP_PREFIXES` allowlist is **accept-difference, not drift** — each
  plugin allowlists only the MCP servers its own skills reference.
  Status: accept-difference (was drifting) · Revival trigger: shared core stable
  2+ sprints AND a 3rd plugin needs a core-level change · Last verified: 2026-05-21

## Divergences

- **Hooks/agents/skills scope** (2026-05-27) — vp-claude has 14 skills, 4
  agents, 5 hooks. vp-git has 3 skills (`rebase-validate`, `stack-cascade`,
  `tag-audit`), 0 agents, 0 hooks. Domain choice — vp-git is a focused
  git-safety-skill plugin with no runtime intervention surface; vp-claude
  is a multi-skill BM platform.
  Convergence path: accept-difference · Reason: different plugin domains
  justify different scope.

## Extraction Candidates

- **`check-portability.mjs` portability lint** (2026-05-06) — vp-git ships
  a root-level portability lint (warn-only) flagging `${CLAUDE_PLUGIN_ROOT}`
  and `../` references that won't resolve outside Claude Code, with
  `claude-only: true` opt-out. Exists only in vp-git. **Convergence path:
  copy-on-demand, not an npm package** (validated 2026-05-21) — a 106-line
  self-contained file; if vp-knowledge wants it, copy the file rather than
  publish a dependency for a single consumer.
  Source: `check-portability.mjs` · Readiness: ready (copy-on-demand) · Effort: trivial

- **`plugin-utils.mjs` shared utility module** (2026-05-06) — vp-git
  extracted `ROOT`, `formatLocation`, `extractFrontmatter` (NOT
  `formatError`/`formatWarn` — collapsed into `formatLocation`) into a module
  consumed by `validate-plugin.mjs` and `check-portability.mjs`. ~18 lines of
  platform-native boilerplate, vp-git-only. **Refuted as premature** (validated
  2026-05-21): a versioned 3-repo dependency to share ~18 lines violates
  simplicity-over-correctness and the ASK-FIRST dependency gate.
  Source: `plugin-utils.mjs` · Readiness: refuted (accept-difference) · Revival
  trigger: a 2nd plugin needs the helpers AND shared surface exceeds ~50 stable
  lines — even then prefer copy/subtree

- **`tag-audit` SHA-grouped safety-tag triage** (2026-05-27) — vp-git's
  new `/tag-audit` skill audits accumulated safety tags by sorting on SHA
  (not name) to expose duplicates, cross-references against current branch
  refs, applies a per-tag decision tree, and gates deletion behind a
  KEEP/DROP proposal. Defaults conservatively to `safety/*`; supports
  widening to `pre-*`, `post-*`, `backup-*`, `stack-*` as opt-in. Not
  coupled to stack-cascade's namespace — usable as aftercare for any
  tag-leaving git operation. vp-knowledge has no tag-creation workflow today, so
  consumer demand is hypothetical; flagged as a portable git-hygiene
  primitive should the pattern surface elsewhere. **Convergence path:
  copy-on-demand** — self-contained (one SKILL.md + one references
  sidecar). Source: `skills/tag-audit/` · Readiness: ready (copy-on-demand)
  · Effort: trivial

- **`skill-check` spec validator (pilot)** (2026-05-06) — vp-git runs
  `npx --yes skill-check check --no-security-scan` as `check:spec`, with
  `skill-check.config.json` suppressing two rules that conflict with
  Claude Code conventions (`allowed_tools_format`, `unknown_fields`).
  Reassessed after the 0.7.0 cycle: 100/100 zero-findings is weak signal and
  largely redundant with vp-git's own validator; single-maintainer + unpinned
  `npx --yes` is a supply-chain caution. **Graduation gate** (validated
  2026-05-21): promote to siblings only after it flags a real issue vp-git's
  validator missed.
  Source: `package.json` `check:spec` + `skill-check.config.json` ·
  Readiness: proof-of-concept (graduation-gated) · Effort: trivial

## They Have / We Don't

_No entries yet._
