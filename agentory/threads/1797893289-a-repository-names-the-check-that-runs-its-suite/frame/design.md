# Design: a repository names the check that runs its suite

The tree as read at `c68d295214d5b18d4c8afc297947a4015bc6e4af`.

## Scope

The work weighs the two AgenticSeal changes the issue names. It takes `7255c0c2`, fitted to the daemon's order, to the merges Owlery makes, to the pull request check and to the roles' texts. It files `c6ce8f4f`, the fast checks, as an Owlery issue of its own (*Out* item 1).

Words this file uses. **The named check** is the check a repository names in the key `Test runner` (H1). **The local run** is the run of the `Broad gate` command that Owlery's code makes on the machine and records in `trail/gate.md`. **The base's answer** is what the key reads as at the work item's base (H1).

**In.**

1. **The key `Test runner` and its reader in the daemon** (H1), in a module of its own, `apps/desktop/src/daemon/test-runner.ts`. Its cases stand in one cases file that the daemon's reader and the pull request check's reader both run, as the cases of `Accepted inspectors` and of `Hotfix prefix` do. Rows 1 to 4.
2. **The verdict of the named check, from one read of a pull request** (H2), in a module of its own, `apps/desktop/src/daemon/test-runner-check.ts`. Rows 5 to 16.
3. **The pull request the daemon stores and sends carries that verdict** (H3). Each read of the watch that stores a pull request reads the base's answer again and stores the verdict where it names a check. Row 19.
4. **The merge the daemon makes waits for the named check.** `apps/desktop/src/daemon/chain/pull-request.ts` owes a work item's merge only where the verdict reads `passed`, beside each condition it holds today. Rows 5 to 17.
5. **A person's press of "Merge" waits for it too.** The press reads the base's answer and the verdict at its own read of the pull request, and merges only at `passed`, except on a hotfix branch that merges without a cleared inspection. The merge offer of `apps/desktop/src/shared/merge-offer.ts` refuses with a sentence that names the check and its state, so the view draws the button disabled with why. Rows 18 and 19.
6. **The inspection sheet and the pull request's body name the named check** in the place where the broad gate's line stands, wherever the base's answer names one. Row 20.
7. **The pull request check** (H4): the key's reader in `pr-check/lib/config.py`, beside the readers of the keys it already reads at the baseline, and the broad gate arm of `pr-check/skills/code-review/scripts/chain_check.py`. Rows 21 to 23.
8. **The order.** Where the base's answer names a check, the order of `apps/desktop/src/daemon/chain/` owes no local run of the broad gate, in the daemon's chain and in a pane's chain command alike. Rows 24 to 30.
9. **The inspection's prompt** names the key, the named check and what the inspector does without a local run, names a change of the key that the branch makes, and names each path the branch changed under `.github/workflows/` and `.github/actions/`, since a workflow of a pull request runs from the pull request's own tree. Rows 31, 32 and 36. What the prompt does not name stays uncovered, and the key's rule in `docs/aicd.md` says so: a script or a package command that a workflow calls, an action or a workflow fetched from another repository, and a check that a service outside GitHub's Actions reports.
10. **The roles' texts**, each rewritten in place where it says that Owlery runs the broad gate before every inspection or that a cleared inspection holds the broad gate's pass:
    - `apps/desktop/role-bundle/skills/core/SKILL.md` *Judgment is not licence to skip a party*: the row `No inspection without the broad run at the gate's input` becomes the row `No merge without the broad gate` (`## Removes`).
    - `apps/desktop/role-bundle/agents/inspector.md`: its description, *Job*, the step that reads `trail/gate.md`, and the rule *Owlery holds that the gate passed on the audited commit's input*, which keeps its heading and gains the case of a named check.
    - `apps/desktop/role-bundle/docs/forms/the-inspection.md`: the paragraph that says the inspector reads the gate's record.
    - `apps/desktop/role-bundle/skills/verify/SKILL.md`: the sentences that say the broad gate is Owlery's to run, and the row *A merge, or a dependency bump* of its table of scopes.
    - `apps/desktop/role-bundle/agents/crafter.md` and `apps/desktop/role-bundle/agents/proofer.md`: the sentence of each that says the daemon or Owlery runs the broad gate.
    - `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` rule 2: the sentence that says the broad gate is one act taken once after the review rounds settle, which under a name is taken by the named check on the pull request's head. Its heading and its naming of the broad gate as the answerer of an `unverified` suite hold as they stand, since the broad gate is the command whichever party runs it.
    - `apps/desktop/role-bundle/skills/inspection/SKILL.md`: the row `gate` of its table of steps.
    - `apps/desktop/role-bundle/README.md`: the sentence on the commit an inspector reads.
    - `apps/desktop/test/role-bundle-review.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`: each case that pins a sentence above pins the new sentence.
    `apps/desktop/role-bundle/skills/implement/SKILL.md` is not changed: its one sentence on the broad gate gives it the repository-wide lint and format, which holds whichever party runs the command, and the list of kinds that `7255c0c2` changed in AgenticSeal's file is not in Owlery's.
    Row 33.
11. **The policy documents**, as `## Rule changes` lists them.
12. **This repository's `agentory/config.json` is not changed.** It holds no `Test runner` key, so it keeps the local run. A case reads the file in the tree through the daemon's reader. Row 34.
13. **`apps/desktop/role-bundle/taken.json` is not changed.** `frame/grounding.md` F16 gives, for each text item 10 changes, the commits no work item of the release has weighed.
14. **`user-flow.md`** (`## User flow`).

**Out.**

1. **The fast checks** (`c6ce8f4f`), which are #1796. They are a second subject: a key a crafter's prompt names, read by no gate and no merge. They meet other work items of the release than the named check does (`frame/plan.md` *Overlap with the release*), and they are small enough to merge before the named check's rounds end. The issue's *How the weighing is done* allows a change to be filed as an Owlery issue of its own, and its second *Done when* item goes with that issue.
2. **A failed named check is not handed to a crafter by the chain.** A failed local run is handed to a crafter's pass by the daemon's chain today. A failed check on a pull request returns to the work item as a failed-check event, which a person hands to the crafter. The named check takes that second path as it stands (`## What the daemon could do beyond the issue` item 1).
3. **Owlery reads no ruleset to learn whether the named check is required on the base.** A person's merge on GitHub's own page is held by the base's ruleset alone, and the key's rule in `docs/aicd.md` says so (`## What the daemon could do beyond the issue` item 2).
4. **Owlery writes no `Test runner` key.** A person writes it by a commit that reaches the base. The setup at a repository's connection writes the keys it writes today.
5. **The other checks of an inspector module**, each a command of `Heavy commands`, run on the machine as they do today.
6. **The merge of a release's pull request and of a settle's pull request.** Neither declares a work item, and no local run is taken for either today, so the key replaces nothing there.
7. **A pull request check of an earlier release is not served.** A repository that names a check first moves its workflow to a release whose check reads the key (row 23, `frame/plan.md` *Operational impact*).
8. **No workflow file of this repository changes**, and no check of it is renamed.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. No name | Given a base whose `config.json` holds no `Test runner` key, holds `"local"`, or is absent, then every reader takes the local run, and nothing this work adds changes what Owlery does | cases of the shared cases file, run by both readers |
| 2. A name | Given `"Test runner": "<name>"`, a string of one line, not empty, with no blank at either end, that is neither `local` nor `inspection`, then every reader takes `<name>` as the named check, byte for byte | the same cases |
| 3. A value that does not read | Given a value that is no string, an empty string, a string with a blank at either end or with a line break, the string `inspection`, the key written twice, or a `config.json` that holds no JSON object, then every reader takes the local run and says which value it did not read: the gate's stage in its sentence, the pull request check in a notice | the same cases; a case of the gate's stage; a case of the check's notice |
| 4. A branch that changes the key | Given a branch whose own `config.json` adds, changes or removes the key, then the readers take the base's answer for that work item, and the branch's value holds only for work items whose base holds it | a `process` case over a repository whose branch and base differ in the key |
| 5. The check passed | Given the read lists one entry or more of the name, each a check run that is `COMPLETED` with the conclusion `SUCCESS` or a commit status in the state `SUCCESS`, then the verdict is `passed` | `logic` cases over the verdict's reader |
| 6. The check is absent | Given the read lists no entry of the name, as where the workflow renamed the check, a path filter or the event's filter started no run, or GitHub has listed no check of the head yet, then the verdict is `absent`, and no merge Owlery makes goes through | the same cases |
| 7. The check has not ended | Given an entry of the name is queued, in progress or expected, or is a cancelled job that no runner took and whose rerun the watch still waits for, then the verdict is `pending` | the same cases |
| 8. Skipped or neutral | Given every entry of the name has ended, none failed, and one concluded `SKIPPED` or `NEUTRAL`, then the verdict is `skipped` or `neutral`, and it is no pass | the same cases |
| 9. Cancelled, timed out, or any other conclusion | Given an entry of the name concluded `CANCELLED`, `TIMED_OUT`, `FAILURE`, `ACTION_REQUIRED`, `STALE`, `STARTUP_FAILURE` or a conclusion the reader does not name, or a commit status of the name is in a state other than `SUCCESS`, `PENDING` and `EXPECTED`, then the verdict is `failed` | the same cases |
| 10. Run again | Given two runs of the named check by one workflow for one event at the head, then only the run that began last is read: a later pass over an earlier failure is `passed`, a later failure over an earlier pass is `failed`, and a rerun that has not ended is `pending`. Where Owlery cannot read the event of a run, every run of the check is read, so an earlier failure holds | the same cases |
| 11. A shared name | Given the name is reported by two workflows, or by a check run and a commit status, then every such entry must have passed, and one that has not gives the verdict its own state | the same cases |
| 12. Another commit than the head | Given the read's entries, then the verdict is of the head commit that the same read of the pull request gave, and a merge goes through only where that head is the branch's head as the daemon read it | a `daemon` case of the watch; the existing cases of the head's comparison |
| 13. The head moves after the read | When a push or a merge of the base moves the pull request's head after the read, then GitHub refuses the merge, since both merges name the head they read, and the next read is of the new head, where the named check starts `absent` or `pending` | the existing cases that hold the named head of both merges |
| 14. The base moves after the check passed | Given the base gained commits after the named check passed, then the daemon's merge waits until the head holds the base's tip, as today, and the check runs again on the head that merge makes. The person's press does not read the base's tip, as today | the existing cases of the base's tip |
| 15. The read fails | When `gh` fails or prints what Owlery does not read, then no merge goes through, as today | the existing cases of a failed read |
| 16. A draft | Given a draft, then no merge goes through, as today, whatever the named check reads | the existing cases of a draft |
| 17. The daemon's merge | Given the base's answer names a check and every condition of today's merge holds, then the daemon merges only where the verdict is `passed`; otherwise the pull request carries a sentence that names the check and its state | `logic` cases of the merge owed; a `daemon` case of the watch end to end |
| 18. A person's press | Given the base's answer names a check, when a person presses "Merge" at a cleared head, then the daemon reads the pull request again and merges only where the verdict is `passed`, and otherwise answers with the sentence of row 17. On a hotfix branch that merges without a cleared inspection the press reads no named check | `daemon` cases of the press |
| 19. The window, and a pull request stored by an earlier build | Given a stored pull request whose verdict is not `passed`, then the view draws "Merge" disabled with the sentence. Given a pull request stored by an earlier build, which holds no verdict, then the view offers "Merge" and the press, which reads again, refuses | cases of the merge offer; a case of the view; the screenshot run where the work item commits a shot of the view |
| 20. The sheet and the body | Given the base's answer names a check, then the inspection sheet in the window and the inspection section of the pull request's body hold one line that names the check and says it runs on the pull request's head and, once phase 4 has taken the local run away, that it stands in place of one. Where a local run also stands, its line stays | cases of the sheet's composer |
| 21. The pull request check, a name at the baseline | Given the `config.json` of the commit `--baseline` names holds a name, then the broad gate arm reads no `trail/gate.md`, refuses neither an absent record nor one behind HEAD, and prints one notice that names the key and the check | cases that run `chain_check.py` over a repository |
| 22. The pull request check, no name | Given no name at the baseline, or a value that does not read, then the arm refuses as it does today, and for a value that does not read a notice names the key and why | the same cases |
| 23. Another build | Given a base that names a check: a pull request check of an earlier release refuses the absent gate record, so the check `inspection` fails and Owlery's merge waits; a daemon of an earlier release takes the local run, records it and merges without reading the named check; a `config.json` that holds the key reads in both as a file that holds none | the existing case of an absent gate record; a case that reads the key's rule in `docs/aicd.md` |
| 24. The order, a name at the base | Given the rounds have settled and the base's answer names a check, then the order owes no local run of the broad gate, and owes the inspection on the newest commit that only the closing records follow | `logic` cases of the step owed; a `process` case of the standing |
| 25. A module with other checks | Given the inspector module names a check beside the broad gate, then the gate's step still runs that check, and the inspection waits for it | `logic` cases of the check owed |
| 26. A merge of the base | Given a cleared inspection and a merge of the base whose resolution git made, then the inspection holds as it does today, nothing runs on the machine for the broad gate, and the pull request stage sends the new head | a `process` case of the standing |
| 27. The name leaves the base | Given a work item cleared with no local run, when its base stops naming a check, or its value stops reading, then the order owes the local run before it owes anything after it | a `process` case of the standing |
| 28. A route that ends at the branch | Given `Destination` `stop before the pull request` and a name at the base, then the chain rests cleared with no local run, and the sheet's line of row 20 says where the suite runs | a case of the step owed; row 20's cases |
| 29. A pane | Given a pane's session asks the chain command which step is owed, then it answers as the daemon's chain does in rows 24 to 28 | a case that runs the chain command over a repository |
| 30. Interruption and two readers at once | The base's answer and the verdict are read again at each step and each read of the watch, and nothing of them is stored but the verdict with the pull request (H3). A daemon that ends and starts again reads the same step from the records and the base | the existing cases of a chain started again; row 24's cases |
| 31. What the inspector is told | Given a name at the base, then the inspection's prompt names the key, the named check, that no run of the broad gate stands in `trail/gate.md` for it, that the check answers a claim that the suite passes, and that the absent run is no ground for `withheld` or `undecided` | cases of the inspection's prompt |
| 32. A branch that changes the key, in the prompt | Given the inspected commit and the commit it last shared with its base differ in the key, then the prompt names the key with both values, as it names a changed command of a check | cases of the inspection's prompt |
| 33. The texts | Each text of *Scope* item 10 says what holds where the base names a check and what holds where it names none, and the core's row is `No merge without the broad gate` | cases that read each text in the tree |
| 34. This repository | `agentory/config.json` in the tree reads as the local run through the daemon's reader | a case that reads the file in the tree |
| 35. Two jobs of one run under one name | Given one workflow run lists two jobs of the name at the head, one failed and one passed, whichever began last, then both are read and the verdict is `failed` | `logic` cases over the verdict's reader |
| 36. A branch that changes what the named check runs | Given a name at the base, and the inspected commit differs from the commit it last shared with its base at a path under `.github/workflows/` or `.github/actions/`, then the inspection's prompt names each such path, says the named check may run from it, and asks the inspector to judge from the diff whether the check still runs the `Broad gate` command. With no such path the prompt says nothing of them | cases of the inspection's prompt |

## User flow

The work changes the flow of a person who merges a work item's pull request in a repository whose base names a check. The pull request opens before the suite has run, the view's "Merge" waits for the named check and says so, and a merge the person gave Owlery waits the same way. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The key.** `Test runner` is a key of the records root's `config.json`. Its value is a JSON string. `local`, an absent key and an absent file mean the local run. Any other string of one line, not empty, with no blank at either end, names one check as GitHub lists it on a pull request: a check run's `name` or a commit status's `context`. The string `inspection`, the name of Owlery's own check, names no check. A value that does not read, as row 3 lists them, means the local run, and each reader says which value it did not read. Each reader reads the key as the work item's base holds it, at the commit `Accepted inspectors` is read at: the daemon and the chain command at the base's commit in the worktree, the pull request check at the commit `--baseline` names. A press of "Merge", the watch and the daemon's merge read it at the base the pull request merges into on GitHub as well, where that is another base than the work item's stored one: a base that names a check holds the merge on that check, whatever the other base says, and two bases that name different checks, or one of the two whose key git cannot read, hold it with a sentence. The body of the pull request names the check of the chain's base, whichever party writes it. No reader takes the key from the branch's head: where the chain's base names neither a commit nor a branch, so that the head stands in for it, no check is named. Owlery writes no such key | phases 2 to 5; the pull request check; a person who writes the key; the AgenticSeal plugin, which reads the same key in the same grammar where it runs in the same repository |
| H2 | **The verdict.** It is read from one answer of `gh pr view` that gives the pull request's head and its `statusCheckRollup`, and it is the verdict at that head. The entries read are those whose name equals the key's value byte for byte, less each one that a rerun replaced. An entry is replaced only where a later workflow run, of the same workflow and the same event, holds an entry of the name: every entry of the earlier run is then replaced. The run is the one the entry's `detailsUrl` names, and it began when the first of its entries of the name began, so a job of an earlier run that starts late replaces nothing of a later run. Two entries of one workflow run are two jobs, and both are read, as are two entries of which one names no workflow run. This is narrower than the watch's reading of a rollup, which the verdict does not take over. The verdict is one of six states, the first of these that holds: `absent` where no entry is read; `failed` where an entry failed (row 9); `pending` where an entry has not ended (row 7); `neutral` where an entry concluded `NEUTRAL`; `skipped` where an entry concluded `SKIPPED`; `passed` otherwise. `passed` is the one state that lets a merge through | phases 2 and 4; a person, through the sentence a hold carries and through `docs/aicd.md` |
| H3 | **The stored verdict.** The pull request the daemon stores and sends (`PullRequest` of `apps/desktop/src/shared/protocol-github.ts`) holds an optional member `testRunner`, an object of `name`, the key's value, and `state`, one of the six words of H2. The member is absent where the base's answer names no check, and in a pull request an earlier build stored. A reader takes an absent member as no hold of its own | phase 2's merge offer and view; a window or a daemon of an earlier build, which ignores the member |
| H4 | **The pull request check under a name.** Where the baseline's `config.json` names a check, the broad gate arm opens no `trail/gate.md` and prints one notice. The notice is no refusal, so the check's conclusion and title are what the other arms give | phase 4, whose order writes no gate record for such a work item; a repository whose workflow fetches the check at one release |

## The reading that shows the change acted

The saving the issue cites was measured on runs of the AgenticSeal plugin. On the daemon's chain the change is read from the two files of the daemon's run folder, for a repository whose base names a check.

- **`heavy-runs.jsonl`.** A work item whose chain ran under a name holds no line whose `name` is `Broad gate`. The saving is the sum, over the same repository's work items before the name, of `endedAt` less `askedAt` of those lines, the wait for the machine's turn included.
- **`ledger.jsonl`.** A work item under a name holds no entry of the stage `gate` where its module names the broad gate alone. The cost is read there too: each entry of the stage `inspection` after the first, for a work item whose named check failed after a cleared inspection, is an inspector's run that the local order would have spent only after a passed run.

The change has acted where the first holds, and it has saved where the first sum exceeds what the second costs. This repository names no check (row 34), so the reading is taken in a connected repository that names one.

## What the daemon could do beyond the issue

1. **Hand a failed named check to a crafter itself.** The daemon sees the failed-check event and already runs a crafter's pass on a failed local run. Under a name the suite's failure waits for a person's hand, which an unattended run does not get. It is not small: it adds a step to the order.
2. **Say where the named check is not required on the base.** The daemon already reads the rules of a base on GitHub for the merge method. It could say, in the repository's settings, that a person's merge on GitHub's own page is not held where those rules do not require the named check.
3. **Offer the names, and show whether one reports on every pull request.** The daemon stores the checks of each pull request it follows. It could list those names for the person to pick from, and say of a name how many of the base's recent pull requests listed it, which shows a path filter before it holds a merge.
4. **Show the reading above in the Machine dialog**, per repository: the machine time the local runs took, beside the wait from a pull request's opening to the named check's pass.
5. **Keep the local run while the repository's workflow fetches a check that does not read the key.** The daemon reads the release the workflow names. It could take the local run until that release is one whose check reads the key, in place of row 23's refusal.

None of the five is inside this work's scope.

## Rule changes

Each row names both editions of its document, and the build writes both.

| Rule | Document |
|---|---|
| `Test runner` is a key of `config.json` that a person alone writes and that the daemon, the chain command and the pull request check read as the work item's base holds it | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The root and its configuration* |
| A repository names the check that runs its `Broad gate` command, with the key's grammar, what a value that does not read means, which result of the check is a pass, that a person names a check only after confirming that it runs the command on every pull request into the base and that the base's ruleset requires it, and what a branch can change of the named check that the inspection's prompt does not name | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The inspection and its check* |
| Under a name the pull request check asks for no gate record, and a pull request check or a daemon of an earlier release does what row 23 states | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *The inspection and its check* |
| The declared checks hold at the inspected commit, except the broad gate where the base names a check, whose pass at the pull request's head is held before a merge Owlery makes | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *What holds for every workflow*, item 5 |
| Owlery's merge of a work item's pull request and a person's press of "Merge" each go through only where the named check passed at the head, the press on a hotfix branch without a cleared inspection aside | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *What holds for every workflow*, item 7 |
| An inspection under any inspector module holds the broad gate's pass only where the base names no check; where it names one, the merge holds it | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *What is the Owl Chain's alone* |
| After the rounds settle the daemon takes no local run of the broad gate where the base names a check, and the inspection's prompt says so | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges*, the rule that opens "After the rounds settle" |
| The inspection's record shows the named check in the place of the commit the broad gate passed on, where the base names one | `docs/product.md` and `docs/product.ko.md`, the headings *The inspection* and *The inspection belongs to the product and looks the same everywhere* |
| Where the base names a check, an inspection guarantees nothing of the suite, and the named check's pass before a merge Owlery makes does | `docs/product.md` and `docs/product.ko.md`, the heading *What an inspection guarantees and what it doesn't* |
| This repository names no check in `Test runner`, because no check of a pull request into a release branch runs the suite | `docs/testing.md` and `docs/testing.ko.md`, the heading *`check` on GitHub* |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The invariant row `No inspection without the broad run at the gate's input` | `apps/desktop/role-bundle/skills/core/SKILL.md`, *Judgment is not licence to skip a party* | The row `No merge without the broad gate` of the same table, which states both the local run before the inspection and the named check before the merge. The case of `apps/desktop/test/role-bundle-review.test.ts` that pins the old row pins the new one |

Framed 2026-12-22 by framer, before the build.
