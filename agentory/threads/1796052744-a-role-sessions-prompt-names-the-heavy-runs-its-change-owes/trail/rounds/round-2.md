# Review round 2: 1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes

```iadd
target: 7379b505, fixes 80e2bad5..7379b505
```

This is the verifying round after round 1. Its code target is the diff after round 1's record (`80e2bad5`). That diff holds the orchestrator's close of Q1 (`76132cb9`), the fix pass (`2b6f6e5c`, `f659b03a`, `50b3029d`, `de6e1187`, `7fa446fe`, `b4d601be`, `7893f29c`, `d9f20545`), the closes (`694035c2`), the framer's fold (`fc7275a8`) and the orchestrator's judgment of that fold (`7379b505`). The range holds no merge of the base. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at `7379b505`, and both phase records. The work item holds no `pr.md` and no `pr.<lang>.md`.

Carried from round 1 and not searched again: the coordinates of `stage-records.ts#runsSince`, `daemon.ts#Daemon#listing`, `chain.ts#heavyRunsLines`, `role-bundle/skills/verify/SKILL.md` *The narrow command still has to be able to fail*, `agents/crafter.md` step 4 and `scripts/suite-reads.mjs`. Round 1's probe `test_tmp_anchor.sh` was not written again. The case the fix pass added at `chain.test.ts:2264` builds the same branch, and this round ran that case.

The orchestrator capped the rounds: a `must` is a finding, and anything less is a row of `## Not judged` for the orchestrator to file. This round finds no `must`. #528 already holds the listing's further misses and the wider question about the input of `screenshots`, so the rows below that belong there name #528.

## Findings

This round raises no finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `runsSince` (`stage-records.ts:136-147`) first reads the branch's own first-parent line from the shared commit. Where no stage record stands on it, the function now gives the first parent of the oldest commit on that line, and the shared commit where the line is empty. `lineSubjects` (`worktrees.ts:1698`) prints that line newest first, as `git log --first-parent <fork>..<head>`, so `line.at(-1)` is the branch's first own commit, and its first parent is the commit where the branch was cut. The output bound of that read is 256 MB (`worktrees.ts:40`), so the line is not cut short. This round ran the cases of S4 and of S1, S2 and S6 at `7379b505`, and both passed. It then put the old return back in the clone as `{ commit: fork ?? left, stage: null }`, and both failed on the new assertions: `chain.test.ts:2264` gave the merged tip, and `:2288` lacked the line naming `src/renderer/view.ts` (executed). The statements of the fallback that round 1's search printed now agree with the code: `frame/design.md:40`, `:77` and `:112`, `changelog.md:7`, and `stage-records.ts:121-131` (executed, the search under `## Probes`).

```iadd
confirms: round-1#2
```
What holds: `Daemon#listing` (`daemon.ts:5861-5869`) now throws `ChainStop("the daemon closed")` where the daemon closed while `runListing` ran. The new case at `chain.test.ts:2334` passed at `7379b505`. With the second check removed in the clone, it failed at `:2348` with one crafter's session started (executed). Its docstring (`daemon.ts:5850-5860`) says the same. The row of `gaps.md:7` is kept and marked `closed`, so no row of `## Not verified` left the memo.

```iadd
confirms: round-1#3
```
What holds: the `screenshots` entry of `agentory/config.json:15` is the round's paste-ready line. `frame/design.md:99` and `:105` give the same entry and say why (read). The question the round left in `## Not judged`, `apps/desktop/src/main/` and the daemon's sentences a shot draws, is now #528's. `frame/design.md:54` says so, and #528's body names both (`gh issue view 528`, executed).

```iadd
confirms: round-1#4
```
What holds: the block's sentence (`chain.ts:1785`), `agents/crafter.md:51-57` and the bundle's paragraph (`role-bundle/skills/verify/SKILL.md:279-284`) now have one reading. A command whose runs make files the work item commits is spared only where a merge of the base alone changed its input and the work item commits no file of it. The pins at `role-bundle.test.ts:147` and `:164` hold the new sentences (read).

The pass wrote the block's sentence in its own words, and its reason holds. The round's paste-ready text spared the run for "a change you did not make". On a branch with no stage record, `runsSince` reads from where the branch left its base (`stage-records.ts:144-146`), so the changed paths also hold the work item's own earlier commits from a pane. The paste-ready text would have spared the screenshot run for those commits too. `CLAUDE.md:20` says the run runs "in a work item whose diff changes what the window draws", and spares only a merge. The pass's sentence names the merge, so it matches the owner's rule more closely than the paste-ready text did.

One other statement of the same fact was not reached. It is in `## Not judged`, as a `should` in a file the finding did not name.

```iadd
confirms: round-1#5
```
What holds: `ownFile(path, reader)` and `ownScript(script, reader)` (`own-repository.ts:26-46`) throw where the map does not name the calling test file among the readers. Each caller passes `__filename` (`git grep -n -e "ownFile(" -e "ownScript("`, executed). The seven test files that call either helper passed at `7379b505`: 118 cases (executed). With both reader checks removed in the clone, `repository-gate.test.ts:307` and `:313` failed and the third case of that group stayed green, so each check is held by its own assertion (executed).

`SCRIPT_READERS` (`scripts/suite-reads.mjs:36-42`) holds five scripts, two more than the three phase 2 found (`trail/phases/phase-2.md:12`). *Scope* item 8 defines the map by a property, "each script a test file runs by its path", and names `scripts/gate.mjs` only "among them", so the three were a sample and not a limit. Both added entries are real. `rerun-unstarted.test.ts:92` spawns `.github/scripts/rerun-unstarted.mjs` with Node, and `pr-check.test.ts:156` and `:425` and `round-record.test.ts:152` run `chain_check.py` with `python3` (read). The fold took the five into `frame/design.md:167`, dated `694035c2`.

The guards hold only the test files that go through a helper. That limit is in `## Not judged`.

```iadd
confirms: round-1#6
```
What holds: `CLAUDE.md:20` no longer holds the sentence on what a crafter's prompt names, and it names no value of `Tests reading paths`. The chain check, run before this record, printed no notice of a passage of `CLAUDE.md` (executed). The row of `changelog.md:20` is the paste-ready row, and `frame/design.md:45` ends with the round's sentence (read).

```iadd
confirms: round-1#7
```
What holds: Q1's Status cell (`frame/questions.md:16`) reads "answered 2026-12-01 by the work, phase 1, on its default". It names 20 changed paths, 20 listed files and `LISTING_LIMIT_MS` 120 s, which `trail/phases/phase-1.md:21` records. Q2 stays open (read).

What matched: the orchestrator's row of *Judgments of the run* (`frame/plan.md:67`) names `stage-records.ts:136`, `daemon.ts:5861`, `chain.ts:1785`, `own-repository.ts:26` and `:40` at `694035c2`. Each is the unit it names: `runsSince`, `listing`, the block's sentence, `ownFile` and `ownScript` (`git show 694035c2:<path>`, executed). One sentence of the same row states the anchor in other words, and that sentence is in `## Not judged`.

What matched: the new cases were read against their groups. The case at `chain.test.ts:2334` is the first case that runs `Daemon#listing`. The assertions added to the cases of S4 and of S1, S2 and S6 cover a branch that merged its base, which no earlier case of `runsSince` covers. The three cases that replace one case of `repository-gate.test.ts` each hold a helper or the files of both maps. The third, that every path of both maps is a file of the tree, holds no fact the frame states. The case guards both maps against a stale path, so it is no gap.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A `should`, of the class of round 1's finding 4 that the fix pass did not reach. The opening paragraph of the bundle's fix pass says the prompt "ends with the heavy runs the pass owes: each heavy command whose input changed since the newest building stage ended". The pass's own block, `agents/crafter.md` step 4 and the paragraph of `skills/verify/SKILL.md` spare a command whose files the work item commits where a merge alone changed its input and the work item commits none. Read beside them, this sentence owes that command again. The fix is that sentence: "the heavy runs the block names, and which of them the pass owes" | `apps/desktop/role-bundle/skills/implement/fix-pass.md:9-11` | the orchestrator, to file or to fix |
| A `should` the fold left. The example block in *Data & interfaces* still gives the input of `screenshots` as three paths, against five at `frame/design.md:99` and `agentory/config.json:15`. The paragraph quoted after the table lacks the bundle's last sentence, "A work item that commits none runs it at no merge." (`role-bundle/skills/verify/SKILL.md:284`), while *Scope* item 6 says the bundle reads as *Data & interfaces* gives. `:167` says "the frame's three scripts", but the frame names one, `scripts/gate.mjs`; the three are `trail/phases/phase-2.md:12`'s | `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/design.md:150`, `:165`, `:167` | the orchestrator, at the next fold or the settle |
| A `should`: the judgment row of the fold calls the anchor "the oldest commit of the head's line's first parent". `frame/design.md:40` and `stage-records.ts:144-146` take the first parent of the oldest commit, which is the commit before it | `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/frame/plan.md:67` | the orchestrator |
| A `should`, for #528. Two sentences claim more than the guards hold: `changelog.md:12` says "so the two maps stay in step with the test files", and the `to:` of the rule change at `frame/design.md:217` says the listing reads "a list the suite holds in step". The guards hold only the test files that go through `ownFile` or `ownScript`. `settle.test.ts:14` and `:86` run `apps/desktop/scripts/settle.mjs` by its path, and `suite-turn.test.ts:22` runs `apps/desktop/scripts/test-in-electron.mjs` by its path. Neither goes through `ownScript`, and neither map names them. Run over those two scripts, the listing printed `stand-ins.test.ts` and `suite-environment.test.ts` and neither runner of a script (executed, a probe of absence, not a proof). #528's body names neither script | `agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes/changelog.md:12`, `apps/desktop/test/settle.test.ts:14`, `apps/desktop/test/suite-turn.test.ts:22`, `scripts/suite-reads.mjs:36-42` | the orchestrator, to add to #528 or to fix the two sentences |
| The suite, the typecheck and the lint at `7379b505`. This round ran only the narrow runs under `## Probes`. It did not run `pr-check.test.ts`, a `pty` file whose change is its `ownScript` line; that line was read. The suite is `unverified` | `apps/desktop/test/pr-check.test.ts:28` | the orchestrator's broad run after the rounds settle |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/repository-gate.test.ts test/tests-reading.test.ts test/documents-check.test.ts test/rerun-unstarted.test.ts test/round-record.test.ts test/themes.test.ts test/records-place.test.ts`, in `apps/desktop` of a `git clone --no-local` at `7379b505`, with the worktree's `node_modules` linked | 7 files, 118 cases passed, exit 0 |
| `node scripts/test-in-electron.mjs test/chain.test.ts -t "S4\)\|S1, S2 and S6\|starts no crafter's session where the daemon closes\|names in a crafter's prompt"`, in the same clone | 4 passed, 185 skipped, exit 0 |
| The same three cases of `chain.test.ts`, with `runsSince`'s return written as `{ commit: fork ?? left, stage: null }` and the second check of `Daemon#listing` removed in the clone, then restored with `git checkout` | 3 failed, at `chain.test.ts:2264`, `:2288` and `:2348`, exit 1 |
| `node scripts/test-in-electron.mjs test/repository-gate.test.ts -t "the documents the suite reads and the scripts"`, with both reader checks of `own-repository.ts` turned off in the clone, then restored | 2 failed, at `repository-gate.test.ts:307` and `:313`; the case of the files the maps name passed; exit 1 |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/settle.mjs apps/desktop/scripts/test-in-electron.mjs`, from the clone's top | printed `apps/desktop/test/stand-ins.test.ts` and `apps/desktop/test/suite-environment.test.ts`, exit 0 |
| `git grep -n -F -e "the commit the head shares with the chain's base" -e "the commit the branch shares with the chain's base" -e "the commit it last shared with the base" -e "where the branch left its base" -- agentory/threads/1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes apps/desktop/src docs CLAUDE.md` | `frame/design.md:40`, `:77`, `:112`, `:181`, `trail/phases/phase-1.md:17`, `chain.ts:1766`, `stage-records.ts:121` and `:127`, each stating the commit where the branch left its base, and none naming the shared commit as the anchor |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree` (the plugin's script), before this record | exit 0; it said that round 1's six `fixed` findings and the target behind HEAD owe a verifying round, and that no gate record and no inspection stand; it printed no notice at `frame/design.md` |
