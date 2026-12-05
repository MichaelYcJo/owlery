# Implementation Plan: a new worktree runs no setup script and has no ports of its own (#59)

## Technical context

The tree as read at `e430dff0`.

The work builds on these files, each as `frame/design.md` *Grounding* shows it:

- `apps/desktop/src/daemon/worktree-setup.ts` and `apps/desktop/src/daemon/hooks.ts`: the setup #97 built and the environment of each pane (G1, G3).
- `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/daemon/daemon-creation.ts`, `apps/desktop/src/daemon/daemon-work-items.ts` and `apps/desktop/src/daemon/daemon-repositories.ts`: where a pane, a setup and a creation start, and where a work item leaves the store (G3, G5).
- `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/shared/protocol-work-item.ts`: the stored work item and the one the protocol sends (G4).
- `apps/desktop/src/renderer/view/facts.ts`: the facts the work item's view draws, its "Setup" section among them.
- `README.md` and `README.ko.md`.

The new module is `apps/desktop/src/daemon/worktree-ports.ts` (`frame/design.md` *Scope* item 1). The sizes of the files the work grows stand in G9.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A block of ten consecutive ports for every work item, with nothing for the repository to configure | A repository whose stack needs more than ten ports has to share or pick its own past the block | chosen: no file to write and no grammar to learn, and Conductor gives the same ten (G12). The pool holds 700 blocks, and a block held by a work item that never starts a server costs nothing. A count a repository names can be added later without changing H1 (`frame/design.md` *Scope*, out of scope) |
| A repository names how many ports it needs, in a file of its own beside `.worktreesetup` | A file grammar and its refusals for a need no repository the framing read has | rejected |
| Ports for each declared service, as Paseo's `paseo.json` gives them | Owlery runs no service, so the declaration needs a launcher Owlery does not have, and a repository writes a schema of Owlery's | rejected |
| A port from a hash of the worktree's path, as Emdash gives it | Two paths with one hash get one block, and nothing checks; a second dev server fails with the port in use | rejected |
| No port given; the view lists the ports found listening, as Orca and Paradev do | Two servers that both default to 3000 still collide, and the person learns the port only after the server started | rejected; listing is *What the daemon could do beyond the issue* item 5 |
| Keep `.worktreesetup` as the one place a repository names its setup command | A repository that wants several steps names a script of its own in the file | chosen: the premise holds, since the file is read whole and run as one command line by the person's login shell (G1), so `./scripts/setup.sh` there runs a script. The ports need no place of their own |
| Replace `.worktreesetup` and `.worktreeinclude` with one file of scripts and ports, as `orca.yaml` holds them | Every repository that holds `.worktreesetup` today stops getting its setup until it moves to the new file, and #60's restore reads a format this work would have just changed | rejected |
| The pool from 41000 to 47999, each block's first port a multiple of ten | A program outside Owlery that serves in the pool is skipped by the probe, and one that starts later in a held block collides | chosen: below 49152, where the system gives ports to outgoing connections (G7); away from Owlery's suite turn at 27474 (G8), from Emdash's 50000 and up and from Paradev's own 48000 base (G12) |
| A pool inside the ephemeral range, from 49152 | The system hands a port of the block to an outgoing connection, and the work item's server finds it taken | rejected |
| A probe that listens on each of `127.0.0.1`, `::1`, `0.0.0.0` and `::` for each port of a block, when the block is chosen | A server bound to one other address of the machine, such as a LAN address, is not seen | chosen: G6 shows each held case refused by one of the four and missed by any one alone |
| A probe on `127.0.0.1` alone, as Paseo's allocator does | A server on `0.0.0.0` or `::` is missed (G6), and the block is given to a work item whose server then fails | rejected |
| No probe | A server left running from a deleted work item, or another daemon's, holds a block the pool gives again | rejected |
| Asking `lsof` which ports listen | It starts a process for each probe and reads its output by a grammar, where a listen answers in the daemon's own process | rejected |
| Set `PORT` beside `OWLERY_PORT` | A tool that reads `PORT` for another purpose takes the work item's port | chosen: a dev server that reads `PORT` takes the block with no change to the repository, and a person whose profile sets `PORT` keeps theirs (H1) |
| Set `OWLERY_PORT` and `OWLERY_PORT_COUNT` alone | Every dev server that reads `PORT` takes its default in each worktree, and two collide unless the repository is changed | rejected |
| Keep the block with the work item in the daemon's store | A daemon of an earlier build drops the field at its next write, and the next start gives a block again, perhaps another (S8) | chosen: the policy names the daemon as the home of what a setup gave (`frame/design.md` *Grounding*, `docs/architecture.md` *State lives in three places*) |
| Write the ports into the worktree's `.env`, as Paradev's own script does | Owlery writes a file in the person's tree and over a `.env` that `.worktreeinclude` copied | rejected |
| Free the block when the work item leaves the store | An archived work item holds a block while it is archived | chosen: an archive keeps the worktree (G5), and a person who takes the work item out of the archive finds its servers' ports where they were |
| Free the block at an archive | The archived worktree's server, if it still runs, holds ports the pool gives to another work item | rejected; #60 frees the block where its archive removes the folder (H3) |
| A held block is kept across the daemon's stops and not probed again | A program that took a held port while the daemon was stopped collides with the work item's server | chosen: a probe of a held block would refuse the work item's own server that outlived the daemon, and move the work item to another block under it |
| Probe each held block again at the daemon's start | The work item's own server is read as another program, and its block moves | rejected |
| The choice and the probe in a module of their own, `apps/desktop/src/daemon/worktree-ports.ts` | none found | chosen: `docs/architecture.md` *Overall layout*, the rule on a subject's module |
| The choice and the probe inside `apps/desktop/src/daemon/repositories.ts` or `apps/desktop/src/daemon/daemon-creation.ts` | A file that answers for the store or for a creation grows a second subject, and `repositories.ts` stands at 646 lines (G9) | rejected |
| The work item's role sessions and broad gate receive the block in this work | Their environments are built apart, in the adapter and the gate (`frame/design.md` *What the daemon could do beyond the issue* item 2), and issue #61, as it read on 2026-12-05, asks for sessions that resume by their id | rejected for this work; a follow-up issue |
| Give Conductor's `CONDUCTOR_PORT` as an alias, as Orca gives Conductor's path variables | Another product's name, kept in step with that product's schedule | rejected |
| How the daemon keeps two choices from taking one block, such as by choosing inside the queue of changes (G5) | | left to the build: S2 states the result, and no other program reads how it is held |
| How long each listen of the probe may take, and whether the four addresses of a port are tried at once | | left to the build: S3 states the result, and no other program or phase reads the timing |
| Where the daemon's start calls the choice for work items that hold none | | left to the build: S7 states the result, and the module rule of `docs/architecture.md` *Overall layout* holds wherever the call stands |
| The words of the view's line that names the block, and where in the view it stands | | left to the build: S12 states what it names, no program reads the words, and the screenshot run shows them to the proofer |
| How the runs on the real path drive the app: through the window's "New work item" form or through the protocol the window speaks | | left to the build: the inspector reads which was taken, with the commands and what each printed, in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1, 2, 3 and 5; H1 and H2. The view is untouched | In `apps/desktop`: `node scripts/test-in-electron.mjs <files>` for `test/worktree-ports.test.ts` and each file `node scripts/tests-reading.mjs <changed paths>` prints for the paths the phase changed; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the phase changes `apps/desktop/src/`. The run on the real path for *Done when* item 2: the built app started with `OWLERY_BACKGROUND=1` and a run folder under the scratch directory, a `git clone --no-local` of Owlery's repository added as a repository, two work items created one after the other, `echo $OWLERY_PORT $OWLERY_PORT_COUNT $PORT` in a shell pane of each printing two different blocks, the first deleted and a third created taking the freed block, and row S13 read in the third's worktree | built in `87eb4fd3`, `658a630c` and `615ebe3d`; `trail/phases/phase-1.md` |
| 2 | H2 | *Scope* items 4 and 6 | In `apps/desktop`: `node scripts/test-in-electron.mjs <files>` for each file `node scripts/tests-reading.mjs <changed paths>` prints, `test/view-facts.test.ts` among them, and the case of row S14; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end; the screenshot run, `pnpm --filter @owlery/desktop run screenshots`, since the phase changes `apps/desktop/src/renderer/` (`agentory/config.json` `Check inputs`). The run on the real path for *Done when* items 1, 3, 4, 5 and 6: row S15 in the same way as phase 1's run, then a work item of the clone whose `.worktreesetup` the run changes to exit with 3, read as "Setup failed" on its line and run again from its view; the README's case of row S14 holds item 6. *Scope* item 7 is first applied by a later act: before the merge, the review round reads `frame/design.md` `## Rule changes`; the act is the settle after the release that carries this work, and the party is the settling session | |

## Overlap with the release

The release's other items as the spawn named them on 2026-12-05, read on their branches after `git fetch --all --prune` that day: each held only its routing commit, and none had a frame (`frame/design.md` G13).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #863, the item that carries the version move | No file of this work. Both add a `changelog.md` in their own directories, and the release's version is the one #863 writes | #863 | The routing of this work item orders it after the item that carries the version move (`routing.md` *Why this way*), and neither reads what the other changes |
| #60 | Read from its issue's *Done when* on 2026-12-05, which asks for an archive that keeps a work item's files and a restore that runs the setup again: `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, where both would add fields of a work item; `apps/desktop/src/daemon/daemon-work-items.ts`, where the archive stands and this work's block is freed by a delete; `docs/architecture.md` *State lives in three places* and `docs/product.md` in `## Rule changes`. The restore reads H3 | #59 | The restore the issue asks for runs this work's setup again and gives the work item a block (H3), so it builds on the field and the variables this work lands. Merging #60 first would leave its restore with no block to take |
| #61 | Read from its issue's *Done when* on 2026-12-05, which asks to keep each terminal session's id with its work item and to resume it in a pane: `apps/desktop/src/daemon/hooks.ts`, where a Claude Code pane's command and environment are built and this work adds the variables; `apps/desktop/src/daemon/daemon-panes.ts`; `apps/desktop/src/daemon/repositories.ts` | #59 | A resumed pane is a pane of the work item, which H1 gives the block. Landing the variables first puts their integration into #61's rounds, which meet the same pane start anyway, and this diff is likely the smaller |
| #62 | `apps/desktop/src/renderer/view/`, where #62 adds the diff view and this work adds the line that names the block; both take the screenshot run | #59 | This work's change of the view is one line of facts, and #62's is a new view. The smaller change merges first, and #62 takes it in the screenshots it commits anyway |
| #63, #64, #65, #66 and #67 | None: each stands on #62's diff view, and none changes the setup, the ports, a pane's environment or the stored work item as their titles read on 2026-12-05 | none | They meet this work only through #62 |

## Operational impact

- `repositories.json` gains `ports` on each work item. A daemon of an earlier build reads the file and drops the field at its next write; this build's next start gives each work item a block again (`frame/design.md` S8). No migration runs.
- Every pane of a work item, and its setup, gains `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT` (H1). A person whose profile sets `PORT` keeps their own.
- No new dependency. This pull request carries no version move; the item that carries it is the one `routing.md` *Why this way* names.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-05 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame at `7bfb8c5d`, read against #59's *Done when*: items 1, 3 and 4 stand as #97 built them and phase 2's run takes them again; item 2 is *Scope* items 1 to 3, with the block freed when the worktree goes as H3 states for #60's archive; items 5 and 6 are row S15 and *Scope* item 6 | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
