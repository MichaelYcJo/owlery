# Routing: 1795962754-a-crafter-writes-no-git-file

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | fix/460-a-crafter-writes-no-git-file |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #460 is in milestone 3, *hand over an issue*. It was found by #52's round 1 (finding 3): the crafter's grant reaches writes of a `.git` folder or a `.gitattributes` inside the worktree, which can run commands outside the sandbox.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which starts each frame as soon as the work it stands on allows;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's;
- "마일스톤 3 ("hand over an issue")을 agentic 모드로 이어서 진행한다. 위임 범위는 이전과 같다." and "알아서 마일스톤3까지 agentic모드로 끝내" (2026-11-29), which hand the rest of milestone 3 to the orchestrator under the same delegation.

Judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: a framer.** The issue names the refusal and leaves open how the grant reads the exception, a file the frame's *Scope* names as the work.
- **Implementation: a crafter.** **Review: the review chain.** The change is a guard of the sandbox, and a defect in it lets text an outsider wrote run commands outside it.
- **Automation: yes.** Every choice the orchestrator foresees has a default the tree or the framer can give.
- **Destination: a pull request into `release/v0.3.0`.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `76fef6bf`, read on 2026-11-29. The version stays as the release branch names it.
