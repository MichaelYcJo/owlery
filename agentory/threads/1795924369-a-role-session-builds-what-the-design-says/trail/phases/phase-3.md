# Phase 3: 1795924369-a-role-session-builds-what-the-design-says

## What this phase found

### The frame read against HEAD `0e3afb2e`

The frame holds where phase 3 builds on it. *Scope* item 17 and *Removes* name the three lines of `agents/crafter.md` that cite what the bundle does not ship: at `0e3afb2e` they stand at `:23` to `:25`, `:40` and `:41`, and `:159` and `:160`. Phase 3's keep command run against `0e3afb2e` (`git grep … HEAD -- apps/desktop/role-bundle`) prints those three lines, each opening with `<`, and nothing else (executed), so the search can fail as the *Verified by* cell says. The bundle's `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* held no keep-file paragraph (read). `test/role-session.test.ts`'s framer run (`:360` to `:449` at `0e3afb2e`) is the shape *Scope* item 14 names (read). HEAD contradicts no statement of the frame that this phase builds on.

### What the phase built

- **The crafter's definition** drops the clause on the `### Process changes` table with its citation of `docs/layout/the-record-layout.md`, the sentence on `agentory/parity.json` with `skills/legacy-parity/SKILL.md`, and the sentence on `seal layout --pairs`. Its *Job* cites `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* for the keep file's lines, in 0.41.0's words.
- **The bundle's verify skill** takes 0.41.0's paragraphs of the keep file, from **A search that is to print lines the design keeps compares them with a keep file** to **The framer writes each keep file before the build**, less that paragraph's last sentence on the builder's range file. `diff` of the section against 0.41.0's prints that sentence and the heading of *A unit*, which phase 1 renamed, and nothing else (executed).
- **`test/role-bundle.test.ts`** holds a new case for scenario 15, and the crafter's case of scenario 1 pins the *Job*'s new sentence in place of the old one.
- **The real run** is the fourth case of `test/role-session.test.ts`, which `OWLERY_ROLE_RUN=crafter` takes, and the script `role:run:crafter` of `apps/desktop/package.json`. The fixture is `test/fixtures/build-run/`.

### Decisions settled while building, each with its grounds

1. **The fixture holds what no code of Owlery's writes, and the case writes the rest.** `test/fixtures/build-run/repository/` holds the repository at its base: `README.md`, `src/greeting.mjs` and `test/greeting.test.mjs`, which `node --test` runs with no `package.json` and no dependency. `test/fixtures/build-run/frame/` holds the frame of two phases, each adding a function and its case. The case writes the records root's `README.md` from `MARKER` and its `config.json`, the routing through `chain.ts#routingText`, and `decisions.md` through `decision-record.ts#withNoBatch`, as `test/chain-run.ts#standingWorld` and `#framedFiles` write them. A records root inside the fixture would stand as a second folder named `agentory` inside Owlery's own tree, and a copy of a form in a fixture would not change when its writer does. The code is `.mjs`, which the suite's layers do not collect, since `scripts/layers.mjs#filesByLayer` takes the files ending `.test.ts`. This answers `frame/questions.md` Q2 with its default, the Node module run by `node --test`. Judged against *Scope* item 14 and `skills/core/SKILL.md` *The rule a mechanism is kept against* ("a fact has one source").
2. **The routing answers `Planning` with `framer` and `Destination` with `stop before the pull request`.** *Scope* item 14 names `Implementation`, `Review` and `Inspection` and leaves the other rows open. A frame of a framed handover is drawn by a framer, so the fixture's design ends with the mark `Framed 2026-11-30 by framer, before the build.`, and `chain.ts#standingOf` reads `framed` where `Planning` is `framer` and `frame/design.md` stands (`chain.ts:862`), so no frame stage runs. The routing starts from the route `review` with the destination `stop`, which writes `Inspection` `none`, and the case replaces `Review` with `straight to the PR`, as `test/chain.test.ts:1864` does; it asserts that each of the four rows stands before it writes the file. Under `Inspection` `none` the step after the build is `reviewed` whatever the destination (`chain.ts#stepOwed`, `:701`), and `stop` names no pull request.
3. **The case reads the fixture's plan with `readPhases` before the chain starts.** A plan that does not read as two open phases then fails the case before a session spends the person's usage.
4. **The run keeps `sessions.json` beside what *Scope* item 14 names.** It holds each headless session of the work item as the daemon last sent it, with its prompt and its answer. `frame/questions.md` Q1 asks whether a real crafter builds from the bundle's rules rather than reporting steps, and its default says the run answers it with each stage's answer. The ledger holds no answer (`shared/protocol.ts#LedgerEntry`). `log.txt` is the branch's log with each commit's patch, so the round reads what each crafter wrote. This is a departure from *Scope* item 14's list of the kept files, for the fold.
5. **The case reads the model of each build stage against the workflow of `dist/bundle`, not against a literal `opus`.** *Scope* item 14 says the model in force is the workflow's, and the case's daemon has no person's default and the routing no `Models` row. Reading `stageFor(loadWorkflow(bundleDir), …).model` keeps the case true when the workflow's model changes.
6. **The run waits two headless limits and ten minutes for the chain to rest**, `2 * HEADLESS_LIMIT_MS + 10 * 60_000`, read from `daemon.ts#HEADLESS_LIMIT_MS`, as the framer's run waits one limit and ten minutes.

No line of `frame/keep-3.txt` was added, changed or removed. The three lines the phase removed from `agents/crafter.md` are the lines the keep file lacks, and the lines it keeps stand as they were.

### Seen red, and each unit broken

The two cases of `test/role-bundle.test.ts` were run against the definition and the skill as they stood at `0e3afb2e`, with only the cases changed, under `-t "sends a build to nothing|tells the crafter how it builds"` (executed): both failed, the crafter's case on its pin of the new *Job* sentence and the new case on `docs/layout/the-record-layout.md: expected false to be true`.

Each unit of the text was then broken once with `agentic mutate` on the committed tree at `1e53c00b`, under the machine's lock and inside `caffeinate -s -i`, the same two cases as the run (executed). `git status --short` printed nothing after the batch (executed). Each red was read for its failing line:

| File | Break | Failing line | Verdict |
|---|---|---|---|
| `agents/crafter.md` | a citation of `docs/layout/the-record-layout.md` | `docs/layout/the-record-layout.md: expected false to be true` | red |
| `agents/crafter.md` | the sentence on `seal layout --pairs` again | `not to match` the command pattern | red |
| `agents/crafter.md` | the `### Process changes` clause again | `not to contain '### Process changes'` | red |
| `agents/crafter.md` | the *Job*'s keep-file clause in its old words | the *Job* sentence, in both cases | red |
| `skills/verify/SKILL.md` | "search has a file of its own" | `That search has the keep file` | red |
| `skills/verify/SKILL.md` | a sentence on the builder's range file | `not to contain 'range file'` | red |
| `skills/verify/SKILL.md` | the bold opening of the keep-file paragraph removed | `**The framer writes each keep file before the build…**` | red |

The case of the real run has no red and no break. A run of it starts real sessions on the person's login, which is the orchestrator's heavy command (`gaps.md` *Not verified*). With no variable set, the file runs nothing: `4 skipped` (executed).

### The phase boundary set

Each command below ran alone under the machine's lock and inside `caffeinate -s -i`, from `apps/desktop` (executed):

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`: 34 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts`, with no variable set: 1 file and 4 cases skipped.
- Phase 3's keep command from the repository's top: no output, exit 0.

The set also holds the files that read a path the phase changed and that the *Verified by* cell does not name. `test/workflow.test.ts`, `test/stage-models.test.ts`, `test/claude-adapter.test.ts`, `test/chain-command.test.ts` (through `test/chain-command-run.ts`), `test/daemon.test.ts` and `test/daemon-inbox.test.ts` read the bundle's folder. `test/package.test.ts`, `test/records-place.test.ts`, `test/korean-input.test.ts` and `test/records-dialog.test.ts` read `apps/desktop/package.json`. They were found by `grep -ln 'role-bundle\|skills/verify\|agents/crafter\|package.json\|fixtures/build-run' test/*.ts`, a sample: a file that reaches those paths through a name the pattern misses is not in it. The commands the cell does not name, each run as above (executed):

- `node scripts/test-in-electron.mjs test/workflow.test.ts test/stage-models.test.ts test/claude-adapter.test.ts test/chain-command.test.ts test/package.test.ts test/records-place.test.ts` (layers `logic` and `process`): 256 passed.
- `node scripts/test-in-electron.mjs test/daemon.test.ts` (layer `pty`): 179 passed.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts` (layer `pty`): 116 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts` (layer `app`): 32 passed and 1 skipped.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-dialog.test.ts` (layer `app`): 3 passed.

The fixture's own `node --test`, run in `test/fixtures/build-run/repository`, passed its one case (executed). `tsc --noEmit` over a configuration of the app's that names `test/role-session.test.ts`, `test/role-bundle.test.ts` and the fixture's two modules exited 0 (executed); the repository's typecheck is the broad gate's.

### The merge of the release after #474 and #393 landed

`1085478d` merges `origin/release/v0.3.0` at `19376625` (#474, PR #509, and #393, PR #511) into `f0ee4741`. Git left conflicts in six paths. Each was resolved by hand so that both works stand:

- `src/daemon/daemon.ts`, `runChain`'s rests: #393's `rest(…, true)` at the steps `cleared` and `reviewed`, which store `Chain.atEnd`, and this work's comment over the step `framed`, which rests where the routing names the person's own session as the builder. `framed` takes no `atEnd`, as #393's *Judgments of the run* row on round 1's finding 1 narrows its restart to a chain at the end of its route.
- `test/chain.test.ts`, the imports: #393's `DestinationChoice` with this work's `builds`, `crafterRouting`, `framedFiles`, `framedForBuild`, `phaseOf`, `phaseRecord` and `planOf`.
- `test/screenshots.ts`: #393's docstring of the views with this work's view `build` added, and `VIEWS` with `build` after `frame` and #393's `route` after `menu`.
- `test/screenshots.test.ts`: the header's list of views with both.
- `docs/design.md` and `docs/design.ko.md`, *A pull request that changes the window carries its screenshots*: #393's list with the route dialog, and this work's view of a work item whose build of a phase failed after the one judged direct. Git merged #393's row of the route dialog in *Components and their states* itself.

The merge commit also holds two cases git did not conflict on and the merged tree failed, each found by its failure in the runs below: `test/decision-record.test.ts`, where #393's case of the route a person changes in the view calls the `route` helper with a choice, which this work's `implementation` now precedes, so the call gains `"crafter"`, the row its routing writes; and `test/chain.test.ts`, where this work's case of a build of three phases compares the chain whole and now holds #393's `atEnd: true` at the rest `reviewed`. The commit after it, `c058218a`, gives `test/screenshots.test.ts` the count of shots both views make, 204, where each side had counted 198.

`cdca549b` takes what #393 handed to this work (its `gaps.md` row of *User scenarios* row 14, and its *Judgments of the run* row on the merge order). `chain.ts#ROUTE_CHANGE_SUBJECT`, moved from `daemon.ts`, which imports it, so every subject `isRecordSubject` reads stands in `chain.ts`, is one of the subjects `isRecordSubject` reads. The case beside the case of two stages of one phase commits the route change to "Review only" between a stage that committed the code and one that writes the record; the second stage is let through, its prompt names the first stage's commit and not the change's, and the phase's record follows the change's commit. It was shown red with the subject out of `isRecordSubject`: the chain stopped with "a commit of the phase changed a record the build does not write, at agentory/threads/1795388700-cleared-work/routing.md." (executed), and the subjects' case failed on the new subject (executed).

Each command below ran alone, from `apps/desktop`, the `app` files under the machine's lock and inside `caffeinate -s -i` (executed):

- `pnpm run typecheck`: exit 2 on the merged tree at `test/decision-record.test.ts` line 1129, then exit 0 after the call gained `"crafter"`, and exit 0 at `cdca549b`.
- `node scripts/test-in-electron.mjs test/decision-record.test.ts` (layer `process`): 232 passed.
- `node scripts/test-in-electron.mjs test/view.test.ts` (layer `logic`): 691 passed.
- `node scripts/test-in-electron.mjs test/chain-command.test.ts` (layer `process`): 54 passed.
- `node scripts/test-in-electron.mjs test/chain.test.ts` (layer `pty`): 1 failed of 181 on the merged tree, the case `atEnd` names, then 181 passed, and 182 passed at `cdca549b`.
- `node scripts/test-in-electron.mjs test/daemon-word.test.ts` (layer `pty`): 70 passed on the merged tree and at `cdca549b`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` (layer `app`): 34 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` (layer `app`), with no variable set: 1 failed on the count of shots, then 8 passed and 1 skipped at `c058218a`.

### The merge of the release after #513 landed

`f65e831a` merges `origin/release/v0.3.0` at `7cfd1a29` (#513, the work item of #410, #440, #466 and #477) into `34b4ce02`. Git left no conflict. It merged on its own five paths both works changed: `src/daemon/daemon.ts`, `src/daemon/worktrees.ts`, `test/chain-run.ts`, `test/chain.test.ts` and `test/daemon.test.ts`. The merged tree needed no change beyond the merge.

#513's rule, that every step of `Daemon#changing` goes through `Daemon#queueChange` and a step whose turn comes after the close starts nothing, holds in the merged tree. `git grep -n -E 'changing(\s*=|\.then)' -- apps/desktop/src` printed only `daemon.ts:1197`, the line inside `queueChange` (executed). Of the places this work starts git, `stage-records.ts#buildStage` and `#recordBuild` read the phase's commits through `phaseCommits` and `worktrees.ts#lineCommits`, and both run inside `Daemon#runBuild`, a step of the chain's run, which the close waits for with `this.chains.values()`, as it waits for `runFrame`'s reads. A chain's run ends at its next step once the daemon has closed (the close's comment at `daemon.ts:1181`) (read). The lines this work adds to `daemon.ts`, `chain.ts`, `worktrees.ts`, `chain-command.ts` and `workflow.ts` since `19376625` hold no `void`, timer, `spawn`, `execFile`, `runGit` or `new Promise`: `git diff 19376625 34b4ce02 -- apps/desktop/src/daemon/<path> | grep -E '^\+' | grep -E 'void |spawn|execFile|setTimeout|setInterval|runGit|new Promise'` printed nothing for each of the five (executed). That search is a sample of the ways a process starts: it reads the spellings named, and a start written another way is outside it.

Each command below ran alone, from `apps/desktop`, the `app` file under the machine's lock, with the lid open, inside `caffeinate -s -i` and with `OWLERY_BACKGROUND=1` (executed):

- `pnpm run typecheck`: exit 0.
- `node scripts/test-in-electron.mjs test/worktrees.test.ts` (layer `process`): 127 passed.
- `node scripts/test-in-electron.mjs test/chain.test.ts` (layer `pty`): 183 passed, #513's case of the route changed after the close among them.
- `node scripts/test-in-electron.mjs test/daemon.test.ts` (layer `pty`): 181 passed.
- `node scripts/test-in-electron.mjs test/daemon-word.test.ts` (layer `pty`): 72 passed.
- `node scripts/test-in-electron.mjs test/approval-line.test.ts` (layer `app`): 9 passed.

### The fix pass of the broad gate at `c2719972`

The orchestrator's broad gate at `c2719972`, against `origin/release/v0.3.0` at `7cfd1a29`, failed 2 cases and passed 3325. This pass answers both.

1. **`test/inspection-sheet-records.test.ts`, the case of `trail/refusals.md` (#345), failed on this work's own change.** The case wrote the row `| build 1 | … |` by hand as a stage no writer writes. Since phase 1, `build` is a kind of `shared/protocol.ts#CHAIN_STAGE_KINDS`, so `chain.ts#readRefusals` reads that row as the stage `build 1`. Grounds: `frame/design.md` *Scope* item 1 names "the refusal row's `Stage` cell `build N`, which `chain.ts#cellStage` reads back through `kindCell`", *Scope* item 7 has Owlery commit "the rows of `trail/refusals.md` for the stage's refused calls" with the phase's record, and `Daemon#runStage` hands `recordBuild` the refusals under the stage's own kind (`daemon.ts:5279`), which `stage-records.ts#commitRecords` writes through `chain.ts#refusalsText`. A build stage's row is therefore one its writer writes, and the reader is right to read it. `bdd85854` changes the case alone: it writes a build stage's row through `refusalsText`, as the other stages' rows are written, expects it read as `{ kind: "build", round: 1, rule: "outside-worktree" }`, and names the unknown stage `deploy 1`, a word that no kind of `CHAIN_STAGE_KINDS` is written as. The code is unchanged. The case was shown red with `build` taken out of the kinds that `chain.ts#cellStage` reads: the build row went missing from the rows read, and the unread count was 3, not 2 (executed). The kind was then put back. `git grep -n -E '"build|build [0-9]' -- apps/desktop/test` lists no other case that uses `build` as a stage nobody writes. Every other hit names the build stage, a pane's name, a check's name or a turn's place (executed). That search is a sample of the spellings of a stage written by hand.
2. **`test/machine-dialog.test.ts` scenario 14, "the window never showed 4 tabs", is #305's load miss, not this work's.** After `pnpm run build`, the file ran alone twice, under the machine's lock, with the lid open, inside `caffeinate -s -i` and with `OWLERY_BACKGROUND=1`: 11 passed each time, and scenario 14 took 1088 ms and 1057 ms. In the gate it took 15520 ms (executed). Issue #305 reports the same wait and the same message, with the same 15-second miss, at `release/v0.1.0` on 2026-11-27, before this work's first commit (read). This work's change to the renderer, `renderer/view.ts`, adds the stage `build` to `STAGES` and names a headless session by its pair. Its changes to `daemon.ts` stand in the chain's methods. `git diff 7cfd1a29...HEAD -- apps/desktop/src` holds no line that starts a pane, a shell or a pty (executed). The gate's message names no missed click. By `BuiltApp#until`'s docstring (`test/built-app.ts:347`), that means either that the last click reached the "+ Shell" button, or that the page could not be read when the wait ran out, which `BuiltApp#missedPress` reports as no click (`test/built-app.ts:422`). This is the first failure with that message since #319 added it, and #305's first comment, of 2026-11-27, waits for such a failure. No wait was added, and no run of the base was made, since the file did not fail here.

Each command below ran from `apps/desktop` (executed):

- `node scripts/test-in-electron.mjs --project process test/inspection-sheet-records.test.ts`: 7 passed at `bdd85854`.
- `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs --project app test/machine-dialog.test.ts`, twice, alone under the lock after `pnpm run build`: 11 passed each time.
- `tsc -p <config>`, over a configuration that extends `tsconfig.json` and names only `test/inspection-sheet-records.test.ts`: exit 0.
