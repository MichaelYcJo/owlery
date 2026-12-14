# Routing: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/135-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop", then, once the first frames were in: "나머지들도 framer돌리자". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; and, for #135's open question, "지금 방식 대비로 판단".

- **The issue:** #135: for a repository the person turns it on for, the daemon keeps one worktree ready at the main checkout's head, with the listed files copied and the setup command run, and "New work item" takes it; it refreshes it at low priority and within the person's limits; the line shows no setup for a worktree taken ready, and the time saved is measured and published. The owner answered the frame's Q1 on 2026-12-14, "지금 방식 대비로 판단", so the saving is read against today's creation (9.03 s, past the 5 s bar) and phases 2 to 6 of the frame #1200 stopped reopen here. Its pull request carries `Closes #135` where every item is met.
- **Planning: a framer**, on Opus, on the owner's words above: the frame of 0.7.0 stands in the history of #1200 and is framed again against today's tree and #1199.
- **Implementation: a crafter**; **Review: the review chain**: the daemon gains a keeper of a ready worktree and "New work item" a take.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above.
- **Order:** track 1 of the milestone. The branch is a new name, since `feat/135-every-new-work-item-waits-for-its-whole-setup` merged as #1200 and is not pushed again (CLAUDE.md *Work items across sessions and machines*). #917's frame meets the start of a work item.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
