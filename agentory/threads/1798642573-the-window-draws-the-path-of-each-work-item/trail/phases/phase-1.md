# Phase 1: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

The phase was built, then built again after the frame took up review round 1. This record says what stands at the commit the Status cell names.

### The two real work items, as the code draws them

`apps/desktop/test/fixtures/work-path/` holds the records of the two work items `frame/design.md` *What the window shows* draws, with the whole of each gate record. The path composed from the trimmed records and the path composed from git at the same commits were the same text. The code gives the frame's steps in the frame's order, and "Route" first, which the strip leaves out. "Pull request merged" of the short drawing is H5's, which phase 5 delivers.

- Short form of `1798318086-a-session-writes-no-ruling-in-owlerys-name` at `793fb97be`: Route Whole Owl Chain, Plan 4 phases, Earlier part merged, Phases 3–4, Reviews 6–8 8 problems, Inspection withheld, Review 9 1 problem, Inspection withheld, Review 10 2 problems, Fixes 1 fixed, Review 11 2 problems, Fixes 2 fixed, Review 12 1 problem.
- `1798317026-a-refused-read-tells-the-folder-went` at `53e882377`: Route Whole Owl Chain, Plan 1 phase, Phase 1, Review 1 4 problems, Fixes 4 fixed, Review 2 no problem, Tests passed on a rerun, Inspection cleared.

### The merged work items of this repository

The path of each merged pull request whose branch names one work item, 417 of them, was composed in a copy of round 1's clone and held against what round 1's code gave of it. 222 paths say something else than before, and none refused. One path may stand in several rows.

| What changed | Paths |
|---|---|
| A review says that a problem of it stands in the same place as an earlier one's | 109 |
| A run of the tests passed on a rerun | 95 |
| A review says that a problem of it came back | 66 |
| Fixes say that a problem they fixed came back | 59 |
| A failed run of the tests is a step that was none before | 43 |
| A question of the frame's table stands after a later step | 17 |
| A question of the frame's table stands in "Earlier part" | 5 |
| A run of the tests passed, with notes | 4 |
| Phases, reviews or inspections stand in another order | 3 |
| No option is said to be passed over, where the answer names none | 3 |

The runs of the tests are 649 passed, 113 passed on a rerun, 44 failed, 14 with no new failure and 4 passed with notes, as the count the framer took of the records with a reading of its own. The links the paths hold are 86 `reopens:`, 329 `regression:` and 218 `recurs:`, as a count of those lines in the records gives with no code of Owlery's, for each work item by itself. Ten changed paths were read beside their records: #2204, #2189, #2157, #1934, #1819, #1652, #1317, #1013, #439 and #370. None said anything its records do not. No merged work item holds a record of a failed run or of comments sent back, so their fixes are held by cases alone.

### What the build adds to the order of the steps

- A path takes 4 gits. It takes one more where the frame's table holds a question for a person, since git is asked which commit added each row, and two more where a step's commit is not on the branch: one names the copies the clone holds of the base branch, and one reads those steps' records at each copy (S35). Where the base holds the branch's own commits, as after a merge that made no squash, no commit is left on the line. The line is then read again from the commit the work was made from, by one git more, so the order is not lost.
- The copies of the base come from `baseCopies` of `apps/desktop/src/daemon/worktree-bases.ts`, a new function. The daemon had none that names them: `basePatterns` and `baseRef` there give the one ref a name reads as, `since-merge.ts` reads each remote's branch of a name and no local one, and `pull-request-find.ts` takes from a branch it follows its name alone. `baseCopies` also gives the remote's branch a local base follows under another name, by one git more, since the first list does not hold it. Where the base's name names no branch at all, the commit the work was made from is read, as before.

### Gaps of the frame filled

- S41 says that a run that failed and one that passed at one commit are two steps, and *The order of the steps* says that the last run told above a block at its commit is the block's own. Both hold as the code reads them: such a run is the block's own only where it can have ended as the block says, which a run that failed for good did not, but for a block that fails as the base does.
- The sentence of Owlery's chain about an earlier run is joined with the run below it at that commit, whatever that run's own line says, since the sentence itself says that the run below ran alone. It names no files, so `failedIn` is null for it.
- `failedIn` of a failed run that a failure's record tells of comes from the gate's line of the same run where one stands. For a block that fails as the base does it counts the files the block names.
- A row of the frame's table with an empty number stands under "Order unknown", since git cannot be asked for it. A row that one commit takes away and gives again, in other words or at another place, was not added by it.
- A question of the frame's table that stands on the branch is drawn after "Earlier part", since it was asked after that part merged. One the record of decisions holds stands before it, as it did.
- A failed run of a check stands before a run that passed at the same commit. Fixes that share a commit stand in the order of what they answer.
- A shortened name that two commits of the line open with gives no place.
- Questions: a row of `frame/questions.md` gives a step only where a person answers it and `decisions.md` does not hold the same question. Where `decisions.md` does not read, an open row is left out, since its answer may stand there. A question the work was parked with, and one of a stage that is not on the path, stand under "Order unknown". The ruling on a stage's question is its answer, and an answered question that only rules on one is no step.
- `plan.md` is named in `unread`, and its phases that read still give steps, where a Phase cell holds no number or the `build-after:` block does not read. Every other record with a line its reader refuses gives no step at all, since the rest of an inspection could show the work cleared where the unread verdict withheld it.
- H3: "more than 12 steps" counts "Earlier part" and "Order unknown" as one each, and the 14 nodes leave the route out of the count as the 12 do. A question before the newest six joins the reviews where no phase stands between the two kept steps, and stays its own node where only questions do. Numbers that do not follow each other are listed, "Phases 2, 4–5". Tests and inspections with no review among them take the words of the last of them.
- A client is sent each text of a record cut at 2000 characters, as the other records are (`apps/desktop/src/daemon/daemon-text.ts`).

### Choices from the `left to the build` rows

*How git is asked for the commit that added a row*: one `git log --patch` of the table's file over the line, whose last commit to add a row of a number is the first that did. It passes over a commit that also takes a row of that number away.

*How a moving record is held off while a path is read*: the first git resolves the names of the head and the base to commits, and every later git is given those commits.

### What the next phases need

- `everyNode(path)` and `shortNodes(path)` of `apps/desktop/src/shared/path-short.ts` give the nodes, each with its `steps` and, for a group, `group`: `steps`, `earlier` or `unplaced`. `isLong(path)` says whether "Show every step" is owed.
- The window's handler of `path` in `apps/desktop/src/renderer/renderer.ts` takes nothing yet. The daemon refuses `readPath` where it refuses `readBackRecords`, with a sentence, and answers null where the head holds no directory of the work item.
- `apps/desktop/test/path-records.ts` gives the paths of the two fixtures (`heldPath`), builders of records for a case, and builders of a review, of fixes, of comments sent back and of a run of the tests as steps (`reviewStep`, `fixesStep`, `sentBackStep`, `testsStep`).
- `unverified` names the newest fixes nobody read by what they answer and its number, `{ answers, number }`, which is the `answers` and the `number` of their step.
- `returns` and `cameBack` hold one entry for each link, so a drawing that wants one edge for a pair of steps joins them.
- `renderer.ts` is two lines longer, and `node scripts/file-sizes.mjs` passes.

### Runs

The files that read a changed path are nearly the whole suite, since `protocol.ts` and `acts.ts` are read nearly everywhere. So the phase ran each file it changed, each file a search with `git grep -l` found for a changed unit whose output or signature moved, and `citations.test.ts` and `tests-reading.test.ts`. The rest is the broad gate's.

The runs that follow were taken as the phase was first built and as the frame took up what it found. The last part of this section holds those taken after round 1.

The search for each changed unit was `git grep -l <unit> -- apps/desktop/test` for `unruledQuestions`, `stage-rulings`, `plan-parts`, `filesUnderThreads`, `record-at-commit`, `daemon/acts`, `daemon-handlers`, `daemon-reads"` and `readBackRecords`. The files it printed and the phase did not run call `unruledQuestions` through a whole chain or read `readBackRecords`, whose code did not change: `chain-failed-gate`, `chain-settlement`, `chain-skeletons`, `chain`, `gate-failure-stages`, `pr-check-records`, `stages-before-build`, `chain-start-refusal`, `merged-rounds`, `chain-pull-request`, `daemon-branch-facts`, `daemon-odd-base`, `inspection-sheet-view` and `test-runner-merge`.

The new units and the seams were broken with `agentic mutate`, in a clone of the branch. A mutant that a first run left standing is red in a later run below, after its case was written, but for one: the seventh of `work-path-reads.ts`. It took away a condition that said a second time that nothing is asked where every step is on the line, so the condition was removed.

```
agentic mutate apps/desktop/src/daemon/work-path.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path.test.ts'" --out <scratch>/mut-work-path \
 --replace 'commits: [target.commit], rank: RANK.review' 'commits: [target.commit], rank: 0' \
 --replace 'at.set(placed, Math.max(...places))' 'at.set(placed, Math.min(...places))' \
 --replace 'found !== undefined && found >= own' 'found !== undefined && found > own + 99' \
 --replace 'second !== undefined ? null : at' 'at === undefined ? null : at' \
 --replace 'commits.length > 0 && merged.has(same)' 'commits.length > 0' \
 --replace '? PLAN_PATH : step.record' '? step.record : step.record' \
 --replace 'if (got === null) unread.add(path);' '' \
 --replace 'if (planned?.unread) unread.add(PLAN_PATH);' '' \
 --replace "if (state !== \"built\") continue;" '' \
 --replace 'texts.has(left) ? left : PLAN_PATH' 'left' \
 --replace 'known === null ? answer === null : known.has(asks)' 'known === null ? false : known.has(asks)' \
 --replace 'answerer !== "a person" || ' '' \
 --replace 'if (state.is === "answered" && rules(grounds)) continue;' '' \
 --replace 'if (asked !== "batch") steps.nowhere.push(step);' 'if (false) steps.nowhere.push(step);' \
 --replace 'else if (by === "framer") steps.left.push(step);' '' \
 --replace 'taken ?? says' 'says' \
 --replace 'number: number - Number.MAX_SAFE_INTEGER' 'number' \
 --replace 'failure.check === BROAD_GATE_CHECK.name ? null : failure.check' 'failure.check' \
 --replace 'failedAtBase === null ? "passed" : "failed"' '"passed"' \
 --replace '(at.get(review) ?? place) >= place' '(at.get(review) ?? -1) >= place' \
 --replace 'earlier.includes(inspection) ? -1 : place' 'place' \
 --replace 'outcome === "cleared")' 'outcome !== "undecided")' \
 --replace '(leavesOut(placed) ? [] : [placed.step])' '[placed.step]' \
 --replace 'KIND_ORDER.indexOf(a.step.kind) - KIND_ORDER.indexOf(b.step.kind) || ' '' \
 --replace 'how: "by-fix" as const' 'how: "again" as const' \
 --replace 'comments.some(({ handed }) => handed)' 'false' \
 --replace 'comments.filter(({ check }) => check !== null).length' '0' \
 --replace 'named("fixes", after), named("review", after)' 'named("review", after)' \
 --replace 'planned !== null || design !== null' 'planned !== null'
agentic mutate: 29 mutants, 27 red, 2 SURVIVED, 0 with no verdict (93.0s)
```

```
agentic mutate apps/desktop/src/daemon/work-path.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path.test.ts'" --out <scratch>/mut-work-path-3 \
 --replace 'if (state.is === "answered" && rules(grounds)) continue;' '' \
 --replace 'how: "by-fix" as const' 'how: "again" as const'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.2s)
```

```
agentic mutate apps/desktop/src/daemon/path-plan.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-plan.test.ts'" --out <scratch>/mut-path-plan \
 --replace 'if (NO_ORDER.test(first)) continue;' '' \
 --replace 'first === "this work" || ' '' \
 --replace '|| (named.length === 1 && named[0] === own)' '' \
 --replace '|| other !== undefined' '' \
 --replace 'cells.length === head.length' 'cells.length > 0' \
 --replace 'orderInWords + said.size - order.length' 'orderInWords' \
 --replace 'buildAfter = issues;' 'buildAfter = [];' \
 --replace 'refused = true;' '' \
 --replace '[A-Z][0-9]+\b' '[A-Z][0-9]+z' \
 --replace 'under = OVERLAP_HEADING.test(live(at));' 'under = true;' \
 --replace 'if (read(plan, [PREREQUISITES_BLOCK]).blocks.length > 0) ' ''
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (38.6s)
```

```
agentic mutate apps/desktop/src/shared/path-short.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-short.test.ts'" --out <scratch>/mut-path-short \
 --replace 'LONG_PATH = 12' 'LONG_PATH = 13' \
 --replace 'const KEPT = 6' 'const KEPT = 5' \
 --replace 'const NODES = 14' 'const NODES = 13' \
 --replace 'filter((node) => !isRoute(node)).length > LONG_PATH' 'length > LONG_PATH' \
 --replace 'step.kind === "plan-changed" || ' '' \
 --replace 'step.outcome !== "cleared"' 'step.outcome === "withheld"' \
 --replace '(step.kind === "question" && has("phase"))' 'false' \
 --replace 'if (steps.every(({ kind }) => kind === "question")) return steps.flatMap(nodeOf);' '' \
 --replace 'while (steps[at]?.kind === "question") at += 1;' '' \
 --replace 'number === last[1] + 1' 'number > last[1]' \
 --replace 'after.length - room + 1' 'after.length - room' \
 --replace 'const last = steps.flatMap((step) => stepWords(step) ?? []).at(-1);' 'const last = steps.flatMap((step) => stepWords(step) ?? []).at(0);' \
 --replace 'sum + problems.length, 0' 'sum + 1, 0' \
 --replace 'path.steps.filter((step) => stepWords(step) !== null)' 'path.steps' \
 --replace 'if (at === 0) at = steps.findIndex(({ kind }) => kind !== "route" && kind !== "question");' ''
agentic mutate: 15 mutants, 13 red, 2 SURVIVED, 0 with no verdict (91.6s)
```

```
agentic mutate apps/desktop/src/shared/path-words.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-words.test.ts'" --out <scratch>/mut-path-words \
 --replace 'count === all ? (all === 1 ? "It" : "All")' 'false ? (all === 1 ? "It" : "All")' \
 --replace '[...new Set(returns.map(({ round }) => round))].sort((a, b) => a - b)' '[...new Set(returns.map(({ round }) => round))]' \
 --replace 'all === 1 ? ", which must be fixed" : must === all' 'must === all' \
 --replace 'step.onBase ? ", only in tests that fail without this work too" : ""' '""' \
 --replace 'step.answer ?? "no answer yet"' 'step.answer ?? "open"' \
 --replace 'const comments = step.count - step.checks;' 'const comments = step.count;' \
 --replace 'return { keyword: "Check", note: outcome' 'return { keyword: "Tests", note: outcome' \
 --replace 'putOffTo.length === 0 ? "" : ' '' \
 --replace '/[.!?…]$/u.test(text) ? text : ' ''
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (54.9s)
```

```
agentic mutate apps/desktop/src/daemon/plan-parts.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/plan-parts.test.ts'" --out <scratch>/mut-plan-parts \
 --replace 'DEFERRED.test(status) ? "deferred" : ' '' \
 --replace 'cells.length === head.length ? (cells[delivers]?.text ?? null) : null' '(cells[delivers]?.text ?? null)' \
 --replace 'id.toLowerCase()' 'id' \
 --replace 'state === "built" ? [...status' 'state !== "open" ? [...status' \
 --replace '|^done\\b`' '`'
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (18.9s)
```

```
agentic mutate apps/desktop/src/daemon/chain/stage-rulings.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/unruled-questions.test.ts test/stage-questions.test.ts'" --out <scratch>/mut-stage-rulings \
 --replace 'state.is === "answered" ? [{ grounds, says: state.answer }] : []' '[]' \
 --replace '.findLast(' '.find(' \
 --replace 'steps.filter((step) => asksUnruled(step) && step.state === "taken")' 'steps.filter((step) => asksUnruled(step))' \
 --replace '    ...decisions.filter(({ by }) => by === "orchestrator").map(({ grounds, decided }) => ({ grounds, says: decided })),' '' \
 --replace '...steps.filter(({ by }) => by === "orchestrator")' '...steps.filter(() => true)'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (31.6s)
```

```
agentic mutate apps/desktop/src/daemon/work-path-reads.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-reads \
 --replace '"--topo-order", "--reverse", ' '"--topo-order", ' \
 --replace 'if (line.length === 0 && from !== null && from !== base) line = await lineOf(folder, head, from);' '' \
 --replace '...(item.baseCommit === null ? [] : [item.baseCommit])];' '];' \
 --replace '...(item.baseBranch === null ? [] : basePatterns(item.baseBranch))' '...(item.baseBranch === null ? [] : [`refs/heads/${item.baseBranch}`])' \
 --replace 'if (files.size === 0) return null;' '' \
 --replace 'if (reading.offLine.length === 0 || base === null) return reading.path();' 'return reading.path();' \
 --replace 'if (reading.offLine.length === 0 || base === null) ' 'if (base === null) ' \
 --replace 'const objects = await bytesOf(folder, [...files].flatMap(([path, object]) => (pathReads(path) ? [object] : [])));' 'const objects = await bytesOf(folder, [...files].flatMap(([path, object]) => (pathReads(path) ? [object] : []))); await bytesOf(folder, files.values());' \
 --replace 'if (head === null) throw' 'if (head === "") throw' \
 --replace 'if (Array.isArray(value)) return value.map(cut);' 'if (Array.isArray(value)) return value;'
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (1757.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/daemon-work-path.test.ts test/daemon-gone-reads.test.ts'" --out <scratch>/mut-wiring \
 --replace '          if (place !== null) return readWorkPath(held.item, place);
          // A head' '          if (place !== null) return null;
          // A head' \
 --replace '          await recordsHead(held);
          return null;' '          return null;' \
 --replace 'const path = await this.atRecords(held, async (place) => {' 'const path = await (async (place: RecordPlace | null) => {'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (27.7s)
```

```
agentic mutate apps/desktop/src/daemon/record-at-commit.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-at \
 --replace '`${folder}/`' '`${THREADS}/`'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (7.4s)
```

```
agentic mutate apps/desktop/src/daemon/record-at-commit.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-at-2 \
 --replace '`${folder}/`' '`${THREADS}/`'
red: the cases failed against the mutation (exit 1) (5.9s)
```

```
agentic mutate apps/desktop/src/shared/path-short.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-short.test.ts'" --out <scratch>/mut-path-short-2 --replace 'if (steps.every(({ kind }) => kind === "question")) return steps.flatMap(nodeOf);' '' --replace 'path.steps.filter((step) => stepWords(step) !== null)' 'path.steps'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.0s)
```

```
agentic mutate apps/desktop/src/shared/path-words.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-words.test.ts'" --out <scratch>/mut-path-words-2 --replace 'putOffTo.length === 0 ? "" : ' ''
red: the cases failed against the mutation (exit 1) (4.5s)
```

```
agentic mutate apps/desktop/src/daemon/plan-parts.ts --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-plan.test.ts'" --out <scratch>/mut-plan-parts-2 --replace 'cells.length === head.length ? (cells[delivers]?.text ?? null) : null' '(cells[delivers]?.text ?? null)'
red: the cases failed against the mutation (exit 1) (3.0s)
```

The words of S36 and "Order unknown", and the copies of the base of S35, were built after the frame took up what this phase had found. Their units were broken in the worktree. Two mutants a first run left standing, a local base that holds a merge nobody pushed and a base whose name names no branch, are red in later runs, after their case was written. The last run but one takes the followed branch away and runs every case of the file: the case of the followed branch and the one of the merge that no copy holds are both red.

```
agentic mutate apps/desktop/src/shared/path-words.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-words.test.ts test/path-short.test.ts test/work-path.test.ts'" --out <scratch>/mut-words5 \
 --replace 'step.onBase ? "no new failure" : step.outcome' 'step.outcome' \
 --replace '${step.outcome}${step.onBase ? ", only in tests that fail without this work too" : ""}.' '${step.outcome}.' \
 --replace 'keyword: "Check", note,' 'keyword: "Check", note: step.outcome,'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

```
agentic mutate apps/desktop/src/shared/path-short.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-words.test.ts test/path-short.test.ts test/work-path.test.ts'" --out <scratch>/mut-short5 \
 --replace '"Order unknown"' '"Place unknown"' \
 --replace 'Owlery does not know when these steps happened, since it found no commit of this branch for them.' 'Owlery found no commit of this branch for these steps.'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-bases.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-bases5 \
 --replace 'return [...new Set([own.commit, ...(followed === undefined ? [] : [followed.commit])])];' 'return [own.commit];' \
 --replace ' ?? (await listed(own.follows)).find(({ ref }) => ref === own.follows)' '' \
 --replace 'if (!own.follows.startsWith("refs/remotes/")) return [own.commit];' 'if (!own.follows.startsWith("refs/remotes/")) return [...new Set(refs.map(({ commit }) => commit))];' \
 --replace 'refs.filter(({ ref }) => named(ref))' 'refs' \
 --replace 'await listed(local, remote, `refs/remotes/*/${base}`)' 'await listed(local, remote)' \
 --replace 'new Set([own.commit, ...(' 'new Set([...('
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (21.1s)
```

```
agentic mutate apps/desktop/src/daemon/work-path-reads.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-reads5 \
 --replace 'item.baseBranch === null ? [] : await baseCopies(folder, item.baseBranch)' '[base]' \
 --replace '(copies.length === 0 ? [base] : copies)' 'copies' \
 --replace 'reading.offLine.length === 0 || base === null' 'base === null'
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (14.7s)
```

```
agentic mutate apps/desktop/src/daemon/work-path.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-path5 \
 --replace 'new Set(onBase.flatMap(' 'new Set(onBase.slice(0, 1).flatMap('
red: the cases failed against the mutation (exit 1) (9.5s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-bases.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-bases6 --replace 'new Set([own.commit, ...(' 'new Set([...('
red: the cases failed against the mutation (exit 1) (7.3s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-bases.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/work-path-reads.test.ts'" --out <scratch>/mut-bases7 --replace 'return [...new Set([own.commit, ...(followed === undefined ? [] : [followed.commit])])];' 'return [own.commit];'
red: the cases failed against the mutation (exit 1) (9.5s)
```

```
agentic mutate apps/desktop/src/daemon/work-path-reads.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mut-reads8 \
 --replace 'item.baseBranch === null ? [] : await baseCopies(folder, item.baseBranch)' '[]' \
 --replace 'base === null ? [] : [base]' '[]' \
 --replace 'if (reading.offLine.length === 0) return reading.path();' '' \
 --replace 'if (reading.offLine.length === 0) return' 'if (reading.offLine.length === 0 || base === null) return'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (132.2s)
```

### Runs after round 1

The paths of the merged work items, `agentic mutate` and the cases below were run as the frame took up round 1. A mutant that a first run left standing is red in a later run, after its case was written, but for four that no input could turn red, whose code went: a fallback to the second run's count where a first run has none, a condition on a line in a fence whose fence is words already, one on a path with no part that merged, which draws the same, and the options of the git that finds a question's rows which `apps/desktop/src/daemon/git-past-settings.ts` gives every git. The runs of `path-short.ts`, `acts.ts` and `frame-questions.ts` that stand last were taken in a clone that held the same code. A first run over `work-path-reads.ts` was stopped at its tenth mutant, while it waited for the machine, and is not printed below. It had left six standing, over how the first of several commits is chosen, over merges, over a side line of the history and over two options of git. The code was made simpler and three cases written, and the run printed below is over what stands.

```
agentic mutate apps/desktop/src/daemon/gate-lines.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts'" --out <scratch>/mutA-gate \
 --replace 'sameCommit(last.commit, block.commit) && (' '(' \
 --replace '!last.failed || last.goesOn ||' '!last.failed ||' \
 --replace ' || block.failedAtBase !== null) ? last' ') ? last' \
 --replace '(again || last.goesOn) && sameCommit' '(again) && sameCommit' \
 --replace '(again || last.goesOn) && sameCommit(last.commit, run.commit)' '(again || last.goesOn)' \
 --replace 'block.check === null && sameCommit' 'sameCommit' \
 --replace 'if (block.check === null) last = null;' 'last = null;' \
 --replace 'if (block.check === null) last = null;' '' \
 --replace 'notes: words });' 'notes: false });' \
 --replace '      words = false;' '' \
 --replace 'wordsBelow: words }' 'wordsBelow: false }' \
 --replace 'words ||= kinds[at] !== "live" || !SKIPPED_LINE.test(line);' 'words ||= !SKIPPED_LINE.test(line);' \
 --replace 'words ||= kinds[at] !== "live" || !SKIPPED_LINE.test(line);' 'words = true;' \
 --replace 'kinds[at] === "live" ? toldIn(line) : null' 'toldIn(line)' \
 --replace 'second.failed ? second.failedIn : (first.failedIn ?? second.failedIn)' 'second.failedIn' \
 --replace '(first.failedIn ?? second.failedIn)' 'first.failedIn' \
 --replace 'run.failed ? [{ block: null' 'true ? [{ block: null' \
 --replace 'passed && own?.reran === true' 'own?.reran === true' \
 --replace '(own?.failedIn ?? null)' 'null'
agentic mutate: 19 mutants, 13 red, 6 SURVIVED, 0 with no verdict (39.5s)
```

```
agentic mutate apps/desktop/src/daemon/work-path.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts'" --out <scratch>/mutA-path \
 --replace 'if (verdicts.length === 0 || refusals' 'if (refusals' \
 --replace 'if (runs.length === 0) return null;' '' \
 --replace 'if (gate?.wordsBelow) unread.add(GATE_PATH);' '' \
 --replace 'if (at === null) unread.add(path);' '' \
 --replace 'const built = placed.step.kind === "phase" ? places.filter((place) => !closing.has(place)) : [];' 'const built: number[] = [];' \
 --replace 'round > step.number && number !== null' 'number !== null' \
 --replace 'closes === undefined || closes.includes(problem)' 'true' \
 --replace 'if (status === "" || /^open\b/iu.test(status))' 'if (status === "" || /^open\b/u.test(status))' \
 --replace 'taken === undefined ? [] : options.map' 'options.map' \
 --replace 'step.kind === "tests" && step.check === null' 'step.kind === "tests"' \
 --replace 'known.has(oneLine(question)))) return' 'false)) return' \
 --replace 'told.delete(known);' '' \
 --replace '(known.step as TestsStep).failedIn = failedIn;' '' \
 --replace 'return found >= own ?' 'return found > own ?' \
 --replace 'fixes.answers !== "review" || step.number > fixes.number' 'step.number > fixes.number' \
 --replace 'answers !== "review" || step.number > fixes.number' 'answers !== "review" || true' \
 --replace 'records.asked[index]?.row !== null' 'true' \
 --replace 'question: 0, phase: 1' 'question: 1.5, phase: 1' \
 --replace 'const beforeRuns = (failure: number): number => failure - 1_000_000;' 'const beforeRuns = (failure: number): number => failure;' \
 --replace 'earlier.some(({ name }) => name === answers)' 'false' \
 --replace '${block === null ? "failed" : ""}`' '`'
agentic mutate: 21 mutants, 14 red, 7 SURVIVED, 0 with no verdict (50.2s)
```

```
agentic mutate apps/desktop/src/daemon/gate-lines.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts'" --out <scratch>/mutC-gate \
 --replace 'sameCommit(last.commit, block.commit) && (' '(' \
 --replace '(again || last.goesOn) && sameCommit(last.commit, run.commit)' '(again || last.goesOn)' \
 --replace 'if (block.check === null) last = null;' '' \
 --replace 'words ||= kinds[at] !== "live" || !SKIPPED_LINE.test(line);' 'words ||= !SKIPPED_LINE.test(line);' \
 --replace 'kinds[at] === "live" ? toldIn(line) : null' 'toldIn(line)' \
 --replace 'second.failed ? second.failedIn : first.failedIn' 'first.failedIn'
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (13.0s)
```

```
agentic mutate apps/desktop/src/daemon/work-path.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts'" --out <scratch>/mutC-path \
 --replace 'round > step.number && number !== null' 'number !== null' \
 --replace 'step.kind === "tests" && step.check === null' 'step.kind === "tests"' \
 --replace 'known.has(asks) || known.has(oneLine(question))' 'known.has(asks)' \
 --replace 'told.delete(known);' '' \
 --replace 'return found >= own ?' 'return found > own ?' \
 --replace 'answers !== "review" || step.number > fixes.number' 'answers !== "review" || true' \
 --replace '${block === null ? "failed" : ""}`' '`'
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (14.5s)
```

```
agentic mutate apps/desktop/src/shared/path-words.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-words.test.ts test/path-short.test.ts test/work-path.test.ts'" --out <scratch>/mutB-words \
 --replace 'new Set(links.map(({ problem }) => problem)).size' 'links.length' \
 --replace 'of("by-fix").filter(({ number }) => number !== null)' 'of("by-fix")' \
 --replace 'other.problem === problem && other.round === round' 'other.problem === problem' \
 --replace 'other.how !== "same-place" && other.problem === problem && other.round' 'other.how !== "same-place" && other.round' \
 --replace 'const unknown = returns.filter(({ how }) => !["again", "by-fix", "same-place"].includes(how));' 'const unknown: PathReturn[] = [];' \
 --replace '...endedSays(step, all), ...cameBackSays(cameBack, all), `' '...endedSays(step, all), `' \
 --replace '[what, ...cameBackSays(cameBack, fixed)]' '[what]' \
 --replace 'back === fixed ? ", came back"' 'back > fixed ? ", came back"' \
 --replace '...(open === 0 ? ["answered"] : [])' '' \
 --replace '[sent, ...endedSays(step, count)]' '[sent]' \
 --replace '...(rerun ? [atFirst] : []),' '' \
 --replace 'failedIn === 1 ? "it" : "they"' '"they"' \
 --replace 'outcome === "passed" || onBase' 'outcome === "passed"' \
 --replace 'rerun ? "passed on a rerun" : notes ? "passed, with notes" : outcome' 'notes ? "passed, with notes" : rerun ? "passed on a rerun" : outcome' \
 --replace 'fixed === 0 ? null : `${String(fixed)}' 'fixed < 0 ? null : `${String(fixed)}' \
 --replace 'its record names no review it was changed after.' 'a review came before.'
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (31.6s)
```

```
agentic mutate apps/desktop/src/shared/path-short.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-words.test.ts test/path-short.test.ts test/work-path.test.ts'" --out <scratch>/mutB-short \
 --replace '(earlier.length === 0 || step.record !== FRAME_TABLE)' 'true' \
 --replace '(earlier.length === 0 || step.record !== FRAME_TABLE)' 'step.record !== FRAME_TABLE'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (5.7s)
```

```
agentic mutate apps/desktop/src/daemon/acts.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/acts.test.ts'" --out <scratch>/mutB-acts \
 --replace "  \"readPath\",
" ""
red: the cases failed against the mutation (exit 1) (2.5s)
```

```
agentic mutate apps/desktop/src/daemon/work-path-reads.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mutD-reads \
 --replace '"rev-list", "--date-order"' '"rev-list", "--topo-order"' \
 --replace '"log", "--date-order", ' '"log", "--reverse", ' \
 --replace 'if (!gone.has(row)) first' 'first' \
 --replace '"--full-history", ' '' \
 --replace '"--no-merges", ' '"--diff-merges=first-parent", ' \
 --replace '...(outside === null ? [] : [`^${outside}`]), "--", `:(top' '"--", `:(top' \
 --replace 'reading.asks ? await' 'true ? await' \
 --replace '(outside = from)' 'from' \
 --replace 'return reading.path({ onBase, added });' 'return reading.path({ onBase });' \
 --replace 'if (reading.offLine.length === 0) return reading.path({ added });' 'if (reading.offLine.length === 0) return reading.path();'
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (59.9s)
```

```
agentic mutate apps/desktop/src/daemon/frame-questions.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/work-path-reads.test.ts'" --out <scratch>/mutD-frame \
 --replace '(stripped(line).startsWith("|") ? cellsOf(line)[0] || null : null)' '(cellsOf(line)[0] || null)' \
 --replace 'head[0] === NUMBER_COLUMN ? cells[0] || null : null' 'null'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.3s)
```

```
agentic mutate apps/desktop/src/daemon/work-path.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts test/path-short.test.ts test/acts.test.ts'" --out <scratch>/mutE-path --replace '${block === null ? "failed" : ""}`' '`'
red: the cases failed against the mutation (exit 1)
```

```
agentic mutate apps/desktop/src/daemon/gate-lines.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts test/path-short.test.ts test/acts.test.ts'" --out <scratch>/mutE-gate --replace 'words ||= !SKIPPED_LINE.test(line);' 'words = true;' --replace 'words ||= !SKIPPED_LINE.test(line);' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.4s)
```

```
agentic mutate apps/desktop/src/shared/path-short.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts test/path-short.test.ts test/acts.test.ts'" --out <scratch>/mutE-short --replace 'step?.kind === "question" && step.record !== FRAME_TABLE' 'step?.kind === "question"'
red: the cases failed against the mutation (exit 1)
```

```
agentic mutate apps/desktop/src/daemon/acts.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts test/path-short.test.ts test/acts.test.ts'" --out <scratch>/mutE-acts --replace '  "readPath",
' ''
red: the cases failed against the mutation (exit 1)
```

```
agentic mutate apps/desktop/src/daemon/frame-questions.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/gate-lines.test.ts test/work-path.test.ts test/path-short.test.ts test/acts.test.ts'" --out <scratch>/mutE-frame --replace 'head[0] === NUMBER_COLUMN ? cells[0] || null : null' 'cells[0] || null'
red: the cases failed against the mutation (exit 1)
```

### Runs over real records and what the cases drive

On real records: in a clone of this repository, the path of `1798318086-a-session-writes-no-ruling-in-owlerys-name` at `793fb97be` was read against a local base set to the commit before its first part merged. Following no remote's branch, the ten steps of the first part and its fixes stood under "Order unknown". Following the remote's branch at `dfcd9af6b`, and with the local base deleted, the ten steps stood under "Earlier part" and none under "Order unknown".

Cases that drive another program:

- `apps/desktop/test/daemon-work-path.test.ts` "answers a `readPath` with the steps": each `readPath` stands on the commit its records stand in, shown reached by the git call of the case that made it, which returned; each answer is read through `c.asked`, which waits for the message of its request
- `apps/desktop/test/daemon-work-path.test.ts` "is null for a work item with no branch yet": the `readPath` stands on the daemon's `ready`, shown reached by the wait in `daemonWithoutBranch`; the answer is read through `c.message`
- `apps/desktop/test/daemon-work-path.test.ts` "is read in the repository's main checkout while": the removal of the folder stands on the first daemon's end, shown reached by `await stood.d.close()`; the `readPath` after it on the second daemon's `ready`, shown reached by `chainClient`; the second `readPath` on the branch's removal, shown reached by the git call, which returned
- `apps/desktop/test/daemon-gone-reads.test.ts` "is refused and tells every client that the folder is gone": the new row sends `readPath` through the case's own acts and waits, `asked` for the answer and `until` for the lists
- none in `apps/desktop/test/gate-lines.test.ts`, `apps/desktop/test/acts.test.ts`, `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-plan.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/answers.test.ts` and `apps/desktop/test/path-records.ts`: calls in the case's own process; `apps/desktop/test/work-path-reads.test.ts`: calls of the daemon's reads and of git, each awaited until it returned

### The base taken in at `383f9d607`

Release/next at `e0c95e242` came in, with #2028 and #2206. #2028 has Owlery's own gate write one paragraph above the block of each run that passed, the line of where the check ran, which read as "passed, with notes" on the path in each of its forms.

| The line | The note of the run | Its whole line adds |
|---|---|---|
| It says where the check ran and nothing more, as where no stage wrote | "passed" | nothing |
| It says that no file git ignores was new, changed or gone | "passed" | nothing |
| It names files git ignores that changed | "passed" | "Files that git ignores, such as installed packages and build output, changed while an agent worked, so the run may have used one that no review saw. Its record says where." |
| It names stages that were not read | "passed" | "Owlery did not check the files that git ignores, such as installed packages and build output, before and after every stage that could change them, so some may have changed unseen." |
| It names both | "passed" | the sentences of the changed files, and "Owlery did not check those files before and after every stage that could change them, so others may have changed unseen." |

- `gate-where.ts#whereTold` reads the line from the constants its writer uses, so the two change together. One case holds the words as they are committed today: a change of a word on the writer's side turns it red, since a record committed before the change must still be read.
- The note stays "passed", as `frame/plan.md` *Judgments of the run* rules, and a rerun or words in no form keep the notes they had. The whole line says each.
- A line of the form that is cut, stands in a fence or goes on with other words is words in no form, "passed, with notes".
- The decision the line leaves in `decisions.md` is a local one of Owlery's, no question, and gives no step.

The path of each of the 667 merged pull requests was composed again in a clone, with the code before the merge of the base and with the code after it. 425 name one work item with a directory at their head. Every path, every node and every short form is the same, and none refused. The runs of the tests are 694 passed, 120 passed on a rerun, 48 failed, 14 with no new failure and 4 passed with notes. No merged record holds #2028's line yet, since the plugin's gate wrote them all, so its forms are held by the cases and by the real chains of `apps/desktop/test/chain-ignored-files.test.ts`.

Mutations, in a clone at `3f4862a66` and `17655c506`: 23 over `gate-where.ts`, `gate-lines.ts`, `work-path.ts` and `path-words.ts`. Two survived at first. One let any sentence before the one of the stages not read pass, which a new row of the case closes. The other dropped the joining of two such lines above one block, which no writer leaves, so the code went.

Cases that drive another program:

- `apps/desktop/test/chain-ignored-files.test.ts`, the three cases that read the path: each `readPath` stands on the gate's record committed, shown reached by the wait for the chain's rest, `rests` or `until`; the answer is read through `c.asked`, which waits for the message of its request

### The base taken in at `cdda80125`

Release/next at `ae2677538` came in, with #2173 and the settle of 0.23.0. The five files whose text conflicted hold both sides' insertions: the views `path` and `path-every` of this work and `daemon-waits` and `daemon-silent` of #2173, each with its place in the lists and in the comments that name the views. A run of every theme takes 708 shots, the last 18 of them those of a release's proposal, as `apps/desktop/test/screenshot-command.test.ts` holds.

The sentences of round 9 were read against `ignored-reads.ts` and `gate-where.ts` of #2028, which writes both notes. The one of the changed files stands as offered. The one of the stages not read says "every stage that could change them", since the reads stand around the stages whose session may write and no other, so a review is never among the stages the line names.
