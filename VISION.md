# Vision: vp-git Plugin

## Origin

Born from a 111-commit, 7-branch stacked rebase (April 2026) where standard
tooling (lint, tests, sem, weave) missed 3 duplicate test blocks, a broken
backup ref, and several stale references. The five-layer validation pipeline
was developed iteratively during that session, validated against 15+ research
agents, and documented as a reusable methodology.

## Current State (v0.1.0)

One skill: `rebase-validate`. Covers the post-rebase verification workflow
with five layers: range-diff, sem, weave, jscpd, and functional tests.

## Future Skills

### merge-validate

Validate a merge result for correctness. Similar pipeline to rebase-validate
but focused on merge conflicts rather than rebased commits. Would use
`weave summary --json` for structured conflict analysis and `sem impact` for
blast-radius assessment of conflict resolutions.

### stacked-pr-prep

Prepare a branch for splitting into stacked PRs. Analyze commit history,
suggest split points based on file/entity scope, create the branch structure,
and verify each PR's scope with sem diff. Would codify the commit-mapping and
drop-list methodology used in the key-lookup rebase.

### branch-cleanup

Audit local and remote branches for staleness. Identify branches that have
been merged, superseded, or abandoned. Cross-reference with worktrees and
rerere cache. Suggest cleanup actions with safety checks.

### conflict-triage

When a merge or rebase produces conflicts, triage them by severity and suggest
resolution strategies. Use weave's ConGra taxonomy (Text/Syntax/Functional)
and sem's entity graph to prioritize which conflicts to resolve first and
identify which resolutions have the largest blast radius.

### reflog-explorer

Interactive exploration of git reflog to recover lost work, understand branch
history, and audit what happened during a rebase. Extract "before" snapshots
from reflog entries for comparison with current state.

## Future Agents

### rebase-verifier

Autonomous agent that runs the full rebase-validate pipeline without user
instruction. Could be triggered by a PostToolUse hook on `git rebase
--continue` or by detecting that the current branch was just rebased (reflog
check).

Sketched sem-MCP call shape (the structured surface lowers the build cost but
does not, by itself, justify building yet): `mcp__sem__sem_diff` (original-target
vs HEAD) → `mcp__sem__sem_impact` to risk-rank the modified entities →
`mcp__sem__sem_context` to hand each high-fan-in entity to a subagent as a
token-budgeted pack → `mcp__sem__sem_blame` to attribute the conflict-resolution
commits. Deferred — the markdown skill is cheap to change later, so YAGNI applies;
see **Revival triggers** below (not "revive when the skill stops carrying value",
which is unobservable).

### merge-auditor

Autonomous agent that runs merge-validate after every `git merge`. Checks
for entity-level regressions, duplicate code, and stale references.

Sketched sem-MCP call shape: `mcp__sem__sem_diff` (HEAD~1 vs HEAD) for the merge
delta → `mcp__sem__sem_impact` `mode=dependents` to find stale callers of merged
code → `mcp__sem__sem_blame` to detect a silent one-sided overwrite of a
conflict. Deferred on the same basis as rebase-verifier.

### Revival triggers (deferred agents + the PostToolUse auto-validate hook)

These three agents/hooks are deferred, not abandoned. Build them when **any** of
these observable conditions fires (not "when the skills stop carrying value" —
an on-demand skill always carries value when invoked; that is the wrong variable
to watch):

- **Recurring manual re-invocation** — `/rebase-validate` is run by hand 3+ times
  across distinct rebases within one sprint. That is direct evidence of the
  "user remembers to ask" friction the auto-validate hook removes.
- **A missed regression** — a post-rebase defect ships (lost entity, duplicate
  test block, broken backup ref) that the pipeline *would* have flagged had it
  run automatically. The failure mode is "forgot to run", not "ran and missed".
- **A second consumer** — a sibling plugin or another person asks for hands-off
  post-rebase / post-merge validation.

The **PreToolUse warn-before-unsafe-rebase hook** has a different trigger: the
first real-world recurrence of `--update-refs` silently moving a backup branch
(the failure named in Design Constraints below). Until then, the skill prose
covers it.

## Future Hooks

### PostToolUse: Auto-validate after rebase

When Claude runs `git rebase --continue` (the final one that completes the
rebase), automatically trigger the rebase-validate pipeline. This shifts
validation from "user remembers to ask" to "always happens."

### PreToolUse: Warn before unsafe rebase patterns

Before `git rebase` with `--update-refs`, warn about the silent ref movement
behavior and suggest creating tags first. Before `git push --force`, verify
the rebase was validated.

## Integration Points

### With vp-knowledge

- `session-reflect` can capture rebase validation findings as Basic Memory
  observations
- `tool-intel` documents sem/weave capabilities referenced by rebase-validate
- `package-intel` documents jscpd and eslint-plugin-node-core-test

### With vp-beads

- Sprint retrospectives can reference rebase validation results
- `upstream-tracker` can log sem/weave limitations as upstream friction

### With sem/weave ecosystem

- The sem MCP server (`sem mcp`, stdio — 6 tools: `sem_entities`, `sem_diff`,
  `sem_blame`, `sem_impact`, `sem_log`, `sem_context`) gives the pipeline a
  structured, agent-native path alongside the Bash CLI. `rebase-validate`
  prefers it for Layer 2 (MCP → CLI → git). `sem_context` (token-budgeted,
  role-stratified context packs for subagents), `sem_impact` (transitive-impact
  risk-ranking), and the weave→sem→LSP layering are the building blocks the
  deferred agents above would assemble.
- Treat sem as one replaceable leg of a portfolio (structural-AST), not a
  dependency: grep → sem → repo-map → embeddings, with the built-in LSP tool for
  type-level precision. MIT, one binary, no index — low lock-in.
- As sem adds test-file entity extraction (describe/it blocks), the validation
  pipeline's Layer 2 coverage will automatically improve
- As weave exposes `WEAVE_MAX_DUPLICATES` tuning, Layer 3 can cover more
  test files

## Design Constraints to Respect

These emerge from tool limitations and should guide future skill design:

| Constraint | Source | Impact |
|-----------|--------|--------|
| 32KB file size limit | tree-sitter buffer | Files above this are invisible to sem/weave |
| 1000-line default | jscpd `--max-lines` | Files above this are silently skipped |
| 10 same-name entities | weave `WEAVE_MAX_DUPLICATES` | Triggers line-level fallback |
| node:test silent duplicates | node:test runtime | No warning for duplicate test names |
| --update-refs moves all refs | git rebase | Backup branches can be silently moved |
| rerere silent replay | git rerere | Past resolutions applied without review |

## Guiding Principles

1. **Validate the validator** -- every tool has blind spots. The pipeline's
   value is in catching what each individual tool misses.
2. **Baselines before changes** -- without a baseline, you can't distinguish
   pre-existing issues from newly introduced ones.
3. **Verify refs before comparing** -- a wrong ref makes the entire comparison
   meaningless. This was learned the hard way.
4. **Silent failures are the enemy** -- three tools (sem, jscpd, weave) have
   thresholds that silently exclude files. Document and work around them.
5. **Delegate early, decide late** -- launch verification agents immediately
   after a rebase. Don't make decisions until results arrive.
