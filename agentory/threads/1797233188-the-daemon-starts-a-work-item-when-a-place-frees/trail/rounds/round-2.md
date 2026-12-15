# Review round 2: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

```iadd
target: 16342f7f8, fixes 62d82e783..16342f7f8
```

This is a verifying round. It read round 1's record first, then issue #917 through `gh issue view`, then the fix range at the target with the code it calls, and only then the work item's records. The range holds a merge of the base, `94394979e`, which brought #1317. So the round reviewed the branch's own commits, which `git log --no-merges -p 62d82e783..16342f7f8 ^origin/release/v0.8.0` prints, and the merge's resolution, which `git show 94394979e` prints empty, since the merge met no conflict. The paths #1317 changed are `build-stages.ts`, `chain/prompts.ts`, `stage-commit.ts`, the gate's and the comments' stages, their cases and its own records. None of them is a path the hold reads or a sentence this work's records state, so the merged tree contradicts no unit of the fix range.

Carried from round 1, and not established again: where each subject of the work lives (`daemon-prerequisites.ts`, `prerequisite-hold.ts`, `take-base.ts`, `prerequisites-record.ts`), and that `recordsRead` holds an archived work item's record only until the daemon ends (`daemon-record.ts`). Every verdict below was reached at the target. Each break and each probe ran in a clone of the branch at the target under the round's scratch directory, written `<clone>` below, through the repository's launcher `apps/desktop/scripts/test-in-electron.mjs`.

The fix range changes one path of the `screenshots` entry of `Check inputs`, `apps/desktop/src/shared/protocol.ts`, and the change is one comment of a message's type. A comment of a type compiles to nothing, so no view can draw a byte differently. The work item commits no shot, and phase 2 took the screenshot run its *Verified by* cell gives, for the paths of `apps/desktop/src/shared/` that phase changed (`trail/phases/phase-2.md`). The round judges that the fix range owes no screenshot run of its own.

## Findings

### 1. The fallback to the record last read, kept by the fix of round 1's finding 1, is held by no case, and every case passes with it removed

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:330`, `apps/desktop/src/daemon/daemon-prerequisites.ts:44`, `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts` in `<clone>/apps/desktop` with `?? this.recordsRead.get(item.id)?.issue` removed from `daemon-prerequisites.ts:330`, which passed 10 of 10; and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_fallback.test.ts -t PROBE` at the target and with the same break, which printed `PROBE RESULT: running | The build of phase 1 is running. | frame,build` and `PROBE RESULT: rested | The build waits for the work it is built after: Owlery holds no work item for #7 on `main`. | frame`; read `apps/desktop/src/daemon/daemon-prerequisites.ts:308-331`, `apps/desktop/src/daemon/daemon-prerequisites.ts:44`
reopens: round-1#1
recurs: round-1#1
```

Why it matters: the close of round 1's finding 1 does not hold whole. That fix replaced how `PrerequisitesSubject.issueOf` finds another work item's issue and records directory, the unit round 1's finding 1 located at `daemon-prerequisites.ts:265-274`. Its `answer:` lists what the replaced lines handled and says that the fallback to the record last read "is carried over unchanged, and no case holds it before or after the fix". The plugin's `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* has each item a fix keeps held by a case. A kept item that no case holds is a finding by `skills/code-review/SKILL.md` *A close is confirmed only where the fix covered its class*.

The fallback still decides a person's outcome. At the target, `issueOf` reaches it where the worktree holds the directory and its `issue.md` cannot be read, and where the folder is gone and git finds no single directory at the branch that names it, as after the person deletes the branch. The probe archived the first with its folder removed, deleted its branch, brought `main` up to the merge commit and started the second's chain, all in one daemon. At the target the second built. With the fallback removed it rested with "Owlery holds no work item for #7 on `main`". The whole daemon file passed with the same break, so nothing in the suite tells the two apart. The fallback lasts only until the daemon ends, since `recordsRead` is read again at a start from folders on disk. After a restart, the same work item rests with that sentence, which is what H1 gives for a work item whose `issue.md` stands nowhere.

So the fix pass either keeps the fallback and pins it with the case below, or drops it and says why in its `answer:`, as that section has a dropped item named. H1 of `frame/design.md` finds the work item of an issue by its `issue.md`, and that would ground a drop. The docstring of `PrerequisitesUses.recordsRead` (`daemon-prerequisites.ts:44`) still says the record's issue "stands for a work item whose folder an archive removed". Since the fix, such a work item's issue is read at its branch, so the docstring is rewritten either way. `git grep -n -F 'whose issue stands for a work item whose folder an archive removed' -- apps` printed that one line; the search is a sample of the fact's words.

```ts
// apps/desktop/test/daemon-prerequisites.test.ts, in the describe of #917's Scope items 5 and 6:
it("builds the second once the first's pull request merged, though the first was archived with its folder removed and its branch deleted in the same daemon, by the issue the first's record last read (H1, P4)", async () => {
  const { adapter } = noted(framesAfterFirst());
  const { c, gh, made, handMany } = await handing(adapter);
  const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number]);
  await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) has not merged into `main`.");
  await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" && c().workItem(first)?.chain?.state !== "running" ? true : undefined));
  git(made.repo, "branch", "--quiet", "landed", "main");
  const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "landed", "landed^{tree}").trim();
  gh.answer("view", mergedView(merge));
  await restsOn(c, second, `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
  // The person archives the first with its folder removed, deletes its branch, and brings `main` up.
  const branch = c().workItem(first)?.branch ?? "";
  c().send({ type: "planArchive", requestId: 800, id: first });
  const plan = await c().message("archivePlan", (m) => m.requestId === 800);
  c().send({ type: "archiveWorkItem", requestId: 801, id: first, running: { panes: [], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } });
  await c().until(() => c().messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 801));
  git(made.repo, "branch", "-D", "--", branch);
  git(made.repo, "merge", "--quiet", "--ff-only", merge);
  expect(await c().startChain(second)).toBe("done");
  const read = await c().until(() => {
    const chain = c().workItem(second)?.chain;
    return chain?.says.includes("Owlery holds no work item") === true || kinds(chain).includes("build") ? chain : undefined;
  });
  expect([read?.says.includes("Owlery holds no work item"), kinds(read).includes("build")]).toEqual([false, true]);
});

// apps/desktop/src/daemon/daemon-prerequisites.ts:44
/** What was last read of each work item's record, whose issue stands, until the daemon ends, for a work item whose records neither its worktree nor its branch holds. */
```

```iadd
verdict: fixed 3d8037831
answer: The fallback is kept. `daemon-prerequisites.ts#issueOf` still gives `this.recordsRead.get(item.id)?.issue` where neither the worktree's `issue.md` nor the one at the branch gives an issue, and H1 does not ground a drop: H1 finds a work item by its `issue.md`, and the record last read is that same file read earlier in the daemon's life, so keeping it covers a first work item whose folder an archive removed and whose branch a person deleted in the same daemon, which is a person's act the issue's request ("built after the work it stands on") meets, and costs one map read. The finding's case is applied as written, after reading it against `frame/design.md` P4 and H1 and the helpers of the file (`framesAfterFirst`, `handing`, `restsOn`, `mergedView`, `kinds`, all of which the case of round 1's finding 1 uses too): it archives the first with its folder removed, deletes its branch with `git branch -D`, brings `main` up to the merge commit, starts the second's chain and expects a build and no sentence "Owlery holds no work item". It stands in `apps/desktop/test/daemon-prerequisites.test.ts` after the archived case. Seen red with the guard it names removed: `agentic mutate` over `daemon-prerequisites.ts` replacing `issue: issue ?? this.recordsRead.get(item.id)?.issue ?? null` with `issue: issue ?? null` was red, failing the new case at `daemon-prerequisites.test.ts:414` with `expected [ true, false ] to deeply equal [ false, true ]`, the final assertion that reads the sentence and the stage of the build, so the case fails for the guard it names. Green at HEAD: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts` passed 11 of 11 in 32.9 s against the layer's budget of 60 s. A second mutant of the same line, the record read before the disk (`issue: this.recordsRead.get(item.id)?.issue ?? issue ?? null`), SURVIVED, and is equivalent: the record last read holds the issue of the same `issue.md` the disk gives, and no input of the work item's life changes that issue between the two reads, since the issue a work item was picked from is no field a person or the daemon rewrites, so no caller observes the order; the grounds are read from the code and not shown by a case. The class of the unit, which this finding recurs on, is the paths of `issueOf` into its issue: the worktree holds the directory and reads its `issue.md` (held by the case that opens "rests each of two work items built after the first"), the folder is gone and one directory at the branch names it (held by the case that opens "builds the second once the first's pull request merged with a merge commit the base holds, though the first was archived with its folder removed and the daemon started again"), the worktree's `issue.md` cannot be read or git finds no single directory (held by the new case, the latter), and the branch is null (the work item's record last read, held by the same fallback, with no case of its own: a work item with no branch holds no routing to name it, and the rule is the one the new case holds). The docstring of `PrerequisitesUses.recordsRead` now says its issue stands, until the daemon ends, for a work item whose records neither its worktree nor its branch holds. `git grep -n -F 'whose issue stands for a work item whose folder an archive removed' -- apps` printed nothing at HEAD. The records say nothing of the fix that this pass makes false: the phase records state the hold's reads at their commits, and `changelog.md` states that an archived prerequisite is found by its branch, which holds. Runs: the file above, executed; the typecheck and the repository's wider suites were not run by this pass and stand in `gaps.md` `## Not verified`; the repository's `config.json` holds no `Fast checks` key, so no such command ran.
```

## Confirmations

```iadd
confirms: round-1#2
```
What holds: a stored pull request that reads `merged` with no merge commit still passes `prerequisiteHold`, which now says so with `unnamed` (`apps/desktop/src/daemon/prerequisite-hold.ts:153-165`). `holdOf` then fetches a remote's base through `take-base.ts#fetchForHold`, which fetches no local branch (`take-base.ts:32-33`), before it reads the base's commit (`apps/desktop/src/daemon/daemon-prerequisites.ts:289-293`). `builtAfterAt` owes the merge of the base where the head does not hold that commit (`daemon-prerequisites.ts:125-126`). Both producers round 1 named, a store of an earlier build and a press whose second read failed, reach the same stored state, and the hold reads that state, so the fix covers each. The P19 case of `apps/desktop/test/prerequisite-hold.test.ts:90` pins `unnamed` beside a named merge commit, and the daemon's case that opens "builds the second on a branch that took the remote's base" reads the merge's second parent. The reds and the four mutants of the `answer:` were read as claims. Re-run at the target, `git grep -n -F 'on its state alone' HEAD -- apps` printed `prerequisite-hold.ts:10`, whose sentence now adds that the branch takes the base, and the P19 case's title; read and executed. Each later build of such a work item merges the base again wherever the base moved, which the correction row on P19 in `frame/plan.md` *Judgments of the run* states.

```iadd
confirms: round-1#3
```
What holds: the sentence of a local base now ends "and a start of the chain reads it again" (`apps/desktop/src/daemon/prerequisite-hold.ts:77`). The correction row on P16 and *Scope* Out says the same, and the P16 case of `apps/desktop/test/daemon-prerequisites.test.ts:305-321` brings `main` up while the daemon runs and builds at a person's start. Re-run at the target, `git grep -n -F 'so it waits until that branch is brought up to hold it' HEAD -- apps docs` printed the sentence and the three cases, each with the new clause; executed. A read that follows the ref's move stands in `gaps.md` *Not done*, for the orchestrator to weigh beside #1319.

```iadd
confirms: round-1#4
```
What holds: `turnSoon` queues a step that only chains the turn on `turning` (`apps/desktop/src/daemon/daemon-prerequisites.ts:165-176`). The turn reads each hold outside the queue of changes, then writes its sentences and starts its chains in one queued step (`daemon-prerequisites.ts:199-238`). That step skips a work item that was deleted or archived, whose chain changed, that runs or whose daemon closed (`daemon-prerequisites.ts:222`). The close waits for `turning` before the queue's tail (`apps/desktop/src/daemon/daemon.ts:865-868`), and a turn whose step comes after the close starts nothing, since `queueChange` runs no step once the daemon closed (`daemon.ts:878-882`). No step of the queue waits for `turning`, so the turn cannot wait on itself. The `answer:`'s list of what the queued turn handled holds each kept item with a case, read in `daemon-prerequisites.test.ts:323-389` and `:415-437`.

The builder reads `turning`, a field added to the existing class `PrerequisitesSubject`, as no unit under the plugin's `skills/implement/fix-pass.md`. That reading holds. The section's list of units (`fix-pass.md:63-66`) names files, functions, classes, types and module-level names, and a field added to a class the tree holds is "a change to the body of a part the tree already holds" (`fix-pass.md:74-76`). The root reads it as it already reads `this.pullRequest.watching`.

The orchestrator asked whether the three negative checks of the archived case, each a `within` of 1 s, could pass a mutant on a loaded machine. The round ran each mutant again slowed, under `OWLERY_TEST_SLOW=1`, the repository's stand-in for a slower machine (`docs/testing.md` *The runs of a work item*). The close without `turning` failed at `:360`, the starts taken outside the queue failed at `:381`, and the turns no longer chained failed at `:378` (`## Probes`). A mutant still passes where its act takes longer than 1 s, so each check rests on that window. `apps/desktop/test/waits.ts#within` is the module's wait "whose running out is a result", and `docs/testing.md` *Waits* gives a wait whose fact is that something does not happen within a time. The checks follow that, so the round opens no finding on them.

What matched: the fix range keeps what the issue asks. The frame of a work item still runs at once, and the build waits, says what it waits for and starts once the work merged. The archived prerequisite is now found after a restart, a merge with no commit now takes the base, and a person's creation no longer waits for the hold's fetches; read at the coordinates above.

What matched: what worked before still works. A plan that names no issue still returns before any read of another work item (`apps/desktop/src/daemon/daemon-prerequisites.ts:274`), with `unnamed: false`. A worktree that holds its records directory is still read from disk (`daemon-prerequisites.ts:313-319`); read. The merge of #1317 brought no conflict and touches no path of the hold; executed `git show 94394979e` and `git diff --stat 94394979e^1 94394979e`.

What matched: the tests protect the fix range, and the seams it touches fail their cases when broken. The close's read of `turning` (`daemon.ts:865`) and the turn's call of `queueChange` (`daemon-prerequisites.ts:218`) were broken by the round, and the cases failed on each, slowed (`## Probes`). The calls of `issueOf` into `commit-reads.ts#filesAt`, `commit-reads.ts#fileAt` and `routing-declaration.ts#declaredBranch`, and of `holdOf` into `take-base.ts#fetchForHold`, are held by the mutants the close blocks of round 1 name, which the round read as claims. Their tests command runs the modules on both sides. The one break no case failed on is finding 1.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew to 905 lines, one comment line in this range, and still holds the chain's run alone, since the hold's read and the merge it adds are one act of the run's loop that calls `daemon-prerequisites.ts` and `take-base.ts`.

One subject: `apps/desktop/src/daemon/daemon.ts` stands at 992 lines, and this range changed its close's list of reads and its comment; it still holds the root's wiring alone, since the close waits for the hold's turn as it waits for each other subject's work.

One subject: `apps/desktop/src/daemon/github.ts` stands at 810 lines, which this range did not change, and still holds the reads and writes of `gh` alone, since this work adds one field to the read of a pull request and its keep in the store's form.

The case that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` names, `apps/desktop/test/prerequisite-hold.test.ts:114`, stands. It is the one case of `notStartedSays` and pins its whole sentence, and the cases the line pairs it with pin other functions' sentences in a one-line body of the same shape.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the typecheck and the documents' leg at the target. The fix pass's label of them is `unverified`, and `gaps.md` `## Not verified` names the orchestrator for the pass's tree, which is honest. | `gaps.md` `## Not verified` | the orchestrator, at the broad run |
| The runs on the real path the plan's *Verified by* cells give to the orchestrator and to the owner, which come after the last round. | `gaps.md` `## Not verified` | the orchestrator, and the owner for `frame/questions.md` Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at the worktree's top | It named `daemon-chain-run.ts` at 905 lines, `daemon.ts` at 992 and `github.ts` at 810, each past the guide of 800. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at the worktree's top | It printed one `paired` line, of `apps/desktop/test/prerequisite-hold.test.ts:114` among sixteen one-line cases of other files. |
| The break of `daemon-prerequisites.ts:330` to `issue ?? null`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts` in `<clone>/apps/desktop` | Exit 0: 10 of 10 passed. The break was restored. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_fallback.test.ts -t PROBE` in `<clone>/apps/desktop`: the first archived with its folder removed, its branch deleted and `main` brought up to its merge commit, then a person's start of the second, in one daemon | Exit 0. At the target it printed `PROBE RESULT: running | The build of phase 1 is running. | frame,build`; with the break above it printed `PROBE RESULT: rested | The build waits for the work it is built after: Owlery holds no work item for #7 on `main`. | frame`. |
| The break of `this.prerequisites.turning` out of the close's reads at `daemon.ts:865`, then `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t "among other work items"` in `<clone>/apps/desktop` | Exit 1: the archived case failed at `daemon-prerequisites.test.ts:360`. The break was restored. |
| The break of the turn's `await this.queueChange(async () => {…})` at `daemon-prerequisites.ts:218` to a call of the same step in place, then the same slowed command | Exit 1: the archived case failed at `daemon-prerequisites.test.ts:381`. The break was restored. |
| The break of `this.turning = this.turning` at `daemon-prerequisites.ts:169` to `this.turning = Promise.resolve()`, then the same slowed command | Exit 1: the archived case failed at `daemon-prerequisites.test.ts:378`. The break was restored. |
