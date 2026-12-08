# Routing: 1796708456-the-case-limit-and-wait-bound-are-numbers-that-looked-right

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1026-the-case-limit-and-wait-bound-are-numbers-that-looked-right |

Answered 2026-12-08 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08: "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, "오케스트레이터가 함" for the release's close, and "모두 Opus (Recommended)" for the framers' model.

- **The issue:** #1026, the suite's case limit, its wait bound and each case limit or timeout the suite sets, framed from what a hang is and standing on a measurement or a state. Its pull request carries `Closes #1026` where every *Done when* item is met.
- **Planning: a framer**, on Opus: the issue asks the work to start from what a hang is before any number is chosen, which is a design choice it leaves open.
- **Implementation: a crafter**; **Review: the review chain**: it changes the limits every case of the suite runs under, where a wrong limit hides a hang or fails a slow run.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** framed now, beside #1020's build, as `CLAUDE.md` *Work items across sessions and machines* lets a frame start before the work it stands on merges. Its build follows #1020 by the owner's order above; #1020's `frame/questions.md` Q1 asks whether it also waits for #1020's second work item, and until the owner answers it does.
- **Branch:** cut from `origin/release/v0.6.0` at `1d049cea` on 2026-12-08.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
