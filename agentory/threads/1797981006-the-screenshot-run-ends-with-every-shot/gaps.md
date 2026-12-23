# Closing memo: 1797981006-the-screenshot-run-ends-with-every-shot

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the finished change | the broad run: the orchestrator, once the rounds end |

## Not done

The window's defect behind the failed run of phase 1 is not repaired. The dialog "Open a release" draws the daemon's answers to its own requests at once, also while the mouse's button is down, so a press that such an answer meets gets no click (`apps/desktop/src/renderer/release-dialog.ts#takeRelease`). `frame/design.md` *Scope* leaves the window out, and the repair needs a decision about the window's other dialogs that draw their own answers, which nobody has listed. The screenshot run no longer presses before both answers have come. `trail/phases/phase-1.md` holds the probe that showed the defect.
