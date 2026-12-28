# Phase 2: 1798364830-a-question-for-the-person-is-not-dropped

## What this phase found

### What a later builder reads

- `apps/desktop/src/daemon/chain/answer-blocks.ts#answerText` gives a text's blocks and its openings that were not read, each opening with its line, the lines under it and where it stands. `answerBlocks` gives the blocks alone.
- `apps/desktop/src/daemon/chain/unread-blocks.ts` turns both into steps, and its `answerKinds` is the one table of the kinds Owlery reads in each role's answer. A new kind of a stage's answer joins that table, or an opening of it is told to nobody.
- `apps/desktop/src/daemon/record-blocks.ts#KINDS` holds every kind that module declares, since `kind` adds each. A new kind of a record needs no second entry.
- `apps/desktop/src/daemon/prerequisites-record.ts#readPrerequisites` throws for a block the plan's reader passes by, so the frame's commit, the hold before a build and the person's word on the wait refuse it alike.

### Departures from the frame, folded into it

- **H1 reads the text below an HTML block's first line in place**, as phase 1 built it and *Judgments of the run* of 2026-12-28 lets stand.
- **A longer fence left open in HTML quotes nothing below the end tag of that HTML.** S3 alone would have made a block below a closed `<details>` a quotation, with no word, wherever a later line closes the fence. The opening is told. A fence that shows a whole element of HTML quotes as before. Judged against the first *Done when* item of #2059.
- **The lines of an opening with no closer end at the next opening too**, so the reading's time stays in step with the answer's length and each opening tells its own lines.
- **What can hold neither a question nor an action is not told.** An opening in `<pre>` that holds a copy of a record's decision was a loss under S5, though the same block in plain text was none under *Cases left out*. The two are judged alike now. Beside them stand a question that reads `state: answered`, a step that reads `state: taken`, and a form whose lines each hold a placeholder. Each false telling holds a delegated merge. Judged against *Cases left out* of `frame/design.md`.
- **A plan's block that names no work stops nothing where the reader passes it by**: `none`, nothing after the key, or a placeholder. S11 had it stop the build, and the plan's template holds `build-after: none` below a line the reader cannot place. The key is found in any letter case, since `Build-After: #3` was passed by as well.

### Choices the plan left to the build

- The table of the kinds stands in `chain/unread-blocks.ts`, by role, in two lists: the kinds taken from the answer, and those of the record the answer holds. An opening of the second list is not told, since that record's own reader refuses the line.
- H2's words are "Read the block that line N of the <role>'s answer opens, which Owlery did not read, and answer or take what it hands you."
- A chain that stops at the build over a plan's block says "Correct the plan there, commit it on the work item's branch and start the chain again." It says so for every block that does not read, not for the new refusal alone. The next start reads the plan at the head.

### A work item under way as the daemon is updated

- Its plan holds no block passed by, or one that names no work, or a quoted one: nothing changes.
- Its plan holds one that names work, and the chain rests on other work: the daemon's start reads the hold, starts the chain, and the run stops before the build with the line.
- The same plan, in the middle of its build: the next phase's build stops with the line, since the hold is read at each step `build`. The phases built stay. A person who wants the build to go on without that work writes `build-after: none` in one commit.
- An answer is read as its stage ends, so nothing is told of an answer recorded before the update.

### What the rule tells of this repository's records

Run over the 271 Markdown files of HEAD and over the versions of a record that a commit of the clone holds, 8,568 files, each read as an answer of each of the five roles: it tells of two lines, lines 101 and 107 of one version of `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md`. Each shows the routing's `route:` block in indented code, whose first line is that of the orchestrator's own answer, and each would be told in an orchestrator's answer alone. Both would be false alarms, and no rule read off the lines tells them from a judgment handed over. No version of a `frame/plan.md` among them is refused for a block passed by.

### The time of a reading

`answerText` in Electron's Node on the owner's Mac over 16 shapes of 500,000 characters, 62,500 openings in `<pre>` among them, took 167 ms at most, and `unreadSteps`, which reads the text itself, 170 ms at most.

### The real path

The built `dist/chain.js` with Electron's Node, in a scratch repository on a branch with one commit: `start`, `owed`, then `round` with an answer that holds a question inside `<pre>` at line 4 and a quoted one in a longer fence at line 13. `round` ended with 0, printed no question under `asks` and one entry under `left`, which names line 4. The commit it named holds the step in `decisions.md`, with the question's two lines under `how:` and the place under `grounds:`.

### The cases shown able to fail

Each command ran in `apps/desktop`. The new cases were seen red on the readers before the change. The case of what is not told passes there, and the mutants below break the rule each of its parts names.

```
agentic red --from f597a533a --tests "node scripts/test-in-electron.mjs test/unread-blocks.test.ts" src/daemon/chain/answer-steps.ts src/daemon/chain/met-findings.ts
agentic red: red (exit 1 with the paths as f597a533a holds them, exit 0 at HEAD 4802ac509; 0 of 2 paths did not stand at f597a533a, and 0 files of HEAD's were taken out; 4.2s)
```

```
agentic red --from f597a533a --tests "node scripts/test-in-electron.mjs test/prerequisites-record.test.ts" src/daemon/prerequisites-record.ts
agentic red: red (exit 1 with the paths as f597a533a holds them, exit 0 at HEAD 4802ac509; 0 of 1 paths did not stand at f597a533a, and 0 files of HEAD's were taken out; 3.0s)
```

The three cases that drive a frame's commit, a pane's round and a daemon, each seen red. The daemon's fails there on the sentence of what the person does, before it reaches the block its plan passes by.

```
agentic red --from f597a533a --tests "node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/stages-before-build.test.ts test/chain-command-left.test.ts -t '#2059 S11|block Owlery did not read'" src/daemon/prerequisites-record.ts src/daemon/daemon-prerequisites.ts src/daemon/chain/answer-steps.ts --timeout 3000
agentic red: red (exit 1 with the paths as f597a533a holds them, exit 0 at HEAD a4ed4f922; 0 of 3 paths did not stand at f597a533a, and 0 files of HEAD's were taken out; 589.2s)
```

The breaks of `answer-blocks.ts`, `unread-blocks.ts` and `prerequisites-record.ts`, in the order each command gives them:

```
agentic mutate src/daemon/chain/answer-blocks.ts \
 --replace 'for (const number of type < 6 ? own : []) found.places.set(number, "html");' ';' \
 --replace 'for (const number of own) found.places.set(number, "code");' '' \
 --replace 'else if (literal.includes(COMMENT_END)) for (const number of own) found.held.add(number);' 'else if (literal.includes(COMMENT_END)) ;' \
 --replace 'if (quotes(outer, fence) && index < ends) found.held' 'if (quotes(outer, fence)) found.held' \
 --replace 'if (quotes(outer, fence) && index < ends) found.held' 'if (index < 0) found.held' \
 --replace 'if (quotes(outer, fence) && index < ends) found.held' 'if (index < ends) found.held' \
 --replace 'ends !== undefined && !opened.has(ends)' 'ends !== undefined' \
 --replace 'if (!closed || shown === null || !quotes(outer, shown)) found.blocks' 'found.blocks' \
 --replace 'for (const number of own) found.held.add(number);
      // One' '// One' \
 --replace 'if (below >= lines.length || opens(next) !== null) {' 'if (below >= lines.length) {' \
 --replace 'if (empty !== -1) under.length = empty;' '' \
 --replace 'const number = numbers[first + index] ?? 0;' 'const number = numbers[first + index - 1] ?? 0;' \
 --replace 'const next = bare(lines[below] ?? "");' 'const next = lines[below] ?? "";' \
 --tests "node scripts/test-in-electron.mjs test/unread-blocks.test.ts test/answer-blocks.test.ts --bail 1"
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (167.5s)
```

```
agentic mutate src/daemon/chain/unread-blocks.ts \
 --replace 'if (lines.length > 0 && lines.every((line) => PLACEHOLDER.test(line))) return null;' '' \
 --replace 'lines.every((line)' 'lines.some((line)' \
 --replace 'return place === null ? null : PLACE_SAYS[place];' 'return null;' \
 --replace 'if (!asks && !record && opensAny(KINDS)) return null;' '' \
 --replace 'if (record && lines.some((line) => SETTLED.test(line))) return null;' '' \
 --replace 'if (asks) return `Owl' 'if (false) return `Owl' \
 --replace 'if (record) return "its' 'if (false) return "its' \
 --replace '.sort((a, b) => a.line - b.line)' '' \
 --replace ']/gu, " ").trim()' ']/gu, "$&").trim()' \
 --tests "node scripts/test-in-electron.mjs test/unread-blocks.test.ts test/answer-blocks.test.ts --bail 1"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (42.2s)
```

```
agentic mutate src/daemon/prerequisites-record.ts \
 --replace 'if (passed !== null) throw passed;' '' \
 --replace 'names === "none" || ' '' \
 --replace 'names === "" || ' '' \
 --replace ' || /^<.*>$/u.test(names)' '' \
 --replace 'read.has(line) || ' '' \
 --replace '[...blocks, ...openings]' '[...blocks]' \
 --replace '\s*:/iu' '\s*:/u' \
 --tests "node scripts/test-in-electron.mjs test/prerequisites-record.test.ts --bail 1"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (12.5s)
```

The seams: what `answer-steps.ts#answerStepsOf` hands `unreadSteps`, and what `met-findings.ts#handsOver` takes of the table of kinds. In a first run one break of each survived, the whole answer handed over in place of the one without its findings, and a question left out of the kinds. The case that opens "is told once beside a finding" was written for the two, and is red under both here:

```
agentic mutate src/daemon/chain/answer-steps.ts --replace ', ...unreadSteps(met.rest, role)' '' --replace 'unreadSteps(met.rest, role)' 'unreadSteps(answer, role)' --tests "node scripts/test-in-electron.mjs test/unread-blocks.test.ts test/answer-blocks.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.3s)
```

```
agentic mutate src/daemon/chain/met-findings.ts --replace '[ASK_BLOCK, ...takes, ...record]' '[...takes, ...record]' --replace '[ASK_BLOCK, ...takes, ...record]' '[ASK_BLOCK]' --tests "node scripts/test-in-electron.mjs test/met-findings.test.ts test/unread-blocks.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

### The runs

- `node scripts/test-in-electron.mjs` with the files named here ended with 0 after 241 s of waiting for the machine's slots: 2,413 cases passed, and `role-session-resume.test.ts` was skipped whole, with its one case. The files are the 118 that `trail/phases/phase-1.md` lists under *The runs*, and beside them, each `apps/desktop/test/<name>.test.ts`: `chain-restart`, `chain-store`, `chain-turn`, `daemon-issue-done`, `daemon-prerequisites`, `daemon-release-number`, `daemon-releases`, `daemon-request-without-folder`, `daemon-wait-stop`, `daemon-wait-word`, `line-state`, `prerequisite-hold`, `prerequisites-turn`, `release-opening`, `stages-before-build`, `suite-turn-slots`, `suite-turn`, `unread-blocks`, `view-line-state`, `view-line`, `view-wait`, `wait-merge`, `wait-word`. They are the files outside the layer `app` whose text names a unit this phase changed, a plan's prerequisites or the hold that reads them. No read of git was added.
- `OWLERY_BACKGROUND=1 pnpm run test:app` ended with 0 after 460 s of waiting for the slots: 627 cases passed, and 13 files with their 22 cases were skipped, which run where a variable asks for them.
- `pnpm run typecheck` and `node scripts/documents-check.mjs` ended with 0.

Cases that drive another program:

- `apps/desktop/test/daemon-prerequisites.test.ts` "writes the second's sentence again when the first rests": the read of the chain's sentence, its stages and the count of builds at line 357 stands on the run a person's start began having stopped, shown reached by the wait for a sentence that names the new line, at line 355, which only that run writes
- none in `apps/desktop/test/chain-command-left.test.ts`: its changed case calls the chain command in its own process and awaits it; `apps/desktop/test/stages-before-build.test.ts`: its changed case awaits the frame's commit; `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`: their cases read texts
