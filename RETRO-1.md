## Sprint 1 Retrospective — 2026-05-19

This first retrospective covers vp-git from initial release (`688deaa`,
2026-04-06) through `v0.6.0` cut (`4b520ca`, 2026-05-19) — 15 commits
across 6 weeks of intermittent work. The arc landed two skills,
established a layered validator architecture, piloted the `skill-check`
upstream package, and introduced bilateral SYNERGY tracking with two
sibling plugins. The closing ~9 commits all happened in a single review-
heavy session that exercised a 7+7+4+7 multi-agent pipeline (review →
architecture → validation → re-review) — most of the lessons-learned
material comes from that session.

### What went well

- **Two skills shipped, both at 100/100 spec compliance.** `rebase-validate`
  (`688deaa`, hardened in `9eb5dd1`) and `stack-cascade` (`99da707`)
  compose cleanly along an execute/verify axis. The split is conceptual
  spine, not arbitrary file layout — confirmed by both the skill-reviewer
  agent and direct inspection.
- **`skill-check` pilot landed and proved its value.** The
  v0.4.0→v0.5.0 unwind (`8926edc`) replaced ~330 lines of custom Layer 5
  with `npx --yes skill-check`. Net deletion was the right call;
  `feedback_check_existing_tooling.md` memory was applied to prevent a
  re-introduction this sprint (B3 was dropped after the BM knowledge-
  primer surfaced the precedent).
- **Multi-agent review pipeline worked as intended.** 7 reviewer agents
  in parallel caught a real defect set (false-positive portability self-
  warn, `formatError`/`formatWarn` duplication, "deferred/future"
  wording drift, SYNERGY self-inconsistency, two silent-failure modes,
  two stack-cascade safety gaps). Then 7 architect agents designed
  fixes; 4 validation agents flipped three verdicts using authoritative
  sources; 7 re-review agents on the implementations caught the
  CHANGELOG-completion gap + the unchecked `Error` cast.
- **Plan-mode discipline + verification pass.** Direct file inspection
  during planning caught agent claims that didn't survive contact with
  reality — the most consequential was `claude-code-guide`'s confirmation
  that `references/` files do NOT auto-load on skill invocation. That
  finding flipped C3 from "relocate inline content" to "keep inline" and
  prevented hiding safety-critical `--force-with-lease` knowledge from
  Claude during execution.
- **Layered defense self-applied.** vp-git's own validators silently
  swallowed errors (empty catch on `readFile`, `undefined` return on YAML
  parse failure). Fixing them mid-sprint was philosophically consistent —
  a plugin whose value proposition is detecting silent failures must not
  ship them itself.
- **SYNERGY tracking established.** Two bilateral files (`SYNERGY-vp-
  beads.md`, `SYNERGY-vp-knowledge.md`) registered, three extraction
  candidates marked `Readiness: ready` on each side, and the proposed
  `@voxpelli/claude-plugin-tools` bundle is now a concrete artifact in
  multiple plugins' SYNERGY files, not just a verbal idea.

### What could improve

- **CHANGELOG drift mid-session.** Three of the five `## Unreleased`
  changes landed before their CHANGELOG entries did. The follow-up commit
  `dfe6e27` had to add a `### Fixed` section and extend `### Changed`
  retroactively. A simple discipline ("update CHANGELOG in the same
  commit as the change") would have prevented the round-trip — adopted
  for next sprint.
- **Agent confidence calibration was uneven.** Code-reviewer claimed
  `rebase-validate/SKILL.md:5` had a `../` reference; direct grep showed
  none. The reasoning ("regex caught the stack-cascade pair first") was
  also bogus since `.test()` runs per-file. A single misleading claim is
  cheap to catch with grep, but it suggests review agents need a "verify
  before flagging" prompt baseline.
- **The adversarial P3 review got one verdict wrong.** It DROPPED
  `effort:` frontmatter as "metadata theater." `claude-code-guide`
  later confirmed Claude Code consumes `effort:` at runtime to override
  session effort level. The adversarial framing is valuable but cannot
  substitute for an authoritative-source check on platform-feature
  claims.
- **`references/` pattern hasn't been audited for value.** vp-git ships
  202 lines across two `references/silent-behaviors.md` files that
  Claude does not auto-load on skill invocation. Either content should
  promote back into SKILL.md bodies (for execution-time access) or the
  pattern should be explicitly documented as archival / skill-check-
  score-padding. Filed as backlog item B2 in the plan; no action this
  sprint.
- **The `--test` self-test for `check-portability.mjs` is invokable
  but not wired into `npm run check`.** A regression in `prepareBody`'s
  strip steps would go undetected until manually invoked. Cheap fix:
  add `check:portability-selftest` to `package.json`; `run-p check:*`
  picks it up automatically. Filed as B4.
- **No `tsconfig.json` in this repo despite global "tsc checks but
  never compiles" preference.** The new `FrontmatterResult` discriminated
  union and JSDoc typedefs are documentation, not enforced contracts.
  Broader decision question rather than a defect — filed as B5.

### Upstream observations

No `UPSTREAM-*.md` files exist in this project. This sprint did not
surface friction with external packages worth tracking — the closest
candidate (`skill-check`'s `--no-security-scan` flag opacity) was
managed via configuration rather than upstream contribution. If
`thedaviddias/skill-check` evolves the suppression-key namespace
without a public `skill-check rules --format json` command, that
would warrant an UPSTREAM entry — log via `/upstream-tracker`
workflow 1 when it happens.

### Synergy observations

- **Extraction Candidates ready:** Six `Readiness: ready` candidates
  across both SYNERGY files — `check-portability.mjs` (vp-beads,
  vp-knowledge), `plugin-utils.mjs` (vp-beads, vp-knowledge),
  `skill-check` pilot (vp-beads, vp-knowledge). All three are
  reciprocated bilaterally and all three converge on a proposed
  `@voxpelli/claude-plugin-tools` bundle. **Sprint-actionable:** none
  acted on this sprint; bundle extraction is a separate workstream.
- **Drifting shared patterns:** `validate-plugin.mjs tool-reference
  audit` is `Status: drifting` between vp-git (330 lines) and vp-beads
  (435 lines). 105-line gap is the largest cross-plugin validator drift.
  Convergence requires either backporting vp-beads's recent additions
  (workflow N convention audit, post-Wave-5 polish) or accepting the
  scope difference.
- **Active convergence paths:** none `adopt-theirs` or `propose-shared`
  outstanding. The `run-p check:*` divergence with vp-knowledge
  (sequential `&&`) is filed `accept-difference`.
- **New patterns logged this sprint:** SYNERGY-vp-beads.md was created
  in `c82f786` with three Shared Patterns, one Divergence, three
  Extraction Candidates. SYNERGY-vp-knowledge.md gained three new
  Extraction Candidates (same three, reciprocated). The Shared Patterns
  entry on plugin scaffolding gained a parenthetical caveat clarifying
  that vp-knowledge uses sequential `&&` not `run-p check:*`. The
  Divergences entry was updated for the new skill count (1 → 2).
- **Stale entries flagged:** none. All entries `Last verified:
  2026-05-06` or `2026-05-19` — within the 3-month freshness window.

### Lessons learned

- **Authoritative-source checks beat adversarial reasoning for
  platform-feature claims.** The P3 adversarial DROP on `effort:`
  flipped to ADD once `claude-code-guide` consulted the Claude Code
  docs. Adversarial framings stress-test assumptions but cannot
  substitute for ground-truth on what the platform actually consumes.
- **Direct file inspection beats agent summary when claims will drive
  destructive changes.** The plan-verification pass caught: a stale
  skill count in SYNERGY ("1 skill" → 2), a bogus code-reviewer claim
  about `rebase-validate/SKILL.md:5`, the `references/` lazy-loading
  misconception, and uncommitted CLAUDE.md work that wasn't in the
  plan. None of these would have been caught by another layer of
  agent review.
- **Self-application of project value proposition is a credibility
  ratchet.** vp-git claims to detect silent failures; vp-git's own
  empty catches were silent failures. Closing those wasn't optional
  polish — it was a load-bearing consistency requirement.
- **Plan-mode work pays back through commit cleanliness.** Four
  pushable commits with coherent scopes, each independently
  verifiable, came out of a plan that surfaced inconsistencies
  *before* code changes started. The plan file itself (~700 lines)
  was scaffolding that paid for itself.
- **Memory-as-friction-prevention works.**
  `feedback_check_existing_tooling.md` documented a prior incident
  (v0.4.0 duplicating skill-check). When the knowledge-primer
  surfaced it during plan validation, B3 (hardcoded
  `KNOWN_SKILL_CHECK_RULES` set in validate-plugin) was dropped before
  implementation. The same incident pattern was prevented twice; the
  cost of memory was paid back inside one sprint.
- **`references/` markdown convention ≠ progressive disclosure.** Skill
  body content loads on invocation; subdirectory files don't auto-load.
  This is a Claude Code platform constraint, not a vp-git design choice
  — relevant for any plugin author tempted to "factor out" safety-
  critical knowledge.
