# Review round 1: 1797777195-the-pull-request-check-reads-a-runs-on-base-lines

```aicd
target: 9c727a537 against c1e9fbace
```

This is the work item's first round, so it carries no fact from an earlier round: each fact below was read or run at `9c727a537`. The work item has no `frame/design.md`, so stage 2 held the build to `routing.md`, `frame/plan.md` *Judgments of the run*, `gaps.md` and `changelog.md`. The base `c1e9fbace` is `origin/release/next` as the spawn prompt names it. Below, `<scratch>` stands for this round's scratch directory outside the repository.

## Findings

### 1. The daemon now reads a run block that holds `on-base:` or `on-base-by-hand:` as a passed run of the broad gate, though the plugin writes such a block for a run that failed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-records.ts:108`, `apps/desktop/src/daemon/inspection-records.ts:144`, `apps/desktop/src/daemon/chain/standing.ts:277`, `apps/desktop/src/daemon/chain-records.ts:37`, `apps/desktop/src/daemon/chain/prompts.ts:451`, `apps/desktop/role-bundle/agents/inspector.md:36`, `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/changelog.md`
evidence: read `apps/desktop/src/daemon/record-blocks.ts:255`, `apps/desktop/src/daemon/inspection-records.ts:108-118`, `apps/desktop/src/daemon/inspection-records.ts:144`, `apps/desktop/src/daemon/chain/standing.ts:272-279`, `apps/desktop/src/daemon/chain/step.ts:329-331`, `apps/desktop/src/daemon/chain/prompts.ts:451`, `apps/desktop/role-bundle/agents/inspector.md:36-37`, the plugin's `lib/fields.py:301-310` and `skills/verify/scripts/gate_file.py:2-36` at AgenticSeal 0.64.0
```

Why it matters: the plugin's `lib/fields.py:301-303` says that a run block holding `on-base:` or `on-base-by-hand:` "records a run that failed only in the files they name", and its `skills/verify/scripts/gate_file.py:24-28` appends such a block after a run that failed in test files that also fail at the base. Owlery's daemon writes a run block only after a run that passed (`inspection-records.ts#gateText`), and its own way through a failure that stands at the base is a failure record, a crafter's `rejected` close and a later passed run with a note above it (`apps/desktop/role-bundle/agents/crafter.md:286-287`, `apps/desktop/role-bundle/agents/inspector.md:284-293`).

Before this change the daemon's reader refused the line, so `chain/standing.ts:274-275` stopped the chain with `the reader refuses line <n> of trail/gate.md` and a person decided. At `9c727a537` the daemon's `RUN_BLOCK` takes the line, and `readGate` (`inspection-records.ts:108-118`) keeps only the commit, the base and the `check:` line of each block. So `newestRunOf(gate.runs, null)` at `chain/standing.ts:277` takes the failed run as the broad gate's newest run, and `gateHolds` (`chain/step.ts:329-331`) is true where no path of the gate's input changed after its commit. The chain then owes no run of the gate. The inspector's prompt then says `The broad gate's newest run passed on <commit>` (`chain/prompts.ts:451`). The inspector's definition says that `trail/gate.md` is "written when its own run of the repository's broad gate passed" (`inspector.md:36-37`), and nothing in it reads an `on-base:` line. `lastRun` (`chain-records.ts:37-40`) gives the window and the inspection sheet the same commit as the gate's run.

The path opens wherever the daemon reads a work item whose gate record the plugin's gate wrote, as `CLAUDE.md` *Work items across sessions and machines* lets a session take a work item over from the step it reached. This round did not run that hand-over on the real path, so whether the daemon takes such a work item into its chain today is read and not executed. The issue asks the pull request check alone to read the three lines and decide nothing on their values. That holds for `pr-check/`, whose arm passes the block as the plugin's own `chain_check.py` does. The issue asks nothing of the daemon's chain, and the change also moved the daemon from a stop to a pass. `frame/plan.md` *Judgments of the run* records no weighing of that move. `changelog.md` says "both readers read them for their shape alone and decide nothing on the files they name", which tells a reader of the release notes that nothing changed in what the daemon decides.

The fix keeps the two readers in agreement on what each block holds, which `apps/desktop/test/record-blocks.test.ts` compares, and moves the decision into the daemon's chain. The snippet below stops the chain as it stopped before this change. The other choice is to give the daemon's inspector the files and a rule that reads them, as the plugin's `pr_body.py` names them in the body for its inspector. That choice adds a rule to `inspector.md` and a line to `chain/prompts.ts`. Each reader of `readGate` that takes the broad gate's newest run as a pass is owed the same reading: `chain/standing.ts:277`, `chain-records.ts#lastRun` and `github.ts:556`. The last of these copies the block whole into the body, so it needs no change.

```ts
// apps/desktop/src/daemon/inspection-records.ts
export interface Run {
  commit: string;
  base: string;
  check: string | null;
  /** The files an `on-base:` and an `on-base-by-hand:` line name, as written, joined by `, `: a run the plugin's gate recorded that failed in files that fail at the base too. Null where the block holds neither line, a run that passed. */
  failedAtBase: string | null;
  line: number;
  end: number;
}

// in readGate, beside `check:`
const atBase = ["on-base:", "on-base-by-hand:"].flatMap((key) => (field(block, key)?.value ?? []));
// ...
failedAtBase: atBase.length === 0 ? null : atBase.join(", "),

// apps/desktop/src/daemon/chain/standing.ts, after `const newest = newestRunOf(gate.runs, null);`
if (newest?.failedAtBase != null) throw new ChainStop(`the broad gate's newest run in ${gateFile}, on ${newest.commit}, failed in ${newest.failedAtBase}, which the plugin's gate recorded as failing at the base too; Owlery takes no such run as a pass, so the person decides whether the gate runs again`);

// apps/desktop/src/daemon/chain-records.ts#lastRun: no commit for such a run
const newest = newestRunOf(runs, null);
return refusals.length > 0 || newest?.failedAtBase != null ? null : (newest?.commit ?? null);
```

The changelog's bullet then says what the daemon does with such a block. A case of `apps/desktop/test/chain-standing.test.ts` holds the stop.

```aicd
verdict: fixed ed32c8f4c
answer: Took the record's first choice. `inspection-records.ts#Run` gains `failedAtBase`, which `readGate` fills with the values of the block's `on-base:` and `on-base-by-hand:` lines joined by `, `, null where it holds neither. `chain/standing.ts#standingOf` now stops the chain, after the reader's refusals and before it reads any newest run, where the newest run of any check the gate record names, the broad gate's and each `check:` name, holds such a line, saying which run, at which line, on which commit and in which files, and that the person decides whether the check runs again; so `newestRunOf` at the broad gate's read, at each module check's read and in `failureStandings` never takes such a run as a pass, and `gateHolds`, the inspector's prompt at `chain/prompts.ts` and `role-bundle/agents/inspector.md` are reached only past the stop. `chain-records.ts#lastRun` returns no commit for such a run, so the window and the inspection sheet, which read it, name none. `github.ts#bodyRecords` was read and left: it copies the block whole and is reached only after a cleared inspection, which the stop comes before. `changelog.md` now says what the daemon does. The fix adds a guard and replaces no mechanism. Cases: the new case of `chain-standing.test.ts` holds the stop on the broad gate's newest run, the read on once a passed run stands below it, and the stop on a `check: lint` run; `chain-records.test.ts` holds `lastRun` for each line in either order and a `grew:` line alone; `inspection-records.test.ts` holds the join. `agentic mutate` turned red every mutant, none survived: in `readGate`, dropping `on-base:` from the keys, dropping `on-base-by-hand:`, `failedAtBase: null`, and a join by `,`; in `standingOf`, the guard made false, the checks read narrowed to the broad gate's, and the oldest run read in place of the newest; in `lastRun`, the `failedAtBase` test removed. Each was read failing in the new cases.
location: `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/chain-records.test.ts`, `apps/desktop/test/inspection-records.test.ts`
```

### 2. `docs/aicd.md` and `docs/aicd.ko.md` say the `on-base:` lines name the files of "a run that failed only at the base", and still call every block a passing run

```aicd
severity: should
kind: unforeseen defect
location: `docs/aicd.md:103`, `docs/aicd.md:123`, `docs/aicd.ko.md:103`, `docs/aicd.ko.md:123`, `pr-check/lib/fields.py:337`
evidence: executed `git grep -n -F -e "passing run" -e "통과한 실행" -- docs/aicd.md docs/aicd.ko.md`, `git grep -n -F "failed only at the base"`, `git grep -n -F "기준 커밋에서만 실패한"`; read `scripts/gate-course.mjs:199-225`
```

Why it matters: `docs/aicd.md` is the document a person or an agent reads to write or read a gate record. The new sentence at `docs/aicd.md:123` says that an `on-base:` line "names the test files a run that failed only at the base failed in". Read as written, it is a run that failed at the base commit alone, so the head passed. The plugin's `lib/fields.py:301-306` says the opposite: the run at the head failed, and it failed only in files that the gate's run at the base also holds failing. The Korean sentence `기준 커밋에서만 실패한 실행` reads the same way. The same bullet still opens with "one block per passing run", and the table row at `docs/aicd.md:103` still says the record holds "each passing run of the broad gate". A reader who builds a reader of the record from these sentences takes an `on-base:` block for a passed run, which is finding 1's defect.

The sentence also says "each reader reads those three for their shape alone". That is a universal about the tree, and the tree already contradicts it. `scripts/gate-course.mjs#lastRunBlock` (`:205-225`) reads the last run block only where it holds a `run:` line alone or with a `plugin:` line, and returns no last run for a block that holds a `grew:` or `on-base:` line. The gate then runs every test file. That reader is reached only in a record that holds no line of `scripts/gate-record.mjs`, so its cost stays small, but the sentence is false of it.

The searches printed `docs/aicd.md:103`, `docs/aicd.md:123`, `docs/aicd.ko.md:103` and `docs/aicd.ko.md:123` for the passing-run statements. They printed `docs/aicd.md:123`, `pr-check/lib/fields.py:337` and `docs/aicd.ko.md:123` for the wording "failed only at the base". These searches are a sample, since a statement in other words escapes them. The snippet covers the two `docs/aicd.md` lines, and the fix pass owes the two Korean lines and the comment at `pr-check/lib/fields.py:337` the same reading. Its sentence on what the daemon does follows finding 1's answer.

```markdown
| `trail/gate.md` | each run of the broad gate that passed, and each run the plugin's gate recorded that failed only in test files that fail at the base too |

- **The gate record** holds one block per recorded run, `run: <commit> against <base commit>`, with at most one `check: <name>`, which names the check of the inspector module that ran where it is not the broad gate. A block the plugin's gate writes may also hold a `grew:` line, which names the files past the length guide that the run read. It may also hold an `on-base:` or `on-base-by-hand:` line, which names the test files the run failed in, each of which also fails at the base; such a block records a run that failed in those files alone, and a block with neither line records a run that passed. The pull request check and the daemon's reader, `apps/desktop/src/daemon/record-blocks.ts`, read the three lines for their shape alone, and the pull request check decides nothing on the files they name (#1687). [Here one sentence says what the daemon does with such a block, as finding 1's answer settles it.] A block with no `check:` line is a run of the broad gate, and each reader of the broad gate's newest run, the pull request check among them, reads the newest such block.
```

```aicd
verdict: fixed 057621962
answer: Rewrote `docs/aicd.md` and `docs/aicd.ko.md` at the table row of `trail/gate.md` and at the gate record bullet in the words of the plugin's `lib/fields.py` on these lines: a block holding `on-base:` or `on-base-by-hand:` records a run that failed only in the files they name, each failing at the base too, what each line names, and that a block with neither records a run that passed, as every block Owlery writes does. The bullet now names the readers exactly, the pull request check and the daemon's reader `record-blocks.ts`, which read the three lines for their shape alone, says that the daemon's chain stops on such a newest run after finding 1, and says that `scripts/gate-course.mjs` takes a block with any of the three lines as no last run. The comment of `pr-check/lib/fields.py`, the docstring of `record-blocks.ts#RUN_BLOCK`, and in `ed32c8f4c` and `c37694840` the module comment and the `GATE_FILE` and `Run` docstrings of `inspection-records.ts`, which called every run block a passed run, say the same. The finding's searches, run again at `c37694840`: `failed only at the base` and the Korean wording print nothing. The passing-run search prints `docs/aicd.ko.md` lines 103 and 123, which are the rewritten sentences, and lines 186, 211, 217 and 245, each stating the runs Owlery's own gate step commits, which pass, and so they stand; `docs/aicd.md` prints none.
location: `apps/desktop/src/daemon/record-blocks.ts`, `apps/desktop/src/daemon/inspection-records.ts`
```

### 3. No case refuses a malformed `on-base:` value or a `grew:` count that opens with 0, so the two readers can drift on those shapes with every case green

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/record-blocks.test.ts:51`, `apps/desktop/src/daemon/record-blocks.ts:258`, `pr-check/lib/fields.py:367`
evidence: executed `git grep -n -F "on-base" -- apps/desktop/test pr-check`, which printed `record-blocks.test.ts:50` and `:51` alone among the cases; read `apps/desktop/test/record-blocks.test.ts:50-51`, `apps/desktop/test/record-blocks.test.ts:297-310`
```

Why it matters: the change adds three shapes to each reader. Its cases refuse two of them, an `on-base-by-hand:` path out of backticks and a `grew:` line with no guide (`record-blocks.test.ts:51`). No case gives a malformed `on-base:` value, and no case gives a `grew:` count or guide that opens with 0. So a loosening of the `on-base:` shape, or of `GREW_ENTRY`'s count, in one reader alone would make the pull request check and the daemon disagree on a gate record while every case passes. Keeping the two readers in agreement is what `record-blocks.test.ts:297-310` is for.

The refusal fixture at `:51` is also green at the base. There, both of its lines are refused as no field of a run block, at the same lines 3 and 8. The session's account names the positive fixture alone as red at `487a2364a`, and neither `gaps.md` nor `frame/plan.md` holds a mutation claim for the three shapes. So no record shows that a case fails with a shape loosened. This round broke no shape, since the three are units the diff adds (`skills/code-review/SKILL.md` *Probes and regression tests*). Its parity probe below showed that the two readers agree today on both shapes this finding names.

```ts
  { name: "a run block whose on-base line joins two paths by a comma alone, and one whose grew line names a count that opens with 0 (#1687)", text: `${F}aicd\nrun: 0123abc against 89abcde\non-base: \`a/x.test.ts\`,\`a/y.test.ts\`\n${F}\n\n${F}aicd\nrun: 0123abc against 89abcde\ngrew: past 800: \`a/b.ts\` 0942\n${F}\n`, blocks: 0, refusals: [3, 8], notices: [] },
```

The fix pass shows the fixture red with `agentic mutate` on the `on-base:` shape and on `GREW_ENTRY`'s count in each reader, and shows the fixture at `:51` red with the `on-base-by-hand:` shape and the `grew:` guide loosened.

```aicd
verdict: fixed d08847b99
answer: Added the record's refusal fixture to `record-blocks.test.ts`, with a third block whose `grew:` guide opens with 0, since the finding names a count or a guide and the record's snippet held the count alone. `agentic mutate` on `record-blocks.ts` and on `pr-check/lib/fields.py`, each against `test/record-blocks.test.ts`, turned all ten mutants red and none survived. In each reader the `on-base:` shape taking an optional space after the comma, `GREW_ENTRY`'s count taking a leading 0, and the `grew:` guide taking a leading 0 each failed on the new fixture. The `on-base-by-hand:` shape loosened to any text and the `grew:` line's `past <guide>: ` made optional each failed on the fixture of line 51, which the mutants show now holds those two shapes. Each failure was read on the line that names its fixture.
```

### 4. `routing.md` answers `Review` with `one review`, which no reader of the routing takes, so the pull request check reads the work item as having no declaration

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/routing.md:5`
evidence: executed `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree` and the plugin's `skills/code-review/scripts/chain_check.py` with the same arguments, each of which printed, at `routing.md:0`, the line that the file is not a readable declaration and needs a Review, a Destination and a Branch row; read `pr-check/lib/routing.py:63-66`, `pr-check/lib/routing.py:250-251`, `pr-check/skills/code-review/scripts/chain_check.py:3163-3172`, `apps/desktop/src/daemon/routing-declaration.ts:20`
```

Why it matters: the `Review` row's cell reads `one review`. The pull request check's routing reader takes only `through the review chain` or `straight to the PR` there (`pr-check/lib/routing.py:63-66`), and returns no declaration for any other answer (`:250-251`). The check's arm then adds `not a readable declaration` to its problems (`chain_check.py:3163-3172`), and reads none of the work item's records behind it: its rounds, its gate record and its inspection. Both copies of the check printed that line at this round's target. On the pull request, `check` and `inspection / records` would fail with it, so the work item cannot merge, and it is the same check whose refusal this work item exists to lift for #1685. The daemon's reader takes the same two answers (`apps/desktop/src/daemon/routing-declaration.ts:20`). The plugin's `skills/implement/agentic-route.md` *Under agentic*, at its **Review** bullet, gives `through the review chain` as the answer for a change given one review. "One review" is how many rounds the run expects, and it is no answer of the row.

This round's own record is also read by neither copy of the check while the routing does not read, so its `chain_check.py` run could not confirm that the record's blocks parse. The round read the record through the plugin's `lib/fields.py` instead (`## Probes`).

```markdown
| Review | through the review chain |
```

The bullet of *Why this way* that opens `**Review: one review**` may keep its words, since no reader parses that prose.

```aicd
verdict: fixed 0f628a190
answer: The orchestrator fixed the `Review` row to `through the review chain` at `0f628a190`, and the bullet of *Why this way* names the same answer; this pass made no change to the file.
location: `agentory/threads/1797777195-the-pull-request-check-reads-a-runs-on-base-lines/routing.md`
```

## Confirmations

What matched: the change does what the issue's first two bullets ask. `pr-check/lib/fields.py#RUN_BLOCK` at `9c727a537` differs from AgenticSeal 0.64.0's `lib/fields.py#RUN_BLOCK` only in the `check:` spec that Owlery adds after `plugin:` (executed `diff` of the two `RUN_BLOCK` definitions). The fixture at `apps/desktop/test/record-blocks.test.ts:50` holds #1685's block, ``on-base-by-hand: `apps/desktop/test/theme-controls.test.ts` ``, and its comparison runs `pr-check/lib/fields.py` through `pythonRead` (`record-blocks.test.ts:256-279`). The check's gate arm refuses only what `fields.read` refuses (`pr-check/skills/code-review/scripts/chain_check.py:2150-2157`, `:2256-2258`), and then takes the newest block with no `check:` line as the newest run (`:2261-2264`), as the plugin's own arm does (read).

What matched: the two readers still agree. The parity probe gave 13 edge shapes of the three lines to both readers and found no difference. The shapes were leading zeros, a missing space, a trailing comma, empty backticks, lines out of the plugin's order, a line twice, all five lines with `check:`, a Hangul path, a comma inside backticks and CRLF line ends (executed, `## Probes`). Both readers take the three lines in any order, as each takes a key held at most once; the plugin writes them in its order.

What matched: what worked before still works for every other reader of a run block in `apps/desktop/src/daemon/`, apart from finding 1. `gateText` (`inspection-records.ts:180-197`) still writes `run:` and `check:` alone and now appends below a block the plugin wrote with these lines. `holdsNotes` reads block positions alone. `records-migration.ts:76` reads `trail/gate.md` with `RUN_BLOCK` on both sides. `github.ts:554-563` copies the newest broad-gate block whole into the body (read).

What matched: the diff touches no seam of the row `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names. It moves no unit out of a module, and it removes or narrows no behaviour a case held: before it, no case gave a run block an `on-base:`, `on-base-by-hand:` or `grew:` line (executed `git grep -n -F "on-base" -- apps/desktop/test pr-check`, read `record-blocks.test.ts` at `c1e9fbace`). So the round owes no break.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next." (executed, exit 0).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line for the cases the change adds or changes (executed, exit 0).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #1685's `inspection` check passes when it runs again after this pull request merges, the issue's third bullet | `gaps.md` *Not verified*, second row | the orchestrator, after the merge |
| The whole desktop suite, which this round did not run and the session labels unverified past its 13 files; that label is honest | `gaps.md` *Not verified*, first row | the orchestrator's broad run |
| Whether Owlery's daemon takes into its chain a work item whose gate record the plugin's gate wrote, which opens finding 1's path on the real path | `apps/desktop/src/daemon/chain/standing.ts:272-279` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_run_block.test.ts` in `apps/desktop`, a probe file that compared the two readers and read `lastRun` | The launcher ran no case: the suite's guard refused the file because it reaches `pr-check` and `scripts/suite-reads.mjs` `PATH_READERS` does not name it. The file was removed, and the worktree's `git status --porcelain` printed nothing after. |
| `apps/desktop/node_modules/.bin/esbuild apps/desktop/src/daemon/record-blocks.ts --bundle --format=esm --platform=node --outfile=<scratch>/record-blocks.mjs`, then `node <scratch>/test_tmp_run_block.mjs <root>/pr-check/lib` | All 13 shapes came back `same` for the daemon's reader and the check's: 5 refused at line 3 by both, `on-base` twice refused at line 4 by both, and 7 read as one block by both; `differ: 0`, exit 0. |
| `git grep -n -F "on-base" -- apps/desktop/test pr-check` | Printed `apps/desktop/test/record-blocks.test.ts:50` and `:51` among the cases, and the three lines of `pr-check/lib/fields.py`. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree`, run from the plugin's root, and the same from `pr-check/` | Both exited 0, since no pull request is open, and both printed the routing line of finding 4. Neither read this record, because the routing did not read. |
| `python3 -B -c` with the plugin's `lib/fields.py` `read(text, ROUND_RECORD)` over this record | The first run refused finding 1's `location:` line for its parenthesised names, which the record then dropped. After the edit, the plugin's reader and `pr-check/lib/fields.py` each read the round block and four finding blocks and refused nothing. The repository's check, run without `-B`, left `pr-check/lib/__pycache__/` in the worktree, which the round removed. |
