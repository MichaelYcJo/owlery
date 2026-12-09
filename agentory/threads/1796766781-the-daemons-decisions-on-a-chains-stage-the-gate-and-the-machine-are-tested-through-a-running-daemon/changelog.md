# Changelog: a chain stage's, the gate's and the machine's decisions are functions a test calls without a daemon

Issue #1058, part of issue #1011. The daemon decided some things inside the methods that also read git, start sessions and commands, and write the store and the ledger. A test could reach one of those decisions only by starting a daemon on a repository and running a chain or a gate's command. The decisions were:

- how a chain's stage waits for the machine, marks an edit of an ignored `.env` file and ends;
- how the gate's stage waits for its turn, starts or does not, is stopped, ends and runs a second time;
- when the daemon takes a choice of keeping the Mac awake, and when it reads the load.

This work item is one part of #1044's cut of that work into twelve issues.

- **A chain stage's decisions stand in `apps/desktop/src/daemon/stage-outcome.ts`.** They decide:
  - the rank the stage waits for the machine with;
  - the `local` decision an edit of an ignored `.env` file owes;
  - the change of the record of decisions its commit carries;
  - why it failed and how it ends;
  - whether a failed stage records its `.env` decision in a commit of its own.
- **The gate stage's decisions stand in `apps/desktop/src/daemon/gate-stage.ts`.** They decide:
  - the stage and the sentence while the gate waits;
  - whether the head is read again and whether the command starts;
  - the stop kept where two arrive;
  - the ended stage and what its ledger entry names;
  - whether a second run is owed, and the chain's sentence after one run or two.
- **A chain's stages are listed under their bound by `apps/desktop/src/daemon/chain/store.ts`.** The chain's stage and the gate both list through it.
- **The machine's two decisions join their modules.** `keep-awake.ts#keepAwakeTaken` decides whether a choice of keeping the Mac awake is taken. `machine-turns.ts#loadTimerMove` decides when the timer that reads the load starts and stops.
- **The daemon does what it did before.** It reads, starts, lists, commits, enters and sends in the same order, and calls each decision where it decided before. A person sees the same chains, sentences, commits, ledger entries and keep-awake choices.
- **New test cases call the decisions under the test layer `logic`**, one case for each arm and each sentence:
  - `apps/desktop/test/stage-outcome.test.ts` and `gate-stage.test.ts`, which are new;
  - new cases in `chain-store.test.ts`, `keep-awake-store.test.ts` and `machine-turns.test.ts`.

  Each guard of the new functions that a mutant took out failed a case. Two parts of `stage-outcome.ts` took no mutant, and `trail/phases/phase-1.md` names them.
- **The daemon's cases keep what needs a running daemon.**
  - One case of the judgment of a route moved to a call of `stagesInForce`.
  - Four cases were cut to the part that needs the daemon: of the route's models, of the gate's two runs, of the load timer and of a refused keep-awake choice.
  - The cases that pin the order of the stage's and the gate's effects run unchanged.
- **The order of effects #1058 names.** Mutants of each order, run before and after the split, show it pinned or unpinned as it was before. The places no case pins, before the split and after it, are listed for #1074.
- **No time saving is claimed.** Run alone, the daemon test files the work changed took from 0.59 to 1.03 times their time before the change, and `heavy-run.test.ts` took 8.6 s after against 8.4 s before. The daemon and pane files it left unchanged took from 0.54 to 0.78 times theirs, under loads that fell by half or more. The load explains falls of that size (`trail/phases/phase-1.md` and `phase-2.md`, *H2*).
- **The policy documents change at the settle.** `frame/design.md` `## Rule changes` adds `stage-outcome.test.ts` and `gate-stage.test.ts` to the `check:` lines that name the chain's and the gate's test files.
- **Left to other parts:**
  - The pull request's stage still lists its stage on its own (#1051's file).
  - The chain's start and its turn are #1057's and #1059's.
