# Inspection: 1798062724-a-returned-folder-gives-the-file-back

`<edits>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/file-edit.test.ts -t 1910`, and `<reading>` the same runner with `test/workflow-edit.test.ts -t '1910|S16\)'`. Each ran in a clone at the audited commit. `<probe>` is a copy of `apps/desktop/test/file-edit.test.ts` with one more case, run once by the same runner.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A held text shows the ring while the keyboard is in it, and lacks it only where a press on the held text brought the keyboard, until the next key | `docs/design.md:531`, `docs/design.ko.md:531`, `apps/desktop/src/renderer/index.html:626`, `changelog.md` *What this does not cover* | `<probe>`: a press in the text while it takes typing, then the hold, then a commit that draws the held text again, with no key between | does not hold: the ring stands at the hold, and is gone after the commit's text is drawn, with the keyboard in the text. The press was on a text that took typing, not on a held one |
| the same | the same | `<probe>`: a press in the text while it takes typing, then the folder gone and the head moved, so the sentence of the refusal has the keyboard, then the text drawn held | does not hold: the keyboard is in the held text, and no ring stands |
| the same | the same | `<probe>`: the keyboard moved to the page, a press on the sentence of the refusal, then the text drawn held | does not hold: the keyboard is in the held text, and no ring stands. Without the two presses, and with a key typed before, the ring stands |
| The cases of K1 to K6, T1 and T2 and S16 fail against the sources before the change | `trail/phases/phase-1.md` | `agentic red --from 6a7fa9554` with `<edits>` and `<reading>` in one run, and the renderer's sources the change touches, `apps/desktop/src/renderer/view/` aside | holds: red with the base's sources, and green at the audited commit. A first try gave no baseline, since the app's page did not load within its limit in either file while the machine was loaded |
| K1's case needs the `tabindex`, and K4's the composition's end | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/renderer/diff-editor.ts`, one mutant for each, with `<edits>` | holds: K1's case read `page` for `text`, and K4's missed `compositionend` |
| The sentence of a refusal takes the keyboard (K6) | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/renderer/files-view.ts`, its `focus` taken out, with `<edits>` | holds: K6's case read `page` for `refusal` |
| A change of the hold is noted while an ask is on its way, for the file, a folder and the reading each (T2) | `trail/rounds/round-1.md` finding 1 | `agentic mutate` on `files-view.ts`, `file-tree.ts` and `workflow-edit.ts` under `apps/desktop/src/renderer/`, the note replaced by the comparison of now, with `<edits>` and `<reading>` | holds: each mutant is red, on the ask missing of what the file breaks |
| The ring's case fails without the ring's rule | `trail/rounds/round-1.md` finding 2 | `agentic mutate apps/desktop/src/renderer/index.html`, the rule's selector broken, with `<edits>` | holds: red on `drawn` |
| T3's assertion fails with the reason in `changesKey` | `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/renderer/view/diff.ts` with `test/view-diff.test.ts` | holds: red on the key |
| Both rows of `## Removes` are gone: the press into the text and the press of "Refresh" in S16 | `frame/design.md` | read `apps/desktop/test/workflow-edit.test.ts`, and `git grep` over `docs` and `apps` for the old facts, a sample | holds: neither press stands, and no sentence found still states the old facts |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A file that turned read-only while it held the keyboard, and takes typing again, has the keyboard again, unless the person moved it | `apps/desktop/src/renderer/diff-editor.ts#drawEditable`, `apps/desktop/src/renderer/files-view.ts#drawFile`, and the cases of K1 to K6 | holds |
| The file tree is listed again once the folder is back, with no press | `apps/desktop/src/renderer/file-tree.ts#readRefusedFoldersAgain`, `apps/desktop/src/renderer/files-view.ts#readRefusedAgain`, and the cases of T1 and T2 | holds |
| The frame weighs that `changesKey` also drives the Changes tab | `apps/desktop/src/renderer/view/diff.ts`, which the diff does not touch, and the assertion of T3 | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope* item 1 and the `to:` lines of `docs/design.md` and `docs/design.ko.md` under `## Rule changes` | they state the ring as the documents do, so they change with them |
| `trail/gate.md` | the first run failed in `apps/desktop/test/chain-gate-closed.test.ts`, a file of the daemon's layer, and the second ran that file again at the same commit and passed. The run is recorded at the audited commit |

```aicd
target: f744497cd92bf5d3a19b3993b411bd076fa44ea7 against 6a7fa95548a80894a9f03c7cbb4d0ee30eb80737
Verdict: withheld reason: the sentences on the ring of a held text, at docs/design.md:531, docs/design.ko.md:531, apps/desktop/src/renderer/index.html:626 and changelog.md *What this does not cover*, say that the ring is missing only where a press on the held text brought the keyboard, and HEAD draws none also where the person pressed the text while it took typing and a commit or a read after a refusal then drew it held, and where a press on the sentence of a refusal came before
```
