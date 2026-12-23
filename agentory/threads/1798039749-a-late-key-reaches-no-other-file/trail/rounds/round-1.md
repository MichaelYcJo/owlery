# Review round 1: 1798039749-a-late-key-reaches-no-other-file

```aicd
target: 3673667a1 against origin/release/next
```

## Findings

### 1. No case fails when the queue keeps its longest wait after the terminal has taken keys, or when one try writes until the terminal is full

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/terminal-input.ts:70`, `apps/desktop/src/daemon/terminal-input.ts:76`, `apps/desktop/test/terminal-input.test.ts:1`
evidence: executed `node scripts/test-in-electron.mjs test/pty.test.ts test/terminal-input.test.ts` in `apps/desktop`, once with line 70 removed and once with `setImmediate(() => this.try())` of line 76 replaced by `this.try()`: 19 passed each time
```

Why it matters: line 70 sets the wait back to 1 ms once the terminal has taken bytes. Without it, each refusal after the first few costs 50 ms, and a paste into a program that pauses between its reads slows down. The probe `test_tmp_slow` pasted 100 kB into a program that waits 2 ms between reads of 1,024 bytes. It took 301 ms on the target and 2,424 ms with line 70 removed. Both runs of the suite's two files stayed green. The wait that "starts again once it takes something" is a `chosen` row of `agentory/threads/1798039749-a-late-key-reaches-no-other-file/frame/plan.md` *Alternatives considered*, so a later edit can lose a decided behaviour unseen.

The phase record says that both facts are matters of time and need no case. They are not: a case can count the writes under fake timers and read no clock. The wait back to 1 ms needs the case. The one write in a turn is *Scope* item 2 and costs one short case in the same file. That file stands apart from `terminal-input.test.ts`, whose case needs the real `writeSync`.

The two cases below passed on the target. With line 70 removed the first failed ("expected to be called 11 times, but got 10 times"), and with line 76 changed the second failed ("expected to be called 1 times, but got 3 times").

```ts
// apps/desktop/test/terminal-input-waits.test.ts
// layer: logic
// When the queue of what a pane is given (`src/daemon/terminal-input.ts`)
// tries its terminal again, on a write that stands in for the terminal and
// under fake timers, so no case reads a clock.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TerminalInput } from "../src/daemon/terminal-input";

/** What the terminal does with each write in turn: a count of bytes it takes, or its refusal as full. */
const answers: (number | "full")[] = [];
const wrote = vi.hoisted(() => vi.fn<(fd: number, bytes: Uint8Array) => number>());
vi.mock("node:fs", async (original) => ({ ...(await original<typeof import("node:fs")>()), writeSync: wrote }));

beforeEach(() => {
  vi.useFakeTimers();
  wrote.mockReset();
  wrote.mockImplementation(() => {
    const answer = answers.shift() ?? "full";
    if (answer === "full") throw Object.assign(new Error("full"), { code: "EAGAIN" });
    return answer;
  });
});
afterEach(() => void vi.useRealTimers());

it("waits longer at each refusal in a row, up to 50 ms, and 1 ms again once the terminal has taken something", () => {
  answers.splice(0, answers.length, ...Array<"full">(8).fill("full"), 1, "full", "full");
  new TerminalInput({ fd: 99, closed: () => false }).write("abc");
  for (const wait of [1, 2, 4, 8, 16, 32, 50, 50]) {
    const before = wrote.mock.calls.length;
    vi.advanceTimersByTime(wait - 1);
    expect(wrote).toHaveBeenCalledTimes(before);
    vi.advanceTimersByTime(1);
    expect(wrote).toHaveBeenCalledTimes(before + 1);
  }
  // The next turn's try after the byte it took, refused again.
  vi.advanceTimersToNextTimer();
  expect(wrote).toHaveBeenCalledTimes(10);
  vi.advanceTimersByTime(1);
  expect(wrote).toHaveBeenCalledTimes(11);
});

it("makes one write in a turn of the event loop where the terminal took part of what waits", () => {
  answers.splice(0, answers.length, 1, 1, 1);
  new TerminalInput({ fd: 99, closed: () => false }).write("abc");
  expect(wrote).toHaveBeenCalledTimes(1);
  vi.advanceTimersToNextTimer();
  expect(wrote).toHaveBeenCalledTimes(2);
  vi.advanceTimersToNextTimer();
  expect(wrote).toHaveBeenCalledTimes(3);
  expect(vi.getTimerCount()).toBe(0);
});
```

```aicd
verdict: fixed 3c7dc8c0c
answer: Both cases stand in the new file of the layer `logic`, as pasted but for its comments. `agentic mutate` over `apps/desktop/src/daemon/terminal-input.ts` gave 4 mutants, 4 red. With the reset of the wait removed, the first case failed with 10 calls in place of 11. With `setImmediate(() => this.try())` replaced by `this.try()`, the second failed with 3 calls in place of 1. The first also failed with the doubling of the wait taken out and with the longest wait set to 60 ms. The sentence of `trail/phases/phase-1.md` that no case holds either fact was true at its own commit, and HEAD holds a case for each.
location: `apps/desktop/test/terminal-input-waits.test.ts`, `apps/desktop/test/terminal-input.test.ts`
```

### 2. Two rules of the architecture document state what a kill and a pane's end do in a way that some panes break

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:53`, `docs/architecture.md:56`, `docs/architecture.ko.md:53`, `docs/architecture.ko.md:56`, `agentory/threads/1798039749-a-late-key-reaches-no-other-file/frame/design.md`
evidence: executed `git grep -n -F -e 'waits until something else resumes the output or the daemon ends' -e 'The pane shows its exit line' -- docs`, and the probe `test_tmp_slow`, its third case, in `## Probes`
```

Why it matters: the policy document outranks the code, and a later work item builds to it. Three of its sentences do not hold in every case.

- **The limit of Control-Q** (line 53). The document names a program that leaves "its input unread until the terminal takes no more" as one whose output Control-Q never resumes, and says the process "then waits until something else resumes the output or the daemon ends". That was so while a refused Control-Q was lost. This change keeps it in the queue. In the probe, 1,979 bytes waited at the kill behind a Control-S, with `ixany` off and the hangup ignored. Once the program read its input, the kill's own Control-Q arrived and the stopped output came. The change made this sentence stale and left it standing.
- **The exit line** (line 56). "The pane shows its exit line" holds for a pane whose process ended by itself. A person who closes a pane with keys waiting sees no exit line, because the pane is gone. The issue's own case is a pane that is closed.
- **What is typed** (line 56). The queue carries every `input` message. `apps/desktop/src/renderer/stage.ts:77` says that what the terminal answers a program's question with arrives the same way. The rule names only what a person types, and a later reader could take the answers as outside it.

"Trying at each turn took a whole core" is node-pty's figure. The probe `test_tmp_hold` and the phase record read between two fifths and nine tenths of a core for the code before the change, and the frame's probe a whole one. "Up to a whole core" holds for all of them.

The command prints one line for each English sentence. The Korean edition states the same facts in the same rules. The search is a sample by the sentences' words. The `to` lines of *Rule changes* in `frame/design.md` quote the second rule and have to follow, and the first sentence needs a `change` item for each edition.

```text
docs/architecture.md, line 53
  from: or by leaving its input unread until the terminal takes no more. A process with output left to read then waits until something else resumes the output or the daemon ends.
  to:   or by leaving its input unread until the terminal takes no more, where the Control-Q waits in the daemon and resumes the output only once the program has read. A process with output left to read then waits until the program reads, something else resumes the output or the daemon ends.

docs/architecture.md, line 56
  from: - **What a person types into a pane reaches that pane's terminal in the order it was typed, or reaches nowhere.** The daemon writes the keys itself,
  to:   - **What a person types into a pane reaches that pane's terminal in the order it was typed, or reaches nowhere.** What the window's terminal answers a program's question with goes the same way. The daemon writes the keys itself,
  from: since trying at each turn took a whole core.
  to:   since node-pty's tries at each turn took up to a whole core.
  from: The pane shows its exit line, and nothing says that keys were dropped,
  to:   A pane that still stands shows its exit line, and nothing says that keys were dropped,

docs/architecture.ko.md, line 53
  from: 터미널이 더 받지 못할 때까지 입력을 읽지 않는 경우입니다. 그러면 읽을 출력이 남은 프로세스는 다른 무엇이 출력을 다시 흐르게 하거나 데몬이 끝날 때까지 기다립니다.
  to:   터미널이 더 받지 못할 때까지 입력을 읽지 않는 경우입니다. 마지막 경우에 Control-Q는 데몬에서 기다리다가 프로그램이 입력을 읽은 뒤에야 출력을 다시 흐르게 합니다. 그러면 읽을 출력이 남은 프로세스는 프로그램이 입력을 읽거나, 다른 무엇이 출력을 다시 흐르게 하거나, 데몬이 끝날 때까지 기다립니다.

docs/architecture.ko.md, line 56
  from: 아무 데도 닿지 않습니다.** 데몬은 터미널마다
  to:   아무 데도 닿지 않습니다.** 창의 터미널이 프로그램의 물음에 답하는 것도 같은 길로 갑니다. 데몬은 터미널마다
  from: 돌 때마다 다시 쓰면 코어 하나를 다 썼기 때문입니다.
  to:   돌 때마다 다시 쓰던 node-pty는 많으면 코어 하나를 다 썼기 때문입니다.
  from: 칸에는 종료 줄이 보이고, 키를 버렸다는 말은 없습니다.
  to:   아직 남아 있는 칸에는 종료 줄이 보이고, 키를 버렸다는 말은 없습니다.
```

```aicd
verdict: fixed b5b483d8d
answer: Both editions are corrected, three sentences in other words than the pasted ones. The pasted limit of Control-Q had a process wait until the program reads in each way a program holds the Control-Q off, and a read resumes nothing where `ixon` is off or the start character is another, so the text gives the late Control-Q to the last way alone. The pasted exit line fails for a pane that stands while its account changes, since the daemon prints no exit line at that exit (`apps/desktop/src/daemon/daemon-panes.ts`, the branch on `session.replacing`), so the text says only that nothing tells of dropped keys, an exit line included. The sentence on the terminal's answers names the queue and follows the sentence that introduces it. The figure of node-pty's tries stands as pasted. The changelog's sentence on the program that reads no input now says that the resume is held back until the terminal takes input again. The command of the evidence line prints none. `## Rule changes` of `frame/design.md` still quotes the earlier text, and the orchestrator rewrites it from the diff.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798039749-a-late-key-reaches-no-other-file/changelog.md`
```

### 3. Four comments of the queue and of the kill say more than the code does

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/terminal-input.ts:1`, `apps/desktop/src/daemon/terminal-input.ts:32`, `apps/desktop/src/daemon/terminal-input.ts:41`, `apps/desktop/src/daemon/pty.ts:131`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_slow.test.ts` in `apps/desktop`, both in `## Probes`; read `apps/desktop/src/renderer/stage.ts:77`, `apps/desktop/src/daemon/terminal-input.ts:53`
```

Why it matters: an agent that next edits the queue acts on these comments.

- `terminal-input.ts:1`: the queue also carries what the window's terminal answers a program's question with, as in finding 2.
- `terminal-input.ts:32`: `write` "otherwise keeps what the terminal has not taken for later tries". A terminal that has closed, or a write that fails otherwise than as full, keeps nothing (lines 53 and 62).
- `terminal-input.ts:41`: one write in a turn does not always leave the loop its turns. A terminal in canonical mode, which gathers a line before its program reads, accepts one long line whole and discards what is past its limit. One write of 10 MB with no line feed held the thread 365 ms and one of 1 MB 36 ms. This is no regression: node-pty's write left the same gap, 363 ms and 37 ms, though it ran on the pool. So the code can stand, and the sentence cannot.
- `pty.ts:131`: Control-Q "is written within this call where no key waits". A terminal can be full with nothing waiting, where it took the last key exactly. A byte handed to it then waited in the probe.

```ts
// terminal-input.ts, the header's first sentence
// What a pane's terminal is given on its way there: what a person types, what
// the window's terminal answers a program's question with, and a kill's
// Control-Q after them (`docs/architecture.md` *Overall layout*).

// terminal-input.ts, on `write`
/** Writes `data` within this call where nothing waits before it and the terminal takes it. What an open terminal is too full to take waits for later tries, and what `try` meets a closed terminal or another failure with is dropped. */

// terminal-input.ts, on `try`, from "at the event loop's next turn"
   * at the event loop's next turn where the terminal took some, so a paste it
   * takes in parts leaves the loop its turns, and after a wait where it was
   * full, since a try at each turn would keep the thread at work for as long
   * as the program reads nothing. A terminal that gathers whole lines can
   * take one long line in a single write, which holds the thread for about
   * 40 ms a megabyte, as node-pty's write on the pool held it.

// pty.ts, on `kill`
   * The byte goes through the queue of what a person typed, so it is written
   * within this call where no key waits and the terminal is not full, and
   * after every key that does wait.
```

```aicd
verdict: fixed b99368aea
answer: The four comments are rewritten, partly in other words than the pasted ones. The header names what a person types and the terminal's answers as examples of the window's input. The comment on `write` leaves the drop to the comment on `try`. The comment on `try` gives the hold of one line of 1 MB as measured, 36 ms and 37 ms through node-pty's write, and no rate. The comment on `kill` adds the full terminal, and that a write that fails otherwise drops the keys and the byte. Two more comments of the same class are corrected: the one on `TerminalSession.write`, which named only what a person typed, and the one on `FIRST_WAIT_MS`, which gave the first wait to each refusal. Only comments changed: esbuild's minified output of both files is the same before and after.
```

## Confirmations

What matched: whether the change does what the issue asks. `TerminalSession.write` and `kill` of `apps/desktop/src/daemon/pty.ts` hand their bytes to one queue, which reads `destroyed` and writes in one call on the thread that closes the terminal. No other call in `apps/desktop/src` writes to a pane's terminal: `git grep` finds `daemon-panes.ts:331` for input and the four kills, and a ready worktree's setup writes nothing. A case with the pool held stands for each *Done when* item.

What matched: whether what worked before still works. Read for a lost, doubled or turned key: a write that throws drops the queue and throws nothing on; a write is synchronous, so none runs inside another's callback; a second kill adds a second Control-Q at the end; a kill while keys wait joins behind them; a new client writes to the same session's queue; a resize shares only the descriptor and touches no queue. The pace of a paste and the loop's gaps stood at the base's in the probes, and with 12 panes taking 1 MB each the longest gap was 6.2 ms against 9.4 ms before.

What matched: whether the tests protect the change, finding 1 excepted. The build's mutation runs cover the seams in `pty.ts`, and this round broke the two that they left.

The timer and the memory: a waiting queue holds one timer, which at most 50 ms after the terminal's close finds it closed and drops the bytes, and then schedules nothing. The daemon's stop ends the process (`apps/desktop/src/daemon/main.ts:79`), so a timer of a pane that ignores its hangup outlives nothing. A paste into a program that never reads stays in memory without a bound until the pane ends, as it did in node-pty's queue.

`scripts/file-sizes-notice.mjs --grew` named no file, and `case-candidates.mjs --new` printed no line.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 2 says that one write in a turn means a long paste does not hold the daemon's thread, which finding 3's third item shows is not so for one long line | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the typecheck and the built-app files over the target | `agentory/threads/1798039749-a-late-key-reaches-no-other-file/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_hold.test.ts` in the clone's `apps/desktop`: each paste once through node-pty's write and once through the queue, with a timer of 1 ms that reads the loop's longest gap over 3 s | one line of 1 MB to a canonical terminal nobody reads: gap 36.8 ms before, 36.4 ms now, all within the call now; 10 MB: 363 ms and 365 ms; 10 MB raw to a fast reader: 5.0 and 3.5 ms; 10 MB of lines to a canonical reader: 4.3 and 26.3 ms, one run each; 12 panes of 1 MB: 9.4 and 6.2 ms; processor time with a full raw terminal: 2,398 ms of 3 s before, 36 ms now |
| `node scripts/test-in-electron.mjs test/test_tmp_slow.test.ts`, the same place | 100 kB to a program that waits 2 ms between reads: 301 ms, and 2,424 ms with `terminal-input.ts:70` removed; a byte handed to a full terminal with nothing waiting: waits; output stopped by Control-S with `ixany` off, 1,979 bytes waiting at a kill whose hangup is ignored: no output until the program read its input, and the output after it |
| `terminal-input.ts:70` removed, then `node scripts/test-in-electron.mjs test/pty.test.ts test/terminal-input.test.ts` | 19 passed; no case failed |
| `setImmediate(() => this.try())` replaced by `this.try()`, then the same run | 19 passed; no case failed |
| `node scripts/test-in-electron.mjs test/test_tmp_waits.test.ts`, the cases of finding 1 | 2 passed on the target; the first failed with line 70 removed, the second with the replaced `setImmediate` |
