# Closing memo: every new work item waits for its whole setup (#135)

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate, which runs the documents' leg, the typecheck where a change holds code, and the test files `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives the last row, after the rounds settle. Phase 1 ran the one test file `node apps/desktop/scripts/tests-reading.mjs` printed for its measurement, and the typecheck. | the orchestrator, by `node scripts/gate.mjs`, as `skills/verify/orchestration.md` *The broad gate* states |
| The run of `.github/workflows/owlery-inspection.yml` on GitHub's runner at the version 0.7.0 the fix pass of round 1 moves it to: its job `records` clones Owlery at the tag `v0.7.0`, or at the branch `release/v0.7.0` until the tag exists. The fix pass ran `test/records-place-workflow-text.test.ts`, which holds the workflow to the app's version, and no run on GitHub. | the orchestrator, from the pull request's run of `owlery-inspection`, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |

## Not done

Phases 2 to 6 are not built. Phase 1's bar fails at the load its runs met (`trail/phases/phase-1.md`; `frame/plan.md` *Alternatives considered*, the row of the load the bar is decided at), and `frame/design.md` the row *The bar stops the work* has no later phase built then. Under `frame/questions.md` Q1's option "Against today's creation alone" the bar would hold, and under its option "5 s at a busy machine's load" it is decided again from new runs. Q1 and Q2 stay open for the person.

The work adds no `.worktreeinclude` to the repository, though the measurement shows that one naming `node_modules` and `apps/desktop/node_modules` shortens a creation from a median of 9,031 ms to 3,863 ms with no keeper. Adding it is outside phase 1's Delivers cell and changes how every worktree of the repository is set up, a choice for the person. Each worktree made so keeps 60 files of its install that name the folders of the checkout the copy came from, as `apps/desktop/measurements/ready-worktree.md` *The checks of a moved install* states.
