# Routing: 1796814304-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1142-the-suites-limits-bounds-and-speed-assertions-are-numbers-that-looked-right |

Answered 2026-12-09 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08: "0.6.0 시작하자. 메모리의 0.5.0 state 읽고, #1020 → #1026 → #1011 6번 작업 + #1030 순서로 진행하고, #1029(AgenticSeal 0.52.0까지 다시 읽고 데몬 에이전트 최신화)는 병렬로 같이 돌려. 릴리스 브랜치와 milestone부터 만들어." On 2026-12-08 the owner said to cut work with many phases into parts merged one by one. On 2026-12-09, told that #1142 remains in the release with #1045 and the release's close, the owner said: "진행해". The release's opening batch of 2026-12-08 was answered "agentic (Recommended)" for the mode and "오케스트레이터가 merge" for each work item's merge into the release branch.

- **The issue:** #1142, part 3 of #1026: each case limit, wait bound, hook limit and timeout of the suite, and each case that asserts the machine's speed, set from measured runs or from a state. `slowed-page.test.ts` was cut out as #1160, merged. Its pull request carries `Closes #1142` where every *Done when* item is met.
- **Planning: a framer**, on Opus: the class, the measured runs and how a number is derived from them are design choices, and the issue's comments carry lines from #1141, #1045 and #1160 to fold.
- **Implementation: a crafter**; **Review: the review chain**: the limits enclose every case of the suite.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** framed now, beside #1045's review; its measured runs and build wait for #1045 to merge, since #1045 moves case time into hooks, which changes what a limit encloses.
- **Branch:** cut from `origin/release/v0.6.0` at `295efb2b` on 2026-12-09.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
