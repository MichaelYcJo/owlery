# Inspection: 1798312225-a-handed-comment-is-the-one-the-person-saw

Each case ran in `apps/desktop` of a clone, at `e3ea4a88f`, or at `7e179310a` where its row says so.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Phase 1's new cases are red against the code before the change | `trail/phases/phase-1.md`, the first two `agentic red` runs | `git restore --source=afc6901ca -- apps/desktop/src` with `src/shared/unseen-text.ts` kept at HEAD, then `node scripts/test-in-electron.mjs test/issue-record.test.ts test/comment-batch.test.ts test/chain-prompts.test.ts test/release-proposal.test.ts test/release-number.test.ts test/release-opening.test.ts test/daemon-line-comments.test.ts`, and `test/check-output.test.ts` in the run of the next row | holds: 12 failed and 157 passed, and the check's case failed in the next run. Each failing line shows the raw character where a sign is asked, a missing sentence of the signs, or the hand of an edited text taken |
| Phase 2's new cases of the view's facts, the workflow dialog and the daemon's refusal are red against the code before the change | `trail/phases/phase-2.md`, the first `agentic red` run and the runs of `agentic mutate` after it | `git restore --source=afc6901ca -- apps/desktop/src`, then the same runner over `test/check-output.test.ts test/comment-events.test.ts test/view-check-output.test.ts test/view-adoptions.test.ts test/view-pull-request-comments.test.ts` | holds: 13 failed, each a case this work adds or rewrites, and 71 passed |
| #2053's case opens the two work items in turn in the built app and is red without the change | `trail/phases/phase-2.md`, the first break of `src/renderer/column.ts` | the same restore, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts` | holds: `expected [ false, 6, 6 ] to deeply equal [ true, +0, +0 ]`, which is the part left standing with its rows. The case of an edited text and the case of a check's signs failed too, and the other 8 passed |
| The call for a work item with no pull request, and the name the output is asked by, are each held | `trail/phases/phase-2.md`, the breaks of `src/renderer/column.ts` | `agentic mutate apps/desktop/src/renderer/column.ts`, the call taken out and `askCheckOutput(workItemId, name,`, over `test/pull-request-comments-view.test.ts` | holds: both red, the first on the case of #2053 |
| What stays and what is signed is held, a joiner directly before a letter of another script among it | `trail/rounds/round-1.md` finding 1 and its close | at `7e179310a`: `agentic mutate apps/desktop/src/shared/unseen-text.ts`, five breaks: the kept group signed, `JOINS` taken out, the space let through, a run of two let through, the clean cut taken out, over `test/unseen-text.test.ts test/release-proposal.test.ts test/comment-batch.test.ts` | holds: 5 of 5 red |
| The hand sends the text as the daemon sent it, takes nothing while a text is not on its row, and takes a comment with no words | `trail/phases/phase-2.md` and `trail/rounds/round-1.md` finding 2 | `agentic mutate apps/desktop/src/renderer/view/pull-request-comments.ts`, five breaks, over `test/view-pull-request-comments.test.ts` | holds: 5 of 5 red |
| The daemon refuses a text that is no longer the one it keeps, and compares nothing for a window of an earlier build | `trail/phases/phase-2.md`, the breaks of `src/daemon/comment-events.ts` | `agentic mutate apps/desktop/src/daemon/comment-events.ts`, two breaks, over `test/comment-events.test.ts` | holds: 2 of 2 red |
| A joiner directly before a Hindi letter after another script is held, and the case's characters stand as escapes, as the file's header says | commits `3f4b4e500` and `43c890d8d`, which no round read, and the reason of the first verdict below | at `7e179310a`: the same call with U+200D taken out of `JOINS`, and a search of each text file of `git diff --name-only afc6901ca..HEAD` for raw unseen characters | holds: red on that case's own line, and the search found none |
| The failed check whose name holds an unseen character keeps its box, and the case that says so is red where the box is found by the shown name | commit `43c890d8d`, which no round read | read of `test/pull-request-comments-view.test.ts:435` against `src/renderer/column.ts#checkItem` and `src/renderer/pull-request-comments.ts#checkPickBox`; the broad run at `7e179310a` ran the file | holds: with the box found by the shown name no pick is found, no box is drawn, and the read of its label gives nothing where the case asks for a text. Before the assertion that break passed every case of the file. The read stands on the row, shown reached by the wait at line 434, which one draw writes with its box |
| The run on the real path gave `issue.md`, the batch's record and the prompt a sign for each hidden run and none of its characters, and the view drew the same texts | `gaps.md` rows 2 and 3 | read of the run's kept texts and log: `issue.md`, `batch-1.md`, `prompt.txt`, the session's transcript, `view.json`, `second-view.json` and the shots | holds as the closure states it: the stand-in for `gh` gave the issue, the bot's comment and the check, a real session of Claude Code got the prompt, the batch's words are the row's words, and the second work item's part is hidden and empty. The answers of GitHub kept beside the run hold the characters unchanged. The closure names what the run did not take |
| The two entries of `## Removes` are gone | `frame/design.md` `## Removes` | `git grep -n -E 'signOf\|UNSEEN' HEAD -- apps/desktop/src apps/desktop/test` | holds: `src/renderer/view/shown-command.ts` imports both from `src/shared/unseen-text.ts` and defines neither |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2044: the person sees before the hand-over that a comment holds characters they cannot see, or the prompt carries none, with emoji and joined scripts readable | `src/renderer/view/pull-request-comments.ts#rowOf`, `src/daemon/comment-batch.ts#commentSeen`, `src/shared/unseen-text.ts` | holds, and both halves are done. A probe kept joined emoji, a keycap, the flag of Wales, and Persian, Hindi, Bengali, Malayalam, Sinhala, Khmer, Thai and Arabic writing |
| #2044: the same for an issue's title and body, a review and a failed check's output, the two exceptions of 2026-12-27 04:22 KST left out | `src/daemon/issue-record.ts`, `src/daemon/chain/comments-prompt.ts`, `src/daemon/check-output.ts`, `src/daemon/release-proposal.ts#changeOf`, `src/daemon/release-opening.ts#releaseOrderSays`, and the other uses of a title the daemon reads from GitHub | holds. The exceptions stand in the issue since 2026-12-27 04:23 KST, before the first commit of code at 04:58 KST. A work item's name, which can be the raw title, goes into the framer's prompt only where no `issue.md` stands |
| #2044: a case holds it, red without the change | the first two rows of the table above | holds |
| #2053: a work item with no pull request shows no part of another one's comments, checks to pick or buttons | `src/renderer/column.ts#showPullRequest`, `src/renderer/pull-request-comments.ts#showPullRequestComments` | holds |
| #2053: a case opens the two one after the other in the built app and fails on the code before | `test/pull-request-comments-view.test.ts`, the case of S11 | holds |

## Notes

No note.

```aicd
target: e3ea4a88f against afc6901ca
Verdict: withheld reason: ground (b), commit 3f4b4e500, which no round read, wrote U+200D twice as the character itself at apps/desktop/test/unseen-text.test.ts:43, and that file's header at lines 5 and 6 says that every character a person could not see stands there as an escape; the case itself holds, so the two characters written as escapes make the sentence true
```

```aicd
target: 7e179310a against afc6901ca
Verdict: cleared
```
