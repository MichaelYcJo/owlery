# Routing: 1797662782-a-cut-short-snapshot-run-leaves-its-filter-spinning

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1603-a-cut-short-snapshot-run-leaves-its-filter-spinning |

Answered 2026-12-19 by the orchestrator, before the first edit.

## Why this way

The owner's words that start the release, in this session on 2026-12-19, as typed: "다음민일스톤만들어서진행힌자" (make the next milestone and run it). The orchestrator then put the opening batch's three questions, which the owner declined, writing "진행해" (go ahead). The orchestrator takes that as the mode `agentic` and the merge of each work item into the release branch by the orchestrator. The release's merge into `main` and its tag got no answer, so they stay the owner's. The orchestrator filed #1603 into the release on 2026-12-19, after ten leaked filters of this file held the machine's load near 190 through the release's gates.

- **The issue:** #1603: test: a cut-short run of the snapshot's cases leaves its hanging filter spinning a core forever
- **Planning: the session**, since the issue names the place, the filter script of `apps/desktop/test/worktree-snapshot.test.ts#hangingFilter`, and what stands there after: a filter that ends where its run was cut short. The frame corrects the issue's first and second *Done when* items, which named the wrong end (`frame/design.md` G2).
- **Implementation: the session**, one phase of one file.
- **Review: the review chain** with one review, since the work changes a case's fixture that four cases read.
- **Destination: a pull request into the release branch**, **Automation: yes**, and **Merge: the orchestrator**, on the words above.
- **Order:** beside #139, which touches no file of this work.
- **Branch:** cut from `origin/release/v0.11.0` at `42961237b` on 2026-12-19.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.63.2.
