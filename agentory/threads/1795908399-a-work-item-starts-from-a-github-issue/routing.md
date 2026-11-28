# Routing: 1795908399-a-work-item-starts-from-a-github-issue

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | feat/50-a-work-item-starts-from-a-github-issue |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #50 is in milestone 3, *hand over an issue*. Its body was re-triaged on 2026-11-28; the section *Re-triaged on 2026-11-28* holds over the text above it. Milestone 3 hands over an issue, and this is where a work item starts from one.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "ㅇㅇ 띄워" (2026-11-29), which starts the first wave of milestone 3, #310, #157, #50 and #372 with #371, in parallel, each in its own worktree;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** Product code, with a design to settle before any build.
- **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** Under `agentic` the run does not stop to ask the person.
- **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0`, itself cut from `release/v0.2.2` while #376 is still building. #376 comes into `release/v0.3.0` once it merges.
- **Parallel work:** this work item runs beside the other items of the wave. Heavy commands (the broad gate, a whole suite, the built-app layer) run one at a time on this Mac.
