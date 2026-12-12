# Routing: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/180-a-work-items-files-cannot-be-opened-from-its-view |

Answered 2026-12-12 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-12: "다음 마일스톤 정리해서 세팅해서진행ㄴ살까". The opening batch of release 0.7.0 was answered that day: "agentic (Recommended)" for the mode, with the orchestrator merging each cleared work item into the release branch; "오케스트레이터가 함 (Recommended)" for the settle, the merge of the release into `main` and its tag; and, for the framers, after the owner asked that Fable be kept for what matters most to the product ("그만큼 우리프로덕트에 중요하면이라는전제가있던거같은데 그관점에선어때?", "단순히 판단이맜은거말고"), Fable for #1082 and #1083 and Opus for #180 and #135, answered "그렇게하자".

- **The issue:** #180, its *Done when* items 3 and 4 as the split of 2026-12-09 left them: a work item's view shows its worktree's files as a tree with the files changed from the base marked, and a file opens in the editor, read only, from the tree, from a changed file of the view, from a commit's diff and from a finding on the inspection sheet, at its line. Its pull request carries `Closes #180` where every item it keeps is met.
- **Planning: a framer**, on Opus, on the owner's word of 2026-12-12: the view only reads, so a wrong frame breaks no inspection.
- **Implementation: a crafter**; **Review: the review chain**: the work adds a view to the window and the daemon's reads behind it.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**. The version already moved to 0.7.0 with #1200.
- **Order:** second of track 1. It stands on #1082's decision, CodeMirror 6, which #1082's branch holds and which had not merged when this frame started; the frame reads that branch, and the build merges the base once #1082 has merged. #1083, the editing, stands on this work.
- **Branch:** cut from `origin/release/v0.7.0` at `c29b40e8` on 2026-12-12.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.58.0.
