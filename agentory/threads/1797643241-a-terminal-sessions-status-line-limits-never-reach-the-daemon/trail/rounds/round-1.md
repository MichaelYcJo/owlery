# Review round 1: 1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon

```aicd
target: d3b47272e against origin/release/v0.11.0
```

Facts carried rather than re-established: none, since this is the work item's first round. `<scratch>` below is this round's scratch directory, outside the repository.

## Findings

### 1. A status line send of a pane's old process that lands after a change of the pane's account is kept under the new account

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-status-lines.ts:45-46`, `apps/desktop/src/daemon/adapters/claude-status-line.ts:44`, `apps/desktop/src/daemon/hooks.ts:255`, `apps/desktop/test/daemon-status-lines.test.ts:86`
evidence: read `apps/desktop/src/daemon/daemon-status-lines.ts:45-62`, `apps/desktop/src/daemon/daemon-panes.ts:440`, `apps/desktop/src/daemon/daemon-panes.ts:465`, `apps/desktop/src/daemon/daemon-panes.ts:671`; executed `node <scratch>/test_tmp_nc_end.mjs <scratch> "<Owlery's status line command>"`
```

Why it matters: the crafter named this race and left it. It is a defect of this work, because the new subject decides which account a value belongs to, and it decides wrongly here.

`StatusLinesSubject.take` reads the account from the pane's current `info.accountId` at the moment the send arrives (`daemon-status-lines.ts:46`). Nothing in the send ties it to the process that made it. The send names the pane's id alone (`claude-status-line.ts:44`). A change of account kills the old process. At its exit, `statusLines.ended(id)` runs (`daemon-panes.ts:671`). Then `changeAccount` calls `relaunch` (`daemon-panes.ts:440`), which sets `info.accountId` to the new account at once (`daemon-panes.ts:465`). The status line send runs in the background and outlives the old process. The probe timed it: the hook socket saw the send's end 42 to 71 ms after the command started. In one run of five it came 22 ms after the command had already exited. So a status line run in the last tens of milliseconds before the exit can land after `relaunch`. The window is narrow. A person's `refreshInterval`, which the pane keeps (design G3), runs the line every interval whether or not anything happens, so the window is open at whatever moment the person changes the account.

The old account's `five_hour` and `seven_day` values are then written under the new account, with the daemon's clock as their time. They are also written into the pane's `last` map, which `ended` had just cleared. The usage panel shows the old account's share for the new account. The forecast takes it into the new account's history. The hold reads it before each stage of the daemon's chain under that account (`docs/architecture.md` *Reading usage limits*). Where the old account stood at or above the threshold, the new account's chains are held until that window's reset time. For `seven_day` that can be days. The hold lifts only when a newer value arrives for the new account. The reverse case lets a chain start under an account that is in fact at its limit. No case holds the race. The crafter's own account says so (`trail/phases/phase-1.md` *A limit the build left*).

The fix below ties each send to the account its process was launched under. The daemon then keeps nothing from a send whose account is no longer the pane's. The names marked are not in the tree. The fix reaches each statement of the wire: the command's first line, its reader, the subject's `take`, the hook server's listener type, and the pane's environment with `PANE_VARIABLES`, so `withoutPaneVariables` drops the new variable too. The docstrings of `statusLineCommand`, `statusLineOf` and `take` state the wire, and they change with it. It assumes no OS precondition beyond the ones the command already has.

```ts
// hooks.ts: the pane's environment carries the account it was launched under
export const PANE_VARIABLES = { /* ...as now..., */ statusLine: STATUS_LINE_VARIABLE, account: "OWLERY_PANE_ACCOUNT" /* NAME NOT IN TREE */ } as const;
// paneCommands, in env, beside the person's command:
...(start.accountId === undefined || start.accountId === null ? {} : { [PANE_VARIABLES.account]: String(start.accountId) }), // PaneStart.accountId: NAME NOT IN TREE; daemon-panes.ts gives it from `accountId` at a start and from `to` at `relaunch`

// claude-status-line.ts: the mark line names it
const send = `{ { printf '${STATUS_LINE_MARK} %s %s\\n' "$OWLERY_PANE_ID" "\${OWLERY_PANE_ACCOUNT-}"; printf '%s' "$j"; } | ... ; } >/dev/null 2>&1 &`;
// statusLineOf reads `^status-line (\d+) (\d*)$` and gives { paneId, accountId: number | null, json }

// daemon-status-lines.ts
take(paneId: number, launchedUnder: number | null, json: Record<string, unknown>): void {
  const accountId = this.uses.sessions.get(paneId)?.info.accountId ?? null;
  // A send of a process launched under another account, which a change of the pane's account ended, keeps nothing.
  if (accountId === null || accountId !== launchedUnder) return;
  // ...as now
}
```

The case belongs in `apps/desktop/test/daemon-status-lines.test.ts`, beside the case at line 86. It lists pane 7 under account B, and calls `take` naming account A. It asserts that account B keeps nothing, that nothing is sent, and that `staged` is empty. It is red against the code at the target, which keeps the value under B.

```aicd
verdict: fixed 285a3bc97
answer: The finding holds against the frame and the issue: `frame/design.md` *Scope* item 3 keeps a value "under the account the pane runs under", and a value of the old account kept under the new one breaks that, so the fix is this work's. The fix adds no unit the frame does not hold, since the wire and the pane's variable are `left to the build` rows of `frame/plan.md` *Alternatives considered*: `PaneStart` gains the field `accountId`, given by `daemon-panes.ts#paneStart` from the account a start or a `relaunch` launches under; `paneCommands` puts it in `OWLERY_STATUS_LINE_ACCOUNT`, a key `statusLineAccount` of `PANE_VARIABLES`, so `withoutPaneVariables` drops it, for a pane that takes the status line settings; Owlery's command sends it on the first line, `status-line <pane id> <account id or nothing>`; `statusLineOf` reads it; the listener, `Daemon.statusLine` and `StatusLinesSubject.take` carry it; and `take` keeps nothing where the pane's account now is not the send's. The paste-ready fix was read and written in other words in one place: the variable is not `OWLERY_PANE_ACCOUNT`, which `apps/desktop/test/pane-status-line.test.ts` reads as the signed-in folder of the person's run, so a pane started there would carry a folder in the account's place. The reading of the first line replaces a mechanism, and the old form's inputs are: a line with the mark and a pane's id, dropped, since only this branch's own command sent it and no released build did, held by the case of `statusLineOf` that now reads `status-line 7` alone as no status line; a pane's id that is no number, a JSON cut short, a JSON that is no object and a hook's event, each kept and held by the same case. The race's case is `apps/desktop/test/daemon-status-lines.test.ts` "keeps nothing, with the stages too, and sends nothing for a send of a process launched under another account": it holds the first actor inside the window by listing pane 7 under System default, the state `relaunch` leaves, and calling `take` with the send of a process launched under account 3, the old process's send that lands after the change; with the guard taken out (`if (accountId === null) return;`) it fails at its read of the kept values, line 100, and it then keeps the next send of System default. Each other break was red: the send without the account and `statusLineOf` reading no account (`claude-status-line.test.ts`), the variable left out of the pane's environment, the listener handed no account and the key taken out of `PANE_VARIABLES` (`claude-status-line.test.ts`, `hooks-commands.test.ts`), `paneStart` naming no account (the daemon case of `daemon-status-lines.test.ts`, at its read of the start's account), `Daemon.statusLine` handing `take` no account (the same case, at its wait for the kept value), and `main.ts` handing the daemon no account (`role-bundle-app.test.ts`, at its wait for the accounts); no mutant survived. `docs/architecture.md` *Reading usage limits*, its Korean edition and `changelog.md` now say that a send of a process launched under another account is not kept. `trail/phases/phase-1.md` *What this phase found* states the first line as `status-line <pane id>` and names this race as a limit left; both read true of `e51fe6f61`, the phase's Status commit, and HEAD holds the account on the line and the guard. Runs at `c54a5f8df` in `apps/desktop`: `pnpm run typecheck` exit 0; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the five changed test files of the fix 53 passed, exit 0; under `OWLERY_TEST_SLOW=1` over `claude-status-line`, `daemon-status-lines` and `daemon-creation-panes` 24 passed, exit 0; `pnpm run pane:status-line` 1 passed and 1 skipped, exit 0.
location: `apps/desktop/src/daemon/daemon-panes.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/main.ts`, `apps/desktop/test/claude-status-line.test.ts`, `apps/desktop/test/hooks-commands.test.ts`, `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/pane-status-line.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. No case holds that the built daemon gives a Claude Code pane the settings that name Owlery's status line command

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/main.ts:99`, `apps/desktop/test/role-bundle-app.test.ts:242`, `apps/desktop/test/daemon-files-app.test.ts:80`
evidence: executed `agentic mutate apps/desktop/src/daemon/main.ts --replace "carriedIn(carried), runner, statusLineFile)" "carriedIn(carried), runner)" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts test/daemon-files-app.test.ts -t 'Claude Code pane on the Owl Chain|opens a pane through the copy'" --cwd apps/desktop --timeout 1500 --out <scratch>/break-main-2`
```

Why it matters: *Scope* item 1 and H1 say that a Claude Code pane whose person's command the daemon read takes `claude-hooks-status-line.json`. In the product, only `main.ts:99` makes that happen: it hands the file to `paneCommands`. The round broke that seam by dropping the argument. With the break, every pane of the built daemon takes `claude-hooks.json`, and no pane's status line ever reaches the daemon. That is the whole of the issue's second *Done when* item. Both cases that start the built daemon and read a pane's command passed against the break, and `agentic mutate` printed `SURVIVED`. This is the *Regression test* row's `should` of `skills/code-review/SKILL.md` *Probes and regression tests*. The break was run against those two files, the ones whose cases read a built daemon's pane command. `git grep` for `--settings` over `apps/desktop/test` lists no other file that starts the built daemon and reads the flag. That listing is a search, so it is a sample.

The build gave both built-app cases that read a pane's command user settings that hold no JSON (`role-bundle-app.test.ts:242`, `daemon-files-app.test.ts:80`). That keeps those cases independent of when the adapter's lookup answers (`trail/phases/phase-1.md` *Gaps of the frame the build filled*). It also means that no case reads the built daemon's choice of settings file. The status line half of `role-bundle-app.test.ts`'s case hands the socket a send from its stand-in shell. That send does not pass through the settings the pane took. The phase's break list covers `main.ts`'s `hooks.onStatusLine` line, and not this one. The stand-in case of `pane-status-line.test.ts` builds its own `paneCommands` with the file. So it does not reach `main.ts` either.

The case belongs in `apps/desktop/test/role-bundle-app.test.ts` or `apps/desktop/test/daemon-files-app.test.ts`. One way that needs no timing: a built-daemon case whose stand-in login shell names a config folder that holds valid user settings with a `statusLine` command. That case waits until the adapter's lookup has answered, through the accounts message or a pane started after it. It then asserts that the pane's command names `--settings '<run folder>/claude-hooks-status-line.json'`, and that its environment holds `OWLERY_STATUS_LINE`. Shown red with the break above.

```ts
// role-bundle-app.test.ts or daemon-files-app.test.ts, a case of its own (sketch)
// config folder under the daemon's home: settings.json = { statusLine: { type: "command", command: "printf person" } }
// ...start the built daemon, wait for the lookup, open a Claude Code pane...
expect(paneCommandLine).toContain(`--settings '${join(runDir, "claude-hooks-status-line.json")}'`);
expect(paneEnvironment.OWLERY_STATUS_LINE).toBe("printf person"); // read the way the stand-in shell reads $4 and its environment
```

```aicd
verdict: fixed 285a3bc97
answer: The finding holds against the frame: *Scope* item 1 and H1 give a pane whose person's command the daemon read `claude-hooks-status-line.json`, and only `main.ts` gives `paneCommands` that file. The case of `apps/desktop/test/role-bundle-app.test.ts` that launches a Claude Code pane from the built daemon now writes user settings naming the person's status line command `printf person` and a `projects` folder into the config folder its stand-in login shell names, waits until a `ready` or an `accounts` message names System default's conversations, which the accounts name once the adapter's lookup has found that folder, and only then asks for the pane, so no timing decides which file the pane takes. Its stand-in shell writes `OWLERY_STATUS_LINE` and `OWLERY_STATUS_LINE_ACCOUNT` beside the command, and the case expects `--settings '<run folder>/claude-hooks-status-line.json'`, `status=printf person` and the account of System default. With the round's break, `carriedIn(carried), runner, statusLineFile)` written as `carriedIn(carried), runner)` in `apps/desktop/src/daemon/main.ts`, the case failed at its read of the pane's command, which named `claude-hooks.json` (`agentic mutate apps/desktop/src/daemon/main.ts --replace "carriedIn(carried), runner, statusLineFile)" "carriedIn(carried), runner)" --replace "daemon.statusLine(paneId, accountId, json)" "daemon.statusLine(paneId, null, json)" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts -t 'Claude Code pane on the Owl Chain'" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-main` printed `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (48.6s)`, `<scratch>` being this pass's scratch directory). `daemon-files-app.test.ts` keeps its settings that hold no JSON: its case's fact is the copy of a build's files, and the one case above holds the seam. The case passed in the narrow set at `c54a5f8df` (the five changed test files, 53 passed, exit 0).
```

## Confirmations

What matched: whether the change does what the issue asks. The issue's first *Done when* item holds. `docs/architecture.md:167` and `docs/architecture.ko.md:167` now record the stand-in run of 2026-12-19, what `rate_limits` carries, and that the reset time is the response header's seconds. They no longer say the status line's source was never run. The run under a real login is left to a person, as `gaps.md` and `frame/questions.md` Q2 name it (read). The second item holds. A Claude Code pane's settings name Owlery's command. That command hands the JSON to the daemon and runs the person's own command from the level Claude Code would run. It prints that command's output and exits with its status, and it writes nothing into the person's files (read: `apps/desktop/src/daemon/adapters/claude-status-line.ts:44-96`, `apps/desktop/src/daemon/hooks.ts:240-256`; the build's executed run of `pnpm run pane:status-line` on Claude Code 2.1.341, read in `trail/phases/phase-1.md`). Findings 1 and 2 are the parts that fall short.

What matched: whether what worked before still works. A hook event is still read first. Only text that is no hook event goes to `statusLineOf`, and `parseEvent` reads `status-line 7` as no pane id (read: `apps/desktop/src/daemon/hooks.ts:286-300`, `:390-394`). A pane whose person's settings cannot be read takes `claude-hooks.json`, as before (read: `hooks.ts:243-244`). `withoutPaneVariables` drops the new variable (read: `hooks.ts` `PANE_VARIABLES`, held by `apps/desktop/test/hooks-commands.test.ts`). The ledger's pane-stage entries gain `windows` only where values arrived (read: `apps/desktop/src/daemon/pane-stage-entries.ts`). The inspection sheet already draws `windows` for any entry that is not a no-turn stage (read: `apps/desktop/src/shared/inspection-sheet.ts:262`). Frame G2 says Claude Code runs no status line command under a folder not yet trusted. So the person's project command that Owlery's command runs is gated as it was before.

What matched: whether the tests protect the change. The build's breaks of `hooks.ts`, `daemon-wiring-sessions.ts`, `daemon-work-items.ts#paneLimit`, the `ended` call of `daemon-panes.ts`, and `main.ts`'s `hooks.onStatusLine` line were each red (read: `trail/phases/phase-1.md`). The one seam none of them held is finding 2.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` grew from 824 to 831 lines by its new use `statusLines`. The additions are its type, its field, its assignment and the one call of `statusLines.ended(id)` at a process's exit, with a comment. That is wiring into another subject's module, and the file still holds the panes alone (read: the diff of `daemon-panes.ts`; executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, which named this file alone).

The case candidates, from `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` (executed), which printed two lines:

- `gated apps/desktop/test/pane-status-line.test.ts:104`, the group held by `describe.skipIf(!RUN)`: it stands. A run the repository makes runs it: the script `pane:status-line` of `apps/desktop/package.json` sets `OWLERY_PANE_STATUS_LINE`, in the form of `pane:first-start` and `pane:memory`. *Scope* item 5 places it there, and the build ran it and broke it red (`trail/phases/phase-1.md`).
- `gated apps/desktop/test/pane-status-line.test.ts:185`, the real login case held by `it.skipIf(ACCOUNT === "")`: it stands. It is the person's run of row S15 and `frame/questions.md` Q2, which `gaps.md` *Not verified* names with its command, as `pane-first-start.test.ts`'s real case is.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code reads the shared project and project local settings of a pane opened in a git worktree from the worktree's top, where `personsStatusLine` reads them. Where it reads them from another folder, such as the main checkout's, Owlery's command runs a different command than Claude Code would. The phase marks this `unverified`. Its real case opens a plain temporary repository and no worktree, so the person's run of Q2 does not answer it either. | `apps/desktop/src/daemon/adapters/claude-status-line.ts:83-92`, `frame/plan.md` *Alternatives considered*, the `left to the build` row on where Claude Code reads the project settings | the orchestrator, by a run of `pnpm run pane:status-line` with the pane opened in a worktree, or by adding the worktree to the person's run of Q2 |
| Whether the process that `role-bundle-app.test.ts` *the built app's notice of an old CLI* found left after the app stopped comes from this change. The round saw it in one run of two at the target, while the machine was loaded. The case opens no pane, and its stand-in CLI loops while a hold file stands, so no reading ties the leftover to the status line. | `apps/desktop/test/role-bundle-app.test.ts:315` | the orchestrator, by the broad run, which names the file where it fails again |
| The suite, the lint and the typecheck over the tree. They are the broad run's, so this round ran none of them, and the build labels the suite `unverified`. That label is honest. | the tree at `d3b47272e` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_nc_end.mjs <scratch> "<Owlery's status line command, as statusLineCommand() prints it>"` | Five runs of the command against a socket that closes at each end. The command took 43 to 75 ms. The socket saw the send's end 42 to 71 ms after the command started, and in one run, 65 ms against 43 ms, that was after the command had exited. Finding 1 rests on this. |
| `agentic mutate apps/desktop/src/daemon/main.ts --replace "carriedIn(carried), runner, statusLineFile)" "carriedIn(carried), runner)" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts test/daemon-files-app.test.ts" --cwd apps/desktop --timeout 1500 --out <scratch>/break-main` | No baseline, and the break was never written. One case of the unmutated file failed: `role-bundle-app.test.ts` *the built app's notice of an old CLI*, at `expect(left).toEqual([])` (line 315), with a process `[ 4126 ]` left after the app stopped. It ran in 31.5 s after a wait of 516 s for the machine's slots. That case reaches no pane and no status line. See the row of `## Not judged`. |
| `agentic mutate` as above, narrowed with `-t 'Claude Code pane on the Owl Chain\|opens a pane through the copy'`, `--out <scratch>/break-main-2` | The baseline passed. Under the break both cases passed again: `SURVIVED`. Finding 2 rests on this. The worktree's `git status --porcelain` afterwards listed only this record. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts -t "notice of an old CLI"`, in `apps/desktop` at the target | 1 passed, in 6.8 s, exit 0. So the case failed in one run of two at the target. |
