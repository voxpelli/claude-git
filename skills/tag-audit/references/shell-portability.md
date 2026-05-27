# Shell Portability — bash idioms vs zsh

Bulk tag operations are a common silent-failure point when bash idioms
get copy-pasted into a zsh-default shell (macOS Terminal since 10.15).
This file documents the canonical footgun and four mitigations in order
of preference.

## The Footgun

The bash idiom `for t in $unquoted_var; do git tag -d $t; done` relies
on the shell performing **word-splitting** on the unquoted variable
expansion. Bash splits by default; zsh does not.

Under bash:
```bash
TAGS="tag1 tag2 tag3"
for t in $TAGS; do git tag -d $t; done
# Three iterations: t="tag1", t="tag2", t="tag3"
# Three deletions.
```

Under zsh:
```zsh
TAGS="tag1 tag2 tag3"
for t in $TAGS; do git tag -d $t; done
# One iteration: t="tag1 tag2 tag3"
# git tag -d "tag1 tag2 tag3" — fails with single-revision-not-found,
# error message contains the whole concatenated string.
# Zero deletions.
```

Failure mode is partial silence: the loop runs once, prints one error
line, exits non-zero, but the user reading scrollback sees a single
familiar-looking git error and assumes the operation half-succeeded.
In an agent context, the model may treat the non-zero exit as "tags
deleted with some warning" and proceed. Nothing was deleted.

## Mitigations (in preference order)

### 1. Quoted array iteration (best — works in both shells)

```bash
TAGS=(tag1 tag2 tag3)
for t in "${TAGS[@]}"; do git tag -d "$t"; done
```

Both bash and zsh expand `"${arr[@]}"` correctly: one shell word per
array element, with embedded spaces preserved. This is the canonical
portable idiom and the one this plugin prefers throughout.

### 2. xargs with explicit newline separator

```bash
printf '%s\n' "${TAGS[@]}" | xargs -n1 git tag -d
```

Or from a multi-line file:

```bash
xargs -n1 git tag -d < tags-to-delete.txt
```

`xargs -n1` runs one invocation per input line. Use `printf '%s\n'`
(NOT `echo`) to handle entries containing backslashes or starting with
`-`. Works in any POSIX shell.

### 3. zsh-aware split with `${(z)var}`

```zsh
TAGS="tag1 tag2 tag3"
for t in ${(z)TAGS}; do git tag -d "$t"; done
```

The `(z)` parameter expansion flag uses zsh's shell-lexer to split the
string into shell-words. Native to zsh; not portable to bash. Useful
only when the input comes from a context where you can't change it to
an array.

### 4. `setopt SH_WORD_SPLIT` (bash-emulation mode)

```zsh
setopt SH_WORD_SPLIT
TAGS="tag1 tag2 tag3"
for t in $TAGS; do git tag -d "$t"; done
unsetopt SH_WORD_SPLIT
```

Tells zsh to perform bash-style word-splitting on unquoted expansions
for the scope of the script or block. Last-resort mitigation when
porting bash scripts wholesale; introduces a non-default shell mode
that future readers will trip on.

## Why This Lives Here (Not in stack-cascade)

The `stack-cascade` skill already uses pattern #1 (quoted array
iteration) throughout its Step 7 push loop and its Rollback section, so
the footgun never bites users following the skill prose verbatim. This
sidecar exists for the **post-success cleanup** case where users
hand-write a `git tag -d` loop ad-hoc (or copy one from a Stack
Overflow answer that assumes bash), and for any future plugin code
that scripts bulk-ref operations beyond tag deletion.

Generally applicable to: `git tag -d`, `git branch -D`, `git
update-ref -d`, `git push origin :refs/...`, any loop iterating a
space-delimited string of ref names.
