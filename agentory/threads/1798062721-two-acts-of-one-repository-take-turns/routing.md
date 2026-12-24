# Routing: 1798062721-two-acts-of-one-repository-take-turns

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1569-two-acts-of-one-repository-take-turns |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "0.19.2 끝나면 다음 마일스톤도 태그까지 쭉 진행해줘" (once 0.19.2 is done, go straight on with the next milestone too, through its tag). On 2026-12-23 the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.3 into `main` and its tag.

The work item takes #1569, #956, #967 and #987: in each, two acts of the daemon write in one repository or one worktree with nothing ordering them. #193 stays with #1299, since it reaches the chain command of a pane. A framer draws it because where a turn belongs decides all four.

The frame is drawn while release 0.19.2's pull request into `main` runs its checks. Nothing of this work merges into `release/next` before `v0.19.2` is tagged.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
