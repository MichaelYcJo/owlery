# Review round 2: 1797457414-dialog-taller-than-window

```iadd
target: 53054d27c, fixes 460b3def0..526751269
```

This is a verifying round. It read the record of round 1 first, then issue #1377 with `gh issue view`, `routing.md`, and the diff of the fix pass, `460b3def0..526751269`, with the code that diff calls, before it opened the frame and the other records at `53054d27c`. The fix pass's commits are `1f7b9bb69`, `5dc5c0ef3`, `98cf59894` and `526751269`. `7d2132aa8` and `53054d27c` touch the work item's records alone.

What the round carried from round 1 and the fix pass, and did not establish again: where the refusals of the dialogs stand in `apps/desktop/src/renderer/index.html` (round 1, finding 1), and the fix pass's `seen red` runs and mutation runs, read as claims in each close block. The round re-ran the probes of round 1's three `evidence: executed` lines, written again from round 1's rows of *Probes* (rows 2 to 4 below).

The fix pass left two questions for this round. First, whether the code that brings a refusal into sight, which stands as unnamed code in the page's start of `apps/desktop/src/renderer/renderer.ts`, changes a body the frame did not name. At `53054d27c` the third correction row of `frame/plan.md` *Judgments of the run* has *Scope* item 1 name that code in the page's start of `renderer.ts`, so the frame places it there, and no finding rests on where the frame placed it. Second, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed one line, "apps/desktop/src/renderer/renderer.ts: 904 lines, past the guide of 800, and 898 at the merge base with origin/release/v0.10.0." Finding 2 judges that file.

The round's probes ran in the branch worktree as files `apps/desktop/test/test_tmp_*.test.ts` of the layer `app`. They were removed after their runs.

## Findings

### 1. A dialog that draws its refusal again at each push of the daemon's lists, or at each key, scrolls back to that refusal, so the field the person types in leaves the dialog's box

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/renderer.ts:897-902`, `apps/desktop/src/renderer/records.ts:43-51`, `apps/desktop/src/renderer/release-dialog.ts:53-56`, `apps/desktop/src/renderer/release-dialog.ts:80`, `apps/desktop/src/renderer/adoptions.ts:88-91`, `apps/desktop/test/machine-dialog.test.ts:168-190`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_redraw_refusal.test.ts` in `apps/desktop` (*Probes*, row 1); read `apps/desktop/src/renderer/renderer.ts:351-374`, `:414`, `:495`, `:525`, `apps/desktop/src/renderer/records.ts:157-160`, `apps/desktop/src/renderer/dialog.ts:47-68`, `apps/desktop/src/renderer/machine.ts:189-195`
regression: round-1#1
```

Why it matters: this is a new failure path, and it reaches a person at the app's own window size as well as in a short window. The unit is the watch at the page's start, `renderer.ts:897-902`, which fix pass 1 added in `1f7b9bb69`. It scrolls a refusal into sight at every write of words into it, and it does not ask whether the words changed. Three dialogs write the same words into their refusals again at every draw. `showRecords` writes `#records-blocked` through `say` (`records.ts:43-51`). `showRelease` writes `#release-notice` (`release-dialog.ts:80`). `showAdoptions` writes `#adoptions-search-refused`, `#adoptions-refused`, `#adoptions-mark-refused` and `#adoptions-plan-blocked` (`adoptions.ts:88-91`). `drawLists` calls each of those draws while its dialog is open (`renderer.ts:371-374`). The window draws the lists at each `inbox` message of the daemon and at its `accounts` and `machine` messages (`renderer.ts:414`, `:495`, `:525`). The records dialog draws itself again at each key in its gate field too (`records.ts:157-160`). Each write replaces the refusal's text node, so the observer sees a change of its children, and `scrollIntoView` runs.

The probe of row 1 opened the records dialog with four files of a plan in a window of 1230 by 560 points. It wrote a blocked refusal as `say` writes one, then put the keyboard in the gate field and scrolled it into sight, at `scrollTop` 472.5 with the field at 422 to 450 inside the dialog's box of 16 to 544. It then wrote the same words again, as each draw does. The dialog scrolled to `scrollTop` 36. The gate field, with the keyboard still in it, stood at 858 to 886, below the dialog's box and below the window's lower edge at 560. A person who scrolls down to read the plan's files or to type the gate command is thrown back to the refusal at each key and at each push of the lists while agents run. Before the fix pass, nothing under `apps/desktop/src/renderer` scrolled a dialog on a refusal (round 1, finding 1), so this path is new.

The frame beside the fix: *Scope* item 1, as the third correction row of `frame/plan.md` *Judgments of the run* has it, says the page's start "brings a refusal given words into sight", and `docs/design.md` says a refusal "the dialog shows" comes into sight. The fix brings the refusal into sight at every write, including one that writes the words the refusal already holds. The defect came from reading every write as a showing. Round 1's paste watched only the refusal just above the foot, which only an answer to a press writes. The fix pass widened the watch to every `dialog [role="alert"]`, and four of those are drawn again at every draw (`#records-blocked`, `#release-notice` and the adoptions dialog's refusals). The close of round 1's finding 1 still holds for its own path, as `## Confirmations` says.

The fix brings a refusal into sight where its words differ from those it held, and where a press of the dialog's submit asked for them. A Save pressed twice on the same value is the second case. `machine.ts:194` writes the same words again with no clear before them, where `ask` in `dialog.ts:47-55` clears the refusal before each request. The fix keeps each item the current watch handles: a refusal taken away moves nothing, and a refusal of a closed or hidden dialog has no box, so the engine scrolls nothing for it. A dialog that submits by a button with no form is not reached by the reset on submit. A search for such a dialog was not run, so that part is not judged. Finding 2 asks for the code to move into `apps/desktop/src/renderer/dialog.ts`, so the snippet stands there. Where the fix pass keeps it in `renderer.ts`, the body is the same. The comment at `renderer.ts:897` and *Scope* item 1's words "a refusal given words" change with the rule; the fix pass hands the frame's correction to the orchestrator. `docs/design.md` and `docs/design.ko.md`, the row "A dialog", hold as they stand, since a redraw of words already shown shows nothing new.

```ts
// apps/desktop/src/renderer/dialog.ts
/**
 * Brings a dialog's refusal into sight above the dialog's foot where the
 * refusal takes words it did not hold, or words a press that submits the
 * dialog's form asked for, as at a Save pressed at the top of a dialog taller
 * than the window (issue #1377; docs/design.md, the row "A dialog"). A draw
 * that writes the words the refusal already holds, as the records, release
 * and adoptions dialogs write theirs at each draw of the lists, moves no
 * scroll the person made. A refusal taken away moves nothing, and one of a
 * closed or hidden dialog has no box, so the engine scrolls nothing for it.
 * The page's start calls it once.
 */
export function refusalsInSight(): void { // NAME NOT IN TREE: a new export
  const wordsHeld = new Map<Element, string>();
  for (const refusal of document.querySelectorAll<HTMLElement>('dialog [role="alert"]')) {
    wordsHeld.set(refusal, refusal.textContent ?? "");
    new MutationObserver(() => {
      const words = refusal.textContent ?? "";
      if (words !== "" && words !== wordsHeld.get(refusal)) refusal.scrollIntoView({ block: "nearest" });
      wordsHeld.set(refusal, words);
    }).observe(refusal, { childList: true });
  }
  // A press that submits a dialog's form shows its refusal again, even in the words it held. The capture runs before the form's own listener writes them.
  document.addEventListener(
    "submit",
    (event) => {
      const dialog = event.target instanceof Element ? event.target.closest("dialog") : null;
      for (const refusal of dialog?.querySelectorAll('[role="alert"]') ?? []) wordsHeld.set(refusal, "");
    },
    true,
  );
}

// apps/desktop/src/renderer/renderer.ts, in place of lines 897-902, with `refusalsInSight` added to the import from "./dialog" at line 77
refusalsInSight();

// apps/desktop/test/machine-dialog.test.ts, the case opening "shows the refusal of a Save pressed with no scroll first" (lines 168-190):
// after the refusal is held in sight, scroll the dialog to the top, write the
// refusal's own words into `#machine-error` again as a draw does, and hold
// `scrollTop` at 0; then press Save again with no change and hold that the
// refusal is in sight again (`inSight("machine-error")`).
```

The snippet has no precondition at an OS boundary. It assumes that each draw writes a refusal's words by replacing its children, as `textContent` and `replaceChildren` do in every writer the evidence line reads. The list of draws that write a refusal again is a sample under contract rule 12. It came from reading the writers of each `dialog [role="alert"]` the page holds (`grep -n 'role="alert"' apps/desktop/src/renderer/index.html`, then each id searched under `apps/desktop/src/renderer`), and a writer reached through another name escapes it.

### 2. `renderer.ts` grows past its guide with the logic of a dialog's refusal, a subject `dialog.ts` holds

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/renderer.ts:897-902`, `apps/desktop/src/renderer/dialog.ts:1-6`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`; read `apps/desktop/src/renderer/renderer.ts:1-29`, `apps/desktop/src/renderer/dialog.ts:1-6`
```

Why it matters: the notice reads "apps/desktop/src/renderer/renderer.ts: 904 lines, past the guide of 800, and 898 at the merge base with origin/release/v0.10.0." The file's own head comment says what `renderer.ts` holds: the window's connection to the daemon, its screens, its keys, the table of the daemon's messages and the wiring of its parts. It also says "What a dialog's wait on the daemon's answer needs is ./dialog". The head of `dialog.ts` says it holds "where the dialog shows a refusal", and `answered` writes the refusal there (`dialog.ts:57-68`). The six lines the fix pass added at `renderer.ts:897-902` are not wiring. They decide when a dialog scrolls to its refusal, which is that subject's logic. So `renderer.ts` grows past its guide by taking a second subject (`docs/architecture.md` *Overall layout*; `CLAUDE.md` *Review*, the rule on `node scripts/file-sizes-notice.mjs`). The frame told the build to put the code in the page's start of `renderer.ts` (*Scope* item 1, through the third correction row of `frame/plan.md` *Judgments of the run*). The fix pass wrote it there so that it would need no unit the frame does not name. The cut falls at those six lines. The logic goes into `dialog.ts` as one function, and the page's start keeps one call.

```ts
// apps/desktop/src/renderer/dialog.ts: the function `refusalsInSight` of finding 1's snippet, with its doc comment.
// apps/desktop/src/renderer/renderer.ts:897-902 become one line, and line 77 imports the name:
import { repositoryOf, dialogOpen, ask, answered, opened, refusalsInSight } from "./dialog";
refusalsInSight();
```

The new export is a unit the frame does not name. *Scope* item 1 names the page's start of `renderer.ts`, so the fix pass hands the correction row to the orchestrator, as `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* asks.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a refusal of a Save pressed with no scroll stands whole in the dialog, above its foot. The probe of row 4 is round 1's row 3 written again. It typed "17" in "Panes side by side" in a window of 1230 by 560 points and pressed Save with the dialog at `scrollTop` 0. The refusal "The cap on panes side by side is a whole number from 1 to 16." then stood at 470 to 488.2, inside the dialog's box of 16 to 544, with the foot's top at 488 and `scrollTop` 199. The point at its middle hit `#machine-error`. Executed. The close's `answer:` holds its class: the watch is on the element and not on its writers, so it reaches each writer round 1's search listed. No mechanism was replaced and the defect is no race. The mutation run the close reports left no mutant standing (read as a claim). Finding 1 is a regression in the same unit, through the writers the close's widening reached.

```iadd
confirms: round-1#2
```
What holds: a field Tab reaches under the foot scrolls into sight above it. The probe of row 3 is round 1's row 1 written again. In a window of 1230 by 560 points, Tab from "Scrollback lines" brought `#machine-heavyCommands` to 306 to 334 at `scrollTop` 207, with the foot's top at 488, and the point at its middle hit the field. At 480 points, Tab into `#machine-scrollback` scrolled the dialog to 21 and the field stood at 380 to 408, with the foot's top at 408, and Tab on to `#machine-heavyCommands` scrolled it to 287. Every step of both runs printed `seen`. Executed. `scroll-padding-bottom` stands on the rule `dialog` of `apps/desktop/src/renderer/index.html:867`, which every `<dialog>` takes, so it reaches the class. Read.

```iadd
confirms: round-1#3
```
What holds: the card's edge shows beside the foot and under it. Round 1's decoder of row 2 was run again over the committed shots of the view `machine`. In the light shot the left edge at y 850 beside the foot reads `cfcabd`, as at y 500, where round 1 read `f9f7f0`. The lower edge at x 700, y 883 reads `cfcabd`. In the dark shot the left edge at y 850 and the lower edge at y 883 read `272628`, against the ground `1a1a1c`. The right edge at x 999 is the dialog's scroll bar at y 500 and at y 850 alike, so the foot covers nothing there. Executed. The foot's rule at `apps/desktop/src/renderer/index.html:874` stops one point short of each edge it reaches. `apps/desktop/test/dialog-foot.test.ts` holds `edge` and the last part's lower margin for each dialog the page lists. Read.

What matched: the fix diff does what the issue asks of the parts it changes. A Save pressed at the top of a short dialog shows its refusal, a field Tab reaches stays in sight, and the dialog keeps its outline at its foot (rows 2 to 4 of *Probes*). Both editions of the row "A dialog" state it, at `docs/design.md:466` and `docs/design.ko.md:466`, in the words of the corrected `to` of `frame/design.md` `## Rule changes`. Executed and read.

What matched: the tests protect what the fix pass changed, apart from the path finding 1 names. The refusal case and the Tab case of `apps/desktop/test/machine-dialog.test.ts:168-203` and `edge` and `lastAbove` of `apps/desktop/test/dialog-foot.test.ts:58-131` each fail against the break the close reports, read as claims. The seams the fix diff touches are the watch with the writers of the refusals, `scroll-padding-bottom` with the engine's scroll of a focused field, and the foot's rule with the card's edge. The mutation runs the closes report break the last two, and the watch's own lines. No case holds the watch against a writer that draws its refusal again, which finding 1 shows by the probe of row 1. Read and executed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed one line. `gated apps/desktop/test/dialog-foot.test.ts:31`: the case stands, since every file of the layer `app` runs the built app, which runs on macOS alone. Its siblings, `machine-dialog.test.ts` among them, are gated the same way. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the broad gate at the target. The round ran its probes alone, and the fix pass hands over the suite as `unverified` for the broad run | `apps/desktop` | the orchestrator |
| Whether a dialog submits by a button outside a form, which the reset on submit of finding 1's snippet does not reach | `apps/desktop/src/renderer` | the fix pass |
| The release dialog and the adoptions dialog under finding 1. Their draws were read, and the probe ran the records dialog alone | `apps/desktop/src/renderer/release-dialog.ts:80`, `apps/desktop/src/renderer/adoptions.ts:88-91` | the fix pass, with finding 1's case |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, with the session's variables stripped: `node scripts/test-in-electron.mjs test/test_tmp_redraw_refusal.test.ts`, a case that opens `#records-dialog` with `showModal` in a window of 1230 by 560 points, with four file sections of 40 lines each in `#records-files` and the gate's label shown. It writes `#records-blocked` as `say` of `records.ts` does, puts the keyboard in `#records-gate` and scrolls it into sight, writes the same words again, and prints `scrollTop` and the gate field's box | exit 0, 1 case ran. `scrolled` 472.5 with the gate at 422 to 450 inside the dialog's 16 to 544; after the same words were written again, `scrollTop` 36, the gate at 858 to 886, the keyboard still on `records-gate`, and the dialog's scroll 1000 high. The first run of the file put one `pre` of 1200 points in `#records-files`, which the rule `#records-files pre` caps at 180, so the dialog did not scroll and the run showed nothing |
| `node <scratch>/test_tmp_px.mjs <the committed shot> <points>`, round 1's decoder of the PNG's pixels in `<scratch>`, round 1's scratch folder, over the light and the dark shot of the view `machine` | light: `440,850:cfcabd`, `440,500:cfcabd`, `700,883:cfcabd`, `700,16:cfcabd`, `999,500:eaeaea` and `999,850:eaeaea` (the scroll bar); dark: `440,850:272628`, `700,883:272628`, ground `1a1a1c` |
| In `<root>/apps/desktop`, with the session's variables stripped: `node scripts/test-in-electron.mjs test/test_tmp_round1_again.test.ts`, round 1's rows 1 and 3 written again. Its first two cases open the Machine dialog by its button in a window of 1230 by 560 and of 1230 by 480 points, click "Agents at once" and press Tab fourteen times, printing the focused element, its box, the foot's top, `scrollTop` and whether the point at its middle hits it | exit 0, 3 cases ran. At 560: scrollback 401 to 429 at `scrollTop` 0, `machine-heavyCommands` 306 to 334 at 207, Cancel and Save 496 to 524, each `seen`. At 480: `machine-scrollback` 380 to 408 at 21, `machine-heavyCommands` 226 to 254 at 287, Cancel and Save 416 to 444, each `seen` |
| The third case of the same file: in a window of 1230 by 560 points, type "17" in "Panes side by side", press Save at `scrollTop` 0, and print the refusal's box against the dialog's and the foot's | The refusal at 470 to 488.2, the dialog 16 to 544, the foot's top 488, `scrollTop` 199, the point at the refusal's middle on `machine-error` |
