# Implementation Plan: a repository names the check that runs its suite

## Alternatives considered

Each alternative a `chosen` row was weighed against is a row of `frame/grounding.md` *Alternatives dropped*. A row cites the facts of `frame/grounding.md` as `F<n>` and the rows of `frame/design.md` *User scenarios & acceptance* as `row <n>`.

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take `7255c0c2` in the order it gives: the inspection first, with no local run, then the pull request, then the named check holding the merge | A named check that fails after a cleared inspection costs a second run of the inspector once the fix lands, which the local order spends only after a passed run | chosen: the check exists only on a pull request's head, the pull request opens only at a cleared head, and the closing records are committed before it opens, so the check runs once, on the commit that merges. The cost named is read from the ledger (`frame/design.md` *The reading that shows the change acted*) |
| Keep the local run and `trail/gate.md` as they stand, as what a repository gets unless its base names a check; the alternative that replaces them, every repository's suite read from a check, is weighed beside it | Replacing: a repository whose pull request workflow runs no suite, as this one's does not into a release branch, has no check to read, and each of its work items would merge with no run. Keeping: two paths through the order stand side by side | chosen: keeping, on the premise that a connected repository may run no suite on a work item's pull request, checked in F11 |
| File `c6ce8f4f`, the fast checks, as an Owlery issue of its own | The issue's second *Done when* item is met by another pull request than this one, so the issue is cut before this work's pull request closes it | chosen: two subjects with no shared code, which meet different work items of the release, and the smaller one does not wait for the rounds of the larger (`frame/design.md` *Out* item 1) |
| The key is the plugin's `Test runner` in the plugin's grammar, with the name `inspection` refused beside it | A person who names Owlery's own check would have a check that runs no suite stand for the suite | chosen: one key read by the plugin and by Owlery in one repository has one grammar (F18), and `inspection` is the one name Owlery knows to run no suite |
| Each reader takes the key as the work item's base holds it | A work item that adds the key runs its own chain under the base's older answer, so the first work item under a name is the one after the key merged | chosen: a branch cannot name the check that judges it, as it cannot accept its own inspector module |
| A value that does not read means the local run, and each reader says so | A person who wrote a name with a blank sees local runs go on until they read the sentence | chosen: it costs a run and skips none, the direction `Check inputs` already takes |
| The verdict has six states and `passed` alone lets a merge through; every entry of the name must have passed | A repository that reports one name from two workflows waits for both | chosen: a skipped, neutral or absent check passes today's conditions (F3), and those are the results of a suite that did not run. A wrong pass merges code whose suite did not run, and a wrong hold shows a sentence |
| A person's press of "Merge" holds on the verdict too, a hotfix branch without a cleared inspection aside | The press refuses where the base's ruleset would have let the merge go | chosen: the press never merges a tree without the suite's run today (F7), and it reads the pull request again at the press already |
| The order owes no local run under a name whatever the routing's `Destination` | A chain that ends at the branch rests cleared with no run of the suite | chosen: every merge Owlery makes is of a pull request, where the verdict holds it, and the sheet says the suite has not run (row 20) |
| The key's reader and the verdict's reader are two modules of their own in the daemon, and the pull request check's reader of the key is a function of `pr-check/lib/config.py` | A reader of one more key grows `pr-check/lib/config.py` | chosen: that file is the pull request check's one reader of `config.json` and already holds the readers of the keys read at the baseline, so the key is its subject. The daemon holds one module for each such key (F9) |
| The inspector's rule keeps its heading *Owlery holds that the gate passed on the audited commit's input* and gains the case of a named check | The heading reads as if it held in every repository | chosen: its citations and pins stay (F14), and its first sentence under the heading says where it holds |
| This repository's `agentory/config.json` is not changed, and `taken.json` is not changed | A reader of `taken.json` sees `0.58.2` on a text this work has weighed one commit of | chosen: F11 for the first. For the second, the issue moves a release only where every listed commit is weighed, and F16 lists what is not |
| Each further place outside the policy root that says Owlery runs the broad gate before every inspection, or that a cleared inspection holds the gate's pass: a sentence of the bundle, a comment, a docstring, a message or a case | A place the frame did not name keeps the old statement | left to the build: the search of F14 is a sample. The proofer stands on what the build rewrote, and reads it in `trail/phases/phase-5.md` under `## What this phase found`, and in the record of the phase that changed the code beside a comment or a docstring |
| Which commit the watch and the press read the base's answer at, outside a chain's step | The watch reads an older base than the chain does | left to the build: phase 2 stands on what phase 1 takes, and reads it in `trail/phases/phase-1.md` under `## What this phase found`. H1 fixes that it is the base's commit and never the branch's head |
| Where the hold on the verdict stands among the holds of the daemon's merge | A person reads another hold's sentence first | left to the build: each hold stops the merge, and the pull request carries one sentence at a time, so no reader breaks on the order |
| Where a unit goes when the file it would join passes the limit of `scripts/file-sizes.mjs` | A phase's commit fails the case that holds the limit | left to the build: the limit is 1,000 lines for a file under `apps/desktop/src` and `apps/desktop/test`, and the unit then stands in a module of its own. No other reader breaks on which module |

## Phases

A phase runs its test files from `apps/desktop` with `node scripts/test-in-electron.mjs <test files>`, the launcher of every layer before the built app, and the typecheck with `pnpm --filter @owlery/desktop run typecheck`. The cells below name each further suite a phase's change can fall in.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon reads the check a repository names, and its own merge waits for that check to pass. *Scope* items 1 to 4 and 12. Delivers H1, H2 and H3 | The launcher and the typecheck above. The issue's third *Done when* item: the case of row 34, which reads `agentory/config.json` in the tree. The issue's first *Done when* item, its half on the check's result: the verdict's reader over the answer of `gh pr view <N> --json headRefOid,statusCheckRollup` for a pull request of this repository, once for a name the answer lists and once for a name it does not. That run reads a pull request on GitHub, so the orchestrator takes it | |
| 2 | H1, H2, H3 | A person's "Merge" in a work item's view waits for the same check and says why, and the inspection sheet and the pull request's body name the check. *Scope* items 5, 6 and 14, and three rows of `frame/design.md` *Rule changes*, each on `docs/aicd.md`: the row on *The root and its configuration*, the row on *The inspection and its check* that opens "A repository names the check", and the row on *What holds for every workflow* item 7 | The launcher and the typecheck above; `pnpm --filter @owlery/desktop run test:app` where a built-app file reads the view; `pnpm --filter @owlery/desktop run screenshots` for each view whose shot the work item commits; `node scripts/documents-check.mjs`. A case of the press that runs the daemon against the repository's sample `gh` holds row 18 | |
| 3 | H1 | The pull request check asks for no gate record where the base names a check. *Scope* item 7. Delivers H4 | The launcher above, over the test files that run `chain_check.py`. The check's own entry point run over a scratch clone whose baseline names a check and whose work item holds no `trail/gate.md`, which the crafter takes | |
| 4 | H1, H4 | The chain takes no local run of the broad gate where the base names a check, and the inspector is told so. *Scope* items 8 and 9 | The launcher and the typecheck above. The issue's first *Done when* item, its half on the local run: the built chain command, asked which step is owed in a scratch clone whose base names a check and whose rounds have settled, answers the inspection and no gate. The crafter takes it | |
| 5 | H1, H2, H4 | The roles' texts and the policy documents say what a named check changes. *Scope* items 10, 11 and 13, with each row of `frame/design.md` *Rule changes* that phase 2 did not write | The launcher above, over the test files that read the bundle's texts and the documents; `node scripts/documents-check.mjs`. Each text is held by a case that reads it in the tree (row 33) | |

The issue's second *Done when* item, the fast checks, is no phase here (`frame/design.md` *Out* item 1).

**Where the work is cut.** Phases 1 and 2 merge on their own: with them alone a repository that names a check still takes the local run, and each merge Owlery makes also waits for the check, so nothing merges on less than it does today. Phases 3 to 5 then stand as a second pull request. Phase 4 never merges before phases 1 to 3, since it removes the local run that the hold of phase 1 and the arm of phase 3 replace.

## Overlap with the release

Read on 2026-12-22: the issues #1522, #1632, #1790, #1791, #1792, #1793 and #1794, the order in the description of the release's milestone, and no frame, since no remote branch of the repository named one of those issues that day.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1522 with #1632 | #1522 moves this repository's records root to the AICD line, and the rename reaches the bundle's texts that *Scope* item 10 rewrites | #1522 with #1632 | The milestone orders it first, and this work then writes its sentences in the spellings the base holds |
| #1793 | `apps/desktop/role-bundle/agents/inspector.md`, `skills/core/SKILL.md` and `skills/verify/SKILL.md` of the bundle, and the daemon's run of the gate and of the inspection. #1793 rewrites what the inspector withholds on and how it reads the gate's record; this work adds what the inspector does where no record stands | #1793 | It is a fix of withheld inspections and the smaller change. This work's sentence that an absent run is no ground for `withheld` is written into the rule #1793 leaves, and row 31's prompt line stands on its reading of a run's record |
| #1790 | `apps/desktop/src/daemon/chain/step.ts`, where #1790 changes which round is owed and this work which check is owed; and the rule #1790 takes that a round and the inspector take the broad run's word for the build's green cases | #1790 | Under a name no broad run stands before the inspection, so this work writes, into the rule as #1790 leaves it, that the named check answers those cases |
| #1792 | The spellings of a `gaps.md` row that defers the suite to the broad run, where #1792 takes them into the bundle's forms | #1792 | This work adds the named check as what answers such a row, in the form #1792 leaves |
| #1791 | `apps/desktop/role-bundle/agents/crafter.md`: #1791 rewrites how a crafter opens its documents, and this work changes one sentence on who runs the broad gate | #1791 | The milestone orders it first, and this work's one sentence merges into either text |
| #1794 | The inspection's stage: #1794 resumes the inspector's session at a run after a `withheld` verdict, and this work adds lines to the inspection's prompt | either | The two change different parts of the stage. #1794 lowers the cost that the row of *Alternatives considered* opening "Take `7255c0c2`" names, so the reading of `frame/design.md` *The reading that shows the change acted* is taken after both |
| The issue the fast checks are filed as | None in code. Both add a key to the list of `docs/aicd.md` *The root and its configuration* | either | Each adds its own key to one sentence, and the later one merges the base |

This work's build waits for each item above that merges first, and takes it by a merge of the base.

## Operational impact

- **A new key.** `agentory/config.json` may hold `Test runner`. A repository that holds none, this one among them, runs as it did.
- **Before a repository names a check, it moves its pull request check.** The workflow `owlery-inspection.yml` fetches Owlery's check at one release. A check of a release that does not read the key refuses a work item with no gate record, so the check `inspection` fails on each pull request until the workflow names a release whose check reads the key.
- **A person's merge on GitHub's own page is held by the base's ruleset alone.** The person who names a check also makes it a required check of the base.
- **A daemon of an earlier release** in such a repository takes the local run and merges without reading the named check.
- No migration, no environment variable and no dependency is added. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
