# Design: the gh stand-in of chain-run notes a call before it reads its answer (#1444)

## Grounding

The tree as read at `90c6132ee`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names the producer: the order of steps inside the suite's own stand-in, which is what the issue asks to change. The frame changes that order as the issue asks (*Scope* items 1 to 4), and a wait, a retry or a rerun is no row of this frame, since no case is reported failing and the producer is in reach. |
| `docs/testing.md` *Waits*, the rule that opens **A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come** | A case holds a `gh` answer until it has read, then lets it go. That is the held answer of the stand-in, whose call reads its answer after its release. *Scope* item 2 keeps that arm as it stands (G2). |
| `docs/testing.md` *Waits*, the rule that opens **A case waits on a state it can read** | The cases of *Scope* item 6 order the count, the change of the answer and the call's answer by states they read, and by no fixed time. |
| `docs/testing.md` *The runs of a work item*, the rule that opens **A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once before it hands back** | The phase's *Verified by* cell in `frame/plan.md` names a slowed run of the stand-in's own test file and of the daemon files that set its answers. |

**G1. What produces the symptom: the stand-in counts a call before it takes its answer** (read, and executed). In `apps/desktop/test/chain-run.ts`, the script `ghStandIn` writes takes a lock, numbers the call, writes its arguments, its environment and, for a held call, its process id, writes the count, and lets the lock go. Only after that does it copy the file its `--body-file` names and read the files the case's `answer` wrote for its kind: `seconds`, `hangs`, `stubborn`, `err`, `out` and `exit`. `calls()` lists a call once the count names it. So a case that waits for `calls()` to list a call, and then sets the next answer of the same kind, changes what that call answers wherever the call has not yet read its files. The probe `test_tmp_1444_order.test.ts` (executed, in a `git clone --no-local` of the worktree at `90c6132ee` in the framer's scratch, run with `node scripts/test-in-electron.mjs test/test_tmp_1444_order.test.ts` in `apps/desktop` there) set the answer of `view` to `seconds: 1`, `out: "first\n"`, `err: "warned\n"`, `exit: 3`, started one `gh pr view`, waited until `calls()` listed it, and set the answer to `out: "second\n"`. The call printed `{"code":0,"out":"second\n","err":""}`: the out of the second answer, and neither the error nor the exit code of the first, which it was counted under.

**G2. The held arm reads its answer after its release, and cases stand on that** (read, and executed). The stand-in's doc of `GhAnswer` says a held call "answers as the kind's answer says at that moment" of its release. The case of `apps/desktop/test/daemon-merge-pull-request.test.ts` that opens "keeps what a press read while a read of the watch asked gh" and the case of `apps/desktop/test/chain-pull-request.test.ts` whose comment opens "The watch's read a `readLists` starts is held until the stage below has stored" each hold a call, set its kind's answer while it is held, release it, and assert what the released call answered. The probe of G1 held one `gh pr view`, set `out: "after\n"` once `heldBy(1)` named it, and released it. The call printed `after`.

**G3. What a case reads of a call that the count names before it stands** (read). The members are listed by taking the script of G1 apart, step by step, from the count onwards: the lock's release; the copy of the `--body-file`; the refusal with exit 97 of a call that is none of `GH_CALLS`; a held call's wait for its release; the reads of `stubborn`, `hangs` and `seconds`; the prints of `err` and `out`, or the kind's default; the exit code. A case reads two of them through `GhStandIn`: the body, through `bodies()`, and the answer, through what the call prints and its exit code. The refusal turns on the arguments alone, which stand at the count, and the held wait is the arm of G2. So the body and the answer are the members, and *Scope* items 1 and 3 move both before the count.

**G4. The case's setting of an answer is several writes, which a call can read between** (read). `GhStandIn#answer` removes each of the seven files of the kind's answer and then writes each part the answer gives, one file at a time, and it takes no lock. A call that reads the kind's files while `answer` runs can take parts of the answer before and parts of the answer after, such as one answer's `out` and the other's `exit`. Nothing in the tree orders the two, and no probe was run: the window is a few writes of the case's own process, which no state a case reads can open on demand.

**G5. The readers hold with the order changed** (executed, a structural assumption of the plan). `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` printed 64 test files. `grep -l` for `.answer(` and `answer("` over them printed 16. In the clone of G1, the stand-in was changed to take a call's answer and body under the lock before the count, for a call that no held answer holds. Then `node scripts/test-in-electron.mjs` ran the 13 of the 16 files whose layer is `process`, `daemon` or `pty`, with the probe file: `chain-pane.test.ts`, `chain-pull-request.test.ts`, `daemon-line-comments.test.ts`, `daemon-merge-pull-request.test.ts`, `daemon-new-inspection.test.ts`, `daemon-open-pull-request.test.ts`, `daemon-prerequisites.test.ts`, `daemon-pull-request-comments.test.ts`, `daemon-pull-request-retry.test.ts`, `daemon-pull-request.test.ts`, `gh-stand-in.test.ts`, `pull-request-send-head.test.ts` and `shot-links-stage.test.ts`. The run printed `Test Files  14 passed (14)` and `Tests  168 passed (168)`, and the probe of G1 then printed `{"code":3,"out":"first\n","err":"warned\n"}`, and its held call still printed `after`. The same files with `OWLERY_TEST_SLOW=1` printed the same two lines and the same two answers of the probe. The three files of the layer `app`, `merge-pull-request-view.test.ts`, `open-pull-request-view.test.ts` and `pull-request-comments-view.test.ts`, were not run (unverified; the phase's run of *Verified by* answers it).

**G6. Two cases read the stand-in's folder by its file names** (executed: `git grep` over `apps/desktop/test` for the folder's names `"count"`, `answer-`, `released-`, `held-` and `"lock"`). `apps/desktop/test/gh-stand-in.test.ts` makes and removes the folder's `lock` to hold a call at its lock, and `apps/desktop/test/daemon-pull-request.test.ts` reads that `released-view` stands. Every other case reads the stand-in through the functions of `GhStandIn`. `apps/desktop/test/worlds.ts` copies a world's folder, the stand-in's folder among them, as folders, files and links alone, and writes the copy's folder name in place of the world's in each file that names it.

**G7. #1407 gave the other stand-in for `gh` the same order, and left this one for its held arm** (read). `apps/desktop/test/github-stand-in.ts`, `githubStandIn`, copies a call's answer before it notes the call, as its header comment states, and `apps/desktop/test/github-stand-in.test.ts` holds that order with one case. #1407's frame, read on 2026-12-18 from its branch on `origin`, rejected the same change for `ghStandIn` because its held calls read their answer after their release. This frame keeps that arm (G2) and changes the other.

**G8. Other stand-ins of the suite that answer from files a case sets** (executed: `git grep -l 'standIn('` over the helpers of `apps/desktop/test` that are no test file, each file it printed read for a function that sets an answer). `apps/desktop/test/creation-issues-cases.ts`, `issueGh`, and `apps/desktop/test/release-gh.ts`, `releaseGh`, append a call to `calls` before they read the files of its answer, and `githubStandIn`'s `answer` is several writes, as G4 states of this stand-in. The search reaches the helpers alone: a stand-in written inside a test file is not in it.

**G9. No document of the policy root states what the stand-in does** (executed: `git grep -n -e ghStandIn -e 'chain-run.ts#gh' -e 'stand-in for \`gh\` the chain'` over `docs`, `apps/desktop/src`, `scripts`, `apps/desktop/scripts` and `CLAUDE.md` printed nothing). The places that state it are the stand-in's own doc comments and the comments of its script, which *Scope* item 5 names.

**G10. The bound on a file's size** (executed: `wc -l` at `90c6132ee`; read: `scripts/file-sizes.mjs`). The guide stands at 800 lines and the limit at 1,000. `apps/desktop/test/chain-run.ts` holds 583 lines and `apps/desktop/test/gh-stand-in.test.ts` 171, so the work takes neither near the guide.

## Scope

1. **A call that no held answer holds takes its answer when the count names it**, in the script of `apps/desktop/test/chain-run.ts`, `ghStandIn`, as H1 states (A1, A5).
2. **A held call takes its answer after its release, as it does now** (A2). The cases of G2 keep their steps and assertions.
3. **A call's body stands when the count names it** (A3): the copy of its `--body-file` moves before the count, so every note a case reads of a call stands once `calls()` lists it (G3).
4. **A call takes one whole answer** (A4): the case's `answer` makes its answer stand in one step, so a call takes all the parts of one `answer` and never parts of two (G4). How it does so is the build's, within the bounds of `frame/plan.md` *Alternatives considered*.
5. **The stand-in's doc comments state the order**: the doc of `GhAnswer`, of `GhStandIn#answer` and of `ghStandIn`, and the comments of the script that say when the count names a call.
6. **Cases pin A1 and A2** in the stand-in's own test file, `apps/desktop/test/gh-stand-in.test.ts`. A1's case is shown red against the stand-in at `90c6132ee` with `agentic red`. A2's case passes there, so it is shown red against a break that takes a held call's answer at the count too, with `agentic mutate`.
7. **Out of scope: the other stand-ins of G8.** They are other helpers with other readers, and the issue names this one. They are drafted as a follow-up.
8. **Out of scope: the cases that read the stand-in.** No case's steps or assertions change (G5). A case that a sibling work item adds and that sets an answer after a call's count meets H1 at its merge, as `frame/plan.md` *Overlap with the release* states.
9. **Out of scope: #1335.** Its case counts a read of the pull request watch among the calls of a merge press. That read is a call of its own, which this order does not move, so this work does not answer #1335.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A counted call keeps its answer | Given a call of the stand-in that no held answer holds, counted while the answer of its kind is X, when the case sets the answer Y for the kind after `calls()` lists the call and before the call answers, then the call waits X's `seconds`, writes X's `err`, prints X's `out` and exits with X's `exit`, and the next call of the kind answers with Y. | The case of *Scope* item 6, which orders the count, the change and the answer by states it reads, seen red against the stand-in at `90c6132ee`. |
| A2. A held call answers as its answer stands at its release | Given a call that a held answer holds, when the case sets the answer Y for its kind while `heldBy` names the call, and then releases the kind, then the call answers with Y. | The case of *Scope* item 6, seen red against the break that takes a held call's answer at the count; and the cases of G2, plain and slowed. |
| A3. A call's body stands when it is counted | Given a call with a `--body-file`, when `calls()` lists it, then `bodies()` gives the file's text for it, and no null. | Read by the proofer in the script; no case drives it, since no state a case reads opens the window between the count and the copy. |
| A4. A call takes a whole answer | Given the case sets the answer Y for a kind while a call of the kind takes the answer X, then the call answers with all of X or all of Y. | Read by the proofer in the script and in `answer`; no case drives it, for the reason G4 gives. |
| A5. Calls counted at once each keep their own answer | Given two calls of one kind, counted under the answers X and Y in turn, when both answer, then the first answers with X and the second with Y, whichever answers first. | Read by the proofer: each call's answer is its own, by its number. |
| A6. A call ended while it takes its answer leaves nothing a later call takes | Given the daemon's close ends a call while it holds the lock, when the next call takes the same number, then that call takes the answer as it stands, and nothing the ended call left. | Read by the proofer in the script; the lock's cases of `gh-stand-in.test.ts` run as before. |
| A7. Every case that reads the stand-in holds as before | Given the stand-in of *Scope* items 1 to 4, when the 16 files of G5 run, then each case passes with its steps and assertions as they stand, a held call's process id named by `heldBy` once `calls()` lists it, and the lock and `released-<kind>` that G6's cases read where they stand now. | The 16 files of G5, plain; the files among them of the layers `process`, `daemon` and `pty` with `OWLERY_TEST_SLOW=1`. |

## User flow

The work changes no flow a user follows: it changes one stand-in of the test suite and adds cases.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/test/chain-run.ts`, `ghStandIn`. A call's answer is the parts that one `answer` of its kind set: `out`, `err`, `seconds`, `exit`, `hangs` and `stubborn`, all from the same `answer` and never from two. A call that no held answer holds takes its answer when the count names it, under the lock that numbers it and before `calls()` lists it, so an `answer` the case makes once `calls()` lists the call reaches the calls counted after it and not that call. A call that a held answer holds takes its answer after the case's `release` of its kind, as the answer stands at that moment. Once `calls()` lists a call, its arguments, its environment, its body (`bodies()`) and, for a held call, its process id (`heldBy`) stand. Where the answer a call took gives no `out`, the call prints the kind's default as it does now, made when it answers, so the default of `pr view` reads the head from git then. Each call answers with the answer it took, by its own number, whichever call answers first. The folder's `lock`, its `released-<kind>` and the functions of `GhStandIn` keep their names and their meaning. | The cases of the 16 files of G5, the cases of *Scope* item 6, and the cases the release's other work items add that set an answer of this stand-in. |

## What the daemon could do beyond the issue

- **Beyond the scope.** A change of a helper that many test files read, as this one is read by 64, changes what each open work item's new cases stand on. The daemon sees every open work item's branch, so it could list, for a helper that one work item changes, the open work items whose branches add cases reading it, with `node apps/desktop/scripts/tests-reading.mjs` run on each branch. The orchestrator now finds them by reading each sibling's issue for *Overlap with the release*. Drafted as a follow-up.
- **Beyond the scope.** The daemon reads every broad gate's lines on the machine. Where one test file fails in a run and passes in the rerun with no change it reads, in more than one work item, the daemon could name it to the orchestrator as a file that reads the machine's speed, which is how #1407 and #1335 were found by hand. #1407's frame drafted the same follow-up, so the draft names it as one to merge with that draft, not a second issue.
- No part is inside the scope and cheap: each changes the daemon, and the issue asks for a change of the suite's stand-in alone.

## Rule changes

- nothing
  why: No document of the policy root states what the stand-in does (G9), and the held arm the work keeps is the one `docs/testing.md` *Waits* already reads.

## Removes

- nothing
  why: The work removes no case, no rule and no reader. It changes when the stand-in takes a call's answer and body, and every case keeps its steps and assertions (A7).

Framed 2026-12-18 by framer, before the build.
