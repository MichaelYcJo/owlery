# Routing: 1796100364-the-daemon-holds-every-subject-in-one-class

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | refactor/532-the-daemon-holds-every-subject-in-one-class |

Answered 2026-12-01 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #532 is in the milestone *milestone 3: hand over an issue*.

The owner's words that delegate the work, answered on 2026-12-01 in the batch put before the first edit of release 0.3.1:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge: "release 브랜치에 머지", which delegates the merge of this work item's pull request into the release branch once the inspector cleared it and every check on its head passed; the merge into `main` stays the owner's;
- to the release's number: "0.3.1 (Recommended)", set when the release branch was cut from `main` at `39d33ea2` on 2026-12-01;
- to the order: "#532·#558 먼저 (Recommended)", which runs #532 and #558 first and leaves #546, #542 and #543 until AgenticSeal releases the `kind:` and `recurs:` lines (the dated *Order* sections of those issues).

Issue #532 is routed as five work items, by *Under agentic*'s weighing of an issue whose parts each leave the tree whole at their own merge. Each part moves a different group of files under `apps/desktop/src` and `apps/desktop/test`, and every round of a part reads only its own range, where one work item of the whole issue would put every source and test file past 1,000 lines into each round's range. The parts:
- the daemon's root: `src/daemon/daemon.ts` and the test files that read it (worktree `owlery-wt-532-daemon`);
- the daemon's other modules past 1,000 lines and their test files (worktree `owlery-wt-532-modules`);
- the chain's judgment, `src/daemon/chain.ts`, and its test files (worktree `owlery-wt-532-chain`);
- the view, the files under `src/renderer` past 1,000 lines and their test files (worktree `owlery-wt-532-view`);
- the bound: the case that fails a file past 1,000 lines, the notice past 800, the policy section and the frame rule, which finishes #532 and merges after the four splits (worktree `owlery-wt-532-bound`).
Each part but the bound carries `Part of #532` in its `pr.md`.

- **Planning: a framer**, on Fable: which subjects `Daemon`'s methods fall into, where each module stands and how the handler table reaches them are open choices the issue leaves to the code.
- **Implementation: a crafter**: the diff moves several thousand lines, which the orchestrator could not hold beside five other work items; Opus, since a move of `Daemon`'s methods must keep every behaviour the suite holds.
- **Review: the review chain**: a reader independent of the build checks the promise that no behaviour changes and that `Daemon` holds no subject's logic, which the suite alone does not show.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer to question 3.
- **Branch:** cut from `origin/release/v0.3.1` at `39d33ea2` on 2026-12-01.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*.
