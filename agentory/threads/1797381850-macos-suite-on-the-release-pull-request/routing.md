# Routing: 1797381850-macos-suite-on-the-release-pull-request

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | chore/1334-macos-suite-on-the-release-pull-request |

Answered 2026-12-16 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the release's work, in this session on 2026-12-15: "나 외출할건데 알아서 마무리하고 미리 다음 마일스톤까지 만들고 이거 마무리다하고 릴리즈하면 알아서 다음 마일스톤 만들게할까/", then "정확히는 다음 마일스톤 알아서 쭉쭉 진행하게".

The owner's words that ask for this work, in this session on 2026-12-16, after the orchestrator read why hosted macOS jobs went unstarted: "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?". The orchestrator answered that Owlery is a macOS app, so Windows would run nothing of worth, and proposed keeping the hosted macOS run of the suite for the release's pull request into `main` alone. The owner answered: "그렇게하자".

- **The issue:** #1334: a pull request into a release branch waited on hosted macOS jobs that GitHub gave no runner, for a suite the broad gate already ran.
- **Planning: a framer**, on Opus, since the work changes the policy of which runs `check` makes (`docs/testing.md`) and the cases that read the workflow.
- **Implementation: a crafter**, and **Review: the review chain**.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the delegation above.
- **Order:** first of the open work items to merge, so the pull requests after it wait on no macOS job.
- **Branch:** cut from `origin/release/v0.9.0` at `28108f734` on 2026-12-16.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.60.1.
