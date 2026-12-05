# Phase 1: 1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own

## What this phase found

The phase was built on `40186e6f`, in the commits `87eb4fd3`, `658a630c` and `615ebe3d`. The frame held as written: every promise of *Scope* items 1, 2, 3 and 5 and of H1 and H2 could be built to, and no rule of `docs/` the build read contradicts it.

### Choices taken from the rows `left to the build`

Each choice below answers a row of `frame/plan.md` *Alternatives considered* whose verdict is `left to the build`.

- **How the daemon keeps two choices from taking one block.** A single creation chooses its block inside the daemon's queue of changes (`daemon-creation.ts#CreationSubject.createWorkItem`), before its worktree is made. No other choice runs in that queue at the same time. The block is handed to the store only with the work item, so a creation that fails or is undone leaves no work item holding it (S10). A creation that hands over several issues chooses every block before it stores any work item, and each choice is made apart from the blocks this request chose already (S2). The store holds no reservation of its own: what the store's work items hold, plus what the request chose, is the whole set of held blocks (`daemon-creation.ts#CreationSubject.portsFor`). Judged against `frame/design.md` S2 and S10.
- **How long each listen of the probe may take, and whether the four addresses are tried at once.** The four addresses of one port are tried one after another, since a listen of the probe on `0.0.0.0` refuses the probe's own listen on `127.0.0.1` while it stands. The ten ports of one block are probed at the same time. A listen sets no time limit of its own: the system answers it at once, with no other machine involved. Judged against `frame/design.md` S3 and G6.
- **Where the daemon's start calls the choice.** `daemon-creation.ts#CreationSubject.portsAtStart` gives each work item that holds no block one, in the store's order. `daemon.ts#Daemon.listen` awaits it before the WebSocket server is made, so no client reads the lists before every work item has its block (S7). `Daemon.listen` became `async`, and it throws where the daemon closed while the start's choice ran. Judged against `frame/design.md` S7 and the module rule of `docs/architecture.md` *Overall layout*: the choice stays in `worktree-ports.ts`, and the creation subject calls it as it calls it at a creation.
- **How the run on the real path drives the app.** Through the protocol the window speaks, from a script, and not through the window's form. The form is phase 2's to read (S12, S15), and the protocol reaches the same daemon messages the form sends. The run is described under *The run on the real path* below.

### Gaps of the frame the build filled

- **A listen that fails for a reason other than a port in use.** The frame names the four addresses and not what each failure of a listen means. The build reads only `EADDRINUSE` as a program holding the port. Any other failure, such as `EADDRNOTAVAIL` on a machine with no IPv6 address, is read as no program listening, so such a machine still gives blocks. The first build also read `EACCES` as refused. The mutation run left that branch alive, and no port of the pool from 41000 to 47999 is one the system keeps for itself, so the branch was removed in `658a630c`. The proofer reads this choice in the round.
- **The last look keeps no `ports`.** H2 names the work item the protocol sends and not the last look, which is the copy of the lists the daemon keeps of the moment a client says it looked (`last-look.ts`). The look copies only the fields it names, and a block changes only where a work item that held none takes one at a start. So the build leaves the look as it was. The cases that compare the look with the lists drop `ports` beside the other fields the look does not keep (`daemon-creation.test.ts`, `daemon-inbox.test.ts`). Phase 2's view reads `ports` from the lists, not from the look.
- **A start with a store an earlier build wrote as `work-items.json`.** Such a store gives each of its work items a block at the start, and the block is written to `repositories.json` at once. Before this work that start wrote no file. The case `daemon-repositories.test.ts` "starts from the work items a build before the repositories listed" now expects `repositories.json` beside `work-items.json`, which stays as it was. Judged against `frame/design.md` *Scope* item 2: the block is kept with the work item in the store.
- **A start where no block is free.** The start probes the pool for the first work item that holds none. Where that answers no block, it probes nothing more for the work items after it, logs `worktree-ports.ts#noBlockSaid` for each, and leaves each without a block until the next start. A pool of 700 blocks, each of ten ports, each port four listens, would otherwise be probed again for each work item. A block the store fails to write at the start is held in memory, and the daemon's log says so.
- **A sign-in pane holds no block (S5), by a read and not a case.** A sign-in pane belongs to no work item. `daemon-panes.ts#PanesSubject.spawnPane` starts it with `inherit` false, in the environment its own command names alone, so neither `withoutPaneVariables` of the daemon's environment nor `portsEnv` reaches it. This phase changed neither that command nor that path.
- **A check's command drops a pane's ports too.** `gate.ts#gateEnvironment` builds a check's environment through `hooks.ts#withoutPaneVariables`, so a broad gate the chain command runs from a work item's pane receives none of that pane's ports. This follows *Scope* item 3's sentence on a process started from a pane, and giving the gate a block of its own stays the follow-up of `frame/design.md` *What the daemon could do beyond the issue* item 2. The closing read found the docstring of `gateEnvironment` naming only `PANE_VARIABLES`, and the commit after the phase's record corrected it.
- **The cases' probe.** `daemon-run.ts#daemon` starts every case's daemon with a probe that refuses no port (`PORTS_FREE`), so the blocks a case reads do not depend on which ports of this machine other programs hold. A case that constructs `Daemon` itself keeps the real probe, and none of those cases reads `ports`. The real probe has its cases in `worktree-ports.test.ts`, which listen on 41003 at each of the four addresses (S3).

### What each new case showed red before it passed

- `worktree-ports.test.ts` failed at its import before the module stood, then passed 13 of 13.
- The three new cases of `hooks.test.ts`, S4, S5 and S11, failed on their assertions before the environment carried the block.
- The new case of `repositories.test.ts` (H2, S7) and the store's existing cases failed, 13 cases in all, until the store kept `ports`.
- The cases S1, S2 and S5, S4, S6, S7 and S9 of the daemon, and the S2 and S10 assertions added to `daemon-creation-issues.test.ts`, were run before the creation chose a block: 7 of 7 failed, each on a block that was `null`.
- The cases added after the mutation runs were each shown red against the mutant they answer, by `agentic mutate` with that mutant alone (below).

### Mutation runs

Each run is `agentic mutate <file> --cwd apps/desktop --tests "node scripts/test-in-electron.mjs <files>" --replace <old> <new> ...`, after the commit named.

| File, at | Cases | Mutants | Red | Survived, and what answered it |
|---|---|---|---|---|
| `worktree-ports.ts`, `87eb4fd3` | `worktree-ports.test.ts` | 16 | 13 | 3: `EACCES` read as refused, removed in `658a630c`; the pool's last block (`<=` to `<`) and the last port `noBlockSaid` names, each given a case in `658a630c`, which the same mutants then turned red |
| `hooks.ts`, `658a630c` | `hooks.test.ts` | 3 | 3 | none |
| `repositories.ts`, `658a630c` | `repositories.test.ts`, `repositories-file.test.ts` | 6 | 5 | 1: `setWorkItem` dropping the block at a change of another field, given a case in `615ebe3d`, which the mutant then turned red |
| `daemon-creation.ts`, with the case of `615ebe3d` in the tree | `daemon-creation-ports.test.ts`, `daemon-creation-issues.test.ts`, `daemon-work-items-archive.test.ts`, the ports' cases | 12 | 12 | none; the two mutants of the start's stop after a full pool were red only once the case "gives no work item a block at the daemon's start where every block has a port in use" stood |
| `daemon.ts`, same | `daemon-creation-ports.test.ts`, `daemon-panes-setup.test.ts`, the ports' cases | 1 | 1 | none |
| `daemon-panes.ts`, same | the same | 3 | 2 | 1: the default setup command, which no case had run, given the case "runs the setup's command with the work item's block where the daemon's options name no setup command" in `615ebe3d`, which the mutant then turned red |

### The runs of the phase boundary

- `node scripts/tests-reading.mjs` over the 18 paths the phase changed named 174 test files: 145 of the layers `logic`, `process` and `pty`, and 29 of the layer `app`. The 145 ran in one run of `node scripts/test-in-electron.mjs <files>` at the tree of `87eb4fd3` before its commit: 140 files passed and 3 failed in 8 cases, each a whole-object comparison that did not yet name `ports`. After the fixes those three files, `daemon-creation.test.ts`, `daemon-inbox.test.ts` and `daemon-repositories.test.ts`, passed 74 of 74 cases. The four files the later commits changed passed 64 of 64 cases at `615ebe3d`.
- `pnpm run typecheck` exited 0 at `615ebe3d`.
- `OWLERY_BACKGROUND=1 pnpm run test:app` passed 28 files and skipped 3, 286 cases, at the tree of `87eb4fd3`. The commits after it changed one line of `src/`, the `EACCES` branch of `worktree-ports.ts#listenRefused`, and the run on the real path below ran on a build of `615ebe3d`.
- The screenshot run is selected by the change to `apps/desktop/src/shared/protocol-work-item.ts` (`Check inputs` in `agentory/config.json`). This phase's *Verified by* cell does not name it, and phase 2's cell does, where the view first draws the block. It was not run in this phase.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` names `apps/desktop/src/daemon/daemon.ts`: 886 lines, past the guide of 800, and 880 at the merge base. The six lines are the start's call in `listen`. The proofer judges whether the file still holds one subject.

### The run on the real path

The app was built with `pnpm run build` at `615ebe3d` and started by the script `test_tmp_realpath.sh` in the phase's scratch directory, as `OWLERY_BACKGROUND=1 OWLERY_WORKTREES=<scratch>/real/worktrees CLAUDE_CONFIG_DIR=<scratch>/real/claude ./node_modules/.bin/electron . --user-data-dir=<scratch>/real/user-data`. The repository was `git clone --no-local /Users/yc/Documents/GitHub/owlery`, at `3d6b5be`, with its `.worktreesetup` changed in that clone's checkout to `echo SETUP PORTS=$OWLERY_PORT/$OWLERY_PORT_COUNT/$PORT`, so the setup prints its block in place of running `pnpm install`, which phase 2's S15 runs. A script connected to the daemon the app started, as the window connects, created the work items with `createWorkItem`, typed `echo PANE=$OWLERY_PORT/$OWLERY_PORT_COUNT/$PORT` and Return in each work item's shell pane, and deleted the first work item with `readLoss` and `deleteWorkItem`. It printed:

```
created Ports first: work item 1, ports {"first":41000,"count":10}, ..., shell pane 2, setup pane 1
  setup pane 1 printed: SETUP PORTS=41000/10/41000
  shell pane 2 printed: PANE=41000/10/41000
created Ports second: work item 2, ports {"first":41010,"count":10}, ..., shell pane 4, setup pane 3
  setup pane 3 printed: SETUP PORTS=41010/10/41010
  shell pane 4 printed: PANE=41010/10/41010
deleted work item 1: done, worktree stands: false
created Ports third: work item 3, ports {"first":41000,"count":10}, ..., shell pane 6, setup pane 5
  setup pane 5 printed: SETUP PORTS=41000/10/41000
  shell pane 6 printed: PANE=41000/10/41000
S13 git status --porcelain --ignored in .../real/worktrees/owlery/ports-third:
(nothing)
```

The app and its daemon were sent `SIGTERM` and both ended, and no process named the run's folder after. The script's `find "$HOME" -maxdepth 2 -newer <marker> -not -path "$HOME/Library*"` listed `~/.zsh_history`, `~/.pyenv/shims`, `~/.cache`, `~/.cache/p10k-yc`, `~/.cache/p10k-dump-yc.zsh` and its compiled copy. Each is a file the person's own login shell writes as it starts in a pane or takes a typed line, and other sessions of this machine ran shells during the run too. None is a file of Owlery's, and no file named `.owlery` changed. So S13 holds for the worktree and for Owlery's own writes; the person's shell history gained the typed line.
