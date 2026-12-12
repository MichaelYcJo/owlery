# Review round 4: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

```iadd
target: ccef16001, fixes 49836bfff..ccef16001
```

This is a verifying round over one case fix. The range holds one commit, `ccef16001`, which changes `apps/desktop/test/file-edit.test.ts` by two lines: a comment and one wait in the case "lets go the unsaved text kept for a work item once it is deleted, so the page holds none of it (E15)". Stage 1 read issue #1083 and `routing.md`, the record of round 3, and then the diff and the code it relies on (`work-item-start.ts#whyNoRun`, `daemon-work-items.ts:540`, `renderer/file-edit.ts:153,246,259`), before any other record. The round ran in a clone of the branch at the target, with the worktree's dependency folders copied in.

Carried from rounds 1 to 3, and not re-established: where the save, the worktree's turn and the chain's start live, and every verdict of round 3 on code the one commit does not touch.

## Findings

This round opens no finding.

## Confirmations

What matched: the cause the commit names is what produced the failure. The page draws the file read-only when the work item's `handHeld` is set (`renderer/file-edit.ts:153`, `:246`, `:259`), and the daemon computes `handHeld` from `whyNoRun`, which reads `folderStands` as the list is sent (`daemon-work-items.ts:540`, `work-item-start.ts:45`), so it says "the folder of work item N is gone" for as long as a list sent while the folder was away is the page's latest. The case before it (E10) renames the worktree away, and E15 renames it back and opens `notes.txt`. A click on a drawing with `contenteditable="false"` leaves the keyboard on the page, which is the failure's own words, "the keyboard is on body". The round reproduced it: a copy of the case that first waits for the held line to say "is gone", run after E10, fails at `caretAtEnd` with "the key End of #files .file-text .cm-content was not sent in 30 s: the keyboard is on body", and the same copy with the commit's wait passes (`## Probes`).

What matched: the wait is for the state the case needs, and it hides no defect of the product. The case types into the drawing, so it needs a drawing that takes typing, and the wait names exactly that attribute. The file's E2 and E9 case waits on the same attribute at `file-edit.test.ts:415`, `:427` and `:438`. The lag it waits out is the design of the held sentence, which is a field of the list the daemon sends and not of the file's read: the page turns editable at the next list after the folder is back, within the daemon's read of 3 s, and the case measured 2.7 s. The folder's return by a hand rename is no path the issue's *Done when* items cover, since they hold a work item with no session or stage working in it, and a folder that is gone is the sentence's own third cause. A drawing that is read-only for up to one read after the return is the same lag as the one a session's end has before the list says so, which the E2 case waits for as well. So no product defect stands in it, and the commit changes no source file.

What matched: the case still fails where the kept edit is not let go at the deletion. The assertions after the wait are unchanged by the commit. With `forgetEdits(held.workItems)` taken out of `renderer.ts`, the case fails at its read after the delete, "expected 1 to be +0" (`## Probes`), the failure round 3 found. So the wait neither takes out nor weakens the case's one assertion.

What matched: whether the change does what the issue asks, whether what worked before still works, and whether the tests protect the change. The commit changes one test file and no source, so the behaviour of the merged tree is as round 3 read it. The whole file passes, 18 cases, in order. The commit moves, removes and narrows no assertion, so it touches no seam that owes a break.

One residual, which is no finding: the wait passes on a drawing that is editable at the moment the wait polls. A list that carries "is gone" and was sent while the folder was away could in theory reach the page after that poll. The case's earlier waits (the tree listed again, the file opened) run after the rename back, and the next list the daemon sends reads the folder as standing, so the window is shorter than one read and no run showed it. The round did not try to widen it.

The suite's label is honest. `gaps.md` *Not verified* still gives the whole suite to the orchestrator's first broad gate, and the commit's body calls no suite passed. `node scripts/file-sizes-notice.mjs --grew` and `case-candidates.mjs --new` take the diff against the base, and the one commit adds two lines to a test file the earlier rounds judged; neither command's lines change for it, so round 1's judgments carry.

This round leaves nothing open. What comes due is the orchestrator's runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them. The chain check run with `--worktree` prints that the newest gate run and the inspection are behind HEAD, because `ccef1600` touches a file outside the records, so the broad run and the inspector's spawn are due again after this round.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the case passes on GitHub's hosted runner, where the failure came | `apps/desktop/test/file-edit.test.ts:666` | the orchestrator, at the pull request's `app` job |
| The whole suite and the typecheck at the target | `agentory/config.json` *Broad gate* | the orchestrator, at the first broad gate |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts`, in `apps/desktop` of the clone at the target | 1 file passed, 18 cases, exit 0 |
| A copy of the file with the case's first line waiting for `#files .file-held` to say "is gone" before the rename back, and the commit's wait removed, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_b.test.ts "--testNamePattern=where.a.read.of.the.file.again\|once.it.is.deleted"` | the case failed: "the key End of #files .file-text .cm-content was not sent in 30 s: the keyboard is on body"; the E10 case in the same run failed on a fixture the skipped cases leave, which is no part of this probe |
| The same copy with the commit's wait kept (`test_tmp_a.test.ts`), same command | the case passed in 5.6 s |
| `forgetEdits(held.workItems);` taken out of `src/renderer/renderer.ts` in the clone, the copy with the commit's wait, same command, then restored | the case failed at its read after the delete: "expected 1 to be +0 // Object.is equality" |
