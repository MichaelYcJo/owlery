# Routing: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1842-a-decision-reversed-after-the-merge-reaches-a-settle |

Answered 2026-12-23 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-23: "태그까지 끝나면 다음 마일스톤도 쭉 진행해줘" (once the tag is done, go straight on through the next milestone too), said while release 0.19.0 waited for its hosted checks. Earlier the same day the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic` and as the merge of the cleared pull request into `release/next` by the orchestrator. They do not name the release's merge into `main` or its tag.

The work item takes #1842, #1859 and #1857. A framer draws the plan because the issues leave open how a reversal made after the merge reaches a record a settle reads, or how the view says that it does not, and the three meet in the dialog that carries a decision to an issue.

The crafter of phase 1 runs on Sonnet, since that phase is the smallest. Every other party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The frame is drawn while release 0.19.0 waits for its hosted checks, and nothing of this work merges before that release's tag.
