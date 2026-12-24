# Phase 2: 1798136113-a-work-item-merged-in-parts-keeps-its-rounds

## What this phase found

Departures from the frame, and gaps it left, which a round reads:

- `frame/grounding.md` *Facts* says the daemon reads a gate run whose commit the head does not hold as owed again. It did not where the repository still holds that commit and the gate's input is the same in both trees, as in a later part of the records alone whose base gained nothing else: the daemon then owed the inspection, and the check the gate. `apps/desktop/src/daemon/chain/standing.ts` now takes a run of the broad gate, and of each other check of the inspector module, only where the head holds its commit. S10 asks that the two name one step, and `frame/design.md` *Scope* says the earlier part's gate holds on no later part.
- Where the earlier commits are on the later branch by a merge commit into the base (S4), H2 leaves the last round's target as the commit to read from, and a round's diff from there held the base's other work, against S11. The branch then holds no merge of its own, which was the one case in which `apps/desktop/src/daemon/build-stages.ts` left that work out. It now leaves it out wherever the base brought a commit after the target.
- Where the branch and the base share more than one newest commit, H2's commit is the one that holds the earlier part's record as it stands. The check takes the first by id. The commits after either are the same, and the choice decides only which line comments, failures and rows of the memo count as already there.
- The prompt of a round, and of an inspection, on a held last round has one line the frame does not name. It says that the commits the round's closes name may stand on the earlier part's branch alone, and from which commit the later part's own commits are read. Without it the prompt called the shared commit the round's target, and a role on a machine without the earlier commits had no word on why git names none of them.
- The two `docs/aicd.md` and `docs/aicd.ko.md` items of `frame/design.md` `## Rule changes` now say that a small later part owes the inspector's confirmation of the last round's fixes, as phase 1 found the check to have it.

The daemon refuses no `fixed` close whose commit the head lacks and the base does not hold, in a round before the last or in the last: the check does, on the pull request. That stood so before this work, on one branch too, and the frame asks the daemon for the step alone.

Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- The names: `mergedRounds` in `apps/desktop/src/daemon/merged-rounds.ts`, with `closes` and `since`. The standing holds H2's commit as `shared` on its last round, absent where the round is not held, and each reader takes it through `chain/step.ts#readFrom`.
- The statements of R2 the searches do not print: the line comments on `Standing.gateCommit` and `CheckStanding`, and the headers of `shared-state.ts` and `round-commits.ts`, are rewritten.

The histories of phase 1 stand in `apps/desktop/test/merged-parts.ts`, which both case files take. Its `answer` asks the daemon's reader of every record of the head that `pr-check-merged-parts.test.ts` puts to the check, the refused ones too, and holds that the two refuse the same closes and the same last round.

Each rule of the reading and each place that takes its commit was seen red. `<own>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/merged-rounds.test.ts --bail 1`, and `<both>` the same with `test/pr-check-merged-parts.test.ts` too. The mutants of `merged-rounds.ts` break, in order: the conflict, the record that does not read, the target named, the commit, the finding's places, the close's places, the finding's number, the target the head holds, the close the head holds, and the shared commit that holds the record:

```
agentic mutate apps/desktop/src/daemon/merged-rounds.ts --replace '|| conflicts.includes(path) ? null' '? null' --replace 'return refusals.length > 0 ? null :' 'return false ? null :' --replace '|| record.target !== target)' ')' --replace '&& held.close.commit === commit ' '' --replace '&& same(held.located, finding.located) ' '' --replace ' && same(held.close.located, finding.close?.located ?? [])' '' --replace 'number === finding.number' 'number > 0' --replace 'if (await holds(target)) return target;' '' --replace '|| (await holds(commit))' '' --replace '=== record.text) return commit;' '=== null) return commit;' --tests "<both>" --timeout 1800
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (529.2s)
```

The seams in `chain/standing.ts`, in order: the shared commit on the last round, the paths, the merges, the held close of the records alone, the gate's run, another check's run, the count, the line comments and the failures:

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace 'if (since !== last.target.commit) last.shared = since;' '' --replace 'pathsOfCommits(worktree, since,' 'pathsOfCommits(worktree, last.target.commit,' --replace 'mergesAfter(worktree, since,' 'mergesAfter(worktree, last.target.commit,' --replace '(finding) => merged.closes(lastPath, finding)' '() => Promise.resolve(false)' --replace 'await heldCommit(worktree, newest.commit, head)' 'await commitNamed(worktree, newest.commit)' --replace 'await heldCommit(worktree, run.commit, head)' 'await commitNamed(worktree, run.commit)' --replace 'from(directory), readFrom(last), against)' 'from(directory), last.target.commit, against)' --replace 'batchesSince(worktree, head, from(directory), last === undefined ? null : readFrom(last))' 'batchesSince(worktree, head, from(directory), last === undefined ? null : last.target.commit)' --replace 'failuresSince(worktree, failures, last === undefined ? null : readFrom(last))' 'failuresSince(worktree, failures, last === undefined ? null : last.target.commit)' --tests "<own>" --timeout 1800
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (255.7s)
```

The seams in `build-stages.ts` (the base's work left out, the fix pass's commit, the prompt's line), in `stage-records.ts` (the inspection's resume, the commits no round read, the memo, the prompt's line) and in `chain/step.ts` (the round's target line, the commit it is read from):

```
agentic mutate apps/desktop/src/daemon/build-stages.ts --replace '(await brought(worktree, step.from, standing.head, held))' 'false' --replace 'return last === undefined ? head : readFrom(last);' 'return last === undefined ? head : last.target.commit;' --replace 'part: standing.rounds.at(-1)?.shared' 'part: undefined' --tests "<own>" --timeout 1800
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (106.7s)
```

```
agentic mutate apps/desktop/src/daemon/stage-records.ts --replace 'holdsCommit(worktree, verdictCommit, readFrom(last))' 'holdsCommit(worktree, verdictCommit, last.target.commit)' --replace 'commitsOutside(worktree, readFrom(last),' 'commitsOutside(worktree, last.target.commit,' --replace 'memoAt(readFrom(last))' 'memoAt(last.target.commit)' --replace 'part: standing.rounds.at(-1)?.shared' 'part: undefined' --tests "<own>" --timeout 1800
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (150.2s)
```

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace 'fixes ${readFrom(last)}..' 'fixes ${last.target.commit}..' --replace 'from: readFrom(last) }' 'from: last.target.commit }' --tests "<own>" --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (192.1s)
```

The search for the facts the change moved, which commits follow the last round and which run of a check counts:

```
git grep -n -i -E 'earlier part|later part|merged in parts|squash orphans|in more than one pull request' -- docs apps/desktop/role-bundle apps/desktop/src pr-check README.md CLAUDE.md scripts
git grep -n -E "last (round )?record's .?target|last round's target|gate's commit" -- docs apps/desktop/role-bundle CLAUDE.md
git grep -n -i -E 'gate (holds|is owed)|run holds|no such commit|names no commit' -- docs/architecture.md docs/aicd.md docs/testing.md docs/product.md README.md apps/desktop/role-bundle apps/desktop/src/daemon
```

Left standing, of what they print on these facts:

- `apps/desktop/role-bundle/agents/inspector.md`, `skills/code-review/SKILL.md`, `skills/implement/SKILL.md` and `skills/verify/SKILL.md` of the same bundle: each speaks of the last round record's target on one branch, and the prompt of a later part names the commit to read in its place.
- `docs/aicd.md` *The records* and *The inspection and its check*, the paragraphs on a merge's resolution, a round's prompt, the small last fix pass and the inspection's prompt: the same, with the rule this phase adds beside them.
- Every other line of the third search speaks of another subject: a git read that throws where a name names no commit, a budget of the suite, or a close or a batch of the branch's own.
- `docs/product.md` *Inspection record*, `apps/desktop/role-bundle/agents/inspector.md` and `apps/desktop/src/daemon/chain/says.ts`: they speak of a run that holds at the judged commit, which is still so.
- `docs/architecture.md` "After the rounds settle, the daemon runs the repository's broad gate": it says the gate runs where no run of it holds at the head, which is still so.

The phase's runs. `<files>` are the 163 files of `apps/desktop/test` on the chain, the pull request check, the records, the merges, the gate, the inspection and the tree-wide reads, `merged-rounds.test.ts` and `pr-check-merged-parts.test.ts` among them. The listing of `apps/desktop/scripts/tests-reading.mjs` for the changed paths holds 551 files, nearly the whole suite, so the rest of them are left to the broad run, against the *Verified by* cell, which names them all:

```
pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs <files>
 Test Files  163 passed (163)
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` names two cases of `pr-check-merged-parts.test.ts` as `unasserted`: they assert through `passes` and `refuses`, the file's own helpers over `answer`.
