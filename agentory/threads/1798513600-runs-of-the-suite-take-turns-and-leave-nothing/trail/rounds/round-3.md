# Review round 3: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: 9737c19b8, fixes ea99bdad3..9737c19b8
```

A verifying round by the proofer of rounds 1 and 2. It reads the fix of `round-2#1`, the orchestrator's decision in the frame and the close block of round 2. The probes ran `takeSlots` in processes of their own, on turn's ports of the round's own, and called the base's `suite-turn.mjs` from a copy beside the target's.

## Findings

### 1. One suspended run sends a waiting run off without its slots, although the runs that still answer would soon let go enough

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:303`, `apps/desktop/scripts/suite-turn.mjs:296`
evidence: executed the probe "a suspended run beside a gate that works" of `## Probes`, at the target and at the base; read `apps/desktop/scripts/suite-turn.mjs:252-316`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the loop over the slots gives up as soon as one slot's holder is silent, whichever slot that is and however many slots the others hold. In the probe, a run of one file and a gate of 7 slots held 8 of 10 slots, and a second gate of 7 waited. The run of one file was suspended. The second gate started 20 s later with no slot, beside the first gate, though it needed only the first gate's end. At the base it waited, and took its 7 slots 28 s after the stop, as the first gate ended. So one Ctrl-Z on a run of one file lets two gates load one machine at once, which the slots are there to prevent.

The frame says of the case only that the run waits for "runs that hold the slots it asked" (H1). The fix of `round-2#1` read that as each of them, and the paste-ready fix of round 2 would have done the same. The defect came in with `a13502371`. The list of paths in the close's `answer:` has no path with one holder silent and another that answers, and no case holds it.

It is a `should`: it takes a suspended run, a run that began to wait before the suspension, and others that hold enough, and it costs load and no wait without end. A run that asks for the first time after the suspension starts without slots where it meets the silent port, as at the commit read, and the fix below leaves that.

The run needs the silent holder only where the other slots are too few for what it asks. The fix keeps the watch and what it handles: a holder that lets go wakes the run at once, and a holder that goes silent wakes it to count. A silent holder that lets its slot go after all is counted again. In the clone the case below failed at the target and passed with the fix, all 49 cases of the three files passed, and the probe gave the base's result. The two probes of a suspended holder alone still ended after 20 s and 22 s at most, so the wait stays bounded.

```js
// apps/desktop/scripts/suite-turn.mjs, in place of `let suspended`
  /** The slots whose holders gave their line no more and have not let them go. */
  /** @type {Set<number>} */
  const suspended = new Set();

// in place of the `watch(slot, ...)` call
      answer.closed.then(() => {
        watched.delete(slot);
        suspended.delete(slot);
        wake();
      });
      watch(slot, answer, readAgainMs, lineAgainMs).then((freed) => {
        if (freed) return;
        suspended.add(slot);
        wake();
      });

// in place of `if (suspended !== null) return ...`
    // The slots of runs that answer are let go in time, so the run waits while those are enough.
    const [silentSlot] = suspended;
    if (silentSlot !== undefined && slots - suspended.size < asked) return without(foreignSays(holder.words, silentSlot));
```

```ts
// apps/desktop/test/suite-turn-slots.test.ts
  it("waits on beside a suspended run while the runs that answer hold slots enough for it, and takes them once they are let go (H1 of #2105)", async () => {
    const port = await freePorts(2);
    let stopped = false;
    const suspended = await occupy(port + 1, (socket) => {
      if (!stopped) socket.write(holdsSlot("suspended"));
    });
    const working = await occupy(port + 2, (socket) => socket.write(holdsSlot("working")));
    const said: string[] = [];
    const taking = takeSlots({ port, slots: 2, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["next"] }, say: (line) => said.push(line), lineAgainMs: 500, readAgainMs: 50 });
    await until(() => (said.length > 0 ? true : undefined));
    stopped = true;
    // The suspended run's question has run out its 500 ms by the time the other has been asked this often.
    const asked = working.connections();
    await until(() => (working.connections() > asked + 25 ? true : undefined));
    await working.close();
    const taken = await taking;
    cleanups.push(taken.release);
    expect([taken.held, said.at(-1), suspended.connections() > 1]).toEqual([1, expect.stringMatching(starts("next")), true]);
  });
```

With the fix, these statements need the condition "where the slots of the runs that answer are too few for it": the head of `apps/desktop/scripts/suite-turn.mjs`, the comment of `takeSlots`, the rule in `docs/testing.md` and its Korean edition, H1 of `frame/design.md`, and the bullets of `gaps.md` and `changelog.md`. If the orchestrator defers the finding, `gaps.md` names the case instead.

```aicd
verdict: deferred #2170
answer: This is the third finding of the chain round-1#3, round-2#1 and round-3#1, so this pass takes no `should` of it, by CLAUDE.md *Review*. #2170 stands in the milestone of the open release and holds the probe, the cause and where the round's fix stands, and gaps.md names the case.
```

## Confirmations

What the close of `round-2#1` mends, beside the regression above: no wait on a holder in `takeSlots` is without a bound. A run behind the suspended holder of the only slot started without it 19.9 s after the stop, and the run behind that one 21.9 s after it. Two runs behind a suspended holder of the turn started after 19.9 s and 20.0 s.

```aicd
confirms: round-2#1
```

What holds: what the replaced waits handled, `suite-port.mjs#watch` handles too. A port let go is heard at once on the connection that stays. A port let go during a question ends the watch as let go, since that connection closes with the holder, whatever the question brings. A slot whose holder was ending is still tried again after `RETRY_MS`, in the caller. A connection the caller closes ends the watch and names nobody. The question that is open at that moment closes within its 10 s, and the launcher does not wait for it. The run's own guard against its own closing, which round 2 proposed, is not needed, as the close says.

What matched: whether what worked before still works, but for finding 1. A run's first question keeps its 2 s, and a holder that takes longer than that at a later question is no longer passed.

What matched: whether the tests protect the fix. The seams are the watch of the turn's holder, the watch of each slot's holder, and the connections closed at a start without slots. The close claims a red break of each and says of one mutant that it gave no verdict, since it spins. The missing case is finding 1's.

The two limits the fix pass handed back:

- A holder of the turn that failed its 10 s while a run stood in the line has 2 s once that run is next. This is no finding. H1 gives a holder 10 s to give its line again, and this one had them and gave none, so the short question that follows adds a second chance and takes none away. It costs a person something only where a holder that works is silent for 10 s and later for 2 s more. A holder that waits for slots has nothing else to do, so that takes a machine that stands still. A holder that was suspended and resumed in between answers at once and is waited for.
- One silent holder of a slot although another would let go enough is finding 1.

Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`: calls of the modules in the case's own process, on ports the case listens on itself

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the two lines of round 1 and no other, so the fix pass adds no candidate.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether a run of one file may pass a waiting run of many slots, as in rounds 1 and 2 | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| A suspended run beside a gate that works: 10 slots, a run that holds 1, a gate that holds 7 and ends after 28 s, a second run that asks 7 and waits, `SIGSTOP` to the first | `at the base:` the waiting run held 7 slots 28.0 s after the stop, `at the target:` it started with none after 20.0 s |
| A suspended holder of the only slot, with one run that waits for the slot and one behind it in the line | the first started without a slot after 19.9 s, the second after 21.9 s, each saying so |
| A suspended holder of the turn, with two runs in the line | they started without slots after 19.9 s and 20.0 s, in their order |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts test/suite-turn.test.ts` | 48 cases passed |
| The case of finding 1 added in the clone, over `test/suite-turn-slots.test.ts` | that case failed: the run had left, and the working holder was asked no more |
| The same case with the fix of finding 1, over the three files, and the three probes above | 49 cases passed, the waiting run held 7 slots 27.9 s after the stop, and the times of the other two probes were the same within 0.1 s |
