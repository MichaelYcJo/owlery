# Phase 2: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

## What this phase found

### What phase 3 acts on

- `apps/desktop/src/daemon/accounts.ts#unreadSays` says today that a repository or a work item that was set to one of the accounts is no longer set to it. That is what the code does at this phase: `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject` still clears such a setting at the start. Phase 3 stops the clearing, so it rewrites the sentence, the case of `apps/desktop/test/daemon-accounts.test.ts` that opens "starts a repository and a work item set to an account under System default", and the words of `docs/architecture.md` and its Korean edition that say such a setting is cleared when the daemon starts.
- An unread `accounts.json` that states a `nextId` above the id of System default hands that number on (A10). One that states none starts again from the first id. The ids that settings and other files still name are *Scope* item 5, and this phase reads none of them.
- `apps/desktop/src/daemon/accounts.ts#AccountStore` takes the clock as its second argument, as each store of this phase does.

### Choices from the rows `left to the build`

- The words, as `what` / what the daemon started with / `lost` where the file could not be moved. For the settings judged by each value, `apps/desktop/src/daemon/state-file.ts#settingsSays` puts "all of" before `what` and says "started with those it could read" where a part was read, and "started with none" where nothing was.

| File | What | Started with | Lost |
|---|---|---|---|
| `accounts.json` | its list of accounts | System default alone | no change to the accounts |
| `budgets.json` | the budgets you set | as `settingsSays` | no change to the budgets |
| `limits.json` | the limits you set for this machine | as `settingsSays` | no change to the limits |
| `stage-models.json` | the default models you set for the stages | as `settingsSays` | no change to the default models |
| `stage-ranges.json` | the model ranges you set for the stages | as `settingsSays` | no change to the model ranges |
| `keep-awake.json` | your choice of when to keep the Mac awake | "While an agent works" | no change to that choice |
| `ready-worktrees.json` | its list of the repositories that keep a worktree ready | as `settingsSays` | no change to that list |
| `last-look.json` | its note of when you last looked | none | no later look |
| `record-times.json` | the times it first read each decision and question at | none, so the age of each starts again | no such time |
| `agent-memory.json` | its measurements of the agents' memory | none | no measurement |

- The status line names them in this order: the five stores of phase 1, with the accounts second, then the settings in the order of the table, then the three measures. It names the measures because the first row of `frame/questions.md` is open and its default names them.
- The comments and docstrings that said a file is read as none, now with what becomes of the file: the docstring of each of the ten stores, the head of `apps/desktop/src/daemon/ready-worktrees-file.ts`, and `apps/desktop/src/daemon/stage-models.ts#personalDefaults` with `apps/desktop/src/daemon/stage-ranges.ts#personalRanges`, which a pane's chain command calls and which move nothing (A14).
- One table of cases for the ten stores stands in the new `apps/desktop/test/state-file-stores.test.ts`. What only the accounts do stands in `apps/desktop/test/accounts.test.ts`.

### Departures and gaps

- **Gap: a value under a known key that is null.** In `limits.json`, `stage-models.json` and `stage-ranges.json` a null makes the file unread, since those stores write set keys only. In `budgets.json` a null `tokens` or `usd` reads, since that store writes it. Grounds: H1 judges a value the build does not read, and each store's own writes say which null it reads. No case hands the first three a null. The round reads the result in `apps/desktop/src/daemon/machine.ts#capsRead`, `apps/desktop/src/daemon/stage-models.ts#defaultsRead` and `apps/desktop/src/daemon/stage-ranges.ts#rangesRead`.
- The case of `apps/desktop/test/budgets-store.test.ts` that opened "names the file in the log where it stands and cannot be read" is gone, which *Removes* does not name. The table's case for a refused file holds the same fact for `budgets.json`, the mode 000 file among its files.
- `readKeepings` and `writeKeepings` of `apps/desktop/src/daemon/ready-worktrees-file.ts` had only cases as callers once the keeper held `ReadyFile`, so they stand in the new `apps/desktop/test/ready-file.ts`.
- `apps/desktop/test/stage-models.test.ts`, `apps/desktop/test/stage-ranges.test.ts`, `apps/desktop/test/last-look.test.ts` and `apps/desktop/test/record-times.test.ts` each hold a case that makes a write fail with a folder at the file's own path. The folder stood there before the store started, and it is now a file the store cannot read, so it is moved. The cases make the folder after the start.
- `apps/desktop/test/chain-command-stages.test.ts` was past the guide of its lines at the base, and A14's case adds to it. The case stays there because it drives the same command over the same run folder as the file's other cases.
- The text for `last-look.json` first said that nothing is marked as changed. That was false: with no look, `apps/desktop/src/renderer/view/decisions.ts#decisionMark` counts each decision that stands. The text says "started with none" since `25f26332c`.

### Shown able to fail

`<root>` is the repository's top and `<scratch>` a folder outside it. The mutants ran in `apps/desktop`.

The daemon's and the accounts' cases, seen red against the code before the phase. Five of the six cases the name filter takes failed there, and the sixth is a case the phase left as it was. `apps/desktop/test/state-file-stores.test.ts` was not in the run, since it hands the stores a clock and calls `setAside()`, which they did not have there. The mutants below hold its cases:

```
agentic red --from 2e8c554a2 --timeout 160 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-repositories.test.ts test/daemon-accounts.test.ts test/accounts.test.ts test/daemon-budgets.test.ts -t 'could not read at its start|cannot read|does not read, naming'" apps/desktop/src
agentic red: red (exit 1 with the paths as 2e8c554a2 holds them, exit 0 at HEAD 48fb66273; 0 of 1 paths did not stand at 2e8c554a2, and 0 files of HEAD's were taken out; 17.7s)
```

Each store's judgment, first write and later write, the join of the texts, the clock each store is handed, and the reading of a pane's chain command. Three mutants of `apps/desktop/src/daemon/budgets.ts` and three of `apps/desktop/src/daemon/ready-worktrees-file.ts` survived a first run, each a value of one place that no case damaged. The table took a file for each, and the runs below are the later ones:

```
agentic mutate src/daemon/accounts.ts --cwd <root>/apps/desktop --out <scratch>/mut-accounts.ts --replace 'nextId > SYSTEM_DEFAULT_ID ?' 'false ?' \
 --replace 'this.stored.nextId = read.nextId;' '' \
 --replace 'this.file.renew(() => JSON.stringify(this.stored));' '' \
 --replace 'aside.keptAs === null) throw' 'aside.keptAs === "") throw' \
 --replace 'is no longer set to it, and runs' 'is still set to it, and runs' \
 --replace 'Number.isSafeInteger(nextId)' 'Number.isInteger(nextId)' \
 --replace ': null, unread: true }' ': null, unread: false }' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (48.9s)
```

```
agentic mutate src/daemon/machine.ts --cwd <root>/apps/desktop --out <scratch>/mut-machine.ts --replace 'else if (set !== undefined) unread = true;' '' \
 --replace 'JSON.stringify(this.kilobytes())' '"[]"' \
 --replace 'this.file.renew(() => this.text());' '' \
 --replace 'if (!Array.isArray(json)) return { taken: null, unread: true };' 'if (!Array.isArray(json)) return { taken: null, unread: false };' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.9s)
```

```
agentic mutate src/daemon/stage-models.ts --cwd <root>/apps/desktop --out <scratch>/mut-stage-models.ts --replace 'else if (model !== undefined) unread = true;' '' \
 --replace 'this.file.renew(() => this.text());' '' \
 --replace '|| Array.isArray(json)) return' ') return' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.2s)
```

```
agentic mutate src/daemon/stage-ranges.ts --cwd <root>/apps/desktop --out <scratch>/mut-stage-ranges.ts --replace 'else if (value !== undefined) unread = true;' '' \
 --replace 'this.file.renew(() => this.text());' '' \
 --replace '|| Array.isArray(json)) return' ') return' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.1s)
```

```
agentic mutate src/daemon/keep-awake.ts --cwd <root>/apps/desktop --out <scratch>/mut-keep-awake.ts --replace ': { taken: null, unread: true }' ': { taken: null, unread: false }' \
 --replace 'this.file.write(' 'void (' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (8.3s)
```

```
agentic mutate src/daemon/last-look.ts --cwd <root>/apps/desktop --out <scratch>/mut-last-look.ts --replace ': { taken: null, unread: true }' ': { taken: null, unread: false }' \
 --replace 'this.file.write(' 'void (' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (34.1s)
```

```
agentic mutate src/daemon/record-times.ts --cwd <root>/apps/desktop --out <scratch>/mut-record-times.ts --replace ': { taken: null, unread: true }' ': { taken: null, unread: false }' \
 --replace 'this.file.write(' 'void (' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (21.9s)
```

```
agentic mutate src/daemon/state-file.ts --cwd <root>/apps/desktop --out <scratch>/mut-state-file.ts --replace 'refused.partly ? `all of' 'false ? `all of' \
 --replace 'refused.partly ? "started with those' 'false ? "started with those' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts test/accounts.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.0s)
```

```
agentic mutate src/daemon/daemon-wiring-clients.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-wiring-clients.ts --replace 'parts.accounts.setAside(),' '' \
 --replace 'parts.budgets.store.setAside(),' '' \
 --replace 'parts.machine.setAsides().limits,' '' \
 --replace 'parts.stageModels.setAside(),' '' \
 --replace 'parts.stageRanges.setAside(),' '' \
 --replace 'parts.machine.setAsides().keepAwake,' '' \
 --replace 'parts.ready.setAside(),' '' \
 --replace 'parts.lastLook.setAside(),' '' \
 --replace 'parts.times.setAside(),' '' \
 --replace 'parts.machine.setAsides().memory,' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-repositories.test.ts"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (131.8s)
```

```
agentic mutate src/daemon/daemon-wiring-load.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-wiring-load.ts --replace 'AccountStore(options.runDir, options.now)' 'AccountStore(options.runDir)' \
 --replace 'StageModelsStore(options.runDir, options.now)' 'StageModelsStore(options.runDir)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-repositories.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (38.9s)
```

```
agentic mutate src/daemon/chain-command-stages.ts --cwd <root>/apps/desktop --out <scratch>/mut-chain-command-stages.ts --replace 'personalDefaults(runFolder(context))(role.stage)' 'null' \
 --replace 'personalRanges(runFolder(context))(role.stage)' '{ lowest: "opus", highest: null }' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/chain-command-stages.test.ts -t A14"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.1s)
```

```
agentic mutate src/daemon/budgets.ts --cwd <root>/apps/desktop --out <scratch>/mut2-budgets.ts --replace 'if (place === undefined) return true;' 'return true;' \
 --replace 'tokensOf(place.tokens) !== null)' 'true)' \
 --replace 'usdOf(place.usd) !== null)' 'true)' \
 --replace ' && placeReads(workItem)' '' \
 --replace 'stages === undefined || (isObject(stages) &&' 'stages === undefined || !isObject(stages) || (' \
 --replace 'if (!isObject(json)) return { taken: null, unread: true };' 'if (!isObject(json)) return { taken: null, unread: false };' \
 --replace 'this.file.renew(() => this.text());' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (13.0s)
```

```
agentic mutate src/daemon/ready-worktrees-file.ts --cwd <root>/apps/desktop --out <scratch>/mut2-ready-worktrees-file.ts --replace 'unread: taken.size < entries.length' 'unread: false' \
 --replace 'keepings.unread || going.unread' 'keepings.unread' \
 --replace 'keepings.unread || going.unread' 'going.unread' \
 --replace 'return { taken: new Map(), unread: true };' 'return { taken: new Map(), unread: false };' \
 --replace 'this.file.renew(() => keptText(this));' '' \
 --replace 'this.file.write(keptText(this));' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (27.7s)
```

```
agentic mutate src/daemon/chain-command-setup.ts --cwd <root>/apps/desktop --out <scratch>/mut2-chain-command-setup.ts --replace 'personalDefaults(runFolder(context))' '() => { throw new Error("x"); }' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/chain-command-stages.test.ts -t A14"
red: the cases failed against the mutation (exit 1) (6.7s)
```

```
agentic mutate src/daemon/stage-models.ts --cwd <root>/apps/desktop --out <scratch>/mut2-stage-models.ts --replace 'const { taken } = readStateFile(join(runDir, STAGE_MODELS_FILE), defaultsRead);' 'const taken = new StageModelsStore(runDir);' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/chain-command-stages.test.ts -t A14"
red: the cases failed against the mutation (exit 1) (9.5s)
```

```
agentic mutate src/daemon/stage-ranges.ts --cwd <root>/apps/desktop --out <scratch>/mut2-stage-ranges.ts --replace 'const { taken } = readStateFile(join(runDir, STAGE_RANGES_FILE), rangesRead);' 'const taken = new StageRangesStore(runDir);' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/chain-command-stages.test.ts -t A14"
red: the cases failed against the mutation (exit 1) (6.6s)
```

```
agentic mutate src/daemon/daemon-machine.ts --cwd <root>/apps/desktop --out <scratch>/mut3-machine \
 --replace 'KeepAwakeStore(options.runDir, options.now)' 'KeepAwakeStore(options.runDir)' \
 --replace 'LimitsStore(options.runDir, options.now)' 'LimitsStore(options.runDir)' \
 --replace 'AgentMemoryStore(options.runDir, options.now)' 'AgentMemoryStore(options.runDir)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-repositories.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (274.8s)
```

```
agentic mutate src/daemon/daemon-wiring-load.ts --cwd <root>/apps/desktop --out <scratch>/mut3-load \
 --replace 'StageRangesStore(options.runDir, options.now)' 'StageRangesStore(options.runDir)' \
 --replace 'LastLook(options.runDir, options.now)' 'LastLook(options.runDir)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-repositories.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.0s)
```

```
agentic mutate src/daemon/daemon-wiring-sessions.ts --cwd <root>/apps/desktop --out <scratch>/mut3-sess \
 --replace 'RecordTimes(options.runDir, options.now)' 'RecordTimes(options.runDir)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-repositories.test.ts"
red: the cases failed against the mutation (exit 1) (18.9s)
```

The clock handed to `BudgetsStore` and to `ReadyFile` was not mutated. The joined case of `apps/desktop/test/daemon-repositories.test.ts` compares the name of each kept file with the daemon's clock, theirs among them.

### The runs

- At `48fb66273`, the files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, in one run of `node scripts/test-in-electron.mjs <files>` in `apps/desktop`: exit 0, 299 files passed and 3 skipped, 4031 cases passed and 9 skipped.
- `25f26332c` then changed the text for `last-look.json`, the two cases that hold it and the breaks of lines in two docstrings. At it, `node scripts/test-in-electron.mjs test/state-file-stores.test.ts test/last-look.test.ts test/record-times.test.ts test/machine.test.ts test/daemon-repositories.test.ts test/daemon-record-reads.test.ts`: exit 0, 144 cases passed. The other files of the first run were not run again.
- At `25f26332c`, `node scripts/test-in-electron.mjs test/role-bundle-app.test.ts test/machine-dialog.test.ts`: exit 0, 21 cases passed. The real path of #281 is among them: the built app over a damaged `repositories.json` and `accounts.json` draws both texts in the status line, the repositories first, and both kept files stand on the disk.
- At `25f26332c`, `pnpm run typecheck` and `node scripts/documents-check.mjs`: exit 0.
