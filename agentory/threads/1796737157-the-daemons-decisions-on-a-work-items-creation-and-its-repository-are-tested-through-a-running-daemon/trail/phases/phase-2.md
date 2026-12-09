# Phase 2: 1796737157-the-daemons-decisions-on-a-work-items-creation-and-its-repository-are-tested-through-a-running-daemon

## What this phase found

The phase started from `c30bfd46`, which follows phase 1's `474e52ea` with one row of `frame/plan.md` *Judgments of the run* alone (`git diff --stat 474e52ea c30bfd46` printed that file). Its build commits are `f815e144`, `a9521fb8` and `ae5116d9`.

**The frame holds, with the one departure below (read).** *Scope* items 2, 4 to 7, A1 to A6, H1 and H2 hold for what the phase built. Item 8 is the design's `## Rule changes`, which the settle applies (`gaps.md` *Not verified*). The chosen rows of `frame/plan.md` *Alternatives considered* that phase 2 meets are built as stated. `RepositoriesSubject.setRepository` still reads the account after the icon's check. `mergeBase` still reads the plan, then the main checkout, then the store's patterns. `mergeBase`, `chosenBase` and `personMergesOf` keep their names and signatures. The departure is G5's sort of "refuses a merge where the work item", which the phase sorts `cut` and not `moved`.

### The split

**`apps/desktop/src/daemon/repository-settings.ts` decides the settings a `setRepository` takes, and `apps/desktop/src/daemon/merge-into-base.ts` decides whether Owlery merges into a base.** `RepositoriesSubject` calls each where it checked before.

- `repositorySettings(message, reads)` returns the settings the store is given, or throws its first refusal. The order is the types, then the icon's count, then the account, then the patterns.
- `mergeIntoBase(asked, plan, patterns, creation)` returns where Owlery merges, and otherwise throws the sentence. That sentence ends on the pull request and another base for a creation, and on the pull request alone for the work item's view.

`personMergesSetting`, `isTextOrNull` and `characters` moved, unexported, into `repository-settings.ts`, with the trim of a name and an icon. The shapes follow phase 1's choice under the `left to the build` row: each refusal is thrown, and its message is the sentence the client is sent. The subject's `catch` sends it as before.

**The account is handed to `repositorySettings` as a function, which it calls where the subject read it, after the icon's check.** This follows the chosen row of `frame/plan.md` *Alternatives considered* on a read that a check before it guards. The `logic` cases note each read of the account. A refused type and a refused icon read none. A refused account is read once, and the patterns after it are not read. A refusal of the patterns comes after the account was read.

**`mergeIntoBase` is handed every value it reads, and `mergeBase` keeps its two awaits and the store's read before the call.** Before this phase, `mergeBase` worked out the base and whether it is a remote's before it awaited `repositoryOf`. It now does so after that await, inside `mergeIntoBase`. Both are reads of the plan's values with no effect, so no read, write or message changes its place (read). `mergeIntoBase` takes `naming !== null` as `creation`.

**The cut cases keep their titles where the title still names what stays.** Four titles lost the clause of the refusals that moved. This is a choice under the `left to the build` row on titles. Each keeps its opening words except "refuses a route that does not read,", whose route clause moved to phase 1's call. That case now opens "refuses a merge into a base the branches the person merges match". H1 names it by its old opening words, with its new title beside them.

### H1: the sorting record of the phase

#### `apps/desktop/test/daemon-route-work-item.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses a route that does not read," (now "refuses a merge into a base the branches the person merges match") | cut | `daemon-route-work-item.test.ts` (`daemon`); `merge-into-base.test.ts`, `creation-checks.test.ts` (`logic`) | `apps/desktop/src/daemon/merge-into-base.ts#mergeIntoBase`, `apps/desktop/src/daemon/creation-checks.ts#creationAsked` | The calls hold the route that names none, and each sentence of the merge: the default pattern read with and without the remote's name, a pattern the settings set, and the default branch the patterns leave out. What stays is one refused merge into `origin/main` with no folder made, and a merge into `release/v1` taken. Then the patterns a `setRepository` stores are read at the next creation, which refuses `release/v1`. Last, a merge into `feature/y` is taken. These are the daemon's reads of the clone and the store across messages. |
| "refuses a merge where the work item" | cut | `daemon-route-work-item.test.ts` (`daemon`); `merge-into-base.test.ts` (`logic`) | `apps/desktop/src/daemon/merge-into-base.ts#mergeIntoBase` | The calls hold both sentences: no base for a creation, and a default branch Owlery cannot tell. The `process` case `worktrees.test.ts` "gives in a plan the default branch" reads a clone with no remote's HEAD giving no default branch. What stays is the refusal in a repository with no commit, because no case of the tree reads `planWorktree` giving no default base. |
| "keeps the patterns of the branches the" | cut | `daemon-route-work-item.test.ts` (`daemon`); `repository-settings.test.ts` (`logic`) | `apps/desktop/src/daemon/repository-settings.ts#repositorySettings` | The calls hold the trim, the blank and repeated patterns, an empty list as none and a value that is no list of texts. What stays is the default patterns of a folder the daemon keeps no repository of, and the patterns a setting stores. They are sent on the repository in the lists and in a plan, beside the plan's Owl Chain read from the main checkout. |
| "refuses a setting whose patterns hold" | cut | `daemon-route-work-item.test.ts` (`daemon`); `repository-settings.test.ts` (`logic`) | `apps/desktop/src/daemon/repository-settings.ts#repositorySettings` | The call holds the sentence that names each unread pattern. What stays is that the setting is answered with an error and the patterns the store held are planned after it. |

#### `apps/desktop/test/daemon-repositories.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "answers an add in a folder outside" | kept | `daemon-repositories.test.ts` (`daemon`) | - | The folder's check is one condition before the add (G4), and the refusal of a folder outside a repository is `worktree-repository.ts#repositoryOf`'s. Its fact is that nothing is added and no lists are sent. |
| "answers an add, a plan and a" | kept | `daemon-repositories.test.ts` (`daemon`) | - | Its refusal is `worktree-repository.ts#repositoryOf`'s. Its fact is that the add, the plan and the creation each answer it and add nothing. |
| "stores an icon of one character" | cut | `daemon-repositories.test.ts` (`daemon`); `repository-settings.test.ts` (`logic`) | `apps/desktop/src/daemon/repository-settings.ts#repositorySettings` | The calls hold the trim, the empty icon as none, the count of characters, and each icon of two characters refused before the account is read. What stays is one icon of several code points stored and sent in `ready`, and one icon of two characters refused with the stored icon kept. |

#### `apps/desktop/test/daemon-repositories-records-place.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses a setup the person did not" | kept | `daemon-repositories-records-place.test.ts` (`daemon`) | - | The message's check is one condition before the setup (G4). The stale stamp is `records-place.ts#setUpRecords`'s, whose `process` cases stand in `records-place.test.ts` and `records-place-workflow.test.ts`. Its fact is that the daemon wrote nothing of the setup. The file is unchanged. |

#### `apps/desktop/test/daemon-work-items.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "answers an `addGroup` with an empty name," | kept | `daemon-work-items.test.ts` (`daemon`) | - | The name's check is a type and a blank before the add (G4), and a repository the store does not hold is the store's answer. Its fact is that no group is added. The file is unchanged. |

### Departures from the frame

- **G5 sorts "refuses a merge where the work item" `moved`; the phase sorts it `cut`.** G5's grounds say that `planWorktree`'s `process` cases in `worktrees.test.ts` read the nulls, and that "the phase reads the empty repository's base there". `worktrees.test.ts` "gives in a plan the default branch" reads a default branch that is null. No case of `worktrees.test.ts`, `worktree-bases.test.ts` or any other file reads a plan whose default base is null. The command `grep -rn "defaultBase.*toBeNull\|defaultBase: null" test/*.test.ts` printed only stored repositories and the new `logic` cases. `grep -rln '"init", "--quiet"' test/` named no file that plans a work item in a repository with no commit. So moving the case whole would leave that read of git with no case. `f815e144` moved it whole, and `ae5116d9` put back the refusal in a repository with no commit.

### Seen red and mutation

- **`merge-into-base.test.ts` and `repository-settings.test.ts` were seen red case by case through `agentic mutate` at `a9521fb8`.** Neither module exists before `f815e144`, so against the old code every case fails at the import. Instead, the guards were taken out one at a time (executed):
  - `agentic mutate <apps/desktop>/src/daemon/merge-into-base.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/merge-into-base.test.ts --bail=1"`, with 13 `--replace` pairs, printed `13 mutants, 12 red, 1 SURVIVED, 0 with no verdict`. The mutants take out:
    - the default base where none is asked;
    - the three clauses that make a base the remote's, and the remote's name in `mergesInto`;
    - the ending for the view;
    - the arm of no base, and its sentence for a creation;
    - the return where Owlery merges;
    - the reading without the remote's name;
    - the patterns' match;
    - the arm of an unknown default branch;
    - the list of patterns the sentence names.
  - `agentic mutate <apps/desktop>/src/daemon/repository-settings.ts --cwd <apps/desktop> --tests "node scripts/test-in-electron.mjs test/repository-settings.test.ts --bail=1"`, with 27 `--replace` pairs, printed `27 mutants, 27 red, 0 SURVIVED, 0 with no verdict`. The mutants take out:
    - each of the eight clauses of the types;
    - both clauses of `isTextOrNull`;
    - the trim and its empty-as-none;
    - the icon's type clause, its count and the count of characters;
    - the read of the account, and a read of it moved before the icon's check;
    - in `personMergesSetting`: null as none, the list's type, the texts' type, the trim, the blank filter, the de-duplication, the refusal of unread patterns, its filter, the names it joins, and none for an empty list.
- **The survivor is mutant 2 of `merge-into-base.ts`, the clause `base !== null && ` of the remote's reading. It is an equivalent mutant.** Where the base is null, `remote` is never read: the next line throws. `plan.remoteBases.includes(null)` is false besides. The clause gives TypeScript a text for `includes`. This holds for `merge-into-base.test.ts` alone, the one file the mutants ran. The clause stood in `mergeBase` before this phase, unchanged.
- **`a9521fb8` adds a case, "team/hotfix" with `["hotfix"]`.** A base that neither list of the plan names is read as a local branch, whole. Without it, no case would fail where the clause `plan.remoteBases.includes(base) && ` is taken out. The cases of `f815e144` all name bases the lists hold. Mutant 3, that clause, is red with it.
- **The guards no mutant took out (read):**
  - In `mergeIntoBase`: the remote's name cut at the first `/` (`indexOf("/") + 1`), which mutant 9 takes out whole and no mutant shifts; the text of each sentence; and its returned `undefined`.
  - In `repositorySettings`: each field the returned value maps, `defaultBase` and `hidden` as sent among them; and the place of the patterns' read after the account's, which the case "refuses an account the accounts refuse" asserts.
  - Each case compares these with `toBe` or `toEqual` against the whole value or the whole sentence. No mutant ran against them, so this record claims nothing of them beyond those comparisons.

### H2: the time of each test file the phase changed (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report line for the file's layer. The load is the 1-minute figure of `sysctl -n vm.loadavg`, read just before each run, a figure only.

- **Before 1** ran at `c30bfd46` before any edit, while other worktrees' suites loaded the machine.
- **Before 2** ran the code of `c30bfd46` again. The phase's seven paths were restored to it through a scratch index in this worktree and restored to HEAD after. `git status --porcelain` printed nothing before and after.
- **After** ran at `a9521fb8`, and for `daemon-route-work-item.test.ts` also at the tree `ae5116d9` committed. `ae5116d9`'s last edit before the commit was the file's header comment, and the file passed again after it.

| File | Load, before 1 | Before 1, s | Load, before 2 | Before 2, s | Load, after | After, s |
|---|---|---|---|---|---|---|
| `daemon-route-work-item.test.ts` | 10.36 | 7.8 | 5.04 | 3.6 | 3.96 (at `ae5116d9`, 11 tests) | 3.5 |
| `daemon-repositories.test.ts` | 12.34 | 7.5 | 4.72 | 4.6 | 8.30 | 4.4 |
| `merge-into-base.test.ts` (new) | - | - | - | - | 7.63 | 0.0 |
| `repository-settings.test.ts` (new) | - | - | - | - | 7.63 | 0.0 |

| Source file | Lines at `c30bfd46` | Lines at `ae5116d9` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-repositories.ts` | 403 | 360 |
| `apps/desktop/src/daemon/repository-settings.ts` (new) | - | 86 |
| `apps/desktop/src/daemon/merge-into-base.ts` (new) | - | 45 |

The two runs of the same code before the change differ by more than half: 7.8 s against 3.6 s, and 7.5 s against 4.6 s. The loads behind them were 10.36 and 5.04, and 12.34 and 4.72. Against before 2, the after runs differ by 0.1 s and 0.2 s. That difference is inside that spread, so the phase claims no saving. Each daemon file keeps its count of cases, 11 and 18.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`.

- **The listed files.** `node apps/desktop/scripts/tests-reading.mjs` over the seven paths `f815e144` and `a9521fb8` changed listed 152 test files: 7 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`.
  - The run took the 108 files outside `app`, with three more. `layers.test.ts` and `reach-guard.test.ts` read every file of `apps/desktop/test/`, where the phase added two. `route-change.test.ts` is one the *Verified by* cell names, and the listing does not name it, since `route-change.ts` cites `mergeBase` in a comment and imports no changed path.
  - The command was `node scripts/test-in-electron.mjs <111 files>` at `a9521fb8`. It exited 0, with 111 files and 1,108 tests passed, at a load of 4.46 before and 10.10 after.
  - The files the cell names are among them: `repository-settings.test.ts`, `merge-into-base.test.ts`, `daemon-route-work-item.test.ts`, `daemon-repositories.test.ts`, `daemon-repositories-records-place.test.ts`, `daemon-work-items.test.ts`, `daemon-route-commit.test.ts`, `citations.test.ts` and `file-sizes.test.ts`.
  - The 44 built-app files did not run (`gaps.md` *Not verified*).
- **After `ae5116d9`.** That commit changes `daemon-route-work-item.test.ts` alone. The file ran alone at it, 11 tests, and slowed, below.
- **The cases of *Scope* item 6 for phases 1 and 2.** These are in `daemon-route-work-item.test.ts`, `daemon-repositories.test.ts`, `daemon-creation.test.ts`, `daemon-creation-issues.test.ts` and `daemon-creation-panes.test.ts`.
  - They passed before at `c30bfd46`'s code, through the scratch index of H2: 11, 18, 21, 21 and 7 tests.
  - They passed after in the run of the listed files at `a9521fb8`.
  - `daemon-route-work-item.test.ts` passed again at `ae5116d9`.
- **The slowed runs.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` passed for both changed `daemon` files. `daemon-route-work-item.test.ts` ran 11 tests in 11.4 s at `ae5116d9`, and 10 tests in 16.2 s at `a9521fb8`. `daemon-repositories.test.ts` ran 18 tests in 14.5 s at `a9521fb8`.
- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0 at `ae5116d9`.
- **The citations.** `node apps/desktop/scripts/citations.mjs` exited 0 at `ae5116d9`: "Each citation of a unit names a file that declares it."
- **The broad gate** was not run. It is the orchestrator's.
