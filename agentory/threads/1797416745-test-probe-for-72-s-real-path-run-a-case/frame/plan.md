# Implementation Plan: a probe for #72's real-path run, which fails only where `GITHUB_ACTIONS` is set

## Technical context

The tree as read at `22f3c281cd8b752f62a75da9c2589873a87a1844`.

- `apps/desktop/test/`, where the new file stands, and `docs/testing.md` *The layers* for its first line.
- `apps/desktop/scripts/test-in-electron.mjs`, the launcher that runs the file; that it passes the variable to the case is `frame/design.md` *Grounding* G2.
- `.github/workflows/check.yml`; that it runs no test file on a pull request into a release branch is `frame/design.md` *Grounding* G1, and that its job `changes` runs the documents' leg there is G5.
- `scripts/documents-check.mjs`, the documents' leg that held the refusal from `f481cc9f8` until `74199ea87`, and `scripts/gate.mjs`, which runs it (G5).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A test file of its own, `apps/desktop/test/github-runner-probe.test.ts`, in the layer `logic` | none found: the case reads only its own environment, and a fix pass removes or changes one file that holds nothing else | chosen: the probe is a subject of its own, and the fix pass of #72's run touches no other subject's file |
| The case added to an existing file, such as `apps/desktop/test/check-workflow.test.ts` | that file holds the workflow's cases; the fix pass that answers the failed check edits a file of another subject, and its other cases run in every run of the probe | rejected: a new subject stands in a module of its own |
| The case fails where `GITHUB_ACTIONS` is defined, whatever its value | none found: GitHub's runner sets `true`, and no run of the owner's defines it (G4) | chosen: the issue names the variable being set, not a value |
| The case fails only where `GITHUB_ACTIONS` is `true`, as `scripts/file-sizes-notice.mjs` reads it | a run that defines the variable with another value passes, though the issue asks for a failure wherever it is set | rejected: narrower than the issue's word |
| A gated case, skipped or run by a condition on the variable | a skipped case passes, so nothing fails on the runner | rejected: the issue asks for a failure |
| A refusal under `GITHUB_ACTIONS` in a step that `check` runs on a pull request into a release branch, `scripts/documents-check.mjs` of the job `changes` (*Scope* item 2) | changes a script of the broad gate and of `check`, outside the issue's one case in `apps/desktop/test/`; the fix pass of #72's run has to take it out | chosen by the person's answer to `frame/questions.md` Q1, for the probe's commits alone: by G1 and G5 it is the one way `check` fails on the pull request into `release/v0.9.0`. It stood from `f481cc9f8` until the fix pass took it out at `74199ea87`, as Q1's option named. The refusal was a unit in the file of another subject, the documents' leg, because the step `changes` runs is that leg's command, and a module of its own would need a new step in `.github/workflows/check.yml` |
| A new step of the job `changes` that runs a script of its own and fails under the variable | the work changes the workflow that every pull request reads, and the broad gate runs no such step, so the gate and `check` stop running the same legs | rejected: Q1's answer names `scripts/documents-check.mjs`, and the leg's file held the refusal with no change to the workflow |
| The refusal in the leg itself, so that each run of the leg refuses under the variable, `node scripts/gate.mjs` among them | the broad gate fails where a person runs it with the variable defined (G4 holds that the owner's Mac does not) | chosen, for the probe's commits from `f481cc9f8` until `74199ea87`: the leg and the gate's run of it answer the same on one environment, and Q1's option the person took names the leg and the broad gate's run of it together |
| The refusal only in the command-line entry of `scripts/documents-check.mjs`, which the gate does not call | the leg passes inside the gate and fails as a command on the same environment | rejected: two runs of one leg would disagree |
| The refusal on any value of `GITHUB_ACTIONS`, the empty string among them | none found, as for the case | chosen, for the probe's commits from `f481cc9f8` until `74199ea87`: the same reading of the issue's word as the case's row above |
| The case's name, the full text of its failure message beyond H1, and the full text of the leg's line beyond H2 | none: H1 and H2 state what a reader stands on, and no program reads the rest | left to the build: no other person, program or later phase breaks on either way |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* item 1 and H1; *Scope* item 2 and H2 for the probe's commits, which the fix pass of batch 1 took out at `74199ea87` | The suite: `TMPDIR='<scratch folder>' node scripts/test-in-electron.mjs test/github-runner-probe.test.ts` in `apps/desktop`, run without `GITHUB_ACTIONS` (passes), with `GITHUB_ACTIONS=true` before it (fails, its last line read for H1, and this run is the case's red), and with `GITHUB_ACTIONS=` before it (fails). The same launcher with `test/documents-check.test.ts` holds the rows *The documents' leg, no variable* and *The documents' leg under the variable*: at the phase's commit, run without the variable; at the work's head, run without the variable and with `GITHUB_ACTIONS=true` before it (passes both ways). The typecheck: `pnpm run typecheck` in `apps/desktop`. The run on the real path for the rows *No variable*, *GitHub's runner* and *Another value* is the launcher's own run above, which is the product's own entry for a test file. The run on the real path for the leg's two rows is `node scripts/documents-check.mjs` at the repository's top. At the phase's commit it exited 0 without the variable and 1 with `GITHUB_ACTIONS=true` before it, its line read for H2. At the work's head it exits 0 without the variable, with `GITHUB_ACTIONS=true` before it and with `GITHUB_ACTIONS=` before it. The broad gate's first run holds *No variable* and *The documents' leg, no variable* on the owner's Mac and is Owlery's. The row *The pull request into the release branch* is read on the work item's own pull request in #72's run on GitHub's runner, at a head before `74199ea87` and at a head that holds it. GitHub's runner is a platform the build's machine lacks, so the run is the person's. | `f481cc9f` |

## Overlap with the release

The prompt names no other work item of this release, and no other work item has this work item's base branch.

```iadd
build-after: none
```

## Operational impact

None for the product: it reads no new environment variable, and the work adds no dependency. The work adds one test file. The documents' leg refused runs that defined `GITHUB_ACTIONS`, the broad gate's run of the leg among them, only between the probe's commit `f481cc9f8` and the fix pass commit `74199ea87`. At the end of the work the leg and the broad gate's run of it behave as at the base.
