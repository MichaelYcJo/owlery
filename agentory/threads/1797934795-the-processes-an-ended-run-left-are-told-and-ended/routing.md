# Routing: 1797934795-the-processes-an-ended-run-left-are-told-and-ended

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1760-the-processes-an-ended-run-left-are-told-and-ended |

Answered 2026-12-22 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this release over, verbatim, of 2026-12-22: "태그까지 끝나면 다음 마일스톤도 쭉 진행해줘" (once the tag is done, go straight on with the next milestone too), then "다음 마일스톤도 main 병합이랑 태그까지 쭉 진행해줘" (go straight on to the merge into main and the tag for the next milestone too). The orchestrator reads them as the mode `agentic` for the issues of `release: 0.17.1`, and as the merge of each cleared pull request into `release/next`, of the release's pull request into `main` and of its tag by the orchestrator.

The work item takes three issues, #1760, #1781 and #1761, which change one reading: which process of the machine an ended run left. #1760 tells it by the id in the run's folder's name, #1781 states it in the documents, and #1761 ends such a process. Apart, each would take a gate and an inspection over the same module.

The owner answered #1761's question on 2026-12-22. The orchestrator had recommended that Owlery end only the processes a run made that has ended itself, and leave a record of each one it ended: "ㅇㅇ 1761도 권장하는대로 넣어서 진행해줘".

A framer draws the plan because the issues leave open when a process is ended, by which signal, and how a process is told again right before it is ended.

The framer, the crafter, the proofer and the inspector run on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). It stood at release 0.17.0's settle when the branch was cut, and nothing of this work merges before that release's tag.
