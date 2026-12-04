# Review round 1: 1796339494-nobody-sees-which-model-each-stage-ran-on

```iadd
target: 90d8ccd9 against origin/release/v0.4.0
```

The round read the diff `origin/release/v0.4.0...90d8ccd9` in a clone at `90d8ccd9`, against `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the three phase records and issues #418, #419 and #420. This is the first round, so no earlier round carries a coordinate. By the caller's narrowing (the owner's rule of 2026-11-30), the round judged whether the diff keeps the frame's promises and the issues' *Done when* lines, as a person and the programs that read the outputs meet them, and did not judge the wording of records line by line.

The phase records' tables of mutants and their `seen red` runs are carried as the builders' claims and were not run again (read). The round ran no suite and no screenshot run. It read the committed shots, ran the plan's absence search and the file-size notice, and ran one probe.

## Findings

### 1. The shots show a pane's stage with a cost and tokens that a pane's entry never holds, and no case or shot reads the window's sheet from a real pane entry

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots-scene.ts:249`, `apps/desktop/test/screenshots-scene.ts:255`, `apps/desktop/test/screenshots-scene.ts:258`, `apps/desktop/test/screenshots-views.ts:184`, `docs/design.md:566`, `docs/design.ko.md:566`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/register-light-finished.png`
evidence: executed `git grep -n -F "as the daemon enters a pane's stage" -- apps docs` and `git grep -n -F "ran in a pane" -- apps/desktop/test/screenshots-scene.ts apps/desktop/test/screenshots-views.ts docs/design.md`; read `apps/desktop/src/daemon/pane-stage-entries.ts:55`, `apps/desktop/test/screenshots-app.ts:399`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/night-watch-dark-finished.png`
```

Why it matters: H2 states a pane's entry with `usage` null, and `pane-stage-entries.ts:55` writes `usage: null`, so on the window's sheet a pane's line reads "No cost reported", with no tokens, and the sums count it as a stage that reported no cost. The build's scene calls the finished work item's fix pass a stage that ran in a pane. `screenshots-scene.ts:249` says "the fix pass ran in a pane's session", and `ranAs` at `screenshots-scene.ts:255` says its entry is written "as the daemon enters a pane's stage". `docs/design.md:566` says "The fix pass's entry is the one of a stage that ran in a pane ... as the daemon enters a pane's stage", and `docs/design.ko.md:566` says the same in Korean. Yet `ranAs` at `screenshots-scene.ts:258` keeps the entry's usage (`{ ...entry, model: PANE_MODEL }`). So every `finished` and `picked` shot shows the "pane" line "Fix pass on round 1" with "12,300 / 2,100", "48,000 / 9,200" and "$0.28 converted". No pane line can look like that. `screenshots-views.ts:184` then waits for four converted costs, which pins the false look.

A person who reads the pull request's shots to see what #418 changes sees a pane's stage with a cost. The next reader of `docs/design.md` takes that look as the designed one. The frame's row "A pane's stage on the sheet" names, besides the case on `composeBack`, "a case that reads the window's sheet from the pane's ledger". The phase records name none. `git grep` finds "No cost reported" only in `inspection-sheet.test.ts` and `pull-request.test.ts`, and the window-level case `inspection-sheet-view.test.ts` reads no pane entry. So the one place the window could show a pane's line, the scene, shows another line instead. The sheet's logic is unchanged (*Grounding* assumption 5), so the code most likely draws a real pane line right, but nothing in the window shows it.

The search above is a sample: a statement of the scene's fix pass in other words can escape it. It printed `screenshots-scene.ts:255` and `docs/design.md:566`. The second search printed `screenshots-scene.ts:249`, `screenshots-views.ts:184` and `docs/design.md:461`. Line 461 states the row of a list of records and stays true. The snippet below covers the scene, the view's wait and the English sentence. The fix pass owes the same rewrite of `docs/design.ko.md:566` and the twelve shots of the views `finished` and `picked`, taken again by `pnpm --filter @owlery/desktop run screenshots` with `OWLERY_SCREENSHOT_THEMES=all`.

```ts
// apps/desktop/test/screenshots-scene.ts, in ranAs: a pane's entry holds no usage, as pane-stage-entries.ts#entryOfHeld writes it.
if (session === null) return { ...entry, model: PANE_MODEL, usage: null };

// apps/desktop/test/screenshots-views.ts, in show.finished's wait: three headless turns' converted costs, and the pane's line says it reported none.
... && [...document.querySelectorAll("#back .stage .cost")].filter((cost) => cost.textContent.endsWith("converted")).length === 3
&& [...document.querySelectorAll("#back .stage")].find((line) => line.querySelector(".name").textContent === "Fix pass on round 1").querySelector(".cost").textContent === "No cost reported" && ...
// and the wait's description: "its three headless turns' converted costs, and the fix pass that ran in a pane with its model, no cost reported and no session's sentence"
```

```markdown
<!-- docs/design.md:566, the sentences on the finished work item's ledger -->
The run appends an entry for each stage of that chain to the daemon's ledger. Each agent's entry but the fix pass's holds what the stage used, so it holds a converted cost, and also names the session it ran in, the account the scene keeps beside System default, the model its stage in the bundle's workflow gives and the agent's definition and documents that workflow gave the stage, as a headless session's entry names them. The fix pass's entry is the one of a stage that ran in a pane: it names a model, Sonnet, and no usage, session, account or thing given, as the daemon enters a pane's stage. ... That sheet shows a finding at its file and line with the commit that fixed it, a round that caught nothing, the cost of each headless stage with its sum and "No cost reported" on the fix pass's line, the model of each agent's stage in the column after its name with the gate's cell empty, ...
```

```iadd
verdict: fixed dd92b3a
answer: The scene's `ranAs` now gives the fix pass the entry `pane-stage-entries.ts#entryOfHeld` writes (a model, usage null), the `finished` wait counts three converted costs and reads "No cost reported" on the fix pass's line, the twelve `finished` and `picked` shots were retaken by `pnpm run screenshots` with `OWLERY_SCREENSHOT_THEMES=all` (the run passed its waits, and `register-light-finished.png` reads "No cost reported" with Sonnet and no tokens), and the window-level case `inspection-sheet-view.test.ts` now appends the fix pass as a pane's entry and reads its line (cost, model, no session sentence), the sum $0.84 and "1 stage reported no cost."; that case was seen red by `agentic mutate` on `renderer/shared.ts` with `cost.append("No cost reported")` made `cost.append("")`, failing at the pane line's assertion. I wrote `docs/design.md:566` and the Korean `docs/design.ko.md:566` in my own words (the paste-ready text kept "each with what the stage used" for every stage, and its Korean twin was to be matched) and the comment at `screenshots.test.ts:157`; the evidence's two `git grep` commands run again print `screenshots-scene.ts:255` (now says no usage), `:249` and `screenshots-views.ts:184` (both true: a pane ran it, and the wait names the pane's line), `docs/design.md:461` (a list row, stays true) and `docs/design.md:566` (now says it), and `docs/architecture.md:283` for the other search, which stands for the settle as the round says. The sentence of `trail/phases/phase-2.md:11`, "keeps its usage, so the converted-cost count of the view `finished` stays at four", was true at phase 2's commit and is false at HEAD: `ranAs` keeps no usage and the count is three. No mutant survived.
```

### 2. The contract of `LedgerEntry.model` does not say what H2 has it say of a pane's stage

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/protocol-ledger.ts:51`
evidence: read `apps/desktop/src/shared/protocol-ledger.ts:51`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/frame/design.md:85`; executed `git grep -n -F "the model the stage was launched on" -- apps docs`
```

Why it matters: H2 ends with "The contract of `LedgerEntry.model` reads 'the model the stage was launched on, or for a stage a pane's session runs, the model `owed` handed it'". The diff does not touch `protocol-ledger.ts`. The comment at line 51 still says the model is the one "the stage was launched on, as the order of precedence gave it", and null "for the CLI's own default and for a broad gate". After *Scope* item 1 the field also holds the model a pane's session was handed and never launched on (Q2 asks whether it ran). It is also null for a pane's stage told by a chain command of an earlier build. A later builder who reads the type before changing `modelRecord`, `outcomeOf` or the sheet takes every model in the ledger as one a launch used. They also take a null as the CLI's default, which the frame's row "A stage that names no model" rules out. The search printed `docs/architecture.md:283` as well. *Rule changes* gives that sentence to the settle, so this fix does not owe it.

```ts
  /** The model the stage was launched on, as the order of precedence gave it (`daemon/stage-models.ts#modelFor`), or for a stage a pane's session runs, the model `owed` handed it (`daemon/pane-stage-entries.ts`); null for the CLI's own default, for a broad gate, and for a pane's stage whose chain command told no model. A line written before entries named the model holds none, and the daemon reads it as null. */
  model?: string | null;
```

```iadd
verdict: fixed e2f76e4
answer: `protocol-ledger.ts#LedgerEntry.model`'s sentence now reads as the paste-ready fix gives it, so it names a pane's stage, the model `owed` handed it, and the null of a pane's stage whose chain command told no model; the evidence's `git grep -F "the model the stage was launched on" -- apps docs` run again prints only `docs/architecture.md:283`, which stands because *Rule changes* of the frame gives that sentence to the settle.
```

### 3. The record of cleared work items writes a line its own reader refuses, and writes it again at each read

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/model-outcomes.ts:65`, `apps/desktop/src/daemon/model-outcomes.ts:49`, `apps/desktop/src/daemon/model-outcomes.ts:142`, `apps/desktop/test/model-outcomes.test.ts`
evidence: executed `node test_tmp_outcomes.mjs <clone>` (the probe of `## Probes`); read `apps/desktop/src/daemon/daemon-role-sessions.ts:254`, `apps/desktop/src/daemon/daemon-reads.ts:295`, `apps/desktop/src/shared/protocol-ledger.ts:39`
```

Why it matters: `outcomeOf` counts as a round every entry whose stage is `proofer` and `round`, and takes the highest round as `Math.max(...rounds.map(({ chain }) => chain?.round ?? 0))` (line 65). An entry of the round stage can hold no chain. `daemon-role-sessions.ts:254` starts a role's session outside any chain with `chain` null, and `protocol-ledger.ts:39` states null "for a session no chain started". So a work item whose only round entries are such sessions gets a line with `rounds: 0`. Its rounds in a pane before this update left no entry, and a person asked the proofer a question outside the chain. The reader `lineOf` refuses `rounds < 1` (line 49), so the line is skipped and counted unread. `noteCleared` then finds no line for that work item and commit (line 142) and appends another. `daemon-reads.ts:295` calls it at the first read of each head, and so once at each start of the daemon, for as long as the work item stays listed and cleared. The probe showed three calls append three lines, and `read()` gave `{"lines":[],"unread":3}`. No case holds a round entry with no chain.

H4 states `rounds` as `modelRecord` takes it, which is `Math.max(0, ...)` at `stage-models.ts:193`. So the frame gives a 0 that its own reader refuses. The smallest fix keeps H4's condition "writes none where the work item has no `round` entry" and reads an entry with no chain as no round that counts, as `modelRecord`'s highest round already reads it.

```ts
// apps/desktop/src/daemon/model-outcomes.ts, in outcomeOf, after the filter:
  const highest = Math.max(0, ...rounds.flatMap(({ chain }) => (chain === null ? [] : [chain.round])));
  // A round entry no chain started names no round, so a work item whose round entries name none has no line, as one with no round entry has none.
  if (rounds.length === 0 || highest < 1) return null;
  const models = new Set(rounds.map(({ model }) => model ?? null));
  const [only] = [...models];
  return { ...place, commit, at, rounds: highest, model: models.size === 1 && only !== undefined ? only : null };

// apps/desktop/test/model-outcomes.test.ts, in "holds none where the work item has no round entry":
    expect(outcomeOf(place, "abc", [{ ...ran(3, PROOFER, 1, "opus"), chain: null }], 1)).toBeNull();
```

```iadd
verdict: fixed a9f1404
answer: `model-outcomes.ts#outcomeOf` now reads an entry with no chain as no round and judges the line it would write by `lineOf` after a JSON round trip, which is what the file's reader sees, so no line it gives is one `read` refuses; each field `lineOf` refuses is held by one case, naming `holds none for a line the file's reader would refuse` (no round from chain null, commit "", at NaN, round 1.5, model "" read as none) and `writes no line its reader refuses` (three stores over one folder append nothing, `read()` gives `{ lines: [], unread: 0 }`, and a work item with a round entry appends once and reads clean), both seen red against HEAD's `outcomeOf` at the chain-null `toBeNull`, and the kept items (highest round, one model, two models, a model none) stay held by the existing cases, which passed before and after. `agentic mutate` over `outcomeOf` made five mutants (`Math.max(1,`, no round trip, `lineOf(written)` with no JSON round trip, `model ?? null`, `?? 1`) and all five were red, none survived.
```

## Confirmations

What matched: #418's *Done when*, a pane's stage in the ledger with its model, and a case. `chain-command-stages.ts:224` tells the `stage` line with the model `owed` printed. `turn-socket.ts:166` reads a model that is missing or no non-empty string as null and keeps the line (H1). `daemon-work-items.ts:597`, `:606` and `:608` enter the held stage at a `stage-ended` line and at a line of another kind or round, through `pane-stage-entries.ts`, with the fields H2 lists. The case at `daemon-work-items-pane-stage.test.ts` runs `start`, `owed` and `round` against a daemon over the turn socket and reads the entry from `ledger.jsonl` (read).

What matched: the rows "A stage handed twice" and "A stage the pane did not end" (read). `heldAfter` keeps the first clock and takes the latest model. The pane's end, the archive and the daemon's close each drop the stage with no entry, and a case holds the three. The removal of a work item goes through the same drop as the archive.

What matched: *Scope* item 2 as the phase 1 fold narrowed it. `judgments.ts:396` words "no cost reported" where a set holds an agent stage's entry and none reported a cost, and keeps "$0.00" for a gate-only and an empty set. The `costsOf` case of `chain-orchestrator.test.ts` holds all three (read).

What matched: #419's *Done when*, each stage's line naming its model in a column, and a case and a screenshot. `STAGE_COLUMNS` reads as H3 gives it. `modelText` at `inspection-sheet.ts:183` is called by `renderer/shared.ts` and `github.ts#stageRow` alike. The session's sentence drops the model. The plan's absence search `grep -rnE "session\.model|session: \{[^}]*model" apps/desktop/src apps/desktop/test` printed nothing (executed, exit 1). The shots of the `finished` and `lapsed` views show the column with Opus, Sonnet and an empty gate cell, and an empty cell on each lapsed line (read). `STAGE_COLUMNS` has no reader besides the window and the body (executed `git grep -n STAGE_COLUMNS -- apps`).

What matched: the wrap of "Fix pass on round 1" onto two lines in `register-light-finished.png`, which phase 2's builder left to the round. `index.html:476` gives the name the one flexible column, and the six columns after it take their content's width. At Register's wider face the name gives way, and its cells stay level with the line's first row. `night-watch-dark-finished.png` keeps the name on one line. `docs/design.md` *Components and their states* has the row of a list of records keep each column "at one place down the whole sheet", and no row or principle asks a stage's name to stay on one line, so the wrap is the layout working as designed and no defect (read).

What matched: #420's *Done when*, a record written after a cleared inspection that the routing's recommendation reads, and a case. `daemon-reads.ts:295` notes the work item at a head whose inspection is cleared. `ModelOutcomes` appends at mode 0600 once per work item and commit. `clearedOf` at `model-outcomes.ts:77` counts each work item by its newest line, with the mean to two places and `above` against the unrounded mean (H5). The three callers of `modelRecord` pass the repository's lines, and `recordSays` at `stage-models.ts:218` says the part. The cases hold the daemon's write, a second daemon's read of the same commit, the lapsed read, `models`, the daemon's route prompt and the chain command's route prompt (read). The scenario "1, 2 and 4 rounds give 3 work items, 2.33 and 1 above" matches `model-outcomes.test.ts` and `stage-models.test.ts` (read).

What matched: *Scope* item 7 and the third row of `## Removes`. `role-bundle/agents/orchestrator.md` and `role-bundle/skills/inspection/SKILL.md` each say what `cleared` and `above` count, and the sentence "a pane's stages make no entry" is rewritten (read).

What matched: the closing memo. Each row of `gaps.md` `## Not verified` names the owner for Q2 and Q3, as `plan.md` *Phases* gives those runs on a real login to a person, and the diff removes no row (read).

One subject: `apps/desktop/src/daemon/daemon.ts` is the daemon's root, which builds each subject and hands it its uses, and its eight added lines are the field, the construction and the passes of the record of cleared work items and of the ledger to the subjects that now take them, so it still holds that one subject.

One subject: `apps/desktop/src/renderer/index.html` is the window's markup and its one stylesheet, on the exceptions list of `scripts/file-sizes.mjs`, and its added line is one more rule for a cell of the sheet's grid beside the rules for its sister cells, so it still holds that one subject.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` named those two files and no other (executed). `pane-stage-entries.ts` and `model-outcomes.ts` hold the two new subjects the frame placed in modules of their own. The diff adds to `daemon-work-items.ts` and `daemon-reads.ts` only the calls into them, which are wiring (read).

Not raised, by the caller's narrowing to promises: the case "enters a null model where the line named none" in `apps/desktop/test/daemon-work-items-pane-stage.test.ts` holds a null model at the daemon, which the tail of the first case there already holds. It also holds the inspector's pair, which `pane-stage-entries.test.ts` holds at the pure level. A body cell takes the model's text unescaped at `github.ts#stageRow`. Only a forged turn-socket line could carry a `|` or a line break there, since a workflow's model is `\S+` and a chain command sends what `modelFor` gave. The round weighed that path and found no defect a person or a program meets.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the full suite, `test:app`, the lint and the typecheck at the head the inspection reads. The phase records' runs are the builders' claims, and this round ran none, so the suite stays `unverified`. | `apps/desktop` | the orchestrator, by its broad run after the rounds settle |
| Whether a pane's real `claude` session starts its subagent on the model `owed` printed (Q2), and whether a real orchestrator or pane session cites `cleared` in its recommendation (Q3). | `frame/questions.md` Q2 and Q3, `gaps.md` `## Not verified` | the owner, by hand on a real login (#493 and #742) |
| The shots that finding 1 asks to retake. The round read the committed shots and did not run the screenshot run. | `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/` | the fix pass, then the next round |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_outcomes.mjs <clone>`, a script in the round's scratch directory that imports `apps/desktop/src/daemon/model-outcomes.ts` and calls `outcomeOf` and `ModelOutcomes.noteCleared` three times for one work item and commit, given one `proofer` `round` entry with `chain` null | `outcomeOf` gave `rounds: 0`. Each of the three `noteCleared` calls appended a line, so the file held three lines, and `read()` gave `{"lines":[],"unread":3}`. |
