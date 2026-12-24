# Routing: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1807-a-daemon-that-ends-before-a-commit-decides-twice |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "0.19.3 끝나면 다음 마일스톤도 태그까지 쭉 진행해줘" (once 0.19.3 is done, go straight on with the next milestone too, through its tag). On 2026-12-23 the owner had said "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode). The orchestrator reads them as the mode `agentic`, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.4 into `main` and its tag.

The work item takes #1807 with #660: both are the time between the write of a decision and its commit. A framer draws it because what a restart may take out has to be told from a person's own words.

The frame is drawn while the last work item of release 0.19.3 is in review. Nothing of this work merges into `release/next` before `v0.19.3` is tagged.

Every party runs on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
