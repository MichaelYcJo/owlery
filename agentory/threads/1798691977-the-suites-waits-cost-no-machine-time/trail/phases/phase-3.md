# Phase 3: 1798691977-the-suites-waits-cost-no-machine-time

## What this phase found

**The waits before and after, on one mix (*Scope* item 6).** Processes that call `takeSlots` at the launcher's own times, on ten slots and on ports of the probe's own. A run holds 7 slots for 45 s, a second asks 7 and waits, and from 1.5 s later on eight runs that ask one slot come, one each 4 s, and hold it for 6 s. `<scripts>` is `apps/desktop/scripts` from `git archive` of the base `786e80b0d`, of phase 4 as reviewed, `47665fd7f`, and of this phase's `443ee587a`.

```
node test_tmp_before_after.mjs <scripts> <port>
```

| | Base | Phase 4 | This phase |
|---|---|---|---|
| Waits of the eight small runs, in seconds | 42.0, 38.0, 34.0, 36.0, 32.0, 28.0, 25.9, 21.8 | 42.0, 38.0, 34.0, 36.0, 32.0, 28.0, 26.0, 22.0 | 0.1 for one, 0.0 for the others |
| Wait of the wide run, in seconds | 43.5 | 43.5 | 43.6 |
| From the end of the run that held 7 to the wide run's start, in seconds | 0.00 | 0.01 | 0.02 |
| Connections opened in all | 374 | 147 | 51 |

**The wide run can wait longer than before, inside its bound.** Four runs hold one slot each until 12, 24, 36 and 48 s after they came. A run that asks 7 comes, then three that ask one slot and hold it for 30 s:

```
node test_tmp_worst.mjs <scripts> <port>
```

| | Phase 4 | This phase |
|---|---|---|
| Wait of the wide run, in seconds | 10.5 | 32.5 |
| Waits of the three small runs, in seconds | 14.0, 13.7, 13.4 | 0.0 for each |
| The bound of S9, in seconds after the wide run came | 46.5 | 46.5 |

The frame holds this: *Alternatives considered* puts the bound at the end of the runs that held slots, and #2223 asks that a run that fits the free slots does not wait. It arises where no wide run holds slots and some stand free, and it costs up to the bound. A wide run that kept the free slots first would start as before, and the small runs beside it would wait as before too.

**Connections in phase 4's scene**, 20 runs that ask one slot each behind one that holds all ten: 494 with phase 4's modules and 510 with this phase's at `700adc4e1`, before the last fix, which changes no question. An earlier run of phase 4's modules in the scene counted 448. The 16 more lie within that spread. A run that waits still asks the nearest run ahead alone. It now also follows the turn as it goes to the next run, one question each 10 s while no connection to its holder stands.

```
node test_tmp_count.mjs <scripts> <port>
```

**A random mix.** Runs that ask 1, 2, 3, 7 or 10 slots and hold them for 0.2 to 6 s, at most 10 of them waiting at once, with readings 1 s apart (0.3 s in the first two). Each run writes what it holds and when, and the probe reads from that whether more than ten slots were held, whether a run with the turn started later than the last run that held a slot as it got the turn, whether a run started before one ahead of it that asks all ten, whether the turn went out of its order, and whether a run was left waiting.

```
node test_tmp_mix.mjs <port> <seed> <runs> <disturb> <scripts>...
```

| Seed | Runs | Builds, and what was done to them | With the turn | Started past it | Latest start over the bound | Faults |
|---|---|---|---|---|---|---|
| 5, 11, 12, 13 | 40, 70, 70, 70 | this phase's | 25, 48, 52, 54 | 15, 22, 18, 16 | 15, 5, 4 and 4 ms | none |
| 21, 22 | 60, 60 | this phase's, phase 4's and the base's, drawn for each run | 59, 58 | 1, 2 | 32 and 2 ms | none |
| 31, 32 | 50, 50 | this phase's, 9 and 4 runs killed or suspended for 1.5 to 5.5 s | 33, 43 | 10, 3 | 3 and 6 ms | none in 32, two named in 31 |
| 51 | 60 | this phase's | 31 | 29 | 6 ms | none |
| 52 | 50 | this phase's, 6 runs killed or suspended | 42 | 4 | 5 ms | none |
| 41 | 50 | the three builds, 9 runs killed or suspended | 41 | 0 | 3 ms | none |

The two of seed 31 are runs of ten slots that started without any, and said so, while a run suspended on a spare slot held one. That is the rule of #2170 for a run that needs a suspended run's slot, and the base does the same. The first four seeds ran at `b43520427`, seeds 51 and 52 at `443ee587a`, and the others at `700adc4e1`. Seven starts of a probe ended themselves at 4,000 ports in `TIME_WAIT`, which mutation runs beside them had used up in part. In the runs of the table the most was 3,408.

**The order in which the slots are kept departs from H1 as it was framed.** `git show 47665fd7f:agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md` prints that text, and *Data & interfaces* now states what is built. The framed H1 kept first the slots of the runs that hold the most, since "the wide run can start only as the wide holder ends in any case". That is false of a run that can start without the widest: one that asks 3 beside a run of 7 and small ones would wait for the run of 7. So the run keeps first the slots of each run it cannot start without, then those of the runs that hold the fewest, the one that began first before the others, then free slots, and one whose holder gives no line last. In #2223's scene both orders give the same slots. Judged against S9, which holds under either.

**Three more things differ from the framed H1:**

- **A run that asks one slot names none.** The framed H1 had it name every slot but one. It keeps no free slot from anybody while it waits, and each later run it named a slot to would only start before it.
- **`spare` gets shorter by one slot for each kept slot whose holder is found suspended**, so it does not always hold every slot but as many as the run asks. The run then waits for either of the two. A slot it once kept is never named afterwards, which is what the bound stands on.
- **The run with the turn takes spare slots itself where they are free and complete what it asks.** The framed H1 had it bind only slots it does not name. Without this, a wide run would wait for a slot it kept while enough stand free that nobody took.

**A gap of the frame: a place of the line now says how many slots its run asks**, in a field `asked`. S10 and *Cases left out* have nobody pass a run that asks every slot, and the frame gave a run behind it no way to know. H3 now holds it. A line without the field is an older launcher's, and counts as one that may ask every slot, so nobody passes it (S14). While a place of the line is held and cannot be asked, no run behind it passes either. The round reads it, and so does every launcher that waits.

**A run asks the turn's port once more before it keeps spare slots.** The list it read can be 10 s old, and the turn may have gone to a run that needs those slots. It costs one connection for each run that starts so.

**Choices the frame left to the build.** The sentence of a run that starts so is "takes 1 of the machine's 10 slots that … does not need while it waits for its own." New spare slots are read at the next reading and not pushed: a push needs a second message on a connection whose reader takes one line, and older launchers read those connections too.

**Which runs a waiting run names changed with it.** A run with the turn names the runs whose slots it waits for, and no longer each run that holds a slot, so the case of R10 in `apps/desktop/test/suite-turn.test.ts` expects one sentence where it had two.

**R3 is built as its table says.** Each `stands` row was read against the build and holds.

**Seen red.** The breaks over the final modules at `6a0462580`, each run of the cases with `node apps/desktop/scripts/test-in-electron.mjs <files> --bail 1`, over `test/suite-spare.test.ts` for the first call and over it, `test/suite-line.test.ts` and `test/suite-turn-slots.test.ts` for the other two:

```
agentic mutate apps/desktop/scripts/suite-spare.mjs --replace … (each check of the field `spare`; a line with no `asked` taken as one that asks few; a run of every slot passed; the slots a run of one names; the order of what is kept, five breaks of it; the order of what is named; none tried where fewer are named; no stop at as many as it asks; the last question dropped; what it got kept where it is too little)
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (34.2s)
agentic mutate apps/desktop/scripts/suite-turn.mjs --replace … (a run that asks every slot passed; a line it could not read ignored; the old list trusted; the slots it took forgotten; a try at each place where one is made, taken out; the holder's new line not kept; the slots it named not let go, or still tried; the substitute for a suspended holder's slot; its own try of the free spare ones; no reading every 10 s; the runs it does not wait for named)
agentic mutate: 24 mutants, 23 red, 1 SURVIVED, 0 with no verdict (160.7s)
agentic mutate apps/desktop/scripts/suite-line.mjs --replace … (a place that could not be asked taken as read; the line read on after the run left it; no `asked` in the line; a run with no place that waits on; a connection left open; the runs before it never unknown)
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (52.1s)
```

The one that survived is the try at the first answer of a run that comes to the turn later, without which a waiting run starts one reading later. "asks each run that comes to the turn" got the count that fails on it, at `443ee587a`, over `test/suite-spare.test.ts`:

```
agentic mutate apps/desktop/scripts/suite-turn.mjs --replace '        if (tries) void takesSpare(place.before());' '' …
red: the cases failed against the mutation (exit 1)
```

**The runs.** `pnpm --filter @owlery/desktop run test` at `443ee587a` over the seven files of the *Verified by* cell with `citations`, `file-sizes`, `case-candidates`, `tests-reading` and `stand-ins`: exit 0, 191 passed. At `0eb7610ea`, over the other files `node apps/desktop/scripts/tests-reading.mjs` names for the change: exit 0, 264 and 143 passed. `node scripts/documents-check.mjs`: exit 0. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: exit 0, two lines, both `gated` in `apps/desktop/test/suite-turn.test.ts`. Those two cases start launchers over every file of a layer and need a machine with a slot more than such a run asks, as the cases beside them do. `test/suite-spare.test.ts` holds the same promises with no such need.

**The account of the search.** The facts are who starts before whom among the runs that wait, which slots a run with the turn holds, and which holders a waiting run names.

```
git grep -nE 'later run that would|later run that asks|later run of one file|before a later run|behind each run that began|order they began|turn while it waits|먼저 기다리기 시작한|기다리기 시작한 순서' -- docs scripts CLAUDE.md agentory/config.json apps/desktop
git grep -noiE ".{60}(waits? (for|behind) (a|the) (wide|whole|slot|turn|machine)|holds the turn|takes (its|their|the machine's|the) (turn|slots)|(turn|slots) (is|are) free).{70}" -- docs/testing.md docs/architecture.md docs/roadmap.md CLAUDE.md agentory/config.json scripts apps/desktop/scripts apps/desktop/vitest.config.mts apps/desktop/test
git grep -nE "which runs? holds?|hold(s)? what it waits|holds the slots it waits|어느 실행이 가지고|goes? past|passes (it|by|them)|지나쳐" -- docs/testing.md docs/testing.ko.md scripts apps/desktop/scripts 'apps/desktop/test/suite-*'
git grep -niE "free slots?|slots? (is|are|stands?|stand) free|enough (are|is) free|too few are free|빈 자리" -- docs CLAUDE.md scripts apps/desktop/scripts 'apps/desktop/test/suite-*' apps/desktop/vitest.config.mts
```

- `CLAUDE.md`, "Each run of the desktop suite takes its slots of the machine in the launcher": each run still does, and still waits while too few are free for it.
- `docs/testing.md` and `docs/testing.ko.md`, "which runs hold what it waits for": true of the build, which names those alone.
- `apps/desktop/test/suite-turn-slots.test.ts`, "names each run that holds what it waits for, once": its waiting run keeps both their slots, so it names both.
- `apps/desktop/scripts/suite-turn.mjs`, "binds free slots until it holds what it asks", and the sentences on a suspended holder: true of a run with the turn, and of one that went past it.
- The other lines of `apps/desktop/test/suite-line.test.ts` and `apps/desktop/test/suite-turn.test.ts`: they speak of a suspended run or of the order of the turn, which stay.
- `docs/architecture.md`, `docs/roadmap.md`, `scripts/gate.mjs`, the cases of the daemon and of the window, and `docs/design.ko.md`: they speak of the daemon's own turns, of a merge's turn, or of other things.

Cases that drive another program:
- `apps/desktop/test/suite-turn.test.ts` "starts a run of one file beside a run of the layer's every file": the start of the second launcher stands on the first one's vitest running, shown reached by the wait for its mark `a.started`, and that of the third by `b.started`; the read of what the third says stands on its sentence, shown reached by the wait for its first line; the read that it has not started stands on the same line, which it says while it waits; the read of its last lines stands on its start, shown reached by the wait for `c.started`.
- `apps/desktop/test/suite-turn.test.ts` "holds the turn while it waits for many slots": the start of the run that is killed stands on the second run's holding the turn, shown reached by the wait for its first line; the read of its sentence stands on its start, shown reached by the wait for `k.started`; the kill stands on which slot it holds, shown reached by the wait for a slot that gives its process id; the start of the next run stands on that slot's being free, shown reached by the exit of the killed launcher; the read of the slots stands on that run's start, shown reached by the wait for `c.started`; the last read of the slots stands on the second run's start, shown reached by the wait for `b.started`.
- none in `apps/desktop/test/suite-spare.test.ts`, `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts` and `apps/desktop/test/suite-ports.ts`: their changed cases call `takeSlots` in the case's own process, against servers of the case's own.
