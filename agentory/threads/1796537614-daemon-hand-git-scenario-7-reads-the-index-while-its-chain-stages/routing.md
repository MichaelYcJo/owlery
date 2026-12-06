# Routing: 1796537614-daemon-hand-git-scenario-7-reads-the-index-while-its-chain-stages

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/963-daemon-hand-git-scenario-7-reads-the-index-while-its-chain-stages |

Answered 2026-12-06 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-05 in the one batch of release 0.5.0's request, which the owner opened with "그럼 다음 마일스톤 할까하는데 어떻게 만들어서 진행하는게 좋을까?":
- to the question of the release and its scope: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯";
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "오케스트레이터가 merge (Recommended)";
- and, before the owner slept that night, of the backlog and the run: "알아서 분류하고 마무리하고 계속 작업진행해 나 잘거야".

- **The issue:** #963. Its case failed on three branches on 2026-12-06, the last in #64's broad gate, so it would stop the broad gates of #64, #67 and the release; the orchestrator moved it into the milestone `release: 0.5.0` on 2026-12-06.
- **Planning: the session**: the issue fixes the change at its coordinate, scenario 7 of `apps/desktop/test/daemon-hand-git.test.ts`, and its *Done when*.
- **Implementation: a crafter**: the case must be made red before it is fixed, and the cause read from the daemon's chain and staging, which is more than this session should hold beside the release's other items.
- **Review: straight to the PR**: the change is expected small by *A small change*: a test file, or one file of the daemon with fewer than 50 lines where the cause is the product's, held by the case it fixes, and no format another program reads. Where the cause turns out larger, the session routes it again.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above.
- **Branch:** cut from `origin/release/v0.5.0` at `9f5ff5a17` on 2026-12-06.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and *A small change*, AgenticSeal 0.51.0.
