# Routing: 1798182941-the-pane-links-cases-wait-on-what-they-read

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/879-the-pane-links-cases-wait-on-what-they-read |

Answered 2026-12-25 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, all of 2026-12-25: "0.20.0 끝나면 다음 마일스톤도 만들어서 계속 진행해" (when 0.20.0 ends, make the next milestone too and go on), "0.20.0 다음 마일스톤도 태그까지 쭉 진행해줘" (take the milestone after 0.20.0 through to its tag too), and "다음 마일스톤 지금 미리 만들고 설계부터 시작해" (make the next milestone now, ahead, and start with the design). The orchestrator reads them as release 0.20.0 was handed over: the mode `agentic`, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of release 0.21.0 into `main` and its tag. The orchestrator chose the release's issues under the same words.

The work item takes #879 and #1681 together: both are cases of one file, `apps/desktop/test/pane-links.test.ts`, that miss a link's card or its leaving.

- **Planning** `framer`: what produces the fault, and what the choice costs a person, has to be read in the tree before the work is chosen. The framer runs on the session's model: the design is bounded by one surface.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the change is to what the app does on a person's machine, or to what its checks hold.

The frame is drawn while release 0.20.0 is built and reviewed. Nothing of this work merges into `release/next` before `v0.20.0` is tagged.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
