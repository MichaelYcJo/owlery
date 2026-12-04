# Review round 2: 1796339494-nobody-sees-which-model-each-stage-ran-on

```iadd
target: efa604ea, fixes 5af102ff..efa604ea
```

This is a verifying round. It read the diff `5af102ff..efa604ea` in a clone at `efa604ea`: the fix commits `dd92b3a0`, `e2f76e49` and `a9f14043`, and `efa604ea`, which appends round 1's close blocks. It read them against round 1's three findings and their closes, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and the three phase records. The range holds no merge of the base (executed `git log --merges 5af102ff..HEAD`, which printed none). By the caller's narrowing (the owner's rules of 2026-11-30 and 2026-12-01), the round judged whether the fixes keep the frame's promises and the issues' *Done when* lines. It judged no record's wording beyond a statement that contradicts the tree, and it raises `must` only where a promise breaks.

Carried from round 1 and not established again: where each subject lives (`pane-stage-entries.ts`, `model-outcomes.ts`, the scene in `screenshots-scene.ts`), the phase records' mutation tables and `seen red` runs as the builders' claims, and the fix pass's `agentic mutate` runs as its claims (read). The round re-ran round 1's probe of finding 3, ran the new cases of `model-outcomes.test.ts` against the code before the fix, ran three test files narrowly, opened three of the twelve retaken shots, and checked each shot link of `gaps.md` against the head.

## Findings

### 1. The closing memo's links to the twelve retaken shots still name phase 2's commit, so the pull request's body would show the old look of a pane's line and the pull request check would refuse it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:16`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:18`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:20`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:24`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:26`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:30`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:32`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:36`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:38`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:42`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:44`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:48`, `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:50`
evidence: executed, for each link of `gaps.md`, `git rev-parse <commit>:<path>` against `git rev-parse HEAD:<path>`, and the same comparison of `dd92b3a0` against the head for every file under the work item's `screenshots/`; read `docs/design.md:547`, `pr-check/lib/shots.py:1`, `pr-check/lib/shots.py:42`, and the plugin's `skills/code-review/scripts/pr_body.py:24`
reopens: round-1#1
```

Why it matters: round 1's finding 1 rested on what a person sees in the pull request's shots: "A person who reads the pull request's shots to see what #418 changes sees a pane's stage with a cost." The fix pass took the twelve shots of the views `finished` and `picked` again at `dd92b3a0`. It left the links that show them. `docs/design.md:547` states the rule: "The body holds one link for every file under the work item's `screenshots/`, at a commit that holds that file as the head commit holds it, so a run that takes the shots again moves each link to a commit that holds its new file." The same paragraph says `agentic pr-body` copies the links "from the work item's `gaps.md` *Not done*", and the plugin's `pr_body.py:24` copies that section whole. Every link of `gaps.md` names `38730ef85c21fbc4f3da07bd3092ca22e4ef8f46`, phase 2's commit. The comparison above printed "DIFFERS" for each of the twelve `finished` and `picked` files and "same" for the six `lapsed` files.

A body composed at the head therefore shows the twelve old images. In those images the fix pass's line holds "12,300 / 2,100", "48,000 / 9,200" and "$0.28 converted", the look round 1 found false. So the close of round 1's finding 1 holds in the tree, but not in the one place a person reads the shots. The pull request check's count (`pr-check/lib/shots.py`, message `STALE` at line 42) refuses each such link as "names a commit that does not hold it as the head commit does". The pull request cannot pass until the links move, so it is cheapest to move them in this fix pass.

`dd92b3a0` holds every file under `screenshots/` as the head holds it (the second comparison printed nothing), so each of the twelve links can name it. The six `lapsed` links stay at phase 2's commit, which holds those files as the head does. The sentence at `gaps.md:16` names the shots as phase 2's, and the fix below rewrites it too. The `lapsed` lines are not changed, so the block below does not list them.

```markdown
The shots of the views `finished`, `picked` and `lapsed` in Night watch's, Register's and Desk's dark and light appearances. The `lapsed` shots are phase 2's, and the fix pass of round 1 took the `finished` and `picked` shots again:

![The finished work item's sheet in Night watch, dark, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/night-watch-dark-finished.png?raw=true)

![The finished work item's sheet with its proofer's place pressed and round 1's record shown in Night watch, dark, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/night-watch-dark-picked.png?raw=true)

![The finished work item's sheet in Night watch, light, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/night-watch-light-finished.png?raw=true)

![The finished work item's sheet with its proofer's place pressed and round 1's record shown in Night watch, light, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/night-watch-light-picked.png?raw=true)

![The finished work item's sheet in Register, dark, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/register-dark-finished.png?raw=true)

![The finished work item's sheet with its proofer's place pressed and round 1's record shown in Register, dark, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/register-dark-picked.png?raw=true)

![The finished work item's sheet in Register, light, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/register-light-finished.png?raw=true)

![The finished work item's sheet with its proofer's place pressed and round 1's record shown in Register, light, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/register-light-picked.png?raw=true)

![The finished work item's sheet in Desk, dark, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/desk-dark-finished.png?raw=true)

![The finished work item's sheet with its proofer's place pressed and round 1's record shown in Desk, dark, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/desk-dark-picked.png?raw=true)

![The finished work item's sheet in Desk, light, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/desk-light-finished.png?raw=true)

![The finished work item's sheet with its proofer's place pressed and round 1's record shown in Desk, light, with the model column](../blob/dd92b3a00019ac8dfd287002deacaae181af0117/agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/desk-light-picked.png?raw=true)
```

Each of the twelve lines replaces the line of the same file at `gaps.md:18` to `gaps.md:50`, in place, and the first line replaces `gaps.md:16`. The `lapsed` lines between them stay as they are.

```iadd
verdict: fixed f91e18f
location: `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/gaps.md:16`, and the twelve links of the views `finished` and `picked` at `gaps.md:18` to `gaps.md:50`
answer: The twelve `finished` and `picked` links of `gaps.md` *Not done* now name `dd92b3a00019ac8dfd287002deacaae181af0117`, the commit that retook those shots, and the sentence at `gaps.md:16` says the `lapsed` shots are phase 2's and the fix pass of round 1 took the other twelve again, as the paste-ready text gives it. The six `lapsed` links stay at phase 2's commit. After the commit, `git rev-parse <commit>:<path>` against `git rev-parse HEAD:<path>` for each of the eighteen links printed the same blob for all eighteen (executed).
```

## Confirmations

What holds of round 1's finding 1, apart from the links above (read). `screenshots-scene.ts:258` gives the fix pass the entry `pane-stage-entries.ts#entryOfHeld` writes: a model and `usage: null`. The wait at `screenshots-views.ts:184` counts three converted costs and reads "No cost reported" on the fix pass's line. `docs/design.md:566` and `docs/design.ko.md:566` say the fix pass's entry holds no usage and its line reads "No cost reported". The window-level case at `inspection-sheet-view.test.ts:194` now writes the fix pass as a pane's entry, with `usage` null over `chainEntry`'s usage and no session, account or given. It reads that line's cost, model and missing session sentence, the sum "$0.84" and "1 stage reported no cost.", which `inspection-sheet.ts:397` writes. This answers the acceptance row "A pane's stage on the sheet", which asks for "a case that reads the window's sheet from the pane's ledger". The fix pass's `seen red` claim for that case, a mutant of `renderer/shared.ts`, is carried as its claim, not run here. The round opened three of the twelve retaken shots: `register-light-finished.png`, `night-watch-dark-finished.png` and `desk-dark-picked.png`. Each shows the line "Fix pass on round 1" with Sonnet, "4 min", no tokens, "No cost reported" and no session sentence, while round 1, round 2 and the inspector keep "$0.28 converted". The evidence searches of round 1's finding 1 printed the lines the close names, and each now states the pane's entry with no usage (executed). The finding is reopened above only for the links.

```iadd
confirms: round-1#2
```
What holds: `protocol-ledger.ts:51` now reads as round 1's paste-ready text gives it. It names a pane's stage and the model `owed` handed it, and the null of a pane's stage whose chain command told no model, which H2's last sentence asks. `git grep -n -F "the model the stage was launched on" -- apps docs` prints only `docs/architecture.md:283`, which *Rule changes* gives to the settle (executed). `git grep -n -F "launched on" -- apps/desktop/src` prints no other statement of the ledger field's contract. The other hits name a headless launch, which stays true (executed).

```iadd
confirms: round-1#3
```
What holds: `model-outcomes.ts:64` reads a round entry with no chain as naming no round. It judges the line it would return by `lineOf` after a JSON round trip, so it returns no line that `read` refuses. That is the whole class of lines the reader refuses, not only `rounds: 0`. `git grep -n "outcomeOf(" -- apps/desktop/src` prints one caller, `noteCleared` at `model-outcomes.ts:148`, so there is no other path into the unit (executed). Round 1's probe, written again in the round's scratch directory, now gives `null` from `outcomeOf` and from each of three `noteCleared` calls. It writes no file, and `read()` gives `{"lines":[],"unread":0}` (executed, `## Probes`). The two new cases fail against the code before the fix: with `outcomeOf` set back to its text at `5af102ff`, `model-outcomes.test.ts` failed both, each at "expected { workItemId: 3, …(6) } to be null", and passed the other nine (executed). With the fix restored, `model-outcomes.test.ts`, `stage-models.test.ts` and `daemon-model-outcomes.test.ts` passed, 26 cases (executed). The probe also showed what the fix keeps. A chain-less entry beside a chain's round 2 on Opus gives rounds 2 and Opus. A chain-less entry on Sonnet beside a round on Opus gives a null model. That counts the chain-less session's model as H4's "the model every one of those entries names" does, and as `stage-models.ts#modelRecord` counts every round entry of a work item. A model of "" reads as none. The fix pass's five mutants are carried as its claim.

What matched: the new cases of `model-outcomes.test.ts` cover what their group did not. The earlier cases hold the highest round, two models and no round entry. The new ones hold a chain-less round entry, each field `lineOf` refuses, and the store over three reads (read).

What matched: phase 2's record at `trail/phases/phase-2.md:11` says `ranAs` "keeps its usage, so the converted-cost count of the view `finished` stays at four". That was true at phase 2's commit `38730ef8`, which `frame/plan.md` *Phases* names, and is false at the head. It is no finding. A phase record's account of the build is a record no later step acts on (the plugin's `skills/code-review/SKILL.md` *What a round does not review*). The `left to the build` row it reports, `frame/plan.md:50`, says nothing about usage. It says the shot shows one line with no session's sentence, which holds at the head. `agentic pr-body` copies a phase record's path and not its text. The close of round 1's finding 3 already names the sentence as dated, so the next reader has both.

Not raised, by the caller's narrowing to promises. `docs/design.md:566` says the run appends entries "each with what the stage used, so the ledger holds a converted cost for each stage but the fix pass's". The gate's entry holds no cost either. The sentence before the fix said "for each stage" with the same gap, so the fix did not add it, and the next sentence says what the gate's entry holds. No reader acts on it wrongly. The comment at `screenshots.test.ts:155` still ends with "each stage's converted cost". A comment of a case is read by whoever next edits the case, not by a party at a step.

One subject: `apps/desktop/src/daemon/daemon.ts` is the daemon's root, which builds each subject and hands it its uses. Its eight added lines are the import, the field and the construction of the record of cleared work items, and the passes of it and of the ledger to the work items' and the reads' subjects, so it still holds that one subject. The fix range does not touch it.

One subject: `apps/desktop/src/renderer/index.html` is the window's markup and its one stylesheet, on the exceptions list of `scripts/file-sizes.mjs`. Its added line is one more rule for a cell of the sheet's grid beside the rules for its sister cells, so it still holds that one subject. The fix range does not touch it.

The command `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` named those two files and no other: `daemon.ts` at 849 lines against 841 at the merge base, and `index.html` at 1397 against 1396 (executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the full suite, `test:app`, the lint and the typecheck at the head the inspection reads. The round ran three test files narrowly and no built-app file, so the suite stays `unverified`. | `apps/desktop` | the orchestrator, by its broad run after the rounds settle |
| The window-level case at `inspection-sheet-view.test.ts:194` and its `seen red` by a mutant of `renderer/shared.ts`. It is a built-app file, and the round read it and the shots and did not run it. | `apps/desktop/test/inspection-sheet-view.test.ts` | the orchestrator's broad run, which runs `test:app` |
| The nine retaken shots the round did not open: the other `finished` and `picked` shots of Night watch, Register and Desk. The fix pass says the screenshot run passed its waits, which read the fix pass's line in each. | `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/` | the inspector, where it reads the shots |
| Whether a pane's real `claude` session starts its subagent on the model `owed` printed (Q2), and whether a real orchestrator or pane session cites `cleared` (Q3). | `frame/questions.md` Q2 and Q3, `gaps.md` `## Not verified` | the owner, by hand on a real login (#493 and #742) |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_outcomes.mjs <clone> <scratch>`, round 1's probe written again in the round's scratch directory. It imports `apps/desktop/src/daemon/model-outcomes.ts`, calls `outcomeOf` for one `proofer` `round` entry with `chain` null and for three mixes, and calls `ModelOutcomes.noteCleared` three times for that entry in a folder of the scratch directory | `outcomeOf` gave `null` for the chain-less entry. Beside a chain's round 2 on Opus it gave `rounds: 2` and `model: "opus"`. A chain-less entry on Sonnet beside it gave `model: null`. A round 1 entry with model "" gave `model: null`. Each `noteCleared` call returned `null`, no file was written, and `read()` gave `{"lines":[],"unread":0}`. |
| `outcomeOf` at `model-outcomes.ts:64` set back by an edit to its text at `5af102ff`, then `sh heavy.sh pnpm --filter @owlery/desktop run test test/model-outcomes.test.ts`, then the edit undone | 2 failed and 9 passed. Both new cases failed at "expected { workItemId: 3, …(6) } to be null". After the edit was undone, `git status --short` printed nothing. |
