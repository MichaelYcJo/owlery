# Routing: 1797850096-after-a-word-the-release-row-says-only-what-holds

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1777-after-a-word-the-release-row-says-only-what-holds |

Answered 2026-12-21 by the orchestrator, before the first edit.

## Why this way

The owner's words that start this release, in the session of 2026-12-21, as typed: "다음 마일스톤 진행하자" (let's go on with the next milestone). To the release's opening batch the same day the owner answered question 1 "agentic (Recommended)", question 3 "release/next에 병합" (merge into release/next), and the question of who merges the release into `main` and tags it "오케스트레이터에게 위임" (delegate to the orchestrator). The orchestrator takes these as the mode `agentic` for release 0.16.0, the merge of each work item into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #1777: fix: after a person's word on a release's number the row and the body say what no longer holds, and a release an earlier build took past its number can settle twice. The orchestrator filed it on 2026-12-21 from review round 1 of #1699, whose four deferred `should` findings it holds, into milestone `release: 0.16.0`, since the first of them makes the release's new dialog say what is false.
- **Planning: a framer**, since item 3 leaves a design choice open (how this build reads an open release whose number an earlier build took and whose settle may have started).
- **Implementation: a crafter**, since other work items of the release run beside it.
- **Review: the review chain**, since the work changes what the release's close and its pull request's body say.
- **Destination: a pull request into `release/next`**, the integration branch, **Automation: yes**, and **Merge: the orchestrator**, on the answers above.
- **Version:** no work item of this release moves the version; the settle's commit moves it.
- **Order:** this work changes code #1699 adds, so its build waits for #1699's merge; its frame reads #1699's branch. #1698 changes the same stretch of `daemon-release-close.ts`.
- **Branch:** cut from `origin/release/next` at `a53717871` on 2026-12-21.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.66.0.
