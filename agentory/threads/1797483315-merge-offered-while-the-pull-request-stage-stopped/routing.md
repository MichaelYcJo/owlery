# Routing: 1797483315-merge-offered-while-the-pull-request-stage-stopped

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1388-merge-offered-while-the-pull-request-stage-stopped |

Answered 2026-12-17 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the work, in this session on 2026-12-17: "다음 마일스톤 진행하자". The opening batch put question 1 and question 3 to the owner the same day, and the owner answered question 1 with `agentic` and question 3 with "release 브랜치에 머지" (merge into the release branch).

- **The issue:** #1388: the view offers "Merge" while the pull request stage stopped, so a person can merge a pull request whose body does not carry the cleared inspection.
- **Planning: a framer**, on Opus: the issue's *Done when* offers two answers (the view says why the merge waits and offers the retry, or the policy says why "Merge" stays), which differ in what a person can press.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the window offers.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the owner's answers above.
- **Order:** track 1 of the milestone. It stands on #1374, whose retry control stands on `fix/1374-stopped-pull-request-stage-restart` and is not merged on 2026-12-17: the frame reads it with `git show origin/fix/1374-stopped-pull-request-stage-restart:<path>`, and the build merges the base once #1374 has merged.
- **Branch:** cut from `origin/release/v0.10.1` at `59a1f079e` on 2026-12-17.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
