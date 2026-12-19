# Routing: 1797646415-the-ledger-can-be-read-only-inside-the-app

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/76-the-ledger-can-be-read-only-inside-the-app |

Answered 2026-12-19 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the release, in this session on 2026-12-19, as typed: "다음민일스톤만들어서진행힌자" (make the next milestone and run it). The orchestrator then put the opening batch's three questions, which the owner declined, writing "진행해" (go ahead). The orchestrator takes that as the mode `agentic` and the merge of each work item into the release branch by the orchestrator. The release's merge into `main` and its tag got no answer, so they stay the owner's. The owner then asked "마일스톤5에서도 가져와야하는거아니야?" and, asked whether to add #139 and #1096 and move the number to 0.11.0, answered "ㅇㅇ" (yes). Later the same day the owner asked "마일스톤5. 2개남았던데 그거까지여기로가져오는건어때?" (milestone 5 has two left; how about bringing those here too?). Of the two, #76 is a work item, and #1313 holds the parts of the daemon's whole release and closes with them, so #76 joins the release.

- **The issue:** #76: feat: the ledger can be read only inside the app
- **Planning: a framer**, on Fable, since the export decides what of the ledger leaves the machine, and the place it is published is an open decision of `docs/roadmap.md` the owner settles.
- **Implementation: a crafter**, and **Review: the review chain** with one review, since the work changes what the daemon writes.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** milestone 5's track; it merges after #1566, which moved the version.
- **Branch:** cut from `origin/release/v0.11.0` at `ed6fa1044` on 2026-12-19.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and `skills/implement/merge-order.md`, AgenticSeal 0.63.2.
