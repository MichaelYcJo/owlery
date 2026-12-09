# Phase 1: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

## What this phase found

### H1, the measured runs before

The orchestrator took both runs at `f86ba68d`, the merge of `origin/release/v0.6.0` at `ec8b3087` into the work item's branch, from the worktree's top, as `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> OWLERY_CASE_TIMES=<file> /usr/bin/time -p pnpm --filter @owlery/desktop run test`. The records stand in `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/h1/`: `test-times-<n>.json` and `case-times-<n>.json` for run `<n>`, with `run-<n>.log` and `runs.txt`. The figures below are the ones `runs.txt` holds, read by the crafter (read).

| Run | Commit | Records | Load before | Load after | real, s | user, s | sys, s | Result |
|---|---|---|---|---|---|---|---|---|
| 1 | `f86ba68d` | `h1/test-times-1.json`, `h1/case-times-1.json` | 4.28 | 7.70 | 309.03 | 922.23 | 793.90 | `1 failed \| 444 passed \| 7 skipped (452)`: one case of `daemon-work-items-archive-panes.test.ts` failed, as `run-1.log` prints, which the hand-over names #1155's flake |
| 2 | `f86ba68d` | `h1/test-times-2.json`, `h1/case-times-2.json` | 7.70 | 9.05 | 284.37 | 929.37 | 799.92 | `445 passed \| 7 skipped (452)` |

The release's work items the commit's base holds, as `git log --first-parent --format='%h %s' 1d049cea..ec8b3087` prints them, from the newest: #1162, #1153, #1147, #1159, #1158, #1154, #1150, #1149, #1078, #1077, #1145, #1143, #1066, #1076, #1080, #1075, #1072, #1067, #1049, #1048 and #1042 (executed). The hand-over named the same list without #1072, #1048 and #1042, which are documents and the version move; the command prints them.

### The frame, judged before the build

The frame holds, and phase 1 built to it, with these findings, each judged against `frame/design.md` and `frame/plan.md`:

- **The command reaches the daemon through the gate's environment, as `frame/plan.md` *Alternatives considered* chose, so a case that asserts the command's text keeps its own world.** The daemon reads the command from the worktree's `config.json` (`stage-records.ts#gateOwed`) and lists that text as the stage's `gate.command`. On a copy the text is the world's, `GATE_GIVEN`, so each case whose assertions name its own command in a stage keeps its own world, as the plan's chosen row says. Seven of the eighteen builds of `chain-gate.test.ts` that G1 counts are such cases, an eighth is a case whose fact is a `config.json` with no key, and one build of `daemon-gate.test.ts` is such a case (the table below), so ten of G1's eighteen take a copy. A copy whose `config.json` held the case's command, unstaged and hidden from git, would keep those assertions too, and the plan rejects it, since the gate refuses such a change; the build did not take it.
- **`## Rule changes`'s `to` reads "neither is the broad gate's command" with no qualification**, where the plan's chosen row, *Scope* item 1 and this build let a case keep its own world where its fact reads the command's text as `config.json` holds it. The sentence needs the qualification "where the case's fact does not read the text `config.json` holds", and its `to` carries no `check:` line, where the case `chain-gate.test.ts` "runs, on a copy of a world whose rounds settled, the command and the environment a case gives ..." now holds the sentence on the command a case gives. Both are the framer's to fold; the crafter's hand-back names them.
- **`standing` with `gateEnv: undefined` has the daemon read the login shell's environment**, which `daemon-gate.test.ts`'s cases rely on. The first form of the helper replaced an explicit `undefined` with the suite's `PATH`, which would have broken those cases; the helper now tells a key given as `undefined` from a key not given, and refuses a `gateCommand` with no gate environment to carry it.
- **G2's parse named two helper calls; the build found a third.** `apps/desktop/test/daemon-work-items-pane-stage.test.ts`'s `stagesOn` passes its options to `standing`, and twelve cases call it. The table below gives each of them a row.
- **A world serves one case where a file holds one case of a world's shape.** *Scope* item 1 lets a case keep its own world only for an option its fact reads or a build that is its fact, so a lone case of a file takes a copy of a world built for it with its own titles. The build's time then stands in the world's `beforeAll` and not in the case's `ms`, and the file's time does not shrink. The plan's row on the world per file, whose premise is #1020's measurement (G6), holds that cost as small; phases 2 and 3 meet the files where the world's time weighs.
- **`chain-delegated.ts#delegated` takes an optional `world`**, and each caller `helper-callers.cjs` printed at `0ef6655c` gives `mergedWork`. A9 holds that a branch cut before this work still runs its cases, so the helper still builds its own work item where a caller gives no `world`.
- **Out of the class:** `git grep -n -E "await (standingWorld|stageWorld)\(" -- apps/desktop/test/*.test.ts` prints, at `6bcb2d30`, five builds inside cases of `apps/desktop/test/chain-workflow.test.ts`, at lines 139, 216, 405, 492 and 541, and one in a `beforeAll` of `merge-pull-request-view.test.ts`, which builds its file's world once (executed). Those cases start their daemon without `standing`, so *Scope* item 1's class, the calls of `standing`, does not hold them, and `gaps.md` `## Not done` names them.
- **The helpers' own case of A2 stands in `chain-gate.test.ts`**, since it runs a gate through a daemon, the layer `daemon`'s, and `chain-run.test.ts` is of the layer `process`. The frame names no file for it, and no reader breaks on where it stands.

### H2, the cases that built their own world

**The parse.** `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/phase-1/own-worlds-rows.cjs` reads, with the TypeScript compiler of `apps/desktop`, every `.ts` file of `apps/desktop/test` that imports `standing` from `./chain-run`, and prints each call of it: its place, whether it gives `world`, the option keys it gives, an options argument it cannot resolve, the case or helper that holds it, its titles and the world it names. It follows an options argument through a variable declared in the file, a spread and a conditional, and prints a parameter it cannot follow as unresolved. It is run as `node own-worlds-rows.cjs <apps/desktop>`, and `own-worlds.cjs` beside it is the same parse without the last two columns. `helper-callers.cjs` beside it prints each call of a named helper with the case that holds it. The parse was seen to find known calls: it prints `chain-gate.test.ts:94`, which gives `world: settledWork`, as `world`, and the eighteen calls of `chain-gate.test.ts` G1 names as `own`.

- At the phase's base, `f86ba68d`, run over a `git archive` of `apps/desktop/test` at that commit, it printed 231 calls: 145 that give `world`, 83 that give none, and 3 whose options pass through a parameter: `chain-delegated.ts#delegated`, `chain-start-stopped.test.ts`'s `beside` and `daemon-work-items-pane-stage.test.ts`'s `stagesOn` (executed).
- At `0ef6655c` it printed 236 calls, the five new ones of the helpers' own case among them: 218 that give `world`, 16 that give none, and 2 through a parameter, `delegated` and `stagesOn` (executed). Each call that gives none has a row below that reads `own world`, but for the helpers' own case's call that `standing` refuses before it builds anything.
- The three calls through a parameter were read with `helper-callers.cjs`: `beside` gives `world: besideWork` itself, each of the eleven callers of `delegated` gives `world: mergedWork`, and ten callers of `stagesOn` give a world, two keeping their own. Each caller has a row of its own below.

**The name the helper gives the command a case hands its daemon** is `standing`'s option `gateCommand`, on a copy of a world built with `gate: GATE_GIVEN`. `GATE_GIVEN`, `eval "${OWLERY_CASE_GATE:-true}"`, is the world's `Broad gate`. `standing` puts the case's command in the gate's environment under `GATE_GIVEN_VARIABLE`, `OWLERY_CASE_GATE`, beside the `gateEnv` the case gives. It refuses `gateCommand` on a world it builds, on a copy whose `config.json` names another command, and with `gateEnv: undefined`.

**The rows.** `Takes` names the world as the case's file names it. A row's case reaches `standing` directly unless its grounds name a helper. A case whose two builds took the same world with the same grounds has one row.

| File | Case | Takes | Grounds |
|---|---|---|---|
| `chain-frame.test.ts` | names in the frame stage's prompt the other work ... | `pairWork` | titles unchanged. |
| `chain-gate.test.ts` | stops the chain where the command exits with another ... | own world | Its failed stage asserts `gate: { command: gate }`, the text the worktree's `config.json` holds; on a copy the stage lists `GATE_GIVEN`. |
| `chain-gate.test.ts` | ends the command at a client's stopGate: the shell ... | own world | Its working and failed stages assert `command: SLEEPS`, the text `config.json` holds. |
| `chain-gate.test.ts` | runs one broad gate at a time across repositories: ... | own world | Its waiting and working stages assert `command: WAITS_ON_A_FILE`, the text `config.json` holds, and its fact reads `apart`. |
| `chain-gate.test.ts` | runs a broad gate that failed while the machine ... | own world | Its failed stage asserts `command: FAILS_ONCE`, the text `config.json` holds. |
| `chain-gate.test.ts` | stops the chain as before where the gate failed ... | `givenApart` | titles unchanged; the world is built with `apart: true`, as the case built its own; its gate command given as `gateCommand`; its assertions read the chain's sentences, kinds and ledger entries, and no command text. |
| `chain-gate.test.ts` | ends the ask of a gate that waits and ... | own world | Its stopped stages assert `command: WAITS_ON_A_FILE`, the text `config.json` holds, and its fact reads `apart`. |
| `chain-gate.test.ts` | ends the command at its time limit, and records ... | own world | Its failed stage asserts `command: gate`, the text `config.json` holds. |
| `chain-gate.test.ts` | keeps what first stopped a command as what ended ... | `givenWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-gate.test.ts` | refuses a start where the worktree's config.json names no ... | own world | Its fact is the build's `config.json` with no `Broad gate` key (`gate: null`). |
| `chain-gate.test.ts` | keeps what the newest run printed in place of ... | `givenWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-gate.test.ts` | gives the command `OWLERY_GATE_NOTES`, a file that does not ... | `givenWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-gate.test.ts` | keeps the last characters of a longer output, as ... | `givenWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-gate.test.ts` | ends a running command where the daemon closes: the ... | own world | The stage the next daemon reads asserts `command: SLEEPS`, the text `config.json` holds. |
| `chain-gate.test.ts` | ends a running command where the work item is ... | `givenWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-gate.test.ts` | runs `lint` and then the broad gate as two ... | `builtWork` | titles unchanged; its `gate: "true"` is the world's own command. |
| `chain-gate.test.ts` | stops the chain with a sentence that names `lint` ... | `pairWork` | titles unchanged; its `gate: "true"` is the world's own command. |
| `chain-inspection.test.ts` | reads a chain an earlier build stored as reviewed ... | `pairWork` | titles unchanged. |
| `chain-pane.test.ts` | waits as a chain's first stage again where the ... | `pairWork` | titles unchanged. |
| `chain-pane.test.ts` | refuses a second start while the chain runs, and ... | `pairWork` | titles ["Busy", "Asked in"] to ["First", "Second"]. |
| `chain-pane.test.ts` | starts the chain of a work item whose one ... | `interruptedWork` | titles unchanged. |
| `chain-pull-request.test.ts` | follows the base round 1's record names, whatever base ... | `builtWork` | titles ["Rebased work"] to ["Cleared work"]; literals: `1795388700-rebased-work` to `1795388700-cleared-work` in three places. |
| `chain-pull-request.test.ts` | opens no pull request and pushes nothing where the ... | `givenWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-run.test.ts` | waits the bound the case names for the `ready` ... | `waitingWork` | titles unchanged. |
| `chain-start-stopped.test.ts` | stops the chain where a round's session reaches its ... | `stoppedWork` | titles unchanged. |
| `chain-start-stopped.test.ts` | stops the chain where a round's answer holds no ... | `stoppedWork` | titles unchanged. |
| `chain-start-stopped.test.ts` | refuses a work item it does not list, an ... | `pairWork` | titles ["Archived", "Gone"] to ["Framed first", "Still framing"]. |
| `chain-start-stopped.test.ts` | refuses a worktree that is not on the work ... | `aloneWork` | titles ["Detached"] to ["Alone"]. |
| `chain-start-stopped.test.ts` | refuses a worktree that holds a tracked file with ... | `aloneWork` | titles ["Changed"] to ["Alone"]; literals: `1795388700-changed` to `1795388700-alone` in two paths. |
| `chain-start-stopped.test.ts` | refuses a worktree with no records root | `rootlessWork` | titles unchanged. |
| `chain-start-stopped.test.ts` | refuses a worktree whose records stand in the earlier ... | `rootlessWork` | titles ["Earlier root"] to ["Rootless"]. |
| `chain-start-stopped.test.ts` | refuses a work item with no base commit, and ... | `pairWork` | titles ["No base", "Nothing new"] to ["Framed first", "Still framing"]. |
| `chain-start-stopped.test.ts` | refuses where the adapter does not declare both features ... | `aloneWork` | titles ["No role"] to ["Alone"], in the case's first of two starts. |
| `chain-start-stopped.test.ts` | refuses where the adapter does not declare both features ... | `aloneWork` | titles ["Parked"] to ["Alone"]; literals: `1795388700-parked` to `1795388700-alone` in the directory's path. |
| `chain-start-stopped.test.ts` | refuses a work item whose record holds an open ... | `threeWork` | titles ["Asked", "Handed over with it", "Apart"] to ["Framed first", "Still framing", "Archived"]; literals: the directories `1795388700-asked`, `1795388701-handed-over-with-it` and `1795388702-apart` to `1795388700-framed-first`, `1795388701-still-framing` and `1795388702-archived`, and the refusal's `answers: Asked.` to `answers: Framed first.`. |
| `chain-start-stopped.test.ts` | gives a work item whose chain was stored stopped ... | `threeWork` | titles unchanged. |
| `chain-start-stopped.test.ts` | writes before its round the batch of a work ... | `aloneWork` | titles unchanged. |
| `chain-start-stopped.test.ts` | writes before a phase's build the batch of a ... | `aloneWork` | titles unchanged. |
| `chain-start.test.ts` | starts the sessions that wait for the machine in ... | `pairWork` | titles unchanged. |
| `chain-start.test.ts` | goes on with no client connected: the chain is ... | `builtWork` | titles ["Left alone"] to ["Cleared work"]. |
| `chain-start.test.ts` | ends each stage's process before the next stage starts: ... | `givenWork` | titles ["In order"] to ["Cleared work"]; its gate command given as `gateCommand`; no assertion reads the command text. |
| `chain-start.test.ts` | lists a stage's session with its prompt and no ... | `builtWork` | titles ["Listed"] to ["Cleared work"]; literals: `1795388700-listed` to `1795388700-cleared-work` in four paths. |
| `chain-start.test.ts` | commits no person's word by itself while the chain ... | `builtWork` | titles ["Decided"] to ["Cleared work"]; literals: `1795388700-decided` to `1795388700-cleared-work` in the directory, the routing and the trailer. |
| `chain-start.test.ts` | starts only once a commit of a person's word ... | `builtWork` | titles ["First name"] to ["Cleared work"]; literals: `1795388700-first-name` to `1795388700-cleared-work` in the routing's path. |
| `chain-start.test.ts` | starts only once a rename of the branch that ... | `builtWork` | titles ["First name"] to ["Cleared work"]. |
| `chain-start.test.ts` | starts no stage in a work item that was ... | `builtWork` | titles ["Shelved"] to ["Cleared work"]; literals: `1795388700-shelved` to `1795388700-cleared-work` in the routing's path. |
| `chain-start.test.ts` | starts a chain stored running again at the daemon's ... | `builtWork` | titles ["Cut short"] to ["Cleared work"]. |
| `comment-stages.test.ts` | rests on the hold of its request, with the ... | `pairWork` | titles unchanged. |
| `daemon-gate.test.ts` | runs the command in the work item's worktree, on ... | own world | Its gate stage asserts `command: gate`, the text `config.json` holds. |
| `daemon-gate.test.ts` | runs the command with the path the person's login ... | own world | It gives `gateEnv: undefined`, so the daemon runs the gate in the login shell's environment, which its fact reads; a command given on a copy reaches the gate only through a `gateEnv`, and `standing` refuses one with none. |
| `daemon-gate.test.ts` | starts no command in a daemon that closed, nor ... | own world | As the case above: `gateEnv: undefined`, the login shell's environment, which its fact reads. |
| `daemon-hand-git.test.ts` | refuses staging while the work item's chain runs, naming ... | `heldWork` | titles unchanged. |
| `daemon-model-outcomes.test.ts` | appends one line, mode 0600, when the daemon reads ... | `builtWork` | titles unchanged. |
| `daemon-model-outcomes.test.ts` | writes no line for a work item whose ledger ... | `pairWork` | titles unchanged. |
| `daemon-reads-records-pane.test.ts` | sends no inspection for a work item whose head ... | `builtWork` | titles unchanged. |
| `daemon-reads-records.test.ts` | sends the route left to the orchestrator with no ... | `builtWork` | titles ["Left work"] to ["Cleared work"]. |
| `daemon-reads-records.test.ts` | sends the commits the records at the head name ... | `pairWork` | titles unchanged. |
| `daemon-reads-records.test.ts` | sends a work item with no `inspection` until it ... | `pairWork` | titles ["Cleared work", "Uninspected work"] to ["Cleared work", "Plain work"]. |
| `daemon-reads-records.test.ts` | sends `took` at the head that merged another work ... | `builtWork` | titles ["Took work"] to ["Cleared work"]; literals: `1795396351-took-work` to `1795396351-cleared-work`. |
| `daemon-reads-records.test.ts` | still names the merge where the stored base branch ... | `builtWork` | titles ["Took work"] to ["Cleared work"]; literals: `1795396351-took-work` to `1795396351-cleared-work`. |
| `daemon-reads-records.test.ts` | answers a `readBackRecords` with what the records of the ... | `threeWork` | titles unchanged. |
| `daemon-reads-records.test.ts` | names the commit that lapsed an inspection, read with ... | `builtWork` | titles unchanged. |
| `daemon-reads-records.test.ts` | sends, from a second daemon started on the same ... | own world | Its fact reads its titles: it asserts that no file of the run folder matches `/\b(?:cleared|lapsed)\b/i`, and the titles stand in `repositories.json`, so the file's title `Cleared work` would fail it. |
| `daemon-repositories-records-place.test.ts` | names, in a plan that moves the check, each ... | `pairWork` | titles unchanged. |
| `daemon-repositories-records-place.test.ts` | names, in a plan that moves the check, a ... | `unreadWork` | titles ["Unreadable work"] to ["Unread work"]; literals: the plan's `title: "Unreadable work"` to `title: "Unread work"`. |
| `daemon-repositories-records-place.test.ts` | names, in a plan that moves the check, a ... | `unreadWork` | titles ["Gone work"] to ["Unread work"]; literals: the plan's `title: "Gone work"` to `title: "Unread work"`. |
| `daemon-repositories-records-place.test.ts` | names, in a plan that moves the check, a ... | `unreadWork` | titles unchanged. |
| `daemon-route-commit.test.ts` | keeps the change a working session held at the ... | `waitingWork` | titles unchanged. |
| `daemon.test.ts` | sends in `ready` lists that a load reads as ... | `chainedWork` | titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |
| `heavy-run.test.ts` | runs a named command in its turn: it says ... | own world | Its fact reads `linked: true`: the daemon names the worktree through a link, and the case asserts the link's path differs from the real one. No other case of the file gives it. |
| `heavy-run.test.ts` | asks in the place the committed records give: a ... | `pairWork` | titles unchanged. |
| `heavy-run.test.ts` | keeps one line for the run in the run ... | `builtWork` | titles ["Measured work"] to ["Built work"]. |
| `heavy-run.test.ts` | reads the load the daemon is given only while ... | `builtWork` | titles ["Idle work"] to ["Built work"]. |
| `heavy-run.test.ts` | runs the command at once where the daemon ends ... | `builtWork` | titles unchanged. |
| `pr-check-body.test.ts` | passes a ready pull request whose body is the ... | `builtWork` | titles unchanged. |
| `pr-check.test.ts` | passes the records a cleared chain of one round ... | own world | Its fact reads `bound: null`, a `config.json` with no `Small change` key, under whose defaults the fix pass is small. No other case of the file gives it. |
| `pr-check.test.ts` | passes the records a cleared chain left after a ... | `builtWork` | titles unchanged. |
| `shot-links-stage.test.ts` | opens the pull request with a body that links ... | `builtWork` | titles unchanged. |
| `chain-pull-request.test.ts` | merges, with no client connected, the cleared pull request ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | merges nothing the person delegated while the commit of ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | makes no merge where git cannot name the base ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | keeps on the pull request the hold of a ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | merges nothing from the person's change away from the ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | starts no chain again where the watch stores the ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | commits at once the person's change in the work ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | sends no merge while the person's change of the ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | sends no merge from a read of the watch ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pull-request.test.ts` | holds the merge the person chose in the form ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-pane.test.ts` | commits nothing of a change stored before its pull ... | `mergedWork` | through `chain-delegated.ts#delegated`, which takes an optional `world`, given here; titles unchanged. |
| `chain-start-stopped.test.ts` | stops its one chain where a round's session fails: ... | `besideWork` | through `beside()`, which gives the world; titles unchanged. |
| `chain-start-stopped.test.ts` | stops its one chain where a client stops a ... | `besideWork` | through `beside()`, which gives the world; titles unchanged. |
| `chain-start-stopped.test.ts` | refuses a work item that holds its batch while ... | `pairWork` | through `handedOver()`; titles unchanged. |
| `chain-start-stopped.test.ts` | gives a work item whose chain stops before its ... | `pairWork` | through `handedOver()`; titles unchanged. |
| `chain-start-stopped.test.ts` | writes before its round the batch of a work ... | `pairWork` | through `handedOver()`; titles unchanged. |
| `daemon-reads-records.test.ts` | lapses a cleared work item within the read interval ... | `builtWork` | through `cleared()`; titles unchanged. |
| `daemon-reads-records.test.ts` | lapses a cleared work item when the branch is ... | `builtWork` | through `cleared()`; titles unchanged. |
| `daemon-reads-records.test.ts` | sends a lapsed inspection's sentence cut at 2000 characters, ... | `builtWork` | through `cleared()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | holds the stage a live pane of the work ... | own world | Its fact reads `linked: true`: a folder that names the worktree through its real path. No other case of the file gives it. |
| `daemon-work-items-pane-stage.test.ts` | holds no stage told with the id of another ... | `pairWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | drops the stage a pane told before the daemon ... | own world | Its fact reads `apart: true`: the `removeRepository` of repository 1 names work item 1 alone, and work item 2 stands in a repository of its own. No other case of the file gives it. |
| `daemon-work-items-pane-stage.test.ts` | drops the stage at a `stage-ended` line, and sends ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | drops the stage a pane told once the pane ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | carries a broad gate that asks for its turn ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | enters one entry in the ledger for a stage ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | enters the stage a line of another kind or ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | enters no stage a pane did not end: not ... | `threeWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | enters a null model where the line named none, ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `daemon-work-items-pane-stage.test.ts` | enters the stage the chain command's `owed` handed a ... | `builtWork` | through `stagesOn()`; titles unchanged. |
| `chain-gate.test.ts` | starts no command where the head moved, or a ... | `givenWork` | through `unstarted()`, twice; titles unchanged; its gate command given as `gateCommand`; no assertion reads the command text. |

### The worlds phase 1 added, and each one's build

Each world below is built once in a `beforeAll` of its file, or of its group where the table says so, and its time is the `beforeAll` entry of the file's `OWLERY_CASE_TIMES` record, from each file's run alone at `6bcb2d30` (executed). Each stands far under the default hook limit of 10 s that G7 names. A world of one work item at the stage `built` took 98 ms to 122 ms, of two 150 ms to 184 ms, and of three 198 ms to 203 ms; the world at `settled` took 437 ms.

| File | World, its titles and build | `beforeAll`, ms |
|---|---|---|
| `chain-frame.test.ts` | `pairWork`: `Cleared work`, `Other work` | 158 |
| `chain-gate.test.ts` | `pairWork`: `Cleared work`, `Other work` | 160 |
| `chain-gate.test.ts` | `givenWork`: `Cleared work`, `gate: GATE_GIVEN` | 104 |
| `chain-gate.test.ts` | `givenSettled`: `Cleared work` at `settled`, `gate: GATE_GIVEN` | 437 |
| `chain-gate.test.ts` | `givenApart`: `Calm work`, `Loaded work`, `apart: true`, `gate: GATE_GIVEN` | 217 |
| `chain-inspection.test.ts` | `pairWork`: `Cleared work`, `Other work` | 152 |
| `chain-pane.test.ts` | `pairWork`: `First`, `Second` | 161 |
| `chain-pane.test.ts` | `interruptedWork`: `Interrupted` | 100 |
| `chain-pane.test.ts` | `mergedWork`: `Merged work` | 100 |
| `chain-pull-request.test.ts` | `givenWork`: `Cleared work`, `gate: GATE_GIVEN` | 98 |
| `chain-pull-request.test.ts` | `mergedWork`: `Merged work` | 97 |
| `chain-run.test.ts` | `waitingWork`: `Waiting work` | 106 |
| `chain-start-stopped.test.ts`, group "a stage that fails or is stopped" | `stoppedWork`: `Stopped here` | 105 |
| the same group | `besideWork`: `Stopped here`, `Goes on` | 151 |
| `chain-start-stopped.test.ts`, group "a start that is refused" | `aloneWork`: `Alone` | 98 |
| the same group | `rootlessWork`: `Rootless`, `root: false` | 81 |
| the same group | `pairWork`: `Framed first`, `Still framing` | 148 |
| the same group | `threeWork`: `Framed first`, `Still framing`, `Archived` | 198 |
| `chain-start.test.ts` | `givenWork`: `Cleared work`, `gate: GATE_GIVEN` | 99 |
| `chain-start.test.ts` | `pairWork`: `First`, `Second` | 151 |
| `comment-stages.test.ts` | `pairWork`: `Cleared work`, `Asked` | 156 |
| `daemon-hand-git.test.ts` | `heldWork`: `Held chain` | 110 |
| `daemon-model-outcomes.test.ts` | `builtWork`: `Cleared work` | 105 |
| `daemon-model-outcomes.test.ts` | `pairWork`: `Cleared work`, `Lapsed work` | 150 |
| `daemon-reads-records-pane.test.ts` | `builtWork`: `Cleared work` | 104 |
| `daemon-reads-records.test.ts` | `builtWork`: `Cleared work` | 99 |
| `daemon-reads-records.test.ts` | `pairWork`: `Cleared work`, `Plain work` | 150 |
| `daemon-reads-records.test.ts` | `threeWork`: `Cleared work`, `No directory`, `Gone branch` | 201 |
| `daemon-repositories-records-place.test.ts` | `unreadWork`: `Unread work` | 105 |
| `daemon-repositories-records-place.test.ts` | `pairWork`: `Refused work`, `Plain work` | 151 |
| `daemon-route-commit.test.ts`, group "the person's change of the route across a close of the daemon" | `waitingWork`: `Waiting work` | 101 |
| `daemon-work-items-pane-stage.test.ts` | `builtWork`: `Built work` | 122 |
| `daemon-work-items-pane-stage.test.ts` | `pairWork`: `Built work`, `Other work` | 174 |
| `daemon-work-items-pane-stage.test.ts` | `threeWork`: `Built work`, `Other work`, `Third work` | 203 |
| `daemon.test.ts` | `chainedWork`: `Chained work`, `gate: GATE_GIVEN` | 101 |
| `heavy-run.test.ts` | `builtWork`: `Built work` | 106 |
| `heavy-run.test.ts` | `pairWork`: `Reviewed work`, `Built work` | 184 |
| `pr-check-body.test.ts` | `builtWork`: `Cleared work` | 104 |
| `pr-check.test.ts` | `builtWork`: `Cleared work` | 104 |
| `shot-links-stage.test.ts` | `builtWork`: `Cleared work` | 106 |

On this machine a case that took a copy in place of its own build gains about the world's time, a tenth of a second for one work item, where G1 read 642 ms to 674 ms for a world at `built` on the hosted runner. A world that one case alone copies moves that time from the case's `ms` into the hook and saves none of the file's.

### Seen red, and the mutants of `chain-run.ts#standing`

Each mutant ran through `agentic mutate test/chain-run.ts`, in `apps/desktop`, after the commit that holds the unit, and the failing line of each was read from the run's output (executed).

| Mutant | Cases run | Verdict and failing line |
|---|---|---|
| the gate environment loses the case's command: `gateEnv: gateCommand === undefined ? gateEnv : { ...gateEnv, [GATE_GIVEN_VARIABLE]: gateCommand },` to `gateEnv,` | the helpers' own case, "runs, on a copy of a world whose rounds settled, ..." | red, at `readFileSync(join(out, "ran"))`: no file `ran`, so the command the case gave did not run |
| the same mutant | `chain-gate.test.ts`, `daemon.test.ts`, `chain-start.test.ts` and `chain-pull-request.test.ts` whole | red: each moved case of `chain-gate.test.ts` that gives `gateCommand`, the helpers' own case, and `chain-pull-request.test.ts`'s "opens no pull request and pushes nothing ..." failed. `daemon.test.ts`'s "sends in `ready` lists that a load reads ..." and `chain-start.test.ts`'s "ends each stage's process before the next stage starts ..." stayed green: neither tells its command from `true`, the second because it reads a gate's notes file that is missing as a process that has exited. By a reading of the two cases, the same held of the command in their own world before this phase (read); the run did not show either case red, and the helpers' own case holds that the command a case gives runs |
| the refusal of a world that does not run the command, `if (other !== undefined) throw new Error(\`A case gives` to `if (false) throw ...` | the helpers' own case | red, at the first `rejects.toThrow`, line 574 at `66ec6408`: the promise resolved |
| the refusal on a world the case builds, `if (gateCommand !== undefined) throw new Error("A case that builds` to `if (false) throw ...` | the helpers' own case | red, at the last `rejects.toThrow`, line 575 at `66ec6408` |
| `GATE_GIVEN`'s fallback `:-true` to `:-false` | the helpers' own case | red, at the wait for the second copy's chain `rested`: the world's own command failed with code 1 |
| the refusal of a command with no gate environment, `if (gateCommand !== undefined && gateEnv === undefined) throw` to `if (false) throw` | the helpers' own case at `0ef6655c` | red, at line 575: the promise resolved |
| an explicit `gateEnv: undefined` read as no key, `"gateEnv" in more ? more.gateEnv : "gateEnv" in daemonOptions ? daemonOptions.gateEnv :` to `more.gateEnv ?? daemonOptions.gateEnv ??` | `daemon-gate.test.ts`'s "runs the command with the path the person's login shell prints ..." and "starts no command in a daemon that closed ..." | red, at line 82, the gate's `PATH` no longer the login shell's, and at line 97, the login shell never asked |

The guards no mutant took out: the `PATH` the helper gives the gate where the case names no `gateEnv`, which stood in `standing` before this phase and moved inside `start`; `"gateEnv" in more`, which only a second start with its own `gateEnv` reads and no case makes; and `chain-delegated.ts#delegated`'s optional `world` and `stagesOn`'s `world`, which pass the option to `standing` and decide nothing.

The moves of the other cases add no behaviour: each case's body and assertions stand as they were, but for the titles and literals its row names. What the copy lacks against the case's own build is read row by row in H2, and every moved file passed alone and slowed (below).

### The phase's runs

Each run below is the crafter's, in `apps/desktop` unless it says otherwise, and each passed (executed).

- **The listing.** From the top, `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only f86ba68d 6bcb2d30` prints named 54 test files, `citations.test.ts` and `file-sizes.test.ts` among them, and every changed test file. At `6bcb2d30`, `node scripts/test-in-electron.mjs` over the 49 of them of the layers `logic`, `process`, `daemon` and `pty`: `49 passed`, `444 passed`. The five of the layer `app`, `decisions-and-questions.test.ts`, `merge-pull-request-view.test.ts`, `merge-pull-request-way-back-view.test.ts`, `open-pull-request-view.test.ts` and `open-pull-request-way-back-view.test.ts`, ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`: `5 passed`, `12 passed`. The phase's *Verified by* cell names no command for a built-app file the listing prints; this is the one `docs/testing.md` *The runs of a work item* gives an agent.
- **The third commit.** `0ef6655c` changed `chain-gate.test.ts` and `chain-delegated.ts`, whose readers the listing prints as `chain-gate.test.ts`, `chain-pane.test.ts`, `chain-pull-request.test.ts`, `chain-route-change.test.ts`, `citations.test.ts` and `file-sizes.test.ts`; each passed at `0ef6655c`.
- **One case alone.** `node scripts/test-in-electron.mjs test/chain-gate.test.ts '--testNamePattern=A2 of #1045'`, as the baseline of each mutant run, at `66ec6408` and at `0ef6655c`.
- **Slowed.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs` over the 21 changed test files, each of the layers `process`, `daemon` and `pty`, once, at `0ef6655c`: `21 passed`, `183 passed`.
- **The last commit of code.** `68748788` renames `daemon-reads-records.test.ts`'s world at the stage `built` from `clearedWork` to `builtWork`, the name the other files give such a world, and changes no call: the file ran alone at it with `OWLERY_CASE_TIMES=<file>`, `12 passed`, and so did its other readers, `citations.test.ts` and `file-sizes.test.ts`.
- **The typecheck.** `pnpm run typecheck` before each commit, last at `68748788`.
- **A6.** `node scripts/test-in-electron.mjs test/worlds.test.ts` at `0ef6655c`: `8 passed`.
- **The real path, for A1 and A2.** Each of the 21 changed test files alone, `OWLERY_CASE_TIMES=<file> OWLERY_TEST_TIMES=<file> node scripts/test-in-electron.mjs test/<file>`, at `6bcb2d30`, every exit 0, and `chain-gate.test.ts`, `chain-pull-request.test.ts` and `chain-pane.test.ts`, which read what `0ef6655c` changed, alone again at `0ef6655c` with `OWLERY_CASE_TIMES=<file>`, every exit 0. `daemon-reads-records.test.ts` ran alone again at `68748788`. The other 17 files and what they read stand at `68748788` as at `6bcb2d30`. The records are in `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/phase-1/alone/` and `alone2/`. The phase's parse ran again at `0ef6655c` (H2 above), and each call it prints that gives no `world` has a row of the table.
- **Not run:** the broad gate, which contract rule 2 gives the orchestrator; `gaps.md` `## Not verified` names it.
