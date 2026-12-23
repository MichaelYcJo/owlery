# Routing: 1798035599-a-field-a-build-does-not-know-survives-a-write

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/283-a-field-a-build-does-not-know-survives-a-write |

Answered 2026-12-23 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-23: "태그까지 끝나면 다음 마일스톤도 쭉 진행해줘" (once the tag is done, go straight on through the next milestone too), said while release 0.19.0 waited for its hosted checks. Earlier the same day the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic` and as the merge of the cleared pull request into `release/next` by the orchestrator. They do not name the release's merge into `main` or its tag.

The work item takes #283, a part of #1306. The framer of #281 drew it first and cut it out, since the two together are more than one pull request finishes. A framer draws it again because nine files were weighed for it, of which it takes two, and it stands on the module #281 adds.

The frame is drawn while #281's pull request waits for its gate and its inspection, reading that branch without merging it. The build waits for #281's squash merge.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
