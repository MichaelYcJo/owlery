# Phase 3: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

## What this phase found

Departures from the frame:

- **The issue kept is the one the work item last named, and not the one of the last read.** A removal takes the files of a folder before the folder, so a timer's read in the middle of one finds the folder standing and its `issue.md` gone, and reads no issue. Kept from that read, the work item would name none from then on, which is the defect of #1877. `daemon-record.ts#RecordSubject` keeps the last issue it read apart from what the lists carry. The two differ in one more case: where a person takes the `issue.md` out of a standing folder and later removes the folder, the work item names the earlier issue again. The case of I8 holds the half-removed folder.
- **The limit and the shares of the repositories left `archived-record.ts`.** They stand in a module the frame does not name, `apps/desktop/src/daemon/start-reads.ts`, whose `readAtStart` takes the stores and the branches together. `archived-record.ts` keeps what one store gives, and `branch-issue.ts` what one branch gives.
- **`daemon-archive.ts#ArchiveSubject.storedIssueOf` is removed**, and `## Removes` does not name it. The releases and the close ask `daemon-record.ts#RecordSubject.issueWithoutFolder`, which gives the store's issue and that of a folder gone by hand.

A gap of the frame, filled:

- A folder gone by hand is defined as one for which no store stands. A store that a later build wrote stands and does not read, and a store that belongs to no listed work item stands too. The daemon knows neither as the work item's, so it reads the branch there as well. The proofer reads it.

Taken from the row on how the start reads the earlier stores and the branches side by side: both go into one queue for each repository, whose stores begin first, and the repositories share the sixteen places as they did for the stores alone. The stores begin first because a copy once made asks git for nothing again, and a branch is asked at each start. No case holds that order.

For I3, a branch is asked by the whole name of its ref, `refs/heads/<branch>`, since a tag may bear the name of a branch that is gone.

For the work item of #1884, which was cut out of this one: `branch-issue.ts#branchToAsk` holds the rule that a branch name another work item of the repository holds answers for none.

Found in the code of phase 2 and fixed after this phase: where a store of an earlier build keeps a link at a path at which the archived commit holds a plain file, the copy failed with `EEXIST` at every start, so the store never got its record. A probe archived a work item with each of a file, a link and a folder in place of each other one, staged and not, took the copy away and compared the one a start makes with the archive's own. The link in place of a file made none, and the other shapes gave the same copy. The commit's file is now left out where the store keeps something at its path, so a file git lacks and the store keeps no longer stops the copy either. The case was seen red against the code before the fix:

```
agentic red --from a10970176 --tests "node scripts/test-in-electron.mjs test/archived-record.test.ts --bail 1" src/daemon/archived-record.ts
agentic red: red (exit 1 with the paths as a10970176 holds them, exit 0 at HEAD b4e06992e; 0 of 1 paths did not stand at a10970176, and 0 files of HEAD's were taken out; 26.5s)
```

Each new unit and each call that wires one in was broken alone: the rules of the branch, the limit and the places of the start's reads, the last named issue, a git asked at a timer's read, the start's choice of the branches it asks, and the issue the hand-over and the close take. The mutants of I6 are the last pair of `daemon-record.ts` and the last of `daemon-archive.ts`. In `apps/desktop`, each `agentic mutate <file> --timeout 1200 --replace … --tests "node scripts/test-in-electron.mjs <files> --bail 1"`:

```
agentic mutate src/daemon/branch-issue.ts, 5 pairs, test/branch-issue.test.ts
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (19.5s)
agentic mutate src/daemon/start-reads.ts, 4 pairs, test/branch-issue.test.ts test/archived-record.test.ts
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (100.5s)
agentic mutate src/daemon/daemon-record.ts, 4 pairs, test/daemon-archived-issue.test.ts
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (65.6s)
agentic mutate src/daemon/daemon-archive.ts, 3 pairs, test/daemon-archived-issue.test.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (96.3s)
agentic mutate src/daemon/daemon-releases.ts, 1 pair, test/daemon-archived-issue.test.ts
red: the cases failed against the mutation (exit 1) (30.5s)
agentic mutate src/daemon/daemon-release-close.ts, 1 pair, test/daemon-release-close.test.ts
red: the cases failed against the mutation (exit 1) (50.1s)
```
