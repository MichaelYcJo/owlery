# Routing: 1797934796-a-delegated-merge-waits-while-its-release-closes

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/1739-a-delegated-merge-waits-while-its-release-closes |

Answered 2026-12-22 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this release over, verbatim, of 2026-12-22: "태그까지 끝나면 다음 마일스톤도 쭉 진행해줘" (once the tag is done, go straight on with the next milestone too), then "다음 마일스톤도 main 병합이랑 태그까지 쭉 진행해줘" (go straight on to the merge into main and the tag for the next milestone too). The orchestrator reads them as the mode `agentic` for the issues of `release: 0.17.1`, and as the merge of each cleared pull request into `release/next`, of the release's pull request into `main` and of its tag by the orchestrator.

A framer draws the plan because the issue leaves open what the daemon reads as a closing release at each merge it makes, what holds where the release's state cannot be read, and what ends the hold.

The framer, the crafter, the proofer and the inspector run on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). It stood at release 0.17.0's settle when the branch was cut, and nothing of this work merges before that release's tag.
