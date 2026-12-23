# Implementation Plan: three cases that fail under load, and two of the same kind

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Change the cases, and no product code | A defect of the daemon would stay hidden under a changed case | chosen: each reproduced run shows the product doing what its rules say (`frame/grounding.md` F1, F3, F5) |
| Hold the first work item's gate until the case has read the hold | The gate's process stays where the case fails before it lets go | chosen: it fixes the order the case assumes, and *Scope* item 2 has the command end with the case |
| Take the comparison's assertion out of A10 and hold its fact in a case of one work item | Two cases stand where one stood | chosen: no sign fixes the order inside A10 (F6), and one held comparison does in the other |
| Compare the names of the closing records by a call to each side, and keep three heads end to end | A name is judged right by the list and wrongly where the list is used | chosen: each arm keeps an end-to-end run, and the check's own files keep theirs for the names (`frame/design.md` `## Removes`) |
| Read the hosted runner through the release's own pull request, and open no draft into `main` first | The release's `app` job fails the kept plan's case again | chosen: the rule on a draft is for a case that passes on the owner's Mac. This one fails there too, and F1 makes it fail at will |
| How the gate's command waits and learns that its case ended, and the name of the stand-in's hold of a comparison | none | left to the build: no other person, program or phase reads them, and S2 and S4 hold on either way |
| How the case loads the check's script to ask its list, and whether the helper stands in the test file or in `apps/desktop/test/pr-check-cases.ts` | none | left to the build: no other person, program or phase reads it. `apps/desktop/test/hotfix-prefix.test.ts` holds a case that loads the script so |
| The cases' titles and comments | none | left to the build: nothing matches them by spelling |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Five cases or cleanups of the suite stop failing where a call or a process comes late, and the slowest of them takes about a third of its time. *Scope* items 1 to 5 | In `apps/desktop`: `pnpm run typecheck`, then `node scripts/test-in-electron.mjs test/<file>`, once at speed and once with `OWLERY_TEST_SLOW=1`, for each of `release-dialog.test.ts`, `daemon-bring-up.test.ts`, `watch-merge.test.ts`, `inspection-state.test.ts` and `worktree-snapshot.test.ts`, and at speed for `citations.test.ts` and `file-sizes.test.ts`, which read them. For #1707, #1772 and the last comment of #1707, the probes of `frame/grounding.md` F1, F3 and F5 in a clone under the crafter's scratch directory, each red on the case as it stood and green on the case as changed: each delays one answer of the stand-in for `gh`, and stands in for the run under load that #1772 asks for, since no agent makes a load. For #1808, the time of the changed case beside F7's. The built app is started by the run of `release-dialog.test.ts` | `ddf29a289` |

One crafter's spawn, and one pull request.

## Overlap with the release

Read 2026-12-24: the frames of #1902, #1903 and #1910, and what stood of #1569's design, in their worktrees, none merged. #1301 held no frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1903 | No file by its frame. It changes when a base's turn is freed and the stand-in of `apps/desktop/test/bring-up-world.ts`, and it runs `apps/desktop/test/daemon-bring-up.test.ts` and `apps/desktop/test/watch-merge.test.ts`, which this work changes | #1707 | This work is the smaller and changes cases alone, and #1903's rounds then read the settled waits. #1903's frame gives the same order |

#1902 (with #887), #1569 (with #956, #967, #987) and #1910 meet this work in no file their frames name. #1301 (with #952, #958, #961, #962, #1000) is about the Changes tab, which none of the five files here covers.

## Operational impact

None: no shipped code, dependency or setting changes.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `test:`. | The change is to cases of the suite, and no shipped code changes, so `fix:` would name a fix a person can take from the release | the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md`, its prefix vocabulary |
