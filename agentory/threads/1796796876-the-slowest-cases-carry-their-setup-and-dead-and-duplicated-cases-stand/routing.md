# Routing: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1045-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand |

Answered 2026-12-09 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08: "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." On 2026-12-08 the owner split #1030 in two, which made this issue: "그게아니라 단위가 크니까 이슈를 두개로 분리해서 핸들링해안하는게아니냐는소리였는데". On 2026-12-09, told that #1045 remains after #1142 and that its frame could start now, the owner said: "진행해". The release's opening batch of 2026-12-08 was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, and "모두 Opus (Recommended)" for the framers' model; on 2026-12-08 the owner also said to cut work with many phases into parts merged one by one.

- **The issue:** #1045, the slowest files' setup moved out of their cases, the dead, useless and duplicated cases removed or merged with their grounds, and a measured whole run before and after; it closes #1011. Its pull request carries `Closes #1045` where every *Done when* item is met.
- **Planning: a framer**, on Opus: which cases carry setup and which are dead or duplicated is read case by case, and the work may cut into parts.
- **Implementation: a crafter**; **Review: the review chain**: it changes test files across the suite.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** framed now, as `CLAUDE.md` *Work items across sessions and machines* lets a frame start before the work it stands on merges, reading open branches with `git show`. Its build waits for the release's parts that change the same test files: #1054, #1056, #1058 and #1060 of #1044's cut, and #1141 and #1142 of #1026's.
- **Branch:** cut from `origin/release/v0.6.0` at `a2777acb` on 2026-12-09.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
