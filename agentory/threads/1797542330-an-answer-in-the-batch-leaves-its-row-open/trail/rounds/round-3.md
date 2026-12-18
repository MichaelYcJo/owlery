# Review round 3: 1797542330-an-answer-in-the-batch-leaves-its-row-open

```iadd
target: ab691492c, fixes aceac2a3d..ab691492c
```

This is a verifying round. It read round 2's record first. It then read issue #1034 (no comments) and `routing.md`, followed by the fix pass from `037041cef` to `769b272cd` with the code that code calls, and the orchestrator's correction of the frame in `ab691492c`. Only after that did it read the frame (correction rows first), `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and the records of rounds 1 and 2.

The range holds a merge of the base, `037041cef`. The round reviewed the branch's own commits, which `git log --no-merges -p aceac2a3d..ab691492c ^origin/release/v0.10.2` printed, and the merge's resolution, which `git show --cc 037041cef` printed empty, since the merge had no conflict. What the merge brought in is other work items' text. It touches no file of this work's diff, so the round reviewed none of it and held this work's units against the merged tree. The base has moved again since, to `b21328f30`, and this round read nothing of that move.

What this round carried and did not establish again:

- Round 2's reading of finding 3 that a pane's chain command records no stage while the work item's record holds an open question. The round opened its coordinates at the target (`apps/desktop/src/daemon/chain-command-stages.ts:108-110` and `:142-147`, `apps/desktop/src/daemon/chain/standing.ts:347`, `apps/desktop/src/daemon/chain/step.ts:451`), found them as round 2 cited them, and ran no probe of its own.
- The fix pass's `seen red` and mutation claims in the close blocks of round 2. The round read them as claims and ran them no second time.

Round 2's executed evidence was run again: the searches of findings 2 and 3, and the two commands of `CLAUDE.md` *Review*.

## Findings

### 1. No case holds the chain's merge of the base in the order a person's word waits in, which the documents now state

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:381`, `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/chain-start.test.ts test/daemon-word-questions.test.ts test/daemon-word.test.ts` in `apps/desktop` with `daemon-chain-run.ts:381` broken to `this.word.inWorktree(worktree, () => mergeBase(...))`; read `apps/desktop/src/daemon/daemon-word.ts:305-310`, `apps/desktop/src/daemon/daemon-word.ts:654-666`, `apps/desktop/src/daemon/daemon-chain-stage.ts:152-155`, `apps/desktop/src/daemon/take-base.ts:94-108`, `apps/desktop/src/daemon/worktree-stands.ts:222-235`, `apps/desktop/test/daemon-prerequisites.test.ts:325-341`, `apps/desktop/test/chain-run.ts:107-122`, `docs/architecture.md:392`
regression: round-2#1
```

Why it matters: the unit is the chain's merge of the base in `ChainRunSubject.runChain` (`daemon-chain-run.ts:381`), which takes the order of the commits that stage the record through `ChainStageSubject.turnOf`. The frame's `## Rule changes` `to:` (`frame/design.md:98` and `:115`) and the correction row of `frame/plan.md:68` state that the window's answer to a word also waits for that merge. The fix pass first took the merge out of the order (`bc5a73e50`) and then put it back (`0f7d6d1f9`). Its close names the merge "kept with no case of its own", and so the defect is a kept item that no case holds.

The place matters to the person. A word's write first asks git where the worktree stands (`daemon-word.ts:308-309`). That read refuses while a merge is under way (`worktree-stands.ts:232`), and git notes the chain's merge (`take-base.ts:98`) as under way until its hooks end (`take-base.ts:102`). In the order, the word waits for the merge and is then written. Out of the order, it is written before the merge starts, or it is refused with "a merge is under way in the worktree" and the person has to send it again.

The round broke the seam: it put line 381 back as `bc5a73e50` had it, outside the order, and ran the four files that read the two sides. All 63 cases passed (`## Probes`). So the sentence the documents now state, "and for a merge of the base that the chain makes, which takes the same order", and its Korean edition stand on no case. The `check:` line of that rule names none either. An edit that takes the merge out again, as `bc5a73e50` did, would pass the suite.

The close gives a ground for leaving the case out: no case can hold a word written during that merge without a run of the prerequisite hold. That run exists. `apps/desktop/test/daemon-prerequisites.test.ts` drives it to a merge of the base in its cases of P16 (line 325), of P20 (line 216) and of H1 (line 343). `heldGit` (`test/chain-run.ts:107`) can hold the merge before git starts it, which is the window a word sent out of the order is written in.

The case belongs beside the case of P16, whose steps reach the merge after a person's start. The snippet below follows those steps. Two of its names were not checked against the tree, and each is marked.

```ts
// apps/desktop/test/daemon-prerequisites.test.ts, in the describe of #917, after the case that opens
// "says that a local base does not hold a merge commit", with `pause` imported from "./waits":
it("writes a person's word sent while the chain's merge of the base is under way only once that merge has ended, since the merge takes the order of the commits that stage the record (#1034)", async () => {
  const { adapter } = noted(framesAfterFirst());
  const { c, gh, made, daemon, handMany } = await handing(adapter);
  const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number]);
  await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) has not merged into `main`.");
  await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
  git(made.repo, "branch", "--quiet", "landed", "main");
  const merge = git(made.repo, "commit-tree", "-m", "feat: the first work (#1)", "-p", "landed", "landed^{tree}").trim();
  gh.answer("view", mergedView(merge));
  await restsOn(c, second, `The build waits for the work it is built after: #7 (First work) merged as ${merge.slice(0, 7)}, which the local branch \`main\` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again.`);
  daemon().decided(second, { kind: "default", says: "Start from main.", grounds: "The default base." }); // NAME NOT IN TREE: `decided` is called on the daemon so in chain-start.test.ts, and not yet in this file
  // The chain's merge of the base is held before git starts it; the case's own `merge --ff-only` below runs at once.
  const held = heldGit(cleanups, made.base, '[ "$1" = merge ] && [ "$2" = --no-ff ]');
  git(made.repo, "merge", "--quiet", "--ff-only", merge);
  expect(await c().startChain(second)).toBe("done");
  await c().until(() => (held.waiting() ? true : undefined));
  // NAME NOT IN TREE: decisionId 1 is the id `decided` gave only where the second's record holds no earlier block
  c().send({ type: "reverseDecision", requestId: 2, workItemId: second, decisionId: 1, message: "Start from the release branch." });
  // A wait that measures time on purpose: a word written without waiting for the merge is answered within it.
  await pause(300, "a word written while the chain's merge of the base is held");
  expect(c().messages.some((m) => m.type === "done" && m.requestId === 2)).toBe(false);
  held.release();
  await c().message("done", (m) => m.requestId === 2);
});
```

The case is seen red by the break this round ran, line 381 put back outside the order. Where the fix pass judges the merge better kept out of the order, the documents' sentence goes with it: `docs/architecture.md:392`, `docs/architecture.ko.md:392`, the comment on `reverseDecision` in `apps/desktop/src/shared/protocol.ts`, the docstring of `daemon-word.ts#WordSubject.inWorktree`, the comment on `recordCommits`, the docstring of `daemon-chain-stage.ts#ChainStageSubject.turnOf`, and the frame's `to:` lines and *Operational impact*.

```iadd
verdict: fixed 3a0722ee9
answer: The merge stays in the order, and a case now holds it. `apps/desktop/test/daemon-prerequisites.test.ts` gains the case "writes a person's word sent while the chain's merge of the base is under way only once that merge has ended", beside the case of P16 and on its steps: the second work item rests on the local base that does not hold the first's merge commit, a decision is written into its record, `heldGit` holds the chain's `git merge --no-ff` before git starts it, the case brings `main` up and starts the chain, and once the held merge has arrived it sends a `reverseDecision`; no `done` comes for it within 300 ms, and `done` comes after the release. The two names the round marked unchecked were read against the tree: `decided` stands on the daemon (`apps/desktop/src/daemon/daemon.ts#Daemon.decided`), and `handing` gives the daemon as `daemon()`, so the case calls it as the snippet did; the decision's id is not taken as 1 but read from what `decided` returns, so the case stands whatever blocks the record held before. The case is seen red by `agentic mutate` over `apps/desktop/src/daemon/daemon-chain-run.ts`, the break round 3 ran, `await this.turnOf(held.item)(() => mergeBase(` replaced by `await this.word.inWorktree(worktree, () => mergeBase(`, with `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/chain-start.test.ts test/daemon-word-questions.test.ts test/daemon-word.test.ts --bail=1`: `red`, the new case the one case that failed before `--bail=1` stopped the run, at its line `expect(c().messages.some((m) => m.type === "done" && m.requestId === 2)).toBe(false)` (expected true to be false), and the file restored from the command's copy, with `git status --porcelain` printing nothing after. The `check:` line of the rule in `docs/architecture.md` and `docs/architecture.ko.md` *Records are committed to the repository* now names `apps/desktop/test/daemon-prerequisites.test.ts`. The frame's `to:` lines of those two check lines (`frame/design.md:103` and `:120`) do not name it, which the orchestrator's correction row answers. Runs at `aa48ccb75`: the test files `node apps/desktop/scripts/tests-reading.mjs` lists for the paths of this pass (`citations`, `daemon-prerequisites`, `file-sizes`, `tests-reading`, `usage-forecast`, `usage-hold`) passed, 6 files and 65 cases, and `daemon-prerequisites.test.ts` under `OWLERY_TEST_SLOW=1` passed, 13 cases.
location: `docs/architecture.md:393`, `docs/architecture.ko.md:393`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a person's word now waits only for the acts that take the order of the commits that stage the record, and no longer for the Changes tab's acts. `personWrote` queues the write on `recordCommits` alone (`daemon-word.ts:326-336`). `inWorktree` takes that order inside the worktree's turn where `stagesRecord` is set (`daemon-word.ts:654-666`). A try of `tryWord` (`:494`) and every act of `turnOf` (`daemon-chain-stage.ts:154`) set it.

The two orders cannot wait on each other. An act that takes both holds the turn first and then the order. A word's write takes the order alone, and its call of `tryWord` queues its try without waiting for it. The daemon's close (`daemon.ts:385`) waits for the words and then for the turn, and every entry of the order is a word or stands inside an act of the turn.

The round read the close's list of what the replaced line handled against the tree:

- Each stage's commit and each record of the gate pass `turnOf`. The calls are `daemon-chain-run.ts:370`, `:411`, `:496`, `:518`, `:540`, `:560`, `:600`, `:633`, `:780` and `:920`, with `daemon-chain-stage.ts:144`. The gate's two calls are `daemon-gate.ts:284` and `:397`, through `daemon-wiring-chain.ts:41`. The fix pass, the comments' pass and the gate failure's pass wrap their `commitRecords` in that turn.
- The acts the close drops each stage no record of the work item:
  - The rename's routing commit commits `routing.md` alone (`work-item-setting.ts:155`, `daemon-work-items.ts:675`).
  - The route's commit does the same (`daemon-route.ts:394`).
  - The line comments' commit commits its batch file alone (`daemon-line-comments.ts:348`). `commitPaths` passes its paths to `git commit --`, so the commit takes those paths and no other staged file (`worktree-stands.ts:281`).
  - The declaration of a directory goes through `commitRecords`, which also carries `decisions.md` wherever it stands (`stage-commit.ts:90`). Its directory is new, though: `declaredDirectory` returns early where one names the branch, and `newDirectory` throws where the path stands (`stages-before-build.ts:136-139`, `:154`). So it holds no record, and no word can be written into a record that does not stand.
  - The chain's start writes no file (`daemon-chain-start.ts:253-260`).
  - A commit and a save of the Changes tab are a person's commits. The rule names them as commits that owe no row.

The push case of `daemon-word-questions.test.ts` holds the drop of the Changes tab. It waits on the hook's file before it sends the answers, and it reads `done` while the push is still held. The mutation claims were read as claims. Finding 1 above is the one item the close kept with no case.

```iadd
confirms: round-2#2
```
What holds: `again` is gone. `git grep -n "tryWord(" -- apps/desktop/src`, run again at the target, prints the call in `personWrote` (`daemon-word.ts:323`), the definition (`:476`) and the pass's call (`:626`), none with a second argument. The comment beside the call and the docstring of `tryWord` (`:468-475`) state the new order: a write and a try's `attempt` both run inside the order, so no try is under way at a write, and a try queued then reads the word when it runs. Its `commitOwed` reads the store again (`daemon-word.ts:528`).

On the path of `gaps.md` `## Not done`, a word's call that returns because a try is queued: no case is owed. The diff did not change what that branch does. The base's guard returned on a queued try in the same way, and the queued try reads the record when it runs. So the path holds no behaviour the diff changed (the *Regression test* row). The branch the diff did change, the running try that `again` skipped, cannot be met from a write under the order, so no case can reach it. The paragraph describes where the path is met too narrowly, and that is a nit.

```iadd
confirms: round-2#3
```
What holds: the sentences that named a window for a pane's chain command are gone from `docs/architecture.md:392`, `docs/architecture.ko.md:392`, `changelog.md:7` and `gaps.md` `## Not done`. Round 2's two searches, run again at the target, print among their lines `docs/architecture.md:392` and `docs/architecture.ko.md:392`, each with the kept clause alone, and lines of other rules that name no such window. The frame's `to:` lines at `frame/design.md:98` and `:115` match the two documents word for word.

What matched: the change still does what the issue asks. The fix diff changes neither the write of the row (`frame-answers.ts`) nor the paths of the two commits (`word-commit.ts`, `stage-commit.ts`). The order it changes decides only when a word is written. The new case of `chain-start.test.ts` reads that a stage's commit made while a word was sent stages no word, and that a later stage's commit carries it.

What matched: what worked before still works. No act of the Changes tab holds a word back, as at the base before this work. The chain's start still waits for the words and then for the turn (`daemon-chain-start.ts:251-253`). The order, read by every path into the record above, admits no commit Owlery's daemon makes that stages the record while a word is being written, except the one a pane's chain command makes, which runs no stage while a batch question stands open (carried, above).

What matched: the merge's place in the order is right, though the close gives another reason for it. Out of the order, a word sent while the merge runs is refused by `whyNoCommit` or written beside a merge that `git merge --abort` may take back (`take-base.ts:107`). In the order, it waits for the merge to end. Finding 1 is that no case holds this.

What matched: the seams of the fix diff are the write's entry into the order (`daemon-word.ts:327`), a try's entry (`:494`), `inWorktree`'s `stagesRecord` (`:665`), `turnOf`'s `true` (`daemon-chain-stage.ts:154`) and the merge's call (`daemon-chain-run.ts:381`). The close's mutation run holds the first four, read as claims. The fifth had no claim, so the round broke it, and no case failed (finding 1).

What matched: the two cases the fix diff adds drive the daemon, git and a `pre-push` hook (`skills/code-review/when-a-case-acts.md`). Each waits on a state before its next act: the hook's file or `held.waiting()` before the word is sent, `c.message` for `done`, and `c.chain(..., "rested")` before git is read. The fix pass carries the reversal before the chain rests, so the read of HEAD stands on a state reached. The one span, 300 ms, asserts that `done` does not come within it and carries the comment `docs/testing.md` asks for.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no case stands to be judged. The fix diff names no path of a machine and no other product. The five cases of `test/file-edit.test.ts` that the fix pass's `test:app` run reported failing under load are not this round's to judge (`## Not judged`).

## Nits

| What differs | Location |
|---|---|
| The paragraph says that a write meets the queued try's return "only where that try waits behind an act of the worktree's turn that takes no such order", and it names the try as the pass's. A write meets it also where the try waits in the turn behind a stage's commit or the chain's merge that holds the turn while it waits for the order behind that write, and the try can be an earlier word's. No case is owed either way (Confirmations, `round-2#2`). | `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/gaps.md:11` |
| *User flow* says that the answer to "Send answers" may wait for a commit that stages the work item's record. The corrected `chosen` row names the commits of that order alone, and `changelog.md:7` names "a commit of the work item's record". None of the three names the chain's merge of the base, which the word also waits for, as `frame/plan.md` *Operational impact* and the rule's `to:` lines do. | `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:78`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/plan.md:18`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/changelog.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target. The round ran none of them (contract rule 2), and the fix pass's runs are its claims. The suite is `unverified`. | the broad gate | the orchestrator |
| The built-app run at the target, the five cases of `test/file-edit.test.ts` that the fix pass's run failed under load among it. The fix diff changes `apps/desktop/src/`, which the `test:app` entry of `Check inputs` selects, and the round ran no built-app file. | `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts` | the orchestrator |
| The base's move since the merge of `037041cef`, to `b21328f30`, which this round did not read. | `origin/release/v0.10.2` | the orchestrator, at its next merge of the base |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/chain-start.test.ts test/daemon-word-questions.test.ts test/daemon-word.test.ts` in `apps/desktop`, with `apps/desktop/src/daemon/daemon-chain-run.ts:381` edited to `await this.word.inWorktree(worktree, () => mergeBase(...))`, the merge outside the order, then restored with the `Edit` tool; `git status --porcelain` printed nothing after the restore | Exit 0, `Test Files  4 passed (4)`, `Tests  63 passed (63)`: no case failed on the break |
| `git grep -n "tryWord(" -- apps/desktop/src` | `daemon-word.ts:323` (`tryWord(held)`), `:476` (the definition), `:626` (the pass's `tryWord(held)`) |
| `git grep -n -F "pane's chain command" -- docs apps/desktop/src`, `git grep -n -F "칸의 체인 명령이 만드는 단계의 커밋" -- docs` | Among their lines, `docs/architecture.md:392` and `docs/architecture.ko.md:392`, each with the kept clause alone |
| `git grep -n -E "commitPaths\(\|\"commit\"\|mergeBase\(" -- .` and `git grep -n "commitRecords(" -- .` in `apps/desktop/src/daemon`, and `git grep -n -E "inWorktree\(\|turnOf\(\|wordCommits\|recordCommits" -- .` in `apps/desktop/src` | The commits and merges Owlery's daemon makes, and the turn and the order each takes, which the confirmation of `round-2#1` lists |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | No line, exit 0 |
