# Routing: 1796624960-a-broad-gate-runs-whole-again-where-a-file-the-change-holds-failed

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1010-a-broad-gate-runs-whole-again-where-a-file-the-change-holds-failed |

Answered 2026-12-07 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work. In the one batch of release 0.5.0's request, on 2026-12-05: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯"; "agentic (Recommended)"; "오케스트레이터가 merge (Recommended)", which the question stated as the session squash-merging each cleared work item into `release/v0.5.0` once every check passed; and to the question of the release's close: "오케스트레이터가 함". In this session on 2026-12-07, after #977's broad gate ran whole twice: "개별테스트 한건만 돌려서 성공하면 머지하는쪽으로가는게어때", "ㅇㅇ 일단 그렇게해보자", "아니면 그테스트파일이 아니라 그테스가있는 모듈이나 클래스단위에서만 테스트를해보던지", and, to the orchestrator's advice to leave #1010 to the next release: "1010 지금 병렬로 넣자".

- **The issue:** #1010, moved from `milestone 10: tests, measurements and cost` into `release: 0.5.0` on 2026-12-07.
- **Planning: a framer**: the issue leaves open the count of runs, the unit a rerun takes (the file, the failing case or its `describe`, or the files that read a module), and whether a change to the harness takes the reruns too.
- **Implementation: a crafter**; **Review: the review chain**: it changes `scripts/gate-reruns.mjs`, which every work item's broad gate runs.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answers above.
- **Order:** it changes the broad gate that #869, #619 and #67 still take; each of them runs the gate it finds on the base when its turn comes, and this work changes no file they change, as the frame's *Overlap with the release* reads.
- **Branch:** cut from `origin/release/v0.5.0` at `4d092f20` on 2026-12-07.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.4.
