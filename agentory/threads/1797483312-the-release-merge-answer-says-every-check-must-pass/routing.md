# Routing: 1797483312-the-release-merge-answer-says-every-check-must-pass

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1395-the-release-merge-answer-says-every-check-must-pass |

Answered 2026-12-17 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the work, in this session on 2026-12-17: "다음 마일스톤 진행하자". The opening batch put question 1 and question 3 to the owner the same day, and the owner answered question 1 with `agentic` and question 3 with "release 브랜치에 머지" (merge into the release branch).

- **The issue:** #1395: a release's merge answer says every check must pass, though a skipped check lets the merge go.
- **Planning: a framer**, on Opus: the issue leaves open how an answer stored with the old words keeps reading as Owlery's merge, which differs in what an open release does at its close.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes a stored answer's reading and the words a person reads.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the owner's answers above.
- **Order:** track 1 of the milestone; it merges after #1383, which carries the version move.
- **Branch:** cut from `origin/release/v0.10.1` at `59a1f079e` on 2026-12-17.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
