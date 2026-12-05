# Routing: 1796425185-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/793-a-person-cannot-search-for-a-shared-workflow-or-inspector-module-nor-see-who-uses-one |

Answered 2026-12-05 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-04 in the one batch of release 0.4.0's request, which the owner opened with "다음 마일스톤 만들어서 진행하려하는데 어떤거할 차례야?" and then "진행해":
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "release 브랜치로 merge", which the question stated as the session merging each cleared work item into `release/v0.4.0` with `agentic pr-merge`, a squash pinned to its head;
- to the question of the release: "0.4.0, 태그까지 위임", which the question stated as release 0.4.0 cut from `main` at `6cfd2936`, and the settle, the merge of the release pull request into `main` and the tag `v0.4.0` by the orchestrator;
- to the question of the scope: "15개, real은 내가", which the question stated as the milestone `workflows: a person's own, and shared` with #508 and #542, where every run on a real login is the owner's, and no agent of this release runs a real `claude` login session.

#793 was split from #351 by #351's frame on 2026-12-04 and placed in the milestone `release: 0.4.0`.

- **The issue:** #793.
- **Planning: a framer**: how the search reads `gh`, what a publishing repository's mark is, and how the count of users is read are left to the frame by the issue.
- **Implementation: a crafter**: the search, the mark and the count, in the daemon and the Shared workflows dialog.
- **Review: the review chain**: it adds what a person sees and a call to GitHub, so it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above. It stands on #351's H1 and H2, whose work is on `origin/feat/351-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated`; its frame reads that branch until it merges, and its build waits for that merge.
- **Branch:** cut from `origin/release/v0.4.0` at `e06ab5cf` on 2026-12-05.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.50.2.
