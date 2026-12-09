# Phase 3: 1796766763-the-daemons-decisions-on-sessions-panes-and-accounts-are-tested-through-a-running-daemon

## What this phase found

The phase started from `abbda197`, phase 2's last commit. Its commits are `a93cae66` (the split) and `1c5611f9` (two refusals the handing mutants asked to bring back).

**The frame holds, with the departures below (read).** *Scope* items 3 to 6 hold for what the phase built. Item 7 is `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). The `chosen` row of `frame/plan.md` *Alternatives considered* on the role start places its decisions in `role-grants.ts`, and the phase built it so.

### The split

`apps/desktop/src/daemon/role-grants.ts` gains four functions:
- `checkRoleStart` refuses an empty prompt and an adapter that declares less than a role needs.
- `writableFolder` gives the folder a session's file tools write in. It reads the work item's directory, handed as a function, only for the `frame` grant.
- `commandPlaces` gives the places a session's commands write in and are refused. It calls the scratch folder's maker only for a grant that names one.
- `noGitFolderSays` gives the sentence where git names no repository's folder.

`RoleSessionsSubject` calls them where it checked before:
- `writableOf` keeps its name and signature and calls `writableFolder`.
- `commandsOf` keeps its reads of the real paths and of git, and the scratch folder's making.
- `startRoleSession` keeps its reads of git, the routing and the workflow, and both reads of why nothing starts.
- `ROLE_FEATURES` and `NO_FRAME_FOLDER` stay where they were (*Scope* item 6).

**`checkRoleStart` takes the features a role needs as an argument; the subject hands it `ROLE_FEATURES` (read).** `ROLE_FEATURES` stays exported from `daemon-role-sessions.ts`, where `daemon-chain-start.ts` reads it. So `role-grants.ts` does not import it from the subject that imports `role-grants.ts`. This is a choice under the `left to the build` row on arguments.

### H1: the sorting record of the phase

Each `Wiring` cell names what the case read beyond the decision. It also names the hand mutant of that handing and its verdict at the base `abbda197` and at the commit. Each mutant ran with `--bail=1` over the eight files *Mutation and seen red* names.

#### `apps/desktop/test/daemon-role-sessions-grants.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "starts no framer where the worktree holds no" | kept | `daemon-role-sessions-grants.test.ts` (`daemon`); its folder as a call in `role-grants.test.ts` (`logic`) | `apps/desktop/src/daemon/role-grants.ts#writableFolder` | Its body is already the part G5 keeps: one refused start, nothing launched and no frame folder made. The branch handed to the work item's directory, given as none, went red at both commits. | - |
| "starts a session only through an adapter that" | kept | `daemon-role-sessions-grants.test.ts` (`daemon`); its refusal as a call in `role-grants.test.ts` (`logic`) | `apps/desktop/src/daemon/role-grants.ts#checkRoleStart` | `a93cae66` moved it. The mutants handing `checkRoleStart` the adapter's features as `ROLE_FEATURES`, or another adapter name, went red at the base and survived at `a93cae66`. `1c5611f9` brought the case back as it stood, and both then went red. | - |

#### `apps/desktop/test/daemon-role-sessions-ledger.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "answers a read of an archived work" | kept | `daemon-role-sessions-ledger.test.ts` (`daemon`) | - | Its decision is the store's and the ledger's (G4); it is `readLedger`'s arms end to end. | - |

#### `apps/desktop/test/daemon-role-sessions.test.ts`

| Case | Sort | Stands in | Function | Grounds | Wiring |
|---|---|---|---|---|---|
| "starts no role's session where git names no" | cut | `daemon-role-sessions.test.ts` (`daemon`); `role-grants.test.ts` (`logic`) | `apps/desktop/src/daemon/role-grants.ts#noGitFolderSays`, `#commandPlaces` | The calls hold each grant's sentence. What stays is the proofer's session, listed and then failed with its sentence, and no run started. | The role handed to the sentence as a crafter's went red at both commits. The worktree handed unresolved and the run folder handed as none went red at both. "gives each role's session the places its commands write and are refused, as real paths" reads the places handed (read). |
| "refuses a session it cannot start with a sentence" | cut | `daemon-role-sessions.test.ts` (`daemon`); `role-grants.test.ts` (`logic`) | `apps/desktop/src/daemon/role-grants.ts#checkRoleStart` | Two refusals left the case: an account not kept, which is `accountSetting`'s, and a gone folder, which is `whyNoRun`'s. What stays is the work item not listed and the empty prompt, each with nothing started and no session listed. | The mutant handing `checkRoleStart` another prompt went red at the base and survived at `a93cae66`, where the empty prompt's refusal had left. `1c5611f9` put that refusal back, and the mutant went red. |

### Departures from the frame

- **G5 moves "starts a session only through an adapter that" to a call; the phase keeps the case and adds the call.** It was the one daemon read of the features and the name the start hands its check.
- **G5 cuts "refuses a session it cannot start with a sentence" to one refusal; the phase keeps two.** The empty prompt's refusal was the one daemon read of the prompt the start hands its check.
- **G5 cuts "starts no framer where the worktree holds no"; the phase sorts it kept.** Its body held nothing beyond what G5 keeps.

No source file departs from the frame. No keep file is added or changed: the frame names none.

### Mutation and seen red

- **`role-grants.ts`'s new functions were seen red guard by guard through `agentic mutate` with `--bail=1` over `role-grants.test.ts` (executed).** The functions do not exist before `a93cae66`, so against the old code every new case fails at the import. The command printed `18 mutants, 17 red, 1 SURVIVED`.
  - The mutants took out each clause and each refusal, and changed each folder given back, the order of the lacking features' join, the sentence's grant and its error.
  - The survivor was `commands === "worktree"` changed to `commands !== "scratch"`. That line follows the return for the `nowhere` grant, so no grant tells the two apart.
- **No mutant took out the text of a sentence.** The cases compare each sentence whole. This record claims nothing of them beyond those comparisons (read).
- **S1 stays red (executed).** Its mutant lists a headless session only once `commandsOf` has read its folders. It went red at the base and at `1c5611f9`.
- **S2 survived at both commits (executed).** S2 is the start's read of why nothing starts again after its reads of git, taken out. #1074 holds it, and the line of what this run shows stands in the crafter's hand-back.
- **The handings, at both commits (executed):**
  - At the base, 10 pairs ran over the start: the prompt, the features and the name handed to the check; the branch handed to the work item's directory; the refusal of no frame folder; the worktree, the run folder and the role handed to the places and the sentence; S1 and S2. All but S2 went red.
  - At `a93cae66`, the same 10 and one with no base form ran: the scratch folder not kept on the session, which went red. Three survived there and went red at `1c5611f9` (*H1* above).
  - No handing survived at both commits but S2.
- **The files the mutants ran over:** `daemon-role-sessions`, `daemon-role-sessions-grants`, `daemon-role-sessions-ledger`, `daemon-role-sessions-end`, `daemon-role-sessions-panes`, `daemon-made-accounts`, `daemon-accounts-panes` and `daemon-accounts`. The chain's files that call `writableOf`, `beginHeadless` and `ROLE_FEATURES` were not in that set, so no claim stands on them beyond the listed run below.
- **The verdict lines name no failing case.**

### H2: the time of each test file the phase changed or kept for its orders (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run.
- The before runs were at `abbda197`, from a tree that `git status --porcelain` showed clean after the last of them; no file was edited while they ran.
- The after runs were at `1c5611f9`.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `daemon-role-sessions.test.ts` | 12.63 | 8.3 (24 tests) | 5.39 | 6.0 (24 tests) |
| `daemon-role-sessions-grants.test.ts` (back as it stood) | 13.52 | 4.7 (5 tests) | 5.36 | 1.8 (5 tests) |
| `daemon-role-sessions-ledger.test.ts` (unchanged) | 17.00 | 7.7 | 5.36 | 2.6 |
| `daemon-role-sessions-end.test.ts` (unchanged) | 21.21 | 10.1 | 5.57 | 6.5 |
| `daemon-role-sessions-panes.test.ts` (unchanged) | 21.96 | 1.6 | 5.44 | 0.8 |
| `role-grants.test.ts` | 21.41 | 1.4 (8 tests) | 5.41 | 0.6 (17 tests) |
| `daemon-made-accounts.test.ts` (unchanged) | 21.41 | 4.9 | 5.41 | 4.2 |
| `daemon-accounts-panes.test.ts` (unchanged) | 20.01 | 3.1 | 5.29 | 2.5 |

| Source file | Lines at `abbda197` | Lines at `1c5611f9` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-role-sessions.ts` | 634 | 624 |
| `apps/desktop/src/daemon/role-grants.ts` | 196 | 264 |

The after runs carried a quarter to a half of the before runs' load. The unchanged files fell as the changed ones did, and `daemon-role-sessions.test.ts` keeps its 24 cases. So this phase shows no saving and claims none.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `1c5611f9`.

- **The listed set.** `node apps/desktop/scripts/tests-reading.mjs` over the four paths the phase changed listed 196 test files: 17 of `logic`, 41 of `process`, 60 of `daemon`, 34 of `pty` and 44 of `app`.
  - `node scripts/test-in-electron.mjs <152 files>` ran the 152 outside `app` and exited 0, at a load of 4.44 before and 13.44 after. 150 files passed, with 1,843 tests.
  - Two files skipped all their cases: `pane-memory.test.ts` (3) and `pane-first-start.test.ts` (2). Each runs only where `OWLERY_PANE_MEMORY` or `OWLERY_PANE_FIRST_START` is `1`, and the run set neither. They did not run and are not counted as passed (`gaps.md` *Not verified*).
  - The phase added no test file, so `layers.test.ts` and `reach-guard.test.ts` were not added beside the listing.
  - The 44 built-app files did not run.
- **Each changed or kept file alone, before and after (H2):** each passed.
- **The slowed run.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-role-sessions.test.ts` passed, 24 tests in 19.3 s. It is the one changed `daemon` or `pty` file: `daemon-role-sessions-grants.test.ts` stands at `1c5611f9` as at the base.
- **`pnpm run typecheck`** in `apps/desktop` exited 0. No lint or format command is configured.
- **`node apps/desktop/scripts/citations.mjs`**, from the repository's top, exited 0.
- **The broad gate** was not run. It is the orchestrator's.
