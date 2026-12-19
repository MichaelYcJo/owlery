# Implementation Plan: each gate runs with a temporary folder of its own (#604)

## Technical context

The tree as read at `8cf2f2bcc`.

- `apps/desktop/src/daemon/gate.ts` starts a check's command and today makes its notes folder. `frame/design.md` *Grounding*, the row on who runs a gate, shows both.
- `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts` are the two runners of a check, as the same row shows.
- `apps/desktop/src/daemon/pty.ts` gives the command the person's `TMPDIR` today. The row on what produces the symptom shows it.
- `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/vitest.config.mts` and `scripts/gate-course.mjs` hand `TMPDIR` on to the cases. The row on the programs a gate runs shows it.
- The comments that cite the notes folder's code are listed in the row on their citations.
- `scripts/file-sizes.mjs` bounds the files the phase grows, as the row on the bound on a file's size gives.
- `docs/architecture.md` *Code runs the order, the orchestrator judges* and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* hold the sentence `## Rule changes` changes.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The run's folder under `/tmp`, as `owlery-gate-` plus the characters `mkdtemp` adds, with `TMPDIR` its folder `tmp` by its real path (H1) | Where the person has set a `TMPDIR` shorter than 36 bytes, a path under the run's folder is longer than under theirs | chosen: the real path is 36 bytes against the 56 of the person's temporary folder on macOS (*Grounding*, macOS's limit on a socket's path). So no path a case or another repository's suite makes under it gets longer, and the prefix is one no other program writes |
| The run's folder under the daemon's own temporary folder, `os.tmpdir()`, as `owlery-gate-` plus six characters | The case of `apps/desktop/test/hooks.test.ts` that reaches its socket through `nc` by the full path reaches 106 bytes and fails; another repository's suite with a socket near the limit fails the same way | rejected |
| The run's folder under `os.tmpdir()` with a short name such as `og-` plus six characters | 6 bytes are left below `nc`'s limit for that case. A two-letter prefix cannot be told from another program's folder, which #603 and #615 have to do | rejected |
| `TMPDIR` set to the run's folder itself, with `notes.md` in it | A program that empties or lists its temporary folder meets the notes file Owlery reads, and #602 cannot tell what the programs left from what Owlery made | rejected |
| Keep today's notes folder and add a second folder for `TMPDIR` beside it | Each run makes two folders, and a killed run leaves two for #615 to find and remove | rejected: the premise that would keep the notes folder apart, that nothing else writes beside the notes file, holds as well for `notes.md` beside `tmp` in one folder |
| The folder made by the repository's own `scripts/gate.mjs` for its course | Only this repository's broad gate gets one, and no other check, no other repository's gate and no daemon knows the folder, which #602 and #603 stand on | rejected |
| A folder for each run of the suite, made by `apps/desktop/scripts/test-in-electron.mjs` | It holds this repository's suite alone and tells the daemon nothing. The issue asks for the gate's run | rejected for this issue; `frame/design.md` *What the daemon could do beyond the issue* item 1 keeps it |
| One folder for each work item, kept across its runs, so a tool's cache in it lasts | A leftover can no longer be tied to the run that left it, and the folder grows with each cut-short run | rejected |
| The folder removed with a synchronous remove, as the notes folder is today | A run stopped at its limit leaves the cases' repositories and app folders behind. A synchronous remove of them holds the daemon's event loop, which carries every pane's terminal, for as long as it takes | rejected |
| The folder removed asynchronously, awaited by the run before it returns (*Scope* item 3) | A large folder delays the run's return, not the daemon's other work | chosen |
| No removal at the run's end, with every folder left to #615 | One folder piles up for each run until the next start of the daemon | rejected |
| The run's folder in a module of its own, `apps/desktop/src/daemon/gate-folder.ts` (*Scope* item 1) | Seven comments and two imports cite the old place and move | chosen: the folder of a run is a subject of its own, apart from starting the process, and `docs/architecture.md` *Overall layout* places each subject in a module of its own |
| The folder added to `apps/desktop/src/daemon/gate.ts`, where the notes folder stands | `gate.ts` then answers for two subjects, the process and the run's folder | rejected |
| `TMP` and `TEMP` set beside `TMPDIR` | Node, `mktemp` and Python's `tempfile` read `TMPDIR` before both. Setting them would change what a program that reads only them gets, with no reader of this work asking for it | rejected |
| Whether the daemon's close waits for the removal of a running gate's folder | | left to the build: a removal the close cuts short leaves the folder with the name H1 states, which #615 removes, and no run reuses a folder, so no reader breaks either way |
| Whether the daemon makes the folder before it asks for its turn on the machine, as it makes the notes folder today, or once the turn has come | | left to the build: the folder of a run that waits holds nothing and no process, so #602 and #603, which read processes, read the same either way |
| How a case points the folder's parent of a daemon or a chain command it starts elsewhere than `/tmp` | | left to the build: H1 states the folder a person's daemon makes, and a case's folder is removed at its run's end as H2 states, so no reader outside the case reads it |
| Where a case stands that would carry `apps/desktop/test/chain-command-stages.test.ts` past 1,000 lines | | left to the build: the size check refuses the file past its limit, and no reader breaks on which file holds the case |
| A further place outside the policy root that cites the notes folder's code, beyond the seven lines the search of `frame/design.md` *Grounding* printed | | left to the build: the proofer reads each such place the build re-points, in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Each run of a check, in the daemon's chain and in a pane's chain command, gets a folder of its own under `/tmp`. Its programs make their temporary files in it, and the folder goes when the run ends. *Scope* items 1 to 6; H1, H2 and H3 | From `apps/desktop`: `pnpm run typecheck`, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` over the test files that `node scripts/tests-reading.mjs <paths>` lists for the phase's changed paths, which reach the layers `process` and `daemon`. From the repository's top: `node scripts/documents-check.mjs` for the two documents. The search `git grep -n -e 'gate\.ts#gateNotes' -e 'gate\.ts#GATE_NOTES_VARIABLE' -- . ':(exclude)agentory/threads/'`, run from the repository's top, prints no line. The run on the real path for S1 to S6 is the case that runs the chain command's `gate` subcommand in its own process (S2). It runs a real Node program as the check's command, starts no stand-in on the gate's path, reads the left child's arguments with the machine's `ps`, and stops the child by its pid. The build takes it, since it spawns no agent and needs no other platform | 7ddad6af8 |

The phase is one unit, and it does not split into parts that merge on their own.

## Overlap with the release

The other items of release 0.12.0 were read on 2026-12-19 by `git diff --stat origin/release/v0.12.0...origin/<branch>` and `gh issue view <N>`. #1587, #1609, #1605, #1607 and #1601 held only their `routing.md` then, and #239 held its frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1587, the daemon names a case that fails across gates | Its issue reads what the daemon's gates failed, which `apps/desktop/src/daemon/daemon-gate.ts` and the paragraph of `docs/architecture.md` *Code runs the order, the orchestrator judges* on the gate hold. It may change either, and it reads no run's folder | #604 | This change is small and stands first on the gate's track in `routing.md`. Where #1587 changes one of the same places, its build merges the release branch and keeps both, inside rounds it spends anyway |
| #1607, two builds of one worktree's `dist/` | Its *Done when* lets each build stand in a folder of its own. Where that folder stands under the temporary folder, a build in a daemon's gate makes it under the run's `TMPDIR` of H1, and the run's removal takes it | #604 | Neither changes a file the other changes, as read. A build in its own temporary folder works under either order, and its build reads `TMPDIR` as any program does |
| #239, a release's settle starts when its work has merged | Its frame cites `docs/architecture.md` *Code runs the order, the orchestrator judges*, the section `## Rule changes` changes, at another paragraph | #604 | #239 waits for #1609, and the later item merges the release branch and keeps both operations in the section |

#1609, #1605 and #1601 change the settle and the records dialog, and none of them meets this work.

## Operational impact

- Every check's command Owlery runs, in the daemon's chain and in a pane's chain command, now runs with `TMPDIR` set to a folder of its own under `/private/tmp`. A repository whose gate kept a cache in its temporary folder starts each run without it.
- The folders are named `owlery-gate-` plus the characters `mkdtemp` adds. Notes folders that older builds left under the person's temporary folder, named `owlery-gate-notes-`, stay until #615 removes them.
- No migration, no new dependency and no new setting.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` S6, "36 bytes, 20 bytes shorter", `frame/plan.md`'s chosen row, "36 bytes", and `frame/design.md` *Grounding*'s `<28 characters>` for a person's temporary folder. In their place: the run's `TMPDIR` reads 35 bytes, `/private/tmp/owlery-gate-XXXXXX/tmp`, 21 bytes shorter than the 56 of a person's temporary folder, whose varying component holds 30 characters. | Round 1's three nits: a `node -e` probe printed 35, and `gate-folder.test.ts:310` asserts 35. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| 2026-12-20 | Which prefix the pull request's title takes: `feat:`. | Each gate run now takes a temporary folder of its own, which the daemon and the chain command make and remove: a behaviour the gate did not have. | `docs/roadmap.md` *Releases and the tracker* |
