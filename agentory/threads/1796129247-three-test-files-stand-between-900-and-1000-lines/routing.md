# Routing: 1796129247-three-test-files-stand-between-900-and-1000-lines

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | refactor/572-three-test-files-stand-between-900-and-1000-lines |

Answered 2026-12-02 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #572 is in the milestone *release: 0.3.2*, whose description names the release's set and order.

The owner's words that hand the release over, on 2026-12-01: "새 세션은 settle release → release/v0.3.2 를 자르고 #570 #564로 넘어갑니다". To the merge, in the batch put before that session's first edit: "release 브랜치에 머지 (Recommended)", which delegates the merge of this work item's pull request into `release/v0.3.2` once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's. To the release's set: "AI가 정하고 기록", which leaves the release's number and its issues to the orchestrator, with its grounds in the milestone's description. To the models, the same night: "정말 별거아닌 가벼운거면 sonnet으로 빨리빨리 처리하는것도 방법이될거같아".

The files this issue cuts are changed by #564 (`refactor/564-importers-and-comments-still-name-the-old-paths`, pull request #625, cleared and not merged), which re-points imports and comments in `chain-run.ts`, `chain-judgments.test.ts`, `repositories.test.ts`, `chain-pull-request.test.ts` and `chain-start.test.ts`. The frame reads that branch with `git show origin/<branch>:<path>`; the build waits for #564's squash merge and takes it by merging the base.

- **Planning: a framer**, on Opus: where each cut falls is meaning, judged against the subjects the file's cases or code read and the line rule of `docs/architecture.md` *Overall layout*.
- **Implementation: a crafter**, on Opus: the change moves code whole across files and re-points their importers; it is no text fix, so the owner's Sonnet allowance does not cover it.
- **Review: the review chain**, a reader independent of the build checks the change against the issue's *Done when*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.2` at `5e71528b` on 2026-12-02.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*.
