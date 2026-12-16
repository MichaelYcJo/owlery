# Decisions and questions: 1797416745-test-probe-for-72-s-real-path-run-a-case

Each `iadd` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.

```iadd
question: 1
asks: How `check` fails on a pull request into the release branch
grounds: The issue asks for a case in `apps/desktop/test/` that makes `check` fail on the pull request into `release/v0.9.0`. Since issue #1334, `check` runs no test file on a pull request into a release branch, so it succeeds whatever the case asserts (`frame/design.md` *Grounding* G1). Which do you want?
by: framer
asked: batch
option: `case as asked` the work adds the case alone, as the frame is written. `check` succeeds on the pull request into `release/v0.9.0`, so #72's run reaches no failed check there, unless you retarget the pull request to `main` on GitHub, where `unit` runs the case and fails, at the cost of a pull request listing every commit of the release not yet in `main` and of a wait for GitHub's macOS runners.
option: `documents-leg refusal too` the work also makes `scripts/documents-check.mjs` fail where `GITHUB_ACTIONS` is set. The job `changes` runs it on every pull request, so `check` fails on the pull request into `release/v0.9.0`, and the local broad gate, which runs the same leg without the variable, passes. It changes a script of the broad gate and of `check` in a pull request that is not to merge, and the fix pass of #72's run has to take that refusal out.
default: `case as asked`
state: answered
answer: documents-leg refusal too
```
