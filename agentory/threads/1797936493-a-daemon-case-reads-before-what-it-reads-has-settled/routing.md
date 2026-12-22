# Routing: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1755-a-daemon-case-reads-before-what-it-reads-has-settled |

Answered 2026-12-22 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this release over, verbatim, of 2026-12-22: "태그까지 끝나면 다음 마일스톤도 쭉 진행해줘" (once the tag is done, go straight on with the next milestone too), then "다음 마일스톤도 main 병합이랑 태그까지 쭉 진행해줘" (go straight on to the merge into main and the tag for the next milestone too), then "쭉 진행해줘 병렬로진행해" (go straight on, and in parallel). The orchestrator reads them as the mode `agentic` for the issues of `release: 0.17.1`, and as the merge of each cleared pull request into `release/next`, of the release's pull request into `main` and of its tag by the orchestrator.

The work item takes four issues of one subject, #1755, #1815, #1753 and #1812: a case of the daemon or its hook reads, counts, cleans up or is cut before what it stands on has settled. Apart, each would take a gate and an inspection for a few lines.

The session draws the plan, since the issues name each case and what it owes. A crafter builds it, since the build goes on beside other work of the release.

The crafter, the proofer and the inspector run on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). It stood at release 0.17.0's settle when the branch was cut, and nothing of this work merges before that release's tag.
