# Implementation Plan: a test file run alone waits for the machine's turn (#474)

## Technical context

The tree as read at `62acecb4`.

The work builds on these, each read:

- `apps/desktop/scripts/test-in-electron.mjs:106-121`, `main`: it makes the run's folder with `mkdtempSync`, ignores `SIGINT`, starts vitest with `spawnSync(electron, [vitest, "run", ...process.argv.slice(2)], …)` at `:117`, removes the folder in a `finally` and exits with vitest's status. `:125` starts `main` only where the script itself is run, so a test file imports the module without starting vitest. `suiteEnvironment` (`:54`) builds what vitest starts with.
- `apps/desktop/scripts/layers.mjs#filesByLayer` (`:28`): the test files by the layer each one's first line names, as paths from `apps/desktop`. It throws where a file names none.
- `apps/desktop/vitest.config.mts#projectsOf`: one project for each layer, named as the layer, which is what `--project` names.
- `apps/desktop/test/suite-environment.test.ts:113-123`: how a case starts the launcher with a stand-in for Electron (`ELECTRON_OVERRIDE_DIST_PATH`, `test/stand-ins.ts#standIn`). `apps/desktop/test/heavy-run.test.ts:31`, `holds`: a command that marks its start, waits for a file and marks its end, which a case of two runs needs of its stand-in.
- `apps/desktop/src/daemon/chain-command.ts:1033`, `run`, and `apps/desktop/src/daemon/gate.ts:54`, `gateEnvironment`: what a launcher's environment holds when the runner or the gate started it. The work changes neither.
- `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:31-40`, rule 2, and its pin at `apps/desktop/test/role-bundle.test.ts:185`.

Constraints:

- The launcher is plain JavaScript run by the caller's Node before Electron starts, so it imports nothing of `src/`, which is TypeScript.
- A holder has to answer a connection while vitest runs, so `main` cannot block in `spawnSync`.
- A case that starts the launcher runs inside a run that holds the machine's turn, so it never uses the constant port and never inherits the mark of a held turn.
- No case reads a fact of the machine it runs on (`docs/testing.md` *`check` on GitHub*): each takes a free port of its own and waits on a state it can read, with a bound that leaves room for the runner.

The failure scenario of the chosen approach, in six months:

- **The port is another program's on somebody's machine.** Every heavy run there prints the sentence of E7 and runs without a turn. Nothing fails, and the exclusion is gone on that machine until the constant moves. The sentence is the one sign.
- **A machine whose limit lets more than one heavy command run still runs one heavy run of the suite at a time.** The launcher's turn does not read the limit (row 8 below). A person who set the limit to run suites beside each other finds them in a line.
- **A new option of vitest written without `=`** makes a light run heavy (W9), so a `logic` file waits where it need not. It errs toward a wait, and the wait sentence names the holder.
- **A run that holds the turn hangs.** Every later heavy run on the machine waits, with no bound, and says which folder and words hold the turn. The person or the agent that reads the sentence ends that run. The daemon's turn has the same property.
- **Somebody ends a launcher with `SIGKILL`** and its vitest runs on (H4). The next run starts beside it. The daemon's turn frees the same way.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. The launcher takes a turn of its own, a loopback port, for every heavy run, wherever it was started. The daemon's turn stays what the runner asks for, outside the launcher | The scenarios of *Technical context* | Chosen. One rule holds in a pane, in a plain shell, in a role session and on a runner of `check`. The system frees the port at the holder's death, so no kind of run has to judge whether a holder is alive (the probe of `frame/design.md` *Grounding*) |
| 2. The launcher asks the daemon's turn socket, and runs at once where no daemon answers | The agents of the issue ran in plain shells, which name no daemon (`chain-command.ts#turnSocket`), and no fixed path names one (`main.ts:43-44`). So the issue's own runs would still overlap. Inside the broad gate, whose environment keeps `OWLERY_RUN_DIR` (`gate.ts#gateEnvironment`), the launcher would ask for a second turn while the gate holds the first, and at a limit of one it waits for itself (`machine-turns.ts`) | Rejected |
| 3. The daemon's turn where the environment names a daemon, and a lock of the launcher's where it names none | A run in a pane holds the daemon's turn and no lock, and a run in a plain shell holds the lock and cannot see the daemon, so those two overlap. So do a lock's holder and the first run after a daemon starts. It needs row 2's guard against a second ask as well, set by the daemon's code, which an installed release of Owlery does not hold | Rejected |
| 4. Both, asked by the launcher: the daemon's turn, then its own lock | It closes row 3's overlaps and keeps row 2's second ask. The guard has to come from the runner (`chain-command.ts#run`), so a pane of an installed release without it would wait for itself at each `"$OWLERY_RUN" test -- <file>`. The launcher would also carry a second client of the turn socket's lines beside `turn-socket.ts#takeTurn`, in another language | Rejected for this work. What it would add over row 1, the place order and the line "Waiting for the machine", is items 1 and 2 of `frame/design.md` *What the daemon could do beyond the issue*, where the daemon reaches for the launcher and not the launcher for the daemon |
| 5. A lock that is a folder or a file holding the holder's process id | A holder ended with `SIGKILL` leaves the lock. Each waiter then judges whether the process id is alive and removes the lock, and two waiters that judge together both remove and both take it. A role session's sandbox refuses the reading of other processes (`role-bundle/agents/crafter.md`, the paragraph opening **A test the sandbox refuses**), so the judgment may not be made there at all | Rejected |
| 6. A lock that is a Unix socket in a folder every run knows | The socket's file outlives a killed holder, so the same removal and the same race as row 5. A role session reaches a Unix socket in its scratch folder alone (`claude.ts#sandboxOf`) | Rejected |
| 7. Every run of the launcher takes the turn, with no sort | A crafter's run of one `logic` file, a few seconds, waits behind another work item's whole suite, minutes, at each edit. The issue names `pty` and built-app files | Rejected |
| 8. As many holders at once as the daemon's limit, on as many ports | The launcher cannot read the person's limit, which is the daemon's state, and would restate the default's arithmetic (`shared/machine.ts#heavyProposal`) beside it. `docs/testing.md` *How a run is measured* asks a measuring run to run alone whatever the machine | Rejected. One holder |
| 9. Replace the daemon's keeper of turns with the port for the named heavy commands too, so the machine has one turn | The keeper orders asks by what the person waits on, holds the person's limit, records each run's load and memory, and gives a work item's line "Waiting for the machine" (`docs/architecture.md` *Code runs the order, the orchestrator judges*). A port has no order and no record | Kept. The premise that keeps the structure: a named heavy command in a pane reaches the keeper through the runner, and a heavy run of the launcher inside it meets the launcher's turn without a second ask. Checked: `chain-command.ts#run` asks once and hands the command its environment unchanged but for `ELECTRON_RUN_AS_NODE` (read), and the launcher of row 1 reads no variable of the pane (E2's case) |
| 10. Change no code: the texts tell an agent to run a heavy file as `"$OWLERY_RUN" test -- test/<file>` | It holds in a pane today (`chain-command.ts#run`, read). A plain shell and a role session hold no `OWLERY_RUN`, so there the rule would again be a read of `ps`, whose record is the issue | Rejected |
| 11. Take the turn inside vitest, in a global setup, and not in the launcher | A global setup belongs to a project, so a run of several projects takes it more than once, and the process that holds it is one of vitest's own, whose end the launcher's cleanup does not see. The launcher is the one door (`docs/testing.md` *The layers*) | Rejected |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* items 1 to 7 and 9 of `frame/design.md`: the rows W1 to W10, E1 to E8 and H1 to H8 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-environment.test.ts test/stand-ins.test.ts test/layers.test.ts` exits 0. Those are the new file, each test file that imports the launcher, and the file that reads each test file's layer line. Then `node scripts/test-in-electron.mjs test/pty.test.ts` exits 0 and prints vitest's report: one real heavy run through the changed `main`. Each new case is shown red first, with the one guard it names removed, and the phase record says how. The typecheck and the whole suite stay `unverified`, and the orchestrator answers them with the broad gate | 42b5f04f |
| 2 | *Scope* item 8: the rows T1 and T2 | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` exits 0, a built-app file run alone as `docs/testing.md` *The runs of a work item* gives it. The pin is shown red with the sentences removed from the bundle's rule. `CLAUDE.md` is read at review 6fc0de29 |

## Overlap with the release

The other open work items are those of the orchestrator's table, read on 2026-11-30 after `git fetch --all --prune`, and issue #472, which has no branch. For each branch, `git diff --name-only origin/release/v0.3.0...origin/<branch>` outside `agentory/threads/` and its `frame/design.md` were read at the tip the row names. The items #55 (`529ead61`), #56 (`154871a4`), #239 (`c4c4926d`), #393 (`55e400d6`), #425 (`8eee8843`), #426 with #442 (`aa4a8931`) and #410 (`2f5c8cf2`) change no file this work changes, and no rule change of theirs names the sentence or the section's paragraph this work's do: #410 adds to `docs/testing.md` *Waits*, and #55, #239 and #393 change other sentences of `docs/architecture.md` *Code runs the order, the orchestrator judges*. None of them meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #54, a role session builds what the design says (`3319ed90`) | `apps/desktop/test/role-bundle.test.ts`: #54 adds pins of the build stage and the crafter's definition, and this work adds one pin beside the `OWLERY_RUN` sentence's. #54 also adds scripts to `apps/desktop/package.json` that start the launcher, which then sort and wait as any run | #54 | Its build and rounds stood on its branch at that tip, and this work's change of the shared file is one assertion, which a merge of the base carries at no cost. Its frame names a role session's missing `OWLERY_RUN` as an issue of its own and builds nothing of a turn |
| #489, #499 and #500, the role bundle's texts hold what it ships (`7c78de56`, routing only) | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` rule 2: #500 rewrites what that rule says of the typecheck, and this work adds its sentences at the paragraph's end. `apps/desktop/test/role-bundle.test.ts`: #489 pins every path a Markdown file of the bundle cites, which reads the sentences this work adds, and #500 changes rule 2's pin | #474 | #489 adds a check that reads the whole bundle, so it merges after the items whose text it reads. This work's sentences cite no path, so that check finds nothing in them. This work's change of rule 2 is an addition at its end, the smaller of the two |
| #472, a role session's prompt names only the heavy runs its change owes (no branch on that date) | Neither changes a file of the other as their issues read. They meet at one fact: #472's prompts name the test files a change owes and each heavy command by its name, and how such a file takes its turn is this work's rule. With that rule merged, #472's prompt names a file's run as `docs/testing.md` gives it and says nothing of the machine | #474 | #472 waits on #54 by its own issue, and its prompts would otherwise carry a sentence on the machine's turn that this work then removes |

## Operational impact

- **A port on the loopback.** A heavy run of the launcher listens on `127.0.0.1` at the port `apps/desktop/scripts/suite-turn.mjs` names, on a person's machine and on each runner of `check`. A program that already holds the port there costs the exclusion and no run (E7).
- **Variables.** `OWLERY_TEST_TURN_PORT` names another port, for the cases. `OWLERY_TEST_TURN=held` marks a run inside a held turn, and only the launcher sets it.
- **What a caller sees.** A heavy run can now wait, with no bound, and says so on its error output. A caller that ends a command after a time ends a run that waits, which holds nothing. The orchestrator drops the read of `ps` from its spawn prompts once this work has merged.
- No migration, no dependency, and no version move in this pull request.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-11-30 | The frame is spawned as committed: its read against the issue's *Done when* gave no proposal. *What the daemon could do beyond the issue* is taken into no phase and filed: item 1 as #505, items 2 and 3 as #506, item 4 as #507. | Each item reaches past the launcher into the daemon's window, queue or ledger, which the issue's *Done when* does not name, and item 3 is the gap the frame of work item `1796016630-the-role-bundles-texts-hold-what-it-ships` names for role sessions too. | `CLAUDE.md` *Framing and research*; `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-11-30 | Phase 1's readings of HEAD are folded by the orchestrator, with no framer: the filter's reading follows vitest's `parseFilter` and its absolute-path prefix, the signatures of `heavyRun` and `takeTurn` are HEAD's, a waiter's 20 ms pause stands, `SIGINT` ends a launcher that still waits, and Q1 is answered by the work. | Each is a statement the build found HEAD contradicts, and none changes what the phase delivers; read as the frame states, `test/pty.test.ts:12` would sort light and a waiting run could not be stopped from the terminal. | `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, the paragraph opening **A decision made after the frame is committed is folded** |
