# Review round 1: 1798903942-the-number-of-agents-counts-all-their-memory

```aicd
target: f9a7e6057 against release/next
```

## Findings

### 1. On a Mac whose agents are large, the update raises the number of agents, and waiting sessions start above what the Mac held before

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/machine.ts:247`, `apps/desktop/src/shared/machine.ts:123`, `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/changelog.md:6`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_update.test.ts` in `apps/desktop` of a clone at 31bf4cdff and of one at f9a7e6057, the probe of the first row of *Probes*
```

Why it matters: `measuresRead` drops every number an earlier build kept, so the proposal goes back to 679 MB an agent until five agents are measured. On a Mac of 16 GB and 8 performance cores whose five measures stood at 1,400 to 1,500 MB, the base proposed 5, started five of eight sessions and queued three. The target proposes 8 on the same file and started all eight. At 1,500 MB each they hold 12 of the Mac's 16 GB, where the rule allows half.

- **The number comes back late.** Five agents are measured within a minute of their start, while they are small, so their measures still allow 8. The number falls to 5 only once one agent has grown past 1,024 MB again. Nothing over a cap is ended, so the extra sessions run to their end.
- **Who meets it.** A person who set no number, and whose highest old measure is over both 679 MB and the Mac's memory divided by twice its performance cores. The Mac of `apps/desktop/measurements/agent-memory.md` is not among them: it is proposed 8 before and after.
- **The frame's grounds do not reach it.** The `chosen` row of `frame/plan.md` says that an old figure can stand under or over the true one and nothing says which. For a figure over 679 MB the same measurement does say it. Resident memory is too large only by pages that mirror a file, 122 MB at a Claude Code process's start and 70 MB in the test process. So an old 1,500 MB means an agent that held well over 1,024. By `skills/code-review/SKILL.md` *A case the frame leaves out is run, and the frame's word does not settle it*, neither that row nor *Scope*'s "Out" settles the case, since the base gave 5 here.

The changelog already says the number can be higher for a while. It does not say that it can then be more than the Mac holds.

The fix below keeps what the old list is good for, a lower limit. It leaves out an old figure of 679 MB or less, which is where the issue's defect lies. It also owes H1, S6 and the `chosen` row, the rule in `docs/architecture.md` and its Korean edition, the sentence of `agentsSays` while the old figure stands, and the cases of `machine.test.ts` and `state-file-stores.test.ts` that hold an old list as no measure. Where the orchestrator judges a third form of entry too much for a state that one update brings, the changelog's sentence is the smaller change. It tells the person and does not take the harm away.

```text
In the code (the names `residentKilobytes`, `earlier` and `floorBytes` are NOT IN THE TREE):

1. machine.ts, measuresRead: of the bare numbers in the list, keep the highest that is over
   AGENT_BYTES_UNMEASURED / 1024, apart from the new measures. Leave out every other bare number, as now.
2. AgentMemoryStore: hold it as `earlier`, and write it as one entry {"residentKilobytes": n} at the head
   of the list, so a daemon that starts again still has it. An earlier build leaves that entry out, since
   it is no number. Drop it once AGENTS_KEPT new measures are kept, when the old list would have been
   pushed out too. kilobytes() gives the new measures alone, so `measured` counts as now.
3. shared/machine.ts, agentsProposal(reading, measured, floorBytes = 0):
     const taken = measured.length >= AGENTS_MEASURED_FIRST ? Math.max(...measured) : AGENT_BYTES_UNMEASURED;
     const perAgentBytes = Math.max(taken, floorBytes);
   and both callers in daemon-machine.ts (agentsCap, machineNow) pass the same floor.

Or, in changelog.md alone, after "After that it goes by what it measured.":
  Where your agents take much more than 679 MB, the number can be more than your Mac holds side by side
  until one of them has grown that large again. To keep the number you had, set it yourself under
  "Agents at once" in the Machine dialog.
```

```aicd
verdict: fixed d5110df71
answer: Neither paste-ready fix was taken; the orchestrator decided this one in `frame/plan.md` *Judgments of the run*. Until five agents are measured the proposal takes 679 MB, or the highest measure where that is larger, so on the finding's Mac the first reading of 1,500 MB brings the number from 8 to 5, and no form for the old figures is kept. The harm that is left: from the daemon's start after the update until one agent has grown past 1,024 MB and been read, that Mac is still proposed 8, and sessions started until then are not ended. `gaps.md` *Not done* and `changelog.md` say so. The sentence of the Machine dialog says "the only agent measured here so far" or "the highest of the 3 agents measured here so far" where a measure decides before five, and says "compressed memory included" in the line that stands, where the daemon sends `countsCompressed`. Both editions of `docs/architecture.md` state the new rule. Shown red: `agentic red --from 6d123c64c` over `apps/desktop/src/shared/machine.ts` fails the jump of the finding's Mac (8 for 5), the measure above 679 MB before five, and the three sentences with compressed memory. Of six mutants of that file one survived, which kept 679 MB as the least after five agents too; the case of five small agents of ae738a09d closes it, seen red on that mutant. In `trail/phases/phase-1.md`, what is said of the sentence of its own, of the dialog's 877 points and of the scroll set back in `machine-dialog.test.ts` is no longer true of HEAD: the dialog measures 862 points in 862 and the scroll is not set back. Cases that drive another program: `apps/desktop/test/machine-dialog.test.ts` `inShortWindow`, the read of the dialog's scroll stands on the open dialog, shown reached by the `until` in `open`; none in `apps/desktop/test/machine.test.ts`, whose cases call units and a store in the case's own process
location: `apps/desktop/src/shared/machine.ts`, `apps/desktop/test/machine.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/changelog.md`, `agentory/threads/1798903942-the-number-of-agents-counts-all-their-memory/gaps.md`
```

## Confirmations

What matched, whether the change does what the issue asks: the comparison is recorded in `apps/desktop/measurements/agent-memory.md`, and the proposal rests on `footprint`. Answered for an agent whose memory is compressed, one that ends before or during a reading, an id no process has, an id of root's, a process that has ended and was not yet reaped, a reading that is refused, fails or is late, several agents in one run, and the first start after the update. The last is finding 1. In each of the others the agents that can be read are read, and a missing or foreign line adds no measure, so it raises nothing. A reading that never comes leaves the kept measures.

What matched, whether what worked still works: a heavy command's reading starts with the same arguments, limit and signal as at the base, `footprintOf` gives the same for each input it decided, and `stop` still ends a reading under way, which breaking `if (!ended)` shows. The start of a session and the drain of the queue read the cap by one function, `agentsCap`: a falling cap holds back the next start and ends no session (`apps/desktop/src/daemon/daemon-role-sessions.ts:725`, `:861`). A cap a person set is not touched.

What matched, whether the tests protect the change: answered for the figure, the ids asked for, a failed and a late reading, the file's two forms, the field and its sentence, the daemon's close and the end of a heavy command's reading. Dropping `limitMs` on the way to `startFootprint` fails no case, in `printedOf` and in `watchMemory` alike. Only cases pass that value and the product uses the default, so no behaviour stands unprotected.

What matched, the cost: one run a minute over all agents. Three agents took 66 ms here. A run ends within 10 seconds and the next comes after 60, so it does not overlap itself. It can run beside a heavy command's reading, and neither waits on the other or reads what the other printed.

What matched, the Machine dialog at 1440 by 900: nothing is out of sight. At the top of the scroll the last sentence ends at 799 points, the foot begins at 828, and Cancel and Save stand whole at 864. The 9 points are space above the foot. On a Mac in use, whose worktrees are measured, the base already gave 877 points in 868, and the target gives 893 with the last sentence ending at 814. The changed helper of `machine-dialog.test.ts` hides no fault of this work: that the dialog opened at its top was a condition of three cases, which held because no earlier case could scroll it, and no scenario states it. What the three cases assert is unchanged.

What matched, the sentence's place: the same can be said in the line that stands. "679 MB an agent, compressed memory included (not measured on this Mac yet)" keeps the sentence at two lines and the dialog at 862 points, as before the work. That is a choice of words and no defect. H2, `agentsSays`, three test files and the changelog's quotation would follow it.

What matched, privacy: `agent-memory.md` and the work item's records hold no process id, folder, session or command line of the person's. They name Claude Code, the Mac's model and figures, as the other files of `apps/desktop/measurements` do.

What matched, the sentences: each of the changelog, the dialog and both editions of `docs/architecture.md` was read against the code, and both editions say one thing. None was found false.

The two cases of *Cases left out* were run. Both give what the base gives, no *Done when* item covers them, and neither figure is one that macOS's compression made smaller, so no bar holds and the deferrals stand.

The one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` pairs the late reading of `agent-memory.test.ts:69` with that of `command-memory.test.ts:63`. The case stands: it goes through `memoryOf` and `printedOf`, which the other does not reach, so it alone fails where a late reading is not turned into no measure there. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program:

- `apps/desktop/test/agent-memory.test.ts` "leaves out the pages that only mirror a file": the reading at line 52 stands on the file's pages in the memory of the process that reads them, shown reached by the `until` at line 50, and that process reads them until the case ends it
- `apps/desktop/test/agent-memory.test.ts` "gives no measure and no error where": the read at line 66 stands on the stand-in's end, shown reached by the await of `memoryOf` at line 66
- `apps/desktop/test/agent-memory.test.ts` "gives no measure and no error where the program does not end in its time": the read of the signal at line 74 stands on the stand-in's end, shown reached by the await of `memoryOf` at line 73. A stand-in ended before it printed gives the same result, so a slow start fails nothing
- `apps/desktop/test/machine-dialog.test.ts` `inShortWindow`, which three cases act through: the press that opens the dialog stands on the window's new size, shown reached by the `until` at line 157; the scroll at line 160 and the read at line 162 stand on the open dialog, shown reached by the `until` at line 50
- `apps/desktop/test/machine-dialog.test.ts` "keeps a cap a person types and saves with no scroll first": the read of the file at line 184 stands on the daemon's answer to Save, shown reached by the `until` in `save`, since the dialog closes on that answer
- `apps/desktop/test/machine-dialog.test.ts` "shows the refusal of a Save pressed with no scroll first": the read at line 209 stands on the refusal, shown reached by the `until` at line 208; the later reads stand on drawn frames, shown reached by the wait in `inSight`
- `apps/desktop/test/machine-dialog.test.ts` "scrolls a field the keyboard's Tab reaches": the read at line 233 stands on the focus, shown reached by the `until` at line 232
- `apps/desktop/test/machine-dialog.test.ts`, the cases that compare the agents' sentence: each read stands on the open dialog, shown reached by the `until` at line 50
- none in `apps/desktop/test/machine.test.ts`, `apps/desktop/test/state-file-stores.test.ts`: units and stores in the case's own process; `apps/desktop/test/process-list.test.ts`: one case removed; `apps/desktop/test/daemon-machine.test.ts`, `apps/desktop/test/daemon-machine-queue.test.ts`: a daemon in the case's own process whose reading the case gives, the new case's close coming after the `until` on a reading under way

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the 679 MB taken before five agents are measured counts compressed memory. No document says how it was measured on 2026-11-17, and the dialog's new sentence stands beside it | `apps/desktop/src/shared/machine.ts#AGENT_BYTES_UNMEASURED` | the orchestrator |
| The views `machine` and `machine-hold` of the screenshot run | `gaps.md` `## Not verified`, row 1 | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck, `unverified` | `gaps.md` `## Not verified`, row 2 | the orchestrator, in the broad run |

## Probes

`<clone>` is a clone at f9a7e6057 and `<base>` one at 31bf4cdff, both outside the repository. `<out>` is a folder beside them.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_update.test.ts` in `apps/desktop` of `<base>` and of `<clone>`: a daemon on a Mac of 16 GB and 8 performance cores, `agent-memory.json` holding 1,400, 1,450, 1,500, 1,420 and 1,480 MB as bare kilobytes, and eight headless sessions asked for | `at the base:` proposes 5 at 1,500 MB, five sessions working and three queued. `at the target:` proposes 8 at 679 MB with none measured, eight working |
| `node scripts/test-in-electron.mjs test/test_tmp_left_out.test.ts` in `<clone>`: `readMachine` with no stand-in over a process that held 200 MB and gave it back, over the parent of a process that holds 200 MB, and over the Claude Code processes of the Mac | 5,729 KB and 8,081 KB, so neither the peak nor the child is counted, as the two rows of *Cases left out* say. Three agents in 66 ms, resident 95, 664 and 132 MB, footprint 190, 556 and 164 |
| `/usr/bin/footprint --noCategories -f bytes` over the shell's own id beside an id that had ended, an id no process can have, one of root's, and one that had ended and was not reaped; then 30 runs beside a process that ended 5 to 65 ms after its start | exit code 0 each time, with the line of the live process in every run |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_dialog.test.ts` in `<clone>`: the heights of the Machine dialog at 1440 by 900 | 877 points in 868 at the target, 862 without the sentence, 862 with "compressed memory included" in the line that stands. With a measured Mac's sentences, 877 without the new sentence and 893 with it |
| `agentic mutate apps/desktop/src/daemon/footprint.ts --replace "startFootprint({ pids, limitMs }" "startFootprint({ pids }" --replace "if (!ended) read(" "read(" --tests "pnpm --filter @owlery/desktop run test --bail 1 test/agent-memory.test.ts test/heavy-run-memory.test.ts" --timeout 100 --out "<out>/m-footprint"` in `<clone>` | the first survived, the limit being 10 s then; the second red on "end with the run: `stop` ends the one under way" |
| `agentic mutate apps/desktop/src/daemon/command-memory.ts --replace "descendants: true, limitMs }" "descendants: true }"` in `<clone>`, with `test/heavy-run-memory.test.ts` and then with the late reading's case of `test/command-memory.test.ts` | survived both, the limit being 10 s then |
