# Routing: 1797838313-the-open-dialog-lets-a-person-change-the-taken-number

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1699-the-open-dialog-lets-a-person-change-the-taken-number |

Answered 2026-12-21 by the orchestrator, before the first edit.

## Why this way

The owner's words that start this release, in the session of 2026-12-21, as typed: "다음 마일스톤 진행하자" (let's go on with the next milestone). To the release's opening batch the same day the owner answered question 1 "agentic (Recommended)", question 3 "release/next에 병합" (merge into release/next), and the question of who merges the release into `main` and tags it "오케스트레이터에게 위임" (delegate to the orchestrator). The orchestrator takes these as the mode `agentic` for release 0.16.0, the merge of each work item into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator. The orchestrator took #1699 into the milestone `release: 0.16.0` from `backlog: later` that day, since #1673 closes only with #1698 and #1699 (#1673's section *Narrowed on 2026-12-21*), as `docs/roadmap.md` *Releases and the tracker* lets the orchestrator decide the issues a release takes on.

- **The issue:** #1699: feat: the open dialog shows a release's taken number as its version alone, and a person cannot change it before the settle
- **Planning: a framer**, since the issue leaves open whether the close waits on a person's word and how the row shows and changes the number, and the approaches differ in what a person sees and in when the settle starts.
- **Implementation: a crafter**, since six work items of the release run beside each other and the orchestrator cannot hold their builds beside the run.
- **Review: the review chain**, since the work changes what the window draws and what the daemon's close reads.
- **Destination: a pull request into `release/next`**, the integration branch, **Automation: yes**, and **Merge: the orchestrator**, on the answers above. Where a row of `frame/questions.md` waits on a person's look at the view, the merge stays the person's (`skills/implement/agentic-route.md` *Under agentic*).
- **Version:** no work item of this release moves the version; the release takes its number at its cut and the settle's commit moves it (`docs/roadmap.md` *Releases and the tracker*).
- **Order:** the frame's *Overlap with the release* sets the order of merges against #1698, which writes the same number into the version file.
- **Branch:** cut from `origin/release/next` at `0f12e4ff3` on 2026-12-21.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.66.0.
