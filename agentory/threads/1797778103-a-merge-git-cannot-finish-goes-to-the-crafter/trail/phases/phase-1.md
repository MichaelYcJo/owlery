# Phase 1: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

## What this phase found

**The frame holds for this phase.** Each path the plan's *Technical context* and the design's *Grounding* name for phase 1 stands as they say: `apps/desktop/src/daemon/gate-failure-stages.ts` and `gate-failure-record.ts` are the pass and the record the merge pass is built beside, `record-blocks.ts` holds the kinds of the records' blocks, `role-bundle/agents/crafter.md` holds the rule on a failed check that the new rule stands beside, and `docs/aicd.md` and `docs/aicd.ko.md` hold the two sections the `add` operations name. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**The names phase 2 and phase 3 call (row 19 of `frame/plan.md` *Alternatives considered*).** The reader is the builder of phase 2 and of phase 3.

- `apps/desktop/src/daemon/merge-pass-stages.ts`:
  - `HandedMerge`: `{ base: TakenBase; onto: string; number: number; paths: string[] }`, the merge as the pass is handed it.
  - `mergeStage(place, base, onto, stopped?)` gives `{ prompt, merge }`. It reads the paths in conflict from the worktree, so it runs while the merge stands under way, and it throws a `ChainStop` where no merge stands under way.
  - `afterMergePass(place, merge, answer)` gives a `MergeJudgment`, one of `rewritten`, `under way`, `no merge`, `loose`, `no account` (each with the sentence `says`) and `made` (with `merged` and `account`), in H2's order. It takes a merge under way back itself, as H2 case 2 states. It writes and commits nothing else.
  - `recordMerge(place, merge, { merged, account, answer, builtBy, refused? }, inTurn?)` writes and commits the record and gives `{ path, asks }`.
  - `nextMergeNumber(worktree, directory, at)`, `mergePrompt`, `mergeAccountOf`, `noMergeOf`.
- `apps/desktop/src/daemon/merge-sides.ts`: `unmergedPaths(worktree)` and `mergeSides(worktree, onto, commit, paths, threads)`. `take-base.ts#mergeBase` still reads the paths in conflict with its own `git diff`; phase 2, which changes that file (*Scope* item 4), can call `unmergedPaths` there so the two read one spelling.
- `apps/desktop/src/daemon/merge-record.ts`: `Merge`, `MergeAccount`, `readMergeRecord`, `mergeRecordText`, `accountFault`.
- `apps/desktop/src/daemon/chain/record-names.ts`: `MERGES_FOLDER`, `mergeFile`, `mergeNumber` and `mergePassSubject`, which `isRecordSubject` reads as Owlery's own.

**What the build took from row 17 of *Alternatives considered*, the form of the answer.** The prompt gives the record's number, so the crafter opens its account with `account: <N>`, and a pass that makes no merge hands back one `aicd` block `no-merge: <why>` (`record-blocks.ts#NO_MERGE_BLOCK`) and leaves the merge under way for Owlery to take back. The crafter's definition states the same form. No other reader takes the answer.

**What the build took from row 18, where the case stands.** `afterMergePass` looks for the merge commit on the head's first-parent line after the head before the merge, so a case in the merge commit and a case in a later commit are read alike. The case of H2 case 6 adds its case in a commit after the merge.

**Choices the frame names nowhere, and who reads them.** The reader of each is the proofer of round 1.

- The merge pass's prompt names no heavy runs block. `build-stages.ts#heavyRunsOf` reads the paths changed since the newest building stage up to the head the chain read, and before the pass that head holds none of the resolution. The prompt has the crafter run the typecheck and the test files `Tests reading paths` names for the paths it resolved and the cases it added. Nor does the prompt name the paths no commit holds as a draft, as the failure pass's does: while a merge stands under way, those paths are the merge's own.
- `recordMerge` commits the record alone, with the record of decisions and the refusals where each stands, as `stage-commit.ts#commitRecords` does for every stage. It commits no record the pass corrected and reads no closing memo, since the prompt and the crafter's definition have the pass write no file of the work item's directory. Where the commit does not land, it removes the file it wrote, so the merge commit stands with no record, as `frame/design.md` *Out, and why* item 6 reads such a merge.
- `build-stages.ts#stageRecorded` does not read `mergePassSubject` as the end of a building stage. Whether a merge pass's record counts as one for the heavy runs of a later stage is phase 2's, which wires the pass into the chain.
- The kinds `MERGE_BLOCK`, `ACCOUNT_BLOCK` and `NO_MERGE_BLOCK` stand in `record-blocks.ts`, where every kind of a record's block stands. The file grows from 763 lines to 814, past the guide of 800 that `scripts/file-sizes.mjs` sets. It still holds one subject, the grammar of the records' blocks.
- The rule this phase writes into `docs/aicd.md` *A work item's directory* says that the verifying round's prompt names the merge record. That prompt is phase 2's (*Scope* item 6), so until phase 2 the documents state a reading the code does not make yet. The plan gives the operation to phase 1.

**The option `--no-renames` of `merge-sides.ts#mergeSides` is held by no case.** The case's world holds no renamed path, so a break of the option was not run. With rename detection on, a path the base's side renamed would be listed under its new name alone.

**Each case added is seen red by a break of the unit it holds.** Every unit is new, so each case is shown able to fail by `agentic mutate`. No unit broken below changed after `458dfdb47`, and after it only `test/merge-pass-stages.test.ts` and the crafter's definition changed; the breaks the stage's and the sides' cases hold ran at `00b74234f`, which holds that test file as it stands. The breaks of `record-blocks.ts`: the merge block's check of a path, the account's opening `resolved:`, its pairing, its cases, and its pair of `case:` and `no-case:`:

```
agentic mutate src/daemon/record-blocks.ts --replace '(block.fields.has("path:") ? null :' '(true ? null :' --replace 'if (keys[0] !== "resolved:") return' 'if (false) return' --replace 'if (rest.some((key) => key === "resolved:" || key === "how:")) return' 'if (false) return' --replace 'if (rest.length === 0) return "the account block holds no' 'if (false) return "the account block holds no' --replace '  [["case:", "no-case:"]],' '  [],' --tests "node scripts/test-in-electron.mjs test/merge-record.test.ts --bail 1" --out <scratch>/mut-blocks
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (197.5s)
```

The breaks of `merge-record.ts`: `accountFault`'s number and paths, each refusal of `readMergeRecord`, the writer's read back, and `accountOf`'s `how:`:

```
agentic mutate src/daemon/merge-record.ts --replace 'if (account.number !== merge.number) return' 'if (false) return' --replace 'if (named.length === merge.paths.length && named.every((path, at) => path === merge.paths[at])) return null;' 'return null;' --replace 'if (merge !== null) {' 'if (false) {' --replace 'else if (merge === null) refusals' 'else if (false) refusals' --replace 'else if (account !== null) refusals' 'else if (false) refusals' --replace 'if (refusals.length === 0 && merge === null) refusals.push' 'if (false) refusals.push' --replace 'else if (refusals.length === 0 && account === null) refusals.push' 'else if (false) refusals.push' --replace 'if (refused !== undefined) throw new Error(`the reader refuses line' 'if (false) throw new Error(`the reader refuses line' --replace 'how: hows[at]?.value ?? ""' 'how: ""' --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-record.test.ts --bail 1" --out <scratch>/mut-record-2
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (221.2s)
```

The break of `record-names.ts#mergeNumber`'s pattern, and the seam this phase touches, `isRecordSubject`, which a build reads its phase's commits through: the case of `test/chain-prompts.test.ts` that opens "reads as Owlery's own each subject" fails on it.

```
agentic mutate src/daemon/chain/record-names.ts --replace '/^merge-([1-9][0-9]*)\.md$/u' '/^merge-([0-9]+)\.md/u' --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-record.test.ts --bail 1" --out <scratch>/mut-names1-2
red: the cases failed against the mutation (exit 1) (5.9s)
```

```
agentic mutate src/daemon/chain/record-names.ts --replace '/^chore: record merge \d+ of the base$/u,' '/^never$/u,' --timeout 0 --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail 1" --out <scratch>/mut-names2-2
red: the cases failed against the mutation (exit 1) (2.8s)
```

The breaks of the answers' readers in `merge-pass-stages.ts`, `mergeAccountOf`'s three refusals and `noMergeOf`'s full stop and its catch:

```
agentic mutate src/daemon/merge-pass-stages.ts --replace 'if (block === undefined) throw new ChainStop("its answer holds no account block");' '' --replace 'if (second !== undefined) throw' 'if (false) throw' --replace "if (fault !== null) throw new ChainStop(\`its answer's account" "if (false) throw new ChainStop(\`its answer's account" --replace 'value.replace(/\.+$/u, "")' 'value' --replace 'if (error instanceof ChainStop) return null;' '' --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-record.test.ts --bail 1" --out <scratch>/mut-answers-2
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (11.4s)
```

The breaks of `merge-sides.ts`: the filter of unmerged paths, the commits that changed a path, the folder of the work items, the records, the order and the subject. A first run left the filter and the folder green, since the world held no loose change and no deep path outside the folder. Commit `00b74234f` added both to the case of A2, and the run below at that commit turns each red:

```
agentic mutate src/daemon/merge-sides.ts --replace '"--diff-filter=U"' '"--diff-filter=M"' --replace 'const touched = logged.filter(({ changed }) => changed.includes(path));' 'const touched = logged;' --replace 'changed.filter((each) => each.startsWith(folder) &&' 'changed.filter((each) => true &&' --replace 'records: [...new Set(records)]' 'records: []' --replace '"--reverse", ' '' --replace 'subject: space < 0 ? "" : read.slice(space + 1)' 'subject: ""' --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-pass-stages.test.ts --bail 1" --out <scratch>/mut-sides-4
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (14.5s)
```

The breaks of the stage, one for each of H2's cases among them: the next number, the stage's refusal with no merge under way, the line of a side that names no record, case 1's read of the head, case 2's take-back and its read, case 3's second parent and its order, case 4's read of the worktree, case 5's read of the account, the reason, `recordMerge`'s refusal of a record the head holds, its removal of a record whose commit did not land, and its trailer of the session:

```
agentic mutate src/daemon/merge-pass-stages.ts --replace 'return Math.max(0, ...numbers) + 1;' 'return 1;' --replace 'if ((await underWay(worktree)) !== "a merge") throw' 'if (false) throw' --replace "side.records.length === 0 ? \"The base's side" "false ? \"The base's side" --replace 'if (!(await holdsCommit(worktree, head, merge.onto))) return' 'if (false) return' --replace 'const back = await gitIn(worktree, ["merge", "--abort"]);' 'const back = { failed: false, said: "" };' --replace 'if ((await underWay(worktree)) === "a merge") {' 'if (false) {' --replace 'first === merge.onto && second === merge.base.commit && third === undefined' 'first === merge.onto && third === undefined' --replace 'each.split(" ")[0] ?? "").reverse();' 'each.split(" ")[0] ?? "");' --replace 'await noChangeOutside(worktree, directory);' '' --replace 'account: mergeAccountOf(answer, merge) };' 'account: { resolved: [], cases: [], noCase: null } };' --replace 'const because = reason === null ? "" :' 'const because = true ? "" :' --replace 'if ((await fileAt(worktree, "HEAD", path)) !== null) throw' 'if (false) throw' --replace 'rmSync(file, { force: true });' '' --replace 'given.builtBy !== null && isSessionId(given.builtBy) ?' 'given.builtBy !== null ?' --timeout 0 --tests "node scripts/test-in-electron.mjs test/merge-pass-stages.test.ts --bail 1" --out <scratch>/mut-stages-4
agentic mutate: 14 mutants, 14 red, 0 SURVIVED, 0 with no verdict (38.4s)
```

`<scratch>` is the crafter's scratch directory of this phase, `<scratchpad>/1797778103-a-merge-git-cannot-finish-goes-to-the-crafter/phase-1/`, and each command ran in `apps/desktop`. The crafter's definition and the two documents are prose, which the role bundle's and the documents' cases read in the run below.

**The phase's runs.** `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed printed 372 test files: 101 of the layer `logic`, 83 of `process`, 84 of `daemon`, 37 of `pty` and 67 of `app`. The 305 files of the first four layers ran in one call of the launcher, the 67 built-app files under `test:app`, `test/merge-pass-stages.test.ts` ran slowed once, and `pnpm run typecheck` ran once in `apps/desktop`:

The first run of the 305 files, at `00b74234f`, failed in two:

```
node scripts/test-in-electron.mjs <the 305 files the listing printed of the first four layers>
 Test Files  2 failed | 300 passed | 3 skipped (305)
```

- `test/role-bundle-texts.test.ts`, the case "the role bundle > reads true in both launches", failed with `AssertionError: agents/crafter.md: expected [ Array(1) ] to deeply equal []`. The case holds that each paragraph of a role's document that names the daemon names the pane beside it, and this phase's sentence in the crafter's *Job* named the daemon alone. Commit `6ab0075fb` names the merge pass there without the daemon.
- `test/daemon-work-items-archive-panes.test.ts`, the case "what a person sets on a work item > archives a work item whose pane runs only where the archive names the pane", failed with `AssertionError: expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`. The case reads a pane's output replayed after a restore, which this phase does not change, and it passed in the run below. It failed in one run of two, and the phase does not chase it.

The two files again at `6ab0075fb`, then the built-app files, the slowed run and the typecheck at the same commit:

```
node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts test/daemon-work-items-archive-panes.test.ts
      Tests  32 passed (32)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  436 passed | 14 skipped (450)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/merge-pass-stages.test.ts
      Tests  8 passed (8)
```

```
pnpm run typecheck
> tsc --noEmit
```

The typecheck exited 0. The runs skipped these files whole, each of which runs under a script of its own: `test/role-session.test.ts`, `test/role-session-proposal.test.ts`, `test/pane-session.test.ts`, `test/screenshots.test.ts`, `test/editor-typed.test.ts`, `test/editor-measurement.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-memory.test.ts`, `test/pane-status-line.test.ts` and `test/pane-first-start.test.ts`. What each reaches stays unrun by these runs. `test/role-session.test.ts` starts real role sessions on the bundle's definitions, the crafter's among them, and phase 3's run with real sessions is the run that reaches this phase's rule in the crafter's definition. No path of the `screenshots` entry of `Check inputs` changed, so no screenshot run is owed. The records root's `config.json` names no `Fast checks` key, so no run of one was taken.
