# Closing memo: terminal-basics reads no keyboard after Cancel on the hosted runner

## Not verified

| Item | Who must answer |
|---|---|
| closed S3, the cause on the runner: a hosted `app` job at phase 1's head that fails the case at a read the trail covers | taken by the orchestrator through draft pull request #821: twenty jobs of run 47254461734 at `a39a319c` passed the case and none failed (attempt 1 job 144778209800; attempt 2 job 144782081849; attempt 3 job 144784480880; attempt 4 job 144788710802; attempt 5 job 144792914134; attempt 6 job 144795326251; attempt 7 job 144796920008; attempt 8 job 144799232880; attempt 9 job 144801553519; attempt 10 job 144803080466; attempt 11 job 144804926626; attempt 12 job 144807164702; attempt 13 job 144809497486; attempt 14 job 144812331866; attempt 15 job 144814280841; attempt 16 job 144816636946; attempt 17 job 144818971178; attempt 18 job 144822997100; attempt 19 job 144825319814; attempt 20 job 144827611398), so no trail names the cause. On 2026-12-04 the `app` job of #545's pull request #803, which had failed the case in three attempts of three, passed it on a rerun at its unchanged head `c58213b4` (run 47246215086). The fold of `frame/plan.md` *Judgments of the run* reads the outcome |
| closed S2, that the trail changes nothing it records, beyond the file passing with it on the owner's Mac | Round 1 answered it by reading `apps/desktop/test/keyboard-trail.ts`: capture listeners alone, with no frame request, event dispatch or focus move, and a `git grep` for those calls found none (`trail/rounds/round-1.md` *Confirmations*). |
| closed The `document.hasFocus()` field of the report is the page's answer: no run here tells a field written as `true` from it | Round 1 answered it by reading: the report writes the page's own answer (`keyboard-trail.ts:77`). The harness turns focus emulation on (`terminal-pane.ts:83`), so on the hosted runner the field may read `true` even where the window lost focus; the next hosted failure under #653 shows it (`trail/rounds/round-1.md` *Confirmations*). |
| closed The call that stops an earlier trail at an installation leaves none of its listeners in the page: no report shows it | Round 1 answered it by reading: an earlier trail's listeners are removed with the same function objects and the same capture flag (`trail/rounds/round-1.md` *Confirmations*). |
| closed Whether the keyboard goes back at the dialog's close on the hosted runner, which the owner's Mac contradicts for cause A (`trail/phases/phase-1.md`) | the hosted trail of a later failed job, under the open issue #653; no job of the twenty failed. Closed by the settle of release 0.4.0, a measurement nobody has taken, re-homed to #653, which stays open on its first *Done when* line |

## Not done

Phase 2 is not built: the fold of `frame/plan.md` *Judgments of the run* drops it, and #653 stays open for the cause.
