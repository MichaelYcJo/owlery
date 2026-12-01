# Review round 2: 1796129245-a-pull-request-opens-without-its-shots-links

```iadd
target: f8173045, fixes e2c83340..f8173045
```

The range holds five commits and no merge of the base: `e0748510` (Q1 answered), `b7f62540` (`pr.md` and two rows of *Judgments of the run*), `b9d95c05` (a quote of `pr.md`, and the test edits of round 1's finding 1), `04617204` (the notice split and one assertion) and `f8173045` (the close blocks of round 1). `origin/release/v0.3.2` stands at `5e71528b`, the base the branch was cut from, so no merged-in text meets this read.

## Findings

### 1. The judgment that this pull request closes `#553` says the daemon's built `body` refused a body with one link removed, and that refusal was the check's

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md:74`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md:5`
evidence: read `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md:46`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md:74`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/trail/phases/phase-2.md:60-63`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md:5`; executed `git grep -n -F "refused the body with one link removed" HEAD`
regression: round-1#2
```

Why it matters: the unit is the row of `frame/plan.md` *Judgments of the run* on whether this pull request closes `#553`, which `b7f62540` added to answer round 1's finding 2, and its `Judgment` cell, which `pr.md` line 5 quotes into the body the owner reads before the merge. The cell gives the issue's first *Done when* item, "the daemon refusing a body that leaves a screenshot without its link", three grounds, the last of which is "phase 2's run of the built `body` on #537's branch, which wrote 18 links and refused the body with one link removed". Phase 2's record says otherwise (`trail/phases/phase-2.md:62-63`): the built `body` wrote the file with 18 links and exited 0, and the run "with the file's last link taken out" was `python3 pr-check/skills/code-review/scripts/chain_check.py`, phase 1's check, which exited 1 and refused `register-light-view.png`. No run on the real path shows the daemon's refusal. The frame's row 2 of *Phases* (`frame/plan.md:46`) asks of that run only that the file hold a link for each of the 18 files and that the check print no refusal of the count over it, and the fix put a refusal under the daemon's item that the phase's record gives to the check, taking it from the paragraph where both runs stand.

So the owner, judging `Closes #553` on the quote, and the inspector, auditing the accounts against the issue, read a real-path run of the daemon's refusal that nobody took. The verdict, that the pull request closes the issue, still stands on the grounds the cell also names: H5's refusal in the stage and in `body`, held by the cases of `shot-links.test.ts` and `shot-links-stage.test.ts`, which round 1 confirmed. The fix corrects the evidence and not the verdict. `git grep -n -F` on the clause printed `frame/plan.md:74` and `pr.md:5` and nothing else. A search on the words is a sample (contract rules 12 and 19), and a statement of the claim in other words escapes it.

The `Judgment` cell of `frame/plan.md:74`, whole, and the quote of `pr.md:5`, which repeats it between its quotation marks and keeps its coordinate:

```markdown
Whether this pull request closes `#553` or is a part of it: it closes it. The first *Done when* item, the daemon refusing a body that leaves a screenshot without its link and naming each file: H5's refusal in the stage and in the chain command's `body`, with the cases of `shot-links.test.ts` and `shot-links-stage.test.ts`; phase 2's run of the built `body` on #537's branch wrote one link for each of its 18 files and exited 0, so its count had nothing to refuse there. The second, the check refusing the same body: phase 1's run of this tree's check on the bodies GitHub holds for #518 (48 refusals) and #537 (none), which answers Q1, and phase 2's run of the check on the file `body` wrote, which passed it whole and refused the file whose link was taken out; the workflow's clone of the pinned release on GitHub's own event is the release's observation after the merge, and no run this item names. Q2, a person's look at the first pull request the daemon opens with shots, is no item of the *Done when* and stays open on its default.
```

```iadd
verdict: fixed 4f9bdb75
location: `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/frame/plan.md`, `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/pr.md`
answer: The finding holds: `trail/phases/phase-2.md:62-63` gives the refusal of the body with its last link taken out to phase 1's check, `chain_check.py`, and the built `body` wrote 18 links and exited 0. The orchestrator's `4f9bdb75` rewrites the `Judgment` cell of the row on whether this pull request closes `#553` in place with the round's text, and the quote of `pr.md` line 5 with it; it changes those two lines and no other. Executed at HEAD `4f9bdb75`: a `python3 -I` read found the row once in `frame/plan.md`, its `Judgment` cell equal to the round's paste-ready text character for character, and the quote of `pr.md` equal to that cell; the finding's search, `git grep -n -F "refused the body with one link removed" HEAD`, prints only `trail/rounds/round-2.md` lines 17 and 21, the finding's own `evidence:` line and its grounds, which quote the old clause, and no line of `frame/plan.md` or `pr.md`. The verdict that this pull request closes `#553` stands, as the finding says, and the cell now gives the daemon's first *Done when* item its cases and the check's item both runs of phase 1 and phase 2. A search on words is a sample: a statement of the same claim in other words is not reached by it.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a body that is a text is named by `BODY_UNREAD`, "not read: an inspection section in the pull request's body, since ...", and only a payload with no body and `--worktree` by `BODY_ABSENT`, which keeps the whole body and adds that no screenshot's link is counted (`pr-check/skills/code-review/scripts/chain_check.py:2101-2113`, `:2183-2200`). Each statement the finding listed now says so: the account at the file's head (`chain_check.py:101-109`), the docstring of `body` (`:2164-2182`), and the cases at `apps/desktop/test/pr-check-body.test.ts:94-103` and `:126`, `apps/desktop/test/pr-check-post.test.ts:272` and `apps/desktop/test/pr-check.test.ts:211-214`. The fix replaces no mechanism and is no race's, so the close owes no list of what replaced code handled; it changes one template's words and adds one. `pr-check-shots.test.ts:89-90` pins the symptom in the helper every refusal of that case passes through, and the case's bodies include one with no inspection marker, where the old template printed "not read: the pull request's body", so the assertion fails against the code before `04617204` (read). Executed: the finding's two searches at `f8173045` print what the close says they print, each line of `BODY_ABSENT` a payload with no body or `--worktree`; and the check of `f8173045`, run in phase 1's worktrees with its payloads, exited 1 at #518's head `ef904887` with 48 refusals of the count and exited 0 at #537's head `6a704ac9`, each printing "not read: an inspection section in the pull request's body" and no "not read: the pull request's body". The seven test files the range's paths list passed (`## Probes`).

```iadd
confirms: round-1#2
```
What holds: `pr.md` holds `Closes #553`, seven quotes and the attribution line, and no sentence of the orchestrator's own. A read of each line against the tables of `frame/plan.md` and `frame/questions.md` found every quote equal to a whole cell, each at the coordinate it names (executed, `python3 -I` over the three files). The reading of both *Done when* items now stands in front of the owner through the row of `frame/plan.md:74`, and Q2's default and the act it leaves for a person through its two quoted cells; Q1 is answered, so no default of it is quoted. The repository has no pull request template and no contribution guide (`ls .github`, `ls CONTRIBUTING*`, executed). The row the fix added holds one claim the phase record contradicts, which finding 1 above names on its `regression:` line.

```iadd
confirms: round-1#3
```
What holds: Q1 no longer defers a run to nobody. Its `Default until answered` cell lost the clause on the first run after the merge, and its `Status` cell answers it by phase 1's runs, with what GitHub's own event adds named as no run this work item owes; `frame/plan.md:75` records the fold after round 1. Phase 1's record gives those runs with `--post` to a loopback server (`trail/phases/phase-1.md:47-50`), and this round ran the check of `f8173045` on the same payloads with the same exits and counts (executed, above). With Q1 answered, `gaps.md` *Not verified* owes it no row, and the round's paste-ready row is moot. `e0748510` is the commit the fold row names for the framer's agreement, and it changes `frame/questions.md` alone (read).

What matched: the test edits of round 1's finding 1 stand in `b9d95c05`, whose subject names only a quote of `pr.md`, so at `b9d95c05` the four cases expect the new notice and the code still prints the old one; `04617204` brings them back in step. The pull request merges by squash, so no commit of the base carries the split, and the close block says where each edit stands. No finding: the commit subjects are no record a later step acts on.

What matched: `frame/plan.md:71`, the row of the reading at the spawn, still says "`pr.md` quotes A1" and "Q1 and Q2 stand on their defaults". The row is dated to that reading, and both rows after it say what changed, so no reader takes Q1 as open from it.

What matched: `changelog.md`'s sentence that "A body the check cannot read, under `--worktree` or in a payload without one, has nothing counted, and the check's notice says so" still holds of `BODY_ABSENT` after the split (read).

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the worktree's top, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so this round writes no `One subject:` line. Executed. `agentory/config.json` holds no `File length` key.

Carried, not re-derived: round 1's confirmations of *Scope* items 1 to 6, H1 to H5 and A4 to A6, whose code the range did not change, and phase 2's run of the built `body` at #537's head, which this round did not run again. The payloads and worktrees of phase 1's scratch directory, and the heads they stand at, are carried as phase 1 made them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, over this tree: the round ran seven test files and no suite, lint or typecheck, and the build labels the suite `unverified` | `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/gaps.md:7` | the orchestrator, at its broad run after the rounds settle |
| Whether GitHub draws each image of the section the daemon writes, in a pull request the stage opens (`frame/questions.md` Q2) | `apps/desktop/src/daemon/shot-links.ts#shotsSection` | a person, at the first such pull request, as `gaps.md` *Not verified* names |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only e2c83340..HEAD -- . ':!agentory/threads'` names, from the worktree's top | seven files: `file-sizes`, `pr-check-body`, `pr-check-gate`, `pr-check-post`, `pr-check-shots`, `pr-check` and `round-record` under `apps/desktop/test/`, exit 0 |
| `node scripts/test-in-electron.mjs` over those seven files, in `apps/desktop` at `f8173045` | 7 files and 62 cases passed, exit 0 |
| `PYTHONDONTWRITEBYTECODE=1 GITHUB_EVENT_PATH=<phase-1 scratch>/payload-<N>.json python3 pr-check/skills/code-review/scripts/chain_check.py --baseline $(git merge-base HEAD v0.3.0)`, the check of `f8173045`, in phase 1's worktrees at #518's and #537's heads | #518: exit 1, 48 refusals that the body holds no link, one notice "not read: an inspection section in the pull request's body"; #537: exit 0, no refusal of the count, the same notice |
| a `python3 -I` read of `pr.md` that matches each quoted text with a whole cell of the tables of `frame/plan.md` and `frame/questions.md` | each of the seven quotes is a whole cell; `Closes #553` and the attribution line are the other lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the worktree's top | no file past the guide of 800 lines, exit 0 |
