# Routing: 1797057458-every-new-work-item-waits-for-its-whole-setup

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/135-every-new-work-item-waits-for-its-whole-setup |

Answered 2026-12-12 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-12: "다음 마일스톤 정리해서 세팅해서진행ㄴ살까". The opening batch of release 0.7.0 was answered that day: "agentic (Recommended)" for the mode, with the orchestrator merging each cleared work item into the release branch; "오케스트레이터가 함 (Recommended)" for the settle, the merge of the release into `main` and its tag; and, for the framers, after the owner asked that Fable be kept for what matters most to the product ("그만큼 우리프로덕트에 중요하면이라는전제가있던거같은데 그관점에선어때?", "단순히 판단이맜은거말고"), Fable for #1082 and #1083 and Opus for #180 and #135, answered "그렇게하자". The same answer took #350 out of the release ("우리 다른사람이 워크플로만들고 공유하는건 후순위로가자아니었어?").

- **The issue:** #135: the daemon keeps one worktree ready for a repository the person turns it on for, refreshed at low priority and within the person's limits on worktrees, which "New work item" takes; the time saved is measured against a fresh creation. Its pull request carries `Closes #135` where every *Done when* item is met.
- **Planning: a framer**, on Opus, on the owner's word of 2026-12-12: the work speeds a start and touches no promise of the inspection.
- **Implementation: a crafter**; **Review: the review chain**: the frame planned a mechanism of the daemon with its own lifecycle. Its first phase's bar failed and the pull request carries that phase's measurement alone (`frame/plan.md` *Judgments of the run*, 2026-12-12); the route stands.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**. #1082 carried the version move unless this pull request opened first; the orchestrator gave the move to this pull request on 2026-12-12, when #1082 had two phases still to build, and where #1082's pull request opens first a correction row moves it back (`frame/plan.md` *Judgments of the run*, 2026-12-12).
- **Order:** track 2, beside track 1 (#1082, #180, #1083); it touches none of track 1's files. `CLAUDE.md` *Work items across sessions and machines* has a probe measure a mechanism's saving before any party builds it.
- **Branch:** cut from `origin/release/v0.7.0` at `374d3fd0` on 2026-12-12, the branch cut that day from `main` after release 0.6.1 merged.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.58.0.
