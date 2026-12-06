# Routing: 1796528573-line-comments-view-composer-case-presses-a-line-while-the-tab-draws-again

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/964-line-comments-view-composer-case-presses-a-line-while-the-tab-draws-again |

Answered 2026-12-06 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-05 in the one batch of release 0.5.0's request, which the owner opened with "그럼 다음 마일스톤 할까하는데 어떻게 만들어서 진행하는게 좋을까?":
- to the question of the release and its scope: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯";
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "오케스트레이터가 merge (Recommended)";
- and, before the owner slept that night, of the backlog and the run: "알아서 분류하고 마무리하고 계속 작업진행해 나 잘거야".

- **The issue:** #964. Its case failed on the hosted runner's `app` job of #965 after #965 merged, so it now fails on `release/v0.5.0` itself and would fail the pull requests of #64, #67 and the release; the orchestrator moved it into the milestone `release: 0.5.0` on 2026-12-06.
- **Planning: the session**: the issue fixes the change at its coordinate, the composer case of `apps/desktop/test/line-comments-view.test.ts`, and its *Done when*. The product's full redraw that the case meets is #962, which stays in milestone 7.
- **Implementation: a crafter**: the case must be made red under the runner's conditions before it is fixed, as #65's CI fix did, which is more than this session should hold beside the release's other items.
- **Review: straight to the PR**: the change is small by *A small change*: it changes a test file and none outside its tests and records; the case it fixes is the test that holds the behaviour; and it alters no format another program reads. The broad gate and the inspector still run.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above.
- **Branch:** cut from `origin/release/v0.5.0` at `15fe2247c` on 2026-12-06.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and *A small change*, AgenticSeal 0.51.0.
