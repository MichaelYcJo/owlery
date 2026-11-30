# Routing: 1796009936-the-commits-show-what-the-inspection-reads

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | feat/426-the-commits-show-what-the-inspection-reads |

Answered 2026-11-30 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

This work item takes two issues of what a work item's view and line say of its inspection: #426 (the view's commits do not mark the commit each round read, the commit the inspection names, or the commit after it that lapsed it) and #442 (a direct work item says "No inspection yet" and draws a blank inspection mark, though its route takes none). They are one work item because both are the inspection's place in the window, read from the same records and drawn by the same view, and one reader of the two draws them once.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's;
- "마일스톤 3 ("hand over an issue")을 agentic 모드로 이어서 진행한다. 위임 범위는 이전과 같다." and "알아서 마일스톤3까지 agentic모드로 끝내" (2026-11-29), which hand the rest of milestone 3 to the orchestrator under the same delegation.

Judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: a framer.** #426 asks which commits a round and an inspection read, which the records state in several forms, and the view's marks are a design of their own.
- **Implementation: a crafter.** **Review: the review chain.** The marks a person reads decide whether an inspection lapsed, and a reader independent of the build is worth its rounds.
- **Automation: yes.** No question the orchestrator foresees needs a person.
- **Destination: a pull request into `release/v0.3.0`.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `60b54542`, read on 2026-11-30. The version stays as the release branch names it. #54 (in its rounds) and the flaky cases' work item (at its gate) change `view.ts`; this work merges after them.
