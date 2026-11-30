# Routing: 1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | feat/472-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes |

Answered 2026-12-01 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #472 is in milestone 3, *hand over an issue*. It was split from #456 by its frame: the crafter's prompts, the fix pass's and the build stage's that #54 added, name no heavy run, so a crafter runs the screenshot run and opens every shot at every merge and every fix pass. It depends on #456's gate arm (PR #483) and #54 (PR #514), both merged into `release/v0.3.0`.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's;
- "마일스톤 3 ("hand over an issue")을 agentic 모드로 이어서 진행한다. 위임 범위는 이전과 같다." and "알아서 마일스톤3까지 agentic모드로 끝내" (2026-11-29), which hand the rest of milestone 3 to the orchestrator under the same delegation.

Judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: a framer.** The issue names three parts, one of them a repository's own command that lists test files by the paths they read, whose shape the tree does not settle.
- **Implementation: a crafter.** **Review: the review chain.** The prompts are what every role session reads; a reader independent of the build is worth its rounds.
- **Automation: yes.** No question the orchestrator foresees needs a person.
- **Destination: a pull request into `release/v0.3.0`.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `0ff7b99b`, read on 2026-12-01. The version stays as the release branch names it.
