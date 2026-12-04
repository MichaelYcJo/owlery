# Closing memo: terminal-basics reads no keyboard after Cancel on the hosted runner

## Not verified

| Item | Who must answer |
|---|---|
| closed S3, the cause on the runner: a hosted `app` job at phase 1's head that fails the case at a read the trail covers | taken by the orchestrator through draft pull request #821: twenty jobs of run 47254461734 at `a39a319c` passed the case and none failed (attempt 1 job 144778209800; attempt 2 job 144782081849; attempt 3 job 144784480880; attempt 4 job 144788710802; attempt 5 job 144792914134; attempt 6 job 144795326251; attempt 7 job 144796920008; attempt 8 job 144799232880; attempt 9 job 144801553519; attempt 10 job 144803080466; attempt 11 job 144804926626; attempt 12 job 144807164702; attempt 13 job 144809497486; attempt 14 job 144812331866; attempt 15 job 144814280841; attempt 16 job 144816636946; attempt 17 job 144818971178; attempt 18 job 144822997100; attempt 19 job 144825319814; attempt 20 job 144827611398), so no trail names the cause. On 2026-12-04 the `app` job of #545's pull request #803, which had failed the case in three attempts of three, passed it on a rerun at its unchanged head `c58213b4` (run 47246215086). The fold of `frame/plan.md` *Judgments of the run* reads the outcome |
| S2, that the trail changes nothing it records, beyond the file passing with it on the owner's Mac | the proofer, who reads `apps/desktop/test/keyboard-trail.ts` for capture listeners alone, no frame requested and no event dispatched |
| The `document.hasFocus()` field of the report is the page's answer: no run here tells a field written as `true` from it | the proofer, who reads `keyboardReport`; the hosted job's report shows it where the window answers `false` |
| The call that stops an earlier trail at an installation leaves none of its listeners in the page: no report shows it | the proofer, who reads `installKeyboardTrail` |
| Whether the keyboard goes back at the dialog's close on the hosted runner, which the owner's Mac contradicts for cause A (`trail/phases/phase-1.md`) | the hosted trail of a later failed job, under the open issue #653; no job of the twenty failed |

## Not done

Phase 2 is not built: the fold of `frame/plan.md` *Judgments of the run* drops it, and #653 stays open for the cause.
