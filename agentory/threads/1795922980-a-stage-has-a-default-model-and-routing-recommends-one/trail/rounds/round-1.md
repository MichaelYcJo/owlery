# Review round 1: 1795922980-a-stage-has-a-default-model-and-routing-recommends-one

```iadd
target: 82da4a1a against origin/release/v0.3.0
```

This is a finding round over the whole branch, from `origin/release/v0.3.0` at `4750a1ca` to `82da4a1a`. No earlier round stands, so this round carries no coordinate and re-derived every fact it states. The branch holds the base through the merge `84c9d624`. The round read the merge's resolution with `git show --remerge-diff --ignore-submodules=none --format= 84c9d624` over `apps/desktop/src/` and `apps/desktop/role-bundle/`, and held this work item's diff and records against the tree as merged. No `agentory/parity.json` stands, so no parity comparison is owed.

What the round read: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the three phase records, each whole at `82da4a1a`. No `pr.<lang>.md` stands, and `Commit and pull request language` is English, so none is owed. Of the code, every hunk of `apps/desktop/src/`, `apps/desktop/role-bundle/`, `docs/design.md` by its changed words, and the test hunks of `chain-judgments.test.ts`, `daemon-inbox.test.ts`, `screenshots.test.ts` and `view.test.ts`. Of the other test files, the round read the names of the cases the diff adds and the cases its findings rest on. Four of the twelve shots were opened (*Not judged*).

## Findings

### 1. Two records end with stray tool-call markup, one of them the changelog fragment the release notes take

```iadd
severity: should
location: `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/changelog.md:15-16`, `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/trail/phases/phase-3.md:71-72`
evidence: executed `git grep -n -e '^</content>' -e '^</invoke>' 82da4a1a -- .` and `git log --format='%h %s' -S'</invoke>' origin/release/v0.3.0..82da4a1a -- agentory/`
```

Why it matters: the last two lines of `changelog.md` and of `trail/phases/phase-3.md` are the closing tags `</content>` and `</invoke>` of a tool call, written into the files by the commit `8e091f1d`. The search printed those four lines and no other in the tree. The changelog fragment is what the release's notes are written from, so the two lines reach a text a person reads. Each line opens with `<` and a letter, which CommonMark reads as the start of an HTML block: a renderer shows nothing of them, so the defect is invisible on GitHub and stays in the raw text that the settle and the release notes copy. The phase record is the build's account, which every later round and the inspector read whole.

Paste-ready fix, the same two lines taken out of each file:

```diff
--- a/agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/changelog.md
+++ b/agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/changelog.md
@@ -14,3 +14,1 @@
 - The screenshot run sets the review rounds on Sonnet before the app starts, so the Settings dialog's shot shows one stage off its default, and the question screen's shot shows a question of a model after the route question of the request's first work item.
-</content>
-</invoke>
--- a/agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/trail/phases/phase-3.md
+++ b/agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/trail/phases/phase-3.md
@@ -70,3 +70,1 @@
 `OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names, did not run: the spawn kept it from the crafter (`gaps.md` *Not verified*).
-</content>
-</invoke>
```

```iadd
verdict: fixed 9718f972
answer: The two lines are taken out of `changelog.md` and `trail/phases/phase-3.md`; they were the closing tags of the write that made each file. `git grep -n -e '^</content>' -e '^</invoke>' HEAD -- .` run after the fix prints none. `git grep -n -e '</content>' -e '</invoke>' -e '<parameter name' -- .` prints only this record's own quotes of the lines, in this finding.
```

### 2. The Settings dialog's row in both editions of `docs/design.md` lists four stages, and the dialog draws five, "Frames" first

```iadd
severity: should
location: `docs/design.md:480`, `docs/design.ko.md:480`
evidence: executed `git grep -n -F '"Review rounds", "Fix passes", "Inspection"' 82da4a1a -- .`; read `apps/desktop/src/shared/stage-models.ts:22`, `apps/desktop/src/shared/protocol.ts#ROLE_STAGES`, the shot `screenshots/night-watch-dark-app-settings.png`
```

Why it matters: `docs/design.md:480` says "Under the sentence stands a row for each stage, in the order of the daemon's stages: "Review rounds", "Fix passes", "Inspection" and "Judgments between rounds"." The Korean edition says the same at its line 480. Phase 1 wrote the sentence at `690b041f`, before the merge `84c9d624` brought #52's pair `framer` at `frame` into `ROLE_STAGES`. At the target, `STAGE_WORDS` (`src/shared/stage-models.ts:22`) names "Frames" first, `settingsRows` draws a row for each pair of `ROLE_STAGES`, and the committed shots show five rows. The merged-in text this contradicts is #52's `ROLE_STAGES`; the sentence is this work item's. `docs/design.md` is the document the next change of the dialog is checked against, so a reader of it is told the dialog has no row for the frame. The search printed the two lines above and the frame's *The window's words* row, which names "Frames" and is dated `at 84c9d624`, so it stands. Phase 3's record says it removed the count of the stages from the screenshot paragraph (`trail/phases/phase-3.md:19`); this list in the dialog's row is a second statement of the same fact, which that change left. A list of the members goes stale again at #54's build stage, so the fix names the source of the rows and the first one, and lists no member after it. The search is a sample under contract rules 12 and 19: a statement of the four rows in other words escapes it.

Paste-ready fix, the sentence in each edition:

```text
docs/design.md:480, in place of the sentence quoted above:
Under the sentence stands a row for each stage, in the order of the daemon's stages, each named by its word in `src/shared/stage-models.ts#STAGE_WORDS`, "Frames" first.

docs/design.ko.md:480, in place of "그 문장 아래에는 데몬의 단계 순서대로 단계마다 행이 하나씩 놓입니다. "Review rounds", "Fix passes", "Inspection", "Judgments between rounds"입니다.":
그 문장 아래에는 데몬의 단계 순서대로 단계마다 행이 하나씩 놓입니다. 행의 이름은 `src/shared/stage-models.ts#STAGE_WORDS`가 단계마다 정한 말이고, 맨 앞은 "Frames"입니다.
```

```iadd
verdict: fixed f3041430
answer: The sentence of the row "The Settings dialog" now reads, in `docs/design.md`, "Under the sentence stands a row for each stage, in the order of the daemon's stages, each named by its word in `src/shared/stage-models.ts#STAGE_WORDS`, "Frames" first." The Korean edition is the paste-ready fix's words. `node scripts/documents-check.mjs` exits 0. `git grep -n -F '"Review rounds", "Fix passes", "Inspection"' HEAD -- .` run after the fix prints `frame/design.md:229`, the frame's *The window's words* row dated at `84c9d624`, which names "Frames" and stands, and this record's own quotes. `git grep -n -i -e 'four stages' -e 'four rows' -e '네 단계' -e '행 네' -- docs apps/desktop/src apps/desktop/role-bundle` printed one line, `docs/roadmap.ko.md:23`, whose "네 단계" is the four steps of the product's first session, not the dialog's rows. The searches are a sample.
```

### 3. A pane's head, appended to every Owl Chain pane's system prompt, still says the session asks nothing else at the start, and the skill now adds a question of the models to that call

```iadd
severity: should
location: `apps/desktop/role-bundle/skills/inspection/SKILL.md:51`, `apps/desktop/src/daemon/pane-chain.ts:59`, `apps/desktop/test/pane-chain.test.ts:35`, `docs/architecture.md:167`, `docs/architecture.ko.md:167`, `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/frame/design.md:248`
evidence: executed `git grep -n -F "asks nothing else at the start" 82da4a1a -- . ':!agentory/threads'` and `grep -c -F "runs the chain command's \`choose-route\` and asks nothing else at the start:" agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md docs/architecture.md`; read `apps/desktop/src/daemon/pane-chain.ts:59`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:38-56`
```

Why it matters: *Scope* item 10 has a pane's session add one question headed "Models" to the call that asks the route, and this work rewrites the skill's sentence to "Ask nothing else at the start but the one question of the models that *The models of the stages* adds to that call" (`SKILL.md:51`). The pane's head, which the merge brought from #220 and #455 (`pane-chain.ts:59`), is appended to the system prompt of every pane on the Owl Chain and says, unqualified: "It asks nothing else at the start: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names." The session then holds two rules on the same moment, and the one in its system prompt forbids the question the skill asks for. Which one a session follows is not known (`frame/questions.md` Q4 is the run that would show it), and a session that follows the head says its recommendation and asks nothing, which is *Scope* item 10's second bullet applied where the route does not stand. The frame names the skill's sentence as the one to amend (`plan.md` *Overlap with the release*, the row of #220 and #455) and does not name the head. The search printed the head, its pin in `test/pane-chain.test.ts:35`, and `docs/architecture.md:167`, which states the head's words in *What each session loads*; `docs/architecture.ko.md:167` says the same in Korean ("처음에 다른 것은 묻지 않는다는 것입니다"). #455's frame, unsettled at the target, writes the English clause again in its `to` for that section (`agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:90`, two matches), so the settle would keep it unless this work's *Rule changes* amends it after #455's. The search is a sample under contract rules 12 and 19.

Paste-ready fix, in four places:

```ts
// apps/desktop/src/daemon/pane-chain.ts:59, and the same string in apps/desktop/test/pane-chain.test.ts:35:
// in place of "It asks nothing else at the start: not whether"
'... does what the section *The route, before the first edit* of that document says. It asks nothing else at the start but the one question of the models that the section *The models of the stages* of that document adds to the call that asks the route: not whether the run stops for a question, which the route decides, not the branch, which is the worktree\'s, and not the base, which `OWLERY_BASE` names. ...'
```

```text
agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/frame/design.md, two entries added to *Rule changes*:

- change
  file: docs/architecture.md
  section: What each session loads
  from: runs the chain command's `choose-route` and asks nothing else at the start:
  to: runs the chain command's `choose-route` and asks nothing else at the start but the one question of the models that *The models of the stages* of that document adds to the call that asks the route:
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: `choose-route`를 돌리고 처음에 다른 것은 묻지 않는다는 것입니다.
  to: `choose-route`를 돌리고, 처음에는 그 문서의 *The models of the stages*가 경로를 묻는 호출에 더하는 모델 질문 하나 말고는 다른 것을 묻지 않는다는 것입니다.
```

The fix pass checks against the bundle's `docs/forms/the-rule-changes.md` whether a `from` may be a clause of a sentence, as here, and otherwise quotes the whole sentence as #455's `to` leaves it. *Removes* gains no row: the clause is amended, not removed.

```iadd
verdict: fixed 85ba5453
answer: The head's sentence in `src/daemon/pane-chain.ts` reads as *Scope* item 10 gives it since the fold `3ea0f45c`: "It asks nothing else at the start but the one question of the models that the section *The models of the stages* of that document adds to the call that asks the route: not whether the run stops ...". That sentence alone changed. Its pin in `test/pane-chain.test.ts` was changed first and run against the old head: `node scripts/test-in-electron.mjs test/pane-chain.test.ts`, 1 failed and 8 passed, on the case that pins the head. With the head changed, `agentic mutate` that put the old clause back went red. `skills/inspection/SKILL.md:51` stands as phase 3 wrote it. `docs/architecture.md` and `docs/architecture.ko.md` change through the two operations of `## Rule changes` the fold added, not here. `git grep -n -F "asks nothing else at the start" HEAD -- . ':!agentory/threads'` run after the fix prints the head and its pin, which hold the new sentence, the name of the pin's case, and `docs/architecture.md:167`, which the settle rewrites.
```

### 4. A hand's `recommends:` line that does not read stops the frame with a sentence that blames `frame/questions.md`, and leaves the frame's files to a next frame stage that meets the same refusal

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:608-616`, `apps/desktop/src/daemon/stage-records.ts:248-249`, `apps/desktop/src/daemon/stage-records.ts:578-581`
evidence: read `apps/desktop/src/daemon/stage-records.ts:251-257`, `apps/desktop/src/daemon/stage-records.ts:608-617`, `apps/desktop/src/daemon/chain.ts:89`, `apps/desktop/src/daemon/chain.ts#modelQuestions`, `apps/desktop/src/daemon/record-blocks.ts#ROUTE_BLOCK`
```

Why it matters: this is a failure path the change adds. `batchAtFrame` now calls `chain.ts#modelQuestions(routing)`, which throws, naming the routing's line, for a `recommends:` line whose stage is none of `AFTER_BATCH` or whose model is none of `MODEL_CHOICES`. `ROUTE_BLOCK` takes any lower-case names on that line, so a hand's edit such as `recommends: frame opus: ...` passes the block reader and reaches the throw. `recordFrame` wraps every throw of `batchAtFrame` as "`<frame>/questions.md` does not give the batch its questions: line N of the routing recommends ..." (`stage-records.ts:614`, where `FRAME_FILES[2]` is `questions.md` by `chain.ts:89`). The sentence's subject is the frame's file, and the cause is in `routing.md`. Its docstring then says the frame's files "stay in the worktree as the next frame stage's draft" (`stage-records.ts:578-581`), so the next frame stage writes its batch from the same routing and stops on the same line; no frame stage can mend it. The docstrings of `batchAtFrame` (`stage-records.ts:248-249`, "what the writers throw") and `recordFrame` (`stage-records.ts:578`, "where the table of `questions.md` does not read") name no refusal of the routing. No case drives this path: the case that pins the throw calls `modelQuestions` alone (`test/chain.test.ts`, *throws, naming the line, for a hand's line that recommends the frame or no stage*), so a case in the frame stage's cases of `test/chain.test.ts` (`describe("the frame stage (#52)")`) is owed with the fix.

Paste-ready fix, in `recordFrame` after the line that reads `routing` (`stage-records.ts:609`), before `batch` is defined:

```ts
  // A `recommends:` line of the routing that names no stage after the batch or no model is a hand's edit of the routing, which no frame stage mends, so it stops the stage before the frame's commit and names the routing.
  try {
    modelQuestions(routing);
  } catch (error) {
    throw new ChainStop(`${standing.directory}/${ROUTING_FILE} does not give the batch its questions of a model: ${error instanceof Error ? error.message : String(error)}`);
  }
```

`modelQuestions`, `ChainStop` and `ROUTING_FILE` are imported in `stage-records.ts` at the target. The docstring of `recordFrame` gains, after "where the table of `questions.md` does not read (`batchAtFrame`)": "where a `recommends:` line of the routing does not read (`chain.ts#modelQuestions`), which names the routing". The docstring of `batchAtFrame` changes "and what the writers throw" to "what `chain.ts#modelQuestions` throws for a `recommends:` line that does not read, and what the writers throw".

```iadd
verdict: fixed 09387bbb
location: `apps/desktop/test/chain.test.ts`
answer: `recordFrame` reads every `recommends:` line of the routing at the head through `chain.ts#modelQuestions` before the frame's commit, and a line that does not read stops the stage with a `ChainStop` that names the routing: "<directory>/routing.md does not give the batch its questions of a model: line N of the routing recommends ...". Nothing is committed, and the head stays. The docstrings of `recordFrame` and `batchAtFrame` name that refusal, in the paste-ready fix's words. The case is new in `describe("the frame stage (#52)")` of `test/chain.test.ts`: a judged routing whose `recommends:` line a hand moved to `frame`. Run before the code changed, it failed on the stop's sentence, which named `frame/questions.md`. `agentic mutate` that took out the read of the routing went red. The fix adds a branch to an existing body, and no unit the frame does not hold.
```

### 5. Phase 1's Status cell in `plan.md` reads empty: its row holds five cells, and the commit stands in the one a table drops

```iadd
severity: should
location: `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/frame/plan.md:59`
evidence: executed `sed -n 59p frame/plan.md`, split on its pipes: 5 cells against the header's 4, and `sed -n 58p` of the header row: 4; read `frame/plan.md:57-61`
```

Why it matters: the row of phase 1 ends `... as contract rule 15 asks. || \`8e65d6f3\` |`. The doubled pipe makes an empty fourth cell, the Status column, and a fifth cell that holds the commit. A table renderer drops the fifth cell, and a reader of the column reads phase 1 as open. The plugin's `skills/implement/SKILL.md` makes the Status cell the trace that the phase was built and closed, so the closing commit of phase 1 is not stated where a reader looks for it. The rows of phases 2 and 3 hold four cells.

Paste-ready fix, the end of `plan.md:59`:

```text
... Each new case is shown red as contract rule 15 asks. | `8e65d6f3` |
```

```iadd
verdict: fixed 3ea0f45c
answer: The framer's fold `3ea0f45c` writes phase 1's Status cell as the paste-ready fix gives it, so the row holds four cells and the Status column holds `8e65d6f3`. The fix pass changed nothing here.
```

### 6. The closing memo says nothing of phase 3's read of its range, which took the long hunks by hunk, and that read missed lines the read was owed

```iadd
severity: should
location: `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/gaps.md:38-40`, `agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/trail/phases/phase-3.md:5`
evidence: executed `git grep -n -e "The read of phase" 82da4a1a -- agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one/`; read `trail/phases/phase-3.md:5`, `trail/phases/phase-3.md:19`
```

Why it matters: claimed, in the hand-back of phase 3 as the spawn prompt relays it: the builder read the long hunks of `daemon.ts`, `stage-records.ts` and `chain-command.ts` by hunk, and the test hunks as written. The memo holds a paragraph on how the read of phase 1's and of phase 2's range fell short of the whole file (`gaps.md:38` and `gaps.md:40`); the search printed those two and no paragraph for phase 3. `phase-3.md:5` lists the corrections of the read at `85ca3136` and says nothing of what the read did not take. The read was owed the records the range wrote whole and missed two things in them: the stray lines its own commit `8e091f1d` wrote into `changelog.md` and `phase-3.md` (finding 1), and the four-stage list of `docs/design.md:480` (finding 2), a sentence of the paragraph whose count of the stages `phase-3.md:19` says phase 3 corrected. So the account hands back a partial read as if it had been whole, and a reader of the memo cannot tell which parts of phase 3's range no party of the build has read.

Paste-ready fix, a paragraph after `gaps.md:40`, which the fix pass checks against what the read of phase 3 took and corrects where it differs:

```text
The read of phase 3's range did not take `agentic range`'s file to its last line. It took the hunks of `src/daemon/daemon.ts`, `src/daemon/stage-records.ts` and `src/daemon/chain-command.ts` with the lines around them, the hunks of `test/` as they were written, and each record of the work item whole.
```

```iadd
verdict: fixed 9f1459cf
answer: `gaps.md` *Not done* holds a paragraph after the two of phases 1 and 2. It says that the read of phase 3's range did not take the range's file to its last line, and what it took: every hunk of `daemon.ts`, `stage-records.ts` and `chain-command.ts` with two lines around it, and the comment lines alone of `chain.ts`, `decision-record.ts`, `record-blocks.ts`, `stage-models.ts` and `src/shared/`. It did not read `test/`, `role-bundle/` and `docs/` again after they were written, nor the records after `8e091f1d`. It names findings 1 and 2 as what that left. `git grep -n -e "The read of phase" HEAD -- <the directory>` run after the fix prints the three paragraphs and this record's quotes. The fix pass's own read, at `09387bbb`, the last commit of the pass: `agentic range agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one --from 82da4a1a --out <scratch>/fix-1/range.txt` printed `agentic range: 82da4a1a87be825141c77788d88e2f567442bba0..09387bbbfddf7172dee4b1635065b22eaa43431e` and `wrote: <scratch>/fix-1/range.txt, 2757 lines`. That read did not take the file to its last line either. It took every hunk of `src/daemon/stage-records.ts`, `src/daemon/pane-chain.ts`, `docs/design.md` and `docs/design.ko.md`, the one hunk of `test/pane-chain.test.ts` and the new case of `test/chain.test.ts`. It did not take the 1,394 lines of `chain.test.ts` that `git diff -W` widens that case to. Of the records, it took the framer's and the orchestrator's folds by `git show 3ea0f45c` and the parts this pass changed. It searched the rest of `frame/design.md`, `frame/plan.md`, `gaps.md`, `changelog.md`, `routing.md` and `pr.md` for what the fixes touch, with `grep -n -i -e 'does not give the batch' -e 'recordFrame' -e "hand.s edit" -e 'asks nothing else' -e 'four ' -e 'pane-chain' -e '</'`, and read `pr.md` whole. That search is a sample, and found nothing HEAD contradicts. The narrow set at `09387bbb`, each command from `apps/desktop`: `test/decision-record.test.ts test/chain-command.test.ts test/pane-chain.test.ts`, 198 passed; `test/chain.test.ts`, 159 passed; `test/chain-judgments.test.ts`, 37 passed; `test/pr-check.test.ts`, 35 passed, a file that imports `stage-records.ts` and that no phase's *Verified by* cell names; `OWLERY_BACKGROUND=1` `test/role-bundle.test.ts`, 32 passed; `OWLERY_BACKGROUND=1` `test/pane-session.test.ts`, 1 skipped; `node scripts/documents-check.mjs`, exit 0. `test/daemon-word.test.ts` failed one case on each of two runs, and the two were different cases: the retry of a failing `pre-commit` hook, after 300 s, and the record left uncommitted while a session works. Each failed on a wait, while another session's tests held the machine, and neither reads the head's text or the frame's commit, which are what this pass changed. Phase 3 ran the file whole at `5a16ad42`, and all 56 passed. Nobody ran it at the base, so whether it fails there too is unverified, and the broad gate answers it.
```

## Confirmations

What matched: *Scope* item 6 and the merge's resolution. `startRoleSession` reads the head with `worktreeHead(...).catch(() => null)` and reads no `Models` row where it is null (`apps/desktop/src/daemon/daemon.ts:4339-4340`), then `beginHeadless` takes the session to #127's refusal. The case of `test/daemon.test.ts:575-586` runs every pair of `ROLE_STAGES` with `.git` removed and holds that the adapter starts nothing. Where the head reads, a row that does not read throws from `routedModels` through `chosenModels`. Read, not run.

What matched: the order of precedence has one home, `src/daemon/stage-models.ts#modelFor`, which `Daemon#beginHeadless`, `chain-command.ts#handed`, `stagesInForce` and `Daemon#modelsAnsweredOf` call. `beginHeadless` passes no `model` to the adapter at the rung `cli`, and `claude.ts#launchOf` then reads the stage's, as `adapter.ts#RoleStart` states. Read.

What matched: `gaps.md:10` asks the proofer to read `showStageModels` against a daemon that sends no `stageModels`. `renderer.ts` sets `held.stageModels` to null where `ready` carries none, and `showStageModels` (`src/renderer/app-settings.ts`) then hides `#app-settings-stages` and `#app-settings-stages-says` and empties the rows. The rows and the sentence are not drawn. Read.

What matched: `decision-record.ts#withModels` replaces a single row in place, writes one before `Branch` where none stands, collapses a row written twice into one, and takes every such row out for an empty choice, as *Scope* item 8 and *Data & interfaces* state. `routeRows` refuses a row written twice and gives `models` as a value, so a whole route still compares. Read.

What matched: `Daemon#answerBatch` refuses an answer to any question whose `sets` is not null that names none of its options, and `modelsAnsweredOf` rewrites the routing once before anything is written, so an unreadable `Models` row refuses the batch with nothing written, as *Scope* item 11 states. Read; `test/daemon-inbox.test.ts` holds the refusal and the rewrite.

What matched: every `from` of *Rule changes* stands at the target in the section it names, in both editions. Executed: a script over `frame/design.md` *Rule changes* that looked for each heading and each `from` in its file printed each `from` found.

What matched: the shots read against `docs/design.md`. The Settings dialog shows "Review rounds" on Sonnet with "Use the default" enabled and every other row on Opus with it disabled, under "Open files in", with the sentence that names Opus. The question screen asks the question of a model after the route question, with the four models, "Sonnet" as the default with "The orchestrator's recommendation for this work item.", and no "Another answer". Read: `night-watch-dark-app-settings.png`, `desk-light-app-settings.png`, `night-watch-dark-questions.png`, `register-light-questions.png`.

What matched: the labels of the build's account are honest. `gaps.md` names as unverified, with the orchestrator as answerer, `test:app`, the typecheck as the broad gate runs it, the whole desktop suite, the files that import `src/shared/protocol.ts` and the built-app files phase 3 did not run (`gaps.md:15-16`), and the measurements on a real pane and login of `frame/questions.md` Q2 to Q4 (`gaps.md:9`, `gaps.md:14`), which stand `open` there. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, `OWLERY_BACKGROUND=1 pnpm run test:app` and the typecheck. This round ran no test of any layer, so every claim above that a case holds something is `read` | `apps/desktop/test/` | the orchestrator, at the broad gate |
| Whether a pane's subagent runs on the model `owed` prints over the definition's `model: opus`, whether each alias launches under each login, and whether one `AskUserQuestion` call takes the question "Models" after the route's | `frame/questions.md` Q2, Q3 and Q4 | the orchestrator, with one `pnpm run pane:run` and `pnpm run role:run` in `apps/desktop` |
| Whether a real orchestrator session writes a `recommend:` block that reads | `apps/desktop/role-bundle/agents/orchestrator.md` | the orchestrator, with one `pnpm run role:run` of the orchestrator on a work item made from an issue |
| Eight of the twelve shots, which this round did not open: Register's and Desk's dark ones, Night watch's light ones and Register's light Settings dialog | `screenshots/` of the work item | the next round or the inspector, by opening them against `docs/design.md` |
| The test files the diff changes other than those named in the opening paragraph, read by their cases' names and not hunk by hunk, for whether each new case holds a fact its group does not | `apps/desktop/test/stage-models.test.ts`, `decision-record.test.ts`, `chain.test.ts`, `chain-command.test.ts`, `daemon.test.ts`, `role-bundle.test.ts`, `terminal-basics.test.ts`, `workflow.test.ts`, `claude-adapter.test.ts`, `ledger.test.ts` | the next round |

## Probes

| Command | Result |
|---|---|
| none | No probe ran. Each finding was settled by reading and by the searches its `evidence:` line names. |
