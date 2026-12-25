# Phase 3: 1798136103-an-inspection-that-leaves-a-step-stands

## What this phase found

### The base with #1824, taken before this phase

a1454596f takes the base. The conflicts were in imports and in lists alone, and each keeps both sides:

- `apps/desktop/src/daemon/build-stages.ts`: `readFrom`, from which #1824 reads the commits after a last round, and `closingIn` of this work. `closingRecord` is not imported, since nothing in the file asks it any more.
- `apps/desktop/src/daemon/chain/standing.ts`: `heldCommit`, by which #1824 has a gate run count only where the head holds its commit, and `closingIn` with `lapsesSince` of this work. `pathsSinceCleared` is not imported, since `lapsesSince` asks it.
- `pr-check/skills/code-review/scripts/chain_check.py` and `apps/desktop/test/pr-check-folder.test.ts`: both `left_steps` and `merged_rounds`.

The two rules meet at the inspection and the gate's run of a later part, and not at its rounds: #1824's rule reads the commits after the last round outside the work item's directory, where `decisions.md` never stands. A later part cut after the merge holds the earlier part's record of decisions and its verdict blocks. Four histories in which they meet had no case, and d83316cab adds them to `apps/desktop/test/left-steps.test.ts`, each read by both readers:

- A later part whose own verdict adds a step beside the earlier part's block, and whose person then marks steps of both parts, keeps its inspection. It does so where the base took the earlier part by a squash and by a merge commit, and where a session joined the earlier commits.
- A later part cut from the base's merge commit with no change of its own holds the earlier part's inspected commit, but not on its line of first parents. A mark there owes a new inspection.
- Where a session joins the earlier commits after the later part's own inspection, a mark owes the gate and the inspection again. The two readers name another path for the gate, the check the one of the oldest commit and the daemon the first by name, and both refuse.

`<scratch>` is the builder's scratch directory. The first mutant turned the three histories that stand red, and the third the join after the inspection. The second survived, since the daemon refuses the history of the base's merge commit by two guards: the line does not reach the inspected commit, and the merge on it brings another text of the file than its first parent's. With both taken out the case is red:

```
agentic mutate apps/desktop/src/daemon/left-steps.ts --timeout 0 --cwd apps/desktop --tests 'node scripts/test-in-electron.mjs test/left-steps.test.ts -t "later part of a work item"' --out <scratch>/me \
 --replace 'now.length > 0 && JSON.stringify(now.slice(0, -1)) === JSON.stringify(verdictsOf(before))' 'now.length === 1' \
 --replace '    if (line.at(-1)?.parents[0] !== from) return false;\n' '' \
 --replace '[...own, ...line]' 'line'
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (1547.7s)
agentic mutate apps/desktop/src/daemon/left-steps.ts <as above, with -t "through the base"> --out <scratch>/mf, with both guards of the line of first parents taken out
red: the cases failed against the mutation (exit 1) (7.8s)
```

### Gaps of the frame, filled

- `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* said twice that a commit that lands after the inspection lapses it, and `README.md` said it once, each with its Korean edition. Each now says that a commit which changes more than the closing records does, in the words `README.md` already opens with. `## Rule changes` and R1 of `frame/design.md` hold them.
- `apps/desktop/test/role-bundle-review.test.ts` quotes the two rewritten texts of the role bundle:

```
agentic red --from 07a5bcbac --timeout 0 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 07a5bcbac holds them, exit 0 at HEAD f4de68f62; 0 of 1 paths did not stand at 07a5bcbac, and 0 files of HEAD's were taken out; 5.0s)
```

### The reads of the sentences

Every sentence the work's commits added or rewrote was read against the code. One was false and is rewritten: the head of `apps/desktop/test/left-steps.test.ts` named two files as the ones that hold the chain, which `chain-left-steps.test.ts` holds.

Each fact the work changed was searched for with the commands of R1, R2 and R3 in `frame/design.md` and with these:

```
git grep -n -i -E "closing records?|mark(ed|s)?( \w+){0,3} taken|mark taken|step taken" -- docs apps/desktop/role-bundle pr-check/README.md README.md README.ko.md
git grep -n -E "decisions\.md" -- docs apps/desktop/role-bundle pr-check/README.md
git grep -n -i -E "lapse[sd]? (it|the inspection)|owes? (the inspection|an inspection|another inspection|a new (run|inspection))|(second|another|new) inspect(or|ion)" -- apps/desktop/src pr-check docs apps/desktop/role-bundle README.md CLAUDE.md
git grep -n -E "검수(한| 뒤)[^.]{0,30}(커밋|푸시|바)" -- docs README.ko.md
```

What they print of the changed facts and the build leaves standing:

- `docs/product.md` *The inspection*, "Any other commit that lands after the inspection lapses it", with its Korean edition: it speaks of what the state `cleared` leaves out, which the closing records are part of.
- `docs/product.md` *File explorer and editor*, "an edit after the inspection lapses it", with its Korean edition: it speaks of a person's edit of a file.
- `docs/architecture.md`, the diagram that says git "catches a commit that lands after the inspection", with its Korean edition: it says nothing of a lapse.
- `apps/desktop/src/daemon/pull-request-press.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts`, which say that a commit owes the inspection again: each speaks of a commit of `routing.md`.

### What the runs showed

`node scripts/documents-check.mjs` passed: "The documents' leg passed: 8 documents, each with its Korean twin." At d83316cab's tree the files the merge touches passed, 534 cases, `left-steps`, `chain-left-steps`, `chain-inspection-cut`, `chain-pull-request`, `pr-check-folder`, `merged-rounds` and `pr-check-merged-parts` among them. The files `apps/desktop/scripts/tests-reading.mjs` prints for the documents, the role bundle, `pr-check/README.md` and the two test files passed: 1665 cases passed and 10 were skipped.
