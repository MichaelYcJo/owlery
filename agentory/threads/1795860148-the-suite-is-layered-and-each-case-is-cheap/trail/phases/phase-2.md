# Phase 2: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## What this phase found

The phase was built at `6237a4f2` in six commits, `4ce7d630`, `3040f3c5`, `dcf01bfe`, `c4b8dc4f`, `4f72979a` and `9dec9e1a`, and its record was committed at `7335a1f3`. At the orchestrator's word, `ddd27b05` then moved the inspection's cases and two of the gate's to their stage worlds and made calls of the answers of the inspector and of `gh`. Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, and the commands of `frame/plan.md` *Phases*.

### The line `spawn git ENOENT` of run M1

Run M1 printed `the inspection of work item 1 was not read: spawn git ENOENT` three times, on cases of *the broad gate of a work item's chain*, and the baseline printed it 0 times (read: `<scratch>/200/m1b.log`, `<scratch>/200/local-run.log`).

- **The line was the case before's daemon, not the case that printed it.** The group run alone at `6237a4f2` printed `the inspection of work item 2 was not read` under the case of scenario F, which holds one work item (executed: `node scripts/test-in-electron.mjs test/chain.test.ts -t "the broad gate of a work item"`, exit 0). Work item 2 was the case before's. vitest gives a line on the error output to the case that runs when it is printed.
- **The spawn that failed had no folder to start in.** A chain's end calls `Daemon#readBranchNow`, and the read of the commits runs on the poll. `Daemon#close` waited for neither, so the case's cleanup removed the repository while that read still started git there. Node's `spawn` names a missing working folder `spawn git ENOENT`, the same words as a missing program (executed: one `node -e` probe of both). `inspectionOf` is the one reader on that path that logs; the others return null. So the defect was silent wherever it fell before the inspection's read. That the real git of phase 1 moved the read past the removal is a reading of the timing, not a measurement (read).
- **The `PATH` candidate is ruled out.** No case of the group leaves `PATH` without a git: `heldGit` puts its folder first and puts the old `PATH` back at its release. The first probe ran case G and H alone, with a spy on `console.error`, four times, and the line did not come, since no case before it in the file had a daemon still reading (executed, `test_tmp_enoent.test.ts`, removed). The line named a work item of the case before, and it went once the close waited for the reads.
- **The defect is the product's, and the fix is in `src/daemon/daemon.ts`.** The close's own comment said it waits for the person's words "so the close leaves no git at work in a worktree", and the reads of a branch broke that. `4ce7d630` keeps each read `readBranchNow` starts in a set, and `close` waits for that set and for the read of the commits under way. A person's daemon closes before its process exits, so no person saw the line. A test removing a world after the close is what made it show.
- **Two cases hold it.** `daemon.test.ts` *the inbox* holds the read of the commits a hello starts. `chain.test.ts` *a work item's chain* holds the read at a chain's end. Each was seen red against the daemon before the fix on `expected true to be false`, the close resolved within a wait of 300 ms. `agentic mutate` turned each red with only its own guard removed, and the other case stayed green (executed, 2 red).
- The five files' runs alone at `9dec9e1a` printed the line 0 times (executed: `grep -c "was not read"` over each log).

### The frame, judged before the build

The frame holds for *Scope* items 6 and 7, with five departures, each judged against the document named.

- **`standing` takes a world by an option, `world`, and throws where a case gives one with an option of the build.** `frame/design.md` *A world* says `standing` "takes a copy of the world its options name". A world fixes the repositories, so an option such as `gate` beside it would be silently dropped. The throw is the loud form of that.
- **A repository of `apart: true` now stands inside the first repository's folder.** `standingWorld` moves it there before any worktree names it, since a world is one folder (`frame/design.md` *A world*, "copies the folder `base`").
- **`worlds.ts` reads the folder's own name, not its path, and refuses two kinds of world.** The name `mkdtemp` made is unique, so every spelling of the path is rewritten, `/var` and `/private/var` both. `readWorld` refuses a world whose value holds a function, since its closure keeps the old folder, and one whose git keeps the name in a loose object, which a copy cannot rewrite. The first refusal caught `made.remove` in the first build of `standingWorld` (executed). A pack is not read, and the docstring says so. The design names the second case as what breaks in six months (`frame/plan.md` *Technical context*), and the refusal makes it fail at the build and not at a case.
- **A stage world stops its build's chain at the stage, and the run folder is then reset.** `frame/design.md` *A world* says each stage world holds "the records the daemon's own chain wrote". A chain runs to its end, so `stageWorld` stops it: `settled` holds the machine's turn and stops the waiting gate, `gated` has the inspector answer with no section, and `cleared` gives the pull request stage a `PATH` of `/bin`, where no `gh` stands, which stops it before anything is pushed. It then puts back the run folder `standingWorld` wrote, so a case's daemon holds no chain and no ledger of the build. It throws where a worktree's last commit is not the stage's or a worktree holds a change.
- **A case whose fact is the run of the stages before keeps them.** `frame/design.md` *Scope* item 7 says each case starts from the world of its own stage. Where a case's fact is a fix pass's session, a later round, or the ledger of the stages before, those stages are its input, and it starts from the built world. The verdicts below name each. The first build, at `9dec9e1a`, moved `chain-pull-request.test.ts` alone, and `ddd27b05` moved the inspection's cases and two of the gate's at the orchestrator's word (`gaps.md` *Not done* held it until then).
- **Two refused answers of `gh` stay stage runs.** `frame/design.md` *The chain's and the daemon's files* asks for a call for each such input. The refusal of two open pull requests, and the number of the pull request in the sentence of a body the stage does not take, are the stage's own code in `src/daemon/daemon.ts#pullRequestStage`, which no call reaches. The two body readers already stand as calls in `pull-request.test.ts`.

### What a world costs

One probe built each stage world alone at `c4b8dc4f` (executed, `test_tmp_stages.test.ts`, removed): `built` 143 ms, `settled` 538 ms, `gated` 658 ms, `cleared` 875 ms. The frame measured the same `built` world at 525 ms through Apple's shim. The names a copy rewrites were the same five in each: `gh/gh`, `project/.git/config`, `project/.git/worktrees/cleared-work/gitdir`, `run/work-items.json` and `worktrees/project/cleared-work/.git`.

### The census of the chain's cases

The method is the titles of every case, each with its groups, from the JSON report of `chain.test.ts` in run M1b at `6237a4f2`, against the JSON reports of the five files run alone at `ddd27b05`. It is contract rule 12's third method: the reports list every case vitest ran.

| | Cases |
|---|---|
| Before, `chain.test.ts` | 179 |
| After, the five files | 180: `chain.test.ts` 101, `chain-judgments.test.ts` 23, `chain-gate.test.ts` 19, `chain-inspection.test.ts` 20, `chain-pull-request.test.ts` 17 |
| A title of before that stands after, with the same groups | 179 |
| A title of before that is gone | 0 |
| New | 1, *a work item's chain* > "reads the branch again once the chain rests, and the daemon's close waits for that read, …" |

Each of the 180 passed. No title changed. `chain-judgments.test.ts` keeps the group *a work item's chain* around its three groups, so their titles stand as they stood. Two cases changed what they start from in a way the title still names: the case of the checks a pull request's read gives took its second work item from the cleared world under the title `Cleared work`, in place of building one named `Queued work`, and the PR file's case of a cleared branch at a later head runs its first chain from the cleared world.

### Q5: the verdict of each case still over 1 s alone

`frame/questions.md` *Q5* is the work's to answer, and this is its answer. Each row is a case of the runs alone at `ddd27b05`, by the opening words of its title, with its time, in the order of the first runs' times. The reasons:

- **first**: its stage is a round, a fix pass or a judgment between them, the chain's first stages, so the built world it copies is its stage world.
- **run**: its fact is the chain's run across its stages: their order, the machine's queue, a person's word or a rename between two stages, or what each stage is given.
- **records**: it writes by hand the records it starts from, or the store an earlier build left, and those are its input.
- **gate**: it builds its own world, since its broad gate's command is its input and the world's `config.json` holds the command.
- **settled**, **gated**, **cleared**: it starts from that stage world.
- **wait**: most of its time is a wait that measures time on purpose, or a limit it measures.

| File | Case | ms | Verdict |
|---|---|---|---|
| `chain.test.ts` | starts only once a rename of the branch that is under way has ended | 3456 | run, wait (1.5 s) |
| | stops its one chain where a round's session fails | 3296 | first; the other work item's whole chain and the start again are its fact |
| | keeps the newest stages of a chain, as many as the bound | 3046 | run |
| | commits no person's word by itself while the chain runs | 3048 | run |
| | starts only once a commit of a person's word that is under way | 3011 | run |
| | reads the branch again once the chain rests (new) | 2691 | run; it reads at a chain's end |
| | runs the gate and the inspection, and no round, where the records hold a round | 2576 | records |
| | starts the sessions that wait for the machine in their order | 2331 | run |
| | sends every client the lists that carry the chain as running | 2150 | first |
| | runs two rounds, one fix pass, the broad gate and the inspection | 2159 | run; the whole chain end to end is its fact |
| | stops its one chain where a client stops a round's session | 2304 | first |
| | ends each stage's process before the next stage starts | 2156 | run |
| | refuses a worktree that holds a tracked file with a change | 2159 | first |
| | lists a stage's session with its prompt and no diff | 1931 | run |
| | goes on with no client connected | 2010 | run |
| | reads a round record as the branch's head holds it | 1857 | records |
| | reads round 1 against the commit the branch was cut at where the round block's target | 1765 | first |
| | reads round 1 against the commit the branch was cut at where the work item's base branch is gone | 1764 | first |
| | starts with a fix pass where the records hold round 1 with an open finding | 1818 | records |
| | starts with a verifying round where the records hold a closed round 1 | 1727 | records |
| | starts no stage where the worktree left the work item's branch | 1324 | run |
| `chain-judgments.test.ts` | takes in a decision the person reversed | 3230 | first |
| | asks the orchestrator again before each later fix pass | 2889 | first |
| | commits nothing where a fixed names a commit that changed no path | 2781 | first |
| | goes on from a proofer's parked question as no person's start | 2590 | first |
| | has a crafter's two questions ruled on | 2704 | first |
| | asks for the judgment of convergence at a person's start | 2612 | first |
| | has a proofer's question ruled on before the fix pass | 2603 | first |
| | asks the orchestrator before the second fix pass | 2621 | first |
| | stops the chain at the orchestrator's no | 2577 | first |
| | stops a parked chain that cannot go on once its question is answered | 2213 | first |
| | holds the pass to the record as the commit before the pass holds it | 2122 | first |
| | keeps each call a role's rule refused | 1938 | first |
| | commits nothing where the crafter edited the proofer's block | 1333 | first |
| | stops at the ceiling of the rounds | 1182 | first |
| `chain-gate.test.ts` | runs the repository's command once the rounds settle | 4285 | settled; it also runs a later round and a later gate |
| | keeps what first stopped a command as what ended it | 2842 | gate, wait (700 ms past a 300 ms limit) |
| | ends the ask of a gate that waits and starts no command | 2586 | gate |
| | counts no run but its own | 2609 | gate |
| | runs one broad gate at a time across repositories | 2652 | gate |
| | starts no command where the head moved | 2473 | gate |
| | stops where the reader refuses a line of the gate's record | 2310 | settled |
| | stops the chain where the command exits with another code | 2113 | gate |
| | runs a broad gate that failed while the machine was over its load | 1985 | gate |
| | writes no record where the tree moved under a command | 1627 | gate |
| | ends the command at its time limit | 1615 | gate, wait (the limit) |
| | stops the chain as before where the gate failed with the machine calm | 1240 | gate |
| | ends a running command where the work item is archived | 1147 | gate |
| `chain-inspection.test.ts` | writes no verdict of an answer it cannot take | 1441 | gated |
| | parks the work item where the orchestrator cannot decide | 2272 | gated |
| | hands the inspector that follows a lapsed inspection the part that changed | 2235 | gated |
| | writes no verdict where the daemon cannot name who judged | 1582 | gated |
| | writes no verdict where the inspecting session built the work | 2278 | run; its fact is the fix pass's session, which the stages before it start |
| | stops the chain where the inspector withholds | 1856 | gated |
| | has the question of an undecided verdict ruled on | 1725 | gated |
| | names no session a verdict block cannot name | 1981 | run; its fact is the fix pass's session, which the stages before it start |
| | reads a chain an earlier build of this release stored as sealed | 1982 | records |
| | names no session of another work item whose fix pass's commit a rebase onto the base put | 1880 | run; its fact is the fix pass's session, which the stages before it start |
| | names a fix pass's session that a commit written before the rename carries | 1886 | run; its fact is the fix pass's session, which the stages before it start |
| | counts no verdict but one a commit holds | 1505 | gated |
| | refuses an inspector's write by the inspector's grant | 1391 | gated |
| | stops where the reader refuses a line of the inspection the head holds | 1311 | gated |
| | reads a chain an earlier build stored as reviewed | 1527 | records |
| | hands the inspector the whole branch since its base | 1498 | gated |
| | sends the inspection its stages committed once the chain rests | 1313 | gated |
| | asks no ruling past the ceiling of undecided verdicts | 1230 | gated |
| | asks a ruling for the first two undecided verdicts | 1188 | gated |
| `chain-pull-request.test.ts` | stops the chain where gh never ends | 7306 | cleared, wait (a 2 s limit, twice) |
| | pushes nothing more and calls gh no more where a branch cleared once | 4747 | cleared, under a gate that fails once a file stands; a later round, gate and inspection are its fact |
| | stops the chain where an answer of gh does not read | 1497 | cleared; the list's answer end to end, the create's and the view's calls |
| | stops the chain where gh lists what the stage does not take | 3103 | cleared; three stage runs, since no call reaches the stage's own refusal (*The frame, judged before the build*) |
| | stops the chain where gh fails at the list and at the create | 2447 | cleared |
| | stores the checks its read of the pull request gives | 2327 | cleared, twice, and a wait for the watch's read |
| | updates the open pull request of a branch cleared again | 2224 | cleared; a later round, gate and inspection are its fact |
| | stops the chain where the push fails | 1847 | cleared, three times |
| | opens no pull request and pushes nothing where the chain ends without an inspection | 1997 | gate for its failed gate, gated for the withheld and the parked arm, run for the routing that stops before the pull request |
| | writes the back of the inspection below the inspection section | 1916 | run; the back is the ledger's entries of the stages before |
| | pushes the head the stage checked | 1531 | cleared |
| | stops the stage, pushes nothing and calls no gh where the worktree's head moved | 1666 | run; its hold counts the reads of `routing.md` the inspection makes first |
| | follows the base round 1's record names | 1527 | records; the inspector's target is its fact |
| | runs no stage and calls no gh where the stored pull request was pushed | 1194 | cleared |
| | pushes the cleared branch to its remote and opens its pull request | 1123 | cleared |
| | finds gh on the PATH of the broad gate's environment | 1080 | cleared |

### The cases that became calls

In *a round whose record the check would refuse*, five refused answers fed whole chains, two of them two rounds. Each is now a call of `chain.ts#roundRecordOf` with the sentence the chain stops with, `stoppedSays("round", n, …)`, the same sentence each case held. The group keeps one chain that stops on a refused answer end to end, with no record written and none committed, and the taken arm is every chain of the five files that rests. The answers' readings already stood as calls in `chain.test.ts` *a round's answer* and *a reference a round's answer makes*, without the stop's sentence. `agentic mutate` over `src/daemon/chain.ts`, with the refusal of a close block removed, turned the rewritten case red (executed).

In `chain-inspection.test.ts`, the case of an answer the inspection cannot take fed six refused answers through six inspections. The first stays end to end: the chain stops with its sentence, and no verdict is written or committed. Each other answer is a call of `inspection-records.ts#sectionOf` and `#inspectionText`, the calls `stage-records.ts#recordVerdict` makes of the answer, with the sentence the chain stops with, `stoppedSays("inspection", 1, …)`. The taken arm stays end to end too: an answer whose block holds an `original:` line clears the chain.

In `chain-pull-request.test.ts`, the case of the answers of `gh` the stage does not read keeps the list's answer end to end. The create's and the view's answers are calls of `github.ts#createPullRequest` and `#viewPullRequest` of a stand-in for `gh`, the functions the stage calls, whose message the stage's sentence holds unchanged. The case of the lists the stage does not take stays three stage runs, as *The frame, judged before the build* says.

### The waits

The search of `frame/design.md` *Grounding* printed ten fixed waits at `6237a4f2`, 3.95 s in all, beside two polls of 20 ms. Each of the ten waits for something not to happen within it, or for a limit to pass, and none waits for a state a case can read. Each stays, and its comment now opens with "A wait that measures time on purpose", as the two new cases' do. `grep -c "A wait that measures time on purpose"` prints 6, 1, 2 and 2 for `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts` and `chain-inspection.test.ts`, and the PR file holds none (executed). The design's *Scope* item 7 says the waits "that wait for a state wait on that state", and this phase found none of that kind.

### What each unit that adds behaviour was shown red against

| Unit | Mutants | Cases | Verdict |
|---|---|---|---|
| `src/daemon/daemon.ts#close` and `#readBranchNow` | the set's `add`, and the read of the commits left out of the close's wait | the two close cases | 2 red, each on its own case |
| `test/worlds.ts` | 10 mutants: a link's target, the rewrite of a naming file, the value's strings, each refusal, the build's removal, the copy's removal, the copy's folder, a folder's mode, a file's mode | `test/worlds.test.ts` | 9 red at `3040f3c5`. The folder's mode survived, since every folder of the build was 0o755. `dcf01bfe` gives the build a 0o700 folder, and the mutant then read red on `expected [ 493, 384 ] to deeply equal [ 448, 384 ]` |
| `src/daemon/chain.ts#roundRecordOf`, through the rewritten calls | the close-block refusal | `chain-judgments.test.ts` *a round whose record the check would refuse* | red |
| `src/daemon/inspection-records.ts#sectionOf`, through the rewritten calls | the refusal of another run's heading | `chain-inspection.test.ts`, the case of an answer it cannot take | red |
| `src/daemon/github.ts#createPullRequest`, through the rewritten call | the refusal of an answer with no address | `chain-pull-request.test.ts`, the case of an answer of gh that does not read | red |

`worlds.test.ts` was seen red before `worlds.ts` stood, on `Cannot find module './worlds'`. `standingWorld` and `stageWorld` are held by the five files: a stage world that stopped at another stage throws at the build, and the 180 cases ran on them.

### The measurement

Each file ran alone at `9dec9e1a`, its time read from the report of `scripts/test-times.mjs`, one after the other with nothing else running (executed; `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-2/alone-meta.txt`).

| File | Time alone | Load before and after |
|---|---|---|
| `chain.test.ts` | 57.6 s | 2.98 / 2.84 |
| `chain-judgments.test.ts` | 37.7 s | 2.84 / 2.85 |
| `chain-gate.test.ts` | 33.7 s | 2.85 / 3.48 |
| `chain-inspection.test.ts` | 38.2 s | 3.48 / 2.95 |
| `chain-pull-request.test.ts` | 42.8 s | 2.95 / 2.43 |

Each file ran alone again at `ddd27b05`, after the inspection's and the gate's cases moved to their stage worlds and the calls of the answers of the inspector and of `gh` (executed; `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-2/alone2-meta.txt`, and the JSON report of each run).

| File | Time alone | Load before and after | Cases over 1 s | Their sum |
|---|---|---|---|---|
| `chain.test.ts` | 58.3 s | 3.18 / 4.61 | 22 | 49.6 s |
| `chain-judgments.test.ts` | 37.8 s | 4.61 / 3.49 | 14 | 33.4 s |
| `chain-gate.test.ts` | 34.2 s | 3.49 / 2.93 | 13 | 29.5 s |
| `chain-inspection.test.ts` | 33.9 s | 2.93 / 2.60 | 19 | 32.1 s |
| `chain-pull-request.test.ts` | 41.1 s | 2.60 / 2.89 | 16 | 37.5 s |
| The five | 205.3 s | | 84 | 182.1 s |

The five took 210.0 s at `9dec9e1a` and 205.3 s at `ddd27b05`. `chain.test.ts` and `chain-gate.test.ts` changed nothing that runs in between, so their 0.7 s and 0.5 s more are the noise of one run. The inspection's file took 4.3 s less and the pull request's 1.7 s less.

The moves cut little, since a stage's own work was not where a case's time stood. A case on a stage world still starts a daemon and a client, and the chain's start and each stage read the records through git. A case of the inspection that runs one inspection and the pull request stage still takes 1.2 to 1.9 s. The stage world saved the round and the gate's command, about 0.5 s a case by the builds' times, and the file pays the world's build once. What stays is the daemon's own chain, which `frame/design.md` *What the daemon could do beyond the issue* names as fewer git processes for a stage and leaves out of this work.

`chain.test.ts` ran 224.0 s alone after phase 1. Each of the five is under the `pty` layer's 60 s. At `ddd27b05` `chain.test.ts` is 1.7 s under it, and in run M1b a file took about 8 percent longer than alone, so whole run M2 may read it past the budget. Its cases over 1 s are runs of the chain whose verdict is *first*, *run* or *records*.

### The phase's set

The set of `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* is the five files and `worlds.test.ts`, which the phase changed, and each test file that reads a path it changed: `chain-run.ts` and `worlds.ts` by import, and `src/daemon/daemon.ts` by import or, for a built-app file, through the app the case builds. `frame/plan.md`'s *Verified by* cell names the files that import `./chain-run`. The change to `daemon.ts` adds the files that import it and every built-app file, which the cell does not name, and the phase ran them under the same two commands.

Each command ran at `9dec9e1a`, one at a time, at most three files a command, at a load average of 1.4 to 4.6 (executed; `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-2/set-meta.txt`):

- `node scripts/test-in-electron.mjs` with the five chain files, each alone: 101, 23, 19, 20 and 17 passed, exit 0 each.
- `node scripts/test-in-electron.mjs test/worlds.test.ts test/chain-command.test.ts test/inspection-sheet-records.test.ts`: 40 passed, exit 0.
- `node scripts/test-in-electron.mjs test/inspection-state.test.ts test/pull-request.test.ts test/accounts.test.ts`: 95 passed, exit 0.
- `node scripts/test-in-electron.mjs test/gate.test.ts test/heavy-run.test.ts test/pr-check.test.ts`: 55 passed, exit 0.
- `node scripts/test-in-electron.mjs test/daemon.test.ts`: 441 passed, exit 0, 208.6 s.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 19 built-app files, in seven commands: each exit 0. `pane-session.test.ts` and `role-session.test.ts` skip every case without the variable that turns them on, as they did before, and `launch.test.ts`, `memory.test.ts` and `screenshots.test.ts` skip theirs the same way.

`ddd27b05` changed `chain-inspection.test.ts`, `chain-gate.test.ts` and `chain-pull-request.test.ts` alone, and no test file reads another, so the set after it is those three, which the runs alone above ran: 20, 19 and 17 passed, exit 0 each, and `was not read` 0 times in each.

The first try of the three-file commands passed each group as one argument, and vitest found no file and exited 1 (`No test files found`), which the second try corrected. No file ran in either try that the second did not.
