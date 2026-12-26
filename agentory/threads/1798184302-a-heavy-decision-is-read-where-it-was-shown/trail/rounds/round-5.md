# Review round 5: 1798184302-a-heavy-decision-is-read-where-it-was-shown

```aicd
target: 1ba507ca9, fixes c64099413..1ba507ca9
```

The range holds no merge of the base. Round 4's finding and the inspector's way in are closed, and the rule of the scroll bar holds in each order of events this round tried. One finding is open, a `should`: a move of the pointer is the one act left that the system makes by itself. The scratch probes named below are not in the tree; `## Probes` says what each did.

## Findings

### 1. After a drag of the scroll bar, a move the system sends at the pointer's resting place counts as the person's act

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/decisions-in-sight.ts:200`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/frame/design.md:70`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/changelog.md:6`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/user-flow.md:41`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_seq.test.ts` (probe 1, the row of the move after the release)
regression: round-3
```

Why it matters: the comparison of the pointer's place in `initDecisionsInSight` came with the pass after round 3. The frame says in S27 that a window that moves under a pointer at rest is no act, and the pass tells such a move by its screen place, which it compares with the last place the page was told. The page is told no place during a drag of the bar (probe 2), and the release notes none. So the place it holds is the one from before the drag, and a later move at the place where the pointer rests reads as a hand's.

Probe 1 dragged the bar, released it 40 points lower and let nobody act for seven seconds. The decision was then brought into sight by the page, and one move came at the place of the release. The decision was read and the merge asked.

The events were the probe's own. It takes a system that moves the window, or the screen's arrangement, under a pointer nobody touched since the drag, so a person would meet it seldom. What the system sends there was measured by no round, and that is the point: a move is the only event in the list that comes without a hand, and each way in that the gate, round 4's *Not judged* and this round name for the pointer stands on it.

The change below takes the move out in place of comparing it better. What is left, a press, a release, a key and the wheel, comes from a hand. It removes `pointerAt` and two listeners. It costs a person who only moves the pointer: a decision that came while the view stood open, or a window they came back to, stays "Not read yet" until they press, scroll or use a key. An opening of the view reads as before. It also keeps the pointer of the person at the Mac from reading anything in a run of the suite (#2060). In the scratch clone the file's eleven cases pass over it and `tsc --noEmit` prints nothing. The case with its new line fails against the code at the target.

Where the orchestrator keeps the move as an act, the one line that closes this finding alone is `pointerAt = placeOf(event)` in the listener of `pointerup`.

```diff
diff --git a/apps/desktop/src/renderer/decisions-in-sight.ts b/apps/desktop/src/renderer/decisions-in-sight.ts
index b09cca82..180d8095 100644
--- a/apps/desktop/src/renderer/decisions-in-sight.ts
+++ b/apps/desktop/src/renderer/decisions-in-sight.ts
@@ -10,16 +10,16 @@
 // window: so not under a dialog, a menu or a card, not scrolled out of the
 // column, not in a part that is hidden, and not in a window behind another
 // app's or minimised. The person was also there: since the decision first stood
-// in the view and the window last came to the front, they moved the pointer
-// within the window, pressed a key or a button, turned the wheel or dragged the
-// column's scroll bar, and an opening of the view is such an act. The words also
-// stood in sight within `ACT_MS` of an act, whatever brought them there, or
-// while a drag of the bar lasted that the person then ended. So a
-// decision made while the view stands open before an empty chair is not read,
+// in the view and the window last came to the front, they pressed a key or a
+// button, turned the wheel or dragged the column's scroll bar, and an opening
+// of the view is such an act. The words also stood in sight within `ACT_MS` of
+// an act, whatever brought them there, or while a drag of the bar lasted that
+// the person then ended. So a decision made while the view stands open before an empty chair is not read,
 // nor is one that a change of the page brings into sight or uncovers there. A
-// pointer that only comes into the window is no act, nor is the window's focus:
-// the system sends both where nobody touched anything, as when what covered the
-// window goes away.
+// move of the pointer is no act, wherever it goes, nor is the window's focus:
+// the system sends both where nobody touched anything, as when a window or a
+// screen changes under a pointer that rests. A press, a key and the wheel come
+// from a hand alone.
 import type { WorkItem } from "../shared/protocol-work-item";
 import { byId, connected, held, send } from "./shared";
 import { LOOK_MS, readsOwed, sameRead, Shown, type ShownRead, type Span, unreadHeavy, withholdsLook } from "./view/sight";
@@ -41,8 +41,6 @@ let drawn: WorkItem | undefined;
 let timer: number | undefined;
 /** When the person last acted in the window, and when each decision of the view was first drawn, on the page's clock. */
 let acted = 0;
-/** Where the pointer last was on the screen, as the page was told. */
-let pointerAt = "";
 /** Whether the column's scroll bar was pressed and no release came yet. The page is sent nothing of the pointer that drags the bar until the release, so what stood in sight meanwhile counts only once that came. */
 let dragging = false;
 const firstDrawn = new Map<string, number>();
@@ -197,16 +195,6 @@ export function initDecisionsInSight(): void {
   for (const kind of ["pointerdown", "keydown", "wheel"]) window.addEventListener(kind, act, { capture: true, passive: true });
   // A press on the bar is one on the column itself, and on no part of it.
   window.addEventListener("pointerdown", ({ target }) => (dragging = target === scroller), true);
-  const placeOf = ({ screenX, screenY }: PointerEvent): string => `${String(screenX)} ${String(screenY)}`;
-  // The browser sends a move with each coming in, at the same place, and one where the window moved under a pointer that rests.
-  window.addEventListener("pointerover", (event) => {
-    if (event.relatedTarget === null) pointerAt = placeOf(event);
-  }, { capture: true, passive: true });
-  window.addEventListener("pointermove", (event) => {
-    if (placeOf(event) === pointerAt) return;
-    pointerAt = placeOf(event);
-    act();
-  }, { capture: true, passive: true });
   window.addEventListener("focus", watch);
   window.addEventListener("blur", looked);
   window.addEventListener("pagehide", looked);
diff --git a/apps/desktop/test/heavy-decision-view.test.ts b/apps/desktop/test/heavy-decision-view.test.ts
index b01c36f8..21aa19d0 100644
--- a/apps/desktop/test/heavy-decision-view.test.ts
+++ b/apps/desktop/test/heavy-decision-view.test.ts
@@ -83,10 +83,8 @@ async function pointerOut(app: BuiltApp): Promise<void> {
   await pointer(app, { type: "mouseLeave", x: 0, y: 0 });
   await app.until(`window.__pointer.includes("pointerout")`, "the pointer out of the page");
 }
-/** Moves the pointer within the window, as a person does: the first move may only bring it in. */
-async function move(app: BuiltApp): Promise<void> {
-  for (const x of [700, 710]) await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x, y: 300 });
-}
+/** Turns the wheel once, as a person does. */
+const turn = (app: BuiltApp): Promise<unknown> => app.evaluate(`window.dispatchEvent(new WheelEvent("wheel"))`);
 /** Waits for a condition of the page while the person turns the wheel, at each look at it, so that no case hangs on how soon after one act the page gets its turn. */
 const untilActing = (app: BuiltApp, condition: string, says: string) => app.until(`(window.dispatchEvent(new WheelEvent("wheel")), ${condition})`, says);
 /** The person presses at an element of the page, or lets go. */
@@ -179,19 +177,19 @@ describe("a heavy decision the person is shown in the built app", () => {
     // The dialog comes before the focus, so the decision stands under it from the window's first moment in front.
     await app.evaluate(`document.getElementById("settings-dialog").showModal()`);
     await focus(app, true);
-    await move(app);
+    await turn(app);
     await none("under a dialog");
     await focus(app, false);
     await app.evaluate(`document.getElementById("settings-dialog").close()`);
-    // The pointer crosses the window on its way elsewhere, and the window then comes to the front by itself, as when the app in front quits.
-    await move(app);
+    // The person turns the wheel over the window while another is in front, and the window then comes to the front by itself, as when the app in front quits.
+    await turn(app);
     await focus(app, true);
     await none("a window that came back with nobody there");
     await focus(app, false);
     await height(app, 420);
     await outOfSight(app);
     await focus(app, true);
-    await move(app);
+    await turn(app);
     await none("scrolled out of the column");
     await pointerOut(app);
     // A press on a part of the column can open a menu of the system's, whose end releases it a long while later.
@@ -307,7 +305,7 @@ describe("a heavy decision the person is shown in the built app", () => {
     await app.until("window.__looks > 0", "the look once every decision was shown");
   }, 180_000);
 
-  it("is not read where it came while the view stood open and nobody acted, and is at the person's next move", async () => {
+  it("is not read where it came while the view stood open and nobody acted, and is at the person's next act", async () => {
     const { app, decide } = await scene(["The drafts go to a file."]);
     await open(app, 1);
     await untilActing(app, "window.__reads.length === 1", "the read of the first decision");
@@ -319,14 +317,16 @@ describe("a heavy decision the person is shown in the built app", () => {
     await pointer(app, { type: "mouseMove", x: 700, y: 400 });
     await pointer(app, { type: "mouseLeave", x: 0, y: 0 });
     await app.until(`window.__pointer.join().includes("pointermove,pointerout")`, "the pointer in the page and out of it again");
+    // Nor does a move to another place, which the system sends where a window or a screen changes under the pointer.
+    for (const x of [700, 740]) await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x, y: 300 });
     await stand(app);
     expect(await reads(app)).toEqual(["The drafts go to a file."]);
     await focus(app, false);
     await focus(app, true);
     await stand(app);
     expect(await reads(app)).toEqual(["The drafts go to a file."]);
-    await move(app);
-    await untilActing(app, "window.__reads.length === 2", "the read after the person moved");
+    await turn(app);
+    await untilActing(app, "window.__reads.length === 2", "the read after the person acted");
     expect(await reads(app)).toEqual(["The drafts go to a file.", "The page keeps its address."]);
   }, 180_000);
 
@@ -340,7 +340,7 @@ describe("a heavy decision the person is shown in the built app", () => {
     expect(await reads(app)).toEqual([]);
     // Straight to the foot leaves the middle unshown.
     await app.evaluate(`document.querySelector("#view-detail [data-heavy] .heavy").scrollIntoView({ block: "end" })`);
-    await move(app);
+    await turn(app);
     await stand(app);
     expect(await reads(app)).toEqual([]);
     // The person holds the column's scroll bar for longer than a press counts, and drags it after. Of such a drag the page is sent the press, the column's scrolls and the release, and no move. What it showed counts at the release.
```

In S27, in place of "then it is read only after the person moved the pointer within the window, pressed or scrolled.":

```text
then it is read only after the person pressed, scrolled or used a key.
```

In S27, in place of "A pointer that comes into the window, a window that moves under a pointer at rest and the window's focus are no act of the person, since the system sends each with nobody there.":

```text
A move of the pointer and the window's focus are no act of the person, since the system sends each with nobody there.
```

In `changelog.md`, in place of "It counts once you moved the pointer in the window, pressed or scrolled.":

```text
It counts once you pressed, scrolled or used a key in the window. Moving the pointer alone does not count, since the system can send that with nobody there.
```

In the same line, in place of "it waits for your next move.":

```text
it waits for your next one.
```

In `user-flow.md`, in place of "you scroll to it, or come back to the window and move, press or scroll":

```text
you scroll to it, or come back to the window and press, scroll or use a key
```

```aicd
verdict: fixed cebebbbf9
answer: An act is a press, a release, a key or the wheel. The two listeners of the pointer's moves and the place they compared are gone. A case holds that moves within the page alone read nothing and that a key then does; it fails against the code before and with a move counted again.
```

## Confirmations

```aicd
confirms: round-4#1
```
What holds: round 4's probe, run again, reads nothing and asks no merge after the agent's mend, and both come at the person's next move (probe 3). The inspector's way in, a drag of text that ends with `pointercancel`, is a case of the file now, with the page's own drag and a scroll after it, and it reads nothing. With the five seconds taken out, that case and one other fail.

What matched: the scroll bar. A press never released reads nothing. A release with no press before it reads only what stands in sight after it. A second release adds nothing six seconds later. A window that leaves in the drag and comes back reads nothing until an act, a dialog that opens in the drag covers what is under it, and another view opened with no event of the pointer reads nothing until the release (probe 1). A release that comes after the window left and came back does read what the held bar showed, which is true to the person who held it. Six breaks of this logic, and the bound taken out, are in probe 5.

What matched: a real drag, by the debugging port's mouse, sends the page the press, the scrolls and the release, and no move, also with seven seconds of rest in it (probe 2). A tall decision is read at the release.

What matched: `target === scroller` is wider than its comment says. The column's padding and the gaps between its parts are the column itself too, so a press held there counts as the bar's (probe 2). It takes a held button, the app opens no menu there, and any other act forgets it, so nothing is read with nobody there. I raise no finding. "A press on the bar is one on the column itself, as is one between its parts" would be true.

What matched: a person who is there. A decision of 90 sentences in a column 233 high is read by the wheel in five turns and by the arrow key in four presses of three, each about two seconds apart, once its top stood for a second (probe 4). By the bar it is read at the release.

What matched: the sentences. `gaps.md` names the five seconds and the drag of a selection as the code has them. *Scope* item 4 and S27 say the bar's rule as it is, and the changelog's sentence on the bar is true.

What matched: the cases. `heavy-decision-view.test.ts` passed three runs of three, 11 of 11 each, the case at line 385 before the pass among them. The scene now waits for the hold's sentence before any view opens, which is the state that case stood on.

What matched: whether the rule holds by itself. The part of the bar does: it is one state, and each way of losing the release ends in nothing read. The bound of five seconds does too. The list of acts does not while a move is on it, and I expect a sixth way in there, by an event of the system that no round could measure. The rule to put in its place is finding 1's: an act is an event only a hand makes. After it I expect none beyond the five seconds that `gaps.md` names.

What matched: the chains. By the `reopens:` and `recurs:` lines finding 1 stands first: no place of an earlier finding stood in `initDecisionsInSight`, and `look` is another function. By subject, a read with nobody there, it is the second finding of a round, after round-4#1, and the third with the inspector's withhold between them. Round 4's finding ends its chain here.

Carried from rounds 1 to 4 and not derived again: where the subsystems stand, the holds and their words, and the strips of the header.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the watch of a pull request and the judgment of its merge; this pass does not change it.

One subject: `apps/desktop/src/daemon/github.ts` what Owlery reads from and writes to GitHub; this pass does not change it.

One subject: `apps/desktop/src/daemon/repositories.ts` the store of the repositories and their work items; this pass does not change it.

One subject: `apps/desktop/src/renderer/index.html` the page and its styles; this pass does not change it.

One subject: `apps/desktop/test/chain-pull-request.test.ts` the pull request stage's cases; this pass does not change it.

One subject: `apps/desktop/test/repositories.test.ts` the cases of that store; this pass does not change it.

One subject: `apps/desktop/test/screenshots-app.ts` the app the screenshot run drives; this pass does not change it.

One subject: `apps/desktop/test/screenshots-views.ts` the views that run draws; this pass does not change it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What macOS itself sends a window that moves, wakes or changes its screen under the pointer at rest. The probe of round 4 for it was refused and not tried again. Finding 1's change makes the answer matter to no read | `apps/desktop/src/renderer/decisions-in-sight.ts:200` | the orchestrator, by taking finding 1's change or by a measurement |

## Probes

| Command | Result |
|---|---|
| 1. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_seq.test.ts`: ten orders of a press on the bar, its release, a leave of the window, a dialog, another view and a move, by events of the page, with the decision out of sight before and brought in by the page | read with nobody there in one, finding 1's. The control, a drag that shows the words and is released, reads |
| 2. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_bar.test.ts`: the bar dragged by the port's mouse with rests of seven and six seconds, and a press held for eight on the column's edge, by the left and by the right button, and on its words | press, scrolls, release, no move; read at the release. On the edge read at the release, on the words not |
| 3. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_foot.test.ts`: round 4's probe 1 | no read and 0 merges after the mend, then both after a move |
| 4. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_wheel.test.ts`: a tall decision by the wheel and by the arrow key | read after five turns and after four presses of three |
| 5. Seven breaks of `decisions-in-sight.ts`, one at a time, over `heavy-decision-view.test.ts` | each fails a case: the release not waited for, another act that forgets nothing, another act that ends no drag, a drag held to five seconds, no bound at all, any press taken for the bar's, and the release taken for another act |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts`, three times | 11 passed each time |
| The same file over finding 1's change | 11 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the eight files named above |
