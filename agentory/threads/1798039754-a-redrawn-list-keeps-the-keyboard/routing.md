# Routing: 1798039754-a-redrawn-list-keeps-the-keyboard

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1855-a-redrawn-list-keeps-the-keyboard |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "그리고다음 마일스톤만들고 릴리즈재면 바로끝까지(릴리즈태그) ㄱㅊㄴ" (and make the next milestone, and once the release is out go straight to its end, the release's tag), then "끝까지진행해" (go on to the end). On 2026-12-23 the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.2 into `main` and its tag.

The work item takes #1855 and #1538: one cause was read in the code for both, a list that is drawn again and drops the element that holds the keyboard. A framer draws it because the cause stands in several lists of the window.

The frame is drawn while release 0.19.1 finishes. Nothing of this work merges into `release/next` before `v0.19.1` is tagged.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
