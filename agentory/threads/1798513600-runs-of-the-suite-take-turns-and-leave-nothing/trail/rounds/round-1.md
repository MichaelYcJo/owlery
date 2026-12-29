# Review round 1: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: af08ba580 against origin/release/next
```

The round reads phase 1 alone, as `frame/plan.md` *Judgments of the run* cuts the work. `<clone>` is the round's own clone at the target. The probes ran `takeSlots` in processes of their own, on turn's ports of the round's own, and called the base's `suite-turn.mjs` from a copy beside the target's.

## Findings

### 1. A run that waits by the new launcher starts after every waiting run of an older launcher, where the base gave each an even chance

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:211`, `apps/desktop/scripts/suite-turn.mjs:228`, `apps/desktop/scripts/suite-line.mjs:137`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:31`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md:14`
evidence: executed the probe "older and newer launchers" of `## Probes`, at the target and at the base; read `apps/desktop/scripts/suite-turn.mjs:209-229`
```

Why it matters: until every worktree on the machine has merged the base, the run whose branch took this change waits longest. When the turn frees, an older launcher binds its port at once. The new one goes back to `place.first()`, asks all 64 places, and binds only then. In 12 of 12 rounds, two new runs that began to wait first started after all three older ones that came later. With every run on the base's code, one of the same two went first in 7 of 12. With older runs coming all the time, the new run is passed each time, which is the harm #2105 describes.

The issue's exception and row 2 of `frame/design.md` *Cases left out* say that an older run takes no place in the order. They do not say that a new run loses every time. The row says "so it can pass a run in the line, as at the commit read", and the probe shows it is worse than at the commit read. The row's deferral therefore meets the first bar of the plugin's `skills/implement/frame-reading.md` *Each case left out is decided before the build*, on what worked at the base.

The severity stands on the sentence of the plugin's `skills/code-review/SKILL.md` *The record* that makes "a defect the release would ship, a tool doing something wrong" a `should`. No *Done when* item is unmet, since the issue's first item excepts the runs of older launchers, and no *Scope* item or acceptance row promises how a new run fares beside them.

The second reading is not needed. A run that found none before it stays first, since a later run takes a later `since`. Only a suspended run that goes on can come before it, and the line hears that one on its silent connection. The fix below skips the reading in that state. In the clone, with this fix and the one of finding 3, the new run that came first started first in 12 of 12 rounds. The three files of the line's cases passed, and a real `SIGSTOP` in the line gave the same order as before the fix. H1 of `frame/design.md` ("reads the line again whenever a run before it leaves, and otherwise at least each 10 s") then needs the words that a run with none before it reads no more until a silent place answers.

```js
// apps/desktop/scripts/suite-line.mjs, in joinLine, after `const silent = new Map();`
  /** Whether the last reading found no run before this one and no silent place has spoken since. A run that comes later stands behind this one, so nothing else changes it. */
  let clear = false;

// in `note`, where the late line of a silent place arrives
        answer.socket.destroy();
        silent.delete(port);
        clear = false;
        wake();

// `first`
  const first = async () => {
    if (clear) return;
    for (;;) {
      /** @type {Promise<void>} */
      const woken = new Promise((done) => (wake = done));
      await read();
      if (before.size === 0) {
        clear = true;
        return;
      }
      await waits(inOrder());
      await within(woken, readAgainMs);
    }
  };
```

```aicd
verdict: fixed 90a6fde01
answer: A run that found none before it takes the turn without asking the places again, and reads the line again only where a silent place has spoken. The paste-ready fix was changed in one point: it set `clear` after the reading, so a suspended run that went on while the line was read would have been passed for good; the flag is now set before the reading, and a line that comes during it takes it back. The code does not promise that the new run hears of the free turn before an older launcher does, since the system decides that; it promises that the new run asks no place between hearing it and binding. The case "takes the turn once it hears that it is free" holds that: a place withholds its answer to any second question, which holds the new run inside the window in the old code, and the older launcher's behaviour binds as soon as its own connection closes. It is seen red by `agentic red --from af08ba580 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts" scripts/suite-line.mjs scripts/suite-turn.mjs`, on the order `older, new`. The case "reads the line again where a suspended run goes on while the line is read" holds the changed point, and in it a place answers only once the run has heard the suspended one. `agentic mutate` over `suite-line.mjs`: 5 mutants, 5 red, among them the flag set after the reading, the flag not taken back by a late line, and a reading before each try. The round's probe again: a new run started first in 12 of 12 rounds. The sentence of `trail/phases/phase-1.md` that such a run "reads the line right before each try to take the turn" is false of HEAD, which reads it once; H1 as rewritten says so. The changelog's bullet on a branch that has not merged the base holds: its runs take no place and can pass the ones that wait. Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`: calls of the modules in the case's own process, on ports the case listens on itself
location: `apps/desktop/scripts/suite-line.mjs`, `apps/desktop/test/suite-line.test.ts`
```

### 2. A launcher whose turn's port stands close under 65535 ends with an uncaught error and runs no test

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-line.mjs:94`
evidence: executed the probe "a turn's port near the end of the range" of `## Probes`, at the target and at the base; read `apps/desktop/scripts/suite-turn.mjs:47-53`, `apps/desktop/scripts/suite-line.mjs:88-105`
```

Why it matters: `turnPort` accepts any port up to 65535 from `OWLERY_TEST_TURN_PORT`, and the case at `apps/desktop/test/suite-turn-slots.test.ts:130` holds that. With 12 slots, a turn's port of 65520 has all its slots under 65536 and some of its places above. The run binds a place, then `read` asks every place. `createConnection` throws `ERR_SOCKET_BAD_PORT` for port 65536, nothing catches it, and the process exits 1 before vitest starts. The base took its slot and ran at the same port. An agent told to choose a free port range of its own comes to it by choosing one there, or by taking a port the system hands out, whose range ends at 65535 on macOS.

The bind loop already handles such a port: a listen that throws gives its code, and the run takes another place or goes on with none. Only the reading needs the bound. In the clone the probe passed with this fix. The missing case belongs in `apps/desktop/test/suite-line.test.ts`: a run on a turn's port with fewer than 64 ports after its slots holds its slots.

```js
      // A turn's port near the end of the range has places past it, which nobody can hold.
      ports.filter((port) => port <= 65_535).map(async (port) => {
```

```aicd
verdict: fixed 90a6fde01
answer: The reading asks no port past 65535. The bound stands in the reading alone, as the finding proposes, since the loop that binds needs the refused port to go on with no place where every place before the end is held. The case "holds its slots on a turn's port whose line runs past the last port there is" gives the machine so many slots that the line has four places before the end, so the turn and the slot it takes stay in the cases' own range. It is seen red by the command of finding 1's close, and by the mutant that takes the bound out, both on `RangeError: Port should be >= 0 and < 65536`. The round's probe again: on port 65520 and on 65400 the run held its slot and exited 0. Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`: calls of the modules in the case's own process
location: `apps/desktop/scripts/suite-line.mjs`, `apps/desktop/test/suite-line.test.ts`
```

### 3. Once one run waits behind a suspended holder of the turn, every later run waits without end, where the base let a later run start after 2 s

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:228`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md:15`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md:15`
evidence: executed the probe "a suspended holder of the turn" of `## Probes`, at the target and at the base; executed `git grep -n -F "as before" -- agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing`; read `apps/desktop/scripts/suite-turn.mjs:209-229`
```

Why it matters: a person presses Ctrl-Z on a run that waits for its slots, so it holds the turn and answers nothing. At the base, the one run already connected to it waited on, and each run that came later read no line in 2 s, said so and started without its slots. At the target, the first waiting run still stands in the line and answers, so every later run stands behind it. The later run of the probe had not started after 25 s, and nothing in the code ends its wait. That is a wait without end, the harm #2105 describes. `gaps.md` and `changelog.md` both say the suspended holder holds the others up "as before", and the base did not do so to a run that came later. The search printed those two statements of the fact. A third line it printed, in `frame/design.md`, is about another subject.

The severity stands on the sentence of the plugin's `skills/code-review/SKILL.md` *The record* that makes "a defect the release would ship, a tool doing something wrong or telling a person something wrong" a `should`. The issue's harm comes here, in a case none of its *Done when* items covers: the holder has not ended, and no later run starts before an earlier one. S4 promises the passing of a run suspended in the line, and not of one that holds the turn. The two false sentences stand in the work item's own records, so they are no pair of sentences that disagree outside those records.

The fix has the first run of the line ask the holder again at the interval the line uses. A suspended holder then gives no line, and the first run starts without its slots, as a later run did at the base. The runs behind it follow one by one. In the clone, the waiting run and the later one both started this way, and the cases passed. The cost is that a holder which cannot answer within 2 s at one of those questions is passed too, where the base asked it only once per run. If the orchestrator keeps the code as it is, the two sentences have to say that a later run no longer starts beside a suspended holder.

```js
// apps/desktop/scripts/suite-line.mjs: export `within`
export async function within(/** @type {Promise<void>} */ woken, /** @type {number} */ ms) {

// apps/desktop/scripts/suite-turn.mjs
import { joinLine, READ_AGAIN_MS, within } from "./suite-line.mjs";

    // The connection to a suspended holder never closes, so the holder is asked again.
    await within(answer.closed, readAgainMs ?? READ_AGAIN_MS);
    answer.socket.destroy();
```

With the fix, the bullets of `gaps.md` and `changelog.md` say that a run which holds the turn and is suspended is passed within 15 seconds by runs that then start without the machine's slots.

```aicd
verdict: fixed 64f162b89
answer: `90a6fde01` has the run that is next ask the holder of the turn again every 10 s and start without its slots where no line comes in 2 s, and writes the fact into both editions of `docs/testing.md`. `0e83c045a` rewrites the two sentences of the closing memo and the changelog, and adds the limit of the machine's clock to both. Beyond the paste-ready fix, the sentence the run says no longer calls the holder "a program that is no run of this suite" alone, which would be false beside a suspended run: `64f162b89` adds "or by a run of it that is suspended", in place of a second sentence of `90a6fde01` that a program closing each connection could bring about by chance. The case "asks a run that holds the turn again" holds that both runs wait while the holder answers, that no connection of an earlier question stays open, and that both start without slots, in their order, once it answers no more. It is seen red by the command of finding 1's close, by waiting for the connection's close alone. `agentic mutate` over `suite-turn.mjs`: 3 mutants, 3 red, the wait for the close alone, the connection left open, and the place kept by a run without slots. The round's probe again, at the launcher's own times: the run that waited started 12.0 s after the stop and the later one 14.0 s after it, each with no slot. No case holds that the launcher's own interval is the 10 s, which this probe read. `git grep -n -F "as before"` over the work item prints one line, of `frame/design.md` on the removal of folders, which is another subject. Cases that drive another program: `apps/desktop/test/suite-turn.test.ts` "starts without its slots where another program holds the turn's port": the read of what the launcher said stands on its vitest having started, shown reached by the `until` on the run's mark, and the close of the program stands on the launcher's exit, awaited before it; none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`: calls of the modules in the case's own process
location: `apps/desktop/scripts/suite-line.mjs`, `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`, `docs/testing.md`, `docs/testing.ko.md`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md`
```

### 4. No case fails when a run that starts without its slots keeps its place in the line

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-turn.mjs:199`, `apps/desktop/test/suite-line.test.ts:166`
evidence: executed the break "`without` keeps the place" of `## Probes`
```

Why it matters: `without` leaves the line when a run starts without its slots, as it does beside a program that holds the turn's port. With that `place.leave()` taken out, the run would keep its place, with the earliest time in it, for as long as its vitest runs. Every run behind it would then wait for a whole run that holds no slot. The break survived all three files of the line's cases. The mutation run of the phase record breaks the other `place.leave()`, after the turn is bound, and not this one.

The case below passes at the target and fails with the break, on `listen EADDRINUSE` at the place's port.

```ts
  it("holds no place once it starts without its slots, so the runs behind it go on (S8 of #2105)", async () => {
    const port = await freePorts(1);
    const { take, said } = world(port, 1);
    await occupy(port, (socket) => socket.write("hello\n"));
    expect((await take("run", { keep: true })).held).toBe(0);
    expect(said.run).toEqual([`run starts without the machine's slots: port ${port} is held by a program that is no run of this suite.`]);
    await free(port + 2);
  });
```

```aicd
verdict: fixed 4d1bf99f9
answer: The proposed case is in `apps/desktop/test/suite-line.test.ts`, "holds no place once it starts without its slots". It is seen red with the `place.leave()` of `without` taken out, by `agentic mutate scripts/suite-turn.mjs --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts -t 'holds no place once it starts'"`, on `listen EADDRINUSE` at the place's port. Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`: calls of the modules in the case's own process
```

### 5. The parts of the frame that the pull request body copies say that this pull request ends killed runs, removes two cases and changes the shipped app

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/plan.md:25`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/plan.md:49`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/plan.md:51`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/plan.md:52`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:154`
evidence: executed `git grep -n -E "one text|the ending once|Whoever kills|one pull request carries" -- agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing` and `git diff --stat origin/release/next...af08ba580`; read `frame/plan.md:47-53`, `frame/design.md:154-159`, `changelog.md:3`
```

Why it matters: `agentic pr-body` copies `## Removes` and *Operational impact* into the pull request body. With phase 1 alone, that body would tell whoever merges it four things that are not so:

- The app that ships changes in one text. The diff touches nothing the app ships, and `changelog.md` says the app is the same.
- A worktree has "the ending" once its branch holds this work. That is phases 2 and 3.
- Whoever kills a launcher has until the next run to look into what it left. Nothing ends those processes yet.
- Two assertions are removed. Both still stand, in `apps/desktop/test/suite-folder-runs.test.ts` and in `apps/desktop/test/suite-turn.test.ts`.

`frame/plan.md:25` also says that one pull request carries the four phases, against the row of *Judgments of the run* that cuts them. The search is on the words of the sentences, so it is a sample.

```markdown
<!-- frame/plan.md, *Phases*, the second sentence on -->
Each phase is one crafter's spawn. Phase 1 merges first, in a pull request of its own, since it stops the waiting. Phases 2 to 4 make a second pull request. Phase 3 stands on phase 2, and no other phase reads another's code.

<!-- frame/plan.md, *Operational impact*: each bullet names its pull request -->
- No migration, no dependency and no environment variable is added. Phase 1 changes nothing in the app that ships. Phase 4, in the later pull request, changes one text of it, the contract of its roles.
- A worktree has the order once its branch holds phase 1. Until then its runs can pass the line. It has the ending once its branch holds phases 2 and 3, in the later pull request.
- From phase 3 on, in the later pull request, whoever kills a launcher with `SIGKILL` and looks into what it left has until the next run of the suite on that machine holds its slots.

<!-- frame/design.md, *Removes*, above the table -->
Phase 1 removes nothing. Both rows are phase 3's, in the later pull request.
```

```aicd
verdict: fixed c2800f391
answer: The orchestrator's rewrite answers it. *Phases* says that phase 1 merges in a pull request of its own and phases 2 to 4 in a second one, each bullet of *Operational impact* that is about a later phase names the later pull request, and *Removes* says that phase 1 removes nothing. The finding's search still prints two lines of `frame/plan.md`, "changes one text of it" and "It has the ending once its branch holds phases 2 and 3", which are the rewritten bullets and name the later pull request
location: `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/plan.md`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md`
```

## Confirmations

What matched: whether the change does what the issue asks. Among launchers that hold the change, the round answered it for runs that ask different counts of slots, a run that comes as the turn frees, and a waiting run ended by `SIGKILL` or `SIGTERM` (read, with the phase's `seen red` claims), and for waiting runs under `SIGSTOP` at the first and a middle place (executed). Two runs that took their places in one millisecond go by the lower process id, and either may go first where one has read before the other bound. A process id given again harms nothing, since a place goes with its process. Finding 1 holds the older launchers, and `## Not judged` a clock that is set back.

What matched: whether what worked before still works. The slots, the run that holds the turn while it waits for them, a run of `logic` files alone, a launcher inside a run and a run that measures are unchanged, read at `apps/desktop/scripts/suite-turn.mjs:171-289` and in their cases. Findings 1, 2 and 3 are the exceptions.

What matched: whether the tests protect the change, for the order, the late comer, an ended run, a suspended run in the line, a foreign program on a place, a full line and a refused place, by the phase's mutation runs read as claims. Finding 4 is the seam none of them holds.

What matched: the two editions of `docs/testing.md` say the same in the rule on the slots, read sentence by sentence, and neither states anything of phases 2 to 4.

Cases that drive another program:

- `apps/desktop/test/suite-turn.test.ts` "starts the runs that wait in the order they began to": the start of each launcher stands on the one before it waiting, shown reached by the `until` on what that one said; the write of `a.go` stands on the two ended launchers being gone, shown reached by the wait for their exits; the read of the marks stands on the next launcher's vitest having started and the one after it waiting for the slots, shown reached by the `until` on the marks and the `until` on that one's second sentence; the read of the ports stands on each launcher's exit, awaited before it
- `apps/desktop/test/suite-turn.test.ts` "takes no slot and no place in the line for a run of `logic` files alone" and "takes no slot and no place in the line inside a run": the read of the connections stands on vitest having started, after the launcher would have taken a place, shown reached by the `until` on the run's mark
- `apps/desktop/test/suite-turn.test.ts` "of the runs started together": the read of what the waiter said stands on its waiting for the slots, shown reached by the `until` on that sentence
- none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`, `apps/desktop/test/suite-ports.ts`: calls of the modules in the case's own process, on ports the case listens on itself

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, two, both `gated` by `it.skipIf(!ROOM)`:

- `apps/desktop/test/suite-turn.test.ts:352`, "of the runs started together": it stands. Two whole runs contend only where one leaves a slot free and both do not fit, and the change altered only which sentences the waiter may say.
- `apps/desktop/test/suite-turn.test.ts:445`, "starts the runs that wait in the order they began to": it stands. It is the one case that ends real waiting launchers and reads the order of the rest. The order itself is also held by the ungated S1 case of `apps/desktop/test/suite-line.test.ts`, so a machine without the room still reads it.

## Nits

| What differs | Location |
|---|---|
| H1 has a run read the line at least each 10 s, and a run with none before it reads only before each try to bind, as the phase record states. No other launcher sees the difference | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:82` |
| The row on #314 has that work's gates "leave nothing" once this work has merged first, which phase 1 alone does not bring | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/plan.md:43` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the order may stand on the machine's wall clock. A probe set the clock back 60 s between two runs that began to wait, and the later one started first. It takes a clock step longer than the time between the two arrivals, while both wait. `since` is H1's field, and H1 binds every launcher after this commit, so changing it costs least before the merge. No record names the limit | `apps/desktop/scripts/suite-line.mjs:122` | the orchestrator |
| Whether a run of one file may pass a waiting run of many slots. The row of *Cases left out* reads `open`, the issue's *Done when* asks for the order built, and Q1 holds the question with that order as its default | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |
| The whole suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| Older and newer launchers: a holder of the one slot, a run that has the turn, two new runs that began to wait, then three older ones, and `SIGKILL` to the holder, 12 rounds. At the base, the same with every run on the base's code | `at the base:` one of the two that began first went first in 7 of 12 rounds, `at the target:` the three older runs went first in 12 of 12 rounds |
| A turn's port near the end of the range: one run with 12 slots on port 65520 and one on 65400 | `at the base:` both held their slot and exited 0, `at the target:` on 65520 the run ended with exit 1 and `RangeError [ERR_SOCKET_BAD_PORT]`, on 65400 it held its slot |
| A suspended holder of the turn: a run that has the turn and waits for a slot, one run that waits behind it, `SIGSTOP` to the first, then a later run, read for 25 s | `at the base:` the later run started without its slots after about 2 s, and the one that waited had not started by then, `at the target:` neither started |
| Suspended runs in the line: runs a, b, c, d wait, `SIGSTOP` to a and c, `SIGKILL` to the holder, `SIGCONT` to c once b holds its slot and to a once d does | b held its slot 11.9 s after the stop, and the order was b, c, d, a |
| The clock set back 60 s between two runs that began to wait, both in one process | the second started before the first |
| `agentic mutate scripts/suite-turn.mjs --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts test/suite-turn.test.ts --bail=1"`, the break "`without` keeps the place", which takes out the `place.leave()` of line 199 | SURVIVED: no case failed |
| The same command with a pause of 50 ms after `place.first()`, which delays the bind and changes no order among new runs | SURVIVED, as expected of a delay, and no finding |
| The first break again over `test/suite-line.test.ts` with the case of finding 4 added in the clone | that case failed on `EADDRINUSE` |
| The fixes of findings 1, 2 and 3 together in the clone, then the probes above that they answer, and `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts test/suite-turn.test.ts` | the new run that came first started first in 12 of 12 rounds, port 65520 held its slot, both runs behind the suspended holder started without their slots, the order under `SIGSTOP` in the line was unchanged, and 38 cases passed |
