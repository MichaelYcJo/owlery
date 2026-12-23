# Inspection: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

`<clone>` is the inspector's clone at the audited commit. `T` stands for `node scripts/test-in-electron.mjs`, run in `<clone>/apps/desktop`. Each break below was made alone in the clone and taken back. The rows of the first table's first part were run at `ddd92a99f`, where `daemon-archived-record` and `daemon-work-items-archive-panes` passed unbroken, 32 cases. The rows from "A reversal, an answer and a step are refused" on were run at `6cf97e6b2`, and no commit since touched the code they break but the sentence of the refusal. Unbroken, the five files `daemon-archived-record`, `daemon-archived-issue`, `branch-issue`, `archived-record` and `worktree-archive` passed there, 74 cases.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| After a batch cut between two of its writes, the refusal asks for what was not written, and that is then taken | `trail/rounds/round-4.md`, finding 1 and its close | a probe on the batch world of `daemon-archived-record.test.ts`: the second work item's archive begins once the first one's answer is written, once with an archive that ends well and a restore after it, once with an archive git refuses | holds: refused with "Once the archive has ended, restore the work item if it is archived, then send again what was not written.". At both ends the whole batch sent again is refused, and the second work item's answer alone is `done` and stands in its record |
| A test holds the changed behaviour: the first judged clause of a small change | commit `c02030ae5` | `apps/desktop/src/daemon/daemon-wiring-word.ts` as `47552c00a` holds it; `T test/daemon-archived-record.test.ts test/daemon-work-items-archive-panes.test.ts` | holds: red on 10 cases, each at the refusal, the cut batch's among them |
| The change alters no format another program reads: the second judged clause | commit `c02030ae5` | `git show c02030ae5` | holds: it changes the words of an `error` a person reads, a comment and two tests, and no message's shape, stored file or field |
| An answer to a batch is refused during an archive that keeps the folder and after it, and is taken once the work item is restored | the first inspection's reason; commit `6e7a09abf` | the new case of `daemon-work-items-archive-panes.test.ts`, unbroken, and with archived work items left in a request's batch (`apps/desktop/src/shared/batch.ts`) | holds: green, and red under the break |
| A reversal, an answer and a step are refused while an archive runs, and none answered `done` is lost | `trail/rounds/round-2.md`, finding 1's `answer:` | the archive's check out of `personWrote`; `T test/daemon-archived-record.test.ts` | holds: red on 5 cases, the first a word answered `done` while the folder is copied |
| A word on a removed work item asks for the restore, whatever stands at the path | `trail/rounds/round-1.md`, finding 1 | the store's check out of `personWrote`; the same file | holds: red on 8 cases, one of them a word answered `done` into a worktree a person made |
| A batch is refused at its start and in its loop | `trail/rounds/round-2.md`, finding 1's `answer:` | each check out alone; the same file | holds: red on 1 case each |
| The mark does not outlive the archive | `trail/rounds/round-3.md`, *Confirmations* | the mark never taken off; `T test/daemon-work-items-archive-panes.test.ts test/daemon-archived-record.test.ts` | holds: red, the word after an archive that kept the folder among the cases |
| The lists read the store's copy, before and after a restart and with the commit gone | `trail/phases/phase-2.md`, the breaks of `daemon-record.ts` and `daemon-archive.ts` | the store gives the record nothing; `T test/daemon-archived-record.test.ts` | holds: red on 4 cases, R1 and R2's among them |
| Owlery writes no decision into a folder at a removed work item's path | `trail/phases/phase-2.md` | the check out of `writtenRecord`; the same file | holds: red on R8's case |
| A dropped commit makes no copy | `trail/phases/phase-2.md`, the second block | the line out of `archived-record.ts`; `T test/archived-record.test.ts` | holds: red |
| The copy holds what a linked directory leads to | `trail/phases/phase-2.md`, the third block | no `realpath` in `worktree-archive.ts`; `T test/worktree-archive.test.ts` | holds: red |
| A store that keeps a link in place of the commit's file gets its copy | `trail/phases/phase-3.md`, the `agentic red` block | the guard of commit `b4e06992e` out; `T test/archived-record.test.ts` | holds: red, the copy not made |
| The close and the hand-over take the issue of a folder that is gone | `trail/phases/phase-3.md` | each read put back to the worktree alone; `T test/daemon-release-close.test.ts`, `T test/daemon-archived-issue.test.ts` | holds: red on 1 case and on 6 |
| The issue kept is the one last named, not the one of the last read | `trail/phases/phase-3.md` | the issue taken from the last read; `T test/daemon-archived-issue.test.ts` | holds: red on I8's case |
| A branch is asked by the whole name of its ref | `trail/phases/phase-3.md` | the bare name; `T test/branch-issue.test.ts` | holds: red, a tag's issue read |
| A start keeps the issue a manifest names once git dropped the commit | `trail/rounds/round-1.md`, finding 2 | the read's issue in place of the manifest's; `T test/daemon-archived-issue.test.ts` | holds: red |
| What `## Removes` of `frame/design.md` names is gone | `frame/design.md`, `## Removes` | `git grep -n -iE 'archived-issue\|archivedIssues\|storedIssue\|removingFolder\|takeStoredIssue\|worktreeIssue' -- . ':!agentory/threads'` | holds: it prints `daemon-archived-issue.test.ts` by its name alone, a file that stays |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1878: the archived screen shows the same record before and after a restart, and a case holds it | `apps/desktop/src/daemon/worktree-archive.ts#keepInStore`, `apps/desktop/src/daemon/daemon-record.ts#readRecord`, the first case of `apps/desktop/test/daemon-archived-record.test.ts` | holds |
| #1877: a work item whose folder is gone and whose branch holds its `issue.md` counts toward its release after a restart, and a case holds it | `apps/desktop/src/daemon/branch-issue.ts`, `apps/desktop/src/daemon/daemon-releases.ts#workItemsOf`, the case of I1, I3 and I4 in `apps/desktop/test/daemon-archived-issue.test.ts` | holds |

#1884 is no part of this work: `routing.md` records its cut, and `changelog.md` and `pr.md` do not claim it.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-3.md`, *Confirmations* | it says of an archive that keeps the folder that "a person waits and sends again, and nothing is lost". An answer to a batch sent again is refused until the restore |

```aicd
target: 6cf97e6b2cd55b2a5c8120ecded6873ddd73b82a against e3f1529eca830dca60802f87f2efa1a80c350fe6
Verdict: withheld reason: changelog.md's first item says that after an archive that kept the folder "the word is taken", and an answer to a batch of questions, which the same item counts among the words, is refused then until the work item is restored; the refusal at apps/desktop/src/daemon/daemon-wiring-word.ts:75 asks the person to send that answer again once the archive has ended, which is refused, and the comment at line 74 says the sentence holds for each end of an archive
```

```aicd
target: ddd92a99f198f0bdbfc3ef3596644c303533ae21 against e3f1529eca830dca60802f87f2efa1a80c350fe6
confirms: round-4#1
Verdict: cleared
```
