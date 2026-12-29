# Phase 4: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

## What this phase found

### Choices and one gap

- **Row 11, the words of the rule.** Both texts bar a loop that only burns CPU and copies of a run started together for their load, since the second takes the slots that other runs wait for. Each gives the two ways that load nothing, a slowed run and a run as it is with the load read, and says that what neither shows is named in the hand-back. Judged against S21 and S22.
- **`docs/testing.md` says that `OWLERY_TEST_SLOW=1` slows no file of the layer `logic`**, as `apps/desktop/vitest.config.mts` gives it, so such a file is run as it is beside the load the machine has. A reader who slowed one would take a pass at full speed for an answer.
- **The paragraph stands in rule 17 of the contract and the rule's heading stays**, since the role definitions cite the rule by its number.
- **Gap filled: the cases of `apps/desktop/test/repository-gate.test.ts` held the count of documents their repository is built with, 5, and that list grows with each document `SUITE_READERS` names.** The two rows this phase adds failed 16 of its cases. The count is read from the case's own list now. The proofer reads it.

### Runs

- `node scripts/test-in-electron.mjs` over the 111 files of the layers before the built app that the listing names for the two documents, the contract and the two test files, with the cases of the gate, of the listing, of the guard of reads, of the candidates, of the citations and of the size of a file: 108 files passed, 2 were skipped whole (`apps/desktop/test/role-session-resume.test.ts` and `apps/desktop/test/role-session-stopped.test.ts`, which start the real CLI under a script of their own), and `apps/desktop/test/repository-gate.test.ts` failed as the gap above says. After the fix, that file and `apps/desktop/test/file-sizes.test.ts` passed with 37 cases, and the first of them slowed with 28.
- The listing names 954 files for `scripts/suite-reads.mjs`, since the guard of reads that every layer loads reaches it. The phase ran those above, and the broad gate runs the rest.
- `OWLERY_BACKGROUND=1 pnpm run test:app` passed, owed since the app ships the contract.
- `pnpm run typecheck` and `node scripts/documents-check.mjs` passed.

### Seen red

The commands ran in `apps/desktop`, and `<scratch>` is the crafter's scratch folder. The case of `docs/testing.md` in both editions, then the contract's, were `seen red` against the texts before the phase:

```
agentic red --from bed2e7273 --tests "node scripts/test-in-electron.mjs test/load-rule.test.ts" ../../docs/testing.md ../../docs/testing.ko.md
agentic red: red (exit 1 with the paths as bed2e7273 holds them, exit 0 at HEAD 316220a2b; 0 of 2 paths did not stand at bed2e7273, and 0 files of HEAD's were taken out; 3.4s)
```

```
agentic red --from bed2e7273 --tests "node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts -t S22" role-bundle/skills/agent-contract/SKILL.md
agentic red: red (exit 1 with the paths as bed2e7273 holds them, exit 0 at HEAD 316220a2b; 0 of 1 paths did not stand at bed2e7273, and 0 files of HEAD's were taken out; 2.9s)
```

These break the bar, the slowed run's variable, the second way and what is left to the orchestrator, then the contract's bar and its lack of a command of this repository, then each row of `SUITE_READERS`:

```
agentic mutate ../../docs/testing.md --out <scratch>/m1 --tests "node scripts/test-in-electron.mjs test/load-rule.test.ts --bail=1" --replace "**No agent starts a process to load" "**An agent may start a process to load" --replace "runs the file with \`OWLERY_TEST_SLOW=1" "runs the file with \`OWLERY_TEST_SLOWED=1" --replace "Or it runs the file as it is, with" "Or it runs the file beside a loop, with" --replace "it names in its hand-back and leaves to the orchestrator. On" "it takes. On"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.1s)
```

```
agentic mutate role-bundle/skills/agent-contract/SKILL.md --out <scratch>/m2 --tests "node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts -t S22 --bail=1" --replace "Start nothing to load the machine" "Start little to load the machine" --replace "What neither shows, name\nin your hand-back and leave." "What neither shows, name\nin your hand-back and leave. Run it with OWLERY_TEST_SLOW=1."
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

```
agentic mutate ../../scripts/suite-reads.mjs --out <scratch>/m3 --tests "node scripts/test-in-electron.mjs test/load-rule.test.ts --bail=1" --replace '  "docs/testing.md": ["apps/desktop/test/load-rule.test.ts"],\n' '' --replace '  "docs/testing.ko.md": ["apps/desktop/test/load-rule.test.ts"],\n' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.1s)
```

In these commands a line break within a pair is written `\n`.

### The two reads of the last phase

The first read, of the sentences the work's commits and `changelog.md` hold, changed `changelog.md`. It said that the app that ships is the same, where the contract now ships otherwise. It said that a run killed while it waits leaves nothing to remove, where its folder stands until the next launcher removes it. It said of a branch without the work that it leaves what a killed run left, where it leaves what any ended run left. It named no program that nothing ties to its run's folder. Its title and its first paragraph now name the rule on load too.

The second read, of the facts the work changed: the order of the waiting runs, a launcher's end by a signal, a killed launcher's run, a run beside a suspended one, and what a text tells an agent of load.

```
git grep -nE "in no order|holds the turn meanwhile|waiting while another holds it|port after it for each slot|slots after it|above the machine's own turn" -- . ':!agentory/threads'
git grep -nE "a .?SIGTERM.? or a .?SIGHUP|once vitest|vitest exits" -- . ':!agentory/threads'
git grep -nE "goes on when this process is killed|begins this removal once|go beside the run|whatever the holder left running|vitest still runs|The next launcher that makes|which goes on with its files" -- . ':!agentory/threads'
git grep -nE "starts? without (its|the machine's) slots|gives no holder's line within|it gives none within|gave its line no more|eaves the line, binds" -- . ':!agentory/threads'
git grep -nE "(fails|failed) under load|shows it red the same way|taken under load|load probe" -- . ':!agentory/threads'
```

No sentence they print states an old fact. What they print outside the statements of `frame/design.md` *Statements of a rewritten fact* and the sentences the work wrote:

- `apps/desktop/role-bundle/skills/implement/framing.md`, `apps/desktop/src/daemon/change-queue.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/kept-runs.ts`, `apps/desktop/test/artifact-runs.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: another order than the runs'.
- `apps/desktop/test/screenshots-folder.ts`, `apps/desktop/test/screenshots-folder.test.ts`: a port under the turn's, which the line does not reach.
- `apps/desktop/src/daemon/chain-command-own-ends.ts`, `apps/desktop/test/heavy-run-command.test.ts`, `docs/architecture.md`: the runner of a heavy command, and what it says of the suite's launcher holds, before vitest starts and after.
- `scripts/gate-course.mjs`: the gate's own signals.
- `apps/desktop/src/daemon/inspection-records.ts`, `apps/desktop/src/daemon/leftover-ends.ts`, `apps/desktop/test/chain-command-gate-leftovers.test.ts`, `apps/desktop/test/stage-records.test.ts`, `docs/aicd.md`: the sentence of a gate's record.
- `docs/roadmap.md`: past releases, and the rule that a case which fails under load gets an issue, which the new rule does not change.
- `docs/testing.md` *How a run is measured*, on the runs that measure the spread, and *The runs of a work item*, on a phase's slowed run: both read the load other work makes or slow the run alone, as the new rule has it.

Cases that drive another program:

- `apps/desktop/test/repository-gate.test.ts`, the cases that hold the line of the documents' leg: what each reads stands on the gate's end, which the synchronous start waits for. The change is the count that line is held to.
- none in `apps/desktop/test/load-rule.test.ts` and `apps/desktop/test/role-bundle-shared-skills.test.ts`: they read files.
