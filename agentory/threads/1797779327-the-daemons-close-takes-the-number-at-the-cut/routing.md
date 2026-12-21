# Routing: 1797779327-the-daemons-close-takes-the-number-at-the-cut

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1673-the-daemons-close-takes-the-number-at-the-cut |

Answered 2026-12-20 by the orchestrator, before the first edit.

## Why this way

The owner's words that lay out and run this release, in the sessions of 2026-12-20, as typed: "없는것들 순으로 마일스톤 쭉 배치해봐 그리고 이것들 먼저 끝내자" (lay the milestones out in the order of what is missing, and finish these first), "확인필요한거있으면 지금 말해줘 다 agentic으로진행하면돼" (tell me now what needs checking; run it all agentic), "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself), then "다음 마일스톤 이어서 진행하자" (let's carry on with the next milestone) and "나 잘건데 다음 마일스톤 이어서 계속 할수있지?" (I'm going to sleep; you can carry on with the next milestone, right?). The orchestrator takes these as the mode `agentic` for release 0.15.0, the merge of each work item into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #1673: feat: the daemon's close cannot take a release's number at its cut from what the integration branch gained
- **Planning: a framer**, on Fable, since the work is a part of #1313, the daemon's run of a whole release, whose designs go to a Fable framer.
- **Implementation: a crafter**, and **Review: the review chain**, since the work changes what the daemon reads and writes.
- **Destination: a pull request into `release/next`**, the integration branch, **Automation: yes**, and **Merge: the orchestrator**, on the words above. The pull request merges only after release 0.14.0 is cut from `release/next` (its settle pull request merged), so that 0.14.0 holds none of 0.15.0's work.
- **Order:** framed after #1672's frame was committed (`bb37e3c46` on `origin/feat/1672-the-daemon-opens-a-release-on-the-integration-branch`), since the close takes the number at the cut on the integration branch #1672 opens; each frame's *Overlap with the release* sets the order of merges.
- **Branch:** cut from `origin/release/next` at `c1e9fbace` on 2026-12-21.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.64.0.
