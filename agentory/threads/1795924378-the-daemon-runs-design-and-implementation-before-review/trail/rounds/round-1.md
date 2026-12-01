# Review round 1: 1795924378-the-daemon-runs-design-and-implementation-before-review

```iadd
target: 875bd7c2 against origin/release/v0.3.0
```

This round reviewed the branch at `875bd7c2` against `origin/release/v0.3.0` at `0c559d50`, which the merge `a1425715` took in with no conflict. It is the first round, so no fact was carried from an earlier one. Every coordinate below was opened at the target, in a clone made for the round. Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-5.txt`, `gaps.md`, `changelog.md` and `pr.md` whole; the work item holds no `pr.<lang>.md`, since the commit language is English. The phase records were read for their departures and their rows left to this round.

The owner directed the scope of this round. It checks that each *Scope* item and the issue's *Done when* are kept by the code and held by a case that can fail, and probes the defects the frame did not foresee. Those are a chain that stops, loops or runs a stage twice across a hand-off; a restart mid-chain; a stage that fails or asks; the person's word or a route change meeting the new stages; two work items of one request; and the load on the machine. It does not compare the code with the frame's sentences line by line. It raises nothing on the wording of a record that no later step acts on.

## Findings

### 1. A secret one commit of the branch adds and a later commit removes is pushed

```iadd
severity: must
location: `apps/desktop/src/daemon/worktrees.ts:1602-1623`, `apps/desktop/src/daemon/daemon.ts:6125`, `apps/desktop/test/chain-pull-request.test.ts:395-407`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/design.md:77`
evidence: executed `sh test_tmp_ignored_sent.sh` in the round's scratch directory; executed `git grep -n -F "changes against its base" -- apps agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review docs` and `git grep -n -F "adds or changes" -- apps/desktop/src`; read `apps/desktop/src/daemon/worktrees.ts:1611-1622`, `apps/desktop/src/daemon/daemon.ts:6164-6166`
```

Why it matters: the owner's rule, as `frame/design.md` *Grounding* quotes it, is that a secret is never committed or sent, and *Scope* item 12 is titled "a secret never leaves it". `worktrees.ts:1612#ignoredSent` reads `git diff --name-only --diff-filter=d <base>...<head>`, the net change of the branch. A push sends every commit of the branch, not the net change. The claim is that the push carries no ignored file. In fact, a `.env` added with `--force` in one commit and removed in a later one is absent from the net diff, and the push still carries the commit that holds it. The probe built that branch and printed nothing for the diff `ignoredSent` reads. `git log main..work` still listed the commit that adds `.env`, and `git show work~1:.env` printed the secret. A crafter that commits a `.env` and then removes it in its fix pass, or a build that does the same between two phases, meets this. A second escape stays: `git check-ignore --no-index` reads the ignore rules of the worktree as it stands, so a branch that also removes the `.gitignore` line is let through. The fix below does not close that; the fix pass either reads the base's rules too or names the limit where the rule is stated.

The search for the fact's statements printed `frame/design.md:77` ("a path the branch changes against its base"), `daemon.ts:6125` ("a path the branch adds or changes") and `worktrees.ts:1603` ("The paths `to` adds or changes since the commit it last shared with"). A search on those words is a sample: a statement in other words would escape it. The changelog already says "Where a commit of the branch carries a path", which the fix makes true.

```ts
// apps/desktop/src/daemon/worktrees.ts, lines 1602-1612 become:
/**
 * The paths that a commit of `from..to` adds or changes, each once, which
 * the repository's ignore rules ignore, as
 * `git check-ignore --no-index --stdin` names them, whether or not a commit
 * tracks them: a file committed with `git add --force`, such as a `.env`,
 * that a push would send, though a later commit of the branch removes it.
 * A path a commit only removes sends nothing, and is none. It throws git's
 * words where either names no commit, and where `git check-ignore` fails
 * other than by naming no path.
 */
export async function ignoredSent(worktree: string, from: string, to: string): Promise<string[]> {
  // Precondition: `from` and `to` name commits. With an empty format and -z, git separates every path by NUL, and nulPaths drops the empty entries and the repeats.
  const paths = nulPaths(await git(worktree, ["log", "--format=", "--name-only", "--no-renames", "--diff-filter=AM", "-z", `${from}..${to}`], BRANCH_OUTPUT_BYTES));
```

```ts
// apps/desktop/src/daemon/daemon.ts:6125, the docstring of runPullRequest:
   * after the records were read, where a commit of the branch adds or changes
   * a path the repository's ignore rules ignore
```

```markdown
<!-- frame/design.md:77, Scope item 12's last sentence: -->
The pull request stage pushes nothing where a commit of the branch adds or changes a path the repository's ignore rules ignore (`git check-ignore --no-index --stdin`), and the stage fails with `ignoredSentSays`, naming the path.
```

The case at `chain-pull-request.test.ts:395` gains a second commit that runs `git rm --cached .env`, and it is shown red against the net diff.

```iadd
verdict: fixed 5cf4bee6
location: `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`
answer: `ignoredSent` reads `git log --format= --name-only --no-renames --diff-filter=AM -z` over `from..to`, so a path that any commit of the branch adds or changes is asked once, and the docstrings of `ignoredSent` and `runPullRequest` and `changelog.md` say so. The `.env` case in `chain-pull-request.test.ts` gained a commit that untracks the file, and was seen red against the net diff: the stage pushed and rested. The second escape is not closed: the docstring and `changelog.md` say that the rules read are the worktree's as they stand, and `gaps.md` *Not done* carries it. `agentic mutate` killed `--diff-filter=AM` to `M`; `${to}` to `${to}~1` survived, since in the case the commit that adds `.env` is not the head, so that mutant reads the same commits. The searches of the evidence line, run again at d73291ea, print `frame/design.md:77`, which is the frame's and is handed to the orchestrator's fold with paste-ready text, this record's lines 18 and 23, and `worktrees.ts:1603`, the new docstring, which states the commit-range read.
```

### 2. Once the person marks a step taken, the merge the person delegated stays held for good

```iadd
severity: must
location: `apps/desktop/src/daemon/daemon.ts:1803-1819`, `apps/desktop/src/daemon/daemon.ts:6737-6750`, `apps/desktop/test/chain-pull-request.test.ts:488-517`
evidence: executed `git grep -n "pushBranch(" -- apps/desktop/src`; read `apps/desktop/src/daemon/daemon.ts:3979-4010`, `apps/desktop/src/daemon/daemon.ts:6742`, `apps/desktop/src/daemon/chain.ts:393`, `apps/desktop/src/daemon/chain.ts:399`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/gaps.md:23`
```

Why it matters: *Scope* items 10 and 11, and *User scenarios* row 10, say that a delegated merge holds until the step is taken. The case at `chain-pull-request.test.ts:488` claims that the merge goes through once the person marks the step taken. A step a stage leaves is committed in that stage's commit (`stage-records.ts#Place.left`), so it stands before the pull request opens, and `mergeOwed` holds the merge with `heavyUnreadSays` (`chain.ts:399`). "Mark taken" writes the record through `personWrote` (`daemon.ts:1809`), whose `tryWord` commits "chore: record that the person took step N". That commit moves the branch's head. `mergeRead` compares GitHub's head with the local branch's (`daemon.ts:6742`, `chain.ts:393`), so from then on the merge is held with "The pull request's head … is not the branch's head …". The search for `pushBranch(` lists one caller, the pull request stage (`daemon.ts:6173`), and the chain rests at the end of its route, so nothing pushes the commit. Every hand-over that leaves a step never gets the merge the person delegated. `gaps.md:23` names the defect and leaves it to this round, and says the case marks the step before that commit is made. So the case passes on the order of two writes, and pins nothing of the merge after the commit.

The fix pushes a commit that closes the records. Where a work item owes a delegated merge and its pull request's head is behind the branch, the daemon pushes when each commit between them is a record subject `chain.ts#isRecordSubject` reads, as the "took step" subject is (`chain.ts:173`). The fix then reads the pull request again, whose checks run on the new head. A sketch, where one name is not in the tree:

```ts
// apps/desktop/src/daemon/daemon.ts, mergeRead, before mergeOwed is called (:6749):
// A record-only commit after the pull request's head, such as the person's "Mark taken", is pushed, so the head the merge matches holds it.
if (head !== viewed.head && (await recordsOnlySince(item.worktree, viewed.head, head))) {   // NAME NOT IN TREE — reads each subject of viewed.head..head through chain.ts#isRecordSubject
  const target = await pushTarget(item.worktree, item.baseBranch);
  await pushBranch(cli, target.remote, item.branch, head);
  return { ...read, held: "Owlery pushed the record of the person's word, and merges once the checks pass on it." };
}
```

Precondition: the worktree's head is the branch's head, which `mergeRead` reads as `branchHead(repository.folder, item.branch)`. The case at `chain-pull-request.test.ts:488` waits for the "took step" commit before it reads the merge, expects a push of that head, and is shown red against the tree at the target.

```iadd
verdict: fixed 5eb404a1
location: `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/gaps.md`
answer: Written in my own words, since the paste-ready push fails its reading against the code: a commit of records alone after the inspection owes the inspection again (`chain.ts#stepOwed`), and a push of the "took step" commit was held with "No inspection is cleared at the pull request's head" when tried. `commitOwed` now starts the chain again through `resumeChain(id, "rested")` where its commit holds a step taken and the person chose the merge, so a chain that rests at the end of its route runs the inspection and the pull request stage again, whose push the merge reads. The case in `chain-pull-request.test.ts` marks the step after the view is answered as a draft, waits for the inspection and the pull request stage to run again, reads the "took step" commit in the pushed head, and expects the merge with `--match-head-commit` at that head; it was seen red at the wait for the chain to run again. `agentic mutate` killed `destination === "merge"` to `"pull-request"`. `gaps.md` loses the two Phase 5 rows left to this round. The search of the evidence line, run again at d73291ea, prints `daemon.ts:6201`, the pull request stage, and `github.ts:282`, the definition; the fix adds no caller. A mark committed while the chain runs or stops is read at the person's next start, and each mark under a chosen merge costs one more inspector session; `gaps.md` *Not done* says so.
```

### 3. A chain cut during a fix pass is never started again

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5144-5147`, `apps/desktop/src/daemon/stage-records.ts:995-998`, `apps/desktop/test/chain-handover.test.ts:631`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_cut_fix_pass.test.ts` in the clone's `apps/desktop`; read `apps/desktop/src/daemon/daemon.ts:4996-5017`, `apps/desktop/src/daemon/stage-records.ts:1017-1042`
```

Why it matters: the issue's *Done when* says the chain goes on after a restart of the daemon from the last finished stage, and *Scope* item 8 builds that for every cut chain. The changelog says the next daemon starts the chain "from the step its records owe". A fix pass's crafter edits the code and commits its fixes as it goes (`stage-records.ts:1017-1042#recordFixPass` reads `fixed <commit>` lines), so a cut mid-pass leaves an edit no commit holds. `whyNoChain` refuses a start where the worktree holds such a change outside the work item's directory, unless the newest stage is an unfinished build or a ruling of round 0 (`daemon.ts:5146`). A fix pass is neither, so `resumeCut` stops the chain with `cutNotResumedSays`. The probe handed over one issue on the whole route and held the fix pass after it wrote `src/part-1.ts`. It then ended the daemon as `crash` in `chain-handover.test.ts` does and started another on the same run folder. The new daemon printed `state=stopped` with "The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at src/part-1.ts." and started no session. The cases of *User scenarios* row 7 cut a build alone, which the draft rule lets through, and no case cuts a fix pass.

```ts
// apps/desktop/src/daemon/daemon.ts:5146 becomes: a fix pass the daemon's end cut left its draft, as a build does.
const drafted = newest !== undefined && ((newest.kind === "build" && newest.state !== "finished") || (newest.kind === "fix-pass" && newest.failure === DAEMON_ENDED) || (newest.kind === "ruling" && newest.round === 0));
```

The docstring of `whyNoChain` above it names the fix pass beside the build. `fixPassPrompt` gains the draft's lines as `buildPrompt` holds them (`stage-records.ts:883`, `drafts: loose`), so the next pass reads the edit as a draft no party read. A case in `chain-handover.test.ts` cuts a fix pass that left an edit and expects the chain at its end.

```iadd
verdict: fixed 3f22590a
location: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/test/chain.test.ts`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`
answer: As the paste-ready fix: `whyNoChain` lets a fix pass whose failure is `DAEMON_ENDED` through as it lets a build's draft through, and `fixPassStage` gives `fixPassPrompt` each path no commit holds but the record of decisions as `drafts`, which the prompt lists as a draft no party has read. `drafts` is a field added to the argument of `fixPassPrompt`, a body change of a function the frame names. The new case in `chain-handover.test.ts` cuts a fix pass that left `src/part-1.ts` uncommitted, starts a second daemon, and expects the draft in the next pass's prompt and the chain at the end of its route; it was seen red: the chain stopped with no stage after the cut pass. `agentic mutate` killed the fix-pass arm of `drafted` and `drafts` given as `[]`.
```

### 4. A hand-over's first stage runs while the worktree's setup command still runs, and a `.env` that command writes is recorded as the frame's heavy decision

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5358-5363`, `apps/desktop/src/daemon/daemon.ts:5069-5079`, `apps/desktop/src/daemon/daemon.ts:4727-4729`
evidence: executed `awk` over `apps/desktop/src/daemon/daemon.ts` lines 5122-5180 (`whyNoChain`) and 5337-5480 (`runChain`) for `setup`, which printed nothing; read `apps/desktop/src/daemon/daemon.ts:2924-2938`, `apps/desktop/src/daemon/daemon.ts:3491-3504`, `apps/desktop/src/daemon/worktree-setup.ts:362-376`, `apps/desktop/src/daemon/daemon.ts:5554`
```

Why it matters: `handOver` starts each work item's setup and then each chain in the same turn (`daemon.ts:2924-2938`). `beginSetup` copies the included paths before it returns, but where `.worktreesetup` names a command, that command runs in a shell pane of the work item (`startSetup`, `daemon.ts:3491-3504`). A shell pane reports no agent state, so `works` (`daemon.ts:4727-4729`) does not see it, and nothing in `whyNoChain` or `runChain` reads `item.setup`. Before this work the only start right after a creation was `judgeRoute`, whose orchestrator writes nothing. Now the framer, and then the crafter, run in a worktree whose `pnpm install` or other setup may still be writing. Where the command makes an ignored `.env`, for example `cp .env.example .env`, the frame stage's hash before it (`daemon.ts:5554`) can miss the file and the hash after it holds it. The daemon then commits a `local` decision that "The frame stage made `.env` on the machine", marked heavy. That decision holds the delegated merge until the person reads it, and it names the wrong party. *Scope* item 6 already makes a chain wait for a pane of its work item that works. The setup pane is such a pane, and the wait reads it not.

```ts
// apps/desktop/src/daemon/daemon.ts, beside works (:4727):
/** Whether the work item's setup command still runs in its pane (`WorktreeSetup.state`), which writes the worktree the next stage reads. */
private setupRuns(workItemId: number): boolean {
  return this.store.workItem(workItemId)?.item.setup?.state === "running";
}

// runChain (:5358): the setup's pane holds the next stage as a working pane does.
if (this.works(workItemId) || this.setupRuns(workItemId)) {

// sessionsIdle (:5069), its ask:
if (!this.closed && (this.works(workItemId) || this.setupRuns(workItemId))) return;
```

Precondition: the pane's exit, which ends the setup (`setupExited`), ends in `broadcastInbox`, whose loop asks every wait again (`daemon.ts:6343`). The sentence `paneWorksSays` already names the work item's pane. The docstrings of `runChain` and `sessionsIdle` name the setup with the pane. A case in `chain-handover.test.ts` hands over in a repository whose `.worktreesetup` runs a command that waits, and expects no stage before it ends.

```iadd
verdict: fixed 6c63e3a7
location: `apps/desktop/test/chain-handover.test.ts`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`
answer: `runChain`'s wait and `sessionsIdle` read `setup?.state === "running"` beside `works`, written inline with no new method, and their docstrings name the setup. The case in `chain-handover.test.ts` hands over in a repository whose `.worktreesetup` waits on a file, expects `paneWorksSays` and no stage while the command runs, and the route's stages once it ends; it was seen red: the frame ran beside the setup. `agentic mutate` killed the read in `runChain` with an assertion; the mutant of `sessionsIdle` ended its run red with the test process out of memory, not on an assertion.
```

### 5. An edit of an ignored `.env` by a stage that fails or is cut is never recorded

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5584-5608`
evidence: read `apps/desktop/src/daemon/daemon.ts:5554`, `apps/desktop/src/daemon/daemon.ts:5582-5608`, `apps/desktop/src/daemon/daemon.ts:4996-5009`
```

Why it matters: *Scope* item 12 and the owner's rule say an edit of `.env` is marked heavy. `runStage` reads the hashes before and after the session, but builds the `local` decision only in the branch where the session finished, and hands it to `after`, whose commit carries it (`daemon.ts:5586-5598`). A session that fails makes no change of the record. Neither does an `after` that throws, such as a build that left no commit. The edit stays on disk, so the next stage's hash before it already holds the edited file, and no later stage sees a change. A build that edits `.env` and then fails, and is started again, therefore reaches its pull request with no heavy decision about the edit. A stage the daemon's end cut loses its hashes with the daemon, and `resumeCut` (`daemon.ts:4996-5009`) has none to compare.

```ts
// apps/desktop/src/daemon/daemon.ts, runStage: the edits are read whether or not the stage finished (:5586).
const edits = envBefore === null || envAfter === null ? [] : envEdits(envBefore, envAfter);
// … where `left === undefined`, before the StageStopped is thrown (:5608):
// A failed stage commits nothing, so its edit of an ignored `.env` is recorded on its own: the next stage's hash before it already holds the edit.
if (edits.length > 0 && directory !== null && this.decided(workItemId, { kind: "local", says: envDecided(stageName(kind, round), edits), grounds: ENV_GROUNDS, heavy: ENV_HEAVY, by: OWLERY_DECIDES }) !== undefined)
  await this.chainCommit(held.item, directory, [join(directory, RECORD_FILE)], LOCAL_SUBJECT);   // NAME NOT IN TREE — a subject chain.ts#isRecordSubject reads, for Owlery's record of a failed stage's edit on the machine
```

For the cut stage, either the daemon keeps the hashes of the stage it runs where the next daemon reads them, or `docs/architecture.md` *What a session survives* and the changelog say that a cut stage's edit of `.env` goes unmarked. The second choice is the person's to weigh against the owner's rule. A case in `chain-handover.test.ts` makes a build that writes `.env` and fails, and expects the `local` decision.

```iadd
verdict: fixed d555e8b8
location: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-handover.test.ts`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`
answer: `runStage` reads the `.env` edits whether or not the stage finished, and where the stage failed and no commit of `after` took the decision in, it commits the `local` decision alone under the subject "chore: record what a failed stage changed on the machine", which `isRecordSubject` reads; a failed commit is logged. The subject is a string in the body, not a new name. The case of a build that writes `.gitignore` and `.env` and commits nothing was seen red: the newest commit stayed the frame's. db38b362 adds a case of a fix pass that commits its record and fails with a finding left open, which marks the edit once. `agentic mutate` killed `!marked` to `marked`; the removal of `marked = true` survived the first case and the second kills it; the removal of the subject's pattern is killed in `chain.test.ts`. A stage the daemon's end cut stays unmarked: the docstring of `runStage`, `changelog.md` and `gaps.md` *Not done* say so, and whether the daemon should store the hashes is handed back as the owner's question.
```

### 6. A chain cut between the judgment of convergence and the fold asks the judgment of convergence again

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:877-893`, `apps/desktop/src/daemon/chain.ts:1062`
evidence: read `apps/desktop/src/daemon/chain.ts:877-893`, `apps/desktop/src/daemon/daemon.ts:5010-5012`, `apps/desktop/src/daemon/daemon.ts:5433`, `apps/desktop/src/daemon/daemon.ts:5765-5772`
```

Why it matters: from round 2, a framed work item's chain runs the judgment of convergence and then the fold, both stored as stages of the kind `judgment` of the round. `resumeCut` starts the chain with `byPerson` false (`daemon.ts:5012`), so its first step has `first` false and `judged` null. Where the daemon's end cut the fold, `gateBefore` finds no fold in the record, no `judged`, and no first step of a person's start (`chain.ts:888`). It owes the judgment of convergence again, though the record holds its answer, "The review rounds are converging after round N, so the fix pass on its record runs." (`daemon.ts:5770`). The restart then pays for a second orchestrator session and writes a second decision of the same judgment, and a second answer of `no` would stop a chain the first answer let through. The same holds for a work item with no frame cut during its fix pass from round 2. Before this work, the person's start held that case only where the newest stage was the judgment. *Scope* item 7 already reads the fold from the record so that "a chain started again ... asks no second fold"; the judgment it follows is not read so.

```ts
// apps/desktop/src/daemon/chain.ts, Standing, beside folds:
/** The rounds after which the record of decisions holds the orchestrator's judgment that the rounds converge (`convergenceDecided(round, true)`), so a chain started again does not ask it twice. */
converged: number[];

// standingOf, beside `folds` (:1062):
converged: (decisions?.decisions ?? []).flatMap(({ kind, decided }) => {
  const said = /^The review rounds are converging after round ([1-9][0-9]*), so the fix pass on its record runs\.$/u.exec(decided);
  return kind === "route" && said !== null ? [Number(said[1])] : [];
}),

// gateBefore (:877-888):
frame?: Pick<Standing, "planning" | "framed" | "folds" | "reframed" | "converged">,
const answered = run.judged || fold !== undefined || frame?.converged.includes(round) === true || (run.first && last?.kind === "judgment" && last.round === round && last.state === "finished");
```

The docstring of `gateBefore` names the record's judgment among what answers it. A call of `gateBefore` in `chain.test.ts` gives a standing whose record holds the judgment of round 2 and no fold, and expects `fold`.

```iadd
verdict: fixed d73291ea
location: `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-handover.test.ts`, `apps/desktop/test/pr-check.test.ts`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/changelog.md`
answer: As the paste-ready fix: `Standing.converged` is read in `standingOf` from the decisions of the kind `route` that say the rounds are converging, and `gateBefore` counts it as an answer. `converged` is a field added to the existing type `Standing`, and the tests' `Standing` literals gain it. In `chain.test.ts`, a call with the yes of round 2 expects `fold`, `none` where the routing names no framer, and `judgment` for round 3. In `chain-handover.test.ts`, a chain cut during the fold after round 2 starts again and asks the fold alone; it was seen red: a second judgment of convergence ran. `agentic mutate` killed both mutants, the arm in `answered` and the decision's kind. The runs at d73291ea, each `sh heavy.sh node scripts/test-in-electron.mjs test/<file>.test.ts` from `apps/desktop`, exited 0 for `chain`, `chain-handover`, `chain-pull-request`, `chain-judgments`, `chain-gate`, `chain-inspection`, `chain-command`, `daemon-restart`, `daemon-word`, `daemon-work-items`, `pr-check` and `worktrees`; c3546f92 after it changes `gaps.md` alone. `node apps/desktop/scripts/tests-reading.mjs` over the four changed source paths listed 59 files; the rest are left to the broad gate in `gaps.md`, and no typecheck ran. The read of the range: `agentic range agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review --from 875bd7c2 --out range.txt` wrote 10604 lines over 875bd7c2..d73291ea. Of it I read `sed -n 32,70p range.txt` (the hunk of `gaps.md`), `sed -n 9990,10194p range.txt` (`routing.md`, and `frame/design.md` through *Data & interfaces*), `sed -n 10195,10212p range.txt` (*What the daemon could do beyond the issue*), `sed -n 10529,10580p range.txt` (`gaps.md` whole) and `changelog.md` whole. The rest of `frame/design.md`, `frame/plan.md` and `frame/questions.md` I read only through `grep -n -i` for pane, setup, ignore, cut, converg, mark taken and draft, and the code's hunks through `git diff -U1 875bd7c2..HEAD -- apps/desktop/src | grep '^[-+]'`, not the widened paragraphs. HEAD contradicts `frame/design.md` *Scope* items 6, 7, 8, 10 and 12, which are the frame's and are handed to the orchestrator with paste-ready text; the searches of the plan and the questions found no statement HEAD contradicts.
```

### 7. Two rule changes write the rule on heavy decisions into a second and a third policy section, beside its home

```iadd
severity: should
location: `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/design.md:212`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/design.md:217`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/design.md:252`, `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/design.md:257`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`; executed `grep -n -F "marked heavy on the work item's line and at the top" frame/design.md docs/*.md`
```

Why it matters: the chain check printed, for this work item's design, "frame/design.md:212  this `to` repeats a passage of `docs/architecture.md`: 10 of its runs of 15 words stand there, one of them "costly to undo is marked heavy on the work item's line and at the top"" and "frame/design.md:252  this `to` repeats a passage of `docs/iadd.md`: 10 of its runs of 15 words stand there, one of them "costly to undo is marked heavy on the work item's line and at the top"". The rule is that a decision costly to undo is taken as the choice easiest to undo and marked heavy on the line and at the top of the pull request. Its home after the settle is `docs/architecture.md` *Code runs the order, the orchestrator judges*, whose `to` carries the `check:` lines (`frame/design.md:282-283`). The `to` at `:212` writes the rule again into `docs/iadd.md` *How Owlery runs IADD*, and the `to` at `:252` writes it again into `docs/architecture.md` *What changes because Owlery is not a plugin*. Their Korean pairs at `:217` and `:257` do the same in the Korean editions. After the settle, a later change to the rule meets four English and Korean statements, and a reader cannot tell which one holds. The grep printed `:212`, `:252` and the product promise at `:348`; `docs/product.md` *What we promise* states the promise to the person in its own words and is left as it is. A grep on those words is a sample.

```markdown
<!-- frame/design.md:212, the `to` of docs/iadd.md *How Owlery runs IADD*: -->
  to: Past the batch no question stops the work: the orchestrator takes each, as [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges) states.
<!-- frame/design.md:217, its Korean pair: -->
  to: 처음의 묶음 뒤에는 어떤 질문도 작업을 멈추지 않습니다. orchestrator가 하나하나 정하며, 방식은 [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)에 있습니다.
<!-- frame/design.md:252, the `to` of docs/architecture.md *What changes because Owlery is not a plugin*: -->
  to: Past the batch no decision stops a work item, as [Code runs the order, the orchestrator judges](#code-runs-the-order-the-orchestrator-judges) states.
<!-- frame/design.md:257, its Korean pair: -->
  to: 묶음 뒤에는 어떤 결정도 작업을 멈추지 않습니다. 방식은 [순서는 코드가, 판단은 orchestrator가](#순서는-코드가-판단은-orchestrator가)에 있습니다.
```

Precondition: each anchor is the heading as GitHub makes it, which the fix pass checks against the heading's text at the target. The fix pass reads the design's `## Rule changes` through the plugin's `rule_changes.py#parse` again after the edit, as *Grounding* does.

```iadd
verdict: fixed dfb9f7ff
location: `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/frame/design.md`
answer: The four `to` sentences are the paste-ready ones: `docs/iadd.md` and `docs/architecture.md` *What changes because Owlery is not a plugin* link to *Code runs the order, the orchestrator judges*, which alone states the rule. The orchestrator folded them, with the frame's sentences round 1's fixes changed.
```

## Confirmations

What matched: the heart of the work. A hand-over of one issue makes its routing with `Planning` `framer` and `Implementation` `crafter` (`chain.ts#routingText`, `handedOver`), and `handOver` starts its chain with no person's word (`daemon.ts:2938`). The chain runs the route's judgment where the route is left, then the frame, parks on the batch, and starts on the answer (`daemon.ts:1866`, `startRequest`). It then runs each phase's build, the rounds with the fold and its fix passes, the gate, the inspection and the pull request stage, with no question stopping it: a ruling is `default`, `scope`, `answered`, `chosen` or `step`, and `park` is refused (`chain.ts#rulingsOf`). Executed: `test/chain-handover.test.ts` in the clone, 27 cases passed, among them the end-to-end path of *User scenarios* rows 1, 2, 3, 6, 7 and 12.

What matched: no loop between a request's starts. `startRequest` starts only a chain stored `parked` with no open question, or one resting with `waits: "request"` (`daemon.ts:4962-4963`). A chain rests on the hold only while `batchHeld` names another work item that frames or holds an open question, and while it does, `startRequest` starts nothing (`daemon.ts:4952`). Each run's end asks `startRequest` once more, which starts no chain resting at the end of its route; the case at `chain-handover.test.ts:322` holds a double start. Read.

What matched: a route change in the view (#393) meets a hand-over without undoing it. `withRoute` rewrites the rows `Review`, `Inspection`, `Destination` and `Merge` in place and keeps `Planning` and `Implementation` (`decision-record.ts:688-716`). `commitRouteChange` starts again only a chain resting at the end of its route (`daemon.ts:4904-4908`), so a chain resting on its request's hold or its batch stays as it rests. Read.

What matched: `frame/plan.md` *Judgments of the run*, the row of 2026-12-01 after phase 4, leaves to this round whether `resumeCut` still reads the store before `listen`. The constructor queues each `resumeCut` as a change (`daemon.ts:927`) after the leave at the start, and `listen` does not wait for it. So a window that connects at once can read a cut chain as `stopped`, with the sentence of the daemon's end, until `resumeCut` runs. Every start a client can ask for goes through the same queue behind it (`startChain`, `resumeChain`, `startRequest`, a creation), so no start races the end of the cut process. `frame/plan.md` *Technical context*'s "read it before `listen`" says more than the code does; no later step acts on that sentence. Read.

What matched: `gaps.md:22` leaves to this round a branch that removes a committed ignored file, which `ignoredSent` does not name. A removal sends no content the base does not hold, so that case is no defect. The case of a file one commit adds and a later commit removes is finding 1.

The load on the machine: each stage whose grant writes runs `git ls-files --others --ignored --exclude-standard --directory` twice, which names an ignored folder whole without walking it (`worktrees.ts:1585-1600`). At a daemon's start, `resumeCut` waits inside the queue of changes for a cut process to end, for at most twice `CUT_WAIT_MS` (`daemon.ts:5052-5056`), so a creation asked meanwhile waits too. Neither is a finding: a crashed daemon's sessions mostly end at the first signal.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the typecheck and the whole suite; the suite stands `unverified`, as the phases handed it over (contract rule 2) | `node scripts/gate.mjs` | the orchestrator's broad run |
| The built-app files the build changed, `test/work-item-form.test.ts`, `test/role-bundle.test.ts` and `test/screenshots.test.ts`, which this round did not run | `apps/desktop/test/` | the orchestrator's broad run |
| A real hand-over on a real login with the daemon ended by `kill -9` during a build, which answers `frame/questions.md` Q4 and Q5 | `frame/design.md` *User scenarios* row 15 | the orchestrator's run |
| `frame/questions.md` Q1 and Q3, built on their defaults (a) | `frame/questions.md` | the owner, through the orchestrator's report |
| A cut judgment of the route alone started again as a whole run, which `gaps.md` *Not done* names and #524 holds | `apps/desktop/src/daemon/daemon.ts:4996` | #524 |

## Probes

| Command | Result |
|---|---|
| `sh test_tmp_ignored_sent.sh <scratch>/probe-repo` | A branch whose first commit adds `.env` with `--force` and whose second removes it: `git diff --name-only --diff-filter=d main...work` printed nothing; `git log --diff-filter=A main..work` listed `.env` under "add env"; `git show work~1:.env` printed `SECRET=1` |
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_cut_fix_pass.test.ts` in the clone's `apps/desktop` | The chain cut during a fix pass that had written `src/part-1.ts` read `state=stopped` with "The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at src/part-1.ts. …"; its stages read `frame,build,round,judgment,fix-pass`, and the next daemon started no session |
| `sh heavy.sh node scripts/test-in-electron.mjs test/chain-handover.test.ts` in the clone's `apps/desktop` | 1 file, 27 cases passed |
