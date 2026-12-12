# Closing memo: every new work item waits for its whole setup (#135)

## Not verified

| Item | Who must answer |
|---|---|
| closed The broad gate, which runs the documents' leg, the typecheck where a change holds code, and the test files `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives the last row, after the rounds settle. Phase 1 ran the one test file `node apps/desktop/scripts/tests-reading.mjs` printed for its measurement, and the typecheck. | The whole broad gate at `e14e5ee1` against `374d3fd0`, `node scripts/gate.mjs`, exited 0: 448 test files passed of 456 and 7 skipped, with `test/daemon-work-items-archive-panes.test.ts` failed once and passed in the gate's second run of it alone (8 of 8), a case of #1155 that reads no file of this change. |
| closed The run of `.github/workflows/owlery-inspection.yml` on GitHub's runner at the version 0.7.0 the fix pass of round 1 moves it to: its job `records` clones Owlery at the tag `v0.7.0`, or at the branch `release/v0.7.0` until the tag exists. The fix pass ran `test/records-place-workflow-text.test.ts`, which holds the workflow to the app's version, and no run on GitHub. | The run 48948577656 of the workflow `inspection` on pull request #1200 at `e14e5ee1` concluded `success`; its job `records` passed through its step "the check, at Owlery 0.7.0", which cloned Owlery at the branch `release/v0.7.0` while the tag `v0.7.0` does not exist. |

## Not done

Phases 2 to 6 are not built. Phase 1's bar fails at the load its runs met (`trail/phases/phase-1.md`; `frame/plan.md` *Alternatives considered*, the row of the load the bar is decided at), and `frame/design.md` the row *The bar stops the work* has no later phase built then. Under `frame/questions.md` Q1's option "Against today's creation alone" the bar would hold, and under its option "5 s at a busy machine's load" it is decided again from new runs. Q1 and Q2 stay open for the person.

The work adds no `.worktreeinclude` to the repository, though the measurement shows that one naming `node_modules` and `apps/desktop/node_modules` shortens a creation from a median of 9,031 ms to 3,863 ms with no keeper. Adding it is outside phase 1's Delivers cell and changes how every worktree of the repository is set up, a choice for the person. Each worktree made so keeps 60 files of its install that name the folders of the checkout the copy came from, as `apps/desktop/measurements/ready-worktree.md` *The checks of a moved install* states.
