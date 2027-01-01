# Review round 5: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: a1aca87d8 against 786e80b0d
```

The range is phase 4 of the frame, *Scope* items 7 and 8 of `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md`. It is the first round that reads this range. The commits before `786e80b0d` are another round's. Phase 3 is not built and waits for the owner, so its absence is no finding.

## Findings

### 1. A run goes past a run that stands before it after one failed question, where an earlier question to that place failed more than 2 minutes ago

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:239`, `apps/desktop/scripts/suite-turn.mjs:289`, `apps/desktop/test/suite-line.test.ts`
evidence: executed `node test_tmp_standins.mjs <scratch>`, part 1, and a case of `test/suite-line.test.ts` with `-t 'once the runs that stood before'`; both stand in *Probes*
```

Why it matters: `docs/testing.md`, *The runs of a work item*, says that a port a run could not ask for 2 minutes counts as held by a suspended run. `waitsUnasked` counts from the first question that failed, whether or not the port was asked since. A place of the line is not asked again while another run stands before this one: `suite-line.mjs#joinLine` reads the line, waits behind the runs that answered, and asks the place that failed only once all of those have left. That wait is often longer than 2 minutes (#2223 names 6 to 18 minutes for a run of one file).

So a run that joins while the Mac is short of ports, and comes first while it is short again, gives the place no 2 minutes at all. It asks a second time, reads that the first failure is older than 2 minutes, and starts ahead of a run that came earlier and still waits. The probe asked the place once while the other run stood and once after it left, and the run held its slot 4 ms later.

The effect is one run out of its turn. No two runs hold the machine at once by it, since the turn's port and the slots are bound and the turn has its own clock. At the base one failed question already had the same effect, so this is no step back. It is `must` because it breaks a sentence of a policy document that this change wrote.

The fix takes the clocks back each time the line was read and runs stand before this one, which is when the questions stop. While a run has no place in the line the clocks decide nothing, so taking them back there costs nothing. The bound stays: once nobody else stands before the run, the place is asked every 10 seconds, and 2 minutes of failures end the wait. The other statements of the 2 minutes (`git grep -n -F 'for 2 minutes' -- docs apps/desktop/scripts agentory/threads/<this work item>`, `docs/testing.md`, `changelog.md`, `gaps.md` and the phase record) are true once the fix stands. The search is on the words, so it is a sample. With the fix, `suite-line.test.ts` and `suite-turn-slots.test.ts` passed whole in this round's clone. The case was red without it: it read `[1, ["run"]]` for `[1, []]`.

```diff
--- a/apps/desktop/scripts/suite-turn.mjs
+++ b/apps/desktop/scripts/suite-turn.mjs
     waits: async (before) => {
+      // No place that could not be asked is asked while another run stands before this one, so its time begins anew after that.
+      unasked.clear();
       if (saidBehind) return;
--- a/apps/desktop/test/suite-line.test.ts
+++ b/apps/desktop/test/suite-line.test.ts
-import { afterEach, describe, expect, it } from "vitest";
+import { afterEach, describe, expect, it, vi } from "vitest";
@@ before "waits for no place that nobody holds where it can ask none, nor for its own (#2223)"
+  it("counts the time it cannot ask a place anew once the runs that stood before it have left (#2223)", async () => {
+    const port = await freePorts(1);
+    const { take, said, order } = world(port, 1);
+    const unaskable = await occupy(port + 2, (socket) => socket.write(lineOf("unaskable", 1, port, 1)));
+    const nearest = await occupy(port + 3, (socket) => socket.write(lineOf("nearest", 2, port, 2)));
+    const { connect, tries } = connecting((at) => (at === port + 2 ? "EADDRNOTAVAIL" : undefined));
+    const taking = take("run", { connect, readAgainMs: 50 });
+    // It said that it cannot ask the one, and then that it waits behind the other.
+    await until(() => ((said.run?.length ?? 0) > 1 ? true : undefined));
+    // The nearest run leaves an hour after the one question to the other place.
+    const now = Date.now;
+    vi.spyOn(Date, "now").mockImplementation(() => now() + 3_600_000);
+    cleanups.push(() => void vi.restoreAllMocks());
+    const asked = tries(port + 2);
+    await nearest.close();
+    await until(() => (tries(port + 2) > asked + 3 || order.length > 0 ? true : undefined));
+    expect([asked, order]).toEqual([1, []]);
+    await unaskable.close();
+    expect((await taking).held).toBe(1);
+  });
```

```aicd
verdict: fixed 7568e1288
answer: Not by the round's line but by the time itself, since three more clocks had the same fault. `suite-port.mjs#triesOf` keeps when the tries of a port began and when the last one was, and a break in the tries begins them anew: 22 s at the launcher's own times for a port that cannot be asked, 1 s for one that gives no line. The other clocks were the 2 minutes of the turn's port and of a slot's, and the 2 s the holder of the turn or of a slot has for its line, which ran on while the run stood in the line again. The replaced lines handled five things. The time is kept over failed tries: "goes past a held place that no question reaches for as long as it has for one". It begins anew after an answer: "counts the time it cannot ask a holder anew where that holder answered in between". It begins anew after a refused connection: "counts the time it cannot ask a port anew after a refused connection". The 2 s of a holder run on over connections that close with no line: "goes past a program that takes each connection to the turn or a slot and closes it late with no line". It began anew after a reset, or a close with no line: dropped, since a program that does so between two other errors held a run up without end, held by "ends its wait for a holder it cannot ask also where that holder resets a connection between two such errors". New cases of the fault itself: "counts the time it cannot ask a place anew once the runs that stood before it have left", the round's, and "gives the holder of the turn, and of a slot, its whole time to answer after the run waited in the line again". Each was red with its line taken back (`agentic mutate`). The first form of the fix had a fault of its own, repaired in 2e252f201: the time a pass waits for its slowest slot counted as a break for the others, so one program that resets at once and another that closes late held a run up without end. Its case ran into its 60 s against f9db837d0. `git grep -n -F 'for 2 minutes'` over the round's paths prints `docs/testing.md`, `changelog.md`, `gaps.md` and `trail/phases/phase-4.md`, and each is true now. One sentence of the phase record is no longer whole: "counted for each port from the first question that failed and anew once the port answers". At HEAD it also begins anew after a break in the questions, and a reset connection is no answer. Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts` and `apps/desktop/test/suite-turn-slots.test.ts`, whose cases call `takeSlots` in their own process against servers of their own.
location: `apps/desktop/scripts/suite-port.mjs`, `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`
```

### 2. Two sentences of `changelog.md` say more than the tree holds: whom a waiting run asks, and what says that nobody holds a port

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/changelog.md`
evidence: executed `git grep -n -E 'only the run right ahead|nearest run before it and no other|only a refused' -- docs apps agentory/threads/1798691977-the-suites-waits-cost-no-machine-time` and `node test_tmp_turn.mjs <scratch>`, which stands in *Probes*
```

Why it matters: the changelog goes into the pull request and the release note, and a reader who counts a line's connections counts by it.

- "In between, it asks only the run right ahead of it, every 10 seconds." A run that joins while another holds the machine's turn also asks that holder every 10 seconds (`apps/desktop/scripts/suite-turn.mjs:265`, `watchTurn`). In the probe the holder of the turn and the nearest run each took 11 connections, and the farther run 1. So where the turn is held as runs join, each opens up to twice what the sentence says.
- "Now only a refused or a reset connection says that." A connection that closes with no line says it too (`apps/desktop/scripts/suite-port.mjs`, `ask`), as *Scope* item 8 of the frame and `gaps.md` have it.

The search also prints the head of `apps/desktop/scripts/suite-line.mjs`, which speaks of the line alone and is true, and *Scope* item 8, which is right.

```markdown
- **A run that waits connects to the whole line when it joins it and when it comes first. In between, it asks only the run right ahead of it, and the run that held the machine's turn as it joined**, each every 10 seconds. With 20 runs behind one that held the whole machine, 429 connections were counted, where the same scene took 2,372 before.
- **A run no longer starts beside one that holds the whole machine because it had no port left to ask who holds it.** It took each failed connection for a sign that nobody was there. Now only a connection that is refused, is reset or closes with no answer says that. After any other error the run waits, says once that it cannot ask, with the error's code, and tries again every 10 seconds.
```

```aicd
verdict: fixed f9db837d0
answer: Both sentences stand as the round wrote them. The search prints the changelog's sentence, true now, and the head of `apps/desktop/scripts/suite-line.mjs`, which speaks of the line alone. Neither edition of `docs/testing.md` says either thing. S15 of `frame/design.md` said that a run opens no connection as a farther run leaves, and now says none to a run of the line, since it asks the holder of the turn as well. The four nits are corrected in the same commit, in `frame/design.md`, `frame/plan.md` and `gaps.md`, and `gaps.md` holds as a limit that one sentence stands for every port that cannot be asked.
location: `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/changelog.md`, `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md`, `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/plan.md`, `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md`
```

## Confirmations

What matched: whether the change does what the issue asks, for the second fault of #2223's comment, which is what this range takes. A run in the line asks the nearest run alone, and a longer line no longer multiplies its questions. Ten runs behind one that held every slot opened 183 connections where the base opened 550, in the same order. The cases answered: a run joins, the farthest, a middle and the nearest run leaves, all leave at once, one leaves between the reading and the watch, a run is suspended and goes on, a run joins a full line. The issue's two *Done when* items are phase 3's.

What matched: whether what worked before still works. The order holds with runs of both builds before, between and behind each other, with runs killed and suspended among them, in eight random lines of nine runs. No two runs held every slot at once, and none was left waiting. A holder that keeps the connection and answers nothing, or half a line, is passed at the same time as at the base.

What matched: whether the tests protect the change. Each seam between `suite-turn.mjs` and `suite-line.mjs` that no claim of the build names fails a case when it is broken (*Probes*). The one case of the diff that no test held is finding 1's.

What matched: the trial bind. It is made on places of the line alone, never on the turn's port or a slot's, and only where the place's connection failed with another error than a refused or a reset one. A run that asks a port while another tries it reads that nobody is there. A run that joins at that moment takes the next place, and the order goes by the time and not by the port. The one cost is that two runs that can both not ask may meet each other's trial, read the free place as held, and try again 10 seconds later.

What matched: the 2 minutes. macOS keeps a closed connection's port for 30 seconds, so a shortage that ends is outlived four times, and an error that stays does not stop the machine's work for good. While it lasts a person sees one sentence that names the port, the error's code, the 10 seconds and the 2 minutes, and no second one, then the sentence of what the run did.

What matched: both editions of `docs/testing.md` say one thing in the changed sentences, and they are what *Rule changes* gives.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, so neither leaves one to judge.

Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts` and `apps/desktop/test/suite-ports.ts`. Their changed cases call `takeSlots` in the case's own process, against servers of the case's own.

## Nits

| What differs | Location |
|---|---|
| "items 4 to 7 are #2223's" was written before item 8, which is #2223's too | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md` *Scope* |
| "the texts that change are R1 to R3's" leaves out R4's and the sentences of item 8 | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md` *Removes* |
| The row of phase 4 delivers *Scope* item 7 alone, and the build holds item 8 too, as *Judgments of the run* says | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/plan.md` *Phases* |
| "as at the base" and "is passed in the line" hold for the first question alone. A run that gave its line, and then resets each later question while its first connection stands, was passed at the base and is waited for now, until that connection ends | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #2223's second pull request may merge with neither of the issue's *Done when* items, which phase 3 holds | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/questions.md` Q1 | the orchestrator, with the owner's answer |
| The `Branch` row names #2221's branch, and this range stands on another | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/routing.md` | the orchestrator |
| The counts with 20 waiting runs (2,372 and 429), which this round did not take again, since its probes let at most 10 runs wait | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/trail/phases/phase-4.md` | the build's own run, held by this round's count with 10 |
| The whole suite and the typecheck | the tree at the target | the broad run |

## Probes

Each ran on ports of its own between 21000 and 24400, let at most 10 runs wait at once, and gave its errors by a stand-in connection. The two that opened connections in number read the ports in `TIME_WAIT` once a second, and the most seen, other programs' among them, was 1,688. `<scratch>` is this round's scratch folder, with a clone at the target and `apps/desktop/scripts` of `786e80b0d` from `git archive`.

| Command | Result |
|---|---|
| `node test_tmp_order.mjs <scratch> 8 7`: eight lines of nine processes behind one that holds every slot, each process with the base's or the target's modules at random, up to two killed and two suspended and continued at random times | Every run that was not killed started and ended, those never suspended in the order they came, and at no time did two hold every slot |
| `node test_tmp_standins.mjs <scratch>`, part 1: a place whose connection fails with `EADDRNOTAVAIL` and a nearer run that answers and leaves after 1.5 s, with a bound of 1 s | The place was asked once before the nearer run left and once after, and the run then held its slot at 1,504 ms while the place was still held: finding 1 |
| the same, part 2: a holder of a place gives its line once, then resets, half answers or never answers each later question while the first connection stands | `at the base:` passed at 111, 406 and 405 ms. `at the target:` waited for while it resets, 30 questions in 3 s, until its connection ended; passed at 408 ms in the two others |
| the same, part 3: eight runs join at once, none can connect, and nobody holds the machine | Each said its one sentence and waited for the others' places, and all held a slot 0.1 s after the bound of 1.5 s |
| the same, part 4: 300 questions to a port while another run binds it for its trial again and again | Each read that nobody is there |
| the same, part 5: ten runs, each asking every slot, behind one that holds them, connections counted | `at the base:` 550. `at the target:` 183. The order was the same |
| `node test_tmp_turn.mjs <scratch>`: a run behind two others while a program holds the turn, asked every 200 ms for 2 s | The turn's holder took 11 connections, the nearest run 11, the farther one 1: finding 2 |
| `agentic mutate apps/desktop/scripts/suite-turn.mjs --replace …` with `--tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --reporter=verbose -t 2223 --bail 1"`: the sentence of the runs ahead left out once the run said it cannot ask; the line given no way to ask of the caller's; the line told never to wait for a port it cannot ask | 3 mutants, 3 red, each by "waits for a held place it cannot ask while the machine has no port left, says so once, and stands behind the run there once it can ask" |
| `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts` with the thread of the cases held still for 150 ms, and then for 300 ms, about every 0.5 s | 52 passed each time, so the cases that give a holder 100 ms to answer hold on a thread that stalls |
| the same two files with the fix and the case of finding 1, and the case alone without the fix | Passed with it. Without it the case failed: expected `[1, []]`, received `[1, ["run"]]` |
