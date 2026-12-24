# Routing: 1798062720-the-changes-tab-keeps-the-persons-place

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1301-the-changes-tab-keeps-the-persons-place |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "0.19.2 끝나면 다음 마일스톤도 태그까지 쭉 진행해줘" (once 0.19.2 is done, go straight on with the next milestone too, through its tag). On 2026-12-23 the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.3 into `main` and its tag.

The work item takes #1301 with its parts #962, #961, #1000, #952 and #958: one draw of the Changes tab's list produces the five symptoms. Where the parts are more than one pull request holds, the frame cuts them. A framer draws it because the parts have to be fixed in an order.

The frame is drawn while release 0.19.2's pull request into `main` runs its checks. Nothing of this work merges into `release/next` before `v0.19.2` is tagged.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
