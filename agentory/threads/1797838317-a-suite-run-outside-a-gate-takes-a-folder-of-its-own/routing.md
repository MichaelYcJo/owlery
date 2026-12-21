# Routing: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1620-a-suite-run-outside-a-gate-takes-a-folder-of-its-own |

Answered 2026-12-21 by the orchestrator, before the first edit.

## Why this way

The owner's words that start this release, in the session of 2026-12-21, as typed: "다음 마일스톤 진행하자" (let's go on with the next milestone). To the release's opening batch the same day the owner answered question 1 "agentic (Recommended)", question 3 "release/next에 병합" (merge into release/next), and the question of who merges the release into `main` and tags it "오케스트레이터에게 위임" (delegate to the orchestrator). The orchestrator takes these as the mode `agentic` for release 0.16.0, the merge of each work item into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #1620: feat: a run of the suite outside a gate shares the user's temporary folder, so its leftovers are found by name, a part of #1303.
- **Planning: a framer**, since the issue leaves open where the launcher and the runner make each run's folder and how its removal holds however the run ends, and the approaches differ in what a run leaves on the machine.
- **Implementation: a crafter**, since six work items of the release run beside each other and the orchestrator cannot hold their builds beside the run.
- **Review: the review chain**, since the work changes how every run of the suite starts.
- **Destination: a pull request into `release/next`**, the integration branch, **Automation: yes**, and **Merge: the orchestrator**, on the answers above.
- **Version:** no work item of this release moves the version; the release takes its number at its cut and the settle's commit moves it (`docs/roadmap.md` *Releases and the tracker*).
- **Order:** the frame's *Overlap with the release* sets the order of merges against #602, #603 and #615, which read the gate's and the runner's folders.
- **Branch:** cut from `origin/release/next` at `0f12e4ff3` on 2026-12-21.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.66.0.
