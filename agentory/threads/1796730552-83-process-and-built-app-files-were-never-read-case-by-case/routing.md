# Routing: 1796730552-83-process-and-built-app-files-were-never-read-case-by-case

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1043-83-process-and-built-app-files-were-never-read-case-by-case |

Answered 2026-12-08 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08, when #1020 was cut into issues of their own: "그게아니라 단위가 크니까 이슈를 두개로 분리해서 핸들링해안하는게아니냐는소리였는데", after the release's opening request "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, and "모두 Opus (Recommended)" for the framers' model.

- **The issue:** #1043, the 83 `process` and built-app files of #1011's work item (5) that #1020's phase 7 did not read case by case, and the `process` cases that need only `logic`. Its pull request carries `Closes #1043` and `Part of #1011` where every *Done when* item is met.
- **Implementation: a crafter**; **Review: the review chain**: it moves cases between files and layers, where a wrong move drops what a case pins.
- **The issue, narrowed on 2026-12-08:** #1043's body, section *The cut of the built-app files (2026-12-08)*, narrows it to the 52 `process` files and the cases that need only `logic`; the 31 built-app files are #1061.
- **Planning: a framer**, on Opus: the class and its cut are design choices the issue leaves open.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** it starts once #1020's work item merged (`174d592f`), beside #1030's phases 1 to 3 and the other of #1043 and #1044. Its frame names the test files it shares with that other work item, and the one that merges second merges the base. `CLAUDE.md` *Work items across sessions and machines* keeps each unit to what one pull request finishes.
- **Branch:** cut from `origin/release/v0.6.0` at `174d592f` on 2026-12-08.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
