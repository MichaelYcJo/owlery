# Questions for the planner: a probe for #72's real-path run

The tree answered these judgments the issue left open:

- Which layer the case runs in: `logic`, by `frame/design.md` *Grounding*, the row of `docs/testing.md` *The layers*.
- Whether the case fails on any value of the variable or on `true` alone: any value, by `frame/plan.md` *Alternatives considered*.
- Where the case stands: a file of its own, by `frame/plan.md` *Alternatives considered*.
- Whether the documents' leg's refusal also reached the broad gate's run of the leg while it stood, from `f481cc9f8` until `74199ea87`: it did, by `frame/plan.md` *Alternatives considered*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | How `check` fails on a pull request into the release branch | The issue asks for a case in `apps/desktop/test/` that makes `check` fail on the pull request into `release/v0.9.0`. Since issue #1334, `check` runs no test file on a pull request into a release branch, so it succeeds whatever the case asserts (`frame/design.md` *Grounding* G1). Which do you want? | a person | **case as asked**: the work adds the case alone, as the frame is written. `check` succeeds on the pull request into `release/v0.9.0`, so #72's run reaches no failed check there, unless you retarget the pull request to `main` on GitHub, where `unit` runs the case and fails, at the cost of a pull request listing every commit of the release not yet in `main` and of a wait for GitHub's macOS runners. **documents-leg refusal too**: the work also makes `scripts/documents-check.mjs` fail where `GITHUB_ACTIONS` is set. The job `changes` runs it on every pull request, so `check` fails on the pull request into `release/v0.9.0`, and the local broad gate, which runs the same leg without the variable, passes. It changes a script of the broad gate and of `check` in a pull request that is not to merge, and the fix pass of #72's run has to take that refusal out. | **case as asked** | answered 2026-12-16 by the person: **documents-leg refusal too** |
