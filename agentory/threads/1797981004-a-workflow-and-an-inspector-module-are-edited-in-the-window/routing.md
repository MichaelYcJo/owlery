# Routing: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/350-a-workflow-and-an-inspector-module-are-edited-in-the-window |

Answered 2026-12-23 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-23: "그렇게하자" (let's do that) to the issues proposed for release 0.18.0, then "혹시모르니까 그다음다음 마일스톤까지만들고 거까지 계속이어서 진행하는걸로하자" (make the milestone after that too, and go on through it), then "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (take Fable for a framer where it is needed, and run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, and as the merge of the cleared pull request into `release/next`, of the release's pull request into `main` and of its tag by the orchestrator.

The work item takes #350. A framer draws the plan because the editor is a new surface of the window with choices the issue leaves open: how a draft is read by the loaders before it is saved, what is chosen and not typed, and what a save says of the work items it changes.

The framer runs on Fable, since those choices shape a surface a person uses and every later step builds on them. The proofer, the inspector and the crafter run on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The frame is drawn while release 0.17.1 ends, and nothing of this work merges before the tag of release 0.18.0.
