# Routing: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/917-the-daemon-starts-a-work-item-when-a-place-frees |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; "Fable 4 + track 1" for what this session frames before it stops (#919, #917, #147 and #266 on Fable, #1228 and #1230 on Opus); and, for #135's open question, "지금 방식 대비로 판단". The release milestone #33 records the owner's earlier words on the four Fable framers, "4개다 하는걸로하고 일단 다른세션에서할꺼니까 다음 버전 마일스톤만드는거까지만", and this session asked again and was answered "다 fable로 가".

- **The issue:** #917: the daemon reads each handed-over work item's prerequisites from its frame's *Overlap with the release* and its issue, starts its frame at once and its build once the work it stands on has merged into the base; a work item whose prerequisite stops is held with a sentence that names it. Its pull request carries `Closes #917` where every item is met.
- **Planning: a framer**, on Fable, on the owner's word above: the daemon running a release stands on when it starts each build, so a wrong frame is a base later work stands on.
- **Implementation: a crafter**; **Review: the review chain**: the daemon's start of a work item changes from a free place alone to a free place and merged prerequisites.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above; the build, the rounds and the pull request follow in a later session from this routing.
- **Order:** track 3, framed after #919's frame was committed (91916e59) so that this frame reads how the daemon holds a release and its work items; it merges after #919.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
