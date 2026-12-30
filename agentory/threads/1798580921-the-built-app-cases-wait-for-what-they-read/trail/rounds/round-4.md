# Review round 4: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 4053b085897d9094a551d246bb2fc82de71baef8, fixes c282a8ce5..4053b0858
```

This round reads the fixes of round 3's five findings. Four closes hold. The first holds in the code, and no case shows it.

## Findings

### 1. No case holds that the rows stay out of lists that come as `ready`, and a stand-in for the page holds it in milliseconds

```aicd
severity: should
kind: promise not shown
reopens: round-3#1
recurs: round-3#1
location: `apps/desktop/test/reading-place.ts:35`, `apps/desktop/test/reading-place.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rows.test.ts test/kept-findings-view.test.ts test/worktrees-listed.test.ts test/built-app.test.ts -t "holds the rows|the same by|are counted, listed|waits until a worktree is listed|ends inside its own limit"`
```

Why it matters: the fix of `holdRows` is right. The close then says that the delay lies in the daemon, so no case kept in the tree opens that moment. The delay does not have to come from the daemon. What decides is the order of two events in the page, the case's call of `holdRows` and the arrival of `ready`, and both are the page's own script. With the condition for `ready` taken out, no case of the tree fails on a fast machine. `kept-findings-view.test.ts` then fails now and then on a slow one, which is what #2137 reports. The finding is in `holdRows`, the function of round 3's first one.

The case below runs the helper's own script in a page of its own, on Node's `vm`, as `page-truth.test.ts` does. The stand-in window drops a refresh pressed before its `ready`, as `src/renderer/refresh.ts` does, and shows the rows its last lists carry. At the target the case passes. With the old condition it fails, and without the case's own first assertion it fails at `the view shows the rows already that were to come in above the reader's place`, the sentence of the failure itself. It took 3 ms.

```ts
// apps/desktop/test/reading-place.test.ts, a new file
// layer: process
// That `holdRows` (`reading-place.ts`) keeps the rows out of the daemon's first lists too, where they come after the case asked, as on a slow machine (issue #2137). The helper's own script runs in a page of the case's, since the app's page takes its first lists before or after the case asks as the machine has it.
import { createContext, runInContext } from "node:vm";
import { expect, it } from "vitest";
import type { BuiltApp } from "./built-app";
import { holdRows, letRowsIn } from "./reading-place";

/** The page as the helper meets it: a window that drops a refresh pressed before its `ready`, and shows the rows where its last lists carry the workflow. */
function page() {
  let ready = false;
  let rows = false;
  class WebSocket {}
  class MessageEvent {
    readonly #text: string;
    constructor(readonly target: WebSocket, text: string) {
      this.#text = text;
    }
    get data(): string {
      return this.#text;
    }
  }
  const arrives = (type: "ready" | "inbox"): void => {
    const event = new MessageEvent(new WebSocket(), JSON.stringify({ type, workItems: [{ id: 1, workflow: { name: "a workflow" } }] }));
    const lists = JSON.parse(event.data) as { workItems: { workflow?: unknown }[] };
    ready = true;
    rows = lists.workItems[0]?.workflow !== undefined;
  };
  const button = { hasAttribute: () => false, click: () => void (ready && arrives("inbox")) };
  const context = createContext({ MessageEvent, WebSocket, document: { getElementById: () => button, querySelectorAll: () => (rows ? [{ textContent: "Workflow" }] : []) } });
  runInContext("globalThis.window = globalThis", context);
  const evaluate = async (expression: string): Promise<unknown> => runInContext(expression, context) as unknown;
  const until = async (expression: string, what: string): Promise<void> => {
    if (!(await evaluate(expression))) throw new Error(`the window never showed ${what}`);
  };
  return { app: { evaluate, until } as unknown as BuiltApp, arrives, shows: () => rows };
}

it("holds the rows out of the first lists where they come after it was asked, and lets them in", async () => {
  const { app, arrives, shows } = page();
  await holdRows(app);
  arrives("ready");
  expect(shows()).toBe(false);
  await letRowsIn(app);
  expect(shows()).toBe(true);
});
```

```aicd
verdict: fixed f1daf5850
answer: The file stands as the record gives it, but for its layer: it names `logic`, since its case starts no program, and `docs/testing.md` *The layers* has a decision made from values be a case of `logic`. The case passes at the commit, and with the old condition, `inbox` alone, it fails at its first assertion, that the page shows no rows once `ready` has come. The same commit takes out of `apps/desktop/test/menu-dialogs.test.ts` the import of `until` that nothing there uses. Round 3's close of its first finding said that no case kept in the tree opens that moment; this case now does, in a page of its own. Cases that drive another program: none in `apps/desktop/test/reading-place.test.ts`: its case runs the helper's script in a page it makes itself and hands it each list; `apps/desktop/test/menu-dialogs.test.ts`: only an import changed.
location: `apps/desktop/test/reading-place.test.ts:1`, `apps/desktop/test/menu-dialogs.test.ts:74`
```

## Confirmations

```aicd
confirms: round-3#2
```

What holds: the clause, its comment and both patterns say "a daemon of the app has ended since the app's start". H2 and *Scope* item 3 say the same. The old words stand in round 3's record alone.

```aicd
confirms: round-3#3
```

What holds: both new sentences are taken, another reason for the same two files is still thrown, and a wait whose every list fails ends with git's words. Beside a real loop of 722 locked worktrees added, unlocked at every other turn, and removed, 2,400 lists gave two failures, one for the folder and one for `locked`, and both were taken. `apps/desktop/test/worktrees-listed.ts` and `apps/desktop/test/worktrees-listed.test.ts` are final: this round asks for no change of either. `untilWorktreesHold` compares by the words anywhere in the list, so a caller that waits for a folder to go gives words no other entry holds.

```aicd
confirms: round-3#4
```

What holds: no press starts past the time, so what is left after it is one wait of 2 s and the reads, inside the 55 s. The case over four and eleven open things ends inside the limit and names what stands.

```aicd
confirms: round-3#5
```

What holds: both sentences are true of the tree. "says so where Owlery's background process has ended" is better than round 3's "says whether", since the failure says nothing of a daemon that runs.

What matched: does the change do what the issues ask. The fixes change no answer of round 3, and with the daemon's `ready` 2 s late #2137's case passes.

What matched: what worked before still works. The six polls of `menu-dialogs.test.ts` ask for the same two states with the same bound. The helper leaves every message but `ready` and `inbox` as it came.

What matched: the tests protect the change, but for finding 1. The seams of the fixes are the sentences, the words handed over, the hook's loop, the clause and the messages `holdRows` takes. The closes hold a red run for each but the last.

`apps/desktop/test/menu-dialogs.test.ts:74` still imports `until`, which nothing in the file calls since the six polls went to the helper. No check of the repository refuses it. The fix pass of finding 1 can take the name out.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines of round 3 and none for a case the fixes add. Each stands on round 3's reason, which the fixes do not touch.

One subject: `apps/desktop/test/built-app.ts` It holds the start, the calls and the stop of the built app, and the fixes add one line of the hook's comment.

One subject: `apps/desktop/test/menu-dialogs.test.ts` It holds the dialogs the window's menus open, and the fixes add no line.

One subject: `apps/desktop/test/screenshots-app.ts` It holds the scene the screenshots are taken of, and the fixes do not touch it.

Cases that drive another program:

- `apps/desktop/test/menu-dialogs.test.ts` "keeps a worktree ready" and "sets a setup of the person's own": each turn-off stands on the worktree listed and each end on it gone, shown reached by the waits at lines 234, 238, 249, 253, 283 and 288
- `apps/desktop/test/built-app-failures.test.ts` "says nothing of the daemon while the daemon the app started runs": the fix changes the words alone; the clause at line 50 stands on the killed process gone, shown reached by the wait at line 49, and those from line 54 on stand on the next daemon, shown reached by the waits at lines 51 and 52
- `apps/desktop/test/reading-place.ts` `holdRows`: it stands on no arrival any more, since the lists come without the rows before and after `ready`
- none in `apps/desktop/test/built-app.test.ts`: the new case drives a stand-in on a clock it moves; `apps/desktop/test/worktrees-listed.test.ts`: git run to its end in the case's thread; `apps/desktop/test/built-app.ts`, `apps/desktop/test/daemon-ends.ts`, `apps/desktop/test/worktrees-listed.ts`: helpers that send no new act

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified` | `gaps.md` rows 1 to 3 | the orchestrator, by the broad gate |
| The run of the built-app files with a late `ready`, taken from the first close and not repeated, as the round was asked | `trail/rounds/round-3.md:35` | the orchestrator, who sorted its two results |

## Probes

Each ran in a clone at the target, and its files are named `test_tmp_*`. The first four rows are one command, the one of finding 1's `evidence:` line, with 2 s put before the daemon's `ready` in `daemon-clients.ts#greet`.

| Command | Result |
|---|---|
| The case of finding 1 on the target's helper, and on a copy with the old condition | The target passed. The copy failed: `expected true to be false`, and without that assertion `the view shows the rows already that were to come in above the reader's place` |
| `kept-findings-view.test.ts`, its case of the place | Passed |
| `worktrees-listed.test.ts`, "waits until a worktree is listed and until it is listed no more" | Passed, git's words in the message |
| `built-app.test.ts`, "ends inside its own limit" with four and eleven things open | Both passed |
| A script that lists the worktrees for 70 s beside a loop of `git worktree add --lock`, `unlock` at every other turn and `remove --force --force`, and reads each failure by the target's `MEANWHILE` | 722 rounds, 2,400 lists. One `Invalid path` and one `locked`, both taken, and nothing thrown |
