# Closing memo: 1797573833-usage-panel-and-korean-input-failed-under-load

## Not verified

| Item | Who must answer |
|---|---|
| Whether `apps/desktop/test/running-case.test.ts`'s failure in phase 1's first whole run of the built-app layer, at `3889ce0bb`, comes from this work. The work adds `press` to the calls its case A21 makes. The failing assertion was the window's note, which read `window: [null,null]` where `window: [true,[]]` was expected, so the page had lost what the ended case's first call set. The file passed in the second whole run at the same commit, twice alone and once slowed. No run showed what cleared the page. | The orchestrator's broad gate, which runs every file at the work item's first gate and runs a failed file again (`skills/verify/orchestration.md` *The broad gate*; `docs/testing.md` *The runs of a work item*). |

## Not done

`apps/desktop/test/draft-releases-view.test.ts` failed one case in phase 1's first whole run of the built-app layer, at `3889ce0bb`: `the key Enter of #inbox-lines button.draft[...] was not sent in 30 s: the keyboard is on body`. It passed in the second whole run at the same commit and twice alone. The case presses with `BuiltApp#key`, which this work does not change, so phase 1 did not chase it. It is named in the hand-back for the orchestrator to weigh as a follow-up.
