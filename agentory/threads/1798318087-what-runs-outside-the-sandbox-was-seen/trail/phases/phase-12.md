# Phase 12: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame holds on the tree the build started from**, commit `a50576a30`, with one fact it left out and one sentence that the release's scope had overtaken.

**The fact left out: the gate's check of the records read `HEAD` too.** F29 of `frame/grounding.md` says that the variable is all the course lacks. `scripts/gate.mjs` runs `scripts/records-check.mjs#recordsCheck` before the course, and that check refused a `HEAD` on no branch, so in a detached checkout the gate would have run the right test files and checked no records. `gate.mjs` now hands it the branch that `scripts/gate-course.mjs#gateBranch` gives, and `recordsCheck` hands that to the check in `GITHUB_HEAD_REF`, the name the check's job reads it by (`pr-check/skills/code-review/scripts/chain_check.py#pull_request_branch`). `scripts/records-check.mjs` run by itself reads `HEAD` as before, and refuses a `HEAD` on no branch. Judged against S23: the gate takes the course it takes on a branch.

**The sentence overtaken: a checkout.** The frame spoke of the checkout in *Scope* item 5 and in H3 as what this work builds. The orchestrator moved it to #2212 (`frame/plan.md` *Judgments of the run*, 2026-12-31). Item 5, S23 and H3 say now that in this release every check runs in the work item's worktree, whether or not a setup runs there, and what #2212 changes. `docs/architecture.md` says what holds now and names #2212 for the checkout.

**What the build settled.**

- `apps/desktop/src/daemon/gate.ts#GATE_BRANCH_VARIABLE` is `OWLERY_GATE_BRANCH`. The daemon's gate and a pane's chain command each add it after the run folder's variables, in the environment of the check's command alone. The daemon takes the branch it keeps for the work item, and a work item with no branch yet gives no variable. The chain command takes the branch it runs on.
- An unset variable and an empty one read alike, as `HEAD`'s branch.
- `scripts/gate-course.mjs` takes the variable out of the environment of each command it runs: the typecheck, the run of test files and the run of those that failed. The suite runs the gate in repositories of its own, on other branches, and a case there would otherwise have read the outer gate's branch. A gate that passes today passes so after this.

**What #2212 needs from this phase.** `apps/desktop/scripts/kept-failures.mjs` reads the branch of a kept failure from `HEAD`. In a checkout whose `HEAD` is on no branch it names none, and the gate hands the suite no variable to read it from. In the work item's worktree nothing is lost.

**Seen red and broken.** The six cases of S23 against the scripts and the daemon as `a50576a30` holds them, then one break at a time: an empty variable that counts as a branch, the variable left to the typecheck, to the run and to the second run, the branch kept from the check of the records, and that check's `GITHUB_HEAD_REF`.

```
agentic red --from a50576a30 --timeout 0 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/daemon-gate.test.ts test/chain-command-gate-folders.test.ts -t S23.of.#2028" scripts apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as a50576a30 holds them, exit 0 at HEAD 0184b4562; 0 of 2 paths did not stand at a50576a30, and 0 files of HEAD's were taken out; 264.1s)
agentic mutate scripts/gate-course.mjs --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts -t S23.of.#2028 --bail 1" --replace … (four pairs)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (650.5s)
agentic mutate scripts/gate.mjs --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/repository-gate.test.ts -t S23.of.#2028 --bail 1" --replace ', branch: gateBranch() }' ' }'
red: the cases failed against the mutation (exit 1) (8.8s)
agentic mutate scripts/records-check.mjs --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/repository-gate.test.ts -t S23.of.#2028 --bail 1" --replace '{ GITHUB_HEAD_REF: given }' '{}'
red: the cases failed against the mutation (exit 1) (6.9s)
```

**The runs.** The phase's files, before its commit, and then the wider set that `trail/phases/phase-6.md` names, since phase 6 changed the same modules right after this one. The six cases of S23 passed in both.

```
pnpm --filter @owlery/desktop run test test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/records-check.test.ts test/daemon-gate.test.ts test/chain-command-gate-folders.test.ts test/gate.test.ts test/gate-environment.test.ts test/file-sizes.test.ts
      Tests  120 passed (120)
```

Cases that drive another program:
- `apps/desktop/test/daemon-gate.test.ts` "runs the command in the work item's worktree": the read of what the command printed stands on the chain's rest, shown reached by the wait of `c.chain(a.id, "rested")`
- none in `apps/desktop/test/gate-course.test.ts`, `gate-reruns.test.ts`, `repository-gate.test.ts` and `chain-command-gate-folders.test.ts`: each runs the gate or the chain command to its end and reads what it left
