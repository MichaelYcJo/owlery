# Routing: 1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/801-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree |

Answered 2026-12-04 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-04 in the one batch of release 0.4.0's request, which the owner opened with "다음 마일스톤 만들어서 진행하려하는데 어떤거할 차례야?" and then "진행해":
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "release 브랜치로 merge", which the question stated as the session merging each cleared work item into `release/v0.4.0` with `agentic pr-merge`, a squash pinned to its head;
- to the question of the release: "0.4.0, 태그까지 위임", which the question stated as release 0.4.0 cut from `main` at `6cfd2936`, and the settle, the merge of the release pull request into `main` and the tag `v0.4.0` by the orchestrator;
- to the question of the scope: "15개, real은 내가", which the question stated as the milestone `workflows: a person's own, and shared` with #508 and #542, where every run on a real login is the owner's: #493 and #699's last Done-when line (split out as #742) stand in `owner: by hand`, and no agent of this release runs a real `claude` login session.

The milestone `release: 0.4.0` (number 24) holds this work item's issues, with the release's tracks in its description.

- **The issue:** #801, placed in release 0.4.0 by the owner on 2026-12-04: "그렇게하자", answering the orchestrator's proposal to put #801 in this release.
- **Planning: a framer**: the rule is the owner's ("같은것이 3번째 반복되면 3번째부터로하는거어때?", 2026-12-04), and where it stands in three texts, whether `regression:` stays a signal of its own and the cases are the frame's to decide.
- **Implementation: a crafter**: it changes the bundle's orchestrator text, the docs in two languages and the daemon's reading of finding chains; a builder separate from the framer keeps the plan and the build apart.
- **Review: the review chain**: a rule the daemon's chain reads changes, so rounds read the build.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above. It overlaps #700's item 1 (#542), which changes the bundle's review and fix-pass texts; the frame states the order.
- **Branch:** cut from `origin/release/v0.4.0` at `6cfd2936` on 2026-12-04.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.50.2.
