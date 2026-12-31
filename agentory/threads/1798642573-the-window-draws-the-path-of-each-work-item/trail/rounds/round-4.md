# Review round 4: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: baedc6227e16682603e5bad7e5b53a20d28b30be, fixes 6c2f96389..baedc6227
```

The round answers round 3. Its evidence was run again at the target, and a second probe in the built app, in the background, tried to get past each fix. Both closes hold. The second one left a new defect in the list of the archived work items.

## Findings

### 1. An archived work item whose branch was deleted still shows its old path where the person comes back to its line, and never says that no record is left

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/path-strip.ts:272`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_cover.test.ts` in the round's clone, whose case "archived" shows an archived work item's preview, selects another line, deletes the branch, and comes back
regression: round-3#2
```

Why it matters: `docs/product.md` *The inspection* says that an archived work item's path is read from its branch while the branch stands, and that the path says why "where no record can be read, as after the branch was deleted". `changelog.md` and S8 of `frame/design.md` say the same.

A strip asks for a path anew where `pathKey` changed. For an archived work item the lists name no head, since its branch is not read, so its key is made of the newest commit and of what the records said, and neither changes any more. Before `1bb571a64` a preview kept nothing and asked at each selection. Now it finds the kept path under the same key and asks nothing. In the probe the strip still read "Plan 1 phase", "Phase 1" 1.5 seconds after the person came back, with no read sent, and a press on "Refresh" changed nothing. It stays so until the window loads again or 20 other work items were looked at in that list. A branch that moved, as where the person committed on it in a terminal, shows the old steps the same way.

The kept path may stand at once, as it does for the others. It only has to be asked for again.

```diff
--- a/apps/desktop/src/renderer/path-strip.ts
         ({ held, choice } = kept.get(shown.id) ?? { held: null, choice: FEWEST });
+        // No list names the head of an archived work item, so none tells that its branch moved or went. Its path stands as it was kept, and is asked for again.
+        if (held !== null && shown.branchHead === undefined) held = { ...held, key: "" };
         keep();
```

```ts
// apps/desktop/test/path-strip.test.ts, at the end of "draws the path of an archived work item in its preview"
    // The lists say nothing of an archived work item's branch, so a path the strip kept is asked for again where the person comes back.
    git(made.repo, "branch", "--quiet", "-D", `owlery/${ARCHIVED.records}`);
    await app.click(`#archived-lines button[data-work-item="${String(ARCHIVED.id)}"]`);
    await app.until(`document.querySelector("#archived-preview-detail .path-instead")?.textContent.endsWith("owlery/${ARCHIVED.records}.")`, "why nothing is read any more of the one whose branch went since");
```

The case fails at the target and passes with the change, and so do the file's other 14. With the change the probe's strip said that Owlery cannot read the branch's head, after one read.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `.path-whole` takes the pointer (`apps/desktop/src/renderer/index.html:217`). Under the card of round 3's evidence no `decisionsRead` was sent and no dialog opened. None of these got past it, each with an act of the person every half second:

- The card's foot in the middle of the decision's last line, at the foot of its first line, and in the middle of its first line: no read in 3 seconds each. A row counts only where the pointer reaches the decision at its left, its middle and its right.
- The card gone for 0.6 seconds, five times: no read. A line has to stand in sight at every look over one second, and each look under the card begins that second anew.
- The column scrolled by 60 px under the open card: the card moved with the decision, and no read in 3 seconds.
- A press with the pointer: it went to the card, the card went away, and nothing opened. A tap by touch did the same. A tap on a touch pad reaches the page as the press of a mouse.

```aicd
confirms: round-3#2
```
What holds: between two lines of the inbox the person came back to, nothing under the approval line moved, and no read was sent for a work item that had not changed. `keepLast` (`apps/desktop/src/renderer/view/path.ts:44`) keeps the last 20, one come back to among them. A work item that moved has another head in the lists, so its kept path stands until the new one is read, as in a view. One whose branch went while it is not archived loses its head in the lists, so it is asked for again. One that was removed leaves its path until 20 others came after it, and is shown nowhere, since no later work item takes its number. One that was archived is finding 1.

What matched: what the second press costs. The first press on the card puts it away and shows what it covered, so the person sees the button before they press it. Tab then goes on from the place of the press, to "Reverse" in the probe, and not to the next step.

What matched: both editions of `docs/design.md`. The two new sentences say one thing in each, and stand in the same place.

What matched: the system's tooltip is no real way to a released merge. This was read and not run, since a tooltip needs the person's own pointer. The words of a decision count only after one second in sight, with an act of the person less than five seconds before. The view's opening is such an act, and the tooltip comes only once the pointer rests, so a decision the view opened with is in sight before a tooltip can cover it. A tooltip could hide a decision that is counted only where the decision came into the view under a tooltip that was open already, within five seconds of an act, and the tooltip covered it for the whole second. The words stand there uncovered once the pointer moves. It is a limit of every titled control and stood before this work.

The lines of `case-candidates.mjs --new ce19a4626` are the eight of round 3, each judged there, and stand for the same reasons. The change of this range adds none.

One subject: the four files `file-sizes-notice.mjs --grew ce19a4626` names are those of round 3, with the same counts.

Cases that drive another program:

- `apps/desktop/test/path-strip.test.ts` "shows no word that the whole line of a step lies over": the Tab at line 271 stands on the two steps, shown reached by the `until` for them, line 269; the press at line 283 stands on the card over the button, shown by the three `covered`; the last read stands on the page's own message, shown reached by its `until`, line 286
- `apps/desktop/test/path-strip.test.ts` "comes in above a heavy decision": as round 3 gives it, with two steps in place of one
- `apps/desktop/test/path-strip.test.ts` "stands in a list's preview": each key stands on the line before it, shown reached by the `until` for the focused line; the count of the reads on the second kept answer, shown reached by `keptBack(1)`; the path at the return on the first line, shown reached by its `until`
- none in `apps/desktop/test/view-path.test.ts`: calls of the case's own process

Limits, none a finding:

- Two presses in quick succession on the card: the first puts it away and the second reaches the button that stood under it. In the probe that opened "Reverse the decision", which does nothing until it is answered. Where a step left for the person stands under the card, the button is "Mark taken", which acts at one press.
- The system's tooltip, as said above.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_late.test.ts`, round 3's evidence at the target | both closes hold |
| `node scripts/test-in-electron.mjs test/test_tmp_cover.test.ts`, the card and the archived list at the target | no read and no press through the card; finding 1 |
| the same case "archived", with the change of finding 1 | the sentence of the branch that is gone, after one read |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts`, with the case of finding 1, at the target | that case fails, the other 14 pass |
| the same with the change | 15 passed |
| `node apps/desktop/scripts/case-candidates.mjs --new ce19a4626` | exit 0, eight lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew ce19a4626` | exit 0, four files, judged above |
| `node scripts/file-sizes.mjs`, `node scripts/documents-check.mjs` | exit 0 |
