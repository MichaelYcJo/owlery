# Phase 1: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## What this phase found

### Departures from the frame, and gaps filled

- **A run that is the first of the line and waits for a run that holds the turn reads the line right before each try to take the turn, and not every 10 s.** H1 of `frame/design.md` has a run read the line at least each 10 s. That holds while a run stands before it. With none before it, nothing another launcher or a person sees turns on such a reading, since the run reads the line again before it binds the turn's port. Judged against H1, "binds the turn's port only while it reads no run before it".
- **A second new module, `apps/desktop/scripts/suite-port.mjs`, that the frame does not name.** The turn, the slots and the line hold and ask ports in one way, and the line cannot take that from `suite-turn.mjs`, which imports the line. The functions moved there from `suite-turn.mjs`. One of them changed: a program that takes a connection and gives no line is an answer of its own, so a suspended run is noticed when it goes on. `scripts/suite-reads.mjs` has a row for each of the two modules.
- **Gap filled: the `is` of a place's line is `suite-turn`, as a holder's is**, and `turn` tells a place from a slot or a turn. H1 names the field and not its value. A launcher that finds such a line on its own turn's port reads it as a holder of the turn, which only a turn's port within another turn's places can bring about, so only ports that a case chooses. The proofer reads it.
- **Gap filled: where a program holds one place and the system refuses all others, the run goes on with no place.** S9 states the two arms apart. A wait for a place that a program keeps would have no end. The case of S9 holds it.

### Choices taken from `left to the build` rows

- **Row 11, the words.** A run says `waits for the machine behind <n> runs: <words> in <folder> holds the turn since <time>`, or, where no run holds the turn at that moment, that the first run of the line `is the next to take the turn, and waits since <time>`. The holder of the turn counts among the runs before it. It says this once. The sentences on the slots stand, one for each holder of a slot.
- **Row 12, one by one or all at once.** A run binds the places one by one, and asks who holds them all at once.
- **Row 13, which program is asked again.** Each is asked at each reading, but for one that gave no line: its connection stays, and it is asked again once something comes on that connection. So it costs the wait for one line once in a run.
- **Row 14, a case's places.** `takeSlots` takes `places` and `readAgainMs` from a case, and `freePorts` of `apps/desktop/test/suite-ports.ts` looks for the turn, the slots and every place. That module holds what the cases of the turn, the slots and the line share, which two test files each had a copy of.
- **Row 15, further statements of R1.** None beside those the frame lists. The comment on the range of a case's ports now stands once, in `apps/desktop/test/suite-ports.ts`.

### For phases 2 and 3

- `apps/desktop/test/suite-turn.test.ts` takes its ports, its wait and the sentences of a run that waits from `apps/desktop/test/suite-ports.ts`.
- A run has left the line before it takes its slots, so nothing of the line stands once a run holds them.

### Runs

The run on the real path, on a turn's port of its own: a launcher with `OWLERY_TEST_ALONE=1` over `test/suite-turn.test.ts` held the 10 slots. Four launchers of `test/installed-electron.test.ts` started one after another, each once the one before had said that it waits. The first waited for the slots, and the second, third and fourth said that they wait behind 1, 2 and 3 runs. The second got `SIGKILL`. When the holder ended, the first, the third and the fourth said in that order that they start, and passed.

The narrow runs took the 18 test files that read a changed module or document, or hold the tree's rules on files and layers. The listing gives the whole suite for `scripts/suite-reads.mjs`, of which this phase adds two rows, so that path was left out of it and the broad gate reads the rest. `test/suite-turn.test.ts` passed once more with `OWLERY_TEST_SLOW=1`, which slows the process of the case and not the launchers it starts.

### Seen red

Each command ran in `apps/desktop`, and `<scratch>` is the crafter's scratch folder.

S1 in the case's process, `seen red` on the order, which was fourth, third, second, first:

```
agentic red --from 9c1ff3e2b --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts -t S1" scripts/suite-turn.mjs
agentic red: red (exit 1 with the paths as 9c1ff3e2b holds them, exit 0 at HEAD 8b477285a; 0 of 1 paths did not stand at 9c1ff3e2b, and 0 files of HEAD's were taken out; 3.1s)
```

The launchers in processes of their own, `seen red` on what each says, before the order is read:

```
agentic red --from 9c1ff3e2b --tests "node scripts/test-in-electron.mjs test/suite-turn.test.ts -t #2105" scripts/suite-turn.mjs
agentic red: red (exit 1 with the paths as 9c1ff3e2b holds them, exit 0 at HEAD 8b477285a; 0 of 1 paths did not stand at 9c1ff3e2b, and 0 files of HEAD's were taken out; 8.0s)
```

The whole of `test/suite-line.test.ts`, at `6938b86c6`: each case was `seen red` but the one that reads the constants of S4.

```
agentic red --from 9c1ff3e2b --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts" scripts/suite-turn.mjs
agentic red: red (exit 1 with the paths as 9c1ff3e2b holds them, exit 0 at HEAD 6938b86c6; 0 of 1 paths did not stand at 9c1ff3e2b, and 0 files of HEAD's were taken out; 94.3s)
```

How `takeSlots` stands in the line and what it says, at `8b477285a`, each `seen red`. This breaks the seam between `suite-turn.mjs#takeSlots` and `suite-line.mjs#joinLine` too:

```
agentic mutate scripts/suite-turn.mjs --timeout 120 --out <scratch>/m-turn --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1" --replace '    await place.first();\n' '' --replace '  line.since = Date.now();\n  place.leave();\n' '  line.since = Date.now();\n' --replace '      if (waitedSince !== null) return;\n' '' --replace '[...before, next].map' '[...before].map' --replace 'new Set([...before, next].map((line) => line.pid)).size' '[...before, next].length' --replace 'const next = turn ?? /** @type {HolderLine} */ (before[0]);' 'const next = /** @type {HolderLine} */ (before[0] ?? turn);' --replace 'turn === null ? "is the next to take the turn, and waits" : "holds the turn"' '"holds the turn"' --replace 'if (waitedSince === null) {' 'if (true) {' --replace 'refused: (at, code) => say(placelessSays(holder.words, at, code)),' 'refused: () => {},'
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (78.0s)
```

The line itself, at `f254e187b`. The two that survived, the late line read a second time and a check that a run does not ask its own place, held nothing, and `8b477285a` took both out:

```
agentic mutate scripts/suite-line.mjs --timeout 120 --out <scratch>/m-line --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1" --replace 'one.since < other.since ||' 'one.since > other.since ||' --replace 'one.pid < other.pid)' 'one.pid > other.pid)' --replace 'answer.line.turn !== turn ||' '' --replace '|| silent.has(port)) return' ') return' --replace '        note(port, late);\n' '' --replace '        before.delete(port);\n        wake();' '        before.delete(port);' --replace 'setTimeout(done, ms)' 'setTimeout(() => {}, ms)' --replace 'line.since = Date.now();' 'line.since = 1;' --replace 'if (failed !== null) {' 'if (false) {' --replace '        before.get(port)?.socket.destroy();\n        before.delete(port);' '' --replace '    place.release();' '' --replace 'free ? RETRY_MS : readAgainMs' 'readAgainMs' --replace 'port === own ||' '' --replace 'if (before.size > 0) await waits(inOrder());' '' --replace 'turn + slots + 1 + at' 'turn + slots + 2 + at'
agentic mutate: 15 mutants, 13 red, 2 SURVIVED, 0 with no verdict (485.5s)
```

What `8b477285a` changed there. The one that survived has a run that found every place held try again each 20 ms in place of each 10 s: it costs processor time and changes no order, and no case holds it.

```
agentic mutate scripts/suite-line.mjs --timeout 120 --out <scratch>/m-line2 --tests "node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts --bail=1" --replace '        answer.socket.destroy();\n        silent.delete(port);' '        answer.socket.destroy();' --replace 'silent.has(port)) return' 'false) return' --replace 'await within(woken, free ? RETRY_MS : readAgainMs);' 'await within(woken, RETRY_MS);'
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (38.9s)
```

In these commands a line break within a pair is written `\n`.

Cases that drive another program:

- `apps/desktop/test/suite-turn.test.ts` "starts the runs that wait in the order they began to": each launch after the first, and the kill and the end of a waiting launcher, stand on the launcher before it waiting, shown reached by the `until` on what that launcher said; the write of `a.go` stands on the two ended ones being gone, shown by the wait for their exits; the reads of the marks stand on the next launcher having started vitest and the one after it holding the turn, shown by the `until` on the mark and the `until` on what the later one says second; the read of the ports stands on each launcher's exit, awaited before it.
- `apps/desktop/test/suite-turn.test.ts` "takes no slot and no place in the line for a run of `logic` files alone" and "takes no slot and no place in the line inside a run": the read of the connections stands on vitest's start, shown reached by the `until` on its mark, since a launcher takes its place before that.
- `apps/desktop/test/suite-turn.test.ts` "of the runs started together": the read of what the waiter said stands on its waiting for the slots, shown reached by the `until` on that sentence.
- none in `apps/desktop/test/suite-line.test.ts`, `apps/desktop/test/suite-turn-slots.test.ts`, `apps/desktop/test/suite-ports.ts`: their cases call the modules in the case's own process, on ports the case listens on itself.
- none in the case "starts without its slots" for the turn's port of `apps/desktop/test/suite-turn.test.ts`: the change is in its call within the case's process.
