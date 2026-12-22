# Phase 2: 1797894933-the-inspector-withholds-on-the-change-alone

## What this phase found

**A statement of the frame the tree contradicts, for the orchestrator's run of S20.** S20 gives each session the prompt the built chain command's `owed` prints, over a first work item that holds the cases of S8. Since issue #1792, `owed` prints the step `memo` in place of the inspection over an open row that opens with `before the inspection` or with none of the five openings (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Before the broad gate and the inspection"). No prompt of `owed` reaches an inspector over the row S8 withholds on, so that `withheld` is a second line behind the stop. The row of `gaps.md` on S20 says how the run can still show it.

**The example of a closure**, in the rule that opens **A row of the memo that no round read**. It taught `seen on screen: each gate renders as one line, its name and its result`, which holds neither opening of `apps/desktop/src/daemon/memo-openings.ts#CLOSURE_OPENINGS`, so a crafter's stage that wrote it is refused. The closure that shows its item now opens with `` ran `bin/gates` at `0123abc` ``, and a case holds it to the reader of the openings. `seen on screen, session of 2026-08-25` stays the one that shows nothing, as S9 names it. The rule says beside them that the words decide and not the opening, since S9 gives no reason for a closure that names neither a command nor a record, and Owlery holds to the form only a row a crafter's stage closed.

**Gaps of the frame, filled. The proofer of the round reads each:**

- S6 withholds where the tree holds no case a record claims. A later phase can rename a case, as this one renamed cases phase 1's record names, so the definition looks for the case under the name the claim gives or another.
- S3 withholds where the place a finding names does not hold what it asked, and H1 locates no ground in a record that only describes the run. The definition has a place in the work item's records give what H1 gives that record.
- S1 reads the decisions of the issue, and a work item can name no issue. The definition has what its *Job* says was asked, the routing and the frame, stand in the issue's place, and has the inspector open the frame for it.
- S9 has the inspector read a row no line names only under S2, under S8 or for whether it holds a part, and phase 1's text gave two of the three. The definition now gives each.
- S13 names what a run after a `withheld` verdict does with the reason. For the commits since, the definition has the run read each open row and each step they added or rewrote as step 3 reads it.

**Choice taken from the `left to the build` row on each further place**, for the proofer of the round. The list is a sample: `git grep -i` for `outgoing`, `inspector`, `### The parties` and `every other file on the branch` over the bundle, `docs/`, `apps/desktop/src` and `apps/desktop/test`, with each hit read. Two places beyond *Scope* changed:

- `apps/desktop/role-bundle/docs/forms/the-inspection.md`, the paragraph on a ready pull request, said that every file but the closing records is one the inspector audited. It now says that a change to any other file owes a new run.
- `apps/desktop/test/chain-roles.ts#runSection`, the suite's stand-in of a run's section, still held the table `### The parties` of a form before the last one. It holds the three tables of H2, the third as the line `No record note.`.

`docs/product.md` *The inspection* says that the inspector checks every party's claims against the issue and the tree, and it stays, since the claims are still what it reads.

**`taken.json`.** `node scripts/agenticseal-changes.mjs --repo <clone> --to 0.67.0`, `<clone>` being a clone of AgenticSeal that holds the tag, lists `4234ce51` alone for `skills/code-review/when-a-case-acts.md`, and `952dcb9b` and `d6d098fb` for `templates/records/sdd-inspection.md`. The base holds the weighing of `d6d098fb` (`agentory/threads/1797897092-the-records-and-the-bundle-name-the-method-aicd/frame/grounding.md` *Facts*), so both texts moved to 0.67.0.

**The new and the changed cases of `role-bundle-review.test.ts` were seen red** against the bundle and the documents as they stood before the phase, all but the one of S17, which holds code that stood:

```
agentic red --from 70954e6a0 --tests "node apps/desktop/scripts/test-in-electron.mjs test/role-bundle-review.test.ts" apps/desktop/role-bundle docs
agentic red: red (exit 1 with the paths as 70954e6a0 holds them, exit 0 at HEAD 887daeef4; 0 of 2 paths did not stand at 70954e6a0, and 0 files of HEAD's were taken out; 2.6s)
```

The case that opens "appends a run's section in the template's three tables" was seen red with the earlier sections dropped by `inspection-records.ts#inspectionText`. In each command below `<runner>` stands for `node apps/desktop/scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail 1`:

```
agentic mutate apps/desktop/src/daemon/inspection-records.ts --replace 'const text = `${above(before ?? `# Inspection: ${workItem}\n`)}' 'const text = `${above(`# Inspection: ${workItem}\n`)}' --tests "<runner> -t S17"
red: the cases failed against the mutation (exit 1) (1.9s)
```

Each break of a sentence of the definition turned a case red: the bound of the six grounds, ground (c), the record note, S1 to S8, S11 to S14, the example of a closure and the exceptions of S9. `<breaks>` stands for the `--replace` pairs:

```
agentic mutate apps/desktop/role-bundle/agents/inspector.md <breaks> --tests "<runner>"
agentic mutate: 22 mutants, 22 red, 0 SURVIVED, 0 with no verdict (352.7s)
```

The seam to the code's spellings, `memo-openings.ts#ANSWERER_OPENINGS` and `#CLOSURE_OPENINGS`, which the case that opens "tells the inspector which openings of a row still open give no reason" and the case on a row no round read hold:

```
agentic mutate apps/desktop/src/daemon/memo-openings.ts --replace 'person: "the person",' 'person: "a person",' --replace 'pullRequestChecks: "the pull request checks, `<path>`"' 'pullRequestChecks: "the checks, `<path>`"' --replace 'ran: "ran `<command>` at `<commit>`"' 'ran: "run `<command>` at `<commit>`"' --tests "<runner>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.4s)
```

The template, the form, and the three texts that cite the definition or say what the inspector judges, `skills/core/SKILL.md`, `agents/proofer.md` and `skills/code-review/when-a-case-acts.md` of the bundle, one break each for the last three:

```
agentic mutate apps/desktop/role-bundle/templates/records/sdd-inspection.md <breaks> --tests "<runner>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.0s)
agentic mutate apps/desktop/role-bundle/docs/forms/the-inspection.md <breaks> --tests "<runner>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.2s)
agentic mutate apps/desktop/role-bundle/skills/core/SKILL.md <break> --tests "<runner>"
red: the cases failed against the mutation (exit 1) (31.3s)
agentic mutate apps/desktop/role-bundle/agents/proofer.md <break> --tests "<runner>"
red: the cases failed against the mutation (exit 1) (1.7s)
agentic mutate apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md <break> --tests "<runner>"
red: the cases failed against the mutation (exit 1) (1.8s)
```

**The narrow runs** took, in one call of `node scripts/test-in-electron.mjs` at `887daeef4`, the 168 files that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed: 165 passed, `apps/desktop/test/role-session-merge.test.ts` and `apps/desktop/test/screenshots.test.ts` were skipped by their own conditions, and the run ended with exit 1 on one case of `apps/desktop/test/inspection-state.test.ts`, "gives one answer in the check and in the daemon for each path committed alone after the cleared commit, where the broad gate's input names the records root", whose first line is `Error: Test timed out in 60000ms.` The file then passed alone at the same commit, its 25 cases with exit 0 and that case in 31.8 s. The file was not run at the base. The phase owes no screenshot run, since it changes no path of the entry `screenshots` of `Check inputs`.
