# Phase 2: 1797542327-a-pr-md-after-the-verdict-reads-as-lapsed

## What this phase found

The frame holds as built: the daemon reads the closing records through one comparison of a path, `apps/desktop/src/daemon/chain/step.ts#closingRecord`, and through literal pathspecs handed to the walks of `apps/desktop/src/daemon/commit-reads.ts`, as `frame/design.md` G5 states. Each place G8 names states the members now, the four operations of `## Rule changes` stand in `docs/` as their `to` gives them, and the two rows of `## Removes` are made. No `chosen` row and no handover of `frame/design.md` *Data & interfaces* departs.

- **Choice from the `left to the build` row on how the walks leave out the pattern member.** The walks compare each path git prints with `closingRecord`, and hand git no pathspec. Grounds: a probe in a scratch repository showed that both `:(top,exclude,literal)d/inspection.md` and `:(top,exclude,glob)d/inspection.md` leave out `d/inspection.md/x`, a path under a folder that bears a member's name. So a pathspec of either kind leaves out a path that the check's `ClosingRecords` counts. Comparing the paths git prints gives the walks the same answer as every other reader of the daemon and as the check. Judged against `frame/design.md` H1 ("A path is compared with the members letter for letter, as git prints it") and `frame/plan.md` *Alternatives considered*. The proofer reads this choice, and S6 and S7's cases hold it. The same change ends the case where the literal members left such a path out before this work.
- **The walk's form.** `lineCommitsOutside` runs one `git log -z --first-parent --reverse --no-renames --name-status --format=%H%x00%s`. It reads a commit's hash, then its subject, then each pair of a one-letter status and a path. A hash is never one letter, so the parse knows where the next commit starts. `newestCommitOutside` takes the newest of the same list, in place of a walk of its own with `-1`. `--no-renames` keeps a moved file as both its paths. Without it git prints `R100` and two paths, and the walk missed the commit (see the mutation claim below). The walk passes no `--diff-merges=first-parent`. git documents first-parent as the default diff format for merges under `--first-parent`, and a mutant that removed the flag survived. It passes no `--no-show-signature`, which the walk it replaces did not pass either.
- **Choice from the `left to the build` row on places beyond G8.** `git grep -n -i "closing record"` and `git grep -n "refusals.md"` over the tree outside `agentory/threads/` found no further place that states the three members. The phase changed one place G8 does not name: `scripts/suite-reads.mjs` `PATH_READERS` now names `apps/desktop/test/inspection-state.test.ts` among the readers of `pr-check`. This is a gap of the frame, filled. *Scope* item 5 puts the parity case there, and `ownPath` refuses a test file that runs the check unless that map names the file (docs/testing.md, the rule on `ownPath`). The listing `node apps/desktop/scripts/tests-reading.mjs` now names that file for a path under `pr-check/`. The proofer reads this choice.
- **Cases the phase added or changed, beyond the frame's named ones.** `apps/desktop/test/pr-check-gate.test.ts` gives S5's rows: the gate arm and `gateHolds` agree on `pr.md` and `pr.ko.md` alone, and on a `trail/pr.ko.md`. The case of the commit the inspection is owed on takes a `pr.md` and a `pr.ko.md` after the decision's commit. `apps/desktop/test/inspection-sheet-records.test.ts` and `apps/desktop/test/round-commits.test.ts` take a report commit before the commit that lapsed the inspection. The sheet's case also takes a moved source file, and an earlier run whose commit only a report follows. Each row holds a walk this phase rewrote.
- **Process row of the changelog.** `changelog.md` ends with a `### Process changes` table. The phase changes `apps/desktop/role-bundle/agents/inspector.md`, the Owl Chain's inspector definition, and the fragment of #1146, which changed the proofer's definition there, wrote one too. Judged against the plugin's `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file*.
- **Seen red against the code before the change.** The cases were run with the phase's paths under `apps/desktop/src` and `apps/desktop/role-bundle` written as `805984799` holds them, by the scratch-index form of contract rule 22, and the nine cases the pattern selects failed, each on the line of its guard. The block gives the command and its line of counts. Among them, the parity case got `agentory/threads/1-x/pr.md` from the daemon where both had to say `cleared`. The Files tab's case got `expected null to be` the closing-record sentence for `pr.md`. The started daemon's case read `"state": "lapsed"` after the `pr.md` commit. The role bundle's case lacked the new sentences.

  ```
  node scripts/test-in-electron.mjs test/inspection-state.test.ts test/hand-save.test.ts test/daemon-hand-save.test.ts test/role-bundle-review.test.ts test/inspection-sheet-records.test.ts test/pr-check-gate.test.ts test/round-commits.test.ts -t "1189|reads a closing record of the work item|refuses each file it reads as read-only|names the oldest commit on the branch's own line|names the run of the newest verdict block|for each declaration of the broad gate's input|names as the commit the inspection is owed on|tells the inspector what the Owl Chain does|says in the definition and the form that a merge of the base"
        Tests  9 failed | 106 skipped (115)
  ```

  The refused save of `pr.ko.md` in `hand-save.test.ts` was shown red the same way through `agentic red`:

  ```
  agentic red --from 805984799 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/hand-save.test.ts -t 'refuses, with no byte written'" apps/desktop/src/daemon/chain/record-names.ts apps/desktop/src/daemon/chain/step.ts
  agentic red: red (exit 1 with the paths as 805984799 holds them, exit 0 at HEAD d1de24eb7; 0 of 2 paths did not stand at 805984799, and 0 files of HEAD's were taken out; 163.3s)
  ```

- **Mutation of the units that add behaviour.** `record-names.ts#closingRecordName` took six mutants: `pr.md` dropped from `CLOSING_RECORDS`, the pattern dropped, `[^/]*` made `.*`, the pattern's start and end each unanchored, and `===` made `endsWith`. The case of the Files tab or the parity case failed on each. Before the run the parity case gained `pr.ko.md.txt`, which the unanchored end would let through.

  ```
  agentic mutate <root>/apps/desktop/src/daemon/chain/record-names.ts --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mut-names --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts test/hand-save.test.ts -t '1189|reads a closing record of the work item' --bail=1" --replace ... (six pairs)
  agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (3086.0s)
  ```

  `step.ts#closingRecord` without its test of the directory's prefix failed the parity case at `agentory/threads/2-y/pr.md`, which the daemon read as `cleared`.

  ```
  agentic mutate <root>/apps/desktop/src/daemon/chain/step.ts --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mut-step --tests "<the same command>" --replace 'path.startsWith(`${top}/`) && closingRecordName' 'closingRecordName'
  red: the cases failed against the mutation (exit 1) (44.9s)
  ```

  `commit-reads.ts#lineCommitsOutside` took four mutants in the first batch: the test of `leftOut` turned over, the status's line break not read, `newestCommitOutside` taking the oldest, and `--diff-merges=first-parent` dropped. The fourth survived, and the flag left the code, as the second point says. A second call broke `--no-renames`, and the sheet's case of a moved file failed on it, `expected null to deeply equal`.

  ```
  agentic mutate <root>/apps/desktop/src/daemon/commit-reads.ts --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mut-reads --tests "node scripts/test-in-electron.mjs test/pr-check-gate.test.ts test/inspection-sheet-records.test.ts test/round-commits.test.ts test/inspection-state.test.ts -t '1189|names as the commit the inspection is owed on|names the oldest commit on the branch|names the run of the newest verdict block|earlier inspection no lapse' --bail=1" --replace ... (four pairs)
  agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (36.6s)
  agentic mutate <root>/apps/desktop/src/daemon/commit-reads.ts --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mut-reads-2 --tests "node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts -t 'names the oldest commit on the branch|earlier inspection no lapse' --bail=1" --replace '"--reverse", "--no-renames", "--name-status",' '"--reverse", "--name-status",'
  red: the cases failed against the mutation (exit 1) (27.9s)
  ```

- **Seams the change touches.** Each caller that hands the walks the comparison was broken to `() => false`, which counts every path. For `chain/standing.ts#standingOf`'s call of `newestCommitOutside`, the case of `pr-check-gate.test.ts` opening "names as the commit the inspection is owed on" failed. For `build-stages.ts#lapseOf`, the case of `round-commits.test.ts` opening "names the run of the newest verdict block" failed. For `inspection-sheet-records.ts#lapsedByOf`, the sheet's case opening "names the oldest commit on the branch's own line" failed. `inspection-sheet-records.ts#earlierOf`'s break survived the first batch. A later run's verdict clearing the same commit hid it there. The sheet's case opening "gives an earlier inspection no lapse" then took an earlier run whose commit only a `pr.md` and a `pr.ko.md` follow, with a later run on that report's commit, and failed on the break at its line 444.

  ```
  agentic mutate <root>/apps/desktop/src/daemon/chain/standing.ts ... --replace 'newestCommitOutside(worktree, gateCommit, head, closing)' 'newestCommitOutside(worktree, gateCommit, head, () => false)'
  red: the cases failed against the mutation (exit 1) (19.7s)
  agentic mutate <root>/apps/desktop/src/daemon/build-stages.ts ... --replace '(path) => closingRecord(path, standing.directory))' '() => false)'
  red: the cases failed against the mutation (exit 1) (19.7s)
  agentic mutate <root>/apps/desktop/src/daemon/inspection-sheet-records.ts ... --replace '(path) => closingRecord(path, place));' '() => false);' --replace 'const closing = (path: string): boolean => closingRecord(path, place);' 'const closing = (): boolean => false;'
  agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (62.4s)
  agentic mutate <root>/apps/desktop/src/daemon/inspection-sheet-records.ts --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mut-sheet-2 --tests "node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts -t 'names the oldest commit on the branch|earlier inspection no lapse' --bail=1" --replace 'const closing = (path: string): boolean => closingRecord(path, place);' 'const closing = (): boolean => false;'
  red: the cases failed against the mutation (exit 1) (7.7s)
  ```

  `<root>` is the repository's path and `<scratch>` the phase's scratch folder. `...` stands for the `--cwd`, `--timeout`, `--out` and `--tests` of the `commit-reads.ts` call above.

- **The suite's runs.** In `apps/desktop`, at the tree of `240875674`, one command ran the seven files the phase changed and seven files that read text it changed: `citations.test.ts`, `file-sizes.test.ts`, `tests-reading.test.ts`, `reach-guard.test.ts`, `reach-guard-judgment.test.ts`, `usage-forecast.test.ts` and `usage-hold.test.ts`. The run was `node scripts/test-in-electron.mjs <the fourteen files>`, and its last line of counts read `Tests  176 passed (176)`. The six files of the layers `process` and `daemon` that the phase changed then ran slowed once, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/inspection-state.test.ts test/hand-save.test.ts test/daemon-hand-save.test.ts test/inspection-sheet-records.test.ts test/pr-check-gate.test.ts test/round-commits.test.ts`, and its last line of counts read `Tests  86 passed (86)`. `pnpm run typecheck` exited 0 after the last code change.
- **The files that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs <the phase's 21 changed paths>`, run from the repository's top, printed 561 files. This is the plan's last phase, and `Broad gate`, `node scripts/gate.mjs`, runs every test file at a work item's first gate (docs/testing.md *The runs of a work item*). So beyond the fourteen above, those files are the broad run's, as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives the last phase's set. The built-app files the listing names for `apps/desktop/src/` and `apps/desktop/role-bundle/` are among them.
- **Fast checks.** `agentory/config.json` holds no `Fast checks` key, so no such command ran.
- **Not run by this phase.** The runs that the *Verified by* cells give to the orchestrator and to the release's later act stand in `gaps.md`.
