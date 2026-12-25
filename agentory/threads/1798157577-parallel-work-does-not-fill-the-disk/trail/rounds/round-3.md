# Review round 3: 1798157577-parallel-work-does-not-fill-the-disk

```aicd
target: ad3cbab3b, fixes fcbe501e5..ad3cbab3b
```

## Findings

No finding.

## Confirmations

Round 2 raised no finding, so no close of it is answered here. Round 1's finding 1 now names `72913808e`, the commit that touches its location.

What matched: the view `disk-held` shows the state it names. The run keeps 30 GB free over the scene's 25 GB, and in both shots the foot reads "Waiting for disk space: 25 GB of the worktrees' disk is free, not counting what macOS can clear by itself, and 30 GB is kept free", then the two ways on, whole and uncut on five lines, with "Queued" and "Stop" on the session's line. Its leave gives the number back to its default, and the two shots of `machine-hold` show that it did: the row "Disk kept free" holds 10 with "Use the default" off, and the inbox line behind the dialog reads "Waiting for the machine". The row's sentence stands whole above the foot of the dialog.

What matched: the clause "the view of a work item whose stage waits for disk space" says the same in both editions of `docs/design.md`, at the place of the order the run draws it in, and the count of 612 is six more, one for each theme in each appearance.

What matched: each sentence of `user-flow.md` on the window. The lines "Waiting for the machine" and "Waiting for disk space", the foot, the dialog's list under the second label, "Stop" on the waiting session's line, and "Withdraw the ask" or the dialog's close for the person's own ask alone stand in the code as it draws them. After a "Stop" the foot takes the chain's own sentence, which ends "the session was stopped at a request before it finished". An archive and a delete end the queued sessions first (`apps/desktop/src/daemon/daemon-work-items.ts#endSessions`).

What matched: the merge `de194b95c` keeps both works. The six files resolved were merged again word by word from the two parents and their base. The result equals the merge commit but for the conflicts, which are four: the order of two names in a `check:` line in each edition of `docs/architecture.md`, the import line of `apps/desktop/test/role-session.test.ts`, which holds both works' names, and `commandsOf` with the removed `makeScratch`. There `own`, the refused places, the accounts' folders and the returned scratch folder stand as #285 wrote them, and the folder comes from `ScratchFolders.make`.

What matched: no case is lost. `apps/desktop/test/daemon-role-sessions.test.ts` holds #285's 27 cases, and `apps/desktop/test/role-session.test.ts` its 6. The one expectation fewer is the read of the earlier daemon's folder `1-before`, which the frame removes. `expectCredentialsHeld` stands for every role beside this work's two expectations of the clone.

What matched: nothing states any more that an earlier daemon's scratch folder is left as it was. What `git grep` finds on such a folder is the reason a session's id alone does not name it, in both editions, which still holds, since a folder a process names stays, and the sentence that it goes once none does.

What matched: the merge of #1696 meets this work in the two editions of `docs/architecture.md` alone, in other paragraphs, and each equals the merge done again. Its code asks what the base's commits change before a release's merge, and neither starts a session nor reads the disk.

What matched: each `to:` text of `## Rule changes` stands once in its document at the target.

What matched: row 2 of `gaps.md`. The case the three runs take holds all the row says: the refusal of each stand-in for a credential, the clone at the worktree's head, no object loose or packed in it, and the commit it took. The clone reads the repository's objects through the git folder, which `own` gives back where a refused place holds it. Nothing after `de194b95c` changes what the runs read.

One subject: `apps/desktop/test/role-session.test.ts` it holds what a role session is given and may do, and the three lines this work adds say what its clone holds.

The lines of `case-candidates.mjs`, each case stands:

- `gated`, `apps/desktop/test/role-session.test.ts:744`: the runs of row 2 take it.
- `paired`, `apps/desktop/test/machine.test.ts:306` with `:326` and with `:316`: each holds another key of `limits.json`.
- `paired`, `apps/desktop/test/machine.test.ts:186` with `apps/desktop/test/names.test.ts:37`: a sentence and a random draw, alike in length alone.
- `paired`, `apps/desktop/test/machine.test.ts:374` with the cases of the accounts, the budgets, the line comments and the measures: each holds another store without a run folder.
- `paired`, `apps/desktop/test/daemon-release-number.test.ts:107` with `apps/desktop/test/daemon-release-settle-judgment.test.ts:342`: each holds another caller's hand-over of its release.
- `unasserted`, `apps/desktop/test/machine-dialog.test.ts:559`: its waits compare the texts and throw where one does not come.
- `unreached`, `VIEWS` in `apps/desktop/test/screenshots.ts:13`: it is no case. The same file reads it for the list of shots and for the type `View`.

## Nits

| What differs | Location |
|---|---|
| The closure of item 2 names a bound of 20 minutes for the three runs, and the frame's phase 1 gives 15; the runs took 22 seconds | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, item 2 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the merged tree | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, items 1, 3 and 4 | the broad run |

## Probes

| Command | Result |
|---|---|
| `git merge-file` on each of the six files both parents of `de194b95c` changed by hand, split at each space, and on both editions of `docs/architecture.md` for `ad3cbab3b` | the merges as committed, but for the four conflicts named above; no conflict for `ad3cbab3b` |
| `node scripts/test-in-electron.mjs test/daemon-role-sessions.test.ts` in `apps/desktop` of a clone at the target, with the git folder taken out of `own` in `commandsOf` | 1 failed, 26 passed: the case of the places of each role's session named the missing folder |
