# Routing: 1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1436-a-release-merge-goes-ahead-while-a-review-requests-changes |

Answered 2026-12-19 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the release, in this session on 2026-12-19, as typed: "다음민일스톤만들어서진행힌자" (make the next milestone and run it). The orchestrator then put the opening batch's three questions, which the owner declined, writing "진행해" (go ahead). The orchestrator takes that as the mode `agentic` and the merge of each work item into the release branch by the orchestrator. The release's merge into `main` and its tag got no answer, so they stay the owner's, as `docs/roadmap.md` *Releases and the tracker* reads no earlier release's answer for this one. The owner then asked "마일스톤5에서도 가져와야하는거아니야?" (shouldn't we take from milestone 5 too?), and, asked whether to add #139 and #1096 and move the number to 0.11.0, answered "ㅇㅇ" (yes), so the release is 0.11.0 and its branch `release/v0.11.0`.

- **The issue:** #1436: feat: a release's merge into the default branch goes ahead while a review of its pull request requests changes
- **Planning: a framer**, on Fable, since it decides how the daemon's release close reads a review, a core part of a delegated merge, since the issue reports a symptom and the frame names what produces it before it frames a change.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon, the window, the pull request check or the suite read or write.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** The release close's track, beside the others; it merges after #1566.
- **Branch:** cut from `origin/release/v0.10.5` at `3bf67c6cd` on 2026-12-19, the commit `origin/release/v0.11.0` was cut at the same day, which is its base.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.63.2.
