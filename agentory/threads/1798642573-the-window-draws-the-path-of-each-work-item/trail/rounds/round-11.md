# Review round 11: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: a733aa332013ea364ceef1de151d2a8b3e96cf9e, fixes c5c11772b..a733aa332
```

The round reads the fix that holds a column's place while the strip of the path comes in late. A press lands where the person aimed it in a column that scrolls. Three things are open: each first opening of a work item leaves the column further down, a heavy decision the pointer pushed out of sight is never brought back, and a column that shows all it holds still moves under the pointer.

## Findings

### 1. Each work item opened for the first time leaves the column further down

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/column-place.ts:18`
evidence: executed `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "PROBE drift"`
```

Why it matters: the right column keeps the scroll the view before left it at (`apps/desktop/test/screenshots-views.ts` says so of its own views). The new rule takes any column that is not at its top for one the person scrolled, holds what follows the strip, and adds the strip's height to that scroll. The next work item then opens with it, and adds its own. The person sees each view open with more of its head gone, and the head is where the questions stand.

Measured: a view scrolled by 10 px, then three work items opened from the sidebar with the pointer left there.

| Opened | Scroll at the target | Scroll at `c5c11772b` |
|---|---|---|
| the first, with a strip of 57 px | 67 | 10 |
| the second, 80 px | 147 | 10 |
| the third, 140 px | 164, the column's end | 10 |

The previews of the inbox do the same: 10, then 67 at the next line. At `c5c11772b` they stayed at 10.

Right after an opening nobody reads what follows the strip yet, so a strip that comes in needs only the pointer and the keyboard. A strip that stands and grows can keep the rule. With the change below the scroll stays at 10 through all of them, and two lines of the case that asked for the old behaviour say the new one. All 17 cases of the file passed with the changes of findings 1 and 2:

```diff
--- a/apps/desktop/src/renderer/column-place.ts
+++ b/apps/desktop/src/renderer/column-place.ts
@@
-/** What stays where it is over a change of `part`: what the pointer rests on, then the control that has the keyboard and stands in sight, and otherwise, in a column the person scrolled, what follows the part. Null where the column stands at its top and neither is in it, and where what follows the part begins under the column's foot. */
+/** What stays where it is over a change of `part`: what the pointer rests on, then the control that has the keyboard and stands in sight, and otherwise, where the part stood already in a scrolled column, what follows it. Null where neither is in the column and the part only comes in, since the column keeps its scroll from one work item to the next and would open each further down, and where the column stands at its top or what follows the part begins under the column's foot. */
@@
-  return scroller.scrollTop === 0 || next === null || next.getBoundingClientRect().top >= box.bottom ? null : { element: next, pointer: false };
+  return part.hidden || scroller.scrollTop === 0 || next === null || next.getBoundingClientRect().top >= box.bottom ? null : { element: next, pointer: false };
--- a/apps/desktop/test/path-strip.test.ts
+++ b/apps/desktop/test/path-strip.test.ts
@@
-        expect([await moved(0, "nothing", preview), await moved(20, "nothing", preview)], `a preview: ${String(preview)}`).toEqual(["above", "under"]);
+        expect([await moved(0, "nothing", preview), await moved(20, "nothing", preview)], `a preview: ${String(preview)}`).toEqual(["above", "above"]);
@@
-        // At its end the strip's place is over the top of the column, and where what follows stands under its foot, nothing in sight moves.
+        // At its end the strip's place stands in the column's first lines, and where what follows stands under its foot, nothing in sight moves.
@@
-        expect([await moved("end", "nothing", preview), await moved(20, "nothing", preview)], `a preview: ${String(preview)}`).toEqual(["under", "above"]);
+        expect([await moved("end", "nothing", preview), await moved(20, "nothing", preview)], `a preview: ${String(preview)}`).toEqual(["above", "above"]);
```

The comment of the second pair was not true either: at the column's end the approval line's section still ended 56 px under the view's top. The case's title says "or scrolled to where it was" of a strip that comes in, and those words go too. A pointer that lay in the column before the view opened adds up in the same way, 140, 220, 245 px over three openings by the keyboard. That is rarer, and may stay as a named limit or count only a pointer that moved since the view opened.

```aicd
verdict: fixed 498a9caa1
answer: The answer that a work item's opening waits for holds what follows the strip no longer, so the column stays where it stood over any number of openings. The rule is what the strip knows of its reads (`opening`) and not the round's `part.hidden`: the column also went down where a path the strip had kept grew with the opening's answer, which `part.hidden` lets through, and a strip that first comes in while the person reads is still held. The pointer counts only where it moved since the work item was opened (`points`), so one that lay in the column by chance holds nothing. The case "leaves the column where it stood" opens two work items in turn, four times, in the view and in the inbox's preview, without and with the pointer lying there, and then one whose kept path grows; it finds the column at 10 px each time. The answers the old case asked for, and the two lines for the keyboard's bound, are the record's. The first mutation run left four breaks alive: the column at its top, held now by a third growth in "grows with"; a second line that ended the opening, taken out in `28b35eb52` since the one after the ask does the same; and two of finding 2. At `28b35eb52` the seven breaks run again are red, and those of the opening, of the keyboard's bound and of `columnOpened` were red at `498a9caa1`. The list's case failed since the inbox's strip kept the first line's path from the app's start and read it again: with the daemon's answer slowed by 500 ms that read was under way as the keys went down, and the page sent `[8]` alone, in the one run taken so. The case waits for it with `quiet("readPath")`, and the whole file passes with the same delay. Cases that drive another program: `apps/desktop/test/path-strip.test.ts` "leaves the column where it stood": each opening stands on its title and on the kept answer, shown reached by the `until` and `answerKept`; each read of the column on the refusal or the third review, shown reached by the `until` for it and two frames; the kept path that grows on the lists that name the new head, shown reached by `moveShort`; "comes in late with": as the round gives it; "grows with": as the round gives it, and the press of the second view on the first one's kept answer, shown reached by `answerKept`, and the growth on no read under way, shown reached by `quiet`; "stands in a list's preview": the keys stand on no read under way, shown reached by `quiet`.
location: `apps/desktop/src/renderer/path-strip.ts`, `apps/desktop/src/renderer/list.ts`, `apps/desktop/test/path-strip.test.ts`
```

### 2. A heavy decision that the pointer let out of sight is never brought into sight again

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/decisions-in-sight.ts:184`
evidence: executed `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "PROBE decision"`
```

Why it matters: a view brings its first unread heavy decision into sight once, at its opening, and remembers that it did. Where the pointer rests above the strip, the strip then pushes the decision out some 70 ms later. The view goes on holding it as brought, so no later opening brings it: two openings after, it stood 76 px under the column's foot both times. The decision is not counted as read, so the work item's line goes on saying that one waits, and the view does not show where. Before this range the decision was scrolled back at once.

That the pointer wins the first time is right, since the other choice takes a button away from under a press. The next opening can make up for it. With this change the second and the third opening showed the decision whole:

```diff
--- a/apps/desktop/src/renderer/decisions-in-sight.ts
+++ b/apps/desktop/src/renderer/decisions-in-sight.ts
@@
-it stays in sight where its words stood whole in the column, unless that would move what the pointer rests on. */
+it stays in sight where its words stood whole in the column. Where that would move what the pointer rests on, the next opening of the view brings it into sight instead. */
@@
-  if (stood && !pointed && !whole()) first?.element.scrollIntoView({ block: "nearest" });
+  if (first === undefined || !stood || whole()) return;
+  if (pointed) brought.delete(nameOf(first.read));
+  else first.element.scrollIntoView({ block: "nearest" });
```

```aicd
verdict: fixed 498a9caa1
answer: The record's change is in as it stands. The case the pass wrote first stayed green with it taken out, since the strip came late at the next opening too and the decision stood whole without it. In `28b35eb52` "comes in above a heavy decision" lets the path in while the person points at the approval line, sees the decision pushed out, opens the view again with the strip standing, and finds the decision whole. Both breaks of the change are red on it. Cases that drive another program: `apps/desktop/test/path-strip.test.ts` "comes in above a heavy decision": the reads stand on the refusal, on the strip's nodes and on the view with its decision, each shown reached by its `until` and two frames, and the kept answers by `keptBack(1)`.
location: `apps/desktop/test/path-strip.test.ts`
```

### 3. A column that shows all it holds still moves under the pointer, and two sentences say it does not

```aicd
severity: should
kind: promise not shown
location: `docs/design.md:514`
evidence: executed `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "PROBE"`
```

Why it matters: the place is held by scrolling, and a column that has nothing to scroll cannot hold it. In a window 1100 px high the view of a short work item shows everything, and the commit under the pointer went down by 25 px with the strip: the same point lay on the commit's button before the answer and on a line of text after it. At 760 and 900 px the button stayed under the pointer. So on a large screen, with a work item whose column is still short, the press the fix is for can still miss. That is narrow and one move for each work item, so saying it is enough. `docs/design.md` says that the column keeps what the pointer rests on, and `trail/phases/phase-2.md` that a press at the column's top is held.

The text, with what findings 1 and 2 change in it. In `docs/design.md`, from "Where it comes in after the rest" to "in sight there.":

```diff
-Where it comes in after the rest, or an answer makes it longer, the column keeps in place what the pointer rests on, or else the control in sight that has the keyboard. With neither in a column the person scrolled, what follows the strip stays where it was and what stands above moves up. A column at its top moves nothing above the strip, but keeps an unread heavy decision that stood whole in sight there.
+Where it comes in after the rest, or an answer makes it longer, the column scrolls to keep in place what the pointer rests on, or else the control in sight that has the keyboard. A column too short to scroll cannot, so there what follows the strip moves down. With neither in the column, a strip that comes in moves nothing above it, and one that grows in a scrolled column moves nothing after it. An unread heavy decision that stood whole in sight stays in sight. Where that would move what the pointer rests on, the next opening of the view brings the decision into sight instead.
```

In `docs/design.ko.md`, the same sentences:

```diff
-길이 나머지보다 늦게 들어오거나 답이 와서 길어지면, 세로 칸은 포인터가 놓인 것을 제자리에 두고, 그것이 없으면 보이는 것 가운데 키보드가 놓인 단추를 제자리에 둡니다. 둘 다 없고 사람이 칸을 내려 두었으면 길 다음에 오는 것이 그대로 있고 그 위의 것이 올라갑니다. 맨 위에 있는 칸에서는 길 위의 것이 움직이지 않습니다. 다만 거기서 온전히 보이던 읽지 않은 무거운 결정은 계속 보입니다.
+길이 나머지보다 늦게 들어오거나 답이 와서 길어지면, 세로 칸은 스크롤해서 포인터가 놓인 것을 제자리에 두고, 그것이 없으면 보이는 것 가운데 키보드가 놓인 단추를 제자리에 둡니다. 스크롤할 것이 없는 짧은 칸은 그러지 못하므로 길 다음에 오는 것이 내려갑니다. 둘 다 칸에 없으면, 새로 들어오는 길은 그 위의 것을 움직이지 않고, 내려 둔 칸에서 길어지는 길은 그 다음 것을 움직이지 않습니다. 온전히 보이던 읽지 않은 무거운 결정은 계속 보입니다. 그러느라 포인터가 놓인 것이 움직이게 될 때는, 작업 화면을 다음에 열 때 그 결정을 보이는 자리로 가져옵니다.
```

In `trail/phases/phase-2.md`:

```diff
-First that is what the pointer rests on, then the control in sight that has the keyboard, and then, in a column the person scrolled, what follows the strip.
+First that is what the pointer rests on, then the control in sight that has the keyboard, and then, where a strip that stands grows in a scrolled column, what follows the strip.
@@
-A press there comes with the pointer on its target, which holds it.
+A press there comes with the pointer on its target, which holds it where the column can scroll by the strip's height. A column that shows all it holds cannot, as a short work item's in a window 1100 px high, and there the target moves down once too.
```

```aicd
verdict: fixed 498a9caa1
answer: Both editions and the phase record say that a column too short to scroll keeps nothing in place. The text is the record's with two changes that finding 1 makes: a pointer that has not moved since the opening points at nothing, and what is told apart is the answer the opening waits for and a later one, not a strip that comes in and one that grows. The phase record's sentence that the button stood at 621 px with no pointer on it was true of `a733aa332` alone, so `28b35eb52` says what holds now.
location: `docs/design.ko.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/trail/phases/phase-2.md`
```

## Confirmations

Round 10 left no finding, so no close is confirmed here.

**A press lands on what the person aimed at.** What matched: in the view and in the inbox's preview, with the pointer under the strip and above it, at the column's top and scrolled, the part under the pointer stayed within a pixel. The archived list and the history draw through the same function of `list.ts`. Finding 3 is the one place where it does not.

**Holding the place does no other harm.** What matched:

- A person who scrolls: an answer handed over in the middle of a scroll by the arrow key and by the wheel cut neither short. The column ended the strip's height further down, and what the person read stood where it stands without an answer.
- A drag of the scroll bar was not run. The answer changes the column's length once, as it did before this range.
- A text being selected has the pointer on it, so it is held. Its nodes are not drawn anew: an answer draws the strip's own nodes alone.
- VoiceOver was not run. Its place on a text is neither the pointer nor the page's keyboard, so it is not held, and the text keeps its node.
- An element drawn anew between the measure and the hold: the measure, the drawing and the second measure run in one call, and what is held stands outside the strip, or is the strip itself.
- A pointer that rested there by chance holds a place the person did not aim at. Finding 1 names what that adds up to.

**The strip whose place is kept from the first draw.** At its first draw the view knows from the lists that a path will come: `Recorded` holds whether a frame was written and how many reviews there are. It does not know how high the path is. In one column the strips stood 41, 57, 80, 124 and 140 px high, by how the words wrap, and 25 px for a refusal. A place of one line would leave most of each move and stand empty after a refusal. Only the path itself in the first draw ends the class, which means that the lists carry it or the window asks before the view opens. That is more work and more reads for one move of a view nobody has touched yet, so holding the place is the better answer, and the limit can stand.

**The keyboard's control counts only while in sight.** A case of its own is not owed, and one line in the case that is there holds it. Without the bound, a control with the keyboard under the column's foot would hold its place, and everything the person sees would go up by the strip's height. With the bound taken out by hand the three cases that hold the column stay green. These lines, before the last `await tall(760);` of "comes in late", failed without the bound and passed with it, so they can go in with the fixes above. This is no finding:

```ts
      // The keyboard on a control under the foot holds nothing the person sees.
      await tall(560);
      expect(await moved(0, "keyboard under")).toBe("above");
```

The lines of `case-candidates.mjs --new origin/release/next` are the eight of round 9, and stand for the same reasons: seven pairs of tables whose titles are their own rows, and `VIEWS`, which `screenshots.ts` reads in a run of its own. `file-sizes-notice.mjs --grew origin/release/next` names the same four files. `column-place.ts` is a module of its own with 29 lines.

One subject: the place of a column stands in `column-place.ts`; the strip, the view and the lists call it, and hold none of its logic.

Cases that drive another program: `apps/desktop/test/path-strip.test.ts`:

- "comes in above a heavy decision": the answer is kept back, shown by `keptBack(1)`; the reads stand on the view with its decision, shown reached by the `until` for `[data-heavy]`, then on the refusal or the strip, shown reached by the `until` for `.path-instead` or for its nodes, and two frames
- "comes in late with what the person points at": each place is read with the answer kept back, shown reached by `answerKept`, and again on the refusal, shown reached by the `until` for `.path-instead` and two frames
- "grows with what follows it where it was": the first read stands on the strip's nodes, and the second on the last of three reviews, each shown reached by its `until`, the second with two frames

And `apps/desktop/test/screenshots-views.ts` `build` and `kept-findings`: each shot stands on the strip, shown reached by the `until` for `PATH_DRAWN`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| Whether "stands in a list's preview as marks that open nothing" can fail by itself. It failed once in two runs of the whole file without the line below, `[8]` where it expects `[2, 8]`, with changes in the code that touch no asking. A read under way when the keys go down would give this, but two tries to bring that about on purpose passed. `await quiet("readPath");` before the second `await keep("path");` rules that way out, and two whole runs with it passed the case | `apps/desktop/test/path-strip.test.ts` | the fix pass |
| The drawing after the fixes | `screenshots/` | the orchestrator's screenshot run, where a fix changes what the window draws |

## Probes

Each probe was a case of its own in `path-strip.test.ts` in the round's clone, with the daemon's answer kept back.

| Command | Result |
|---|---|
| a view scrolled by 10 px and three others opened, at the target and with the renderer of `c5c11772b` | finding 1 |
| a decision at the column's foot, the pointer on the approval line, the path in, the view opened twice again | finding 2 |
| the pointer on a commit in windows 760, 900, 1100 and 1400 px high | held at 760 and 900; at 1100 and 1400 it moved by 25 px, finding 3 |
| an answer in the middle of a scroll by the arrow key and by the wheel | 80 px without an answer and 105 with one; 100 and 125 |
| the bound of the keyboard's control taken out | the cases stay green; with the added lines "comes in late" fails |
| the changes of findings 1 and 2, the added lines and the case's new answers, `test/path-strip.test.ts` whole | 17 passed |
| the target's own `test/path-strip.test.ts` whole | 17 passed |
| `node scripts/test-in-electron.mjs test/file-sizes.test.ts` | 9 passed |
| `tsc --noEmit` in `apps/desktop`, `node scripts/documents-check.mjs` | exit 0 |
| `git merge-tree` of the target and `origin/release/next` at `b900a071a` | no conflict |
