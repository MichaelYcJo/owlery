# Routing: 1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1030-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved |

Answered 2026-12-08 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08: "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, "오케스트레이터가 함" for the release's close, and "모두 Opus (Recommended)" for the framers' model. Later the same day, asked what could run beside #1020's phase 5: "이거끝날동안 병렬로할수있는건없는거고?"

- **The issues:** #1011's work item (6), the gate and the load, with the measured whole run before and after into `apps/desktop/measurements/suite-times.md`, and #1030, what sets the suite's wall time, which its body asks to run with item (6). Item (6) is #1011's last open item, so its pull request carries `Closes #1011` and `Closes #1030` where every *Done when* item of both is met.
- **The issues, narrowed on 2026-12-08:** #1030's body, section *The cut into issues (2026-12-08)*, narrows it to what sets the wall time, and this work item's pull request carries `Closes #1030` and `Part of #1011`; the slowest files' setup, the dead cases and the measured runs before and after go to #1045, which closes #1011. #1020 holds one work item, and what it leaves goes to #1043 and #1044. The owner: "단위가 크니까 이슈를 두개로 분리해서 핸들링해야하는게아니냐". Where this item's earlier lines say `Closes #1011`, a second work item, phases 4 and 5, or #1020's first work item, they read as `Part of #1011`, #1045, phases 4 to 6 of #1045, and #1020's work item.
- **Planning: a framer**, on Opus: where the whole run stands and what sets the wall time are design choices both issues leave open.
- **Implementation: a crafter**; **Review: the review chain**: it changes where the suite runs and in what order, which every work item's gate reads.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** framed now, beside #1020's phase 5, as `CLAUDE.md` *Work items across sessions and machines* lets a frame start before the work it stands on merges; it reads #1020's and #1026's branches with `git show origin/<branch>:<path>`. Its build was to follow #1020's two work items and #1026, by the owner's order above. The owner moved it on 2026-12-08, asked whether phases 1 to 3, which change the suite's harness and not its cases, start once #1020's first work item merges, beside #1020's second work item and before #1026, with phases 4 and 5 kept after both: "그렇게하자". The framer takes no timed run of the suite while #1020's phase 5 measures, since that phase's decision stands on its figures.
- **Branch:** cut from `origin/release/v0.6.0` at `fdd48cd3` on 2026-12-08.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
