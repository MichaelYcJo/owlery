# Implementation Plan: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The conditions stand in `docs/roadmap.md` beside the tests, and `CLAUDE.md` links them | A session reads `CLAUDE.md` alone and files by habit | chosen: the tests' home is that section, and the bullet says that filing depends on it |
| The conditions hold for tests 6 and 7 alone | A defect that must go is held back | chosen: test 5 takes such a defect before the conditions are read |
| A `should` that is put off and meets no condition is closed `deferred the orchestrator's report` | The report is lost, and the finding stands in its round record until the settle removes the records | chosen: the owner asked for the conditions to reach findings, and `rejected` would say that the finding does not hold |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | An idea or a minor defect becomes an issue only where it was met, where the code shows its cost, or where the owner asks, and the rest is a line of the report, a review's finding that is put off among them. *Scope* items 1 to 3; R1 | `node scripts/documents-check.mjs`; the search of R1; the proofer's reading of S1 to S8 in the tree. The first framed work item after the merge applies the rule, and its orchestrator takes that reading | 7b85f9cba |

## Overlap with the release

Neither the request nor the issue names another work item, and `gh pr list --state open` of 2026-12-24 showed one pull request, #1925, which changes no file of this work.

## Operational impact

None: no code, no configuration and no format changes.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `feat:` | A session meets a new condition before it files an issue, and text a session acts on is behaviour | the plugin's `skills/commit-pr-convention/SKILL.md` *Commit messages* |
| 2026-12-24 | Which form `frame/design.md` `## Rule changes` takes: the items the pull request check of this repository reads | The check under `pr-check/` refused the table the plugin's newer release gives, and #1148 holds that the two part | `docs/roadmap.md` *Releases and the tracker*, `pr-check/lib/items.py` |
