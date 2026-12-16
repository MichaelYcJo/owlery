# Review round 1: 1797457414-dialog-taller-than-window

```iadd
target: e49d48b20 against origin/release/v0.10.0
```

The round read issue #1377 with `gh issue view`, `routing.md`, and the diff of the branch against `origin/release/v0.10.0` with the code it calls, before it opened the frame and the other records. No earlier round stands, so no fact is carried from one. The round carried the phase records' mutation runs over the seams of `apps/desktop/src/renderer/index.html` as claims (*Probes*), and broke no seam again. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` named no file, so no file is judged for its length.

The round's probes ran in the branch worktree, as files `apps/desktop/test/test_tmp_*.test.ts` of the layer `app`, and were removed after their runs.

## Findings

### 1. A refusal of a dialog's Save, pressed with no scroll in a window shorter than the dialog, stands out of sight, so nothing the person sees says why the dialog stayed open

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/dialog.ts:57-68`, `apps/desktop/src/renderer/index.html:874`, `apps/desktop/src/renderer/machine.ts:194`, `apps/desktop/src/renderer/app-settings.ts:306`, `apps/desktop/test/machine-dialog.test.ts:183-194`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_refusal_foot.test.ts` in `apps/desktop` (*Probes*, row 3); read `apps/desktop/src/renderer/dialog.ts:57-68`, `apps/desktop/src/renderer/index.html:1626-1630`; executed `git grep -nE '(error|refusal|Error|Refusal)[A-Za-z]*\.(textContent|replaceChildren)' -- apps/desktop/src/renderer`
```

Why it matters: the issue's harm is a person on a small window who cannot save and is told nothing (*Why it matters*). The change makes Save pressable at the top of the scroll, and it leaves the refusal where it stood: `#machine-error` is the part in the dialog's flow just above the foot (`index.html:1626`), and `answered` in `dialog.ts:57-68` writes the daemon's refusal into it and scrolls nothing. No file under `apps/desktop/src/renderer` calls `scrollIntoView` or sets a dialog's `scrollTop` on a refusal. The probe of row 3 of *Probes* typed "17" in "Panes side by side" in a window of 560 points and pressed Save with no scroll. The daemon's refusal came, and `#machine-error` stood at 669 to 687, below the dialog's box, which ends at 544, and below the window's lower edge at 560, with the dialog still at `scrollTop 0`. The point at the refusal hit nothing. The person presses Save, the dialog stays open, and the sentence that says why is out of sight. Before the change, Save was only reached by scrolling to the end, where the refusal stands whole above the buttons. So the change opens this path. The row "The Settings dialog" of `docs/design.md` says a refusal stands "above the buttons" (`docs/design.md:496`), and the new row "A dialog" says the last line stands above them only at the end of the scroll.

The defect is the class of every write into a dialog's refusal while the dialog is scrolled above its end. The search on the evidence line lists the writes: `dialog.ts:65` (every dialog through `answered`), `app-settings.ts:306`, `:333`, `:338`, `:348`, `:353`, `machine.ts:194`, `form.ts:374`, `:381`, `:387`, `:422`, `:482`, `work-item-dialogs.ts:123`, `:208`, `repository-dialogs.ts:114`, `restore.ts:90`, `removal.ts:138`, `:241`, `:410`, `:464`, `accounts.ts:39`, `:212`, `tabs.ts:105`, `:154` and `release-dialog.ts:294`. The search is a sample under contract rule 12, since a write spelt otherwise escapes it. A fix in the one place every write passes through, the refusal element, reaches them all, which is why the snippet watches the element and not each writer. The case of `apps/desktop/test/machine-dialog.test.ts:183-194` presses Save in the window of 1440 by 900 points and reads the refusal's text, not where it stands, so no case holds this.

```ts
// apps/desktop/src/renderer/dialog.ts
/**
 * Keeps a dialog's refusal in sight. Where the part just above a dialog's
 * foot, its refusal (`role="alert"`), takes words while the dialog stands
 * scrolled above its end, the dialog scrolls to its end, so the refusal
 * stands whole above the buttons (docs/design.md, the row "A dialog").
 * The page calls it once, at its start.
 */
export function refusalsInSight(): void { // NAME NOT IN TREE: a new export
  const seen = new MutationObserver((changes) => {
    for (const { target } of changes) {
      const refusal = (target instanceof Element ? target : target.parentElement)?.closest('dialog [role="alert"]');
      const dialog = refusal?.closest("dialog");
      if (!refusal || !dialog?.open || refusal.textContent === "") continue;
      if (!refusal.nextElementSibling?.matches(".row.end:last-child")) continue;
      dialog.scrollTop = dialog.scrollHeight;
    }
  });
  for (const refusal of document.querySelectorAll('dialog [role="alert"]')) seen.observe(refusal, { childList: true, characterData: true, subtree: true });
}

// apps/desktop/src/renderer/renderer.ts, beside its other calls at the page's start
refusalsInSight();

// apps/desktop/test/machine-dialog.test.ts, a case beside the case of S1:
// in the window of LEAST_WIDTH by SHORT_HEIGHT, open the dialog, type "17"
// in "Panes side by side", press Save with no scroll first, wait for the
// refusal's words, and hold that #machine-error's box stands whole inside
// the dialog's box and above the foot's top.
```

The observer has no precondition at an OS boundary. It reads the page's markup as H1 of `frame/design.md` places it: a refusal is the foot's previous sibling. A refusal placed elsewhere, as `#records-blocked` or `#release-notice`, scrolls nothing.

### 2. A field the keyboard's Tab reaches near the dialog's lower edge stands under the foot, and the dialog does not scroll it into sight

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:867`, `apps/desktop/src/renderer/index.html:874`, `apps/desktop/test/dialog-foot.test.ts:142-205`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_focus_foot.test.ts` in `apps/desktop` (*Probes*, row 1)
```

Why it matters: a person who moves through the Machine dialog's fields with Tab types into a field they cannot see. The probe opened the Machine dialog by its button in a window of 1230 by 560 points, clicked "Agents at once" and pressed Tab through the fields as a person does. At `#machine-heavyCommands` the dialog did not scroll (`scrollTop 0`), the field stood at 513 to 541, inside the foot's box from 488, and the point at its middle hit the foot (`COVERED`). At 480 points the same happened to `#machine-scrollback` (401 to 429, foot from 408). The engine scrolls a focused field only where it is not wholly inside the dialog's scrollport, and a field under the foot is inside it. The foot covers the scrollport's lowest 56 points (`--space-4`, `--control-height` and `--space-7`), and the dialog sets no `scroll-padding`.

`frame/design.md` G1 measured a field "below the fold", which the engine centres, and the `chosen` row of `frame/plan.md` *Alternatives considered* concludes from it that "a focused field clears it". A field partly or wholly behind the foot is the case G1 did not measure. `frame/questions.md` lists the question as answered by G1. The build followed the frame here, so the grounds name these coordinates, and the nit below asks the orchestrator to correct them.

```css
/* apps/desktop/src/renderer/index.html:867, the rule `dialog`, with one declaration added at its end */
dialog { box-sizing: border-box; width: var(--dialog-width); padding: var(--space-7); border: 0; border-radius: var(--radius-card); background: var(--ground-raised); box-shadow: var(--card-edge), var(--dialog-shadow); color: inherit; scroll-padding-bottom: calc(var(--space-4) + var(--control-height) + var(--space-7)); }
```

Precondition: the foot's buttons stand on one line at `--control-height`. A foot whose buttons wrap is taller than the padding, and its lowest field can still stand partly under it. Whether the engine treats a field inside `scroll-padding` as not visible, and so scrolls it, was not run by this round: the fix pass shows it, with a case that presses Tab from "Scrollback lines" in the window of 560 points and holds that the point at the middle of `#machine-heavyCommands` hits the field. That case belongs in `apps/desktop/test/machine-dialog.test.ts`, or in `apps/desktop/test/dialog-foot.test.ts` for every dialog that holds a field. The comment over the foot's rule (`index.html:873`) then names the room the dialog's scroll keeps for the foot.

### 3. The foot paints over the dialog's card edge at its sides and its lower edge, so every dialog loses its outline along the foot

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:873-874`, `apps/desktop/test/dialog-foot.test.ts:184-187`
evidence: executed `node <scratch>/test_tmp_px.mjs agentory/threads/1797457414-dialog-taller-than-window/screenshots/night-watch-light-machine.png 437,500,444,500 437,850,444,850 997,500,1001,500 997,850,1001,850 700,878,700,888 700,12,700,20` (*Probes*, row 2); read `apps/desktop/src/renderer/themes.css:116`, `:239`, `:358`, `:477`, `:596`, `:715`
```

Why it matters: the row "A dialog" of `docs/design.md:466` draws a dialog as a card with `--card-edge`, and every theme defines that edge as `inset 0 0 0 1px` (`themes.css`), a shadow painted under the dialog's content. The new foot reaches into the dialog's padding at its sides and its lower edge (`margin: 0 calc(-1 * var(--space-7)) calc(-1 * var(--space-7))`) with an opaque ground, so it covers the edge there. In the committed light shot of the view `machine`, the dialog's left edge at y 500 is `#cfcabd` (the edge) and at y 850, beside the foot, `#f9f7f0` (the ground). The right edge reads the same, and the lower edge at x 700 shows the ground down to the dialog's last row of points, where the top edge at y 16 shows `#cfcabd`. In a light theme the edge, `#d5d0c4` or `#d6cab2`, is a visible line, and it now stops at the foot in all 27 dialogs. Before the change only the Settings dialog drew this, and the records, adoptions and release dialogs covered the lower edge alone.

The `left to the build` row of `frame/plan.md` on the foot's ground reached sideways or inside the content's width rests on "nothing of a dialog's content is drawn in its side padding". The card edge is drawn there. The lower edge is covered under either option of that row. The case's `ground` reads the foot's colour, which is the dialog's whatever the foot covers, so no case reads the edge.

```css
/* apps/desktop/src/renderer/index.html:873-874: the foot stops one point short of the card's edge on each side it reaches, so the edge drawn under it stays in sight. */
dialog > .row.end:last-child, dialog > form:last-child > .row.end:last-child { position: sticky; bottom: calc(1px - var(--space-7)); margin: 0 calc(1px - var(--space-7)) calc(1px - var(--space-7)); padding: var(--space-4) calc(var(--space-7) - 1px) calc(var(--space-7) - 1px); background: var(--ground-raised); }
```

Precondition: `--card-edge` is one point wide in every theme, as each line of `themes.css` cited above writes it. A strip of one point then stays open under the foot and at its sides, where what scrolls passes over the edge as it does at the top of the dialog. Where the fix pass judges that strip wrong, the other way is to draw the edge above the content, as an `outline` of the dialog with `outline-offset: -1px`, which needs a colour token of the edge in each theme. The comment at `index.html:873` that says the row "reaches into the dialog's padding under it and at its sides" changes with the rule. A case in `apps/desktop/test/dialog-foot.test.ts` holds it: the point half a point inside the dialog's left edge, at the middle of the foot's height, does not hit the foot.

## Confirmations

What matched: the change does what the issue asks for the feet themselves. The one rule at `apps/desktop/src/renderer/index.html:874` selects the foot of each of the 27 dialogs of `index.html:1340-1961`, each of which ends in a `row end` as its last child or its form's last child, after `#close-pane-dialog` and `#discard-edit-dialog` took the class `end` (`index.html:1936`, `:1943`) and `#accounts-form` drew no box (`index.html:380`). No dialog is made in code (`grep` for `createElement("dialog")` under `apps/desktop/src` printed nothing). The rule stands once in `docs/design.md:466` and `docs/design.ko.md:466`, and the per-dialog statements of the Settings and shared-workflows rows are gone. `apps/desktop/test/machine-dialog.test.ts:251-271` presses Save with no scroll in a window shorter than the dialog, and row 1 of *Probes* shows the Cancel and Save of that dialog whole at 496 to 524 while the dialog scrolls. Read, and executed in row 1.

What matched: the tests protect the foot. `apps/desktop/test/dialog-foot.test.ts` lists every `<dialog>` from the page, so a dialog added later is held with no edit, and its expectation at line 204 fails for any dialog that does not scroll or whose foot is not whole at either end. Read. It does not protect findings 1 to 3, each of which names the case it lacks.

What matched: the scene no longer scrolls to a foot before a press. `apps/desktop/test/screenshots-held.ts` and `apps/desktop/test/screenshots-views.ts` lost the three scrolls of a Cancel, and `machine-hold` scrolls its row to the centre. The round opened the committed light shot of `machine` and the scratch shots of phase 2 for the views `accounts-adding`, `adoptions-plan`, `release` and `records` in the light appearance, each a dialog whose foot the change moved, and each draws its buttons whole at the dialog's lower edge with room above them. Read.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed three lines. `gated apps/desktop/test/dialog-foot.test.ts:30`: the case stands, since every file of the layer `app` runs the built app, which runs on macOS alone, and its siblings, `machine-dialog.test.ts` among them, are gated the same way. The two lines naming `apps/desktop/test/test_tmp_focus_foot.test.ts` were this round's probe, which was removed after its run.

## Nits

| What differs | Location |
|---|---|
| G1 says a focused field clears the foot, the `chosen` row's grounds repeat it as "a focused field clears it", and `frame/questions.md` lists the question as answered there. Finding 2 measured a field under the foot that the engine does not scroll. A correction row states what holds. | `agentory/threads/1797457414-dialog-taller-than-window/frame/design.md` *Grounding* G1, `agentory/threads/1797457414-dialog-taller-than-window/frame/plan.md` *Alternatives considered*, `agentory/threads/1797457414-dialog-taller-than-window/frame/questions.md:10` |
| The `left to the build` row on the foot's ground says nothing of a dialog is drawn in its side padding. The card edge is drawn there (finding 3). | `agentory/threads/1797457414-dialog-taller-than-window/frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the broad gate at the target: the round ran its probes alone, and the phases hand over the suite as `unverified` for the broad run | `apps/desktop` | the orchestrator |
| Whether the engine scrolls a focused field that stands inside `scroll-padding-bottom`, on which finding 2's snippet rests | `apps/desktop/src/renderer/index.html:867` | the fix pass, with the case finding 2 names |
| The dark appearances of the card edge in finding 3: the round read the light shot alone, where the edge is a visible line, and the dark themes' edge is white at 6% | `apps/desktop/src/renderer/themes.css:116` | the fix pass, from its screenshot run |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, with the session's variables stripped: `node scripts/test-in-electron.mjs test/test_tmp_focus_foot.test.ts`, a case that opens the Machine dialog by its button in a window of 1230 by 560 and of 1230 by 480 points, clicks "Agents at once" and presses Tab fourteen times, printing at each step the focused element, its top and bottom, the foot's top, the dialog's `scrollTop` and whether the point at the element's middle hits the element | exit 0, 2 cases ran. At 560: agents 140-168, worktrees 237-265, panes 319-347, scrollback 401-429 all seen at `scrollTop 0`; `machine-heavyCommands` 513-541 with the foot's top at 488 and `scrollTop 0`, `COVERED`; then `machine-usageHold` 388-416 seen at `scrollTop 207`, Cancel and Save 496-524 seen. At 480: `machine-scrollback` 401-429 with the foot's top at 408 and `scrollTop 0`, `COVERED`; `machine-heavyCommands` 226-254 seen at `scrollTop 287`. The first run of the file, with the keyboard's holder written as `:focus`, sent no key, since the window in the background holds no focus, and printed nothing of the dialog. |
| `node <scratch>/test_tmp_px.mjs <the committed light shot of machine> <points>`, a decoder of the PNG's pixels in `<scratch>`, the round's scratch folder, over the points finding 3 names | `440,500:cfcabd` and `440,850:f9f7f0` on the left edge; `999,500:cfcabd` and `999,850:f9f7f0` on the right edge; `700,16:cfcabd` on the top edge; `700,878` to `700,883` all `f9f7f0` down to the dialog's lower edge |
| In `<root>/apps/desktop`, with the session's variables stripped: `node scripts/test-in-electron.mjs test/test_tmp_refusal_foot.test.ts`, a case that opens the Machine dialog in a window of 1230 by 560 points, types "17" in "Panes side by side", presses Save with no scroll and prints the refusal's box against the dialog's and the foot's | exit 0, 1 case ran. The refusal "The cap on panes side by side is a whole number from 1 to 16." stood at 669 to 687, with the dialog's box from 16 to 544, the foot's top at 488, the window 560 high, `scrollTop 0` of a scroll 735 high in a box 528 high, and the point at the refusal hitting nothing. |
