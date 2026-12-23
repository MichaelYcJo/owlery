# Closing memo: 1797981006-the-screenshot-run-ends-with-every-shot

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide lint and the typecheck over the finished change | recorded in `trail/gate.md`: the broad gate passed at a7241f00b with the typecheck and every test file, and at 4f956d700 and b4b650b17 with the files that read what changed |
| closed Phase 2's shot costs about a third less time than before it, on a calm machine | ran `env OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_THEMES=all pnpm --filter @owlery/desktop run screenshots` at `e436d3f13`: 0.80 s a shot, 154.1 s for Night watch, against 0.97 s and 188 s in the framer's run beside other work: 18 % less, and not a third. `frame/plan.md` *Judgments of the run* says what that changes |

## Not done

The window's defect behind the failed run of phase 1 is not repaired. The dialog "Open a release" draws the daemon's answers to its own requests at once, also while the mouse's button is down, so a press that such an answer meets gets no click (`apps/desktop/src/renderer/release-dialog.ts#takeRelease`). `frame/design.md` *Scope* leaves the window out, and the repair needs a decision about the window's other dialogs that draw their own answers, which nobody has listed. The screenshot run no longer presses before both answers have come. `trail/phases/phase-1.md` holds the probe that showed the defect.
