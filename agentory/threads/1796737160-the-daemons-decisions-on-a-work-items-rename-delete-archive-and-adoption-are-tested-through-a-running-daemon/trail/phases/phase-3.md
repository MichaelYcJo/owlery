# Phase 3: 1796737160-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon

## What this phase found

The phase started from `66b8a189`, phase 2's last commit. Its build commit is `f0ba7d9b`.

**The frame holds, with one departure (read).** *Scope* item 3, items 4 to 6 for the phase's rows, A1 to A3 and A5 to A7, H1, H2 and H3 hold for what the phase built. Every `chosen` row of `frame/plan.md` *Alternatives considered* is built as stated, and each G5 sort of the phase's two rows holds against the bodies. G8 holds: the cases go into `adoption.test.ts`, which the adoption's rule already names, so no `check:` line changes. The departure is a claim of the frame about the case that pins the link check's moment, under *Departures from the frame*.

### The split

**`apps/desktop/src/daemon/adoption.ts` gains why a plan is blocked and the link check.** `AdoptionsSubject` calls them where it read before. The new names are these:
- `planBlocked`: the plan's block from the listing's refusal, the paths the plan writes and the checkout's branch. It asks git's status through `BlockReads.differing`, a function the subject hands it. It asks only where the listing refuses nothing and the plan writes a path, as the subject asked before.
- `NO_BRANCH_SAYS`: the sentence of a checkout on no branch.
- `linkAbove`: for one path, the first part from the repository's top that the working tree holds as a link, or above the path as no folder. It asks an `lstat` of each part through a function the subject hands it, and stops at the first part where nothing stands.
- `linkSays`: the refusal's sentence.
- `named`: moved from `daemon-adoptions.ts`, unchanged, as a module function beside the block's sentence it serves.

`AdoptionsSubject.planned` keeps git's status read: the command, its refusal where git fails, and its parsing into paths. `AdoptionsSubject.commit` keeps the `lstat` of each part, the stamp's check, the block's check, the link check before each path's write, the writes, the staging, the commit and the rollback, in their order. The rollback still skips a path a link has come to stand at, through the same `linkAbove`. `CHANGED_SAYS` keeps its place in `daemon-adoptions.ts` (*Scope* item 6).

**Git's status and the `lstat` are handed to the decisions as functions (a choice under the `left to the build` row on the functions' shape and how each subject hands them what it read).** This is the form phases 1 and 2 took. The status read is awaited inside `planBlocked`, so the decision of whether git is asked at all stays the decision's. The logic cases note each read and assert it, and assert where it is not taken.

**A cut case keeps a title that names only what stays (a choice under the `left to the build` row on titles).** Each new title is in the H1 table below.

### H1: the sorting record of the phase's rows

#### `apps/desktop/test/daemon-adoptions.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses the second of two plans made" | cut | `daemon-adoptions.test.ts` (`daemon`); `adoption.test.ts` (`logic`) | `apps/desktop/src/daemon/adoption.ts#planBlocked` | The calls hold the block over the paths git's status names, with its sentence for one, two and more paths, and the block of a checkout on no branch. What stays has two parts. The first is the second commit, refused after the first moved the checkout, with HEAD as the first left it. The second is the commit of a plan blocked by the person's own edit, refused with the plan's block, with the person's file as they left it. Its title now reads "refuses the second of two plans made at once once the first has committed, with HEAD as the first left it, and the commit of a plan whose paths the checkout holds otherwise than its commit, with the person's file as they left it (rows 7 and 13)". |
| "writes, reads and changes the mode of" | cut | `daemon-adoptions.test.ts` (`daemon`); `adoption.test.ts` (`logic`) | `apps/desktop/src/daemon/adoption.ts#linkAbove`, `#linkSays`; `#planOf` (G4) | The plan's refusals of a link the checkout's commit holds, under the copy's folder or at it, are `planOf`'s, with cases in `adoption.test.ts` already (G4). The commit's refusal of a link, or of a plain file, the working tree holds above a path is `linkAbove`'s, with its sentence `linkSays`'s. What stays is one commit refused at a link the working tree alone holds above the paths, which git's status does not report, with the outside folder, HEAD and the status unchanged. That part used to stand on the commits of the parts cut, and now builds the same working tree from a repository that holds no copy: the module's folder as a link to a folder outside, which no commit holds. The plan and the refusal it asserts are the ones it asserted. Its title now reads "writes, reads and changes the mode of nothing through a link the working tree holds above a path the commit does not hold, which git's status does not report: it refuses the commit with the outside folder, HEAD and the status unchanged". |

The cases of *Scope* item 5 for the adoption that no row names are unchanged. They are "plans an adoption and writes nothing, then commits", "writes back and removes nothing through a link that came to stand during a commit that fails" and "takes its paths out of the index". Each passed in the file's run at `66b8a189` and at `f0ba7d9b` (H2).

### Departures from the frame

- **`frame/plan.md` *Alternatives considered*, the second `chosen` row, says that "the cases of *Scope* item 5 pin each moment", "the link check before each file's write" among them. `frame/design.md` G3 holds "the link check of each path just before that path's write" in the adoption's order.** No case of `daemon-adoptions.test.ts` pins that the check runs before each path's write rather than once over every path before the first write. This holds at `f0ba7d9b` and at the base.
  - At `f0ba7d9b`, the phase moved the check into a loop over every path before the first write, and took it out of the loop of writes. That mutant SURVIVED over `daemon-adoptions.test.ts`.
  - The same change was written into `daemon-adoptions.ts` at `66b8a189`, with that file at `66b8a189`, by contract rule 22's worktree way with a scratch index. 9 tests passed.
  - Each case that meets a link meets it either before the first write or after the last write. No case meets a link that comes to stand between two writes.
  - The rest of the suite was not run with the mutant, so this is a sample and no claim of the whole suite.
  - The rollback's skip of a link that came to stand is pinned, by "writes back and removes nothing through a link that came to stand" (*Seen red and mutation*).
  - The phase adds no daemon case, since the frame moves the part's cases out of the daemon (`gaps.md` *Not done*).

### Seen red and mutation

- **The new cases of `adoption.test.ts` were seen red guard by guard through `agentic mutate`.** The functions do not stand before `f0ba7d9b`, so against the old code each new case fails at the import and none on its guard. The guards were taken out instead, at `f0ba7d9b`: `agentic mutate src/daemon/adoption.ts --cwd=<apps/desktop> --tests="node scripts/test-in-electron.mjs test/adoption.test.ts --bail=1"` with 25 `--replace` pairs gave `25 mutants, 25 red, 0 SURVIVED`. The mutants took out these clauses:
  - `named`: its count of names, the joint of two, the joint of more, and the last name.
  - `planBlocked`: each clause of its first condition and what that condition returns; the paths it asks git's status of; the differing paths' check, its count, and its order before the branch; the paths the sentence names; the sentence's wording; and the branch's check.
  - `NO_BRANCH_SAYS`: the sentence.
  - `linkAbove`: the first depth it asks, the last depth it asks, the joint of a part's path, the stop where nothing stands, the link's clause, the depth's clause of the folder's check, the whole folder's clause, the part it names, and its last `return null`.
  - `linkSays`: the sentence.
- **What no mutant took out of the new functions of `adoption.ts`, read against the file at `f0ba7d9b`:**
  - The `?? ""` of `named`. It answers only an empty list, and `planBlocked` names paths only where at least one differs, so no input reaches it (read).
  - The last `return null` of `planBlocked`. The case "is not blocked where the checkout holds each path as its commit does" asserts `null` there with `toBeNull` (read).

  Every `if` and every clause of each condition was taken out by a mutant above, and so was each sentence. Each such mutant failed a case of `adoption.test.ts`.
- **The subject's wiring was taken out over `daemon-adoptions.test.ts`, which the logic file does not reach.** The command was `agentic mutate src/daemon/daemon-adoptions.ts --cwd=<apps/desktop> --timeout=900 --tests="node scripts/test-in-electron.mjs test/daemon-adoptions.test.ts --bail=1"`, at `f0ba7d9b`, and it gave `8 mutants, 5 red, 3 SURVIVED`.
  - These were red: git's status read as naming no path; the `lstat` read as never a link; the link check's refusal not thrown; the rollback's removal of a created file made through a link; and the rollback's write-back made through a link.
  - These SURVIVED: the listing's refusal handed to `planBlocked` as none; the branch handed as `main`; and the `lstat` read as always a folder.
  - These three are arms whose daemon cases this phase cut to calls: a listing refusal planned through the daemon, a checkout on no branch, and a plain file above a path. The logic cases pin each decision; the subject's handing of each to it is no longer pinned by that file. The three were not run at the base.
  - The move of the link check before the first write SURVIVED, in a run of its own (*Departures from the frame*).
- **The daemon's cut cases are cuts, and add no behaviour.** The parts that stay run with what they assert unchanged. They passed before at `66b8a189` and after at `f0ba7d9b` (H2 and *Runs of the phase*).

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, at `66b8a189` before the change and at `f0ba7d9b` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. It is a figure only, and no run waited on it.

| File | Load before | Before, s | Load after | After, s | Ratio |
|---|---|---|---|---|---|
| `daemon-adoptions.test.ts` | 3.13 | 7.15 (9 tests) | 3.51 | 5.70 (9 tests) | 0.80 |
| `adoption.test.ts` | 4.47 | 0.014 (14 tests) | 4.05 | 0.014 (23 tests) | 1.00 |
| The two files | - | 7.17 | - | 5.71 | 0.80 |

| Source file | Lines at `66b8a189` | Lines at `f0ba7d9b` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-adoptions.ts` | 337 | 330 |
| `apps/desktop/src/daemon/adoption.ts` | 286 | 348 |

The two files took 0.80 times as long after as before, under loads near each other. #1020's phase 4 read one run of one tree standing up to about a third above another, and 7.15 s stands 1.25 times above 5.70 s, inside that spread. So these runs show no saving apart from the spread, and the phase claims none. At `f0ba7d9b`, the cuts took five plans and four adoptions out of two cases of `daemon-adoptions.test.ts`, and each of its nine cases still starts a daemon.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`, at `f0ba7d9b`.
- `node apps/desktop/scripts/tests-reading.mjs` over the four paths `f0ba7d9b` changes named 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`. The 107 files outside `app` ran together under loads of 3.73 before and 13.08 after: `node scripts/test-in-electron.mjs <107 files>` exited 0, with 107 files and 1,072 tests passed. `adoption.test.ts`, `daemon-adoptions.test.ts`, `citations.test.ts` and `file-sizes.test.ts` were among them. The 44 built-app files the listing names did not run (`gaps.md` *Not verified*).
- Each changed test file ran alone, before and after (H2), and each passed.
- The changed `daemon` file ran slowed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-adoptions.test.ts`: 9 tests passed in 12.8 s.
- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0: "Each citation of a unit names a file that declares it."
- The broad gate was not run; it is the orchestrator's.
