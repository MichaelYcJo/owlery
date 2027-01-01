# Review round 6: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 1a7250f50 against origin/release/next
```

The round reads phase 2, the first of this branch, against its base ea8d1cbcf. Rounds 1 to 5 read phase 1, which is in the base.

## Findings

### 1. A hand-over case reads the second chain's build without waiting for it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-handover.test.ts:335`
evidence: executed `node scripts/test-in-electron.mjs --project daemon test/test_tmp_late.test.ts -t "brk:late"`, from `apps/desktop` in a clone: the case "starts the work item that rested on the hold" with a wait of 12 s before the second work item's build is listed
```

Why it matters: the case waits for the first chain's end and then reads the second chain once. It expects `frame` and `build` there, and nothing it waited for says that the build is listed by then. With the build listed 12 s late the read gives `frame` alone and the case fails, while the daemon does what the case's title says. The harness would wait 30 s for that state. The read stood so at the base. This change shortens what runs before it, from the gate and the inspection to one round, and the work is there so that a slow runner ends its shard. In the order of the code the second chain is ahead by about a build and a round, so the failure is unlikely, and the fix is small.

With the lines below in the clone, the same delay passes.

```ts
    // The second's own build may be listed after the first has ended.
    const held = await c.until(() => {
      const chain = c.workItem(last)?.chain;
      return chain !== null && chain !== undefined && kinds(chain).includes("build") ? chain : undefined;
    });
    expect([kinds(held), held.state]).toEqual([["frame", "build"], "running"]);
```

```aicd
verdict: fixed 18ee6b4ab
answer: The case waits until the second chain lists its build, and reads its stages and state from that, as the finding's lines have it. The case passed in one run of `test/chain-handover.test.ts` with `-t`; the delay of 12 s was not run again. Cases that drive another program: `apps/desktop/test/chain-handover.test.ts` "starts the work item that rested on the hold": the second's frame stands on the first waiting for the request, shown reached by the `until` at line 331; the read of the second's stages at line 340 stands on its build being listed, shown reached by the `until` at line 336; the build's release at line 341 stands on the first's end and on that build, shown reached by the waits at lines 334 and 336
```

### 2. Three sentences of the records still have phases 2 to 4 merge as one part

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/routing.md:26`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:42`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:53`
evidence: executed `grep -rhnE "[Pp]hases? [2-4]" agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/routing.md agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame`
```

Why it matters: the newest row of *Judgments of the run*, `frame/plan.md:55`, has phase 2 merge alone. `routing.md:26` says that this branch holds phases 2 to 4 and sets a release's run beside those before it, *Overlap with the release* that phases 2 to 4 form a second part, and row 53 that phase 3 follows in the same pull request. An inspector who holds the branch to `routing.md` looks for phases 3 and 4 in it and finds neither. Whoever takes the work over builds phase 3 on a branch that is to merge.

```
routing.md:26, in place of the first sentence
**The later parts.** This branch holds phase 2 of the work item, for #2073: the slowest cases of a chain do less. Phases 3 and 4 follow on branches of their own (`frame/plan.md` *Judgments of the run*).

frame/plan.md:42, in place of the first sentence
Phase 1 merges on its own before `v0.23.0` is tagged, phase 2 on its own after it, and phases 3 and 4 follow (*Judgments of the run*).

frame/plan.md:53, in place of the sentence that opens "Phases 2 and 3 follow"
Phase 2 follows as a second, and phases 3 and 4 after it
```

```aicd
verdict: fixed 06289845d
answer: The three sentences say that phase 2 merges alone and that phases 3 and 4 follow, in the finding's words. The command was run again. In `routing.md`, line 24 stands, since phases 2 to 4 do merge after `v0.23.0` is tagged, and line 26 is the new text. In `frame/plan.md`, lines 14, 16, 27, 36, 37 and 39 stand, since they say what a phase changes, reads or waits for and not how it merges; lines 42 and 53 are the new text, and lines 54 and 55 say that this pull request holds phase 2 alone. In `frame/design.md` lines 11, 50, 68 and 69, `frame/questions.md` line 12 and `frame/grounding.md` lines 41 and 68 stand, since each names a phase's files, its run or its record. The nit on `gaps.md` is taken too: the row names `stage-outcome.ts#envDecision`
```

## Confirmations

What matched: whether a changed case holds less than it did. Each assertion the diff takes out is a tail of stages, sessions or commits after the case's own fact, and H2 names a holder for it. The holders stand in the tree: the first case of `apps/desktop/test/chain-start.test.ts`, the first of `apps/desktop/test/chain-handover.test.ts`, and "updates the open pull request of a branch cleared again" of `apps/desktop/test/chain-pull-request.test.ts`. Each failed under the break of its unit, breaks 1 to 4, and the first of them passed in the same run with no break. Each case that lost an assertion also failed under a break of its own fact, as *Probes* lists.

What matched: whether a world built with `route` stands as a chain's start leaves it. `chain-run.ts#declareRoute` gives the commit message, the paths and the tree that `stages-before-build.ts#declaredDirectory` gives for the same answer, which H1's case compares. In the product, an answer given in the form or the view is committed by the same function or by `#recordIssue` before the chain starts, and the start then finds the directory and commits none. From there the case's chain runs the same code: `step.ts#stepOwed` reads the route from the routing at the head. The start that finds no routing and writes the default one is still run by the cases on `builtWork`, the first of `chain-start.test.ts` among them. What such a world does not hold is the person's choice in the daemon's store, which only a delegated merge reads, and no changed case merges.

What matched: R1, in both editions of `docs/testing.md`. The two routes rest where it says, a fix under the review alone owes a round whatever its size, and Owlery puts off a round's `should` findings there itself (`apps/desktop/src/daemon/chain/step.ts#stepOwed`, `chain/should-weighing.ts#weighingSplit`). Both editions say the same, and the `check:` line names the file of H1's case.

What matched: the saving's words. The five rows of `trail/phases/phase-2.md` add up to the 757.3 s, 577.9 s, 44,405 and 36,728 it states, which are 24 and 17 percent. The documents say that one run held each file before and after, so they claim no spread, and no saving is stated for the two files with no pair. `chain-start-stopped` halves its time with a quarter fewer processes, so part of its seconds is load, and the count of processes is the firmer of the two figures.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed:

- `paired`, `chain-judgment-cut.test.ts:210` with `chain-route-left.test.ts:107`, and with `chain-stage-cut.test.ts:62`: each stands. The same end of the daemon meets another writer's commit in each: a settlement, the judgment of a route, and a stage's own record.
- `paired`, `chain-judgments.test.ts:108` with `comment-stages.test.ts:168`: both stand. One takes back a round's record and the other a batch's of line comments, which two modules write.
- `unreached`, the type `BuildOptions` at `chain-run.ts:519`: it stands. It names the options of `standingWorld`, `stageWorld` and `standing`, and the base exports it too.

Cases that drive another program:

- `apps/desktop/test/chain-handover.test.ts` "starts the work item that rested on the hold": the second's frame stands on the first waiting for the request, shown reached by the `until` at line 331; the read at line 335 stands on the second's build being listed, shown reached by nothing: finding 1; the build's release stands on the first's end, shown reached by the wait at line 334
- `apps/desktop/test/chain-handover.test.ts` "rests the first work item after its frame while the second frames": the second's release stands on the first resting, shown reached by the `until` at line 261; the answer stands on the second's park and the first's new sentence, shown reached by the waits at lines 267 and 268
- `apps/desktop/test/chain-handover.test.ts` "starts the next stage at once when a headless session": the frame's release stands on the framer's start, shown reached by the `until` at line 619; the session's end stands on the chain waiting for it, shown reached by the `until` at line 622
- `apps/desktop/test/chain-start.test.ts` "reads the branch again once the chain rests": the hold stands on the branch's first read, shown reached by the `until` at line 172; the close stands on the held read, shown reached by the `until` at line 177
- `apps/desktop/test/chain-start.test.ts` "commits no person's word by itself", "writes the row of a framer's answer", "writes a person's word sent while", "starts no stage where the worktree left", "starts only once a commit of a person's word" and "starts no stage in a work item that was archived": the act on the held chain stands on git being held, shown reached by the `until` at lines 375, 414, 435, 455, 504 and 581
- `apps/desktop/test/chain-start.test.ts` "starts a chain stored running again" and "parks a running chain": the close, and the question written, stand on round 1's session working, shown reached by the `until` at lines 600 and 620
- `apps/desktop/test/chain-resume.test.ts` "starts a round that waited for the machine": the cap stands on the other agent's start, shown reached by the `until` at line 209; the conversation taken up stands on round 2 being queued, shown reached by the message awaited at line 213
- `apps/desktop/test/chain-judgment-cut.test.ts` "ended with SIGKILL while a signing program held the commit": the kill stands on the commit being held, shown reached by the wait of `killedAt`, called at line 214
- `apps/desktop/test/chain-judgment-cut.test.ts` "keeps a weighing with its step marked taken" and "keeps a settlement with the person's reversal": the person's word stands on the push that holds the turn and on the two blocks written, shown reached by the `until` at lines 436 and 439
- `apps/desktop/test/chain-stage-questions.test.ts` "are ruled on by the next daemon": the kill stands on the stage's commit standing, shown reached by the wait of `killedAt`, called at line 242
- `apps/desktop/test/chain-judgments.test.ts` "puts nothing off where a person ended the session": the stop stands on the orchestrator's session, shown reached by the message awaited at line 783
- none in `apps/desktop/test/chain-run.test.ts`: two worlds read with git; `apps/desktop/test/chain-start-stopped.test.ts`: chains in the case's own process, each read after its end; `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-roles.ts`, `apps/desktop/test/cut-stages.ts`: what a world is built from, whose build waits for its chain's rest or stop

## Nits

| What differs | Location |
|---|---|
| The row names `run-files.ts#runFilesDecision` as the unit of the two `.env` cases. Both pass with it broken, and both fail with `stage-outcome.ts#envDecision` broken, which is the unit they stand on | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md:29` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file passes at this commit, `chain-build-cut`, `chain-merge-cut` and `chain-workflow` among them | `apps/desktop/test` | the broad run of the orchestrator, already an open row of `gaps.md` |
| What the lighter cases take off a shard on GitHub's runner | `.github/workflows/check.yml` | phase 4's run |

## Probes

Each break stood in a clone and held for the one case that ran under it, chosen by the case's title. `<launcher>` is `node scripts/test-in-electron.mjs --project daemon`, run from `apps/desktop` with `-t "brk:"`.

| Command | Result |
|---|---|
| `<launcher>` over `chain-start` and `chain-handover`, their first cases with `chain/step.ts#stepOwed` resting before the gate, and before the inspection (breaks 1 and 2), and `chain-start`'s with `chain/pull-request.ts#pullRequestOwed` false (break 3) | 5 of 5 failed on the list of commits, of stages or of the chain's rest; `chain-start`'s first case with no break passed |
| `<launcher>` over `chain-pull-request` "updates the open pull request of a branch cleared again", with `pullRequestOwed` as break 4 of `gaps.md` has it | failed: the calls of `gh` end before the list, the edit and the view |
| `<launcher>` with no step `ruling`: `chain-judgments` "has a crafter's two questions", "has a proofer's question" and "stops a parked chain", `chain-stage-questions` "are ruled on by the next daemon", `chain-handover` "commits the orchestrator's choice" | 5 of 5 failed on the missing ruling |
| `<launcher>` with no reversals in the fix pass's condition: `chain-judgments` "takes in a decision the person reversed" | failed: no fix pass follows |
| `<launcher>` with `chain-turn.ts#fixPassAct` always giving the pass: the five cases of `chain-judgments`, the one of `chain-judgment-cut` and the two of `chain-handover` that `gaps.md` names | 8 of 8 failed for the missing judgment, settlement or fold, the one of `chain-judgment-cut` already in the daemon it kills, whose settlement never comes to its commit |
| `<launcher>` with no rest for the request: `chain-handover` "rests the first work item" and "starts the work item that rested" | 2 of 2 failed |
| `<launcher>` with `run-files.ts#runFilesDecision` null: the two `.env` cases of `chain-handover` | both passed |
| `<launcher>` with `stage-outcome.ts#envDecision` left out of the stage's decisions: the same two cases | 2 of 2 failed on the missing decision |
| `<launcher>` with no refused call noted (`daemon-role-sessions.ts`): `chain-judgments` "keeps each call a role's rule refused", `chain-start` "lists a stage's session" | 2 of 2 failed on the count of refused calls |
| `<launcher>` with the earlier stages dropped at a start (`daemon-chain-start.ts`): `chain-start-stopped` "stops its one chain where a round's session fails" | failed: round 1's failed stage is gone from the list |
| `<launcher>` with `request-hold.ts#startsAtTurn` true for a chain at its route's end: `chain-handover` "starts a parked chain once" | failed: the chain is listed running after its rest |
| `<launcher>` with a build of no commit let through (`build-stages.ts`): `chain-handover` "stops the chain of the hand-over whose build fails" | failed on the chain's sentence |
| `<launcher>` with no ask of the waits at a headless session's change (`daemon-role-sessions.ts`): `chain-handover` "starts the next stage at once" | failed: no build within 30 s |
| `<launcher>` with 12 s before the second work item's build is listed: `chain-handover` "starts the work item that rested" | failed at the read of line 335; with the fix of finding 1, passed |
