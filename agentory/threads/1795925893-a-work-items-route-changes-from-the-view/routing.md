# Routing: 1795925893-a-work-items-route-changes-from-the-view

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | feat/393-the-view-changes-a-work-items-route |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #393 is in milestone 3, *hand over an issue*. The owner kept it in milestone 3 on 2026-11-29 ("ㅇㅇ", to keeping #393, #397 and #399 there because they serve the hand-over). It stands on #372's `routing.md` rows and #51's route judgment.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which starts each frame as soon as the frames it stands on are written;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `5467eda3`. Its frame reads the unmerged works it stands on from their branches; its build waits for them to merge, and the branch took them in the merge `339a0c63`.
- **Hand-over to another session:** on 2026-11-30 the orchestrator judged that another orchestrator session takes this work item over, once #51 and #53, the works this build waits for, had merged into `release/v0.3.0`, since `CLAUDE.md` *Work items across sessions and machines* has every work item whose prerequisites hold start running. From the commit that adds this line, the session that framed the work item does not run a step of it; it reads this line at its next read of the remote, as `CLAUDE.md` *Work items across sessions and machines* has it read the remote before each step.
