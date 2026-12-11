# Closing memo: dead, useless and duplicated cases stand in the suite (#1156)

## Not verified

| Item | Who must answer |
|---|---|
| closed The bullet of `CLAUDE.md` *Review* that has each proofer's spawn prompt name `node apps/desktop/scripts/case-candidates.mjs --new <base>` | Applied by this work item's own rounds: the orchestrator named the command in both proofers' prompts, round 1 ran `--new origin/release/v0.6.1` at `33f37406` and round 2 at `f043a8d6`, and each judged the one line it printed, the pair of `case-candidates.test.ts` and `limits.test.ts:450`, a case that stands (`trail/rounds/round-1.md`, `round-2.md`). |
| The rule of `## Rule changes` on a case that can fail, first applied by the settle after the release that carries this work, which writes it into `docs/testing.md` and `docs/testing.ko.md`. Until then the round that reads `## Rule changes` holds it. | the settling session, for the policy documents |
| closed The broad gate, which runs every test file and the repository-wide checks, after the rounds settle. Phases 1 to 4 ran the files their *Verified by* cells name, the real-path runs among them. | The recorded broad gate at `1e11d341` against `2727120a` passed, suite and chain at exit 0, as `trail/gate.md` holds it. |

## Not done

Phase 2 kept two `useless` cases for an issue each, as *Scope* item 5 and A8 have a `useless` case whose fact no other case holds kept as written. One is the case of `apps/desktop/test/chain-start.test.ts` "ends each stage's process before the next stage starts …". The other is the case of `apps/desktop/test/daemon-panes-setup.test.ts` "runs the setup's command with the work item's block where the daemon's options name no setup command, under the shell `SHELL` names (S4)". Their rows of H2 stand in `trail/phases/phase-2.md`, and the text of each issue stands in the phase's scratch folder. The orchestrator filed them: #1191 for the case of `chain-start.test.ts`, and #1192 for the case of `daemon-panes-setup.test.ts`.

Of the pairs P1 names in `trail/phases/phase-3.md`, phase 3 ran mutants for the pair of `paths.test.ts` alone. Each pair joins a case that calls a unit with one that reaches the unit through a command, a daemon, the launcher, a run of Vitest or the built app's window, and for the other pairs no run tells whether the case that calls the unit fails under a mutant the other case does not fail under. `docs/testing.md` *The layers* keeps a behaviour's case at the lightest layer that can show it, so the case stays whatever the mutants show. The decision and its grounds stand under P1.

Phase 4 built the lister's option `--new <base>` and the bullet of `CLAUDE.md` *Review* where `frame/questions.md` Q3 is answered **Taken**. Its cases over a repository git made stand in `apps/desktop/test/case-candidates-new.test.ts`, a `process` file, since a `logic` file's case may start no process. The daemon's review stage could run `--new` before each round and put its lines into the proofer's prompt, as `frame/design.md` *What the daemon could do beyond the issue* names; this work leaves it to the orchestrator's filing of that issue.
