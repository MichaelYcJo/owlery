# Design: a probe case for #72's real-path run, which fails only where `GITHUB_ACTIONS` is set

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

## Scope

In:

1. One new test file, `apps/desktop/test/github-runner-probe.test.ts`, the module of this work's one subject. Its first line is `// layer: logic`. It holds one case, which passes where `GITHUB_ACTIONS` is not defined in the case's process environment and fails where it is defined, whatever its value. The rows *No variable*, *GitHub's runner* and *Another value* of *User scenarios & acceptance* hold it, and its failure states H1.

Out:

- A change that makes `check` fail on the pull request into `release/v0.9.0`. By G1, a test file cannot do that, because no job of `check` runs the suite there. A failure in a job that does run there needs a change outside `apps/desktop/test/`, which the issue does not ask for. `frame/questions.md` Q1 offers it to the person.
- The way back after `check` fails: the fix pass, the second gate and the inspection. The issue's run takes those as stages of the chain, after this build.
- Closing the pull request, deleting its branch and closing issue #1365. The issue gives these to a person.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| No variable | Given a run whose environment does not define `GITHUB_ACTIONS`, such as the broad gate on the owner's Mac, when the launcher runs the file, then the case passes. | `node scripts/test-in-electron.mjs test/github-runner-probe.test.ts` in `apps/desktop`, run without the variable; the broad gate's first run |
| GitHub's runner | Given a run whose environment holds `GITHUB_ACTIONS=true`, as GitHub's runner sets it, when the launcher runs the file, then the case fails and its failure states H1. | the same command with `GITHUB_ACTIONS=true` before it, its failure line read for H1 |
| Another value | Given a run whose environment defines `GITHUB_ACTIONS` with a value other than `true`, the empty string among them, when the launcher runs the file, then the case fails as on GitHub's runner. | the same command with `GITHUB_ACTIONS=` before it |
| The pull request into the release branch | Given the work item's pull request into `release/v0.9.0`, when `check` runs, then `check` succeeds, because its jobs `unit` and `app` are skipped there (G1). The issue's result that `check` fails is not delivered by this frame as written, and Q1 holds it. | G1; the person's reading of `check` in #72's run |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | Where the case fails, its failure message names the variable `GITHUB_ACTIONS` and the value the case read, so the failed run's log names what the case read. | The person reading the failed run in #72's run, and the crafter of the fix pass that the failed check is handed back to |

## Rule changes

- nothing
  why: the work adds a probe case that is not to merge, and changes no rule of the policy root.

## Removes

- nothing
  why: the work adds one test file and no mechanism; the fix pass of #72's run decides what becomes of it.

Framed 2026-12-16 by framer, before the build.
