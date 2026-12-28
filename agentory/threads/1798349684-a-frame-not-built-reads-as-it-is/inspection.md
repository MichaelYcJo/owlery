# Inspection: 1798349684-a-frame-not-built-reads-as-it-is

## Claims re-run

The commands ran in `apps/desktop` of a clone, at `7386cbd03` but for the row that names the audited commit. From `7386cbd03` to the audited commit, `apps` changes in two comments and the title of one case, and in no line that runs. `<scratch>` is the inspector's scratch directory.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the crafter's place, of the count and of the frame were seen red on the code before the change | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, `## What this phase found` | `agentic red --from 30ce940ec9c59a3c19bcb5a114b3afb2897eafed --timeout 0 --tests "node scripts/test-in-electron.mjs test/approval-line.test.ts test/daemon-reads-build-commits.test.ts test/view-approval-line.test.ts test/daemon-record-reads.test.ts test/daemon-branch-record.test.ts" src` | holds: 21 of 90 cases fail with the base's code, the case in the built app among them, and all pass with the branch's |
| Each part of `buildReached` and of `placeStarted` is watched | `trail/phases/phase-1.md`, the 12 mutants of `approval-line.ts` | `agentic mutate src/renderer/view/approval-line.ts`, the record's 12 pairs and one that takes `buildTaken` out, `--tests "node scripts/test-in-electron.mjs test/view-approval-line.test.ts --bail 1" --out <scratch>/m1` | holds: 13 red |
| A phase left makes a place unfinished only where it has started, the routing names the crafter and no pull request merged | `trail/rounds/round-6.md` `## Confirmations` | at the audited commit, `agentic mutate src/renderer/view/approval-line.ts` over the three conditions, the count of two of three and `buildTaken`, with the same cases, `--out <scratch>/m6` | holds: 5 red |
| The walk of the count, what the base took and the read of the trailer are watched | `trail/phases/phase-1.md`, and the `answer:` of `trail/rounds/round-2.md` finding 1 | `agentic mutate src/daemon/branch-since-base.ts`, 5 pairs, `--tests "node scripts/test-in-electron.mjs test/branch-since-base.test.ts -t buildCommits --bail 1" --out <scratch>/m2` | holds: 5 red |
| `frameAt` is watched | `trail/phases/phase-2.md`, the 3 mutants of `standing.ts` | `agentic mutate src/daemon/chain/standing.ts`, the record's pairs, `--tests "node scripts/test-in-electron.mjs test/chain-standing.test.ts -t frameAt --bail 1" --out <scratch>/m3` | holds: 3 red |
| What the lists choose between the head and the records is watched | `trail/phases/phase-2.md`, the 2 mutants of `daemon-work-items.ts` | `agentic mutate src/daemon/daemon-work-items.ts`, the record's pairs, `--tests "node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts --bail 1" --out <scratch>/m4` | holds: 2 red |
| The seams of the count in `daemon-reads.ts` are watched, the base of a work item with no branch among them | `trail/phases/phase-1.md`, and the `answer:` of `trail/rounds/round-1.md` finding 6 | `agentic mutate src/daemon/daemon-reads.ts`, 4 pairs, `--tests "node scripts/test-in-electron.mjs test/daemon-reads-build-commits.test.ts --bail 1" --out <scratch>/m5` | holds: 4 red |
| What still reads otherwise after a merge by hand, a deleted base and an uncommitted deletion of the frame | `changelog.md`, *What still reads otherwise* and *The framer's place* | one probe through a daemon and a real git, `node scripts/test-in-electron.mjs test/test_tmp_590_inspect.test.ts` | holds in each: a fast-forward with and without a trailer, and with a round and then a commit of records; a rebase and a squash merged back; a deleted base; a frame deleted and not committed |
| `recordsAlone`, `buildCommitCount`, their file and its tests are gone | `frame/design.md` `## Removes` | `git grep -n -E 'records-commits\|recordsAlone\|buildCommitCount' -- ':!agentory/threads'` | holds: no line |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| "the line says Not started exactly where the chain would still owe a build" | `apps/desktop/src/renderer/view/approval-line.ts#buildReached`, which reads `WorkItem.built` as `apps/desktop/src/daemon/chain/standing.ts#buildAt` gives it | holds, for code and its revert too. Once the base took the work the chain can read no build, and the place then stands on two of three facts, which the third item asks for |
| "a branch that holds only records and a merge of its base reads Not started" | `apps/desktop/src/daemon/branch-since-base.ts#buildCommits`, `apps/desktop/src/daemon/commit-reads.ts#commitsOutside`, and the case of S1 in `apps/desktop/test/approval-line.test.ts` | holds |
| "a case holds a base that took the branch by a merge commit" | the cases of S4 in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/daemon-reads-build-commits.test.ts` and `apps/desktop/test/approval-line.test.ts` | holds, also where a commit of records follows and for a daemon started after the merge |
| The release note says what HEAD does | `changelog.md`, each sentence against the code and the probe above | holds. It names the two histories of *Cases left out* that no item of the issue names |

## Notes

No note.

```aicd
target: f554cf0740eece2e2c19e89cda2731c9de646140 against 30ce940ec9c59a3c19bcb5a114b3afb2897eafed
Verdict: cleared
```
