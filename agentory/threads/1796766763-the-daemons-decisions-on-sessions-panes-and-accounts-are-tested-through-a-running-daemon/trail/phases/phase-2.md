# Phase 2: 1796766763-the-daemons-decisions-on-sessions-panes-and-accounts-are-tested-through-a-running-daemon

## What this phase found

The phase started from `dba8f908`, phase 1's last commit. Its commits are `338c61a0` (the split) and `e67fc4f4` (a case brought back and two arms the mutation runs asked for).

**The frame holds, with the departures below (read).** *Scope* items 2, 4, 5 and 6 hold for what the phase built. Item 7 is `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). The `chosen` rows of `frame/plan.md` *Alternatives considered* that phase 2 meets are built as stated: `pane-tab.ts`, `setup-again.ts` and `account-requests.ts` are new modules beside the subjects, the cut of a state's fields joins `agent-state.ts`, and each check is called at the moment the subject checked before.

### The split

- **`apps/desktop/src/daemon/pane-tab.ts#tabAsked`** gives what a `setPane` sets, or its first refusal. Every field is checked before it gives anything back. `PanesSubject.setPane` keeps the write of the name and the colour, the record and the lists.
- **`apps/desktop/src/daemon/setup-again.ts`** holds `setupAgainAsked`, `checkSetupNotRunning` and `noSetupSays`. `PanesSubject.runSetup` keeps its turn in the queue of changes, both reads of why nothing starts, the copy, the pane's start and the messages.
- **`apps/desktop/src/daemon/account-requests.ts`** holds `runningUnder`, `removalAsked`, `checkNothingRunsUnder` and `addAsked`. `AccountsSubject` keeps the store, the sign-out, the folder it makes, the sign-in pane and the messages.
- **`apps/desktop/src/daemon/agent-state.ts#stateFields`** gives the fields of a pane's state, each text cut. `PanesSubject.deliverEvent` writes them with one `Object.assign`.

**`AccountsSubject.runningUnder` stays as a private method that hands `account-requests.ts#runningUnder` the panes, the headless sessions, the refresh, the kinds and the titles (read).** The removal and `refreshUsage` both call it. `frame/design.md` *Removes* names `#AccountsSubject.runningUnder` as moving out. Its decision moved, and the method left in its place is the handing.

**`addAsked` gives back the adapter's `logins` with the size of a folder to make.** That way the subject reads `logins` once and TypeScript knows it stands there. This is a choice under the `left to the build` row on shapes.

**`removalAsked` takes the store's read as a function, read last.** The removal's two reads of what runs, before and after the sign-out, now read `runningUnder` once each where the subject read it twice. Both reads were of the same in-memory state with nothing between them.

**`tabAsked` gives the name as `given === "" ? null : given`.** The subject's own form, `given === undefined ? undefined : given === "" || given === null ? null : given`, held two clauses no input tells apart, and the mutation run showed both as survivors (*Mutation and seen red*).

### H1: the sorting record of the phase

Each `Wiring` cell names what the case read beyond the decision. It names the hand mutant of that handing run with `--bail=1` at the base `dba8f908` and at `e67fc4f4` over the files *Mutation and seen red* names, with its verdict at each.

#### `apps/desktop/test/daemon-inbox.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "refuses at `setPane`, with its reason and setting nothing" | cut | `daemon-inbox.test.ts` (`pty`); `pane-tab.test.ts` (`logic`) | `apps/desktop/src/daemon/pane-tab.ts#tabAsked` | The calls hold each refusal and its sentence. What stays is one refusal end to end, a right name beside a wrong colour, with the panes read from a second client's `ready` unchanged. That pins P1. | The pane handed for the id (`id + 1`) went red at both commits. Not setting the name, not setting the colour, and setting the name untrimmed each went red at both. "names and colours a pane's tab at `setPane`" reads the fields set (read). |

#### `apps/desktop/test/daemon-panes-agent-state.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "keeps 2000 characters of a question's text" | kept | `daemon-panes-agent-state.test.ts` (`pty`); its fields as a call in `agent-state.test.ts` (`logic`) | `apps/desktop/src/daemon/agent-state.ts#stateFields` | Its fact, the state's text cut to its first 2000 characters on the pane and carried in the lists, is the one daemon read of the text the event's delivery hands the pane (read: no other case of a pane's state sends a text past the cut). The questions it writes on the pane are read by "lists a session whose agent asks a question as waiting" too. `338c61a0` moved it, and `e67fc4f4` brought it back with its lines as they stood at the base. | The mutant writing the text uncut, `{ ...stateFields(said), stateText: said.text }`, went red at the base, survived at `338c61a0` once the case had moved, and went red at `a5858db8` over `daemon-panes-agent-state.test.ts`. The mutant writing no questions went red at the base and at `338c61a0` alike, and at `a5858db8`. The mutant writing no fields went red at both commits. This cell first named the questions' mutant as the survivor at `338c61a0`: the batch's survivor was its mutant 13, the text's, and the record read the label of mutant 12, which went red. The inspection at `c1627341` found the questions' mutant red. |

#### `apps/desktop/test/daemon-panes-setup.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "refuses to run the setup again while its command" | cut | `daemon-panes-setup.test.ts` (`pty`); `setup-again.test.ts` (`logic`) | `apps/desktop/src/daemon/setup-again.ts#checkSetupNotRunning`, `#noSetupSays` | What stays is the refusal while the command runs and the one where the repository names neither file, each with the panes, the work items and the archive unchanged. The work item not listed and the archived one are `whyNoRun`'s (G4), and they left the case. | The last setup handed as none went red at both commits. The repository handed to the sentence went red at both. The first read of why nothing starts, taken out, survived at both, so the cut opened nothing: the read after the copy refuses both with the same sentence. |

#### `apps/desktop/test/daemon-accounts.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "refuses with a sentence a folder that is not" | cut | `daemon-accounts.test.ts` (`daemon`); `account-requests.test.ts` (`logic`) | `apps/desktop/src/daemon/account-requests.ts#addAsked` | The calls hold the shapes of an add's message. What stays is one shape, `{}`, with nothing made after it. The store's three refusals of a folder stay, and so does the refusal of an adapter that signs no account in. The requests that name an id not kept stay too, with nothing stored. | `addAsked` handed logins it does not have went red at both commits, at the refusal of an adapter that signs no account in (read). The folder handed to `handedPath` with a slash added went red at `e67fc4f4`. It has no base form and was not run at the base. |

#### `apps/desktop/test/daemon-made-accounts.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "refuses a removal while a pane or a working" | cut | `daemon-made-accounts.test.ts` (`pty`); `account-requests.test.ts` (`logic`) | `apps/desktop/src/daemon/account-requests.ts#removalAsked`, `#runningUnder`, `#checkNothingRunsUnder` | The calls hold System default's refusal and an id not kept. What stays is the refusal while a pane and a role session run, which signs nothing out and pins A2 and S1's part. The failed sign-out, read from the CLI's calls and `accounts.json`, stays too. | Each read handed to `runningUnder` was mutated: the panes and the headless sessions as none, the refresh as none, the titles as empty. Each went red at both commits. The name handed to the refusal went red at both. The store's read handed another id went red at `e67fc4f4`; it has no base form and was not run at the base. |
| "refuses every request that names a folder whose first" | kept | `daemon-made-accounts.test.ts` (`pty`) | - | Its decision is the store's (G4). Its fact is that each subject reads the store while the first sign-in's pane runs. | - |

### Departures from the frame

- **G5 moves "keeps 2000 characters of a question's text" to a call; the phase keeps the case and adds the call.** Its `stateText` comparison is the one daemon read of the text handed onto the pane. The mutant `Object.assign(session.info, { ...stateFields(said), stateText: said.text })` failed no case once the case moved, and its base form went red with the case in place. The questions it writes are read by "lists a session whose agent asks a question as waiting" too, which failed the questions' mutant at the commit.
- **G5 counts the store's refusals of a folder among the calls cut from "refuses with a sentence a folder that is not"; the phase keeps them and the refusal of an adapter that signs no account in.** They read how the add hands `handedPath` the folder and `addAsked` the logins. G4 places their sentences in the store and the function.
- **`frame/design.md` *Removes* names `#AccountsSubject.runningUnder` as moving out; the method stays as the handing**, as *The split* says.

No keep file is added or changed: the frame names none.

### Mutation and seen red

- **The new decisions were seen red guard by guard through `agentic mutate` with `--bail=1`, each over its own `logic` file (executed).** The modules and `stateFields` do not exist before `338c61a0`, so against the old code every case fails at the import. The form was `agentic mutate <file> --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/<file>.test.ts --bail=1"`. The mutants took out, one at a time, each clause of each condition and each refusal line. They also changed each value given back, the bound of a name, the states that count as running, the order of what runs, the join of its sentence and each field of the state's cut.
  - `setup-again.ts`: `7 mutants, 7 red`. `agent-state.ts`: `7 mutants, 7 red`.
  - `pane-tab.ts`, at `338c61a0`: `14 mutants, 12 red, 2 SURVIVED`. The two survivors were the clauses `given === undefined ? undefined :` and `|| given === null` of the name, which no input tells apart. `e67fc4f4` took both clauses out. The 12 mutants of the new form then printed `12 mutants, 12 red`.
  - `account-requests.ts`: `23 mutants, 21 red, 2 SURVIVED`. The survivors were `running.length > 1`, which the cases' two-item list could not tell apart, and `typeof folder === "string"` in place of `folder !== undefined`, where a folder of another type with a size and logins would make a folder. `e67fc4f4` added a removal refused for one thing that runs, and that add. Both mutants then went red, `2 mutants, 2 red`.
- **No mutant took out the text of a sentence.** The cases compare each sentence whole. This record claims nothing of them beyond those comparisons (read).
- **The pinned orders P1, P2, A2 and S1's part stay red at `e67fc4f4` (executed).**
  - P1 is the name written before the colour's check. At `e67fc4f4` it is made as a write of the trimmed name on the pane before `tabAsked` is called.
  - P2 is the read of why nothing starts after the copy, taken out.
  - A2 is the check of what runs before the sign-out, taken out.
  - P1 and P2 ran over `daemon-inbox`, `daemon-panes-agent-state`, `daemon-panes-setup`, `daemon-panes-setup-no-pane`, `daemon-panes-claude`, `daemon-resume` and `turn-bounds-path`. A2 ran over `daemon-accounts`, `daemon-made-accounts`, `daemon-accounts-panes`, `daemon-conversations-no-pane`, `daemon-panes-claude` and `daemon-machine-queue`. Each went red at the base and at `e67fc4f4`.
  - S1's mutant lists a headless session only once `commandsOf` has read its folders. It went red at both commits over `daemon-made-accounts` and `daemon-accounts-panes`.
  - The verdict lines name no failing case.
- **P3, A1, A3 and A4 survived at the base and at `e67fc4f4`, over the same files (executed).** These are the frame's orders #1074 holds. P3 moves the refusal while the setup runs after the copy. A1 takes out what runs after the sign-out, A3 the store's account after the sign-out, and A4 the sign-in's read of the store after the CLI gave its command.
- **Every handing of the two subjects was mutated at the base and at the commit.** The commit-form counts were 14 pairs in `daemon-panes.ts` and 12 in `daemon-accounts.ts`; the base-form counts were 13 and 10, with the base form of the setup message's size run alone after. The pairs are listed in the scratch files named in the hand-back. Beside the orders above, two handings survived at both commits (executed):
  - `runSetup`'s first read of why nothing starts, before the copy, taken out;
  - the size a run again names, never checked.
  Their lines for #1074 stand in the crafter's hand-back. The mutant writing the text uncut was the one survivor at the commit that the base killed, and `e67fc4f4` brought its case back. The phase reran the questions' mutant at `e67fc4f4`, which was not the survivor, and did not rerun the text's; the text's went red at `a5858db8` over `daemon-panes-agent-state.test.ts` (executed).
- **The base runs used the worktree at `dba8f908`, after the before runs.** The base form of the size check ran after `e67fc4f4`, with `apps/desktop/src/daemon` and `apps/desktop/test` restored to `dba8f908` through a scratch index and then to HEAD. `git status --porcelain` printed nothing before and after.

### H2: the time of each test file the phase changed or kept for its orders (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. The before runs were at `dba8f908`. `agent-state.ts` held this phase's edit for part of the first before run, of `daemon-inbox.test.ts`; the edit only added a function, and was taken back before the second file ran. The after runs were at `e67fc4f4`.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `daemon-inbox.test.ts` | 25.24 | 4.6 (13 tests) | 9.73 | 4.1 (13 tests) |
| `daemon-panes-agent-state.test.ts` | 16.98 | 15.9 (27 tests) | 9.59 | 10.7 (27 tests) |
| `daemon-panes-setup.test.ts` | 27.01 | 12.1 (15 tests) | 9.47 | 4.3 (15 tests) |
| `daemon-panes-setup-no-pane.test.ts` (unchanged) | 31.16 | 9.5 | 9.11 | 1.2 |
| `daemon-accounts.test.ts` | 34.72 | 10.6 (14 tests) | 9.03 | 4.3 (14 tests) |
| `daemon-made-accounts.test.ts` | 38.57 | 10.7 (12 tests) | 8.94 | 4.1 (12 tests) |
| `daemon-accounts-panes.test.ts` (unchanged) | 35.95 | 10.9 | 8.63 | 2.8 |
| `agent-state.test.ts` | 35.14 | 0.3 (8 tests) | 9.73 | 0.1 (11 tests) |
| `pane-tab.test.ts` (new) | - | - | 9.27 | 0.1 (7 tests) |
| `setup-again.test.ts` (new) | - | - | 9.27 | 0.1 (4 tests) |
| `account-requests.test.ts` (new) | - | - | 9.73 | 0.1 (11 tests) |

| Source file | Lines at `dba8f908` | Lines at `e67fc4f4` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-panes.ts` | 832 | 824 |
| `apps/desktop/src/daemon/daemon-accounts.ts` | 481 | 475 |
| `apps/desktop/src/daemon/agent-state.ts` | 34 | 51 |
| `apps/desktop/src/daemon/pane-tab.ts` (new) | - | 40 |
| `apps/desktop/src/daemon/setup-again.ts` (new) | - | 35 |
| `apps/desktop/src/daemon/account-requests.ts` (new) | - | 87 |

The after runs took a load about a quarter to a third of the before runs'. The unchanged files fell as far as the changed ones: `daemon-accounts-panes.test.ts` went from 10.9 s to 2.8 s with no line changed. So the drop is the load's, and this phase claims no saving. The cuts take a few messages out of bodies, and no cut case starts a daemon of its own.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `e67fc4f4`.

- `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed listed 154 test files: 9 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The run took the 110 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts` added, since both read every file of `apps/desktop/test/`, where the phase added three. `node scripts/test-in-electron.mjs <112 files>` exited 0, with 112 files and 1,098 tests passed, at a load of 12.54 before and 22.07 after. `citations.test.ts`, `file-sizes.test.ts` and every file of H2 are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed test file alone, before and after (H2): each passed. `daemon-panes-setup-no-pane.test.ts` and `daemon-accounts-panes.test.ts` passed before and after with no line of them changed.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` passed for each changed `daemon` or `pty` file: `daemon-inbox` 13 tests in 11.2 s, `daemon-panes-agent-state` 27 in 18.3 s, `daemon-panes-setup` 15 in 10.7 s, `daemon-accounts` 14 in 12.4 s and `daemon-made-accounts` 12 in 13.5 s.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `e67fc4f4`. No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs`, from the repository's top, exited 0 at `e67fc4f4`.
- The broad gate was not run. It is the orchestrator's.
