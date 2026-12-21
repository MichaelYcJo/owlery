# Phase 2: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

## What this phase found

**The frame holds for this phase.** Each path the plan's *Technical context* and the design's *Grounding* name for phase 2 stands as they say: `apps/desktop/src/daemon/take-base.ts#mergeBase` makes the merge of a base and takes a conflict back, `base-bring-up.ts#bringUpOf` and `daemon-bring-up.ts#BringUpSubject.onTip` decide what a hold on the base's tip owes, `chain-turn.ts` owes the act `takes base` at the step `cleared` of a run whose start named a base, `chain/failed-gate.ts#handsOver` is the rule the chain hands a failed check over by, `round-commits.ts` puts the resolution's text into a verifying round's prompt, and the rule of `docs/architecture.md` and `docs/architecture.ko.md` that `## Rule changes` changes stands at the section it names. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**The names phase 3 calls (row 19 of `frame/plan.md` *Alternatives considered*).** The reader is the builder of phase 3.

- `apps/desktop/src/daemon/daemon-merge-pass.ts`:
  - `handsMergeAt(item, head, skeletonAt)` gives whether the chain hands a merge git cannot make to the crafter at `head`: the route of `routing.md` at that head and the skeleton `skeletonAt` reads, through `chain/failed-gate.ts#handsOver` with `settles: true`.
  - `runMergePass(held, directory, standing, base, onto, uses)` runs the pass as a stage `fix-pass` under `gate-failure-stages.ts#failurePassRound`, judges the branch with `merge-pass-stages.ts#afterMergePass` however the session ended, and commits the record with `recordMerge` for a merge made.
- `apps/desktop/src/daemon/take-base.ts`: `mergeBase(worktree, branch, base, trailers, bounds, conflict)`, where `conflict` is `"takes back"` (the default) or `"leaves"`; under `"leaves"` a conflict stays under way and the call gives the head before the merge, whole, and it gives null for a merge made. `handedUnderWay(worktree, branch, base, trailers)` and `takeBackHanded(worktree, branch, base, trailers)` read and take back a merge `mergeBase` left under way, by git's `MERGE_MSG`.
- `apps/desktop/src/daemon/merge-pass-stages.ts#mergePassSays(base)`: the chain's sentence while the pass runs.
- `apps/desktop/src/daemon/chain/standing.ts#mergeRecordsSince(worktree, head, item, since)`, and `chain/prompts.ts#MERGES_LINE` and `MERGES_READ`, the line of a verifying round's prompt that names the merge records.
- The act `takes base` of `chain-turn.ts` carries `hands`, true at the step `cleared` and false at the build's merge, which keeps the take-back there (`frame/questions.md` Q1).

**Where the decision to hand a merge over is read.** The bring-up asks it, through the use `hands` of `BringUpSubject` that `daemon-wiring-pull-request.ts` wires to `handsMergeAt`, only where git's test reports a conflict, so a work item the chain hands no merge over for starts no chain (A6), and one it does takes its base's turn as a merge git can make (A9). The chain's run reads `handsOver` again at the step `cleared` before it leaves the merge under way, and takes the merge back where the route or the workflow at the head no longer hands it over. This second read is held by no case: the mutant `const hands = act.hands;` survived the cases of `test/daemon-merge-pass.test.ts`, since the bring-up's ask reads the same two records at the same head, and the reads differ only where a commit changes the routing or the workflow between the read of the watch and the chain's turn. The reader is the proofer of round 1.

**Choices the frame names nowhere, and who reads them.** The reader of each is the proofer of round 1.

- `build-stages.ts#stageRecorded` does not read the merge record's commit as the end of a building stage, as phase 1 left to this phase. The merge pass's prompt names no heavy runs (`trail/phases/phase-1.md`), so the next building stage owes the heavy runs over what the merge changed, as it owes them after a merge git made (the docstring of `build-stages.ts#runsSince`). Judged against `frame/design.md` *Scope* item 6, which owes the round and not the runs.
- `take-base.ts#mergeBase` reads the paths in conflict with `merge-sides.ts#unmergedPaths`, so the conflict's sentence and the pass's prompt read one spelling, as phase 1 offered.
- An Owlery merge under way is told from a person's by git's `MERGE_MSG`: its first paragraph is `takenSubject` for the stored base and the branch, and its second the routing trailer. A probe with git 2.54 showed git keeps the `-m` paragraphs there and adds the `# Conflicts:` lines after them. The take-back runs at `daemon-chain-start.ts#ChainStartSubject.beginChain`, before the start reads why no chain starts, and only where no chain of the work item runs.
- Where the daemon closes during the pass, `runMergePass` judges nothing and takes nothing back, and the next daemon's start takes the merge back (A8).
- The verifying round's prompt names the merge records the head holds and the last round's target does not, by their files, after the line of the failure records; the standing gains no field for them.
- A stop of the pass whose session failed carries the stage's sentence, a semicolon and the judgment's sentence, so the chain names the base, the path in conflict and the case (A7).

**What row 12 of *Alternatives considered* left to the build: the places that state what a conflict with the base leaves to the person.** Method: `git grep -n -i` over the tree outside `agentory/threads` and the test files for `merge git cannot make`, `git cannot merge`, `cannot merge the base`, `the merge is the person's`, `leaves a merge` and `merges nothing`, then `conflict` over `docs/product.md`, `docs/design.md`, `docs/aicd.md`, `docs/roadmap.md`, `README.md`, `apps/desktop/role-bundle` and `apps/desktop/src/renderer`. It is a sample of the wordings searched. Changed: the rule of `docs/architecture.md` and `docs/architecture.ko.md`, by the operations of `## Rule changes`. Left as they stand: the row of release 0.13.0 in `docs/roadmap.md`, which states what that release did; `docs/product.md`, `docs/aicd.md` item 7 and `apps/desktop/src/renderer/view/merge-pull-request.ts`, which name the conflict GitHub reports at a person's merge, another conflict; `apps/desktop/src/daemon/index-acts.ts`, which leaves a conflict of the person's own git to the person; and `base-bring-up.ts#conflictSays`, the sentence A6 and A7 keep for a merge not handed over and for a pass that made no merge. The role bundle's rule is phase 1's.

**Row 18.** Phase 1 took it; this phase's case of A1 adds the case where the two works meet in the merge commit.

**`## Removes`.** The case of `test/daemon-bring-up.test.ts` whose name opened "fetches the base, names the base and each path in conflict where git cannot merge it into the branch alone, and merges nothing" now names a work item whose route takes no review round, and asserts too that no chain starts. The case "frees the turn of a holder ..." names its conflict arm as a merge the chain hands no such merge over for. Both worlds' routes are `inspection`, so no assertion of either changed beyond that.

**Cases this phase adds or changes.** `test/daemon-merge-pass.test.ts` (A1, A3, A4, A5 in one case; A7 for a pass that answers `no-merge:` and for a session that failed; A8 for Owlery's merge and for a person's), `test/daemon-bring-up.test.ts` (A1, A7, A9 at the subject), `test/base-bring-up.test.ts` (a handed conflict), `test/take-base.test.ts` (the merge left under way, its reading and its take-back), `test/round-commits.test.ts` (the line of the merge records) and `test/chain-turn.test.ts` (the act's `hands`).

**Each case added is seen red by a break of the unit it holds.** Each command ran in `apps/desktop`, and `<scratch>` is the crafter's scratch directory of this phase, `<scratchpad>/1797778103-a-merge-git-cannot-finish-goes-to-the-crafter/phase-2/`.

The breaks of `take-base.ts`: the merge left under way and the head it gives, the paths it reads, `handedUnderWay`'s subject and trailers, and `takeBackHanded`'s read and its abort:

```
agentic mutate src/daemon/take-base.ts --replace 'unmerged.length > 0 && conflict === "leaves" &&' 'unmerged.length > 0 && true &&' --replace '=== "a merge") return before;' '=== "a merge") void before;' --replace 'if ((await underWay(worktree)) !== "a merge") return false;' 'if (false) return false;' --replace 'return subject === takenSubject(base, branch) &&' 'return true &&' --replace '&& trailed?.replace(/\n+$/u, "") === trailers.join("\n");' ';' --replace 'if (!(await handedUnderWay(worktree, branch, base, trailers))) return false;' 'if (false) return false;' --replace 'const back = await gitIn(worktree, ["merge", "--abort"]);' 'const back = { failed: false, said: "" };' --replace 'const unmerged = await unmergedPaths(worktree).catch((): string[] => []);' 'const unmerged: string[] = [];' --timeout 0 --tests "node scripts/test-in-electron.mjs test/take-base.test.ts --bail=1" --out <scratch>/mut-take-base
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (99.8s)
```

The survivor was the read of a merge under way in `handedUnderWay`. Commit `d1207722f` adds a message left with no merge under way to the case, and the break turns red:

```
agentic mutate src/daemon/take-base.ts --replace 'if ((await underWay(worktree)) !== "a merge") return false;' 'if (false) return false;' --timeout 0 --tests "node scripts/test-in-electron.mjs test/take-base.test.ts --bail=1" --out <scratch>/mut-take-base-2
red: the cases failed against the mutation (exit 1) (35.7s)
```

The breaks of the round's line of merge records: the name filter and the filter by the target, then the order, which commit `7a4ffe08a` added to the case, then the line and its reading, and the call in `roundStage`:

```
agentic mutate src/daemon/chain/standing.ts --replace 'return merge === null ? [] : [{ merge, path }];' 'return [{ merge: merge ?? 0, path }];' --replace 'return (await mergeRecords(worktree, head, item)).filter((path) => !held.has(path));' 'return mergeRecords(worktree, head, item);' --timeout 0 --tests "node scripts/test-in-electron.mjs test/round-commits.test.ts --bail=1" --out <scratch>/mut-standing
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.0s)
```

```
agentic mutate src/daemon/chain/standing.ts --replace 'return numbered.sort((a, b) => a.merge - b.merge).map(({ path }) => path);' 'return numbered.map(({ path }) => path);' --timeout 0 --tests "node scripts/test-in-electron.mjs test/round-commits.test.ts --bail=1" --out <scratch>/mut-standing-2
red: the cases failed against the mutation (exit 1) (9.7s)
```

```
agentic mutate src/daemon/chain/prompts.ts --replace '...(merged.length === 0 ? [] : [`- ${MERGES_LINE}' '...(true ? [] : [`- ${MERGES_LINE}' --replace '${merged.map((path) => `\`${path}\``).join(", ")}. ${MERGES_READ}`]),' '${merged.map((path) => `\`${path}\``).join(", ")}.`]),' --timeout 0 --tests "node scripts/test-in-electron.mjs test/round-commits.test.ts --bail=1" --out <scratch>/mut-prompts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.1s)
```

```
agentic mutate src/daemon/build-stages.ts --replace 'merged: await mergeRecordsSince(worktree, standing.head, standing.directory, step.from) });' 'merged: [] });' --timeout 0 --tests "node scripts/test-in-electron.mjs test/round-commits.test.ts --bail=1" --out <scratch>/mut-build-stages
red: the cases failed against the mutation (exit 1) (10.8s)
```

The breaks of what the bring-up owes and of the act's `hands`:

```
agentic mutate src/daemon/base-bring-up.ts --replace 'return reads.hands ? { merges: true, held: tipSays } :' 'return false ? { merges: true, held: tipSays } :' --timeout 0 --tests "node scripts/test-in-electron.mjs test/base-bring-up.test.ts --bail=1" --out <scratch>/mut-base-bring-up
red: the cases failed against the mutation (exit 1) (2.9s)
```

```
agentic mutate src/daemon/chain-turn.ts --replace 'starts: null, hands: true };' 'starts: null, hands: false };' --replace 'base: after.base, starts, hands: false };' 'base: after.base, starts, hands: true };' --timeout 0 --tests "node scripts/test-in-electron.mjs test/chain-turn.test.ts --bail=1" --out <scratch>/mut-chain-turn
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

```
agentic mutate src/daemon/daemon-bring-up.ts --replace 'const hands = test?.merges === false && (await this.hands(item.id, head)' 'const hands = (await this.hands(item.id, head)' --replace 'const hands = test?.merges === false && (await this.hands(item.id, head).catch(() => false));' 'const hands = false;' --replace 'held: test?.merges === false ? conflictSays(base, test.paths) : tipSays });' 'held: tipSays });' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts --bail=1 --testNamePattern=#920" --out <scratch>/mut-daemon-bring-up
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (29.5s)
```

The breaks of the pass in the daemon: `handsMergeAt`, the stop on a judgment other than `made`, the session's trailer, the judgment after a failed session, and the stop's sentence:

```
agentic mutate src/daemon/daemon-merge-pass.ts --replace 'return handsOver({ settles: true, skeleton: await skeletonAt(item.worktree, directory, head) }, rows);' 'return false;' --replace 'if (judgment.case !== "made") throw new ChainStop(judgment.says);' 'if (judgment.case !== "made") return { path: "", asks: [] };' --replace 'builtBy: named?.id ?? null' 'builtBy: null' --replace 'const after = await afterMergePass(place, merge, "");' 'const after = { case: "made" as const };' --replace 'new StageStopped(withJudgment(said, judgment))' 'new StageStopped(said)' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1" --out <scratch>/mut-merge-pass
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (136.9s)
```

The seams this phase touches, each against the same file: the chain run's call of `mergeBase` and its second read of `handsOver` (the survivor named below), the chain start's take-back, the wiring of the bring-up's ask, and the pass's sentence. The sentence's first break survived, since the case compared the sentence with `mergePassSays` itself; commit `6051d4197` writes the sentence out, and the break turns red:

```
agentic mutate src/daemon/daemon-chain-run.ts --replace 'this.commitBounds(), hands ? "leaves" : "takes back"));' 'this.commitBounds(), "takes back"));' --replace 'const hands = act.hands && handsOver({ settles: true, skeleton }, standing);' 'const hands = act.hands;' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1" --out <scratch>/mut-chain-run
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (104.2s)
```

```
agentic mutate src/daemon/daemon-chain-start.ts --replace 'if (!this.chains.has(workItemId)) await this.takeBackHanded(workItemId);' '' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1" --out <scratch>/mut-chain-start
red: the cases failed against the mutation (exit 1) (84.0s)
```

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --replace 'return item !== undefined && handsMergeAt(' 'return item === undefined && handsMergeAt(' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1" --out <scratch>/mut-wiring
red: the cases failed against the mutation (exit 1) (353.1s)
```

```
agentic mutate src/daemon/merge-pass-stages.ts --replace "\`The crafter's pass on the merge of \${base.name}, which stopped in conflict, is running.\`" '""' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1 --testNamePattern=A1" --out <scratch>/mut-says-2
red: the cases failed against the mutation (exit 1) (16.7s)
```

The resolution's text in the verifying round's prompt, which `round-commits.ts` gives and this phase does not change, read by A4's case; its failing line is the `toContain` of the text `git show --remerge-diff` prints:

```
agentic mutate src/daemon/round-commits.ts --replace 'text += (await resolutionDiff(worktree, each.merge)) ?? "";' 'text += "";' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1 --testNamePattern=A4" --out <scratch>/mut-resolution
red: the cases failed against the mutation (exit 1) (722.8s)
```

A3's case for the merge commit's parents, against a break of the case's own crafter that ends the merge with `git merge --quit` and commits the resolution with one parent; the chain then stops and does not rest:

```
agentic mutate test/daemon-merge-pass.test.ts --replace '  git(cwd, "commit", "--quiet", "--no-edit");
  return ACCOUNT;' '  git(cwd, "merge", "--quit");
  git(cwd, "commit", "--quiet", "-m", "feat: both greetings");
  return ACCOUNT;' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1 --testNamePattern=A1" --out <scratch>/mut-one-parent
red: the cases failed against the mutation (exit 1) (240.5s)
```

**The issue's two *Done when* items.** The first is A1's, A3's and A4's case, which the breaks of `handsMergeAt`, of the merge left under way, of the session's trailer and of the resolution's text turn red. The second is A3's case for the merge commit's parents, shown red by a break of the case's own crafter that commits the resolution with one parent, after which the chain stops and does not rest; H2 case 1 for a rewritten branch, shown red in phase 1 (`trail/phases/phase-1.md`); and A4's case for the resolution's text, which the break of `round-commits.ts` above turns red on the line that reads it.

**Units no case holds.** The second read of `handsOver` in the chain's run, above. The ruling on questions the pass's answer asks (`uses.ruling`), which no case's answer asks. The `.catch(() => false)` of the bring-up's ask. The condition `merged.ended === null` of `mergeBase`'s `"leaves"`, which a merge the bounds ended in conflict reaches.

**The phase's runs.** `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed, `42689271e..6051d4197`, printed 272 test files: 43 of the layer `logic`, 43 of `process`, 85 of `daemon`, 34 of `pty` and 67 of `app`. The 205 files of the first four layers ran in one call of the launcher at `6051d4197`, the built-app files under `test:app`, the four changed files of the layers `process` and `daemon` slowed once, and `pnpm run typecheck` once, each in `apps/desktop`:

```
node scripts/test-in-electron.mjs <the 205 files the listing printed of the first four layers>
 Test Files  205 passed (205)
      Tests  2574 passed (2574)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  1 failed | 58 passed | 8 skipped (67)
      Tests  1 failed | 435 passed | 14 skipped (450)
```

`test/draft-releases-view.test.ts`, the case "opens the draft's page on GitHub at a press of its row, and at Return and Space with the keyboard on it, and selects no line", failed with `Error: the key Enter of #inbox-lines button.draft[...] was not sent in 30 s: the keyboard is on body`. The case reads the inbox's group of draft releases, which this phase does not change, and the file passed when run again:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts
      Tests  7 passed (7)
```

It failed in one run of two, and the phase does not chase it.

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts test/daemon-bring-up.test.ts test/take-base.test.ts test/round-commits.test.ts
 Test Files  4 passed (4)
      Tests  42 passed (42)
```

```
pnpm run typecheck
> tsc --noEmit
```

The typecheck exited 0. The built-app run skipped these files whole, each of which runs under a script of its own: `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/role-session-proposal.test.ts`, `test/role-session.test.ts` and `test/screenshots.test.ts`. What each reaches stays unrun by these runs. The run with real sessions is phase 3's. No path of the `screenshots` entry of `Check inputs` changed, so no screenshot run is owed. The records root's `config.json` names no `Fast checks` key, so no run of one was taken.

**`apps/desktop/src/daemon/daemon-chain-run.ts` is past the guide.** `node scripts/file-sizes-notice.mjs --grew 42689271e` names it at 938 lines, 930 before this phase. It still holds one subject, the order of a chain's run; the pass itself stands in `daemon-merge-pass.ts`.
