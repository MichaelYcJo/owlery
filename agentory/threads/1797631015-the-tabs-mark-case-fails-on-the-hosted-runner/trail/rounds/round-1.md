# Review round 1: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

```aicd
target: 5b0f20251 against origin/release/v0.10.4
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `5b0f20251`.

## Findings

### 1. A failed read of the mark leaves the page's sends held, and the cases after it, the U7/U13 case among them, then fail at a wait in its place

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/unsaved-edit-kept.test.ts:400-406`, `apps/desktop/test/unsaved-edit-kept.test.ts:466-472`, `apps/desktop/test/unsaved-edit-kept.test.ts:149`, `apps/desktop/test/unsaved-edit-kept.test.ts:247`
evidence: read `apps/desktop/test/unsaved-edit-kept.test.ts:141-149`, `apps/desktop/test/unsaved-edit-kept.test.ts:400-406`, `apps/desktop/test/unsaved-edit-kept.test.ts:466-472`, `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/trail/phases/phase-1.md:27`; executed `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test`
```

Why it matters: the change puts an `expect` of the mark between `holdSends` and `releaseSends` in two cases. The U6 case holds every send of the page (`:401`) and reads the mark at `:405`. The U7/U13 case holds `readFolder` and `dropUnsavedEdit` (`:467`) and reads the mark at `:471`. Where either read fails, the case ends before `releaseSends`, and the page keeps holding its sends under the next cases. The file has no hook that releases them: it imports `afterAll`, `beforeAll`, `describe`, `expect` and `it` alone (`:20`). After a U6 failure, the next case's first act, `open("notes.txt")` at `:413`, sends a read the page holds, and its wait for the drawing runs out. Every later case that opens a file before it reloads the page fails the same way, the U7/U13 case, whose first act at `:455` is the same opening, among them. The phase record saw this happen: "the U6 case's failure leaves the page's sends held under the cases after it, the U7/U13 case among them, which then fail at a wait and not at the read of the mark" (`trail/phases/phase-1.md:27`).

This matters most for the orchestrator's run on GitHub's runner, which `frame/plan.md` *Phases* row 1 ends "failed at an `app` job in which the U7/U13 case failed". A failure of U6's new read on the runner would show the U7/U13 case failed as well, at a wait. The orchestrator would then read the run as the U7/U13 fix failing, when U7/U13's own read never ran. Before this change, the U7/U13 case held no send and its failure on the runner stayed in that one case (`frame/design.md` G1).

The class is every span of the file between a hold and its release. `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test` lists the holds at `:401`, `:415`, `:433`, `:467`, `:484`, `:500`, `:521`, `:632`, `:666`, `:684`, `:712` and `:759`, each in this file alone. Each release follows its hold in the same case, except `:712`, whose case reloads the page through a new daemon. The change made two of these spans and the rest stood before it. A release at each case's end covers the whole list, so the fix goes in the helper and one hook, not at each span.

```ts
// apps/desktop/test/unsaved-edit-kept.test.ts:20
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

// apps/desktop/test/unsaved-edit-kept.test.ts:148-149, in place of the two lines there
  /** Sends the messages the page held, in their order, and sends each later one at once. A page that held none, as one loaded since its last hold, sends nothing. */
  const releaseSends = (): Promise<unknown> => app.evaluate(`(() => { window.holdingSends = false; for (const [socket, data] of (window.heldSends ?? []).splice(0)) window.sendOf.call(socket, data); })()`);

// apps/desktop/test/unsaved-edit-kept.test.ts, after the `afterAll` that opens at :247
  // A case that ends while the page holds its sends, as at a failed read between a hold and its release, would leave them held under the cases after it, which then fail at a wait and name themselves in its place (#1581). The page sends them once each case has ended, whatever its end.
  afterEach(async () => {
    // A case that failed while the app was quit leaves no page to ask; its own failure names that cause.
    await releaseSends().catch(() => undefined);
  });
```

Precondition: the hook asks the window of `app` as it stands at the case's end. A case that passes leaves nothing held, so the hook sends nothing. The cases at `:727` and `:753` quit and start the app inside their bodies, and a failure between the quit and the new start leaves no page to ask, which the `catch` lets go. A hook's call to the window reads no case mark, so the end of the case does not refuse it (`apps/desktop/test/running-case.ts`, lines 12 to 14 of its opening comment). The comments of the U6 case at `:400` and of the U7/U13 case at `:466` say why the sends are held, and they stay true after the fix.

## Confirmations

What matched: the change does what issue #1581 asks of the code. `apps/desktop/src/renderer/work-item-view.ts:217-219` now draws the places' tabs after `showFiles`, so `unsavedIn` reads the edit after the Files tab's drawing has let it go. The two acts that let it go inside that drawing are `drawTakenBack`'s `letGo` for a kept text the disk holds (`apps/desktop/src/renderer/file-edit.ts:211`) and `dropEdit` where `drawFile` draws another file after "Discard" (`apps/desktop/src/renderer/files-view.ts:215`, `apps/desktop/src/renderer/file-edit.ts:443-446`). Both now run before `unsavedIn` is read (`read`). Nothing after `showStrip` in `showView` changes what `unsavedIn` reads: `stageShows`, `showOffers`, `setFront`, `showSize`, `showPaneButtonTitles` and `showChainList` (`apps/desktop/src/renderer/work-item-view.ts:222-234`, `read`).

What matched: what worked before still works. `showStrip` still runs after both the panes' tabs and the places' tabs are drawn, and still before `setFront`, so `fit` and `frontIntoSight` (`apps/desktop/src/renderer/tab-strip.ts:32-64`) read the same elements in the same order relative to the strip. Only the place views are now drawn before the fit, and the fit reads no element of those views (`read`). The crafter asked about `dropFiles`, which now runs before the places' tabs are drawn. `dropFiles` calls `keepEdit` (`apps/desktop/src/renderer/file-edit.ts:449-452`), which moves an unsaved edit into `kept`. `heldFor` still finds that edit, so the mark is unchanged (`apps/desktop/src/renderer/file-edit.ts:103-111`). An edit with nothing unsaved is set to null, and the mark then reads the daemon's lists at that drawing rather than at the next one. That is the reading the old code gave one drawing later, so the earlier mark is correct and is no regression (`read`). No case reads that drawing. The diff does not move `dropFiles` itself, and the order that would undo this, places' tabs before `showFiles`, is the order both cases fail on, by the phase record's mutant 1 and its `agentic red` runs.

What matched: the tests protect the change. The seams the diff touches are the place of the places' tabs relative to `showFiles` and the place of `showStrip` after them, both in `apps/desktop/src/renderer/work-item-view.ts#showView`. The build's claim holds a break of each. Mutant 1 put the places' tabs back before `showFiles`, and the U6 case failed at `:405`. Mutant 2 took out the moved `showStrip`, and `apps/desktop/test/pane-tabs.test.ts:351` failed (`trail/phases/phase-1.md`). In each, the replaced text is the seam and the test command runs the file on the side the seam drives, so reading settles them and the round ran neither again. The two `agentic red` runs against `99e75651e` fail at the read of the mark, `:471` and `:405`, with `"tab": true` received. That is the guard each case names. By reading `showView` at `99e75651e`, that read sees the mark the lists gave whenever no held message draws the view again, which supports the claim that it fails on any machine.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, and it exited 0. `apps/desktop/test/unsaved-edit-kept.test.ts` stands at 785 lines (`executed`: `wc -l`), so it names no file to judge.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed no line and exited 0. So neither the U6 case nor the U7/U13 case, both renamed and changed by the diff, is a `gated`, `unreached`, `unasserted` or `paired` candidate, and there is no line to judge.

What matched: `docs/product.md` and `docs/product.ko.md` hold the `to` text of each `## Rule changes` entry of `frame/design.md` word for word. The new sentence, that the mark leaves the tab "Files" at each act and not at the daemon's next lists, holds at each act. A save's answer calls `showView` after `letGo` (`apps/desktop/src/renderer/file-edit.ts:396-421`). "Discard edit and read again" does the same (`:433-439`). An undo does it in a microtask after `letGo` (`:258-270`). The two acts inside the Files tab's drawing are covered by the reorder above (`read`).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the U7/U13 case passes in the `app` job on GitHub's hosted macOS runner at the branch's head (row A5, and the issue's first *Done when* item). The run is the draft pull request into `main`, and its row of `gaps.md` names the orchestrator as the plan's cell does. | `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/gaps.md` *Not verified* | the orchestrator |
| Whether the screenshot run is owed. The diff changes `apps/desktop/src/renderer/work-item-view.ts`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. By reading, no view's drawing at rest differs, only the drawing at which the mark leaves. | `apps/desktop/src/renderer/work-item-view.ts:217-221` | the orchestrator |
| The broad gate: the whole suite, the repository-wide lint and the typecheck at the audited commit. The phase record claims only its narrow runs, 65 test files and the slowed built-app file, and no broad run. | `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/trail/phases/phase-1.md` | the orchestrator |

After this round, what comes due is the orchestrator's run on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn. Finding 1 stays open until a fix pass closes it.

## Probes

| Command | Result |
|---|---|

The round ran no probe and no break. The build's claims hold the breaks of both seams the diff touches, as `## Confirmations` says.
