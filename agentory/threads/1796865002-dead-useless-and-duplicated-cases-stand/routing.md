# Routing: 1796865002-dead-useless-and-duplicated-cases-stand

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1156-dead-useless-and-duplicated-cases-stand |

Answered 2026-12-10 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-10: "0.6.1 가벼운거 하나만 진행할까?", then: "혹시 fable로 framer짜야하는거있으면 그거까지만 딱 진행하고 push하자 (framer까지만)", and, once #1166's framer ran: "혹시 fable framer병렬로 더 돌릴만한거있으면 하나더해서 push해도 좋아". On 2026-12-09 the owner named the release 0.6.1 ("0.6.1로 두자") for #1166 and #1156. Release 0.6.0's opening batch of 2026-12-08 was answered "agentic (Recommended)" for the mode and "오케스트레이터가 merge" for each work item's merge into the release branch, and this route keeps both for 0.6.1.

- **The issue:** #1156, #1045's phase 5: the suite's dead, useless and duplicated cases, found by comparing every case against every other, removed or merged each with grounds a reviewer can run again. Its pull request carries `Closes #1156` where every *Done when* item is met. #1011, which the issue says it closes, was closed on 2026-12-09.
- **Planning: a framer**, on Fable, on the owner's word of 2026-12-10: the four commands, the three classes and what grounds a removal are design choices over the whole suite.
- **Implementation: a crafter**; **Review: the review chain**: the work removes and merges cases across the suite.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** framed now, beside #1166's frame; its build waits for #1166 to merge, since it compares every case against every other and #1166 changes the cases that bound a clock reading. The build takes that work by merging the base. This session runs the frame alone, on the owner's word, and the session that takes the work over runs the build from the pushed frame.
- **Branch:** cut from `origin/release/v0.6.1` at `7ec7c12f` on 2026-12-10.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
