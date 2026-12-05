# Phase 4: 1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work

## What this phase found

### The frame, judged before the build

The frame at `28c50a38` held for phase 4. Row 4 of `frame/plan.md` *Phases* delivers *Scope* item 13 of `frame/design.md` on H6, which is #59's H2 and H3. The branch took #59 through the merge `35791388` of the release branch. #59's H3, in `agentory/threads/1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own/frame/design.md` as this branch holds it, says: "A work item whose worktree's folder an archive removes frees its block with it, and a restore that makes the folder again takes a block by *Scope* item 1 before the setup begins; it may be another block than the one held before". #59's code matches that handover:
- `apps/desktop/src/daemon/worktree-ports.ts#chooseBlock` chooses a block against every block the store's work items hold.
- `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.startSetup` reads the work item's `ports` from the store when the pane starts.
- `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.portsAtStart` gives a block, before the daemon listens, to each stored work item that holds none.

So the build follows *Scope* item 13 as written.

### What was built

- **An archive that removes the folder frees the block.** `ArchiveSubject.removing` in `apps/desktop/src/daemon/daemon-archive.ts` sets the work item's `ports` to null once git has removed the folder.
  - The same holds where git removed only part of the folder. There the work item is archived with its folder removed, so its block is freed in the same write.
  - Where git removed nothing, the work item stays as it was and keeps its block.
  - An archive that keeps the folder frees nothing, as #59's *Scope* item 2 states.
- **The restore of a removed folder takes a block before the setup.** `ArchiveSubject.restoreRemoved` chooses the block with `chooseBlock` after the store has put the worktree back. It writes the block together with the end of the archive, then starts the setup pane, which reads the block from the store.
  - The restore runs in the queue of changes, the same queue a creation's choice of a block runs in, so no two choices run at once.
- **The daemon's start gives no block to a work item whose folder an archive removed.**
  - `ArchiveSubject.recovered` is the promise of the start's read of the stores, `recover`.
  - `Daemon.listen` in `apps/desktop/src/daemon/daemon.ts` awaits it before `portsAtStart`.
  - `portsAtStart` passes over each work item for which `CreationUses.folderRemoved` holds. The root wires `folderRemoved` to `ArchiveSubject.folderRemovedOf`.
  - Before this phase, the read of the stores could end before or after the answer to the first hello. Now the daemon listens only once the read has ended. The two cases of `apps/desktop/test/daemon-archive.test.ts` that used to wait for that read in the client's messages now read it from the answer to the hello.

### Gaps of the frame filled

Each is a choice a reader breaks on that the frame neither decides nor leaves. The framer reads each one through the orchestrator.

- **A block a daemon of an earlier build gave such a work item is taken back at the start.** A daemon of #59's build reads no store, so at its start it gives a block to a work item whose folder an archive removed. `recover` sets that work item's `ports` to null as it reads the store the work item owns, so the row *Ports across an archive* ("after the daemon starts again it still holds none") holds after such a daemon ran too.
- **A restore that runs no setup takes a block too.** *Scope* item 13 ties the block to the setup ("before its setup begins"). The panes the person opens after a restore receive the block the same way a setup pane does. So the block is taken wherever the restore makes the folder again, whether or not a command runs.
- **A restore with no free block restores with none.** The daemon's log names the work item with `worktree-ports.ts#noBlockSaid`, the sentence a creation with no free block logs, and the next start gives it a block where one is free.

### What the frame's policy text does not yet say

These are for the framer, through the orchestrator, and are not written here: neither file is one this phase writes.
- **#59's rule sentence.** #59's `## Rule changes` adds to `docs/architecture.md` *State lives in three places* the sentence "Each work item holds ten consecutive ports of its own, which the daemon chooses, keeps with the work item and frees when the work item leaves its store." Once the settle writes it, it states the block's end without the archive that removes the folder. `frame/design.md` of this work item holds no rule change that amends it.
- **#59's changelog fragment.** `agentory/threads/1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own/changelog.md` says "An archive keeps it." This work item's `changelog.md` states the archive that frees the block. The release note will carry both fragments.

### The call of `planWorktree` in the repositories' merge check

`apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.mergeBase` calls `planWorktree` with no `taken`.
- The function reads only four fields of the plan: `defaultBase`, `remoteBases`, `localBases` and `defaultBranch`. None of them depends on the folder the plan names, so a folder a store holds changes nothing it decides (`read`).
- Phase 4 needs nothing of it and leaves it as it stands.

### Seen red, and the mutants

Every run was in `apps/desktop` under `caffeinate -s -i`, through `node scripts/test-in-electron.mjs` (`executed`).

- **Red before the code.** Two new cases of `apps/desktop/test/daemon-archive.test.ts`, *the ports a work item holds across an archive*, failed before the code changed. So did the case *leaves a work item as it was, its block held, ...*, which now names the block at each step.
  - In each of them, the archived work item held `{ first: 41000, count: 10 }` where null was expected.
  - The start case also found no `folderRemoved` in the answer to the hello.
- **`agentic mutate` runs.** Each run used `--tests "node scripts/test-in-electron.mjs test/daemon-archive.test.ts --bail=1"`. Each file's hash after its run was the hash noted before it.
  - **`daemon-archive.ts`, 5 mutants, 5 red.** The mutants dropped, in turn: the free after the removal, the free where git removed part of the folder, the block the restore takes, the start's condition on a held block, and the start's write of null.
  - **`daemon-creation.ts`, 1 mutant, red.** It removed `portsAtStart`'s pass over a work item whose folder was removed.
  - **`daemon.ts`, 1 mutant, red.** It removed the wait on `recovered`.

### The runs of the phase

Each run was in `apps/desktop` under `caffeinate -s -i` (`executed`).

- **The listed test files.** `node apps/desktop/scripts/tests-reading.mjs` over the paths of `git diff --name-only 28c50a38 HEAD` at `d84d1ae6` named 132 test files, 14 of them of the layer `app`. `node scripts/test-in-electron.mjs` over the other 118 exited 0: 116 files passed, and 2 skipped their cases, as each does without a variable of its own.
- **The typecheck.** `pnpm run typecheck` exited 0 at `d84d1ae6`.
- **The built-app files.** `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0 at `d84d1ae6`: 29 files passed and 3 skipped their cases. The 14 built-app files the listing names are among them.
- **No screenshot run.** The phase changes what the window draws in no file. Its one path under `apps/desktop/src/shared/` is a comment of `protocol-work-item.ts`.
- **The promises the *Verified by* cell gives a run on the real path.** The two cases of *the ports a work item holds across an archive* in `apps/desktop/test/daemon-archive.test.ts` hold the row *Ports across an archive* of `frame/design.md`, with Done when 4 of #60 and the setup again with its ports. Each starts the daemon over a run folder with a real git repository.
  - **The first case:**
    - It creates a work item, which takes the first block.
    - It archives that work item with `removeFolder` and finds its block freed, which a second creation then takes.
    - It restores the first work item with the command shown and finds the second block held. The setup pane printed `ports=41010/10/41010` from `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT` in its environment.
    - It archives the second work item with its folder kept and finds its block held.
  - **The second case:**
    - It archives a work item with `removeFolder` and starts the daemon again over the same run folder, where the work item holds no block.
    - It then writes that work item a block in `repositories.json`, as a daemon of #59's build would give it at its start, and starts the daemon again, where the work item holds no block either.
