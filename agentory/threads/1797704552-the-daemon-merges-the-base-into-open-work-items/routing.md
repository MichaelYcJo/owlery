# Routing: 1797704552-the-daemon-merges-the-base-into-open-work-items

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/683-the-daemon-merges-the-base-into-open-work-items |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that lay out and run this release, in this session on 2026-12-20, as typed: "ㅇㅇ 0.13.0 만들고 1313 1303 다음 부분 넣어" (yes, make 0.13.0 and put in the next parts of #1313 and #1303), "없는것들 순으로 마일스톤 쭉 배치해봐 그리고 이것들 먼저 끝내자" (lay the milestones out in the order of what is missing, and finish these first), "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), and "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself). The orchestrator takes these as the mode `agentic`, the merge of each work item into the release branch by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #683: feat: the daemon does not merge the base into another open work item where git can, so each merge costs a hand step
- **Planning: a framer**, on Fable, since it decides how the daemon keeps a release's open work items on the moving base, a core part of #1313.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon or the window read or write.
- **Destination: a pull request into `release/v0.13.0`**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** After #918, whose merges move the base this work follows; this branch takes #918 by a merge of the base.
- **Branch:** cut from `origin/release/v0.12.0` at `3ae66377c` on 2026-12-20, before release 0.12.0 merged into `main`. Once `release/v0.13.0` is cut from `main`, the branch merges it, and its pull request goes into it.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.63.3.
