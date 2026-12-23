# Grounding: a returned folder gives the file back

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *File explorer and editor* | It states when the Files tab reads again and that a file turns read-only in place, so *Scope* items 1 and 3 change its sentences |
| `docs/design.md` *Components and their states*, the row of the file being edited | A file held read-only has no caret and says why in its head. The work keeps both |
| `docs/architecture.md` *Screen framework: Electron*, the rule on the keyboard over a draw | The text of the same file takes the keyboard over a draw, with the cursor by its line. K5 and K6 carry that through a hold. The rule's text stays true and is not changed |
| `docs/testing.md` *The layers* | The keyboard needs the built app's window, so the K cases and T4 stand in the layer `app`, and what `changesKey` leaves out stands in `logic` |
| `CLAUDE.md` *Framing and research*, the rule on a symptom and what produces it | F1 and F4 name the producers, and the work changes them |

## Facts

The probes ran on 2026-12-24 in Electron from the repository's own dependencies, on a page in a hidden window that held the drawing `apps/desktop/src/renderer/diff-editor.ts` makes. Each ran the module as it stands, and with one attribute added to it. Keys, presses and the composition came through the debugging port.

- **F1. The defect of the keyboard stands, and the drawing itself produces it.** `apps/desktop/src/renderer/diff-editor.ts` turns the text's element to `contenteditable="false"`. That element then cannot hold the keyboard, and Chromium moves the keyboard to the page at the next frame. Once the drawing took typing again the keyboard was still on the page, and a letter typed reached no text. (executed)
- **F2. An element that can hold the keyboard keeps it.** With `tabindex="0"` on the text's element, the keyboard stayed in the text through the hold. A letter and ⌘Z typed during it changed nothing. After it the next letter landed at the cursor. A button focused during the hold kept the keyboard after it, and a press beside the text left it on the page after it. A drawing made while held, which never took typing yet, also held the keyboard and took typing once free. (executed)
- **F3. A composition open at the hold needs an end of its own.** As the module stands, the loss of the keyboard ends the composition and leaves the syllable in the text. With `tabindex` alone no end of the composition was heard. With the keyboard taken from the text and given back as it turned read-only, the end was heard, the syllable stood once, and the next letter landed after it. (executed; no input source of macOS was used)
- **F4. The defect of the tree stands.** The Files tab reads again only where `changesKey` differs, at "Refresh" and at an opening. That key holds the head, the changes and the panes. The folder's return changes `handHeld` alone. (read: `apps/desktop/src/renderer/files-view.ts`, `apps/desktop/src/renderer/view/diff.ts`; the issue's own runs saw it)
- **F5. The folder's going and its return reach the window as a changed `handHeld`.** The daemon composes the reason as it composes a list, with a look at the folder, and at each read of the counts it sends a list where the reason differs from the one last sent. So a list that carries a head moved while the folder was gone also carries that reason. (read: `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/hand-git-act.ts`)
- **F6. A read again that is answered keeps what the person has, and one that is refused does not.** An unsaved text keeps its drawing, a file whose text did not change has only its head drawn again, the tree keeps the keyboard on its row, and a read sent again lets go of the one before it, whose late answer is then dropped. (read: `apps/desktop/src/renderer/file-edit.ts`, `apps/desktop/src/renderer/file-tree.ts`, `apps/desktop/src/renderer/files-view.ts`) A refused read empties its folder's place in the tree, and takes a text with nothing unsaved out of sight with its scroll, its selection and its undo (F8), so a read that a hold's start asks for costs the person that place while the folder is gone. (amended 2026-12-24 by the orchestrator, after phase 1 showed it)
- **F7. The Changes tab has the tree's defect too.** It keeps a refusal until `changesKey` moves or a person refreshes, and each read again of it lets go of every file's drawing. (read: `apps/desktop/src/renderer/diff-view.ts`; not run)
- **F8. A refused read of a file with nothing unsaved lets its drawing go**, and the place then holds the sentence of the refusal, which cannot hold the keyboard. (read: `apps/desktop/src/renderer/files-view.ts`)
- **F9. #1916's helper gives the keyboard back within one draw.** `keepKeyboard` in `apps/desktop/src/renderer/keyboard.ts` compares the page before and after the draw it runs, finds a control by its address, and does nothing where the keyboard is on the page as the draw starts. (read)
- **F10. The files have room under the limit of `scripts/file-sizes.mjs`**, 1,000 lines with a guide of 800. `apps/desktop/src/renderer/files-view.ts` holds 376, `apps/desktop/src/renderer/diff-editor.ts` 566, `apps/desktop/test/file-edit.test.ts` 704, `apps/desktop/test/keyboard-place.test.ts` 514 and `apps/desktop/test/workflow-edit.test.ts` 811. (executed: `wc -l`)
- **F11. No view of the screenshot run changes.** The attribute draws nothing, and the ring was drawn on no text at the base (`apps/desktop/src/renderer/index.html`). (amended 2026-12-24, in the fix pass of round 1: a held text the keyboard is in now draws the ring) The diff still touches paths the `screenshots` entry of `agentory/config.json` selects. (read)

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Note that the drawing held the keyboard and give it back, as the issue's trial did | The person presses beside the text during the hold, so the keyboard is on the page as it was before the press. The give-back cannot tell the two apart and takes the keyboard from where the person left it | It repairs the loss after it happened. F2 shows the loss need not happen |
| `keepKeyboard` of #1916 around the change | The keyboard goes at a frame after the change, and comes back seconds later at another list, by when it is on the page and the helper does nothing | F9: it spans one draw, and nothing is drawn here |
| Leave the text's element editable and refuse only the changes | The caret stays in a text that takes no typing, against `docs/design.md`, and a screen reader hears an editable field | F2 keeps the element read-only as it is |
| Add `handHeld` to `changesKey`, as the issue's trial did | A stage starts while a person reads a diff, and the Changes tab lets go of its drawings and reads its list again for a reason it does not show | It costs the tab #1301 repairs, for a repair the Files tab alone needs |
| A key of the Files tab's own, `changesKey` with `handHeld` | The folder is gone for a moment, the tab reads at the hold's start and is refused, and a file nobody changed loses its scroll, its selection and its undo | F6, as amended 2026-12-24 by the orchestrator. Phase 1 built it first. Only what was refused needs the read, as #1301 has it for the Changes tab |
| A timed retry while the tree is refused | Reads go on for as long as a folder is gone for good | It answers the symptom. F5: the daemon already tells of the return |
