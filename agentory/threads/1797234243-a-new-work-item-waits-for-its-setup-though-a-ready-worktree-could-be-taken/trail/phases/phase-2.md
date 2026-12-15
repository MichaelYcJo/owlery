# Phase 2: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

## What this phase found

**The frame holds for this phase, as its correction rows correct it, with the departures and gaps below.** The three correction rows of `frame/plan.md` *Judgments of the run* stood at the spawn. The row on H4 bears on this phase: two repositories' ready setups ask at `ready` and wait behind each other, and neither ends the other. `agentory/follow-up.md` does not stand in the tree, so no item waited on this work.

**The keeper stands in three modules, not one.** *Scope* item 3 names `apps/desktop/src/daemon/ready-worktree.ts`. That module holds the keeper (`ReadyKeeper`) and its decisions. `ready-made-from.ts` reads what a ready worktree is made from, and `ready-worktrees-file.ts` reads and writes the keeper's file (H5). The made-from read is what phase 3's take compares, and the file is read by the keeper alone. Each module holds one subject, and the keeper's module stays under the guide of `scripts/file-sizes.mjs`. Judged against `docs/architecture.md` *Overall layout*.

**Choice taken from a `left to the build` row: which lines leave `apps/desktop/src/daemon/daemon.ts`.** The row is the first `left to the build` row of `frame/plan.md` *Alternatives considered*. The doc comment of `turnGiver()` moved to `daemon-machine.ts#MachineSubject.turnGiver`, and the root's comment now cites it in one line. Nothing else moved, and the root builds and wires the keeper as it builds each subject. `daemon.ts` stands under the limit of 1,000 lines, and `apps/desktop/test/file-sizes.test.ts` passed in the boundary's run.

**Choice taken from a `left to the build` row: the spelling of `ready-worktrees.json`'s entries.** The file holds `{ "repositories": { <main checkout's folder>: <entry> } }`, written whole with mode 0600. Each entry holds `command`, `state`, `why`, `since`, `made`, `worktree` and `kilobytes`. `made` is `{ commit, include, setup, paths }`, where `include` and `setup` are the texts of the two setup files and `paths` maps each path the copy listed to a digest. `worktree` is `{ folder, ports, setup }`. A file that is absent, does not parse, or holds no map of repositories reads as keeping off everywhere, and an entry that does not read is keeping off for its repository. The keeper's start then removes each worktree locked with the reason `owlery ready worktree` that no entry names (H1). Grounds: H5.

**Gap filled: how H5's "kind, size and modification time" of each entry is kept.** H5 has the file hold, for each path the copy listed, the kind, size and modification time of the path and of every entry under it. The file keeps a SHA-256 digest of those lines for each path, not the lines themselves: one line `<path below>\t<kind>\t<size>\t<mtimeMs>` for each entry, read with `lstat`, so no link is followed, in the order of the entries' names. An entry that does not stand gives no line. A folder such as `node_modules` holds thousands of entries, and the file is written whole at each change of state. The digest changes wherever a line changes (`ready-made-from.ts#walkDigest`). The reader is the proofer of round 1, and phase 3, whose take compares the digests.

**Gap filled: the keeper re-lists the included paths at each refresh.** The paths of `made` are those `worktree-setup.ts#includedPaths` lists at the make. A refresh lists them again from the main checkout and compares both the listing and each digest. So a path the person adds to the ignored set later remakes the ready worktree too. `includedPaths` was cut from `copyIncluded`, which now calls it, so the copy and the keeper read one listing. Grounds: the row *Refresh* of `frame/design.md`, "an included path differs".

**Departure: the refresh "after a creation" comes from the fetch of the creation's base.** The row *Refresh* has the keeper read "after a fetch of its default base, after a creation in it". `worktree-bases.ts#BaseFetches` now tells a listener the repository of each fetch that ended, and the daemon refreshes the keeper there. Each creation and each hand-over fetches its base through `BaseFetches` (`worktrees.ts#createWorktree`). So a call of the keeper's refresh at the end of a creation refreshed it a second time. The mutation of that call survived, and `90dca9dd7` removed it from the creation and from the hand-over. A creation with no default base starts at the checkout's `HEAD`, fetches nothing and moves nothing the keeper reads. The refresh at a plan stays: a plan does not fetch, and its mutation was red. The reader is the proofer of round 1.

**Decisions the next phase needs.**

- The keeper's git steps run inside the daemon's queue of changes (`queueChange`). The steps of one repository also run one at a time in the keeper's own chain, behind a turn-off asked before them. Phase 3's take runs inside the queue of changes, as a creation does. So it reads the keeper's state at once, through a call that does not wait for the keeper's chain: a take that waits for that chain inside the queue waits on a step that waits for the queue. Grounds: `ready-worktree.ts#ReadyKeeper.step` and `removeReady`.
- `ReadyKeeper.readyPorts()` gives the blocks the ready worktrees hold. A creation's block (`daemon-creation.ts#CreationSubject.portsFor`) and a restore's block (`daemon-archive.ts`) stand apart from them (H7). The take hands the ready worktree's block to the work item.
- `ReadyKeeper.shown(repo)` gives H2's `readyWorktree` for a repository's lists. Its `commit` is null where no ready worktree stands. A failed setup removes the worktree first and then enters `failed`, so a failed state carries no commit.
- The keeper keeps a ready worktree's measured size after its removal. `daemon-machine.ts#MachineSubject.planDisk` reads the largest worktree of the repository, ready ones among them, so the disk's hold does not flip when the ready worktree is removed.
- H5's field for the folder a take moves the ready worktree to, and the start's removal of a folder a cut take had moved (row *The daemon stops while a ready worktree is set up*), are phase 3's. Phase 3 writes that field. The keeper's start covers the rest of that row: it removes a ready worktree its file names as being set up, and makes a new one.
- `ListedWorktree.lockReason` (`worktree-loss.ts`) carries the reason of a locked worktree, and `worktrees.ts#defaultStart` gives the commit a creation that names no base would start at, with no fetch.

**Places that state what this phase changes.** These are G16's places and the further places of the fourth `left to the build` row of *Alternatives considered*. The comments of `daemon-machine.ts#MachineSubject.machineNow`, `shared/machine.ts` and `shared/protocol-machine.ts` now count each ready worktree that stands. The comments of `worktree-ports.ts` now say a block stands apart from the ready worktrees' blocks. The titles G16 names in `daemon-machine.test.ts`, `machine.test.ts` and `view-form.test.ts` say "the worktrees that stand", which stays true, so they were left. One case stated the repository's fields: `daemon-creation-panes.test.ts` "carries only the fields the protocol names" failed in the boundary's run and now lists `readyWorktree` (`3d9a1c54c`). No sentence of `docs/` was edited. The sentences this phase makes false are the `from:` lines of `frame/design.md` `## Rule changes`: the cap on worktrees in *Memory design*, and the run folder's files in *State lives in three places*. The release's settle writes them.

**Cases seen red against the code before the change**, each with `agentic red` in `apps/desktop`: the freshness case of `worktree-bases.test.ts`, which now reads the fetches' listener, and the case of `daemon-repositories.test.ts` whose repository now carries `readyWorktree`:

```
agentic red --from c7c1a470c --tests "node scripts/test-in-electron.mjs test/worktree-bases.test.ts -t 'telling its listener'" src/daemon/worktree-bases.ts
agentic red: red (exit 1 with the paths as c7c1a470c holds them, exit 0 at HEAD 90dca9dd7; 0 of 1 paths did not stand at c7c1a470c, and 0 files of HEAD's were taken out; 2.1s)
```

```
agentic red --from c7c1a470c --tests "node scripts/test-in-electron.mjs test/daemon-repositories.test.ts -t 'lists an archived work item in'" src/daemon/daemon-repositories.ts
agentic red: red (exit 1 with the paths as c7c1a470c holds them, exit 0 at HEAD 90dca9dd7; 0 of 1 paths did not stand at c7c1a470c, and 0 files of HEAD's were taken out; 2.6s)
```

The cases of `ready-worktree.test.ts`, `ready-worktree-decisions.test.ts` and `daemon-ready-worktree.test.ts` test the three new modules, and each was seen red under the mutations below.

**Mutation claims.** The keeper's decisions in `src/daemon/ready-worktree.ts`: the read of the switch, the count and the disk of `heldBy`, the hold of each sentence, and the two failure sentences. Mutant 2 removed the check for a list. It survived because a list carries no `setupCommand` and is refused by the next check anyway, so `ef4a9fa78` removed the check from the module:

```
agentic mutate src/daemon/ready-worktree.ts --replace ... (12 pairs) --tests "node scripts/test-in-electron.mjs test/ready-worktree-decisions.test.ts --bail=1" --out <scratch>/mut-rw-logic
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (9.9s)
```

The made-from read, `src/daemon/ready-made-from.ts`: the `lstat`, the size and time of a line, the walk into a folder, each of the four fields of `sameMadeFrom`, and the order of the paths. Mutant 8 removed the line an absent entry wrote. It survived because the absent entry adds no line either way, so `229542d49` removed that line:

```
agentic mutate src/daemon/ready-made-from.ts --replace ... (8 pairs) --tests "node scripts/test-in-electron.mjs test/ready-worktree-decisions.test.ts --bail=1" --out <scratch>/mut-made-logic
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (7.0s)
```

The keeper's file, `src/daemon/ready-worktrees-file.ts`: the drop of an entry that does not read, its state, its `made`, its setup, and the check of the map of repositories. Mutant 5, that check removed, survived. `229542d49` added the file that holds `null` and the file whose `repositories` is `null` to the case of a file that does not read, and the same mutant then failed it:

```
agentic mutate src/daemon/ready-worktrees-file.ts --replace ... (5 pairs) --tests "node scripts/test-in-electron.mjs test/ready-worktree-decisions.test.ts --bail=1" --out <scratch>/mut-file-logic
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (4.7s)
agentic mutate src/daemon/ready-worktrees-file.ts --replace 'if (typeof repositories !== "object" || repositories === null || Array.isArray(repositories)) return kept;' '' --tests "node scripts/test-in-electron.mjs test/ready-worktree-decisions.test.ts --bail=1" --out <scratch>/mut-file-logic-2
red: the cases failed against the mutation (exit 1) (1.5s)
```

The keeper's acts in `src/daemon/ready-worktree.ts`:

- the commit and the ports it shows
- the refusal of a repository with no setup file
- the turn-on again after a failure
- each hold
- the skip of a refresh that finds nothing moved
- the read of whether the worktree stands
- the unlock and the lock
- the copy and its failure
- the setup with no command
- the state a run tells
- the size kept
- the start's removal of its own worktrees and of a dropped repository
- the turn-off's forgetting
- the block apart from the ready blocks
- the removal of a failed worktree

Mutants 4 and 9 survived. Mutant 4 dropped the turn-on again after a failure, and mutant 9 read a worktree as standing from the file alone. `0cd93e7e0` added the case of a failure turned on again, and the case of a folder removed by hand. The case file changed while the batch ran, so mutants 10 to 22 ran against the cases with those two added. Both survivors then failed the cases:

```
agentic mutate src/daemon/ready-worktree.ts --replace ... (22 pairs) --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts --bail=1" --timeout 900 --out <scratch>/mut-keeper
agentic mutate: 22 mutants, 20 red, 2 SURVIVED, 0 with no verdict (161.1s)
agentic mutate src/daemon/ready-worktree.ts --replace 'before.state === "failed" || ' '' --replace 'const stands = keeping.worktree !== null && (await this.listed(repo, keeping.worktree.folder));' 'const stands = keeping.worktree !== null;' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts --bail=1" --timeout 900 --out <scratch>/mut-keeper-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (65.9s)
```

**The seams the change touches.** Each was broken against the cases that read it:

- the copy's call of `includedPaths`, its failure and the listing's failure, against `worktree-setup.test.ts`
- the parse of the lock's reason, against `ready-worktree.test.ts`
- the rest against `daemon-ready-worktree.test.ts`: the fetches' listener; the restore's block and the creation's block apart from the ready blocks; the refreshes after a creation, a plan and a hand-over; the count of the ready worktrees that stand, the largest size, the size kept and the count told after a removal; the repository's `readyWorktree`, the turn-off at a repository's removal and the lists after a switch; the root's wiring of the listener and of the keeper's start; the read of the default base in `defaultStart`

```
agentic mutate src/daemon/worktree-setup.ts --replace ... (3 pairs) --tests "node scripts/test-in-electron.mjs test/worktree-setup.test.ts --bail=1" --timeout 600 --out <scratch>/mut-seam-setup
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.9s)
agentic mutate src/daemon/worktree-loss.ts --replace 'lockReason: value("locked")' 'lockReason: null' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts --bail=1" --timeout 600 --out <scratch>/mut-seam-loss
red: the cases failed against the mutation (exit 1) (6.0s)
agentic mutate src/daemon/worktree-bases.ts --replace 'this.options.fetched?.(repo);' '' --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts --bail=1" --timeout 900 --out <scratch>/mut-s-bases
red: the cases failed against the mutation (exit 1) (35.2s)
agentic mutate src/daemon/daemon-archive.ts --replace '...this.readyPorts()], this.options.ports)' '], this.options.ports)' (same --tests) --out <scratch>/mut-s-archive
red: the cases failed against the mutation (exit 1) (5.8s)
agentic mutate src/daemon/daemon-creation.ts --replace ... (4 pairs) (same --tests) --out <scratch>/mut-s-creation
agentic mutate: 4 mutants, 2 red, 2 SURVIVED, 0 with no verdict (62.8s)
agentic mutate src/daemon/daemon-machine.ts --replace ... (4 pairs) (same --tests) --out <scratch>/mut-s-machine
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (424.9s)
agentic mutate src/daemon/daemon-repositories.ts --replace ... (3 pairs) (same --tests) --out <scratch>/mut-s-repos
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (69.6s)
agentic mutate src/daemon/daemon.ts --replace ', fetched: (repo) => void this.ready.refresh(repo)' '' --replace '    void this.ready.start();' '' (same --tests) --out <scratch>/mut-s-daemon
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (67.8s)
```

The creation's survivors were its two refreshes, after a creation and after a hand-over, which the departure above removed. The machine's survivor was the count told after a ready worktree came or went. Its case did not read the machine after the removal, and `90dca9dd7` has it wait for the count of one worktree there. The survivor of `daemon-repositories.ts` was the lists sent after a switch, which the keeper's own change already sends, and `90dca9dd7` removed them. After `90dca9dd7`, the count told after a removal, and the read of the default base with `HEAD` in its place:

```
agentic mutate src/daemon/daemon-machine.ts --replace 'worktreesCounted(): void {\n    this.broadcastMachine();' 'worktreesCounted(): void {' --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts --bail=1" --timeout 900 --out <scratch>/mut-s-machine-2
red: the cases failed against the mutation (exit 1) (34.1s)
agentic mutate src/daemon/worktrees.ts --replace <the read of the default base> 'const start = "HEAD";' --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts --bail=1" --timeout 900 --out <scratch>/mut-s-start
red: the cases failed against the mutation (exit 1) (35.0s)
```

`<scratch>` is the crafter's scratch folder of this phase.

**The runs of the phase boundary**, in `apps/desktop`, at `90dca9dd7`. They ran over the files that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed since `c7c1a470c`: 341 files, of which 52 are of the layer `app`.

- `pnpm run typecheck` exited 0.
- The 289 files of the layers before the built app: `node scripts/test-in-electron.mjs <the 289 files>` printed `Test Files  1 failed | 286 passed | 2 skipped (289)`. The failed file was `daemon-creation-panes.test.ts`, at the case named above. After `3d9a1c54c`, `node scripts/test-in-electron.mjs test/daemon-creation-panes.test.ts` printed `Tests  7 passed (7)`. No other test file reads that file. The tree-wide files `file-sizes.test.ts` and `citations.test.ts` are among the 289.
- The 52 files of the layer `app`, since the phase changes what the built app is built from: `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  45 passed | 7 skipped (52)`.
- The new cases of the layers `process` and `daemon`, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/daemon-ready-worktree.test.ts` printed `Tests  20 passed (20)`.

The repository declares no `Fast checks` key, so no such run was taken.

**The run on the real path**, for the rows *A ready worktree is made*, *Refresh*, *Limits* and *A ready worktree no record names*, and for phase 1's row of `gaps.md` on the daemon bundled into `dist/`. It ran twice: at `229542d49`, and again at `3d9a1c54c`, after `90dca9dd7` changed the creation and the switch. Each run built the bundle with `node build.mjs`. The daemon was `dist/daemon.js` under Electron as Node, with its own run folder and worktrees' folder in `<scratch>`. A driver in `<scratch>` spoke to it over its WebSocket. The repository was a `git clone --no-local` of this branch with its remote removed, registered with `addRepository`. Its `.worktreesetup` held `pnpm install`, and keeping was turned on with `setRepository`'s `keepReady` naming that command. The driver took the machine's install lock around each install. The second run printed:

- **Made.** The states read `waiting`, `setting up`, `waiting`, `setting up` and `ready` at `3d9a1c54c`. The machine's queue showed `Ready worktree` running at `ready`. `git worktree list --porcelain` listed `<scratch>/rt2/worktrees/clone/.owlery-ready-82484d`, detached at that commit, `locked owlery ready worktree`. The machine counted 1 worktree standing. `heavy-runs.jsonl` held the run with the repository, exit 0, and its most memory. The first run read the measured size as 563,834,880 bytes. The second run's driver read the machine before the measure landed.
- **Refresh, and *Low priority* through the bundled daemon.** A commit on the clone's default base, then `planWorkItem`, removed the ready worktree and made `.owlery-ready-b1aec5` at the new commit. While its install ran, the driver asked a turn at `build` on the daemon's turn socket, and was told `waits`, `turn` and `ran`. `heavy-runs.jsonl` holds the ready run ended with no exit code, 58 ms after the ask, and the probe's start right after that end. The ready setup asked again at that end, started when the probe ended, and exited 0. The state ended `ready` at the new commit, and the old folder no longer stood.
- **A ready worktree no record names.** The daemon was stopped with `SIGTERM` by its pid, and `ready-worktrees.json` was deleted. The daemon started again showed `readyWorktree: null`. The locked worktree was unlocked within 0.6 s, and the next listing did not hold it.
- **Limits.** The repository held one work item, the cap on worktrees was set to 1, and keeping was turned on. The state read `held` with "A ready worktree would be worktree 2 of a cap of 1.". The machine read `standing: 1, set: 1`, and the listing held no ready worktree. The hold under the 10 GB kept free ran only in `ready-worktree.test.ts`, with a stand-in disk, since the volume held about 37 GB free.

Each daemon was stopped by its pid. The work item's worktree was removed with `git worktree remove`, and the clone and its worktrees' folder were deleted, as the spawn asked. So no repository of this run stands for phase 3's run on the real path, whose cell names "the repository of phase 2's run". Phase 3's run makes its own clone in the same way.

**A setup that does not end, through the bundled daemon.** This run used the bundle built at `90dca9dd7`, whose daemon code `3d9a1c54c` holds unchanged. The repository was a new one in `<scratch>` with one empty commit and a `.worktreesetup` of `sleep 2400`. Keeping was turned on with that command. The state read `setting up`, and 1,801 s after the turn-on it read `failed` with "The setup ran past 30 minutes, so the daemon ended it.". `heavy-runs.jsonl` holds the ready run started at the ask and ended 1,800.05 s later, with no exit code. The listing held no ready worktree after the failure. The run did not read whether the `sleep` process itself was gone, since no process list is read outside the code under test. Phase 1's case of the bound in `ready-setup-run-pty.test.ts` reads that. The daemon was stopped by its pid, and the repository and its worktrees' folder were deleted.

So phase 1's row of `gaps.md` *Not verified* is answered, for *Low priority* and for *A setup that does not end*, and this phase removed it.
