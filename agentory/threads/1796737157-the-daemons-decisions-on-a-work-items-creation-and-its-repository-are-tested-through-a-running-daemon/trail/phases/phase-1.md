# Phase 1: 1796737157-the-daemons-decisions-on-a-work-items-creation-and-its-repository-are-tested-through-a-running-daemon

## What this phase found

The phase started from `0c0ec6b0`, whose `apps`, `docs` and `scripts` match the base `545e37ce` (`git diff --stat 545e37ce 0c0ec6b0 -- apps docs scripts` printed nothing). Its build commit is `236d086b`.

**The frame holds, with the two departures below (read).** *Scope* items 1, 4 to 7, A1 to A6, H1 and H2 hold for what the phase built. Item 8 is the design's `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). Each chosen row of `frame/plan.md` *Alternatives considered* that phase 1 meets is built as stated. The checks run inside the creation's turn of the queue and before `mergeBase`. The records place is still read in `recordPicked` after the worktree and its branch are made, and only its sentence moved. The departures are two rows of G5 whose bodies keep one more refusal than G5's *What stays* names. *Departures from the frame* below gives both.

### The split

**`apps/desktop/src/daemon/creation-checks.ts` holds the creation's checks, and `CreationSubject` calls them where it checked before.** It exports four functions:

- `creationAsked` decides what a creation's message asks, or its first refusal. It returns the issues, whether they are handed over, and the route.
- `checkNaming` checks a plan's naming. The creation calls it too, where nothing is handed over.
- `wholeFolder` checks the whole folder, and returns the folder.
- `noRecordsPlaceSays` gives the sentence of a worktree with no records place, for its three arms.

`issuesOf`, `handsOver` and `checkFolder` became the unexported `issuesNamed`, `handsOverAsked` and `checkFolder` of the new module. This is a choice under the `left to the build` row on the names. No other module reads them. The name `issuesOf` stays with `issues.ts#issuesOf` alone, as G8 asks. Before this phase, `fetchBase` and `issuesRepository` each held an inline copy of the whole-folder check. Both now call `wholeFolder`, so the four places share one sentence (G4). `fetchBase`'s check that the base is a text stays inline. It is one condition before the fetch (G4's reach), and no row of G5 reads it.

**Each check throws its refusal, and the error's message is the sentence the client is sent.** This is a choice under the `left to the build` row on the shape of the values. The subject's `catch` already sends each thrown message as the client's `error`. With throwing functions, the subject's code around each call is unchanged, and each refusal keeps its place before the first await. `creationAsked` checks in the order the subject checked: the issues, the hand-over, the folder alone for a hand-over or the naming otherwise, the base, the branch, the route, and last the direct route with an issue. A `logic` case asserts that order with messages that fail two checks. None of these functions is handed a read. Each decides from the message or from the made worktree's `branch` and `baseBranch`. So no case notes reads, which differs from #1044's functions.

**The cut cases keep their titles where the title still names what stays.** Two titles lost the clause of the refusals that moved: "answers a plan in a folder outside any git repository, and one in a folder that is not absolute, with an error", and "answers a creation whose fields are not the protocol's with an error, and stays up". This is a choice under the `left to the build` row on titles. Each keeps its opening words, so H1 and G5 name it the same way.

### H1: the sorting record of the phase

#### `apps/desktop/test/daemon-creation.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "answers a creation whose base is none of" | cut | `daemon-creation.test.ts` (`daemon`); `creation-checks.test.ts` (`logic`) | `apps/desktop/src/daemon/creation-checks.ts#creationAsked` | The call holds a base that is no text, `7` and `null`, for a creation and for a hand-over. What stays is the five names git refuses, which `worktree-bases.ts#baseRef` reads from the clone's refs. After them the case asserts no branch, folder, list entry or session. |
| "names in a plan each branch a worktree" | cut | `daemon-creation.test.ts` (`daemon`); `creation-checks.test.ts` (`logic`) | `apps/desktop/src/daemon/creation-checks.ts#creationAsked` | The call holds a branch to check out that is no text. What stays is the plan's `held` and the three refusals of a picked branch that read git (`worktrees.ts#planWorktree`, `#pickedBranch`), with nothing made after them. |
| "answers a plan in a folder outside any" | cut | `daemon-creation.test.ts` (`daemon`); `creation-checks.test.ts` (`logic`) | `apps/desktop/src/daemon/creation-checks.ts#checkNaming`, `#wholeFolder` | The calls hold a title and a name that are not the protocol's, and each folder that is no whole path. What stays is the folder outside a repository, which `worktree-repository.ts#repositoryOf` refuses by reading git. The relative folder `"."` stays too: the subject runs no plan for it while the daemon runs inside a repository, which the subject's check of the folder before `planWorktree` shows; the plan's check of its title and name is read by no case (the inspection at `583cc002`). |
| "answers a folder outside any git repository with" | kept | `daemon-creation.test.ts` (`daemon`) | - | Its refusal is `worktree-repository.ts#repositoryOf`'s, which reads git. Its fact is that the daemon makes no branch, folder, list entry or pane, though the creation names a kind. |
| "answers a creation whose fields are not the" | cut | `daemon-creation.test.ts` (`daemon`); `creation-checks.test.ts` (`logic`) | `apps/desktop/src/daemon/creation-checks.ts#creationAsked` | The calls hold each refusal of the naming, a name that is no text and each folder that is no whole path among them. What stays is one refusal, a title that is no text, with no folder, branch or repository made after it, and the creation after it, which the daemon still takes. |

#### `apps/desktop/test/daemon-creation-issues.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses an issue that is no whole number" | cut | `daemon-creation-issues.test.ts` (`daemon`); `creation-checks.test.ts` (`logic`) | `apps/desktop/src/daemon/creation-checks.ts#creationAsked`, `#wholeFolder` | The calls hold each refusal of the issues, of a hand-over and of the direct route with an issue, and the folder that is no whole path. Five parts stay. The first is one refused creation, issue `0`, with no `gh issue view` after it. The second is a pull request's number, refused by `issues.ts#issueOf`. The third is the read's number, which `readIssue` checks inline (G4). The fourth is the list's folder `"project"`, refused with no `gh issue list` after it. The last is no worktree or branch made. |
| "refuses a creation from an issue where the" | kept | `daemon-creation-issues.test.ts` (`daemon`) | - | It pins the order of G3: the refusal comes after the worktree and the branch are made, and the case reads that both are undone. The sentence's three arms are calls of `creation-checks.ts#noRecordsPlaceSays` besides. |
| "stops the judgment run after a creation from" | kept | `daemon-creation-issues.test.ts` (`daemon`) | - | Its decision is `daemon-chain-start.ts#ChainStartSubject.whyNoChain`, which part 9 (#1057) splits. The creation's part of it is the judgment started once the issue's record stands. |

### Departures from the frame

- **G5 cuts every folder that is no whole path from "answers a plan in a folder outside any"; the phase keeps `"."` there.** The case runs the daemon while its folder stands inside a repository (`daemon-run.ts#standingIn`). There, `planWorktree` given `"."` would answer for that repository. Only the daemon's refusal shows that the plan checks its folder before git reads, which the case's assertion that no `workItemPlan` is sent reads. The case reads the folder's check alone: the inspection at `583cc002` replaced `planWorkItem`'s `checkNaming(message)` with `wholeFolder(message.repo)` and no case of `daemon-creation.test.ts` failed, so no case at HEAD reads the plan's check of its title and name (`gaps.md` *Not done*).
- **G5 counts the list's folder among the calls of "refuses an issue that is no whole number"; the phase keeps the refusal of `"project"` there.** The body asserts that `gh` was called for no `issue list`. That assertion has no subject without a refused list. It is the daemon's fact that the check runs before `repositoryOf` and `gh`. The sentence itself is a call of `wholeFolder`.

### Seen red and mutation

- **`creation-checks.test.ts` was seen red case by case through `agentic mutate` at `236d086b`.** The module does not exist before `236d086b`, so against the old code every case fails at the import and none on its guard. Instead, 37 guards of the four functions were each taken out once. The command was `agentic mutate <apps/desktop>/src/daemon/creation-checks.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/creation-checks.test.ts --bail=1"`, with 37 `--replace` pairs. It printed `37 mutants, 36 red, 1 SURVIVED, 0 with no verdict` (executed). The mutants:
  - In `wholeFolder`, each of its two clauses.
  - In `checkNaming`, the folder's type, the title's type, the call of `wholeFolder`, and both clauses of the name.
  - In `checkFolder`, the folder's type and its call of `wholeFolder`.
  - In `issuesNamed`, the absent list, the list's type, the number's type, its whole-number check, its bound, the repeat check and the push.
  - In `handsOverAsked`, the absent value, the value `true`, the empty hand-over and the result.
  - In `creationAsked`, the count that makes several issues and its join with the hand-over, and each branch of the folder and naming choice. Then both clauses of the base and the three clauses of the branch. Then the absent route as null, both clauses of the route's check, both clauses of the direct route, and the sentence's word `issue` or `issues`.
  - In `noRecordsPlaceSays`, the picked branch's arm and the base's arm.
- **The survivor is mutant 12, `typeof number === "number" && ` in `issuesNamed`. It is an equivalent mutant.** `Number.isSafeInteger` returns false for every value that is no number, so no input tells the clause apart. The clause gives TypeScript the number type for `number > 0`, and its arm is the refusal of `"7"`, which mutant 13 removes and which `creation-checks.test.ts` pins. This statement covers `creation-checks.test.ts` alone, the one file the mutants ran.
- **The guards no mutant took out are each a returned value or a sentence's text.** These are `wholeFolder`'s returned folder, the returned `{ numbers, handing, route }`, the text of each refusal, and the third arm of `noRecordsPlaceSays`. Each case compares them with `toBe` or `toEqual` against the whole value. No mutant ran against them, so this record claims nothing about them beyond those comparisons (read).
- **The daemon cases that moved or were cut change no behaviour.** The parts that stay ran with what they assert unchanged. They passed before at `0c0ec6b0` and after at `236d086b` (*Runs of the phase*).

### H2: the time of each test file the phase changed (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report line for the file's layer. The load is the 1-minute figure of `sysctl -n vm.loadavg`, read just before each run. It is a figure only, and no run waited on it. The before run was at `0c0ec6b0` before any edit. The first after run was on the working tree that `236d086b` then committed unchanged: `git status --porcelain` printed nothing after the commit. The second after run was at `236d086b`, after the set run below, while other worktrees' suites loaded the machine.

| File | Load before | Before, s | Load, after 1 | After 1, s | Load, after 2 | After 2, s |
|---|---|---|---|---|---|---|
| `daemon-creation.test.ts` | 2.75 | 7.4 | 4.76 | 7.0 | 11.43 | 7.6 |
| `daemon-creation-issues.test.ts` | 2.56 | 7.4 | 4.46 | 7.3 | 11.65 | 15.8 |
| `creation-checks.test.ts` (new) | - | - | - | - | 14.91 | 0.3 |

| Source file | Lines at `0c0ec6b0` | Lines at `236d086b` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-creation.ts` | 539 | 476 |
| `apps/desktop/src/daemon/creation-checks.ts` (new) | - | 129 |

Each of the two daemon files keeps its 21 cases. The cuts take refusals out of bodies, and each refusal is one message and its answer, so this phase shows no saving apart from the spread between runs and claims none. The first after run took 0.5 s less over both files at a load near the before run's. The second after run took 8.6 s more at more than four times the load.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `236d086b`.

- `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed listed 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The run took the 107 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts` added. Both read every file of `apps/desktop/test/`, where the phase added one. The command was `node scripts/test-in-electron.mjs <109 files>`, and it exited 0, with 109 files and 1,081 tests passed, at a load of 4.09 before and 13.32 after. `creation-checks.test.ts`, `daemon-creation.test.ts`, `daemon-creation-issues.test.ts`, `daemon-route-work-item.test.ts`, `daemon-repositories.test.ts`, `daemon-creation-panes.test.ts`, `citations.test.ts` and `file-sizes.test.ts` are among them. The 44 built-app files did not run (`gaps.md` *Not verified*).
- *Scope* item 6's cases in the files the phase did not change were run before at `0c0ec6b0`'s code. These files are `daemon-repositories.test.ts`, `daemon-route-work-item.test.ts` and `daemon-creation-panes.test.ts`. Each ran in the worktree with `daemon-creation.ts` and `creation-checks.ts` restored to `0c0ec6b0` through a scratch index, then restored to HEAD. `git status --porcelain` printed nothing before and after. They passed 18, 11 and 7 tests. The same three files passed after, in the set run above. The changed files' cases of *Scope* item 6 passed before and after in H2's runs.
- Each changed or added test file alone, before and after (H2): each passed.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` passed for both changed `daemon` files. `daemon-creation.test.ts` ran 21 tests in 22.4 s, and `daemon-creation-issues.test.ts` ran 21 tests in 34.5 s.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `236d086b`'s tree. No lint or format command is configured.
- `node apps/desktop/scripts/citations.mjs` exited 0 at `236d086b`: "Each citation of a unit names a file that declares it."
- The broad gate was not run. It is the orchestrator's.
