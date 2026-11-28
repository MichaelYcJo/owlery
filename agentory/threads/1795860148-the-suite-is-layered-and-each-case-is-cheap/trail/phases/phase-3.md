# Phase 3: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## What this phase found

The phase was built at `feccd409` in three commits: `c65c9a37` split the daemon's cases into the four files and moved what they share to `apps/desktop/test/daemon-run.ts`, `663db2a8` started the cases of two builders from a copy of one world and gave one case's second daemon the short pass, and `0b4dfee3` wrote why each fixed wait of the four files waits. Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, and the commands of `frame/plan.md` *Phases*. `<p3>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-3`, and `<p3>/meta.txt` holds each run's command, commit, load and result lines.

### Where the time of `daemon.test.ts` went

The measurement came first, at `feccd409`, before any change (executed).

- **The baseline.** `daemon.test.ts` alone took 212.3 s by the report, 441 cases, load 3.25 before and 2.20 after (`<p3>/base.json`, `<p3>/base.times.json`). The median case took 285 ms. Phase 2's run of the same file at `9dec9e1a` took 208.6 s.
- **The traced run.** The same file ran once more with `GIT_TRACE2_EVENT` naming a folder, so each git process wrote its own events, and with a probe reporter, `<p3>/test_tmp_case_times.mjs`, that wrote each case's start and duration (`<p3>/trace1.cases.jsonl`). `<p3>/gitcount.mjs` gave each git process to the case whose time held its start (`<p3>/trace1.git.json`). The run took 218.4 s.
- **What it counted.** 14,266 git processes, 13,725 of them started by the suite or the daemon and 541 by git itself. None started outside a case. Git's own time, the sum of each process's `t_abs`, was 41.3 s of the cases' 217.9 s, so 19 percent.
- **The builds are a small part of the git.** `temporaryRepository` starts three git processes, and the run held 404 of each of `init`, `add README.md` and `commit first`: 1,212 processes, 9 percent of the 13,725. The rest are the daemon's own commands and reads, and the cases' own git after their build.
- **The slow cases wait.** The 43 cases that took 1 s or more held 85.8 s, 39 percent of the file, and started 2,228 git processes, whose own time was 7.5 s. Their median was 35 git processes. Each of them waits on purpose: for a hook that never ends to meet the daemon's limit, for a retry's wait that doubles, for a pane that ignores the signal that ends it, or within a window in which nothing may happen. The literal fixed waits of the file summed to 24.9 s.
- **The groups.** By the four files they now stand in, the traced run gave:

| File | Cases | Git processes | Git's own time | The cases' time |
|---|---|---|---|---|
| `daemon.test.ts` | 171 | 3,207 | 9.0 s | 48.4 s |
| `daemon-work-items.test.ts` | 113 | 3,839 | 11.0 s | 49.5 s |
| `daemon-inbox.test.ts` | 104 | 4,522 | 12.2 s | 58.4 s |
| `daemon-word.test.ts` | 53 | 2,157 | 9.1 s | 61.7 s |

So the daemon's cases are not bound by git the way the chain's are. Phase 2 found a chain case's time in the daemon's own git work. A daemon case's time is mostly the waits its case sets and the processes it starts: panes, hooks and stand-ins.

### The daemon's git calls, for the orchestrator

No product code changed in this phase. The commands the traced run counted most, each with its count of the 13,725:

| Count | Command | Where it is started |
|---|---|---|
| 1,386 | `for-each-ref … refs/heads/main …` | `src/daemon/worktrees.ts#baseRef`, which `#baseDistance` calls at each read of a work item's commits (`Daemon#readBranch`) |
| 866 | `symbolic-ref HEAD` | `worktrees.ts#branchOfHead`, which `#basesOf` calls, and the other callers of `symbolic-ref` under `src/daemon/` at `0b4dfee3` |
| 758 and 615 | `rev-parse` and `rev-parse HEAD` | the reads of a branch's head and the cases' own `git rev-parse HEAD` |
| 480 | `for-each-ref refs/heads` | `worktrees.ts#basesOf` and the cases' `branches()` |
| 475 and 443 | `remote` and `config --get init.defaultBranch` | `worktrees.ts#basesOf`, which starts four git processes at each call |
| 434 | `worktree add` | the daemon's creations and the builders' `branchedWorktree` |
| 276 | `rev-list HEAD` | `worktrees.ts#newCommits` and `#headCounts` at each read |

`Daemon#readBranch` starts four git processes for each work item at each read of the commits: `#newCommits`, `#branchHead`, and `#baseDistance` with its `#baseRef`. A case that sets `commitPollMs` to 20 or 30 ms reads that often while it runs. The interval is the case's choice, and the four processes for each read are the product's. Which function started each process is read from the command's words and the code, not traced, so the table's third column is a reading (read).

### The frame, judged before the build

The frame holds for *Scope* item 8, with three departures, each judged against the document named.

- **The four files hold the groups `frame/design.md` *The chain's and the daemon's files* gives them, unchanged.** `apps/desktop/test/daemon-run.ts` holds what two or more of them share, as the design's sentence below its table allows: the constants, the `cleanups` the cases push and the `afterEach` that runs them, `daemon`, `client`, the stand-ins for git, the builders and the helpers of the inbox's groups. A file of the four imports it, so its `afterEach` stands in that file. A group's own helpers stay in its group.
- **Two builders start from a world, and the others still build.** `frame/design.md` *Scope* item 8 says a case that needs a work item takes a copy of one. `daemonWithWorkItem` builds the same work item, `Pane work`, for each of its 52 calls, and only the daemon's options differ, so `paneWorkWorld` is built once in each file that calls it. `daemonWithoutBranch` builds `No branch yet` for 10 of its 11 calls, so `noBranchWorld` is built once in each file, and the inbox's one case of the name `?!` takes a world of its own. `withWorkItems`, `withWorkItem` and the groups' own `repository()` were left to build, with the grounds in `gaps.md` *Not done*. The measurement above is why the cut stops there: a build is about 9 percent of the git and less of the time.
- **One case's interval was the wait.** *a person's word* "commits at a daemon's start a word whose commit failed before the last daemon closed" took 3.57 s, and its second daemon took the pass's default interval of 3 s before it tried the word. The group's other cases give the pass `QUICK.wordPassMs`, 50 ms, "so a case waits on what happens", and the case's second daemon now does too. Run alone with `-t`, the case took 769 ms (executed, `<p3>/restart-1.log`). What it checks is unchanged: the new daemon commits the word once a client connects, under the subject of what is owed.

### The waits

The class is every fixed wait of the four files at `663db2a8`. The method lists each `setTimeout` of the files and each call of the `pause` each group defines, and keeps those that a case awaits with a literal or computed time other than the 20 ms of a poll (`<p3>/waits-ctx.txt`). It is contract rule 12's first method: every fixed wait is a timer, and each timer of the files is one of those lines. It listed 108.

- **None waits for a state a case can read.** Each waits for something not to happen within it, for a limit or an interval to pass, for an order between two messages, or for a process the case cannot see to reach a point. A wait followed by an exact count, such as `expect(idle).toBe(1)` after the idle limit, checks both that the thing came and that it came once within the window, so a poll in its place would drop the second half. Each stays.
- **103 waits gained a comment that opens with "A wait that measures time on purpose"**, as phase 2's do, and one in `daemon-inbox.test.ts` held it already. Where a comment above the wait said why, the comment was rewritten in place to open with it.
- **Four are a stand-in's own delay**, inside a fake adapter's `start` or `stop`: two in `daemon.test.ts` and two in `daemon-work-items.test.ts`. A comment above each stand-in says what its delay is. A fifth, the 150 ms start of the stand-in in "stops a run that starts only after the daemon closed", had none, and gained one.
- `grep -c "A wait that measures time on purpose"` prints 39, 13, 33 and 19 for `daemon.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts` and `daemon-word.test.ts` (executed).

### The census of the daemon's cases

The method is the titles of every case, each with its groups, from the JSON report of `daemon.test.ts` run alone at `feccd409` (`<p3>/census-before.txt`), against the JSON reports of the four files run alone at `0b4dfee3`, read by `<p3>/census.mjs`. It is contract rule 12's third method: the reports list every case vitest ran.

| | Cases |
|---|---|
| Before, `daemon.test.ts` | 441 |
| After, the four files | 441: `daemon.test.ts` 171, `daemon-work-items.test.ts` 113, `daemon-inbox.test.ts` 104, `daemon-word.test.ts` 53 |
| A title of before that stands after, with the same groups | 441 |
| A title of before that is gone | 0 |
| New | 0 |

Each of the 441 passed. No title changed, and no case became a call: the rule of `frame/design.md` *The chain's and the daemon's files* for an input's reading found no case here whose time was a whole chain. The census after the split alone, at `c65c9a37`, gave the same 441 (`<p3>/census-after-split.tsv`).

### What each unit that adds behaviour was shown red against

The split moves the cases and the helpers, so its cases prove it, and the census above is the account of the old names. The worlds change two builders' bodies and signatures, so each was mutated (executed, `agentic mutate`):

| Unit | Mutant | Cases | Verdict |
|---|---|---|---|
| `daemon-run.ts#daemonWithWorkItem` | its daemon given no `runDir`, so it reads no copy | `daemon.test.ts -t sessions`, which runs *sessions* and *headless sessions* | red: the 11 cases of *sessions*, each on `no work item 1` (`<p3>/mut-1.log`) |
| `daemon-run.ts#noBranchWorld` | no tag `lone` on the worktree's commit | `daemon-inbox.test.ts -t 'no branch'`, 7 cases | red (`<p3>/mut-2.log`) |
| `daemon-run.ts#daemonWithoutBranch` | its daemon given no `runDir` | the same 7 cases | red |

`worlds.ts` did not change, and `worlds.test.ts` holds its copy, as phase 2 recorded.

### The measurement

Each file ran alone, one after the other with nothing else running, its time read from the report of `scripts/test-times.mjs` (executed, `<p3>/meta.txt`).

| File | The split's tree, run before its commit as `c65c9a37` | At `0b4dfee3` | Load before and after, at `0b4dfee3` |
|---|---|---|---|
| `daemon.test.ts` | 47.4 s | 44.2 s | 2.43 / 2.26 |
| `daemon-work-items.test.ts` | 47.9 s | 47.6 s | 2.26 / 3.02 |
| `daemon-inbox.test.ts` | 55.8 s | 52.9 s | 3.02 / 2.32 |
| `daemon-word.test.ts` | 59.3 s | 56.8 s | 2.32 / 3.11 |
| The four | 210.4 s | 201.5 s | |

`daemon.test.ts` alone took 212.3 s at `feccd409`. Each of the four is under the `pty` layer's 60 s alone. The split alone saved 1.9 s of the sum and left `daemon-word.test.ts` 0.7 s under the budget. The worlds and the restart case's pass took 8.9 s more off the sum. `daemon-word.test.ts` stands 3.2 s under the budget alone, and in run M1b a file took about 8 percent longer than alone, so whole run M2 may read it near the budget.

`daemon-inbox.test.ts`, which holds most of the calls that now take a copy, ran once more under the same trace at `0b4dfee3` (executed, `<p3>/trace2.git.json`). Its cases started 3,797 git processes, against 4,522 for the same cases in the traced run at `feccd409`, and the file's three world builds started 52 more, outside any case. The `init`, `add`, `commit`, `worktree` and `tag` processes inside its cases fell from 726 to 507. Git's own time in its cases fell from 12.2 s to 10.2 s, and the cases' time under the trace from 58.4 s to 53.9 s.

### The peak of open ptys

The nine chain and daemon files ran in one command at `0b4dfee3`: `node scripts/test-in-electron.mjs` with the five chain files and the four daemon files, the one command of the phase that named more than three. `<p3>/ptys.sh` read, every quarter of a second while it ran, the open masters of `/dev/ptmx` that `lsof -nP /dev/ptmx` gave for processes that held none before it (executed; `<p3>/nine.samples`, `<p3>/nine.log`).

- The run passed 621 cases in 77.8 s, load 2.33 before and 7.07 after. `kern.tty.ptmx_max` is 511, and 21 masters were open before the run, none of them the run's.
- **The peak was 9 open ptys**, in 193 samples. Half of `ptmx_max` is 255, so the `pty` project gets no bound on its workers, and `apps/desktop/vitest.config.mts` is unchanged. A pty open for less than the time between two samples can fall between them, so 9 is the samples' peak.
- Side by side, the nine files took 49.7 to 77.6 s each, `chain.test.ts` the longest and `daemon-word.test.ts` 65.2 s. That is nine workers on ten cores beside each other, which no layer runs today, since the run of the three layers puts every `pty` file beside every other unit file.
- The run printed `was not read` 0 times. It left one folder under the system's temporary folder, `owlery-work-items-1XOUDQ`, made at 22:08:55 by `daemon-work-items.test.ts` *work items* "lists after a restart the work items made before it, in a file the user alone can read": its run folder named that case's work item. Its entries stood half removed: no objects and no `HEAD` under `project/.git`, and the store, the index, the refs and the worktree's files left. The case passed. No run alone left such a folder. The listing is `<p3>/leftover-1XOUDQ.txt`, and the folder was then removed. Why the removal stopped part way is not settled, and `gaps.md` holds it.

### The phase's set

The set of `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* is the four daemon files, which the phase changed, and each test file that reads a path it changed. The phase changed `daemon.test.ts`, the three new files and `daemon-run.ts`. No other test file imports `daemon-run.ts` or `daemon.test.ts`, by `git grep -n "daemon-run" -- apps/desktop/test` and the imports of each file, and no product file changed. `frame/plan.md`'s *Verified by* cell names the same: the four files and each file that reads a moved helper, which is none. `layers.test.ts` reads no file of the tree's own `test/` folder: its cases build a folder of their own.

The four files ran alone at `0b4dfee3` under the `<unit>` command, one at a time (the table above): 171, 113, 104 and 53 passed, exit 0 each. The typecheck of the five files ran with a configuration that names them and `noUnusedLocals` (executed, `tsc -p <p3>/tsconfig.json`): it printed only `Headless` of `daemon.test.ts`'s *headless sessions*, a type that stood unused in `daemon.test.ts` at `feccd409` too.
