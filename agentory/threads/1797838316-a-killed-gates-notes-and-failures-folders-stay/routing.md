# Routing: 1797838316-a-killed-gates-notes-and-failures-folders-stay

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/615-a-killed-gates-notes-and-failures-folders-stay |

Answered 2026-12-21 by the orchestrator, before the first edit.

## Why this way

The owner's words that start this release, in the session of 2026-12-21, as typed: "다음 마일스톤 진행하자" (let's go on with the next milestone). To the release's opening batch the same day the owner answered question 1 "agentic (Recommended)", question 3 "release/next에 병합" (merge into release/next), and the question of who merges the release into `main` and tags it "오케스트레이터에게 위임" (delegate to the orchestrator). The orchestrator takes these as the mode `agentic` for release 0.16.0, the merge of each work item into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator.

- **The issue:** #615: fix: a gate's notes folder and the gate's record folder stay in the temporary folder where the process that made them is killed, a part of #1303.
- **Planning: a framer**, since the issue reports a symptom, and #604's folder of each gate's own (merged in release 0.12.0 as #1628) may already change what produces it; the framer reads what stands now before it frames a fix.
- **Implementation: a crafter**, since six work items of the release run beside each other and the orchestrator cannot hold their builds beside the run.
- **Review: the review chain**, since the work changes what the daemon or the gate removes from the machine.
- **Destination: a pull request into `release/next`**, the integration branch, **Automation: yes**, and **Merge: the orchestrator**, on the answers above.
- **Version:** no work item of this release moves the version; the release takes its number at its cut and the settle's commit moves it (`docs/roadmap.md` *Releases and the tracker*).
- **Order:** the frame's *Overlap with the release* sets the order of merges against #602, #603 and #1620, which touch the gate's and the runner's folders.
- **Branch:** cut from `origin/release/next` at `0f12e4ff3` on 2026-12-21.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.66.0.
