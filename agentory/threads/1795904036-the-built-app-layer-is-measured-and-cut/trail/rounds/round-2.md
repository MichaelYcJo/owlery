# Review round 2: 1795904036-the-built-app-layer-is-measured-and-cut

```iadd
target: fc07ad51, fixes fdf56c9c..fc07ad51
```

This verifying round read `git diff fdf56c9c..fc07ad51` on the branch `test/376-the-built-app-layer-is-measured-and-cut`, the base being `origin/release/v0.2.2`. The range holds the round 1 record and its closes, the frame's folds (`a76f4e36`, `fc07ad51`), the comments of `apps/desktop/test/terminal-basics.test.ts` (`2c131053`), one sentence of `apps/desktop/measurements/suite-times.md` (`39d462e1`) and one row of `gaps.md` (`ab9bd7e8`, `88c494b6`). No file under `apps/desktop/src` changed, and the range holds no merge of the base. At `fc07ad51` the round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md` and `gaps.md` whole, together with `changelog.md` and the section *The built-app layer of issue #376* of `suite-times.md`. No `pr.md` or `pr.<lang>.md` stands. The phase records did not change in the range, and their facts are carried from round 1. The repository declares no `agentory/parity.json`. The run below was made in a `git clone --no-local` of the worktree at `fc07ad51`, in the round's scratch directory, with the worktree's `node_modules` linked in. No file of the worktree was changed but this record.

Carried from round 1 and not re-established: xterm's cached link replies (`Linkifier.ts`), vitest's global setup and group order (`cli-api.B0Pz1_R7.js`), each app's own folders and clipboard (`built-app.ts:217-240`, `clipboard.ts`), and the figures of phase 3's four runs. None of them is in the range.

Four findings close and one new finding opens. The new finding is in the docstring the fix pass wrote for round 1's finding 1, which names the menu's "Paste" as an act that keeps `handedMeanwhile`'s wait. The case's one absence read after the menu's "Paste" does not take that wait.

## Findings

### 1. The docstring of `handedBeforeKey` says the menu's "Paste" keeps `handedMeanwhile`'s wait, and the case reads its absence with `Received#next`'s 200 ms

```iadd
severity: should
location: `apps/desktop/test/terminal-basics.test.ts:816-818`
evidence: read `apps/desktop/test/terminal-basics.test.ts:1493-1497`, `apps/desktop/test/korean-pane.ts:204-215`, `apps/desktop/src/renderer/work-item-view.ts:458-468`, `apps/desktop/src/renderer/work-item-view.ts:672-677`; executed `grep -n "handedMeanwhile()\|handedBeforeKey()" test/terminal-basics.test.ts` and `grep -n 'pressMenuItem("Paste")' -A4 test/terminal-basics.test.ts` in `apps/desktop`, and `git grep -n -F -e "keeps \`handedMeanwhile\`'s" -e "the menu's \"Paste\"" -e "keeps the timed wait" -- apps/desktop/test agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut ':!*/trail/rounds/*'` at `fc07ad51`
regression: round-1#1
```

Why it matters: the unit is the `handedBeforeKey` docstring that `2c131053` rewrote (`terminal-basics.test.ts:803-820`). Its sentence at lines 816-818 says "an act whose handler awaits before it sends, such as the menu's "Paste" or an image's paste through the main process, keeps `handedMeanwhile`'s wait". The frame's *Scope* item 7 says an act whose bytes come through the main process, "such as the paste of an image the main process writes, keeps `handedMeanwhile`'s 500 ms", and `frame/plan.md:61` says such a handler "keeps the timed wait". The fix pass added the menu's "Paste" as a second example, taken from `menuAct`'s awaited `clipboardText()` (`work-item-view.ts:463-468`), and did not read the case's one absence read after that act. The read is older than the work: it stood at line 1421 at `959c31ba`.

That read is at lines 1494-1497. The clipboard is emptied, "Paste" of the menu is pressed, and `handed.next(0)` is expected to be empty. The menu's "Paste" asks the main process for the clipboard's text and then, on an empty text, for an image's path (`pasteImage`, `work-item-view.ts:672-677`). `Received#next` with 0 waits 200 ms and takes what came (`korean-pane.ts:210-215`). The grep of the file prints `handedMeanwhile()` at lines 1607 and 1622 alone. Line 1607 is the paste into the find field, and line 1622 is Control+V. Neither follows the menu's "Paste". So the docstring names one wait for the menu's "Paste", and the case takes another. The next person who edits this file, reading the docstring, would take the menu's "Paste" as covered by the 500 ms and not look at line 1497.

The search on the claim's words printed `frame/design.md:62`, `frame/plan.md:61` and `terminal-basics.test.ts:817-818`. *Scope* item 7 speaks of the callers of `handedMeanwhile` and names the image's paste, which lines 1607 and 1622 keep, so it holds. The plan row says "the timed wait", and the 200 ms at line 1497 is one, so it holds too. The snippet covers the docstring alone. The search is a sample under contract rules 12 and 19, and a statement in other words escapes it.

```ts
   * key would arrive after it, and this read does not see it. So each case
   * that calls this names in its comment the handler it rests on. An act
   * whose handler awaits before it sends is not read with this: an image's
   * paste through the main process keeps `handedMeanwhile`'s wait, and the
   * menu's "Paste" of an empty clipboard is read with `Received#next`'s moment.
   * Nothing is waited for once the key's byte is there.
```

```iadd
verdict: fixed e169fea8
answer: Applied the paste-ready docstring at `terminal-basics.test.ts:816-819` after reading it against `menuAct` and `pasteImage` (`work-item-view.ts:463-468`, `:672-677`), `Received#next` (`korean-pane.ts:204-215`) and the read at `terminal-basics.test.ts:1495-1498`, whose `handed` is a `Received` (`:1405`); no case changed. The finding's `git grep` run again at `e169fea8` prints `frame/design.md:62` and `frame/plan.md:61`, which stand for the reasons the finding gives, `terminal-basics.test.ts:818`, the new sentence naming the image's paste alone, and `terminal-basics.test.ts:1511`, the docstring of the menu's "Paste" after a pane came back, which names no wait of `handedMeanwhile`. `node scripts/test-in-electron.mjs test/terminal-basics.test.ts` in `apps/desktop` at `e169fea8` passed 1 file, 40 of 40 cases, in 56.14 s, at loads 12.26 before and 12.25 after (executed). The read of the range: `agentic range agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut --from fc07ad51 --out <scratch>/fix-2/range-fc07.txt` printed `agentic range: fc07ad5174d4ebc271901e3ef0f821cec12d0c1e..e169fea821e07a3915e39fe5a4186c5744f22252` and `wrote: ..., 2370 lines`; its hunks are this record and the four docstring lines, and `routing.md`, the frame files, `gaps.md` and `changelog.md` were read whole at `e169fea8`, with no statement HEAD contradicts. The test file's hunk is widened to the whole `describe` body, and of its unchanged context only the docstring of `handedBeforeKey`, `handedMeanwhile` and the menu's "Paste" read were read. The `git grep` above is a sample under contract rules 12 and 19, and a statement in other words escapes it.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the condition the finding asked for is stated at each place the finding named. *Scope* item 7 (`frame/design.md:62`) and both editions of the *Waits* rule change (`:115`, `:119`) now say the order holds where the handler sends within the act's own event handler, with no timer and no awaited call before the send, and that a byte sent later passes the read. `frame/plan.md:61` records the judgment. The docstring at `terminal-basics.test.ts:809-815` says the socket keeps the order of sends, not of acts, and each cut call's comment names its handler. The round held each named handler against the code (read). `takesDrops`' `drop` listener calls `term.paste` within itself (`work-item-view.ts:728-733`). The key's byte leaves through `term.input` within `attachCustomKeyEventHandler` (`:788-795`). `takesPastes` calls `term.paste` within its `paste` listener and calls `pasteImage` only for an image (`:689-712`). `openMenu`'s `keydown` listener closes the menu or moves the focus and sends nothing (`:522-532`). The finding's search, run again at `fc07ad51` without the round records, printed `frame/design.md:36`, `:115` and `:119`, and `terminal-basics.test.ts:930`, `:1043` and `:1599`, each of which states the condition or names the handler (executed). Line 1599 says the image's path comes through the main process later than the key, and `pasteImage` awaits `pastedImage()` before its paste (`:674`), so that also holds. `terminal-basics.test.ts` passed 40 of 40 at `fc07ad51` (executed, `## Probes`). This close holds apart from the sentence at lines 816-818, which finding 1 above takes up.

```iadd
confirms: round-1#2
```
What holds: the *Removes* row at `frame/design.md:173` names the callers at lines 843, 852, 864, 969, 1377 and 1525 at `959c31ba`, and the row at `:174` says line 1579's wait landed in the 500 ms above it. At `62023b76`, line 1645 is that 500 ms with the comment *Waits* asks for (executed, `git show 62023b76:apps/desktop/test/terminal-basics.test.ts | sed -n 1643,1647p`). The search for `1579` without the round records printed `frame/design.md:174` and `trail/phases/phase-2.md:47` alone (executed).

```iadd
confirms: round-1#3
```
What holds: `suite-times.md:103` now says three reporters were named on the command line in place of the configuration's `default` and `scripts/test-times.mjs`, and that no run printed the times report. That matches `trail/phases/phase-3.md`'s command line and the configuration's `reporters` at `apps/desktop/vitest.config.mts:47`, whose comment at `:46` says a command-line reporter replaces both (read). The finding's search prints only `suite-times.md:18`, which is #200's runs, as the close says (executed).

```iadd
confirms: round-1#4
```
What holds: `frame/plan.md:59` records the orchestrator's judgment, with its grounds and `docs/testing.md` *How a run is measured*. Its rule, a start under a load of 6, is met by the table's loads before each run: 3.77, 3.36, 3.62 and 2.99 (`suite-times.md:107-110`, read). `trail/phases/phase-3.md` says the runs were made under 4 before the rule changed. The row does not say otherwise.

What matched: the answer to round 1's port race in `gaps.md`. Claimed: `freePort` binds port 0 and closes (`apps/desktop/test/built-app.ts:50-59`, read), and macOS hands TCP sockets bound to port 0 the next port in turn when `net.inet.tcp.randomize_ports` is 0. `sysctl` printed 0, and printed 49152 and 65535 for the range (executed). The fix pass's probe was written again from its file and run once. Three processes asking 3000 times each at once were given 9000 distinct ports, and each process's ports rose with no fall (executed, `ports` in `## Probes`). So a port `freePort` gave is not given again to an ephemeral bind or connect until the turn has passed the range. The answer holds for this machine. Two parts of it rest on something else. That the `app` job's runner allocates the same way is read from the runner being macOS, not from its `sysctl`, so the pull request's `check` run answers it. A process that binds that port by number is not covered by the turn, and no built-app file does that. One figure is ambiguous and decides nothing. "Repeated about 2,500 times" is the count of equal pairs, 2472. The count of answers equal to an earlier one would be 2075 (executed, the same probe).

What matched: the judgment at `frame/plan.md:60`, that a build failing in the `app` project's `globalSetup` stops the whole run, answers round 1's *Not judged* row on that new failure path, and stands on `docs/testing.md` *The layers*. The diff changes no code for it.

What matched: `fc07ad51`'s addition to *Scope* item 7, that "the menu's case rests on `openMenu`'s `keydown` listener, which sends nothing at all", matches `work-item-view.ts:522-532` and the comment at `terminal-basics.test.ts:1451` (read). Round 1's close of finding 1 says *Scope* item 7 does not name that listener. That was true when the fix pass wrote it, and the same commit then added the name.

Gaps the range did not make and opens no finding for: in the menu case, `received.next(0)` at `terminal-basics.test.ts:1446` takes the bytes of every key pressed in the menu before Escape. So the read at line 1452 holds Escape's bytes and any late ones, not the arrows' or Command+W's and Command+N's. The same lines stood at `959c31ba:1371-1377`. The 200 ms absence read after the menu's "Paste" at line 1497 waits for two answers of the main process, and it is not among the waits *Grounding* lists by line, so *Scope* item 8 does not sort it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| That the `app` job's macOS runner hands out ports to a bind of port 0 in turn, as this machine does. The `gaps.md` row reads that from the runner being macOS, not from its `sysctl` | `.github/workflows/check.yml`, `apps/desktop/test/built-app.ts:50-59` | the orchestrator, at the pull request's `check` run |
| The suite, the typecheck and the documents' leg, which this round did not run, under contract rule 2. The suite stands `unverified`, and round 1's *Not judged* rows on Q2 and Q3 stand as they were | `node scripts/gate.mjs` | the orchestrator, at the broad gate |

## Probes

Each command ran once. The test file ran from `apps/desktop` of the round's clone at `fc07ad51`, `round-2/clone` under the work item's scratch directory, with `OWLERY_BACKGROUND=1` and `ELECTRON_OVERRIDE_DIST_PATH` set to the main checkout's Electron, and `sysctl -n vm.loadavg` read before and after. Afterwards `ps -axo pid,command` showed no process of the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/terminal-basics.test.ts` | 1 file, 40 of 40 cases passed, 54.05 s; load 2.98 before, 2.41 after |
| `ports`: `node test_tmp_ports.mjs` in `round-2`, the fix pass's `fix-1-2/test_tmp_ports.mjs` written again with a count of random draws added | 9000 answers, 9000 distinct, no port given twice; each of the three processes rose with 0 falls; random draws would give 2075 answers equal to an earlier one and 2472 equal pairs; load 3.48 before |
