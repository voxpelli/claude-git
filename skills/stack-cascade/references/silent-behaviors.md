# Stack Cascade — silent behaviors worth knowing

Background reading for the main skill. Each section explains a git behavior
that operates silently during a cascade: no error message, no warning, but
your cascade is subtly wrong. The main SKILL.md prescribes preventive steps;
this file explains *why* they matter.

For complementary coverage of `--update-refs` ref-movement semantics and
related silent behaviors at validation time, see the companion skill's
file at `../../rebase-validate/references/silent-behaviors.md`.

---

## `git rerere`: silent replay of stale conflict resolutions

`git rerere` (REuse REcorded REsolution) is opt-in but enabled by default in
many user configurations and most CI containers via `rerere.enabled=true`.
When it's active, every conflict resolution you commit during a rebase is
recorded by conflict-hunk-content. The NEXT time git encounters the same
conflict hunk, the recorded resolution is applied automatically — no
prompt, no diff, no confirmation.

This is usually a productivity win, especially during a cascade where the
same conflict can recur across multiple commits in the replayed range. But
the recording is keyed by the *conflict hunk content*, not by the
surrounding code. If the surrounding code has evolved since the resolution
was recorded — fields renamed, imports reorganized, an adjacent function
deleted — rerere will still replay the old resolution, producing code that
compiles but no longer means what you intended.

**How to spot rerere in action:**

- `Recorded preimage for '<path>'` fires WHEN the conflict first occurs —
  git is snapshotting the conflicted hunk so it can recognise the same
  conflict in the future. This is the LEARN phase (BEFORE you resolve).
- `Recorded resolution for '<path>'` fires WHEN you `git add` the resolved
  file — git is storing your resolution against the snapshot. Still LEARN
  phase (AFTER you resolve).
- `Resolved '<path>' using previous resolution` fires when rerere finds a
  matching preimage and auto-applies a previously-learned resolution. This
  is the REPLAY phase — the one to be suspicious of.

So `Recorded preimage` + `Recorded resolution` together = "rerere learned
something new this run." Only `Resolved … using previous resolution` means
"rerere reused a past resolution," which is the case worth auditing.

**When to be skeptical:** if your cascade involved a refactor that renamed
or moved code in a file that rerere has previously recorded resolutions
for. The recorded resolution may insert code referencing the old names.

**How to verify:** after the cascade, run `git rerere status` to see which
resolutions are pending. For files with recorded resolutions, diff the
committed resolution against what you'd expect: `git show HEAD --
<path>`. If a replay looks wrong, drop the relevant entries with `git
rerere forget <path>` and redo the conflict manually.

**How to disable temporarily:** `git -c rerere.enabled=false rebase ...`
runs a single rebase without rerere. Useful when you're suspicious of a
specific cascade but want to keep rerere active globally.

---

## `--empty=drop` vs `--reapply-cherry-picks`: two different mechanisms

These two flags are often conflated in stacked-PR documentation. They are
not interchangeable, and the difference matters when you're trying to
predict which commits will be dropped during a cascade.

**`--empty=drop`** (rebase flag; `git rebase` default outside `--keep-base`
is `--empty=stop` on the merge backend): controls what happens when a commit *becomes empty
after replay*. A commit becomes empty when all of its changes are already
present on the new base — usually because your base-branch fix supersedes
the commit's intent. With `--empty=drop`, git silently discards such
commits and continues; with `--empty=stop`, git halts the rebase and asks
you to decide.

**`--reapply-cherry-picks`** (rebase flag; default depends on context —
`--reapply-cherry-picks=no` outside `--keep-base`, meaning git drops
matching commits automatically): controls what happens when a commit's
*patch ID* matches a commit already in the upstream range. Patch ID
matches mean "the same change already landed on the new base, possibly via
a separate cherry-pick or a backport." Git drops these silently regardless
of `--empty=drop`.

**Why this matters during a cascade:** a commit that survives `--empty=drop`
might still be dropped by `--reapply-cherry-picks=no` (the default), and
vice versa. A commit that you EXPECT to be dropped might not be, because
its patch ID differs subtly (whitespace, ordering, surrounding context).

**The re-replay gotcha**: if `--empty=drop` discards a commit during the
cascade because the base now contains its changes, but the dropped
commit's content can still be cleanly applied later when a grandchild
branch is rebased (because the grandchild's base — an intermediate branch
in the stack — does NOT yet contain those changes via the empty-detection
path), the commit reappears in the grandchild's log. The fix is to
explicitly skip the dropped commit per grandchild:

```bash
git rebase --onto <new-base> <dropped-commit> <grandchild>
```

This tells git: "rebase `<grandchild>` onto `<new-base>`, replaying every
commit AFTER `<dropped-commit>` but not `<dropped-commit>` itself."

---

## When in doubt, run `/rebase-validate`

Both behaviors above can leave the cascade in a state where every branch
compiles and every test passes, but the code says something different from
what you intended. The `/rebase-validate` companion skill exists precisely
for this layered-defense scenario: range-diff catches commit-level drift,
sem/weave catch entity-level drift, jscpd catches token-level duplication.
Run it after a cascade where you saw rerere replays, dropped commits, or
unfamiliar conflict patterns.
