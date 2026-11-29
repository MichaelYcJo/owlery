# Routing: 1795920321-fix-222-the-approval-line-draws-the-route

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | fix/222-the-approval-line-draws-the-route |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #222 is in milestone 3, *hand over an issue*. Its body was re-triaged on 2026-11-28; the section *Re-triaged on 2026-11-28* holds over the text above it. It draws the approval line from the route #372 records, so it waits for #372's merge before its build.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `e09974ab`, before #372 merged. Its frame reads #372's routes from #372's branch, and the build starts once #372 merges.
