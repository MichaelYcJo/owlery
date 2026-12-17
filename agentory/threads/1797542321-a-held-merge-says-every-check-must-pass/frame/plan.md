# Implementation Plan: a held merge says every check must pass (#1420)

## Technical context

The tree as read at `90c6132ee`.

- `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/head-runs.ts` compose the three sentences (`frame/design.md` G1). What each merge decides, which the new words describe, is G2.
- `apps/desktop/src/shared/protocol-release.ts` holds the words already in force for the release's answer, which H1 agrees with (G3).
- The cases that pin the sentences are listed by G5 and *Scope* item 4.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Name the conditions in the held sentences, the inspection having passed and no other check having failed or still running, with a skipped check letting the merge go, as H1 to H3 state | A state GitHub adds later that is neither failed nor running lets the merge go and the words stay true, since they list no state; a state the daemon reads as failed holds the merge and the words stay true too. | chosen: it keeps issue #1395's choice for the answer's words (G3), so the release's row says one thing in the answer and in the hold, and the words stay true for a neutral check, as the issue's first *Done when* item asks. |
| Paste the words drafted in #1395's round 1, which say that Owlery merges "once no check of it has failed or still runs, so a check GitHub skipped lets the merge go", without the inspection | The check that still runs is `inspection`, and it ends skipped or neutral. The person read that a skipped check lets the merge go, and the merge holds instead, with the sentence that names the inspection (G2). The words promise a merge the daemon does not make, which is the defect this issue fixes. | rejected: H1 and H2 name the inspection as a condition, as the answer's words of G3 do. |
| List the states that let the merge go, "every check has passed, concluded neutral or was skipped", as the route's words do (G3) | True today. A state the daemon stores later beside these makes the list short, as #1375 and #1383 each did to the words before them. | rejected: the issue asks for words that stay true for a state the list does not hold, and the condition does. |
| Keep each sentence in the module that composes its hold, and rewrite it in place | The premise is that each module composes the holds of its own decision from its own reads, and that a case of that module pins each sentence. Read: the three modules of G1 each return their hold as a sentence, and the cases of *Scope* item 4 pin each. Where one of the three sentences changes alone later, the other two keep the old condition, as happened here. | chosen: the premise holds, and the release ships no capability. The two sentences of H1 and H2 differ only in how they name the pull request, and the cases pin each. |
| Replace the three sentences, the answer's words and the route's words with one shared composition of the condition | Owlery's answer on a release's merge is kept with each release, and `apps/desktop/src/shared/protocol-release.ts` reads a kept answer as Owlery's merge only where its words equal one of the granting words. A change of the answer's words through a shared clause leaves each release opened with the words of release 0.10.1 asked again: its close leaves the merge and the tag to the person, and the dialog asks the answer anew, unless the granting words grow again. The route's words are pinned by the built-app files. | rejected: it changes words outside the issue and a reading of kept releases that #1395 settled. It stands as a draft follow-up (`frame/design.md` *What the daemon could do beyond the issue*). |
| Name the check that still runs in H1 and H2 | None in the decision. It adds a fact the window shows. | rejected for this work: outside the issue's *Done when*, in a patch release that adds no capability. It stands as a draft follow-up. |
| Change what the merges decide so that only a passed check lets the merge go, to keep the old words true | Every pull request whose workflow skips a job by its own condition holds until the person merges it by hand, since a skipped check never passes. | rejected: the policy documents of `frame/design.md` *Grounding* state the decision, and the issue asks for the words. |
| Whether H1 and H2 share one constant for the words after "and" | Neither way breaks a reader: the cases of *Scope* item 4 pin each sentence whole. | left to the build: no person, program or later phase reads how the text is put together. |
| The words of the comment of *Scope* item 5 | A later editor reads the comment for the condition; the proofer reads it against G2. No program reads it. | left to the build: no other program and no later phase breaks on the wording, so long as it states G2's condition as *Scope* item 5 says. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The three sentences that hold a merge while a check or a workflow still runs say that a check GitHub skipped lets the merge go, and name the conditions in place of saying that every check must pass. *Scope* items 1 to 5; H1, H2 and H3. | In `apps/desktop`: `pnpm run typecheck`; each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>`, run from the repository's top level, prints, run in `apps/desktop` with `node scripts/test-in-electron.mjs test/<file>`, and each file of the layers `process`, `daemon`, `pty` and `app` whose case the phase changes run once more slowed with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`; and `pnpm run test:app`, the built-app suite, since the phase changes what the app is built from. From the repository's top level, `git grep --no-color -n -F -e "merges once every check has passed" -e "merges once every run has ended and passed" -- . ':!agentory/threads/1797542321-a-held-merge-says-every-check-must-pass'` prints no line. No screenshot run is owed (`frame/design.md` G7). The issue's second *Done when* item is what the cases of the tree state, and the runs above read those cases in the tree. For its first item, the run on the real path is the daemon of the branch's build, started from its own entry with the person's `gh`, holding a merge the person gave Owlery while a check of the pull request's head runs on GitHub. That run ends in Owlery's merge of the pull request once the check ends, an act that leaves the machine, so it is left for the person (`frame/questions.md` Q1). Until then the daemon files of *Scope* item 4 hold it: they start the daemon from its own entry with the stand-in for `gh`. | 302f3b2f1 |

## Overlap with the release

Read on 2026-12-18, when no sibling had a commit on its branch past the release branch and none had a committed frame. The spawn names the release's items, and the issues of track 1 (#1463, #1435, #1466, #1441) and of track 3 (#1335, #1351, #1444) were read for the files they name. None names `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/head-runs.ts` or a test file of *Scope* item 4, and none changes what the two merges decide or the words of a hold, so none meets this work. #1351 carries the release's version move, and this work needs nothing of it. Where a sibling's frame or build later changes one of these files, that item meets this work, and the one that merges later merges the release branch and keeps H1 to H3.

## Operational impact

No migration, no new environment variable and no new dependency. A hold an earlier build stored is replaced at the next read of the close or of the pull request (`frame/design.md` scenario *A sentence an earlier build stored*).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. It frames the change of the three held sentences the issue names, with their cases; Q1 (the held sentences on the real path) stays open with the framer's default. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
