# Review round 2: 1795924378-the-daemon-runs-design-and-implementation-before-review

```iadd
target: 883ebeee, fixes 875bd7c2..883ebeee
```

This is the verifying round after the fix pass over round 1. Its target is the fix pass's diff, `875bd7c2..883ebeee`, read in a clone made for the round at `883ebeee`. The code at `883ebeee` is the code at `d73291ea`: `c3546f92`, `dfb9f7ff` and `883ebeee` change the work item's records alone. The base is `origin/release/v0.3.0` as the merge `a1425715` took it in. The release has moved since, and this round reads nothing of that move.

The owner directed the scope. The round answers each of round 1's seven findings at the target, shows each fix's case red with that fix's source reverted, and runs round 1's probes for findings 1 and 3 again. It reviews the fix pass's own code for the defects it brings: the restart after "Mark taken", the wait on the setup command, the failed stage's own commit, the read of every commit, and the limits the fix pass wrote into `gaps.md`. It reads the frame's folded sentences against the target. It reviews nothing round 1 confirmed that the fix pass left alone, and raises nothing on the wording of a record no later step acts on.

Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` at the target. The work item holds no `pr.<lang>.md`, since the commit language is English. The fix pass changed no phase record, so `trail/phases/` was not opened again. Round 1's coordinates were carried, not searched again: `Daemon#commitOwed`, `#mergeRead`, `#whyNoChain`, `#handOver`, `#startSetup`, `#runStage` and `worktrees.ts#ignoredSent`. Every verdict below was reached again at the target.

## Findings

### 1. The pull request stage pushes an ignored file that a merge commit adds, or that a commit turns from a link into a file

```iadd
severity: must
location: `apps/desktop/src/daemon/worktrees.ts:1602-1616`, `apps/desktop/test/chain-pull-request.test.ts:395-407`, `apps/desktop/test/worktrees.test.ts`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in the clone's `apps/desktop`, probe (a); executed `git grep -n -F "adds or changes" -- apps/desktop/src agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review docs`; read `apps/desktop/src/daemon/worktrees.ts:1614-1628`, `apps/desktop/src/daemon/daemon.ts:6193`
regression: round-1#1
```

Why it matters: the unit is `worktrees.ts#ignoredSent`, which the fix `5cf4bee6` rewrote. *Scope* item 12 says the stage pushes nothing where a commit of the branch adds or changes an ignored path. The fix replaced the branch's net diff (`--diff-filter=d`, from the merge base) with `git log --diff-filter=AM` over `from..to`. Two kinds of commit the net diff caught are no longer read: a merge commit, whose paths `git log` prints none of by default, and a change of a path's type, which `AM` leaves out.

Probe (a) built five branches and called `ignoredSent(r, "main", "work")` at the target.

- A `.env` added with `--force` while resolving a merge, carried by the merge commit alone: `ignoredSent` gave `[]`. The net diff it replaced named `.env`.
- A base that tracks `.env` as a link to `.env.example`, and a branch commit that makes it a file holding `SECRET=1`: `ignoredSent` gave `[]`. The net diff named `.env`.
- Round 1's branch, which adds `.env` and then untracks it: `[".env"]`, as finding 1 asked.

A branch takes a merge whenever it merges its base, and a crafter that resolves a conflict commits the merge itself. So the first case is a commit of the branch the frame's sentence covers.

No case holds an ignored path that the head commit itself adds. The case at `chain-pull-request.test.ts:395` now adds `.env` one commit before the head, so the mutant `${to}~1` reads the same commits and survives, as the close says. Probe (a) gave `["a.txt"]` for `main..work~1` on a branch whose head commit adds `.env`, so a case with the add at the head kills it.

The read below takes `--cc` for merges. It names a path a merge's result holds that none of its parents held, and no path the merge only took from a parent. Probe (a)'s fifth branch merges a base that tracks and changes an ignored `.env`; the read named only `a.txt`, the branch's own file. With `--diff-filter=d`, the same read named `.env` for the merge and for the type change.

The search for the fact's statements printed `frame/design.md:77` and `worktrees.ts:1603`, and `changelog.md:18` states it as "Where a commit of the branch carries a path". Each says "a commit of the branch", which the fix makes true; only the docstring names the read. A search on these words is a sample.

```ts
// apps/desktop/src/daemon/worktrees.ts:1602-1616
/**
 * The paths that a commit of `from..to` adds, changes or changes the type of,
 * each once, which the repository's ignore rules ignore, as
 * `git check-ignore --no-index --stdin` names them, whether or not a
 * commit tracks them: a file committed with `git add --force`, such as a
 * `.env`, that a push would send, though a later commit of the branch
 * removes it. A merge commit's own paths are read as `--cc` gives them: a
 * path its result holds that none of its parents held, such as a file added
 * while resolving it, and no path it only took from a parent. A path a
 * commit only removes sends nothing, and is none. The rules are the
 * worktree's as they stand, so a branch that also removes the rule that
 * ignores a path sends that path. It throws git's words where either names
 * no commit, and where `git check-ignore` fails other than by naming no path.
 */
export async function ignoredSent(worktree: string, from: string, to: string): Promise<string[]> {
  // With an empty format and -z, git separates every path by NUL; nulPaths drops the empty entries, and a path two commits touch is asked once.
  const paths = nulPaths(await git(worktree, ["log", "--format=", "--name-only", "--no-renames", "--diff-filter=d", "--cc", "-z", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES));
```

Precondition: `from` and `to` name commits of the worktree's repository. `--cc` changes nothing for a commit with one parent.

`test/worktrees.test.ts`, a `process` file, gains three calls of `ignoredSent`: a branch whose head commit adds `.env` with `--force`, a merge commit that adds it while resolving, and a link made a file. Each is shown red against the read at the target, and the first against the `${to}~1` mutant.

```iadd
verdict: fixed 3f114571
answer: As the paste-ready read: `ignoredSent` reads `git log --format= --name-only --no-renames --diff-filter=d --cc -z` over `from..to`, so it reads a merge commit's own paths as `--cc` gives them and a change of a path's type, and the docstring says so. `test/worktrees.test.ts` gains a group of four cases: a head commit that adds `.env` with `--force`, a merge commit that adds it while resolving, a link made a file, and a merge of a base that tracks `.env`, which names nothing. Executed: the merge case and the link case failed against the read at the target, each with `[]` for `[".env"]`. The head case passes at the target, since that read already reads every commit; `agentic mutate` showed it red against `${to}~1`. It also showed the merge case red without `--cc`, the link case red with `--diff-filter=AM`, and the base-merge case red with `-m` in place of `--cc`. The evidence line's search, run again after the fix, prints `frame/design.md:77`, whose "adds or changes" is the framer's line; the hand-back gives the orchestrator the sentence to fold. It also prints lines of `trail/rounds/round-1.md` and of this record, which are records of their rounds and stand. `changelog.md:18` says "a commit of the branch carries", which the fix makes true, and stands. Executed after the fix: `test/worktrees.test.ts` 133 cases passed, `test/chain-pull-request.test.ts` 27.
```

### 2. Owlery merges at the old head while the commit of the person's "Mark taken" is still being made

```iadd
severity: must
location: `apps/desktop/src/daemon/daemon.ts:6765-6777`, `apps/desktop/src/daemon/daemon.ts:6803-6818`, `apps/desktop/test/chain-pull-request.test.ts:515-519`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in the clone's `apps/desktop`, probe (b); read `apps/desktop/src/daemon/daemon.ts:3979-4001`, `apps/desktop/src/daemon/daemon.ts:4614-4652`, `apps/desktop/src/daemon/daemon.ts:6765-6818`, `apps/desktop/src/daemon/daemon.ts:412`
```

Why it matters: *Scope* item 10, as the orchestrator folded it, says the commit of a step marked taken owes the inspection again. It says the inspection and the pull request stage then run again "before the merge". The changelog says the merge follows "at the head they pushed". The owner's direction for this round names a merge before the new inspection as one that must not happen.

"Mark taken" writes the record of decisions and reads it into the daemon's state at once (`personWrote`, `daemon.ts:3995-3997`). The commit follows in the worktree's turn (`tryWord`). `unreadOf` counts the steps left "as the daemon last read the record in the worktree" (`daemon.ts:6811-6818`), so from the write on it counts no step left. Until the commit lands, the branch's head is still the head the pull request carries, and the inspection is cleared there. `mergeOwed` then owes the merge at the old head, whose committed record still holds the step `left` and whose inspection is the one before the mark.

Probe (b) ran the case of `chain-pull-request.test.ts:491` without the draft it adds at `:515-519`, with a repository `pre-commit` hook that sleeps three seconds. Owlery called `gh pr merge … --match-head-commit 7a165258` 122 ms after the mark. The head was still `7a165258`, and the "took step" commit landed after it. A hook that fails holds the window open for good: the word is tried again at most an hour apart (`WORD_RETRY_MAX_MS`, `daemon.ts:412`), and every read of the watch meanwhile merges.

The case the fix pass wrote hides this. Its comment at `:515` reads "A draft holds the merge while the mark is committed, so no read merges at the head before that commit". A person's pull request is no draft, so the case passes on a hold the real flow lacks. Close 2 holds for the merge it asked for, and this defect lies in `mergeRead` and `unreadOf`, which phase 5 built and the fix pass left as they were.

```ts
// apps/desktop/src/daemon/daemon.ts, mergeRead (:6772-6777)
const chosen = item.route?.destination === "merge";
const [inspection, facts, chosenBase, committed] = await Promise.all([this.inspectionOf(item, head), repositoryFacts(cli).catch(() => null), chosen ? pushTarget(item.worktree, item.baseBranch).then(({ base }) => base) : null, fileAt(item.worktree, head, join(relative(item.worktree, directory), RECORD_FILE))]);
// A step stands left where the worktree's record or the record at the head holds it: one the person marked taken that no commit holds yet still holds the merge, since its commit owes the inspection again (`chain.ts#stepOwed`).
const unread = this.unreadOf(item.id);
const steps = Math.max(unread.steps, readDecisionRecord(committed ?? "").steps.filter((step) => step.state === "left").length);
owed = mergeOwed({ merge: rows.merge, destination: rows.destination, chosen, chosenBase, pullRequest: viewed, head, inspection, personMerges: this.personMergesOf(repository.folder), facts, unread: { heavy: unread.heavy, steps } });
```

Precondition: `head` is `branchHead(repository.folder, item.branch)`, a commit the worktree's object store holds. A record at the head that `readDecisionRecord` refuses throws inside the existing `try`, which logs it and merges nothing. The docstrings of `mergeRead` and `unreadOf` say that the steps are read in the worktree and at the head. The case at `chain-pull-request.test.ts:491` loses the draft and the `list` answer at `:515-519` and still expects the merge at the pushed head alone. Probe (b) shows it red against the target.

```iadd
verdict: fixed 5820b679
location: `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`
answer: Written in my own words, since the paste-ready read fails against the case the finding names. That case writes the step uncommitted, so the record at the head holds no step, and the larger of the two counts is still 0. `mergeRead` now reads the record at the head beside the inspection. Beside `unreadOf`'s steps it counts as left each step that the worktree's record holds `taken` and the record at the head does not (`decision-record.ts#owedWords`, its `taken`): a mark whose commit is still owed, whether the head holds the step `left` or not at all. The docstring says so; `unreadOf`'s still describes what `unreadOf` reads. The case at `chain-pull-request.test.ts:491` loses the draft and the `list` answer. It holds the "took step" commit open with `test/chain-run.ts#heldGit`, which holds `git commit` under that subject as a slow pre-commit hook holds it. It then asserts that two reads of the pull request after the mark leave the head at the pushed head, the hold at `heavyUnreadSays`, and no merge. Once the commit goes, the chain runs the inspection and the pull request stage and merges at the new head. Executed: red against the target at `:524`, where `gh pr merge … --squash --match-head-commit <the pushed head>` was called; `agentic mutate` of `steps: unread.steps + marked` to `steps: unread.steps` red at `:524`. `changelog.md` adds "Until that commit is made, the step still holds the merge." While that commit is held, the line's mark already counts no step, since the view reads the worktree's record, and the pull request's hold still says "taken its steps"; the hand-back names it. Executed after the fix: `test/chain-pull-request.test.ts` 27 cases passed.
```

### 3. A setup command that never ends holds a hand-over's chain with no end, under a sentence that names a pane the person never opened

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5366-5370`, `apps/desktop/src/daemon/daemon.ts:5075-5079`, `apps/desktop/src/daemon/chain.ts:2002-2004`, `apps/desktop/test/chain-handover.test.ts:525-571`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md:10`
evidence: executed `git grep -n -F 'setup?.state === "running"' -- apps/desktop/src` and `git grep -n -i 'setup.*\(timeout\|_MS\)' -- apps/desktop/src`; read `apps/desktop/src/daemon/hooks.ts:223-224`, `apps/desktop/src/daemon/worktree-setup.ts:361-376`, `apps/desktop/src/daemon/daemon.ts:3517-3529`, `apps/desktop/src/daemon/repositories.ts:246-249`
regression: round-1#4
```

Why it matters: the unit is `runChain`'s wait before a stage and `sessionsIdle`, which `6c63e3a7` made read `WorktreeSetup.state`. *Scope* item 6, as folded, says the chain keeps running while the setup command runs and starts the stage once it ends. The fix made the wait read the setup, and the defect comes from that read having no end but the command's own. The issue's *Done when* says a stage that cannot go on stops its one work item's chain, with the reason on its line and a notification.

The setup runs as `$SHELL -l -i -c <command>` in a pseudo-terminal (`hooks.ts:223-224`). It ends only when the command exits or its pane is closed (`setupExited`). A command that waits for input, or one that keeps running, such as a watcher, never ends. The searches printed the two reads the fix added and the start's read at `:3494`, and no bound on the wait. So a hand-over in such a repository stays `running` with no stage and no notification for as long as the person is away.

Its line then reads `paneWorksSays`, "The chain waits for the work item's pane to finish before the next stage.". A person who handed the issue over opened no pane, so the line does not say which pane holds the work or that closing it lets the chain go on. A daemon's restart does not strand the wait: the store reads a running setup as failed (`repositories.ts:246-249`).

```ts
// apps/desktop/src/daemon/chain.ts, beside paneWorksSays (:2002):
/** What a chain says while its worktree's setup command runs in its shell pane, naming the command, so a person who handed the work over and opened no pane knows which pane holds it and that ending it lets the chain go on. */
export function setupRunsSays(command: string): string {   // NAME NOT IN TREE — the new sentence
  return `The chain waits for the worktree's setup command to end before the next stage: ${command}. Close its pane to go on without it.`;
}

// apps/desktop/src/daemon/daemon.ts, runChain (:5366-5370):
const setup = this.store.workItem(workItemId)?.item.setup;
const settingUp = setup?.state === "running";
if (this.works(workItemId) || settingUp) {
  const says = !this.works(workItemId) && settingUp && setup.command !== null ? setupRunsSays(setup.command) : paneWorksSays();
  const chain = this.store.workItem(workItemId)?.item.chain;
  if (chain && chain.says !== says) this.chainSet(workItemId, { ...chain, says });
  await this.sessionsIdle(workItemId);
```

Precondition: none beyond the store's; a setup that runs names its command, since `beginSetup` returns `running` only with one (`worktree-setup.ts:375`). The case at `chain-handover.test.ts:525` expects `setupRunsSays` with its command in place of `paneWorksSays`, and is shown red against the target. The changelog's bullet at `:10` quotes the new sentence for the setup. *The words* of `frame/design.md` gains its row, which is the orchestrator's fold. Whether the wait also takes a bound that stops the chain with a notification is the framer's to weigh against *Done when*; the sentence alone makes the wait one the person can end.

```iadd
verdict: fixed 58a97daa
location: `apps/desktop/test/chain.test.ts`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/gaps.md`
answer: By the orchestrator's ruling on the wait: it takes no bound. A setup command that never ends keeps the chain waiting, and the person ends the wait by ending the command. Written in my own words, since the paste-ready `setupRunsSays` is a name the frame holds nowhere (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*): `052c79dc` built it, and `58a97daa` moved its sentence into `chain.ts#paneWorksSays`, which *Scope* item 6 names, as an optional parameter. Given the setup command, it says "The chain waits for the worktree's setup command to end, for as long as it runs, before the next stage; end the command to go on: <command>", which names the command and no pane. `runChain` gives it the command where the setup runs and no session works, and the pane's sentence otherwise; its docstring says the wait has no bound. `changelog.md:10` quotes the new sentence and says the wait has no limit. `gaps.md` *Not done* states the limit. The case at `chain-handover.test.ts:525` expects `paneWorksSays(command)`. Executed: red against the target at `:538`, where the chain said the pane's sentence. `chain.test.ts` pins both sentences. `agentic mutate`: the line's choice made `paneWorksSays()` red at `chain-handover.test.ts:538`; the setup sentence cut to "to end before the next stage: <command>" red at `chain.test.ts:1913`; `paneWorksSays(setup?.command ?? null)`, which names the setup while a session works too, survived, since no case holds a session that works while the setup runs. The precedence between the two is no promise of the frame or of this finding. *The words* row is the orchestrator's fold, and the hand-back carries it. Executed after `58a97daa`: `test/chain-handover.test.ts` 32 cases and `test/chain.test.ts` 209 passed. `613f1c23` adds the case at `chain-handover.test.ts:547`, where a session works while the setup also runs and the line reads `paneWorksSays()`; `agentic mutate` showed it red at `:569` under `paneWorksSays(setup?.command ?? null)`, which then gave the setup's sentence, and the file passed whole with 33 cases.
```

### 4. Two rows of `gaps.md` *Not verified* left the memo without the word `closed`

```iadd
severity: should
location: `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/gaps.md`
evidence: executed `git diff 875bd7c2..883ebeee -- agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/gaps.md`
```

Why it matters: `skills/implement/SKILL.md` *4. The closing memo* says an item is closed by marking it, never by deleting it, and that no check sees a deleted row: only this read does. The diff removes two rows that round 1 answered: the Phase 5 row on `ignoredSent` and a removed path, and the Phase 5 row on the delegated merge after "Mark taken". The close of finding 2 says so ("`gaps.md` loses the two Phase 5 rows left to this round"). With the rows gone, the settle and the inspector read no trace that round 1 answered them.

```markdown
| closed Phase 5: `worktrees.ts#ignoredSent` reads no path the branch removes (`--diff-filter=d`), so a branch that deletes a committed ignored file is pushed; no case removes such a path | review round 1, which found no defect: a removal sends no content the base does not hold (`trail/rounds/round-1.md`, its confirmations) |
| closed Phase 5: a delegated merge that waits for a step whose "Mark taken" the daemon commits: the commit moves the branch's head past the pull request's, which then holds the merge until the next push; `test/chain-pull-request.test.ts` takes the step before that commit is made, and no case reads the merge after it | review round 1, finding 2, fixed 5eb404a1 |
```

The two rows go back into `## Not verified` where they stood, before the rows of the fix pass of round 1.

```iadd
verdict: fixed 199269cf
answer: As the paste-ready fix: the two rows stand again in `## Not verified`, each opening with `closed`, after the Phase 5 row of the real orchestrator's answers and before the Phase 6 rows. Read: `trail/rounds/round-1.md:246`, among its confirmations, holds the first row's grounds, that a removal sends no content the base does not hold. Executed: `agentic unverified` over `gaps.md` exited 0. The same commit adds the two rows of what this fix pass left to the broad gate.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `ignoredSent` reads each commit of `from..to` (`worktrees.ts:1616`), and the stage refuses a `.env` one commit adds and a later commit untracks. Executed: with `5cf4bee6`'s source reverted, the case at `chain-pull-request.test.ts:395` failed at `:406`, where the stage pushed and rested; at the target it passes, and probe (a) gave `[".env"]` for round 1's branch. Finding 1 above is a regression in the same unit.

```iadd
confirms: round-1#2
```
What holds: a commit that holds a step taken, for a work item whose merge the person chose, starts a chain that rests at the end of its route again (`daemon.ts:4638`), so the inspection and the pull request stage run and the merge follows the push. Executed: with `5eb404a1`'s source reverted, the case failed at `chain-pull-request.test.ts:524`, the wait for the chain to run again, with the inspection lapsed at the "took step" commit. Read, for the limits `gaps.md` *Not done* names: a mark while the chain runs is held (`daemon.ts:4627-4630`, `:4710-4715`). The next stage's commit carries it, or it is committed after the run, whose rest at the end of the route the resume then starts. A mark while the chain is stopped waits for the person's start. Each resume runs one inspector session, and a mark made during the run rides with that run. No loop follows: a run commits no word of the person's, so `taken` is empty at its end. The merge before that commit is finding 2.

```iadd
confirms: round-1#3
```
What holds: `whyNoChain` lets through a fix pass cut with `DAEMON_ENDED` (`daemon.ts:5154`), and `fixPassStage` hands the next fix pass every uncommitted path but the record of decisions as its draft (`stage-records.ts:995-1000`). Executed: round 1's probe, run again at the target, read `state=rested` with the stages `frame,build,round,judgment,fix-pass,fix-pass,round,gate,inspection`. The next crafter's prompt named `src/part-1.ts` as "a draft no party has read". With `3f22590a`'s source reverted, the case at `chain-handover.test.ts:849` failed at `:875`, where the chain stopped.

```iadd
confirms: round-1#4
```
What holds: no stage starts while the setup command runs, and the frame follows its end. Executed: with `6c63e3a7`'s source reverted, the case at `chain-handover.test.ts:525` failed at `:538`, where the frame ran beside the setup. Finding 3 above is a regression in the same unit.

```iadd
confirms: round-1#5
```
What holds: a failed stage's edit of an ignored `.env` is recorded once, in a commit of its own (`daemon.ts:5600-5635`). Executed: with `d555e8b8`'s source reverted, the case at `chain-handover.test.ts:457` failed at `:469`, where the newest commit stayed the frame's. Read, for what the owner asked weighed. The commit is made only where the stage failed and its own commit did not take the decision in (`marked`). It holds `decisions.md` and `trail/refusals.md` alone (`stage-records.ts:242-259`), so a failed build's draft stays uncommitted for the next build. `phaseCommits` reads it as Owlery's through `isRecordSubject` (`chain.ts:175`). It is a commit of records alone, so it lapses no broad gate, and the chain stops after it with `StageStopped`. A start after it reads hashes that already hold the edit, so no second commit follows and nothing loops. Where the stage's own commit took the decision in and then failed, the decision stands written in `decisions.md` (`stage-records.ts:238-240`), and the next commit of the record carries it.

```iadd
confirms: round-1#6
```
What holds: `standingOf` reads the orchestrator's yes on convergence from the record (`chain.ts:1070-1073`), and `gateBefore` counts it as an answer (`chain.ts:894`). Executed: with `d73291ea`'s source reverted, the case at `chain-handover.test.ts:881` failed at `:917`, where a second judgment of convergence ran; `test/chain.test.ts` passes at the target, 208 cases.

```iadd
confirms: round-1#7
```
What holds: the four `to` lines at `frame/design.md:212`, `:217`, `:252` and `:257` link to *Code runs the order, the orchestrator judges* and its Korean edition, and state the rule on heavy decisions nowhere else. Executed: `chain_check.py --baseline origin/release/v0.3.0 --worktree` printed no notice of a `to` that repeats a passage. The headings stand at `docs/architecture.md:307` and `docs/architecture.ko.md:307`. Each of the four `from` lines stands once in `docs/` (`git grep -c -F`). Read against the target: past the batch no question stops a work item, since `RULING_BLOCK`'s reader refuses `park`. The stops the owner kept under Q3 are stated in the section the lines link to.

What matched: the frame's folded sentences against the target. *Scope* item 6 (the setup's wait), item 7 (`Standing.converged`) and item 8's last sentence (a cut fix pass's draft) state what the code does. Item 10's "before the merge" and item 12's first sentence do not, at the coordinates of findings 2 and 1; each fix there makes the sentence true and changes no record. Read, with the red runs above.

What matched: the fix pass's runs. Executed at the target: `test/chain-handover.test.ts` 32 cases, `test/chain-pull-request.test.ts` 27 cases and `test/chain.test.ts` 208 cases passed, each file alone.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the typecheck and the whole suite; the suite stands `unverified` (contract rule 2) | `node scripts/gate.mjs` | the orchestrator's broad run |
| The 59 test files `tests-reading.mjs` lists for the four source files the fix pass changed, but the three this round ran | `gaps.md` *Not verified*, the fix pass's row | the orchestrator's broad run |
| Whether the daemon stores a cut stage's hashes so its edit of `.env` is marked | `gaps.md` *Not done* | the owner, through the orchestrator's report |
| A real hand-over ended by `kill -9`, which answers `frame/questions.md` Q4 and Q5 | `frame/design.md` *User scenarios* row 15 | the orchestrator's run |

## Probes

| Command | Result |
|---|---|
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in the clone's `apps/desktop`, probe (a) | `ignoredSent` gave `[".env"]` for an add then an untrack and for an add at the head; `[]` for a merge commit that adds `.env` and for a link made a file, where the old net diff gave `.env`; `main..work~1` read `a.txt` alone; the `--diff-filter=d --cc` read gave `.env` for the merge and the type change, and `a.txt` alone for a merge of a base that changes a tracked ignored `.env` |
| the same run, probe (b) | With a `pre-commit` hook that sleeps 3 s and no draft, `gh pr merge … --match-head-commit 7a165258` was called 122 ms after "Mark taken", at the head before the "took step" commit, which landed after it |
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_cut_fix_pass.test.ts`, round 1's probe run again | `state=rested`, stages `frame,build,round,judgment,fix-pass,fix-pass,round,gate,inspection`, the next crafter's prompt named `src/part-1.ts` as a draft |
| `git apply -R` of each fix commit's `apps/desktop/src` diff, then the case named, `-t`, alone | `5cf4bee6`: failed at `chain-pull-request.test.ts:406`; `5eb404a1`: failed at `:524`; `3f22590a`: failed at `chain-handover.test.ts:875`; `6c63e3a7`: failed at `:538`; `d555e8b8`: failed at `:469`; `d73291ea`: failed at `:917` |
| `sh heavy.sh node scripts/test-in-electron.mjs test/<file>.test.ts` for `chain-handover`, `chain-pull-request` and `chain` at the target | exit 0: 32, 27 and 208 cases passed |
