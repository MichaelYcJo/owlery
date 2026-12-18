# Implementation Plan: a merge press's case counted a pull request watch's read among its gh calls under load (#1335)

## Technical context

The tree as read at `90c6132ee`.

- `apps/desktop/test/merge-pull-request-cases.ts`, `pressing`: the helper every case of the two press files starts from. What it waits for at the base is `frame/design.md` G3, and its readers are G8.
- `apps/desktop/scripts/state-bound.mjs`: the case limit `CASE_MS`, re-exported by `apps/desktop/test/waits.ts` (G7).
- `apps/desktop/test/daemon-merge-pull-request.test.ts` and `apps/desktop/test/daemon-merge-pull-request-pane.test.ts`: the cases that count calls from `pressing`'s return (G1, G8). Neither file changes.

The structural assumptions: the failure the issue reports no longer holds at the base (G4, G5); no other producer notes a call in the counted span (G6); and the watch's bound past the case's span rests on two numbers set apart (G7).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| `pressing` sets the watch's two intervals and its wait for the reads from `CASE_MS` (H1). | A case that passes its own shorter interval in `more` loses the bound. None does: the one case that passes intervals passes an hour (G8). A case that runs to its limit could count a timed read, but it fails at the limit whatever it counted. | chosen: the issue's first *Done when* item asks that the watch's turn cannot land in the count. At the base that holds only because the literal 60 s stands no shorter than the case limit, which is set in another file and can rise from a measurement (G7). Read from the constant, the bound holds by construction and names its reason in the code. |
| Close #1335 with no build, citing #1452, since the failure no longer holds at the base (G4, G5). | The bound stays two numbers set apart (G7). A rise of the case limit lets the watch's timed read land in a long case's count, and the case fails as #1335 reports, with no sentence that names why. | rejected: it leaves the second arm of the issue's first *Done when* item true by coincidence. The orchestrator may still take this cut, since the build is a change of three options and a comment; its saving is the review chain of one phase. |
| `pressing` sets the intervals to an hour, as the S5 case does. | The bound holds for any case limit under an hour, but the number states no bond, and a reader cannot tell why an hour stands there or that a case limit past it breaks the press files. | rejected: the bond to the case limit is the fact the helper rests on, and a constant names it where a literal does not. |
| G1's case, and every case that counts, counts only the press's calls. | The press's `gh pr view` and the watch's carry the same arguments (G1). A filter on `pr merge` alone lets a press that calls `gh pr view` for a work item with no branch pass. | rejected: no filter tells the two reads apart, and the case's fact is that the press calls no `gh` at all. |
| The daemon takes an option that stops the watch while a case counts. | The daemon gains a switch only the suite turns on, and a case under it no longer runs the watch beside the press, which the press's other cases depend on (G6, the hotfix case's delegated merge). | rejected: H1 already keeps the watch idle for the case's span without a change under `apps/desktop/src`. |
| The gate's rerun, a retry of the case, or a longer wait before the count. | The gate already runs a failed file once more (`docs/testing.md` *A run of the gate that fails in test files runs those files once more at once*), and the issue's three failures each cost that rerun. A longer wait before the count answers the time the second read takes, not the read itself. | rejected: the producer stood in the suite's own helper (G2), and #1452 changed it there. A wait answers the symptom alone. |
| The daemon reads a followed pull request once where a hello comes during its first read. | It changes the daemon's watch for a case of the suite, and the read's reason, that the read under way may hold what GitHub gave before the person looked, has to be weighed against GitHub's rate. | rejected: #1443 holds that change, and the case does not need it at the base (G4). |
| A new case that pins H1. | It would have to run past the case limit to see the watch's timed read, so it would wait 60 s in a fixed wait and stand at the limit itself. | rejected: A3 is read by the proofer in `pressing`, where the three options take `CASE_MS`. |
| Where `pressing` imports `CASE_MS` from: `apps/desktop/test/waits.ts` or `apps/desktop/scripts/state-bound.mjs`. | Either module gives the same constant, so no case, no check and no later phase reads which import the helper took. | left to the build: no other person, program or later phase breaks on either way, since both names resolve to the one constant. |
| The words of `pressing`'s doc comment, within H1. | A reader of the helper needs the bond to the case limit stated. The rest of the comment's wording reaches no case or check. | left to the build: no other person, program or later phase breaks on the wording, since H1 states the fact the comment carries. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The test helper of the merge press holds the pull request watch's timed reads past each case's limit, read from the case limit's constant, so a case that counts calls of `gh` cannot count the watch's read. *Scope* items 1 and 2; H1. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts test/citations.test.ts test/file-sizes.test.ts`, then `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts`, both passing (A1, A2). A3 is read by the proofer in `pressing`. The issue's second *Done when* item, a wide run under load, is the work item's broad gate, which the orchestrator runs (contract rule 2); A4 is read by the orchestrator in the release's later gate lines. | db953fec9 |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1444, the stand-in for gh in chain-run notes a call before it reads its answer | Its frame, read on its branch on `origin` on 2026-12-18, changes `ghStandIn` in `apps/desktop/test/chain-run.ts`, whose calls and answers the cases of both press files read. This work changes neither that file nor a case. Its *Scope* item 9 says its order does not move a call of the watch. | the item cleared first | Neither changes what the other's change reads. The item that merges second merges the release branch, and its run of the files that read its change takes in both press files, which then run under both changes. |
| #1463 and #1435, the merge offer and a failed rewrite of the body | Their issues, read on 2026-12-18, change the merge offer and the press's refusals. A case either adds to `apps/desktop/test/daemon-merge-pull-request.test.ts` starts from `pressing` and reads H1. Neither had a frame on `origin` that day. | the item cleared first | H1 keeps the values the helper holds at `90c6132ee`, since `CASE_MS` is 60 s there. A case written against either side reads the same waits, so no order makes either rebuild. |

#1351, the item that carries the release's version move, changes `apps/desktop/test/chain-pull-request.test.ts` by its issue, read on 2026-12-18, which this work does not touch, so this work states no order against it. #1466, #1420, #1441, #1189, #1034, #1146, #1448 and #1453, read by their issues on 2026-12-18, change documents, the daemon's watch and merge sentences, the records, the pull request check and the screenshot run, and none names `apps/desktop/test/merge-pull-request-cases.ts` or the press files.

## Operational impact

None. The work changes one helper of the test suite, and nothing the app ships.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. The framer's probes show the failure no longer happens at the base since #1452; the orchestrator keeps the frame's one small phase, which ties the helper's watch intervals to the case limit so the guarantee no longer rests on two numbers set apart, over closing the issue with no build. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which prefix the pull request's title takes: `test:`, and the pull request carries `Closes #1335` | The change is the suite's own helper: `pressing` takes the watch's intervals from the case limit, and no file under `apps/desktop/src` changes, so nothing a person meets moves. | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's steps |
| 2026-12-18 | The work item moves from release 0.10.2 to release 0.10.3: its pull request `#1497` into `release/v0.10.2` stayed open past that release's merge into `main`, and the owner answered the question on 2026-12-18: "1497 닫고 새 PR로 진행해" (shut `#1497` and go on with a new pull request). The owner's answer shut pull request 1497 unmerged, the branch takes `origin/release/v0.10.3` by a merge, the broad gate runs again at that merge, and a new pull request into `release/v0.10.3` opens from this branch. | the owner's answer in the orchestrating session | `CLAUDE.md` *Work items across sessions and machines* |
