# Review round 2: 1795922980-a-stage-has-a-default-model-and-routing-recommends-one

```iadd
target: 583f7ad6, fixes 82da4a1a..583f7ad6
```

This is a verifying round over the fixes of round 1, from `82da4a1a` to `583f7ad6`. The range holds no merge (`git log --merges --oneline 82da4a1a..583f7ad6` printed nothing), so the round reviews the fix pass's own commits and the framer's fold `3ea0f45c`. The code it reviewed is every hunk of `apps/desktop/src/daemon/pane-chain.ts`, `apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/pane-chain.test.ts`, `docs/design.md` and `docs/design.ko.md` in that range, and the units around them that the fixes put into effect: `paneHead` whole, `recordFrame` and `batchAtFrame` whole, and `chain.ts#modelQuestions` and `#routeQuestion`.

What the round read whole at `583f7ad6`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, and `trail/phases/phase-1.md` to `phase-3.md`. No `pr.<lang>.md` stands, and `Commit and pull request language` is English, so none is owed. Each quote of `pr.md` stands at its coordinate at the target; the new row of *Judgments of the run* is the seventh, so `pr.md`'s "row 6" still names the row of the title.

Carried from round 1 and not re-established: the base `4750a1ca`, which the branch holds through the merge `84c9d624`; that no `agentory/parity.json` stands; and the coordinates of the units round 1 confirmed (`modelFor`, `withModels`, `answerBatch`, `showStageModels`). No verdict of round 1 is carried. `python3 skills/code-review/scripts/chain_check.py --baseline 4750a1ca --root <the branch worktree> --worktree` printed no notice at a line of `frame/design.md` naming a test pin or a copy.

## Findings

### 1. The docstring of `paneHead` and the name of the case that pins the head still say the session asks nothing else at the start, and the head no longer says so

```iadd
severity: should
location: `apps/desktop/src/daemon/pane-chain.ts:42-43`, `apps/desktop/test/pane-chain.test.ts:27`
evidence: executed `git grep -n -i -e 'nothing else' -e 'asks nothing' -e 'ask nothing' 583f7ad6 -- apps docs`; read `apps/desktop/src/daemon/pane-chain.ts:35-61`, `apps/desktop/test/pane-chain.test.ts:27-40`
regression: round-1#3
```

The unit is `pane-chain.ts#paneHead`, whose returned head `85ba5453` changed, and the case of `test/pane-chain.test.ts` whose assertion the same commit changed. *Scope* item 10 of `frame/design.md` says the head's sentence reads "It asks nothing else at the start but the one question of the models that the section *The models of the stages* of that document adds to the call that asks the route", and the fix rewrote that sentence at `pane-chain.ts:59` and its pin at `pane-chain.test.ts:35`; it left the docstring of the same function and the name of the case it changed, which round 1's paste-ready fix did not name, so the defect came from the round's fix as written and from a pass that applied it to the one coordinate.

Why it matters: the docstring of `paneHead` (`pane-chain.ts:42-43`) says "before its first edit the session runs the chain command's `choose-route` and asks nothing else at the start". Before the fix it described the head truly. After it, it describes a head that forbids the question of the models the head now allows. The docstring is the code's statement of the unit, and the next agent that edits the head reads it: an edit that brings the head back to its docstring takes back *Scope* item 10. The name of the case (`pane-chain.test.ts:27`) says the case pins that the session "asks nothing else at the start", and the case is the one *User scenarios* row 11 names for the head, so the name claims a fact the frame states, in its old form. The fix pass's answer lists "the name of the pin's case" among the lines its search printed, and changed nothing of it. Its search ran on one line, `git grep -n -F "asks nothing else at the start"`, which cannot print the docstring, where "asks nothing" ends line 42 and "else at the start" opens line 43. The search above printed both places and no other statement of the rule in `apps/` or `docs/` outside the head, its pin, `skills/inspection/SKILL.md:51`, `test/role-bundle.test.ts:295`, which hold the new rule, and `docs/architecture.md:167` with its Korean twin, which *Rule changes* amends. The search is a sample under contract rules 12 and 19: a statement of the rule in other words escapes it.

Paste-ready fix, in two places:

```text
apps/desktop/src/daemon/pane-chain.ts:41-45, the docstring of paneHead, in place of the lines from "the bundle's document and the pane's environment say how" to "start, a plugin's among them.":
 * the bundle's document and the pane's environment say how, and before its
 * first edit the session runs the chain command's `choose-route` and asks nothing
 * else at the start but the one question of the models that the document's
 * *The models of the stages* adds to the call that asks the route, the route
 * `choose-route` gives being the work item's, so that the session takes no
 * routing step that other text it holds names at the start, a plugin's among
 * them.

apps/desktop/test/pane-chain.test.ts:27, in the case's name, in place of "and asks nothing else at the start;":
and asks nothing else at the start but the one question of the models that *The models of the stages* adds to the call that asks the route;
```

```iadd
verdict: fixed 10fd92cb
answer: The docstring of `paneHead` (`pane-chain.ts:41-46`) and the name of the head's case (`pane-chain.test.ts:27`) take the paste-ready fix's words. In the docstring, the sentence "The steps are the document's," that line 45 held after "a plugin's among them." is kept, so the fix's last line runs into it. The tsc check `npx tsc --noEmit -p .` exits 0. `node scripts/test-in-electron.mjs test/pane-chain.test.ts`, run under the shared lock at `10fd92cb`, passed 9 of 9. Run again after the fix, across line ends, `rg -U -n -i -o -P '(asks?|ask)\s+nothing[\s*/]+else[\s*/]+at[\s*/]+the[\s*/]+start.{0,60}' apps docs skills` printed each place with the words that follow the rule. Every statement names the question of the models except `docs/architecture.md:167`, which `## Rule changes` amends at the settle. The places that name it are `pane-chain.ts:42-43` (the docstring) and `pane-chain.ts:61` (the head), `test/pane-chain.test.ts:27` and `:35`, `skills/inspection/SKILL.md:51` and `test/role-bundle.test.ts:295`. `skills` holds nothing at the repository's top. `rg -U -n -P '다른\s*것은\s*묻지' apps docs` printed only `docs/architecture.ko.md:167`, which `## Rule changes` amends too. `rg -U -n -i -P 'nothing\s+else\s+is\s+asked|asks\s+no\s+other' apps docs` printed nothing. These searches are a sample, since a statement of the rule in other words escapes them. The read of the range ran at `10fd92cb`: `agentic range agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one --from 583f7ad6 --out <scratch>/fix-2/range.txt` printed `agentic range: 583f7ad69915e035e827f77064261a569eb6036c..10fd92cbb1075b29e77347e451c1b68c5f7b5bb5` and `wrote: <scratch>/fix-2/range.txt, 735 lines`. The read took the two code hunks whole, `gaps.md` and `changelog.md` whole, and `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` by the searches above. The pass changed none of the records, and the read found nothing in them that HEAD contradicts.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: claimed, the two stray lines are out of `changelog.md` and `trail/phases/phase-3.md`. Executed: `git grep -n -e '^</content>' -e '^</invoke>' -e '<parameter name' 583f7ad6 -- .` prints one line, `trail/rounds/round-1.md:42`, the fix pass's own answer quoting the search. `changelog.md` ends at its bullet on the screenshot run (line 14), and `phase-3.md` at its sentence on `test:app` (line 70). Read.

```iadd
confirms: round-1#2
```
What holds: `docs/design.md:480` and `docs/design.ko.md:480` name the rows by `STAGE_WORDS`, "Frames" first, and list no other member. `apps/desktop/src/shared/stage-models.ts:22` gives "Frames" first. Read, with two more shots than round 1 opened: `register-dark-app-settings.png` and `night-watch-light-app-settings.png` each show five rows, "Frames", "Review rounds" on Sonnet with "Use the default" enabled, "Fix passes", "Inspection" and "Judgments between rounds". Executed: `node scripts/documents-check.mjs` in the clone at the target exits 0. The citation `src/shared/stage-models.ts#STAGE_WORDS` is written from `apps/desktop`, as `docs/testing.md:36` writes one, while the other source paths of `docs/design.md` (lines 39 and 57) are written from the repository's top; a reader finds the file with one search, so the round opens no finding for it.

```iadd
confirms: round-1#3
```
What holds: the head's sentence at `pane-chain.ts:59` is word for word the sentence *Scope* item 10 gives (`frame/design.md:65`), and the pin at `test/pane-chain.test.ts:35` holds it whole. The framer's fold adds two operations to `## Rule changes`. Executed: the English `from` (`frame/design.md:298`) stands once in `docs/architecture.md`, and once in #455's `to` for the same section (`agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/frame/design.md:90`) as its first sentence, so it stands before and after the settle applies #455's operation, which merged first. The Korean `from` (`frame/design.md:304`) stands once in `docs/architecture.ko.md`; #455's Korean operations change other sentences of that section (its `frame/design.md:93-95`). The fix's other half is finding 1 above, which names this finding on its `regression:` line.

```iadd
confirms: round-1#4
```
What holds: `recordFrame` (`stage-records.ts:613-618`) runs `modelQuestions(routing)` before `batch` is defined and before `commitRecords`, and turns a throw into a `ChainStop` that names `<directory>/routing.md`. The docstrings of `recordFrame` and `batchAtFrame` name that refusal. The new case of `describe("the frame stage (#52)")` in `test/chain.test.ts:1782` stops the chain on the frame with that sentence, one failed stage and the head unmoved; no other case of the group drives the routing's refusal, and the case of `modelQuestions` at `test/chain.test.ts:826` holds the throw alone. One difference from `batchAtFrame`, read: `recordFrame` reads the lines wherever the work item was handed over, while `batchAtFrame` reads them only where the record holds no batch yet (`routeQuestion` gives null without a judged block, and so does `routeRecommends`). So a hand's edit of a `recommends:` line after the batch was written now stops a frame stage for a line no reader then reads. The stop names the line, and one edit mends it, so the round opens no finding for it. Executed: the new case passes at the target, and with the `try` block alone taken out of `recordFrame` in the clone it fails on the stop's sentence, which then names `frame/questions.md`, as the fix pass says it did before the fix (*Probes*).

```iadd
confirms: round-1#5
```
What holds: executed, each of `frame/plan.md` lines 57, 59, 60 and 61 split on its pipes holds four cells, and phase 1's Status cell holds `8e65d6f3`.

```iadd
confirms: round-1#6
```
What holds: `gaps.md:42` says what the read of phase 3's range took and what it left, and that round 1's findings 1 and 2 were what it left; both are fixed at the target (`9718f972`, `f3041430`). How much the read took is the build's account and was not re-run. The fix pass's account of its own read calls its search of the records a sample, which it was; what that read left is finding 1.

What matched: the frame's statements the fold changed. `frame/design.md` *Grounding* row 38 dates the head's old words to `84c9d624`, which held them; *Scope* item 10, *User scenarios* row 11, `frame/questions.md` line 13 and `frame/plan.md` *Overlap with the release*, the row of #220 and #455, state the head as it stands at the target. Read.

The fix pass's claim on `test/daemon-word.test.ts`: it failed one case on each of two runs, a different case each time, the retry of a failing `pre-commit` hook and the record left uncommitted while a headless session works, and the pass reads them as waits under another session's load. This round ran the file alone in its clone at the target under the machine's lock: 1 failed and 55 passed, in 65.8 s against the `pty` layer's budget of 60 s a file. The case that failed is a third one, *reads the pull request again after the read under way where a `readLists` arrives while gh is asked*, which timed out at `test/daemon-word.test.ts:922`, its wait for the second call of the stand-in `gh`. None of the three cases waits on a unit this work changed. The case of the hook's retry drives the word's commit and its retry, which no hunk of `git diff 4750a1ca..583f7ad6 -- src/daemon/daemon.ts` touches. The case of the pull request drives the watch of a pull request through `github.ts`, which the branch does not change; `ready` carries this work's `stageModels`, which the case does not read. The case of the headless session goes through `startRoleSession` and `beginHeadless`, which phases 1 and 2 changed, but both read the routing and the person's default before the adapter starts, and the case's window, the fake adapter's 400 ms after `startRoleSession` resolves, opens after those reads. The fix pass changed none of the three paths. Three runs failing three different cases on waits reads as load, as the pass says; it is not shown, since nobody ran the file at the base (*Not judged*).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, `OWLERY_BACKGROUND=1 pnpm run test:app` and the typecheck. This round ran the files its *Probes* name and no other | `apps/desktop/test/` | the orchestrator, at the broad gate |
| Whether `test/daemon-word.test.ts` fails at the base `4750a1ca` as well. Nobody ran it there | `apps/desktop/test/daemon-word.test.ts` | the orchestrator, at the broad gate, which reports a failure as new or failing on base too |
| Whether a pane's subagent runs on the model `owed` prints, whether each alias launches under each login, and whether one `AskUserQuestion` call takes the question "Models" after the route's (carried from round 1) | `frame/questions.md` Q2, Q3 and Q4 | the orchestrator, with one `pnpm run pane:run` and `pnpm run role:run` in `apps/desktop` |
| Six of the twelve shots, which no round opened: Register's light and Desk's dark Settings dialog, and the question screen in Night watch light, Register dark, Desk dark and Desk light | `screenshots/` of the work item | the inspector, by opening them against `docs/design.md` |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-word.test.ts`, in `apps/desktop` of the clone at `583f7ad6`, alone under the machine's lock | 1 failed, 55 passed, 65.8 s: *reads the pull request again after the read under way where a `readLists` arrives while gh is asked* timed out at `test/daemon-word.test.ts:922` |
| `node scripts/test-in-electron.mjs test/pane-chain.test.ts`, the same place | 9 passed |
| `node scripts/test-in-electron.mjs test/chain.test.ts -t "round 1 finding 4"`, the same place | 1 passed, 158 skipped |
| The same command, with the `try` block that calls `modelQuestions` taken out of `recordFrame` in the clone by an edit, then put back | 1 failed: the stop said `frame/questions.md does not give the batch its questions` where the case expects `routing.md does not give the batch its questions of a model` |
| `node scripts/documents-check.mjs`, at the clone's top | exit 0 |
