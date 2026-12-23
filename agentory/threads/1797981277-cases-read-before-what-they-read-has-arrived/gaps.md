# Closing memo: 1797981277-cases-read-before-what-they-read-has-arrived

## Not verified

| Item | Who must answer |
|---|---|
| closed The suite, the repository-wide lint and the typecheck over the tree | recorded in `trail/gate.md`: the run at `d43a39aef` passed, one file on its second run |

## Not done

- The other fixed waits of the suite that #1479 lists are a work item of their own (`frame/plan.md` *Alternatives considered*).
- Output that a pane's background process prints more than 200 ms after the pane's own process has ended is out of scope (`frame/design.md` *Scope*). No issue asks for it, and no case reads it.
- The count of hosted `unit` jobs that pass `apps/desktop/test/chain-command-stages.test.ts`, the third *Done when* item of #1757: the orchestrator keeps it on the issue, which stays open for it. It stood at two in a row on 2026-12-23, in jobs 156826482431 and 157540767798.
