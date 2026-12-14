# Routing: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/70-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop", then, once the first frames were in: "나머지들도 framer돌리자". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; and, for #135's open question, "지금 방식 대비로 판단".

- **The issue:** #70: the daemon follows every open pull request tied to a work item, those opened by hand among them, across its restarts; a failing check becomes an event of the work item in the inbox with a notification, its name, link and failing output; no agent runs while it waits; a pass clears the line; the event names no CI vendor and the daemon asks GitHub no more often than a stated interval. Its pull request carries `Closes #70` where every item is met.
- **Planning: a framer**, on Opus: the event's shape is read by #71 and #72 later, and how the daemon follows pull requests leaves a design choice open; the inbox line is undone at little cost, so the frame is not one the owner asked Fable for.
- **Implementation: a crafter**; **Review: the review chain**: the daemon gains a follower of pull requests and the inbox an event.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above.
- **Order:** track 2. #147's frame (20839e59) hands a failed broad gate to a fix pass before the pull request; this work takes the check that fails after it opens, and the frames name their overlap.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
