# Design: the `process` files of #1011's work item (5) read case by case, and the `process` cases that need only `logic` moved (#1043)

## Grounding

The tree as read at `509bf8e2`. Its test files of this class, and every file under `apps/desktop/src` and `apps/desktop/scripts`, stand as at `4c7e57a1`, the commit #1020's phase 7 read (G1).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | "A behaviour is tested at the lightest layer that can show it", and "A decision the code makes from values is a case of `logic`". A case of a `process` file that starts no process and decides from values stands in a `logic` file (*Scope* item 3). Each layer's guard fails a case with a sentence that names the layer its file should name, and the table of the layers states each guard, so the `logic` guard's new end of a case changes its row by `## Rule changes` (*Scope* item 1). |
| `docs/testing.md` *How the desktop app's suite is written and run* | "A rule here ends with a `check:` line where a case holds it." A rule whose case leaves a file keeps a line that names the file holding it (*Scope* item 4, H2). |
| `docs/testing.md` *The runs of a work item* | The runs each phase takes: the files it changed, the files `node apps/desktop/scripts/tests-reading.mjs <paths>` lists, the slowed run of a changed case of `process`, and the typecheck. It also states that a run of `logic` files alone takes no slot of the machine (G3). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A test file stands along the source file its cases read, and holds one subject. A file under `apps/desktop/test` passes no 1,000 lines, and one past 800 is named to review. *Scope* item 3 places each moved case by it. |
| `CLAUDE.md` *Work items across sessions and machines*, the paragraph opening **A unit of work stays small enough** | An issue holds what one pull request finishes, and no phase is more than one spawn closes. The cut of the built-app files (`frame/plan.md` *Alternatives considered*, `frame/questions.md` Q1) and the size of each phase stand on it. |
| `CLAUDE.md` *Framing and research* | What produces what the issue names is named before the fix (G2), the part *What the daemon could do beyond the issue* stands below, and no other product is named. |

**G1. The class and its state at the base (executed).** #1020's records were read from `origin/test/1020-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0` at `a55348f3` with `git show`: `trail/phases/phase-7.md`, its sections *The files left* and *A case that needs only `logic` in a `process` file*, and `frame/design.md` H1, H3, G4, G6, G11 and G15. Work item (5)'s design was read at `be21e527` and its phase record at `0cf10894`, after `git fetch origin pull/1025/head`. *The files left* names 52 files of `process` and 31 built-app files. `git diff --name-only 4c7e57a1 509bf8e2 -- apps/desktop` names eight test files, none of them a file of this class, and nothing under `apps/desktop/src` or `apps/desktop/scripts`. At `509bf8e2` the 52 `process` files hold 15,539 lines and about 688 lines that open a case, and the 31 built-app files 12,108 lines and about 238 such lines (`wc -l`, and `grep -c` of the lines that open `it` or `test`, which counts a `.each` once).

**G2. What produces what the issue names (read and executed).**
- *The files were never read case by case* because the work items that held them stopped before them, and no code produces it. Work item (5)'s frame read these `process` files by their titles and head, or by a scan of what each case starts (its G6 at `be21e527`), and the built-app files by title (its G8). #1020's phase 7 sorted 32 of the 115 files of its class and stopped so that its work item could merge early (`trail/phases/phase-7.md` *What this phase found*, at `a55348f3`). The read is the fix.
- *Cases that need only `logic` stand in `process` files* because they were written before the policy placed them. The sentences "A behaviour is tested at the lightest layer that can show it" and "A decision the code makes from values is a case of `logic`" entered `docs/testing.md` *The layers* at the settle of release 0.5.0, `4e055f39` of 2026-12-08 (executed: `git log -S` on each sentence). Before it, the policy held only "A file names the lightest layer its cases need", which a file meets by naming the layer of its heaviest case. Work item (5)'s design at `be21e527` kept such cases in their `process` files as a change of label that saves no time (*Scope*, Out). The policy now states the rule, and review reads each new case's layer against it, so what produced the placement is already changed in the repository. What is left is the cases written before it, and this work applies the rule to them.
- *A pass under the guard of `logic` is not proof that a case starts nothing.* The guard's throw can be caught (G4), and nothing fails the case that caught it. That is a gap of `apps/desktop/test/process-guard.ts` in this repository, and *Scope* item 1 closes it.

**G3. What a move to `logic` changes, and what it does not (read).** It lowers no case's work: a case that passes under the guard started no process before the move. It lowers no whole run's wall time: `apps/desktop/scripts/layers.mjs#filesAtOnce` gives the layers `logic`, `process`, `daemon` and `pty` one count, and the `process` part of a parted file still runs. Work item (5)'s G3 at `be21e527` read the cases of the `process` layer that start nothing at 20.1 s of the layer's 693.7 s in #977's broad gate, 17.8 s of it in `launcher-list.test.ts`, which is no file of this class. What the code shows a move changes:
- The case meets the guard of `logic`, so a later change that makes its code start a process fails it (`apps/desktop/test/process-guard.ts`; with *Scope* item 1, also where the code catches the throw).
- A run whose files are all of `logic` asks no slot of the machine (`apps/desktop/scripts/suite-turn.mjs#slotsAsked`, whose layers that take a slot leave out `logic`), so a narrow run of a moved case waits for no slot.
- A `logic` file's process loads no `apps/desktop/test/slowed-process.ts` (the setup files of each project in `apps/desktop/vitest.config.mts`), and `docs/testing.md` *The runs of a work item* owes a slowed run only for a change to a case of `process`, `pty` or `app`.
- The file is reported against the budget of `logic`, 5 s (`apps/desktop/scripts/layers.mjs#BUDGET_MS`), and not 60 s.

A new `logic` file also adds one more file's start to a run. No run measured that start, and this work claims nothing of it either way.

**G4. A pass under the guard of `logic`, and a pass whose code caught the guard's throw (executed). This is the structural assumption of *Scope* items 1 and 3.** In a `git clone --no-local` of this worktree at `509bf8e2` under the framer's scratch folder, with the `node_modules` folders of the main checkout linked in (its `pnpm-lock.yaml` equals the base's, and `apps/desktop/package.json` differs only in its version and the script `test:unit`), the first line of each of the 28 files below was set to `// layer: logic`, and the clone's `process-guard.ts` recorded each start it refused, case by case. `node scripts/test-in-electron.mjs --reporter=json <the 28 files>` in `apps/desktop` reported 532 tests: 214 passed, 39 did not run, and the rest failed. The 1-minute load was 2.27 before the run and 2.78 after it. Each file's count of passes equals phase 7's at `4c7e57a1`. The 28 files are `chain-run`, `claude-accounts`, `claude-adapter`, `claude-role-launch`, `daemon-client`, `decision-record`, `gate-checks`, `github-search`, `hooks`, `installed-electron`, `issues`, `pane-chain`, `pr-check-records`, `pull-request`, `reach-guard`, `record-blocks`, `records-migration`, `records-place-workflow`, `role-bundle`, `shot-links`, `suite-environment`, `suite-turn`, `test-failures`, `waits`, `workflow-choice`, `worktree-repository`, `worktree-setup` and `worktrees`, each `apps/desktop/test/<name>.test.ts`.

The recording guard charged each refusal to the next case to end, so a start refused in a group's setup counted against a case that did not make it. The run charged refusals to these passing cases: in `claude-adapter.test.ts`, "fails to start where the folder is gone" (`execFile`) and "has no notice, and rejects nothing, where no CLI is found…" (`execFile`, five times); and in `worktrees.test.ts`, "refuses a folder outside any git repository, and creates nothing" (`execFile`, twice). As read, each turns the refusal into the result it asserts, so under `logic` it would pass without the process its fact is. The guard runs of phase 2 for `worktrees.test.ts` and of phase 3 for `claude-adapter.test.ts`, which charge a refusal only to the case during which it ran (H3), hold that reading: each of the three cases failed at its end under that guard, and passed under the guard with no end of a case, and A5 keeps them in their `process` files (`trail/phases/phase-2.md` and `trail/phases/phase-3.md` *What this phase found*, executed). The run also charged an `execFileSync` to "holds every script chain_check.py loads…" of `pr-check-records.test.ts`, whose body starts no process. The start was made in the `beforeAll` of that file's other group, *the pull request check*, which builds its worlds with git, and its uncaught throw left that group's cases unrun. Phase 1's guard run charged that start to no case, and the case moved to `logic` (`trail/phases/phase-1.md` *What this phase found*). A run of every `logic` file of the clone under the same recording guard, `node scripts/test-in-electron.mjs --project logic --all --reporter=json`, found no case of a `logic` file at the base that passed with a refused start, so a guard that fails such a case refuses no case that stands.

**G5. A case of `logic` may read the repository's own files (executed and read).** `citations`, `file-sizes`, `role-bundle-frame`, `role-bundle-review`, `role-bundle-shared-skills`, `role-bundle-taken`, `appearance`, `check-workflow`, `launcher-words` and `stage-models`, each `apps/desktop/test/<name>.test.ts`, open with `// layer: logic` and reach the tree through `apps/desktop/test/own-repository.ts#ownPath` (`grep -l`). `apps/desktop/test/process-guard.ts` refuses only the starters of `node:child_process` (read). So a case that reads the bundle's files in the tree, as 25 cases of `role-bundle.test.ts` do, can stand in `logic`.

**G6. The `check:` lines on the files a case can leave (executed).** `git grep -c -E '^check:.*apps/desktop/test/<name>\.test\.ts( |$)' -- 'docs/*.md' ':!docs/*.ko.md'` at `509bf8e2`, over the 28 files of G4, counts 96 lines on the English editions: none for `chain-run` and `worktree-repository`, and 12 each for `claude-role-launch`, `role-bundle` and `pr-check-records`. Each line stands again in the `.ko.md` edition. Which of them change is known only once a phase knows which cases moved (H2).

**G7. What a check of the tree holds each phase's commit to (read and executed).** `apps/desktop/test/layers.test.ts` holds each test file to a layer line and holds the guards. `scripts/file-sizes.mjs`, through `apps/desktop/test/file-sizes.test.ts`, refuses a file under `apps/desktop/test` past 1,000 lines and names one past 800: `pull-request.test.ts` stands at 806 lines and `role-bundle.test.ts` at 862 (`wc -l`), and a parting lowers both. `apps/desktop/test/citations.test.ts` holds each comment that cites a unit to where the unit stands. `apps/desktop/test/reach-guard.test.ts` with `scripts/suite-reads.mjs` holds each case that reaches a path of the repository to a declaration that names its file, so a moved case takes its declaration with it (#1020's G8 at `a55348f3`). The documents' leg holds each `check:` line to a file that exists, and a `process` part keeps its file's path (*Scope* item 3), so no line breaks between a phase and the fold that writes H2's operations.

**G8. Where #1044's class stands (executed).** An `awk` over #1020's `trail/phases/phase-3.md`, `phase-4.md`, `phase-6.md` and `phase-7.md` at `a55348f3` finds the rows `after a split` in 44 test files, each a `chain-*` or `daemon-*` file or `heavy-run.test.ts`, and none of them a file of this work. Of the source files those rows name, three are imported by files of this work (`grep` of the import lines): `apps/desktop/src/daemon/chain/standing.ts` and `chain/step.ts` by `gate-checks.test.ts`, `chain/step.ts` by `round-commits.test.ts`, and `apps/desktop/src/daemon/stages-before-build.ts` by `pr-check-records.test.ts`.

**G9. The built-app files (read).** Phase 7's run of the 38 built-app files under the guard of `pty` skipped every case of the 31 files left, because each one's group starts the app in a `beforeAll` (`trail/phases/phase-7.md`, at `a55348f3`). No guard run sorts them, and only a read of each body does. #1026's design at `e31be63e` G5 names, among the places that state its limits and bounds, ten of them: `built-app-presses`, `built-app-navigation`, `menu-dialogs`, `pane-menu`, `pane-session`, `pane-tabs`, `role-bundle-app`, `role-session`, `terminal-basics` and `work-item-form`. #1030's frame at `ad19e63f` gives #1045 the slowest files' setup, `built-app-navigation.test.ts` and `line-comments-view.test.ts` among them (*Scope* item 8). The same G5 also names `waits.test.ts`, `chain-run.test.ts` and `worktree-bases.test.ts`, three files of this work.

**G10. The test files #1030's phases 1 to 3 change (read).** `frame/plan.md` *Phases* of #1030 at `ad19e63f` names `test-times`, `wall-time`, `suite-turn`, `layers`, `launcher-list`, `shards` and `check-workflow`, each `.test.ts`. `suite-turn.test.ts` holds 7 cases that passed under the guard of `logic` (G4), and `layers.test.ts` holds the case of the `pty` guard's end of a case, beside which *Scope* item 1's case stands.

## Scope

This work item holds the 52 `process` files of *The files left* and the `process` cases that need only `logic`. The 31 built-app files leave for an issue of their own (Out). The result each item owes stands in its rows of *User scenarios & acceptance*.

In:

1. **The guard of `logic` fails a case at its end where the case's code caught a start the guard refused (H3; A1, A5).** `apps/desktop/test/process-guard.ts`, whose subject is that guard, holds the end of the case in the form `apps/desktop/test/pty-guard-setup.ts` holds it for the `pty` guard. It also empties its list of refused starts at each case's start, so a refusal is charged only to a case during which it ran; the `pty` guard's same gap is #1064's. Its case stands in `apps/desktop/test/layers.test.ts`, beside the `pty` guard's case of a caught throw, so the `check:` line of *The layers* names it already. `## Rule changes` writes the row of `logic` in the table of *The layers*, on each edition.
2. **Each case of the 52 `process` files is read at its body and sorted (H1; A2).** The sort is `function now`, `after a split` or `running system`, as #1011's design G8 at `b715cdac` defines them. Each phase first runs its files under the guard of `logic` at the commit it starts from, each first line set to `// layer: logic` as G4 set them, with the guard H3 gives in place of G4's recording guard, and its record holds the run. The files come in four groups, each `apps/desktop/test/<name>.test.ts`:
   - *The worktree and git group:* `worktree-archive`, `worktree-bases`, `worktree-loss`, `worktree-repository`, `worktree-setup`, `worktree-snapshot`, `worktree-stands`, `worktrees`, `hand-commit`, `hand-push`, `commit-reads`, `diff-reads`, `index-acts` and `merge-resolution`.
   - *The session, hook and client group:* `claude-adapter`, `claude-role-launch`, `hooks`, `daemon-client`, `issues`, `github-search`, `pane-chain`, `workflow-choice`, `decision-record` and `chain-run`.
   - *The chain command, records and pull request check group:* `chain-command-setup`, `chain-command-workflows`, `inspection-sheet-records`, `records-migration`, `records-place-checkout`, `records-place-paths`, `records-place-workflow`, `records-place`, `round-commits`, `settle`, `agenticseal-changes`, `pr-check-hotfix`, `pr-check-shots`, `shot-links`, `small-change` and `rerun-unstarted`.
   - *The suite and gate group:* `gate-checks`, `gate-course`, `gate-reruns`, `repository-gate`, `file-sizes-notice`, `source-reads`, `test-failures`, `slowed-process`, `suite-environment`, `waits`, `worlds` and `reach-guard`.
3. **Each case that needs only `logic` stands in a `logic` file (H1; A3 to A5, A7).** The class is each case of the four groups of item 2, and each case of `claude-accounts`, `installed-electron`, `pull-request`, `record-blocks`, `role-bundle`, `pr-check-records` and `suite-turn`, each `apps/desktop/test/<name>.test.ts`, that passes under the guard of `logic` of item 1 in the phase's guard run. Those seven files #1020's phase 7 sorted, and this work reads only those cases of them. A case of the class moves to a `logic` file where its body decides from values, reads or writes files under a temporary folder, or reads the repository's own files through `ownPath` (G5). It stays in its `process` file, its row saying which, where its fact is the layer it runs in or that layer's guard, where it passes only on what another case or an earlier run left, or where the guard run did not run it. Where a case goes:
   - The `process` part keeps the file's path and every case that stays.
   - A moved case joins the `logic` file of the subject its body calls where one stands under `apps/desktop/test`, and a new `logic` file of that subject otherwise. Each file holds one subject and stays under the limit of G7.
   - A moved case keeps its body and its expected values. The one part of a body that may change is a comment that names where a case, a unit or a file stands, which changes to name where it stands after the move: a comment that said "the cases above" names the file those cases stand in. A case that reaches a path of the repository takes its declaration in `scripts/suite-reads.mjs`, and a comment that cites a moved unit or file changes with it.
4. **Each `check:` line under `docs/` that names a file a case left is read against each case that left it (H2; A6).** The phase lists the lines with `git grep -n -E '^check:' -- docs`, kept to those that name the file, and reads each line's rule, from the line above its check line to the check line. A line takes the `logic` file where a sentence of its rule states what a moved case asserts, and drops the `process` file where no case of its rule stays there. The phase writes each line that changes as H2 gives, and the framer's fold writes them into `## Rule changes`: one operation for each line and edition, which joins the items of every phase that changes the line, with a `from` that quotes the line as the operations of the merged work items still under `agentory/threads/` leave it. The rule of `docs/design.md` *A pull request that changes the window carries its screenshots* on the links' form and their section, whose cases left `shot-links.test.ts` in part and which ends with no `check:` line, takes one on each edition (`frame/plan.md` *Alternatives considered*).
5. **A case whose fact needs its decision split from its effects is sorted `after a split`, and stays where it stands (H1).** Its row names the unit.

Out:

- **The 31 built-app files of *The files left*.** No guard run sorts them (G9), ten of them carry the limits #1026 changes and two are #1045's, and their read stands on nothing of this work and shares no file with it. `frame/plan.md` *Alternatives considered* gives the cut and `frame/questions.md` Q1 the issue they become.
- **The split of the daemon's decisions from their effects**, #1044's and its parts' (*Scope* item 5, G8; `frame/plan.md` *Overlap with the release*).
- **A `process` case that starts a process to reach a function that decides from values.** It is sorted `function now` with its unit, and stays. Rewriting it as a call changes how it asserts, and neither #1043 nor #1011 asks it of the `process` layer: #1011's *Done when* asks the sort of each case of that layer. The orchestrator files an issue where the rows of H1 name such cases.
- **The dead and duplicated cases.** A row names each duplicate a read meets, and #1045's *Scope* item 9 removes them.
- **Each file's time alone, before and after.** This work claims no time (G3), and the whole runs before and after are #1030's and #1045's.
- **A sort of the seven files #1020's phase 7 sorted, beyond the cases of item 3.** Their H3 tables stand on #1020's branch at `a55348f3` and in the release branch's history.

## What the daemon could do beyond the issue

- **Read a new case's layer from a run.** With *Scope* item 1, a pass under the guard of `logic` shows that the case's own hooks and body started no process (H3). The daemon sees each change to a test file, so it could run a changed `process` file once under the guard of `logic` beside the phase and name to the proofer each case that passes, where today the proofer reads a new case's layer by hand.
- **Keep the sorting records across work items.** H1's rows stand in phase records that the settle removes, and three frames of #1011 rebuilt them from removed records. Kept by the daemon, they would answer at the next frame which cases of a file were read at their bodies, and how each was sorted.
- **Name the cases a guard run did not run.** G4's run left 39 cases unrun, each in a group whose setup the guard refused. The daemon could keep that list beside each file, so a later sort knows which cases no run has sorted.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A `logic` case that caught the guard's throw fails | Given a case of a `logic` file whose code starts a process and catches the guard's throw, when the case ends, then it fails with the guard's sentence, once. Given a case whose throw was not caught, then it fails once, with no second failure of the same sentence. Given a group whose setup's refused start went uncaught, then the case that ends next, in another group, passes where it starts nothing. | a case of `apps/desktop/test/layers.test.ts`, seen red with the end of the case removed from `process-guard.ts`, and with the emptying at a case's start removed |
| A2. Each case of the 52 files has its row | Given a phase's group, when the phase closes, then each case its guard run reports has a row of H1 whose grounds come from the case's body. | H1, read by the proofer and the inspector against the guard run's report |
| A3. A moved case asserts what it asserted | Given a case that moved to a `logic` file, then its body and its expected values are those it had, apart from a comment *Scope* item 3 lets change, and it passes under the guard of `logic`. | `git diff -M --color-moved` over the phase, read by the proofer; the phase's run of each `logic` file it changed |
| A4. A case that stays says why | Given a case that passed under the guard of `logic` and stays in a `process` file, then its row says which reason of *Scope* item 3 keeps it there. | H1 |
| A5. The cases G4 reads as catching a refusal stay in `process` | Given each case of `worktrees.test.ts` and `claude-adapter.test.ts` that G4 names as passing after a refusal its code caught, where the phase's guard run fails it by A1, then after the work it stands in its `process` file. Where that run passes it, its row of H1 sorts it by its body as any other case. | H1; the guard run of phase 2 for `worktrees.test.ts` and of phase 3 for `claude-adapter.test.ts` |
| A6. No rule loses its pin | Given a `check:` line whose rule a moved case asserts, then after the fold the line names the `logic` file on each edition. Given a line all of whose rule's cases left a file, then the line no longer names that file. | H2 against the fold's operations, read by the round that reads `## Rule changes` |
| A7. A branch cut before this work | Given a branch that adds a case to a parted `process` file, when it merges the base, then the case stays in that file and runs under `process`. Given a branch that changes a case this work moved, then git reports the conflict at the lines that left the file. | the placement of *Scope* item 3, which keeps the `process` part at the file's path; no case |
| A8. A `logic` file the moves join stays inside its layer | Given a `logic` file a moved case joined, then each of its cases passes under the guard of `logic`, and a run that reports it past 5 s names it in the phase record. | the phase's run of each `logic` file it changed |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The sorting record of each file a phase reads**, in that phase's `trail/phases/phase-N.md` under `## What this phase found`. Above the tables stands the phase's guard run: its commit, its command, the 1-minute load of `sysctl -n vm.loadavg` before and after, the count of tests it reported, of those that passed, of those it did not run, and of those that passed after a refused start. Then one table for each file, headed by the file's path in backticks, with the columns `Case`, `Sort`, `Stands in`, `Function or tangle` and `Grounds` in that order. `Case` holds the title's opening words, enough to name one case. `Sort` is `function now`, `after a split` or `running system`. `Stands in` is `logic` or `process` when the phase closes. `Function or tangle` is `path#unit`, the subject's method for a row `after a split`, or `-`. `Grounds` is one sentence: for a moved case, the file it joined; for a case that passed under the guard of `logic` and stays, the reason of *Scope* item 3 that keeps it; for a duplicate, the case that holds its fact; for any other case, what of a process or a repository its fact needs. Each case the guard run reports has a row, but in the seven files #1020's phase 7 sorted, whose table holds a row only for each case that passed under the guard of `logic`. | the frames of #1044's parts, #1044 and #1050 to #1060, which take the rows `after a split` by their unit, or the orchestrator, who files a row whose unit no part names; #1045's frame, which takes the duplicates; the orchestrator, who files the issue of the rows sorted `function now` whose case starts a process; the proofer; the inspector |
| H2 | **The record of the `check:` lines a phase's moves meet**, in the same phase record, after the tables of H1. One item for each `check:` line under `docs/` that names a file a case of the phase left, on each edition, headed by the rule's opening sentence in bold. The item reads `holds`, with the sentence of why no case that left states its rule, or gives the operation in the grammar of the plugin's `skills/settle/rule-changes.md` *Rule changes*: `change`, then `file`, `section`, `from` and `to`, each on its own line. The `from` quotes the line as #1020's operations of `## Rule changes` leave it, where one of them changes that line, and as the tree holds it at the phase's commit otherwise. | the framer's fold after the last phase, which writes the operations into `## Rule changes`; the round that reads `## Rule changes` |
| H3 | **The guard of `logic` fails a case at its end where its code caught a start the guard refused.** In the project `logic` only, a case during which `apps/desktop/test/process-guard.ts` refused a start of `node:child_process` fails when it ends, with the sentence the guard threw, unless the case's own failure already holds that sentence. The guard empties its list of refused starts at each case's start, before each hook of the test file's own, so a start the case's own `beforeEach` made is the case's, and a start made before the case is no case's. A start refused in a group's `beforeAll` or `afterAll` is therefore charged to no case: where its throw went uncaught, the group's cases are reported not run, and where the setup's code caught it, nothing fails. The sentence stays the one the guard throws, which names the starter and `// layer: process`. | phases 2 to 5, whose guard runs report a caught refusal as a failure of the case during which it ran, and which read the `beforeAll` and `afterAll` of a passing case's group, since the guard fails no case for a refusal made there; each later author of a `logic` case; `apps/desktop/test/layers.test.ts` |

## Rule changes

- change
  file: docs/testing.md
  section: The layers
  from: | `logic` | call code in its own process, and read and write files under a temporary folder | beside the other files of the first four layers | each starter of `node:child_process` throws (`test/process-guard.ts`) |
  to: | `logic` | call code in its own process, and read and write files under a temporary folder | beside the other files of the first four layers | each starter of `node:child_process` throws, and a case whose code caught the throw fails at its end (`test/process-guard.ts`) |
- change
  file: docs/testing.ko.md
  section: 레이어
  from: | `logic` | 자기 프로세스 안에서 코드를 부르고, 임시 폴더 아래 파일을 읽고 씁니다 | 앞의 네 레이어의 다른 파일들과 나란히 돕니다 | `node:child_process`의 프로세스 시작 함수가 모두 예외를 던집니다(`test/process-guard.ts`) |
  to: | `logic` | 자기 프로세스 안에서 코드를 부르고, 임시 폴더 아래 파일을 읽고 씁니다 | 앞의 네 레이어의 다른 파일들과 나란히 돕니다 | `node:child_process`의 프로세스 시작 함수가 모두 예외를 던지고, 그 예외를 코드가 잡은 테스트는 끝날 때 실패합니다(`test/process-guard.ts`) |
- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-client-reads.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-client-reads.test.ts
- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts
  to: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts apps/desktop/test/hooks-files.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts
  to: check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/daemon-panes-sessions.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts apps/desktop/test/hooks-files.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts
- change
  file: docs/architecture.md
  section: Agent adapters
  from: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/claude-adapter-reads.test.ts
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/claude-adapter-reads.test.ts
- change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts
  to: check: apps/desktop/test/accounts.test.ts apps/desktop/test/claude-accounts.test.ts apps/desktop/test/daemon-made-accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-accounts-panes.test.ts apps/desktop/test/claude-accounts-calls.test.ts
- change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/claude-memory.test.ts
  to: check: apps/desktop/test/claude-memory.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/claude-memory.test.ts
  to: check: apps/desktop/test/claude-memory.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.md
  section: Authentication of the Claude adapter
  from: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts.test.ts
  to: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts-calls.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude 어댑터의 인증
  from: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts.test.ts
  to: check: apps/desktop/test/claude-first-start.test.ts apps/desktop/test/claude-accounts-calls.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: A role session without its definition would judge with no rules.
    check: apps/desktop/test/claude-role-launch.test.ts
  to: A role session without its definition would judge with no rules.
    check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 정의 없이 뜬 역할 세션은 규칙 없이 판정하게 됩니다.
    check: apps/desktop/test/claude-role-launch.test.ts
  to: 정의 없이 뜬 역할 세션은 규칙 없이 판정하게 됩니다.
    check: apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-app.test.ts
  to: check: apps/desktop/test/pane-chain.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-panes-claude.test.ts apps/desktop/test/role-bundle-app.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts
  to: check: apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/hooks.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts
  to: check: apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: It would hold only from the plugin's release that builds it, while Owlery asks for no release of the plugin a person installs, and the direct route's pane, whose environment holds none of Owlery's three variables, would still meet the plugin's order.
    check: apps/desktop/test/pane-chain.test.ts
  to: It would hold only from the plugin's release that builds it, while Owlery asks for no release of the plugin a person installs, and the direct route's pane, whose environment holds none of Owlery's three variables, would still meet the plugin's order.
    check: apps/desktop/test/pane-chain-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 또 직접 경로의 칸은 환경에 Owlery의 세 변수가 하나도 없으므로 그 길로도 플러그인의 순서를 만납니다.
    check: apps/desktop/test/pane-chain.test.ts
  to: 또 직접 경로의 칸은 환경에 Owlery의 세 변수가 하나도 없으므로 그 길로도 플러그인의 순서를 만납니다.
    check: apps/desktop/test/pane-chain-texts.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/claude-roles.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/architecture.md
  section: Where Owlery started
  from: The pull requests before it keep the check they carried.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: The pull requests before it keep the check they carried.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: 그 앞의 PR은 받았던 검사를 그대로 지닙니다.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: 그 앞의 PR은 받았던 검사를 그대로 지닙니다.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/architecture.md
  section: Where Owlery started
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/pr-check-folder.test.ts
- change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/pr-check-folder.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
  to: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts
  to: check: apps/desktop/test/worktree-setup.test.ts apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/hooks-commands.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts
  to: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/records-migration-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts
  to: check: apps/desktop/test/records-migration.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/records-migration-texts.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-folder.test.ts apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-folder.test.ts apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/record-blocks.test.ts apps/desktop/test/decision-record-text.test.ts
  to: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/record-blocks-text.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/record-blocks.test.ts apps/desktop/test/decision-record-text.test.ts
  to: check: apps/desktop/test/decision-record-text.test.ts apps/desktop/test/record-blocks-text.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts apps/desktop/test/records-place-workflow-text.test.ts apps/desktop/test/shot-links-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts apps/desktop/test/records-place-workflow-text.test.ts apps/desktop/test/shot-links-texts.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts
  to: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts
  to: check: apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/daemon-repositories-records-place.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/records-dialog.test.ts apps/desktop/test/records-place-workflow-text.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-command-own-ends.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts
  to: check: apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/chain-handover.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/commit-reads.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/chain-start-stopped.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/chain-finding-chains.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-settlement.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/role-bundle-texts.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/claude-adapter-reads.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/claude-adapter-reads.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The link names a commit and not the branch, so the image the body shows is the one made at that commit, whatever lands on the branch after it.
  to: The link names a commit and not the branch, so the image the body shows is the one made at that commit, whatever lands on the branch after it.
    check: apps/desktop/test/shot-links-texts.test.ts apps/desktop/test/shot-links.test.ts
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 그래야 그 뒤에 브랜치에 무엇이 올라와도 본문이 그 커밋에서 만든 이미지를 보여 줍니다.
  to: 그래야 그 뒤에 브랜치에 무엇이 올라와도 본문이 그 커밋에서 만든 이미지를 보여 줍니다.
    check: apps/desktop/test/shot-links-texts.test.ts apps/desktop/test/shot-links.test.ts
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts
  to: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts apps/desktop/test/shot-links-texts.test.ts
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts
  to: check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts apps/desktop/test/shot-links-texts.test.ts
- change
  file: docs/iadd.md
  section: What Owlery takes from each principle
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/iadd.ko.md
  section: Owlery가 원칙마다 가져오는 것
  from: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts
  to: check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle-texts.test.ts
- change
  file: docs/iadd.md
  section: The record blocks
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts
- change
  file: docs/iadd.md
  section: A workflow as data
  from: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts
  to: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts
  to: check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/claude-role-decisions.test.ts
- change
  file: docs/iadd.md
  section: A workflow as data
  from: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts
  to: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/gate-checks-values.test.ts
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts
  to: check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/gate-checks-values.test.ts
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts
  to: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/workflow-choice-names.test.ts
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts
  to: check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/workflow-choice-names.test.ts
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts
  to: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts apps/desktop/test/github-search-limit.test.ts
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts
  to: check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts apps/desktop/test/github-search-limit.test.ts
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/route-change.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/route-change.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/route-change.test.ts
  to: check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/route-change.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts
  to: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/issues-text.test.ts
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts
  to: check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/issues-text.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts
- change
  file: docs/product.ko.md
  section: 검수
  from: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts
  to: check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts
- change
  file: docs/testing.md
  section: The layers
  from: check: apps/desktop/test/installed-electron.test.ts
  to: check: apps/desktop/test/installed-electron.test.ts apps/desktop/test/installed-electron-check.test.ts
- change
  file: docs/testing.ko.md
  section: 레이어
  from: check: apps/desktop/test/installed-electron.test.ts
  to: check: apps/desktop/test/installed-electron.test.ts apps/desktop/test/installed-electron-check.test.ts
- change
  file: docs/testing.md
  section: Git in the tests
  from: check: apps/desktop/test/suite-environment.test.ts
  to: check: apps/desktop/test/suite-environment.test.ts apps/desktop/test/suite-environment-reads.test.ts
- change
  file: docs/testing.ko.md
  section: 테스트 안의 git
  from: check: apps/desktop/test/suite-environment.test.ts
  to: check: apps/desktop/test/suite-environment.test.ts apps/desktop/test/suite-environment-reads.test.ts
- change
  file: docs/testing.md
  section: Waits
  from: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts
  to: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/waits-calls.test.ts
- change
  file: docs/testing.ko.md
  section: 기다림
  from: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts
  to: check: apps/desktop/test/waits.test.ts apps/desktop/test/built-app-presses.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/waits-calls.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/suite-turn.test.ts
  to: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/suite-turn.test.ts
  to: check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts
  to: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts apps/desktop/test/test-failures-record.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts
  to: check: apps/desktop/test/gate-reruns.test.ts apps/desktop/test/test-failures.test.ts apps/desktop/test/gate-course.test.ts apps/desktop/test/test-failures-record.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: check: apps/desktop/test/reach-guard.test.ts
  to: check: apps/desktop/test/reach-guard.test.ts apps/desktop/test/reach-guard-judgment.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: check: apps/desktop/test/reach-guard.test.ts
  to: check: apps/desktop/test/reach-guard.test.ts apps/desktop/test/reach-guard-judgment.test.ts

## Removes

- nothing
  why: The work moves cases between files and removes none. A duplicate a read meets is named in its row of H1, and #1045 removes it.

Framed 2026-12-08 by framer, before the build.
