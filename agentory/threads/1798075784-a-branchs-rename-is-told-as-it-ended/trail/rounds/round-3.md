# Review round 3: 1798075784-a-branchs-rename-is-told-as-it-ended

```aicd
target: a6d61d13e, fixes 6e484f9db..a6d61d13e
```

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `putBack` reads at its end whether the old name holds the branch's commit, whatever the move answered (`apps/desktop/src/daemon/branch-rename.ts`). P1 was run again: where another process had moved the new name to `main`, remade it there, or made the old name there and deleted the new one, the answer named both commits and did not say that the branch was put back. Two cases of `apps/desktop/test/branch-rename.test.ts` open the window, and the break that takes the read out is red. The break that takes a failed move for a good one while the new name still stands is red too.

```aicd
confirms: round-2#2
```
What holds: git's own line in the log now tells this rename's new name. P2 was run again: the other branch kept its name, its commit and its upstream, the old name stood at the branch's commit, and both worktrees were clean. The rename's own name was still known with the logs turned off while the old log stood, and with `log.showSignature` and colour set. Cases hold the log's line over both ref formats, in a log encoding other than UTF-8 with names that need it, and the commit's part where there is no log. The break that goes back to the commit alone is red.

```aicd
confirms: round-2#3
```
What holds: the answer names the section where the settings stand. P4 was run again: it named the old branch's section after a lock at the setting aside, and `owlery-kept.<new>` after a lock from the move on or at the way back. A case holds each of the two, one holds the sentence beside a refusal, and a lock that stands all through is answered with no sentence, since the settings then stay in place. One clause of the sentence does not always hold, and the first row of `## Nits` gives it.

```aicd
confirms: round-2#4
```
What holds: P3 was run again: the new name was made again, both worktrees stood on a branch and were clean, and the answer said that the name could not be put back. A second case leaves a worktree on another's branch of the new name. The break that drops the new half of the filter and the one that drops the filter are both red.

What matched: whether what round 1 confirmed still holds. S1 and S3 to S8 of its probe were run again: the log went back whole beside a held `HEAD.lock`, the amended commits were named or followed, and no hook was alive after any call.

What matched: the docstrings of `putBack` and `renameBranch`, read against each path into and out of the two functions. The three states in which `putBack` throws, the worktrees it points back, and what tells the rename's own name are what the code does. "When git ended, the branch stood at" is right where the putting back follows it too.

What matched: `changelog.md` on a name another program moved, and on the further commands with 60 seconds each.

What matched: whether the merge of the base at `a6d61d13e` holds with this work. It resolved nothing by hand and brought no change to `branch-rename.ts` or its cases. Each `from:` of `## Rule changes` stands in the base's document and each `to:` in the target's.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|
| "after its own, so git takes them over its own" does not hold where the new name's section stood first in `config`. Git renames a section where it stands, so the old branch's own values then come last and git takes those. The probe gave both orders the same sentence, and `git config --get` read the branch's own value in one of them. Settings left by an earlier branch are likely to stand first. It needs a rename half done and a lock on `config` that comes and goes between two commands, no value is lost, and the section it names is right, so it is a nit and no finding. The words that hold in both orders: "now stand under branch.OLD beside its own, and git takes the later of two values", with the branch's name for OLD | `apps/desktop/src/daemon/branch-rename.ts`, the constant `settings` of `putBack`, and the case "says where the config then holds the new name's settings" of `apps/desktop/test/branch-rename.test.ts` |
| "After such a merge git takes their values over the old branch's own where both hold one, its upstream among them" does not hold in the same order. The sentence that holds: "After such a merge git takes the value that stands later in the file where both hold one, the upstream among them." | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/gaps.md:14` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether to close one race that is left: another process deletes this rename's new name and makes a branch of its own under it, between the read of what stands and `git branch -m`. That branch then bears the old name. It takes a rename half done and both acts inside that moment, its commit stands, and the answer now says where the old name stands and names the branch's commit | `apps/desktop/src/daemon/branch-rename.ts`, `putBack` | the orchestrator |
| The whole suite, the lint and the typecheck at the target | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts`, S1 and S3 to S8 of round 1 and P1 to P4 of round 2 | As *Confirmations* says |
| The same file, R3: a half rename beside a held `HEAD.lock` with `core.logAllRefUpdates` false and the old log standing, and with `log.showSignature`, `color.ui=always` and `log.date` set | Put back at its commit with its log in both |
| The same file, R3: settings under both names, `config.lock` taken at the setting aside and freed at the move, with the new name's section first and with the old name's first | The same sentence in both. `git config --get` of the old branch's `pushRemote` read its own value in the first and the other's in the second |
| `git branch -m new old` with `branch.new` before `branch.old` in `config`, by hand | The renamed section stayed first, and git read the old branch's own value |
| `agentic mutate apps/desktop/src/daemon/branch-rename.ts` over `branch-rename.test.ts`, five breaks: no read of the commit at the end, no worktree of another process taken back, no filter of the worktrees, the commit alone telling the new name, and a failed move taken for a good one | All five red |
