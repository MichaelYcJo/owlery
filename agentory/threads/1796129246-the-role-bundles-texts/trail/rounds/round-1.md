# Review round 1: 1796129246-the-role-bundles-texts

```iadd
target: a9121462 against origin/release/v0.3.2
```

The round read the diff `origin/release/v0.3.2...a9121462`, the issues #529 and #541 (no comments on either on 2026-12-01), and every record of the work item at the target. No earlier round exists, so no fact is carried from one. Facts carried from the frame and not re-derived: G1 for what `apps/desktop/src/daemon/chain/prompts.ts` states, G5 for the implement skill's words, G7 for which documents a fix-pass session is launched with, and the *Overlap with the release* row on #564.

## Findings

### 1. No case holds that the verify skill names Owlery as the broad gate's owner, which #541's *Done when* and S3 ask of `role-bundle.test.ts`

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/role-bundle.test.ts:246`, `apps/desktop/test/role-bundle.test.ts:294-296`
evidence: executed `grep -rn -i "runs the broad gate\|to run, as\|Owlery.s run of the broad" apps/desktop/test` and `grep -rn "Owlery's to run\|The last row is Owlery's\|broad gate is Owlery" apps/desktop/test` at a9121462; read `apps/desktop/role-bundle/skills/verify/SKILL.md:17-19`, `apps/desktop/role-bundle/skills/verify/SKILL.md:215-216`, `agentory/threads/1796129246-the-role-bundles-texts/frame/design.md:54`, `agentory/threads/1796129246-the-role-bundles-texts/frame/plan.md:38`
```

Why it matters: #541's second *Done when* item is "Rule 2's heading and the verify skill name one owner of the broad gate", and its third is "`test/role-bundle.test.ts` holds both". `frame/design.md` S3 promises that rule 2, `skills/verify/SKILL.md` and `agents/proofer.md` each name Owlery where they name who runs the broad gate, verified by "a case of `role-bundle.test.ts` that reads the three files in the tree". `frame/plan.md` phase 1's *Verified by* cell claims each of #541's *Done when* items is such a case.

Taking S3 apart into its three files: rule 2's heading is pinned at `role-bundle.test.ts:295`, and the proofer's sentence at `role-bundle.test.ts:296`. The verify skill is read only by the absence loop at `role-bundle.test.ts:297-301`, which fails where a text names the orchestrator and holds nothing of whom the skill names. The two searches above print no case of any test file that pins `skills/verify/SKILL.md:17-19` ("The broad gate is Owlery's to run") or `skills/verify/SKILL.md:215-216` ("The last row is Owlery's: it runs the broad gate"). So an edit that drops Owlery from the verify skill, or names the daemon there, passes the suite, and the bundle again names two owners, the defect #541 reports.

The code keeps the promise today: the verify skill names Owlery at both places (read). The defect is that no test holds it.

The same fix extends the name of the `it` at `role-bundle.test.ts:246`. That name lists what the case holds of the crafter's phase, and names none of the S1 to S3 facts the build added to it, so a failing run of the new assertions reports a case about how the crafter builds a phase. `frame/plan.md` A13 left the case's layout to the build, and the name is changed in place, adding no line. The file stands at 799 lines, and the fix adds one, which leaves it at 800, at the guide and not past it. The new assertion is shown red with only the verify skill's two sentences changed before it is committed (contract rule 15).

```ts
// role-bundle.test.ts:246: the `it` name ends, in place of "(scenario 1 of #54)", with:
//   (scenario 1 of #54); and the fix pass cites step 4 for the heavy runs it owes, the gaps template names its case with no rung, and the contract's rule 2, the verify skill and the proofer's rule name Owlery as the broad gate's owner (S1 of #529, S2 and S3 of #541)
// role-bundle.test.ts:294-296, where `verify` is the whitespace-flattened text the case reads at line 277:
    // S3 of #541: one owner of the broad gate, Owlery, in the contract's rule 2, the verify skill and the proofer's rule, and no text of the bundle names the orchestrator as that owner.
    expect(read("skills/agent-contract/SKILL.md")).toContain("## 2 Narrow and often; the broad gate is Owlery's\n");
    for (const said of ["The broad gate is Owlery's to run, as `agents/inspector.md` *Owlery holds that the gate passed on the audited commit's input* states.", "The last row is Owlery's: it runs the broad gate, as `agents/inspector.md` *Owlery holds that the gate passed on the audited commit's input* states."]) expect(verify, said).toContain(said);
    expect(read("agents/proofer.md").replace(/\s+/gu, " ")).toContain("what comes due is Owlery's run of the broad gate, and the inspector's stage after it.");
```

```iadd
verdict: fixed c7059c1a
answer: Added the pin the record proposes at `apps/desktop/test/role-bundle.test.ts`, as the loop over the verify skill's two sentences (the one at `skills/verify/SKILL.md:17-19` and the last row of the table), and extended the name of the `it` in place, so the file stands at 800 lines, not past the guide (`node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` prints that no file grew past it). Shown red with only the verify skill's two sentences changed to name the daemon: `test/role-bundle.test.ts` failed on "The broad gate is Owlery's to run, as `agents/inspector.md` ..." with 1 failed and 27 passed; the file was restored by copying the committed bytes back, and `git diff --quiet` on it exited 0. The class is the texts that name the broad gate's owner: the record's own search over the bundle at the target printed no text naming the orchestrator as owner, and the case's absence loop holds that for each `.md` file; the other places that state the owner (rule 2's heading, the proofer's sentence) were pinned already, and `git grep -n "Owlery's to run\\|Owlery's: it runs" -- apps/desktop/role-bundle` at c7059c1a prints only the two sentences the pin holds, lines 18 and 215 of the verify skill. The read of the range, `agentic range agentory/threads/1796129246-the-role-bundles-texts --from a9121462 --out <scratch>/fix-1/range.txt` at c7059c1a, wrote 478 lines, and I read the hunks of the pass's own files (the test, the changelog); the grep above is a sample, and the part it did not reach is the weaker raw-text pin at `role-bundle.test.ts:291`, which the record names with no finding and which stands.
```


### 2. The build's last phase wrote no `changelog.md`, so the release note and the pull request body carry nothing of #529 and #541

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129246-the-role-bundles-texts/changelog.md`
evidence: executed `git ls-tree -r --name-only a9121462 -- agentory/threads/1796129246-the-role-bundles-texts` and `git log --oneline --diff-filter=A -8 --all -- 'agentory/threads/*/changelog.md'`; read the plugin's `agents/crafter.md:20-31`, `docs/layout/the-record-layout.md:66-73` and `skills/code-review/scripts/pr_body.py:796-797`
```

Why it matters: phase 1 is the plan's only and last phase (`frame/plan.md` *Phases*). The plugin's crafter definition has the last phase write `changelog.md`, and `docs/layout/the-record-layout.md` *A commit after the build brings its changelog fragment along* says the build's last phase writes the fragment from which the release note is built. At the target the work item's directory holds no `changelog.md`: the listing above prints `routing.md`, the three frame files, `gaps.md`, `pr.md` and the phase record. Its readers then act wrongly. `agentic pr-body` composes the body with the line that the changelog is absent (`pr_body.py:796-797`), and the release note of 0.3.2 is built from the fragments at the tag, so it would carry no entry for either issue. The repository's other work items each commit the fragment with their last phase: the second command lists `deb58008` and `deb315c5`, among others.

The fragment owes no `### Process changes` table. The diff changes `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/skills/implement/fix-pass.md`, which are texts the Owlery app ships to its role sessions, and not this repository's way of working, which the plugin's rule on process rows names (`docs/layout/the-record-layout.md:52`).

```markdown
# Changelog: the role bundle's texts

Issues #529 and #541. Three texts of the role bundle read apart from the rest of it. The fix pass's document stated the heavy runs its prompt ends with, without the merge's exception. The gaps template named a rung, which no text of the bundle defines any more. And two texts named the orchestrator as the broad gate's owner, where the verify skill names Owlery.

- **The fix pass's document cites the crafter's definition for the heavy runs a pass owes.** `apps/desktop/role-bundle/skills/implement/fix-pass.md` says the pass's prompt ends with the heavy runs the pass owes, which `agents/crafter.md` *Order of work* step 4 states, and it no longer states that set itself. Step 4 holds the merge's exception: a work item that commits no shot runs no screenshot run where a merge of the base alone changed its input.
- **The gaps template names its case without a rung.** The line under *Scope confirmation* of `apps/desktop/role-bundle/templates/records/sdd-gaps.md` stands only where the work item has no `plan.md`, as the implement skill's closing memo says.
- **The bundle names one owner of the broad gate, Owlery.** The heading of rule 2 of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` reads "the broad gate is Owlery's", and `apps/desktop/role-bundle/agents/proofer.md` says that what comes due after a round that leaves nothing open is Owlery's run of the broad gate, then the inspector's stage. `apps/desktop/test/role-bundle.test.ts` pins these texts, and holds that no text of the bundle names a rung or the orchestrator as the gate's owner.
```

```iadd
verdict: fixed c7059c1a
answer: Wrote `changelog.md` in the form of the release's earlier fragments, three bullets for the fix pass's citation, the gaps template and the owner of the broad gate, with no `### Process changes` table as the finding says. The bullet on the owner also names the verify skill's two statements the new pin holds. The class of the finding is a record a last phase owes; `git ls-tree -r --name-only c7059c1a -- agentory/threads/1796129246-the-role-bundles-texts` shows the fragment standing, and it is the one record of the work item's set that was missing.
```


## Confirmations

What matched: S1. `apps/desktop/role-bundle/skills/implement/fix-pass.md:9-10` says the prompt "ends with the heavy runs the pass owes, which `agents/crafter.md` *Order of work* step 4 states", and states no set of runs of its own. `apps/desktop/role-bundle/agents/crafter.md:46-57`, step 4, holds the merge's exception for a command whose runs make files the work item commits, and step 9 at `crafter.md:104-105` still cites step 4 ("as a build's does (step 4)"), so the two give one reading. The heading *Order of work* stands at `crafter.md:32`. Read.

What matched: S2. `apps/desktop/role-bundle/templates/records/sdd-gaps.md:5` reads "<only where the work item has no `plan.md`: the one line that replaces it; delete otherwise>" and holds no `rung`. Read.

What matched: S3 in the code. The heading of rule 2 at `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:29` names Owlery, and so do `agents/proofer.md:174-175` and `skills/verify/SKILL.md:17-19` and `:215-216`. A search over every file of `apps/desktop/role-bundle` at the target, with whitespace flattened, for `orchestrator` within 150 characters of `broad` or `gate` printed three places: `skills/verify/SKILL.md:17` ("The orchestrator reads it too", beside Owlery's ownership) and two in the table of `skills/implement/SKILL.md:268` (the Design Gate). None names the orchestrator as the gate's owner. Executed, with a Python script over the files; a search on words is a sample (contract rule 12). The `.json` files of the bundle were in that search too, and the case's absence loop reads `.md` files alone, which leaves nothing out today.

What matched: the crafter's *Never* line "Name any party as the runner of the broad gate" at `agents/crafter.md:150` governs what the crafter writes, and the new heading of rule 2 does not conflict with it (G4 of `frame/design.md`, read again at the target).

What matched: the phase record's `seen red` claim for the four new positive assertions. The text at `origin/release/v0.3.2` of each of the four files lacks the string its assertion pins, and holds the strings the absence loop names (`second-rung`, "the broad gate is the orchestrator's", "the orchestrator's broad run"), so each assertion and the loop fail against the old text. Read in the diff; the red runs were not repeated.

What matched: phase 1's census search, `git grep --no-color --no-line-number -P -e 'second-rung' -e '\brung\b' -e "orchestrator's broad" -e "broad gate is the orchestrator's" -- apps/desktop/role-bundle apps/desktop/src/daemon/chain/prompts.ts ':!agentory/threads/1796129246-the-role-bundles-texts'`, printed nothing and exited 1 at the target. Executed. The same words searched over the whole tree outside `agentory/threads/` print only the pins of the tests, `crafter.md:104`, a docstring of `prompts.ts:106`, and the absence assertion of `role-bundle-review.test.ts:83`, each of which stands true.

What matched: the narrow runs. `node apps/desktop/scripts/tests-reading.mjs` over the five changed paths outside the work item's directory lists `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/role-bundle.test.ts`. `node scripts/test-in-electron.mjs test/role-bundle.test.ts` in `apps/desktop` passed 28 of 28, and `node scripts/test-in-electron.mjs test/file-sizes.test.ts` passed 9 of 9. Executed.

What matched: `gaps.md` `## Not verified` says `test:app` ran on the real path. The phase record labels no run of `test:app`. A trace agrees with the claim: `apps/desktop/dist/bundle`, which the build copies from `role-bundle`, was written at 22:02:26 on 2026-12-01, before the build commit `a06bcabc` at 22:04:20. Its copies of `fix-pass.md`, `sdd-gaps.md` and `agent-contract/SKILL.md` are byte for byte the tree's, and its `proofer.md` differs only by the `model: opus` line `apps/desktop/build.mjs` writes into it. Read; the run's result is not shown, so the row under *Not judged* names who answers it.

What matched: `pr.md` quotes the `Judgment` and `Grounds` cells of the title's row of `frame/plan.md` *Judgments of the run* word for word, and closes `#529` and `#541`. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed, and the repository has no pull request template under `.github`. Read.

The notice the prompt asked for, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top at the target, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." and exited 0. So no file owes a line on its subjects. `apps/desktop/test/role-bundle.test.ts` stands at 799 lines, up from 787 at the base, and finding 1's fix brings it to 800, which is not past the guide.

A weaker pin, with no finding: `role-bundle.test.ts:291` holds that `fix-pass.md` lacks "each heavy command whose input changed" on the raw text, where its siblings flatten whitespace first, so the old statement wrapped at another word would pass it. The positive pin at `role-bundle.test.ts:290` still holds S1's citation, and any search on one wording is a sample of S1's absence.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `test:app` ran and passed in phase 1, which `gaps.md` claims and the phase record does not label; the trace in *Confirmations* agrees with the claim and shows no result | `agentory/threads/1796129246-the-role-bundles-texts/gaps.md:5-6`, `agentory/threads/1796129246-the-role-bundles-texts/trail/phases/phase-1.md` | the orchestrator, from the crafter's hand-back, or its own run of `test:app` |
| Whether the typecheck that phase 1's *Verified by* cell names ran; the phase record labels no run of it. By reading, the new lines use only `read`, `filesOf`, `BUNDLE` and `expect` as the file already does | `apps/desktop/test/role-bundle.test.ts:289-301` | the orchestrator, at the broad gate |
| Whether the crafter's hand-back labelled the suite `unverified`, as the contract asks; the round sees no hand-back | the crafter's hand-back of phase 1 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle.test.ts`, in `apps/desktop` | 28 of 28 passed, exit 0 |
| `node scripts/test-in-electron.mjs test/file-sizes.test.ts`, in `apps/desktop` | 9 of 9 passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the top | no file named, exit 0 |
| the census search of phase 1's *Verified by* cell, from the top | no line, exit 1 |
