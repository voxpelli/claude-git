# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A Claude Code plugin (`vp-git`) providing git workflow safety skills for rebase
validation, merge auditing, and stacked PR management. These skills codify
hard-won operational knowledge from real large-scale rebases into reusable,
agent-assisted workflows.

**Design context lives in `VISION.md`** -- it documents the silent-failure
modes that motivated each validation layer. Read it before adding a new skill
or extending the validator; the layered defense isn't arbitrary.

## Plugin Layout

```
.claude-plugin/
  plugin.json                            # Plugin manifest
skills/
  rebase-validate/SKILL.md               # Five-layer rebase validation pipeline
    references/
      silent-behaviors.md                 # Silent behaviors: tool thresholds, rerere, --update-refs
  stack-cascade/SKILL.md                 # Safe propagation of a base-branch fix through a PR stack
    references/
      silent-behaviors.md                 # rerere learn-vs-replay + --empty=drop vs --reapply-cherry-picks
plugin-utils.mjs                         # Shared helpers (ROOT, formatError/Warn, extractFrontmatter)
validate-plugin.mjs                      # Layer 1: structural validator (plugin.json + frontmatter)
check-portability.mjs                    # vp-git-specific: skills.sh portability warnings
skill-check.config.json                  # thedaviddias/skill-check config (rule suppressions)
```

## Components

### Skills (2)

- **rebase-validate** -- Five-layer pipeline for verifying rebase correctness:
  ref verification, range-diff, sem diff, weave preview, duplicate detection,
  and functional oracle. Degrades gracefully when sem/weave are not installed.
  User-invocable as `/rebase-validate`.
- **stack-cascade** -- Mechanical companion to rebase-validate. Codifies the
  "land a fix on a base branch in a stacked-PR chain, propagate through all
  descendants" workflow: safety tagging, `--update-refs --empty=drop` from
  the tip, conflict-resolution heuristics, dep-drift recovery,
  `--force-with-lease` push, rollback recipe. Generic across ecosystems. The
  two skills compose: stack-cascade *executes*, rebase-validate *verifies*.
  User-invocable as `/stack-cascade`.

The execute/verify pairing is the conceptual spine: never collapse a step
from one skill into the other. `references/silent-behaviors.md` files hold
git silent-behavior knowledge that's true regardless of which skill runs
(tool thresholds, rerere learn-vs-replay, `--empty=drop` vs
`--reapply-cherry-picks`). Edit those when adding new gotchas; keep main
SKILL.md prose focused on the workflow.

## Development

```bash
npm run check               # run all checks (parallel via npm-run-all2)
npm run check:plugin        # Layer 1 — plugin.json + frontmatter (validate-plugin.mjs)
npm run check:md            # markdown lint (remark)
npm run check:spec          # agentskills.io spec compliance (skill-check)
npm run check:portability   # vp-git-specific: skills.sh portability (warn-only)
```

**Fast path when editing a single SKILL.md:** `check:plugin` is the
fast structural pass (pure Node, no network); `check:spec` adds spec
compliance and quality score. `check:spec` cold-starts via `npx --yes`
so the first run is slower. Skip `check:md` and `check:portability`
unless you've touched prose formatting or path references. If you add
an `mcp__*__*` token in skill prose, `check:plugin` will flag a missing
`allowed-tools` entry -- declared-vs-prose audit, not a false positive.

### What the Checks Cover

**Layer 1 -- `validate-plugin.mjs`**: structural correctness across all
plugin component types. Checks whichever components exist:

- **plugin.json** -- required fields (`name`, `version`, `description`)
- **marketplace.json** -- version consistency with plugin.json (if present)
- **Skills** (`skills/*/SKILL.md`) -- required frontmatter fields: `name`,
  `description`, `user-invocable`, `allowed-tools`. Validates MCP tool prefixes
  and audits that tools referenced in skill prose appear in `allowed-tools`
- **Agents** (`agents/*.md`) -- required frontmatter: `name`, `description`,
  `model`, `color`, `tools`. Validates color/model enums, phantom skill
  references, and MCP prefixes (if `agents/` exists)
- **Hooks** (`hooks/hooks.json`) -- hook type enums, timeout presence, command
  script existence (if `hooks/` exists)

**Spec compliance -- `skill-check` (pilot)**: 22-rule validator from
the `thedaviddias/skill-check` npm package, invoked via npx. Covers
length caps, name regex, frontmatter shape, description quality, body
structure, link health, and quality scoring (0-100). Configuration in
`skill-check.config.json` suppresses two rules that conflict with
Claude Code conventions (`frontmatter.allowed_tools_format` —
Claude Code uses array; `frontmatter.unknown_fields` — Claude Code
defines `user-invocable`, `paths`, `effort`, `skills`). **The
suppression file is load-bearing**: removing or editing it produces
false failures on every SKILL.md. **Pilot status** — this is an
experiment for vp-git, not a recommendation. Reassessed after the 0.7.0
cycle (2026-05-21): 100/100 zero-findings is weak signal and largely
redundant with `validate-plugin.mjs`'s own frontmatter/tool-prefix
audits; single-maintainer + unpinned `npx --yes` is a supply-chain
caution. **Graduation gate**: promote to the sibling plugins only after
skill-check flags a real issue `validate-plugin.mjs` missed — otherwise
reconsider dropping it.

**Portability -- `check-portability.mjs`** (warn-only, vp-git specific):
flags `${CLAUDE_PLUGIN_ROOT}` / `${CLAUDE_SKILL_DIR}` references and
`../` path escapes that break under skills.sh symlinked install.
Honors `claude-only: true` frontmatter to opt out of the check. Inline
code spans and fenced code blocks are excluded from scanning so prose
references (e.g. `` `../foo.md` ``) don't trigger false positives;
self-test via `node check-portability.mjs --test`.

### Optional External Tools

The rebase-validate skill works best with
[sem](https://github.com/Ataraxy-Labs/sem) and
[weave](https://github.com/Ataraxy-Labs/weave) installed but degrades
gracefully without them. See `skills/rebase-validate/references/silent-behaviors.md`
for their silent exclusion thresholds.

`rebase-validate` Step 2 prefers the **sem MCP** (`mcp__sem__sem_diff` /
`mcp__sem__sem_impact`) over the CLI when present (three-tier MCP → CLI → git).
sem is **pre-1.0** (~3-day release cadence; one prior tool rename
`sem_extract_entities` → `sem_entities`, and `sem_hotspot` was removed), so the
integration carries watch-triggers:

- **After each `brew upgrade sem-cli`**: re-verify the 6-tool/param table and the
  snake_case (`change_type`/`file`) output shape with a 2-call live check
  (`mcp__sem__sem_diff` on any ref pair; flip base/target to confirm
  added/deleted direction). The declared-vs-prose audit catches `allowed-tools`
  drift but NOT prose-vs-reality drift — this is the human trigger on sem bumps.
- **Field-name unification risk**: the MCP emits snake_case, the CLI camelCase —
  the asymmetry is *structurally locked* today, so a 1.0 that unifies them would
  **break** the summarizer's snake_case branch. Watch the 1.0 changelog; the exit
  ramp is a one-line edit dropping the losing branch.
- **Changelog watch keys on git tags, not releases**: sem ships tags without
  GitHub Releases (v0.6.0 had none), so `gh release list` silently misses
  versions — use `gh api .../tags` or the formula version.

## Design Principles

- **Layered defense** -- no single tool catches all rebase regressions. Each
  skill layer compensates for another's blind spots.
- **Graceful degradation** -- skills detect tool availability and skip layers
  when tools are missing, rather than failing.
- **Generic by default** -- skills work across ecosystems (npm, cargo, go).
  Project-specific commands are marked as examples.
- **Agent-assisted** -- skills document delegation patterns for parallel
  verification via Claude Code's Agent tool.

## What's Intentionally Absent

No agents, no hooks, no slash commands beyond the user-invocable skills --
by scope decision, not oversight. vp-git is a focused git-safety-skill
plugin; runtime orchestration belongs to sibling plugins (`vp-beads`,
`vp-knowledge`). VISION.md sketches future agents (`rebase-verifier`,
`merge-auditor`) and a PostToolUse auto-validate hook, but those are
deliberately deferred until the skills alone stop carrying the value.

## Cross-Plugin Coordination

`SYNERGY-vp-beads.md` and `SYNERGY-vp-knowledge.md` track shared patterns
and drift against sibling plugins. The validator in `validate-plugin.mjs`
is a convergence point across all three plugins -- it currently lags
vp-beads by ~105 lines (the largest drift in the family). Before
refactoring the validator, check the SYNERGY files: changes here are
extraction candidates for a proposed `@voxpelli/claude-plugin-tools`
bundle, and divergence widens cheaply. `.claude/synergy-registry.json`
indexes the sibling pointers for tool consumption.

## Basic Memory Pointers

For deeper context on the WHY behind the layers, BM has dedicated notes:

- `engineering/testing/rebase-validation-five-layer-pipeline` -- canonical
  rationale for the rebase-validate layers, silent thresholds, and ~15
  rebase gotchas (zdiff3 corrupting resolvers, `--update-refs` moving
  backup branches, auto-merger collapsing `it()` blocks).
- `engineering/patterns/stacked-pr-tooling-landscape` -- survey of stacked-PR
  tools (git-town, graphite, ghstack, spr) and the gap vp-git fills.
- `engineering/concepts/agent-skills-tooling-landscape-validation-lifecycle-pipeline`
  -- where `skill-check` sits in the broader skill-validation lifecycle and
  why the pilot adoption.
- `engineering/agents/vp-plugins-vp-beads-and-vp-knowledge` -- sibling
  plugin synergy hub, validator convergence rules, delegation conventions.
