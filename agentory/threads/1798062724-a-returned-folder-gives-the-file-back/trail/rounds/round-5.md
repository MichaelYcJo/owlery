# Review round 5: 1798062724-a-returned-folder-gives-the-file-back

```aicd
target: 2ede284c0, fixes d0de2cd08..2ede284c0
```

Round 4 raised no finding, so this round answers the reason the inspection at `f744497cd` withheld on: orders of acts in which a held text had the keyboard and no ring. The range holds two merges of the base, and neither resolved a conflict by hand. The round reads the work item's own commits, `4209b40f6` and `4dbb435de` among them, and holds the work item against the merged tree.

## Findings

## Confirmations

What holds: the rule at `apps/desktop/src/renderer/index.html:627` draws the ring wherever a held text has the keyboard. A probe ran the inspection's three orders in the built app. Each ended with the keyboard in the held text and the ring drawn:

- a press in the text while it takes typing, the hold, then a commit that redraws the held text;
- a press in the text while it takes typing, a refusal whose sentence takes the keyboard, then the text drawn held;
- the keyboard on the page, a press on the refusal's sentence, then the text drawn held.

What holds: nothing else of the window gains a ring. The probe read none on a text that takes typing, on the refusal's sentence with the keyboard in it, on a held text the keyboard left, on a pressed file that can never be edited, and on the pressed diff of the Changes tab. The rule names `#files .cm-editor` alone, and the range changes no other rule of the page.

What holds: no statement of the exception is left in the documents, the comments and the records a later step acts on. `docs/design.md:531` and `docs/design.ko.md:531` say the same. `inspection.md` and the earlier rounds keep the old words as what was true at their commits.

What matched: whether the change does what the issue asks and whether what worked before still works. The merged base changes nothing the hold, the ask for the folders or the file's read calls. Each item of `## Rule changes` quotes a sentence that the base holds once and one that the target holds once.

What matched: whether the tests protect the change. With `:focus` put back to `:focus-visible`, the ring case of `apps/desktop/test/file-edit.test.ts` fails at line 520, after a press and a commit. The case leaves the two orders through the refusal's sentence to the probe: the rule asks only whether the held text has the keyboard, so those orders reach no other line of it.

One subject: `apps/desktop/src/renderer/index.html` it is the window's one page, and the range changes one rule of it and its comment.

One subject: `apps/desktop/test/file-edit.test.ts` every case is of the edit of a file in the Files tab, and the range widens one of them.

One subject: `apps/desktop/test/workflow-edit.test.ts` every case is of the edit of a workflow's files. The range does not change it.

The one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` pairs the T2 cases of `file-edit.test.ts:593` and `workflow-edit.test.ts:436`. Both stand: the first holds the asks for the tree and the file, the second the ask for a loader's reading, and each is a separate place in the code that can fail alone.

## Nits

| What differs | Location |
|---|---|
| The closed row of the screenshot run says that the window since draws otherwise only the ring round a held text a press brought the keyboard to. The ring is now drawn also where a commit's or a refusal's redraw left the keyboard in the held text. No view of the run holds either | `gaps.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a syllable of macOS's own Korean input source ends whole at the start of a hold | `frame/questions.md` Q1 | a person |
| The desktop suite, the repository-wide lint and the typecheck at this commit | `gaps.md` | the broad run |
| The views of the screenshot run under way at this commit | `gaps.md:7` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_orders.test.ts` in the clone, a scratch case | the ring in each of the three orders with the keyboard in the held text, and none on the five other drawings |
| `node scripts/test-in-electron.mjs test/file-edit.test.ts -t 'shows the ring'` in the clone, with the rule back at `:focus-visible` | the case fails at line 520; the rule was put back after |
| `git show --cc e129662cc` and `git show --cc 2ede284c0` | no combined hunk |
