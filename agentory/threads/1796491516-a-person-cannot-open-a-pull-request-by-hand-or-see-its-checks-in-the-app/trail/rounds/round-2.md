# Review round 2: 1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app

```iadd
target: 1b6c834f780533b1cdbc8e50e1cb3c4f2574f4ba, fixes dc3720a7..1b6c834f
```

This round reads `dc3720a7..1b6c834f`: the fix pass of round 1 (`4e08ae25` to `4b393231`), the merge of the release branch at `96b96921`, phase 3 (`0de8304e`, `fb0b336c`, `0c7952ea`, `05b13320`) and the orchestrator's row of phase 3's leftovers in `frame/plan.md` *Judgments of the run* (`1b6c834f`). The merge was read by its resolution, `git show --remerge-diff 96b96921`, whole: the twelve paths it resolved, `daemon-handlers.ts`, `daemon.ts`, `renderer.ts` and `protocol.ts` among them, and the screenshot files. The paths git merged on its own were not read line by line; they are #63's, #65's and #66's code as each merged, which their own rounds read.

Carried from round 1 as coordinates and not judged again here, since the range does not change them: the check reads the prefix at the base and never at the head (round 1 *Confirmations*, question 2), the press's order of re-read, push and store (question 3), and the row-9 refusals that owe no case (question 6). Re-derived at the target: each close of round 1, by its `evidence: executed` lines run again; the hotfix arm's `head_cleared`; every verdict on phase 3 and on the merge's resolutions.

The verdicts on the leftovers the orchestrator's row hands to this round:

- "First inspection" never stands beside the refusal, and no frame text is owed for it. *Scope* item 9, acceptance row 3 and H7 each name #66's control where #66's H2 offers it, as a condition. `inspectionOffer` gives `"first"` only for an open pull request (`apps/desktop/src/shared/new-inspection.ts`, the line that returns `{ offers: "first" }`), and `pullRequestOffer` gives nothing for an open one (`apps/desktop/src/shared/pull-request-offer.ts:35`), so the condition never holds for `"first"` there. The code draws #66's control wherever #66's H2 offers it (`apps/desktop/src/renderer/open-pull-request.ts:56`), which is H7 word for word. No reader acts wrongly on a condition that is never met, and the row's item (1) names it. The same holds of the `docs/design.md` row of the control, which names "New inspection" or "First inspection".
- The built-app case in a file of its own is sound as a test layout, since it needs its own app start with the roles' CLI on the login shell. The frame still names the other file, which is finding 2.
- A hotfix pull request opened under "stop before the pull request" needs no way of its own after the way back clears. Its body holds no inspection section, and the check names a body with no section as not read (`pr-check/skills/code-review/scripts/chain_check.py:2557`) and refuses nothing for it. Once the cleared head reaches the pull request by the person's push, the check passes as on any branch. Round 1's *Not judged* row said the check "refuses a body that holds none"; `chain_check.py#body` shows it does not. The same route leaves a pull request the press opened at a cleared head with a section that names an older verdict, which the check does refuse, and that is finding 3.
- The screenshot scene's count holds. `WORK_ITEMS` of `apps/desktop/test/screenshots-scene.ts` holds 21 entries at the target, and both editions say twenty-one. The list after the count describes twenty: it lacks #66's work item "Resize the avatars on upload". #66's `## Rule changes` adds a paragraph of its own on that work item to the same section of `docs/design.md`, so after the settle the section describes every work item. No reader of the paragraph acts wrongly on the missing member, so no finding is opened.

The merge's resolutions were read against both sides. Each kept both sides whole. The handler table takes `openPullRequest` and `chainStart`. The daemon's close waits for the presses under way and for `commentsSent`. The renderer answers `pullRequestOpened` and `inspectionStarted`, and its `error` handler asks `takeOpenRefused` and `takeInspectionRefusal` each by its own request. The protocol's index names `protocol-open-pull-request.ts` beside #66's `new-inspection.ts`. The cases' field lists carry `hotfix` and `lineComments`. The screenshot run lists #66's views before this work's two and counts 354 shots. No resolution dropped a line of either side.

## Findings

### 1. The way back's built-app case presses "Open pull request" without waiting for the chain to rest, and presses elements it has not waited for

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/open-pull-request-way-back-view.test.ts:85`, `apps/desktop/test/open-pull-request-way-back-view.test.ts:94`, `apps/desktop/test/open-pull-request-way-back-view.test.ts:99`, `apps/desktop/test/open-pull-request-way-back-view.test.ts:105`, `apps/desktop/test/open-pull-request-view.test.ts:32`
evidence: read `apps/desktop/test/open-pull-request-way-back-view.test.ts:67-106`, `apps/desktop/test/open-pull-request-view.test.ts:28-33`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:155`, `apps/desktop/src/daemon/daemon-chain-run.ts:270-274`, `apps/desktop/src/daemon/daemon-chain-run.ts:309-354`, `apps/desktop/src/daemon/daemon-chain-run.ts:409`, `apps/desktop/src/daemon/daemon-reads.ts:181`, `apps/desktop/src/renderer/view/open-pull-request.ts:44`, `apps/desktop/src/renderer/column.ts:305`, `apps/desktop/src/daemon/chain/says.ts:114`, `apps/desktop/test/built-app.ts:470-475`
```

Why it matters: the case is the run on the real path of *Done when* 3, and on a slow runner it can fail without any defect in the code. The press refuses while the daemon's chain of the work item runs (`daemon-open-pull-request.ts:155`). The case presses "Open pull request" at line 105 after the wait at line 99. That wait reads the inspection's head "Cleared at", the control enabled, and #66's control gone. None of these says the chain rested. The window's control stays pressable while a chain runs (`view/open-pull-request.ts:44`). #66's control is hidden both while the chain runs and once the head is cleared. The window learns "Cleared at" from a read of the branch, which the commit poll makes every 3 seconds (`daemon-reads.ts:181`). After the inspector's commit, the chain's loop runs several reads of git (`daemon-chain-run.ts:309-354`) before it rests and leaves `chains` (`:409`). A poll that falls inside that window shows "Cleared at" while the chain still runs. The press is then refused, "the chain of work item 1 runs", and the wait at line 106 fails after 30 seconds.

Two presses do not wait for the element they press, which the spawn prompt's lesson from the hosted runner asks of each press. Line 85 clicks the work item's line in `#repositories`, and the only wait before it is "a screen in front" at line 67. `BuiltApp.click` reads the element's box at once (`built-app.ts:470-475`), so a line not drawn yet throws. Other built-app cases wait for the line first (`apps/desktop/test/daemon-restart.test.ts:146`, `apps/desktop/test/approval-line.test.ts:534`). Line 98 presses "New inspection", and its last wait for that button was at line 88, before the refusal at line 94. The phase 3 record says "Before each press, the case waits for the element it presses: the work item's line". Line 85 does not.

The class was listed by reading each `app.click` in this work item's two built-app files, with the wait before it. Of the way back's file, lines 85, 98 and 105 lack the wait the press needs, and line 93's press is waited for at line 88. Of `open-pull-request-view.test.ts`, line 32 clicks an inbox line after a wait for the inbox screen alone, and lines 89, 100 and 112 are waited for. The screenshot run's views click lines the same way, and they are not this list: they are the run's, not a case's.

```ts
// apps/desktop/test/open-pull-request-way-back-view.test.ts, before line 85
await app.until(`document.querySelector('#repositories button[data-work-item="1"]') !== null`, `the line of ${TITLE} in the sidebar`, 30_000);

// line 94, the wait for the refusal, which also waits for the control line 98 presses
await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(refusal)} && !document.querySelector('[data-pull-request-act="open"]').disabled && ${SHOWN} && !${WAY_BACK}.querySelector("button").disabled`, "the daemon's refusal under the control, with New inspection beside it");

// line 99, the wait before the press of line 105. The foot's sentence of the chain (`#inspection-says`, `column.ts:305`)
// reads the rested chain's `clearedSays` only once `rest` stored it, and the daemon leaves `chains` in the same turn
// (`daemon-chain-run.ts:354`, `:409`), so the press finds no chain running.
await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.getElementById("inspection-says").textContent.startsWith("The inspector cleared ") && ${OFFER} && ${SAYS}?.startsWith("The head commit \`") && ${GONE}`, "the inspection cleared again with the chain rested, the control offering the cleared head, and New inspection and its place drawn as nothing in the section", 120_000);
```

```ts
// apps/desktop/test/open-pull-request-view.test.ts, openView, in place of the wait at line 31
await app.until(`document.getElementById("inbox-screen").hidden === false && document.querySelector('#inbox-lines button[data-work-item="${String(workItemId)}"]') !== null`, `the inbox with the line of ${title}`);
```

The sentence of the phase 3 record that claims the wait for the line is in a record no later step acts on, and the fix pass owes it nothing.

```iadd
verdict: fixed 08713bf960944da84988a63dd13f41fe19304686
answer: The class was listed from every act the two files make on the window, by `grep -n "app\.\(click\|cdp\|evaluate\)"` over both, each read with the wait before it. In `open-pull-request-way-back-view.test.ts`, the click of the work item's line (round 2's line 85) now waits up to 30 s for the line in `#repositories`. The press of "New inspection" (line 98) is waited for by the refusal's wait, which now also asks that the control shows and its button is enabled. The press of "Open pull request" after the chain (line 105) now waits too for the foot's `#inspection-says` to read "The inspector cleared ". `daemon-chain-run.ts` sets that sentence in `rest` (`clearedSays`), in the same turn whose `finally` takes the chain off `chains`, and the press refuses only while the chain is there (`daemon-open-pull-request.ts:155`). The press at line 93 was already waited for at line 88. In `open-pull-request-view.test.ts`, `openView` now waits for the inbox line it clicks (line 32). Its click of `#nav-inbox` (line 30) presses a button of the page's own markup in `index.html`, which stands once a screen is in front (line 71), and the presses at lines 89, 100 and 112 were already waited for through `OFFER`. The race was seen red in a scratch clone at `bc5cf907`. `agentic mutate` held the chain's cleared rest for 8 s, with `await new Promise((r) => setTimeout(r, 8000));` before `if (step.is === "cleared") return rest(` in `daemon-chain-run.ts`. Under that hold, the case as `bc5cf907` holds it failed after 52.7 s with "the window never showed the pull request in place of the control", the wait after line 105. The case of this commit passed in 15.4 s. The file's hash `6353bf8b` stood before and after each run. No `PROBE_LATE_FRAMES` stands in a tree this pass reads, since #964 is still an issue, so the hold stood in its place. Phase 3's sentence "Before each press, the case waits for the element it presses: the work item's line, …" (`trail/phases/phase-3.md`, *Each wait stands before a press or a read.*) was false of `bc5cf907` for the line and is true of this commit. A fix pass edits no phase record (`skills/implement/fix-pass.md`), so the sentence stands as written.
```

### 2. The frame names `open-pull-request-view.test.ts` for the built-app case of #66's control, which stands in another file

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:52`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/plan.md:58`
evidence: executed `git grep -n -F "open-pull-request-view.test.ts" -- agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame`; read `apps/desktop/test/open-pull-request-way-back-view.test.ts:1-15`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/plan.md:87`
```

Why it matters: *Scope* item 13 places "the built-app cases of the control" in `apps/desktop/test/open-pull-request-view.test.ts`. Phase 3's *Verified by* cell in *Phases* names the run of `test:app` "with `apps/desktop/test/open-pull-request-view.test.ts` among its files" for *Done when* 3 on the real path. The case of #66's control beside the refusal stands in `apps/desktop/test/open-pull-request-way-back-view.test.ts`. The orchestrator's runs on the real path and the inspector read the *Verified by* cell for which file shows *Done when* 3. A reader who opens the named file finds no case of #66's control and no lapsed work item. The correction stands only in item (3) of the *Judgments of the run* row of phase 3, beside the two sentences it corrects, so both stay for the next reader to choose between. The rule against writing a correction beside the sentence it corrects is contract rule 19.

The `git grep` printed `frame/design.md:52` (*Scope* item 13) and `frame/plan.md:58` (phase 3's cell), which the fix owes. It also printed lines that stay true: `frame/design.md:90` (acceptance row 1, a case of phase 2's that stands in that file), `frame/design.md:172` and `:177` (the `check:` lines of the rule change on `docs/product.md`, whose file holds cases of the clause), `frame/plan.md:57` (phase 2's cell) and `frame/plan.md:87` (the row that names the move). It runs on one file name, so it is a sample. Acceptance row 3 names "the built-app case of phase 3" and no file, so it stays.

```markdown
<!-- frame/design.md:52, *Scope* item 13, its last clause in place -->
and the built-app cases of the control in `apps/desktop/test/open-pull-request-view.test.ts`, but the case of #66's control beside the refusal, which needs an app start of its own with the roles' CLI on the login shell, in `apps/desktop/test/open-pull-request-way-back-view.test.ts`.
```

```markdown
<!-- frame/plan.md:58, phase 3's *Verified by* cell, its run of the built-app files in place -->
`OWLERY_BACKGROUND=1 pnpm run test:app` with `apps/desktop/test/open-pull-request-way-back-view.test.ts` among its files, through the launcher's turn;
```

Item (3) of the *Judgments of the run* row of phase 3 is the orchestrator's to rewrite once the fold lands. It states the decision and its grounds, and the frame then carries the fact.


```iadd
verdict: fixed 60799893cd0ec07ea2a5b56d48d7d36dd73f52a4
answer: The orchestrator's fold rewrites *Scope* item 13 of `frame/design.md` to name `apps/desktop/test/open-pull-request-way-back-view.test.ts` for the built-app case of #66's control beside the refusal, beside the control's cases in `open-pull-request-view.test.ts`, and phase 3's *Verified by* cell of `frame/plan.md` to name that file among `test:app`'s.
location: `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md`
```

### 3. Nothing keeps a pressed pull request's body in step after a later inspection where the routing sends the chain to no pull request

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/shared/pull-request-offer.ts:35`, `apps/desktop/src/daemon/chain/pull-request.ts:22-26`, `apps/desktop/src/daemon/pull-request-send.ts:117-125`
evidence: read `apps/desktop/src/shared/pull-request-offer.ts:33-42`, `apps/desktop/src/daemon/chain/pull-request.ts:13-26`, `apps/desktop/src/daemon/daemon-chain-run.ts:353-354`, `apps/desktop/src/daemon/pull-request-send.ts:85-125`, `pr-check/skills/code-review/scripts/chain_check.py:2528-2570`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/plan.md:35`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:73`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame/design.md:96`
```

Why it matters: the frame chose that the press opens a pull request whatever `Destination` the routing names (`frame/plan.md:35`). It did not decide what keeps that pull request's body in step once a later inspection clears the head. #66's way back now gives that later inspection. The build's choice shows in two places. The chain's pull request stage, which rewrites an open pull request's inspection section (`pull-request-send.ts:117-125`), runs only where `Destination` reads "open the pull request" (`chain/pull-request.ts:22-23`). The press offers nothing for a stored pull request that is open (`pull-request-offer.ts:35`). So under "stop before the pull request" nothing in Owlery rewrites the body or pushes the new head.

The reader that breaks is the check `inspection`, and the person who reads it. Take a person who presses "Open pull request" at a cleared head under that route. A later commit lapses the inspection, and "New inspection" clears the new head. The person pushes that head from the view (#63) or a terminal. The body's inspection section still holds the first verdict block. The check refuses a section whose block matches no newest verdict block (`chain_check.py#body`, the docstring at lines 2537-2543), so it fails, "The records are refused", or on a hotfix branch concludes neutral with other refusals. A pull request the chain opened for the same head is rewritten by its stage and passes. That is the difference *Done when* 11 asks the work to remove (`frame/design.md:73`). The only way left to the person is to edit the body on GitHub by hand.

A hotfix pull request opened the same way holds no inspection section, and the check names a body with no section as not read (`chain_check.py:2557`). Once the person pushes the cleared head, it passes as acceptance row 7 says (`frame/design.md:96`). Only the pull request opened at a cleared head breaks.

```text
The choice the frame leaves open: once a pull request the press opened stands open, and a later
inspection clears a new head under a routing whose Destination is not "open the pull request",
which party, if any, pushes that head and rewrites the body's inspection section, its section of
the screenshots' links and its back's section, as the chain's stage does for a routing that sends
the work to a pull request. The readers that need the answer are the check `inspection` on the
pull request's head, the window's control, which offers nothing for an open stored pull request
(H5), and the person reading the pull request's checks.
```

```iadd
verdict: fixed 66db1b3abac101e593240031675dbe2bb81aefdc
location: `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/test/daemon-open-pull-request.test.ts`, `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/changelog.md`
answer: The watch now keeps the body in step, and nothing else changes. That is commit `faa9029b4857a65db0e5f2943e6666c01c500e8d`, then this commit, then `9a8b33c67`'s case of a closed pull request. `daemon-pull-request.ts#PullRequestSubject.readPullRequest` calls `followHead` for an open stored pull request whose head on GitHub is not the commit the daemon sent. `followHead` acts only where three things hold: the last read of the branch found that commit at the branch's head, its inspection cleared, and the worktree holds the records' folder. It then lists the branch's open pull requests. Where exactly one stands, it replaces that body's inspection section, its section of the screenshots' links and its back's section with those of the cleared head, through `pull-request-send.ts#followCleared`, which shares `replaceSections` with `sendHead`'s tie of an open pull request. It sends the body with `gh pr edit`, pushes nothing, and stores that head as the commit sent. It runs whatever `Destination` the routing names. Under "open the pull request", the chain's stage pushes and rewrites first, so the watch finds the head already sent. A failed rewrite is logged, the body stays, and that head is not tried again. The round's example, the stage rewriting the body without a push under a routing that sends the chain to no pull request, was not taken. That stage runs once the inspection clears, before the person pushes, and its `gh pr edit` fires `edited`, so the check runs again at the pull request's old head. There, the newest verdict block is the first one, and the check that passed would refuse until the person pushed. Following the head GitHub carries rewrites the body only once body and head agree, as the push-then-edit of a pull request the chain opened does. The cases in `daemon-open-pull-request.test.ts` were seen red in a scratch clone with `agentic mutate`, the hashes of `daemon-pull-request.ts` (`b4fe4296`) and `pull-request-send.ts` (`3d02f1c5`) unchanged after each run. The lines below are those of the file at the commit of the close blocks. With the watch's call taken out, the case is red at line 329, the wait for the rewritten head. With the head check dropped, it is red at line 320, an edit at a cleared head GitHub did not carry. With the cleared check dropped, it is red at line 315, an edit at a lapsed head. With the check of a head already tried dropped, it is red at line 357, after four tries, and with the mark of a failed head dropped, red at the same line. With the count of open pull requests dropped, it is red at line 326, an edit beside a second open one, and with the head stored as sent without a rewrite, red at the same line. With the open state's check dropped, it is red at line 371, an edit of another open pull request the work item does not store, once the closed case stood. The mutant that drops `if (directory === null) return read;` survives. `workItemDirectory` is null only where the working tree lacks the one records folder of the branch, while the cleared head holds it. There the guarded code and the mutant both send no body, since the mutant's `clearedBody` throws inside the `try`. The mutant differs only in marking that head as tried, so it is not rewritten once the folder is back. The guard also keeps the type of `clearedBody`'s directory. The H-rows hold as written: H5 still offers nothing for an open stored pull request, and H4's messages are unchanged. A hotfix pull request whose branch later carries a pushed cleared head gets the sections as well, as the press's tie of an open pull request at a cleared head gives them (acceptance row 8). `renderer/view/hand-git.ts#pushedSays`, which says a pressed pull request's check fails "until a new inspection clears it", now holds under a routing that stops before the pull request too. `docs/architecture.md` *Records are committed to the repository* says "The daemon rewrites both sections each time a cleared inspection sends the stage to an open pull request, so neither falls behind the records.", which is still true but no longer the whole rule. A fix pass writes no new operation of the frame's `## Rule changes` (`agents/crafter.md`, *Before you hand back*), so the orchestrator owes a `change` there, of that file and section, with `from:` that sentence and `to:` "The daemon rewrites both sections each time a cleared inspection sends the stage to an open pull request, and each time its watch reads an open pull request at a head the daemon did not send that is the branch's head and holds a cleared inspection, so neither falls behind the records whatever `Destination` the routing names.", with its `check:` `apps/desktop/test/daemon-open-pull-request.test.ts`. The orchestrator owes the same `change` of `docs/architecture.ko.md` *기록은 저장소에 커밋합니다*, with `from:` "검수가 합격해 이 단계가 열린 PR에 다시 올 때마다 데몬은 두 구역을 모두 다시 쓰므로, 어느 쪽도 기록보다 뒤처지지 않습니다." The changelog's bullet of the press at a cleared head says the pull request follows a later cleared head the person pushes. Three statements of the frame, which a fix pass does not write, now differ from HEAD. *Done when* 11 of `frame/design.md` names only the body the press sends, and HEAD also has the watch keep that body in step after a later cleared head the person pushes. *Done when* 7 says "#66's way back pushes the cleared head to the open pull request", which holds only where `Destination` reads "open the pull request": under any other routing the person pushes it, and the watch then rewrites the body. Item (4) of phase 3's row of `frame/plan.md` *Judgments of the run* says a hotfix pull request the press opened under "stop before the pull request" "keeps no inspection section after the way back clears", which HEAD holds only until the person pushes the cleared head. `gaps.md` *Not verified* gains the run of this rewrite on GitHub and the surviving mutant, each with who answers it.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `summary` opens a hotfix summary with `HOTFIX_SAYS` and then `HOTFIX_REFUSED` where the check refused something, or `HOTFIX_NOT_JUDGED` where it refused nothing (`pr-check/skills/code-review/scripts/chain_check.py:3406-3408`). A ready pull request reaches exit 1 only with problems, and the pass as not judged only with none (`chain_check.py#judged_outcome`, from line 3313), so the tail follows the outcome in each case. `main`'s notice prints the sentence with no tail (`:3494-3495`). The rerun of the finding's `git grep` printed `HOTFIX_REFUSED` and the first lines of the three cases of a refused pull request, at `pr-check-hotfix.test.ts:80`, `:134` and `:170`. The undeclared case no longer appears among them. `pr-check-hotfix.test.ts` passed, 7 of 7. Executed.

```iadd
confirms: round-1#2
```
What holds: `outcome` titles a hotfix branch `HOTFIX_CLEARED_TITLE` where `head_cleared` holds and `HOTFIX_TITLE` otherwise (`chain_check.py:3297-3310`). The close names the terms of the paste-ready condition it left out as equivalent. That claim holds. Outside `--inspecting`, a list that does not read and a module the list leaves out each add an entry to that work item's `inspecting`, and a work item with any such entry is appended to `uncleared` (`chain_check.py:3171-3192`). A check that judged nothing holds no verdict blocks (`:3223`). H2 at `frame/design.md:111` names both titles, and so do both README rows and `pr-check/README.md`. The rerun of the finding's `git grep` printed `HOTFIX_TITLE`, `TITLE` of the case, both README rows and `pr-check/README.md:5`. The cleared-with-refusals case and the withheld and lapsed cases passed in the same run. Executed.

```iadd
confirms: round-1#3
```
What holds: the case at `apps/desktop/test/daemon-open-pull-request.test.ts:197` holds the refusal while a pane's stage stands. With the guard at `daemon-open-pull-request.ts:156` made `false && …`, together with round 1's mutant A, the case failed at `:205`, receiving `pullRequestOpened` (`## Probes`). Executed.

```iadd
confirms: round-1#4
```
What holds: the case at `apps/desktop/test/daemon-open-pull-request.test.ts:210` holds the press's own read of the inspection at the head. With `inspection` taken out of the object `pullRequestOffer` reads at `daemon-open-pull-request.ts:161`, the case failed at `:219`, receiving `pullRequestOpened` (`## Probes`). The other 8 cases passed under both mutants, as round 1 found for mutant A. Executed.

```iadd
confirms: round-1#5
```
What holds: `fileAtName` reads a line git answered `missing` as no file and any other object that is no blob as an empty text, which `hotfixPrefix` refuses as a text that does not parse (`apps/desktop/src/daemon/hotfix-prefix.ts:135-137`). That is the check's reading through `git show`. The case at `apps/desktop/test/hotfix-prefix.test.ts:93` runs both readers over each kind of tree entry in `PREFIX_OBJECTS`, which replaces round 1's scratch repository probe, and passed. The dialog's own read of the main checkout, which reads a folder as no file for every key, is #953's, named by the plan's row of phases 1 and 2. Executed.

```iadd
confirms: round-1#6
```
What holds: `README.md:85` and `README.ko.md:85` name the key and link to `docs/iadd.md` *The inspection and its check* for what it holds. The `to` texts on `docs/architecture.md` and its edition send the reader there too (`frame/design.md:181`, `:186`). The rerun of the finding's `git grep` printed the `to` at `frame/design.md:153`, which is the rule's home, the module's docstring at `hotfix-prefix.ts:5`, and round 1's own record. The run of `chain_check.py` over this record printed no line saying that a `to` repeats a passage. Executed.

What matched, phase 3 against *Scope* item 9, acceptance row 3 and H7: the refusal carries `wayBack`, the value `inspectionOffer` gives, or null (`apps/desktop/src/shared/pull-request-offer.ts:39-41`). The sentence names the pane's chain only where `wayBack` is null. The daemon's press reads the same offer from `workItemOf` with the inspection it read at the head (`daemon-open-pull-request.ts:161`), so its refusal and the window's sentence agree. The section's place `data-way-back` holds a control of #66's own (`apps/desktop/src/renderer/open-pull-request.ts:19-21`), drawn with the press's control (`:56`), and is drawn as nothing where that control is hidden (`apps/desktop/src/renderer/index.html:713`). `pull-request-offer.test.ts` and `view-open-pull-request.test.ts` passed, 10 of 10. Executed.

What matched: the merge's resolutions, read with `git show --remerge-diff 96b96921`, as the opening paragraph says. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds one subject, the root that builds each subject of the daemon and wires them. This range added only the handler table's argument and the close's wait for the presses beside #65's comments. At 993 lines it stands seven lines under the limit of 1,000, so the next subject's wiring will cross it.

One subject: `apps/desktop/src/renderer/index.html` still holds one subject, the window's page with its markup and style and no logic. `scripts/file-sizes.mjs` names it as an exception past the limit, and phase 3 added the place's and the control's style rules.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds one subject, the page's entry and its table of the daemon's messages. This work added one import, one handler of `pullRequestOpened` and one refusal's dispatch.

One subject: `apps/desktop/test/screenshots-views.ts` still holds one subject, how the screenshot run opens each view and waits for it. This work added the views `pull-request-offered` and `pull-request-hotfix` and widened the lapsed view's wait.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a lapsed work item's right column should hold "New inspection" twice, at the view's foot and in the pull request section about 130 pixels under it, as the committed shot shows. H7 and *Scope* item 9 place it there and the code follows them, so no rule of the frame is broken. Whether two equal buttons for one act serve the person is a judgment of design that no document of the policy root states. | `agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/screenshots/night-watch-dark-lapsed.png`, `apps/desktop/src/renderer/open-pull-request.ts:19-21` | The orchestrator, which may ask the owner |
| The broad gate and the full suite at the head the inspection reads. The suite is `unverified` here. | the whole tree | The orchestrator, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives |
| The built-app files, `open-pull-request-way-back-view.test.ts` among them. The spawn prompt asked for no `test:app` run, so this round ran none and read finding 1 from the code. | `apps/desktop/test/open-pull-request-way-back-view.test.ts` | The orchestrator, in its runs on the real path |
| The press against GitHub with the person's own `gh`, and GitHub's reading of a required neutral `inspection`. | `frame/questions.md` Q1 | A person, as Q1 and `gaps.md` name |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree, with the release branch at `15fe2247` | Named `apps/desktop/src/daemon/daemon.ts` at 993 lines (992 at the merge base), `apps/desktop/src/renderer/index.html` at 1673 (1655), `apps/desktop/src/renderer/renderer.ts` at 822 (817) and `apps/desktop/test/screenshots-views.ts` at 876 (861). Exit 0. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/pr-check-hotfix.test.ts test/hotfix-prefix.test.ts test/pull-request-offer.test.ts test/view-open-pull-request.test.ts`, in `apps/desktop` of a `git clone --no-local` of the worktree at the target, its file list checked as not empty | 4 files, 21 cases passed. Exit 0. |
| The same launcher over `test/daemon-open-pull-request.test.ts`, in a second clone at the target, with `daemon-open-pull-request.ts:156` made `false && …` and `inspection,` taken out of the object at `:161`. `git hash-object` of the file: `0ee8a474` before, `43ab76f1` mutated, and `0ee8a474` in the worktree after. | 2 of 10 failed, at `daemon-open-pull-request.test.ts:205` and `:219`, each receiving `pullRequestOpened` where the refusal was expected. Both mutants are killed. Exit 1. |
| The `git grep` lines of round 1's findings 1, 2, 3 and 6, run again in the clone at the target | As each confirmation above states. |
| `git grep -n -F "open-pull-request-view.test.ts" -- agentory/threads/1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app/frame`, in the clone at the target | Printed `frame/design.md:52`, `:90`, `:172` and `:177`, and `frame/plan.md:57`, `:58` and `:87`. |
| `awk` over `WORK_ITEMS` of `apps/desktop/test/screenshots-scene.ts`, counting its entries | 21. |
