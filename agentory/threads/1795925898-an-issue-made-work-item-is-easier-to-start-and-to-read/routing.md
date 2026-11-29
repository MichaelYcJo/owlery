# Routing: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | feat/397-an-issue-made-work-item-is-easier-to-start-and-to-read |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #397 is in milestone 3, *hand over an issue*. It lands with #399 in one work item: both follow #50, which picks an issue and commits it as `issue.md`, and each is small. #397 adds a search to the picker, beside the "Assigned to me" list #50 built, and #399 tells a Claude Code pane where `issue.md` is. The owner kept both in milestone 3 on 2026-11-29 ("ㅇㅇ"), and earlier set that the issues assigned to the person come first ("나에게 할당된 이슈 먼저").

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which starts each frame as soon as the frames it stands on are written;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `5467eda3`. Its frame reads the unmerged works it stands on from their branches; its build waits for them to merge.
