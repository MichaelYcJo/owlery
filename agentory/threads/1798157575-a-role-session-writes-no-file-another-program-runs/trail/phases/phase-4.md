# Phase 4: 1798157575-a-role-session-writes-no-file-another-program-runs

## What this phase found

**How the read outlives the daemon.** `apps/desktop/src/daemon/run-files-kept.ts` keeps the read before a stage's session as `run-files/<work item id>.json` of the run folder, with the work item's creation time and worktree, since an id a lost list gave once can name another work item. The stage keeps it in the turn that lists the stage, before the adapter starts. A read already kept is the one the next stage that writes is held against, and is not replaced, so what two cut stages did in a row is named against what stood before the first.

**When the read goes.** It goes once nothing is owed, once the stage's commit took the decision in, once a failed stage's own commit settled, once the next daemon finished or took back a cut commit (`cut-commit.ts#finishCut`, where the decision stays in the record), and with the work item. A daemon that is closing leaves it. A stage whose grant writes nothing leaves it to the next one that writes. The first build of this phase dropped it there, which the mutant of `finishCut` that survived brought out, and a case now holds it.

**What a cut stage keeps on the line.** The next daemon takes the process id and the session off the cut stage and leaves its names, until the chain lists its next stage. That stage names from its start each path that differs from the kept read, so a file the cut stage's command wrote stands on the line then too.

**What the next stage names.** Its decision names what differs since the read before the cut stage. So a file of the class that the person changed between the two daemons, or that a merge of the base made after the cut stage brought, is named too. The decision names no writer, as in M6.

**A gap of the frame, filled here, for the proofer.** `docs/architecture.md` and its Korean edition list, in the rule on a finished stage's commit, what a take-back leaves standing, and named the `.env` decision alone. The decision of H2 stays as well, since phase 2, so both editions say so, and `## Rule changes` holds an item for each.

**The rule in `docs/architecture.md`.** It stands as the frame has it, with two differences, which the frame's items hold with it: the kept read stands until the decision is written, and the `check:` line names the third test file, `apps/desktop/test/chain-run-files-live.test.ts`, which phase 3 added so that neither file of daemon cases outgrows its time budget. The design rule's sentence on the line names the stage after a cut one.

**The run on the real path.** `pnpm --filter @owlery/desktop run role:run:run-files`, from the repository's top, takes one case of `apps/desktop/test/role-session-run-files.test.ts`, on the login of the person's installed Claude Code, and prints a JSON text of what it read. The case waits 24 minutes for the chain and ends 3 minutes later at the most, inside the frame's 30 with the app's build before it. It has not been run: it was typechecked, and loaded with its case skipped. It is row 2 of `gaps.md`.

**The search for the facts the change changed.** The facts are three: a stage owes one decision of the kind `local`, for a `.env` file (R1); the second row of a line holds no words of such a file (R2); a stage a daemon's end cut keeps no field of a working stage. The commands:

```
git grep -n -e 'kind `local`' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle scripts
git grep -n -e 'the setup.s words, the words of a spend' -e '작업 트리 준비(Setup)의 문구, 예산을' -e 'then the setup.s words while it runs' -- docs apps/desktop/src apps/desktop/test
git grep -n -e 'edit of a `.env`' -e 'edits of a `.env`' -e '`.env` file' -- docs apps/desktop/src apps/desktop/role-bundle scripts
git grep -n -e "daemon.s end cut" -- docs apps/desktop/src apps/desktop/role-bundle scripts
git grep -n -e withoutLive -e withNewestStage -- docs apps scripts
```

Left standing, beside what the tables of R1 and R2 name:

- `docs/architecture.md`, the rule on a request's one batch, "A stage's edit of a `.env` file is marked heavy": it states that mark alone, and the new rule states the other.
- `apps/desktop/src/daemon/env-files.ts`, `chain/says.ts`, `hand-push.ts`, `pull-request-send.ts` and `daemon-pull-request.ts`: each speaks of `.env` files alone.
- `apps/desktop/src/daemon/daemon-gate.ts`: it speaks of neither unit's outcome, and a gate's own stage names no such file.
- Each other line on what the daemon's end cut speaks of a commit, a draft, a worktree or a release, and of no field of a working stage.

The kept read, the names a cut stage keeps, the drop at a finished commit and the read left over a stage that writes nothing were each seen red with the mechanism taken out:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts <1 --replace pair, three times> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-run-files-live.test.ts --bail 1"
red, red, red
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts <1 --replace pair> --tests "<the same>"
red
agentic mutate apps/desktop/src/daemon/cut-commit.ts <1 --replace pair> --tests "<the same>"
red
agentic mutate apps/desktop/src/daemon/chain/store.ts <1 --replace pair> --tests "<the same>"
red
```
