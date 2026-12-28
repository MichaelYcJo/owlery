# Inspection: 1798314458-a-renamed-branch-keeps-its-work-item

## Claims re-run

`<scratch>` is the inspector's scratch directory, with a clone of the repository. A row that names no commit ran at `77e2f8c1e`; no commit since then touches the unit it breaks but `cea3b7df3` and `ac8d376d0`, whose claims are the last two rows, and a docstring. `<suite>` is `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs <file>'`.

| Claim | Source | Command | Result |
|---|---|---|---|
| Without the look at a read of the branch, the cases of the follow fail | `trail/phases/phase-1.md` *Red and mutation runs*, the second run | `agentic mutate apps/desktop/src/daemon/daemon-reads.ts --replace 'if (branch !== null) void this.branchFollow.read({ repository, item }, branch, head);' '' --timeout 0 --tests "<suite> --bail=1 test/daemon-branch-follow.test.ts"`, at `32f1a6cb4` | holds: the first case, the rename in the worktree, fails. Without `--bail` at `77e2f8c1e`, 11 of 12 fail, and the one that passes is the watch of a merge |
| With the sentence left out of the lists, a case fails | `trail/phases/phase-2.md`, "Mutation, the lists" | `agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace 'branchGone: this.goneBranchSays(item),' 'branchGone: null,'` over the same file, at `32f1a6cb4` | holds: S11's case fails |
| `round-1#3` and `round-1#4`: a change in the index alone, and line endings under `core.autocrlf` | `trail/rounds/round-1.md` | `agentic mutate apps/desktop/src/daemon/renamed-routing.ts`, the index not read, then the line endings not levelled, over `test/renamed-routing.test.ts` | holds: each fails the case written for it |
| `round-1#5`: the command is drawn as a command | `trail/rounds/round-1.md` | `agentic mutate apps/desktop/src/renderer/shared.ts`, `withCode` made `part`, over `test/branch-owed-window.test.ts` | holds: the case fails |
| `round-2#1`: each guard of an earlier name fails a case when taken out | `trail/rounds/round-2.md`, the `answer:` | `agentic mutate apps/desktop/src/daemon/pull-request-find.ts`, without `--is-ancestor`, then without `holds`, over `test/hand-push.test.ts` | holds: a case fails for each |
| The cases of round 2's fixes are red on the code before them | `trail/rounds/round-2.md` findings 1 and 2 | `agentic red --from 83e6f9e68 --timeout 0 --tests "<suite> test/hand-push.test.ts"` over `pull-request-find.ts`, `renamed-branch.ts` and `hand-push.ts` | holds: 5 of 26 fail there and all pass at HEAD |
| `cea3b7df3`: a branch of the new name that this clone did not push since the rename stops nothing | the commit, and `trail/rounds/round-5.md` | at `32f1a6cb4`, `node <scratch>/n/test_tmp_push.mjs`: a real remote, `pushedAs` and `pushWorkItem` of each commit, bundled, with a `gh` that lists one pull request on the old name | holds: the look and the push take the old name in each of the three states, while at `77e2f8c1e` the push went to the branch of the new name in two of them and was refused in the third |
| `round-4#1`: the look has the new name too after a rename on GitHub, and not a branch another person committed on | `trail/rounds/round-4.md`, the `answer:` | the same run, and again with each condition of `own` taken out | holds: without `--is-ancestor` a colleague's branch at `main` is looked for, and without `holds` one with the colleague's commit is |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A work item whose branch was renamed in its worktree is listed under the new name, or the window asks whether it is the same work | `apps/desktop/src/daemon/daemon-branch-follow.ts#look`, `renamed-branch.ts#branchBecame`, and the cases S1, S3, S4 and S7 of `apps/desktop/test/daemon-branch-follow.test.ts` | holds: it is listed under the new name. Where it is not taken, the view names the branch, why and the way on |
| Follow the rename by the worktree's `HEAD` and the branch's commits | `renamed-branch.ts#headOn` and `#holds` | holds: git's log of the rename, held to the last commit known |
| The exceptions: another branch took the old name, a rename while archived, a work item based on the branch | the issue's edit of 2026-12-27 05:05 KST; the branch's first commit outside `agentory/` is of 2026-12-27 23:19 KST | holds: part of the item, and `changelog.md` names each |

## Notes

No note.

```aicd
target: 32f1a6cb45d2c62cb786a4a6d23e659de15e00e1 against 4e65a7958ff1ebc4af0a6c07abad0c4e8cb6eb70
Verdict: cleared
```
