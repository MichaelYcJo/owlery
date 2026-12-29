# Inspection: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

The commands ran in `apps/desktop` of a clone at the audited commit, but for the rows that name another. The probes started each run in a process of its own, over a copy of the launcher's modules at the audited commit, on a turn's port of the inspection's own. The rows on `agentic red`, `agentic mutate` and the killed run were run at `3bab62e9e`, since which no script and no test file changed; the two probes of a suspended run and the three files that fail at the base were run at `6064b61b0`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The order S1 is red without the change: fourth, third, second, first | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/trail/phases/phase-1.md` *Seen red* | `agentic red --from cd996b0c8 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts -t S1" scripts/suite-turn.mjs` | holds: red, with that order |
| The case of launchers in processes of their own is red on what each says, before the order is read | the same | `node scripts/test-in-electron.mjs test/suite-turn.test.ts -t '#2105'` with `scripts/suite-turn.mjs` as `cd996b0c8` holds it, since `agentic red` gave no verdict here (`PermissionError`) | holds: exit 1, on the sentences without a count of runs |
| The cases of the fixes of `round-1#1`, `round-1#2` and `round-1#3` are red against the code before them | `trail/rounds/round-1.md`, the closes | `agentic red --from af08ba580 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts" scripts/suite-line.mjs scripts/suite-turn.mjs scripts/suite-port.mjs` | holds: red, among others on `older, new`, on `RangeError` for port 65536 and on the wait for a holder's second question |
| The suspended and the slow holder, each of the turn and of a slot, are red against the code before the fix of `round-2#1` | `trail/rounds/round-2.md`, the close | `agentic red --from ea99bdad3` with the same cases and paths | holds: red in those four cases |
| The breaks of `suite-turn.mjs` are red: the line not read before the turn, the place kept after the turn and after a start without slots, the sentence said twice, the count, the refused place, the holder watched from the line and that watch ended, and the silence of a holder of the turn and of a slot | `trail/phases/phase-1.md` *Seen red*, `trail/rounds/round-1.md`, `trail/rounds/round-2.md` | `agentic mutate scripts/suite-turn.mjs --timeout 150 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1"`, 10 pairs | holds: 10 red |
| The breaks of `suite-line.mjs` are red: the order by time and by process id, another turn's line, the last port, a silent place asked again, the flag not taken back, the place kept, the first place's port | the same | the same command over `scripts/suite-line.mjs`, 8 pairs | holds: 8 red |
| The breaks of `suite-port.mjs#watch` are red: a silent holder not noticed, the question's connection left open, a second question with the first one's limit | `trail/rounds/round-2.md`, the close | the same command over `scripts/suite-port.mjs`, 3 pairs | holds: 3 red |
| Waiting runs start in their order, and one that is killed holds nobody up | `trail/phases/phase-1.md` *Runs* | a probe: 4 slots, a holder of all, then runs that ask 3, 1, 4 and 1, `SIGKILL` to the second, and the holder ends | holds: the first, the third and the fourth started in that order, each with its slots |
| The run that is next "waits about 20 seconds at most for a suspended run", and while the suspended run holds the turn, each run behind it can start without its slots "also where enough are free" | `docs/testing.md:188`, `docs/testing.ko.md:188`, `changelog.md:15` | a probe: 4 slots, A holds all, B has the turn and waits for them, C and D ask 1 each and wait, `SIGSTOP` to B, A ends, then E asks 1 | holds: with all 4 slots free, C started without a slot 18 s after the stop, D 1 s later, and E 2 s after it came |
| The same while the suspended run holds a slot | the same, and `trail/rounds/round-4.md` finding 1 | a probe: 4 slots, S holds the lowest and W the other 3, C has the turn and asks 2, D asks 1 and waits, `SIGSTOP` to S, W ends, then E asks 1 | holds: C started without slots 18 s after the stop and D 2 s later, and E, with 3 slots free, started without one 2 s after it came |
| `apps/desktop/test/held-answers.test.ts` fails at the base too | `frame/plan.md` *Judgments of the run*, `trail/gate.md` | `node scripts/test-in-electron.mjs test/held-answers.test.ts test/held-dialogs.test.ts test/notice-process-app.test.ts` at `d588a30e9` and at `6064b61b0` | holds: the same 2 cases failed at both |
| `apps/desktop/test/held-dialogs.test.ts` fails at the base too | the same | the same | holds: the same case failed at both |
| `apps/desktop/test/notice-process-app.test.ts` fails at the base too | the same | the same | holds: the same case failed at both. Each side gave 4 failed and 28 passed, and the gate's two runs at `6064b61b0` failed in the same four cases |
| `apps/desktop/test/ready-setup-run-pty.test.ts` failed in the gate's first run and passed in its second | `trail/gate.md` | the gate's output at the audited commit, read against the diff | no reason to withhold: the case reads the memory of a setup command, which the diff does not reach, and #1670 holds this failure under load |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A run that waits for the turn starts before every run that began to wait after it | `apps/desktop/scripts/suite-line.mjs#joinLine`, `apps/desktop/scripts/suite-turn.mjs#takeSlots` | holds, whatever each asks. Where the machine's clock is set back between two arrivals the later one can go first, which `changelog.md` says |
| Left out: a run of a worktree whose launcher does not hold this change | the issue's edit of 2026-12-29T03:36:21Z, before the first commit outside `agentory/` at 03:49:57Z | holds: `changelog.md` says so |
| A run that ended while it waited holds nobody up | `apps/desktop/scripts/suite-line.mjs#joinLine`, whose place is a port the system frees with the process | holds |
| A case with several waiting runs holds the order, red without the change | `apps/desktop/test/suite-line.test.ts` "starts them in the order they began to wait", `apps/desktop/test/suite-turn.test.ts` "starts the runs that wait in the order they began to" | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md` *Departures from the frame, and gaps filled*, the run that is first "reads the line right before each try to take the turn" | HEAD reads it once and again only where a silent place spoke, as the close of `round-1#1` says |

```aicd
target: 3bab62e9e270f4bba9fb50192d28fed7f00fec74 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
Verdict: withheld reason: `docs/testing.md:188` and `docs/testing.ko.md:188` say that the runs behind a run suspended while it holds the turn go on "each with its slots where enough are free", and `changelog.md:15` says that they start without slots "where too few slots are free", but `apps/desktop/scripts/suite-turn.mjs#takeSlots` starts each of them without slots while the suspended run holds the turn's port, however many slots are free: in a probe three runs that asked 1 slot started with none while all 4 were free. The sentences hold for a suspended holder of slots alone
```

```aicd
target: 6064b61b05d7df3992fd8e60aa7a61cc0edf2f12 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
Verdict: cleared
```
