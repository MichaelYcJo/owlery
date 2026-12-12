# Routing: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1083-a-file-opened-from-a-work-items-view-cannot-be-edited |

Answered 2026-12-12 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-12: "다음 마일스톤 정리해서 세팅해서진행ㄴ살까". The opening batch of release 0.7.0 was answered that day: "agentic (Recommended)" for the mode, with the orchestrator merging each cleared work item into the release branch; "오케스트레이터가 함 (Recommended)" for the settle, the merge of the release into `main` and its tag; and, for the framers, after the owner asked that Fable be kept for what matters most to the product ("그만큼 우리프로덕트에 중요하면이라는전제가있던거같은데 그관점에선어때?", "단순히 판단이맜은거말고"), Fable for #1082 and #1083 and Opus for #180 and #135, answered "그렇게하자".

- **The issue:** #1083: a person edits and saves a file opened from a work item's view while no session or stage of the chain works in the work item, and the file opens read-only and says why while one does; a saved edit of a tracked file becomes a hand commit that lapses the inspection and offers a new inspection from the Owl Chain, and an edit of a file git ignores commits nothing and lapses no inspection. Its pull request carries `Closes #1083` where every *Done when* item is met.
- **Planning: a framer**, on Fable, on the owner's word of 2026-12-12: an edit a person saves is the first path by which code reaches a pull request outside the chain, so a frame that lets one pass without lapsing the inspection breaks the promise that every pull request goes out with a cleared inspection.
- **Implementation: a crafter**; **Review: the review chain**.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Order:** last of track 1. It stands on #180's Files tab, which was building when this frame started; the frame reads #180's branch, and the build merges the base once #180 has merged.
- **Branch:** cut from `origin/release/v0.7.0` at `42fe9ffd` on 2026-12-12.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.58.0.
