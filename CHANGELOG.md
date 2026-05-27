# Changelog

## 0.8.0 (2026-05-27)

### Added

- **New `/tag-audit` skill** for SHA-grouped triage of accumulated safety
  tags. Sort-by-SHA enumeration surfaces duplicates that name-grouped output
  hides; cross-referencing against current branch refs identifies tags the
  branch ref already anchors; a per-tag decision tree (duplicate /
  branch-ref / intermediate-waypoint) drives a KEEP/DROP proposal before any
  deletion. Two-pass verify-then-mutate local delete + opt-in atomic remote
  cleanup. Pairs with `/stack-cascade` as post-success aftercare. Defaults
  conservatively to the `safety/*` namespace; widening to `pre-*`, `post-*`,
  `backup-*`, `stack-*` is explicit opt-in so release tags
  (`pre-release-1.0`) and ops backups (`backup-2024-05`) don't get caught
  in the default audit.
- **`skills/tag-audit/references/shell-portability.md`** documents the
  bash-vs-zsh word-splitting footgun for bulk-ref scripts (4 mitigations in
  preference order: quoted array iteration, `xargs`, zsh `${(z)var}`,
  `setopt SH_WORD_SPLIT`). Generally applicable to any loop iterating a
  space-delimited string of ref names, not just tag deletion.

### Changed

- **`stack-cascade` tag namespace renamed to `safety/<op-id>/before/<branch>`**
  (was `stack-${PURPOSE}-start/<branch>`). Variable rename `PURPOSE → OP_ID`
  ripples through Step 2, Step 7, and Rollback. The third segment is fixed
  at `before/` in every call site today; the slot exists so a future
  `after/` (symmetric range-diff) or `during/` (mid-rebase waypoint) could
  be added without renaming the layout. Sort-by-name groups by operation;
  sort-by-SHA still surfaces duplicates. Legacy `stack-*-start/*` tags from
  prior cascades remain auditable by widening `/tag-audit`'s `PATTERNS` to
  include `'stack-*'`.
- **Step 2 collision-check error message** rewritten as an in-band recipe
  pointer: names `/tag-audit` and embeds a literal
  `git tag -l 'safety/<op>/*'` preview command. The blocking error becomes
  self-contained — no scrolling SKILL.md required.
- **`stack-cascade` gains a `## Cleanup` pointer section** between
  `## Rollback` and `## Common Failure Modes`, with a `:?`-guarded preview
  command so days-later cleanup in a fresh shell doesn't silently expand to
  `safety//*`.
- **`CLAUDE.md` documents the operation-scoped tag namespace convention**
  honestly (only `before/` is currently used; `<phase>` slot reserved for
  future extension). Skills section bumped 2 → 3. Composition story softened
  from "trilogy" to "binary (`cascade ↔ validate`) + utility (`tag-audit`)"
  to match the actual coupling — `tag-audit` pairs with cascade's namespace
  as aftercare but operates independently and is usable for any safety-tag
  accumulation.

### Fixed

- **`stack-cascade` Step 7 lease pinning peels through annotated tags**
  (`git rev-parse "$tag^{commit}"` instead of bare `git rev-parse "$tag"`).
  Without the peel, an annotated safety tag returns the tag-object SHA,
  never matches the remote-tracking branch's commit SHA, and rejects every
  `--force-with-lease`. The Rollback section already used the correct form;
  Step 7 now matches. Long-standing silent-failure surface — the rename was
  the right moment to fix.
- **`stack-cascade` Step 2 gains `:?` + literal-placeholder guards** for
  `OP_ID` (parity with Step 7 and Rollback). Catches `OP_ID=""` (accidentally
  exported empty) and unfilled `OP_ID="<short-name>"` placeholder before they
  produce `safety//before/<branch>` namespaces that look valid but fragment
  the audit.
- **`stack-cascade` Step 2 base retag refuses to overwrite** when the
  provided `PRE_COMMIT_SHA` resolves to the current `<base-branch>` tip —
  the most likely user typo, which would silently make rollback a no-op.
  Long-standing silent-failure surface; fixed alongside the rename.
- **`tag-audit` Step 1 + Step 2 capture rev-parse SHA to a variable**
  before `printf`. Bare `$(git rev-parse --short "$t")` inside the `printf`
  argument list does not trigger `set -e` on substitution failure (the
  outer `printf` succeeds with empty string); the audit would silently emit
  blank-SHA lines for corrupt refs, packed-refs races, or tags that vanish
  between enumeration and lookup. Capture-then-check restores the
  fail-loud contract.
- **`tag-audit` Step 1 + Step 2 use `^{commit}` peel** for the same
  annotated-tag handling fix as `stack-cascade` Step 7 — without it, two
  annotated tags pointing at the same commit would have different
  tag-object SHAs and never cluster as duplicates under sort-by-SHA.
- **`tag-audit` Step 6 guards against empty `TAGS_TO_DELETE`** before
  `git push --atomic origin "${refspecs[@]}"`. Without the guard, an empty
  refspec list falls back to `push.default` and pushes the current branch
  — exactly the opposite of "delete zero remote tags".

### Internal

- `SYNERGY-vp-beads.md` and `SYNERGY-vp-knowledge.md` updated: skill counts
  corrected (vp-beads was stale at "1 skill", vp-knowledge at "2"; both now
  reflect "3"). `tag-audit` flagged as `copy-on-demand` extraction candidate
  in both — it's a generic git-hygiene primitive that pairs with any
  tag-creation workflow.

## 0.7.0 (2026-05-21)

### Added

- **`rebase-validate` Step 2 prefers the sem MCP server** when available, with a
  three-tier fallback (MCP → CLI → git). `mcp__sem__sem_diff` is a near drop-in
  for the CLI; `mcp__sem__sem_impact` is documented for risk-ranking the
  highest-fan-in changed entity in a large change set. Both are declared in
  `allowed-tools`, and `validate-plugin.mjs` now recognizes the `mcp__sem__`
  MCP prefix.
- **`rebase-validate/references/silent-behaviors.md`** documents the MCP/CLI
  field-name divergence (snake_case `change_type`/`file` vs camelCase
  `changeType`/`filePath`) and the `graph`/`verify`/`stats` CLI-only gap
  (`graph` ≈ `sem_impact` `deps`/`dependents`), version-dated to sem 0.6.0.
- **VISION.md** gains sem-MCP tool-call sketches for the deferred
  `rebase-verifier` / `merge-auditor` agents, plus portfolio framing (sem as one
  replaceable structural-AST leg: grep → sem → repo-map → embeddings, with the
  built-in LSP tool for type-level precision).

### Changed

- **Step 2 summarizer hardened against silent failure.** It normalizes both the
  MCP (snake_case) and CLI (camelCase) field shapes, and fails *loud* rather than
  reporting a false zero: a missing/malformed `changes[]` exits non-zero with a
  "do NOT read as zero changes" message, and records with unrecognized fields
  emit a schema-drift warning to stderr instead of silently bucketing as `None`.
- **Three-tier degradation made explicit and safe.** An unavailable MCP tool
  falls through without retry; an absent CLI emits a "Tier 2 did NOT run" signal;
  `git diff --stat` (Tier 3) is flagged as *not* an entity-level check, to be
  recorded as Layer 2 *unavailable* rather than *passed*. A zero/empty sem result
  is documented as *inconclusive* for test files and files over the 32KB
  tree-sitter cap (sem's silent blindness) — defer to Step 4 before declaring no
  losses.
- `.gitignore` ignores `.sem/` (sem's local `cache.db` artifact).

### Fixed

- **Corrected an `added`/`deleted` inversion in Step 2.** With `base_ref` =
  old-branch and `target_ref` = new-branch, a backup-only (lost) entity surfaces
  as `deleted`, not `added` — verified against live sem 0.6.0 (flipping the refs
  swaps the labels). The prior "Focus on `added` entities" guidance and the
  Classifying Findings table would have directed attention *away* from real
  losses; both now name `deleted` and state the ref-direction dependency.

## 0.6.0 (2026-05-19)

### Added

- **New skill: `stack-cascade`** — companion to `rebase-validate`. Codifies
  the "land a fix on a base branch in a stacked-PR chain, propagate to all
  descendants" workflow: safety-tagging (with the easy-to-bungle
  retag-base-to-pre-commit-SHA step + WHY-tags-not-branches explanation),
  `git rebase --update-refs --empty=drop` from the tip, a mandatory
  post-rebase ancestry check to surface silent orphan-ref corruption,
  ecosystem-agnostic conflict-resolution heuristics with JS examples as
  parentheticals, dependency-drift recovery after branch switches,
  generated-artifact rebuild gotcha when validation runs against codegen
  output, and a hardened push step: `--atomic` (all-or-nothing multi-ref
  push) + per-ref `--force-with-lease=<branch>:<sha>` pinned to the
  safety-tag SHAs (defeats the "fetch reset the lease anchor, teammate's
  force-push silently overwritten" trap). Generic across ecosystems;
  per-ecosystem dep-refresh + check commands noted as examples (npm shown).
- **New reference file: `stack-cascade/references/silent-behaviors.md`**
  covering `git rerere` learn-vs-replay log-line semantics with audit
  guidance, and the `--empty=drop` vs `--reapply-cherry-picks` distinction
  including the grandchild-re-replay gotcha. Companion to (does not
  duplicate) `rebase-validate/references/silent-behaviors.md`.
- README + CLAUDE.md updated to register the new skill.

### Changed

- **`stack-cascade` safety hardening**: Step 2's tag-existence check now
  captures `git tag -l` to a variable before testing, so `set -e` catches
  a corrupt-refs failure instead of silently failing open (an `if` test
  would have consumed the non-zero exit, bypassing `set -e`, and the
  cascade would have overwritten any existing rollback anchors). The
  Rollback recipe gains a verification pass that confirms every safety tag
  and branch ref exist before mutating any ref — a mid-pass failure now
  reports "no refs changed" rather than leaving the stack half-restored.
- **`effort: high` on both skills**: enforces full effort level when either
  `/stack-cascade` or `/rebase-validate` runs, regardless of session
  default. Destructive runbook execution and multi-layer parallel
  verification both warrant full reasoning depth.
- **`check-portability` excludes inline code spans and fenced code blocks**
  from regex scanning. Prose references like `` `../foo.md` `` no longer
  trigger false positives. A `--test` self-test (invoked manually via
  `node check-portability.mjs --test`) acts as a regression guard for the
  strip steps.
- **`formatError`/`formatWarn` collapsed to `formatLocation`** in
  `plugin-utils.mjs`. The two were byte-identical; severity was already
  encoded entirely at call sites. Cleaner shape for the future
  `@voxpelli/claude-plugin-tools` extraction tracked in the SYNERGY files.
- **`extractFrontmatter` returns a discriminated union**
  (`{ ok: true, fm } | { ok: false, error }`) instead of
  `Record | undefined`. Callers can now distinguish "no frontmatter block"
  from "YAML parse error" from "non-object value" — each carries an
  `Error` with a useful message.

### Fixed

- **`validate-plugin` surfaces YAML parse-error location** when a
  SKILL.md or agent file has malformed frontmatter. Previously the
  parser's `try/catch` swallowed the error and reported "Missing or
  invalid YAML frontmatter" with no detail; the message now includes
  js-yaml's line/column suffix (e.g. `bad indentation of a mapping entry
  (1:20)`), so contributors can locate the broken field immediately.
- **`check-portability` no longer silently skips unreadable files**.
  A broken symlink, EACCES, EMFILE, or other I/O error during the
  per-file `readFile` produces a warning with the error code instead of
  being swallowed by an empty `catch`. Broken symlinks under
  skills.sh-style symlinked install are precisely what this lint exists
  to detect; silent skip defeated the script's purpose.
- **`check-portability` no longer emits a false-positive warning on its
  own documentation prose**. The previous regex matched `../`
  unconditionally, triggering on doc cross-references inside backtick
  code spans (e.g.
  `` `../../rebase-validate/references/silent-behaviors.md` ``). The
  preprocessing now strips inline code spans and fenced code blocks
  before scanning.
- **`PORTABLE_VARS` / `PATH_ESCAPE` regex `/g` flag removed** to
  eliminate the stateful-regex + `.test()` footgun. The `lastIndex = 0`
  resets that papered over it are gone; a future contributor adding a
  third regex consumer no longer needs to remember to reset state.
- **Doc wording**: CHANGELOG and `check-portability.mjs` no longer
  describe the `claude-only: true` opt-out as "deferred" or "future" —
  the opt-out has been shipped and active since 0.5.0.
- **`SYNERGY-vp-knowledge.md` self-consistency**: the Shared Patterns
  scaffolding entry now notes that vp-knowledge uses sequential `&&`
  rather than `run-p check:*`, and the Divergences entry reflects
  vp-git's current skill count (2: `rebase-validate` + `stack-cascade`).

## 0.5.0 (2026-04-28)

### Changes

- **Pilot: replace in-tree Layer 5 with `skill-check`** (treat as
  experimental for this repo; do not promote as a recommended pattern
  until we have lived with it for a release cycle or two). The custom
  `check-skill-spec.mjs` and its fixture corpus shipped in 0.4.0
  duplicated `thedaviddias/skill-check`'s 22-rule validator with five
  in-house rules. Drop the custom validator; invoke
  `skill-check check --no-security-scan` as `npm run check:spec`.
  Net: ~80% code deletion vs 0.4.0. Trade-off accepted with eyes
  open — skill-check is a transitive supply-chain dependency
  (single-maintainer npm package, MIT, 68 stars at adoption time).
  The protection over 0.3.0 is real for cross-agent spec drift, but
  the marginal value for a one-skill repo is modest.
- **Keep one vp-git-specific check**: `check-portability.mjs`
  (~50 lines) — flags `${CLAUDE_PLUGIN_ROOT}` / `${CLAUDE_SKILL_DIR}`
  references and `../` path escapes that break under skills.sh
  symlinked install. skill-check has no equivalent. Warn-only.
  Honors `claude-only: true` frontmatter to opt out. This
  check is the part of 0.5.0 that earns its place unambiguously.
- **`skill-check.config.json`** — suppresses
  `frontmatter.allowed_tools_format` (Claude Code uses array form)
  and `frontmatter.unknown_fields` (Claude Code defines extra fields
  like `user-invocable`). Other rules run with defaults.
- **rebase-validate** — description updated from "This skill should
  be used after..." to "...Use when verifying a git rebase..." to
  satisfy `description.use_when_phrase` and improve trigger matching.
- Removed `npm run release` and `npm run advisory` scripts — with the
  custom validator gone there is no separate full-mode pass, and the
  spec gate is now `check:spec`.

## 0.4.0 (2026-04-28)

### Features

- **Layer 5 SKILL.md spec compliance** -- New `check-skill-spec.mjs`
  validator enforces agentskills.io spec rules in addition to the
  existing structural validation. Lite mode (always on) covers length
  caps, name regex with parent-directory match, XML-bracket guards in
  frontmatter, and warn-only body portability checks for
  `${CLAUDE_PLUGIN_ROOT}` / `${CLAUDE_SKILL_DIR}` / `../` references.
  Full mode (`npm run release`) adds a description-quality heuristic.
- **Adversarial fixture corpus** -- `test/fixtures/` with 8 violation
  scenarios + a baseline; runner wired into `npm run check` via
  `check:fixtures` so rule regressions surface immediately.
- **`npm run release`** -- Strict release gate: full check pipeline +
  full Layer 5 advisory rules. Failures block tagging.
- **`npm run advisory`** -- Non-blocking invocation of
  `@thedaviddias/skill-check` for upstream advisory feedback. Exit
  code is informational; never release-blocking.
- `plugin-utils.mjs` -- New shared module hoists `ROOT`,
  `formatError`, `formatWarn`, and `extractFrontmatter` (with CRLF
  normalization) from `validate-plugin.mjs` so the new validator
  can reuse them without drift.

## 0.3.0 (2026-04-28)

### Features

- **Cross-agent install** -- The skill is now installable via the open
  Agent Skills standard from any compatible agent (Claude Code, Cursor,
  Codex CLI, Gemini CLI, GitHub Copilot, Kiro, ...). Run
  `npx skills add voxpelli/claude-git` to install without the plugin.
- **rebase-validate** -- Added `license: MIT` and `compatibility:`
  frontmatter for spec compliance with [agentskills.io](https://agentskills.io).
- **rebase-validate** -- Softened two body sentences ("parallel agents")
  with a sequential-fallback note for agents without a parallel-Agent tool.
- `validate-plugin.mjs` -- Added type checks for optional `license` and
  `compatibility` skill frontmatter fields.

## 0.2.0 (2026-04-06)

### Improvements

- **rebase-validate** -- Improved skill description for better discoverability
  (third-person phrasing convention).
- **rebase-validate** -- Added `--left-only`/`--right-only` flags and algorithm
  details to Layer 1 (range-diff). Documented that range-diff ignores merge
  commits by default.
- **rebase-validate** -- Added optional Layer 4c: ast-grep for structural
  pattern matching as a complement to jscpd.
- Renamed `references/tool-thresholds.md` to `references/silent-behaviors.md`
  to better reflect coverage of git rerere and --update-refs behaviors.

## 0.1.0 (2026-04-06)

### Features

- **rebase-validate** -- Five-layer pipeline for verifying rebase correctness:
  ref verification, range-diff, sem diff, weave preview, duplicate detection,
  and functional tests. Developed from a real 111-commit, 7-branch stacked
  rebase.
