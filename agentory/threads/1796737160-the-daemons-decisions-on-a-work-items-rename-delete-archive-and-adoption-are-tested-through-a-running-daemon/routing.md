# Routing: 1796737160-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | refactor/1053-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon |

Answered 2026-12-08 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08, answering #1044's frame on the cut of the daemon's decisions into issues and on the release that takes them: "12개 (Recommended)" and "모두 0.6.0". The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, and "모두 Opus (Recommended)" for the framers' model.

- **The issue:** #1053, part of the twelve #1044's frame (`frame/design.md` G2) cut #1011's *What to do* item 2 into: the daemon's decisions on a work item's rename, delete, archive and adoption split from their effects, so the `logic` layer tests them. Its pull request carries `Closes #1053` and `Part of #1011` where every *Done when* item is met.
- **Planning: a framer**, on Opus; **Implementation: a crafter**; **Review: the review chain**: it changes the daemon's code, where a split that moves an effect changes what the daemon does.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** it starts once #1044, part 1, merged (`545e37ce`), as #1053's *Order* gives it, beside the other parts that wait on part 1 alone. `CLAUDE.md` *Work items across sessions and machines* keeps it to what one pull request finishes.
- **Branch:** cut from `origin/release/v0.6.0` at `545e37ce` on 2026-12-08.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
