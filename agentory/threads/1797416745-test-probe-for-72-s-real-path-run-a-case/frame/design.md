# Design: a probe for #72's real-path run, which fails only where `GITHUB_ACTIONS` is set

## Grounding

The tree as read at `22f3c281cd8b752f62a75da9c2589873a87a1844`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | The new test file opens with a layer line. It names `logic`, the lightest layer, since its one case reads its own process's environment and starts nothing (*Scope* item 1). |
| `docs/testing.md` *`check` on GitHub* | `check` runs the suite only on a pull request into `main`. On a pull request into a release branch, `unit` and `app` are skipped and `check` succeeds (issue #1334). This is why the issue's result *`check` fails on the pull request* does not follow from the case alone (G1, `frame/questions.md` Q1). |
| `docs/testing.md` *`check` on GitHub*, the rule that opens **A case holds on GitHub's runner as it holds on the owner's Mac** | The case breaks this rule on purpose, because the issue asks for a probe that is not to merge. The pull request is closed unmerged, so the base never holds the case. This work changes no rule (`## Rule changes`). |

- **G1, `executed` and `read`: on a pull request into `release/v0.9.0`, `check` succeeds whatever a test file asserts.** `.github/workflows/check.yml` (read) runs `unit` and `app` only where `github.base_ref == 'main'`. Its job `check` succeeds on `success suite release skipped skipped`. `git merge-base --is-ancestor origin/release/v0.9.0 HEAD` exited 0, and `git diff --quiet origin/release/v0.9.0 HEAD -- .github/workflows/check.yml` exited 0, so the base and the head hold the same workflow (executed). The `case` statement of the job `check`, run in `sh` with the word `success suite release skipped skipped`, printed the release branch's line and exited 0; with `success suite main failure success` it exited 1 (executed). The other workflow a pull request into the release branch starts, `.github/workflows/owlery-inspection.yml`, runs the pull request check of the records alone and no test file (read).
- **G2, `read`: the suite's launcher passes the variable to the case.** `apps/desktop/scripts/test-in-electron.mjs` starts vitest with the environment it was itself started with, so a case sees `GITHUB_ACTIONS` where the run that started the launcher has it set. On GitHub's runner the variable is set to `true`.
- **G3, `executed`: no case of the tree holds what this work adds.** `git grep -n 'GITHUB_ACTIONS' -- . ':(exclude)agentory/threads/'` printed readers in `apps/desktop/scripts/test-times.mjs`, `scripts/file-sizes-notice.mjs` and `pr-check/lib/console.py`, and cases in `apps/desktop/test/file-sizes-notice.test.ts` and `apps/desktop/test/test-times.test.ts` that set the variable for the code they call. No case fails on the variable of its own run.
- **G4, `executed` and `unverified`: the local broad gate runs without the variable.** `env | grep -c '^GITHUB_'` printed `0` in this framer's session (executed). That the owner's Mac runs the broad gate without `GITHUB_ACTIONS` is `unverified`. The broad gate's first run answers it, since a first gate runs every test file (`docs/testing.md` *The runs of a work item*).
- **G5, `executed` and `read`: the documents' leg runs on every pull request, and a failure of it fails `check` on a pull request into a release branch.** The job `changes` of `.github/workflows/check.yml` runs the step `the documents' leg`, `node scripts/documents-check.mjs`, with no condition on the base (read). The job `check` reads `needs.changes.result` first in the word its `case` statement matches (read). That `case` statement, copied from the workflow into a scratch file and run in `sh` with `BASE=release/v0.9.0`, exited 1 with `CHANGES=failure` under the decision `suite` and under the decision `documents`, and exited 0 with `CHANGES=success DECISION=suite` (executed, after round 1). `scripts/gate.mjs` imports `runDocumentsCheck` from `scripts/documents-check.mjs` and runs it, so the broad gate runs the same leg (read). `git diff --quiet 22f3c281c HEAD -- .github scripts/gate.mjs` exited 0, so the workflow and the gate read here are those the build ran under (executed).

## Scope

In:

1. One new test file, `apps/desktop/test/github-runner-probe.test.ts`, the module of this work's one subject. Its first line is `// layer: logic`. It holds one case, which passes where `GITHUB_ACTIONS` is not defined in the case's process environment and fails where it is defined, whatever its value. The rows *No variable*, *GitHub's runner* and *Another value* of *User scenarios & acceptance* hold it, and its failure states H1.
2. A refusal in the documents' leg, `scripts/documents-check.mjs`, for the probe's commits alone. From the phase commit `f481cc9f8` until the fix pass commit `74199ea87`, a run of the leg whose environment defined `GITHUB_ACTIONS`, whatever its value, failed with exit 1, and its line stated H2. The person chose it in answer to `frame/questions.md` Q1. By G1 a test file cannot fail `check` on the pull request into `release/v0.9.0`, and by G5 this refusal did. The refusal stood in the leg itself, so the step of the job `changes` and `node scripts/gate.mjs` both refused under the variable. The fix pass that the failed `check` was handed to took the refusal and its case out at `74199ea87`. At the end of the work, `scripts/documents-check.mjs` and `apps/desktop/test/documents-check.test.ts` hold their text at the base, and the leg reads the documents alone under any environment. The rows *The documents' leg, no variable*, *The documents' leg under the variable* and *The pull request into the release branch* of *User scenarios & acceptance* hold it.

Out:

- The other test files that start `scripts/gate.mjs` with their run's own environment, `apps/desktop/test/repository-gate.test.ts` among them. Under `GITHUB_ACTIONS` they met the refusal of *Scope* item 2 only at the probe's commits. No job of `check` runs the suite on a pull request into a release branch (G1), and at the end of the work the leg holds no refusal, so the work leaves them as they stand.
- The way back after `check` fails: the fix pass, the second gate and the inspection. The issue's run takes those as stages of the chain, after this build.
- Closing the pull request, deleting its branch and closing issue #1365. The issue gives these to a person.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| No variable | Given a run whose environment does not define `GITHUB_ACTIONS`, such as the broad gate on the owner's Mac, when the launcher runs the file, then the case passes. | `node scripts/test-in-electron.mjs test/github-runner-probe.test.ts` in `apps/desktop`, run without the variable; the broad gate's first run |
| GitHub's runner | Given a run whose environment holds `GITHUB_ACTIONS=true`, as GitHub's runner sets it, when the launcher runs the file, then the case fails and its failure states H1. | the same command with `GITHUB_ACTIONS=true` before it, its failure line read for H1 |
| Another value | Given a run whose environment defines `GITHUB_ACTIONS` with a value other than `true`, the empty string among them, when the launcher runs the file, then the case fails as on GitHub's runner. | the same command with `GITHUB_ACTIONS=` before it |
| The documents' leg, no variable | Given a run whose environment does not define `GITHUB_ACTIONS`, when the leg runs at the repository's top, then it reads the documents as before and exits 0 where each document has its Korean twin. | `node scripts/documents-check.mjs` at the repository's top, run without the variable; the cases of the leg run without the variable; the broad gate's first run |
| The documents' leg under the variable | Given a run whose environment defines `GITHUB_ACTIONS`, as `true` or as the empty string, when the leg runs at the end of the work, then it reads the documents as it does without the variable and exits 0 where each document has its Korean twin. At the probe's commits, from `f481cc9f8` until `74199ea87`, it exited 1 and its line stated H2. | at the work's head, `GITHUB_ACTIONS=true node scripts/documents-check.mjs` and `GITHUB_ACTIONS= node scripts/documents-check.mjs` at the repository's top, and the cases of the leg run with `GITHUB_ACTIONS=true`; at `f481cc9f8`, the leg's case for each of the two values (`trail/phases/phase-1.md`) |
| The pull request into the release branch | Given the work item's pull request into `release/v0.9.0`, when `check` runs on GitHub's runner at a head that holds `f481cc9f8` and not `74199ea87`, then the step `the documents' leg` of the job `changes` fails with the line of H2, and `check` fails (G5). At a head that holds `74199ea87`, that step passes and `check` succeeds (G1). | the person's reading of `check` in #72's run, at each of the two heads (`gaps.md` *Not verified*) |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | Where the case fails, its failure message names the variable `GITHUB_ACTIONS` and the value the case read, so the failed run's log names what the case read. | The person reading the failed run in #72's run, and the crafter of the fix pass that the failed check is handed back to |
| H2 | At the probe's commits, from `f481cc9f8` until `74199ea87`, where the documents' leg refused a run under the variable, it printed one line that named the variable `GITHUB_ACTIONS` and the value it read, and exited 1. At the end of the work the leg prints no such line. | The person reading the failed step of `changes` in #72's run, and the crafter of the fix pass that took the refusal out |

## Rule changes

- nothing
  why: the work adds a probe that is not to merge, one test file, and changes no rule of the policy root. The refusal in the documents' leg that the probe added at `f481cc9f8` was taken out at `74199ea87`.

## Removes

- nothing
  why: at its end the work adds one test file and removes nothing. The documents' leg's refusal under `GITHUB_ACTIONS` was a mechanism nothing else could make good for, because by G1 no other step fails `check` on the pull request into the release branch. The probe added it and its case at `f481cc9f8`, and the fix pass took both out at `74199ea87`. The fix pass kept the test file, with its grounds in `gaps.md` *Not done*.

Framed 2026-12-16 by framer, before the build.
Reframed 2026-12-16 by framer, after round 1.
Reframed 2026-12-16 by framer, after round 2.
