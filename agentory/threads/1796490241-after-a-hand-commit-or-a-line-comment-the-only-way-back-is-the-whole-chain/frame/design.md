# Design: after a hand commit or a line comment, the only way back to a cleared inspection is the whole chain again

## Grounding

The tree as read at `4c2fe41b`, the release branch this branch was cut from, under the routing commit `3ab0c13c`. #63's frame was read with `git show` on `origin/feat/63-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view` at `bbbc7019`, and #65's frame, phase 1 and fold on `origin/feat/65-a-person-cannot-send-line-comments-as-one-message` at `57a47637`, after `git fetch origin` on 2026-12-06. The issue was read with `gh issue view 66`, its re-triage of 2026-11-28 among its body, and #64 and #67 the same way. Every name of the issue's first text is read as the re-triage renames it: the inspection, a lapse, the inspector, the check `inspection`, the inspection sheet.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *The inspection*, item 2, the sentence opening "The window holds nothing to press for a new inspection" | The window offers no way back today, and this work adds one, so the sentence changes (`## Rule changes`). What the way back owes, one review round, the broad gate and the inspector over the part that changed, stays. |
| `docs/product.md` *File explorer and editor*, the bullets opening "A person's edits also go through review" and "You can also hand off a fix in words" | One way back for a hand commit and for a line comment's fix, offered on the spot (*Scope* items 1 to 5). Both sentences that name the pane's chain alone, or a round alone, change (`## Rule changes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening "The daemon runs a work item's review rounds and fix passes one stage at a time" | "Nothing in the window starts its rounds": the press of *Scope* item 1 is the first start from the window, so the sentence changes. The order the press starts is the one this paragraph states, read from the records (G1). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening "After the rounds settle, the daemon runs the repository's broad gate" | A commit outside the records after the last round owes a round unless the commits are small by `Small change`. A hand commit keeps that rule, and a batch of line comments is the one addition (*Scope* item 4, `frame/plan.md` *Alternatives considered*). |
| `docs/iadd.md` *The inspection and its check*, the paragraph opening "The check and Owlery's chain take a small last fix pass" | The inspection confirms a small pass only for the findings of the last round record, by `confirms: round-<N>#<n>`. A batch's comments stand in no round record (G4), so no inspection can confirm one. |
| `docs/iadd.md` *What holds for every workflow*, items 2, 5 and 7 | The way back clears only at the new head, after every check of the inspector module holds there, and opens or updates no pull request before that. The press changes no step of the order and skips none. |
| `docs/iadd.md` *A work item's route*, the paragraph opening "A work item's route says which stages" | A change of route in the view declares the work item's directory where none stands, and the direct route keeps no records. So a branch on the direct route reaches a first inspection through "Route…" first (acceptance row 8). |
| `docs/architecture.md` *Overall layout*, the bullets on subjects and on file sizes | The judgment of what a work item offers, and the control, are new subjects with modules of their own (*Scope* items 2 and 3). The files near the limit take a dispatch and the wiring (G9). |
| `docs/design.md` *Components and their states*, and *A pull request that changes the window carries its screenshots* | This work changes the inspection's place and the inspection sheet, so it writes their rows in both editions and commits the shots (*Scope* item 9). |
| `docs/testing.md` *The runs of a work item* | Each phase runs the files `Tests reading paths` names for its paths and the typecheck, and the built-app files where the built app changed (`frame/plan.md` *Phases*). |

Facts the plan stands on:

- **G1, read.** The order already owes the way back from the records, in both chains. `apps/desktop/src/daemon/chain/step.ts`, the doc comment of the step owed: after a cleared verdict, a commit of the branch's own after the last round record's target that changes a path outside the work item's directory owes a verifying round, targeted `<head>, fixes <last round's target>..<head>`, unless the route takes an inspection, the commits after that target are small by `Small change`, no finding of that record stands `rejected` and no merge's resolution owes it. Then the gate is owed where a check of the inspector module does not hold at the head, then the inspection on the newest commit that only the closing records follow. Where no round record stands, round 1 is owed against the base, so a branch with no inspection at all gets a round over every commit since its base. The chain command reads the same module (`apps/desktop/src/daemon/chain-command-stages.ts`), so a pane's `owed` prints the same step. What is missing is a start of the daemon's chain from the window.
- **G2, read.** No client message starts a chain. The doc comment of `Chain` in `apps/desktop/src/shared/protocol-chain.ts` says "`Daemon#startChain`, which no client message reaches", and the client messages of `apps/desktop/src/shared/protocol.ts` hold none. `apps/desktop/src/daemon/daemon-chain-start.ts` starts a chain with a flag that a person's word made the start, and refuses with a sentence where it cannot start: the chain runs already, a session of the work item works, the route is direct and no directory names the branch, the branch is missing, the worktree holds a change no commit holds, the records root or its broad gate is missing, two directories name the branch, the base does not read, the branch took another work item's unmerged commits, it holds no commit after its base, the work item waits for its batch, or an open question stands. Where no directory names the branch, the daemon's chain makes one with its `routing.md` and commits it before the first stage (`apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/stages-before-build.ts`).
- **G3, read.** The inspection's prompt already names the run it follows and reads the diff since the commit that run cleared, where a cleared verdict lapsed (`apps/desktop/src/daemon/chain/prompts.ts`, the inspection's prompt). The round's prompt names the round, its target, the earlier round records, the changed paths, the merges and the diff, and names no inspection and no batch of line comments.
- **G4, read.** #65's frame and phase 1. A batch is `trail/comments/batch-<N>.md` of the work item's directory, and its comments are findings in a round's grammar with close blocks the crafter appends (#65's H4). Its pass is the step `comments`, owed after the park, the route's judgment and the frame and before every other step, and once every comment holds a close block the order owes what it owes from the other records (#65's H5). Its commits carry fixed subjects (#65's H6), and its pass enters the ledger as a fix pass of the newest round, or of round 0 (#65's H9). A send is refused while a batch stands open (#65's `frame/plan.md` *Alternatives considered*). So after a small pass the order owes no round, and the inspection's `confirms:` lines name round findings alone (`docs/iadd.md` *The record blocks*), so no party reads a comment against its close. #65's *Scope* item 17 leaves the batch's round to this work.
- **G5, read.** #63's H3. A hand commit carries the person's identity and hooks and no trailer Owlery adds. While a work item's `inspection.state` reads `lapsed`, the Changes tab's bar holds, after the push button, an element that carries `data-way-back` with a sentence that the commit lapsed the inspection, and this work puts its control there. #63's *How each item of the issue's Done when is met*, item 5, carries `Part of #63` until this work's pull request closes #63.
- **G6, read.** The inspection sheet's records hold the newest verdict's record and, while the inspection is lapsed, the commit that lapsed it (`apps/desktop/src/shared/protocol-back-records.ts`, read in `apps/desktop/src/daemon/inspection-sheet-records.ts`). Once a later verdict clears, neither the earlier verdict nor its lapse reaches the sheet. Each entry of the cost ledger names the commit its stage started at, and a line written before entries named it holds none (`apps/desktop/src/shared/protocol-ledger.ts`).
- **G7, read.** The pull request check, `pr-check/skills/code-review/scripts/chain_check.py`, its docstring's arms. Its records arm asks the next round record to name every `fixed` or `rejected` finding of the record before it on a `confirms:`, `reopens:` or `regression:` line, and passes a small pass after the last record whose closes the newest verdict confirms. Its trailer arm judges no commit without a trailer, and prints a commit whose trailer reads `no work item` as a notice. #65's G10 found that the check reads no path under `trail/comments/`. So the round of the way back confirms the closes of the last record again, a hand commit is no refusal of the check, and a branch whose earlier commits carry `no work item` is judged by the declaration a first inspection commits.
- **G8, read.** After a cleared verdict the daemon pushes the inspected commit and opens the pull request, or replaces the inspection's section of the branch's open one, where `routing.md` sends the work to a pull request (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening "After a cleared inspection the daemon pushes"). So the check `inspection` reads the new verdict at the pushed head. Under `stop before the pull request` the daemon pushes nothing, and the person's push of #63's H2 carries the records.
- **G9, executed.** `wc -l` at `4c2fe41b`: `apps/desktop/src/daemon/daemon.ts` 968, `apps/desktop/src/daemon/daemon-chain-start.ts` 613, `apps/desktop/src/daemon/chain/prompts.ts` 605, `apps/desktop/src/daemon/chain/step.ts` 588, `apps/desktop/src/daemon/build-stages.ts` 434, `apps/desktop/src/shared/inspection-sheet.ts` 422, `apps/desktop/src/daemon/chain/standing.ts` 368, `apps/desktop/src/shared/protocol.ts` 273, `apps/desktop/src/daemon/inspection-sheet-records.ts` 216, `apps/desktop/src/daemon/daemon-handlers.ts` 163, `apps/desktop/src/renderer/shared.ts` 783, `apps/desktop/src/renderer/column.ts` 393; `apps/desktop/test/chain-command-stages.test.ts` 925, `apps/desktop/test/screenshots-views.ts` 780, `apps/desktop/test/chain.test.ts` 754. On #65's branch at `57a47637`: `chain/step.ts` 599, `chain/standing.ts` 402, `daemon-chain-run.ts` 889, `daemon.ts` 968. `scripts/file-sizes.mjs` holds the guide of 800 lines and the limit of 1,000 for `apps/desktop/src` and `apps/desktop/test`, and `apps/desktop/test/file-sizes.test.ts` fails a file past the limit that its exceptions do not name. #63's and #65's frames each add a subject's wiring to `daemon.ts`.
- **G10, executed.** `git grep -n -i "nothing to press\|takes its inspection from its pane\|no client message reaches\|Nothing in the window starts\|window starts its rounds\|chain of the pane's session brings\|way back is the chain" 4c2fe41b -- . ':(exclude)agentory/threads'`, then `git grep -n -i "new inspection\|first inspection\|way back" 4c2fe41b -- . ':(exclude)agentory/threads'`, from the top of the worktree. Each line printed that states the old rule is named in *Scope* item 7 or in `## Rule changes`: `docs/product.md` *The inspection* item 2 and *File explorer and editor*; `docs/architecture.md` *Code runs the order, the orchestrator judges*; `docs/design.md` *Components and their states*, the row "The inspection's place", and *A pull request that changes the window carries its screenshots*; `docs/roadmap.md` *Milestones*, rows 3 and 4; `apps/desktop/src/shared/protocol-chain.ts`; `apps/desktop/src/renderer/column.ts`; `apps/desktop/src/renderer/view/facts.ts`; `apps/desktop/test/approval-line.test.ts`; `apps/desktop/test/screenshots-views.ts`. The other lines hold as they stand: `README.md` *The inspection check on GitHub*, `apps/desktop/src/daemon/github.ts`, the tests of the check and `pr-check/skills/code-review/scripts/chain_check.py` say that a new inspection is owed, which stays true, and `apps/desktop/test/chain-pull-request.test.ts` and `apps/desktop/test/chain-workflow.test.ts` name an inspection run by its order. The `.ko.md` editions state the same sentences, read at the same commit, and each takes its operation in `## Rule changes`. The two searches run on wordings, so they are a sample (`frame/plan.md` *Alternatives considered*, the row on further places).
- **G11, read.** A work item's `inspection` is null where the head holds no inspection that is cleared or lapsed, reads `lapsed` where a commit after the cleared one lapsed it, and is absent where the daemon holds no reading (`apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/src/shared/protocol-chain.ts`). `recorded.verdict` names the newest verdict block's word, `pullRequest.state` reads `open`, `merged` or `closed`, and `reviewed` holds the head where the route takes no inspection.
- **G12, read.** At `4c2fe41b`, each commit the daemon makes for a work item's chain and route ends its message with the trailer `IADD-Routing:` that names the work item's directory: a stage's commit (`apps/desktop/src/daemon/stage-commit.ts`, `apps/desktop/src/daemon/build-stages.ts`), the routing's (`apps/desktop/src/daemon/stages-before-build.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`), a change of route (`apps/desktop/src/daemon/daemon-route.ts`) and an answered batch (`apps/desktop/src/daemon/daemon-word.ts`). A pane's chain asks its session for the same trailer, and on the direct route for `IADD-Routing: no work item` (`apps/desktop/src/daemon/pane-chain.ts`). Commits of earlier builds carry `Seal-Routing:` in its place, which the daemon still reads as the same trailer (`apps/desktop/src/daemon/chain/record-names.ts`). A hand commit, which #63's daemon makes on the person's word, carries no trailer Owlery adds (G5). So a commit whose message carries neither key was made outside the chain.

## Scope

1. **In: the press that starts the way back**, the messages of H1 in `apps/desktop/src/shared/protocol.ts`, answered by the chain's start in `apps/desktop/src/daemon/daemon-chain-start.ts`, reached through `apps/desktop/src/daemon/daemon-handlers.ts` and given one entry of the handler table in `apps/desktop/src/daemon/daemon.ts`. The start is the daemon's chain started with a person's word, refused where G2's reasons hold, each with its sentence, and where H2 offers nothing. Acceptance rows 1 to 10.
2. **In: what a work item offers**, H2, one judgment in `apps/desktop/src/shared/new-inspection.ts`, which the daemon reads at the press and the window reads to draw the control.
3. **In: the control**, in `apps/desktop/src/renderer/new-inspection.ts`, with its words and values in `apps/desktop/src/renderer/view/new-inspection.ts`. It stands in the inspection's place at the work item's view's foot, which `apps/desktop/src/renderer/column.ts` draws, and in the element of #63's H3 that carries `data-way-back` (phase 4). A refusal's sentence stands under it. Acceptance rows 1, 5, 7, 8, 9 and 13.
4. **In: the order owes the round after a batch.** Where the route takes review rounds, a batch of line comments that the head holds and the last round record's target commit does not hold owes the verifying round once its comments are closed, whatever the count of `Small change` (`frame/plan.md` *Alternatives considered*). The step is the round the order already gives (G1), so the chain command's `owed` prints it as it prints every verifying round. In `apps/desktop/src/daemon/chain/step.ts`, with the read in `apps/desktop/src/daemon/chain/standing.ts`. Acceptance rows 3, 4 and 12.
5. **In: what a round's prompt says of the way back**, in `apps/desktop/src/daemon/chain/prompts.ts`, with its reads where the round's stage is given in `apps/desktop/src/daemon/build-stages.ts`. Where the head holds a cleared verdict that lapsed, the prompt names that run, the commit it cleared and the commits after it that changed more than the closing records. It names each batch that the last round record's target commit does not hold, by its path, and says that its comments are the person's findings and its close blocks the crafter's answers, which the round reads as it reads the closes of a round record. Under a route with no round, the inspection's prompt names each batch that the commit of the newest cleared verdict does not hold, or each batch where none cleared. Acceptance rows 1 to 4 and 12.
6. **In: the earlier inspections on the inspection sheet**, each with whether the commit that lapsed it was made outside the chain, read from its message's lack of an `IADD-Routing:` trailer, or of the `Seal-Routing:` trailer of earlier builds (G12), H3, read in `apps/desktop/src/daemon/inspection-sheet-records.ts`, carried by `apps/desktop/src/daemon/daemon-reads.ts`, composed with the ledger in `apps/desktop/src/shared/inspection-sheet.ts` and drawn in `apps/desktop/src/renderer/shared.ts`. Acceptance rows 11, 14 and 15.
7. **In: the statements that nothing in the window starts a chain**, written again where they stand outside the policy root: the doc comment of `Chain` in `apps/desktop/src/shared/protocol-chain.ts`, the doc comment of the view's foot in `apps/desktop/src/renderer/column.ts`, the doc comment of the chain's sentence in `apps/desktop/src/renderer/view/facts.ts`, the comments of `apps/desktop/test/approval-line.test.ts` that say so, and the wait of the lapsed view in `apps/desktop/test/screenshots-views.ts`, which reads that the foot holds no button.
8. **In: the cases.** Each new module's cases stand in `apps/desktop/test/<module's file name>.test.ts`, those of `apps/desktop/src/renderer/view/new-inspection.ts` in `apps/desktop/test/view-new-inspection.test.ts`, the cases of the press through the daemon's socket in `apps/desktop/test/daemon-new-inspection.test.ts`, and the built-app cases of the control in `apps/desktop/test/new-inspection-view.test.ts`.
9. **In: the rows of the forms this work changes**, the inspection's place with its control and the earlier inspection on the sheet, in `docs/design.md` and `docs/design.ko.md` through `## Rule changes`, and **the shots** of the lapsed view with its control and of a sheet that holds an earlier inspection, taken by `pnpm --filter @owlery/desktop run screenshots` and committed under the work item's `screenshots/`.
10. **Out: a start of the way back that no person asks for**, at each hand commit, or at a send of comments to a work item whose chain is not the daemon's. `frame/plan.md` *Alternatives considered* weighs it. #65's send starts the daemon's chain where one stands for the work item, and that stays #65's.
11. **Out: the control on a head with no cleared inspection, no verdict and no open pull request**, and the start again of a daemon's chain that a failure stopped. Policy leaves such a branch to its pane's chain (`docs/architecture.md` *Code runs the order, the orchestrator judges*). A follow-up issue, named in *What the daemon could do beyond the issue*.
12. **Out: the hotfix prefix, the pull request opened by hand and the merge button**, which are #64's and #67's. They put the control of *Scope* item 3 beside their own buttons through H1 and H2.
13. **Out: a line of a round record or of a verdict block that names a batch's comment.** The round raises a new finding where a close does not hold, and the pull request check reads no new grammar (G7).
14. **Out: marks of the earlier inspections among the work item's commits, and the earlier inspections in the pull request's body.** The sheet alone holds them. Two follow-up issues, named in *What the daemon could do beyond the issue*.

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine. Each line says whether the candidate is cheap and inside this issue's scope.

- **Notify the person when a way back clears.** The daemon raises a notification when an inspection lapses, and reads the new verdict when the chain rests. Cheap, and close to the scope, but it adds a notification of its own beside the lapse's: a follow-up issue.
- **Offer a new inspection on every head with no cleared inspection, and start again a daemon's chain that a failure stopped.** The daemon holds each chain's state and sentence. Not cheap: it starts the daemon's chain on branches the policy leaves to the pane's chain, a rule change of its own (*Scope* item 11). A follow-up issue.
- **Mark the earlier inspections and their lapses among the work item's commits**, as the newest inspection is marked. The daemon reads the commits the records name (`apps/desktop/src/daemon/inspection-sheet-records.ts`). Not cheap: a new kind of mark in the commit list and its form in `docs/design.md`. A follow-up issue.
- **Carry the earlier inspections into the pull request's body**, beside the sums the body already carries. Not cheap: the body's section is composed by both chains and read by the check's body arm. A follow-up issue.
- **Count, across the repository's work items, how often a hand commit lapsed an inspection and what the way back cost**, so a person sees whether `Small change`'s bound fits the repository. The ledger and the records of every work item stand on the machine. Not cheap: a view of its own. A follow-up issue.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A hand commit past the count | Given a work item whose inspection is cleared and whose chain rests, when a hand commit changes two files outside the work item's directory by more lines than `Small change` allows, then its view's foot offers "New inspection". A press starts the daemon's chain, which runs a round targeted `<head>, fixes <last round's target>..<head>` whose prompt names the cleared run, its commit and the hand commit, then the broad gate on the new head, then the inspector on it. The verdict names the new head, and the inbox line reads `cleared` again. | Cases of `apps/desktop/test/daemon-new-inspection.test.ts` through the daemon's socket with the fake adapter, and of `apps/desktop/test/chain-prompts.test.ts` for the prompt's lines. |
| 2. A small hand commit | Given the same work item, when a hand commit changes one hunk of one file, then the press runs no round: the broad gate runs where its input changed, and the inspector's prompt names the commit as one no close names, as it does today. | A case of `apps/desktop/test/daemon-new-inspection.test.ts`. |
| 3. A batch of line comments after a cleared inspection | Given a cleared work item, when a batch of three comments is sent and its pass closes each with a small fix, then the order owes a round after the pass whatever the count, and its prompt names the batch record's path. The gate and the inspection follow, and the inspection clears the new head. | Cases of `apps/desktop/test/chain.test.ts` for the step, and of `apps/desktop/test/chain-prompts.test.ts` for the prompt. |
| 4. A round of the way back with findings | Given the round of row 1 or row 3, when it leaves a finding open, then a fix pass and a later round follow as in the whole chain, and the inspection comes once the rounds hold. | A case of `apps/desktop/test/chain.test.ts`. |
| 5. A first inspection with an open pull request | Given a work item whose head holds no verdict block and whose pull request is open, when its view is shown, then the foot offers "First inspection". A press starts the daemon's chain, which declares the work item's directory where none names the branch, runs round 1 against the base over every commit since the base, the broad gate and the inspector. Where the routing sends the work to a pull request, the daemon pushes the inspected commit and replaces the pull request's inspection section, and the check `inspection` then reads the new verdict. | Cases of `apps/desktop/test/daemon-new-inspection.test.ts`; the check's reading is held by the existing cases of `apps/desktop/test/pr-check.test.ts`. |
| 6. A withheld verdict on the way back | Given a press whose inspector answers `withheld`, when the chain stops with the reason, then the view offers "New inspection" again, since the newest verdict block clears nothing. | A case of `apps/desktop/test/new-inspection.test.ts`. |
| 7. What is not offered | Given a work item whose inspection is cleared, whose route takes no inspection, whose chain runs or is parked, which is archived, or whose head holds no verdict block and has no open pull request, then the window offers no control, and a press sent by another client is refused with a sentence and starts nothing. | Cases of `apps/desktop/test/new-inspection.test.ts` and `apps/desktop/test/daemon-new-inspection.test.ts`. |
| 8. A branch on the direct route | Given a work item on the direct route with no directory and an open pull request, when the person presses "First inspection", then the press is refused with a sentence that names "Route…", since that route keeps no records. Once a change of route in the view has declared the directory, the control offers "First inspection" again and its press runs as in row 5. | A case of `apps/desktop/test/daemon-new-inspection.test.ts`. |
| 9. A press that cannot start | Given a work item whose worktree holds a change no commit holds, a session of which works, or whose record holds an open question, when the person presses, then the press is refused with the sentence the chain's start gives (G2), the chain's state does not change, and the sentence stands under the control. | A case of `apps/desktop/test/daemon-new-inspection.test.ts`, and of `apps/desktop/test/new-inspection-view.test.ts` for the sentence's place. |
| 10. Two presses at once, and an interruption | Given two clients that press for one work item, then the first starts the chain and the second is refused because the chain runs. Given a daemon that ends while the way back runs, then its next start goes on from the records, since the way back is no state of its own. | Cases of `apps/desktop/test/daemon-new-inspection.test.ts`; the start again after an end is held by the existing cases of `apps/desktop/test/chain-start.test.ts`. |
| 11. The sheet after the way back | Given a work item whose run 1 cleared, a hand commit lapsed it and run 2 cleared the new head, when its sheet is shown, then above the record of run 2 it shows run 1 with its commit, the commit that lapsed it with its subject, and the sum of what the stages that started at that commit or later cost, by the ledger. Where those stages ran outside the daemon, the part says so and shows no sum. | Cases of `apps/desktop/test/inspection-sheet-records.test.ts`, `apps/desktop/test/inspection-sheet.test.ts` and `apps/desktop/test/inspection-sheet-view.test.ts`. |
| 12. The way back in a pane | Given a pane's session on the Owl Chain after a hand commit past the count, or after a batch's pass, when it runs `owed`, then it prints the same verifying round as the daemon's chain owes, and the round's prompt file holds the same lines of the way back. | A case in a test file of the chain command. |
| 13. One hunk of two, in the built app | Given a cleared work item in the built app with the fake adapter, when the person stages one hunk of two in the Changes tab and commits it, then the bar's element of #63's H3 and the view's foot offer "New inspection", a press brings the inspection back to `cleared`, and the inbox line reads `cleared`. | The built-app case of `apps/desktop/test/new-inspection-view.test.ts`. |
| 14. Older builds | Given a daemon of an earlier build, which sends no earlier inspections, then the sheet shows none. Given a ledger line written before entries named their commit, then it counts toward no lapse's sum. | Cases of `apps/desktop/test/inspection-sheet.test.ts`. |
| 15. Who made the commit that lapsed | Given the sheet of row 11, when the commit that lapsed run 1 carries no `IADD-Routing:` trailer, then the earlier inspection's part says that the commit was made outside the chain. When that commit carries the trailer, as a commit of the pane's chain does, the part says nothing of it. | Cases of `apps/desktop/test/inspection-sheet-records.test.ts` over commits of a git repository the case makes, one with the trailer and one without, and of `apps/desktop/test/inspection-sheet-view.test.ts` for the words. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The press.** A client sends `{ type: "startInspection"; requestId: number; workItemId: number }`. The daemon answers `{ type: "inspectionStarted"; requestId: number; workItemId: number; offered: "new" or "first" }` once the chain is stored `running`, `offered` being what H2 gave at the press, or `{ type: "error"; requestId: number; message: string }` with the sentence the window shows, where H2 offers nothing or the chain's start refuses (G2). The chain's state reaches every client as it does today, in the work item's `chain`. | Phases 1 and 4; the phone, which reads the same protocol; #64 and #67, whose controls send it. |
| H2 | **What a work item offers**, read from the values of its `WorkItem` alone (G11). Nothing where `inspection` is absent, where `archivedAt` is set, where `reviewed` holds a commit, or where `chain.state` reads `running` or `parked`. Otherwise `"new"` where `inspection.state` reads `lapsed`, or where `inspection` is null and `recorded.verdict.is` reads `withheld` or `undecided`; `"first"` where `inspection` is null, `recorded.verdict` is null or absent, and `pullRequest.state` reads `open`; nothing otherwise. The window's words are "New inspection" for `"new"` and "First inspection" for `"first"`. | Phases 1 and 4; the daemon at the press; the phone; #64 and #67, which offer the same control beside their buttons. |
| H3 | **The earlier inspections of the sheet.** `BackRecords` carries an optional field `earlier`, a list, the oldest first, with one entry for each verdict block of `inspection.md` at the head, before the newest, that reads `cleared` and names a commit the repository holds. An entry holds `run: number`, its run's number counted from 1 in the file's order; `commit: string`, that commit whole; and `lapsedBy`, the object `{ commit: string; subject: string; outsideChain: boolean }` of the oldest commit on the head's own line after it that changed a path other than the closing records, whole, with its subject, or null where none stands. `outsideChain` is `true` where git's read of that commit's trailers finds neither an `IADD-Routing:` nor a `Seal-Routing:` key, and `false` where it finds one, whatever its value (G12); and `wayBack: string[]`, the commits on the head's own line from that lapsing commit up to the next later lapse, or to the head where none stands, so the composer, which reads no git, sums the stages that started at those commits (acceptance row 11) without counting the next way back twice. A daemon of an earlier build sends no such field, and a client reads its absence as none. | Phase 2; the phone. |

## Rule changes

- change
  file: docs/product.md
  section: The inspection
  from: The window holds nothing to press for a new inspection: the way back is the chain of the pane's session, which then owes one review round, the broad gate and the inspector over the part that changed.
  to: The inspection's place at the work item's view's foot offers the way back. It offers "New inspection" where the inspection lapsed, or where the newest verdict on the branch reads `withheld` or `undecided`, and "First inspection" where the branch holds no verdict and its pull request is open, as for a hotfix branch. A press starts the daemon's chain on the work item, and the chain of the pane's session owes the same steps from the same records: one review round over the commits after the last round, the broad gate on the new head, and the inspector, each prompt naming the inspection that lapsed and the commits that lapsed it. The round is not owed where those commits are small by the count of `Small change`, as for every last fix pass, unless a batch of the person's line comments stands after that round. The press is refused, with the reason under it, where the chain could not start or nothing is offered.
- change
  file: docs/product.ko.md
  section: 검수
  from: 창에는 새 검수를 받으려고 누를 것이 없습니다. 검수로 돌아가는 길은 칸의 세션이 돌리는 체인이고, 그 체인은 바뀐 부분을 놓고 리뷰 한 회차, 전체 검사, 검수자를 돌립니다.
  to: 작업 화면 아래쪽의 검수의 자리가 돌아가는 길을 내놓습니다. 검수가 효력을 잃었거나 브랜치의 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓고, 브랜치에 판정이 하나도 없고 그 PR이 열려 있으면, 이를테면 hotfix 브랜치에서는, "First inspection"을 내놓습니다. 누르면 데몬이 그 작업의 체인을 시작하고, 칸의 세션이 돌리는 체인도 같은 기록에서 같은 단계를 빚집니다. 곧 마지막 회차 뒤의 커밋을 놓고 리뷰 한 회차, 새 head에서 전체 검사, 그리고 검수자이고, 단계마다 프롬프트는 효력을 잃은 검수와 그 효력을 잃게 한 커밋을 밝힙니다. 그 커밋이 `Small change`의 셈으로 작으면 마지막 수정 단계가 늘 그렇듯 회차는 오지 않습니다. 다만 그 회차 뒤에 사람의 줄 코멘트 묶음이 있으면 회차가 옵니다. 체인이 시작할 수 없거나 내놓을 것이 없으면 누름은 거절되고, 까닭이 그 밑에 섭니다.
- change
  file: docs/product.md
  section: The inspection
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/new-inspection.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/new-inspection-view.test.ts
- change
  file: docs/product.ko.md
  section: 검수
  from: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts
  to: check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/new-inspection.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/new-inspection-view.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: A lapsed inspection's sheet stays whole and names the commit that lapsed it.
  to: A lapsed inspection's sheet stays whole and names the commit that lapsed it. Once a new inspection clears, the sheet shows above its record each earlier inspection that cleared, with its commit, the commit that lapsed it and what the stages that ran from that commit on cost. Where that commit carries no routing trailer, as a hand commit does, the sheet says it was made outside the chain.
- change
  file: docs/product.ko.md
  section: 검수
  from: 효력을 잃은 검수의 시트는 그대로 남고, 검수의 효력을 잃게 한 커밋을 말합니다.
  to: 효력을 잃은 검수의 시트는 그대로 남고, 검수의 효력을 잃게 한 커밋을 말합니다. 새 검수가 합격하면 시트는 그 기록 위에 앞서 합격했던 검수를 하나하나 그 커밋, 그 효력을 잃게 한 커밋, 그 커밋부터 돈 단계의 비용과 함께 보입니다. 그 커밋에 손으로 한 커밋처럼 routing trailer가 없으면, 시트는 그 커밋이 체인 밖에서 만들어졌다고 말합니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: The chain of the pane's session brings a new inspection, and then one review round and the inspector read only the part the person changed.
  to: The inspection's place, and after a hand commit the Changes tab's bar, offers a new inspection on the spot. Its press starts the daemon's chain, and the chain of the pane's session brings the same: one review round and the inspector read what changed since the last round, and their prompts name the commits that lapsed the inspection. A change small by the count of `Small change` is read by the inspector in the round's place.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 칸의 세션이 돌리는 체인이 새 검수를 가져오고, 이때 리뷰 한 회차와 검수자는 사람이 고친 부분만 읽습니다.
  to: 검수의 자리와, 손으로 한 커밋 뒤에는 Changes 탭의 막대가 그 자리에서 새 검수를 내놓습니다. 누르면 데몬이 체인을 시작하고, 칸의 세션이 돌리는 체인도 같은 것을 가져옵니다. 곧 리뷰 한 회차와 검수자가 마지막 회차 뒤에 바뀐 것을 읽고, 그 프롬프트는 검수의 효력을 잃게 한 커밋을 밝힙니다. `Small change`의 셈으로 작은 변경은 회차 대신 검수자가 읽습니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: After the fix, one review round runs and a new inspection is given.
  to: After the fix, one review round reads each comment with its close, whatever the size of the fix, and a new inspection is given.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 고친 뒤에는 리뷰 한 회차를 거쳐 새 검수를 받습니다.
  to: 고친 뒤에는 고친 크기와 상관없이 리뷰 한 회차가 코멘트마다 그 닫힘과 함께 읽고, 새 검수를 받습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Nothing in the window starts its rounds: handing over an issue does, a creation from an issue with a pane whose route is left to the orchestrator runs only the judgment of the route, and a branch a person drives takes its inspection from its pane's chain.
  to: Handing over an issue starts it, and a creation from an issue with a pane whose route is left to the orchestrator runs only the judgment of the route. A branch a person drives takes its inspection from its pane's chain, or from a press of "New inspection" or "First inspection" in the work item's view, which starts the daemon's chain where the inspection lapsed, where the newest verdict reads `withheld` or `undecided`, or where the branch holds no verdict and its pull request is open. The press is refused with the start's own sentence where the chain cannot start, and where none of those holds.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 창에는 이 체인의 회차를 시작하는 것이 없습니다. 이슈를 맡기면 시작되고, 칸을 열고 경로를 orchestrator에게 맡긴 채 이슈에서 만든 작업은 경로 판단만 돌리며, 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받습니다.
  to: 이슈를 맡기면 시작되고, 칸을 열고 경로를 orchestrator에게 맡긴 채 이슈에서 만든 작업은 경로 판단만 돌립니다. 사람이 직접 모는 브랜치는 그 칸의 체인에서 검수를 받거나, 작업 화면에서 "New inspection"이나 "First inspection"을 눌러 받습니다. 누르면 검수가 효력을 잃었거나, 가장 새 판정이 `withheld`나 `undecided`이거나, 브랜치에 판정이 없고 그 PR이 열려 있을 때 데몬이 체인을 시작합니다. 체인이 시작할 수 없으면 시작이 내는 문장 그대로, 그 어느 것도 아니면 그렇다는 문장으로 누름을 거절합니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/daemon-new-inspection.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A commit of the branch's own that changes a path outside the work item's records owes a round first, unless the route takes an inspection, the commits after the last round are small by that count and its record holds no `rejected` finding.
  to: A commit of the branch's own that changes a path outside the work item's records owes a round first, unless the route takes an inspection, the commits after the last round are small by that count, its record holds no `rejected` finding, and the head holds no batch of the person's line comments that the last round's target does not hold. A batch's closes stand in no round record, so no inspection confirms them, and the round reads each comment with its close. Under a route with no review round, the inspection's prompt names each batch that the newest cleared verdict's commit does not hold.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 브랜치 자신의 커밋이 작업의 기록 밖을 바꿨으면 그 앞에 회차가 먼저 와야 합니다. 다만 경로가 검수를 받고, 마지막 회차 뒤의 커밋이 그 셈으로 작고 그 기록에 `rejected`로 닫힌 지적이 없으면 회차는 오지 않습니다.
  to: 브랜치 자신의 커밋이 작업의 기록 밖을 바꿨으면 그 앞에 회차가 먼저 와야 합니다. 다만 경로가 검수를 받고, 마지막 회차 뒤의 커밋이 그 셈으로 작고, 그 기록에 `rejected`로 닫힌 지적이 없고, 마지막 회차의 대상 커밋에 없는 사람의 줄 코멘트 묶음이 head에 없으면 회차는 오지 않습니다. 묶음의 닫힘은 어느 회차 기록에도 없어 검수가 확인할 수 없으므로, 회차가 코멘트마다 그 닫힘과 함께 읽습니다. 리뷰 회차가 없는 경로에서는 가장 새로 합격한 판정의 커밋에 없는 묶음을 검수의 프롬프트가 하나하나 밝힙니다.
- change
  file: docs/design.md
  section: Components and their states
  from: The inspection's place holds nothing to press: an inspection comes from the chain a pane's session runs, or from the daemon's chain of a handed-over issue.
  to: At a view's foot, where the work item offers a new inspection or a first one, the place holds after its words a button, "New inspection" or "First inspection", in the form of a button, and a press that is refused leaves its sentence under the button in `--ink-muted`. On a line and in the preview the place holds nothing to press.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 검수의 자리에는 누를 것이 없습니다. 검수는 칸의 세션이 돌리는 체인에서 나오거나, 맡긴 이슈에 대해 데몬이 돌리는 체인에서 나옵니다.
  to: 작업이 새 검수나 첫 검수를 내놓으면, 작업 화면 아래쪽의 검수의 자리는 그 말 뒤에 단추 형태의 단추 "New inspection"이나 "First inspection"을 둡니다. 누름이 거절되면 그 문장이 단추 밑에 `--ink-muted`로 남습니다. 줄과 미리 보는 칸의 검수의 자리에는 누를 것이 없습니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | An earlier inspection on the inspection sheet | Above the inspection's record, one block for each earlier inspection that cleared, the oldest first, in the form of a row of a list of records: the run in `--font-fact` and its cleared commit as code in `--font-mono`, as every commit on the sheet, the commit that lapsed it with its subject, followed where that commit carries no routing trailer by the words that it was made outside the chain in `--ink-muted`, and the sum of what the stages from that commit on cost, or the sentence that they ran outside the daemon. | As a row of a list of records. | — | — | As a row of a list of records. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 검수 시트의 앞선 검수 | 검수의 기록 위에, 앞서 합격했던 검수마다 블록 하나를 오래된 것부터 기록 목록의 행 형태로 둡니다. 회차 번호를 `--font-fact`로, 합격한 커밋을 시트의 다른 커밋처럼 `--font-mono`의 코드로, 그 효력을 잃게 한 커밋과 그 제목, 그 커밋에 routing trailer가 없으면 그 뒤에 `--ink-muted`로 체인 밖에서 만들어졌다는 말, 그 커밋부터 돈 단계의 비용 합계나 그 단계가 데몬 밖에서 돌았다는 문장을 씁니다. | 기록 목록의 행과 같습니다. | — | — | 기록 목록의 행과 같습니다. | — |
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: Its view's foot shows the parted mark with its words and the inspection's sentence under them, and nothing to press.
  to: Its view's foot shows the parted mark with its words, the inspection's sentence under them, and the button "New inspection".
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 작업 화면 아래쪽은 갈라진 표식과 그 말, 그 밑의 검수의 문장을 보이고, 누를 것은 없습니다.
  to: 작업 화면 아래쪽은 갈라진 표식과 그 말, 그 밑의 검수의 문장, 그리고 "New inspection" 단추를 보입니다.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene holds a work item whose inspection lapsed and then cleared again, and the run captures its inspection sheet.** Its records hold two verdict blocks that clear, the first at a commit before a commit that changes a file outside its directory and the second at the head, and the ledger holds a stage that started at that commit. Its view opens to its sheet, which shows the earlier inspection above the record of the newer one.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 검수가 효력을 잃었다가 다시 합격한 작업이 있고, 실행은 그 검수 시트를 찍습니다.** 그 기록에는 합격한 판정 블록이 둘 있습니다. 첫째는 디렉터리 밖의 파일을 바꾼 커밋 앞의 커밋에서, 둘째는 head에서 합격했고, 원장에는 그 커밋에서 시작한 단계가 하나 있습니다. 그 작업 화면은 시트로 열리고, 시트는 새 검수의 기록 위에 앞선 검수를 보입니다.
    check: apps/desktop/test/screenshots.test.ts
- change
  file: docs/roadmap.md
  section: Milestones
  from: That commit lapses the inspection, and the chain of the pane's session brings a new inspection.
  to: That commit lapses the inspection, and a new inspection, started from the work item's view or by the chain of the pane's session, clears it again.
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 그 커밋으로 검수가 효력을 잃고, 칸의 세션이 돌리는 체인으로 새 검수를 받습니다.
  to: 그 커밋으로 검수가 효력을 잃고, 작업 화면에서 시작하거나 칸의 세션이 돌리는 체인으로 받은 새 검수가 다시 합격시킵니다.
- change
  file: docs/roadmap.md
  section: Milestones
  from: and starts that chain itself, since nothing in the window starts it after release 0.0.3. A branch a person drives keeps taking its inspection from the chain its pane's session carries.
  to: and starts that chain itself, since nothing in the window started it from release 0.0.3 until milestone 4 gave the work item's view a new inspection (#66). A branch a person drives keeps taking its inspection from the chain its pane's session carries.
- change
  file: docs/roadmap.ko.md
  section: 마일스톤
  from: 릴리스 0.0.3 뒤로 창에는 그 체인을 시작하는 것이 없기 때문입니다. 사람이 직접 모는 브랜치는 계속 그 칸의 세션이 싣는 체인에서 검수를 받습니다.
  to: 릴리스 0.0.3부터 마일스톤 4가 작업 화면에 새 검수를 줄 때까지(#66) 창에는 그 체인을 시작하는 것이 없었기 때문입니다. 사람이 직접 모는 브랜치는 계속 그 칸의 세션이 싣는 체인에서 검수를 받습니다.

## Removes

- nothing
  why: The work adds a start of the daemon's chain from the window, one condition of the order and the sheet's earlier inspections, and takes out no reader, copy or test pin. The sentences that said the window starts no chain are rewritten in place (*Scope* item 7, `## Rule changes`). The rule that a batch owes a round whatever its size adds a proofer's session for each batch sent after a round. It catches a close of the person's comment that does not hold, which no other party reads (G4), and no rule can go in its place.

Framed 2026-12-06 by framer, before the build.
