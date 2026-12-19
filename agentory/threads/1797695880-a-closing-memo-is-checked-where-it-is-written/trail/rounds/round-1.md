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

```aicd
verdict: fixed 8916ed2b7
answer: `stage-commit.ts#memoStops` now reads the memo at each commit of `held` and at each commit on the first-parent line from it to the worktree's head (`commit-reads.ts#lineSubjects`), each held commit before its line and the line newest first, a commit the repository does not hold reading as no memo and no line; the callers hand it the head the stage started from with the commit the work stands on: `build-stages.ts#buildStage` and `#recordBuild` the phase's start from `phaseCommits`, `#fixPassStage` the round's target as `#recordFixPass` does, `comment-stages.ts#commentsStage` the batch's `head:` as `#recordComments` does, and `gate-failure-stages.ts#failureStage` and `#recordFailure` the failure's `head:`. The pass took the line in place of the paste-ready's `...commits` list: `phaseCommits` leaves out each commit whose subject is a record subject and whose paths stand in the directory, so a first build stage whose first commit removed a memo the frame's commit wrote, with the phase's start at the base, would be read by no commit that holds it, and the pass on a round or a failure reads the commits an earlier pass made since the target or the failed-on commit as well. The reading the change keeps, the memo at each commit handed, is held by `build-stages.test.ts` "commits nothing where the pass's closing memo does not read" (the round's target) and "stops a phase whose stage removed the memo" (the head the stage started from). The removal sentence drops "where the stage started" and reads "the branch held it at <commit>, and the worktree holds none". Docstrings rewritten: `stage-commit.ts#commitRecords` and `#memoStops`, `build-stages.ts#buildStage`, `#recordBuild`, `#fixPassStage`, `#recordFixPass`, `comment-stages.ts#commentsStage`, `#recordComments`, `gate-failure-stages.ts#failureStage`, `#recordFailure`; the sentence of `docs/architecture.md` *Records are committed to the repository* opening "Owlery commits the record of a stage a crafter ran only where the work item's closing memo reads" and its Korean edition at `docs/architecture.ko.md` *기록은 저장소에 커밋합니다* now say the memo stood "at the commit the stage's phase or pass started from, which is the phase's start, the round's target, the batch's head or the commit the failed check ran on, or at any commit since"; `changelog.md` says the same. Cases: `build-stages.test.ts` adds "stops the next build stage of the phase, read at the head an earlier stage's commit that removed the memo left", `gate-failure-stages.test.ts` adds "stops the next pass on the same failure, read at the head an earlier pass's commit that removed the memo left", and the fix pass's case "commits nothing where the pass's closing memo does not read" now reads `owed`'s prompt after the removing commit; both removal sentences of `build-stages.test.ts` drop the clause. Red against `ad6440e48` by `agentic red --from ad6440e48 --tests "sh <scratch>/run-cases.sh <file> process '<pattern>'" <the changed src paths>` for each of the three cases: `agentic red: red`, each failing on the prompt's missing memo line. Mutation claims, each run with the cases of the file named after it: `agentic mutate apps/desktop/src/daemon/stage-commit.ts` taking the line out, reading the line alone without the held commit, and returning at the first commit read twice, under `build-stages.test.ts` `memo|closing memo`: 3 mutants, 3 red; `agentic mutate apps/desktop/src/daemon/build-stages.ts` taking the phase's start out of `#buildStage` and `#recordBuild` and the round's target out of `#fixPassStage` and `#recordFixPass`: 4 mutants, 4 red; `agentic mutate apps/desktop/src/daemon/gate-failure-stages.ts` taking the failure's `head:` out of `#failureStage` and `#recordFailure`, and handing `#recordFailure` none: 3 mutants, 3 red; `agentic mutate apps/desktop/src/daemon/comment-stages.ts` taking the batch's `head:` out of `#commentsStage` and `#recordComments`, under `chain-command-comments.test.ts` `closing memo`: 2 mutants, 2 red; no mutant survived. The finding's search run again at `65edf9d25`, `git grep -n -F -e "where the stage started" -e "when the stage started" -e "the stage started from" -e "those the stage started from" -e "단계가 시작할 때" -e "the commits a crafter's stage started from" -- apps docs ':!agentory'`, prints `stage-commit.ts:68`, the new docstring that names "the head the stage started from" as one of the commits read, and `protocol-ledger.ts:35`, `:49` and `docs/architecture.md:325` on the ledger, another subject; `git grep -n "memoStops\`)" -- apps/desktop/src` prints each rewritten docstring, `chain/prompts.ts:239`, `:297` and `chain/comments-prompt.ts:106`, which read the memo as the worktree holds it and name no commit, and `daemon-chain-run.ts:580`, which names no commit; both searches are samples. Phase 1's record at `54ad9c5e`, the paragraph opening "A gap of the frame, filled", says `recordBuild` and `recordFailure` read `standing.head` alone and a stage's prompt reads `standing.head`, and the paragraph opening "The sentences a person reads" quotes the removal sentence with ", where the stage started,": HEAD reads the commits above and the sentence without that clause. The run on the real path of A7 was taken again at `65edf9d25`: the chain command built from the branch, in a scratch repository whose round 1 target held a memo of one open row that a commit after the fix removed, `owed` printed the fix pass's prompt with the line "Owlery would not commit this stage's record as the worktree stands: the closing memo <dir>/gaps.md was removed: the branch held it at <the round's target>", `fix-pass <answer> --by agent-probe` exited 1 with that sentence and the head stayed at the removing commit, and with the memo written back it exited 0 and committed `gaps.md` and the round record.
location: `apps/desktop/test/chain-command-comments.test.ts`, `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/changelog.md`
```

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

```aicd
verdict: fixed 8916ed2b7
answer: The pass on a failed check is held by the case of `gate-failure-stages.test.ts` "stops the next pass on the same failure, read at the head an earlier pass's commit that removed the memo left", whose world holds the memo at the commit the check failed on (`failed(memo)`), and the pass on line comments by the case of `chain-command-comments.test.ts` "refuses the pass whose own commit removed the closing memo the batch's head held", whose world commits `READING_MEMO` before the batch is sent and has the pass commit its removal, then reads `owed`'s prompt and the `comments` refusal with finding 1's sentence. The comments case stands on its own rather than inside the case the paste-ready names, since that case ends by committing `READING_MEMO` as a memo the pass corrected, and a memo already committed as `READING_MEMO` would leave `gaps.md` out of that commit. Red against `ad6440e48` by `agentic red`: both `red`, failing on the prompt's missing memo line. The round's two breaks, run again under the new cases: `recordComments` handed `[standing.head]` is mutant 2 of the `comment-stages.ts` run, red on the `comments` refusal (`expected { code: +0, ... } to deeply equal { code: 1, ... }`); `recordFailure` handed `[standing.head]` and handed `[]` are mutants 2 and 3 of the `gate-failure-stages.ts` run, both red (`promise resolved ... instead of rejecting`). The finding's search, `git grep -n "was removed\|MEMO_HOLDS\|READING_MEMO\|OLD_FORM" -- apps/desktop/test`, now prints the removal sentence in both files.
```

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

```aicd
verdict: fixed 65edf9d25
answer: The sentence of the bundle's `docs/forms/the-round-record.md` opening "It refuses the pass, and commits nothing of the record" now ends "where a block closes a finding the record does not hold open, and where the work item's `gaps.md` does not read in the closing memo's form or the memo the branch held was removed". The pass wrote "the memo the branch held was removed" in place of the paste-ready's "the pass removed the memo the branch held", and rewrote the same clause in the two sentences of `skills/implement/fix-pass.md` and `skills/inspection/SKILL.md`, since after finding 1's fix an earlier stage's commit may have removed the memo. The case of `role-bundle-texts.test.ts` opening "reads true in both launches" pins the form's sentence and the two rewritten ones. Red: `agentic red --from 8916ed2b7` over the three texts, `red`, failing first on the inspection sentence; and `agentic mutate apps/desktop/role-bundle/docs/forms/the-round-record.md` with the clause taken out of the form's sentence, red on the form's line. The finding's joined search, run again over every Markdown file of `apps/desktop/role-bundle` and `docs` that `git ls-files` lists at `65edf9d25`, prints the three sentences, each naming the memo's refusal, and no other.
location: `apps/desktop/role-bundle/skills/implement/fix-pass.md`, `apps/desktop/role-bundle/skills/inspection/SKILL.md`, `apps/desktop/test/role-bundle-texts.test.ts`
```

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
