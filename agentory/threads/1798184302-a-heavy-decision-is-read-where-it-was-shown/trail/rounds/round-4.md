# Review round 4: 1798184302-a-heavy-decision-is-read-where-it-was-shown

```aicd
target: c64099413, fixes a40c282a2..c64099413
```

The range holds no merge of the base. The fix of the pointer and the focus holds for the events it names. One finding is open, a `must`: an act of the person counts without end, so a decision that a change of the page brings into sight later is read with nobody there. The scratch probes named below are not in the tree; `## Probes` says what each did.

## Findings

### 1. A decision that came into sight by itself, long after the person's last act, is read, and the merge goes out

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/decisions-in-sight.ts:109`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/frame/design.md:12`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/frame/design.md:70`, `agentory/threads/1798184302-a-heavy-decision-is-read-where-it-was-shown/changelog.md:6`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_foot.test.ts` (probe 1)
```

Why it matters: this is the defect the broad gate showed, by another way in. `look` asks whether the person acted at any time since the decision was drawn and the window came to the front. It does not ask whether they were there when the words came into sight. The page moves words into sight by itself: the hold, the inspection and the pull request stand under the column and take their height from it, and each changes with the daemon's lists.

Probe 1 did it with one decision, in a page of 1440 by 900. The record held a line Owlery cannot read, so the hold under the column was long and cut the decision at the column's foot. The person moved the pointer, and nobody touched anything for eight seconds. The line was then mended in the file, as an agent does. The hold's sentence went, the column grew, the decision came whole into sight, the window reported it as read a second later, and `gh pr merge` was called. The person had never had the whole of it in sight. In probe 2 the page grew six seconds after the reads of the opening ended, with no event of a person logged, and three more decisions were read.

A person meets it where they open the view, do not scroll to a decision that is cut or below the fold, and leave with Owlery in front. That takes several things at once, but the merge that follows cannot be taken back, and nothing says that nobody read the decision.

The condition is phase 2's and not the fix pass's. The frame allows it by its words, so the change below rewrites them with the code. An act counts for five seconds: what it brought into sight needs one second there, so a person who scrolls, opens or moves loses nothing, and one who stands still over a decision that came by itself reads it at their next move. In the scratch clone, probe 1 then ends with no read and no merge until the person moves, the ten cases of the file pass, and `tsc --noEmit` prints nothing. The case's new line fails against the code at the target.

```diff
diff --git a/apps/desktop/src/renderer/decisions-in-sight.ts b/apps/desktop/src/renderer/decisions-in-sight.ts
index a5573396..7af6cd5c 100644
--- a/apps/desktop/src/renderer/decisions-in-sight.ts
+++ b/apps/desktop/src/renderer/decisions-in-sight.ts
@@ -12,10 +12,12 @@
 // app's or minimised. The person was also there: since the decision first stood
 // in the view and the window last came to the front, they moved the pointer
 // within the window, pressed a key or a button or turned the wheel, and an
-// opening of the view is such an act. So a decision made while the view stands
-// open before an empty chair is not read. A pointer that only comes into the
-// window is no act, nor is the window's focus: the system sends both where
-// nobody touched anything, as when what covered the window goes away.
+// opening of the view is such an act, and it stood in sight right after one. So
+// a decision made while the view stands open before an empty chair is not read,
+// nor is one that a change of the page brings into sight there. A pointer that
+// only comes into the window is no act, nor is the window's focus: the system
+// sends both where nobody touched anything, as when what covered the window
+// goes away.
 import type { WorkItem } from "../shared/protocol-work-item";
 import { byId, connected, held, send } from "./shared";
 import { LOOK_MS, readsOwed, sameRead, Shown, type ShownRead, type Span, unreadHeavy, withholdsLook } from "./view/sight";
@@ -24,6 +26,8 @@ import { LOOK_MS, readsOwed, sameRead, Shown, type ShownRead, type Span, unreadH
 const KEPT = "heavy-reads-owed";
 /** How far apart the points stand that tell whether a line is covered, in pixels: less than a line's height. */
 const STEP = 6;
+/** How long after an act of the person the window takes them to be there, in milliseconds: time for what the act brought into sight to stand there for `SHOWN_MS`, on a slow machine too. */
+const ACT_MS = 5_000;
 
 const scroller = byId("view-scroll");
 const viewDetail = byId("view-detail");
@@ -105,8 +109,8 @@ function look(): void {
   const read = waits.filter(({ read: decision, element }) => {
     const name = nameOf(decision);
     const words = wordsOf(element);
-    // Until the person acts, nobody is known to look, so the decision's time in sight begins with the act.
-    return words !== null && acted >= (firstDrawn.get(name) ?? now) && shown.look(now, name, words.bottom - words.top, inSight(element, words));
+    // Until the person acts, nobody is known to look, so the decision's time in sight begins with the act. An act of a while ago says nothing of what came into sight since, as where a sentence above or below the column went.
+    return words !== null && acted >= (firstDrawn.get(name) ?? now) && now - acted < ACT_MS && shown.look(now, name, words.bottom - words.top, inSight(element, words));
   });
   if (read.length > 0) {
     keep([...reads, ...read.map((each) => each.read)]);
diff --git a/apps/desktop/test/heavy-decision-view.test.ts b/apps/desktop/test/heavy-decision-view.test.ts
index c3974ac0..fe94ad18 100644
--- a/apps/desktop/test/heavy-decision-view.test.ts
+++ b/apps/desktop/test/heavy-decision-view.test.ts
@@ -169,7 +169,10 @@ describe("a heavy decision the person is shown in the built app", () => {
     await focus(app, true);
     await move(app);
     await none("scrolled out of the column");
+    await stand(app);
     await app.evaluate(`document.querySelector("#view-detail [data-heavy]").scrollIntoView({ block: "center" })`);
+    await none("brought into sight by the page, a while after the person's last act (round 4)");
+    await move(app);
     await app.until("window.__reads.length > 0", "the read of the decision in sight");
     expect(await reads(app)).toEqual(["The drafts go to a file."]);
   }, 180_000);
@@ -311,10 +314,13 @@ describe("a heavy decision the person is shown in the built app", () => {
     await app.evaluate(`(async () => {
       const [column, item] = [document.getElementById("view-scroll"), document.querySelector("#view-detail [data-heavy]")];
       item.scrollIntoView({ block: "start" });
+      // The person's wheel comes with each step.
+      window.dispatchEvent(new WheelEvent("wheel"));
       while (window.__reads.length === 0) {
         await new Promise((done) => setTimeout(done, ${String(2 * SHOWN_MS)}));
         const at = column.scrollTop;
         column.scrollTop += column.clientHeight / 2;
+        window.dispatchEvent(new WheelEvent("wheel"));
         if (column.scrollTop === at) break;
       }
     })()`);
```

In `frame/design.md` *Scope* item 4, in place of "once the person opened the view or acted in the window since the decision was drawn and the window came to the front (S3, S27)":

```text
within five seconds after the person opened the view or acted in the window, and since the decision was drawn and the window came to the front (S3, S27)
```

In S27, in place of "then it is read only after the person moved the pointer within the window, pressed or scrolled.":

```text
then it is read only after the person moved the pointer within the window, pressed or scrolled. Given a decision that a change of the page brings into sight more than five seconds after the person's last act, then it is read only after their next one.
```

In `changelog.md`, in place of "It counts once you moved the pointer in the window, pressed or scrolled.":

```text
It counts once you moved the pointer in the window, pressed or scrolled. So does one that comes into sight by itself, as where a sentence under it goes away: it waits for your next move.
```

```aicd
verdict: fixed 691dbfc39
answer: the finding's change stands, an act counts for `ACT_MS`, five seconds. It asks about the act and not about what brought the words into sight, so it holds a hold's sentence that goes, a dialog, menu or card that closes, another part that changes its height and a window that is resized alike. One thing was added for a person who is there: a drag of the column's scroll bar sends the page the press, the scrolls and the release and no move, measured in the built app, so a scroll while a button is down is an act. The merge case of `heavy-decision-view.test.ts` takes the way in of probe 1, with the merge not asked until the next act. Each of the four conditions taken out fails a case. What is left within the five seconds stands in `gaps.md`. The nit in `user-flow.md` is mended
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: with the records root gone or renamed, with its `README.md` gone or opening with another line, and with that file and the work item's folder both gone, the hold's commands, run one after another as it gives them, lead to the read of the decision in all five (probe 4). The three cases in `heavy-merge-head.test.ts` walk three of them. S31's row says what the code does.

What matched: what the fix pass takes for no act. A move at the same place on the screen, a pointer that comes in, the window's focus, and an act while another window is in front read nothing. Each of the five seams taken out fails a case of `heavy-decision-view.test.ts` (probe 5). A window moved under a still pointer gives a move at the same screen place, and it is no act. A page zoom of 125% and back, with no key, sends no move that counts, and a layout after it sends none (probe 3). Nothing in `apps/desktop/src` makes a pointer, wheel or key event of its own.

What matched: a key the system repeats counts as an act. It takes a key held down, so someone or something is on the keyboard, and finding 1's change does not alter it. I raise no finding.

What matched: what the focus as no act costs. After the window comes back, one move, a press, a turn of the wheel or any key reads the decision a second later, and until then the view says "Not read yet" (probe 3). The changelog says so in line 6. No word beside the decision tells a person who came back by the keyboard to move, but whatever they do next in the window ends it, the first key among them.

What matched: the mended sentences of `inspector.md`, `orchestrator.md`, `judgments.ts` and both editions of `docs/product.md` say what the code does. `judgments.ts:155` and `apps/desktop/src/daemon/chain/settlement.ts:167` still say that a heavy decision is shown at the top of the pull request, which is true, and neither says that it is read there. `## Rule changes` holds the two sentences of `docs/product.md` as they stand. `frame/questions.md` Q2 holds the owner's answer, and `gaps.md`, the plan's last rows and the changelog follow it.

What matched: no `must` or `should` of an earlier round comes back. The chains: finding 1 stands first in its chain. `look` held no place an earlier finding named, and its line is phase 2's, so it takes no `recurs:`, `reopens:` or `regression:` line. Round 3's finding 1 ends its chain here.

Carried from rounds 1 to 3 and not derived again: where the subsystems stand, the words of the holds but for the row of round 3's finding, and the strip of the header's buttons.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the watch of a pull request and the judgment of its merge; this pass adds four lines on which path a hold brings back.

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
| The edge from "It stays unread" says "you scroll to it, or come back to the window". Coming back is no act now. "you scroll to it, or come back to the window and move, press or scroll" is true | `user-flow.md:41` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What macOS itself sends a window that slides, wakes or changes its screen under the pointer at rest, two screens among them. The session's permission check refused the probe that puts a window under the person's pointer, and it was not tried another way. The events above came through the app's own input call, in a window nobody sees | `apps/desktop/src/renderer/decisions-in-sight.ts:185` | the orchestrator, from the crafter's measurement that `frame/plan.md` *Judgments of the run* names |

## Probes

| Command | Result |
|---|---|
| 1. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_foot.test.ts`: one decision cut at the column's foot by the hold on a line that was not read, a move, eight seconds, the line mended in the file, six seconds, a move | at the target: read and 1 merge before the second move. Over finding 1's change: no read and 0 merges, then both after the move. With an older decision beside it, the newer one is read the same way |
| 2. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_acts.test.ts`: five decisions, the page 420 high, then 900 high with no event of a person | 1 read at the opening, 4 after the page grew |
| 3. The same file: a move with the screen place kept and the page place changed, a zoom of 125% and back, a layout after each, a decision drawn meanwhile; then the window back in front and one wheel, press, key, repeated key or move | no read by any of the first; a read after each of the last, and none before it |
| 4. `node scripts/test-in-electron.mjs test/test_tmp_states.test.ts`: five ways to lose the records root, each hold's command run in `sh` | each comes to the read, 0 merges |
| 5. Five breaks of the pass's seams, one at a time, over `heavy-decision-view.test.ts` | each fails one case, and the focus taken for an act two: a move at the same place counted, the coming in not noted, the focus as an act, an act behind another window, an act kept over a blur |
| `node scripts/test-in-electron.mjs` over `role-bundle-app`, `role-bundle-frame`, `role-bundle-texts`, `workflow`, `chain-orchestrator`, `chain-settlement`, `citations`, `view-sight` and `heavy-merge-head` | 171 passed in 9 files |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the eight files named above |
