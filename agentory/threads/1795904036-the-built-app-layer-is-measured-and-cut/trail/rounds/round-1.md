# Review round 1: 1795904036-the-built-app-layer-is-measured-and-cut

```iadd
target: fdf56c9c against origin/release/v0.2.2
```

This round read the branch `test/376-the-built-app-layer-is-measured-and-cut` at `fdf56c9c` against `origin/release/v0.2.2` (`647b901e`, the merge base). It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md` and `changelog.md` whole at the target, then the three phase records. No `pr.md` or `pr.<lang>.md` stands yet, no earlier round stands, and the repository declares no `agentory/parity.json`. Each run below was made in a `git clone --no-local` of the worktree at `fdf56c9c`, in the round's scratch directory, with the worktree's `node_modules` linked in. No file of the worktree was changed but this record.

Stage 1 held the diff against `docs/testing.md` *The layers*, *Waits*, *How a run is measured* and *The runs of a work item*, and against the frame. *Scope* items 1 to 9 are each built, and each departure the phase records name was folded into the frame. One fold put a removed wait in the wrong *Removes* row (finding 2). The measurement section misstates its reporters (finding 3). Phase 3's runs left the rule that a measuring run runs alone on the strength of a judgment no record of the orchestrator's holds (finding 4). Stage 2 weighed above all whether each cut wait of `terminal-basics.test.ts` still catches an arrival that comes late. The cuts of `opened` and `linkAt` do. The cut of `handedMeanwhile` catches every byte the page sends in the act's own event handler, and misses a byte the page sends later than the key after it. A probe showed that miss, and finding 1 is about it.

The axes this change adds to the table: when vitest runs a global setup, and what a failed one does; what three apps at once share on one machine, such as `dist/`, ports, folders and the clipboard; the reporters a measuring run uses; and the order in which bytes reach a pane's process.

## Findings

### 1. The key after an act misses a byte the page sends later than that key, and the rule that licenses the cut states the order with no condition

```iadd
severity: should
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:62`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:115`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:119`, `apps/desktop/test/terminal-basics.test.ts:803-812`, `apps/desktop/test/terminal-basics.test.ts:1034`
evidence: executed the probes `mutate-shift`, `mutate-late` and `mutate-late-old` of `## Probes`, and `git grep -n -F -e "before a key the case sends next" -e "arrives before the key" -e "would come before the key after it" -e "in the order the keys were pressed" -e "reach the pane's process before" -e "다음에 보내는 키보다 먼저" -e "So a key the case sends after the drop" -- agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut apps docs` at `fdf56c9c`; read `apps/desktop/src/renderer/work-item-view.ts:689-733`, `apps/desktop/src/renderer/work-item-view.ts:783-795`, `apps/desktop/src/renderer/shared.ts:81-85`
```

Why it matters: the caller asked whether a wait for an absence that now reads once still catches an arrival that comes late. For the key after an act, `handedBeforeKey`, it does where the page sends the act's bytes inside the act's own event handler, and it does not where the page sends them later. The frame claims more. *Scope* item 7 (`frame/design.md:62`) says that a drop, a drag and a key in the page "take that path", so the key the case sends after the act comes after the act's bytes. The rule this work writes into `docs/testing.md` *Waits* (`frame/design.md:115`, and its Korean edition at `:119`) says: "Bytes a key or a drop in the page sends reach the pane's process before a key the case sends next". The docstring of `handedBeforeKey` (`terminal-basics.test.ts:806-811`) says: "So whatever such an act sent arrives before the key". Each holds only where the page sends the act's bytes before the next input event is handled. The socket keeps the order of sends (`shared.ts:81-85`), and not the order of acts.

The probes show the difference. In the round's clone at `fdf56c9c`, a Shift pressed by itself was made to send ESC through `term.input`:

- Sent at once in the key handler, the card case failed at line 1035: `the bytes up to the key A, after the modifier keys by themselves: expected '1b61' to be '61'` (`mutate-shift`). So the fold of the old line 969 into the key A catches a byte sent at once.
- Sent 150 ms later through a timer in the page, every case of the file passed, 40 of 40 (`mutate-late`).
- The same 150 ms mutant against the test files of `959c31ba` failed the card case at line 969: `expected '1b' to be ''` (`mutate-late-old`).

So the cut gave up one check the old wait made: a byte the page sends between the act and 500 ms after it, later than the key that follows. The code at the target sends no such byte. A drop pastes inside its `drop` handler (`work-item-view.ts:728-733`). A key's byte leaves inside the terminal's key handling and `attachCustomKeyEventHandler` (`:788-795`). A paste that holds nothing sends nothing, and only an image's path goes through the main process (`:689-712`), where the 500 ms stays. So the cut is sound for the handlers as they stand. But the rule the settle writes into `docs/testing.md` licenses the same cut for any key, drop or paste in the page. That includes a handler that awaits something before it sends, and such a handler already exists: "Paste" of the pane's menu reads the clipboard through the main process before `term.paste` (`work-item-view.ts:458-468`). A later reviewer who reads that rule would accept a cut there that misses the paste.

The search on the fact's words, run at the target, printed `frame/design.md:36`, `:115`, `:119` and `terminal-basics.test.ts:810`, `:1034` and `:1590`. Line 36 is a *Grounding* row dated to `959c31ba`. It already names the condition ("in the `drop` event's handler, with no step outside the page") and stays. Line 1590 is about an empty paste, which the terminal handles in its own `paste` listener, so it holds and stays. *Scope* item 7 at line 62 states the fact in other words that the search did not match. It is in the list because it was read where it stands. The search is a sample under contract rules 12 and 19, and the other statements may need the same change. Either the frame's judgment that the cut gives up the deferred send is written down, which the snippet below does, or the old 500 ms comes back for each changed call. Which one is the frame's choice.

```markdown
frame/design.md, Scope item 7, the second sentence, in place of "The case then waits for that key's byte and reads what came before it. A drop, a drag and a key in the page take that path (*Grounding*).":
The case then waits for that key's byte and reads what came before it. A drop, a drag and a key in the page take that path where the page sends their bytes in the act's own event handler, with no timer and no awaited call before the send: `takesDrops`, the terminal's key handling with `attachCustomKeyEventHandler`, and `takesPastes` for a paste that holds nothing (*Grounding*). A byte the page sent later than the key would arrive after it and pass the read. The cut gives that up, and each cut call's comment names the handler it rests on.

frame/design.md:115, the third sentence of the `to:` text, in place of "Bytes a key or a drop in the page sends reach the pane's process before a key the case sends next, so the case sends one and reads what came before it.":
Bytes that the page's handler of a key or a drop sends within that handler, with no timer and no awaited call before the send, reach the pane's process before a key the case sends next, so the case sends one and reads what came before it. A byte a handler sends later than that key passes such a read, so the cut rests on the handler as it is read, and the case's comment names it.

frame/design.md:119, the third sentence of the `to:` text, in place of "페이지의 키나 드롭이 보낸 바이트는 테스트가 다음에 보내는 키보다 먼저 칸의 프로세스에 닿으므로, 테스트는 키 하나를 보내고 그 앞에 온 것을 읽습니다.":
키나 드롭을 받은 페이지의 처리기가 타이머도 기다리는 호출도 없이 그 처리기 안에서 보낸 바이트는 테스트가 다음에 보내는 키보다 먼저 칸의 프로세스에 닿으므로, 테스트는 키 하나를 보내고 그 앞에 온 것을 읽습니다. 처리기가 그 키보다 늦게 보낸 바이트는 이 읽기를 지나치므로, 이렇게 줄인 기다림은 읽어 본 처리기에 기대고, 테스트의 주석이 그 처리기를 밝힙니다.
```

```ts
  /**
   * The bytes the first pane's process was handed before a key the case
   * types now, in hex. The key goes to whatever has the keyboard, which is
   * to be that pane's terminal. A drop, a drag, a paste the terminal makes
   * and a key in the page each reach the pane's process as the terminal's
   * data, which the page sends the daemon on its one socket in the order it
   * sent it (src/renderer/work-item-view.ts, `term.onData`). Each is sent in
   * the act's own event handler, with no timer and no awaited call before the
   * send (`takesDrops`, `takesPastes`, `attachCustomKeyEventHandler`), so
   * whatever such an act sent arrives before the key, and nothing is waited
   * for once the key's byte is there. A byte the page sent later than the key
   * would arrive after it, and this read does not see it.
   */
```

```ts
    // terminal-basics.test.ts:1034, in place of the comment there:
    // Its byte is the first the process receives, so no modifier key pressed by itself sent one in its key handler: a key's byte goes the way `handedBeforeKey` says, in the order the keys were pressed.
```

```iadd
verdict: fixed 2c131053
answer: Fixed by the orchestrator's `a76f4e36` and this pass's `2c131053` together. `a76f4e36` took the frame's part: *Scope* item 7 and both editions of the *Waits* rule change now state the condition, the handler that sends within the act's own event handler with no timer and no awaited call before the send, and `frame/plan.md` *Judgments of the run* records the cut's grounds. `2c131053` rewrote the `handedBeforeKey` docstring (`terminal-basics.test.ts:803-820`) to say the socket keeps the order of sends and not of acts, that the read rests on `takesDrops`, `takesPastes` and the terminal's key handling with `attachCustomKeyEventHandler` sending within the act's handler, that a byte sent later than the key passes the read, and that an act whose handler awaits before it sends keeps `handedMeanwhile`'s wait. Each cut call's comment now names the handler it rests on: the drop of a file whose name holds a control character and the text drag at `takesDrops`'s `drop` listener (lines 907 and 921), the drop outside a pane at `takesDrops` (930), the modifier keys before the key A at the terminal's key handling and `attachCustomKeyEventHandler` (1043), the menu's keys at the `keydown` listener of `openMenu` and the terminal's key handling (1451), and the empty paste at the terminal's `paste` listener and `takesPastes` (1599). The paste-ready docstring was read against `work-item-view.ts` and written in this pass's words: it stated as a fact of every act that each is sent in its handler, where the docstring now states it as the condition the read rests on, and the menu case's comment names `openMenu`'s listener, which *Scope* item 7's list of handlers does not. No case was added: the round's `mutate-late` probe is the red of the late send, and nothing in the code's behaviour changed. The evidence search, run again at `88c494b6` with this round record left out, prints `frame/design.md:36`, `:115`, `:119` and `terminal-basics.test.ts:930`, `:1043`, `:1599`. Line 36 is a *Grounding* row dated to `959c31ba` that already names the condition. Lines 115 and 119 are the rule changes `a76f4e36` rewrote with the condition. Lines 930, 1043 and 1599 are the comments this pass wrote, each naming the handler. The docstring no longer holds "arrives before the key". `terminal-basics.test.ts` ran alone at `2c131053`'s test file, which HEAD keeps: 40 of 40 passed in 54.27 s, load 3.45 before and 2.95 after (executed).
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:62`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:115`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:119`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/plan.md:61`, `apps/desktop/test/terminal-basics.test.ts:803-820`
```

### 2. The frame's *Removes* says the released answer's second 500 ms landed in a key the case sends, and it landed in the 500 ms above it

```iadd
severity: should
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:173`
evidence: executed `git show 959c31ba:apps/desktop/test/terminal-basics.test.ts | grep -n "handedMeanwhile()"` and `git grep -n -F "1579" -- agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/` at `fdf56c9c`; read `apps/desktop/test/terminal-basics.test.ts:1642-1647`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/trail/phases/phase-2.md:45-47`
```

Why it matters: the inspector reads *Removes* against the diff to see where each removed thing went. The row at `frame/design.md:173` reads "The 500 ms of `handedMeanwhile` after an act whose bytes would take the page's path", with callers "at lines 843, 852, 864, 969, 1377, 1525 and 1579 at `959c31ba`". It says each landed in "a key the case sends after the act, whose byte it waits for". Line 1579 at `959c31ba` is the read after `globalThis.__release()`, the main process's held answer. That is the main process's path, not the page's. Phase 2 folded it into the 500 ms above it, which now carries the comment and reads both panes (`terminal-basics.test.ts:1644-1647` at `fdf56c9c`, and `trail/phases/phase-2.md:45` "folded into the wait of 500 ms above it at line 1645"). The fold of the phase's departure (`phase-2.md:47`) added 1579 to this row with the other two callers, and did not change the row's two other cells. The search for `1579` printed `frame/design.md:173` and `trail/phases/phase-2.md:47` alone. The phase record is the phase's account and stays as written. Line 969's wait folded into the key A the case presses after the modifier keys, and that is a key the case sends, so it fits the row.

```markdown
| The 500 ms of `handedMeanwhile` after an act whose bytes would take the page's path | `apps/desktop/test/terminal-basics.test.ts#handedMeanwhile` and its callers at lines 843, 852, 864, 969, 1377 and 1525 at `959c31ba` | a key the case sends after the act, whose byte it waits for (*Scope* item 7) |
| The second 500 ms after the main process's held answer is released, which waited for the fact the 500 ms above it holds | `apps/desktop/test/terminal-basics.test.ts`, the image paste case, line 1579 at `959c31ba` | the 500 ms above it, which now reads both panes and carries the comment *Waits* asks for (line 1645 at `62023b76`) |
```

```iadd
verdict: fixed a76f4e36
answer: The orchestrator's `a76f4e36` applied the paste-ready rows: the *Removes* row of `handedMeanwhile` names the callers at lines 843, 852, 864, 969, 1377 and 1525 at `959c31ba` alone, and a row of its own says line 1579's wait landed in the 500 ms above it. The search for `1579`, run again at `88c494b6` over the work item's directory without this round record, prints `frame/design.md:174`, the new row, and `trail/phases/phase-2.md:47`, the phase's account, which stays as written.
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/design.md:173-174`
```

### 3. The measurement section says the four runs had the default reporter, and the runs replaced it

```iadd
severity: should
location: `apps/desktop/measurements/suite-times.md:103`
evidence: executed `grep -n "Test times\|in all"` over phase 3's `base-1.log`, which printed nothing, and `git grep -n -F "beside the default one" -- apps docs agentory` at `fdf56c9c`; read `apps/desktop/vitest.config.mts:47`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/trail/phases/phase-3.md:9`
```

Why it matters: `suite-times.md` is the record a later work item repeats a measurement from. Its sentence at line 103 says each run had "vitest's JSON report and its verbose reporter beside the default one". The runs passed `--reporter=verbose --reporter=<scratch>/trace-reporter.mjs --reporter=json` (`trail/phases/phase-3.md:9`). A reporter given on the command line replaces the configuration's `reporters: ["default", join(here, "scripts", "test-times.mjs")]` (`vitest.config.mts:47`). So the configuration's two reporters did not run. The logs hold no times line of `scripts/test-times.mjs`: `grep` of `base-1.log` for "Test times" printed nothing, though phase 1's `test:app` log, run with the configuration's reporters, holds that line. The sentence also leaves out the probe reporter that wrote each case's end as it came, which phase 3 and `gaps.md` read the runs' cases from. The search printed `suite-times.md:103` alone. It is a sample, and the snippet covers that line.

```markdown
Each run is `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` of a `git clone --no-local` of the work's worktree, with three reporters in place of the configuration's: vitest's verbose reporter, its JSON report, and a probe reporter that wrote each case's end as it came.
```

```iadd
verdict: fixed 39d462e1
answer: `39d462e1` rewrote the sentence at `suite-times.md:103` in this pass's words from the paste-ready one: each run named three reporters on its command line in place of the configuration's `default` and `scripts/test-times.mjs`, vitest's verbose reporter, its JSON report and a probe reporter that wrote each case's end as the case ended, so no run printed the times report of `scripts/test-times.mjs`. It names the configuration's two reporters, which the snippet left as "the configuration's", and adds the missing times report that the finding's `grep` of `base-1.log` showed. The evidence search `git grep -n -F "beside the default one" -- apps docs agentory`, run again at `88c494b6` without this round record, prints nothing. A wider search at the same commit, `git grep -n -F -e "beside the default one" -e "verbose reporter" -e "beside its default reporter" -- apps docs agentory`, also prints `suite-times.md:18`, which says #200's whole runs had "vitest's JSON report beside its default reporter". Those are #200's runs, whose command lines this pass did not open, so the line stands as it is, and whether those runs named `default` on their command line is open.
```

### 4. The measuring runs left `docs/testing.md`'s rule that a measuring run runs alone, under a judgment the orchestrator recorded nowhere

```iadd
severity: should
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/plan.md:54-58`, `apps/desktop/measurements/suite-times.md:103`
evidence: read `docs/testing.md:91`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/trail/phases/phase-3.md:20`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/plan.md:40`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/plan.md:54-58`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/routing.md`
```

Why it matters: `docs/testing.md` *How a run is measured* opens "A run that measures runs alone on the machine, with the load read before and after" (`docs/testing.md:91`). `plan.md`'s phase 3 row asks the same runs "alone at `959c31ba` ... and at the phase's base" (`plan.md:40`). Phase 3's four runs ran while other work items' agents and, by the orchestrator's reading, Spotlight's indexing ran on the machine. Claimed (`phase-3.md:20`): "The orchestrator then changed the rule for a run's start to a load under 6, with base and head interleaved and compared within each pair". `suite-times.md:103` states the shared load. What is missing is the orchestrator's own record of that judgment, its grounds and the document it judged against. `skills/core/SKILL.md` asks for that record, and `plan.md` *Judgments of the run* is the table for it. That table holds one empty row (`plan.md:54-58`), and `routing.md` holds nothing of it. The figures do not hang on it, since the layer's 56 s stands far under its 90 s target. A later work item that reads `suite-times.md` and the frame finds a departure from a policy sentence with no judgment behind it. The row below is the orchestrator's to confirm in its own words.

```markdown
| 2026-11-29 | Phase 3's four `test:app` runs start once the 1-minute load is under 6, run base and head interleaved, B1, A1, B2, A2, and compare within each pair, though other work items' agents and Spotlight's indexing ran on the machine | The machine is shared with other work items for the whole release, so no run here could be alone. A pair made one run after the other meets nearly the same load, so the difference within a pair is the work's. Each run started under 4, and `suite-times.md` states the load during each | `docs/testing.md` *How a run is measured* |
```

```iadd
verdict: fixed a76f4e36
answer: The orchestrator's `a76f4e36` wrote the judgment in its own words as the first filled row of `frame/plan.md` *Judgments of the run*: phase 3's runs start once the 1-minute load is under 6, in interleaved pairs of base and head compared within each pair, with the load stated, on the grounds that the 10-core machine held a load of 4 to 5 from Spotlight's indexing and other work items' agents, judged against `docs/testing.md` *How a run is measured*. Read at `88c494b6`: `suite-times.md:103` says each run started under 4 and states the load during the runs, which meets the row, and `trail/phases/phase-3.md:20` says the same. `sysctl -n hw.ncpu` printed 10 (executed).
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/plan.md:59`
```

## Confirmations

What matched: *Scope* items 1 and 2, one build a run. The phase 1 search, `git grep --no-color --no-line-number -P 'buildApp\(\)' -- . ':!agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut' | LC_ALL=C sort | diff - agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/keep-1.txt`, exited 0 at `fdf56c9c` (executed). `git grep -n "buildInto\|buildApp" -- apps` prints the build calls `frame/keep-1.txt` keeps, `test/app-build.ts:11`, and `role-bundle.test.ts:396` and `:401`, which build into the case's own folder (executed). `build.mjs` writes and removes only under `out` (`apps/desktop/build.mjs:9-84`, read). Phase 1's six mutations are in `trail/phases/phase-1.md` and were not run again.

What matched: whether the global setup builds for every run that has a built-app file. Vitest 4.1.12 runs each project's global setup once per Vitest instance, before any test, for each project with a test file in the run (`node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:13808-13812` and `:10809-10817`, read). The runner always starts `vitest run` (`apps/desktop/scripts/test-in-electron.mjs`, the `spawnSync` line, read), so no watch run reuses an old build. Each script with its own variable, `korean:typed`, `measure:memory`, `measure:launch`, `role:run`, `pane:run` and `screenshots`, names one file of the `app` project (`apps/desktop/package.json:19-28`, read), so each run builds. This is the reading `gaps.md`'s third row gives. That row stays the orchestrator's, since none of those runs was made. The phase 1 account of Q4, that a run with no built-app file pays no build, agrees with that code. `check.yml`'s `app` job runs `test:app`, and its `unit` shards run `test:unit`, which leaves the `app` project out (`.github/workflows/check.yml:118`, `apps/desktop/package.json:16`, read).

What matched: the projects' order. A project with `sequence.groupOrder` 1 forms a group after the projects at 0, and two projects of one group with different `maxWorkers` are refused (`cli-api.B0Pz1_R7.js:3849-3915`, read, the coordinate `frame/design.md:33` names, carried and opened).

What matched: the cut of `opened`. Claimed (`trail/phases/phase-2.md:9-18`): each case's last read of the list, and each read whose fact is that a press opened nothing, waits the 500 ms, and an earlier read waits for its count alone. Found at `fdf56c9c`: every case that reads the list ends with `openedNoMore` and a `toEqual` of the whole list or a `toHaveLength`, at lines 930, 937, 946, 1043, 1119, 1235 and 1321. Each earlier `opened` is followed in its case by such a read (`apps/desktop/test/terminal-basics.test.ts:926-1321`, read). One address too many from an earlier step is still in the file at the last read, so it fails there. It now has from its own step to the last read's end to arrive, which is longer than the 500 ms it had before. The 28 lines of the phase record's table are the 28 calls at the target (executed, `grep -n "opened(\|openedNoMore("`). Phase 2's late-`showInFinder` probe is its red.

What matched: the cut of `linkAt`. In xterm 6.0.0 a move within the active row reads the providers' cached replies and asks none again. A provider's link is taken only once every provider before it has replied, or once all have replied (`apps/desktop/node_modules/@xterm/xterm/src/browser/Linkifier.ts:89-205`, read). The paths' provider is registered after the terminal's own and the link add-on's (`apps/desktop/src/renderer/work-item-view.ts:756-797`, read). It answers one callback for the whole row (`:388-428`, read). So once the path's link shows at `onLink`, every reply of the row is in. No link can arrive later for the cell. A move the page has not yet handled leaves the pointer on the link, and the read then answers `true` and fails toward red. The six cut calls and the four kept ones are the ones Q5's answer names (lines 1077, 1079, 1082, 1087, 1092, 1262; 1089, 1518, 1526, 1527, read).

What matched: the handlers the key after an act rests on send at once, as finding 1 reads them, and the probe `mutate-shift` was red at line 1035. The 500 ms kept at lines 1598 and 1613 is on the main process's path, and the one at line 1645 now covers both panes after the released answer (read).

What matched: three apps at once share nothing a case reads. Each app gets its own user data folder, debugging port, Claude Code config folder and run folder (`apps/desktop/test/built-app.ts:217-240`, read). An app started in the background keeps a clipboard of its own and never reads or writes the system's (`apps/desktop/src/main/clipboard.ts`, `chooseClipboard`, read), so the card cases' copies and the menu's "Paste" do not meet another file's. No built-app file writes under `dist/`. A search of the built-app files for `"dist"`, `homedir()`, `ps` and `caffeinate` printed only reads, and `keep-awake`'s `ps` filters by its own parent process (executed, `xargs grep -n -E` over the files that open with `// layer: app`). The trio `terminal-basics`, `work-item-menu` and `role-bundle` passed 96 of 96 in 56.08 s at loads 2.84 and 2.76, with `role-bundle`'s build case beside two running apps (executed, `trio` in `## Probes`).

What matched: the records' figures against the logs they name. Phase 3's four runs: the durations 189.09 s, 56.16 s, 186.38 s and 56.36 s, the spans 188.8 s, 55.9 s, 186.1 s and 56.3 s, the sums 166.3 s, 145.3 s, 163.7 s and 145.7 s, the cases, the loads before and after, the load ranges during the runs, and each file's span in `suite-times.md` *Each file, and where its time goes* (executed, `python3 -I read_runs.py` over the four JSON reports and `grep` of the `.log`, `.meta` and `.load` files). The derived figures in `suite-times.md`: 132.9 s and 130.0 s, 0.30, 22.5 s and 22.4 s, 18 to 21 s, 1.7 s with 1.6 s and 1.8 s, and "up to 3.9 s". The frame's trials: 71.07 s, 70.95 s, 75.17 s, 71.94 s, 14.07 s, 6.08 s and 3.65 s, the counts of cases and the loads (executed, `grep` of `par*.log` and `*-load.txt`). The column *Alone* and the sum of 184.1 s (executed, a sum of the file lines of `p2.log` and `sA.log` to `sF.log`). Phase 1's 72.3 s, 183.6 s and 71.9 s and 71.8 s, two readings in `app-layer.log`, a times line and a file line. Phase 2's runs and *Fix pass 1*'s runs (executed, `grep`). `changelog.md` and `gaps.md` repeat these figures, and the card case's 6.58 s, 6.45 s, 5.06 s and 5.30 s with A5's 0.88 to 0.93 s are in the four `.trace` files (executed). One figure comes from a different source than its neighbours: *Fix pass 1*'s `cascade-fixed` "52 s" is the wall time in `cascade-fixed.meta` ("exit 1 after 52s"), while its reporter's `Duration` reads 51.07 s. Each figure has a log that holds it.

What matched: the frame's own fold of the trials' figures. `frame/design.md:30` now keeps 71.8 s, 71.6 s, 76.0 s, 72.6 s, 14.8 s and 6.8 s as spans beside the logs' `Duration` lines, which each read 0.65 to 0.83 s less. That fits a fixed start of vitest outside its `Duration`, and `suite-times.md` states the logs' figures, as `plan.md` row 3 asks.

What matched: each `from:` of `frame/design.md` *Rule changes* stands once, word for word, in `docs/testing.md` or `docs/testing.ko.md` at the target (executed, `grep -c -F` of each). Neither of the release's other work items' frames, #200's and #377's, changes a section this work cites, and each holds `- nothing` under `## Rule changes` (executed, `grep -n -F` over their `frame/design.md` for each section's heading).

What matched: *Fix pass 1*'s `afterEach` puts the first work item's view back before it waits for one tab, and acts after a failed case alone (`terminal-basics.test.ts:184-191`, read). A5 waits until the first tile's screen stands within its tile and clicks the tile that is not hidden (`:2010-2013`, read). Claimed (`trail/phases/phase-2.md:106`): the hook's bound went to 45 s; found at `:191`. The phase record's cascade probes are its red, and they were not run again.

A gap in a case's name and comment, which opens no finding: `role-bundle.test.ts`'s case "is the bundle of the tree at dist/bundle…" now builds into a folder of its own and never reads `dist/bundle`. The comment in the role launch case, "the built bundle's documents, which the case above holds equal to the tree's", reads `dist/bundle`, which the case above no longer reads (`apps/desktop/test/role-bundle.test.ts:391-403`, and the comment at `:510`). Phase 1 kept the name on the grounds that the frame names the case by it (`trail/phases/phase-1.md:11`). What keeps `dist/bundle` the tree's bundle is the global setup's one build, which no case can tell from a stale `dist/` that a former run left.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A new failure path: a build that fails in the global setup now stops a whole run before any layer's first case, since vitest runs every project's global setup before the first test and outside the run's own catch (`cli-api.B0Pz1_R7.js:13647-13656`, read). Before the work, a failed build failed the built-app files' `beforeAll` and the other layers reported. Whether this is a fix or a regression is to be classified, and `docs/testing.md` *The layers* says nothing of it | `apps/desktop/test/app-build.ts:11`, `apps/desktop/vitest.config.mts:38` | the orchestrator |
| Three apps now ask `freePort` for their debugging ports at nearly the same moment in every run. A port the system named as free could be taken by another app before the first binds it. No run here missed, and nothing measured how often it would | `apps/desktop/test/built-app.ts:230` | the orchestrator |
| That `check`'s `app` job passes with three files at once on the 3-core runner, and in how long (`questions.md` Q2, `gaps.md`) | `.github/workflows/check.yml:97-118` | the orchestrator, at the pull request's `check` |
| That no built-app file starts before the three other layers end in a whole run, and the whole run's and the verification's times (`questions.md` Q3, `gaps.md`) | `apps/desktop/vitest.config.mts:38` | the orchestrator, from its whole run and the broad gate |
| The suite, the typecheck and the documents' leg, which this round did not run, under contract rule 2. The suite stands `unverified` | `node scripts/gate.mjs` | the orchestrator, at the broad gate |

## Probes

Each command ran from `apps/desktop` of the round's clone at `fdf56c9c`, `<scratchpad>/1795904036-the-built-app-layer-is-measured-and-cut/round-1/clone`, as `OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron> node scripts/test-in-electron.mjs <files>`, with `<electron>` the Electron of the main checkout, one command at a time, and `sysctl -n vm.loadavg` before and after. Each mutation was made with the `Edit` tool in the clone's `src/renderer/work-item-view.ts`, inside `attachCustomKeyEventHandler`, and the clone was put back to `fdf56c9c` after the last run. No process of the clone was left (`ps -axo pid,command`).

| Command | Result |
|---|---|
| `trio`: `test/terminal-basics.test.ts test/work-item-menu.test.ts test/role-bundle.test.ts` at `fdf56c9c` | 3 files and 96 cases passed in 56.08 s; `terminal-basics` 55.5 s, `work-item-menu` 17.4 s, `role-bundle` 4.0 s; load 2.84 before, 2.76 after |
| `mutate-shift`: `test/terminal-basics.test.ts --reporter=verbose`, with a Shift keydown sending `term.input("\u001b")` at once | 1 failed, 39 passed, 54.14 s: the card case at `test/terminal-basics.test.ts:1035`, `expected '1b61' to be '61'`; load 3.59, 2.91 |
| `mutate-late`: the same file, with the ESC sent through `setTimeout(..., 150)` | 40 passed, 55.28 s; load 2.76, 6.24 |
| `mutate-late-old`: the same 150 ms mutant, with `test/terminal-basics.test.ts` and `test/korean-pane.ts` checked out from `959c31ba` in the clone | 1 failed, 39 passed, 71.36 s: the card case at `test/terminal-basics.test.ts:969`, `expected '1b' to be ''`; load 5.56, 4.19 |
