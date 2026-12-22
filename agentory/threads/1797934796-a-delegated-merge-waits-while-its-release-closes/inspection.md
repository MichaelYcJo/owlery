# Inspection: 1797934796-a-delegated-merge-waits-while-its-release-closes

## Claims re-run

Each command ran in `apps/desktop` of a clone at the audited commit. The probe file `test_tmp_fault.test.ts` built each case on `release-settle-world.ts#settling`: the release reads `closing`, Owlery merges and tags it, its pull request #92 is open and its branch's tip is settled. Work item 2 is delegated in the window, its branch commits `Merge` as `the person`, and its pull request #1002 is open. The close first says that it waits for #1002, and the fault comes after that. A `git` placed before the real one on `PATH` made the call that the row names fail in the repository's folder.

| Claim | Source | Command | Result |
|---|---|---|---|
| The five cases of the fix 0f93e1d5b are red without it | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/trail/rounds/round-2.md:52` | `node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t "whose merge the person kept\|merges nothing of a release beside"`, with `src/daemon/daemon-release-close.ts` of 0ec8dcdd2, then of the audited commit | holds: the five cases failed on the old file and passed on the new one |
| Where git cannot read a routing, that read of the close fails and merges nothing: the listing or the batch read of `declaredAt` fails once | `round-2.md:52`, `apps/desktop/src/daemon/daemon-release-close.ts:344` | `node scripts/test-in-electron.mjs test/test_tmp_fault.test.ts`, one failed `git ls-tree` at the branch's head, and one failed `git cat-file --batch` | holds: each time the close kept git's words, merged nothing, and waited for #1002 again |
| The same, where the second read of the routing, `fileAt`, fails once | `round-2.md:52`, `daemon-release-close.ts:344` | the same file, one failed `git show <head>:agentory/threads/2-more/routing.md` | does not hold: `merged 92`, the tag `v0.8.0` on the remote and the release `closed`, with #1002 open and no sentence that says so |
| The same, where the read of the branch's head, `branchHead`, fails | `round-2.md:52`, `daemon-release-close.ts:344` | the probe file with each `git rev-parse --verify --quiet refs/heads/feat/work-2` failing | does not hold: `merged 92`, tagged and `closed`, with #1002 open |
| The close waits for work whose committed routing keeps its merge with the person, whatever its worktree shows | `round-2.md:52`, `changelog.md:10` | the probe file, with work item 2's worktree and then its local branch removed by `git worktree remove --force` and `git branch -D` | does not hold: `merged 92`, tagged and `closed`, with #1002 open |
| A failed second read is harmless, since the close reads again right before it merges | the spawn prompt, as the builder's account | the probe file, the failed `git show` on a release that reads `open`, and on one that reads `closing` | holds for `open` alone: that read opened #92, and the next one waited. A `closing` release is read once before its merge (`daemon-release-close.ts:497`), so one failure is enough |
| The first judged clause: a test holds the fix's changed behaviour | 0f93e1d5b | `agentic mutate src/daemon/daemon-release-close.ts` without the line that fills `keeping`, with `test/daemon-release-settle.test.ts -t 1739` | holds for the cases it has. No case holds the three failing states above |
| The second judged clause: no format another program reads changes | 0f93e1d5b | `git show 0f93e1d5b` | holds |
| The rules of `release-hold.ts` were seen red | `trail/phases/phase-1.md:35`, `trail/phases/phase-2.md:41` | `agentic mutate src/daemon/release-hold.ts` with nine breaks, the condition on `keepsMerge` among them, and `test/release-hold.test.ts` | holds: 9 red |
| `mergeOwed`'s arm of the hold was seen red | `phase-1.md:40` | `agentic mutate src/daemon/chain/pull-request.ts` without that arm, with `test/pull-request-owed.test.ts` | holds: red |
| The last question of the hold right before a merge was seen red | `phase-1.md:64` | `agentic mutate src/daemon/daemon-pull-request.ts` without that question, with `test/watch-merge.test.ts -t 1739` | holds: red |
| What the close leaves out of the open pull requests was seen red | `phase-2.md:55` | `agentic mutate src/daemon/daemon-release-close.ts` with `pulls.open` in place of its filter, and `test/daemon-release-settle.test.ts -t 1739` | holds: red |
| The take-on's refusal was seen red | `phase-2.md:48` | `agentic mutate src/daemon/release-take-on.ts` with the condition `false`, and `test/release-take-on.test.ts` | holds: red |
| The line's row `release` was seen red | `trail/phases/phase-3.md:29` | `agentic mutate src/shared/line-state.ts` giving `cleared` alone, with `test/line-state.test.ts` | holds: red |
| The sentence that gives the hold through the freeze to issue #1739 is removed | `frame/design.md` *Removes* | `git grep -n 1739 -- docs`, and a read of `docs/roadmap.md` and `docs/roadmap.ko.md` line 140 | holds: what is left are the rows of release 0.15.0's history |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The hold runs from the settle's pull request to the tag, and is said on the waiting work item | `apps/desktop/src/daemon/release-hold.ts`, `daemon-release-close.ts`, `daemon-release-settle.ts` | holds: it begins before the settle's branch is pushed, and ends where the release reads `closed` |
| A delegated work item that clears while its base's release reads `closing` does not merge, and its row names the release | `apps/desktop/src/daemon/chain/pull-request.ts:183`, `daemon-pull-request.ts#mergeRead`, `apps/desktop/src/renderer/view/line.ts` | holds |
| The merges held go ahead once the release's tag is pushed | `daemon-release-close.ts#keep`, `daemon-pull-request.ts#readBase` | holds |
| A person's own merge on GitHub is not held | `mergeOwed` is the watch's alone, and `daemon-merge-pull-request.ts` reads no hold | holds |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* states the hold, in both editions | `docs/architecture.md:559`, `docs/architecture.ko.md:559` | holds, but for its sentence on work whose merge the person kept, which the verdict's reason covers |
| The release that was settled and numbered is the one that ships | `daemon-release-close.ts:348` and `:351` | does not hold in the three states above: work that held the close before this change is left out, and the release ships without it |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-2.md:52`, "Where git cannot read a routing, that read of the close fails, keeps git's words as its sentence and merges nothing" | It is true of `declaredAt` alone. `commit-reads.ts#fileAt` and `branch-since-base.ts#branchHead` answer a failed git call as null, and the close then goes on |

```aicd
target: 785820017 against 386943501
Verdict: withheld reason: round-2#1 does not hold: `apps/desktop/src/daemon/daemon-release-close.ts:348` and `:351` still leave out a work item whose committed routing keeps its merge with the person, where one `git show` of `fileAt` fails, where `branchHead` fails, or where the local branch is gone, and a `closing` release is then merged into the default branch and tagged without that work, which line 344 of that file, line 10 of `changelog.md` and line 559 of both editions of `docs/architecture.md` say cannot happen
```
