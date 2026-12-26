# Implementation Plan: the unit shards stand within their job's limit (#2073)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Four shards, and a rule that reads the job's limit | the five macOS jobs are full, so another run that asks for one waits | chosen: `frame/grounding.md` has the figures, and a release's pull request is the one run of its kind at a time |
| A longer limit | the suite goes on growing under it and a run that hangs holds a runner longer; the release's check already takes over half an hour | rejected: it answers the symptom |
| Run the cancelled job again | the first shard passed at 27 min 43 s in the release before, so the next slow runner cancels it again | rejected: it answers the symptom |
| More than two files at once in a shard | the hosted runner has three cores, and the suite's process and daemon files fail on their waits under more load (#1011) | rejected |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | the suite's layers before the built app run in four shards, and the rule on the count reads the job's limit; *Scope* 1 and 2, R1 | `node scripts/test-in-electron.mjs --project logic test/check-workflow.test.ts test/check-workflow-result.test.ts test/shards.test.ts` in `apps/desktop`, and `node scripts/documents-check.mjs`; the run of `check` on the release's pull request, which the orchestrator reads, bound 60 minutes from the start of its first macOS job, within GitHub's five macOS jobs at once | open |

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
