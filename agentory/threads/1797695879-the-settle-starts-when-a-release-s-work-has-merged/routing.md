# Routing: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/239-the-settle-starts-when-a-release-s-work-has-merged |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that open and run the release, in this session on 2026-12-19, as typed: "다음 마일스톤에 넣자. 미리 다음 마일스톤 미리 만들어두자" (put it in the next milestone; make the next milestone now), then "다 넣어" (put them all in), "ㅇㅇ" (yes) to taking #1313 cut first, "쭉 진행하고 다음 마일스톤까지 진행해" (keep going, through the next milestone too), and "아 agentic모드로 쭉 진행하면돼" (just run it all in agentic mode). On 2026-12-20: "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), and "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself). The orchestrator takes these as the mode `agentic`, the merge of each work item into the release branch by the orchestrator, and the release's merge into `main` and its tag by the orchestrator too.

- **The issue:** #239: feat: a release's settle waits for a person to start it, though the daemon knows when the release's work has all merged
- **Planning: a framer**, on Fable, since it decides when the daemon starts a release's settle, the first part of #1313 that lets the plugin be put down: a core design.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon, the window or the suite read or write.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** After #1609, whose closing memo form the settle reads; it opens #1313's parts, and #1107 of release 0.13.0 stands on it.
- **Branch:** cut from `origin/release/v0.12.0` at `99dfb3b62` on 2026-12-20.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.63.3.
