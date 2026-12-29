# Phase 5: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## What this phase found

### Departures from the frame, and gaps filled

- **A run that went past the turn reads the line again before each try, and stands behind an earlier run that was suspended there and goes on.** H4 keeps the run's place and says nothing of such an earlier one. Without the reading the two would try for the same slots at once, and the later one could start first. Judged against S31, "none starts before one that came before it has its slots", and S4. The case is "stands behind an earlier run of the line that was suspended and goes on" of `apps/desktop/test/suite-line.test.ts`.
- **Gap filled: a slot whose holder gives another line, or closes each connection with none, is tried again every 10 s while the run waits for others.** H4 has such a slot count again once its holder gives its line or lets it go. No connection to a program of that kind stays open to tell of either. The proofer reads it.
- **`behindSays` of `apps/desktop/scripts/suite-turn.mjs` names the first run of the line as "the next in the line", where phase 1 wrote "the next to take the turn".** That run may have gone past the turn, and then takes its slots without it. Row 11 of *Alternatives considered* leaves the words to the build.
- **The case tagged R13 on a program that holds the turn's port has a new title**, "holds its slots where another program holds the turn's port (R13, S33 of #2170)", since the old one states the old behaviour. The fourth of the rows of `## Removes` and R4 quote the old title.
- **A comment of `apps/desktop/scripts/test-in-electron.mjs` said that a run starts beside a holder that gives no line within 2 s.** The search of R4 does not print it. It now says when.

### Choice taken from a `left to the build` row

- **Row 19.** A run that went past the turn does not take the turn's port once it frees, and says nothing as it goes past. Its place in the line orders it, and no later run binds that port before it has its slots. The sentence it has said names the holder of the turn, and its last one says whether it holds its slots.

### For phase 3

- `apps/desktop/scripts/suite-turn.mjs#takeSlots` gives `held: 0` where the run starts without its slots, whichever way it came to that, and `suiteTurn` hands on `release` alone, as before this phase.

### Runs

The run on the real path, on turn's ports of its own, with 10 slots, each time from the stop:

- A launcher of one `process` file held slot 1, one of five files held slots 2 to 6, and a second of five files waited. `SIGSTOP` went to the first. 25 s later the waiting one had not started and the other still ran. It ended after 121 s, and the waiting one started with 5 slots. A launcher of one more small file then started 2.7 s after its launch, with slot 2, and said nothing. The suspended one ended after `SIGCONT`.
- A launcher with `OWLERY_TEST_ALONE=1` held the 10 slots, one of a small file had the turn and waited, and two more waited in the line. `SIGSTOP` went to the one with the turn. The next one went past it 19 s later and said that it waits for the slots. The first ended after 94 s, and the two started in their order, each with one slot, the second 2 s after the first. The suspended one took its slot at `SIGCONT` and passed.

Three runs that the system refuses a place, so that no line orders them, went past the turn together and asked 3 of 4 slots each. In 15 rounds of 15 all three had their slots, one after another.

The narrow run took the 17 test files that read a changed module or hold the tree's rules on files. One case failed in it, S28's of `apps/desktop/test/suite-turn-slots.test.ts`, on a connection to one of its ports that stayed open for 30 s. A run over mutant 16 below stood on the same range of ports at that time, with a case that hung for 60 s, and a run of the line asks every port of its range, so that connection was the other run's as far as the times show. The two files of the cases passed in each of 8 runs with no mutant beside them, and the three files that this phase changed passed again after the mutants. `apps/desktop/test/suite-turn.test.ts` passed with `OWLERY_TEST_SLOW=1`.

`apps/desktop/test/suite-turn-slots.test.ts` takes about 8 s and `apps/desktop/test/suite-line.test.ts` about 7 s alone, past the budget of 5 s of their layer. The added cases wait out a holder that gives no line, 1 s each, which is what they check. The layer is the lightest there is.

### Seen red

The commands ran in `apps/desktop` of a clone, and `<scratch>` is the crafter's scratch folder. Each of the cases was `seen red` against the modules as phase 1 left them, and each command ended with the same line but for its time, given for S28:

```
agentic red --from f400ad447 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --reporter=verbose -t S28" scripts/suite-turn.mjs scripts/suite-port.mjs
agentic red: red (exit 1 with the paths as f400ad44 holds them, exit 0 at HEAD 47cfc571; 0 of 2 paths did not stand at f400ad44, and 0 files of HEAD's were taken out; 36.2s)
```

The same command with `-t S29`, `-t S30`, `-t S31`, `-t S32` and `-t S33` failed in each case of that tag, three of them for S31 and two for S32.

The case tagged R13 on the turn's port, in a process of its own, `seen red` in the same way:

```
agentic red --timeout 2400 --from f400ad447 --tests "node scripts/test-in-electron.mjs test/suite-turn.test.ts --reporter=verbose -t S33" scripts/suite-turn.mjs scripts/suite-port.mjs
agentic red: red (exit 1 with the paths as f400ad44 holds them, exit 0 at HEAD fcafefcb; 0 of 2 paths did not stand at f400ad44, and 0 files of HEAD's were taken out; 76.1s)
```

How a run counts its slots, goes past the turn and hears a holder again, at `70282f3b5`. This breaks the seams between `suite-turn.mjs#takeSlots` and `suite-line.mjs#joinLine` and between it and `suite-port.mjs#watch` too:

```
agentic mutate scripts/suite-turn.mjs --timeout 150 --out <scratch>/m-turn --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1" --replace '    if (!hasTurn) await place.first();\n' '' --replace '  if (hasTurn) place.leave();' '  place.leave();' --replace '    if (!hasTurn) letGo();\n' '' --replace '    if (retry) await within(woken, RETRY_MS);' '    if (false) await within(woken, RETRY_MS);' --replace '    else if ([...unanswered.values()].includes(null)) await within(woken, readAgainMs);\n' '' --replace 'if (slots - unanswered.size < asked) return' 'if (unanswered.size > 0) return' --replace 'if (slots - unanswered.size < asked) return' 'if (slots - unanswered.size <= asked) return' --replace 'const retry = (await Promise.all(unknown.map(asksAt))).includes(true);' 'let retry = false;\n    for (const slot of unknown) if (await asksAt(slot)) retry = true;' --replace '        if (again !== null) cannotHave(slot, again);\n' '' --replace '      if (unanswered.get(slot) === socket) unanswered.delete(slot);\n      wake();' '      wake();' --replace '      if (unanswered.get(slot) === socket) unanswered.delete(slot);\n      wake();' '      if (unanswered.get(slot) === socket) unanswered.delete(slot);' --replace '    if (answer.kind === "foreign") unanswered.set(slot, null);\n' '' --replace '    if (answer.kind === "holder") {\n      unanswered.delete(slot);' '    if (answer.kind === "holder") {' --replace '    for (const socket of unanswered.values()) socket?.destroy();\n' '' --replace '      silent?.socket.destroy();\n' '' --replace '    if (!(await turnHolder.freed)) break;' '    await turnHolder.freed;' --replace 'if (held.has(slot) || watched.has(slot) || unanswered.get(slot)) continue;' 'if (held.has(slot) || watched.has(slot)) continue;' --replace '    if (answer.kind === "gone") return !unanswered.has(slot);' '    if (answer.kind === "gone") return true;' --replace 'return without(foreignSays(holder.words, Math.min(...unanswered.keys())));' 'return without(foreignSays(holder.words, port));'
agentic mutate: 19 mutants, 17 red, 2 SURVIVED, 0 with no verdict (589.8s)
```

The third survived, a run without the turn that keeps the free slots while it waits. The case "waits past a holder of the turn that gives no line" read the slot as it freed, before the run had tried it. It reads it now once the run has, and the break is red at `fcafefcb0`, with the three others that the case holds. The eighteenth survived too: a run asks a program that closes each connection each 20 ms in place of each 10 s. It costs processor time and changes no result, and no case holds it.

```
agentic mutate scripts/suite-turn.mjs --timeout 150 --out <scratch>/m-turn2 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1" --replace '    if (!hasTurn) letGo();\n' '' --replace '  if (hasTurn) place.leave();' '  place.leave();' --replace 'if (slots - unanswered.size < asked) return' 'if (unanswered.size > 0) return' --replace 'if (slots - unanswered.size < asked) return' 'if (slots - unanswered.size <= asked) return'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (145.4s)
```

`suite-port.mjs#watch`, at `70282f3b5`. The one that survived costs one question to a port that is free already:

```
agentic mutate scripts/suite-port.mjs --timeout 150 --out <scratch>/m-port --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1" --replace '    if (again.kind === "silent" && !free) return again;\n' '' --replace '    if (free) return null;\n    const again' '    const again'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (81.8s)
```

In these commands a line break within a pair is written `\n`.

### The search for sentences the change made false

The facts are what a run does where a holder gives no line, what `suite-port.mjs#watch` gives, and which run is next in the line.

```
git grep -nE "starts? without (its|the machine's) slots|gives no holder's line within|it gives none within|gave its line no more|eaves the line, binds|without its slots" -- docs apps scripts CLAUDE.md
git grep -nE "next to take the turn|another program's after|as another program's|starts beside it" -- . ':!agentory'
git grep -niE "suspended (run|holder)|is suspended|Ctrl-Z" -- docs apps/desktop/scripts scripts CLAUDE.md apps/desktop/role-bundle
git grep -nE "자리 없이|멈춰 세워진" -- docs
git grep -nE "waits while (any|too few)|while too few are free|slot is held" -- docs apps/desktop/scripts CLAUDE.md
```

- `docs/testing.md` *How a run is measured*'s rule on a run that measures, "it waits while any slot is held", with its Korean edition: it stands, since it says what such a run asks and the rule on the slots says what a suspended holder changes.
- `apps/desktop/test/suite-line.test.ts` and `apps/desktop/test/suite-turn-slots.test.ts`, the titles that hold "starts without its slots": each names a case whose run needs the slot or is refused a port.
- `apps/desktop/scripts/suite-port.mjs`, "before it reads the port as another program's", and `apps/desktop/scripts/suite-line.mjs` on a run suspended in the line: both state what stays.
- `apps/desktop/test/screenshots-folder.ts` and `apps/desktop/test/daemon-restart.test.ts`: each speaks of another port and another program.

Cases that drive another program:

- `apps/desktop/test/suite-turn.test.ts` "holds its slots where another program holds the turn's port": the read of what the launcher said and of the slot's line stands on the launcher holding its slots, shown reached by the `until` on vitest's mark, since vitest starts after that; its end stands on the case's own `a.go`.
- none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`, `apps/desktop/test/suite-ports.ts`: their cases call the modules in the case's own process, on ports the case listens on itself.
