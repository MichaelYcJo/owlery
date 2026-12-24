# Review round 2: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

```aicd
target: 1f435515061cf2b352e9be086bcf2f83f5b22d02, fixes 313737b62..1f4355150
```

A verifying round by the proofer of round 1. It read the closes of round 1, the issue, the whole fix diff with the code it calls, and the records the range changed. What earlier reading carried is coordinates alone. The probes Q1 to Q7 are cases of two files in the round's clone, `apps/desktop/test/test_tmp_round2.test.ts` (on `cut-stages.ts#cutStages`) and `apps/desktop/test/test_tmp_q7.test.ts` (on the `cut()` of `cut-commit.test.ts`).

## Findings

### 1. The step a stage left for the person is removed for good where the stage's record already stands on the branch in another text, and the work item goes on to its pull request without it

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-commit.ts:381`, `apps/desktop/src/daemon/cut-commit.ts:348`, `apps/desktop/src/daemon/cut-commit.ts:387`, `docs/architecture.md:487`, `docs/architecture.ko.md:487`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts -t "Q2|Q6"` in `apps/desktop`; read `apps/desktop/src/daemon/cut-commit.ts:381`, `apps/desktop/src/daemon/cut-commit.ts:387`
regression: round-1#2
recurs: round-1#1
```

Unit: `withoutKept`. The frame says that a stage taken back runs again whole and leaves its step anew; the fix of round 1's finding 2 therefore removes a step the head holds, without asking whether the records still owe the stage; the defect comes from that fix, since the function kept every block of the head before it.

Where a commit on the branch holds the stage's record in a text that is not byte for byte Owlery's, `landed` is false and the stage is taken back. The record stands, so the chain's order does not owe the stage again, and nobody leaves the step anew. The changelog promises that "The step left for you stands once". Two ways reach it:

- Q6, the plain one: the hook refuses the record of round 1, the person fixes what it complains about in that record and commits it by hand with `decisions.md`, then starts the chain. Before the start the head holds the step "Publish the page.". After it the head holds none, no round ran, and the chain went through the gate and the inspection to "Pull request #1 is open.".
- Q2: a hook rewrites the record, stages it and lets the commit pass, and the daemon ended before it removed the kept file. The result is the same.

A third way ends in the same loss, for a build (Q3, read from what stood after it): a person's line in `frame/plan.md` beside the Status cell Owlery wrote. The take-back removes the step, the build then stops because no commit holds that change, and the plan the person commits holds the cell that closes phase 1. Phase 1 never runs again, its step is gone, and the next start stops at `trail/phases/phase-1.md`.

The decision is false as well: it says "Review round 1 runs again whole", and no round 1 runs.

The fix keeps a step of the head where the head's commit already holds the stage's record. With the lines below Q2 and Q6 keep the step once, and the cases of `cut-commit`, `chain-stage-cut-worktree`, `chain-stage-refused`, `chain-build-cut`, `chain-frame-cut` and `chain-merge-cut` stay green.

```ts
// takesBack, before `text`: a commit of another hand holds the stage's record, so the records owe the stage no second time.
const recorded = kept !== null && kept.texts.length > 0 && (await Promise.all(kept.texts.map(async ({ path }) => (await fileAt(worktree, head, path)) !== (await fileAt(worktree, kept.head, path))))).every((moved) => moved);
// withoutKept(…, { merges, recorded })
const stays = (block: AddedBlock): boolean => always(block) || addedBlockIn(text, block) === "worded" || ((recorded || block.is === "question" || block.is === "decision") && addedBlockIn(committed, block) !== null);
```

It also owes: the decision's sentence and the stage's failure for that case, which say that another commit holds the record and not that the stage runs again; for a build whose `frame/plan.md` holds another text no commit holds, a stop that names the path before anything is taken back, since that stage starts no session over it anyway; a case for Q6 and one for the plan; and the sentence "A step the head holds with no such word goes" in both editions and in `frame/design.md` H4 and `## Rule changes`.

```aicd
verdict: fixed 3a3a99b73
answer: The start asks one question before anything else, `landed` in `apps/desktop/src/daemon/cut-commit.ts`: does the branch's head hold the stage's record, in any text, as the chain's order reads it for its kind. Where it does, the stage is recorded, its blocks stay, no decision says that it runs again, what no commit holds is committed, the questions get their ruling, and no refusal takes it back. The paste's `recorded` flag was not taken: a changed text at a path does not say whether the record still answers the order, and the table case shows a text that does not. The table of kinds in `apps/desktop/test/cut-commit.test.ts` holds a build's phase, a frame, a reframe, a round, a pass on a merge, on line comments and on a failed check, and an inspection, each with a text that holds and one that does not; a fix pass of a round has the cases beside it. Two exceptions to the shape. A pass on a merge whose merge stands and whose record is missing is not owed, though no record stands, so it keeps round 1's rule. A build's plan that a person committed with its cell closed is committed once more with the cell naming that commit, since the order wants the build's record commit right after the commit the cell names (`build-stages.ts#phaseCommits`), and the chain otherwise stopped there. For a build whose plan holds a change no commit holds, `takesBack` stops with the path first (Q3). What the replaced `landed` handled: a commit that stood under the kept subject with the kept texts, held by the S3 cases and "is committed no second time where its own commit stood and closed nothing". The paths into and out of the unit `withoutKept`, with `takesBack` and `finishes`, each by its case in `cut-commit.test.ts` where no file is named: the branch rewritten (S7); a word of the person's, a question or a decision the head holds, a step the head holds, a batch with no question (S7, H4); another text at the record (S8); a copy that fails (S8); a session's file gone or put back; a `.env` decision left unwritten (H4); a second refusal (S9); a refused decision (S9); a step whose id another block took; a kept file that does not read (S12); a merge that stands (`apps/desktop/test/chain-merge-cut.test.ts`, S9); the record on the branch in another text, on a rewritten branch, with the worktree's copy gone, and refused often (H4); a record that does not read; a build's plan with a person's line. Q2, Q3 and Q6 stand over the daemon in `apps/desktop/test/chain-stage-recorded.test.ts`. The mutants of the question and of what follows from it are red, six of them after `9e64f9015` added a case for each. H4, S7 and `## Rule changes` of `frame/design.md`, both editions of `docs/architecture.md`, the comments and the changelog say so.
```

### 2. A hook that rewrites the record as it refuses it makes the chain pay for the stage again at every start, and the same holds where the person fixes the record the hook complained about

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-commit.ts:233`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/changelog.md:8`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts -t Q1` in `apps/desktop`; read `apps/desktop/src/daemon/cut-commit.ts:233`
recurs: round-1#3
```

The changelog says: "Once you have fixed what the hook complains about, start its chain again: Owlery makes the same commit before it starts any agent." The stopped chain says the same. `finishes` compares the worktree's text with the texts Owlery knows, so the one act that fixes a complaint about the record, a change of the record, makes it "another text", and the stage is taken back with no second try of the commit.

A formatting hook does that change itself: it rewrites the file, refuses, and would accept the file at the next try. In Q1 such a hook adds one empty line at the record's end. Four starts gave four proofers, three commits "chore: record why a cut stage runs again", three copies said to be a text that "stood" there, and no committed round. Every stop said that the next start would make that commit again. The chain can never leave this by itself, and each start costs a stage.

The fix takes the worktree's text as the record where the commit was refused: at the retry Owlery commits it as it stands. A second refusal still takes the stage back, with the copy. With these lines Q1's second start committed the round once, started no second proofer and went on to the pull request, and the cases named in finding 1 stay green.

```ts
// finishes, over kept.texts, with `const rewritten = new Set<string>();` before the loop
const stands = textAt(join(worktree, path));
// What a hook that refused the commit, or the person who answered it, made of the record is what the next commit holds.
if (kept.refused !== null && kept.cell === null && typeof stands === "string" && !known.includes(stands)) rewritten.add(path);
else if (!known.includes(stands)) return { is: "moved", why: `${path} holds another text` };
if (!known.includes(await fileAt(worktree, head, path))) return { is: "moved", why: `${path} holds another text` };
// and where the texts are written
if (after !== null && !rewritten.has(path) && textAt(join(worktree, path)) !== after) writeRecordFile(worktree, join(worktree, path), after);
```

The run had no `kept.cell === null`; it is there because a build's plan must name the head of its new commit. It also owes a case with such a hook, and `frame/design.md` S8, which today has a refused commit taken back over any other text, against S16.

```aicd
verdict: fixed 3a3a99b73
answer: Where the commit was refused before, another text of the worktree at the record is committed as it stands, as long as it still holds what the stage recorded, for a build too: its phase record and its plan as they stand, with the Status cell written into the plan and naming the head the commit is made on (`plan-record.ts#withClosed` with `renamed`). A cell a person wrote `deferred` stays. A text that dropped what the stage recorded, as a close taken out, is taken back as another text. A record that the hook or the person left unreadable stops the chain with the reader's words, with nothing written and the kept commit left, since taking it back would pay for a stage over a slip of the pen. A second refusal takes the stage back with a copy, but a build's plan with a person's line stops the chain with the path. The paths, as in finding 1's close, gain: refused with the text as it stands, removed, without the close, unreadable, and refused twice (`cut-commit.test.ts`, "is made with the record as a hook or the person left it" and the two after it), and Q1 over the daemon for a round and a build in `chain-stage-recorded.test.ts`. S8, S16 and the changelog's list say it. C9 of #1959's frame is S17 of `frame/design.md`, with its two cases in the same file: the name's commit follows the kept one, and one refused after it leaves the stage finished.
```

### 3. A decision on a `.env` file, or a step of a pass on a merge, is written once more at each start whose take-back git refuses

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:383`, `apps/desktop/src/daemon/cut-commit.ts:350`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_q7.test.ts` in `apps/desktop`; read `apps/desktop/src/daemon/cut-commit.ts:350`, `apps/desktop/src/daemon/cut-commit.ts:383`
regression: round-1#1
recurs: round-1#1
```

Unit: `withoutKept`. The frame's H4 has each block stand once; the fix writes a block the cut left unwritten through `withAddedBlocks`, which gives it a new id where another block took its own; the defect comes from the fix, since `takesBack` leaves that block in the worktree when the decision's commit is refused, while the kept file still names the old id, so the next start finds none and adds another.

Q7: the id was taken, git refused every commit at two starts and took it at the third. The head then holds "The pass made `.env`." three times. By the same line a merge pass's step for the person would stand as often, which I read and did not run. It needs three things at once, so it is rare, and the fix is small.

The fix leaves in the worktree the text without the blocks written for that commit. With it Q7 holds the decision once.

```ts
// withoutKept gives both texts
return { stood: withReversalsBack(without, applied), written: withReversalsBack(withAddedBlocks(without, blocks.filter(always)).text, applied) };
// takesBack writes `written` with the decision, and at a refusal puts back `stood`
undone = text.stood;
```

```aicd
verdict: fixed 3a3a99b73
answer: As the paste gives it: `withoutKept` gives the text with and without the blocks written for the decision's commit, and a refusal puts back the one without them. Q7 stands in `apps/desktop/test/cut-commit.test.ts`, "holds the decision on a `.env` file once, whose id another block took", red where the refusal puts back the other text. A merge pass's step goes through the same line, read and not run in a case of its own. The paths are the list in finding 1's close.
```

### 4. The person is told that a copy of their text is kept, and not where

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/cut-commit.ts:332`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/changelog.md:9`
evidence: read `apps/desktop/src/daemon/cut-commit.ts:332`, `apps/desktop/src/daemon/taken-back-copies.ts:224`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/changelog.md:9`
regression: round-1#3
recurs: round-1#3
```

Unit: `takesBack`. The frame's S8 has the grounds name the copy from the run folder; the fix did that and nothing more; the defect comes from the fix, since no other place gives the folder.

The decision says `taken-back/1/1/files/…` "of Owlery's run folder", and the changelog says "Owlery's data folder" and "the reason names it". I found no text of the window and no document that tells a person where that folder is, and it stands in a hidden place of the system. The text is then lost to a person who does not know Owlery's code. The copies of a merge are named by their whole path in the chain's sentence (`copySays`).

`decisions.md` is committed and rightly holds no path of a machine. The stage's failure is not committed, and the chain lists it, so it can hold the path:

```ts
// takesBack gives its copies, and finishCut lists them
lists(afterFailure(`the commit of its record was taken back${copySays(copies)}, and …`));
```

It also owes the changelog one name for the folder and the place where the path stands.

```aicd
verdict: fixed 3a3a99b73
answer: `takesBack` gives its copies, and the failure the chain lists the stage with names each by its whole path through `copySays`, which `failureForAgent` strips from what an agent is handed. `decisions.md` still names the copy from the run folder and no path of the machine. The case "names the whole path of a copy it kept in the stage's failure" holds the three. The sentence opens "Owlery took back the commit of its record" so that the clause of the copy reads on from it. The changelog calls the folder Owlery's run folder in its one place and says where the path stands. The paths are the list in finding 1's close.
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: a pass on a merge that stands keeps its step and its decision, and its question gets its ruling. The S9 case goes red when the ruling's call is taken out. A pass whose merge a rewrite took away is taken back as any stage, and leaves its step anew. Finding 3 is a rare seam beside it.

```aicd
confirms: round-1#2
```

What holds: the step no longer stands twice where a commit of the person's word carried it and the stage runs again. Finding 1 is the case where the stage does not run again.

```aicd
confirms: round-1#3
```

What holds: the text is copied before the first write, a link is copied as a link (Q5), a text the head holds needs no copy, and a copy that fails stops the chain with the path. The copy goes when the work item is deleted, and the delete's list of losses names it.

```aicd
confirms: round-1#4
```

What holds: a session's file that is gone or put back has the stage run again, for a build and a frame. A file the session renamed or deleted, one a person edited, and one another commit holds do not read as gone. A session's file that a hook rewrites still differs from the head, so it reads as left.

```aicd
confirms: round-1#5
```

What holds: the second framer's new questions reach the person and the chain parks. Read, not run, for a request of several work items: `request-hold.ts#holdSays` reads the open questions at each step that builds, so the others rest with "The work item waits for its request's answers", and the answer starts them.

What matched: the four limits the build leaves. A step marked taken that gets a second beside it is said in the changelog. The same question asked in other words needs no more than the changelog's line on what is asked again, since the person sees it as a question and loses nothing. A tracked file missing from the worktree needs no saying, since the commit then shows its removal, and reading it otherwise would undo a session's own delete. A staged text that differs from the worktree's needs no saying: it takes a person who staged one text of Owlery's record and then wrote another, and the later one is copied.

What matched: `batch: none` goes and is written again, a question the head holds stays, and a third refusal is the first of a new kept commit, as after any stage that ran.

What matched: both editions of `docs/architecture.md` line 487 say one thing, and it is the text of `## Rule changes`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` (977 lines) holds the loop over the steps a chain owes, and the fixes did not grow it.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` (829 lines) holds the start of a chain, and the work changes comments there alone.

One subject: `apps/desktop/test/chain-judgments.test.ts` (854 lines) holds the chain's judged rounds and passes, and the work alters one case's setting.

One subject: `apps/desktop/test/chain-prompts.test.ts` (856 lines) holds the texts and subjects of the chain, and the work adds one subject.

The lines `case-candidates.mjs --new` prints are the seven of round 1, and none is new:

- `chain-build-cut.test.ts:109` with `chain-inspection-cut.test.ts:67`: both stand, since a build writes a Status cell and an inspection names a verdict.
- `chain-frame-cut.test.ts:95` with `chain-inspection-cut.test.ts:67`: both stand, since a frame's commit carries its session's files and a batch.
- `chain-build-cut.test.ts:109` with `chain-frame-cut.test.ts:95`: both stand, for the reasons above.
- `chain-route-left.test.ts:108` with `chain-stage-cut.test.ts:59`: both stand, since a route's judgment is found in the records and a stage's commit in the run folder.
- `chain-judgment-cut.test.ts:210` with `chain-route-left.test.ts:108`: both stand from before this work.
- `chain-judgment-cut.test.ts:210` with `chain-stage-cut.test.ts:59`: both stand, for the reason of the route's line.
- `chain-judgments.test.ts:100` with `comment-stages.test.ts:161`: both stand, since each function holds a put-back of its own.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified*, row 1 | the orchestrator's broad run |
| The runs with a real agent, and the screenshot run | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified* | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` | exit 0, each probe printing what stood |
| Q1: a `pre-commit` hook that adds an empty last line to a staged round record that lacks one, and exits 1 where it changed a file; the chain started four times | four rounds run, none committed, three decisions, three copies |
| Q2: a round cut in its commit; the same hook stages its change and passes; the commit made by hand under the round's own subject, then the next daemon | the step on the head before the start, none after it; the inspector alone started; the pull request opened |
| Q3: a build's phase 1 cut in its commit, a line added to `frame/plan.md`; the chain started, the plan committed, the chain started again | both starts stop with no session, at the plan and then at `trail/phases/phase-1.md`; the head holds no step |
| Q5: a link put at the round's record after the cut | copied as a link, the round ran again and stopped, since a link stands at the path |
| Q6: the round's commit refused once, an empty line added to the record, both files committed by hand under another subject, the chain started | the step on the head before the start, none after it; no round ran; the pull request opened |
| Q7: a kept fix pass whose `.env` decision's id another block took; every commit refused at two finishings, none at the third | the `.env` decision three times on the head |
| Q1, Q2, Q6 and Q7 with the lines of findings 1 to 3, then `cut-commit`, `chain-stage-cut-worktree`, `chain-stage-refused`, `chain-build-cut`, `chain-merge-cut` and `chain-frame-cut` | each probe as its finding says, and the existing cases passed |
| `node scripts/test-in-electron.mjs` on `cut-commit`, `chain-stage-cut-worktree`, `chain-build-cut`, `chain-merge-cut`, `chain-frame-cut` and `frame-batch` at the target, which hold round 1's P1 to P6 as cases | 62 passed |
| `agentic mutate apps/desktop/src/daemon/cut-commit.ts` with the ruling of a merge that stands left out, on `chain-merge-cut` and `cut-commit` | red on the S9 case |
| `agentic mutate apps/desktop/src/daemon/stages-before-build.ts` with `after` not passed to `batchAtFrame`, on `chain-frame-cut`, `frame-batch` and `stages-before-build` | survived, 51 passed. No finding: `frame-batch.test.ts` holds what the value does, and the call is one argument |
