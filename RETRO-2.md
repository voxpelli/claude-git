## Sprint 2 Retrospective — 2026-05-21

Scope: sem MCP integration into `rebase-validate`, shipped as **0.7.0**.
Five commits (`bc41062` feat → three review-driven `fix:` commits → `831fe1f`
release), preceded by a two-wave / six-agent research phase and a three-round
multi-agent review. `npm run check` green throughout (100/100, 0 warnings).

### What went well

- **Research-before-design caught the real shape of the problem.** Six research
  agents (two waves) using the full MCP arsenal surfaced that the sem MCP was
  *already connected at user scope* — reframing the work from "install +
  integrate" to "routing guidance + allow-listing" before a line was written.
- **Three-round adversarial review found a genuine latent bug.** On the final
  pass the adversarial skill-reviewer caught an `added`/`deleted` inversion in
  Step 2 (`951816d`): with `base_ref`=old/`target_ref`=new, a lost entity
  surfaces as `deleted`, not `added`. The bug predated this sprint — it lived in
  the original skill and was *exposed* by making the ref convention explicit. The
  skill's own "filter out intentionally deleted files" line had silently
  contradicted the `added` guidance all along.
- **Premise-verification before acting paid off twice.** Two agents asserted
  confident "premise corrections" (sem has no WASM/Lix pivot; sem has no `verify`
  command) that firsthand BM notes + live source contradicted — stale DeepWiki
  indexing was the culprit. Adjudicated against the authoritative source instead
  of the most recent reviewer.
- **Agent-followed prose hardened as a silent-failure surface.** The Step 2
  summarizer now fails *loud* (missing/malformed `changes[]` → non-zero exit;
  unrecognized fields → stderr schema-drift warning) instead of bucketing to
  `None` and reporting a false zero. The three-tier MCP→CLI→git degradation was
  made explicit, with `git --stat` flagged as *not* an entity-level check. Every
  guard maps to a documented silent-failure mode; the embedded Python was
  verified across five cases including the shell+backslash quoting.
- **Clean release.** Fast-forward merge, version consistent across `plugin.json`
  / marketplace / `v0.7.0` tag; tool-artifact leak (`.sem/cache.db`) caught and
  gitignored.

### What could improve

- **Editing a long skill body drifts the summary sections.** The first edit left
  the Quick Start overview advertising the old CLI form while Step 2 had gone
  MCP-first, and regressed the summarizer's common-case ergonomics. Caught in
  self-review, but the recurrence risk is real: *grep the whole skill for
  cross-references to the edited concept before finalizing.*
- **External-tool output semantics were assumed, not verified, until forced.**
  The `added`/`deleted` direction was never checked against the live tool until
  an adversarial reviewer pushed on it — a 2-call live test (flip base/target,
  watch the labels swap) settled it in seconds. This should have been a
  pre-write check, not a round-3 catch.
- **Validator drift widened.** Adding `mcp__sem__` to vp-git's
  `KNOWN_MCP_PREFIXES` only increases the divergence from the vp-beads /
  vp-knowledge copies — reinforcing the standing extraction pressure on the
  shared validator.
- **No durable tracker for follow-ups.** vp-git has no `.beads/`, so the
  deferred items (validator self-test, the VISION deferred agents) live only in
  prose (VISION.md / SYNERGY / this retro). Acceptable for a small plugin, but
  worth a deliberate decision rather than drift.
- **Cross-environment activation is incomplete.** The 6 `mcp__sem__*` entries for
  `~/.claude/settings.json` are harness-protected and remain a manual paste; the
  global routing stanza (committed to dotfiles `main`) is also unpushed.

### Upstream observations

No `UPSTREAM-*.md` files exist for vp-git. New friction discovered this sprint
concerns **sem** (a pre-1.0 brew formula, not an npm dep):

- The MCP/CLI **field-name asymmetry** (snake_case `change_type`/`file` vs
  camelCase `changeType`/`filePath`) and the `graph`/`verify`/`stats`
  **CLI-only gap** are genuine upstream rough edges. Both are already captured as
  observations in the Basic Memory `brew-sem-cli` note; the asymmetry is flagged
  as a re-check-after-`brew upgrade` watch (likely to be unified at 1.0).
- No action needed beyond the existing BM capture; if the asymmetry persists past
  sem 1.0 it would be a clean contribution-back candidate (log via
  `/upstream-tracker` if an `UPSTREAM-brew--sem.md` is ever started).

### Synergy observations

- **Extraction Candidates ready:** `check-portability.mjs` and `plugin-utils.mjs`
  — both `Readiness: ready`, reciprocated on both siblings, still unacted (logged
  2026-05-06, ~2 weeks old; not stale). `skill-check` remains
  `proof-of-concept` — surviving another release (0.7.0) cleanly is a data point
  toward eventual adoption.
- **Drifting shared patterns:** `validate-plugin.mjs` tool-reference audit —
  drifting, and **this sprint widened it**: vp-git's `KNOWN_MCP_PREFIXES` gained
  `mcp__sem__`, an allowlist entry the sibling copies lack. The
  declared-vs-prose MCP audit + per-plugin prefix allowlist is now a clear
  shared-pattern-with-divergent-extension — strengthens the case for the
  `@voxpelli/claude-plugin-tools` bundle to own one validator with a shared,
  data-driven prefix list.
- **Active convergence paths:** none new.
- **New patterns logged this sprint:** none logged to SYNERGY files yet —
  recommend logging the validator-prefix-drift observation via
  `/synergy-tracker` workflow 1 (one entry, applies to both siblings).
- **Stale entries flagged:** none (oldest 2026-05-04, ~2.5 weeks).

### Lessons learned

- **Verify external-tool output semantics against the live tool before encoding
  them in agent-followed prose.** The `added`/`deleted` inversion shipped because
  diff-direction labeling was assumed; a two-call live check (flip base/target,
  watch labels swap) was definitive and cheap.
- **Treat agent-followed prose as a silent-failure surface, not documentation.**
  Instructions an agent executes encode silent-open paths — a bash `&&`
  short-circuit, an `or`-chain bucketing to `None`, a tier that degrades to a
  weaker check — exactly as code does. Guard them to fail loud.
- **Adjudicate confident agent findings against the most authoritative source,
  not the most recent reviewer.** Stale tooling (DeepWiki indexing) produced two
  wrong "premise corrections" that firsthand notes and live source overturned.
- **Adversarial review earns its cost when it forces verification you'd skip.**
  Three rounds of diminishing complaints still surfaced one genuine pre-existing
  correctness bug on the final pass — the value was the forced live check, not
  the complaint count.
- **Research the environment before designing the integration.** Discovering sem
  was already user-scope-connected reframed the whole effort and avoided
  redundant install/integration scope.
