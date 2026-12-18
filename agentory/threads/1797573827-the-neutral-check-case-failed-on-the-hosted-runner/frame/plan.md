# Implementation Plan: the neutral check's case of pull-request-comments-view failed once on the hosted runner (#1516)

## Technical context

The tree as read at `d0c815568`.

- `apps/desktop/src/renderer/refresh.ts`: the window's one refresh request at a time, which drops a press made while one is under way (`frame/design.md` G3). The work does not change it.
- `apps/desktop/src/daemon/daemon-clients.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts`: the answer to a `readLists` and the watch's own `inbox`, which can draw a refresh's result before its `done` (G4, G5). The work does not change them.
- `apps/desktop/test/pull-request-comments-view.test.ts`, `apps/desktop/test/draft-releases-view.test.ts`, `apps/desktop/test/screenshots-check.ts`, `apps/desktop/test/screenshots-comments.ts` and `apps/desktop/test/screenshots-views.ts`: the presses the work routes through the new module (G2, G9, G10).
- `apps/desktop/test/built-app.ts`: `BuiltApp`'s presses and its `until`, which the new module and *Scope* item 6 build on (G11).
- `apps/desktop/test/chain-run.ts`: the `gh` stand-in, whose answer can sleep before it prints, which the probe of G7 used to hold a refresh under way.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A module of its own, `apps/desktop/test/refresh-press.ts`, that presses only once the window holds no refresh request under way and returns once its own request ended, used by every built-app press of the button whose fact is not the press as it stands (`frame/design.md` *Scope* items 1 to 4) | A case written later that presses the button itself meets the same drop; the rule of *Rule changes* names the module for it, and review reads that rule. | chosen: the press's drop is produced by a case pressing into a request under way (G7), which stands in the suite's presses, so the fix is to each press of that kind (G9), with one home for the wait. |
| Wait for the button at rest in the neutral check's case alone | The other presses of G9 that follow an earlier press keep the same race: the file's comment cases, `draft-releases-view.test.ts`'s presses behind the dialog and the screenshot helpers. Each fails the same way on a slower machine. | rejected: it fixes the coordinate the hosted run happened to show and leaves the class. |
| Rerun the failed job, or give the wait a longer bound | A dropped press leaves the pull request unread until `PR_REST_POLL_MS` passes (G5), so a longer bound spends that time and a rerun passes only where the race went the other way. | rejected: what produces the 30 s is the dropped press (G7), which stands in the repository; a wait or a rerun does not change it. |
| Change the window so it keeps a press made while a request is under way and sends it once the request ends, replacing the one-request structure of `apps/desktop/src/renderer/refresh.ts` | Each press during a read sends one more read. The cases would still read a request's result before its `done`, which `docs/testing.md` *Waits* already refuses for an act's answer. A person sees a behaviour change that the patch release did not ask for. | rejected: the premise that keeps the structure is checked. The window documents one request at a time, and the button shows a read under way with turning arrows and the words "Reading the work items again…" (`apps/desktop/src/renderer/refresh.ts`, `REFRESHING_SAYS`). The case pressed into that read, so the case's press is what changes. The change to the window stands as a `beyond the scope` part of `frame/design.md` *What the daemon could do beyond the issue*. |
| Put the wait in `apps/desktop/test/answered-acts.ts` | The module's subject becomes two: the Changes tab's acts in git, and the sidebar's refresh (G12). | rejected: the refresh is no act of the Changes tab and the daemon carries it out in no commit. |
| Add the wait to `BuiltApp` in `apps/desktop/test/built-app.ts` | `BuiltApp` answers for pressing and waiting on any element of the window, and would hold one control's own protocol beside it; the file stands at 790 lines against the guide of 800 (G11). | rejected: the refresh's request is one control's subject, which `docs/architecture.md` *Overall layout* places in a module of its own. |
| Show the old case red with the slowed run of `docs/testing.md` *The runs of a work item* | The slowed run did not reach the race in 20 refreshes (G8), so a run that passes says nothing of the fix. | rejected: the case of `frame/design.md` *Scope* item 5 holds the earlier request under way by a construction, and shows S1 red with the module's wait removed. |
| The case of *Scope* item 5 in `apps/desktop/test/pull-request-comments-view.test.ts` | None found: the file's world already holds the `gh` stand-in, two work items with open pull requests and the checks' view the case reads. | chosen: the check line of `frame/design.md` *Rule changes* names the file, and a new built-app file would start another app and world for one case. |
| The case of *Scope* item 5 in a new built-app file of its own | The run pays a world and an app's start for one case, against the layer's budget of a file. | rejected: no fact of the case asks for a world of its own. |
| How the module tells its press's own request, waits for it and offers the page's own click for a button behind a dialog: the names and arguments of its functions, and whether it reads the page's socket or the button's `aria-busy` | No program outside the phase and no later phase calls the module; the cases of *Scope* items 2 to 5 are its callers, in this phase. | left to the build: no other person, program or later phase breaks on either way. |
| How the case of *Scope* item 5 holds the earlier request under way, such as the stand-in's sleeping answer the probe of G7 used, and how long it holds it | The case alone reads the construction, in this phase. | left to the build: no other person, program or later phase breaks on either way. |
| How the failures of *Scope* item 6 name the text, by an option of `BuiltApp`'s `until` or by a wait of `apps/desktop/test/waits.ts`, and the full text of the message | The message is read by whoever reads a failed run, and S3 states what it holds. Where the build grows `apps/desktop/test/built-app.ts` past the guide of 800 lines, `node scripts/file-sizes-notice.mjs --grew <base>` names it to the proofer. | left to the build: no other person, program or later phase breaks on either way. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A built-app case presses the sidebar's refresh only once the window's earlier refresh has its answer, and waits for its own press's answer, so a press is no longer dropped into a refresh still under way: `frame/design.md` *Scope* items 1 to 7. | In `apps/desktop`, `node scripts/test-in-electron.mjs <files>` over the test files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the paths the phase changes, and `apps/desktop/test/pull-request-comments-view.test.ts` and `apps/desktop/test/draft-releases-view.test.ts` once each slowed with `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <file>`. The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, since the phase changes three screenshot helpers. S1: the case of *Scope* item 5, shown red with the module's wait before its press removed, its `seen red` block in the phase record. S3: one run of each wait of *Scope* item 6 with its text changed to one the view never shows, its message read, then the change taken back. S2 and S4, the issue's second *Done when* item: `apps/desktop/test/pull-request-comments-view.test.ts` passes three runs in a row while the machine runs its other work; its run on the real path is the hosted `app` job, which runs only on the release's pull request into `main`, a later act after this pull request merges into the release branch, taken by the orchestrator that opens that pull request. The reading that holds the rule before the merge is the case of *Scope* item 5 reading the module in the tree. | e74d24499 |

## Overlap with the release

Read on 2026-12-18 from the issues of the release's milestone; no sibling's frame was committed on `origin` then, so the rows below rest on the issues alone.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1493 | #1493 changes the `gh` stand-in's lock and traps in `apps/desktop/test/chain-run.ts`, which every case of `apps/desktop/test/pull-request-comments-view.test.ts` calls; this work changes no line of `chain-run.ts`. | #1493 | It carries the release's version move and merges first by the release's order. This work takes it by merging the base before its gate, and its file's runs then read the stand-in as #1493 leaves it. |
| #1474 | #1474's issue changes the merge offer the window draws; `apps/desktop/test/screenshots-views.ts` presses the refresh in its merge views, which *Scope* item 4 changes. Whether #1474 changes that file was not known on 2026-12-18. | #1516 | This work's diff is small and test-only, so it is likelier to clear first. A press #1474 then adds or moves in that file meets the rule of *Rule changes* at its merge of the base and its own rounds. |
| #1387 | #1387's issue changes what the view says of a failed inspection check, which the checks' view of `apps/desktop/test/pull-request-comments-view.test.ts` draws; a case it adds there would press the refresh. Not known on 2026-12-18. | #1516 | The same grounds as #1474's row. |

#1451, #1450, #1473, #1475, #1079, #1480, #1371, #1341 and #1335 were read as issues, and #1335 as its branch's diff; none names a file this work changes or a press of the refresh button.

## Operational impact

None: the work changes test files and `docs/testing.md` with its Korean edition, and nothing a deployer runs.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. The frame names what held the view (a refresh pressed while the previous one was still in flight, which the window drops by design, and the watch's next read 5 min away) from a reproducing probe, and moves every case's refresh press of the class to one module that presses after the previous request ends. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which frame statement this corrects: G10 and *Scope* *Out* of `frame/design.md`, rewritten in place: round 1 showed the press of `question-screen.test.ts` falls under the rule this work writes into `docs/testing.md`, since its press is no fact of the case, so it moves to the module with the others. | `trail/rounds/round-1.md` finding 1 | `docs/testing.md` *Waits*, the rule this work adds |
