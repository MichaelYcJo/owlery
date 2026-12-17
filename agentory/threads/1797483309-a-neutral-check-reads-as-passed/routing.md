# Routing: 1797483309-a-neutral-check-reads-as-passed

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1383-a-neutral-check-reads-as-passed |

Answered 2026-12-17 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the work, in this session on 2026-12-17: "다음 마일스톤 진행하자". The opening batch put question 1 and question 3 to the owner the same day, and the owner answered question 1 with `agentic` and question 3 with "release 브랜치에 머지" (merge into the release branch).

- **The issue:** #1383: the view reads a check that concluded neutral as passed, so a hotfix branch's inspection that judged nothing says "Passed".
- **Planning: a framer**, on Opus: the issue names the state but leaves open how the view words it and how the merge and the pull request's one result keep reading it, which differ in what a person sees.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon stores and the window shows.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the owner's answers above.
- **Version move:** this work item carries the move to 0.10.1 and the inspection workflow's pin to v0.10.1, as the milestone `release: 0.10.1` states for the release's first pull request; no plan orders it after another item, and it merges before every other item of the release.
- **Order:** track 1 of the milestone.
- **Branch:** cut from `origin/release/v0.10.1` at `59a1f079e` on 2026-12-17.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.61.1.
