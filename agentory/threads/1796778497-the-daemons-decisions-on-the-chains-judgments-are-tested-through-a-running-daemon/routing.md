# Routing: 1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | refactor/1060-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon |

Answered 2026-12-09 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-08, answering #1044's frame on the cut of the daemon's decisions into issues and on the release that takes them: "12개 (Recommended)" and "모두 0.6.0". The release's opening batch of the same day was answered "agentic (Recommended)" for the mode, "오케스트레이터가 merge" for each work item's merge into the release branch, and "모두 Opus (Recommended)" for the framers' model.

- **The issue:** #1060, part 12 of the twelve parts #1044's frame (`frame/design.md` G2) cut #1011's *What to do* item 2 into: the daemon's decisions on the chain's judgments are tested through a running daemon, split from their effects so the `logic` layer tests them. Its pull request carries `Closes #1060` and `Part of #1011` where every *Done when* item is met.
- **Planning: a framer**, on Opus; **Implementation: a crafter**; **Review: the review chain**: it changes the daemon's code, where a split that moves an effect changes what the daemon does.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** #1060's *Order* reads: "Starts once part 11 merges: both change `runChain`. Framed when it starts, from #1044's G2 and #1020's H3 rows, read again against the tree." Part 11, #1059, is framed on 2026-12-09 and not built, and it waits for #1057. The frame starts now and reads #1059's and #1057's branches (`CLAUDE.md` *Work items across sessions and machines*, the paragraph opening **The orchestrator keeps every work item that can start running**); the build waits for #1059's merge and takes it by merging the base.
- **Order, as it stood on 2026-12-09 at the build's start:** #1059 merged as #1150 at `a2777acb`, and this branch took that base before phase 1; the sentence above records the frame's day.
- **Branch:** cut from `origin/release/v0.6.0` at `044d29ff` on 2026-12-09.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0.
