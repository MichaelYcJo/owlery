# Phase 1: 1798903942-the-number-of-agents-counts-all-their-memory

## What this phase found

The frame holds: each statement it lists stood where it says.

**Taken from the rows `left to the build`:**

- `apps/desktop/src/daemon/footprint.ts` gives `startFootprint`, which starts one run and returns what ends it, `printedOf`, the same as a promise for the agents, and `bytesByProcess`, the bytes by process id. The probe of `apps/desktop/src/daemon/machine.ts` that replaces `ps` is `footprint`. The sum of a heavy command and what it started stays `footprintOf` of `apps/desktop/src/daemon/command-memory.ts`, so the import of `apps/desktop/test/ps-stand-in.ts` did not move.
- One reading of the agents may take 10 s, the limit a heavy command's reading has. 24 processes took under 1 s (`frame/grounding.md` F5), and the next reading comes after 60.
- No further place that says an agent's memory is resident, or read with `ps`, was found beyond the searches of `frame/design.md`. The file's head of `apps/desktop/test/process-list.test.ts` is named there.

**A departure: the cases of the short window in `apps/desktop/test/machine-dialog.test.ts` scroll the dialog to its top after they open it.** The frame's row on the sentence says it grows by one line. With that line the dialog is 877 points tall in the 868 it has in a window of 1440 by 900, the app's own size, where it stood in 862 without it, `calculated` from the line of 15. So a refusal shown in an earlier case scrolled it by 1, the dialog opens at the scroll it closed at, and the three cases of the short window failed on their own condition that it stands at its top. The dialog kept its scroll before this work too. The spacing was left: the same height was reached before this work once a worktree is measured, whose sentence then takes a second line (`read`, from the sentences' lengths). `gaps.md` *Not done* says it, and the view `machine` of the screenshot run shows it.

**The run on the real path** (`executed` at `e992facf5`, after which only comments of the product's code changed). A script that is not committed bundled `readMachine` of `apps/desktop/src/daemon/machine.ts` with no stand-in, gave it nine processes of the Mac and read the same ids with `footprint --swapped -f bytes` right after. It read ids, program names and figures alone, started no agent, put no load on the Mac and ended in 2.0 s; the reader took 237 ms. In MB of 1,048,576 bytes:

| Process | Resident memory | The daemon's reader | `footprint --swapped` | Of it compressed |
|---|---|---|---|---|
| Claude Code, a small process | 13.3 | 3.1 | 3.1 | 0.0 |
| Claude Code | 112.8 | 191.7 | 191.7 | 139.9 |
| Claude Code | 589.9 | 566.2 | 566.2 | 155.1 |
| Claude Code | 164.6 | 165.6 | 165.6 | 96.2 |
| another program | 109.6 | 261.3 | 261.3 | 152.1 |
| another program | 95.5 | 129.4 | 129.4 | 89.2 |
| another program | 28.7 | 93.7 | 93.7 | 81.6 |
| another program | 20.7 | 67.0 | 67.0 | 51.1 |
| another program | 51.2 | 63.3 | 63.3 | 46.5 |

Each figure of the reader is within 0.01% of the other, where the cell asks for a twentieth. For the first half of *Done when*, `apps/desktop/measurements/agent-memory.md` was read against F1 to F7 of `frame/grounding.md`, and each of its figures stands there.

**Mutations.** `<out>` is a folder outside the repository. Each run had `OWLERY_TEST_AT_ONCE=2,1`.

Of `machine.ts`: a process nobody asked for let through, the kilobytes rounded down, a process that holds nothing let through, the bare number of an earlier build taken, a number not above 0 taken, and the file written as bare numbers.

```
agentic mutate apps/desktop/src/daemon/machine.ts --replace "pids.flatMap((pid) => ((read.get(pid) ?? 0) > 0 ? [[pid, Math.ceil(read.get(pid)! / 1024)] as const] : []))" "[...read].map(([pid, bytes]) => [pid, Math.ceil(bytes / 1024)] as const)" --replace "Math.ceil(read.get(pid)! / 1024)" "Math.floor(read.get(pid)! / 1024)" --replace "(read.get(pid) ?? 0) > 0" "read.has(pid)" --replace "const kilobytes = json.map((entry) => (Object(entry)" "const kilobytes = json.map((entry) => typeof entry === \"number\" ? entry : (Object(entry)" --replace "Number.isInteger(each) && each > 0" "Number.isInteger(each)" --replace "({ footprintKilobytes: kilobytes }))" "kilobytes)" --tests "pnpm --filter @owlery/desktop run test --bail 1 test/machine.test.ts" --out "<out>/mutants-machine"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (14.3s)
```

The case of S1 on real processes, seen red with the agents read by resident memory again: it gave 75,840 KB where the case allows 32,768.

```
agentic mutate apps/desktop/src/daemon/machine.ts --replace "(pids) => printedOf(pids)," "async (pids) => pids.map((pid) => `x [${String(pid)}]: 64-bit    Footprint: ${String(Number(execFileSync(\"/bin/ps\", [\"-o\", \"rss=\", \"-p\", String(pid)], { encoding: \"utf8\" })) * 1024)} B (ps)`).join(\"\\n\")," --tests "pnpm --filter @owlery/desktop run test --bail 1 test/agent-memory.test.ts -t mirror" --out "<out>/mutants-ps"
red: the cases failed against the mutation (exit 1) (4.8s)
```

Of `footprint.ts`: a failed run's print taken, no limit, a refused start thrown on, another program started, the descendants not asked for, and a reading not ended.

```
agentic mutate apps/desktop/src/daemon/footprint.ts --replace "read(error === null ? printed : null)" "read(printed)" --replace "timeout: limitMs, killSignal" "killSignal" --replace "    read(null);
    return () => undefined;" "    throw new Error(\"refused\");" --replace "const FOOTPRINT = \"/usr/bin/footprint\"" "const FOOTPRINT = \"/usr/bin/false\"" --replace "descendants ? [\"-t\"] : []" "[]" --replace "    child.kill(\"SIGKILL\");" "" --tests "pnpm --filter @owlery/desktop run test --bail 1 test/agent-memory.test.ts test/heavy-run-memory.test.ts" --timeout 200 --out "<out>/mutants-footprint"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (75.6s)
```

The seams of `command-memory.ts` to `footprint.ts`: an answer without the command's process taken, several lines with no sum taken, a sum of nothing taken, and the call without what descends from the command.

```
agentic mutate apps/desktop/src/daemon/command-memory.ts --replace "if (asked === undefined) return null;" "" --replace "summed.length === 0 && each.size === 1" "summed.length === 0" --replace "bytes === 0 ? null : bytes" "bytes" --replace "descendants: true, " "" --tests "pnpm --filter @owlery/desktop run test --bail 1 test/heavy-run-memory.test.ts" --out "<out>/mutants-command"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.8s)
```

Of `daemon-machine.ts`: a reading that came after the close kept, and the field of H2 not sent.

```
agentic mutate apps/desktop/src/daemon/daemon-machine.ts --replace "    if (this.closed) return;
    let changed = false;" "    let changed = false;" --replace "countsCompressed: true, " "" --tests "pnpm --filter @owlery/desktop run test --bail 1 test/daemon-machine.test.ts -t 'S5|scenario 1'" --out "<out>/mutants-daemon"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (28.5s)
```

Of `apps/desktop/src/shared/machine.ts`: the sentence said without the field, and left out in each of the sentence's three ends.

```
agentic mutate apps/desktop/src/shared/machine.ts --replace "agents.countsCompressed === true ? \"" "true ? \"" --replace 'holds no agent at ${each}.${compressed}' 'holds no agent at ${each}.' --replace '${memory}, fewer than ${cores}.${compressed}' '${memory}, fewer than ${cores}.' --replace '"fewer than"} ${memory}.${compressed}' '"fewer than"} ${memory}.' --tests "pnpm --filter @owlery/desktop run test --bail 1 test/machine.test.ts" --out "<out>/mutants-shared"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.6s)
```

**The search of the changed facts.** By what an agent's memory is read, what its file holds, the agents' sentence and the start of `footprint`:

```
git grep -nE "resident|one `ps`|rss=|residentOf|ps\(pids|memory of an agent|last twenty it measured|마지막으로 잰 스물" -- docs apps/desktop/src apps/desktop/test apps/desktop/scripts scripts README.md CLAUDE.md
git grep -niE "an agent's memory|agents' memory|memory of (the|an|each) agent|agent's own process" -- docs apps/desktop/src apps/desktop/test apps/desktop/scripts README.md
git grep -nE "agent-memory\.json|measuresRead|/usr/bin/footprint|footprintOf|MachineProbes" -- docs apps/desktop/src apps/desktop/test
git grep -nE "MB an agent|Pick<Machine\[\"agents\"\]" -- docs apps/desktop/src apps/desktop/test
```

- `apps/desktop/src/daemon/machine.ts`, "which counted resident memory": stands, of the numbers of an earlier build.
- `docs/architecture.md` and `docs/architecture.ko.md` *Memory design*: the changed rule itself.
- `docs/architecture.md` and its Korean edition, the table that gives one process of Claude Code 345 to 679 MB, and `docs/product.md` with its own: stand, a range measured on a date, which the 679 MB before five agents are measured comes from.
- The heads and comments that name the agents' memory and not how it is read, in `apps/desktop/src/daemon/daemon-machine.ts`, `apps/desktop/src/daemon/daemon-parts.ts` and the tests: stand.

**Runs.** The command of the phase's *Verified by* cell with `test/agent-memory.test.ts`: 11 files, 215 cases passed. `test/machine-dialog.test.ts` under `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`: 17 passed. Beside the cell, the test files that read the changed units: `citations`, `file-sizes`, `reader-rows`, `tests-reading`, `daemon-machine-panes`, `machine-du`, `disk-hold`, `view-connection`, `chain-gate` and `ready-setup-run-pty`, 106 cases passed, and `dialog-foot` and `usage-hold-view`, 8 passed. `pnpm run typecheck` and `node scripts/documents-check.mjs` exit 0. `apps/desktop/test/agent-memory.test.ts` reaches no file of the repository by its path, so `scripts/suite-reads.mjs` takes no row.

Cases that drive another program:

- `apps/desktop/test/agent-memory.test.ts` "leaves out the pages that only mirror a file": the reading of the process that maps the file stands on the file's pages in its resident memory, shown reached by the `until` on what `/bin/ps` gives of it; the process reads the pages until the case ends it
- `apps/desktop/test/agent-memory.test.ts` "gives no measure and no error where": each read stands on the end of the stand-in, shown reached by the await of `memoryOf`
- `apps/desktop/test/agent-memory.test.ts` "gives no measure and no error where the program does not end in its time": the read of the signal that ended the stand-in stands on its end, shown reached by the await of `memoryOf`, which settles at the program's close
- `apps/desktop/test/machine-dialog.test.ts` "keeps a cap a person types and saves with no scroll first", "shows the refusal of a Save pressed with no scroll first" and "scrolls a field the keyboard's Tab reaches": the scroll to the top stands on the open dialog, shown reached by the `until` in `open`; the read of the heights and the scroll stands on the scroll, which the page sets before it answers
- `apps/desktop/test/machine-dialog.test.ts`, the cases that compare the agents' sentence: each read stands on the open dialog, shown reached by the `until` in `open`
- none in `apps/desktop/test/machine.test.ts`, `apps/desktop/test/state-file-stores.test.ts`: units and stores in the case's own process; `apps/desktop/test/process-list.test.ts`: a case removed alone; `apps/desktop/test/daemon-machine.test.ts`, `apps/desktop/test/daemon-machine-queue.test.ts`: a daemon in the case's own process, whose reading the case holds, and the new case's close comes after the `until` on a reading under way
