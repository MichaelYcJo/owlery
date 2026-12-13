# Routing: 1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1207-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs |

Answered 2026-12-13 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work: on 2026-12-12, "다음 마일스톤 정리해서 세팅해서진행ㄴ살까", with the release's opening batch answered "agentic (Recommended)" and "오케스트레이터가 함 (Recommended)"; and on 2026-12-13, to the question whether #1207 joins release 0.7.0, "Add to 0.7.0 (Recommended)".

- **The issue:** #1207: at the app's window size the strip of a work item's tabs is narrower than its tabs and draws no scroll bar, so a pane's tab stands out of sight once a place's tab is in front, wholly so since #180's Files tab. Its pull request carries `Closes #1207` where every *Done when* item is met.
- **Planning: a framer**, on Opus: the strip's layout is a choice among ways a person reaches every tab, which the frame weighs against the tools a person uses every day.
- **Implementation: a crafter**; **Review: the review chain**.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Branch:** cut from `origin/release/v0.7.0` at `c1dc81e7` on 2026-12-13, which holds #180 and #1083.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.58.0.
