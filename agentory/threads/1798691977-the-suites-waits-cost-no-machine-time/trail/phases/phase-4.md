# Phase 4: 1798691977-the-suites-waits-cost-no-machine-time

## What this phase found

**The count of the real path.** 20 processes that call `takeSlots`, one more each 0.3 s, each asking one slot of ten and holding it for 10 s, behind one that holds every slot for 21 s, on ports of the probe's own, at the launcher's own times. The count is of connections that opened, refused ones left out, taken in each process. `<scripts>` is `apps/desktop/scripts` of `786e80b0d` or of `7db02d508`, from `git archive`.

```
node test_tmp_count.mjs <scripts> <out>
```

| | Base | Branch |
|---|---|---|
| Connections in all | 2,372 | 429 |
| Of those, to places of the line | 2,250 | 350 |
| Before the holder ended, and after | 592 and 1,780 | 247 and 182 |
| In the busiest second | 1,523 | 98 |
| Ports in `TIME_WAIT` as the probe began, and at most | 436 and 2,561 | 26 and 451 |

In both, every run held its slot and they started in the order they came. The base's total is not `frame/grounding.md` F16's 2,797, whose scene the frame does not give in full, so the two totals of this table are what compare.

**Runs that are killed and suspended, and launchers of two builds.** Eight processes that each ask every slot behind a holder, at the launcher's own times. The fourth was killed, the second and the fifth suspended in the line, and those two went on once the others had ended. With the branch's modules, with the base's, and with the two mixed, the order was 1, 3, 6, 7, 8, then 2, 5, and no process was left. With the branch's modules the seventh and the eighth each started 3 s after the one before them ended, and with the base's at once: from the time that one leaves the line, they ask the two suspended runs one after the other, 2 s each. Where that one waits for its slots or runs for longer than that, nothing is added.

**The build reuses `suite-port.mjs#watch`**, which the holders of the turn and of the slots are already watched by. It asks one holder again every 10 s, hears at once that it left, and gives the answer of one that is silent. It now takes the time of the first question. A question to the nearest run that fails no longer counts as that run having left, because the connection to it still stands.

**A port that cannot be asked was taken into this phase by the orchestrator, after the phase's first hand-back.** The frame did not hold it then, and holds it since `a1aca87d8` as *Scope* item 8: `frame/design.md` *Scope* had no item for it and *Rule changes* no row for the sentences the build wrote into `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*. `suite-port.mjs#ask` gave "nobody there" for every connection that failed. It now gives that for `ECONNREFUSED`, for `ECONNRESET` and for a connection closed with no line, and "unasked" with the code for any other error. What each caller makes of "unasked":

| Caller | What it takes the port for | What ends it |
|---|---|---|
| The reading of the line, `suite-line.mjs#joinLine` | It tries to bind the place, which needs no connection. A place that binds is held by nobody and is let go again. One that does not is held by a run that may stand before this one, so this run does not go on, and asks those places alone again every 10 s | The place answers, or frees, or could not be asked for 2 minutes |
| The same for a run that has no place yet | A place it cannot take, as before | Its next try to take a place, every 10 s |
| The question who holds the turn, once the turn's port did not bind | Held: the run tries to bind it again every 10 s, and the 2 s a silent holder has do not count | As above; the run then goes past the turn as past a suspended holder |
| The question who holds a slot that did not bind | Held, and not one the run cannot have, so it goes on waiting, and binds the slot at once it tries it free | As above; the slot then counts as a suspended run's |
| The watch of a holder that gave its line, `suite-port.mjs#watch` | Nothing: its connection stands, and tells when it leaves | The holder leaves, or answers no question that reaches it |
| The question who holds the turn, for the sentence a run says as it joins the line | The sentence names the next of the line, as where the turn has no holder | It is asked again once the run is first |

**A reset connection counts as nobody.** A run that is ending gives one. The turn and the slots are tried again after 20 ms, and bounded by the 2 s a holder has to give its line, as before.

**The bound is 2 minutes**, `UNASKED_MS`, counted for each port from the first question that failed, and anew once the port answers or the run's questions break off. macOS keeps the port of a closed connection for 30 s, so a shortage has four times that to pass. Where the error stays, the line, the turn and the slots can each take the 2 minutes and one more reading.

**A reading leaves out the run's own place**, which it asked too. That is one connection less for each reading, and a run that can ask nothing does not take its own place for another's.

**What the frame leaves open, and what was taken.** Neither is a departure:

- **The next nearest run is asked at once as the nearest leaves or is passed.** S15 gives the two other events and is silent on this one. A wait of 10 s more would have let a suspended run hold the turn up by 12 s at each start behind it, in place of 2. In a line that empties from its front it costs no connection. The round reads it.
- **A place that gave no line and speaks up later is asked as the line is read next, and not at once.** S15 permits a reading of the whole line there. While another run stands before this one, that reading changes nothing. On a loaded machine many runs answer late, and each late answer would have cost a whole reading.
- **A run that finds every place held asks each of the runs once, and only tries the places again after that.** S15 speaks of a run that waits in the line, and this one waits for a place in it. It read all 64 places each 10 s and each time one left, which is the same fault. The round reads it.

**One case that stood was changed**, since it counted the connections of a run that is not the nearest: `apps/desktop/test/suite-line.test.ts` "waits for no program on a place that is no run of the line" waited until the second run was asked anew as the first left.

**Seen red.** The breaks of the port that cannot be asked, at `e7a1a6d98`, with `--tests "pnpm --filter @owlery/desktop run test test/suite-line.test.ts test/suite-turn-slots.test.ts --reporter=verbose -t 2223"`, each case with the error given by a stand-in's connection (`apps/desktop/test/suite-ports.ts#connecting`):

```
agentic mutate apps/desktop/scripts/suite-port.mjs --replace … (every failed connection read as nobody, as at the base; a reset one read as unasked; a free port read as held; the answer given before the port is let go)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (175.5s)
agentic mutate apps/desktop/scripts/suite-line.mjs --replace … (its own place asked; a place that could not be asked not asked again; no rest between two such readings; the nearest run passed where it cannot be asked)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (355.4s)
agentic mutate apps/desktop/scripts/suite-turn.mjs --replace … (no bound; a bound that is out at once; the sentence said each time; the 2 s of a silent holder counted on; no reading every 10 s for a slot; the bound not begun anew; the reason left out of the last sentence)
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (278.3s)
```

The one that survived had no case. "counts the time it cannot ask a holder anew" was written for it, and at `2f9691393`, over `test/suite-turn-slots.test.ts`:

```
agentic mutate apps/desktop/scripts/suite-turn.mjs --replace 'if (answer.kind !== "unasked") unasked.delete(at);' '' …
red: the cases failed against the mutation (exit 1) (42.7s)
```

The cases of the line's questions, against the base's two modules: four of the six fail on their counts. The other two hold what the base did too: a silent run that speaks while another stands before the run, and every run before it leaving at once.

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

**The runs.** `pnpm --filter @owlery/desktop run test` over `suite-line`, `suite-turn-slots`, `suite-turn`, `suite-ended-runs`, `installed-electron`, `reader-rows`, `tests-reading`, `citations`, `file-sizes`, `launcher-list`, `screen-lock`, `suite-environment-reads`, `case-candidates`, `stand-ins`, `suite-environment` and `suite-folder-runs` at `7db02d508`: exit 0, 186 passed. `node scripts/documents-check.mjs`: exit 0. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: exit 0, no line.

**R4 is built as its table says.** Each `stands` row was read against the build and holds.

**The account of the search.** The facts are which runs a waiting run asks and when, and what a connection that failed says of a port.

```
git grep -nE 'is asked again every|asks no place|passed within 15|15초 안에|asks it again|Asks every place' -- docs/testing.md docs/testing.ko.md apps/desktop/scripts 'apps/desktop/test/suite-*'
git grep -niE "two readings|asks? (the|every|each|no) (line|place|port|run)|line (is read )?again|asked again|asks? it again|reads? the (line|places)|whole line|줄을 다시|다시 묻" -- docs/testing.md docs/testing.ko.md docs/architecture.md docs/architecture.ko.md CLAUDE.md scripts apps/desktop/scripts 'apps/desktop/test/suite-*' apps/desktop/test/installed-electron.test.ts
git grep -nE "suspended run|멈춰 세워진 실행|nobody (was )?there|held by nobody|kind (===|!==) .gone" -- docs/testing.md docs/testing.ko.md apps/desktop/scripts 'apps/desktop/test/suite-*'
```

- `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, "asks its holder for the line again about every 10 seconds": it speaks of the holder of the turn or of a slot, which this phase leaves.
- `apps/desktop/test/suite-ports.ts`, "a run of the line asks every port of its line": a reading of the whole line still does.
- `apps/desktop/scripts/suite-port.mjs`, "asked again and gives no line", and `apps/desktop/test/suite-line.test.ts`, where its older cases say that a run asks or reads the line again: each is true of the build.
- `docs/testing.md` and `docs/testing.ko.md`, where they say how a suspended run is found and passed, and each comment of `suite-turn.mjs` and `suite-line.mjs` that does: a holder that takes a question and gives no line is still found so.
- `docs/architecture.md` and `docs/architecture.ko.md`, `docs/testing.md` lines on `case-candidates.mjs --new`, and `apps/desktop/scripts/suite-ends.mjs`: they speak of other lines, questions and readings.

Cases that drive another program: none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts` and `apps/desktop/test/suite-ports.ts`: their changed cases call `takeSlots` in the case's own process, against servers of the case's own.
