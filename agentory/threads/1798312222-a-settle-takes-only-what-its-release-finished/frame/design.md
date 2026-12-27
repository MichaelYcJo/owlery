# Design: a settle takes only what its release finished

The tree as read at `060c452a2`.

## Scope

A settle reads a work item as its release's work where that release finished it, and a chain reads a round as its own where the part under review ran it. Three faults of today's tree break that, and each has its item.

In:

1. **A release's bound is read from what earlier releases shipped, and not from the tags its branch reaches (#1744).** H1 states the rule. It is a new subject in a module of its own, `apps/desktop/src/daemon/earlier-releases.ts`, and every reader of the settle takes the bound from it: the list Owlery's settle command prints, the close of a release and the settle's judgment. S1 to S6.
2. **A settle keeps the directory of a work item whose records name a part still to merge, and says what ends it (#2010).** H2 states how the records say it, and H3 the row that keeps the directory for a phase of the plan. Reading it from the plan and the closing memo is a new subject in a module of its own, `apps/desktop/src/daemon/plan-parts.ts`. The row stands beside the rows `apps/desktop/src/daemon/settle.ts` already gives a directory, so the window's "Settle the records…", the settle of a release that the daemon starts, the close and the settle command read it alike. S7 to S11.
3. **A work item merged in parts is judged by the release that finishes it, and not before.** H4 states which directories a release judges. Without this item, item 1 would hold a finished work item out of every judgment after its first part, because an earlier release's tag holds its directory. S12 to S14.
4. **The chain's ceilings count the part under review (#2010).** H5 states the count. The judgment of how far a part is from its ceilings is a new subject in a module of its own, `apps/desktop/src/daemon/chain/part-bounds.ts`; what the base holds of an earlier part's records is read in `apps/desktop/src/daemon/merged-rounds.ts`, which answers for that already. S15 to S20.
5. **A later part that no phase of the plan names is named in the closing memo before the first part merges (#2010).** H6 states the row, who writes it and when. The row's spelling joins the ones `apps/desktop/src/daemon/memo-openings.ts` holds, so every reader of a memo takes it from there. The parties that read whether it stands are the proofer and the inspector, so these texts of `apps/desktop/role-bundle/` change: *4. The closing memo — only what the diff cannot show* of `skills/implement/SKILL.md`, *Two stages, in order* of `skills/code-review/SKILL.md`, and *Order of work* of `agents/inspector.md`. S22 to S25.
6. The rules of *Rule changes* in both editions, and each row of *Statements of a rewritten fact* that reads `rewritten`.

Out:

- The act in the window that lets a kept directory go: #2023's. H3 is what this work leaves for it.
- AgenticSeal's own `settle`, which this repository's releases run (`docs/roadmap.md` *Releases and the tracker*). It takes as released what the default branch's tree holds, so it does not have #1744's fault. It has #2010's, and that is the plugin's to mend.
- The build of a later part's phases by the daemon's chain, and the changelog fragment of a work item in parts. Neither is what the issues ask, and the hand-back names both.
- The rules a first part changed reach the policy documents through a settler with the release that finishes the work item, and not before (`grounding.md` *Alternatives dropped* says why).

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "the earlier part's rounds count" (#2010) | A later part none of whose bases, the one round 1 names and the ones the work item stores, names a commit the repository holds | Every round of the record counts, as at the base | Without a base's commit nothing says which rounds merged; such a branch can open no pull request until a base reads | Nothing, once a base reads | deferred 2026-12-27, nothing owed: such a branch can open no pull request until a base reads, and the count is right again then |
| "the earlier part's rounds count" (#2010) | A later part whose round 1 names its base by a commit, as for a base's name with a `+` or a `#` | Every round of the record counts, as at the base | That commit is the one the first part started from, and it holds none of that part's records | Reading the earlier part's records at the stored base where round 1 names a commit | deferred 2026-12-27, #2055: there each reader takes the stored base where round 1 names a commit, and the later of the two merges has this count read that base too |

## User scenarios & acceptance *(mandatory)*

"The release" is the one whose branch is read, and "the commit" is the commit read. A row that names no reader holds for each reader of *Scope* item 1.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a second release on one branch | Given an integration branch whose first release merged into the default branch by a merge commit, was tagged there, and kept a directory; the branch never merged the default branch back. When the second release's tip is read, then the kept directory is none of its own: the judgment does not hand it to the settler, the close does not wait for it, and the settle command's list leaves it out. A directory the second release added is its own | A case of `apps/desktop/test/settle.test.ts` and one of `apps/desktop/test/release-settle-judgment-git.test.ts` on a repository git made; a case of `apps/desktop/test/daemon-release-settle-judgment.test.ts` that starts the daemon and reads the settler's prompt |
| S2 other merge methods | Given S1 with the first release squashed, or rebased, into the default branch. Then the reading is S1's | Cases as S1's first two |
| S3 the release's own tag | When the release's own tag is made by a merge commit that holds the commit, then a read of that commit answers as before the tag. A tag on the commit itself is an earlier release, as today, and leaves the release no directory | Cases of `settle.test.ts`; at the base: the case that opens "takes the previous release from the newest tag reachable from HEAD" passes and is kept |
| S4 a branch cut for one release | Given a branch cut from a tagged commit, with or without a later tag on the default branch, one whose tree no longer holds a directory the branch still holds among them. Then the release's directories are those it has at the base | Cases of `settle.test.ts`; at the base: the same directories (`grounding.md` *Facts*) |
| S5 no earlier release | Given no release tag, or none that shares a commit with the commit read. Then every directory is the release's, as today | At the base: the case that opens "reads every directory as the release's where no release tag is reachable" passes and is kept |
| S6 git refuses | Where git cannot list the tags, find a shared commit or read a tag's tree, the reader throws git's words, and the daemon starts no settle and keeps its hold, as today. No shared commit is no failure | At the base: the case of `apps/desktop/test/daemon-release-settle.test.ts` that ends "(A12)" passes and is kept; one more case for the read of the shared commit |
| S7 a part still to merge | Given a directory whose plan closes one phase and leaves another open, and that nothing else keeps. When the person opens "Settle the records…", or the daemon settles a release, then the directory stays, with one row of H3. The settle command names it too and exits 1. This holds whichever release is read, and on a checkout of any branch | Cases of `apps/desktop/test/settle-removal.test.ts` and `settle.test.ts`; a case of `daemon-release-settle.test.ts` on the daemon's settle commit |
| S8 the close does not wait | Given S7 on a release's tip. Then the close reads the directory as kept, as it reads one with an open question, and goes on to the release's pull request | A case of `daemon-release-settle.test.ts` |
| S9 the part ends | When every phase's `Status` cell closes its phase, by its commit, `deferred #<issue>` or `done` (H2), then H3's row is gone at the next read, and the directory goes unless another row keeps it. Until somebody closes the phase there, the row stays at each release | The same files as S7; at the base: a plan with every cell filled is removed, by the case S7 adds beside its own |
| S10 a plan that says nothing | A plan with no table under `## Phases`, with no `Phase` or no `Status` column, or whose `Status` cells are all empty, adds no row, and stops no read | Cases of a test file of the new module's |
| S11 a plan git cannot give | A `frame/plan.md` that is a link, or whose object git cannot read, keeps the directory with the reader's reason, as `decisions.md` and `gaps.md` do. Every other directory is read | A case of `settle-removal.test.ts` beside the ones on the two other files |
| S12 unfinished work is not judged | Given S7 or S22 on a release's tip. Then the settler is not handed the directory, and the commit of the judgment holds no change of its `gaps.md` | A case of `release-settle-judgment-git.test.ts` |
| S13 the finishing release judges it | Given a directory an earlier release shipped with a part still to merge (H2), or with another plan than the tip's, and that names none at the tip. Then the release's judgment holds it, and the close waits for its directory as for one the release added. It stands in the order of merges at the newest commit of the first-parent line that changed its directory. The settle command's list names its decisions again, beside those of the part's own release | Cases of `release-settle-judgment-git.test.ts` and `settle.test.ts` |
| S14 finished and kept | Given a directory an earlier release shipped with no part still to merge, kept for another row. Then no later release judges it, as S1, while its plan stands as it shipped. Where a later release opens it again with a phase added to its plan, the release that closes that phase judges it, as S13 | S1's cases |
| S15 a later part has its own rounds | Given a later part cut from the base after the earlier part's squash, whose records hold rounds 1 to 4, and the ceiling 6. When the part's own rounds 5 to 9 leave a `must` open, then none of them is at or past the ceiling: the daemon's chain settles none of them for the ceiling, and the chain command hands the fix pass. Round 10 is the part's ceiling, with every value offered, and round 11 is past it, with `defer` alone | A case of `apps/desktop/test/chain-settlement.test.ts` for the settlement; a case of a test file on the histories of `apps/desktop/test/merged-parts.ts` for `owed` and `fix-pass` |
| S16 the count is said as the records number it | The step `ceiling` that `owed` prints, the refusal of `fix-pass`, the settlement's prompt and a failed check's stop name the ceiling by the number of the round it falls on, 10 in S15, so the round and the ceiling they name are numbers of one record | The cases of S15; a case of `apps/desktop/test/chain-failed-gate.test.ts` |
| S17 an earlier part's settlement | A settlement that stands after a round of the earlier part makes no round of the later part settled | A case of `chain-settlement.test.ts` |
| S18 an earlier part's questions | The ceiling of rulings counts the `undecided` verdicts that the base's `inspection.md` does not hold | A case of `apps/desktop/test/chain-inspection.test.ts` |
| S19 a finding that came back | A chain of findings that runs from the earlier part into the later one keeps its count, so its third finding ends the rounds as today | At the base: the cases of `apps/desktop/test/chain-judgments.test.ts` on a chain's third finding pass and are kept |
| S20 a work item in one part | The count is every round, and each sentence is the one of the base | At the base: the cases that name the ceiling pass and are kept |
| S21 a client of an earlier build | It shows H3's row as any row with no line | No change of the protocol's fields; at the base: the case of `apps/desktop/test/view-settle.test.ts` on a row with no line |
| S22 a later part no phase names | Given a directory with no plan, or whose plan names no part, and whose closing memo holds one open row of H6 and nothing else that keeps it. When a settle is planned or made, by the window, the daemon or the settle command, then the directory stays, with the row's id, line, `item:` and `answerer:` as its reason, and the close goes on as in S8. Once the row is closed, the directory goes unless another row keeps it, and S13 holds. Until somebody closes it, the row stays at each release | Cases of `settle-removal.test.ts` and `release-settle-judgment-git.test.ts`, on that row alone; at the base: an open row keeps its directory whatever its opening, and the settler is handed the directory, which the second case shows red |
| S23 the row passes where the first part goes | An open row of H6 stops no stage's commit, no gate and no inspection. The inspector gives no reason for it, and it holds nothing of an item of the issue. A daemon of an earlier build names it as a row with no opening and stops before the gate, as it does for any opening it does not know; its directory stays | Cases of `apps/desktop/test/memo-openings.test.ts`, `memo-hold.test.ts` and `chain-memo.test.ts` of that folder |
| S24 the builder is told | The bundle's text on the closing memo says when the row is owed, who writes it, before what, and who closes it, as H6 states them | A case of `apps/desktop/test/role-bundle-frame.test.ts`, whose reading of the section lists each opening the code holds |
| S25 a part left unnamed is caught | Given a work item whose issue or person's answer leaves a part to a later pull request, and whose records name it in neither way of H2. Then the proofer's definition of a round has it write a finding, and the inspector's has it withhold on the memo, naming the part. The mend is one commit of the memo, which owes no round and no second gate, as today. A row of H6 whose part the head already holds is a finding of the round too. On a route with no round and no inspection the text of S24 alone tells the builder | Cases of `apps/desktop/test/role-bundle-review.test.ts` on the two texts |

## User flow

The work changes no flow a user follows: "Settle the records…" opens the same dialog with the same presses, and a directory with a part still to merge stands under its "Keeps" with its reason, as every kept directory does.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The earlier releases of a commit.** The tags read are those git's pattern `v[0-9]*` lists, without each tag whose commit has the commit read as an ancestor and is not that commit. They are the clone's tags, and before a release's close reads them it fetches each tag of that pattern on the remote whose name the clone does not hold, and moves none the clone holds. The shared commits are what `git merge-base --all` gives for the commit and those tags. An earlier release is a tag of them that holds a shared commit and that no other such tag reaches. An earlier release held a directory where the tree of a shared commit or of an earlier release's tag holds it under the records root's `threads/`. The name a reading gives as the previous release, its `since`, is the tag of the highest version among them, and null where none stands. The plans and the closing memos of those trees are read by phase 3. Where a person names a ref with `--since`, that ref's tree alone is read, as today | Phase 3; the readers of *Scope* item 1 |
| H2 | **A part still to merge.** The records of a work item, at the commit read or in the working tree the settle command reads, name one in two ways. The plan names one where the table under `## Phases` of `frame/plan.md` leaves a phase open and has at least one `Status` cell filled. A cell closes its phase where it holds a commit's id, with or without backticks, or `deferred #<issue>`, or opens with `done`; any other text, such as `in progress` or `deferred` with no issue's number, leaves the phase open. What reads as a commit's id is 7 to 64 digits and letters `a` to `f` that stand as a word of their own, neither a date in eight digits that opens with a year from 2000 to 2099 nor a piece of a name joined by a hyphen or an underscore. The closing memo names one where it reads as rows and one of them is an open row of H6 | Phase 3's readers, the proofer and the inspector, and #2023 |
| H3 | **The row that keeps the directory for the plan's sake**, one for the directory: a `SettleRow` of `apps/desktop/src/shared/protocol-settle.ts` with `line` null and with neither `decision` nor `posts`. Its `why` names each open phase by its number and `frame/plan.md`, says that a part of the work item is still to merge, and says that the directory goes once each open phase's `Status` cell names its commit or `deferred #<issue>`. No press ends it: the records alone do. A part the closing memo names adds no such row, since the open row keeps the directory in its own words, as every open row of a memo does | The person, in the dialog, the settle command's print and the release's words; #2023, whose second *Done when* item asks that such a directory says so |
| H4 | **The directories a release judges and its close waits for**: each directory at the commit whose records name no part still to merge (H2), and which no earlier release held, or which every tree of H1 that holds it holds with a part still to merge or with another plan than the commit's. The close leaves out those a row keeps, and the judgment those whose `routing.md` declares the release's branch, both as today. The settle command's list holds these and each unfinished directory no earlier release held | `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/release-settle-judgment.ts` and, through the prompt, the settler |
| H5 | **The part's ceilings.** The earlier part's last round is the highest number of a round record of the work item that the base's commit holds at the same path with the same `target:` commit, and 0 where it holds none. That commit is the one of the base round 1's record names, or, where that name gives none, of the first base the work item stores that names one; where none does, the number is 0. The part's ceiling of rounds is that number plus the ceiling of rounds, and it stands wherever a round is compared with the ceiling or the ceiling is said. A settlement stands before a round only where it settled a later round than the earlier part's last. The part's `undecided` verdicts are those of `inspection.md` after the ones that the base's file holds | `apps/desktop/src/daemon/chain/step.ts`, `settlement.ts` and `failed-gate.ts` of that folder, `apps/desktop/src/daemon/daemon-chain-run.ts`, and a pane's session, through the fields `round` and `ceiling` of the step `ceiling` |
| H6 | **The row that names a later part**: an open row of the closing memo whose `answerer:` opens with `a later part`, where the line ends or goes on with a colon and the writer's words, and whose `item:` says what the later part brings. The opening names no coordinate. A row of it stands open at the gate and at the inspection, beside the openings that do so today. It is owed where a part of the work item is to merge in a later pull request and the plan does not name one as H2 gives. The party that builds the part writes it, or, where the work is cut after its build, the party that cuts it. It stands in the head the inspector reads, and on a route with no inspection in the head the pull request opens on. The builder of the later part closes it, as any row is closed | The settle's readers (H2); `apps/desktop/src/daemon/memo-hold.ts`; the crafter or the session that builds; the proofer; the inspector |

## Rule changes

| Rule | Document |
|---|---|
| A release's work items at a commit are those no earlier release shipped whole, where the earlier releases are read from what the commit shares with the release tags and not from the tags the commit reaches; one integration branch that never takes the default branch back and a branch cut for one release both read so | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* and *순서는 코드가, 판단은 orchestrator가*, in the rules that open "Once every work item of a release" and "Before the removal, the settle of a release" |
| A work item merged in parts is judged by the settle of the release that finishes it, and no settle hands its directory to a settler while its records name a part still to merge | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* and *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "Before the removal, the settle of a release" |
| A settle keeps the directory of a work item whose records name a part still to merge: a phase of the plan until it closes or is handed to an issue, and the closing memo's open row on a later part until it is closed | `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository* and *기록은 저장소에 커밋합니다*, in the rule that opens "A person settles a repository's records from the window" |
| Owlery's settle command names such a directory too | `docs/roadmap.md` and `docs/roadmap.ko.md`, *Releases and the tracker* and *릴리스와 트래커*, in the bullet on the settle of a release of this repository |
| The ceiling of rounds and the ceiling of rulings count the part under review, and a chain of findings runs across parts | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* and *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "A review that does not converge, the ceiling of rounds" |
| A later part goes on with the numbers of the rounds and has a ceiling of its own | `docs/aicd.md` and `docs/aicd.ko.md`, *The inspection and its check* and *검수와 그 검사*, in the rule that opens "A work item merged in parts keeps its rounds" |
| A later part that no phase of the plan names is named by an open row of the closing memo before the first part merges, written by the party that builds or cuts the part | `docs/aicd.md` and `docs/aicd.ko.md`, *The inspection and its check* and *검수와 그 검사*, in the rule that opens "A work item merged in parts keeps its rounds" |
| `a later part` is an opening of an open row of the closing memo | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks* and *기록의 블록*, in the item that opens "A row of the closing memo" |
| The inspector gives no reason for an open row on a later part, and withholds on the closing memo where a part left to a later pull request is named nowhere in the records | `docs/aicd.md` and `docs/aicd.ko.md`, *The inspection and its check* and *검수와 그 검사*, in the rule that opens "The inspector withholds on the change" |

## Statements of a rewritten fact

Each search ran from the repository's top at the commit this design names.

### R1 The bound of a release is the newest release tag its commit reaches

Changed by H1.

```
git grep -n -E 'newest release tag|newest tag reachable|previous release|earlier release left|release tag is reachable|no release tag' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
git grep -n '릴리스 태그' -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/settle.ts`, the head comment, the comments on the tag's reader, on `readSettle`, on `SettledReading`, on `CommitReading`, on `readCommit` and on the command's flags, and the printed line on no release tag | rewritten |
| `apps/desktop/src/daemon/release-settle-judgment-git.ts`, the comment on `readJudgmentTip` | rewritten |
| `apps/desktop/src/daemon/settle-removal.ts`, "one an earlier release left among them" and "one the newest release tag holds among them" | stands: the removal reads every directory, whichever release left it |
| `docs/architecture.md`, the rules that open "Once every work item of a release" and "Before the removal, the settle of a release", with the same rules of `docs/architecture.ko.md` | rewritten |
| `docs/architecture.md`, the rule that opens "A person settles a repository's records from the window", "one an earlier release left among them" | stands: as the removal's comment |
| `docs/architecture.md` and its Korean edition, the rule that opens "A person's press opens a release"; `apps/desktop/src/daemon/release-opening.ts`; `apps/desktop/test/daemon-releases.test.ts`, `release-opening.test.ts` and `release-opening-proposal.test.ts` of that folder | stands: the newest tag on the remote, which the version's marker follows, and no bound of a release |
| `apps/desktop/src/daemon/release-note.ts`, `apps/desktop/test/release-note.test.ts`, `docs/product.md`, `docs/product.ko.md` and `docs/design.ko.md` | stands: a note is read from the tag's commit on the default branch, whose first parent reaches the tag before it |
| `apps/desktop/test/settle.test.ts`, the names and the expected text of the cases on the newest release tag | rewritten where a name says "reachable"; each case's expectation stands, but for the printed line |
| `apps/desktop/test/daemon-release-settle.test.ts` and `apps/desktop/test/settle-removal.test.ts`, the names of the cases on that tag | stands: true under H1 |

### R2 What keeps a directory at a settle

Changed by H3. The statements are those that list what keeps a directory; one that says "Owlery's settle reader does not keep" lists nothing and stands wherever the search printed it.

```
git grep -n -E 'director(y|ies) .*kept|keeps? (a|its|the|each) director|settle reader' -- docs apps/desktop/src apps/desktop/role-bundle
git grep -n 'settle' -- docs/architecture.ko.md docs/roadmap.ko.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/settle.ts`, the head comment and the comments on `KeptRow`, `DirectoryAt` and `readCommit` | rewritten |
| `apps/desktop/src/daemon/settle-removal.ts`, the head comment and the comment on `readRemoval` | rewritten |
| `apps/desktop/src/shared/protocol-settle.ts`, the comment on `SettleRow` | rewritten |
| `docs/architecture.md`, the rule that opens "A person settles a repository's records from the window", with the Korean edition's | rewritten |
| `docs/architecture.md`, the rule that opens "A decision is `decided`", with the Korean edition's | stands: it says which rows of `decisions.md` are open |
| `docs/roadmap.md`, the bullet on the settle of a release of this repository, with the Korean edition's | rewritten |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`, the lines on the closing memo | stands: they say what a memo does to its directory |
| `apps/desktop/src/daemon/cut-commit.ts` and `late-reversals.ts` of that folder, `docs/design.md`, `docs/aicd.md`, and the files of `apps/desktop/src/renderer/` | stands: another directory's keeping, or a row shown as it is given |
| `apps/desktop/src/daemon/daemon-parts.ts`, `daemon-release-close.ts`, `daemon-releases.ts`, `daemon-settle.ts`, `release-settle.ts` and `release-settle-judgment.ts` of that folder, and `apps/desktop/src/shared/protocol-carry.ts` | stands: no list of what keeps a directory |

### R3 The ceiling of rounds is a round's number, and the ceiling of rulings counts one inspection

Changed by H5.

```
git grep -n -E 'ceiling of rounds|ceiling of rulings|ROUNDS_CEILING|UNDECIDED_CEILING|roundsCeiling|undecidedCeiling' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
git grep -n -E '회차의 상한|상한인 회차|판정의 상한' -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/step.ts`, the comments on the two constants, on `gateBefore` and on `inspectionBefore` | rewritten |
| `apps/desktop/src/daemon/daemon.ts` and `chain-command-here.ts` of that folder, the comments on the options `roundsCeiling` and `undecidedCeiling` | rewritten |
| `apps/desktop/src/daemon/chain-command-stages.ts`, the comments on the round the command stops at and on `ceilingStops` | rewritten |
| `apps/desktop/src/daemon/chain/settlement.ts` and `failed-gate.ts` of that folder, `daemon-gate.ts`, `gate-stage.ts` and `daemon-chain-run.ts` of the folder above, the comments and sentences that name the ceiling | stands: each names the ceiling it is given, which H5 makes the part's |
| `apps/desktop/src/daemon/chain-command.ts`, `chain-turn.ts`, `daemon-chain-start.ts`, `record-blocks.ts`, `stage-records.ts`, and `chain/carried.ts`, `chain/judgments.ts` and `chain/prompts.ts` of that folder | stands: each says what follows the ceiling, and no count |
| `docs/architecture.md`, the rule that opens "A review that does not converge, the ceiling of rounds", with the Korean edition's | rewritten |
| `docs/architecture.md`, the other rules the search printed, with the Korean edition's | stands: what follows the ceiling, and no count |
| `docs/aicd.md`, the rule that opens "A work item merged in parts keeps its rounds", with the Korean edition's | rewritten |
| `docs/aicd.md`, the lines the search printed, with the Korean edition's; the release's row of `docs/roadmap.md` and `docs/roadmap.ko.md` | stands: what follows the ceiling, and what a past release shipped |
| `apps/desktop/role-bundle/` and `CLAUDE.md`, each line the search printed | stands: what follows the ceiling, and no count |
| `apps/desktop/test/`, each line the search printed | stands: a work item in one part, or a ceiling the case gives |

### R4 The openings of an open row of the closing memo, and which of them stand at the inspection

Changed by H6.

```
git grep -n -E 'a later act, phase|five spellings|four kinds above|first four kinds|the fifth does not|none of the five|four openings|네 첫머리' -- apps docs pr-check
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/memo-openings.ts`, the spellings and the kinds | rewritten |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`, the list of the spellings, "one of the five spellings below", "none of the four kinds above" and the sentence on the kinds that stand open at the inspection | rewritten |
| `apps/desktop/role-bundle/agents/inspector.md`, the two rows on an open row, "with none of the five" among them | rewritten |
| `docs/aicd.md`, the item that opens "A row of the closing memo" and the rule that opens "The inspector withholds on the change", with the Korean edition's | rewritten |
| `apps/desktop/role-bundle/skills/code-review/SKILL.md`, `skills/implement/fix-pass.md` and `skills/implement/framing.md` of that bundle, `agents/crafter.md` and `templates/records/sdd-plan.md` there | stands: each names the opening of the run it speaks of |
| `apps/desktop/test/role-bundle-review.test.ts`, the sentence that pins the inspector's rows, and `apps/desktop/test/memo-hold.test.ts`, the sentences that quote the list of the openings | rewritten |
| `apps/desktop/test/`, each other line the search printed | stands: one opening, as a fixture |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The read of the newest tag a commit reaches | `apps/desktop/src/daemon/settle.ts#newestTag` | `apps/desktop/src/daemon/earlier-releases.ts`, by H1's rule |

## What the daemon could do beyond the issue

- **Say in the release's row which work items ship unfinished.** The daemon knows at the close which directories hold a part still to merge, so the row and the release's pull request could name each work item of the release with a part still to merge. The settle's own words name them already where a directory is kept, so this is left.
- **Offer the later part.** Once a release that holds a first part is tagged, the daemon could offer a work item for the part the records name, with the record's directory and a branch from the base. It needs the chain to build a later part's phases first, which it does not today. Left.
- **Close a phase from the window.** A press at H3's row that writes `deferred #<issue>` into the plan in a commit the person reads. It belongs to #2023.
- **Settle a finished part's rules at once.** A settler per part. `grounding.md` *Alternatives dropped* says why not.

Framed 2026-12-27 by framer, before the build.
