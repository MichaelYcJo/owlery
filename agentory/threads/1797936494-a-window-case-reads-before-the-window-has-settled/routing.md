# Routing: 1797936494-a-window-case-reads-before-the-window-has-settled

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1800-a-window-case-reads-before-the-window-has-settled |

Answered 2026-12-22 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this release over, verbatim, of 2026-12-22: "태그까지 끝나면 다음 마일스톤도 쭉 진행해줘" (once the tag is done, go straight on with the next milestone too), then "다음 마일스톤도 main 병합이랑 태그까지 쭉 진행해줘" (go straight on to the merge into main and the tag for the next milestone too), then "쭉 진행해줘 병렬로진행해" (go straight on, and in parallel). The orchestrator reads them as the mode `agentic` for the issues of `release: 0.17.1`, and as the merge of each cleared pull request into `release/next`, of the release's pull request into `main` and of its tag by the orchestrator.

The work item takes two issues of one subject, #1800 and #1816: a case reads the window or the client's lists before they show what it expects, and in two of the three cases the window itself may be what a person would see go wrong.

The session draws the plan, since the issues name each case and what it owes. A crafter builds it, since the build goes on beside other work of the release.

The crafter, the proofer and the inspector run on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). It stood at release 0.17.0's settle when the branch was cut, and nothing of this work merges before that release's tag.
