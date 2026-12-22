# Routing: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | perf/1790-half-of-the-rounds-stand-only-to-read-a-shoulds-fix |

Answered 2026-12-22 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The orchestrator had run the release's other work items one step at a time and asked whether it should merge the first pull request, #1799. The owner's words that hand this over, verbatim, of 2026-12-22: "ㅇㅇ 너가하고 계속 쭉쭉 진행해봐" (yes, you do it, and keep going straight on). The orchestrator reads them as the mode `agentic` for the issues of release 0.17.0 and as the merge of each cleared pull request into `release/next` by the orchestrator. They say nothing of the release's merge into `main` or its tag, which is asked when the release is cut.

A framer draws the plan because the issue leaves open how the daemon tells a small fix and what it does with the finding it defers. Its build waits for #1792, as the milestone's description orders.

The framer, the proofer and the inspector run on Opus, and the crafter on Opus, as the owner chose the models for this release.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
