# Routing: 1795922980-a-stage-has-a-default-model-and-routing-recommends-one

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | feat/129-a-stage-has-a-default-model-and-routing-recommends-one |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #129 is in milestone 3, *hand over an issue*. The section *The owner's answer on 2026-11-29* of its body holds over the text above it: the orchestrator recommends a model at routing, the person sets each stage's default model in the settings, and the shipped default is Opus for every stage.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "그럼 또 병렬로할만한거없고? 지금 하나도는걸로보이는데" (2026-11-29), which starts this work's frame beside the others;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `e09974ab`. Its frame reads #372's and #50's branches where it stands on them, and its build waits for the work it stands on to merge.
