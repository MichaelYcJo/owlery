# Phase 4: 1798691977-the-suites-waits-cost-no-machine-time

## What this phase found

**The count of the real path.** 20 processes that call `takeSlots`, one more each 0.3 s, each asking one slot of ten and holding it for 10 s, behind one that holds every slot for 21 s, on ports of the probe's own, at the launcher's own times. The count is of connections that opened, refused ones left out, taken in each process. `<scripts>` is `apps/desktop/scripts` of `786e80b0d` or of `8eefc7c0c`, from `git archive`.

```
node test_tmp_count.mjs <scripts> <out>
```

| | Base | Branch |
|---|---|---|
| Connections in all | 2,372 | 469 |
| Of those, to places of the line | 2,250 | 389 |
| Before the holder ended, and after | 592 and 1,780 | 268 and 201 |
| In the busiest second | 1,523 | 146 |
| Ports in `TIME_WAIT` as the probe began, and at most | 436 and 2,561 | 523 and 789 |

In both, every run held its slot and they started in the order they came. The base's total is not `frame/grounding.md` F16's 2,797, whose scene the frame does not give in full, so the two totals of this table are what compare.

**Runs that are killed and suspended, and launchers of two builds.** Eight processes that each ask every slot behind a holder, at the launcher's own times. The fourth was killed, the second and the fifth suspended in the line, and those two went on once the others had ended. With the branch's modules, with the base's, and with the two mixed, the order was 1, 3, 6, 7, 8, then 2, 5, and no process was left. With the branch's modules the seventh and the eighth each started 3 s after the one before them ended, and with the base's at once: from the time that one leaves the line, they ask the two suspended runs one after the other, 2 s each. Where that one waits for its slots or runs for longer than that, nothing is added.

**The build reuses `suite-port.mjs#watch`**, which the holders of the turn and of the slots are already watched by. It asks one holder again every 10 s, hears at once that it left, and gives the answer of one that is silent. It now takes the time of the first question. A question to the nearest run that is refused, as where the ports are used up, no longer counts as that run having left, because the connection to it still stands. In a reading of the whole line a refusal still counts so, as at the base.

**What the frame leaves open, and what was taken.** Neither is a departure:

- **The next nearest run is asked at once as the nearest leaves or is passed.** S15 gives the two other events and is silent on this one. A wait of 10 s more would have let a suspended run hold the turn up by 12 s at each start behind it, in place of 2. In a line that empties from its front it costs no connection. The round reads it.
- **A place that gave no line and speaks up later is asked as the line is read next, and not at once.** S15 permits a reading of the whole line there. While another run stands before this one, that reading changes nothing. On a loaded machine many runs answer late, and each late answer would have cost a whole reading.
- **A run that finds every place held asks each of the runs once, and only tries the places again after that.** S15 speaks of a run that waits in the line, and this one waits for a place in it. It read all 64 places each 10 s and each time one left, which is the same fault. The round reads it.

**One case that stood was changed**, since it counted the connections of a run that is not the nearest: `apps/desktop/test/suite-line.test.ts` "waits for no program on a place that is no run of the line" waited until the second run was asked anew as the first left.

**Seen red.** Against the base's two modules, four of the six new cases fail on their counts. The other two hold what the base did too: a silent run that speaks while another stands before the run, and every run before it leaving at once.

```
agentic red --from 786e80b0d --tests "pnpm --filter @owlery/desktop run test test/suite-line.test.ts --reporter=verbose -t 2223" apps/desktop/scripts/suite-line.mjs apps/desktop/scripts/suite-port.mjs
agentic red: red (exit 1 with the paths as 786e80b0d holds them, exit 0 at HEAD 338e1e503; 0 of 2 paths did not stand at 786e80b0d, and 0 files of HEAD's were taken out; 10.3s)
```

From breaks at `8eefc7c0c`, with `--tests "pnpm --filter @owlery/desktop run test test/suite-line.test.ts --reporter=verbose --bail 1"`:

```
agentic mutate apps/desktop/scripts/suite-line.mjs --replace … (a known run asked again; the runs met before the run had a place kept; the next nearest not asked at once; the check that all left dropped; a passed run forgotten; the first of the line asked in place of the nearest; a silent place that spoke never asked; the run going on after a reading that found others; a run asked again that a reading had just asked; the run taken out by its connection's end alone; a suspended run waited for)
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (358.8s)
agentic mutate apps/desktop/scripts/suite-port.mjs --replace … (the time of the first question ignored; that time kept for every question)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (59.7s)
```

The one that survived is the break with `before.delete(port)` taken out. It changes nothing a case can read: the line after it closes the connection, whose end takes the run out of the same map. The two cases the base also passes were each seen red alone, "stands behind a run that gave no line" by the break of the silent place and "goes on where every run before it leaves" by the check that all left:

```
agentic mutate apps/desktop/scripts/suite-line.mjs --replace … --tests "pnpm --filter @owlery/desktop run test test/suite-line.test.ts --reporter=verbose -t 'goes on'"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (114.8s)
```

The survivor of that call is the run that goes on after a reading that found others, which "opens no connection as a run before it leaves" fails on, a case `-t 'goes on'` leaves out.

**The *Verified by* cell names `test/suite-spare.test.ts`**, which is phase 3's and does not stand here.

**The runs.** `pnpm --filter @owlery/desktop run test` over `suite-line`, `suite-turn-slots`, `suite-turn`, `suite-ended-runs`, `installed-electron`, `reader-rows`, `tests-reading`, `citations`, `file-sizes`, `launcher-list`, `screen-lock`, `suite-environment-reads`, `case-candidates` and `stand-ins` at `e6358074b`: exit 0, 162 passed. After it a comment and two times of the new cases changed, and `suite-line.test.ts` ran again: exit 0, 24 passed. `node scripts/documents-check.mjs`: exit 0. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: exit 0, no line.

**R4 is built as its table says.** Each `stands` row was read against the build and holds.

**The account of the search.** The fact is which runs a waiting run asks, and when.

```
git grep -nE 'is asked again every|asks no place|passed within 15|15초 안에|asks it again|Asks every place' -- docs/testing.md docs/testing.ko.md apps/desktop/scripts 'apps/desktop/test/suite-*'
git grep -niE "two readings|asks? (the|every|each|no) (line|place|port|run)|line (is read )?again|asked again|asks? it again|reads? the (line|places)|whole line|줄을 다시|다시 묻" -- docs/testing.md docs/testing.ko.md docs/architecture.md docs/architecture.ko.md CLAUDE.md scripts apps/desktop/scripts 'apps/desktop/test/suite-*' apps/desktop/test/installed-electron.test.ts
```

- `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, "asks its holder for the line again about every 10 seconds": it speaks of the holder of the turn or of a slot, which this phase leaves.
- `apps/desktop/test/suite-ports.ts`, "a run of the line asks every port of its line": a reading of the whole line still does.
- `apps/desktop/scripts/suite-port.mjs`, "asked again and gives no line", and `apps/desktop/test/suite-line.test.ts`, where its older cases say that a run asks or reads the line again: each is true of the build.
- `docs/architecture.md` and `docs/architecture.ko.md`, `docs/testing.md` lines on `case-candidates.mjs --new`, and `apps/desktop/scripts/suite-ends.mjs`: they speak of other lines, questions and readings.

Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`: its changed cases call `takeSlots` in the case's own process, against servers of the case's own.
