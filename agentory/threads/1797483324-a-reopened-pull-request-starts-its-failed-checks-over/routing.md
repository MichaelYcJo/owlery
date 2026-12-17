# Routing: 1797483324-a-reopened-pull-request-starts-its-failed-checks-over

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1346-a-reopened-pull-request-starts-its-failed-checks-over |

Answered 2026-12-17 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the work, in this session on 2026-12-17: "다음 마일스톤 진행하자". The opening batch put question 1 and question 3 to the owner the same day, and the owner answered question 1 with `agentic` and question 3 with "release 브랜치에 머지" (merge into the release branch).

- **The issue:** #1346: a pull request a person reopened started its failed checks over, though its comment events were carried.
- **Planning: a framer**, on Opus: the issue's *Done when* leaves open whether a reopened pull request keeps its failed-check events or starts them over, which differs in what a person sees.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon stores.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the owner's answers above.
- **Order:** track 2 of the milestone; it merges after #1383, which carries the version move, and in the order the track's frames state in *Overlap with the release*.
- **Branch:** cut from `origin/release/v0.10.1` at `59a1f079e` on 2026-12-17.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
