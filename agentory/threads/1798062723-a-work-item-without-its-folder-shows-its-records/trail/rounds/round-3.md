# Review round 3: 1798062723-a-work-item-without-its-folder-shows-its-records

```aicd
target: 344ae69e1, fixes 789b43740..344ae69e1
```

This round verifies the closes of round 2. The range holds a merge of the base, `344ae69e1`, which brought in #1929 with no resolution of its own. The round read this work item's own commits and held them, with the records, against the merged tree. The three closes hold, and the round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `readBranch` asks for the work item's directory and its `.git` before the read again, and at the start and the end of each reading (`apps/desktop/src/daemon/daemon-reads.ts:296`, `:298`, `:320`, `:324`). The probe started a daemon with neither in place and brought them back. With `.git` alone and with the directory alone, four reads each asked git for no commits. Once both stood, the route, the roles and the inspection came back. The new case holds both orders: it failed with either part of the check taken out.

```aicd
confirms: round-2#2
```
What holds: each comment says what its code does, in `branch-read-change.ts`, `daemon-reads.ts`, `daemon-work-items.ts`, `hotfix-prefix.ts` and `protocol-work-item.ts`. `basePrefix` is given the repository's folder by the reads of a branch and the worktree by a press that opens a pull request, and its comment names both.

```aicd
confirms: round-2#3
```
What holds: `changelog.md:9` and `pr.md:5` name what is missing, when, and that a restart brought it back before. The builder's own sentence, that the window counts every commit of the branch as the build's, is right. `builtOf` gives the count of every commit where the worktree holds no directory, and the crafter's place draws that number (`apps/desktop/src/renderer/view/approval-line.ts:55`). In the probe the count was 5 of 5 while the folder was gone, and 1 of 5 once it was back.

What matched: whether any state of the two makes the daemon read again without end. None does. The read again needs both to stand, and a reading made while both stand clears the mark. A folder that lost its directory after such a reading was not read again, and kept what was read. A `.git` that names no repository was read again once and then left. In that last state the facts stay missing until the branch's head moves or the daemon starts again, also where the `.git` is mended meanwhile. Round 2 left a `.git` whose worktree git has pruned out of its fix, and this round raises no finding on it.

What matched: whether the merge with #1929 holds together with this work.

- The turn of the repository's `config` is taken by the writers of that file alone (`apps/desktop/src/daemon/config-turns.ts`). This work's reads of the branch write no `config`, take no turn and wait for none.
- A press that opens a pull request now takes the worktree's turn. A person's word is written in the order of the words and of the commits that stage the record, and not in that turn (`apps/desktop/src/daemon/daemon-word.ts#WordSubject.inWorktree`), so a press does not delay its refusal. `folderTakesNoWord` is still asked after git answered and in the same turn of the thread as the write.
- A press still reads the head, the inspection and the directory itself, so no press starts from a record read of a branch.
- The count of the tries of a route's change replaces the mark of one try. A try in a folder that is gone fails and is counted out as any other, and its reason is still the system's, as *Out* of `frame/design.md` says.
- The text of each `to:` line of `## Rule changes` stands once in the merged `docs/architecture.md` and `docs/architecture.ko.md`.

What matched: whether #1922 holds what the frame sends there. Its four items are the request that waits for good, the late reversal missing after a restart, the facts of the head with the sheet, and the change of the route answered in the system's words. Each has a line under its *Done when*, and each item of *Out* that names #1922 is one of them.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two pairs, and the cases stand:

- `apps/desktop/test/daemon-branch-record.test.ts:263` with `:324`: one word and a batch go through two checks, that of `personWrote` and that of `answerBatch`.
- `apps/desktop/test/daemon-archived-record.test.ts:275` with `apps/desktop/test/daemon-branch-record.test.ts:324`: they pin two sentences, the restore's and the worktree's.

## Nits

| What differs | Location |
|---|---|
| The comment of `buildCommits` says the count is read again "where the worktree holds the work item's directory again", and the read asks for its `.git` too. Wording that holds: "where the worktree holds the work item's directory and its `.git` again". It misleads no caller, so it needs no pass of its own. | `apps/desktop/src/shared/protocol-work-item.ts:230` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide checks and the typecheck of the merged tree | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/gaps.md` | the broad run |
| The screenshot run over the finished work | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/gaps.md` | the orchestrator, before the preflight |

## Probes

The probe file `test_tmp_loop.test.ts` stood in the round's clone alone, and the commands ran there in `apps/desktop`, at the merged tree.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_loop.test.ts`, four reads in each state: neither, `.git` alone, the directory alone, both, the directory gone again, both again | calls of `git log`: 2, 0, 0, 6, 0, 0; the route, the roles and the inspection were sent from "both" on |
| the same file, four reads in each state: neither, both with a `.git` that names no repository, both with the `.git` mended | calls of `git log`: 2, 3, 0; no route and no roles in any of them |
| `node scripts/test-in-electron.mjs test/daemon-reads-records.test.ts` with the check of `.git` taken out of `directoryReads` | one case failed, the new one, at the folder whose `.git` came back last |
| the same file with the check of the directory taken out of `directoryReads` | one case failed, the new one, at the folder whose records came back last |
| the same file, `test/daemon-branch-record.test.ts` and `test/daemon-route-commit.test.ts` with nothing broken, for the merge with #1929 | passed |
