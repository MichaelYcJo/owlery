# Routing: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | test/410-the-cases-that-failed-under-a-run-wait-for-what-they-read |

Answered 2026-11-30 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

This work item takes four issues of the suite's cases that failed in this run of milestone 3 and passed when run again: #410 (`test/daemon-work-items.test.ts`'s cleanup refused with ENOTEMPTY, twice in broad gates, once with the machine's lock held), #440 (`test/work-item-form.test.ts`'s creation from an issue, on a pull request's runner), #466 (`test/approval-line.test.ts` read the stand-in's owed file before its first line), and #477 (`test/gate.test.ts`'s command that outlives the signal). Each rerun of a broad gate or a job they cost is a run the release paid for nothing. They are one work item because each is a case that reads a state before it stands, and one reader of all four finds the kind once.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's;
- "마일스톤 3 ("hand over an issue")을 agentic 모드로 이어서 진행한다. 위임 범위는 이전과 같다." and "알아서 마일스톤3까지 agentic모드로 끝내" (2026-11-29), which hand the rest of milestone 3 to the orchestrator under the same delegation.

Judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: a framer.** Each issue names a symptom; the cause of #410 and #440 is not settled, and a fix that adds a wait or a retry where a cause stands would hide it.
- **Implementation: a crafter.** **Review: the review chain.** A case that passes for the wrong reason is a gate of its own, and a reader independent of the fix is worth its rounds.
- **Automation: yes.** No question the orchestrator foresees needs a person.
- **Destination: a pull request into `release/v0.3.0`.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `137a110f`, read on 2026-11-30. The version stays as the release branch names it.
