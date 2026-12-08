# Implementation Plan: the daemon's decisions split from their effects (#1044), its first part: the person's route

## Technical context

The tree as read at `174d592f`.

- `apps/desktop/src/daemon/daemon-route.ts`, whose `RouteSubject` holds the route's decisions between its reads and its effects (`frame/design.md` G3).
- `apps/desktop/src/daemon/word-tries.ts`, `apps/desktop/src/daemon/chain/routing.ts` and `apps/desktop/src/daemon/worktree-stands.ts`, whose functions the route already calls and whose cases stand (G4).
- `apps/desktop/src/daemon/daemon.ts` and `apps/desktop/src/daemon/daemon-handlers.ts`, which build `RouteSubject` and send it a client's `changeRoute`; `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/daemon/daemon-work-items.ts`, which call `RouteSubject.routeOwedOf` (G2).
- The route's test files under `apps/desktop/test/`: `daemon-route-commit.test.ts`, `daemon-route-commit-panes.test.ts`, their helpers in `daemon-route-commit-cases.ts`, `daemon-route-work-item.test.ts` and `chain-pane.test.ts` (G5).
- The checks of the tree the phase's commit meets (G7), and the `check:` lines `## Rule changes` changes (G8).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Split the route's decisions into `apps/desktop/src/daemon/route-change.ts`, which takes as values what `RouteSubject` reads, and have `RouteSubject` call them where it reads today, keeping every read, effect and their order | A decision that needs a read the subject takes after an await, such as the routing's text after `whyNoCommit`, is handed a value read too early. | chosen: G2 shows the decision has no entry of its own because it stands inside the subject's async method. A function of values gives it one, and the case of each arm is a call under the guard of `logic` (`docs/testing.md` *The layers*). The failure is met by the next row. |
| Take the commit's plan from what the subject reads in the worktree's turn, after `whyNoCommit`, as today | None found: the plan is the same function of the same values, called at the same moment. | chosen: "commits the change over a `routing.md` that" and "commits the change over the routing a" pin that the text written is the worktree's at the turn, after a rename or a batch's rewrite made while the change waited. |
| Take the commit's plan at the message, from the routing read before any await | A rename of the branch or a batch's answer between the message and the commit's turn is written over, and the commit loses the new `Branch` row or the batch's rows. | rejected: it changes what the daemon commits, which A1 keeps. |
| Move the route's pane cases to the layer `daemon`, holding the change with a headless session in place of a pane, and change no source | Each case still starts a `Daemon`, a repository and git, about 0.4 to 0.9 s a case by G6's file times, and reaches a refusal sentence through a socket. The structure that produces it stays, and the next case of the route is written the same way. | rejected: it answers the symptom, the case's placement, and leaves what produces it (G2), which `CLAUDE.md` *Framing and research* asks the frame to change. |
| Test `RouteSubject` directly, built with stand-ins for its 28 `RouteUses` members, and change no source | `routeCommitted` imports `whyNoCommit` and `commitPaths` itself, so the commit's plan still needs a repository and git (`process` at best). Each case builds 28 members, so the cases pin the subject's wiring, and each change of `RouteUses` breaks them. | rejected: it keeps the structure G2 names and moves the daemon's weight into each case. |
| Keep the cases as they stand | The decisions stay reachable only through a running daemon, and the issue's *Done when* stays unmet for the route. | rejected: the premise that would keep the structure, that a function already holds each decision, is false for the refusals and the commit's plan (G3, G4). |
| Place the decisions in `apps/desktop/src/daemon/chain/routing.ts` | That module answers for the text of `routing.md`. The refusals and the plan read the stored work item, the directories and the worktree's state, so the module would answer for two subjects. | rejected: `docs/architecture.md` *Overall layout* puts a new subject in a module of its own. |
| Place the decisions in `apps/desktop/src/daemon/word-tries.ts` | That module answers for the tries of an owed commit of both the words and the route, and the route's refusals are no try. | rejected: for the same rule. |
| `RouteSubject`'s methods that other modules call keep their names and signatures: `changeRouteAtRequest`, `commitRouteChange`, `modelsAnsweredOf`, `reroutingOf`, `routeAsked`, `routeKept`, `routeModelsOf`, `routeOwedOf`, `routingTextOf`, `setStageModel`, `stageModelsNow` and `tryRoute` (read: `grep -rnoE 'route\.[a-zA-Z]+'` over `apps/desktop/src` outside `daemon-route.ts`, at `174d592f`) | A renamed method changes the modules that call it, `daemon.ts`, `daemon-handlers.ts`, `daemon-word.ts`, `daemon-work-items.ts`, `daemon-clients.ts` and `daemon-chain-run.ts` among them, which the cut's later parts change in turn. | chosen: the split stays inside the route's subject, so its diff and the later parts' do not meet in those files. |
| Build the whole class as one pull request | The twelve parts of G2 change the 29 modules of the daemon that G1 groups the rows by and the 44 test files that hold G1's rows (`cut -f2 | sort -u` over G1's output), so the rounds read more than they converge on and the finished parts wait off the release branch for the last. | rejected: `CLAUDE.md` *Work items across sessions and machines* keeps a unit to what one pull request finishes; `frame/questions.md` Q1 proposes the cut. |
| Build another part of G2 first, such as the person's word or the chain's turn | The word's part calls the route's `modelsAnsweredOf` and `reroutingOf` and reads `routeOwedOf`, and the chain's parts are the largest, whose frames would wait on a first form of the sorting record and of the split. | rejected: the route's part is one module, holds 10 of the class's 32 rows whose case stands in `pty` (G1's command, its `Stands in` cell), and gives the later parts H1's form. |
| The names, the arguments and the shape of the values of `route-change.ts`'s functions, and how `RouteSubject` hands them what it read | - | left to the build: no other program and no later phase of this work item reads them. `RouteSubject` and `route-change.test.ts` are their only readers, both in this phase, and a later part of the cut reads the tree as it stands. |
| Whether a case H1 sorts `cut` keeps its title, or takes one that names only the part that stays | - | left to the build: no program reads a case's title, and H1 names each case at both of its places. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing; its base holds #1020's work item | The person's route is decided by functions that a test calls without a daemon, and the daemon's cases of the route keep only what needs a running daemon. *Scope* items 1 to 6; H1, H2. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the phase's paths, `route-change.test.ts`, the route's test files of G5, `word-tries.test.ts`, `citations.test.ts` and `file-sizes.test.ts` among them; each changed file of the layer `daemon` or `pty` once under `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`; `node scripts/citations.mjs`. On the real path, for the issue's first *Done when* item: `route-change.test.ts` in the launcher, reading `route-change.ts` in the tree under the guard of `logic` (A2, A3). For its second item and A1 and A4: the cases of *Scope* item 4, each starting a `Daemon` on a real repository with its store and its socket; the fake adapter they run stands in for an agent, which no decision of the route reads. `## Rule changes` is a promise a later act first applies: before the merge the round reads its operations, beside the framer's run of `rule_changes.py` in G8; the settle after the release that carries this work writes them, and the settling session takes that act. | |

The issue's *Done when* items hold for this part alone. The cut of the rest is `frame/questions.md` Q1.

## Overlap with the release

Read on 2026-12-08 with `git fetch origin`, `git log` of each branch, `git ls-tree` of its records, `gh pr list --state all` and `gh issue view` of #1026, #1030, #1043 and #1045.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1043, `test/1043-83-process-and-built-app-files-were-never-read-case-by-case` at `509bf8e2`, its routing alone | No test file. `comm -12` of #1043's 83 files, as #1020's `trail/phases/phase-7.md` *The files left* names them, with the test files of this part names `worktree-stands.test.ts` alone, which this part reads (G4) and does not change; with the test files of the whole class (G1) it names none. Both may change, by `## Rule changes`, the `check:` line of `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* and its `.ko.md` edition, which names `hooks.test.ts` and `pane-chain.test.ts`, two of #1043's files whose cases may move to `logic` files. | whichever clears first | The work that merges second merges the base, and where both write a `change` of that line, writes its `from` as the first's `to`, since the settle applies them in merge order (G8). |
| #1030, `test/1030-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved` at `ad19e63f`, its frame | No file. Its phases 1 to 3 change the harness under `apps/desktop/scripts/`, `check.yml`, `CLAUDE.md`, the harness's own test files and `docs/testing.md` by its operations. Its measured runs H5 and H13 read how long the files take, which this part's moves change. | whichever clears first | Its own frame takes H5 and H13 with no merge of the base between them, so a merge of this part changes neither side of the pair alone. |
| #1026, `test/1026-the-case-limit-and-wait-bound-are-numbers-that-looked-right` at `e31be63e`, its frame | Its *Scope* item 7 reads each limit and bound written in a test file's text. `daemon-route-commit.test.ts`'s case "keeps the change a working session held at the close" hands the daemon a stand-in agent's delay and a ready bound (`grep` at `174d592f`), so #1026 may change that case, which this part keeps as it stands (*Scope* item 4). | whichever clears first | The work that merges second merges the base; both keep the case's assertions, so the repair is of the lines both changed. |
| #1045, filed from #1030, neither framed nor branched | None in this part. Its body has its build wait for #1043, #1044 and #1026, and its slowest files hold the test files of the cut's parts 2, 9, 10, 11 and 12. | #1044 | Its body orders it after #1044. Where the cut of Q1 narrows #1044 to this part, which of the later parts #1045 waits for is the orchestrator's, as Q1 names. |

## Operational impact

None. No migration, environment variable or dependency, and the store's file keeps its form (`frame/design.md` *Scope*, Out).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
