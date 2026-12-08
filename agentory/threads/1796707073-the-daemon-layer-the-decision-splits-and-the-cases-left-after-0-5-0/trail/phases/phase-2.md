# Phase 2: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## What this phase found

The phase was built on `422b8043` in the commit `c8d58c68`.

**The frame holds, and the phase was built to it.** H2 was read against `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/daemon-creation.ts` and `apps/desktop/src/renderer/renderer.ts`. G2's first claim is true at the build's base: `createWorkItem` carried a required `kind`, and `daemon-creation.ts` started the session pane of every creation that is no hand-over. The renderer's one other reader of the answer's pane is `takeStarted(message.session)` in the handler of `workItemCreated`. `apps/desktop/src/renderer/form.ts` still sends `kind: kind.kind` in each creation, so A8 holds by reading and the form is unchanged.

**What was built.**
- `protocol.ts`: `kind` is optional on `createWorkItem`, `session` is `SessionInfo | null` on `workItemCreated`, and the two comments say so.
- `daemon-creation.ts`: the session pane starts only where the creation names a kind. The setup pane starts as before, because `PanesSubject.startSetup` reads no kind.
- `renderer.ts`: the handler takes a pane only from an answer that carries one.
- `apps/desktop/test/daemon-creation-no-pane.test.ts`, new, `// layer: daemon`: one case sends `createWorkItem` with no `kind` to a `Daemon`, reads the answer from the messages, the inbox and a later client's `ready`, and starts no pane under the guard (A7, first sentence).
- `apps/desktop/test/daemon-panes-setup.test.ts`, a `pty` file: one case sends a creation with no `kind` whose setup runs a command. The setup pane starts, it is the only pane listed, and the answer carries `session: null` (A7, second sentence).

**Departures and gaps, each with what the build took.**
- **The test client types the answer to a creation as one that carries a pane.** H2 types `session` as `SessionInfo | null` in the protocol, and the protocol keeps that. About 124 reads of `created.session` in 12 test files then failed the typecheck, each after a creation that names a kind. `apps/desktop/test/daemon-run.ts#client` now gives `message("workItemCreated")` the type `Answered`, whose `session` is `SessionInfo`. A case that sends no kind reads its answer from `messages`, as the two new cases do. `apps/desktop/test/daemon-gate.test.ts` narrows with a check of its own, because it reads the answer through another helper. This choice was not named in the frame. Its readers are the proofer and the next author of a case that creates with no kind. The alternative, a null check at each of the 124 reads, adds no fact to any case.
- **A case the frame's A7 did not name.** A7 gives the setup arm for a creation with a kind to the existing cases. The creation with no kind and a setup command is new behaviour, so the `pty` case above covers it.
- **No case for the renderer's null check.** The window sends a kind in each creation and receives `workItemCreated` only for its own, so no run reaches the null arm. The check is there because the type now allows null. This is a read, not a run.

**The names the frame left to the build.** `frame/plan.md` *Alternatives considered* leaves the helper and the file of the case. The case stands in `daemon-creation-no-pane.test.ts`, and the helper is the test client's own `send` and `messages`. Nothing in `apps/desktop/test/daemon-run.ts` besides the type was added.

**Statements of the frame the build made untrue.** None. `frame/design.md` G2 and `frame/plan.md` *Technical context* state the tree at `f7a93d13`, and they stay claims about that commit.

**Seen red, each guard removed alone (contract rule 15, executed).**
- The new `daemon` case, against the code before the change (`422b8043`, with the case on top): it failed with the guard's sentence "A case of a `daemon` file started a pty", after a 30 s wait for the answer that never came.
- The `pty` case in `daemon-panes-setup.test.ts`, with `agentic mutate` replacing `message.kind === undefined ? null : this.panes.startSession` by `false ? null : this.panes.startSession` and running `-t 'names no kind of pane'`: 1 failed, 17 skipped, the file restored.

**Mutation run (executed with `agentic mutate`, file restored from its copy).** `src/daemon/daemon-creation.ts` over `test/daemon-creation-no-pane.test.ts test/daemon-panes-setup.test.ts test/daemon-creation.test.ts`: 2 mutants, 2 red, 0 survived. The mutants were the condition replaced by `false` (the pane always starts) and by `true` (it never starts).

**#1008's clears (Scope item 6).** The three test files this phase changed hold no `messages.length = 0`, and G9 lists none of them.

**H3.** The phase moved no case and sorted none. It added two cases, and the files it read were the ones it changed. `daemon-panes-setup.test.ts` and `daemon-gate.test.ts` are `pty` files of the class of Scope item 3, and the phase that reads that class reads their cases at their bodies.

**H4 (executed).** Each time is the file's run alone through `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The runs before were at `422b8043`, made by the scratch-index form of contract rule 22 over `apps/desktop/src` and the three test files, and the runs after at `c8d58c68`. The 1-minute loads of `sysctl -n vm.loadavg` before the runs were 6.80 and 6.73 for the runs before, and 12.13, 11.64 and 10.92 for the first runs after.

| File | Before, s | After, s | Ratio |
|---|---|---|---|
| `apps/desktop/test/daemon-panes-setup.test.ts` | 5.2 | 4.9, 5.4 | 0.99 |
| `apps/desktop/test/daemon-gate.test.ts` | 10.5 | 9.7, 10.0 | 0.94 |
| `apps/desktop/test/daemon-creation-no-pane.test.ts` | - | 0.8 | - |
| Sum | 15.7 | 16.5 | 1.05 |

`daemon-creation-no-pane.test.ts` is new, so it has no time before, and the last row sums the two files that have one, their after as the mean of two runs. The one added case of `daemon-panes-setup.test.ts` fits inside the spread of its two runs after (A11). `daemon-run.ts` holds no case.

**Runs of the phase's set (executed, in the launcher's turn).**
- `node apps/desktop/scripts/tests-reading.mjs` over the seven changed paths listed 129 test files, with the new one among them: 6 of `logic`, 9 of `process`, 2 of `daemon`, 67 of `pty` and 45 of `app`.
- The 84 files of the first four layers passed in one run: 1,070 tests, at `c8d58c68`.
- The 45 built-app files ran in one run: 40 passed and 5 were skipped, 284 tests passed and 11 were skipped. `role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`, `launch.test.ts` and `memory.test.ts` are the skipped files by the report's own marks, and this phase did not read why each skips. The form's creation files `work-item-form.test.ts`, `work-item-form-choice.test.ts` and `work-item-menu.test.ts` ran and passed, which is A8's run on the real path.
- Each of the three changed test files ran once slowed with `OWLERY_TEST_SLOW=1` and passed: `daemon-creation-no-pane.test.ts` in 2.8 s, `daemon-panes-setup.test.ts` in 12.9 s and `daemon-gate.test.ts` in 27.1 s.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `c8d58c68`.
- The screenshot run, which `Check inputs` selects for a change under `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, was not run. It is the orchestrator's.
