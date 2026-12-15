# Phase 3: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

## What this phase found

**The frame holds for this phase, as its correction rows correct it, with the departures and gaps below.** Five correction rows stood in `frame/plan.md` *Judgments of the run* at the spawn. Two bear on this phase. The row on phase 3's *Verified by* cell had this phase's run make a clone of its own. The row on *Scope* item 3 names the keeper's three modules, which the take reads. `agentory/follow-up.md` does not stand in the tree, so no item waited on this work.

**How the take reaches the creation.** *Scope* item 5 has the creation take the ready worktree "through the keeper, from `apps/desktop/src/daemon/daemon-creation.ts`". The creation hands `worktrees.ts#createWorktree` a `take` callback. `createWorktree` calls it only where no branch is picked, after the base's fetch, with the base's commit and the folder it named. So the folder's name, the base and the fetch stay in the one function that chooses them for every creation, and a take moves the ready worktree to the folder a fresh creation would make. The hand-over passes no callback, so it takes none. The callback calls `ready-worktree.ts#ReadyKeeper.take`. Judged against `docs/architecture.md` *Overall layout*, which gives each subject one module.

**The take waits for no step of the keeper's.** Phase 2's record says the take runs inside the daemon's queue of changes, and that the keeper's chain waits for that queue. `ReadyKeeper.take` reads the main checkout's files first (`ready-made-from.ts#filesNow`). It then runs every check and the claim with no `await` between them. A step that removes the ready worktree sets `worktree` to null, and the ready worktree it makes next holds no setup until its command has run, so the check of the setup's end sees either. A move that git refuses removes the ready worktree with `removeWorktree`, inside the queue the creation holds. `removeReady` would wait for that queue and never run. Grounds: phase 2's decision on the queue of changes, and the row *No take* of `frame/design.md`.

**Gap filled: what the take compares.** The row *A take* of `frame/design.md` names the base's commit after the fetch, the shown command, and the included paths and both setup files as H5 records them. The take compares exactly these. It does not compare the base's name. So a creation whose form named another base at the same commit takes the ready worktree, which then holds the same tree. The row *The commit* of `frame/plan.md` *Alternatives considered* says that a base the person chose takes none. That holds wherever that base stands at another commit. The take does not read the keeper's `state` either. A standing ready worktree's setup ended `succeeded` exactly where the state reads `ready`, so a check of the state decided nothing the check of the setup did not, and `0d2621881` removed it. The reader is the proofer of round 1.

**Choice taken from a `left to the build` row: the spelling of the take in `ready-worktrees.json`.** The row is the second `left to the build` row of `frame/plan.md` *Alternatives considered*. H5 has the file hold "during a take, the folder it is moved to". Each entry gains `taking`, which is null or `{ from, to }`: the ready worktree's folder and the folder the creation moves it to. The take writes it as it claims the ready worktree. The creation calls the taken worktree's `done` once it has stored its work item or failed, and `done` sets `taking` to null again. The keeper's start reads it. It removes the `to` folder where no work item holds it. It also removes the `from` folder, which a take cut between its `git worktree unlock` and its `git worktree move` leaves unlocked and unnamed by any other field. H1's order, unlock and then move, is kept. An entry with no `taking` does not read, which is keeping off for its repository. No build before this one wrote the file. Grounds: H1, H5 and the row *The daemon stops while a ready worktree is set up* of `frame/design.md`.

**Gap filled: the block of a ready worktree that holds none.** H7 has the work item hold the ready worktree's block. Where no block was free when the ready worktree was made, it holds none. The work item then holds the block the creation chose before it asked for the take. Its setup ran with no ports, so nothing the setup wrote names one. The reader is the proofer of round 1.

**Departure from phase 2's code: the keeper chooses a ready worktree's block inside the queue of changes.** Phase 2's `ReadyKeeper.make` chose the block before it queued the worktree's add. A creation chooses its block inside the queue, and it read the ready worktree's block only once the add had stored it. So the two could choose one block. A take makes that likely. The fetch the creation runs refreshes the keeper, the refresh finds the ready worktree claimed and makes another, and the work item holding the taken block is stored only later in the creation. The choice now runs in the same queue step as the add. The case of `ready-worktree.test.ts` that opens "chooses a ready worktree's block in the queue of changes" holds it. Judged against H7 of `frame/design.md` and the comment of `daemon-creation.ts#CreationSubject.portsFor`, which chooses inside the queue "so no other choice runs meanwhile".

**Decisions the next phase needs.**

- A work item that took the ready worktree carries `setup.takenReady: true` (H3). Its setup is the ready setup as it ended, with `paneId` null and `state` `succeeded`, and its `copied`, `command`, `exitCode`, `startedAt` and `endedAt` are the ready run's. `worktree-setup.ts#setupOf` and `isWorktreeSetup` carry the field, so `repositories.json` and the last look keep it. Phase 4's view fact reads it.
- The line shows no setup for such a work item because `renderer/view/line.ts#setupMark` gives no words for a `succeeded` setup. That code was read and not changed. No case of this phase draws a line. Phase 4's run on the real path reads the built app's view.
- After a take, the creation's `done` starts the keeper's refresh, which makes the next ready worktree. Until it is ready, the repository's `readyWorktree` reads `waiting` with no commit.

**Places that state what this phase changes.** These are the places of the fourth `left to the build` row of *Alternatives considered*. The protocol's comment on `createWorkItem` in `shared/protocol.ts` now says when the daemon takes the ready worktree. `WorktreeSetup`'s comment in `shared/protocol-work-item.ts` now says the command may have run ahead with no pane. One sentence of `docs/architecture.md` *State lives in three places* said that `.worktreesetup`'s command runs "in a pane of the work item's view". The take made that false, and no operation of `frame/design.md` `## Rule changes` carries it as a `from:`. It now ends "or with no pane where the work item takes a worktree its repository kept ready". Its twin in `docs/architecture.ko.md` *상태는 세 곳에 둡니다* says the same. `README.md` and `README.ko.md` *A work item's worktree: its setup and its ports* still say the command runs in a shell pane. They were left, because no window can turn keeping on before phase 4's switch, and phase 4 writes the paragraph *Scope* item 7 gives them. The rest of the operations of `## Rule changes` were not written, as the spawn asked.

**Cases seen red against the code before the phase**, each with `agentic red` in `apps/desktop`, over the seven source paths the phase changed: the three take cases of `daemon-ready-worktree.test.ts`, and the case of `ready-worktree.test.ts` that holds the block's choice in the queue. In the first two, the failing lines were the work item's `takenReady` and its ports. The third timed out waiting for the folder a person removed to leave git's listing. The fourth failed on the block, where the first start's `OWLERY_PORT` read 41000 and not 41010.

```
agentic red --from 80d6d0674 --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts -t 'gives a creation from the form the ready worktree'" src/daemon/daemon-creation.ts src/daemon/worktrees.ts src/daemon/ready-worktree.ts src/daemon/ready-made-from.ts src/daemon/ready-worktrees-file.ts src/daemon/worktree-setup.ts src/shared/protocol-work-item.ts
agentic red: red (exit 1 with the paths as 80d6d0674 holds them, exit 0 at HEAD 10a1bab24; 0 of 7 paths did not stand at 80d6d0674, and 0 files of HEAD's were taken out; 44.8s)
```

```
agentic red --from 80d6d0674 --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts -t 'gives the ready worktree to the first of two'" (the same seven paths)
agentic red: red (exit 1 with the paths as 80d6d0674 holds them, exit 0 at HEAD 10a1bab24; 0 of 7 paths did not stand at 80d6d0674, and 0 files of HEAD's were taken out; 37.1s)
```

```
agentic red --from 80d6d0674 --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts -t 'where git refuses the take'" (the same seven paths)
agentic red: red (exit 1 with the paths as 80d6d0674 holds them, exit 0 at HEAD 10a1bab24; 0 of 7 paths did not stand at 80d6d0674, and 0 files of HEAD's were taken out; 33.2s)
```

```
agentic red --from 80d6d0674 --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts -t 'in the queue of changes'" src/daemon/ready-worktree.ts src/daemon/ready-worktrees-file.ts src/daemon/ready-made-from.ts
agentic red: red (exit 1 with the paths as 80d6d0674 holds them, exit 0 at HEAD 0d2621881; 0 of 3 paths did not stand at 80d6d0674, and 0 files of HEAD's were taken out; 2.0s)
```

Two cases changed to keep showing what they showed. In `daemon-ready-worktree.test.ts`, the case that opens "is kept once a client turns keeping on" now creates its work item from a branch the person picked, since a creation with no branch would now take the ready worktree. The case that opens "makes the ready worktree again at a plan and after a creation" now asserts that its creation took none. That assertion passes against the code before the phase. Its guard is the take's comparison of what the ready worktree was made from, whose mutant 5 below it fails.

**Mutation claims.** The keeper's take and the start's arm of a take, `src/daemon/ready-worktree.ts`, in 22 mutants:

- each check of the take: the keeper's close, the files' read, the setup's end, what the worktree was made from and the shown command, as well as a repository with no keeping, which `daemon-creation-no-pane.test.ts` reaches
- the claim's three writes, and the three acts of `done`
- the unlock, the move, the removal after a refused move and its `done`
- the block given and the `takenReady` mark
- the start's arm of a take, the work item's hold of a folder, the `from` folder, and the start's clear of `taking`

Mutant 3, the check that the files' read gave a reading, survived. A read that failed gives null, and `sameMadeFrom` then compares the made-from record with no texts and no paths and refuses it. The guard stands for the type and decides nothing that `sameMadeFrom` does not. The checks `standing === null` and `made === null` were not broken: a setup that ended `succeeded` stands only on a ready worktree that stands and was made, so each stands for the type alone.

```
agentic mutate src/daemon/ready-worktree.ts --replace ... (22 pairs) --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/daemon-ready-worktree.test.ts test/daemon-creation-no-pane.test.ts --bail=1" --timeout 300 --out <scratch>/mut-take
agentic mutate: 22 mutants, 21 red, 1 SURVIVED, 0 with no verdict (134.8s)
```

The take's refusal of a read that throws, through the case of an index git cannot read:

```
agentic mutate src/daemon/ready-worktree.ts --replace 'await filesNow(repo).catch(() => null);' 'await filesNow(repo);' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts --bail=1" --timeout 300 --out <scratch>/mut-catch
red: the cases failed against the mutation (exit 1) (6.7s)
```

**The seams the change touches.** Each was broken against the cases that read it:

- the call of `filesNow` that `madeFromNow` makes, which the split of `ready-made-from.ts` wires in, against `ready-worktree.test.ts`
- `takenReady` in `setupOf` and in `isWorktreeSetup`, against the case of `daemon-ready-worktree.test.ts` whose next daemon reads it from `repositories.json`
- `taking` in `isKeeping` and in the file's write, against `ready-worktree-decisions.test.ts`
- the callback in `createWorktree`, asked and read, against `daemon-ready-worktree.test.ts`
- the creation's block, its setup, its call of `done` and the command it passes to the take, against `daemon-ready-worktree.test.ts`

```
agentic mutate src/daemon/ready-made-from.ts --replace 'filesNow(repo)]);' 'Promise.resolve({ include: null, setup: null, paths: {} })]);' --tests "node scripts/test-in-electron.mjs test/ready-worktree.test.ts --bail=1" --timeout 300 --out <scratch>/mut-made
red: the cases failed against the mutation (exit 1) (4.7s)
agentic mutate src/daemon/worktree-setup.ts --replace ... (2 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts --bail=1" --timeout 300 --out <scratch>/mut-setup
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.8s)
agentic mutate src/daemon/ready-worktrees-file.ts --replace ... (2 pairs) --tests "node scripts/test-in-electron.mjs test/ready-worktree-decisions.test.ts --bail=1" --timeout 300 --out <scratch>/mut-file
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.2s)
agentic mutate src/daemon/worktrees.ts --replace ... (2 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts --bail=1" --timeout 300 --out <scratch>/mut-worktrees
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.1s)
agentic mutate src/daemon/daemon-creation.ts --replace ... (4 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts --bail=1" --timeout 300 --out <scratch>/mut-creation
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (17.0s)
```

The move of the block's choice into the queue was not broken with `agentic mutate`, since a replacement cannot move a line out of a closure. The `agentic red` run above stands for it. `<scratch>` is the crafter's scratch folder of this phase.

**The runs of the phase boundary**, in `apps/desktop`, at `44bb55f74`. They ran over the files that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed since `80d6d0674`: 294 files, of which 52 are of the layer `app`.

- `pnpm run typecheck` exited 0.
- The 242 files of the layers before the built app: `node scripts/test-in-electron.mjs <the 242 files>` printed `Test Files  240 passed | 2 skipped (242)`. The tree-wide files `file-sizes.test.ts` and `citations.test.ts` are among them.
- The 52 files of the layer `app`, since the phase changes what the built app is built from: `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  45 passed | 7 skipped (52)`.
- The new cases of the layers `process` and `daemon`, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/daemon-ready-worktree.test.ts` printed `Tests  29 passed (29)`.
- `node scripts/documents-check.mjs` at the repository's top, for the two documents the phase changed, printed `The documents' leg passed: 8 documents, each with its Korean twin.`

The repository declares no `Fast checks` key, so no such run was taken.

**The run on the real path**, for the rows *A take*, *No take*, *After a take* and *A moved install runs*, at `44bb55f74`. `node build.mjs` built the bundle. The daemon was `dist/daemon.js` under Electron as Node, with its own run folder and worktrees' folder in `<scratch>`. A driver in `<scratch>` spoke to it over its WebSocket. The repository was a `git clone --no-local` of this branch with its remote removed, registered with `addRepository`. Its `.worktreesetup` held `pnpm install`, and keeping was turned on with `setRepository`'s `keepReady` naming that command. Each creation was sent as `renderer/form.ts#createWorkItem` sends one: a `planWorkItem` first, then a `createWorkItem` with the plan's default base and setup command and a pane of the kind `shell`. The window's form itself was not driven, so the form's sending of a creation that takes the ready worktree is `unverified` here, and the crafter's hand-back names it for the orchestrator. The run printed:

- **Ready.** The states read `waiting`, `setting up`, `waiting`, `setting up` and `ready` at `44bb55f74`, 7.8 s after the turn-on, and git listed the ready worktree detached at that commit, `locked owlery ready worktree`.
- **A take.** The daemon answered the creation in 202 ms. The work item's folder was the one the plan named, its base commit `44bb55f74`, its block 41000. Its setup read `"command":"pnpm install\n","paneId":null,"state":"succeeded","exitCode":0,"takenReady":true`. The answer's pane was the `shell` pane the creation asked for, and the lists named no other pane of the work item. The ready worktree's folder no longer stood, and git listed the work item's folder detached with no lock.
- **A moved install runs.** In the work item's folder, `pnpm --filter @owlery/desktop run typecheck` exited 0 in 10.00 s. The launcher's check of the installed Electron, `apps/desktop/scripts/installed-electron.mjs#electronProblem` called as `apps/desktop/scripts/test-in-electron.mjs` calls it, printed `problem: null`, with the Electron package resolved inside the work item's folder.
- **After a take.** A new ready worktree, `.owlery-ready-3e8749`, read `ready` at `44bb55f74`, and the file's `taking` read null.
- **No take.** After an empty commit on the clone's base, the next creation was answered in 1,009 ms. Its worktree stood at the new commit in the folder the plan named, with the block 41010. Its setup ran in pane 2, `running` at the answer, and ended `succeeded` with exit code 0. Its setup carried no `takenReady`. The keeper then made the ready worktree again at the new commit.

The new ready worktree after the take began its `pnpm install` at once, while the driver ran the checks, and the driver took the machine's install lock only after them. So that install ran outside the lock. The daemon was stopped by its pid with `SIGTERM`, and its log said it stopped with two panes alive. Each worktree of the clone was removed with `git worktree remove --force --force`, and the clone and its worktrees' folder were deleted, as the spawn asked.
