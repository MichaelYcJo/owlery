# Phase 1: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### The two real work items, as the code draws them

`apps/desktop/test/fixtures/work-path/` holds the records of the two work items `frame/design.md` *What the window shows* draws. The path composed from the trimmed records and the path composed from git at the same commits were the same text. The code gives the frame's steps in the frame's order, and one node more: "Route", which H1 and S1 hold and the frame's three drawings leave out. "Pull request merged" of the short drawing is H5's, which phase 5 delivers.

- Short form of `1798318086-a-session-writes-no-ruling-in-owlerys-name` at `793fb97be`: Route Whole Owl Chain, Plan 4 phases, Earlier part merged, Phases 3–4, Reviews 6–8 8 problems, Inspection withheld, Review 9 1 problem, Inspection withheld, Review 10 2 problems, Fixes 1 fixed, Review 11 2 problems, Fixes 2 fixed, Review 12 1 problem.
- `1798317026-a-refused-read-tells-the-folder-went` at `53e882377`: Route Whole Owl Chain, Plan 1 phase, Phase 1, Review 1 4 problems, Fixes 4 fixed, Review 2 no problem, Tests passed, Inspection cleared.

The reading was also run over each branch of `origin` that held records of its own on 2026-12-31. No record was refused, and two steps stood under "Order unknown": a phase whose Status cell reads `done`, and a review whose commit the branch does not hold.

### Departures from H1, H2 and the order of the steps

Each is judged against `frame/design.md` as named, and each gives a fact H2 asks for or keeps the picture from saying something false.

- `tests` also holds `check` and `onBase`. A workflow can hold other checks than the broad gate, and H2 names the broad gate for "Tests", which would be false of them. Such a run takes the keyword "Check", and its whole line names the check. `onBase` says that a run failed only in tests that fail on the base branch too, which the whole line says of either keyword. The note then reads "no new failure" (S36).
- `sent-back` also holds `checks`, how many of `count` are failed checks, since H2 has the note say comments or checks.
- `review` also holds `putOffTo`, since H2 has the whole line name the issue.
- A member of `returns` also holds `how`: `again` for a problem that came back though it was closed (`reopens:`), and `by-fix` for a new problem a fix made (`regression:`). Its `number` is null where the record names the review alone. The frame's whole line of "Review 7" reads "It came back from round 6", and that problem is a new one that a fix of round 6 made. The code says "It came from the fixes of round 6."
- A review's whole line ends with the titles of its problems, which H2 asks for and the frame's example leaves out.
- `plan-changed.round` is null where the record's last line names the review by no number. The step then stands under "Order unknown".
- A path takes 4 gits as the frame measured, and 6 where a step's commit is not on the branch: one names the copies the clone holds of the base branch, and one reads those steps' records at each copy (S35). Where the base holds the branch's own commits, as after a merge that made no squash, no commit is left on the line. The line is then read again from the commit the work was made from, by one git more, so the order is not lost.
- The copies of the base come from `baseCopies` of `apps/desktop/src/daemon/worktree-bases.ts`, a new function. The daemon had none that names them: `basePatterns` and `baseRef` there give the one ref a name reads as, `since-merge.ts` reads each remote's branch of a name and no local one, and `pull-request-find.ts` takes from a branch it follows its name alone. `baseCopies` also gives the remote's branch a local base follows under another name, by one git more, since the first list does not hold it. Where the base's name names no branch at all, the commit the work was made from is read, as before.

### Gaps of the frame filled

- Comments sent back stand last at a commit, since they were sent on what that commit held. A failed run of a check stands before a run that passed at the same commit.
- Fixes stand at the newest commit their closes name, and never before their own review, although a problem can be closed by a commit the review had read.
- In "Earlier part" the fixes of a review give no step of their own, as the frame's drawing has it. `docs/architecture.md` and the type say so.
- A phase with several commits in its Status cell stands at the newest of them. A shortened name that two commits of the line open with gives no place.
- Questions: an open one is a step with `answer` null, whose note is "no answer yet". A row of `frame/questions.md` gives a step only where a person answers it and `decisions.md` does not hold the same question. Where `decisions.md` does not read, an open row is left out, since its answer may stand there. A question the work was parked with, and one of a stage that is not on the path, stand under "Order unknown". The ruling on a stage's question is its answer, and an answered question that only rules on one is no step.
- `plan.md` is named in `unread`, and its phases that read still give steps, where a Phase cell holds no number or the `build-after:` block does not read. Every other record that does not read gives no step at all, since the rest of an inspection could show the work cleared where the unread verdict withheld it.
- `orderInWords` leaves out a cell that reads `either` and an empty one, since neither states an order. A cell that names the work's own issue reads as `this work`. Two rows that order one issue both ways give no order and count as one in words.
- `unverified` is null where a later review, or a cleared inspection, has no known order, since it may have read the fixes. A cleared inspection of the part that merged before counts for none.
- H3: "more than 12 steps" counts "Earlier part" and "Order unknown" as one each, and the 14 nodes leave the route out of the count as the 12 do. A question before the newest six joins the reviews where no phase stands between the two kept steps, and stays its own node where only questions do. Numbers that do not follow each other are listed, "Phases 2, 4–5". Tests and inspections with no review among them take the words of the last of them.
- A client is sent each text of a record cut at 2000 characters, as the other records are (`apps/desktop/src/daemon/daemon-text.ts`).

### Choice from a `left to the build` row

*How a moving record is held off while a path is read*: the first git resolves the names of the head and the base to commits, and every later git is given those commits.

### What the next phases need

- `everyNode(path)` and `shortNodes(path)` of `apps/desktop/src/shared/path-short.ts` give the nodes, each with its `steps` and, for a group, `group`: `steps`, `earlier` or `unplaced`. `isLong(path)` says whether "Show every step" is owed.
- The window's handler of `path` in `apps/desktop/src/renderer/renderer.ts` takes nothing yet. The daemon refuses `readPath` where it refuses `readBackRecords`, with a sentence, and answers null where the head holds no directory of the work item.
- `apps/desktop/test/path-records.ts` gives the paths of the two fixtures (`heldPath`), and builders of records for a case.
- `renderer.ts` is two lines longer, and `node scripts/file-sizes.mjs` passes.

### Runs

The files that read a changed path are nearly the whole suite, since `protocol.ts` and `acts.ts` are read nearly everywhere. So the phase ran each file it changed, each file a search with `git grep -l` found for a changed unit whose output or signature moved, and `citations.test.ts` and `tests-reading.test.ts`. The rest is the broad gate's.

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

On real records: in a clone of this repository, the path of `1798318086-a-session-writes-no-ruling-in-owlerys-name` at `793fb97be` was read against a local base set to the commit before its first part merged. Following no remote's branch, the ten steps of the first part and its fixes stood under "Order unknown". Following the remote's branch at `dfcd9af6b`, and with the local base deleted, the ten steps stood under "Earlier part" and none under "Order unknown".

Cases that drive another program:

- `apps/desktop/test/daemon-work-path.test.ts` "answers a `readPath` with the steps": each `readPath` stands on the commit its records stand in, shown reached by the git call of the case that made it, which returned; each answer is read through `c.asked`, which waits for the message of its request
- `apps/desktop/test/daemon-work-path.test.ts` "is null for a work item with no branch yet": the `readPath` stands on the daemon's `ready`, shown reached by the wait in `daemonWithoutBranch`; the answer is read through `c.message`
- `apps/desktop/test/daemon-work-path.test.ts` "is read in the repository's main checkout while": the removal of the folder stands on the first daemon's end, shown reached by `await stood.d.close()`; the `readPath` after it on the second daemon's `ready`, shown reached by `chainClient`; the second `readPath` on the branch's removal, shown reached by the git call, which returned
- `apps/desktop/test/daemon-gone-reads.test.ts` "is refused and tells every client that the folder is gone": the new row sends `readPath` through the case's own acts and waits, `asked` for the answer and `until` for the lists
- none in `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-plan.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/answers.test.ts` and `apps/desktop/test/path-records.ts`: calls in the case's own process; `apps/desktop/test/work-path-reads.test.ts`: calls of the daemon's reads and of git, each awaited until it returned
