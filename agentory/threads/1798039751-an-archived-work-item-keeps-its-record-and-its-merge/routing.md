# Routing: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1884-an-archived-work-item-keeps-its-record-and-its-merge |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "그리고다음 마일스톤만들고 릴리즈재면 바로끝까지(릴리즈태그) ㄱㅊㄴ" (and make the next milestone, and once the release is out go straight to its end, the release's tag), then "끝까지진행해" (go on to the end). On 2026-12-23 the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.2 into `main` and its tag.

The work item takes #1884, #1878 and #1877: each is something Owlery loses of a work item that was archived or whose folder is gone. A framer drew it with all three. On 2026-12-24 the orchestrator cut #1884 out into a work item of its own at the cut the frame names, since #1878 and #1877 were built and #1884 waited for #1892 and #1894 (`CLAUDE.md`, the rule on a unit of work that stays small).

The frame is drawn while release 0.19.1 finishes. Nothing of this work merges into `release/next` before `v0.19.1` is tagged.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
