# Phase 1: 1797457426-usage-window-forecast

## What this phase found

**The frame holds, and phase 1 is built to it as written.** The frame's account of the tree at `77ade5581` was read against HEAD before the build. `git grep -n "setLimit" -- apps/desktop/src` printed the two callers G2 names, `apps/desktop/src/daemon/daemon-role-sessions.ts` and `apps/desktop/src/daemon/daemon-accounts.ts`, and no other caller of the store's `setLimit`. The store's guard of an entry and its whole write stand as G3 reads them. The plan's *Judgments of the run* held no correction row. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**G13 names one case that compares an exact object, and other cases compared one too, so each gained the new fields.** G13 names the case of `apps/desktop/test/accounts.test.ts` that compares `accounts.json` whole. Cases that compare a stored account or a listed account whole also failed once the store kept `history` and listed `forecasts`, in `apps/desktop/test/accounts.test.ts`, `apps/desktop/test/daemon-accounts.test.ts` and `apps/desktop/test/daemon-made-accounts.test.ts`, with the shared `SYSTEM_DEFAULT` of `apps/desktop/test/accounts-cases.ts`. Each object gained `history: []`, `forecasts: []` or `systemHistory: []` and kept every assertion it held, so no case was removed or narrowed. The objects are those the runs of those files failed on once the store's code had changed and before their tests had, all in commit `31997b455`, and the wide run below holds every file that reads the store. The round reads the diff of those files for that claim.

**Choice from `frame/plan.md` *Alternatives considered* row 17: a window's history holds at most 48 values (`apps/desktop/src/daemon/usage-history.ts#HISTORY_BOUND`).** A headless session hands a value over at each turn, so a busy 5-hour window can receive hundreds. At 48 values of about 100 bytes, one window's history stays near 5 KB in a file the store writes whole at each value, and a reader of H1 such as #1101 still reads the period's first value and its newest 47. The forecast reads only the first value and the newest, which stay whatever the count is (S4). No reader of H1 reads the count, as the row states, so no reader is named.

**Choice from row 20: the places outside the policy root that state what the store keeps or what `accounts.json` holds.** Two searches listed them at HEAD. `git grep -n "accounts\.json" -- ':!agentory/threads' ':!*.test.ts' ':!docs/*.md'` printed lines of `apps/desktop/src/daemon/accounts.ts`, `apps/desktop/src/daemon/daemon.ts` and `apps/desktop/test/screenshots-app.ts`. `git grep -n -i "limit value\|last value\|limit values" -- apps/desktop/src apps/desktop/role-bundle scripts README.md 'docs/*.md' ':!*.ko.md'` printed the comments of the last value of each window, which hold, since `limits` keeps its meaning. The phase changed three of them: the comment over `Stored` and the comment on `StoredAccount.history` in `apps/desktop/src/daemon/accounts.ts`, and the comment on `accountsMessage` in `apps/desktop/src/daemon/daemon-accounts.ts`, which now names the forecasts. The line of `apps/desktop/src/daemon/daemon.ts` names the file and not what it holds. The scene of `apps/desktop/test/screenshots-app.ts` writes no history yet, which is phase 3's (*Scope* item 6). The proofer reads each of these.

**For phase 2: the daemon sends `forecasts` with every account, an empty list where no window has a forecast.** `AccountStore.listed` reads the forecasts each time it lists the accounts, so `ready` and every `accounts` message carry them. An item stands whatever `reachesAt` is, a time after the reset among them (H2). A forecast is read from the history alone: a value with no share leaves the history and the forecast as they stand, while it still replaces the window's last value in `limits` (S3). So a window whose last value says `reached` with no share keeps the forecast of its period, and phase 2's row says nothing of it because its status is `reached` (S11).

**The histories of all windows stand in one list in the order the values arrived.** A value that begins a period takes out every older value of its window and leaves the other windows' values where they stand. A history read from a file past the bound is cut to the bound at the next value of that window, and not at the read.

**Mutation claims.** In each command below, `<scratch>` is the crafter's scratch folder of this phase, and each ran in `apps/desktop` of the worktree under the stripped environment `bash -c` gives, as the release's crafter instructions ask. The units the phase adds, `usage-history.ts#withValue`, `#inHistory` and `#HISTORY_BOUND`, were broken eight ways and each mutant turned `test/usage-history.test.ts` red:

```
agentic mutate src/daemon/usage-history.ts --replace "return value.used !== null && value.resetsAt !== null;" "return value.used !== null;" --replace "return value.used !== null && value.resetsAt !== null;" "return value.resetsAt !== null;" --replace "value.at >= newest.resetsAt" "value.at > newest.resetsAt" --replace "if (newest !== undefined && value.at >= newest.resetsAt) for" "if (false) for" --replace "own.length + 2 - bound" "own.length + 1 - bound" --replace "own.slice(1, Math.max" "own.slice(0, Math.max" --replace "kept.window === value.window" "true" --replace "export const HISTORY_BOUND = 48;" "export const HISTORY_BOUND = 1;" --tests "node scripts/test-in-electron.mjs test/usage-history.test.ts --bail 1" --out "<scratch>/mut-history"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (18.4s)
```

`usage-forecast.ts#forecastsOf` was broken eleven ways, each mutant red under `test/usage-forecast.test.ts`:

```
agentic mutate src/daemon/usage-forecast.ts --replace "newest.at <= first.at" "newest.at < first.at" --replace "first === undefined || newest === undefined || newest.at <= first.at" "first === undefined || newest === undefined" --replace "(newest.used - first.used)" "(newest.used - 0)" --replace "((newest.at - first.at) / HOUR_MS)" "((newest.at - 0) / HOUR_MS)" --replace "perHour > 0 ?" "perHour >= 0 ?" --replace "((1 - newest.used) / perHour)" "((1 - first.used) / perHour)" --replace "newest.at + ((1" "first.at + ((1" --replace "kept.window === window" "true" --replace "resetsAt: newest.resetsAt" "resetsAt: first.resetsAt" --replace "from: first.at" "from: newest.at" --replace "for (const { window } of limits)" "for (const { window } of [...limits].reverse())" --tests "node scripts/test-in-electron.mjs test/usage-forecast.test.ts --bail 1" --out "<scratch>/mut-forecast"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (8.7s)
```

The seams the phase touches are the store's calls into the two modules and its reads of the two new fields of `accounts.json`: `accounts.ts#AccountStore.setLimit`'s two calls of `withValue`, `accounts.ts#AccountStore.listed`'s two calls of `forecastsOf`, `accounts.ts#historyOf`'s filter, and the constructor's reads of `history` and `systemHistory`. The batch that also named `test/daemon-accounts.test.ts` gave no verdict: its run against the file as it stood waited for the machine's slots, which other worktrees' runs held, past the bound of 300 s. The breaks then ran under the `logic` files of both sides of each seam, `test/accounts.test.ts` on the store's side and the modules' own files on the other. Two breaks survived, System default's call of `forecastsOf` and the read of `systemHistory`:

```
agentic mutate src/daemon/accounts.ts --replace "else account.history = withValue(account.history, value);" "else account.history = account.history;" --replace "this.stored.systemHistory = withValue(this.stored.systemHistory, value);" "this.stored.systemHistory = this.stored.systemHistory;" --replace "forecasts: forecastsOf(kept, history)" "forecasts: []" --replace "forecasts: forecastsOf(this.stored.systemLimits, this.stored.systemHistory)" "forecasts: []" --replace "limitsOf(value).filter(inHistory)" "limitsOf(value)" --replace "history: historyOf(history)" "history: []" --replace "systemHistory: historyOf(value.systemHistory)" "systemHistory: []" --tests "node scripts/test-in-electron.mjs test/accounts.test.ts test/usage-history.test.ts test/usage-forecast.test.ts --bail 1" --out "<scratch>/mut-accounts-2"
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (71.7s)
```

The case of `test/accounts.test.ts` that opens "adds each value that holds a share and a reset time to its window's history" then gave System default two values and asserted its forecast, from the store that kept them and from a second store that reads the file (commit `fc073d84f`). Both breaks were shown red after it. The read of `systemHistory`, in a batch whose other mutant gave no verdict for the same wait:

```
agentic mutate src/daemon/accounts.ts --replace "forecasts: forecastsOf(this.stored.systemLimits, this.stored.systemHistory)" "forecasts: []" --replace "systemHistory: historyOf(value.systemHistory)" "systemHistory: []" --tests "node scripts/test-in-electron.mjs test/accounts.test.ts test/usage-history.test.ts test/usage-forecast.test.ts --bail 1" --out "<scratch>/mut-accounts-3"
agentic mutate: 2 mutants, 1 red, 0 SURVIVED, 1 with no verdict (435.1s)
```

System default's call of `forecastsOf`, run again alone with a longer bound:

```
agentic mutate src/daemon/accounts.ts --timeout 1500 --replace "forecasts: forecastsOf(this.stored.systemLimits, this.stored.systemHistory)" "forecasts: []" --tests "node scripts/test-in-electron.mjs test/accounts.test.ts test/usage-history.test.ts test/usage-forecast.test.ts --bail 1" --out "<scratch>/mut-accounts-4"
red: the cases failed against the mutation (exit 1) (187.1s)
```

**The new cases of `test/daemon-accounts.test.ts` were seen red against the store as it stood before the change.** Their group opens "when an account's window would reach its limit", and both cases failed on their assertion of `forecasts`:

```
agentic red --timeout 1500 --from 1ea293256 --tests "node scripts/test-in-electron.mjs test/daemon-accounts.test.ts -t \"when an account.s window\"" src/daemon/accounts.ts
agentic red: red (exit 1 with the paths as 1ea293256 holds them, exit 0 at HEAD fc073d84f; 0 of 1 paths did not stand at 1ea293256, and 0 files of HEAD's were taken out; 138.8s)
```

**The issue's first *Done when* item ran on its real path with the fake adapter.** The case of `test/daemon-accounts.test.ts` that opens "keeps the values two refreshes hand over at two readings of the daemon's clock" starts a daemon on a run folder, has two refreshes hand over values at two readings of the daemon's clock, starts a daemon again on that folder, and reads the history from `accounts.json` and the forecast from `ready`'s accounts. The run with Claude Code's own values is the orchestrator's, in `gaps.md`.

**The phase's runs, at commit `fc073d84f`.** Each ran in `apps/desktop` under the stripped environment, with `<paths>` the paths `git diff --name-only 1ea293256 HEAD` printed and `<files>` the files the listing printed for them that are not of the layer `app`. `node scripts/test-in-electron.mjs` ran each file the listing names but the built-app files, which `test:app` runs. The listing named every built-app file, since `src/daemon/` and `src/shared/` stand in the graph of the app's bundle. The listing printed 196 files: 57 of the layer `app` and 139 of the other layers, with `test/usage-history.test.ts`, `test/usage-forecast.test.ts`, `test/accounts.test.ts`, `test/daemon-accounts.test.ts`, `test/file-sizes.test.ts` and `test/citations.test.ts` among them.

```
node apps/desktop/scripts/tests-reading.mjs <paths>
(exit 0, 196 lines)
node scripts/test-in-electron.mjs <files>
      Tests  1541 passed (1541)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-accounts.test.ts test/daemon-made-accounts.test.ts
      Tests  30 passed (30)
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  1 failed | 370 passed | 13 skipped (384)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts
      Tests  21 passed (21)
pnpm run typecheck
(exit 0)
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The slowed run took `test/daemon-made-accounts.test.ts` too. Its layer is `pty`, not `daemon` as the plan's cell names, and its cases changed, so `docs/testing.md` *The runs of a work item* gives it the slowed run.

**`test/work-item-form.test.ts` failed in one run of two, and the phase did not chase it.** In the batch of built-app files, its case that opens "checks out a local branch the person picked" failed with "the window never showed the view of the work item golden-owl". The batch had waited 152.4 s for the machine's slots, which other worktrees' runs held. The file passed all 21 cases alone at the same commit. The case reads a checkout of a branch, and nothing it reads is an account, a limit value or the forecast. Judged against `agents/crafter.md` *The broad gate is not yours, and its label is*, which has a builder not chase a file failing in one run of two: it is named for the orchestrator.

**The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was made.**
