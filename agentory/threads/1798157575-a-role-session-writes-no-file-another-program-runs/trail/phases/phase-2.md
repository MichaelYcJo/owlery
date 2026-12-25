# Phase 2: 1798157575-a-role-session-writes-no-file-another-program-runs

## What this phase found

**Where the decision is written.** `runStage` takes the read before the session after the `.env` read and before the hold on the usage limit, and the read after it once the stage's process has ended, whatever the session came to. `stage-outcome.ts#stageChange` and `#failedStageCommit` take the list of the decisions a stage owes in place of one, the `.env` one first. In a stage's commit they stand after its steps and the questions #1969 writes there.

**Where a name could be lost, and what keeps it:**

- A stage that fails before its commit: the commit of its own.
- That commit refused by git: the record stands written in the worktree, and the next commit of the record carries it.
- A stage's commit refused: the kept commit holds the block, and the next start makes it. Where it is refused again and taken back, `cut-commit.ts#withoutKept` keeps each decision of the kind `local`, so the name stands though the stage runs again and finds the file unchanged.
- The daemon's end before the read after the session still loses it. That is phase 4's M8.

**What phase 4 needs.** `run-files.ts#runFilesBefore` gives the value to keep, and `#runFilesAfter` takes it. The kept read has to stand before the session is asked for, and to go once the read after it was used.

**A difference from the plan's words.** The read before a session is taken before the session waits for its turn on the machine. The window saves and commits nothing of the person's meanwhile (`hand-git-act.ts#saveTurn`, `#actTurn`), but an edit in the person's own editor during that wait lies between the two reads and is named. So the decision says "since Owlery read the worktree before it" and not since the stage started.

**Case M6.** The two reads cannot tell the person's write during a stage from a command's, and leaving such a file out would also leave out a command's write (N2). So it is named, with words that claim no writer. The cases hold that a write before the read before a stage, or after the read after it, is not named.

**Each further place that stated R1's fact**, which the frame's search did not print, for the proofer: `apps/desktop/src/daemon/stage-commit.ts#Place.left`, `apps/desktop/src/daemon/chain/record-names.ts#isRecordSubject` and `apps/desktop/src/daemon/cut-commit.ts#withoutKept`, each rewritten. They were found by a search of `apps/desktop/src/daemon` for a `.env` file named in backticks, which is a sample of the other wordings.

The daemon cases run a fix pass, whose stage is the same code as a build's and whose world is lighter. The fake adapter writes files with no call, so they do not tell a file tool from a command: that is the run on the real path, phase 4's.

The seams were broken and seen red: the decision's call, the failed stage's commit and the stage's change in `daemon-chain-stage.ts#runStage`, by the cases of `apps/desktop/test/chain-run-files.test.ts`.

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts <3 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (48.1s)
```

A read that fails, before the session and after it (M5), and the comparison of the two reads (N9), were seen red in `run-files.ts` by the same cases:

```
agentic mutate apps/desktop/src/daemon/run-files.ts <3 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (94.6s)
```

The name kept over a commit refused twice was seen red with the stay of a `local` decision taken out of `cut-commit.ts#withoutKept`:

```
agentic mutate apps/desktop/src/daemon/cut-commit.ts <1 --replace pair> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files.test.ts -t twice"
red: the cases failed against the mutation (exit 1) (37.8s)
```

The second decision of a stage was seen red in `stage-outcome.ts` with only the first of them written:

```
agentic mutate apps/desktop/src/daemon/stage-outcome.ts <2 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/stage-outcome.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.4s)
```

The case of a file the person changes between two stages (N9, M6) was seen red with every file of the read named:

```
agentic mutate apps/desktop/src/daemon/run-files.ts --replace 'if (was === is) continue;' '' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files.test.ts -t person"
red: the cases failed against the mutation (exit 1) (33.2s)
```
