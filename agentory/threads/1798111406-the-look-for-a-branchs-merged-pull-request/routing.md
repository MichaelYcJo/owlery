# Routing: 1798111406-the-look-for-a-branchs-merged-pull-request

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1943-the-look-for-a-branchs-merged-pull-request |

Answered 2026-12-24 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-24: "릴리스 끝나면 0.19.6도 태그까지 쭉 진행해줘" (once the release is done, go straight on with 0.19.6 too, through its tag). The orchestrator reads them as the mode `agentic`, in which the owner had the release before run, as the merge of the cleared pull request into `release/next` by the orchestrator, and as the merge of release 0.19.6 into `main` and its tag.

The work item takes #1943 and #1953 together: both change which merged pull request is read as the branch's own, and one test of that serves the look and the last read before a pull request opens.

- **Planning** `framer`: #1953 leaves open whether another base is passed over or named.
- **Implementation** `crafter`: nine work items of the release run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the change is to what the app or a check does, or to a case that holds it.

The frame is drawn while release 0.19.5's pull request waits for its checks. Nothing of this work merges into `release/next` before `v0.19.5` is tagged.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
