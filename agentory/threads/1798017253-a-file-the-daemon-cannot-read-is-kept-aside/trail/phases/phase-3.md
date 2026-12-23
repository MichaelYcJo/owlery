# Phase 3: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

## What this phase found

### Choices from the rows `left to the build`

- `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.settingHeld` answers which setting holds, and `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.accountFor` which account a session takes. The callers *Scope* item 4 names take the second, and what is sent of a repository and of a work item takes the first.
- `apps/desktop/src/daemon/accounts.ts#AccountStore.passOver` raises the next id. The store tells it the folders of `accounts/` as it is built, `AccountsSubject` the settings as it is built, and `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject` the pane records as it is built. The root builds the three before the daemon listens. The raise writes nothing, since each start reads the names again.
- The last sentence of the text for `accounts.json` reads: "A repository or a work item set to one of those accounts keeps that setting, and runs under System default until you choose another account or Owlery reads that list again."
- The cases stand in `apps/desktop/test/daemon-accounts.test.ts` (A1, A10, A16 to A19, A21), `apps/desktop/test/accounts.test.ts` (A10 in the store), `apps/desktop/test/daemon-conversations.test.ts` (A16 for a pane's start, a bring-in and a resume) and `apps/desktop/test/daemon-usage-hold.test.ts` (A16 for the hold on a usage limit). A20's removal is the case that stood.

### Departures and gaps

- **Gap: the ids an unread `accounts.json` names without a next id above them.** *Scope* item 5 names the file's ids, and *Judged by* lets nothing but a count be taken of it. Of a file that is a JSON object, the store takes the next id alone, above the one stated and above each id its accounts and its noted folders name. Grounds: an id is what the count is made of, and no account is taken. The round reads the result in `apps/desktop/src/daemon/accounts.ts#storedRead`.
- **Gap: a pane's record this build cannot read.** Its account's id is passed over too, since the record stays in the file, as `apps/desktop/src/daemon/pane-records.ts#PaneRecords` already does with the record's own id.
- The rule on the kept files in `docs/architecture.md` and its Korean edition said that a build before the rule writes over such a file. Earlier builds kept some of the files aside, so both editions now say that an earlier build can write over one. The sentence on the ids of a kept `accounts.json` now says that they are read of a JSON object alone.
- The nulls of H1 are in the table of `apps/desktop/test/state-file-stores.test.ts`: refused in `limits.json`, `stage-models.json` and `stage-ranges.json`, read in `budgets.json`.

### Shown able to fail

`<root>` is the repository's top and `<scratch>` a folder outside it. The mutants ran in `apps/desktop`. One mutant of `apps/desktop/src/daemon/accounts.ts` survived the first run, the stated next id left out, because no case stated one above every id. A line was added for it, and its later run is below.

```
agentic mutate src/daemon/accounts.ts --cwd <root>/apps/desktop --out <scratch>/mut-accounts.ts \
 --replace 'json.accounts), ...idsIn(json.adding)' 'json.accounts)' \
 --replace '...idsIn(json.accounts), ' '' \
 --replace '(isPassed(json.nextId) ? [json.nextId] : [])' '[]' \
 --replace 'this.passOver(this.folderIds());' '' \
 --replace 'if (isPassed(id)) this.stored' 'if (id !== id) this.stored' \
 --replace ' && Number.isSafeInteger((value as number) + 1)' '' \
 --replace 'filter((name) => /^\d+$/.test(name)).map(Number)' 'map((name) => parseInt(name, 10))' \
 --replace 'keeps that setting, and runs' 'loses that setting, and runs' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (386.5s)
```

```
agentic mutate src/daemon/daemon-accounts.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-accounts.ts \
 --replace 'this.accounts.passOver([...this.store.repositories().map(({ accountId }) => accountId), ...this.store.workItems().map(({ item }) => item.accountId)]);' '' \
 --replace 'passOver([...this.store.repositories().map(({ accountId }) => accountId), ' 'passOver([' \
 --replace ', ...this.store.workItems().map(({ item }) => item.accountId)])' '])' \
 --replace '&& this.accounts.holds(accountId) ? accountId' '? accountId' \
 --replace '{ accountId: this.settingHeld(workItem.accountId) }' 'workItem' \
 --replace '{ accountId: this.settingHeld(repository.accountId) }' 'repository' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (140.9s)
```

```
agentic mutate src/daemon/daemon-repositories.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-repositories.ts \
 --replace 'accountId: this.accountsSubject.settingHeld(accountId), personMerges' 'accountId, personMerges' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
red: the cases failed against the mutation (exit 1) (35.9s)
```

```
agentic mutate src/daemon/daemon-work-items.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-work-items.ts \
 --replace 'accountId: this.accountsSubject.settingHeld(item.accountId),' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
red: the cases failed against the mutation (exit 1) (31.4s)
```

```
agentic mutate src/daemon/daemon-role-sessions.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-role-sessions.ts \
 --replace 'this.accountsSubject.accountFor(own, item ?? { accountId: null }, repository)' '(own ?? item?.accountId ?? repository.accountId ?? this.accounts.defaultId())' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
red: the cases failed against the mutation (exit 1) (31.8s)
```

```
agentic mutate src/daemon/daemon-resume.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-resume.ts \
 --replace 'uses.accounts.passOver(uses.records.accountIds());' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
red: the cases failed against the mutation (exit 1) (26.9s)
```

```
agentic mutate src/daemon/pane-records.ts --cwd <root>/apps/desktop --out <scratch>/mut-pane-records.ts \
 --replace 'this.entries.map(({ raw }) => (raw as { accountId?: unknown } | null)?.accountId)' 'this.records().map(({ accountId }) => accountId)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts test/daemon-accounts.test.ts"
red: the cases failed against the mutation (exit 1) (26.8s)
```

```
agentic mutate src/daemon/daemon-panes.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-panes.ts \
 --replace 'this.accountsSubject.accountFor(own, held.item, held.repository)' '(own ?? held.item.accountId ?? held.repository.accountId ?? this.accounts.defaultId())' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-conversations.test.ts -t A16"
red: the cases failed against the mutation (exit 1) (12.5s)
```

```
agentic mutate src/daemon/daemon-conversations.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-conversations.ts \
 --replace 'this.uses.accountsSubject.accountFor(null, work.item, work.repository)' '(work.item.accountId ?? work.repository.accountId ?? this.uses.accounts.defaultId())' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-conversations.test.ts -t A16"
red: the cases failed against the mutation (exit 1) (5.0s)
```

```
agentic mutate src/daemon/daemon-chain-stage.ts --cwd <root>/apps/desktop --out <scratch>/mut-daemon-chain-stage.ts \
 --replace 'this.accountsSubject.accountFor(null, item, repository)' '(item.accountId ?? repository.accountId ?? 0)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-usage-hold.test.ts -t A16"
red: the cases failed against the mutation (exit 1) (32.6s)
```

```
agentic mutate src/daemon/stage-models.ts --cwd <root>/apps/desktop --out <scratch>/mut-stage-models.ts \
 --replace 'else if (model !== undefined)' 'else if (model !== undefined && model !== null)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts"
red: the cases failed against the mutation (exit 1) (3.0s)
```

```
agentic mutate src/daemon/stage-ranges.ts --cwd <root>/apps/desktop --out <scratch>/mut-stage-ranges.ts \
 --replace 'else if (value !== undefined)' 'else if (value !== undefined && value !== null)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts"
red: the cases failed against the mutation (exit 1) (3.3s)
```

```
agentic mutate src/daemon/machine.ts --cwd <root>/apps/desktop --out <scratch>/mut-machine.ts \
 --replace 'else if (set !== undefined)' 'else if (set !== undefined && set !== null)' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts"
red: the cases failed against the mutation (exit 1) (3.5s)
```

```
agentic mutate src/daemon/budgets.ts --cwd <root>/apps/desktop --out <scratch>/mut-budgets.ts \
 --replace 'place.tokens === null || ' '' \
 --replace 'place.usd === null || ' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file-stores.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.7s)
```

```
agentic mutate src/daemon/daemon-resume.ts --cwd <root>/apps/desktop --out <scratch>/mut2-resume \
 --replace 'this.uses.accountsSubject.accountFor(session.info.accountId ?? null, held.item, held.repository)' '(session.info.accountId ?? held.item.accountId ?? this.uses.accounts.defaultId())' \
 --replace 'this.uses.accountsSubject.accountFor(session.info.accountId ?? null, held.item, held.repository)' '(held.item.accountId ?? this.uses.accounts.defaultId())' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-conversations.test.ts -t A16"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (154.4s)
```

```
agentic mutate src/daemon/accounts.ts --cwd <root>/apps/desktop --out <scratch>/mut2-accounts \
 --replace '(isPassed(json.nextId) ? [json.nextId] : [])' '[]' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/accounts.test.ts"
red: the cases failed against the mutation (exit 1) (12.3s)
```

```
agentic mutate src/daemon/daemon-expected-spend.ts --cwd <root>/apps/desktop --out <scratch>/mut2-spend \
 --replace 'this.uses.accountsSubject.accountFor(null, workItem, repository)' '0' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-expected-spend.test.ts"
red: the cases failed against the mutation (exit 1) (23.3s)
```

### The runs

- At `d34201b09`, the files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, in one run of `node scripts/test-in-electron.mjs <files>` in `apps/desktop`: exit 0, 396 files passed and 5 skipped, 5333 cases passed and 14 skipped. The real path is among them: the cases A16 to A18 of `apps/desktop/test/daemon-accounts.test.ts` start a `Daemon` on a damaged `accounts.json`, then on the new file, then with the kept file put back.
- At `d34201b09`, `node scripts/test-in-electron.mjs test/role-bundle-app.test.ts`: exit 0, 6 cases passed. That file holds the joined text, which this phase changed.
- `cd6acf555` then changed one sentence in both editions of `docs/architecture.md`, one docstring and the changelog. At it, the files that read the document and those of the store, `node scripts/test-in-electron.mjs test/accounts.test.ts test/daemon-accounts.test.ts test/gate-leftovers.test.ts test/state-file-stores.test.ts test/tests-reading.test.ts test/usage-forecast.test.ts test/usage-hold.test.ts`: exit 0, 141 cases passed. `pnpm run typecheck`: exit 0.
- `340d35847` changed one word group of that sentence in `docs/architecture.md`. At its tree, `node scripts/documents-check.mjs`: exit 0. No test file was run again.
