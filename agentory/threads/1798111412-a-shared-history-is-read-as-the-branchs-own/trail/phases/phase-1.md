# Phase 1: 1798111412-a-shared-history-is-read-as-the-branchs-own

## What this phase found

**What each reader compares with now.** `apps/desktop/src/daemon/commit-reads.ts` holds two readings of the shared state. `branchedAt` gives one commit to walk from: the one shared commit, or git's merge of them. `sinceFork` gives a diff's range and the paths at which the shared commits conflict. Where git makes no merge, both read from the one commit `git merge-base` prints. In the check, `chain_check.py#forked_from` gives the same commit and paths, and takes the place of `merge_base`. It asks `lib/shared_state.py` for `HEAD` and the base in the order `since_cleared` does, so the check reads the state once in a run.

**What phase 3 needs.**

- The four sentences of `docs/aicd.md` *The three states, as Owlery reads them* from "The daemon's prompts and steps", and the same four of the Korean edition, stand right after "unless the two share the same commits." Phase 3's sentences of that item go before them.
- `apps/desktop/test/chain-command-shared-commits.test.ts` builds a world of two shared commits in both orders, with a shared state that conflicts as an option. `apps/desktop/test/chain-command-stages.test.ts` has no room for S15's case, and this file has.

**For the changelog fragment.** Where a commit of another work item reached the base by a merge commit after this branch had merged the base:

- The prompt of round 1, of the first inspection and of the route's judgment named files of the base or of the other work item as this branch's. Each now names this branch's own work alone, and names a file in which the branch took the other work back, which could be missing before.
- The gate and the inspection could be refused over an inspector module that only the other work or the base had changed. They no longer are.
- The pull request check took the other work item for one this pull request declares and refused the pull request. It no longer does.
- Where the shared commits conflict with each other, the prompts of a round and of an inspection name the paths. An inspection's prompt gives the value of a check's command at each shared commit where the branch's differs from both.

**Statements of the frame this phase could not keep as written, or read one way.**

- *Verified by* has the chain command write the prompts of S1 to S4. The chain command hands no phase's build, which the daemon's chain alone hands. The start of a first phase was read through `apps/desktop/src/daemon/build-stages.ts#buildStage` over the real repository, with the standing and the step the order reads there. The heavy runs of S4 were read through the command's fix pass.
- S4 says the heavy runs' start leaves out what each shared commit holds. So with two shared commits a crafter's prompt names no path that the branch's merge of the base alone brought. With one shared commit the start stays the first parent of the branch's oldest commit, which keeps those paths, as the comment on `runsSince` says and its case holds. The phase built S4 as stated, and the difference is for the round to read.

**Choices the frame left to the build**, for the proofer and the inspector.

- The words on a conflicting path (S5a) stand in a new module, `apps/desktop/src/daemon/chain/shared-conflict-lines.ts`, as the lines on a merge's drops and on `Test runner` have theirs. A verifying round's prompt holds them only for files of the work item's workflow, since that is the one list in it read since the branch left its base.
- No reading of the shared state is kept for a stage. The two counting cases of F12 pass unchanged.
- A further statement of R1: `apps/desktop/src/daemon/chain/standing.ts#standingOf` reads whether the branch holds a build through `pathsSinceFork`, so it reads the shared state too. A branch that holds only the other work item's commit now reads as holding no build. The frame's list of readers does not name it, and the case "reads a branch that holds the other work item's commit and a merge of the base, and no commit of its own, as one that holds no build (S2)" holds it.

**A consequence of S5a.** A file of the inspector module at which the shared commits conflict counts as changed by the branch, so the gate and the inspection are refused over it. The branch's merge of the base then holds a party's resolution there.

**Runs.** Eight of the eleven cases written first were seen red against the code before the change. The command ran the two test files by the names of their new groups, through a script outside the repository:

```
agentic red --from 412c7f43b --timeout 0 --tests "<the two test files, by their new groups>" apps/desktop/src/daemon/build-stages.ts apps/desktop/src/daemon/chain/prompts.ts apps/desktop/src/daemon/chain/standing.ts apps/desktop/src/daemon/commit-reads.ts apps/desktop/src/daemon/gate-checks.ts apps/desktop/src/daemon/inspector-repository.ts apps/desktop/src/daemon/stage-records.ts apps/desktop/src/daemon/workflow-choice.ts pr-check/skills/code-review/scripts/chain_check.py
agentic red: red (exit 1 with the paths as 412c7f43b holds them, exit 0 at HEAD afc099c2a; 0 of 9 paths did not stand at 412c7f43b, and 0 files of HEAD's were taken out; 259.3s)
```

The other three pass against that code, as they hold what stays or what only the new reading can lose: the fallback of S5a in the daemon and in the check, and the check's conflicting declaration. Each went red under a mutant below. The twelfth case, on a branch that holds no build, was added after, and the same command over that case alone ended with:

```
agentic red: red (exit 1 with the paths as 412c7f43b holds them, exit 0 at HEAD ffa488d9e; 0 of 9 paths did not stand at 412c7f43b, and 0 files of HEAD's were taken out; 254.5s)
```

The mutants ran at ad4b89e4d. Each line below gives the file and the last line `agentic mutate` printed of the verdict. The breaks were of the fallback, of the conflicting paths in each list, of the start of the heavy runs, of a phase and of round 1's merges, of the check's settled directories, and of the values at each shared commit:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (735.1s)
agentic mutate apps/desktop/src/daemon/build-stages.ts: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (81.8s)
agentic mutate apps/desktop/src/daemon/commit-reads.ts: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (108.6s)
agentic mutate apps/desktop/src/daemon/stage-records.ts: red: the cases failed against the mutation (exit 1) (278.7s)
agentic mutate apps/desktop/src/daemon/gate-checks.ts: red: the cases failed against the mutation (exit 1) (362.3s)
```

The twenty files the plan names and ten that read the change beside them ran in one command at ad4b89e4d and passed, 438 cases. After it, df4fa6bdf changed comments alone and ffa488d9e added the twelfth case. The cases of the check's new group and those of `apps/desktop/test/citations.test.ts` passed again at ffa488d9e. In the run of thirty files `apps/desktop/test/pr-check-shared-commits.test.ts` took 89.5 s and `apps/desktop/test/chain-workflow.test.ts` 85.2 s, past their layers' 60 s, with files of other work items queued on the machine.
