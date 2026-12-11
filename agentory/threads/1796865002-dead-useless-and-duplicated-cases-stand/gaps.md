# Closing memo: dead, useless and duplicated cases stand in the suite (#1156)

## Not verified

- nothing
  why: phases 1 to 3 took every run their *Verified by* cells name, the runs on the real path among them; the broad gate is the orchestrator's after the rounds settle

## Not done

Phase 2 kept two `useless` cases for an issue each, as *Scope* item 5 and A8 have a `useless` case whose fact no other case holds kept as written. One is the case of `apps/desktop/test/chain-start.test.ts` "ends each stage's process before the next stage starts …". The other is the case of `apps/desktop/test/daemon-panes-setup.test.ts` "runs the setup's command with the work item's block where the daemon's options name no setup command, under the shell `SHELL` names (S4)". Their rows of H2 stand in `trail/phases/phase-2.md`, and the text of each issue stands in the phase's scratch folder. The orchestrator filed them: #1191 for the case of `chain-start.test.ts`, and #1192 for the case of `daemon-panes-setup.test.ts`.

Of the pairs P1 names in `trail/phases/phase-3.md`, phase 3 ran mutants for the pair of `paths.test.ts` alone. Each pair joins a case that calls a unit with one that reaches the unit through a command, a daemon, the launcher, a run of Vitest or the built app's window, and for the other pairs no run tells whether the case that calls the unit fails under a mutant the other case does not fail under. `docs/testing.md` *The layers* keeps a behaviour's case at the lightest layer that can show it, so the case stays whatever the mutants show. The decision and its grounds stand under P1.
