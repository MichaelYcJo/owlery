# Implementation Plan: #1373, a base change to `agentory/config.json` fails a pull request's records and inspection

## Technical context

The tree as read at `04eb99d86`.

- `.github/workflows/owlery-inspection.yml`: the job `records` and its checkout step (`frame/design.md` G1, G2).
- `apps/desktop/src/daemon/records-place.ts`: the workflow text the app writes and moves (G8).
- `pr-check/skills/code-review/scripts/chain_check.py`: the gate arm that compares trees with HEAD, which this work does not change (G4, G6).
- `apps/desktop/test/records-place-workflow-text.test.ts` and `apps/desktop/test/pr-check-gate.test.ts`: the groups the cases join (G10 for their sizes).
- `docs/architecture.md` and `docs/architecture.ko.md` *Records are committed to the repository*, `README.md` *The inspection check on GitHub*, `README.ko.md` *GitHub의 검수 검사* and `pr-check/README.md`: the places that state which commit the job checks out (`frame/design.md` *Scope* items 4 and 5).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The workflow checks out the commit the event names as the pull request's head, as H1 states | A pull request whose base gained a change after its gate run passes `inspection` with a tree that differs from what lands. The daemon's merge from its watch waits for the head to hold the base's tip (`apps/desktop/src/daemon/daemon-pull-request.ts`, `readBaseTip`), and the merge of the base then lapses the gate (G7), so that merge lands no tree the gate did not pass; a person's press of Merge in the window reads no base tip and leaves the required checks to GitHub (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`), as it did before this work. A person's merge on GitHub's page is held by the base's own rules on GitHub, as it is today between two events. | chosen: the check judges the commit it posts on and the commit the daemon judges (G3, G7), the refusal of #1367 goes (G6), and the change is one step of a workflow that both this repository's pull requests and every moved workflow take (G8, G12) |
| Keep GitHub's merge, have the refusal name the base's commit, and have the daemon's pull request stage merge the base before it opens or updates a pull request, the second *Done when* item of #1373 | The base moves after the pull request opens, as each merge of another item of a release moves it, and GitHub starts no run of `inspection` when it does (G7). The check then passes or fails by whether an event came after the move, not by the branch. Each move sends every open pull request of the release through a merge of the base and a run of the gate, the cost #1081 measured on 2026-12-09. The premise that keeps it, that only a check reading the merge keeps an untested tree from landing, is false: Owlery's merge already waits for the base's tip (G7). | rejected |
| Change `pr-check/` so that every arm reads the event payload's `pull_request.head.sha` in place of HEAD | Every arm's reads of HEAD, the records' text among them, move to another commit in one script, which reaches the same result as H1 through a larger change. A workflow that keeps GitHub's merge would still lay the merge's files in the checkout. | rejected |
| Check out `github.head_ref`, the branch's name | A push between the event and the checkout makes the job judge a newer commit than the `pull_request.head.sha` it posts on (G3). | rejected |
| Add a refusal to `chain_check.py` where HEAD is not the payload's head | It is a new mark that has caught nothing: no workflow that reaches a check holding the refusal still takes GitHub's merge, since the app writes H1 with each version it moves a workflow to (G8). The case on the written text holds H1. | rejected |
| The cases stand in `apps/desktop/test/records-place-workflow-text.test.ts` and `apps/desktop/test/pr-check-gate.test.ts` | | chosen: each file's group already holds what the new case holds, the written workflow's text and the gate arm across a merge of the base, and the check line of the rule change names both files |
| How the S1 case builds the base's change, GitHub's merge and the commit the workflow's checkout names, and the wording of the comment in the workflow text | | left to the build: the case's shape is read by the round alone and changes no result, and GitHub's runner and the clone lines that the move reads (G8) read no comment of the workflow |
| Each further place outside the policy root that states which commit the job checks out, beyond those *Scope* item 5 names | | left to the build: the round reads each place the build adds, from `trail/phases/phase-1.md` under `## What this phase found`. The search of `frame/design.md` G13 is a sample, and the places it named are *Scope* items 1, 2 and 5 and `## Rule changes` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The pull request check reads the pull request's head commit, so a change the base gained after the branch's gate run no longer fails `records` and `inspection`. `frame/design.md` *Scope* items 1 to 5, and H1. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/pr-check-gate.test.ts test/records-place-workflow.test.ts`, with each further file `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run from the repository's top; the S1 case's file slowed once, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pr-check-gate.test.ts`; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app`, since `apps/desktop/src/` is an input of `test:app`. From the repository's top: `node scripts/documents-check.mjs`. The first and third *Done when* items are held by the cases of `frame/design.md` *Scope* item 3, which run the check from `pr-check/` of the tree on a temporary repository's records. The run on the real path needs GitHub's runner and a pull request event, a platform the build's machine lacks, so the orchestrator takes it, within 15 minutes of the phase's commit: it pushes a branch at that commit, opens a draft pull request from it into the release branch, and reads the log of its `records` job. The run proves only what the suites cannot: the checkout step prints `HEAD is now at` the pull request's head and no `Merge` commit, and the check runs with the base readable, printing no `The inspection check could not run`. The orchestrator then closes the pull request and deletes the branch. The second *Done when* item is not built (`frame/design.md` *Scope*, Out). | 6af08edca |

## Overlap with the release

Read on 2026-12-17: #1374, #1375 and #1377 each held only their routing on their branch, and the milestone's description orders #1375 first, carrying the version move. #1100, #1101, #1257, #1260 and #1261 hold no frame, and none of them meets this work by its issue. #1374 and #1377 change no file this work changes and no check this work's change is read by.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1375, which carries the version move | `.github/workflows/owlery-inspection.yml`: the move changes the clone step's pin, and this work the checkout step above it. The case of `apps/desktop/test/records-place-workflow-text.test.ts` that holds the file to the text written for the app's version reads both changes | #1375 | The milestone orders the move first. The two changes stand in different steps of the file, so this work's merge of the base is git's own, and after it the case reads one file that holds both. |

## Operational impact

A connected repository takes the change when the app moves its workflow to a version that holds it (`frame/design.md` row S5). This repository's pull requests into the release branch take it once the change merges there (row S6).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-17 | Which frame statement this corrects: *Alternatives considered*, the chosen row, said "Owlery's merge waits for the head to hold the base's tip ... so Owlery merges no tree the gate did not pass". In their place: the daemon's merge from its watch waits for the base's tip and lands no tree the gate did not pass, and a person's press of Merge reads no base tip and leaves the required checks to GitHub, as before this work. | Round 1's nit (`trail/rounds/round-1.md`): the watch reads `readBaseTip` and the press of Merge does not. The decision stands, since GitHub's merge was read before only by a run that started after the base moved (G7). | `frame/design.md` G7; round 1's record |
| 2026-12-17 | Which prefix the pull request's title takes: `fix:`, and the pull request carries `Closes #1373` | The work fixes a refusal the `records` job made of a pull request for a change only its base made: the job now checks out the pull request's head. The issue's first and third *Done when* items are built and held (the S1 case of `pr-check-gate.test.ts`, and the orchestrator's run on the real path, draft #1394). Its second item asks the daemon to merge the base before a pull request only where the decision of the first leaves a gate lapsed by a base change, and the head checkout leaves none (`frame/design.md` *Scope* Out), so the work finishes the issue. | `skills/commit-pr-convention/SKILL.md`, the prefixes; `frame/design.md` *Scope* |
