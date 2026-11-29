# Routing: 1795938782-load-flaky-cases-find-their-causes

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | fix/440-load-flaky-cases-find-their-causes |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issues #440, #441, #443 and #444 are in milestone 3, *hand over an issue*. They land in one work item: each is a case that fails under load or on the hosted runner and passes alone, and each made a broad gate or a pull request's check run again during #50, #51 and #222 on 2026-11-29. The owner set on 2026-11-29 that work which can start starts without being asked ("ㅇㅇ 병렬로 알아서진행하라하지않았나"), and this one goes before #52's build so the large works' gates and checks hold.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which starts each frame as soon as the frames it stands on are written;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `aced9dfb`. Its frame reads the unmerged works it stands on from their branches; its build waits for them to merge.
