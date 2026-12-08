# Routing: 1796725970-an-issue-held-work-several-pull-requests-would-merge-in-turn

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | none |
| Implementation | the orchestrator |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/1046-an-issue-held-work-several-pull-requests-would-merge-in-turn |

Answered 2026-12-08 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08, after #1020 and #1030 were cut into issues of their own ("그게아니라 단위가 크니까 이슈를 두개로 분리해서 핸들링해안하는게아니냐는소리였는데"): "이슈만들때 이기준되도록 룰에추가해야하나? 메모리는임시니까..." The release's opening batch of the same day was answered "agentic (Recommended)" for the mode and "오케스트레이터가 merge" for each work item's merge into the release branch.

- **The issue:** #1046, a rule of `docs/roadmap.md` *Releases and the tracker* on how much work one issue holds and when it is cut. Its pull request carries `Closes #1046` where both *Done when* items are met; the second, the daemon's issue, is #1047.
- **Planning: none; Implementation: the orchestrator; Review: straight to the PR**: one rule of a policy document, written in both editions beside the rule on a decision that shapes an open issue, with no code and no case; the inspector reads it against the issue.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Branch:** cut from `origin/release/v0.6.0` at `fdd48cd3` on 2026-12-08.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
