# Inspection: 1798136109-a-press-on-a-finding-keeps-its-click

The runs below were made in a clone at the audited commit, in its `apps/desktop`. `<run>` is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`. Each break was restored after its run, and `git status --porcelain` of the clone printed nothing before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Every case of the new file was seen red against the code before the change | `trail/phases/phase-1.md` *What this phase found* | `<run> test/held-answers.test.ts`, with `apps/desktop/src/renderer` as `e0167137c` holds it | holds: all 13 cases failed. The first says `diffFiles: expected { stood: false, drawn: 3 }`, the lost button of the issue. The case of the records dialog and that of the refused inspection failed at a wait, which the phase record says of the latter |
| A finding's answer taken at once fails S1 | `trail/phases/phase-1.md`, the break of `finding-view.ts` | `finding-view.ts`: `tabDraws.draw(() => {` replaced by `[0].forEach(() => {`; `<run> test/held-answers.test.ts -t S1` | holds: the case failed, the pressed button gone at the release |
| With the window's plain hold the earlier of two panes comes in front | `trail/phases/phase-1.md`, the break of `frontDraws` | `draws.ts`: `frontDraws = draws`; `<run> test/held-answers.test.ts -t S6` | holds: `expected 'pane 4' to be 'pane 5'` |
| Without the Changes tab's menu in the hold an answer closes the chooser | `trail/phases/phase-1.md`, the break of `tabDraws` | `draws.ts`: `#changes select:open, ` taken out; `<run> test/held-answers.test.ts -t S5` | holds: the case failed on the open menu |
| A view the click opened stays, by the comparison with the view that was gone | `trail/phases/phase-1.md`, the break of `work-item-view.ts` | `work-item-view.ts`: `held.viewing === gone && ` taken out; `<run> test/held-answers.test.ts -t S8` | holds: the window never showed the view the click opened |
| The drag's rule taken out leaves the files a drag reaches without lines | `trail/rounds/round-1.md`, the `answer:` of finding 1 | `press.ts`: the scroll listener never releases; `<run> test/held-answers.test.ts test/press.test.ts -t "drag\|scroll"` | holds: both cases failed, on the lines the scroll bar was dragged to and on the kept draw |
| A press on a control stays held where the tab scrolls under it | `trail/rounds/round-1.md`, the `answer:` of finding 1 | `draws.ts`: the condition on `pressed.closest(...)` taken out; `<run> test/held-answers.test.ts -t drag` | holds: the case failed, the pressed control gone at the release |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: what takes the click away is named, read from the code or shown by a probe | `frame/grounding.md` F1 to F4, and `finding-view.ts#showFinding` with `finding-view.ts#takeFindingAnswer` as `e0167137c` holds them | holds: each of the finding's own answers drew the finding again at once and replaced its button, and the run against the old code shows it |
| *Done when* 2: a press on a finding in the tab reaches its button whatever the daemon sends while the mouse button is held, held by a case | `finding-view.ts#takeHeld`, `diff-view.ts#takeHeld`, `line-comments.ts#takeHeld`, `stage-controls.ts#takeAnswer`, `commit-bar.ts#answered`, `new-inspection.ts#takeHeld`, `work-item-view.ts#takeStarted`, `work-item-view.ts#showView`, `form.ts#openLacking`, `removal.ts#takeArchivePlan` and the handlers `started` and `workItemCreated` of `renderer.ts`; `apps/desktop/test/held-answers.test.ts` | holds: the calls of `showView`, `openView`, `opened(` and `showModal` under `apps/desktop/src/renderer` that a message of the daemon reaches go through a hold, or stand where the finding is not in front or draw it only where its answers changed. S1, S2, S6 and S7 press the finding's own button |
| The rule in both editions of `docs/architecture.md`, and the comments the diff rewrites | the paragraph opening "A press in the window outlasts the lists the daemon sends" in both, `draws.ts`, `press.ts` and each changed module | holds: both editions say one thing, and the code does it |
| The release note | `changelog.md` against `view/hand-git.ts#indexControlSays`, `view/records.ts`, `draws.ts` and the issue | holds: each label it quotes is the window's, and each sentence is what the code does |

## Notes

No note.

```aicd
target: 9d032b18d13f465d6d3caae2f7452c3ec6dc86c7 against e0167137cf4c2fc7f0cdcd2a53979bc04e2efeb9
Verdict: cleared
```
