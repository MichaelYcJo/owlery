# Grounding: 1797936494-a-window-case-reads-before-the-window-has-settled

## Facts

- Read at `0aeade92a`: `apps/desktop/test/gate-line-view.test.ts` waits for the line's `failed` and then reads `#inspection-says` once.
- Read: `apps/desktop/test/inspection-sheet-view.test.ts` records whether the pin was drawn while the button was down, and checks that record only after it waited for the view. So the failed run does not say whether the sidebar was drawn under the press.
- Read: `apps/desktop/test/daemon-open-pull-request.test.ts` reads `stood.c.workItem(a.id)` once after the daemon stands.
- Reported by #1800 and #1816, not run again: the failures stood at 1-minute loads between 7.7 and 33 on 12 cores.
- What produces the load stands outside these cases. What produces each failure is what the probe of the phase names, before anything is changed.
