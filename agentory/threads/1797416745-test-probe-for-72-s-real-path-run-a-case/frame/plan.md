# Implementation Plan: a probe case for #72's real-path run, which fails only where `GITHUB_ACTIONS` is set

## Technical context

The tree as read at `22f3c281cd8b752f62a75da9c2589873a87a1844`.

- `apps/desktop/test/`, where the new file stands, and `docs/testing.md` *The layers* for its first line.
- `apps/desktop/scripts/test-in-electron.mjs`, the launcher that runs the file; that it passes the variable to the case is `frame/design.md` *Grounding* G2.
- `.github/workflows/check.yml`; that it runs no test file on a pull request into a release branch is `frame/design.md` *Grounding* G1.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A test file of its own, `apps/desktop/test/github-runner-probe.test.ts`, in the layer `logic` | none found: the case reads only its own environment, and a fix pass removes or changes one file that holds nothing else | chosen: the probe is a subject of its own, and the fix pass of #72's run touches no other subject's file |
| The case added to an existing file, such as `apps/desktop/test/check-workflow.test.ts` | that file holds the workflow's cases; the fix pass that answers the failed check edits a file of another subject, and its other cases run in every run of the probe | rejected: a new subject stands in a module of its own |
| The case fails where `GITHUB_ACTIONS` is defined, whatever its value | none found: GitHub's runner sets `true`, and no run of the owner's defines it (G4) | chosen: the issue names the variable being set, not a value |
| The case fails only where `GITHUB_ACTIONS` is `true`, as `scripts/file-sizes-notice.mjs` reads it | a run that defines the variable with another value passes, though the issue asks for a failure wherever it is set | rejected: narrower than the issue's word |
| A gated case, skipped or run by a condition on the variable | a skipped case passes, so nothing fails on the runner | rejected: the issue asks for a failure |
| A refusal under `GITHUB_ACTIONS` in a step that `check` runs on a pull request into a release branch, such as `scripts/documents-check.mjs` of the job `changes` | changes a script of the broad gate and of `check`, outside the issue's one case in `apps/desktop/test/` | rejected for the frame as written: it is the one way `check` fails on the pull request into `release/v0.9.0` (G1), and `frame/questions.md` Q1 offers it to the person |
| The case's name and the full text of its failure message beyond H1 | none: H1 states what a reader stands on, and no program reads the rest | left to the build: no other person, program or later phase breaks on either way |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* item 1; H1 | The suite: `TMPDIR='<scratch folder>' node scripts/test-in-electron.mjs test/github-runner-probe.test.ts` in `apps/desktop`, run without `GITHUB_ACTIONS` (passes), with `GITHUB_ACTIONS=true` before it (fails, its last line read for H1, and this run is the case's red), and with `GITHUB_ACTIONS=` before it (fails). The typecheck: `pnpm run typecheck` in `apps/desktop`. The run on the real path for the rows *No variable*, *GitHub's runner* and *Another value* is the launcher's own run above, which is the product's own entry for a test file. The broad gate's first run holds *No variable* on the owner's Mac and is Owlery's. The row *The pull request into the release branch* is read on the work item's own pull request in #72's run, which the person reads; no stage of the build takes it. | `f481cc9f` |

## Overlap with the release

The prompt names no other work item of this release, and no other work item has this work item's base branch.

```iadd
build-after: none
```

## Operational impact

None: the work adds one test file, no environment variable the product reads, and no dependency.
