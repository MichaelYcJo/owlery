# Review round 1: 1797695880-a-closing-memo-is-checked-where-it-is-written

```aicd
target: a3dd93814 against origin/release/v0.12.0
```

The round read issue #1626 through `gh issue view`, with the design it cites in #1609's frame at `0f098aee2` (*Scope* items 6 to 8, the `add` operations of `## Rule changes`, rows A7 to A10). It read `routing.md`, then the diff of the branch against `origin/release/v0.12.0` and the code that diff calls, before it opened the work item's other records. The target is the branch's clean merge of `origin/release/v0.12.0` on top of phase 1, so the three-dot diff holds this work's commits alone. This is the first round, so it carried no fact from an earlier round. `agentory/parity.json` is not declared. In the commands below, `<clone>` is the round's `git clone --no-local` of the worktree at `a3dd93814`, made in the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied into it. Each break was made through the `Edit` tool in `<clone>` and restored after its run.

## Findings

### 1. A memo a commit of an earlier stage removed is let through by the next stage of the same phase or failure, and the prompts never name a memo a commit removed

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/build-stages.ts:261`, `apps/desktop/src/daemon/build-stages.ts:324`, `apps/desktop/src/daemon/build-stages.ts:455`, `apps/desktop/src/daemon/comment-stages.ts:95`, `apps/desktop/src/daemon/gate-failure-stages.ts:201`, `apps/desktop/src/daemon/gate-failure-stages.ts:261`, `apps/desktop/src/daemon/stage-commit.ts:67`, `apps/desktop/src/daemon/stage-commit.ts:138`, `docs/architecture.md:419`, `docs/architecture.ko.md:419`, `apps/desktop/test/build-stages.test.ts:643`, `apps/desktop/test/gate-failure-stages.test.ts:224`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_retry.test.ts` in `<clone>/apps/desktop`; read `apps/desktop/src/daemon/stage-commit.ts:127-145`, `apps/desktop/src/daemon/chain-command-stages.ts:450`, `apps/desktop/src/daemon/chain-command-comments.ts:33-39`, `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/design.md:71-72`, `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/plan.md:26`
```

Why it matters: `memoStops` reads a memo as removed only where one of the commits it is handed holds it. `recordBuild` and `recordFailure` hand it `standing.head` alone. In the daemon's chain a stop rests the chain, and the next start reads the standing again at the head the stopped stage left (`frame/design.md` G5). Where the stopped stage removed `gaps.md` by a commit of its own, that new head holds no memo, so the next stage of the same phase, or the next pass on the same failure, is neither told nor stopped. The round's probe showed both. A build whose first stage committed `git rm` of a memo of one open row was stopped with the removal sentence. The next stage, read at the head that commit left, got a prompt with no memo line and committed `chore: record phase 1 of the build` with no `gaps.md` at the head. The pass on a failed check did the same: the second pass committed its close with no memo. The settle then lets the directory go with the open row it held. That is the loss the `chosen` row of `frame/plan.md` on A4 names as its grounds: "a removed memo lets its open rows go unread after the merge, which is the loss the issue asks to stop". The build read the same gap for a pane and closed it for the fix pass and the comments pass alone, by adding the round's target and the batch's `head:` (phase 1's record, the paragraph opening "A gap of the frame, filled"). It did not apply that reading to the daemon's restart of a build or of a failure pass.

The prompts carry the same defect against A5. Each of the four stage functions reads the memo for its prompt at `[standing.head]` alone, while `recordFixPass` and `recordComments` stop at the round's target and the batch's `head:` too. In a pane, `owed` reads the standing after the pass. After a fix pass that removed the memo by a commit, `owed` hands a prompt with no memo line, and `fix-pass` then refuses with the removal sentence. A5 says the prompt of a stage names the memo wherever the memo would stop it.

The removal sentence also says the branch held the memo at the named commit "where the stage started", and the named commit is the round's target or the head after the pass wherever a pane reads it, so the fix rewrites that clause too. The fix changes what A4 and the `add` operations of `## Rule changes` say. They state the head the stage started from. The orchestrator owes the correction row of `frame/plan.md` *Judgments of the run* for them, and the build then writes the two editions of `docs/architecture.md` as the row states.

The statements the fix reaches were listed by `git grep -n -F -e "where the stage started" -e "when the stage started" -e "the stage started from" -e "those the stage started from" -e "단계가 시작할 때" -e "the commits a crafter's stage started from" -- apps docs ':!agentory'` at the target. It printed `stage-commit.ts:67`, `stage-commit.ts:138`, `build-stages.test.ts:577`, `build-stages.test.ts:643`, `docs/architecture.md:419` and `docs/architecture.ko.md:419`, and two lines of `protocol-ledger.ts` on another subject. The docstrings that cite `stage-commit.ts#memoStops` with a commit they read at are `build-stages.ts:245`, `:282`, `:476`, `comment-stages.ts:117` and `gate-failure-stages.ts:222`, by `git grep -n "memoStops\`)" -- apps/desktop/src`. The search is a sample: a statement of the fact in other words escapes it.

```ts
// apps/desktop/src/daemon/build-stages.ts, buildStage: read the memo at every commit the phase stands on.
const { start, commits } = await phaseCommits(worktree, standing, step.phase, standing.head);
// ...
memo: await memoStops(worktree, directory, [standing.head, start, ...commits.map(({ commit }) => commit)]),

// apps/desktop/src/daemon/build-stages.ts, recordBuild (`start` and `commits` are already in scope there).
memo: [standing.head, start, ...commits.map(({ commit }) => commit)]

// apps/desktop/src/daemon/build-stages.ts, fixPassStage: the same commits recordFixPass reads.
memo: await memoStops(place.worktree, place.directory, [standing.head, standing.rounds.at(-1)?.target.commit ?? standing.head]),

// apps/desktop/src/daemon/comment-stages.ts, commentsStage: the same commits recordComments reads.
const sent = readBatchRecord(committed).batch?.head ?? null;
const before = sent === null ? null : await commitNamed(place.worktree, sent);
// ...
memo: await memoStops(place.worktree, place.directory, before === null ? [standing.head] : [standing.head, before]),

// apps/desktop/src/daemon/gate-failure-stages.ts, failureStage and recordFailure: the commit the check failed on.
// `fileAt` gives null for a commit the repository does not hold, so a `head:` it lost reads as no memo there.
memo: await memoStops(place.worktree, place.directory, [standing.head, failure.head]),
memo: [standing.head, failure.head]

// apps/desktop/src/daemon/stage-commit.ts, memoStops: the commit named need not be where this stage started.
return `the closing memo ${path} was removed: the branch held it at ${commit.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
```

In `stage-commit.ts:67` and in the docstring of `memoStops`, "the commits a crafter's stage started from" becomes "the commits the stage's phase, round, batch or failure stands on, and the head the stage started from". In `docs/architecture.md:419`, "where the branch held a memo when the stage started and the worktree holds none" becomes "where the branch held a memo at the head the stage started from, or at a commit of its phase, at its round's target, at its batch's head or at the commit its failed check ran on, and the worktree holds none", and the Korean edition at the same line says the same. The cases at `build-stages.test.ts:577` and `:643` drop the clause "where the stage started". Two cases are added. In `build-stages.test.ts`, a build stage read at the head a stopped stage's removing commit left is stopped, and its prompt names the memo. In `gate-failure-stages.test.ts`, the same holds for a second pass on one failure. The round's probe is the shape of both.

### 2. No case holds A4 for the pass on line comments or for the pass on a failed check

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/comment-stages.ts:144`, `apps/desktop/src/daemon/gate-failure-stages.ts:261`, `apps/desktop/test/chain-command-comments.test.ts:126`, `apps/desktop/test/gate-failure-stages.test.ts:224`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command-comments.test.ts test/comment-stages.test.ts` and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/gate-failure-pass.test.ts` in `<clone>/apps/desktop`, each against a break; and `git grep -n "was removed\|MEMO_HOLDS\|READING_MEMO\|OLD_FORM" -- apps/desktop/test` in `<clone>`
```

Why it matters: A4's *Verifiable how* cell asks for "a case beside A2's" for each stage of G3, and A2's cases stand for all four stages. The cases that read a removed memo stand in `build-stages.test.ts` alone, for the build and the fix pass. The round broke the removal reading of the other two stages, one at a time. `recordComments` handed `memoStops` `[standing.head]` in place of `[standing.head, before]`, so a pane's `comments` call, which reads the standing after the pass (`chain-command-comments.ts:33-39`), no longer sees a memo the pass's own commit removed: 13 cases passed. `recordFailure` handed it `[]`, so no removal is read at all: 16 cases passed. Phase 1's mutation claims took each stage's `memo` out whole, and the old-form cases caught that, so neither break was claimed. The search above printed no line that reads a removed memo in either file. The fix of finding 1 owes the failure pass's case. The case below for the comments pass is owed whatever that fix does.

```ts
// apps/desktop/test/chain-command-comments.test.ts, in the case opening "commits the record once the answer's file closes every comment",
// before the memo is rewritten as READING_MEMO: commit READING_MEMO on the branch before the batch is sent,
// then have the pass commit its removal, and read the refusal.
git(on.repo, "rm", "--quiet", "--", `${DIRECTORY}/gaps.md`);
git(on.repo, "commit", "--quiet", "-m", "chore: drop the closing memo");
await refuses(["comments", full, "--by", "agent-crafter"], `the closing memo ${DIRECTORY}/gaps.md was removed: the branch held it at ${batchHead.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo. ${MEMO_HOLDS}; the batch's record at ${RECORD} stands as committed again, ${again}`);
```

The case's world has to hold the memo at the batch's `head:` for the line above to read it, so the case writes `READING_MEMO` and commits it before it sends the batch. The sentence above is finding 1's rewritten sentence. Where that fix keeps another wording, the case pins that one.

### 3. The round record's form still lists three refusals of a fix pass's record commit, and leaves out the memo's

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/docs/forms/the-round-record.md:108-111`
evidence: executed a search of every Markdown file of `apps/desktop/role-bundle` and `docs` that `git ls-files` lists, at the target in `<clone>`, with each file's runs of white space joined into one space, for "refuses the pass", "commits nothing of the record" and "does not hold open"; read `apps/desktop/role-bundle/skills/implement/fix-pass.md:224-230`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:203-210`
```

Why it matters: the change adds the memo's refusal to the sentence of the bundle's `skills/implement/fix-pass.md` and of its `skills/inspection/SKILL.md` that list what a fix pass's record commit refuses. A third sentence of the bundle states the same list and was not changed: `docs/forms/the-round-record.md` says Owlery "refuses the pass, and commits nothing of the record, where the record in the worktree differs from the committed one, where two blocks of the answer close one finding, and where a block closes a finding the record does not hold open". A crafter making a fix pass and an orchestrator reading a refused pass take that list as the full list. G11's search, which the build ran again (phase 1's record, the paragraph opening "The frame holds"), missed the sentence because "commits" and "nothing" stand on two lines there, so the search is a sample. The joined search above printed this sentence and the two sentences the change rewrote, and no other.

```markdown
which can read only what a commit holds. It refuses the pass, and commits
nothing of the record, where the record in the worktree differs from the
committed one, where two blocks of the answer close one finding, where a
block closes a finding the record does not hold open, and where the work
item's `gaps.md` does not read in the closing memo's form or the pass
removed the memo the branch held. A finding stays
```

The case of `apps/desktop/test/role-bundle-texts.test.ts` that pins the sentences of `fix-pass.md` and `inspection/SKILL.md` gains one line that pins this one.

## Confirmations

What matched: the change does what the issue's first *Done when* item asks for a memo the settle's reader refuses or leaves unread. `commitRecords` reads the worktree's `gaps.md` with `readClosingMemo` before the stage's `write` and throws a `ChainStop` naming the path, each line and the reason, for `old form`, `unread`, `no block` and a file that is not a plain file. Each of the four crafter stages' record functions passes `memo`, and no other caller of `commitRecords` does. The prompts of the four stages carry `memoLine` (read `apps/desktop/src/daemon/stage-commit.ts:74-84`, `:127-145`, the `commitRecords` callers listed by `git grep -n "commitRecords("` over `apps/desktop/src`). The removed memo is finding 1's.

What matched: what worked before still works. A work item with no memo at any commit it is handed and none in the worktree commits as before, since `memoStops` returns null there. `passWrites` reads `CLOSING_MEMO_FILE`, which is `gaps.md`, so a pass's corrected records are the same paths. The three existing cases that wrote a memo of prose now write `READING_MEMO`, a memo that reads, and still show that a pass commits a memo it corrected (read `apps/desktop/src/daemon/closing-memo.ts:23`, `apps/desktop/test/build-stages.test.ts:392`, `apps/desktop/test/gate-failure-stages.test.ts:124`, `apps/desktop/test/chain-command-comments.test.ts:180`).

What matched: commit `345583498` carries `AICD-Routing:` in a paragraph above `Co-Authored-By:`, and `git log -1 --format='%(trailers:key=AICD-Routing,valueonly)' 345583498` prints nothing, so git reads no routing trailer there. No check of this repository refuses that. The pull request check's `routing_trailers` reads trailers with git's parser and judges only commits that carry one (`pr-check/skills/code-review/scripts/chain_check.py:2771-2810`). The plugin's `docs/checks/the-routing-check.md` says a commit with no such trailer is not judged. The daemon's `commit-reads.ts#takenWork` refuses a commit whose trailer names another work item, and none here does. `inspection-sheet-records.ts:152` reads the trailer only for a commit made after a cleared verdict. The other two commits of the phase, `54ad9c5ec` and `331f769b9`, carry the trailer in their trailer block (executed: the same `git log` over each).

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by one docstring line of `ChainRunSubject`, and the file still holds the daemon's run of a work item's chain alone.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target stay `unverified`: the round ran only its probe and its breaks, as contract rule 2 gives the broad gate to the orchestrator. | `scripts/gate.mjs` | the orchestrator, at the broad run |
| A8, the issue's second *Done when* item, a real crafter session's build stage whose record commit holds a memo the settle's plan reads with no reason but an open row. The plan's *Verified by* cell gives it to the orchestrator with its bound of 30 minutes, and the open row of `gaps.md` names the orchestrator. | `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/design.md` A8 | the orchestrator, at its run on the real path |
| Whether the owner accepts the crafter session A8 spends; the frame takes the default **Run as framed**. | `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_retry.test.ts` in `<clone>/apps/desktop`, a probe of two cases. In each, a stage committed `git rm` of a memo of one open row and was stopped. The next stage of the same phase, and the next pass on the same failure, was then run with the standing read at the head that commit left. | `Tests  2 passed (2)`. The first stage of each was refused with "was removed". The next build stage's prompt held no memo line, and `recordBuild` committed `chore: record phase 1 of the build` with no `gaps.md` at the head. The next failure pass committed `chore: record the fix pass of failure 1 of a check` with no `gaps.md` at the head. |
| A break of `apps/desktop/src/daemon/comment-stages.ts:144`, `memo: [standing.head, before]` to `memo: [standing.head]`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command-comments.test.ts test/comment-stages.test.ts` in `<clone>/apps/desktop` | exit 0, `Tests  13 passed (13)`: no case failed |
| A break of `apps/desktop/src/daemon/gate-failure-stages.ts:261`, `memo: [standing.head]` to `memo: []`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/gate-failure-pass.test.ts` in `<clone>/apps/desktop` | exit 0, `Tests  16 passed (16)`: no case failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | one line: `apps/desktop/src/daemon/daemon-chain-run.ts`, 925 lines, past the guide of 800, and 924 at the merge base; judged under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | no line, exit 0 |
