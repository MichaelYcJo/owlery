# Review round 6: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: ae9acd7d9 against origin/release/next
```

A finding round by a fresh proofer over phase 5 (#2170), the second part of the work item. The base is `7c587eea7`, and the merge of it at `edc4e707e` had no resolution of its own. Phases 2, 3 and 4 are not built, and this round names nothing of theirs. In the tables of this record, the scenario probes started each run in a process of its own, with 10 slots, on turn's ports of the round's own, with the times the launcher uses, and called the base's modules from a copy beside the target's.

## Findings

### 1. Two cases of the launcher's turn can stand on the same ports, so a case that did nothing wrong fails or hangs beside another run of the suite

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/suite-ports.ts:33`, `apps/desktop/test/suite-ports.ts:30`, `apps/desktop/test/suite-turn-slots.test.ts:274`, `apps/desktop/test/suite-turn-slots.test.ts:251`, `apps/desktop/test/suite-turn-slots.test.ts:242`
evidence: executed `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts` in `apps/desktop`, 4 at once and 10 times over, at the target, at the base and with the fix below; executed `git grep -n -F "holds one by" -- apps/desktop`; read `apps/desktop/scripts/suite-line.mjs:97-112`
```

Why it matters: `freePorts` takes a random range between 28000 and 32000, binds each port once to see that it is free, and lets all of them go. The case then listens on a few of them. Another case, in the file beside it or in another worktree's run, can draw a range that overlaps, because most of the first range is held by nobody. A run that waits in the line asks every one of the 64 places of its range for a line. So the other case's run connects to a port on which this case counts connections, or takes a port that this case is about to use.

Four runs of the two files beside each other, 10 times over, gave 3 failed runs of 40 at the target and 7 of 40 at the base. The failures were a count one too high, an address already in use, a run that heard another case's holder, and one case that hung for its 60 s. The failure of S28's case that the phase record reports is this one. That case does not act too early: each of its reads stands on a state it awaits. It compares the count of connections to the suspended holder at line 274, and one connection of another case's run breaks that. The cases of S29 and S30 count in the same way, and S29's waits for a count of exactly 1, so a second connection makes it wait until its limit.

The defect came in with phase 1, whose line made a range 64 ports longer, and it is in no unit phase 5 made. Phase 5 adds cases that are open to it, two of them on a range of about 136 ports. It costs a person a red gate or a red check with nothing behind it, and several worktrees run gates on one machine. No code of the launcher is at fault.

The comment at line 30 says that "no run of the suite" holds one of the ports by chance. The search printed that place and one in `apps/desktop/scripts/suite-turn.mjs`, which speaks of the machine's own ports and stands. The search is a sample, since it reads the words.

The fix has a case hold a block of ports for its whole length, by listening on a mark outside the ranges, so the reservation holds across processes and worktrees and goes with the process. It keeps what the replaced lines handle: a port another program holds sends the case to another range, each port of the range is bound once before it is given, a range stays above the machine's own places and under the ports a system hands out, and the case ends with a named error where no range is to be had. It assumes that no other program listens on 27700 to 27799, and where one does, the case takes another block. With the fix, 56 runs of 56 passed, 4 beside each other. An earlier batch of 40 with the fix had 1 failure, in its first round, while the base's batch, which reserves nothing, still ran on the same ports. So a worktree without the fix can still disturb one that has it.

```ts
// apps/desktop/test/suite-ports.ts, in place of `freePorts` and its comment
/** The ports the cases' worlds stand on: 100 blocks of 40, above the machine's own places and under the range a system hands out for outgoing connections. */
const WORLDS = { first: 28_000, block: 40, blocks: 100 };

/** The first of the 100 ports that say which block a case has, one for each. They stand between the machine's own places and the worlds. */
const FIRST_MARK = 27_700;

/** A server that listens on `port` of the loopback address alone, or null where another holds the port. */
async function listening(port: number): Promise<Server | null> {
  const server = createServer();
  const bound = await new Promise<boolean>((resolve) => {
    server.once("error", () => resolve(false));
    server.listen({ port, host: "127.0.0.1", exclusive: true }, () => resolve(true));
  });
  return bound ? server : null;
}

const closeAll = async (servers: Server[]): Promise<void> => {
  await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))));
};

/**
 * The first of as many ports of the loopback address in a row as the turn,
 * `slots` slots and the places of the line take, on none of which a program
 * listens, for the case's own turn. No other case gets one of them before
 * this one ends, in this run of the suite or in another: a run of the line
 * asks every port of its line, also the ones nobody holds, so a world that
 * overlapped another's would be asked by that other's runs. A case holds a
 * block of the worlds by listening on the block's mark.
 */
export async function freePorts(slots: number): Promise<number> {
  const count = 1 + slots + PLACES;
  const blocks = Math.ceil(count / WORLDS.block);
  const from = Math.floor(Math.random() * WORLDS.blocks);
  for (let attempt = 0; attempt < WORLDS.blocks; attempt++) {
    const block = (from + attempt) % (WORLDS.blocks - blocks + 1);
    const marks: Server[] = [];
    const servers: Server[] = [];
    const bindAll = async (into: Server[], first: number, many: number): Promise<boolean> => {
      for (let port = first; port < first + many; port++) {
        const server = await listening(port);
        if (server === null) return false;
        into.push(server);
      }
      return true;
    };
    const first = WORLDS.first + block * WORLDS.block;
    const free = (await bindAll(marks, FIRST_MARK + block, blocks)) && (await bindAll(servers, first, count));
    await closeAll(servers);
    if (free) {
      cleanups.push(() => closeAll(marks));
      return first;
    }
    await closeAll(marks);
  }
  throw new Error(`No ${count} ports in a row were free in ${WORLDS.blocks} attempts.`);
}
```

```aicd
verdict: fixed be4c08e10
answer: `freePorts` holds a block of ports for the case's whole length by listening on the block's mark, as the round's fix gives, read against `apps/desktop/scripts/suite-line.mjs` and applied as it stands. What the replaced lines handled is kept: a port that another program holds sends the case to another range, each port of a range is bound once before it is given, a range stands above the machine's own places and under the ports a system hands out, and a case that finds no range ends with a named error. The cases of the three files, which stand on such a range, hold the binding and the range. The new case "are no other case's before the case ends, also where both draw the same number" of `apps/desktop/test/suite-turn-slots.test.ts` holds the reservation: it gives two calls the same draw, and `agentic red --from HEAD~1 --timeout 0 --tests 'node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts -t "are no other case"' test/suite-ports.ts` read red at `be4c08e10`, with the two ranges 0 ports apart. The two files ran 4 beside each other, 10 times: 40 of 40 passed. The search for "holds one by" now prints `apps/desktop/scripts/suite-turn.mjs` alone, which speaks of the machine's own ports and stands. The two nits are corrected in `frame/design.md`.
```

## Confirmations

What matched: whether the change does what #2170 asks. The round answered it in these cases, each run with real processes and `SIGSTOP`. A waiting gate beside a suspended run of one slot waited on, and took its 7 slots as the working gate ended. Runs of 1 and of 7 took free slots at once where the suspended run held the lowest. Runs of 1, 1, 1 and 7 behind a suspended holder of the turn took theirs in their order after 2, 4, 6 and 8 s. A run that asks all 10 slots started without them 20.0 s after the stop, and 2 s after it asked where the suspended run never gave it a line. A suspended holder of the turn with some slots that went on had its slots, and so had the run that went past it and the one behind that.

What matched: whether what worked before still works. A waiting run that is itself suspended for 25 s and goes on still waits for a holder that answers. In 33 random worlds of nine runs each, suspended, resumed and killed at random, no run waited without end. At the base, the states #2170 names gave the result the issue describes.

What matched: whether the tests protect the change. The seams of the diff are the calls of `apps/desktop/scripts/suite-turn.mjs` into `apps/desktop/scripts/suite-line.mjs` and `apps/desktop/scripts/suite-port.mjs`, and the launcher's into `apps/desktop/scripts/suite-turn.mjs`. The phase record claims a red break of each, the replaced texts are those seams, and the command runs the cases on both sides, so the round broke none again. The case for each item of the *Done when* is S28's, S29's with the two of a needed slot, S30's and the three of S31.

The builder's points, as this round judged them:

- A run that went past the turn never takes the turn's port and says nothing as it passes: this holds nobody up, since the runs behind it wait for its place in the line. One state is left. The holder of the turn ends, and a run that was suspended in the line goes on and takes the turn while a later run stands past it. The two then try for the same slots, and the later one can start first, once (row "an earlier run takes the turn" of `## Probes`). S31 speaks of the runs in the line behind the holder of the turn and does not promise otherwise, so this is no finding.
- It reads the line again before each try: right, and the case "stands behind an earlier run of the line" holds it.
- A slot of a program that is no run of this suite is tried again every 10 s: right. No connection to such a program stays open, and without the retry the run would never hear that the slot is free.
- S28's case acts at the right time. Finding 1 is what failed it.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is none to judge. Each new case holds something no other of its group holds: free slots with no question asked, the questions asked at once, a holder that gave its line and one that never did, a slot that counts again, and a program's slot let go.

Both files of the cases run longer than the 5 s of their layer, `apps/desktop/test/suite-turn-slots.test.ts` with 8.0 to 9.5 s and `apps/desktop/test/suite-line.test.ts` with about 7 s. The phase record says which behaviours the added seconds check, as `docs/testing.md` *The budget* asks.

What matched: the two editions of `docs/testing.md` say the same, the fifth row of `## Rule changes` stands in both, and each changed sentence of `docs/testing.md`, `changelog.md` and `gaps.md` holds against the code. Round 5 has no finding to answer.

Cases that drive another program:

- `apps/desktop/test/suite-turn.test.ts` "holds its slots where another program holds the turn's port": the read of what the launcher said and of the line on its slot stands on the launcher holding its slots, shown reached by the `until` on the mark of its vitest at line 279, which starts only after that; the read of its exit stands on `a.go`, written at line 281, and on the awaited exit
- none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`, `apps/desktop/test/suite-ports.ts`: calls of the modules in the case's own process, on ports the case listens on itself

## Nits

| What differs | Location |
|---|---|
| R4 names the case by its title before phase 5, "starts without its slots where another program holds the turn's port (R13)". It is now "holds its slots where another program holds the turn's port (R13, S33 of #2170)" | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:182` |
| The fourth row of `## Removes` names the same case by its old title | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:196` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether a run of one file may pass a waiting run of many slots, as in the rounds before | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| A suspended run of 1 slot, a gate of 7 that works for 28 s after the stop, and a second gate of 7 that waits | `at the base:` the second gate started with no slot 19.9 s after the stop, `at the target:` it held 7 slots 28.0 s after the stop, as the first ended |
| A suspended run on the lowest slot, then a run that asks 1 and one that asks 7 | `at the base:` each started with none after 2 s, `at the target:` each held its slots within 0.3 s of its start and said nothing |
| A run suspended while it holds the turn, every slot free, then runs that ask 1, 1, 1 and 7 | `at the base:` all four started with none, `at the target:` all four held their slots, in their order |
| A run that asks 10 beside a suspended run of 1 slot, waiting at the stop, and one that comes later | `at the base:` started with none after 20.0 s and 2.1 s, `at the target:` the same |
| A run suspended with the turn and 2 slots, a run of 3 that goes past it, one of 1 behind that, `SIGCONT` to the first after 26 s, and then the end of the run that held the other slots | `at the base:` the two later ones started with none, `at the target:` the first two held their slots at once, and the third once a slot was free |
| A waiting run suspended for 25 s and resumed beside a holder that answers | `at the base:` it waited on and held its slots, `at the target:` the same |
| An earlier run takes the turn: T holds the turn, G (7 slots) stands in the line, both are suspended, N (1 slot) goes past both, T is killed and G goes on, and then slots free | `at the base:` N had started with none, `at the target:` N held its slot a moment before G held its 7, though G came first |
| 33 random worlds of 6 slots and nine runs, each run suspended, resumed or killed at random, with a line awaited 1 s at first and 1.5 s later | every run that was not suspended held its slots or started without, and each suspended one ended its wait after `SIGCONT` |
| `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts`, 4 at once, 10 times | `at the base:` 7 of 40 runs failed, `at the target:` 3 of 40 failed |
| The same with the fix of finding 1, 4 at once, 14 times | 56 of 56 passed |
| `OWLERY_TEST_SLOW=1` over the same two files at the target | 34 cases passed |
