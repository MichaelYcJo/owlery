# Review round 2: 1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares

```iadd
target: 5571744a, fixes e5328d9b..5571744a
```

This is the verifying round after round 1's fix pass. Its range runs from round 1's record (`e5328d9b`) to the commit that closed round 1's findings (`5571744a`): the fold `0bf952d3`, the fixes `da53112b` and `08ae8aac`, and the close. The range holds no merge of the base (`git log --merges e5328d9b..5571744a` printed nothing, executed). The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/rounds/round-1.md` whole at the target, the issue's body and comment, and the diff of the range. The work item declares no `agentory/parity.json`, and `agentory/config.json` holds no `File length` key.

Carried from earlier records rather than re-established: G1 to G3, the framer's probes of the stash and of a removed worktree folder; G13's two probes, the restore of the whole tree through an index file of the scratch folder and through the worktree's own index, which this round did not run again; G14's clone probe, which round 1 ran. Re-derived here: the restore of named paths, one the change added, one it removed and one it changed (Probes), and what the run inherits from the variable the restore uses (finding 1).

## Findings

### 1. Rule 22's second way says "With that variable set" and does not say the run goes without it, so an exported `GIT_INDEX_FILE` sends every git command of the run to the scratch index, and an unexported one leaves the restore on the worktree's own index

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:296-307`, `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/frame/design.md:55`, `apps/desktop/test/role-bundle-shared-skills.test.ts:194-195`
evidence: executed `sh test_tmp_second_way.sh <scratch>/p1` and `sh test_tmp_unexported.sh <scratch>/p2` (see Probes); read `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:299-303`, `apps/desktop/scripts/test-in-electron.mjs:57-78`, `apps/desktop/role-bundle/agents/crafter.md:258-264`
regression: round-1#1
```

Why it matters: the unit is the second way of rule 22, which `da53112b` added. Row S1 of `frame/design.md` gives its wording, "with that variable set, `git -C <worktree> restore --source=<commit> --staged --worktree -- <paths>` sets the paths ... the run follows", and the fix built rule 22's paragraph from it word for word, so the defect came in with the fold's sentence and the fix carried it into the shipped text. The rule shows the variable once, as a prefix of `read-tree`, then says "With that variable set" for the restore and "The run follows" (`apps/desktop/role-bundle/skills/agent-contract/SKILL.md:300-303`). It does not say how the variable is set or that the run goes without it. The sentence has three readings, and two of them break.

A reader who exports the variable, in one shell command that holds the restore, the run and the way back, runs the suite under it. `suiteEnvironment` starts vitest with `...env` (`apps/desktop/scripts/test-in-electron.mjs:69`), so every case that builds a world with git inherits the index file. The probe exported `GIT_INDEX_FILE` holding another repository's tree and committed in a second repository: `git add` exited 0 and wrote the case's file into the scratch index, and `git commit` exited 1 with `error: invalid object ... for 'm.txt'` and `Error building trees`. A run at the base under that variable fails for a reason that is not the case. `agents/crafter.md:258-264` sends the run of a `new?` file to the base so that the crafter can tell a regression from a failure the base already had. A crafter that reads a failure at the base as `failing on base too` names a regression as "a follow-up to name, not a defect to chase". Rule 15 has the failing line read for a new case's red run, which narrows the harm there; the crafter's paragraph asks for no such reading.

A reader who sets the variable as a shell assignment that is not exported, then runs the restore as its own command, writes the worktree's own index. The probe did that: no scratch index file was made, and after the restore to the older commit `git diff --cached` printed `M m.txt` and `D new.txt`. The way back then cleaned it, and the status printed nothing, so the check that closes the way does not tell the reader. A session that stops between the two restores in that reading leaves the older tree staged, which is the hazard of the rejected row *The same restore through the worktree's own index* of `frame/plan.md` *Alternatives considered*.

The statements of the fact are rule 22's second paragraph and row S1 of `frame/design.md`. The search `git grep -n -F 'With that' -- apps/desktop/role-bundle` and `git grep -n -F 'with that variable set' -- agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares` printed those two lines (executed), and it is a sample under contract rule 12. `changelog.md` line 5 names `GIT_INDEX_FILE` and the restore with no claim of how the variable is set, so it needs no change. The fix changes the sentence an agent acts on, so the case pins the new words (contract rule 14). The snippet keeps every string the case pins now.

```markdown
Second, in your own worktree, for a run that needs a file the change added or
removed, or the whole tree of that commit, such as a run of a file at the base.
Once `git -C <worktree> status --porcelain=v1 --untracked-files=all` prints
nothing, an index file in your scratch folder takes the head's tree:
`GIT_INDEX_FILE=<scratch>/<file> git -C <worktree> read-tree HEAD`. Then
`GIT_INDEX_FILE=<scratch>/<file> git -C <worktree> restore --source=<commit> --staged --worktree -- <paths>`
sets the paths the run needs, or `:/` for the whole tree, to that commit. The
run follows, without the variable. The same restore with `--source=HEAD`, the
variable written before it again, sets them back, and the status prints
nothing again. Write the variable before each of these git commands and
never export it: a run that carries it sends every git command of the run, in
any repository, to that index file, and an assignment that is not exported
leaves the restore on the worktree's own index. The restores write no file of
the repository's git folder, and the worktree's own index keeps the head's
tree throughout. The files git ignores, the installed dependencies among
them, stay where the run reads them.
```

In row S1 of `frame/design.md`, the clause "with that variable set, `git -C <worktree> restore --source=<commit> --staged --worktree -- <paths>` sets the paths the run needs, or `:/` for the whole tree, to that commit; the run follows;" becomes:

```markdown
with the same variable written before it, `git -C <worktree> restore --source=<commit> --staged --worktree -- <paths>` sets the paths the run needs, or `:/` for the whole tree, to that commit; the run follows without the variable, which stands before each of these git commands and is never exported, since a run that carries it sends every git command of the run to that index file;
```

In `apps/desktop/test/role-bundle-shared-skills.test.ts`, the list of the second way's strings gains the new words:

```ts
    for (const said of ["`GIT_INDEX_FILE=<scratch>/<file> git -C <worktree> read-tree HEAD`", "`git -C <worktree> status --porcelain=v1 --untracked-files=all` prints nothing", "--source=<commit> --staged --worktree", "--source=HEAD", "the worktree's own index keeps the head's tree throughout", "the installed dependencies among them, stay where the run reads them", "The run follows, without the variable.", "never export it"]) expect(rule, said).toContain(said);
```

```iadd
verdict: fixed 0954583f
answer: Read the paste-ready fix against the frame (row S1 and G15 of `frame/design.md`, the fold `92f6cf09`) and the code, and applied it, with the clause "Write the variable before each of the `read-tree`, the restore and the way back, and never export it" naming those commands, as the fold's row S1 words it, in place of "these git commands". The restore now carries the variable in its own command, the run goes "without the variable", the way back writes it again, and the sentence gives both reasons (an exported variable sends every git command of the run to that index file; an assignment that is not exported leaves the restore on the worktree's own index). The comment at `apps/desktop/test/role-bundle-shared-skills.test.ts:192` now names the three ways, and `changelog.md` line 5 says how the variable is set. No unit is added: the fix changes the body of rule 22 and the case. Guards: 4 added to the list of the second way (the new strings "The run follows, without the variable.", "never export it", "Write the variable before each of the `read-tree`, the restore and the way back", "an assignment that is not exported leaves the restore on the worktree's own index"), and 4 run red, each by one replacement of the shipped text and restored from a copy in the scratch folder (`fix-2/orig.md`), each failing on the line that names its guard (executed, `fix-2/red1.out` to `fix-2/red4.out`; the first attempt at guard 1 missed the wrapped line, was not a run, and was redone on the wrapped text). The case passed 10 of 10 with the fix (executed, `fix-2/green.out`). The evidence command `git grep -n -F 'With that' -- apps/desktop/role-bundle` printed nothing after the last fix commit; `git grep -n -F 'with that variable set' -- agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares` prints only this round's record (lines 23, 29, 50 quoting the old clause), which stands as history. The read of the range `git diff --stat 5571744a..HEAD` (7 files: rule 22, the case, `changelog.md` and the fold's frame files and this record) found no sentence of `routing.md` or of the frame that HEAD contradicts; `trail/phases/phase-1.md` still reads "the two ways", true of its commit `eda2ca00`, and stands.
location: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, `apps/desktop/test/role-bundle-shared-skills.test.ts`, `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/changelog.md`
```

### 2. `frame/design.md` *Scope* item 3 says the sentence on a new test cites rule 22, and after round 1's fix that sentence cites rule 15 and a sentence of its own cites rule 22

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/frame/design.md:38`
evidence: read `apps/desktop/role-bundle/skills/verify/SKILL.md:37-45`, `agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares/frame/design.md:38`; executed `git grep -n -F 'pre-change code' -- agentory/threads/1796602703-a-crafter-shows-a-case-red-with-git-stash-every-worktree-shares apps/desktop/role-bundle`
```

Why it matters: *Scope* item 3 reads "`apps/desktop/role-bundle/skills/verify/SKILL.md` *2. Able to fail*: the sentence on a new test observed failing against the pre-change code cites contract rule 22 (row S3)". It says what the work does, so the inspector reads it against HEAD, and step 4 of the inspector's definition withholds the inspection on such a sentence that HEAD contradicts. At the target the sentence on a new test reads "For a new test: it was observed failing against the pre-change code, except that ... is shown red the way contract rule 15 states" (`apps/desktop/role-bundle/skills/verify/SKILL.md:38-41`). Rule 22 is cited in the next sentence, which covers the bug fix's run with the change reverted and the new test's run alike (`apps/desktop/role-bundle/skills/verify/SKILL.md:41-43`). Round 1's finding 2 moved the citation there, and its paste-ready fix said no other statement of the fact needed a change. The fix commit `da53112b` did not touch *Scope* item 3, so the defect stands in a unit no fix commit changed, and the verify skill's own text holds (see Confirmations). So the finding takes neither a `regression:` nor a `reopens:` line.

The search on the clause's words printed *Scope* item 3, the verify skill's own line 39, `trail/phases/phase-1.md` lines 5 and 8, and round 1's record. Line 8 of the phase record places the citation "after pre-change code"; the phase record is an account of the build at `eda2ca00` and round 1's record is history, and no later step acts on either, so neither needs a change. Row S3 sends a party to rule 22 at each step that reaches older code without naming the clause, and holds. The search is a sample under contract rule 12.

```markdown
3. `apps/desktop/role-bundle/skills/verify/SKILL.md` *2. Able to fail*: a sentence of its own cites contract rule 22 for both runs the section asks of older code, the bug fix's run with the change reverted and the new test's run against the pre-change code (row S3).
```

```iadd
verdict: fixed 92f6cf09
answer: The fold settled it in the frame, and HEAD holds what the fold states: *Scope* item 3 of `frame/design.md` now reads that the verify section's two runs against older code reach that code as rule 22 states (row S3), and `apps/desktop/role-bundle/skills/verify/SKILL.md:41-43`, "A run against the code before the change, or with the change reverted, reaches that code as contract rule 22 states.", holds it, citing rule 22 once for both runs. No fix commit of this pass touched that line or the item.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: rule 22 now names a way that reaches the whole tree of another commit in the party's own worktree, with the installed dependencies where the run reads them (`apps/desktop/role-bundle/skills/agent-contract/SKILL.md:296-307`). It states the clone's limit, "A clone holds no file git ignores, so it serves a reading, or a run that needs none of those files" (`:309-312`), and labels a run across a change of what the repository installs `unverified` (`:312-315`). So the crafter's run of a `new?` file at the base (`apps/desktop/role-bundle/agents/crafter.md:262-264`) reaches a way that runs it. The close claimed the fix rewrites rule 22's body and the case and adds no unit; the diff `e5328d9b..5571744a -- apps/` shows the rule's second and third paragraphs, the verify skill's sentence and the case, and nothing else under `apps/`, executed. This round judges the fix an addition and no replaced mechanism: the clone stays, for the uses it serves, so no list of what the replaced code handled is owed. The restore of named paths was re-derived by probe: a changed file, a file the change added and a file it removed each took the older commit's state, the worktree's own index staged nothing, and the way back left the status empty (Probes). Finding 1 of this round stands in the same unit, as its `regression:` line says, and does not undo this close.

```iadd
confirms: round-1#2
```
What holds: `skills/verify/SKILL.md` *2. Able to fail* cites rule 22 once, for "A run against the code before the change, or with the change reverted" (`apps/desktop/role-bundle/skills/verify/SKILL.md:41-43`), which covers the bug fix's run and the new test's run. None of `git restore`, `GIT_INDEX_FILE`, `git clone`, `git stash`, `git worktree add` and `git show` stands in the section, and the case that bars them passed, executed. Read and executed. The frame sentence the fix left false is finding 2.

What holds: row S5 for the second way, which `gaps.md` gives to the round. A session that stops between the two restores leaves the worktree holding the older files while the worktree's own index holds the head's tree, so `git status --porcelain=v1 --untracked-files=all` prints each such file as changed, deleted or untracked. `uncommittedPaths` reads that command (`apps/desktop/src/daemon/commit-reads.ts:135-147`), and `apps/desktop/role-bundle/agents/crafter.md:65-67` has the next stage read each named path as a draft and keep it or undo it. Read, with the probe's empty `git diff --cached` after the restore. That holds only under the reading of the variable the rule means; finding 1 is the other readings.

What holds: the case of *Scope* item 6 passed 10 of 10 at the target, executed. The fix pass claimed "Each new guard was seen red with only its string removed", with 8 mutants. `fix-1/red.out` holds 8 runs, each exit 1 on the line of its guard, over 15 new guards: 9 strings the rule must hold and 2 strings barred from each of the 3 citing texts. The other 7 were not mutated. Each of the 9 strings stands once in rule 22 (counted, executed), so taking it out fails its line, and each barred string fails its line once it is added, by reading. The claim overstates the runs, and the case can fail at each guard. A mutation score licenses *tested*, not *safe*.

What matched: `changelog.md` line 5 states the three ways, the clone's limit and the `unverified` label as rule 22 holds them. `gaps.md` keeps every row of `## Not verified`, reworded in place, and its `test:app` row names the fix pass's changes and the orchestrator. The paragraph under `frame/plan.md` *Phases* says the fix pass rebuilt the three ways in rule 22 and the case, which the diff shows. The new row of `frame/questions.md` points at the chosen row and G13 and G14, which stand. Read.

What matched: a file that git ignores and that the build makes, `apps/desktop/dist`, stays in the worktree through the second way as the dependencies do. A built-app run at the base still reads the base's code, since `apps/desktop/test/app-build.ts` builds `dist/` at the start of every built-app run, and the next run at the head builds it again. Read.

The comment of the case at `apps/desktop/test/role-bundle-shared-skills.test.ts:192` still reads "or the scratch folder" as if the ways were two. A comment of a case is read only by whoever next edits it, so this is no finding. The sentence on a change of what the repository installs stands in the third way's paragraph (`apps/desktop/role-bundle/skills/agent-contract/SKILL.md:312-315`) and speaks of "a run in your worktree", which the first and second ways make. It names its own subject, so a reader of the whole rule takes it right.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, exit 0. It named no file, so no one-subject line is owed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Rule 22 followed on a real login: a crafter of the daemon or a pane's session shows a case red by its ways without the stash | `gaps.md` `## Not verified`, row 2 | the owner (a person) |
| The desktop suite beyond `test/role-bundle-shared-skills.test.ts`, the typecheck, and `test:app` with the built-app files at the target; the suite stays `unverified`, as contract rule 2 gives the broad gate to the orchestrator | `apps/desktop` | the orchestrator, by its runs on the real path and then its broad run, then the inspector's spawn |

## Probes

| Command | Result |
|---|---|
| `sh <scratchpad>/<work-item-id>/round-2/test_tmp_second_way.sh <scratchpad>/<work-item-id>/round-2/p1` | Part (a), named paths with the variable before each git command: `read-tree` and both restores exited 0; after the restore to the older commit the changed file held its old text, the added file was gone and the removed file stood; the own index staged nothing; after the way back the status printed nothing. Part (b), the variable exported, in a second repository: `git add` exited 0, `git commit` exited 1 with `error: invalid object ... for 'm.txt'` and `Error building trees`; the second repository's status printed `A  case.txt AD m.txt AD new.txt` with the variable and `?? case.txt` without it; the scratch index then held `case.txt` beside the first repository's entries. |
| `sh <scratchpad>/<work-item-id>/round-2/test_tmp_unexported.sh <scratchpad>/<work-item-id>/round-2/p2` | The variable as an unexported shell assignment: `read-tree` exited 0 and made no scratch index file; the restore exited 0 and the own index staged `M m.txt` and `D new.txt`; after the way back the status printed nothing. |
| `heavy.sh <worktree>/apps/desktop node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts` | exit 0; 1 file passed, 10 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; no file named |
| `git log --merges e5328d9b..5571744a` | no line printed |
