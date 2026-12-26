# Implementation Plan: the unit shards stand within their job's limit (#2073)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Four shards, and a rule that reads the job's limit | the five macOS jobs are full, so another run that asks for one waits | chosen: `frame/grounding.md` has the figures, and a release's pull request is the one run of its kind at a time |
| A longer limit | the suite goes on growing under it and a run that hangs holds a runner longer; the release's check already takes over half an hour | rejected: it answers the symptom |
| Run the cancelled job again | the first shard passed at 27 min 43 s in the release before, so the next slow runner cancels it again | rejected: it answers the symptom |
| More than two files at once in a shard | `docs/testing.md` chooses the files at once by the machine's cores from measured runs, and a count past them lost cases to their waits (#1011) | rejected |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | the suite's layers before the built app run in four shards, and the rule on the count reads the job's limit; *Scope* 1 and 2, R1 | `node scripts/test-in-electron.mjs --project logic test/check-workflow.test.ts test/shards.test.ts` and `node scripts/test-in-electron.mjs --project process test/check-workflow-result.test.ts` in `apps/desktop`, and `node scripts/documents-check.mjs`; the run of `check` on the release's pull request, which the orchestrator reads, bound 150 minutes from the start of its first macOS job. Its stages are the shards and `app`, up to 30 minutes each, after the attempts in which GitHub places no runner for a job: it cancels such a job after about 15 minutes, `rerun-unstarted.yml` reruns it once the attempt has ended, up to five attempts, and release 0.20.0's run took 125 minutes this way | done |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2071 | none: it changes the window's dialogs, `docs/architecture.md` and `docs/roadmap.md` | either | neither reads what the other writes |

## Operational impact

A pull request into `main` asks for five macOS jobs in place of four, which is every one GitHub runs at once for the repository's plan.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | Which prefix the pull request's title takes: `ci:`. The change touches the workflow and the document that states its rule. | `git diff --stat origin/release/next` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-27 | Can the case that holds the figures equal fail? Yes: with the deal's `--count` left at 3 and the matrix at 4, `apps/desktop/test/check-workflow.test.ts` fails 1 of 9. No case fails with every figure at 3, which is why the work takes a round. | the run of that file in both states | the plugin's `skills/agent-contract/SKILL.md`, rule 15 |
