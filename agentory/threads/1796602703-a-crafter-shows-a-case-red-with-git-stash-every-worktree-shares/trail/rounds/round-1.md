# Review round 1: 1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares

```iadd
target: 003d9a4a against origin/release/v0.5.0
```

The round reviewed the branch against its merge base with `origin/release/v0.5.0` (`788d64d4`), fetched before the review: the frame, the phase's commit `eda2ca00`, the re-wrap `e9b85f15` and the records after it. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` whole at the target, the issue's body and comment, and the plugin's 0.51.4 texts for the method. No earlier round stands, so nothing is carried from one. The work item declares no `agentory/parity.json`, and `agentory/config.json` holds no `File length` key.

Carried from the frame rather than re-established: G1 to G3, the framer's probes of the stash and of a removed worktree folder, which this round did not run again; G4 and G5, where the crafter's commands write and that the daemon's grant reads no command's text, opened as coordinates only. G6 was re-read at `apps/desktop/src/daemon/adapters/claude-roles.ts:25`, whose `EVERY_ROLE` opens every role's rules file with the core and the contract, so rule 22 reaches every stage.

## Findings

### 1. Rule 22's scratch-folder way gives a clone that cannot run the desktop suite, and the crafter's run of a `new?` file at the base has no other named way that reaches the whole base

```iadd
severity: should
kind: frame gap
location: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:289-296`, `apps/desktop/role-bundle/agents/crafter.md:260-264`, `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/frame/design.md:53`
evidence: executed `sh test_tmp_clone_deps.sh <worktree> <scratch> 788d64d4` (see Probes); read `apps/desktop/role-bundle/agents/crafter.md:266-268`, `.gitignore:41`, issue #619's title
```

Why it matters: rule 22 names two ways to older code. The second is "in your scratch folder: a `git clone --no-local` of the worktree checked out at that commit" (`apps/desktop/role-bundle/skills/agent-contract/SKILL.md:294-296`). A clone holds no file git ignores, and `.gitignore:41` ignores `node_modules/`. The probe cloned the worktree into the round's scratch folder at the base `788d64d4`: neither `node_modules` nor `apps/desktop/node_modules` stood there, and `require.resolve('vitest')` and `require.resolve('electron')` from the clone's `apps/desktop` each exited 1, where both exited 0 in the worktree. In a role session of the daemon the crafter cannot install them either: its commands reach "every host but the loopback" refused (`apps/desktop/role-bundle/agents/crafter.md:266-268`). Even with the network, issue #619 reads that a new checkout's `pnpm install --frozen-lockfile` leaves Electron without its dist folder, and `apps/desktop/scripts/test-in-electron.mjs` runs vitest inside Electron.

The reader that breaks is the crafter at `apps/desktop/role-bundle/agents/crafter.md:260-264`, which now sends the run of a `new?` file at the base to rule 22. The base differs from the head by the whole branch, and a branch that adds or removes a file holds a change that the first way, "an `Edit` puts the changed lines back to their old text", does not put back. So for that run the clone is the only named way that reaches the whole base, and a run there fails on a missing module, not on the case. A crafter that reads that failure as the file failing at the base labels a regression `failing on base too`, which the same paragraph calls "a follow-up to name, not a defect to chase". The red run of a new case, the incident's own act, is not touched: the first way reaches it in the worktree, where the dependencies stand.

The build's choice follows `frame/design.md` row S1 word for word, which names the clone as a way and says nothing of what a run in it needs. Neither S1, a `chosen` row nor a `left to the build` row decides how a run in a clone gets the repository's ignored files, or what a party does where neither way reaches the code it must run. The probe wrote nothing that other worktrees read: `git worktree list --porcelain` counted 6 worktrees and `git stash list` 0 lines, before and after it.

```text
The choice the frame leaves open, for the framer to answer with a chosen row
or a left-to-the-build row:

- How a run in the scratch clone gets what the repository's tests need that
  git does not track (the installed dependencies, the Electron binary),
  in a role session of the daemon whose commands reach no host but the
  loopback, and in a pane. Options seen by this round: rule 22 says a clone
  serves for reading older code and a run that needs no ignored file only;
  or it names how the clone takes the worktree's installed dependencies
  without writing what another worktree reads; or it names a third way.
- What the crafter does with a `new?` file at the base where neither way
  runs it: whether it leaves the run to the broad gate's comparison and
  names it, as `agents/crafter.md` *A test the sandbox refuses is left to
  the broad gate, and named* does for a refused test.
- Which sentence the answer changes: row S1 of `frame/design.md`, rule 22's
  second way at `skills/agent-contract/SKILL.md:294-296`, and the citation
  at `agents/crafter.md:262-264`.
```

```iadd
verdict: fixed 08ae8aac
answer: Built to the folded frame (`frame/design.md` rows S1 and S5, G13 and G14; `frame/plan.md` *Alternatives considered* and the paragraph under *Phases*; *Judgments of the run*, the last row), which adds no unit: the fix rewrites the body of rule 22 and the case of *Scope* item 6. Rule 22 now names three ways: the `Edit` that puts the old text back; for a run that needs a file the change added or removed, or the whole tree of the commit, the restore through an index file of the scratch folder (`GIT_INDEX_FILE`, `read-tree HEAD`, `restore --source=<commit> --staged --worktree`, the same restore with `--source=HEAD`, the status clean at both ends), which keeps the worktree's own index and the installed dependencies; and the scratch folder's `git show` and `git clone --no-local`, with the clone's limit stated and the run across a change of what the repository installs labelled `unverified`. The bar paragraph and rule 15, the verify skill's and the crafter's citations stand as they were. `agents/crafter.md` is unchanged: its `new?` run reaches the base as rule 22 states, which now names the way that reaches the whole base. The case pins the new strings (`GIT_INDEX_FILE=<scratch>/<file> git -C <worktree> read-tree HEAD`, the status line with `--untracked-files=all`, `--source=<commit> --staged --worktree`, `--source=HEAD`, the own index and the dependencies, the clone's limit, the `unverified` sentence) and bars `git restore` and `GIT_INDEX_FILE` from the three citing texts. Each new guard was seen red with only its string removed, and the failing line read for that guard: 8 mutants of the text, each by one replacement in the shipped file, restored from a copy in the scratch folder after each run, 8 red, each failing on the line that names the guard (executed, `fix-1/red.py` and `fix-1/red.out` under the pass's scratch folder; the mutants were by hand and not by `agentic mutate`, and every one was red, so none survived). The case passed 10 of 10 with the fix (executed). The sentences that stated "two ways" are repaired: `changelog.md` line 5 now states three, and `gaps.md`'s S5 row states both runs' interruption and the index; its `test:app` row now covers the fix pass too. `trail/phases/phase-1.md` line 8 still reads "the two ways" of rule 22's first paragraph, which was true of its commit `eda2ca00`; HEAD holds three, and the record stays as it reads. The frame statements the fold changed were the framer's, and no statement of the frame is false of HEAD that the read found. The suite files that read the built app (`role-bundle-app`, `screenshots`, `screenshot-command`, `gate-line-view`, `shared-github-dialog`) and `test:app` were not run after this pass: `unverified`, the orchestrator's broad gate answers, in a row of `gaps.md` `## Not verified`.
location: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, `apps/desktop/test/role-bundle-shared-skills.test.ts`, `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/changelog.md`, `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/gaps.md`
```

### 2. `skills/verify/SKILL.md` *2. Able to fail* sends a bug fix's run "when the change is reverted" to older code with no citation of rule 22

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/role-bundle/skills/verify/SKILL.md:37-42`
evidence: executed `git grep -n -i -E 'revert|undo the (change|fix)|without the (fix|change)|before the (change|fix)|at the base|older code|old code|pre-change|base commit|parent commit|HEAD~|<base>' -- apps/desktop/role-bundle`; read `apps/desktop/role-bundle/skills/verify/SKILL.md:37-42`
```

Why it matters: row S3 of `frame/design.md` promises that a party reading `skills/verify/SKILL.md` *2. Able to fail* "at the step that reaches older code" is sent to rule 22. The section holds two such steps. The build cited rule 22 on the second only: "For a new test: it was observed failing against the pre-change code, reached as contract rule 22 states" (`apps/desktop/role-bundle/skills/verify/SKILL.md:38-40`). The sentence before it, "For a bug fix: the reproduction failed before the change (or fails when the change is reverted)" (`apps/desktop/role-bundle/skills/verify/SKILL.md:37-38`), cites nothing. Reverting a change for one run is the act of the incident in #523: push the change to the stash, run, pop. A crafter fixing a bug reads this sentence at that step, and the citation in the next sentence reads as the new test's alone.

The phase record's search (`trail/phases/phase-1.md` line 9) matched this paragraph with `before the (change|fix)` and counted it among the frame's three texts. The case of *Scope* item 6 does not see the gap, since it matches `rule 22` anywhere in the section. The contract still binds the crafter, so this finding is about where the pointer stands, not about a rule that is missing.

The search above is a sample of the class (contract rule 12). Each other line it printed is accounted for: `skills/agent-contract/SKILL.md:187`, "reverting the fix", stands inside rule 15, whose first sentence now cites rule 22; `agents/crafter.md:232` undoes a break of a committed file and reaches no other commit; `skills/implement/fix-pass.md:72` and `:90` cite rule 15 for the red; `skills/verify/SKILL.md:357`, `agents/orchestrator.md:415`, `skills/code-review/SKILL.md:271`, `docs/forms/the-inspection.md:25` and `templates/records/sdd-inspection.md:16` run no older code.

The fix moves the citation so that it covers both runs. The case of *Scope* item 6 still matches it, and none of its forbidden strings enters the section. No other statement of the fact needs a change: `changelog.md` names the section, not the clause.

```markdown
Show the check CAN go red. For a bug fix: the reproduction failed before the
change (or fails when the change is reverted). For a new test: it was
observed failing against the pre-change code, except that a new test
asserting that something is not named, counted, read or let through, where
it passes there, is shown red the way contract rule 15 states. A run against
the code before the change, or with the change reverted, reaches that code
as contract rule 22 states. A check that has never been seen red is a
counterfeit pass. This is the condition generic gates skip, and the one
that catches assertion-free tests, mocked-away behavior, and wrong-file
test runs.
```

```iadd
verdict: fixed da53112b
answer: Took the paste-ready fix as it reads, after reading it against the frame (`frame/design.md` row S3 sends a party at each step that reaches older code to rule 22, and the fold of finding 1 does not touch it) and the code: the section's two runs, "fails when the change is reverted" and the new test's run against the pre-change code, are covered by one sentence that cites rule 22 for a run against the code before the change or with the change reverted, and the earlier citation after "pre-change code" is removed so rule 22 is cited once. The sentence states none of rule 22's ways, so the case's strings `git restore`, `GIT_INDEX_FILE`, `git clone`, `git stash`, `git worktree add` and `git show` stay out of the section, and the `rule 22` match stands (executed, the case passed). Its new guard, `git restore` barred in the section, was seen red with the string added (M8 in `fix-1/red.out`). The evidence command of the finding, run again at HEAD, prints the lines the finding accounts for, the section's own at `skills/verify/SKILL.md:38-42` now reading the citation, and the rule 22 lines of the contract it did not print before; none is a run of older code left without the citation. `08ae8aac` re-wrapped the paragraph and changed no word.
```

## Confirmations

What holds: row S1, apart from finding 1, and row S2. Rule 22 at `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:282-305` states that the run writes nothing other worktrees read, names the stash list, the worktree list, branches and tags as the repository's, gives the `Edit` way with `git show <commit>:<path>` and `git -C <worktree> diff --quiet -- <file>`, and gives the clone and `git show` in the scratch folder. It bars every `git stash` command with the pop's reason, bars `git worktree add` with the prunable entry's reason, bars a branch or a tag made for the run, and says these are members and not the whole. Read, and the case that pins them passed: executed, see Probes.

What holds: row S3 for rule 15 and for `agents/crafter.md`. Rule 15 cites rule 22 at "against the old code" (`apps/desktop/role-bundle/skills/agent-contract/SKILL.md:179`), and the crafter's paragraph at `apps/desktop/role-bundle/agents/crafter.md:262-264`; neither states a way or the bar. Read.

What holds: row S4 and *Scope* item 5. `apps/desktop/test/role-bundle-shared-skills.test.ts:180` lists 22 among the held numbers, and its example of a number past the highest is now 23 (line 187), which `refusedCitations` refuses. Read, and executed with the file's run.

What holds: row S5, which `gaps.md` gives to the round. A file put back to its old text by an `Edit` is a modified tracked file, and `uncommittedPaths` reads `git status --porcelain=v1 --untracked-files=all` (`apps/desktop/src/daemon/commit-reads.ts:135-147`). So the next build stage names it among the drafts (`apps/desktop/src/daemon/build-stages.ts:247`), and so does the next fix pass (`apps/desktop/src/daemon/build-stages.ts:400`, `apps/desktop/src/daemon/chain/prompts.ts:232`). `apps/desktop/role-bundle/agents/crafter.md` step 4 tells the crafter to read each draft and keep it or undo it, and the fix stays in the commit made before the run. Read; this round answers the `gaps.md` row as holding.

What holds: the case of *Scope* item 6 can fail. Each of its `toContain` and `toMatch(/rule 22/u)` lines names a string that the text under it holds once, so removing that string fails the line. The phase's mutation claim, `8 mutants, 8 red, 0 SURVIVED` and three single runs red, was read as a claim and not re-run; reading the assertions settles it. A mutation score licenses *tested*, not *safe*.

What matched: *Scope*, out. `apps/desktop/role-bundle/taken.json`, `apps/desktop/src/` and `docs/` are absent from `git diff --stat origin/release/v0.5.0...HEAD`, executed. The frame's `## Removes` "nothing" matches the diff: the one removed line is the case's example number, which the frame names.

What matched: the re-wrap `e9b85f15` changed no word. `git diff --word-diff eda2ca00 e9b85f15 -- apps/` printed no removed or added word, executed. So the `gaps.md` row that leaves `test:app` after the re-wrap to the broad gate, and the matching *Judgments of the run* row, state the tree.

What matched: the records a later step acts on. `routing.md`'s `Branch` row names the branch under review. *Phases* row 1's Status `eda2ca00` is the phase's commit. `changelog.md` states what rule 22 and the three citations say, apart from what findings 1 and 2 would change, and the clause it names for `skills/verify/SKILL.md` holds either way. The *Overlap with the release* row for #869 reads as dated, and was not re-read against #869's branch.

What matched: the new case against its group. `apps/desktop/test/role-bundle-shared-skills.test.ts` holds no earlier case on rule 22 or on the three citations. The new case reads rule 22 as the rule 19 case reads rule 19, so it covers what its group did not. Read.

The doc comment of the new `paragraph` helper (`apps/desktop/test/role-bundle-shared-skills.test.ts:58`) says the paragraph runs "up to the next bold lead". The code stops at the next `**` of any kind. The crafter's paragraph holds no inner bold, so the case reads it whole. A comment of a case is read only by whoever next edits it, so this is no finding.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, exit 0. It named no file, so no one-subject line is owed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Rule 22 followed on a real login: a crafter of the daemon or a pane's session shows a case red by its ways without the stash | `gaps.md` `## Not verified`, row 2 | the owner (a person) |
| The desktop suite beyond `test/role-bundle-shared-skills.test.ts`, the typecheck, and `test:app` at the target; the suite stays `unverified`, as contract rule 2 gives the broad gate to the orchestrator | `apps/desktop` | the orchestrator, by its broad gate |
| How Claude Code's own sandbox in a pane treats a write to `refs/stash` replaced by a rename (G2 leaves it unrun) | `frame/design.md` G2 | nobody owes it: the frame's decision stands on the apply's write into the worktree |

## Probes

| Command | Result |
|---|---|
| `sh <scratchpad>/<work-item-id>/round-1/test_tmp_clone_deps.sh <worktree> <scratchpad>/<work-item-id>/round-1 788d64d4` | The clone and the detached checkout at `788d64d4` exited 0. `node_modules` was absent at the clone's top and in its `apps/desktop`. `require.resolve` of `vitest` and of `electron` from the clone's `apps/desktop` exited 1; from the worktree's `apps/desktop` both exited 0. Worktree count 6 and stash lines 0 in the worktree, before and after. |
| `heavy.sh <worktree>/apps/desktop node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts` | exit 0; 1 file passed, 10 cases passed |
| `git diff --word-diff eda2ca00 e9b85f15 -- apps/` filtered for removed or added words | no line printed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; no file named |
| `git grep -n -i -E 'revert\|...\|<base>' -- apps/desktop/role-bundle` (the whole pattern on finding 2's `evidence:` line) | the lines finding 2 accounts for |
