# Routing: 1797457420-stopped-pull-request-stage-restart

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1374-stopped-pull-request-stage-restart |

Answered 2026-12-17 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-15, before the owner went out: "나 외출할건데 알아서 마무리하고 미리 다음 마일스톤까지 만들고 이거 마무리다하고 릴리즈하면 알아서 다음 마일스톤 만들게할까/", then "정확히는 다음 마일스톤 알아서 쭉쭉 진행하게". Release 0.9.0 closed on 2026-12-17 (#1381, tag v0.9.0), and the orchestrator opened `release: 0.10.0` with its number, issues and order in the milestone's description. That delegation answers the opening batch: each cleared work item merges into `release/v0.10.0` by the orchestrator, and nothing merges into `main` but the release's pull request.

- **The issue:** #1374: a pull request stage stopped after its push can never start again, so the pull request keeps its old body.
- **Planning: a framer**, on Opus. No Fable framer was asked for, and asking would hold a run the owner left unattended.
- **Implementation: a crafter**, and **Review: the review chain**, since the work changes what the daemon or the window does.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the delegation above.
- **Order:** track 1 of the milestone; its build merges the base once #1375's version move has merged.
- **Branch:** cut from `origin/release/v0.10.0` at `77ade5581` on 2026-12-17.

- **Carried to release 0.10.1** on 2026-12-17: the pull request goes into `release/v0.10.1`, after #1383, which carries 0.10.1's version move, and before #1388, which stands on this work's retry control. The owner's answer to the opening batch of that day's request ("다음 마일스톤 진행하자") gave the run on the real path to the orchestrator as a probe pull request ("probe PR로 실행") and kept `Merge` `the orchestrator` ("release 브랜치에 머지").

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.60.2.
