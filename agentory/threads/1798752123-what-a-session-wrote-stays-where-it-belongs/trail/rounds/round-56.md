# Review round 56: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: f83c29cc2, fixes e1e30531f..f83c29cc2
```

This is a verifying round over two merges and one fix. ef8d1a1fc takes `release/next` at 23cbe4525, 73efe50bb takes phase 11 of this work item, and 90acbd9ad is the fix of round 55's finding, which no round had read. It is run by the proofer of rounds 51 to 53, and what rounds 51 to 55 read was not read again. Every home named here is made up.

## Findings

None.

## Confirmations

```aicd
confirms: round-55#1
```
What holds: `apps/desktop/src/renderer/unseen-signs.ts:182` sets the time of the last typed letter to 0 at each key and press of the mouse. The editor uses that time in one place, where it takes a change for the letter typed over the selection. The letter's own `beforeinput` comes after its key and sets the time again, and the page's change is read before the next key, so typing over such a selection still works, composed Korean among it. All 7 cases of `unseen-edits.test.ts` pass in the built app. With the observer taken out of `editsAtSigns`, the new case is red in its wait for the selection.

What matched: the order in `apps/desktop/src/daemon/release-settle-worktree.ts` holds. The merge kept both imports, and the two sides changed no common line of its code. `judgmentCommit` looks for a planted repository, lists what the session changed, and writes the taken records by the rule at line 90, before the index that the commit is made from adds them. The worktree is made by `session-worktrees.ts#makeSessionWorktree` as a linked one with a `.git` file, by which the rule finds it and the main checkout. The file's 9 cases pass, and the one that holds the record's path makes its worktree the new way.

What matched: each git of phase 8 starts by #2287's rule. `cat-file` goes through `bounded-git.ts#execGit`, `grep` and `hash-object` through `gitWith`, and `ls-tree` through `worktree-git.ts#git`, and each has its start from `git-hooks.ts#gitStart`. None names a path that reads otherwise from the main checkout, since git is given the worktree with `-C`.

What matched: the folders phase 8 knows cover each place a role session works in: a work item's worktree, a settle's, a judgment's and the main checkout. A judgment's path in a record is written `$OWLERY_WORKTREES/project/.owlery-judgment-<digits>/docs/roadmap.md` where Owlery's folder of worktrees stands outside the home, and with `~` where it stands in it. Such a place is gone once the judgment ends, so the record hides whose machine it was and leads to no file.

What matched: phases 8 and 11 meet in no file outside the records. A record whose name holds `U+200B`, and which a session committed itself, is corrected at the head and on the disk under its own name. A home that `U+200B` follows is met. The Files tab draws the record's text as the disk holds it, so it shows the corrected path and a sign for the character.

What matched: the joined records hold. The changelog has its four sections in one form, `gaps.md` has rows 11 and 12 open for the broad run and the lists of phases 8 and 11, *Judgments of the run* has one title row that names both issues, and H4 and H5 of `frame/design.md` are the base's and phase 8's, each the newer one. `pr.md` and `routing.md` name the same two phases and issues. The commits in the rows of phases 8 and 11 of the frame's *Phases* are on the branch, and no record names phase 11's rounds by their old numbers but the row that says so.

Cases that drive another program:

- `apps/desktop/test/unseen-edits.test.ts` "selects over a line break into a line with a sign while the window is behind": the keys stand on the file taking typing, shown reached by `:87`; the read of the lines on the selection made, by `:241`
- none in `apps/desktop/test/release-settle-worktree.test.ts`: functions in the case's own process, and git commands that end before the case reads on; the other files of the range came with the merges and were read in rounds 51 to 55 or at the base's own pull requests

One subject: `apps/desktop/src/renderer/index.html` is the window's page with its styles, as round 54 found.

One subject: `apps/desktop/test/build-stages.test.ts` its cases are all over the build's stage and its record's commit, as round 51 found.

One subject: `apps/desktop/test/cut-commit.test.ts` its cases are all over how a kept commit is finished or taken back, as round 51 found.

One subject: `apps/desktop/test/role-bundle-review.test.ts` its cases are all over the sentences the reviewing roles are given, as round 52 found.

One subject: `apps/desktop/test/screenshots-views.ts` is how the screenshot run shows each of its views, as round 54 found.

The command `case-candidates.mjs --new origin/release/next` printed eight lines. Seven stand as rounds 53 and 55 have them. The eighth, `unasserted` for `apps/desktop/test/unseen-edits.test.ts:233`, stands because its waits fail where the text or the selection does not come, and it was red without the fix.

## Nits

| What differs | Location |
|---|---|
| The limit on a document the person changed and did not commit is phase 7's. It stands right after the list of phase 2, with no line "Phase 7:" above it, where each other list has one | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at the merged tree, rows 11 and 12 of `gaps.md` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/zz-merge.test.ts test/release-settle-worktree.test.ts` in a clone at the target, the first a probe with a linked worktree, a judgment's worktree made by `makeSessionWorktree` and a record with `U+200B` in its name, once with Owlery's folder in the home and once outside it | 11 passed; each record printed with no home and no checkout in it, the same at the head and on the disk, and git's status empty |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unseen-edits.test.ts` | 7 passed |
| the same with `-t "window is behind"` and `forgetsTyped` taken out of `editsAtSigns` | 1 failed, "the window never showed the line break and a letter selected" |
