# Review round 5: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: ca83b5515725c71193a11ebbce1f91fe69e68b71, fixes beab677d0..ca83b5515
```

This is the fourth verifying round of the first pull request, phases 1 and 2, over the repair of the two reasons the inspection gave for withholding. Round 4 left no finding open. "The state" is `ChainStage.recordsLeft`, which a stage gets when Owlery put nothing back.

## Findings

None.

## What was answered

**The press that opens the pull request is held in each state the inspection named.** The inspector's probe was run again through a live chain, in which a fix pass's agent commits a round's record, a gate's record, a `cleared` verdict and a step marked `taken`. Nothing reached the remote and no pull request was opened by a press.

- With Owlery's commit refused by a hook, the press makes that commit, says so and opens nothing. The next press is refused, since the head then holds no inspection.
- After a worktree that left the branch, each press says that the chain looks at the records first when it is started again.
- In both, the chain's next start reviews the work, inspects it and opens the pull request with the verdict of its own inspector.
- After a build that the daemon's end cut, whose agent had committed the same verdict, each press names the record and says to put it right in a commit of the person's own and start the chain again. This holds from the next daemon's first moment, before its chain has stopped. The inspection's note on a cut build and the press is so reached and stated: `trail/phases/phase-2.md`, row 6 of the states, `changelog.md` and both editions of `docs/architecture.md`.
- After a cut stage other than a build, nothing holds the press or the chain back from what the agent committed. `changelog.md`, `gaps.md` and row 7 of that table leave it to the second part.

**The fix costs nothing elsewhere, as far as read and run.**

- A press on work that owes nothing takes one turn of the worktree, as before: `holdsTaking` reads files of the run folder and the record, and no git. A press where a kept commit owes nothing more asks once in a turn of its own and then opens at the same press (`apps/desktop/test/pull-request-left.test.ts`).
- Between the two turns of a press another act can take the worktree. The press makes each of its checks again in its second turn, and asks again where the chain has a newer stage (`apps/desktop/src/daemon/daemon-open-pull-request.ts:222`). A chain that runs then refuses it, as before.
- The way out is there. A stopped chain offers its start also at a head that reads cleared (`apps/desktop/src/shared/new-inspection.ts`), so the press names an act the person can take.
- The rewrite of the body asks at each read of the watch and keeps no rest after a wait, so it goes at the first read after the wait ends. The probe showed the sentence while the state stood, and none after the chain's start, which wrote the body itself. Where nothing is owed, the body is written at the first read. A read that ends while the chain runs stores nothing, so no wait for the chain is shown as the person's.
- A merge asks as before, with the same words: `beforeMerge` gives `beforeTaking` the merge's words, and still takes the worktree's turn only where it is free.

**The table of readers of the head misses none.** It was checked against each push of Owlery's, each call of `gh` that creates, edits or merges a pull request, and each call that writes through GitHub's API, in `apps/desktop/src/daemon/`. A pull request's body is sent by the chain's stage, the press and the watch's rewrite alone, and the last two now ask. The calls through the API write milestones and releases. A push from the Changes tab is the person's own act, and the changelog says that it sends the agent's change.

**The changelog's sentence on the background part's end now says what the code does.** The two stops it names are `apps/desktop/src/daemon/build-stages.ts:326` and `apps/desktop/src/daemon/loose-records.ts`. A record of a round that an agent other than a fix pass's left with no commit stops the chain too, with the file named and what to do, which the sentence leaves out.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch of the pull request, and the lines added are one more question before its rewrite of the body.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

Cases that drive another program:

- `apps/desktop/test/pull-request-left.test.ts` "is refused %s while Owlery put nothing back": each press stands on the lists the daemon sent first, and the second on the answer to the first; the reads stand on the last answer
- `apps/desktop/test/pull-request-left.test.ts` "gives the head its record back first where that commit waits, sends nothing at that press": the second press and the reads each stand on the answer before them
- `apps/desktop/test/pull-request-left.test.ts` "opens the pull request of a hotfix branch at the press after that commit": as the one before
- `apps/desktop/test/pull-request-left.test.ts` "opens the pull request at the first press": the reads stand on the answer
- `apps/desktop/test/pull-request-left.test.ts` "sends nothing while that commit cannot stand": the checkout and the hook each stand on the answer of the press before them, and the reads on the last answer
- `apps/desktop/test/pull-request-left.test.ts` "sends no body at a head it put nothing back at": the reads stand on the lists that carry the sentence, shown reached by the wait in `watched`, and on the answer to `readLists`, which comes once that read of the pull request ended
- `apps/desktop/test/pull-request-left.test.ts` "gives the head its record back first where that commit waits, and sends no body then": as the one before
- `apps/desktop/test/pull-request-left.test.ts` "says why a later try failed": the read stands on the sentence that takes the stored one's place, shown reached by its wait
- none in `apps/desktop/test/cut-stage-files.test.ts`

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Why | Who answers |
|---|---|---|
| The whole suite at the head | `gaps.md`, *Not verified* | the broad run |

## Probes

Each probe drove a real daemon on real git, with the stand-in session and the stand-in for `gh`, in a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r5a.test.ts`: the inspector's three cases of the press, with a second press in each, and a build cut after its agent committed a `cleared` verdict, pressed as the next daemon stands and twice after its chain stopped | No press opened a pull request from the agent's verdict. The cut build's case was run again with the route that takes an inspection, since at first the route took none and the press was refused for that alone |
| `node scripts/test-in-electron.mjs test/test_tmp_r5b.test.ts`: the rewrite of the body where a kept commit owes nothing, and while nothing was put back, with the chain started after it | The first writes the body once. The second writes none and gives the sentence, and after the start the pull request carries the inspection, with no sentence and no hold left |
