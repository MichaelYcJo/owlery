# Routing: 1797756601-a-release-branch-carries-its-number-from-the-cut

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | chore/1122-a-release-branch-carries-its-number-from-the-cut |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that lay out and run this release, in the sessions of 2026-12-20, as typed: "없는것들 순으로 마일스톤 쭉 배치해봐 그리고 이것들 먼저 끝내자" (lay the milestones out in the order of what is missing, and finish these first), "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself), then "일단13.0릴리즈하고홀딩하자" (release 0.13.0 and hold for now), and, resuming, "다음 마일스톤 진행하자" (let's run the next milestone). The orchestrator takes these as the mode `agentic` for release 0.14.0, the merge of each work item into the release branch by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #1122: chore: a release branch carries its number from the cut, so the number is fixed before the release's content is known
- **Planning: a framer**, on Fable, since the issue leaves open how the release branch, the number's moment, a connected repository's pin and a stabilization branch stand, and the answer changes how every later release of this repository and of a connected one runs.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon, the check and the policy documents read and write.
- **Destination: a pull request into `release/next`**, the release's integration branch cut at the tip of `release/v0.14.0` (`frame/questions.md` Q2's default, written in `frame/plan.md` *Judgments of the run*), **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** Beside #1237, whose proposal of a release's number reads the moment this work gives the number; #1237's frame reads this frame once it is committed. The version's move to 0.14.0 merged alone first as #1671.
- **Branch:** cut from `origin/release/v0.14.0` on 2026-12-20, at `049c83720`, the merge of release 0.13.0 into `main`, and brought forward to `5db719b3c`, the version's move to 0.14.0 (#1671), before the first commit.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.64.0.
