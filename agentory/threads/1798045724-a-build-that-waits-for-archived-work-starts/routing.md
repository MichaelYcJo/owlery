# Routing: 1798045724-a-build-that-waits-for-archived-work-starts

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1884-a-build-that-waits-for-archived-work-starts |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "그리고다음 마일스톤만들고 릴리즈재면 바로끝까지(릴리즈태그) ㄱㅊㄴ" (and make the next milestone, and once the release is out go straight to its end, the release's tag), then "끝까지진행해" (go on to the end). On 2026-12-23 the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.2 into `main` and its tag.

The work item takes #1884 alone. A framer drew it with #1878 and #1877 as the first phase of one work item, and on 2026-12-24 the orchestrator cut it out at the cut that frame names, since the other two were built and this one waits for #1892 and #1894. A framer draws it again from that frame.

The frame is drawn while release 0.19.1 finishes. Nothing of this work merges into `release/next` before `v0.19.1` is tagged.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
