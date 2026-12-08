# Routing: 1796763004-a-question-in-the-middle-of-an-agentic-run-held-every-work-item

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | none |
| Implementation | the orchestrator |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/1070-a-question-in-the-middle-of-an-agentic-run-held-every-work-item |

Answered 2026-12-09 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-09, after a question about #1030's shard count held the run: "에이전틱모드인데왜또 질문하다 홀딩된사태가발생한거지", then "앞으로가아니라 근ㆍ븐적으로 왜발생핬고어떻게개선할지 검수해안하는거아니안?". The release's opening batch of 2026-12-08 was answered "agentic (Recommended)" for the mode and "오케스트레이터가 merge" for each work item's merge.

- **The issue:** #1070, narrowed by its body's section *What the inspection found (2026-12-09)*: one rule of `CLAUDE.md` *Framing and research*, since the rule on mid-run questions already stands in `docs/architecture.md`, and the daemon's issue #1071. Its pull request carries `Closes #1070` where every *Done when* item is met.
- **Planning: none; Implementation: the orchestrator; Review: straight to the PR**: one rule paragraph of `CLAUDE.md`, text alone with no code, which the inspector reads against the issue.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Branch:** cut from `origin/release/v0.6.0` at `545e37ce` on 2026-12-09.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
