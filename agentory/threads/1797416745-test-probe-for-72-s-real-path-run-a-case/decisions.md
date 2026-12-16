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

```iadd
step: 2
does: Read `check` on the work item's pull request into `release/v0.9.0` and confirm the step `the documents' leg` of the job `changes` failed with the line that names `GITHUB_ACTIONS` and its value.
how: Open the pull request's checks on GitHub once Owlery has opened it, and read the log of `changes`.
grounds: The run is on GitHub's runner, which a role session cannot reach, and `frame/plan.md` *Phases* row 1 gives this row to the person.
by: crafter
state: left
```

```iadd
decision: 3 fold
decided: Finding 1 of round 1 changes the design, so the framer reframes it.
grounds: round-1#1 changes promises of the frame, since the person answered Q1 `documents-leg refusal too` (`decisions.md` question 1) and the build added the refusal in `scripts/documents-check.mjs`, which the frame neither decides nor leaves to the build: *Scope* gains an In item and loses its first Out item, the row *The pull request into the release branch* of *User scenarios & acceptance* turns from `check` succeeds to `check` fails, the `## Removes` row changes, the refusal's row of *Alternatives considered* turns from rejected to `chosen`, the *Phases* row 1 Delivers cell and *Operational impact* change, and `frame/questions.md` Q1 leaves `open`.
by: orchestrator
state: decided
```

```iadd
decision: 4 route
decided: The review rounds are converging after round 2, so the fix pass on its record runs.
grounds: Neither signal holds: round-2#1, the one open finding of round 2, names no earlier finding on a reopens: or recurs: line, so it stands at no chain, and every location: path it names stands in the work item's frame under agentory/threads/1797416745-test-probe-for-72-s-real-path-run-a-case, so it is located in the records alone and counts toward neither signal; round 2 leaves no open finding outside the records, and round-2 confirms round-1#1, whose close held.
by: orchestrator
state: decided
```

```iadd
decision: 5 fold
decided: Finding 1 of round 2 changes the design, so the framer reframes it.
grounds: round-2#1 can only be fixed by rewriting the frame's promises to match the code, since commit 74199ea87 took the refusal out of scripts/documents-check.mjs and the leg now exits 0 under GITHUB_ACTIONS. Parts of the frame that change: Scope In item 2 and Out item 1; the rows "The documents' leg under the variable" and "The pull request into the release branch" of User scenarios & acceptance; handover H2 of Data & interfaces; the why lines of Rule changes and Removes; the three chosen refusal rows of Alternatives considered in frame/plan.md; the Delivers and Verified by cells of Phases row 1, whose Verified by command still expects exit 1; Operational impact; and the answered line at frame/questions.md:8.
by: orchestrator
state: decided
```
