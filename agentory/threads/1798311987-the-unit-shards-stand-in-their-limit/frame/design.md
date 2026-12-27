# Design: the unit shards stand within their job's limit (#2073)

The tree as read at `060c452a2`.

## Scope

1. **The layers before the built app run in four shards on a pull request into `main`** (S1): the matrix, the deal's `--count` and the fallback's `--shard` of `.github/workflows/check.yml`.
2. **The rule that chooses the count reads the job's limit too** (S2): `docs/testing.md` *`check` on GitHub* and its Korean twin say when a shard near its limit moves the count, and what is left once the five macOS jobs are full.

Out, with why:

- **The limit of 30 minutes stays.** A longer limit answers the symptom: the suite's layers grew past what three shards hold, and a run that hangs would then hold a macOS runner longer.
- **What the suite's files cost** is not this work's. Milestone 10's issues and release 0.23.0's take cases that wait.

### Cases left out

The frame leaves out no case of the issue.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the release's run | Given a pull request into `main` whose change runs the suite, when `check` runs, then `changes` deals the files into four shards and each `unit` job ends within its 30 minutes | the run of `check` on the release's pull request, whose jobs' times the orchestrator reads before it merges |
| S2 the count's figures agree | Given the workflow in the tree, when one of its figures differs or its macOS jobs pass five, then the suite fails | `apps/desktop/test/check-workflow.test.ts`, red with one figure left at 3 |
| S3 no earlier records | Given no earlier run whose records can be read, when the shards run, then vitest gives each shard one of four slices | the same file, which reads the fallback's count |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover: it is one phase, and no message or setting changes.

## Rule changes

| Rule | Document |
|---|---|
| The count of shards also grows where a shard of a release's pull request ran more than 25 of its job's 30 minutes and the five macOS jobs hold one more, and where they do not, the suite's own work is cut | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub*, the paragraph on the deal of the shards |

## Statements of a rewritten fact

### R1 How many shards the layers before the built app run in

*Scope* items 1 and 2 change it.

```
git grep -n -i -E 'three shards|3 shards|of 3$|count=3|/3$|so the count stayed 3|count stays three' -- .github docs CLAUDE.md apps/desktop/measurements apps/desktop/scripts apps/desktop/test scripts
```

| Statement | The build |
|---|---|
| `.github/workflows/check.yml`, "The layers before the built app, in three shards" | rewritten |
| `.github/workflows/check.yml`, the deal's `--count=3`, the matrix, the step's name and the fallback's `/3` | rewritten |
| `docs/testing.md`, "On 2026-12-09 the draft pull request of issue #1030 dealt 3 shards", "so the count stayed 3" | stands: it tells a dated run, and the text after it says what moved the count since |
| `apps/desktop/measurements/suite-times.md`, "the count stays three" | rewritten in the past tense |
| `docs/roadmap.md`, the row of release 0.2.2 | stands: it says what that release brought |
| `apps/desktop/test/shards.test.ts`, "into 3 shards" | stands: a case's own input |

## Removes

- nothing

Framed 2026-12-27 by the orchestrator, before the build.
