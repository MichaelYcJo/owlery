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
    `apps/desktop/role-bundle/skills/implement/SKILL.md` changes in one line: #1792 gave it the list of the openings of a closing memo's rows after this frame was written, and its line on `the broad gate` was false under a name. Its sentence that gives the broad gate the repository-wide lint and format stays, since it holds whichever party runs the command.
    Row 33.
11. **The policy documents**, as `## Rule changes` lists them for phases 1 to 3 and `frame/plan.md` *The rules phase 5 writes* for phase 5.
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
| 1. No name | Given a base whose `config.json` holds no `Test runner` key, holds `"local"`, or is absent, then every reader takes the local run, and nothing this work adds changes what Owlery does, but that a merge into a branch other than the work item's stored base waits until the clone holds that branch, since it may name a check | cases of the shared cases file, run by both readers |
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
| 27a. The name reaches a cleared branch | Given an inspection cleared while the base the branch then stood on named no check, or another one, when a merge of the base brings the name and the branch changes a path under `.github/workflows/` or `.github/actions/`, then the inspection is owed again at the new head, once, so a party judges the change of the check that now answers for the suite. Where the branch changes no such path the inspection holds as row 26 says | a `process` case of the standing |
| 28. A route that ends at the branch | Given `Destination` `stop before the pull request` and a name at the base, then the chain rests cleared with no local run, and the sheet's line of row 20 says where the suite runs | a case of the step owed; row 20's cases |
| 29. A pane | Given a pane's session asks the chain command which step is owed, then it answers as the daemon's chain does in rows 24 to 28 | a case that runs the chain command over a repository |
| 30. Interruption and two readers at once | The base's answer and the verdict are read again at each step and each read of the watch, and nothing of them is stored but the verdict with the pull request (H3). A daemon that ends and starts again reads the same step from the records and the base | the existing cases of a chain started again; row 24's cases |
| 31. What the inspector is told | Given a name at the base, then the inspection's prompt names the key, the named check, that no run of the broad gate stands in `trail/gate.md` for it, that the check answers a claim that the suite passes, and that the absent run is no ground for `withheld` or `undecided` | cases of the inspection's prompt |
| 32. A branch that changes the key, in the prompt | Given the inspected commit and the commit it last shared with its base differ in the key, then the prompt names the key with both values, as it names a changed command of a check | cases of the inspection's prompt |
| 33. The texts | Each text of *Scope* item 10 says what holds where the base names a check and what holds where it names none, and the core's row is `No merge without the broad gate` | cases that read each text in the tree |
| 34. This repository | `agentory/config.json` in the tree reads as the local run through the daemon's reader | a case that reads the file in the tree |
| 35. Two jobs of one run under one name | Given one workflow run lists two jobs of the name at the head, one failed and one passed, whichever began last, then both are read and the verdict is `failed` | `logic` cases over the verdict's reader |
| 36. A branch that changes what the named check runs | Given a name at the base, and the inspected commit differs from the commit it last shared with its base at a path under `.github/workflows/` or `.github/actions/`, then the inspection's prompt names each such path, says that the path may hold the steps of the check, and asks the inspector to judge from the diff whether the check still runs the `Broad gate` command. With no such path the prompt says nothing of them | cases of the inspection's prompt |

## User flow

The work changes the flow of a person who merges a work item's pull request in a repository whose base names a check. The pull request opens before the suite has run, the view's "Merge" waits for the named check and says so, and a merge the person gave Owlery waits the same way. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The key.** `Test runner` is a key of the records root's `config.json`. Its value is a JSON string. `local`, an absent key and an absent file mean the local run. Any other string of one line, not empty, with no blank at either end, names one check as GitHub lists it on a pull request: a check run's `name` or a commit status's `context`. The string `inspection`, the name of Owlery's own check, names no check. A value that does not read, as row 3 lists them, means the local run, and each reader says which value it did not read. Each reader reads the key as the work item's base holds it, at the commit `Accepted inspectors` is read at: the daemon and the chain command at the base's commit in the worktree, the pull request check at the commit `--baseline` names. A press of "Merge", the watch and the daemon's merge read it at the base the pull request merges into on GitHub as well, where that is another base than the work item's stored one: a base that names a check holds the merge on that check, whatever the other base says, and two bases that name different checks, or one of the two whose key git cannot read, hold it with a sentence. The body of the pull request names the check of the chain's base, whichever party writes it, and the inspection sheet in the window names the same one. No reader takes the key from the branch's head: where the chain's base names neither a commit nor a branch, so that the head stands in for it, no check is named. Owlery writes no such key | phases 2 to 5; the pull request check; a person who writes the key; the AgenticSeal plugin, which reads the same key in the same grammar where it runs in the same repository |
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

- change
  file: docs/aicd.ko.md
  section: Owlery가 AICD를 돌리는 방식
  from: 회차 뒤에 해결이 작업의 디렉터리 밖 경로를 바꾼 머지는 그 해결을 읽는 검증 회차를 빚지고, 검수한 커밋 뒤의 머지는 그 절이 말하는 대로 검수를 그대로 두거나 효력을 잃게 하며, 머지가 전체 검사의 입력에 드는 경로를 바꿨으면 머지한 head에서 전체 검사를 빚집니다 |
  to: 회차 뒤에 해결이 작업의 디렉터리 밖 경로를 바꾼 머지는 그 해결을 읽는 검증 회차를 빚지고, 검수한 커밋 뒤의 머지는 그 절이 말하는 대로 검수를 그대로 두거나 효력을 잃게 하며, 작업의 기준이 `Test runner`에 검사를 밝히지 않았고 머지가 전체 검사의 입력에 드는 경로를 바꿨으면 머지한 head에서 전체 검사를 빚집니다 |
- change
  file: docs/aicd.ko.md
  section: Owlery가 원칙마다 가져오는 것
  from: 정확한 것은 스크립트가 답한다 | Owlery의 코드가 전체 검사를 돌리고 그 종료 코드를 읽습니다.
  to: 정확한 것은 스크립트가 답한다 | Owlery의 코드가 전체 검사를 돌리고 그 종료 코드를 읽습니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면, 머지하기 전에 그 검사의 결과를 읽습니다.
- change
  file: docs/aicd.ko.md
  section: 루트와 그 설정
  from: 데몬은 작업의 PR을 머지할 때마다, 그리고 검수 시트를 보일 때 이 키를 읽고, 체인 명령은 PR의 본문을 쓸 때 읽습니다.
  to: 데몬은 작업의 PR을 머지할 때마다, 그리고 검수 시트를 보일 때 이 키를 읽습니다. 데몬의 체인과 체인 명령은 기기에서 전체 검사를 돌려야 하는지 정할 때, 그리고 검수의 프롬프트와 PR의 본문을 쓸 때 읽습니다.
- change
  file: docs/aicd.ko.md
  section: 작업의 경로
  from: | Owl Chain 전체 | Whole Owl Chain | Owl Chain 뼈대의 모든 단계: 지적 수정을 곁들인 리뷰 회차, 전체 검사, 검수 | `Review` `through the review chain`, `Inspection` `the inspector`.
  to: | Owl Chain 전체 | Whole Owl Chain | Owl Chain 뼈대의 모든 단계: 지적 수정을 곁들인 리뷰 회차, 전체 검사, 검수. 작업의 기준이 `Test runner`에 검사를 밝혔으면 그 검사가 PR의 head에서 전체 검사를 돌리고, 이 경로는 기기에서 전체 검사를 돌리지 않습니다 | `Review` `through the review chain`, `Inspection` `the inspector`.
- change
  file: docs/aicd.ko.md
  section: 작업의 경로
  from: | 검수만 | Inspection only | 리뷰 회차 없이 전체 검사와 검수 | `Review` `straight to the PR`, `Inspection` `the inspector` | 사람, 또는 orchestrator |
  to: | 검수만 | Inspection only | 리뷰 회차 없이 전체 검사와 검수. 작업의 기준이 `Test runner`에 밝힌 검사는 Owl Chain 전체에서처럼 전체 검사를 대신합니다 | `Review` `straight to the PR`, `Inspection` `the inspector` | 사람, 또는 orchestrator |
- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: 어떤 검사의 가장 새 실행에 그런 줄이 있으면 체인이 멈추며 그렇다고 밝히고, 그 검사를 다시 돌릴지는 사람이 정합니다.
  to: 어떤 검사의 가장 새 실행에 그런 줄이 있으면 체인이 멈추며 그렇다고 밝히고, 그 검사를 다시 돌릴지는 사람이 정합니다. 작업의 기준이 `Test runner`에 검사를 밝혔으면 체인은 전체 검사의 실행을 읽지 않으므로, 전체 검사의 그런 실행은 아무것도 멈추지 않습니다.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 그 내용은 머지한 head에서 전체 검사가 읽습니다.
  to: 그 내용은 머지한 head에서 전체 검사가 읽습니다. 기기에서 돌든 기준이 밝힌 검사에서 돌든 그렇습니다.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 그래서 검수 뒤에 바꿨다가 되돌린 기록은 합격으로 남고(#365), 해결을 git이 만든 베이스 머지도 검수를 그대로 둡니다.
  to: 그래서 검수 뒤에 바꿨다가 되돌린 기록은 합격으로 남고(#365), 해결을 git이 만든 베이스 머지도 검수를 그대로 둡니다. 다만 워크플로나 액션을 바꾸는 브랜치에 `Test runner`의 검사 이름을 가져오는 머지는 예외입니다([검수와 그 검사](#검수와-그-검사)).
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: PR 검사는 `decisions.md`를 읽지 않습니다. 그래서 창에서 검수의 효력을 잃게 하는 열린 질문이나 뒤집힌 결정이 있어도 검사는 합격으로 남습니다.
  to: PR 검사는 `decisions.md`를 읽지 않습니다. 그래서 창에서 검수의 효력을 잃게 하는 열린 질문이나 뒤집힌 결정이 있어도 검사는 합격으로 남습니다. 베이스 머지 앞뒤에서 `Test runner`가 밝힌 이름을 견주지도 않습니다. 그래서 머지가 가져온 이름 때문에 창에서 검수가 효력을 잃어도 검사는 합격으로 남고, GitHub 페이지에서 하는 머지는 새 검수를 기다리지 않습니다.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 앞선 릴리스의 데몬은 밝혀진 검사를 읽지 않고 머지합니다. 이 키가 있어도 기기에서 도는 `Broad gate`의 실행은 없어지지 않습니다. 그 명령은 키가 무엇이든 검수 앞에 돕니다.
  to: 앞선 릴리스의 데몬은 기기에서 `Broad gate` 명령을 돌리고, 밝혀진 검사를 읽지 않고 머지합니다. 체인이 브랜치를 견주는 기준이 검사를 밝혔으면, 데몬의 체인도 칸의 체인 명령도 기기에서 `Broad gate` 명령을 돌리지 않고, `trail/gate.md`에 있는 그 실행도 읽지 않습니다. 이때 검수는 마감 기록만 뒤따르는 가장 새 커밋에서 합니다. 검수자의 프롬프트는 PR의 head에서 테스트 전체를 책임지는 그 검사의 이름을 대고, 기기의 실행이 없다는 것은 `withheld`나 `undecided` 판정의 근거가 아니라고 말합니다. 검수자 모듈의 다른 검사는 그대로 검수 앞에 기기에서 돕니다. 그 기준이 검사를 밝히지 않았으면 명령은 검수 앞에 기기에서 돕니다. 값이 읽히지 않거나 git이 기준을 읽지 못할 때도 그렇고, 이때 Owlery는 왜 돌리는지 말합니다. 그런 실행 없이 합격한 작업은 기준이 더는 검사를 밝히지 않게 되면 그 뒤의 무엇보다 먼저 이 실행을 빚집니다. `.github/workflows/`나 `.github/actions/` 아래의 경로를 바꾸는 브랜치에 베이스 머지가 검사의 이름을 가져오면, 검수는 효력을 잃고 머지한 head에서 다시 받아야 합니다. Owlery는 합격한 커밋이 기준과 마지막으로 공유한 커밋과, head가 기준과 마지막으로 공유한 커밋에서 이 키를 읽습니다. 뒤의 커밋에 이름이 있고 앞의 커밋에는 이름이 없거나 다른 이름이 있으면, 머지가 이름을 가져온 것입니다. 머지한 head의 검수가 합격하면 그것으로 끝납니다. 브랜치가 아직 머지하지 않은 이름은 검수의 효력을 잃게 하지 않고, 그런 경로를 바꾸지 않는 브랜치에 온 이름도 그렇습니다.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 브랜치는 그 검사가 돌리는 것을 바꿀 수 있고, 검수의 프롬프트는 그런 변경을 밝히지 않습니다. 워크플로 파일, 워크플로가 부르는 스크립트나 패키지의 명령, 다른 저장소에서 받아 오는 액션이나 워크플로, 검사를 올리는 바깥 서비스가 하는 일이 그렇습니다.
  to: 브랜치는 그 검사가 돌리는 것을 바꿀 수 있습니다. 검수의 프롬프트는 브랜치가 `.github/workflows/`와 `.github/actions/` 아래에서 바꾼 경로를 하나하나 밝히고, 그 검사가 아직 `Broad gate` 명령을 돌리는지 검수자에게 묻습니다. 다른 곳에서 한 그런 변경은 밝히지 않습니다. 워크플로가 부르는 스크립트나 패키지의 명령, 다른 저장소에서 받아 오는 액션이나 워크플로, 검사를 올리는 바깥 서비스가 하는 일이 그렇습니다.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: check: apps/desktop/test/test-runner.test.ts apps/desktop/test/pr-check-test-runner.test.ts apps/desktop/test/test-runner-check.test.ts apps/desktop/test/test-runner-merge.test.ts apps/desktop/test/test-runner-press.test.ts apps/desktop/test/pull-request-sections.test.ts apps/desktop/test/inspection-sheet.test.ts
  to: check: apps/desktop/test/test-runner.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/role-bundle-test-runner.test.ts apps/desktop/test/pr-check-test-runner.test.ts apps/desktop/test/test-runner-check.test.ts apps/desktop/test/test-runner-merge.test.ts apps/desktop/test/test-runner-press.test.ts apps/desktop/test/pull-request-sections.test.ts apps/desktop/test/inspection-sheet.test.ts
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: diff가 바꾼 코드를 그 케이스가 다루는 파일을 밝힌 메모는 `withheld` 사유가 됩니다.
  to: diff가 바꾼 코드를 그 케이스가 다루는 파일을 밝힌 메모는 `withheld` 사유가 됩니다. 기준이 `Test runner`에 검사를 밝힌 동안에는 기록에 있는 전체 검사의 실행에서 그런 글을 읽지 않습니다.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 고쳤다고 닫았는데 트리에 없거나 검수자가 확인하지 않은 수정, 없앴다고 했는데 남아 있는 것, 변경이 내보내는 문장을 코드가 부정하는 것, 기록이 있다고 한 케이스가 없거나 실패할 수 없는 것, 어떤 회차도 읽지 않았고 성립하지 않는 커밋이 그렇습니다.
  to: 고쳤다고 닫았는데 트리에 없거나 검수자가 확인하지 않은 수정, 없앴다고 했는데 남아 있는 것, 변경이 내보내는 문장을 코드가 부정하는 것, 기록이 있다고 한 케이스가 없거나 실패할 수 없는 것, 어떤 회차도 읽지 않았고 성립하지 않는 커밋이 그렇습니다. 이슈가 요구하지 않았는데 기준이 `Test runner`에 밝힌 검사가 더는 `Broad gate` 명령을 돌리지 않게 만드는 변경도 그렇습니다.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 전체 검사는 검수자가 시작하기 전에 이미 통과했기 때문입니다.
  to: 전체 검사는 검수자가 시작하기 전에 이미 통과했기 때문입니다. 기준이 `Test runner`에 검사를 밝혔으면 `the broad gate` 아래의 행에는 그 검사가 검수 뒤에 PR의 head에서 답합니다. 그래서 `Broad gate` 명령의 실행이 보여 주는 항목이면 그 행이 항목을 쥡니다.
- change
  file: docs/aicd.ko.md
  section: 데이터로서의 워크플로
  from: - **검수자 모듈**은 검수 전에 Owlery가 돌리는 검사들, 검수자 자신의 단계, 검수자가 답할 때 쓰는 기록의 템플릿을 가리키는 JSON 파일 하나입니다.
  to: - **검수자 모듈**은 검수 전에 Owlery가 돌리는 검사들(전체 검사는 작업의 기준이 `Test runner`에 검사를 밝히지 않았을 때만 돌립니다), 검수자 자신의 단계, 검수자가 답할 때 쓰는 기록의 템플릿을 가리키는 JSON 파일 하나입니다.
- change
  file: docs/aicd.ko.md
  section: 데이터로서의 워크플로
  from: 이 뼈대는 구현 뒤에 Owl Chain의 경로 *검수만*처럼 전체 검사와 검수를 돌리고, 리뷰 회차, 지적 수정, 수렴 판단은 돌리지 않습니다.
  to: 이 뼈대는 구현 뒤에 Owl Chain의 경로 *검수만*처럼 검수를 돌리고, 작업의 기준이 `Test runner`에 검사를 밝히지 않았으면 그 앞에 전체 검사를 돌리며, 리뷰 회차, 지적 수정, 수렴 판단은 돌리지 않습니다.
- change
  file: docs/aicd.ko.md
  section: 데이터로서의 워크플로
  from: 검수는 모듈의 모든 검사가 head에서 성립할 때만 빚집니다.
  to: 검수는 모듈의 모든 검사가 head에서 성립할 때만 빚집니다. 작업의 기준이 `Test runner`에 검사를 밝혔으면 전체 검사는 이 단계가 돌리는 검사에도 검수가 기다리는 검사에도 들지 않고, 모듈의 다른 검사는 그대로 듭니다([검수와 그 검사](#검수와-그-검사)).
- change
  file: docs/aicd.ko.md
  section: 데이터로서의 워크플로
  from: 검수한 커밋과, 그 커밋이 작업의 기준과 마지막으로 공유한 커밋에서 검사의 명령, 곧 `Broad gate`나 `Heavy commands`에 있는 그 검사의 항목이 다르거나 `Check inputs`에 있는 그 검사의 항목이 다르면, 프롬프트는 그 검사와 키와 두 값을 밝힙니다.
  to: 검수한 커밋과, 그 커밋이 작업의 기준과 마지막으로 공유한 커밋에서 검사의 명령, 곧 `Broad gate`나 `Heavy commands`에 있는 그 검사의 항목이 다르거나 `Check inputs`에 있는 그 검사의 항목이 다르면, 프롬프트는 그 검사와 키와 두 값을 밝힙니다. 같은 두 커밋 사이에서 `Test runner`가 바뀌었으면 기준이 검사를 밝혔든 아니든 두 값과 함께 밝힙니다. 기준이 검사를 밝혔으면 프롬프트는 전체 검사의 기록 자리에서 그 검사를 밝히고, [검수와 그 검사](#검수와-그-검사)가 말하는 바뀐 경로도 밝힙니다.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: **선언한 검사는 검수한 커밋에서 성립한다.** Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝히고, 저장소가 직접 둔 모듈은 그보다 많은 검사를 밝힐 수 있습니다. Owlery의 코드가 검사마다 돌리고, 통과한 실행은 하나하나 `trail/gate.md`에 있습니다.
  to: **선언한 검사는 검수한 커밋에서 성립한다. 다만 작업의 기준이 `Test runner`에 검사를 밝혔으면 전체 검사는 여기서 빠지고, Owlery가 합격한 head에서 하는 머지는 그 검사가 PR의 head에서 통과하기를 기다린다.** Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝히고, 저장소가 직접 둔 모듈은 그보다 많은 검사를 밝힐 수 있습니다. Owlery의 코드가 검사마다 돌리고(그렇게 검사가 밝혀졌으면 전체 검사는 빼고), 통과한 실행은 하나하나 `trail/gate.md`에 있습니다.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 그 커밋 뒤로 마감 기록 말고 다른 것이 바뀌지 않았을 때만 head에서 합격이고, 그렇지 않으면 효력을 잃습니다. 해결을 git이 만든 베이스 머지는 예외입니다.
  to: 그 커밋 뒤로 마감 기록 말고 다른 것이 바뀌지 않았을 때만 head에서 합격이고, 그렇지 않으면 효력을 잃습니다. 해결을 git이 만든 베이스 머지는 예외입니다. 그런 머지도 워크플로나 액션을 바꾸는 브랜치에 `Test runner`의 검사 이름을 가져오면 검수의 효력을 잃게 합니다.
- change
  file: docs/aicd.ko.md
  section: Owl Chain에만 있는 것
  from: 그래서 Owl Chain의 검수가 보증하는 것, 곧 전체 검사의 입력에서 검수한 커밋과 트리가 같은 커밋에서 전체 검사가 통과했다는 것은 어느 검수자 모듈의 검수도 보증합니다([docs/product.ko.md](product.ko.md#검수가-보장하는-것과-보장하지-않는-것)).
  to: 그래서 Owl Chain의 검수가 보증하는 것, 곧 전체 검사의 입력에서 검수한 커밋과 트리가 같은 커밋에서 전체 검사가 통과했다는 것은 어느 검수자 모듈의 검수도 보증합니다. 다만 작업의 기준이 `Test runner`에 검사를 밝히지 않았을 때만 그렇습니다. 검사를 밝혔으면 어떤 검수도 전체 검사를 두고는 아무것도 보증하지 않고, Owlery가 합격한 head에서 하는 머지는 그 검사가 PR의 head에서 통과하기를 기다립니다([docs/product.ko.md](product.ko.md#검수가-보장하는-것과-보장하지-않는-것)).
- change
  file: docs/aicd.md
  section: How Owlery runs AICD
  from: | A merge of the base | what it owes is read from the merge commit, by what its resolution changed, as [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) reads a resolution: after a round, a merge whose resolution changed a path outside the work item's directory owes a verifying round over that resolution; after the inspected commit, it keeps or lapses the inspection as that section says; and it owes the broad gate at the merged head where it changed a path of the gate's input |
  to: | A merge of the base | what it owes is read from the merge commit, by what its resolution changed, as [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) reads a resolution: after a round, a merge whose resolution changed a path outside the work item's directory owes a verifying round over that resolution; after the inspected commit, it keeps or lapses the inspection as that section says; and, where the work item's base names no check in `Test runner`, it owes the broad gate at the merged head where it changed a path of the gate's input |
- change
  file: docs/aicd.md
  section: What Owlery takes from each principle
  from: A script answers what is exact | Owlery's code runs the broad gate and reads its exit code.
  to: A script answers what is exact | Owlery's code runs the broad gate and reads its exit code, or, where the work item's base names the check on GitHub that runs it, reads that check's result before a merge.
- change
  file: docs/aicd.md
  section: The root and its configuration
  from: `Test runner`, the name of the check on GitHub that runs the repository's suite, is a key a person alone writes: the daemon reads it for each merge of a work item's pull request and for the inspection sheet, the chain command reads it for the pull request's body, and the pull request check reads it to tell whether a work item owes a gate record, each as a base of the work item holds it, and the same section states which base each reads and what the key may hold.
  to: `Test runner`, the name of the check on GitHub that runs the repository's suite, is a key a person alone writes: the daemon reads it for each merge of a work item's pull request and for the inspection sheet, the daemon's chain and the chain command read it to tell whether a run of the broad gate is owed on the machine, for the inspection's prompt and for the pull request's body, and the pull request check reads it to tell whether a work item owes a gate record, each as a base of the work item holds it, and the same section states which base each reads and what the key may hold.
- change
  file: docs/aicd.md
  section: A work item's route
  from: | The whole Owl Chain | Whole Owl Chain | every stage of the Owl Chain's skeleton: review rounds with their fix passes, the broad gate, the inspection | `Review` `through the review chain`, `Inspection` `the inspector`; a routing with no `Inspection` row reads the same | the person, or the orchestrator where the route is left to it |
  to: | The whole Owl Chain | Whole Owl Chain | every stage of the Owl Chain's skeleton: review rounds with their fix passes, the broad gate, the inspection. Where the work item's base names a check in `Test runner`, that check runs the broad gate on the pull request's head and the route takes no run of it on the machine | `Review` `through the review chain`, `Inspection` `the inspector`; a routing with no `Inspection` row reads the same | the person, or the orchestrator where the route is left to it |
- change
  file: docs/aicd.md
  section: A work item's route
  from: | The inspection alone | Inspection only | the broad gate and the inspection, with no review round | `Review` `straight to the PR`, `Inspection` `the inspector` | the person, or the orchestrator |
  to: | The inspection alone | Inspection only | the broad gate and the inspection, with no review round. A check the work item's base names in `Test runner` takes the broad gate's place as in the whole Owl Chain | `Review` `straight to the PR`, `Inspection` `the inspector` | the person, or the orchestrator |
- change
  file: docs/aicd.md
  section: The record blocks
  from: The daemon takes no run that holds an `on-base:` or `on-base-by-hand:` line as a pass: where the newest run of a check holds one, its chain stops and says so, and the person decides whether the check runs again.
  to: The daemon takes no run that holds an `on-base:` or `on-base-by-hand:` line as a pass: where the newest run of a check holds one, its chain stops and says so, and the person decides whether the check runs again. Where the work item's base names a check in `Test runner`, the chain reads no run of the broad gate, so such a run of it stops nothing.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: The commits of the base that a merge brought are not walked, since the base's own rounds read them, and neither is the content git's own merge of them gave, which the broad gate reads at the merged head.
  to: The commits of the base that a merge brought are not walked, since the base's own rounds read them, and neither is the content git's own merge of them gave, which the broad gate reads at the merged head, on the machine or in the check the base names.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: so a record changed and reverted after the inspection leaves it cleared (#365), and so does a merge of the base whose resolution git made.
  to: so a record changed and reverted after the inspection leaves it cleared (#365), and so does a merge of the base whose resolution git made, but for one that brings the name of a check in `Test runner` to a branch that changes a workflow or an action ([The inspection and its check](#the-inspection-and-its-check)).
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared.
  to: so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared. Nor does it compare what `Test runner` named before a merge of the base and after it, so an inspection that lapses in the window over a name the merge brought leaves the check cleared too, and a merge on GitHub's own page waits for no new inspection there.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: A daemon of an earlier release merges without reading the named check. The key takes no run of `Broad gate` off the machine: that command runs before the inspection whatever the key holds.
  to: A daemon of an earlier release runs the `Broad gate` command on the machine and merges without reading the named check. Where the base the chain reads the branch against names a check, the daemon's chain and a pane's chain command owe no run of the `Broad gate` command on the machine and read no run of it that `trail/gate.md` holds, and the inspection is owed on the newest commit that only the closing records follow. The inspector's prompt names the check, which answers for the suite on the pull request's head, and says that the absent run is no ground for a verdict of `withheld` or `undecided`. The other checks of the inspector module still run on the machine before the inspection. Where that base names no check, the command runs on the machine before the inspection, and so it does where the value does not read or git cannot read the base, and Owlery then says why it runs. A work item cleared with no such run owes it before anything after it once its base stops naming a check. An inspection lapses, and is owed again on the merged head, where a merge of the base brings the name of a check to a branch that changes a path under `.github/workflows/` or `.github/actions/`. Owlery reads the key at the commit the cleared commit last shared with the base and at the one the head last shares with it, and the name is brought where the second holds a name and the first holds none or another. The inspection of the merged head settles it. A name the branch has not merged lapses nothing, and neither does a name brought to a branch that changes no such path.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: A branch can change what the named check runs, and the inspection's prompt names no such change: in a workflow file, in a script or a package's command that a workflow calls, in an action or a workflow fetched from another repository, or in what an outside service that reports the check does.
  to: A branch can change what the named check runs. The inspection's prompt names each path the branch changed under `.github/workflows/` and `.github/actions/`, and asks the inspector whether the check still runs the `Broad gate` command. It names no such change elsewhere: in a script or a package's command that a workflow calls, in an action or a workflow fetched from another repository, or in what an outside service that reports the check does.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: check: apps/desktop/test/test-runner.test.ts apps/desktop/test/pr-check-test-runner.test.ts apps/desktop/test/test-runner-check.test.ts apps/desktop/test/test-runner-merge.test.ts apps/desktop/test/test-runner-press.test.ts apps/desktop/test/pull-request-sections.test.ts apps/desktop/test/inspection-sheet.test.ts
  to: check: apps/desktop/test/test-runner.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/role-bundle-test-runner.test.ts apps/desktop/test/pr-check-test-runner.test.ts apps/desktop/test/test-runner-check.test.ts apps/desktop/test/test-runner-merge.test.ts apps/desktop/test/test-runner-press.test.ts apps/desktop/test/pull-request-sections.test.ts apps/desktop/test/inspection-sheet.test.ts
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: Where the newest run of a check of the inspector module wrote text above its block in `trail/gate.md`, a case the gate passed over, an earlier run that failed under load or the processes a run left once its command had ended, the prompt names the inspector's rule for it, and a note naming a file whose cases' code the diff changed is a `withheld` reason.
  to: Where the newest run of a check of the inspector module wrote text above its block in `trail/gate.md`, a case the gate passed over, an earlier run that failed under load or the processes a run left once its command had ended, the prompt names the inspector's rule for it, and a note naming a file whose cases' code the diff changed is a `withheld` reason. A run of the broad gate that the record holds while the base names a check in `Test runner` is read for no such text.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: The second is a defect of the tree: a close whose fix the tree does not hold or that the inspector does not confirm, a removal that still stands, a sentence the change ships that the code contradicts, a case a record claims that is absent or cannot fail, or a commit no round read that does not hold.
  to: The second is a defect of the tree: a close whose fix the tree does not hold or that the inspector does not confirm, a removal that still stands, a sentence the change ships that the code contradicts, a case a record claims that is absent or cannot fail, or a commit no round read that does not hold. So is a change after which the check the base names in `Test runner` no longer runs the `Broad gate` command, where the issue does not ask for it.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: A closed row holds what its `closure:` shows of that item, whichever opening it has, and an open row holds it under each of the four openings but `the broad gate`, since the gate has passed before the inspector starts.
  to: A closed row holds what its `closure:` shows of that item, whichever opening it has, and an open row holds it under each of the four openings but `the broad gate`, since the gate has passed before the inspector starts. Where the base names a check in `Test runner`, that check answers a row under `the broad gate` on the pull request's head, after the inspection, so the row holds the item where a run of the `Broad gate` command shows it.
- change
  file: docs/aicd.md
  section: A workflow as data
  from: - **An inspector module** is one JSON file that names the checks Owlery runs before the inspection, the inspector's own stage, and the template of the record the inspector answers with.
  to: - **An inspector module** is one JSON file that names the checks Owlery runs before the inspection, the broad gate only where the work item's base names no check in `Test runner`, the inspector's own stage, and the template of the record the inspector answers with.
- change
  file: docs/aicd.md
  section: A workflow as data
  from: `inspection-alone` holds `frame`, `build` and `judgment`, run as the framer, the crafter and the orchestrator: after the build it runs the broad gate and the inspection, as the route *the inspection alone* runs them under the Owl Chain, and no review round, fix pass or judgment of convergence.
  to: `inspection-alone` holds `frame`, `build` and `judgment`, run as the framer, the crafter and the orchestrator: after the build it runs the inspection, with the broad gate before it where the work item's base names no check in `Test runner`, as the route *the inspection alone* runs them under the Owl Chain, and no review round, fix pass or judgment of convergence.
- change
  file: docs/aicd.md
  section: A workflow as data
  from: The inspection is owed only where every check of the module holds at the head.
  to: The inspection is owed only where every check of the module holds at the head. Where the work item's base names a check in `Test runner`, the broad gate is none of the checks the step runs or the inspection waits for, and the module's other checks are ([The inspection and its check](#the-inspection-and-its-check)).
- change
  file: docs/aicd.md
  section: A workflow as data
  from: Where the inspected commit and the commit it last shared with the work item's base hold different values of a check's command, its `Broad gate` or its entry of `Heavy commands`, or of its entry of `Check inputs`, the prompt names the check, the key and both values.
  to: Where the inspected commit and the commit it last shared with the work item's base hold different values of a check's command, its `Broad gate` or its entry of `Heavy commands`, or of its entry of `Check inputs`, the prompt names the check, the key and both values. It names a change of `Test runner` between the same two commits with both values too, whether or not the base names a check. Where the base names one, the prompt says so in the place of the broad gate's record, and names the changed paths [The inspection and its check](#the-inspection-and-its-check) gives.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: **The declared checks hold at the inspected commit.** The Owl Chain's inspector module names the repository's `Broad gate` command as its one check, and a repository's own module may name more. Owlery's code runs each, and each passed run stands in `trail/gate.md`.
  to: **The declared checks hold at the inspected commit, but the broad gate where the work item's base names a check in `Test runner`, whose pass at the pull request's head holds each merge Owlery makes at a cleared head.** The Owl Chain's inspector module names the repository's `Broad gate` command as its one check, and a repository's own module may name more. Owlery's code runs each, but the broad gate under such a name, and each passed run stands in `trail/gate.md`.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: It is cleared at a branch's head only where nothing but the closing records changed after that commit, a merge of the base whose resolution git made aside, and it lapses otherwise.
  to: It is cleared at a branch's head only where nothing but the closing records changed after that commit, a merge of the base whose resolution git made aside, and it lapses otherwise. Such a merge lapses it too where it brings the name of a check in `Test runner` to a branch that changes a workflow or an action.
- change
  file: docs/aicd.md
  section: What is the Owl Chain's alone
  from: So what an inspection of the Owl Chain guarantees, that the broad gate passed on a commit whose tree, at the gate's input, is the inspected commit's, an inspection under any inspector module guarantees too ([docs/product.md](product.md#what-an-inspection-guarantees-and-what-it-doesnt)).
  to: So what an inspection of the Owl Chain guarantees, that the broad gate passed on a commit whose tree, at the gate's input, is the inspected commit's, an inspection under any inspector module guarantees too, and only where the work item's base names no check in `Test runner`. Where it names one, no inspection guarantees anything of the broad gate, and each merge Owlery makes at a cleared head waits for that check's pass at the pull request's head ([docs/product.md](product.md#what-an-inspection-guarantees-and-what-it-doesnt)).
- change
  file: docs/architecture.ko.md
  section: 결론
  from: 그 세션은 자기가 만든 브랜치를 리뷰 회차, 전체 검사, 검수자까지 가져갑니다([세션마다 싣는 것](#세션마다-싣는-것)).
  to: 그 세션은 자기가 만든 브랜치를 리뷰 회차, 전체 검사(작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝히지 않았을 때), 검수자까지 가져갑니다([세션마다 싣는 것](#세션마다-싣는-것)).
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 그 파일은 데몬이 역할 세션 밖에서 돌리는 전체 검사에서 돕니다.
  to: 그 파일은 역할 세션 밖에서 도는 전체 검사에서 돕니다. 데몬이 직접 돌리거나, 작업의 기준이 `Test runner`에 밝힌 GitHub 검사가 돌립니다.
- change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: 데몬의 코드와 PR의 검사가 맡고, 어느 에이전트가 만든 작업에도 똑같이 적용합니다 |
  to: 데몬의 코드와 PR의 검사가 맡고, 어느 에이전트가 만든 작업에도 똑같이 적용합니다. 저장소가 테스트 전체를 돌리는 검사를 밝혔으면 셋째는 검수가 아니라 Owlery가 합격한 head에서 하는 머지에서 지킵니다([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)) |
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 기준이 `Test runner`에 검사를 밝히면 PR 검사의 전체 검사 부분은 실행을 읽지 않고([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)), 데몬의 전체 검사 단계는 그대로 읽습니다. 그래서 베이스 머지처럼 가장 새 실행을 head 뒤에 남기는 변경 뒤에는, 전체 검사가 다시 돌 때까지 PR 검사는 통과하고 데몬은 검수가 효력을 잃었다고 읽습니다.
  to: 기준이 `Test runner`에 검사를 밝히면 PR 검사의 전체 검사 부분도 데몬도 전체 검사의 실행을 읽지 않습니다([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)). 그래서 검수를 그대로 두는 베이스 머지는 기기에서 돌 실행을 빚지지 않고, 밝혀진 검사가 머지한 head에서 돕니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/daemon-reads-records-pane.test.ts apps/desktop/test/inspection-apart.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/daemon-reads-records-pane.test.ts apps/desktop/test/inspection-apart.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 검사의 inspection 부분과 데몬은 검수 뒤의 베이스 머지를 한 규칙, [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 적은 규칙으로 읽습니다.
  to: 검사의 inspection 부분과 데몬은 검수 뒤의 베이스 머지를 한 규칙, [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 적은 규칙으로 읽습니다. 다만 그런 머지가 `Test runner`로 가져오는 검사의 이름은 예외입니다. 그 이름은 데몬에서 검수의 효력을 잃게 할 수 있고, 검사는 그것을 읽지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: | frame → craft → 리뷰 회차 → 전체 검사(gate) → 검수 → PR 본문 → PR → CI 기다리기 | 작업마다 어느 경로로 갈지(routing).
  to: | frame → craft → 리뷰 회차 → 전체 검사(gate, 작업의 기준이 그것을 돌리는 검사를 밝히지 않았을 때) → 검수 → PR 본문 → PR → CI 기다리기 | 작업마다 어느 경로로 갈지(routing).
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `gate`는 저장소의 전체 검사를 직접 돌리고 종료 코드를 읽습니다.
  to: `gate`는 `owed`가 밝힌 검사, 곧 저장소의 전체 검사나 검수자 모듈의 다른 검사를 직접 돌리고 종료 코드를 읽습니다. 칸의 기준이 `Test runner`에 검사를 밝혔으면 `owed`는 전체 검사의 단계를 출력하지 않고, `gate`는 전체 검사를 돌리지 않고 거절합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/chain.test.ts
  to: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: **리뷰 회차가 끝나면 데몬은 브랜치의 head 커밋에서 전체 검사의 실행이 성립하지 않을 때만 저장소의 전체 검사를 돌리고, 마감 기록만 뒤따르는 가장 새 커밋, 곧 전체 검사의 가장 새 실행이 성립하는 커밋에 대한 판정을 검수자에게 묻습니다.** closing memo에 검수가 통과시킬 수 없는 열린 행이 있으면 다음 규칙이 말하는 대로 둘 다 시작하지 않습니다.
  to: **리뷰 회차가 끝나면 데몬은 브랜치의 head 커밋에서 전체 검사의 실행이 성립하지 않을 때만 저장소의 전체 검사를 돌리고, 마감 기록만 뒤따르는 가장 새 커밋, 곧 전체 검사의 가장 새 실행이 성립하는 커밋에 대한 판정을 검수자에게 묻습니다. 작업의 기준이 `Test runner`에 검사를 밝혔으면 전체 검사를 돌리지 않고 그 실행 없이 판정을 묻습니다.** closing memo에 검수가 통과시킬 수 없는 열린 행이 있으면 다음 규칙이 말하는 대로 둘 다 시작하지 않습니다. 그렇게 검사가 밝혀졌을 때 검수의 프롬프트는 기기에서 돌아야 하는 전체 검사의 실행이 없고 밝혀진 검사가 PR의 head에서 테스트 전체를 책임진다고 말하며([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)), 이 규칙이 전체 검사의 실행을 두고 하는 말은 모듈의 다른 검사에만 성립합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/daemon-gate.test.ts apps/desktop/test/gate-stage.test.ts apps/desktop/test/gate-folder.test.ts apps/desktop/test/gate-folders-left.test.ts apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/gate-leftovers.test.ts apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/daemon-gate.test.ts apps/desktop/test/gate-stage.test.ts apps/desktop/test/gate-folder.test.ts apps/desktop/test/gate-folders-left.test.ts apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/gate-leftovers.test.ts apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: **전체 검사와 검수 앞에서 데몬과 체인 명령은 closing memo의 열린 행 가운데 여는 말이 없는 행, 가리키는 곳이 실제로 없는 행, 검수 전에 닫혔어야 하는 행을 하나하나 밝히고, 둘 다 시작하지 않습니다.** 검수자는 그런 행이 있으면 판정을 보류하는데, 그 행은 전체 검사와 검수자의 세션을 쓰기 전에 밝힐 수 있었습니다.
  to: **전체 검사와 검수 앞에서 데몬과 체인 명령은 closing memo의 열린 행 가운데 여는 말이 없는 행, 가리키는 곳이 실제로 없는 행, 검수 전에 닫혔어야 하는 행을 하나하나 밝히고, 둘 다 시작하지 않습니다.** 검수자는 여는 말이 없는 행이나 검수 전에 닫혔어야 하는 행이 있으면 `withheld`를 냅니다. 열린 행이 가리키는 곳이 실제로 있는지는 확인하지 않습니다. 그런 행은 모두 전체 검사와 검수자의 세션을 쓰기 전에 밝힐 수 있습니다. 작업의 기준이 `Test runner`에 검사를 밝혔으면 memo가 멈추는 것은 검수와 모듈의 다른 검사뿐입니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 뒤에는 고친 것이나 거절한 것을 읽을 회차가 없기 때문이며, 체인은 전체 검사로 갑니다.
  to: 그 뒤에는 고친 것이나 거절한 것을 읽을 회차가 없기 때문이며, 체인은 기기에서 돌아야 하는 검사와 검수로 갑니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 머지가 전체 검사의 입력에 든 경로를 가져왔으면 전체 검사를 돌리고, 해결을 git이 만든 머지이므로 리뷰 회차와 검수는 돌리지 않으며([docs/aicd.ko.md *Owlery가 읽는 세 상태*](aicd.ko.md#owlery가-읽는-세-상태)), PR 단계가 머지된 head를 push합니다.
  to: 머지가 전체 검사의 입력에 든 경로를 가져왔고 기준이 전체 검사를 돌리는 검사를 밝히지 않았으면 전체 검사를 돌리고, 해결을 git이 만든 머지이므로 리뷰 회차는 돌리지 않고, 검수는 머지가 그 효력을 잃게 했을 때만 다시 돌리며([docs/aicd.ko.md *Owlery가 읽는 세 상태*](aicd.ko.md#owlery가-읽는-세-상태)), PR 단계가 머지된 head를 push합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 프롬프트에 해결이 담기고 머지 기록이 적힌 검증 회차, 전체 검사, 검수, 그리고 head를 push하는 PR 단계입니다.
  to: 프롬프트에 해결이 담기고 머지 기록이 적힌 검증 회차, 기기에서 돌아야 할 때의 전체 검사, 검수, 그리고 head를 push하는 PR 단계입니다.
- change
  file: docs/architecture.md
  section: Conclusions
  from: A Claude Code pane of a repository on the Owl Chain, which is Owlery's default AICD workflow, also carries Owlery's role bundle for that session, and its session takes the branch it built through the review rounds, the broad gate and the inspector ([What each session loads](#what-each-session-loads)).
  to: A Claude Code pane of a repository on the Owl Chain, which is Owlery's default AICD workflow, also carries Owlery's role bundle for that session, and its session takes the branch it built through the review rounds, the broad gate unless a check on GitHub that the base names runs it, and the inspector ([What each session loads](#what-each-session-loads)).
- change
  file: docs/architecture.md
  section: Agent adapters
  from: A crafter names each such file in `gaps.md` *Not verified* with the broad gate as who answers it, and the broad gate, which the daemon runs outside any role session, runs it.
  to: A crafter names each such file in `gaps.md` *Not verified* with the broad gate as who answers it, and the broad gate runs it outside any role session: the daemon's own run, or the check on GitHub that the work item's base names in `Test runner`.
- change
  file: docs/architecture.md
  section: Where Owlery started
  from: The daemon's code and the PR check enforce them, and they apply equally to work built by any agent |
  to: The daemon's code and the PR check enforce them, and they apply equally to work built by any agent. Where a repository names the check that runs its suite, the third holds at each merge Owlery makes at a cleared head in place of the inspection ([docs/aicd.md *The inspection and its check*](aicd.md#the-inspection-and-its-check)) |
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: Where the base names a check in `Test runner`, the check's broad gate arm reads no run ([docs/aicd.md *The inspection and its check*](aicd.md#the-inspection-and-its-check)) while the daemon's gate still does, so after a change that leaves the newest run behind the head, such as a merge of the base, the check passes and the daemon reads the inspection as lapsed until the gate runs again.
  to: Where the base names a check in `Test runner`, neither the check's broad gate arm nor the daemon reads a run of the broad gate ([docs/aicd.md *The inspection and its check*](aicd.md#the-inspection-and-its-check)), so a merge of the base that keeps the inspection owes no run on the machine, and the named check runs on the merged head.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/daemon-reads-records-pane.test.ts apps/desktop/test/inspection-apart.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/daemon-reads-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/daemon-reads-records-pane.test.ts apps/desktop/test/inspection-apart.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The check's inspection arm and the daemon read a merge of the base after the inspection by one rule, the one [The three states, as Owlery reads them](aicd.md#the-three-states-as-owlery-reads-them) states.
  to: The check's inspection arm and the daemon read a merge of the base after the inspection by one rule, the one [The three states, as Owlery reads them](aicd.md#the-three-states-as-owlery-reads-them) states, but for the name of a check that such a merge brings in `Test runner`: it can lapse the inspection in the daemon, and the check does not read it.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: | frame → craft → review rounds → broad gate (gate) → inspection → the pull request's body → PR → waiting on CI | Which path each work item takes (routing), where the person leaves it to the orchestrator: one of the routes the work item's skeleton holds ([A work item's route](aicd.md#a-work-items-route)) |
  to: | frame → craft → review rounds → broad gate (gate), where the work item's base names no check that runs it → inspection → the pull request's body → PR → waiting on CI | Which path each work item takes (routing), where the person leaves it to the orchestrator: one of the routes the work item's skeleton holds ([A work item's route](aicd.md#a-work-items-route)) |
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: `gate` runs the repository's broad gate itself and reads its exit.
  to: `gate` runs the check `owed` names itself, the repository's broad gate or another check of the inspector module, and reads its exit. Where the pane's base names a check in `Test runner`, `owed` prints no step for the broad gate and `gate` refuses to run it.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/chain.test.ts
  to: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: **After the rounds settle, the daemon runs the repository's broad gate on the branch's head commit where no run of it holds there, and asks an inspector for a verdict on the newest commit that only the closing records follow, at which the gate's newest run holds.** Neither starts over an open row of the closing memo that the inspection cannot clear, as the next rule states.
  to: **After the rounds settle, the daemon runs the repository's broad gate on the branch's head commit where no run of it holds there, and asks an inspector for a verdict on the newest commit that only the closing records follow, at which the gate's newest run holds; where the work item's base names a check in `Test runner`, it runs no broad gate and asks for the verdict without one.** Neither starts over an open row of the closing memo that the inspection cannot clear, as the next rule states. Under such a name the inspection's prompt says that no run of the broad gate is owed on the machine and that the named check answers for the suite on the pull request's head ([docs/aicd.md *The inspection and its check*](aicd.md#the-inspection-and-its-check)), and what this rule says of a run of the gate holds for the module's other checks alone.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/daemon-gate.test.ts apps/desktop/test/gate-stage.test.ts apps/desktop/test/gate-folder.test.ts apps/desktop/test/gate-folders-left.test.ts apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/gate-leftovers.test.ts apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-test-runner.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/daemon-gate.test.ts apps/desktop/test/gate-stage.test.ts apps/desktop/test/gate-folder.test.ts apps/desktop/test/gate-folders-left.test.ts apps/desktop/test/chain-command-signals.test.ts apps/desktop/test/chain-command-gate-folders.test.ts apps/desktop/test/gate-leftovers.test.ts apps/desktop/test/chain-gate-leftovers.test.ts apps/desktop/test/chain-command-gate-leftovers.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: **Before the broad gate and the inspection, the daemon and the chain command name each open row of the closing memo that holds no opening, whose coordinate does not resolve or that was due before the inspection, and start neither.** An inspector withholds its verdict over such a row, and the row could have been named before the gate and the inspector's session were spent.
  to: **Before the broad gate and the inspection, the daemon and the chain command name each open row of the closing memo that holds no opening, whose coordinate does not resolve or that was due before the inspection, and start neither.** An inspector withholds its verdict over a row that holds no opening or that was due before the inspection, and it asks of no open row whether its coordinate resolves. Each such row can be named before the gate and the inspector's session are spent. Where the work item's base names a check in `Test runner`, the inspection alone is what a memo stops, beside the module's other checks.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A round after the ceiling that leaves a finding open is settled with `defer` alone, beside the `follow-up` of each `should`, since no round after it reads a fix or a rejection, and the chain goes on to the broad gate, unless the resolution of a merge of the base owes a verifying round, which counts toward the ceiling.
  to: A round after the ceiling that leaves a finding open is settled with `defer` alone, beside the `follow-up` of each `should`, since no round after it reads a fix or a rejection, and the chain goes on to each check owed on the machine and the inspection, unless the resolution of a merge of the base owes a verifying round, which counts toward the ceiling.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where it does, the work item's chain starts and merges that commit into the branch in one commit of its own, as it merges the base before a build, and then runs what the records owe at the merged head: the broad gate where the merge brought a path of its input, no round and no inspection, since git made the resolution ([docs/aicd.md *The three states, as Owlery reads them*](aicd.md#the-three-states-as-owlery-reads-them)), and the pull request stage, which pushes the merged head.
  to: Where it does, the work item's chain starts and merges that commit into the branch in one commit of its own, as it merges the base before a build, and then runs what the records owe at the merged head: the broad gate where the merge brought a path of its input and the base names no check that runs it, no round, since git made the resolution, no inspection unless the merge lapsed it ([docs/aicd.md *The three states, as Owlery reads them*](aicd.md#the-three-states-as-owlery-reads-them)), and the pull request stage, which pushes the merged head.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The order then owes what it owes after any merge a party resolved ([docs/aicd.md *The three states, as Owlery reads them*](aicd.md#the-three-states-as-owlery-reads-them)): a verifying round, whose prompt holds the resolution and names the merge record, then the gate, the inspection and the pull request stage, which pushes the head.
  to: The order then owes what it owes after any merge a party resolved ([docs/aicd.md *The three states, as Owlery reads them*](aicd.md#the-three-states-as-owlery-reads-them)): a verifying round, whose prompt holds the resolution and names the merge record, then the gate where one is owed on the machine, the inspection and the pull request stage, which pushes the head.
- change
  file: docs/product.ko.md
  section: 무엇을 약속하는가
  from: 그 뒤로 설계, 구현, 리뷰 회차, 전체 검사, 독립 판정이 사람 없이 이어집니다.
  to: 그 뒤로 설계, 구현, 리뷰 회차, 전체 검사, 독립 판정이 사람 없이 이어집니다. 저장소가 전체 검사를 돌리는 GitHub 검사를 밝혔으면, 전체 검사는 판정 뒤에 그 검사가 PR에서 돌립니다.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 해결을 git이 만든 베이스 머지는 예외로, 검수를 그대로 두고 전체 검사는 [Owlery가 AICD를 돌리는 방식](aicd.ko.md#owlery가-aicd를-돌리는-방식)이 말하는 대로 다시 받습니다.
  to: 해결을 git이 만든 베이스 머지는 예외로, [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 밝히는 한 경우 말고는 검수를 그대로 두고, 전체 검사는 [Owlery가 AICD를 돌리는 방식](aicd.ko.md#owlery가-aicd를-돌리는-방식)이 다시 받는다고 말하는 때에만 다시 받습니다.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: - **Claude Code 칸에서 일하면, 그 세션이 Owl Chain을 돌립니다.** Owl Chain을 쓰는 저장소에서는 칸의 세션이 자기가 만든 브랜치를 PR이 열리기 전에 리뷰 회차, 저장소의 전체 검사, 검수자까지 가져갑니다.
  to: - **Claude Code 칸에서 일하면, 그 세션이 Owl Chain을 돌립니다.** Owl Chain을 쓰는 저장소에서는 칸의 세션이 자기가 만든 브랜치를 PR이 열리기 전에 리뷰 회차, 저장소의 전체 검사, 검수자까지 가져갑니다. 칸의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 세션은 회차에서 바로 검수자로 가고, 그 검사는 PR이 열린 뒤에 돕니다.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 패스, 고친 것을 읽는 리뷰 한 회차, 넓은 게이트, inspector, 그리고 새 head를 PR에 push하는 것입니다.
  to: 패스, 고친 것을 읽는 리뷰 한 회차, 전체 검사, 검수자, 그리고 새 head를 PR에 push하는 것입니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면, 기기에서 도는 전체 검사 대신 그 검사가 push한 head에서 돕니다.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 두 길 모두 끝은 같은 검수이고, 검수 뒤에 커밋이 들어오면 효력을 잃습니다. 해결을 git이 만든 베이스 머지는 예외입니다.
  to: 두 길 모두 끝은 같은 검수이고, 검수 뒤에 커밋이 들어오면 효력을 잃습니다. [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 검수를 그대로 둔다고 말하는 베이스 머지는 예외입니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: Owl Chain의 검수자는 리뷰 회차가 끝나고 전체 검사가 통과한 뒤에 일합니다.
  to: Owl Chain의 검수자는 리뷰 회차가 끝나고 전체 검사가 통과한 뒤에 일합니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 검수자는 회차가 끝나면 바로 일하고, Owlery는 PR의 head에서 그 검사가 통과한 뒤에만 합격한 head에서 머지합니다([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)).
- change
  file: docs/product.ko.md
  section: 검수
  from: | gate | 전체 검사가 통과한 커밋 |
  to: | gate | 전체 검사가 기기에서 통과한 커밋. 기록에 그런 실행이 있을 때만 |
    | test runner | PR의 head에서 전체 검사를 돌리는 GitHub 검사. 작업의 기준이 밝혔을 때만. 앱이 기준에서 읽으며 어느 기록에도 없음 |
- change
  file: docs/product.ko.md
  section: 검수
  from: 베이스를 머지한 커밋은 [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, 전체 검사는 [Owlery가 AICD를 돌리는 방식](aicd.ko.md#owlery가-aicd를-돌리는-방식)의 머지 행이 말하는 대로 다시 받습니다.
  to: 베이스를 머지한 커밋은 [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, 전체 검사는 [Owlery가 AICD를 돌리는 방식](aicd.ko.md#owlery가-aicd를-돌리는-방식)의 머지 행이 다시 받는다고 말하는 때에만 다시 받습니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 곧 마지막 회차 뒤의 커밋을 놓고 리뷰 한 회차, 새 head에서 전체 검사, 그리고 검수자이고, 단계마다 프롬프트는 효력을 잃은 검수와 그 효력을 잃게 한 커밋을 밝힙니다.
  to: 곧 마지막 회차 뒤의 커밋을 놓고 리뷰 한 회차, 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝히지 않았으면 새 head에서 전체 검사, 그리고 검수자이고, 단계마다 프롬프트는 효력을 잃은 검수와 그 효력을 잃게 한 커밋을 밝힙니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: Owlery가 합격시킨 검수 뒤에 들어온 것에 대해서는 앱과 검사가 같은 답을 내도록 맞춰져 있습니다.
  to: Owlery가 합격시킨 검수 뒤에 들어온 것에 대해서는 앱과 검사가 같은 답을 내도록 맞춰져 있습니다. 다만 베이스 머지가 가져온 검사의 이름은 검사가 읽지 않습니다.
- change
  file: docs/product.ko.md
  section: 검수는 제품의 것이고, 어디서든 같은 모양으로 나옵니다
  from: | 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 통과한 커밋과 그 실행이 판정한 커밋에서도 성립하는지, 리뷰 회차 수, 판정.
  to: | 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 통과한 커밋과 그 실행이 판정한 커밋에서도 성립하는지(기록에 그런 실행이 있을 때), 리뷰 회차 수, 판정.
- change
  file: docs/product.ko.md
  section: 검수는 제품의 것이고, 어디서든 같은 모양으로 나옵니다
  from: 모두 같은 기록을 읽음 |
  to: 모두 같은 기록을 읽음. 검수 시트와 PR 본문은 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 그 이름도 댐 |
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 검수는 저장소에 정해 둔 전체 검사 명령을 그 커밋에서 다시 돌린 결과에만 기댑니다.
  to: 테스트 결과 가운데 검수가 기대는 것은 저장소에 정해 둔 전체 검사 명령을 Owlery의 코드가 돌린 결과뿐입니다. 작업의 기준이 그 명령을 돌리는 GitHub 검사를 밝혔으면 검수는 어떤 테스트 결과에도 기대지 않고, Owlery가 합격한 head에서 하는 머지가 그 검사의 통과에 기댑니다.
- change
  file: docs/product.ko.md
  section: 검수가 보장하는 것과 보장하지 않는 것
  from: - **어느 검수자 모듈 아래의 검수든 보장하는 것:** 저장소가 전체 검사의 입력으로 밝힌 경로에서 트리가 검수한 커밋과 같은 커밋에서 전체 검사가 통과했다는 것, 그리고 작업을 하나도 만들지 않은 검수자가 이슈와 트리를 대조했다는 것.
  to: - **어느 검수자 모듈 아래의 검수든 보장하는 것:** 작업을 하나도 만들지 않은 검수자가 이슈와 트리를 대조했다는 것. 그리고 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝히지 않았으면, 저장소가 전체 검사의 입력으로 밝힌 경로에서 트리가 검수한 커밋과 같은 커밋에서 전체 검사가 통과했다는 것.
- change
  file: docs/product.ko.md
  section: 검수가 보장하는 것과 보장하지 않는 것
  from: 데몬은 그 검사를 모두 검수 앞에서 돌리고, 하나라도 실패하면 검수는 돌지 않으며, 검수는 어느 검사가 돌았는지 밝힙니다([docs/aicd.ko.md](aicd.ko.md#owl-chain에만-있는-것)).
  to: Owlery는 그 검사를 모두 검수 앞에서 돌리되, 전체 검사는 기준이 그런 검사를 밝히지 않았을 때만 돌립니다. 하나라도 실패하면 검수는 돌지 않으며, 검수는 어느 검사가 돌았는지 밝힙니다([docs/aicd.ko.md](aicd.ko.md#owl-chain에만-있는-것)).
- change
  file: docs/product.ko.md
  section: 검수가 보장하는 것과 보장하지 않는 것
  from: 검수자는 그런 기록에서 만난 문장을 검수한 커밋이 부정하면 적어 두기만 하고, 그것으로 `withheld`를 내지 않습니다.
  to: 검수자는 그런 기록에서 만난 문장을 검수한 커밋이 부정하면 적어 두기만 하고, 그것으로 `withheld`를 내지 않습니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 검수는 테스트 전체를 두고도 아무것도 보장하지 않습니다. 그것을 보장하는 것은 PR의 head에서 그 검사가 통과했다는 사실입니다. Owlery가 합격한 head에서 하는 머지는 모두 그 통과를 기다리고, GitHub 페이지에서 하는 머지는 기준의 규칙이 그 검사를 요구할 때만 기다립니다.
- change
  file: docs/product.md
  section: What we promise
  from: Design, implementation, review rounds, the broad gate and the independent verdict then run without the person.
  to: Design, implementation, review rounds, the broad gate and the independent verdict then run without the person. Where the repository names the check on GitHub that runs its broad gate, that check runs it on the pull request after the verdict.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Wherever the work happens, a commit that lands after the inspection lapses it, but for a merge of the base whose resolution git made, which keeps it and owes the broad gate as [How Owlery runs AICD](aicd.md#how-owlery-runs-aicd) says.
  to: Wherever the work happens, a commit that lands after the inspection lapses it, but for a merge of the base whose resolution git made, which keeps it outside the one case [The three states, as Owlery reads them](aicd.md#the-three-states-as-owlery-reads-them) names, and owes the broad gate where [How Owlery runs AICD](aicd.md#how-owlery-runs-aicd) says it does.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: - **Work in a Claude Code pane, and its session runs the Owl Chain.** In a repository on the Owl Chain the pane's session takes the branch it built through the review rounds, the repository's broad gate and the inspector, before the pull request opens.
  to: - **Work in a Claude Code pane, and its session runs the Owl Chain.** In a repository on the Owl Chain the pane's session takes the branch it built through the review rounds, the repository's broad gate and the inspector, before the pull request opens. Where the pane's base names the check on GitHub that runs the broad gate, the session goes from the rounds to the inspector, and that check runs once the pull request is open.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Where Owlery's chain runs the work item, the hand runs the way back to its end: the pass, one review round over the fix, the broad gate, the inspector, and the push of the new head to the pull request.
  to: Where Owlery's chain runs the work item, the hand runs the way back to its end: the pass, one review round over the fix, the broad gate, the inspector, and the push of the new head to the pull request. Where the work item's base names the check on GitHub that runs the broad gate, that check runs on the pushed head in place of the gate on the machine.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Both paths end in the same inspection, and a commit that lands after the inspection lapses it, but for a merge of the base whose resolution git made.
  to: Both paths end in the same inspection, and a commit that lands after the inspection lapses it, but for a merge of the base that [The three states, as Owlery reads them](aicd.md#the-three-states-as-owlery-reads-them) has keep it.
- change
  file: docs/product.md
  section: The inspection
  from: The Owl Chain's inspector works after the review rounds end and the broad gate passes.
  to: The Owl Chain's inspector works after the review rounds end and the broad gate passes. Where the work item's base names the check on GitHub that runs the broad gate, the inspector works once the rounds end, and Owlery merges at a cleared head only after that check passed on the pull request's head ([docs/aicd.md *The inspection and its check*](aicd.md#the-inspection-and-its-check)).
- change
  file: docs/product.md
  section: The inspection
  from: | gate | The commit on which the broad gate passed |
  to: | gate | The commit on which the broad gate passed on the machine, where the records hold such a run |
    | test runner | The check on GitHub that runs the broad gate on the pull request's head, where the work item's base names one. The app reads it at the base, and no record holds it |
- change
  file: docs/product.md
  section: The inspection
  from: A merge of the base keeps it or lapses it as [The three states, as Owlery reads them](aicd.md#the-three-states-as-owlery-reads-them) says, and owes the broad gate as the row of a merge in [How Owlery runs AICD](aicd.md#how-owlery-runs-aicd) says.
  to: A merge of the base keeps it or lapses it as [The three states, as Owlery reads them](aicd.md#the-three-states-as-owlery-reads-them) says, and owes the broad gate where the row of a merge in [How Owlery runs AICD](aicd.md#how-owlery-runs-aicd) says it does.
- change
  file: docs/product.md
  section: The inspection
  from: A press starts the daemon's chain on the work item, and the chain of the pane's session owes the same steps from the same records: one review round over the commits after the last round, the broad gate on the new head, and the inspector, each prompt naming the inspection that lapsed and the commits that lapsed it.
  to: A press starts the daemon's chain on the work item, and the chain of the pane's session owes the same steps from the same records: one review round over the commits after the last round, the broad gate on the new head where the work item's base names no check on GitHub that runs it, and the inspector, each prompt naming the inspection that lapsed and the commits that lapsed it.
- change
  file: docs/product.md
  section: The inspection
  from: The app and the check are held to one answer for what lands after an inspection Owlery cleared.
  to: The app and the check are held to one answer for what lands after an inspection Owlery cleared, but for the name of a check that a merge of the base brings, which the check does not read.
- change
  file: docs/product.md
  section: The inspection belongs to the product and looks the same everywhere
  from: | Inspection record | Which commit was judged against which base, the commit the broad gate passed on and whether its run holds at the judged commit, the number of review rounds and the verdict.
  to: | Inspection record | Which commit was judged against which base, the commit the broad gate passed on and whether its run holds at the judged commit, where the records hold such a run, the number of review rounds and the verdict.
- change
  file: docs/product.md
  section: The inspection belongs to the product and looks the same everywhere
  from: All of them read the same record |
  to: All of them read the same record. The sheet and the PR body also name the check on GitHub that runs the broad gate, where the work item's base names one |
- change
  file: docs/product.md
  section: File explorer and editor
  from: The inspection relies only on the result of rerunning, on that commit, the broad gate command set in the repository.
  to: Of the suite's results, the inspection relies only on a run of the broad gate command set in the repository that Owlery's code made, and where the work item's base names the check on GitHub that runs that command, on none, and Owlery's merge at a cleared head on that check's pass.
- change
  file: docs/product.md
  section: What an inspection guarantees and what it doesn't
  from: - **Guarantees, for an inspection under any inspector module:** that the broad gate passed on a commit whose tree, at the paths the repository names as the gate's input, is the inspected commit's, and that an inspector that built none of the work checked the tree against the issue.
  to: - **Guarantees, for an inspection under any inspector module:** that an inspector that built none of the work checked the tree against the issue, and, where the work item's base names no check on GitHub that runs the broad gate, that the broad gate passed on a commit whose tree, at the paths the repository names as the gate's input, is the inspected commit's.
- change
  file: docs/product.md
  section: What an inspection guarantees and what it doesn't
  from: The daemon runs each of them before the inspection, a failed one stops it, and the inspection says which checks ran ([docs/aicd.md](aicd.md#what-is-the-owl-chains-alone)).
  to: Owlery runs each of them before the inspection, the broad gate only where the base names no such check, and a failed one stops it. The inspection says which checks ran ([docs/aicd.md](aicd.md#what-is-the-owl-chains-alone)).
- change
  file: docs/product.md
  section: What an inspection guarantees and what it doesn't
  from: The inspector notes a sentence it met there that the inspected commit contradicts, and withholds on none.
  to: The inspector notes a sentence it met there that the inspected commit contradicts, and withholds on none. Where the work item's base names the check on GitHub that runs the broad gate, an inspection guarantees nothing of the suite either: that check's pass on the pull request's head does, which each merge Owlery makes at a cleared head waits for, and which a merge on GitHub's own page waits for only where the base's rules require it.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?" 그리고 호스팅 실행을 릴리스의 PR에만 두자는 제안에 "그렇게하자".
  to: "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?" 그리고 호스팅 실행을 릴리스의 PR에만 두자는 제안에 "그렇게하자". 그래서 이 저장소의 `agentory/config.json`은 `Test runner`에 아무 검사도 밝히지 않습니다([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)). 릴리스 브랜치로 향하는 PR의 어떤 검사도 테스트 묶음을 돌리지 않아 그것을 책임질 검사가 없고, 여기서는 Owlery의 체인이 전체 검사를 계속 기기에서 돌립니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: The owner set this on 2026-12-16: "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?", then, on keeping the hosted run for the release's pull request alone, "그렇게하자".
  to: The owner set this on 2026-12-16: "맥os가문제라면 어차피 브로드게이트로 로컬에서전체테스트하니까 리눅스 윈도우만 둘까?", then, on keeping the hosted run for the release's pull request alone, "그렇게하자". So this repository's `agentory/config.json` names no check in `Test runner` ([docs/aicd.md *The inspection and its check*](aicd.md#the-inspection-and-its-check)): no check of a pull request into a release branch runs the suite, so none could answer for it, and Owlery's chain keeps running the broad gate on the machine here.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The invariant row `No inspection without the broad run at the gate's input` | `apps/desktop/role-bundle/skills/core/SKILL.md`, *Judgment is not licence to skip a party* | The row `No merge without the broad gate` of the same table, which states both the local run before the inspection and the named check before the merge. The case of `apps/desktop/test/role-bundle-review.test.ts` that pins the old row pins the new one |

Framed 2026-12-22 by framer, before the build.
