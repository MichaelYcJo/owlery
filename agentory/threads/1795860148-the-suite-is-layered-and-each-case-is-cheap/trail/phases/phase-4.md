# Phase 4: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## What this phase found

The phase was built at `86de81e0` in three commits: `fe1c7c7f` gave `chain_check.py#git` its kept answers, started the pull request check's cases from copies of six worlds and kept the check's bytecode for the file's runs, `67599736` started the chain command's cases from a copy of one world, and `a7e3048b` let the type of `chain-command-run.ts#commandOn` refuse a world beside a gate. After the read of the range, `f4f8219a` named in a comment of the new case the three functions of the check that read the inspection, and gave the plan's Status cell one border; the new case passed after it (executed). Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, and the commands of `frame/plan.md` *Phases*, one at a time. `<p4>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-4`, and `<p4>/meta.txt` holds each run's command, commit, load and result lines.

### Where the time of the two files went

The measurement came first, at `86de81e0`, before any change (executed).

- **The baseline alone.** `pr-check.test.ts` took 60.5 s, 26 cases, and `chain-command.test.ts` 28.6 s, 26 cases, at a load of 4.99 and 4.93 (`<p4>/base-pr-check.json`, `<p4>/base-chain-command.json`).
- **The traced runs.** Each file ran once more with `GIT_TRACE2_EVENT` naming a folder and the probe reporter of phase 3, which writes each case's start and duration. `pr-check.test.ts` hands the check an environment of its own, which drops the variable, so its traced run used a copy, `test_tmp_pr-check.test.ts`, that passed it on, and was then removed. `<p4>/split.mjs` gave each git process to the case whose time held its start and told the check's processes by the `-c log.showSignature=false` that `lib/gitcmd.py#argv` writes, or by the six commands the check starts outside it.
- **`pr-check.test.ts` is bound by the runs of the check.** Its cases ran the check 98 times (counted by the parity probe below). The check's git was 3,427 processes, 7.2 s of git's own time, and the cases' builds, the daemon's chain of three cases and the chain command's one case 1,925 processes and 6.8 s, of 60.1 s. One run of the check took 424 ms here against 31 ms for a bare `python3` and 6 ms for one git process (executed, ten runs each, the median). So a run is about 0.1 s of Python and its imports, about 0.2 s of git, and the rest the compile of each module it loads. The case of the daemon's answer for each history took 14.1 s: twenty histories, each built and then checked.
- **The suite's `python3` compiles every module at each run.** The launcher puts the folder of the binary `xcrun -f git` names first on `PATH` (phase 1), and that folder, `/Applications/Xcode.app/Contents/Developer/usr/bin`, also holds `python3`, Xcode's Python 3.9 (executed: `ls`). Its library keeps no bytecode, and the cases ran the check with `-B`, so each run compiled the check, its siblings and the library's modules: `cProfile` gave `builtins.compile` 76 ms of a 332 ms run (executed). With `PYTHONPYCACHEPREFIX` naming a folder in place of `-B`, the same run took 317 ms against 438 ms, the median of ten (executed). That the suite runs the check under Xcode's Python, and not the Python a person's `PATH` gives, is read from the launcher and this listing, not seen inside a run of the suite (read).
- **`chain-command.test.ts` is bound by the command's own git.** Its traced run started 4,719 git processes, 10.2 s of git's own time, of 30.6 s. The builds of its repositories, `temporaryRepository` and two commits each, were about 350 of them, by the counts of `init`, `commit first` and `commit feat: greet`, 35 each. The rest are the command's reads of the records and the branch: 495 `symbolic-ref HEAD`, 387 `rev-parse main^{commit}`, 381 `merge-base main`, 326 `rev-parse HEAD^{commit}` and 279 `rev-parse rebase-merge` led the count (`<p4>/trace-chain-command.git.json`). That is phase 2's finding for the chain's files: the case's cost is the product's own git, which `frame/design.md` *What the daemon could do beyond the issue* leaves out of this work.
- **Waits.** `pr-check.test.ts` holds no fixed wait, by `grep -n setTimeout`. `chain-command.test.ts` holds three of 200 ms: two after the turn socket read the lines a case counts, so that a line no call should have told would be read before the case compares, and one in the case of a gate that failed over the load, before it reads that no record was written. Each waits for something not to happen, none for a state a case can read, and the phase left them. *Scope* item 9 names no wait, and they hold no comment that opens with "A wait that measures time on purpose".

### The check's git

- **What one run started.** On a cleared branch built as `pr-check.test.ts#clearedBuild` builds it (`<p4>/cleared.sh`), one run of `chain_check.py --baseline main` started 36 git processes at `86de81e0`, 8 of them a command the run had already started: `show HEAD:` of `routing.md`, of round 1's record and of `inspection.md`, the `ls-tree` of the rounds, two `diff-tree`s, one `rev-parse --verify` and one `merge-base --is-ancestor`. On the same branch with a commit of `x` after the inspection it started 37, 10 of them again. After the change the two runs started 28 and 27, none of them twice (executed: `<p4>/check-trace.sh` and `<p4>/argvcount.mjs` over `<p4>/trace-check-before-*` and `<p4>/trace-check-after-*`). The output of each run was the same byte for byte (executed: `cmp`).
- **`is_ancestor` asks through `git`.** `frame/design.md` *The check's git* names `#git` alone, and the spawn asked that one run of the check read each git answer once. The repeated `merge-base --is-ancestor` came from `is_ancestor`, which started its own process, so it now calls `git` and reads a `None` as false. `git` adds the keys of `lib/gitcmd.py#argv`, which change `log` and `status` alone, and a timeout of 60 s. The other starters of their own, `commit_of`, `merge_base`, `tree_at`, `lib/routing.py#current_branch` and `lib/optin.py#repo_root`, started no command twice in either run, and stay as they were.
- **The kept answers start empty with the process.** The design says `main` starts each run with none. A run of the check is one process, and nothing calls `main` or `judge` twice in a process, so `ANSWERS` is empty when the module loads and no line clears it. A clear in `judge` was written first and taken out, since no case could tell it from no clear.
- **The output is the same as before, byte for byte.** A probe, `test_tmp_parity.test.ts`, a copy of `pr-check.test.ts` at `86de81e0`, ran the check at `86de81e0` beside the tree's in every run of every case, on the same repository at the same moment, and compared the exit, the output on both streams, and each request a run with `--post` sent, the old one to a twin of the case's server. At `a7e3048b` the 98 runs, 46 of `check` and 52 of `run`, gave 98 the same (executed, `<p4>/parity-out.json`). With the old check's sentence of a branch with no round record changed in a copy, the probe's two runs of that case gave 0 the same, so it can fail (executed). The probe was then removed.

### The frame, judged before the build

The frame holds for *Scope* item 9, with three departures, each judged against the document named.

- **The check's bytecode is kept for the file's runs.** No *Scope* item names it, and the spawn asked the phase to cut what the measurement shows. `pr-check.test.ts` makes a folder in a `beforeAll`, hands it to each run as `PYTHONPYCACHEPREFIX` in place of `-B`, and removes it in an `afterAll`. Python writes no bytecode into `pr-check/` either way, which is what `-B` was there for. `round-record.test.ts`, `record-blocks.test.ts` and `decision-record.test.ts` keep `-B`: each runs Python once or a few times, at 0.3 s or less a file.
- **Six worlds, and the cases that build.** The design says each case starts from a copy of a cleared world. The file's cases start from five stages of the records: a repository with one commit, one with the records root, a declared branch, a reviewed one and a cleared one, and the case of the daemon's answer for each history from a sixth, a branch with one commit of `x` on top of the root. A case takes a copy of the stage it builds on. Three cases keep a whole chain, since their fact is what the chain writes: two of the daemon, two rounds and a fix pass with the inspector's refused write, and the pull request stage's body with each stage's cost, and one of the chain command, run to its inspection. The chain command's case still builds its repository, since no other case of the file shares it.
- **The chain command's seven cases that name a broad gate build their repository.** `frame/design.md` *A world* lets a case whose options no other case of its file shares build, and the gate is in the world's `config.json`. Two of them, in *asks the daemon for a turn*, share one gate, and build twice. `commandOn`'s type refuses a case that names both a world and a gate: `tsc` printed `Type 'string' is not assignable to type 'undefined'` for each call given both (executed, then taken back). The cases of `heavy-run.test.ts` and the one of `pr-check.test.ts` that call `commandOn` build theirs, and await it, since it now returns a promise.

### The census of the two files' cases

The method is the titles of every case, each with its groups, from the JSON report of each file run alone at `86de81e0` against the JSON report of the same file at `67599736`, read by `<p4>/census4.mjs`. It is contract rule 12's third method: the reports list every case vitest ran.

| | `pr-check.test.ts` | `chain-command.test.ts` |
|---|---|---|
| Before | 26 | 26 |
| After | 27 | 26 |
| A title of before that stands after, with the same groups | 26 | 26 |
| A title of before that is gone | 0 | 0 |
| New | 1, *the pull request check* > "starts no git command twice in one run, …" | 0 |

Each case passed. No title changed. `heavy-run.test.ts` changed five calls of `commandOn` and no title, and its 11 cases passed.

### What each unit that adds behaviour was shown red against

| Unit | Mutant | Cases | Verdict |
|---|---|---|---|
| `chain_check.py#git`, the kept answer | `if key not in ANSWERS:` made `if True:` | `pr-check.test.ts -t 'starts no git command twice'` | red, on `cleared: expected [ …(2) ] to have a length of 1 but got 2`, the read of `inspection.md` (`<p4>/mut-1.log`) |
| `chain_check.py#is_ancestor` | its own `subprocess.run` of `merge-base --is-ancestor` put back | the same case | red, on the second `merge-base --is-ancestor` among the repeated commands (`<p4>/mut-2.log`) |
| `pr-check.test.ts#featureBuild` | no commit of `x` on `feature` | `-t 'gives the daemon'` | red, on the history of a base that committed the file the branch committed (`<p4>/mut-3.log`) |

The new case was seen red only with each guard removed, as the first two rows show, and its failing lines name the read of `inspection.md` and the repeated `merge-base`. The first try of the first row passed `--tests` a `cd … &&` line that `agentic mutate` did not run through a shell, and it read `SURVIVED` in 0.1 s, so it measured nothing. The runs above passed a script, `<p4>/t.sh`. `commandWorld`, the other builders of `pr-check.test.ts` and `commandOn`'s copy are the bodies `commandOn` and the file's helpers held, moved into a build once a file. A case that takes a copy and one that builds give the same answers, so no mutant of the copy can turn a case red, and the measurement below is what holds them. The bytecode folder is the same: it changes the time of a run and nothing a case reads.

### The measurement

Each file ran alone, one after the other with nothing else running, its time read from the report of `scripts/test-times.mjs` (executed, `<p4>/meta.txt`). The first pair was run at a load of 5; the next two pairs ran each file at `86de81e0` from a copy, `test_tmp_base_pr-check.test.ts` and `test_tmp_base_chain-command.test.ts` with the check and `chain-command-run.ts` of that commit, beside the file at `67599736`, in turn. The copies were then removed.

| File | Alone at `86de81e0` | Alone at `67599736` | Load before the two runs of each pair |
|---|---|---|---|
| `pr-check.test.ts` | 60.5 s, 57.1 s, 57.8 s | 36.9 s, 36.3 s, 36.1 s | 4.99 and 2.83; 2.97 and 2.31; 1.84 and 1.96 |
| `chain-command.test.ts` | 28.6 s, 27.8 s, 27.8 s | 26.2 s, 26.1 s, 26.6 s | 4.93 and 2.97; 2.39 and 2.08; 1.73 and 2.25 |
| The two | 89.1 s, 84.9 s, 85.6 s | 63.1 s, 62.4 s, 62.7 s | |

`pr-check.test.ts` took 20.8 s and 21.7 s less in the two pairs at a calm load, and its longest case, the daemon's answer for each history, 8.5 s against 13.7 s. A traced run at `67599736` gave the check's git 2,681 processes against 3,427, with the new case's two runs among them, and the other git 1,322 against 1,925 (`<p4>/trace-after-pr-check.cases.jsonl`). By those counts and the times of one run, the kept answers saved about 5 s, the copies about 4 s, and the bytecode about 12 s, at 120 ms for each of about 100 runs (read, an estimate from the counts). `chain-command.test.ts` took 1.7 s and 1.2 s less: its traced run started 4,449 git processes against 4,719, so the copies took out the builds and left the command's own git.

### The phase's set

The set of `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* is the files the phase changed, `pr-check.test.ts`, `chain-command.test.ts` and `heavy-run.test.ts`, each file that reads a path it changed, and the files that run a script of `pr-check/`. `heavy-run.test.ts` imports `chain-command-run.ts`, which the plan's *Verified by* cell does not name, and the phase ran it under the cell's command. The files that run a script of `pr-check/` are `round-record.test.ts`, `record-blocks.test.ts`, `decision-record.test.ts` and `pr-check.test.ts`, by `git grep -l python3 -- apps/desktop/test` and reading each; `records-place.test.ts` reads `chain_check.py`'s path and `lib/optin.py`, and the cell names it. `role-bundle.test.ts` and `inspection-records.test.ts` name `pr-check/` in a string or a comment and run none of it.

Each command ran at `67599736`, one at a time (executed, `<p4>/meta.txt`):

- `node scripts/test-in-electron.mjs test/pr-check.test.ts`: 27 passed, exit 0.
- `node scripts/test-in-electron.mjs test/chain-command.test.ts`: 26 passed, exit 0.
- `node scripts/test-in-electron.mjs test/heavy-run.test.ts test/round-record.test.ts test/record-blocks.test.ts`: 37 passed, exit 0.
- `node scripts/test-in-electron.mjs test/decision-record.test.ts test/records-place.test.ts`: 108 passed, exit 0.

`a7e3048b` changed `chain-command-run.ts` alone, and `chain-command.test.ts` with `heavy-run.test.ts` ran after it: 37 passed, exit 0. Its type refuses nothing the files call, and its runtime lost the throw no case reached. `pr-check.test.ts` awaits `commandOn` in one case and gives it no option. The typecheck of the three changed test files and `chain-command-run.ts` ran with a configuration that names them and `noUnusedLocals` (executed, `tsc -p <p4>/tsconfig.json`): it printed only `state` of the case of the daemon's answer for each history, a name that stood unused at `86de81e0` too.
