# Review round 1: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

```aicd
target: 313737b6220f5d8f2dd1724d28a28a5809d721bc against origin/release/next
```

The round read issue #1940, which holds no comment, then the code and its tests, then the records. The probes P1 to P6 below are cases of one file, `apps/desktop/test/test_tmp_round1.test.ts`, in the round's clone. Each cuts a stage with `apps/desktop/test/cut-stages.ts#cutStages`, changes what stands as a person would, and starts the chain again.

## Findings

### 1. A merge record taken back also removes the step the crafter left for the person and drops its question, and no pass runs again that could leave them

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:321`, `apps/desktop/src/daemon/cut-commit.ts:139`, `apps/desktop/test/chain-merge-cut.test.ts:99`, `docs/architecture.md:487`, `docs/architecture.ko.md:487`
evidence: executed `node scripts/test-in-electron.mjs test/chain-merge-cut.test.ts` in `apps/desktop`, whose S9 case passes with `steps: []` and no ruling; read `apps/desktop/src/daemon/cut-commit.ts:139`, `apps/desktop/src/daemon/cut-commit.ts:321`, `apps/desktop/src/daemon/merge-pass-stages.ts:315`
```

Why it matters: a take-back removes the blocks of a stage because the stage runs again and leaves them anew. The pass on a merge of the base does not run again (`tookMerge`), yet `withoutKept` removes its step like any other, and `finishCut` returns without reading `then.asks`. The case at `chain-merge-cut.test.ts:99` holds a crafter that leaves "Publish the page." and asks a question. After the second refusal the head holds no step and no ruling, and the pass count stays 1.

The person is not told. The decision says that the merge stands with no record, and names neither the step nor the question. `gaps.md` *Not done* and `changelog.md` do not name the loss either. A step is an act that only the person can do, so the work item then reaches its end with that act undone. This is also a regression for the step: at the base, `recordMerge` removed the record's file alone, and the step stayed in `decisions.md` for the next commit.

The fix keeps every block of such a pass and has its questions ruled on. It also owes the S9 case, the sentence on the merge in both editions of the document and in `frame/design.md` `## Rule changes`, H4, and the changelog's sentence on the merge.

```ts
// cut-commit.ts, withoutKept: no later session leaves the blocks of a merge pass again, so they stay.
function withoutKept(text: string, committed: string, kept: KeptCommit): string {
  const { blocks, applied } = kept;
  const stays = (block: AddedBlock): boolean => tookMerge(kept) || addedBlockIn(text, block) === "worded" || addedBlockIn(committed, block) !== null || (block.is === "decision" && readDecisionRecord(block.text).decisions.some(({ kind }) => kind === "local"));
  return withReversalsBack(blocks.filter((block) => !stays(block)).reduce(withoutAddedBlock, text), applied);
}

// cut-commit.ts, finishCut, in the branch of `said` and `moved`, after dropKeptCommit: the merge pass's questions get their ruling, since no pass asks them again.
if (tookMerge(kept) && kept.then.asks !== null) {
  await acts.ruling(held, directory, relative(item.worktree, directory), kept.then.asks);
  return true;
}
return false;
```

```aicd
verdict: fixed f43d23825
answer: A take-back keeps each block of a pass on a merge that stands, writes one the cut left unwritten, and has the questions of the pass ruled on, since `finishCut` then calls the ruling and gives true. The merge stands where the branch holds the base's commit its record names (`tookMerge`, read from the kept record's text), so a pass whose merge a rewrite of the branch took away is taken back as any stage is, and leaves its step anew. The S9 case of `apps/desktop/test/chain-merge-cut.test.ts` expects the step and the ruling, and a second case there holds the rewritten branch. Each turns red with its part of the fix taken out. The paste-ready fix was written anew for the unwritten block and the rewritten branch. The sentence of `trail/phases/phase-3.md` on what the merge pass does names neither, and H4 and S9 of `frame/design.md` now do. The files outside `location:` the fix changed are `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/frame/design.md` and its `changelog.md`.
```

### 2. A step stands twice after a second refusal where a word of the person's was committed in between

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:322`, `apps/desktop/test/cut-commit.test.ts:142`, `docs/architecture.md:487`, `docs/architecture.ko.md:487`
evidence: executed probe P3, `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`; executed `git grep -n -E "one that the head holds|a block the head holds|one the head holds|each the head holds|head에 있는 블록" -- docs apps/desktop agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole`
```

Why it matters: the issue's first *Done when* item is that the head holds the stage's step once. After a refusal the chain stops and waits for a person, and that is when a person acts on the work item. Any word they give, such as a mark on one step, commits the whole `decisions.md`, so each block of the kept commit reaches the head. The take-back then keeps "one the head holds", and the stage runs again and leaves its steps once more.

P3 ran a round that left two steps, marked the first one taken, and refused the round's commit again. The head then held "Publish the page." `taken`, "Tell the readers." `left`, "Publish the page." `left` and "Tell the readers." `left`. The person never touched "Tell the readers.", and would do it twice. H4 of `frame/design.md` and its `## Rule changes` fix the rule that causes it. The take-back commits `decisions.md` anyway, so it can take such a step out of the head as well.

The fix lets a step go unless it carries a word. A question or a decision the head holds still stays, because a batch the person answered in part would otherwise lose its open questions. Finding 1's fix stands in front of this condition. A step that stands `taken` still gets a second one beside it. The sentence the stage is listed as failed with reaches the next pass (`chain/step.ts#failedPass`), and naming the taken steps there would let that session leave them out.

The search printed the module's comment, the case, H4, both paragraphs of `## Rule changes` and both editions of the document. It is a sample, since a statement in other words escapes it. The fix owes each of them.

```ts
// cut-commit.ts, withoutKept: a step the head holds with no word of the person's goes too, since the stage leaves it again and the decision's commit carries the record.
const stays = (block: AddedBlock): boolean =>
  addedBlockIn(text, block) === "worded" ||
  (block.is !== "step" && addedBlockIn(committed, block) !== null) ||
  (block.is === "decision" && readDecisionRecord(block.text).decisions.some(({ kind }) => kind === "local"));
```

```aicd
verdict: fixed f43d23825
answer: A step the head holds with no word goes, and the decision's commit carries that, while a question or a decision the head holds stays. The block of a batch that held no question goes with the step, since the frame writes its batch again and could add no question beside it. The case over the chain is P3's in `apps/desktop/test/chain-stage-cut-worktree.test.ts`, and `apps/desktop/test/cut-commit.test.ts` holds each kind of block. A step that stands `taken` still gets a second one beside it, which the changelog's *What to know* says. The search of `evidence:` prints outside this record only lines of other subjects, of `apps/desktop/src/daemon/daemon-reads.ts` and of cases on the gate, a merge's reads, a record file, the merge record, the watch and a left judgment of the route, and none that states the old rule.
```

### 3. The text a person wrote into the stage's record is overwritten in the same start that says it is kept

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-commit.ts:217`, `apps/desktop/src/daemon/cut-commit.ts:301`, `apps/desktop/src/daemon/build-stages.ts:448`, `apps/desktop/src/daemon/build-stages.ts:500`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/changelog.md:9`
evidence: executed probes P4 and P5, `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`; read `apps/desktop/src/daemon/build-stages.ts:448`, `apps/desktop/src/daemon/build-stages.ts:500`
```

Why it matters: S8 says that the other text at a path of `texts` "stays as it stands", and the changelog says that Owlery "keeps what you wrote, and runs the stage again". The take-back does leave the text. The stage it then runs writes over it. `recordRound` writes the new `round-1.md` without looking at what stands there, and `fixPassStage` writes the committed record back over the worktree's before its session.

P4 put a person's text at the round's record after the cut, and P5 added a person's line to the record of a fix pass. After the one start that followed, neither text stood in the worktree or in any commit of the clone. The decision Owlery commits says that the path "holds another text", and does not say that the text is gone. The unit case of S8 in `cut-commit.test.ts` ends before the stage runs again, so it cannot show this. The base also wrote over such a text, but this change is the first to find it, to act on it and to promise the person that it is kept.

`taken-back-copies.ts` already keeps what a person wrote in a merge that is taken back, names it to the person, and removes it with the work item. Where the worktree's text at a path of `texts` is none that `finishes` knows and differs from the head's, `takesBack` should copy that file with it before the stage runs, and the decision's grounds should name the copy. Its path must not be an absolute path of the machine in a committed record, so the grounds name it from the run folder. Where the copy cannot be made, the chain should stop with the path and start no session. Cases over the chain for a round and for a fix pass hold it: after the start ends, the text stands in the copy. The changelog then says where the text went.

```text
takesBack(held, directory, kept, ...), before the first write:
  for each { path } of kept.texts:
    stands = the worktree's text at path
    known  = [before, after, the text at kept.head, the text at the head]
    where stands is neither null nor one of known:
      copy the file through taken-back-copies.ts   # NAME NOT CHECKED: which function makes a copy of one file outside a merge
      the decision's grounds end with: "What stood at <path> is kept in <copy, from the run folder>."
      a copy that fails throws a ChainStop that names <path>, with the kept commit left
```

```aicd
verdict: fixed f43d23825
answer: `takesBack` copies such a text through `taken-back-copies.ts#keepCopy`, which takes one file as it takes a merge's, so no second mechanism was built. It is copied where the worktree's text at a path of `texts` is none of the two kept, the kept head's and the head's, before the first write, and the decision's grounds name the copy from the run folder. A copy that fails stops the chain with the path, the kept commit left and no session started, and a copy goes again where the decision's commit is refused, since the text still stands. The cases for a round and for a fix pass stand in `apps/desktop/test/chain-stage-cut-worktree.test.ts`, and the failing copy, the refused decision and a text the head holds too in `apps/desktop/test/cut-commit.test.ts`. The mutant that dropped the head's text from the four survived until the last of these. The mutant that emptied the list of copies after its use is equivalent, since nothing reads the list then. The log's sentences of the module and the comments on what a copy holds say so too.
```

### 4. A kept commit is made without the files the stage's session left, where the person cleaned the worktree meanwhile, and the stage reads as finished

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:215`, `apps/desktop/src/daemon/cut-commit.ts:245`
evidence: executed probes P1 and P2, `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`; read `apps/desktop/src/daemon/cut-commit.ts:245`
```

Why it matters: H1 keeps the texts Owlery gives, and only the paths of the files the session left. `finishes` checks `texts` alone, and `commitsLoose` drops each path that is not loose. So a path whose file is gone is left out without a word. A person who meets a refused commit, or the uncommitted files of a cut, can well clean the work item's folder. The changelog itself says that a cut build stopped "until you cleaned up its worktree by hand".

P1 cleaned the folder after a build was cut. The next start committed "chore: record phase 1 of the build" with `decisions.md` and `frame/plan.md`, closed the phase's Status cell, and listed the build finished. No `trail/phases/phase-1.md` stands on the branch, though `recordBuild` refuses a build that leaves none. P2 did the same with a frame. The start committed "chore: record the frame of the work item" with `decisions.md` alone and listed the frame finished. The records still owed a frame, so a second framer ran in that start, and the head holds "Publish the page." twice. That is the issue's symptom, with the stage paid for twice and no decision that says why.

The fix reads each path the session left before it writes anything, and takes the kept commit back where one is gone. A file the session itself deleted is held by the kept head, so it does not count. A tracked file that was put back to its committed text, as a stash leaves the reframe's `design.md`, needs one fact more: which paths were uncommitted when the commit was kept. The fix pass owes that too, either as a field of H1 or by reading the path as gone where the worktree and the head both hold the kept head's text.

```ts
// cut-commit.ts, finishes, after the loop over kept.texts. Precondition: a path is relative to the worktree's top and names no link that leaves it, as `uncommittedPaths` gave it. `existsSync` is imported from node:fs.
const given = new Set([...kept.texts.map(({ path }) => path), relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/")]);
for (const path of kept.paths.filter((each) => !given.has(each))) {
  if (existsSync(join(worktree, path))) continue;
  if ((await fileAt(worktree, kept.head, path)) === null && (await fileAt(worktree, head, path)) === null) return { is: "moved", why: `${path}, which the stage left, no longer stands` };
}
```

```aicd
verdict: fixed f43d23825
answer: `finishes` reads each path of `paths` that Owlery does not write, before it writes. A path the kept head lacks counts as gone where the worktree lacks it, though a commit held it meanwhile, since the record's commit would then remove it. A path the kept head holds counts as put back where the worktree and the head both hold that text, by git's object, so a shot counts as a text does, with no new field of H1. A file the kept head holds and the worktree lacks reads as one the session removed, so one that a person removed is not told apart. Cases: the build and the frame with the reframe over the chain, in `apps/desktop/test/chain-build-cut.test.ts` and `apps/desktop/test/chain-frame-cut.test.ts`, and each of the four readings in `apps/desktop/test/cut-commit.test.ts`.
```

### 5. The questions of the framer that runs after a take-back never reach the person, whose defaults are then taken, and nobody is told

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/stages-before-build.ts:109`, `apps/desktop/src/daemon/cut-commit.ts:322`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md:29`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/changelog.md:15`
evidence: executed probe P6, `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts -t P6`; read `apps/desktop/src/daemon/chain-start-refusal.ts:192`
```

Why it matters: *claimed in `gaps.md` *Not done*: this happens where the person answered some questions of the batch, and a question left unanswered is then asked no more. Found:* no start of a chain is taken while a question of the batch stands open (`chain-start-refusal.ts:192`), so by the start that refuses a frame's commit a second time the person has answered all of them. The cost is another one. Each answered question stays, `batchAtFrame` reads the record as one that holds its batch, and the second framer's own questions are handed to nobody.

P6 answered both questions of the first frame and refused its commit again. The second framer's `questions.md` asked "Is it blue?" of a person. `decisions.md` held the two old questions and not that one, and the chain went on to the build. So a decision that a frame gives to the person is made by its default, with the only trace in an open row of `frame/questions.md`. That is so for each frame that is taken back after its batch held a question. The changelog's *What to know* names the lost question of a cut ruling and not this.

The fix can hand over the second batch's questions beside the answered ones. A question whose `asks:` text is answered already is not asked twice. If the run decides to leave it, the closing memo's row states the cost as above and *What to know* gains the line.

```text
batchAtFrame(record, questions, routing, skeleton):
  today: null where the record holds its batch
  after a take-back of this frame stage (the record holds the decision by `owlery` that the frame stage runs again whole):
    append each open row a person answers whose text is the `asks:` of no question the record holds
    and append neither the route question nor a model question the record holds already
A case over chain-frame-cut.test.ts: a first batch answered, a second refusal, and another question of the second
framer stands open in decisions.md, and the chain waits for its answer.

changelog.md, *What to know*, where it is left:
- If Owlery has to run the framer again after you answered its questions, any new question of the second frame is not
  put to you. Owlery takes the frame's default, and the question stands open in the frame's `questions.md`.
```

```aicd
verdict: fixed f43d23825
answer: `batchAtFrame` appends to a batch that stands, where the record holds the decision that the frame stage runs again, each question of the second framer whose text no held question asks, and neither the route's nor a model's question a second time. A reframe and a batch of no question gain none. The chain parks until the person answers. The case stands in `apps/desktop/test/chain-frame-cut.test.ts`, with the values in `apps/desktop/test/frame-batch.test.ts`. The row of `gaps.md` *Not done* is gone, and *What to know* of the changelog says what the person is asked. A question the second framer asks in other words is asked again. The sentence of `trail/phases/phase-3.md` that `gaps.md` *Not done* names two ends of a take-back was true of its commit, and one of the two stands at HEAD.
```

## Confirmations

What matched: whether the change does what the issue asks, for a cut whose worktree and record nobody changed. The next start commits the record once, with the step once and no second session, for each stage of *Scope* item 3, as the cases of `apps/desktop/test/chain-stage-cut.test.ts`, `apps/desktop/test/chain-build-cut.test.ts`, `apps/desktop/test/chain-frame-cut.test.ts`, `apps/desktop/test/chain-inspection-cut.test.ts` and `apps/desktop/test/chain-merge-cut.test.ts` show. Findings 1 to 5 are where a person or a second refusal comes between.

What matched: whether what worked before still works. A pane gives no keeper (`apps/desktop/src/daemon/stage-commit.ts:183`), so its refusals and its put-back are the base's. A failure to write the kept file falls back to the base's commit (`apps/desktop/src/daemon/stage-commit.ts:129`).

What matched: whether the merge that stays without its record leads to a right next step. The round is owed by the merge commit, `apps/desktop/test/chain-merge-cut.test.ts:103` reads the merge in that round's prompt, and the person finds the reason among the decisions. What is lost with the record is finding 1.

What matched: the wait on another git. `apps/desktop/src/daemon/left-git.ts:60` never removes a lock and names it while it waits. After five minutes it stops and says to remove the file only where no git runs there, which is true of a person's own git too. The kept commit stays through that stop.

What matched: a kept commit whose work item moved on. A pull request that merged stops the turn before the finishing (`apps/desktop/src/daemon/daemon-chain-run.ts:376`), a branch renamed in the window is read by its new name (`apps/desktop/src/daemon/daemon-chain-stage.ts:162`), another branch in the worktree throws with the file left (`apps/desktop/src/daemon/cut-commit.ts:210`), a rewritten branch is taken back, a delete and a reused id remove the file, and an archive keeps the uncommitted files in its store and puts them back at the restore.

What matched: the merge of the base. The commit of a left judgment of the route (`apps/desktop/src/daemon/daemon-chain-run.ts:419`) stands after the wait and after the finishing in the same turn. The joint case with #1959 is the later work's, and is no finding here.

What matched: the two other ends *Not done* names. The loss of a question between the commit and its ruling is as old as the ruling, and the changelog tells the person. The wrong sentence for a merge record whose kept file does not read needs a file of another build or a damaged one, and its cost is said truly. Such an unreadable file also leaves the stage's step in place beside the second one, since it names no block to remove.

What matched: the choices the phase records name for the `left to the build` rows. `texts`, `cell`, `change` and `then` let the kept commit be computed before the first write, and the words of the wait, the lock and the refusal each say what the person can do. Both editions of `docs/architecture.md` say one thing, and it is the text of `## Rule changes`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the loop over the steps a chain owes and the start of each stage, and this change adds two calls and their wiring while the wait and the finishing stand in modules of their own. At 977 lines of 1000 it has little room left for the works that merge after it.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the change rewrites comments there and adds no act.

One subject: `apps/desktop/test/chain-judgments.test.ts` holds the chain's judged rounds and passes, and the change alters the setting of one case.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds the texts and subjects of the chain, and the change adds one subject.

The lines `case-candidates.mjs --new` prints:

- `chain-build-cut.test.ts:99` with `chain-inspection-cut.test.ts:67`: both stand, since a build's commit writes a Status cell and an inspection's names a verdict, and each stage takes its own keeper.
- `chain-frame-cut.test.ts:95` with `chain-inspection-cut.test.ts:67`: both stand, since the frame's commit carries files its session left and a batch, and gives Owlery's text of no record.
- `chain-build-cut.test.ts:99` with `chain-frame-cut.test.ts:95`: both stand, for the reasons of the two lines above.
- `chain-route-left.test.ts:108` with `chain-stage-cut.test.ts:59`: both stand, since a judgment of the route is found again in the records and a stage's commit in the run folder.
- `chain-judgment-cut.test.ts:210` with `chain-route-left.test.ts:108`: both stand from before this work, and the change moves their helper alone.
- `chain-judgment-cut.test.ts:210` with `chain-stage-cut.test.ts:59`: both stand, for the reason of the route's line.
- `chain-judgments.test.ts:100` with `comment-stages.test.ts:161`: both stand, since `recordFixPass` and `recordComments` each hold a put-back of their own where no commit is kept.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified*, row 1 | the orchestrator's broad run |
| The two promises of the issue with a real agent, and the screenshot run | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified*, rows 2 and 3 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts test/chain-merge-cut.test.ts` | exit 0, each probe printing what stood |
| P1: a build's phase cut in its commit, the work item's folder then put back with `nothingWritten` | phase 1's record commit holds `decisions.md` and `frame/plan.md`, `trail/phases/phase-1.md` stands nowhere, the stage is listed finished, and phase 2 and round 1 follow |
| P2: a frame of an issue cut in its commit, the folder then put back the same way | two commits "chore: record the frame of the work item", the first with `decisions.md` alone, one more framer, and the step twice, both `left` |
| P3: a round that left two steps, `refused` set in its kept file, step 1 marked taken through the daemon, then a hook that refuses the round's commit once | the round ran again, and the head holds four steps: `taken`, `left`, `left`, `left` |
| P4: a round cut in its commit, then a person's text written at `trail/rounds/round-1.md` | the round ran again, the text stands neither in the worktree nor in `git log --all -S`, and the decision says that the path holds another text |
| P5: a fix pass cut in its commit, then a person's line added to the round's record | the pass ran again, and the line stands neither in the worktree nor in `git log --all -S` |
| P6, by `-t P6`: a frame with two questions, `refused` set, both answered, a hook that refuses the frame's commit once, and a second framer with another question | exit 0. The second framer's question stands in `frame/questions.md` alone, and the chain says that the frame is committed and the build is next. With one of the two left unanswered the start ran nothing |
| `agentic mutate src/daemon/daemon-chain-run.ts` with `keep` taken out of `runReframe`, on `test/chain-frame-cut.test.ts` | red on the case "for the reframe after a round (S1, S2, S13)" |
| `agentic mutate src/daemon/daemon-chain-run.ts` with `commitRouteChange` moved before `finishCut`, on `chain-stage-cut`, `chain-stage-cut-worktree`, `chain-stage-refused`, `chain-build-cut` and `cut-commit` | survived, 43 cases passed. No finding: the finishing takes the head as it stands, so a route committed first changes neither what is committed nor what the person reads, and no case is missing |
