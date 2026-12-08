# Routing: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1020-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0 |

Answered 2026-12-08 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08: "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, "오케스트레이터가 함" for the release's close (the settle, the merge into `main` and the tag), and "모두 Opus (Recommended)" for the framers' model.

- **The issue:** #1020, the parts of #1011 that release 0.5.0 left: work item (3)'s phases 3 and 4 (the layer `daemon`), work item (5)'s phase 2, #1011's *What to do* item 2 (the split of the daemon's decisions from their effects), and the reads of each case's body and Scope item 5 that the issue's comments of 2026-12-08 moved here. Its pull request carries `Part of #1011` and `Closes #1020` where every part is built or a frame records why it is dropped.
- **The issue, narrowed on 2026-12-08:** #1020's body, section *The cut into issues (2026-12-08)*, narrows it to this work item, and the pull request carries `Closes #1020` and `Part of #1011`; the files phase 7 left and the `process` cases that need only `logic` go to #1043, and the split of the daemon's decisions from their effects to #1044. The owner: "그게아니라 단위가 크니까 이슈를 두개로 분리해서 핸들링해안하는게아니냐는소리였는데".
- **Planning: a framer**, on Opus: the earlier frames stand on the branches of #1011's work items (3) and (5) at the commits the issue's comments name, and the tree moved since they were written; the framer reads them and frames again where it moved.
- **Implementation: a crafter**; **Review: the review chain**: it moves and rewrites many test cases and splits daemon code, where a wrong move drops what a case pins.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** first of the release's suite work, by the owner's order above; #1026 and #1011's work item (6) with #1030 follow it, and #1029 runs beside it on other files.
- **Branch:** cut from `origin/release/v0.6.0` at `1d049cea` on 2026-12-08.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
