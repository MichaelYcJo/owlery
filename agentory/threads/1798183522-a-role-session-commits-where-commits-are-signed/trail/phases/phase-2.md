# Phase 2: 1798183522-a-role-session-commits-where-commits-are-signed

## What this phase found

The frame holds for this phase as it stands. What follows is what it left to the build, and what a reader of the diff does not see.

**How a stage is known to have left an unsigned commit.** The daemon reads the header of each commit on the branch's own line since its read of the worktree before the session, and looks for a signature. It does not only compare the head before and after. A person's commit, or one of Owlery's on the person's word, can land while a session runs, and git signs both, so neither is taken for a role's. Judged against `docs/architecture.md` *Agent adapters*, which says that a branch a chain built holds both kinds.

**How a record is known to hold the decision already** (a row `left to the build`). The daemon compares the sentence of each decision of the kind `local` with its own, whatever the decision's state, in the record as the worktree holds it. So the person is told once per work item, and the mark is the record itself:

- After a failed stage: the stage's own commit, or the failed stage's, holds the decision. Where git refused that commit and the text stands written in the worktree, it counts as told.
- After a restart of the daemon: nothing is kept in memory, so the next daemon reads the same record.
- After a stage the daemon's end cut: the read before that stage is kept in the run folder already (#469), and the next stage that writes is read from it. So a commit the cut session made is told of, even where the next session makes none. The kept read now stays until the commit that tells stands.
- By a second stage: the record holds the decision, and nothing is written.

A later build that words the sentence otherwise tells a work item once more. The comment at the sentence says so.

**A work item that began before the update** (the record's half of S11). Its record holds no such decision. Where an earlier build's session left unsigned commits, which is only where a person's git signed without a refused key, nothing is told of them by themselves: the first stage after the update that leaves an unsigned commit records the decision, which speaks of every commit a role session makes on the branch. No stored format changes.

**Behind #470's read.** `origin/fix/470-no-command-plants-git-configuration-the-daemon-runs` reads the worktree for a planted repository as the first act after a session, ahead of the reads of `.env` files and of files another program runs. The new read stands after both of those, so it stands behind #470's once both are merged. It runs `git config` and `git log`, and neither enters a repository inside the worktree. `git merge-tree` of the two branches merges `apps/desktop/src/daemon/daemon-chain-stage.ts` and `apps/desktop/src/daemon/stage-commit.ts`, and conflicts in the two editions of `docs/architecture.md` alone, where phase 1 changed the paragraph #470 changes.

**The head the window gives the decision** is "Changed on the machine", since a heavy decision of the kind `local` has that one head. `gaps.md` holds the line.

### What was seen red

The unit, against the cases that call it on a repository. Mutant 3 takes out the read of the setting, which only a case of the chain holds, and it is red below. Mutant 7 takes out the stop at a read that failed: git then refuses the range, the same function answers none, and the log holds one more line, so it changes no result.

```
agentic mutate apps/desktop/src/daemon/role-signing.ts --replace 'kind === "local" && decided === UNSIGNED_DECIDED' 'kind === "local"' --replace 'decided === UNSIGNED_DECIDED)' 'decided === "")' --replace '!(await settingsSign(worktree)) || ' '' --replace '${from}..HEAD' 'HEAD~1..HEAD' --replace '!/^gpgsig(?:-sha256)? /mu.test(commit)' 'true' --replace '!/^gpgsig(?:-sha256)? /mu.test(commit)' '!commit.includes("gpgsig")' --replace 'if (from === null) return null;' '' --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts --bail 1"
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (34.8s)
```

The read of the setting, and a failure of it that is not caught:

```
agentic mutate apps/desktop/src/daemon/role-signing.ts --replace '!(await settingsSign(worktree)) || ' '' --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/chain-role-signing.test.ts -t settings.do"
red: the cases failed against the mutation (exit 1) (15.0s)
```

```
agentic mutate apps/desktop/src/daemon/role-signing.ts --replace '    return null;
  }
}' '    throw error;
  }
}' --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/chain-role-signing.test.ts -t setting"
red: the cases failed against the mutation (exit 1) (105.1s)
```

The seam in the chain's stage: the decision left out of the stage's list, the read before a cut stage left out, the kept read dropped before the commit stands, and the record not read:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace 'runDecision, unsigned].filter' 'runDecision].filter' --replace 'runBefore !== null && "head" in runBefore ? runBefore.head : (envBefore?.head ?? null)' 'envBefore?.head ?? null' --replace 'runDecision === null && unsigned === null) runNamed' 'runDecision === null) runNamed' --replace 'unsignedDecision(worktree, start, directory,' 'unsignedDecision(worktree, start, null,' --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/chain-role-signing.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (940.7s)
```

The rule, in each edition:

```
agentic mutate docs/architecture.md --replace 'marked heavy too, once for the work item' 'marked heavy too' --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (6.2s)
```

```
agentic mutate docs/architecture.ko.md --replace '첫 단계도 작업마다 한 번 무거운' '첫 단계도 무거운' --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (5.8s)
```

### The account of the search

What the work changed that another sentence could still state: which decisions of the kind `local` a stage owes, how many, and what marks a stage heavy.

```
git grep -n -i -e 'kind `local`' -e 'kind: "local"' -e '`local` decision' -- docs apps/desktop pr-check scripts
git grep -n -i -e 'marked heavy' -e '무거운 결정으로 표시' -- docs apps/desktop
git grep -n -i -e 'gpgsign' -e 'unsigned' -e 'signed by' -e '서명 없' -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/scripts scripts
```

Each place left standing:

- `apps/desktop/src/daemon/chain/says.ts`: speaks of an edit of a `.env` file alone, and is an input of the screenshot run.
- `apps/desktop/src/daemon/cut-commit.ts`: the decision on a stage that runs again, which holds no `heavy:` line.
- `apps/desktop/src/daemon/run-files.ts`: the decision on files another program runs.
- `apps/desktop/src/renderer/view/decisions.ts`: true of a decision with no `heavy:` line, and the renderer is out of the frame.
- `apps/desktop/src/main/update-trust.ts` and `apps/desktop/src/package/package.ts`: the signature of the app's own build.
- `apps/desktop/scripts/test-in-electron.mjs` and `docs/testing.ko.md`: the suite's own git, which signs nothing.
- `docs/product.md`, `docs/product.ko.md`, `docs/roadmap.md` and `docs/roadmap.ko.md`: a heavy decision in general, and what an earlier release brought.
- `docs/architecture.md` *Agent adapters*, on files another program runs: another decision of the kind.
- `apps/desktop/test/chain-build-cut.test.ts`, `apps/desktop/test/chain-handover.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/run-files.test.ts`, `apps/desktop/test/stage-commit-kept.test.ts`, `apps/desktop/test/stage-outcome.test.ts`, `apps/desktop/test/view-decisions.test.ts` and each other test the search printed: cases of the two decisions that stood before.
