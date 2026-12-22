# Phase 5: 1797893289-a-repository-names-the-check-that-runs-its-suite

## What this phase found

### Where the frame's words no longer fit

- **`apps/desktop/role-bundle/skills/implement/SKILL.md` is changed, and `frame/design.md` *Scope* item 10 says that it is not.** #1792 merged after the frame was written and gave that file the list of openings of an open memo row. Its line on `the broad gate` said that Owlery takes that run before the inspection, which is false under a named check.
- **`agentory/config.json` and `taken.json` are unchanged**, as *Scope* items 12 and 13 say.
- **`templates/records/sdd-gaps.md` is unchanged**, though `trail/phases/phase-4.md` names it. It holds the opening `the broad gate` and no word on who runs it or when.
- **The first commit of the phase, `0c9d891c0`, holds its `AICD-Routing:` line above a blank line**, so git reads it as text and not as a trailer. The branch rewrites no commit. The later commits hold it as a trailer.

### Who answers an open row under `the broad gate`

Under a named check the row stays open through the inspection and the merge, and the named check on the pull request's head answers it. Read in the code: `apps/desktop/src/daemon/memo-hold.ts#inspectionRowsStop` stops neither the gate nor the inspection on such a row, no code of a merge reads `gaps.md`, and Owlery's merge at a cleared head waits for the check (`apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`). `skills/implement/SKILL.md`, `agents/inspector.md` and `agents/crafter.md` of the bundle say that one thing, and a case holds the three together.

The settler's text is unchanged. After the merge no committed record holds the named check's result, so the settler decides such a row by its own step on open rows.

### Gaps of the frame filled

Each is judged against `frame/design.md` H1 and H4 and *Scope* item 10, and the proofer reads the result.

- **An item of the issue that only a run can show, whose row stands open under `the broad gate`.** Under a name the inspector holds the item met where a run of the `Broad gate` command shows it. A row that defers anything else to the broad gate holds nothing, as before.
- **A change that takes the suite out of the named check.** Phase 4's prompt asks the inspector whether the check still runs the `Broad gate` command, and the closed list of grounds in `agents/inspector.md` had none for the answer no. Ground (b) now holds it: a change after which the check no longer runs the command, and which the issue does not ask for. `docs/aicd.md` *A workflow as data* says the same.
- **A run of the broad gate that `trail/gate.md` still holds under a name.** `apps/desktop/src/daemon/chain/standing.ts#standingOf` reads none, so neither the run nor a note above it gives the inspector a reason.

For a base that names no check, the rule *Owlery holds that the gate passed on the audited commit's input* keeps its sentences and gains one that says when it holds. The rule for a named check stands beside it. It gives no ground to withhold on the absent run, and none to call the suite passed.

### Changed beyond phase 4's list

- `docs/aicd.md`: the row of a merge of the base in *How Owlery runs AICD* and its row of the principle that a script answers what is exact; the row "The whole Owl Chain" of *A work item's route*; what `trail/gate.md` holds; the merge of a base whose conflict a party resolved; the prompt's notes; the inspector module; the skeleton `inspection-alone`.
- `docs/architecture.md`: the first rule on the foundation; the sentence on a file a role's sandbox refuses; the table of what the code and the orchestrator decide; the rule on a merge handed to a crafter; the rule on a review that does not converge.
- `docs/architecture.md`, the rule that opens "Before the broad gate and the inspection". It said that an inspector withholds over every row Owlery stops on. The inspector withholds over a row that holds no opening of the form or that was due before the inspection, and asks of no open row whether its coordinate resolves. The sentence says that now, in both editions.
- `docs/product.md`: the fields of an inspection and the layer *Display*, which say that the named check is read at the base and stands in no record.
- The role bundle: the row `route` of `skills/inspection/SKILL.md`, and four places of `README.md`.
- Three messages in code that promised a run of the broad gate: `apps/desktop/src/daemon/chain/settlement.ts`, `apps/desktop/src/renderer/view/new-inspection.ts` with its comment in `apps/desktop/src/shared/protocol.ts`, and the reason `pr-check/skills/code-review/scripts/chain_check.py` prints under a verdict that is not cleared. Phase 4's search was for words on the machine and the inspection, and these say neither. They now name each check owed, which holds in both cases.
- `scripts/suite-reads.mjs`, which lists the new test file as a reader of paths.

Read and left: `docs/roadmap.md` and `docs/design.md`, whose words on the gate are the history of releases or the look of a run that did take place; the root `README.md` and `pr-check/README.md`, which phase 4 rewrote or which say nothing of the order.

### #1794's second part

Its branch changes other sentences of `agents/inspector.md` and adds a rule to `docs/architecture.md` above the one that opens "After the rounds settle", which this phase changes too. The two agree in meaning, and the later merge resolves one line of that document in each edition. Nothing of the branch was merged here.

### Runs

The test files that read the bundle's texts, the documents, the chain command, the pull request check and the changed messages ran at `490e0d244`, 59 files. One case timed out at 60 seconds while the machine carried other work, and its file passed when it ran by itself:

```
node scripts/test-in-electron.mjs <the 59 files>
      Tests  1 failed | 602 passed (603)
node scripts/test-in-electron.mjs test/tests-reading.test.ts
exit 0, the file in 28.3 s
```

`node apps/desktop/scripts/tests-reading.mjs` names nearly every test file for this change, because `apps/desktop/src/shared/protocol.ts` changed by one comment. The files outside the 59 were left to the broad gate, which `gaps.md` names. At the same commit `pnpm run typecheck` in `apps/desktop` exited 0, and `node scripts/documents-check.mjs`, the command of `Fast checks`, exited 0.

`4bd3aa20a` came after those runs and rewords one sentence of `docs/architecture.md`, because the pull request check refuses a passage that stands in two policy documents. The documents' leg and the cases of `test/citations.test.ts` and `test/documents-check.test.ts` passed on it.

### Mutations

No census was needed: the phase renames and moves no unit. Each case of `apps/desktop/test/role-bundle-test-runner.test.ts` was seen red against a mutant of the text it reads, and so was the case of each changed message of the daemon and the window.

```
agentic mutate apps/desktop/role-bundle/agents/inspector.md --replace 'and it shows' 'and it proves' --replace 'rule holds where your prompt names no check' 'rule holds where your prompt names a check' --replace 'A change to the steps of the' 'A change to the words of the' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-insp3
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.6s)
```

```
agentic mutate apps/desktop/role-bundle/skills/core/SKILL.md --replace '| No merge without the broad gate |' '| No inspection without the broad run |' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-core
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/role-bundle/skills/implement/SKILL.md --replace 'The row opens' 'The row begins' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-impl
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/role-bundle/skills/agent-contract/SKILL.md --replace 'that check takes' 'that check skips' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-contract
red: the cases failed against the mutation (exit 1) (1.9s)
```

```
agentic mutate apps/desktop/src/daemon/chain/settlement.ts --replace 'goes on to each check owed on this machine and the inspection.' 'goes on to the broad gate.' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-settlement.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-set
red: the cases failed against the mutation (exit 1) (2.5s)
```

```
agentic mutate apps/desktop/src/renderer/view/new-inspection.ts --replace 'what changed where one is owed, each check owed on this machine' 'what changed where one is owed, the broad gate' --replace 'since its base, each check owed on this machine' 'since its base, the broad gate' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-new-inspection.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-new
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.7s)
```
