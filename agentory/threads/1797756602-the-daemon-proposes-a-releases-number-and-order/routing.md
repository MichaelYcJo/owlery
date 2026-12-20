# Routing: 1797756602-the-daemon-proposes-a-releases-number-and-order

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1237-the-daemon-proposes-a-releases-number-and-order |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that lay out and run this release, in the sessions of 2026-12-20, as typed: "없는것들 순으로 마일스톤 쭉 배치해봐 그리고 이것들 먼저 끝내자" (lay the milestones out in the order of what is missing, and finish these first), "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself), then "일단13.0릴리즈하고홀딩하자" (release 0.13.0 and hold for now), and, resuming, "다음 마일스톤 진행하자" (let's run the next milestone). The orchestrator takes these as the mode `agentic` for release 0.14.0, the merge of each work item into the release branch by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #1237: feat: a person types a release's number and order at its opening, though the orchestrator could propose both
- **Planning: a framer**, on Fable, since the issue leaves open how a judgment with no work item and no worktree runs in the daemon and what the dialog shows, a core part of #1313.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon and the window read and write.
- **Destination: a pull request into `release/next`**, the release's integration branch, which the orchestrator cut at the tip of `release/v0.14.0` on 2026-12-20 as #1122's frame (`frame/questions.md` Q2's default) has every later pull request of the release open into it, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** Framed after #1122's frame is committed (pushed 2026-12-20 on `chore/1122-a-release-branch-carries-its-number-from-the-cut`), because #1122 decides when a release takes its number and this work proposes it; it builds beside #1122 and merges in the order the two plans' *Overlap with the release* state. The version's move to 0.14.0 merged alone first as #1671.
- **Branch:** cut from `origin/release/v0.14.0` on 2026-12-20, at `049c83720`, the merge of release 0.13.0 into `main`, and brought forward to `5db719b3c`, the version's move to 0.14.0 (#1671), before the first commit.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.64.0.
