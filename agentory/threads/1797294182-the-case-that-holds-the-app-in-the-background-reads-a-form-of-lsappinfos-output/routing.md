# Routing: 1797294182-the-case-that-holds-the-app-in-the-background-reads-a-form-of-lsappinfos-output

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1276-the-case-that-holds-the-app-in-the-background-reads-a-form-of-lsappinfos-output |

Answered 2026-12-15 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that put this issue into the release and delegate it, in this session on 2026-12-15, answering whether #1276 joins release 0.8.0 to be taken first: "응 0.8.0에 넣고 먼저 처리해". The run's opening batch of 2026-12-14 stands for the merge: "merge into the release branch".

- **The issue:** #1276. On macOS 27.3, `lsappinfo info -only ApplicationType <pid>` prints the whole block, where the app's kind stands as `type="UIElement"`, and no longer the line `"ApplicationType"="UIElement"` that `apps/desktop/test/korean-input.test.ts` expects. Every work item's first broad gate on a Mac with macOS 27.3 fails on that case. Its pull request carries `Closes #1276`.
- **Planning: none**; **Implementation: the session**: the change is one reading in one case, with no choice between designs, so no frame is drawn.
- **Review: the review chain**; **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above.
- **Order:** first, before the broad gates of #147 and #919.
- **Branch:** cut from `origin/release/v0.8.0` at `671c95094` on 2026-12-15.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
