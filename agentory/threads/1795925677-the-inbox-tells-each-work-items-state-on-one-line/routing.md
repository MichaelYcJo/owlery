# Routing: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/56-the-inbox-tells-each-work-items-state-on-one-line |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #56 is in milestone 3, *hand over an issue*. It depends on #55, whose frame is written; it is read beside #22 and #27.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which starts each frame as soon as the frames it stands on are written;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

- **Planning: a framer.** **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request into `release/v0.3.0`.**
- **Automation: yes.** **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.3.0` at `5467eda3`. Its frame reads the unmerged works it stands on from their branches; its build waits for them to merge.

## Taken over on 2026-12-03

Another session routed and framed this work item on 2026-11-29 (`2bd45770` to `154871a4`) and stopped before the build; its branch stood 64 commits behind `release/v0.3.3`, with no pull request. Release 0.3.x then changed what the states read: #538 (a review that does not converge is settled), #544 (a small last fix pass is confirmed by the inspection), #536 (a merge of the base lapses an inspection only by its resolution), #539 (what Create does with an issue). The orchestrator of release 0.3.3 takes the work item over at the owner's word, merges `release/v0.3.3` into the branch, and has the frame written again against that tree.

The owner's words, given in this session on 2026-12-03, after the orchestrator laid out the issue and its stale frame: "이어받아". The delegation of release 0.3.3's batch holds for it: "agentic (Recommended)"; "release 브랜치에 머지", which delegates the merge of this work's pull request into `release/v0.3.3`, the merge into `main` staying the owner's; "짧은 실제 세션 허용"; and "알아서 끝나는데로 머지까지해" (2026-12-03).

- **Destination: a pull request into `release/v0.3.3`.** **Merge: the orchestrator.** The other rows stand.
- **Models:** the framer and the crafter of the view on Opus, the rounds and the inspection by the orchestrator's choice per the owner's word of 2026-12-02 ("작은 기능있어? 그런건 sonnet으로 해도 좋아").

