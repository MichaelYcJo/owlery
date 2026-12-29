# Review round 2: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: ea99bdad3, fixes af08ba580..ea99bdad3
```

A verifying round by the proofer of round 1. It reads the fix pass, the orchestrator's two commits over the frame and the close blocks of round 1, and stays with phase 1. The probes ran `takeSlots` in processes of their own, on turn's ports of the round's own, and called the base's `suite-turn.mjs` from a copy beside the target's.

## Findings

### 1. A run that waits for its slots behind a suspended run waits without end, and so does every run behind it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:290`, `apps/desktop/scripts/suite-turn.mjs:278`, `docs/testing.md:188`, `docs/testing.ko.md:188`
evidence: executed the probe "a suspended holder of a slot" of `## Probes`, at the target and at the base; read `apps/desktop/scripts/suite-turn.mjs:238-296`
reopens: round-1#3
recurs: round-1#1
```

Why the close does not cover the class: finding 3 of round 1 came from a wait in `takeSlots` that ends only when a connection closes, while the connection to a suspended run never closes. The fix bounded that wait for the holder of the turn. The same function waits the same way for the holders of its slots, and the close's `answer:` does not name that wait. What finding 3 described is mended, as the probe "a suspended holder of the turn" shows. This finding is the instance left.

Why it matters: a person presses Ctrl-Z on a suite that is running, so its launcher keeps its slots and answers nothing. A run that was already waiting for those slots waits until the suspended one goes on. It holds the turn meanwhile and answers for it, so each later run stands behind it in the line and waits too. In the probe neither the waiting run nor a later one had started after 40 s, and nothing in the code ends the wait. This is a wait without end, the harm #2105 describes. A suite that runs is what a person is likeliest to suspend, more than one that waits.

The base gives the same result, so the fix pass did not bring this in, and round 1 should have found it. It is a `should` by the plugin's `skills/code-review/SKILL.md` *A case the frame leaves out is run, and the frame's word does not settle it*: the harm comes, in a case no *Done when* item covers.

`docs/testing.md` now says that where whoever holds a slot's port "gives no answer, the run says so and starts without its slots", and its Korean edition says the same. That holds only for a run that asks after the suspension. The sentence before it says that a suspended holder of the turn holds the runs up "no longer than" 15 seconds. The probe's third and fourth waiting runs started 15.9 s and 17.9 s after the stop, since each waits its 2 s in turn. The changelog states this right: the first within 15 seconds, and the others one after another.

The fix below asks the holders of the slots again at the same interval. It handles what the replaced wait handled: a holder that lets go wakes the run at once, and a slot whose holder was ending is tried again after `RETRY_MS`. In the clone the case fails at the target and passes with the fix, and the three files of the cases passed with it. The cost is the one `gaps.md` already states for the turn: a holder that works but does not answer in 2 s is passed.

```js
// apps/desktop/scripts/suite-turn.mjs, in the loop over the slots
      answer.closed.then(() => {
        // The run closes a connection itself before it asks the holder again, and that close says nothing of the slot.
        if (watched.get(slot)?.socket !== answer.socket) return;
        watched.delete(slot);
        wake();
      });

// in place of `await (retry ? Promise.race([woken, pause(RETRY_MS)]) : woken);`
    await within(woken, retry ? RETRY_MS : readAgainMs);
    // The connection to a holder that is suspended never closes, so each holder is asked again.
    for (const { socket } of watched.values()) socket.destroy();
    watched.clear();
```

```ts
// apps/desktop/test/suite-turn-slots.test.ts
  it("asks a run that holds a slot again, waits while it answers, and starts without its slots once it is suspended, and lets the turn go (#2105)", async () => {
    const port = await freePorts(1);
    let suspended = false;
    const holder = await occupy(port + 1, (socket) => {
      if (!suspended) socket.write(`${JSON.stringify({ is: "suite-turn", pid: 1, folder: APP_DIR, words: ["test/first.test.ts"], since: Date.now() })}\n`);
    });
    const said: string[] = [];
    const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["test/next.test.ts"] }, say: (line) => said.push(line), lineWaitMs: 250, readAgainMs: 50 });
    await until(() => (holder.connections() > 3 ? true : undefined));
    expect(said).toEqual([expect.stringMatching(waitsForSlots("test/next.test.ts", 1, "test/first.test.ts", 1, 1))]);
    suspended = true;
    expect((await taking).held).toBe(0);
    await free(port);
  });
```

With the fix, these statements of the fact change too: the head of `apps/desktop/scripts/suite-turn.mjs` ("Where the holder of the turn is suspended"), the comment of `takeSlots` on `readAgainMs`, and the bullets of `gaps.md` and `changelog.md` on a suspended holder of the turn. The sentence of `docs/testing.md`, and its Korean edition by the same change, then reads:

```markdown
A run that is suspended while it has the turn, or slots that another run waits for, does not hold them up without end: the run that waits for it asks it for its line again every 10 seconds, and where none comes within 2 seconds it says so and starts without its slots. Each run behind it then does the same in its turn, about 2 seconds after the one before it.
```

If the orchestrator defers this, `gaps.md` has to name the case, and the sentence of `docs/testing.md` on a slot's port has to say that it holds when the run first asks.

```aicd
verdict: fixed 413510f3a
answer: `a13502371` holds the fix, `ac1a29d33` the closing memo and the changelog, and `a52eeffb1` and `413510f3a` cases. A holder of the turn and a holder of a slot are watched by one function, `suite-port.mjs#watch`: asked again every 10 s, with 10 s to answer as H1 decides, where a run's first question keeps 2 s. The paste-ready fix was not used as written. It closed each connection and asked anew, so it could not tell a holder that had given its line from a new one, and it needed a guard against the run's own closing. The watch keeps the first connection and asks on another, so a port let go is heard at once at any moment, the known holder is the one whose connection still stands, and no guard is needed. A run in the line watches the holder of the turn that gave it its line too, so that holder keeps its 10 s once the run is next. A suspended run in the line that speaks again is now read when the turn frees, before the bind, and no longer within 10 s; the order is the same. The replaced wait handled a holder that lets go, held by "takes a slot at once that is let go between two questions", and a slot whose holder is ending, held by the same case; both are kept, and the case passes on the old code and was seen red with the wait for the close replaced by a pause. Paths into and out of `takeSlots`, each with its case, in `apps/desktop/test/suite-turn-slots.test.ts` where no file is named: slots free at once, "starts at once beside runs that leave it room"; behind runs of the line, "starts them in the order they began to wait" of `suite-line.test.ts`; no place to be had, "goes on with no place" there; the turn's port refused, held by another program, never answering, or closing with no line, the two "starts without its slots" cases of `suite-turn.test.ts`; the turn held and let go, "names the holder of the turn"; its holder suspended, "asks a run that holds the turn again" of `suite-line.test.ts`; its holder slow, "does not pass a run that holds the turn" there; a start without slots while that holder is still watched, "asks the holder of the turn no more" there; a slot held and let go, "waits for the slots a run of its own process holds"; its holder suspended, with the turn and the slots taken let go and the sentence said once for several slots, "asks a run that holds its slots again"; its holder slow, "does not pass a run that holds a slot"; a slot let go between two questions, or whose holder is ending, "takes a slot at once"; a slot's port refused, held by another program or never answering, "starts without its slots where a slot's port". Seen red by `agentic red --from ea99bdad3 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts" scripts/suite-turn.mjs scripts/suite-line.mjs scripts/suite-port.mjs`: the suspended and the slow holder, each of the turn and of a slot. `agentic mutate`: over `suite-port.mjs` 5 mutants, 5 red; over `suite-turn.mjs` 10 mutants, of which four survived at first, the connection of the line not watched, the watch not ended by a start without slots, the connection to a suspended holder left open, and the silence of the turn's holder not read. The cases of `a52eeffb1` turn each of the four red. A tenth, a holder that let the turn go kept as the one watched, has the run spin without end, so the command gave no verdict on it. The sentence said again for each pass and a silent slot not read as one were red too. The round's probe "a suspended holder of a slot" again: the waiting run started 19.9 s after the stop and the later one 22.0 s after it, each without a slot. The same for a suspended holder of the turn: 20.0 s and 22.0 s, where the close of round-1#3 states 12.0 and 14.0 s for the bound that stood then. Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`: calls of the modules in the case's own process, on ports the case listens on itself
location: `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/scripts/suite-port.mjs`, `apps/desktop/scripts/suite-line.mjs`, `apps/desktop/test/suite-turn-slots.test.ts`, `apps/desktop/test/suite-line.test.ts`, `docs/testing.md`, `docs/testing.ko.md`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: a run that read none before it binds the turn's port without asking the places again (`apps/desktop/scripts/suite-line.mjs:146-156`). The round's probe of older and newer launchers started the new run that came first in 12 of 12 rounds. The change to the paste-ready fix is right. The flag set after the reading would have dropped a suspended run that spoke during it, and set before the reading it is taken back. A run before this one that leaves during the reading still counts as gone. The case for the race opens its window, since the place that came later withholds its second answer.

```aicd
confirms: round-1#2
```

What holds: the reading asks no port past 65535 (`apps/desktop/scripts/suite-line.mjs:103`). The launcher's own function held its slot on ports 65520 and 65400. On 65535, where no slot and no place can be bound, it said so and went on.

```aicd
confirms: round-1#4
```

What holds: the case stands in `apps/desktop/test/suite-line.test.ts` as proposed, and round 1 ran it red against the same break.

```aicd
confirms: round-1#5
```

What holds: *Phases*, *Operational impact* and *Removes* name the later pull request for all that phases 2 to 4 bring, and the text that `agentic pr-body` copies no longer says it of phase 1.

What matched: whether the change does what the issue asks, for the order among launchers that hold the change and for a run suspended at the first and a middle place of the line. `SIGSTOP` to real processes gave the order of round 1, with the next run started 11.9 s after the stop.

What matched: whether what worked before still works. The sentence a run says beside a port it cannot use now names a suspended run too, and each case that quotes it follows. The fix pass changed nothing of how the slots are counted or taken.

What matched: whether the tests protect the fixes. The seams of the fix diff are the flag, the bound on the reading, the repeated question to the holder of the turn and the closed connection. The close blocks claim a red break of each, and the cases read as able to fail there. That the launcher's own interval is 10 s, no case holds, as the close of finding 3 says, and this round's probe read it.

The new cases of `apps/desktop/test/suite-line.test.ts` give a line 250 ms to arrive. They passed with `OWLERY_TEST_SLOW=1`, which leaves the short stall of a busy machine unread.

Cases that drive another program:

- `apps/desktop/test/suite-turn.test.ts` "starts without its slots where another program holds the turn's port": the read of what the launcher said stands on its vitest having started, shown reached by the `until` on the run's mark; the close of the program stands on the launcher's exit, awaited before it
- none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`: calls of the modules in the case's own process, on ports the case listens on itself

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the two lines of round 1 and no other, so the fix pass adds no candidate.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether a run of one file may pass a waiting run of many slots, as in round 1 | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| A suspended holder of a slot: a run holds the one slot, a second waits for it, `SIGSTOP` to the first, then a later run, read for 40 s | `at the base:` neither the second nor the later run started, `at the target:` neither started |
| A suspended holder of the turn: a run has the turn and waits for a slot, four runs wait behind it, `SIGSTOP` to the first | the four started without slots after 11.9, 13.9, 15.9 and 17.9 s, in their order, each saying so |
| Older and newer launchers: two new runs that began to wait, then three older ones, and `SIGKILL` to the holder, 12 rounds | the new run that came first started first in 12 of 12 |
| A turn's port near the end of the range, with 12 slots, on 65520, 65400 and 65535 | the first two held their slot, the third said that ports 65548 and 65536 could not be bound and went on, and each exited 0 |
| Suspended runs in the line: a, b, c, d wait, `SIGSTOP` to a and c, `SIGKILL` to the holder, `SIGCONT` to c once b holds its slot and to a once d does | b held its slot 11.9 s after the stop, and the order was b, c, d, a |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts` | 22 cases passed |
| The case of finding 1 added in the clone, over `test/suite-turn-slots.test.ts` and `test/suite-line.test.ts` | that case failed, timed out while it waited for a second question to the holder of the slot |
| The same case with the fix of finding 1, over those two files and `test/suite-turn.test.ts` | 44 cases passed |
