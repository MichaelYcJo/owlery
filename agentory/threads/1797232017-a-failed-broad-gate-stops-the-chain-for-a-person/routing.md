# Routing: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/147-a-failed-broad-gate-stops-the-chain-for-a-person |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; "Fable 4 + track 1" for what this session frames before it stops (#919, #917, #147 and #266 on Fable, #1228 and #1230 on Opus); and, for #135's open question, "지금 방식 대비로 판단". The release milestone #33 records the owner's earlier words on the four Fable framers, "4개다 하는걸로하고 일단 다른세션에서할꺼니까 다음 버전 마일스톤만드는거까지만", and this session asked again and was answered "다 fable로 가".

- **The issue:** #147, part (a) as #324's re-triage left it: a failed broad gate (one that failed alone too, not by load) becomes a fix pass's input, a round reads the fix and the gate runs again within the run's limits; and a gate that fails again on the same cases after a fix stops the chain and says so. Part (b) is #348's. Its pull request carries `Closes #147` where both are met.
- **Planning: a framer**, on Fable, on the owner's word above: the path stands on the invariant that no inspection runs without the broad run, so a wrong frame can let a work item past its gate or loop without end.
- **Implementation: a crafter**; **Review: the review chain**: the daemon's chain gains a step after the gate.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above; the build, the rounds and the pull request follow in a later session from this routing.
- **Order:** track 3, framed beside #919 and #266; #917's frame follows #919's.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
