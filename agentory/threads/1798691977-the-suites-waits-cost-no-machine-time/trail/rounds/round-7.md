# Review round 7: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: bfc72ad31 against 47665fd7f
```

The range is phase 3 of the frame, *Scope* items 4 to 6 of `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md`. It is the first round that reads this range. Phase 4 stands below it, and rounds 5 and 6 read that.

## Findings

### 1. The case "asks each run that comes to the turn while it stands in the line" fails on its own timing, so the broad gate fails with it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/suite-spare.test.ts:318`, `apps/desktop/test/suite-spare.test.ts:330`
evidence: executed `node scripts/test-in-electron.mjs test/suite-spare.test.ts` nine times and with `-t 'asks each run that comes'` twelve times in `apps/desktop`
```

Why it matters: the whole file failed on this case in 6 of 9 runs at the target, and the case by itself in 12 of 12, at a load of 16 to 21 on a Mac of 10 cores. Each run of the broad gate that takes the file then fails, is read, and runs the file again, for every work item once this merges.

The case closes the first holder of the turn and at once opens the next one on the same port. The run asks its holder every 20 ms, so the question it had put to the first holder can reach the next one. `suite-port.mjs#watch` drops that answer, since the first holder's connection has closed, and the run binds the spare slot at its next question. The next holder has then had two questions, and the case expects one. The trace of a failing run shows it: the watch of the first holder asked again 21 ms after that holder's answer and got the next one's line, and the run asked anew 21 ms after that.

The launcher itself is right there. It costs a run one reading at most, and the documents give a run about 10 seconds for it.

The fix has the case wait until no question to the first holder is under way. With it the case passed 12 of 12 by itself and the file 3 of 3, and it still fails with the line taken out that phase 3's record names for it, the try at the first answer of a run that comes to the turn.

```diff
diff --git a/apps/desktop/test/suite-spare.test.ts b/apps/desktop/test/suite-spare.test.ts
index f9fbc3c5c..9c6fdb5ff 100644
--- a/apps/desktop/test/suite-spare.test.ts
+++ b/apps/desktop/test/suite-spare.test.ts
@@ -307,2 +307,3 @@ describe("a run that waits behind one that does not need every slot", () => {
       const { connect, tries } = connecting(() => undefined);
+      const asks = connecting(() => undefined);
       let questions = 0;
@@ -314,3 +315,3 @@ describe("a run that waits behind one that does not need every slot", () => {
       };
-      const [small, all] = [take("small", 1, { readAgainMs: 20, places, listen: binds }), places === undefined ? take("all", SLOTS, { readAgainMs: 20, connect, listen: (server, at) => void server.listen({ port: at === port + SLOTS + 2 ? at + 5 : at, host: "127.0.0.1", exclusive: true }) }) : undefined];
+      const [small, all] = [take("small", 1, { readAgainMs: 20, places, connect: asks.connect, listen: binds }), places === undefined ? take("all", SLOTS, { readAgainMs: 20, connect, listen: (server, at) => void server.listen({ port: at === port + SLOTS + 2 ? at + 5 : at, host: "127.0.0.1", exclusive: true }) }) : undefined];
       await saysNow(said, "small");
@@ -318,2 +319,5 @@ describe("a run that waits behind one that does not need every slot", () => {
       await first.close();
+      // A question the run had put to the first holder as it left would reach the next one. The run asks one after the other, so none is under way once three came after that.
+      const ended = asks.tries(port);
+      await until(() => (asks.tries(port) > ended + 2 ? true : undefined));
       /** Resolves once `all` asked the run ahead twice more, with how often it asked who holds the turn. */
```

```aicd
verdict: fixed 282ac44ed
answer: The round's lines stand, with its reading as the comment. The run asks who holds the turn one question after the other, in the line and with no place in it, so three more questions show that none to the first holder is under way. The case still fails with the try at the first answer taken out, `agentic mutate apps/desktop/scripts/suite-turn.mjs --replace '        if (tries) void takesSpare(place.before());' '' …`: red (exit 1). The file was read for each case that counts what a holder was asked or that opens a second holder on one port. One more counted in the same way: "closes the connection to a silent place that a reading of the line asked while it started so" took the third question to the holder of the turn for the one the run waits for, and on a slow machine a question of the watch can come third. It now holds back every answer from the third on, and still fails without the line of `suite-line.mjs` it is for: red (exit 1). The other counts stand on a run that asks nothing again in the case, on a question the case itself asked last, or on a number that is only waited for. Three cases gave a live holder in the case's own process 200 to 300 ms to answer, and now give 500 to 600 ms. The files `suite-spare`, `suite-turn-slots` and `suite-line` passed six times in a row at the last commit, 91 cases each, at a 1-minute load of 10 to 30. Cases that drive another program: none in `apps/desktop/test/suite-spare.test.ts`: its changed cases call `takeSlots` in the case's own process, against servers of the case's own.
location: `apps/desktop/test/suite-spare.test.ts`
```

### 2. A run that meets `ENOBUFS` as it binds the turn's port or a slot starts at once without its slots, beside a run that holds the whole machine

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:443`, `apps/desktop/scripts/suite-turn.mjs:555`, `apps/desktop/scripts/suite-line.mjs:174`, `apps/desktop/scripts/suite-port.mjs`, `apps/desktop/test/suite-turn-slots.test.ts`
evidence: executed `node test_tmp_buffers.mjs <clone> 23000`, which stands in *Probes*
recurs: round-5#1
```

Why it matters: on 2026-12-31 two runs met `listen ENOBUFS`, macOS out of network buffers, at a load of 50 to 110, as the orchestrator reports. One of nine files said "starts without the machine's slots: port 27474 could not be bound (ENOBUFS)" and ran beside all others. The error says that the system is short for the moment, and nothing about who holds the port. It comes when the machine is at its fullest, so the one run that should wait adds its load then, and what it measures or passes is worth little.

What each part does with that error at the target:

| Where the error comes | What the run does |
|---|---|
| Binding the turn's port or a slot, as at the base | Starts at once without slots. In the probe an error of 0.3 s was enough: it started after 3 ms beside the run that held every slot |
| Binding a place of the line, as at the base | Says that it has no place and waits at the turn's port, where it can go before runs that came earlier |
| Connecting to a port, phase 4 | Waits, says so once, tries again every 10 seconds, for at most 2 minutes |
| Trying a spare slot, phase 3 | Goes on waiting, and tries at the next reading |

So the first two should wait as the third does. Shared with round 5's finding is `takeSlots`, and `joinLine` for the place of the line. The fix gives `ENOBUFS`, `ENOMEM` and `ENFILE`, which speak of the whole system, the wait phase 4 gave to a port that cannot be asked, by the same clock and with a sentence of its own. Every other code, `EACCES` among them, stays as it is, and the cases that hold those pass unchanged. A run that has the turn keeps it meanwhile, for at most 2 minutes. The change is about 40 lines of the launcher and one case. In this round's clone `suite-line`, `suite-turn-slots` and `suite-spare` passed 3 of 3 with it, `suite-turn`, `suite-ended-runs` and `installed-electron` once with launchers of their own, and the typecheck of `apps/desktop` gave nothing.

It is `should` and not `must`: the base does the same, and `docs/testing.md` says so today. It fits this pull request, since *Scope* item 8 set the rule for the asking and left the binding out.

```diff
diff --git a/apps/desktop/scripts/suite-line.mjs b/apps/desktop/scripts/suite-line.mjs
index c8612aa6e..d03720190 100644
--- a/apps/desktop/scripts/suite-line.mjs
+++ b/apps/desktop/scripts/suite-line.mjs
@@ -53,3 +53,4 @@ function isBefore(/** @type {HolderLine} */ one, /** @type {HolderLine} */ other
  * reason other than a holder and none could be bound, it hands `refused` the
- * port and the code, and the run goes on with no place. A port that gives no
+ * port and the code. Where that gives true it tries again after `readAgainMs`,
+ * and otherwise the run goes on with no place. A port that gives no
  * line within `lineWaitMs`, or the line of a run that waits for another turn,
@@ -67,3 +68,3 @@ function isBefore(/** @type {HolderLine} */ one, /** @type {HolderLine} */ other
  */
-export async function joinLine(/** @type {{ turn: number; slots: number; holder: import("./suite-port.mjs").Holder; asked: number; waits: (before: HolderLine[], known: boolean) => Promise<boolean>; refused: (port: number, code: string) => void; unasked: (port: number, code: string) => boolean; asks?: ((port: number, deadline: number) => Promise<import("./suite-port.mjs").Answer>) | undefined; places?: number | undefined; lineWaitMs?: number | undefined; readAgainMs?: number | undefined; listen?: ((server: import("node:net").Server, port: number) => void) | undefined }} */ { turn, slots, asked, holder, waits, refused, unasked, asks = ask, places = PLACES, lineWaitMs = LINE_WAIT_MS, readAgainMs = READ_AGAIN_MS, listen = listenOn }) {
+export async function joinLine(/** @type {{ turn: number; slots: number; holder: import("./suite-port.mjs").Holder; asked: number; waits: (before: HolderLine[], known: boolean) => Promise<boolean>; refused: (port: number, code: string) => boolean; unasked: (port: number, code: string) => boolean; asks?: ((port: number, deadline: number) => Promise<import("./suite-port.mjs").Answer>) | undefined; places?: number | undefined; lineWaitMs?: number | undefined; readAgainMs?: number | undefined; listen?: ((server: import("node:net").Server, port: number) => void) | undefined }} */ { turn, slots, asked, holder, waits, refused, unasked, asks = ask, places = PLACES, lineWaitMs = LINE_WAIT_MS, readAgainMs = READ_AGAIN_MS, listen = listenOn }) {
   // Every run of the line stands before one that has no place yet.
@@ -173,3 +174,6 @@ export async function joinLine(/** @type {{ turn: number; slots: number; holder:
     if (failed !== null) {
-      refused(failed.port, failed.code);
+      if (refused(failed.port, failed.code)) {
+        await pause(readAgainMs);
+        continue;
+      }
       leave();
diff --git a/apps/desktop/scripts/suite-port.mjs b/apps/desktop/scripts/suite-port.mjs
index b901c8978..f6f8a7eb4 100644
--- a/apps/desktop/scripts/suite-port.mjs
+++ b/apps/desktop/scripts/suite-port.mjs
@@ -105,2 +105,7 @@ export async function isHeld(/** @type {number} */ port, /** @type {(server: imp
 
+/** Whether the error `code` of a bind says that the system is short of memory or files for the moment, and so nothing about the port. */
+export function isShort(/** @type {string} */ code) {
+  return ["ENOBUFS", "ENOMEM", "ENFILE"].includes(code);
+}
+
 /** The errors of a connection that say nobody listens on the port, or that whoever did is ending. */
diff --git a/apps/desktop/scripts/suite-turn.mjs b/apps/desktop/scripts/suite-turn.mjs
index 21ea568b7..dc4eaebb4 100644
--- a/apps/desktop/scripts/suite-turn.mjs
+++ b/apps/desktop/scripts/suite-turn.mjs
@@ -30,3 +30,3 @@ import { countsAtOnce, filesByLayer, LAYERS } from "./layers.mjs";
 import { joinLine, READ_AGAIN_MS } from "./suite-line.mjs";
-import { ask, bind, connectTo, holding, LINE_AGAIN_MS, LINE_WAIT_MS, listenOn, pause, RETRY_MS, triesOf, UNASKED_MS, watch, within } from "./suite-port.mjs";
+import { ask, bind, connectTo, holding, isShort, LINE_AGAIN_MS, LINE_WAIT_MS, listenOn, pause, RETRY_MS, triesOf, UNASKED_MS, watch, within } from "./suite-port.mjs";
 import { mayAskAll, spareOf, spareSlots, takeSpare } from "./suite-spare.mjs";
@@ -167,2 +167,7 @@ function neverAskedSays(/** @type {readonly string[]} */ words, /** @type {numbe
 
+/** The sentence a run says once that cannot bind the port `port` while the system is short, for the code `code`, the time `againMs` between two tries and the time `shortMs` after which it goes on without. */
+function shortSays(/** @type {readonly string[]} */ words, /** @type {number} */ port, /** @type {string} */ code, /** @type {number} */ againMs, /** @type {number} */ shortMs) {
+  return `${whatOf(words)} cannot bind port ${port}, one of the machine's turn, slots and line (${code}): this machine is short of memory or files for the moment. It tries again every ${againMs / 1000} s, and goes on without a port it could not bind for ${shortMs / 1000} s.`;
+}
+
 /** The sentence a run that takes no place in the line says, for the port `port` and the error code `code`. */
@@ -236,2 +241,7 @@ function spareSays(/** @type {readonly string[]} */ words, /** @type {number} */
  *
+ * A port that cannot be bound since the system is short of memory or files
+ * (`suite-port.mjs#isShort`) says nothing about the machine: the run says so
+ * once, tries again every `readAgainMs`, and goes on without that port only
+ * once it could not bind it for `unaskedMs`.
+ *
  * `listen` binds a server and `connect` opens a connection, and a case gives
@@ -269,2 +279,11 @@ export async function takeSlots(/** @type {{ port: number; slots: number; asked:
   };
+  let saidShort = false;
+  /** Whether this run waits to bind the port `at`, which the error `code` refused: the system is short for the moment, and was not for as long as this run waits for a port it cannot ask. */
+  const waitsShort = (/** @type {number} */ at, /** @type {string} */ code) => {
+    if (!isShort(code)) return false;
+    waitedSince ??= Date.now();
+    if (!saidShort) say(shortSays(holder.words, at, code, readAgainMs, unaskedMs));
+    saidShort = true;
+    return Date.now() - unaskedTries.since(at) < unaskedMs;
+  };
   /** The process ids of the holders of a slot this run named. */
@@ -356,3 +375,7 @@ export async function takeSlots(/** @type {{ port: number; slots: number; asked:
     listen,
-    refused: (at, code) => say(placelessSays(holder.words, at, code)),
+    refused: (at, code) => {
+      if (waitsShort(at, code)) return true;
+      say(placelessSays(holder.words, at, code));
+      return false;
+    },
     unasked: waitsUnasked,
@@ -442,2 +465,6 @@ export async function takeSlots(/** @type {{ port: number; slots: number; asked:
     }
+    if (waitsShort(port, code)) {
+      await pause(readAgainMs);
+      continue;
+    }
     if (code !== "EADDRINUSE") return without(unboundSays(holder.words, String(port), code));
@@ -542,2 +569,3 @@ export async function takeSlots(/** @type {{ port: number; slots: number; asked:
     const unknown = [];
+    let isShortNow = false;
     for (let slot = port + 1; slot <= port + slots && held.size < asked; slot++) {
@@ -554,5 +582,13 @@ export async function takeSlots(/** @type {{ port: number; slots: number; asked:
       } else if (code === "EADDRINUSE") unknown.push(slot);
-      else return without(unboundSays(holder.words, String(slot), code));
+      else if (waitsShort(slot, code)) {
+        isShortNow = true;
+        break;
+      } else return without(unboundSays(holder.words, String(slot), code));
     }
     if (held.size >= asked) break;
+    if (isShortNow) {
+      if (!hasTurn) letGo();
+      await within(woken, readAgainMs);
+      continue;
+    }
     // Where spare slots are free that no run took, and make up all it lacks, it starts on them. Otherwise it goes on holding none of them.
diff --git a/apps/desktop/test/suite-turn-slots.test.ts b/apps/desktop/test/suite-turn-slots.test.ts
index dbaa83636..ada99c38b 100644
--- a/apps/desktop/test/suite-turn-slots.test.ts
+++ b/apps/desktop/test/suite-turn-slots.test.ts
@@ -434,2 +434,36 @@ describe("a run that waits", () => {
 
+  it("waits where the system is short for a bind of its place, the turn or a slot, says so once, and starts beside no run that holds the machine, and goes on without the port once the error stayed (#2223)", async () => {
+    for (const of of ["place", "turn", "slot"]) {
+      for (const stays of [false, true]) {
+        const port = await freePorts(1);
+        const said: string[] = [];
+        const measures = await takeSlots({ port, slots: 1, asked: 1, holder: { pid: 1, folder: APP_DIR, words: ["measures"] }, say: () => {} });
+        let short = true;
+        let tries = 0;
+        const at = { place: port + 2, turn: port, slot: port + 1 }[of] ?? 0;
+        const listen = (server: Server, to: number): void => {
+          if (to === at) tries++;
+          if (short && (of === "place" ? to >= at : to === at)) server.emit("error", Object.assign(new Error("no buffer space available"), { code: "ENOBUFS" }));
+          else server.listen({ port: to, host: "127.0.0.1", exclusive: true });
+        };
+        const run = { held: -1 };
+        const taking = takeSlots({ port, slots: 1, asked: 1, holder: { pid: 2, folder: APP_DIR, words: ["run"] }, say: (line) => said.push(line), listen, readAgainMs: 40, unaskedMs: stays ? 300 : UNASKED_MS }).then((taken) => {
+          run.held = taken.held;
+          cleanups.push(taken.release);
+        });
+        const cannot = `run cannot bind port ${at}, one of the machine's turn, slots and line (ENOBUFS): this machine is short of memory or files for the moment. It tries again every 0.04 s, and goes on without a port it could not bind for ${stays ? 0.3 : UNASKED_MS / 1000} s.`;
+        await until(() => (tries > 3 ? true : undefined));
+        expect([of, run.held, said]).toEqual([of, -1, [cannot]]);
+        if (!stays) short = false;
+        if (!stays || of === "place") {
+          await until(() => (said.some((line) => line.startsWith("run waits for 1 of")) ? true : undefined));
+          measures.release();
+        }
+        await taking;
+        measures.release();
+        expect([of, stays, run.held, said[1]]).toEqual([of, stays, !stays || of === "place" ? 1 : 0, !stays ? expect.stringMatching(waitsForSlots("run", 1, "measures", 1, 1)) : of === "place" ? `run has no place in the line of the runs that wait for the machine: port ${at} could not be bound (ENOBUFS).` : `run starts without the machine's slots: port ${at} could not be bound (ENOBUFS).`]);
+      }
+    }
+  });
+
   it("waits for the turn and for its slots while it can ask no holder, says so once, and names each holder once it can ask (#2223)", async () => {
```

The sentences that go with it, in *The runs of a work item*, after "Where the system refuses it a place of the line, the run says so and waits for the turn with none." and after "시스템이 줄의 포트를 내주지 않으면, 실행은 그렇게 말하고 줄에 서지 않은 채 차례를 기다립니다.":

```markdown
docs/testing.md: Where the system refuses one of those ports only because it is short of memory or files for the moment, the run does neither: it says so once, tries again about every 10 seconds, and goes on without that port only once it could not bind it for 2 minutes.
docs/testing.ko.md: 시스템이 메모리나 파일이 잠시 모자라서 포트를 내주지 않은 것이면 바로 그렇게 하지 않습니다. 실행은 한 번 말하고 약 10초 간격으로 다시 시도하며, 2분 동안 잡지 못했을 때에만 그 포트 없이 갑니다.
changelog.md: - **A run no longer starts beside all others because macOS was out of network buffers for a moment as it bound a port.** It says so once and tries again every 10 seconds, for at most 2 minutes.
```

```aicd
verdict: fixed 46cb46cbd
answer: In the pass's own words, since the orchestrator asked for one wait of 2 minutes in all, and the round's fix counts by port, so a place, the turn and a slot could each take 2. `takeSlots` keeps one sum of the time it waited for a bind that failed with `ENOBUFS`, `ENOMEM` or `ENFILE`. It says once that it cannot bind, tries again every 10 s, and once the sum is 2 minutes does what it does with any other error. A time in which the run was suspended counts as one wait at most, and the sum stands on a clock nobody sets. A slot the system has no room for no longer ends the pass over the slots, so a run that finds enough others starts at once. Each path of the unit by the way a bind or a question ends, with its case. A place: bound, "starts them in the order they began to wait"; every one held, "waits where every place is held until one frees"; refused for another reason, "goes on with no place where the system refuses one"; short, "waits where the system is too short to bind its place, the turn or a slot"; short for good, "waits for a system that stays short once for all its ports". The turn: bound, "names the holder of the turn its line names"; held by a run that answers, the same; held by a suspended one, "asks a run that holds the turn again, waits while it answers, and goes past it once it is suspended"; held and not to be asked, "waits for the turn and for its slots while it can ask no holder"; that for good, "takes the holder of the turn and of a slot for a suspended run once no question reached it"; its holder ending, "tries at once again where the connection to the holder of the turn or of a slot is reset"; refused for another reason, "asks the holder of the turn no more once it starts without its slots for another reason"; short, and for good, the two cases named for the place. A slot: bound, held by a run that answers and held by a suspended one, "waits for the slots a run of its own process holds" and "goes on waiting beside a suspended run while the slots of a run that answers are enough for it"; too few left, or refused for another reason, "starts without its slots where a slot's port is held by a program that is no run of this suite"; not to be asked, and that for good, as for the turn; short, and for good, as for the place; short beside enough others, "starts at once on the slots the system has room for"; short with no turn, "holds no slot while it waits for the system where it went past a suspended holder of the turn"; short as another slot frees, "tries again at once where a run lets a slot go while it waits for the system"; short across a suspension, "counts no time in which it was suspended itself as waited for the system". The slots another run does not need: taken, "starts at once on a slot the run with the turn names"; too few, "keeps none of the slots it got where they are fewer than it asks"; named no more, "lets go what it took where the run with the turn names it no more"; short, where the run waits on as it would without them and counts nothing, "waits on, and says no more, where the system is too short to bind the slots". `agentic mutate` over the three modules at `e74407e8d`: 17 mutants, 17 red. In a first run three survived, and a case was written for each: the sentence that says how long the run waited, the last wait being no longer than what is left, and the suspension. Both editions of `docs/testing.md` and `changelog.md` say it, `gaps.md` holds what it leaves. `trail/phases/phase-3.md` and `phase-4.md` stand as they read. Cases that drive another program: none in `apps/desktop/test/suite-turn-slots.test.ts` and `apps/desktop/test/suite-spare.test.ts`: their new cases call `takeSlots` in the case's own process, with errors a stand-in gives.
location: `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/scripts/suite-line.mjs`, `apps/desktop/scripts/suite-port.mjs`, `apps/desktop/test/suite-turn-slots.test.ts`, `apps/desktop/test/suite-spare.test.ts`, `docs/testing.md`, `docs/testing.ko.md`, `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/changelog.md`, `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md`
```

## Confirmations

What matched: whether the change does what #2223 asks. A run of one file starts at once beside a wide run that waits, and the wide run keeps its bound. The cases answered, with real processes: small runs that come in a stream, that ask one, two and three slots, that live on past the wide run's start, that are suspended or killed on a spare slot; a wide run that is suspended and goes on; a run that measures behind it; four wide runs one after another. The wide run started 0.00 to 0.01 s after the run it waited for ended, in each scene in which it was not suspended itself. The waits before and after on one mix are in `trail/phases/phase-3.md`.

What matched: whether what worked before still works. No slot was held twice and never more than ten, since each is held by its port. The turn went in the order the runs came. A run that asks every slot was passed by nobody behind it and had nobody beside it. With the launcher of phase 4 or of the base holding the turn, or waiting ahead in the line, a later run waited as before.

What matched: whether the tests protect the change. The build's breaks of the two modules and of the turn were read as claims. Three breaks of this round failed no case, and none of the three lines decides something a person meets: the wait for a try under way before the turn is bound, in a window of a millisecond; the check that a watch that ends takes out only its own holder, without which the slot is asked once more; and the check that only a run with the turn chooses what it names, which nobody reads from one without it. They are named here and are no finding.

What matched: the four departures from the framed H1 and the field `asked`. Each stands by its ground, and H1 to H3 state what is built. The order of what is kept: the framed one would have had a run that asks 3 wait for the run of 7. A run of one slot names none: it keeps no free slot from anybody. One slot less for a suspended holder: without it the wide run would have too few to wait for. The holder's own try of the slots it named: without it the wide run waits while enough stand free. The field: nothing else tells that a run ahead asks every slot, and a line without it blocks, which is the safe side.

What matched: the list that can be 10 seconds old. A run asks the holder of the turn once more while it already holds the slots, so an old list costs a try of a millisecond and no slot another run needs. What a run ahead asks is read as the run joins and stays true while that run stands there, and runs that come later stand behind. What is left is a run that asks every slot and was suspended as the later run read the line: once it goes on it can be passed by that run, and waits for it once. `changelog.md` says "unless that one is suspended".

What matched: the longer wait of a wide run. Both editions of `docs/testing.md` give the bound and promise nothing shorter. `changelog.md`, `gaps.md` and Q1 say that it can wait longer inside the bound, with 32.5 s in place of 10.5 s, and Q1 gives the bound of that scene and leaves the choice with the owner.

What matched: both editions of `docs/testing.md` say one thing in the changed sentences, and they are what *Rule changes* gives.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines, both `gated`, in `apps/desktop/test/suite-turn.test.ts`:

- "starts a run of one file beside a run of the layer's every file, and a second such run says which run holds the slots it waits for": it stands. It needs a slot more than a run of a whole layer asks, which the Mac of the gate has, and it is the case that holds the sentence with real launchers.
- "holds the turn while it waits for many slots, and a later run of one file starts beside it": it stands for the same reason. It alone starts, kills and replaces a launcher on a spare slot. `suite-spare.test.ts` holds the promise on machines with fewer cores.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: none in `apps/desktop/test/suite-spare.test.ts`, `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts` and `apps/desktop/test/suite-ports.ts`, whose cases call `takeSlots` in their own process. In `apps/desktop/test/suite-turn.test.ts`:
- "starts a run of one file beside a run of the layer's every file": the second launcher starts on the mark of the first one's vitest and the third on the second's, and what the third says is read once it said its first line, which it says as it waits. Each state is reached before the act.
- "holds the turn while it waits for many slots": the launcher that is killed starts on the second run's first line, which that run says after it chose what it names, and is killed once a slot gives its process id. The next one starts on the exit of the killed one. The slots are read on the marks of both runs' vitest.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a later run may pass a wide run that waits | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/questions.md` Q1 | the owner |
| The run of S8 with the branch's launcher on the machine's own ports | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md` | the orchestrator, before the preflight |
| The two `listen ENOBUFS` of 2026-12-31, which this round has from the orchestrator and did not see. It gave the error by a stand-in | finding 2 | the orchestrator |
| The whole suite and the typecheck | the tree at the target | the broad run |

## Probes

Each ran on ports of its own between 21000 and 24600, with fewer than 10 runs waiting at once, at a 1-minute load of 15 to 26. The first read the ports in `TIME_WAIT` once a second, and the most it saw was 682. The second holds a few connections and read none. `<scratch>` is this round's scratch folder, with clones at the target and `apps/desktop/scripts` of `786e80b0d` and `47665fd7f` from `git archive`.

| Command | Result |
|---|---|
| `node test_tmp_spare.mjs <scratch>`, processes on ten slots with readings 1 s apart: a stream of runs of one and two slots, and one that lives on, past a wide run | The run of 7 ended at 7.07 s and the wide one started at 7.07 s, with 4 later runs past it and one of them still running |
| the same: one run suspended and one killed on spare slots | The wide run started 0.01 s after the run it waited for, and the next small run took the killed one's slot at once |
| the same: the wide run suspended for 8 s while it holds the turn | The next wide run and a small one went past it as the first run ended. It took its slots 0.01 s after it went on, once they had ended |
| the same: a run that measures behind the wide one, and three small runs behind that | It had nobody beside it, and the three started as it ended |
| the same: the turn held by a launcher of this work with one of phase 4 or of the base next in the line, and the turn held by one of either with two of this work behind | In all four scenes the later runs waited until the run with the turn had its slots |
| the same: four wide runs one after another among 33 runs of one to three slots, four times | The turn went in their order, each got all it asked, never more than ten slots were held, and none waited after its slots were free |
| `node test_tmp_buffers.mjs <clone> 23000`: a run beside one that holds every slot, with `ENOBUFS` at its place, the turn or a slot, for 0.3 s and for good | At the target it started without slots after 3 to 4 ms at the turn and at a slot, in both. With the fix it waited, and started on a slot once one was free, or without after its bound where the error stayed |
| `node scripts/test-in-electron.mjs test/suite-spare.test.ts`, nine times, and with `-t 'asks each run that comes'` twelve times | Failed 6 of 9 and 12 of 12, on that case alone. With the fix 12 of 12 passed |
| `agentic mutate apps/desktop/scripts/suite-turn.mjs --replace …` with `--tests "node scripts/test-in-electron.mjs test/suite-spare.test.ts test/suite-line.test.ts test/suite-turn-slots.test.ts --bail 1"`, with finding 1's fix in the case: no wait for a try before the turn is bound; the watch that ends taking out any holder; a run with no turn choosing too | 3 mutants, 3 SURVIVED, read under *Confirmations* |
| `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-ended-runs.test.ts test/installed-electron.test.ts`, with both fixes | 39 passed |
