# Phase 1: 1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon

## What this phase found

**The frame held as written, and the build followed it.** `frame/plan.md` *Judgments of the run* holds no correction row. The build read `frame/design.md`, `frame/plan.md` and `frame/questions.md` against the tree at `21eabfc24` and found no statement of the frame that the tree contradicts. Questions Q1 and Q2 of `frame/questions.md` stay open with a person, and the build took each one's default as the spawn prompt gave it: every Claude Code pane whose person's settings the daemon read takes Owlery's status line command, a pane whose person keeps none among them (Q1), and the reading takes the form G1 gives (Q2).

**The choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *The wire between Owlery's command and the daemon.* The command sends to the same hook socket the hook events use, `OWLERY_HOOK_SOCKET`, through `/usr/bin/nc -U` run inside the socket's folder, as the hook relay already does for the 104-byte limit on a socket's path. Its first line is `status-line <pane id>`, and the JSON follows it whole. `hooks.ts#HookServer` reads a connection's text as a hook event first, and only where that read gives nothing, through `adapters/claude-status-line.ts#statusLineOf`, as a status line, so a hook event is read as before. The send runs in the background with `nc -w 2` (`SEND_WAIT_S`), so the line the person sees waits for the person's command alone (row S4). The reader of the wire is the round, since no other party reads it (G10).
- *The pane's variable.* It is `OWLERY_STATUS_LINE` (`STATUS_LINE_VARIABLE`), and it stands in `hooks.ts#PANE_VARIABLES`, so a daemon started from a pane does not hand it to its own panes (`withoutPaneVariables`, held by the changed case of `apps/desktop/test/hooks-commands.test.ts`). The reader is the round.
- *Where Claude Code reads the shared project and the project local settings.* The build reads them from the folder the pane opens in, `start.folder`, which for a work item's pane is its worktree's top. The stand-in run of `pnpm run pane:status-line` below showed that Claude Code 2.1.341 runs the command of `.claude/settings.json` of the folder the pane opens in over the command of the user settings (`executed`). That folder was a plain folder and not a git worktree, so whether Claude Code reads a worktree's settings from another folder is `unverified` by this phase; the real case of the same file opens the pane in a temporary git repository, and it is the person's run (`gaps.md`). The readers are the proofer and the inspector, as the row names them.
- *How the held stage keeps its pane's values.* It keeps the first and the last value of each window (`pane-stage-entries.ts#withPaneValue`), so a stage that runs for hours holds at most two values for each window. `stage-windows.ts#stageWindows` reads only the first and the last usable value of each window (G8), so the entry is the same as from every value. No party reads the choice, as the row says.

**Gaps of the frame the build filled.**

- *The built daemon's wiring of the hook socket's status lines had no case in the frame.* `apps/desktop/src/daemon/main.ts` hands the socket's status lines to the daemon, and no case the frame names reaches that line: the stand-in case of `pane-status-line.test.ts` builds its own socket and subject, and the cases of `daemon-status-lines.test.ts` call the daemon directly. The build extended the case of `apps/desktop/test/role-bundle-app.test.ts` that starts the built daemon and launches a Claude Code pane on the Owl Chain. Its stand-in for the pane's shell now hands the hook socket a status line in the form Owlery's command sends, and the case waits for the accounts message to hold the value under System default. A break of the line of `main.ts` makes the case fail (mutation run below). Judged against `skills/implement/SKILL.md` *Break each seam the change touches*. The reader is the round.
- *Two built-app cases read the pane's command, and the pane's settings now depend on the adapter's lookup.* The cases of `apps/desktop/test/daemon-files-app.test.ts` and `apps/desktop/test/role-bundle-app.test.ts` expect `--settings '<run folder>/claude-hooks.json'`. A pane launched before the adapter's lookup of the config folder answered takes `claude-hooks.json` (row S5), and one launched after it takes `claude-hooks-status-line.json`, so the command those cases read would depend on timing. Each case now writes user settings that hold no JSON into the config folder its stand-in login shell names. The pane then takes `claude-hooks.json` whenever it launches, as row S5 gives, and the cases' facts, the bundle, the head and the launcher, stay as they were. Judged against `docs/testing.md` *The layers* (a case's outcome does not rest on timing it does not hold). The reader is the round.
- *Where the cases of row S10 stand.* `frame/design.md` *Scope* item 7 places the case of row S10 in `daemon-status-lines.test.ts`. The daemon case there holds the windows a running daemon writes into a pane's stage's ledger entry. The decisions of the pure functions, `heldAfter`, `withPaneValue` and `entryOfHeld`, stand in `apps/desktop/test/pane-stage-entries.test.ts`, the group of those functions, as `skills/implement/SKILL.md` *A new test starts from its group* asks.
- *Where the cases of the pane's settings stand.* The cases of what `paneCommands` gives a pane with a status line stand in `apps/desktop/test/claude-status-line.test.ts`, which `frame/design.md` *Scope* item 7 names for *Scope* item 1, and not in `hooks-commands.test.ts`.
- *The model stand-in gives headers.* `apps/desktop/test/model-stand-in.ts#startModelStandIn` takes an optional third argument, the headers of each streamed answer, so the stand-in case can give Claude Code the usage headers it reads `rate_limits` from (G1). Its two earlier users, `pane-first-start.test.ts` and `pane-memory.test.ts`, give none and get the headers they got before; both were run below.

**Text the change made false was rewritten in place** (contract rule 19). The `windows` comment of `apps/desktop/src/shared/protocol-ledger.ts#LedgerEntry` said a pane's stage's entry holds no windows. The comment of the finished chain's entries in `apps/desktop/test/screenshots-scene.ts` said a pane's stage names no window. The comment of `hooks.ts#paneCommands` said the module reads no settings of the person's. The comment of `hooks.ts#hookSettings` said the settings change none of the person's. Each now says what the code does. `docs/architecture.md` and its Korean edition hold the `to` of each of the 16 operations of `frame/design.md` `## Rule changes`. The script that applied them asserted that each `from` occurred exactly once. The two added paragraphs stand at the end of *Reading usage limits*, so each "below" in the section reads true.

**`apps/desktop/src/daemon/daemon-panes.ts` grew by wiring alone.** It stood past the guide of 800 lines at 824 lines and now holds 831 lines: the type and the field of its new use `statusLines`, and the call `this.statusLines.ended(id)` where a pane's process exits. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` names it, as `frame/design.md` G11 expected.

**A limit the build left.** A status line's send runs in the background for up to 2 s. A change of a pane's account ends the old process, which forgets the pane's last values, and then sets the new account on the same pane (`daemon-panes.ts#relaunch`). A send from the old process that arrives after that keeps the old account's value under the new account. The window is the time between the old process's last status line and its exit plus the send's wait. No case holds it, and the frame names no row for it. The hand-back names it as a leftover for the orchestrator.

**Row S12 and row S14 have no case of this phase.** Row S12 is Claude Code's behaviour, as the frame says. Row S14 rests on the existing cases of `apps/desktop/test/accounts.test.ts`, which this phase did not change; the store's form is unchanged, and that file is the broad run's.

**Each case this phase added or changed was seen red.** `<scratch>` is this phase's scratch directory, outside the repository. Each block holds the command typed, from the repository's top, and the last line it printed. The mutant texts are given in the sentence above each block, and `<the replace pairs>` stands for them.

The reading of a status line's JSON, `apps/desktop/src/daemon/adapters/claude-status-limits.ts`, against `claude-status-limits.test.ts`: a share of 100 left out, a share of 0 left out, a reset time of 0 kept, the share not divided by 100, the reset time not multiplied by 1000, and the check that a window is an object removed.

```
agentic mutate apps/desktop/src/daemon/adapters/claude-status-limits.ts <the replace pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-status-limits.test.ts" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-limits
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (19.8s)
```

The daemon's subject, `apps/desktop/src/daemon/daemon-status-lines.ts`, against `daemon-status-lines.test.ts`: the repeat compared by the share alone, by the reset time alone, the repeat check removed, the last value never recorded, `ended` forgetting nothing, the stage told no value, the stage told only the values kept, the accounts sent at every take, the pane's account not checked, `|| kept` removed, and the case's clock replaced by the machine's.

```
agentic mutate apps/desktop/src/daemon/daemon-status-lines.ts <the replace pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-status-lines.test.ts" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-status-lines
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (757.4s)
```

Mutant 10, `kept = this.uses.accounts.setLimit(...) || kept` written as `kept = this.uses.accounts.setLimit(...)`, survived, and it is an equivalent mutant: `accounts.ts#AccountStore.setLimit` answers `false` only where the store keeps no account under the id (`apps/desktop/src/daemon/accounts.ts`, lines 220 to 233, `read`), and one call of `take` writes every value under one id, so every call of a take gives the same answer. The `|| kept` stays, so a store that answers by the value would still send the accounts once.

The values a held stage keeps, `apps/desktop/src/daemon/pane-stage-entries.ts`, against `pane-stage-entries.test.ts`: three values kept for a window, the first of two replaced in place of the later, every window counted as one, the held values dropped for a stage told twice, and the entry's windows always null.

```
agentic mutate apps/desktop/src/daemon/pane-stage-entries.ts <the replace pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-stage-entries.test.ts" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-stage-entries
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (6.7s)
```

The person's command and Owlery's command, `apps/desktop/src/daemon/adapters/claude-status-line.ts`, against `claude-status-line.test.ts`: the project and the local settings read in the other order, a `.claude` that is no folder read as unreadable, an unreadable file passed over, the send run in the foreground (the case fails at its bound of 2,000 ms, with 2,087 ms), the trailing newlines of the JSON dropped, the person's output dropped, the file written readable by others, and a JSON that is no object read as a status line.

```
agentic mutate apps/desktop/src/daemon/adapters/claude-status-line.ts <the replace pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-status-line.test.ts" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-status-line
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (62.5s)
```

The seams of `apps/desktop/src/daemon/hooks.ts`, against `claude-status-line.test.ts` and `hooks-commands.test.ts`: the socket's status lines handed to no listener, every Claude Code pane given `claude-hooks.json`, the person's command left out of the pane's environment, a shell's start reading the person's settings, and `OWLERY_STATUS_LINE` taken out of `PANE_VARIABLES`. The last is the changed case of `hooks-commands.test.ts`, which fails at its read of the variable.

```
agentic mutate apps/desktop/src/daemon/hooks.ts <the replace pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-status-line.test.ts test/hooks-commands.test.ts" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-hooks
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (69.2s)
```

The seams of the running daemon, against the daemon case of `daemon-status-lines.test.ts`: `daemon-work-items.ts#paneLimit` keeping no value, which fails at the ledger's windows (`null` received); and in `daemon-wiring-sessions.ts`, the stage, the end of a pane's process and the accounts' broadcast each wired to nothing.

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "<the paneLimit line>" "<the line keeping the stage's values>" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-status-lines.test.ts -t 'in a running daemon'" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-work-items
red: the cases failed against the mutation (exit 1) (5.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-sessions.ts <the replace pairs> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-status-lines.test.ts -t 'in a running daemon'" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-wiring
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (69.8s)
```

The call of `ended` where a pane's process exits, `apps/desktop/src/daemon/daemon-panes.ts`, taken out; the case fails at its wait for the repeat to be kept again after the process ended.

```
agentic mutate apps/desktop/src/daemon/daemon-panes.ts --replace "<the line this.statusLines.ended(id);>" "" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-status-lines.test.ts -t 'in a running daemon'" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-panes
red: the cases failed against the mutation (exit 1) (34.8s)
```

The line of the built daemon's `main.ts` that hands the hook socket's status lines to the daemon, taken out; the case of `role-bundle-app.test.ts` fails at its wait for the accounts message (`test/role-bundle-app.test.ts:262`).

```
agentic mutate apps/desktop/src/daemon/main.ts --replace "<the line hooks.onStatusLine(...)>" "" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts -t 'Claude Code pane on the Owl Chain'" --cwd apps/desktop --timeout 1800 --out <scratch>/mutants-main
red: the cases failed against the mutation (exit 1) (35.3s)
```

The stand-in case of `pane-status-line.test.ts`, on the real CLI: the user settings left unread, and the person's output dropped, each failing at the wait for the line `USERLINE-<columns>` (`test/pane-status-line.test.ts:170`); and the share kept unread as a fraction, failing at the kept values.

```
agentic mutate apps/desktop/src/daemon/adapters/claude-status-line.ts <the replace pairs> --tests "env OWLERY_PANE_STATUS_LINE=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-status-line.test.ts" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-pane-line
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (127.6s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude-status-limits.ts --replace "used: used / 100" "used: used" --tests "env OWLERY_PANE_STATUS_LINE=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-status-line.test.ts" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-pane-limits
red: the cases failed against the mutation (exit 1) (8.2s)
```

**The phase's runs.** Each block holds the command run in `apps/desktop` at `e51fe6f61`, then the counts it printed and its exit code.

```
pnpm run typecheck
exit 0
```

The test files the phase changed:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-status-limits.test.ts test/claude-status-line.test.ts test/daemon-status-lines.test.ts test/pane-stage-entries.test.ts test/hooks-commands.test.ts test/daemon-files-app.test.ts test/role-bundle-app.test.ts
Test Files  7 passed (7), Tests  61 passed (61); exit 0
```

The files of the layers `process` and `pty` the phase added or changed, under the slowed run:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-status-line.test.ts test/daemon-status-lines.test.ts
Test Files  2 passed (2), Tests  16 passed (16); exit 0
```

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 pnpm run pane:status-line
Test Files  1 passed (1), Tests  1 passed | 1 skipped (2); exit 0
```

The run on the real path with no login, the issue's second *Done when* item, on Claude Code 2.1.341 (`claude --version` as the case printed it). The skipped case is the real login's, which runs only where `OWLERY_PANE_ACCOUNT` is set:

```
OWLERY_BACKGROUND=1 pnpm run pane:status-line
Test Files  1 passed (1), Tests  1 passed | 1 skipped (2); exit 0
```

The two gated files that read the changed `test/model-stand-in.ts`:

```
OWLERY_BACKGROUND=1 pnpm run pane:first-start
Test Files  1 passed (1), Tests  1 passed | 1 skipped (2); exit 0
```

```
OWLERY_BACKGROUND=1 pnpm run pane:memory
Test Files  1 passed (1), Tests  1 passed | 2 skipped (3); exit 0
```

The issue's first *Done when* item, from the repository's top at `e51fe6f61`, printed nothing and exited 1 (`executed`):

```
git grep -n -e "status line's has not been run" -e "상태 줄의 값은 아직 실제로 돌려 보지 않았습니다" -- . ':!agentory/threads/1797643241-a-terminal-sessions-status-line-limits-never-reach-the-daemon'
exit 1
```

`node apps/desktop/scripts/tests-reading.mjs` over the paths under `apps/desktop` the phase changed printed 581 test files, since the daemon's wiring reaches nearly every daemon case. This is the plan's last phase, so those files are the broad run's, which the `Broad gate` key's command, `node scripts/gate.mjs`, runs. The exceptions are `pane-first-start.test.ts` and `pane-memory.test.ts`, which read the changed `model-stand-in.ts` and run nothing unless their variable is set, so the broad run runs none of their cases. They were run above under their own scripts. The repository declares no `Fast checks` key, so nothing ran for it. The broad run, the full suite, the lint and the typecheck once over the tree, is the orchestrator's, and the suite is `unverified` by this phase.
