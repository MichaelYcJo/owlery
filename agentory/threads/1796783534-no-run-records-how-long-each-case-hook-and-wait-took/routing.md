# Routing: 1796783534-no-run-records-how-long-each-case-hook-and-wait-took

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1141-no-run-records-how-long-each-case-hook-and-wait-took |

Answered 2026-12-09 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08: "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, "오케스트레이터가 함" for the release's close, and "모두 Opus (Recommended)" for the framers' model. On 2026-12-08 the owner also said to cut work with many phases into parts merged one by one, so early effects land.

- **The issue:** #1141, part 2 of #1026: a record of how long each case, hook and wait took, kept by each hosted job, and one command that lists every place that sets a limit. Its pull request carries `Closes #1141` where every *Done when* item is met.
- **Planning: a framer**, on Opus: the record's form and where it is kept are design choices the issue leaves open, and the part folds #1026's frame by its lines on later parts.
- **Implementation: a crafter**; **Review: the review chain**: it changes `check.yml` jobs and the suite's runner, which every run reads.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** #1030 merged at `5680d284`, so the part starts now, as #1141 *Order* says. #1026's part 1 stands on its branch `test/1026-the-case-limit-and-wait-bound-are-numbers-that-looked-right` and has not merged; the frame reads it with `git show origin/<branch>:<path>`, as `CLAUDE.md` *Work items across sessions and machines* lets it.
- **Branch:** cut from `origin/release/v0.6.0` at `a79eae63` on 2026-12-09.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
