# Phase 1: 1798314457-the-bounds-hold-the-file-they-name

## What this phase found

**What a later change of the sentence stands on.** `apps/desktop/src/renderer/view/setup-approval.ts` exports `APPROVAL_SAYS`, the one sentence on what an approval covers and what it does not. `ASK_SAYS` of the form holds it word for word as before, and `commandRow` puts it last in the settings' hint, whether the box is ticked or clear. Where the command changed since its approval, it stands after "so it does not run until you approve it again", so that "Your approval is of this text" reads as the approval the person would give, and not as the older one, which is of another text. While the person's own command stands, the hint says what it said.

**Departures from the frame and gaps filled.**

- Gap, read by the proofer: the view `settings` of the screenshot run did not show the sentence. At the dialog's top, the longer hint runs on under the dialog's buttons, and the view `settings-setup` shows the hint of the person's own command, which this phase leaves as it is. `apps/desktop/test/screenshots-ready.ts#readySettings` now scrolls the dialog until the whole hint stands, which moves it by about one line, and the paragraph of `docs/design.md` on the scene says so in both editions. Judged against `docs/design.md` *A pull request that changes the window carries its screenshots*, which asks for a shot of each view the change draws otherwise.
- The *Verified by* cell has the work item commit the shots of the views of a repository's settings, and *Overlap with the release* names `settings-setup`. The work item commits those of `settings` alone, dark and light, since nothing that `settings-setup` draws changed. Judged against the same section.
- The coordinates of `frame/design.md` *Scope* item 1 and of R2 stand on the tree after the merge of the base.

**The phase's runs**, from `apps/desktop` unless said. `pnpm run typecheck`. `node scripts/test-in-electron.mjs <files>` over the files of no built app that `node apps/desktop/scripts/tests-reading.mjs` lists for the changed paths, with `test/idle-patterns.test.ts`, `test/ready-worktree-approval.test.ts`, `test/setup-command.test.ts` and `test/screenshot-command.test.ts`, which name a changed file or the view. `node scripts/test-in-electron.mjs test/setup-approval-window.test.ts`, whose case "takes the approval back and gives it in the repository's settings" is the run on the real path. `pnpm --filter @owlery/desktop run screenshots`. `pnpm run test:app`, once, since `docs/testing.md` *The runs of a work item* has a phase that changes what the built app is built from run it. From the top, `node scripts/documents-check.mjs`.

**Each changed case was seen red by a break of what it holds.** `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the phase's scratch directory. The first call breaks `apps/desktop/src/renderer/view/setup-approval.ts#commandRow` and `#ASK_SAYS`: the sentence gone from the hint, gone where the command changed, gone from the form, the change's own sentence gone, and the sentence gone where the box is ticked:

```
agentic mutate src/renderer/view/setup-approval.ts --replace '[CHANGED_SAYS] : []), APPROVAL_SAYS]' '[CHANGED_SAYS] : [])]' --replace 'APPROVAL_SAYS].join(" ")' '...(changed ? [] : [APPROVAL_SAYS])].join(" ")' --replace 'its text changes. ${APPROVAL_SAYS} With' 'its text changes. With' --replace 'changed ? [CHANGED_SAYS] : []' 'changed ? [] : []' --replace '[COMMAND_SAYS, ...(changed ? [CHANGED_SAYS] : []), APPROVAL_SAYS]' '[COMMAND_SAYS, ...(changed ? [CHANGED_SAYS] : []), ...(setupApproved === command ? [] : [APPROVAL_SAYS])]' --timeout 3600 --tests "<launcher> test/view-setup-approval.test.ts --bail 1" --out <out>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (11.6s)
```

The second breaks the draw of the hint in the dialog, `apps/desktop/src/renderer/repository-dialogs.ts#showSettingsCommand`, which no narrower layer runs. The case "takes the approval back and gives it in the repository's settings" of `apps/desktop/test/setup-approval-window.test.ts` failed at its first wait for the sentence:

```
OWLERY_BACKGROUND=1 agentic mutate src/renderer/repository-dialogs.ts --replace 'byId("settings-command-says").textContent = row.says;' 'byId("settings-command-says").textContent = "";' --timeout 3600 --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (73.9s)
```

Cases that drive another program:

- `apps/desktop/test/setup-approval-window.test.ts` "takes the approval back and gives it in the repository's settings": the reads of the sentence (156, 162) stand on the settings opened and the plan drawn, shown reached by `openSettings`' wait, by `says(SHOWN, …)` (155, 161) and by the reads' own waits; each press of the box and of "Save" (157, 158, 163, 165, 168, 169) stands on the box drawn as the wait before it has it (155, 161, 167); each opening stands on the dialog closed, shown reached by `closed` (159, 170); the press of "Run setup again" (173) stands on the work item's view, shown reached by the wait at 172; the read of the worktree's file (174) waits for the line itself
- `apps/desktop/test/screenshots-ready.ts` `readySettings`, which the run of `apps/desktop/test/screenshots.test.ts` acts through: the scroll (52) stands on the plan's answer and the command's part drawn, shown reached by the wait at 51; the shot after it is taken through the run's `takenAtRest`, which waits for the page to rest
- none in `apps/desktop/test/view-setup-approval.test.ts`: units of the window's words, with no program
