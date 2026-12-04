# Routing: 1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/653-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner |

Answered 2026-12-04 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-04 in the one batch of release 0.4.0's request, which the owner opened with "다음 마일스톤 만들어서 진행하려하는데 어떤거할 차례야?" and then "진행해":
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "release 브랜치로 merge", which the question stated as the session merging each cleared work item into `release/v0.4.0` with `agentic pr-merge`, a squash pinned to its head;
- to the question of the release: "0.4.0, 태그까지 위임", which the question stated as release 0.4.0 cut from `main` at `6cfd2936`, and the settle, the merge of the release pull request into `main` and the tag `v0.4.0` by the orchestrator;
- to the question of the scope: "15개, real은 내가", which the question stated as the milestone `workflows: a person's own, and shared` with #508 and #542, where every run on a real login is the owner's: #493 and #699's last Done-when line (split out as #742) stand in `owner: by hand`, and no agent of this release runs a real `claude` login session.

The milestone `release: 0.4.0` (number 24) holds this work item's issues, with the release's tracks in its description.

- **The issue:** #653, `terminal-basics.test.ts` reads no keyboard in a pane after Cancel on GitHub's hosted runner. On 2026-12-04 it failed three attempts in three of PR #803's run 47246215086 at the same read, and passed three runs in three of the same build on a local machine, so it blocks every pull request of the release from a green `app` job; the orchestrator added #653 to release 0.4.0 that day, since the release merges only on green checks.
- **Planning: a framer**: the cause is not known, and naming it with a hosted run is the issue's first *Done when* line, so the framer reads the case, the dialog's close and the focus of a pane before anything is built.
- **Implementation: a crafter**: the fix's size is not known before the cause; a crafter builds it, and may open a draft pull request to read hosted runs, since only a hosted run shows the failure.
- **Review: the review chain**: the fix touches a built-app case or the renderer's focus, which a round reads like any change.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above.
- **Branch:** cut from `origin/release/v0.4.0` at `6cfd2936` on 2026-12-04.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.50.2.
