# Closing memo: 1796129245-a-pull-request-opens-without-its-shots-links

## Not verified

| Item | Who must answer |
|---|---|
| the broad gate, `node scripts/gate.mjs`: the whole suite, the lint and the typecheck over the work item's tree | the orchestrator, at its broad run after the review rounds settle (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, AgenticSeal 0.45.0) |

## Not done

A change to a module under `pr-check/lib/` alone lists no test file. From the repository's top at `ff2d0377`, `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/shots.py` and `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/fields.py` each printed nothing and exited 0: `SCRIPT_READERS` of `scripts/suite-reads.mjs` keys `chain_check.py` alone, and no import reaches a Python module. Phase 1 changes `chain_check.py` too, so its listing named the check's readers. A later change of `pr-check/lib/shots.py` alone would run none of them before the broad gate. The listing is no part of this work item's frame, so the phase left it; the hand-back names it for the orchestrator to file.
