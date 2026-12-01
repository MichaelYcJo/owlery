# Phase 10: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held for these two files

At `6dc340d6`, the head this phase built on, `apps/desktop/test/daemon.test.ts` stood at 3,341 lines and `apps/desktop/test/daemon-word.test.ts` at 2,046, as `trail/phases/phase-9.md` gives them, and neither had changed since `ec3b0468` (`git diff --quiet ec3b0468 6dc340d6 -- apps/desktop/test` exited 0). The group "headless sessions" of `daemon.test.ts` stood at 1,461 lines (317 to 1777), past 1,000 by itself, as `frame/design.md` G6 says. Both files open with `// layer: pty`. No file of the tree lists either path but the `check:` lines of `docs/` and the dated files under `apps/desktop/measurements/`, which *Scope* leaves out (executed: `git grep -nE 'daemon(-word)?\.test\.ts' -- . ':!agentory/threads' ':!apps/desktop/measurements'`, which printed `check:` lines of `docs/architecture.md`, `docs/iadd.md`, `docs/product.md`, `docs/testing.md` and their Korean editions, and nothing else).

### Where each group stands

Each group moved whole, its cases in their base order. The files are named for the module of `apps/desktop/src/daemon/` their cases read, with a word for the group where the module has several files, under the `left to the build` rows of `frame/plan.md` *Alternatives considered* on the cut of a group and on the names.

| File | Lines | Groups | Module the cases read |
|---|---|---|---|
| `daemon.test.ts` | 601 | "the daemon's local server", "the agent's notice", "idle exit", "the daemon's log of how a daemon ended", "OutputBuffer", "discovery" | the root, the clients' connection, `stop-record.ts`, `buffer.ts`, `discovery.ts` |
| `daemon-panes-sessions.test.ts` | 247 | "sessions", "agent events" | `daemon-panes.ts` |
| `daemon-role-sessions.test.ts` | 416 | "headless sessions", its cases from the start of a session to the listing of its fields (base lines 380 to 772) | `daemon-role-sessions.ts` |
| `daemon-role-sessions-end.test.ts` | 372 | "headless sessions", its cases from the stop at the daemon's close to the bound on ended sessions (base lines 774 to 1125) | `daemon-role-sessions.ts` |
| `daemon-role-sessions-ledger.test.ts` | 239 | "headless sessions" > "the ledger" | `daemon-role-sessions.ts` |
| `daemon-reads-record-file.test.ts` | 70 | "headless sessions" > "the record a stage left" | `daemon-reads.ts`, where phase 9 put `readRecordFile` |
| `daemon-role-sessions-grants.test.ts` | 394 | "headless sessions" > "permission requests" | `daemon-role-sessions.ts` |
| `daemon-machine.test.ts` | 286 | "the caps on the machine", its cases from the reading to a daemon with no reader (base lines 2668 to 2922) | `daemon-machine.ts` |
| `daemon-machine-queue.test.ts` | 442 | "the caps on the machine", its cases from a session queued at the cap to the plan's disk (base lines 2924 to 3340) | `daemon-machine.ts` |
| `daemon-machine-awake.test.ts` | 331 | "keeping the Mac awake" | `daemon-machine.ts` |
| `daemon-word.test.ts` | 732 | "the commit of a person's word" | `daemon-word.ts` |
| `daemon-pull-request.test.ts` | 243 | "the watch of an open pull request" | `daemon-pull-request.ts` |
| `daemon-panes-claude.test.ts` | 624 | "a Claude Code pane and the owl chain" | `daemon-panes.ts` |
| `daemon-route-commit.test.ts` | 491 | "the commit of the person's change of the route in the work item's view" | `daemon-route.ts` |

A group cut over two or more files stands in each under its own `describe` with its title unchanged, so each case keeps its full name. That is "headless sessions" in the five files above that name it, and "the caps on the machine" in two.

Three judgments for the round, each against `frame/design.md` *Scope* item 7:

- **`daemon.test.ts` keeps the groups of the clients' connection.** Item 7 has each of the four paths hold "the cases of the subject its name says", and phase 9's record says the cases of the hello and the idle exit read `daemon-clients.ts`. The file's name says the daemon, and its groups of the hello, the agent's notice and the idle exit are the daemon's own server, read through the root's `listen` and `address` beside the connection. The output buffer, discovery and the log of a daemon's end read modules outside *Scope* item 3, which item 7 does not split along, so they stay at the path. A file `daemon-clients.test.ts` beside it would hold about 230 lines, and `daemon.test.ts` would keep about 400.
- **The names carry a word beyond the module.** Phase 11's crafter split `daemon-work-items.test.ts` and `daemon-inbox.test.ts` in the same worktree at the same time, and its groups read the same modules (the panes, the reads, the route). A file this phase made under a bare module's name could have been written over by that phase's file of the same name before either was committed. Each file was written with an exclusive create, and phase 11's files at `065d00e3` carry other names.
- **Two groups are cut inside.** "headless sessions" stood at 1,461 lines, so it went to five files: its three nested groups each stand in a file, and its own cases are cut at the first case of a session's end. "the caps on the machine" stood at 719 lines, and is cut before `noting`, at the first case of the queue at the cap, so that no file of the machine passes about 450 lines. Neither cut parts a case from a helper that only its side reads.

### What the files share

The functions the files of one group share stand in a module beside them, as `test/role-session-cases.ts` does for the merged part of the daemon's other modules:

- `apps/desktop/test/daemon-role-sessions-cases.ts`: `BUNDLE`, `pause`, `told`, `withWorkItem`, `FRAMED_BRANCH`, `FRAMED`, `framerDirectory`, `withFramedWorkItem` and `watched`. They are the base's lines 34 to 35 and 319 to 378.
- `apps/desktop/test/daemon-machine-cases.ts`: `START`, `READING`, `reader` and `machined`. They are the base's lines 2624 to 2626 and 2638 to 2666.

A function the cases of one file alone read stays in that file at its base place: `gone` in `daemon-role-sessions.test.ts`, `heldInWorktree` and `quickOrSlow` in `daemon-role-sessions-end.test.ts`, `PROPOSED` and `told` of the machine in `daemon-machine.test.ts`, and `noting`, `atCap`, `newest`, `pause`, `MEASURED_KB`, `storedAt` and `storedIn` in `daemon-machine-queue.test.ts`. The type `Headless`, declared in "headless sessions" and read by no line at the base, stays where it stood, in `daemon-role-sessions.test.ts`. Re-indented by two spaces and with `export` taken off, each line of the two modules equals its base line (executed: a comparison script over `0f4f1170` and `6dc340d6`, which printed `True 57 57` and `True 31 31`).

Each file whose cases start from the world of `daemonWithWorkItem` builds it once with `const paneWork = world(paneWorkWorld);`, the base's line 38 with its comment: `daemon.test.ts`, `daemon-panes-sessions.test.ts`, `daemon-machine-awake.test.ts` and `daemon-machine-queue.test.ts`. `daemon-word.test.ts` keeps `noBranch`, which only its group read. Each file reaches the `afterEach` that drains `cleanups` by importing `test/daemon-run.ts`, as the base files did.

### No case leaned on what an earlier case left

No case needed a set-up that stands for a state an earlier case left, so no such set-up was written and none is owed a red run. The search: every `let` at the level of a file or a group (`grep -nE '^ {2,4}let '` over both base files) is inside a case or a helper, except `nextRequest` in "the ledger" and in "the record a stage left", which each moved whole with its group and its cases' order. The base files change the process for a case in four places, `process.env` twice, `console.error` through `logged`, and a spy on `AgentMemoryStore.prototype.keepLiving`, and each pushes its restore to `cleanups`, which the `afterEach` of `daemon-run.ts` drains after the case. Each file of the after run ran in its own module context and passed (*The runs* below).

### How the files were made

A script under the builder's scratch builds the sixteen files from the committed text of the two base files at `6dc340d6`. It asserts the first and the last line of every slice, and that every line of a base file that is not blank, outside its head comment and its imports, lands in exactly one output; the `describe` lines of the two cut groups and the world's two lines are the lines written more than once. The head comments, the import lines, the `export` before a shared declaration, and the closing `});` of a cut group are the script's own lines. Each import line keeps the names its file's text holds, and `npx tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` then named 18 imports that only a sentence or a string held, which were taken out. After that, the same command names, in these files, `Headless` alone, the type the base file declared at its line 318 and no line read.

The comparison of the commit's lines, `git diff --no-color --no-renames -U0 6dc340d6 0f4f1170 -- apps/desktop`, sorted and read with `comm`, as the merged part's phase 7 read its own: 4,295 lines added and 4,075 removed. Added and not removed: 142 import lines, 74 head comment lines, 13 declarations with `export` before them, 72 other lines of the two shared modules, 6 lines of the world, 5 opening and 5 closing lines of a cut group, and 6 blank lines. Removed and not added: 10 import lines, 8 head comment lines, and 85 lines of the shared functions at their base indentation. No line of a case is in either set.

### The runs

Each run below was taken from `apps/desktop`. A file named alone below is under `apps/desktop/test/`.

- R2 before the split, at `6dc340d6`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon.test.ts test/daemon-word.test.ts --reporter=json --outputFile=<scratch>/base.json` exited 0: 2 files, 259 cases passed. The file times in that run were 42.4 s for `daemon.test.ts` and 85.7 s for `daemon-word.test.ts`.
- `node apps/desktop/scripts/tests-reading.mjs` over the sixteen paths the phase changed, from the repository's top, printed the fourteen test files of the table above, none of the layer `app`.
- R2 after the split, on the tree of `0f4f1170`: those fourteen files and `test/layers.test.ts`, owed because the phase adds test files, ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <15 files> --reporter=json --outputFile=<scratch>/after.json`: 15 files and 265 cases passed, exit 0. Phase 11's files were in the worktree beside them, not yet committed, and the run did not name them.
- S2: a script printed each case of each report as its status and its full name, the group titles and its own joined with ` > `, for the two base files in the first report and the fourteen files in the second. Each list, sorted with `LC_ALL=C sort`, holds 259 lines, every case `passed`, and `diff` of the two printed nothing and exited 0.
- The file times in the after run, a run of fifteen files beside each other on the machine and not a whole run: `daemon-word.test.ts` 51.2 s, `daemon-route-commit.test.ts` 15.2 s, `daemon-panes-claude.test.ts` 11.2 s, `daemon.test.ts` 9.4 s, `daemon-pull-request.test.ts` 8.4 s, `daemon-machine-queue.test.ts` 6.4 s, `daemon-role-sessions-end.test.ts` 6.0 s, `daemon-role-sessions.test.ts` 4.9 s, `daemon-machine.test.ts` 4.7 s, `daemon-machine-awake.test.ts` 4.5 s, `daemon-role-sessions-grants.test.ts` 2.5 s, `daemon-panes-sessions.test.ts` 2.4 s, `daemon-role-sessions-ledger.test.ts` 2.1 s and `daemon-reads-record-file.test.ts` 1.1 s. A file's budget is read in a whole run (`docs/testing.md` *The budget*), so these times meet no budget. They say where the 95.1 s phase 9's whole run gave `daemon-word.test.ts` now stand: its own group took about 51 s here, and the three groups that left it about 35 s together.
- R1: `pnpm run typecheck` exited 0 at `065d00e3`, whose tree holds this phase's commit and phase 11's.
- R3 is not owed: the phase changes no path under `apps/desktop/src/`.
- No `agentic mutate` run is owed. No unit and no case changed its body, and each shared function only moved (`skills/verify/SKILL.md`, the row on names or places only).
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.

### What the next phase and the round need

- `frame/design.md` H4's *Read by* cell names `daemon.test.ts` among the files that hold the cases of G5. The two cases that read `headless` through a cast stand at `0f4f1170` in `daemon-role-sessions.test.ts` (base line 675) and `daemon-role-sessions-end.test.ts` (base line 875). This record does not write the frame. The builder's hand-back names the line for the orchestrator.
- `daemon-word.test.ts` stands at 732 lines and `daemon-panes-claude.test.ts` at 624, each one whole group. No file this phase made or kept passes 800 lines.
