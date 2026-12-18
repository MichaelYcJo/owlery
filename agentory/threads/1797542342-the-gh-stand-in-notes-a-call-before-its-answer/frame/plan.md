# Implementation Plan: the gh stand-in of chain-run notes a call before it reads its answer (#1444)

## Technical context

The tree as read at `90c6132ee`.

- `apps/desktop/test/chain-run.ts` holds the stand-in `ghStandIn`: the script its `writeGhStandIn` writes, whose order of the count and the answer G1 of `frame/design.md` names as what produces the symptom, and `ghStandInAt`, whose `answer` G4 reads. G10 gives its size against the bound.
- `apps/desktop/test/gh-stand-in.test.ts` holds the stand-in's own cases, two of which read its folder's `lock` (G6).
- The 16 test files of G5 set answers of the stand-in, and G5 shows they hold with the order changed. G2 names the cases among them that stand on the held arm.
- `apps/desktop/test/github-stand-in.ts` and `apps/desktop/test/github-stand-in.test.ts` hold the same order for the other stand-in for `gh` (G7). The work reads them and changes neither.
- `apps/desktop/test/worlds.ts` copies the stand-in's folder with a world (G6). The work reads it and does not change it.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A call that no held answer holds takes its answer and its body under the lock, before the count names it; a held call takes its answer after its release, as now (H1) | A case that set an answer after a non-held call was counted, and meant that call to answer with it, would read the earlier answer. G5 ran the 13 files of the layers `process`, `daemon` and `pty` that set answers with this order, and every case passed. | chosen: the count then means what a case that waits on it reads it as, the call that answers with what was set before the count, and the held arm keeps what `docs/testing.md` *Waits* has a case do with a held answer (G2). It fixes the order where every reader of the stand-in goes through it, as #1407 did for the other stand-in (G7). |
| Every call takes its answer at the count, held calls among them | The cases of G2 set a held call's answer while it is held and assert what it answers after its release, so each of them reads the answer set before the hold. | rejected: it is the reason #1407 left this stand-in as it stood (G7), and the issue asks to keep that arm. |
| The stand-in stays as it stands, and a case that sets an answer after a count first waits for the counted call's answer | Each case, and each case a later work item writes, has to know the order inside the stand-in. One that does not reads the wrong answer under load and passes on a calm machine. | rejected: it fixes the symptom in each case, and the producer stands in the suite's own helper (G1), which the issue asks to change. |
| The stand-in answers from a queue, one answer for each call in its order, in place of one standing answer for each kind | Every case of the 16 files sets one answer for every later call of a kind, so a queue changes the contract each of them reads, and a case that sets fewer answers than calls hangs. | rejected: the premise that keeps the structure of one standing answer for each kind is that the readers hold once the order inside it changes, which G5 ran and showed. The queue replaces the structure where two steps inside it are what breaks. |
| The case's `answer` makes its answer stand in one step, written apart and then put in place, so a call takes all of one answer; it waits on no lock | A call that takes its answer during the step takes the answer before it or the answer after it, whole. | chosen: it gives A4 without a wait in the case's process. |
| The case's `answer` takes the stand-in's lock while it writes the parts | The daemon runs in the case's own process (`docs/testing.md` *Waits*), so a wait for the lock inside `answer`, which is synchronous, stops the daemon for as long as a call holds the lock. A call ended with `SIGKILL` while it holds the lock leaves it, and `answer` then waits with no bound. | rejected: a lock in `answer` trades a rare mixed answer for a case that can hang. |
| A call copies the parts one by one under its lock, while `answer` still writes them one by one with no lock | A call that copies while `answer` runs takes one answer's `out` with another's `exit` (G4), which is no answer the case set. | rejected: it leaves the call answering with what no `answer` gave, which H1 bars. |
| The copy of the `--body-file` stays after the count | A case that reads `bodies()` once `calls()` lists a call can read null for it (G3). | rejected: the body is a member of the same class as the answer, and moving it is one step of the same script. |
| How `answer` makes its answer stand in one step, and where a call keeps the answer it took | No other program reads the stand-in's folder: the cases read it through the functions of `GhStandIn`, except the `lock` and `released-<kind>`, which H1 keeps (G6). A world's copy copies folders, files and links alone and writes its own folder's name in place of the world's in each file (G6), so a form that names the folder in a file still points into the copy. | left to the build: neither form breaks a reader so long as H1 holds and the form is made of folders, files and links, which the proofer reads. |
| Whether the cases of *Scope* item 6 drive the order with the answer's `seconds` and a `sleep` stand-in first on `PATH`, as the lock's cases of `gh-stand-in.test.ts` do, or another way | Any way meets A1 and A2 where the case reads a state for each step and waits no fixed time. | left to the build: no later phase or program reads which way the case takes, and `docs/testing.md` *Waits* is read by the proofer in the case. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The chain's test stand-in for `gh` takes a call's answer and its body before it counts the call, unless the call is held, and a held call still reads its answer after its release, so a case that waits for a call's count and then sets the next answer no longer changes what that call answers. *Scope* items 1 to 6 of `frame/design.md`. Delivers H1. Model: Sonnet. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with the files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` prints from the repository's top, the three files of the layer `app` of G5 among them; `test/gh-stand-in.test.ts`, `test/daemon-merge-pull-request.test.ts` and `test/chain-pull-request.test.ts` again with `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`. The case of A1 seen red against the stand-in at `90c6132ee` with `agentic red`, and the case of A2 red against the break of the held arm with `agentic mutate`. For each *Done when* item of the issue, the run on the real path is the case of `gh-stand-in.test.ts` that runs the stand-in's own script as a process: the stand-in is the thing the issue changes, and no stand-in stands in for it there. | e459ce973 |

One phase, since the issue holds one subject: the order inside one stand-in. It closes in one crafter spawn.

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1351, chain-pull-request's case of the stage's short wait | Its issue, read on 2026-12-18, asks its case in `apps/desktop/test/chain-pull-request.test.ts` to wait on the watch's read through this stand-in. That file sets answers of this stand-in (G5), and its case may set one after a call's count, which H1 changes. No frame of it stood on `origin` that day. | #1351 | The release's brief puts it first, as it carries the version move. This work then merges the release branch, and its run of the files that read `chain-run.ts` runs #1351's changed case under H1. |
| #1335, a merge press's case counts a pull request watch's read | Its issue, read on 2026-12-18, changes the case "refuses … a work item with no branch (scenario 8)" of `apps/desktop/test/daemon-merge-pull-request.test.ts`, a file that sets answers of this stand-in (G5), and its fix may change what the case reads of the stand-in's calls. No frame of it stood on `origin` that day. | the item cleared first | Neither changes what the other's change reads, except through this stand-in, and the item that merges second merges the release branch and runs the files that read `chain-run.ts`, which hold both changes. |
| #1463, #1435, #1420 and #1441, the pull request watch's track | Their issues, read on 2026-12-18, change the daemon's pull request watch, its body and the merge offer. The cases of the watch and the merge offer stand in `apps/desktop/test/daemon-pull-request.test.ts` and `apps/desktop/test/daemon-merge-pull-request.test.ts`, files of G5 that set answers of this stand-in, so a case one of them adds there reads H1. No frame of them stood on `origin` that day. | the item cleared first | The same as #1335: a case one of them adds that sets an answer after a call's count meets H1 in the run of the item that merges second, and A1 of `frame/design.md` says which answer the counted call takes. |

#1466, #1189, #1034, #1146, #1448 and #1453, read by their issues on 2026-12-18, change documents, the records, the pull request check and the screenshot run, and none names `apps/desktop/test/chain-run.ts` or a file of G5.

## Operational impact

None. The work changes a stand-in of the test suite and adds cases, and no file the app ships.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. It frames the change of what produces the symptom, the order in the suite's own stand-in for gh, which a probe showed; no question for a person. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which prefix the pull request's title takes: `test:`, and the pull request carries `Closes #1444` | The gh stand-in the desktop suite runs noted a call before it read its answer, so a case that changed the next answer could change what the counted call answered: the change is to test code alone. | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's steps |
