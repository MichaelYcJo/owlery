# Review round 3: 1795904036-the-built-app-layer-is-measured-and-cut

```iadd
target: a61eb584, fixes fc07ad51..a61eb584
```

This verifying round read `git diff fc07ad51..a61eb584` on the branch `test/376-the-built-app-layer-is-measured-and-cut`, the base being `origin/release/v0.2.2` at `647b901e`, which HEAD descends from. The range holds three commits and no merge of the base: `70d2cd2a`, the round 2 record; `e169fea8`, four lines of the `handedBeforeKey` docstring in `apps/desktop/test/terminal-basics.test.ts:816-819` that replace three; and `a61eb584`, the close block of round 2's finding 1. No file under `apps/desktop/src` changed, and no other line of a test changed. The round read the branch's worktree through `git` and `sed`, and made no clone, since the range is one comment and records and the caller asked for no run. No file of the worktree was changed but this record.

At `a61eb584` the round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole. No `pr.md` or `pr.<lang>.md` stands. None of these files changed in the range, and none states the docstring's wording or a coordinate of `terminal-basics.test.ts` past line 816 at the present, so the one added line of the docstring moves nothing they cite (executed, `git grep -n -E "test\.ts:[0-9]"` over the work item's directory without its round records, which printed only coordinates of other files and the phase records' dated ones). The repository declares no `agentory/parity.json`.

Carried from round 2 and not re-established: the handlers each call of `handedBeforeKey` rests on (`takesDrops`, `takesPastes`, the terminal's key handling and `openMenu`'s `keydown` listener, `work-item-view.ts:522-532`, `:689-712`, `:728-733`, `:788-795`), the port allocation of `freePort`, and the figures of phase 3's runs. None of them is in the range.

## Findings

No finding opens in this round.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: claimed, the docstring now says that an act whose handler awaits before it sends is not read with `handedBeforeKey`, that an image's paste through the main process keeps `handedMeanwhile`'s wait, and that the menu's "Paste" of an empty clipboard is read with `Received#next`'s moment. Found, each part holds against the code at the target (read). `menuAct` awaits `clipboardText()` and, on an empty text, calls `pasteImage`, which awaits `pastedImage()` before its paste (`work-item-view.ts:463-468`, `:672-677`). The two reads of the menu's "Paste" of an empty clipboard are both `Received#next`: `handed.next(0)` at `terminal-basics.test.ts:1498`, with `handed` a `Received` (`:1405`), and `received.next(Buffer.byteLength(path))` at `:1616`. `Received#next` waits until the expected bytes are there and then 200 ms more, which its docstring calls a moment (`korean-pane.ts:204-215`). The callers of `handedMeanwhile` are lines 1608 and 1623, the paste into the find field with an image on the clipboard and Control+V, each an act whose bytes, were the window to send any, would be an image's path from the main process, as `handedMeanwhile`'s docstring at `:793` says (executed, `grep -n "handedMeanwhile()\|handedBeforeKey()"` over the file). No caller of `handedBeforeKey` (lines 909, 923, 932, 1453 and 1602) follows the menu's "Paste" or an image's paste, so the sentence that such acts are not read with it holds (same grep, read). The finding's search, run again at `a61eb584` without the round records, printed `frame/design.md:62`, `frame/plan.md:61`, `terminal-basics.test.ts:818` and `:1511` (executed). The first two stand for the reasons round 2 gave. Line 818 is the new sentence, which gives `handedMeanwhile`'s wait to the image's paste alone. Line 1511 is the docstring of `pasteOnceBack`, which names no wait of `handedMeanwhile`. This matches the close's account. The search is a sample under contract rules 12 and 19, and a statement in other words escapes it.

What matched: the close of round 2's finding 1 states that `e169fea8` changed no case and touched the docstring alone. `git show --stat e169fea8` prints `apps/desktop/test/terminal-basics.test.ts` with 4 insertions and 3 deletions, and its diff is lines 816-819 of the docstring (executed). The close's run of `terminal-basics.test.ts`, 40 of 40 at `e169fea8`, is the fix pass's claim, and this round did not run it, as the caller asked.

Gaps the range did not make and opens no finding for, carried from round 2: the 200 ms absence read after the menu's "Paste" at `terminal-basics.test.ts:1498` waits for two answers of the main process, and it is not among the waits *Grounding* lists by line, so *Scope* item 8 does not sort it. The docstring now names that read correctly, and says nothing of whether 200 ms is enough.

This round leaves no finding open. What comes due is the orchestrator's broad run, and the inspector's spawn after it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| That the `app` job's macOS runner hands out ports to a bind of port 0 in turn, as this machine does, carried from round 2 | `.github/workflows/check.yml`, `apps/desktop/test/built-app.ts:50-59` | the orchestrator, at the pull request's `check` run |
| The suite, the typecheck and the documents' leg, which this round did not run, under contract rule 2 and the caller's instruction. The suite stands `unverified`, and round 1's *Not judged* rows on Q2 and Q3 stand as they were | `node scripts/gate.mjs` | the orchestrator, at the broad gate |

## Probes

No probe ran. The commands this round executed were reads: `git diff`, `git show --stat`, `git grep` and `grep` over the worktree at `a61eb584`.

| Command | Result |
|---|---|
| none | no test or probe ran in this round |
