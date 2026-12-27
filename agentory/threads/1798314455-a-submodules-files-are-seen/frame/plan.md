# Implementation Plan: a submodule's files are seen

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The look runs git with a git directory Owlery makes for it, over a copy of the submodule's index and the submodule's own objects | A setting that decides how files compare is left out, so a clean file reads as changed | chosen: nothing of the submodule's configuration can run, by what is absent and not by a list of what is turned off (`frame/grounding.md` F5) |
| Of the submodule's own configuration the look takes only settings whose value is neither a command nor a path and that decide how git compares a file's bytes, name or mode, and the format of its objects. It takes the patterns of its `info/exclude` and `info/attributes` | A later git adds such a setting, and a clean file reads as changed until it is added | chosen: a wrong "changed" costs a look, and a wrong member of the other kind runs a program |
| The person's own configuration of git holds for the look, but for `core.fsmonitor`, which is off | A filter the person set up for every repository runs, as Git LFS's does | chosen: it is the person's program and not the submodule's, and without it each of its files reads as changed |
| A file whose filter the submodule's configuration alone names is said not to have been compared | A person with such a filter reads the sentence for a clean submodule | chosen over calling it changed, which can be false |
| The loss names each file inside a submodule in the lists that stand, and its commits after its path | A submodule with many changed files fills a list | chosen: the lists are cut and counted already, and a window of an earlier build shows them |
| The daemon gives git the force where the loss it has just read names nothing lost and a submodule's repository goes with the worktree | A file written after that read is lost (*Cases left out*) | chosen: git gives no other way (`frame/grounding.md` F1) |
| The daemon's one read of the paths no commit holds gives the files inside a submodule | A chain that went on in release 0.21.0 now stops where a build wrote into a submodule a file git does not ignore there | chosen, but for what `submodule.<name>.ignore` has git ignore where git's configuration of the repository holds it, and not where `.gitmodules` alone does, which a branch can write. The sentence names the file, says to commit it inside the submodule, and for a new file gives the command that sets this. Otherwise a gate's record vouches for files no commit holds |
| The archive's own read of the worktree keeps git's option and the read of planted repositories before it | It runs what a person's own submodule names, as today | chosen: it refuses each such worktree, so another way would change nothing a person sees |
| Which settings the look copies beyond those of L3 | A clean file reads as changed under a setting nobody copied | left to the build: the proofer stands on the list, in `trail/phases/phase-1.md` under `## What this phase found` |
| How the look finds a submodule's git directory, how many it reads at once, and what it does with what stands in the place of a file | A slow read | left to the build: no person and no program reads it, and L5 and L6 hold what comes of it |
| The full text of the sentences L4, L5, W3, W5 and W6 describe, and of the archive's | None | left to the build: no program matches them, and the rows say what each states |
| Each further statement of R1 to R4 outside the policy root | A comment that says the old fact | left to the build: the proofer stands on what the build found, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A work item whose worktree holds a submodule is deleted from the window, and the dialog names the submodule's files and commits that go with it. Design *Scope* items 1 to 3 (L1 to L6, D1 to D7), H1, H2, R1, R3, R4, and the first two rows of `## Rule changes` with the delete dialog's. The look's rule says in this phase that the loss uses it, and that the window's reads still name only a moved commit | In `apps/desktop`, the files of the layers `logic`, `process` and `daemon` that `node scripts/tests-reading.mjs` prints for the change, by `node scripts/test-in-electron.mjs`, and the layer `app` by `OWLERY_BACKGROUND=1 pnpm run test:app`. **Real path:** a case of the layer `app` starts the built app over a real repository, initializes a submodule in a work item's worktree with git, and presses Delete: with the submodule clean, the dialog names it, asks no force, and the folder is gone after the press; with a file changed inside and `ignore = all`, the dialog names the file and the button waits for "Force delete" | 83d61a945 |
| 2 | H1 | The Changes tab names a submodule whose files alone changed, with those files, or says that Owlery did not look inside. Design *Scope* item 4 (W1 to W6), H3, H4, the part of R2 the tab reads, and the Changes tab's and the screenshots' rows of `## Rule changes`. It takes the shots of that tab and of phase 1's dialog | As phase 1's suites, and `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots`. **Real path:** a case of the layer `app` changes a file inside a submodule whose configuration names a marker program, opens "Not staged" and reads the submodule's place with the file in it, and the marker did not run | c6ce89b57 |
| 3 | H1 | The Files tab marks the same submodule, and the chain takes a changed file inside a submodule for a change no commit holds. Design *Scope* items 5 and 6 (W7, C1, C2), H5, the rest of R2, the `## Removes` row, the Files tab's row of `## Rule changes`, and the last sentence the look's rule owes. It draws `user-flow.md` | As phase 1's suites. **Real path:** phase 2's case of the layer `app` opens the Files tab too and reads the submodule's mark; and a case runs the chain command's `start` over real git in a worktree whose submodule holds a changed file, and it refuses and names the file | b8bd0fcdb |

No phase gives a run to the orchestrator: none spawns an agent or needs a platform the build's machine lacks.

Phase 1 stands by itself and can merge alone, as #2019. Phases 2 and 3 are #2066, and either can follow it without the other.

## Overlap with the release

Read on 2026-12-27 in the items' worktrees, committed or not.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #583, #2065 (item 10), no frame yet | Each `git log` the daemon parses, those of `apps/desktop/src/daemon/worktree-loss.ts` and `commit-reads.ts` among them, and maybe the one place the daemon's git starts, beside `submodule-pointers.ts`. The look reads commits with `rev-list`, which prints no signature (`frame/grounding.md` F8) | either | Different lines. The later one merges the base and reads its own rule over the other's new starts of git |
| #2013 (item 5) | `apps/desktop/src/shared/protocol-work-item.ts`, another type, and `daemon-work-items.ts`, another method | either | Each adds an optional field, and git merges them |
| #2054, #2055, #2050 (item 7) | A start of the chain is refused over a record no commit holds there, and over a file outside the work item's directory, which phase 3 widens by the files inside a submodule | either | It judges the records' paths alone, and phase 3 changes the other ones |
| #1937 (item 12) | `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/daemon/daemon-work-items.ts`, in other types and methods | either | Git merges them |
| #2016 (1), #2017 (2), #1744 (3), #2021 (4), #2044 (6), #2015 (8) | `docs/architecture.md`, in other rules | either | No sentence in common |

#2011 (11), whose frame held one file, and #2036 (13) meet no file or rule of this work in what stood of their frames.

## Operational impact

No migration, no dependency and no environment variable. A chain in a worktree whose submodule holds changed or new files that git does not ignore there stops and names one, where release 0.21.0 went on. So does one in a repository whose `.gitmodules` alone sets `ignore` for the submodule, which went on in every release; `git config submodule.<name>.ignore untracked`, run once in the repository, has it go on past the files git does not track there. The optional fields H2 to H6 are read as absent from a daemon of an earlier build. The work carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | "`skills/implement/frame-reading.md` *The frame is read against the issue at the spawn*" |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. Owlery did not name a file changed inside a submodule, and a work item whose worktree held a submodule made ready could not be deleted where nothing in it would be lost | both issues name a defect a person meets, and no new act is offered | `docs/roadmap.md` *Releases and the tracker* |
