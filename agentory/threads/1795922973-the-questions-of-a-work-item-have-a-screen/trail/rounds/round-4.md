# Review round 4: 1795922973-the-questions-of-a-work-item-have-a-screen

```iadd
target: 388868d7, fixes 23c76ed8..388868d7
```

This is a verifying round after a merge of the base. It was read in a `git clone --no-local` of the branch at `388868d7` in the round's scratch directory, with the worktree's install linked into it. The base `origin/release/v0.3.0` stands at `42c82dcf`, which the branch holds. The range holds one merge, `aaf3b765` (executed: `git log --format='%H %P %s' -1 aaf3b765`, parents `23c76ed8` and `42c82dcf`). The code reviewed is the merge's resolution, which `git show --remerge-diff --ignore-submodules=none --format= aaf3b765` prints over nine paths: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/view.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots.ts`, `docs/design.md` and `docs/design.ko.md`. The branch's own commits of the range (executed: `git log --oneline --no-merges 23c76ed8..388868d7 ^origin/release/v0.3.0`) are `5e7dbea8`, the 24 shots, `e55d06b7`, their links, and `388868d7`, the closing memo's row of the shots. None of them changes code. What the merge brought from the base is #457's work, which its own pull request cleared, and this round reviews none of it; it holds this work's diff and records against the merged tree.

The records read whole at the target are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English, and no `agentory/parity.json` stands. #457's `frame/design.md` *Scope* items 2, 3 and 4 and its `frame/plan.md` *Overlap with the release* were read at `origin/release/v0.3.0`. Carried from earlier rounds and not established again: the five phase records, which are dated to their commits; round 3's confirmations of every unit the merge did not resolve by hand; and round 3's rows of *Not judged* on the stage with no pane and on the summary view. Round 3's finding 3 stands `deferred #482` and is not written up again.

The orchestrator's account of the merge was read as a claim. It claimed that `Daemon#tookOf` takes `readBranches`' result because `chain.test.ts`'s one-git-process case failed with #457's own read. `daemon.ts:5954` passes `item.baseBranch !== null && distance !== null`, and `daemon.ts:6026` reads the base branch only where that holds. A probe that restored #457's `commitNamed` read in the clone ran the case once, and it passed (*Probes*). So the failure was not reproduced here. The case reads git's processes over a chain's whole run, so one green run does not show that the old read never meets it. The change is judged on what it does (*Confirmations*), not on that claim. The other choices the prompt named were each read at the coordinates below.

## Findings

### 1. The frame says a line of a request not yet ready says "Its request is still being framed" wherever no stopped chain, machine wait or stage comes first, and the merged line says #457's sentence there first; no case holds where the two rules meet

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:96`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:121`, `apps/desktop/src/renderer/list.ts:175`, `apps/desktop/test/view.test.ts:6484`
evidence: read `apps/desktop/src/renderer/view.ts:2333-2344`, `apps/desktop/src/renderer/view.ts:328-339`, `apps/desktop/test/view.test.ts:2147-2196`, `apps/desktop/test/view.test.ts:6484-6513`; executed `git grep -n -o -F "not waiting for the machine and not at work in a stage" -- apps docs agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen`, `git grep -n -o -F "otherwise the sentence of its chain where the chain stopped" -- apps docs`, `git grep -n "took" apps/desktop/test/view.test.ts`
```

Why it matters: *Scope* item 6 says "A line whose request is not ready says "Its request is still being framed" where its chain is not stopped, not waiting for the machine and not at work in a stage". *User scenarios* row 7 says the same with the same three conditions. The merged `view.ts#lineText` checks #457's taken work after the stopped chain and before the machine (`view.ts:2338-2341`), and the request still framing comes last (`view.ts:2344`). So a work item whose request is not ready, whose chain did not stop and whose branch took another work item's unmerged commit says #457's sentence and waits (`view.ts:336`). It does not say that its request is still being framed. The merged order is right: the taken work needs the person, and a request still framing does not. The frame's condition list is what the merged tree contradicts, and the inspector reads *Scope* item 6 and scenario 7 as what the line does. The code comment at `list.ts:175` states the order too. The merge took #457's comment there, which lists the question, the stopped chain, the taken work, the machine and the stage, and leaves out the ready request's answers, which come second (`view.ts:2336`).

No case of the merged tree holds where the two rules meet. #457's cases at `view.test.ts:2147-2196` pin the taken work after the parked question and the stopped chain, with no request. This work's case at `view.test.ts:6484` pins the batch's words with no taken work. Each order the merge resolved, the ready request before the taken work and the taken work before "Its request is still being framed", is the merge's own, and an edit that swapped either would turn no case red. That is the *Regression test* row's `should` of `skills/code-review/SKILL.md` *Probes and regression tests*.

The two searches printed `frame/design.md:96`, `:121` and `list.ts:175`. The search for `took` in `view.test.ts` printed only #457's group and no case of the batch's describe. They are a sample under contract rules 12 and 19, since a statement of the order in other words escapes them. The window's words at `frame/design.md:236` name the sentence and no condition, and `changelog.md:9` lists the three sentences with no order, so neither is wrong.

```markdown
frame/design.md:96, *Scope* item 6, in place of "A line whose request is not ready says "Its request is still being framed" where its chain is not stopped, not waiting for the machine and not at work in a stage, and takes its state from what else the line reads.":
A line whose request is not ready says "Its request is still being framed" where its chain is not stopped, its branch took no other work item's unmerged commit (`view.ts#tookUnmerged`, #457), and it is not waiting for the machine and not at work in a stage, and takes its state from what else the line reads. A line whose request is ready says its batch's words before the sentence of such a commit.

frame/design.md:121, *User scenarios* row 7, in place of "a line of a request not ready, whose chain is not stopped, not waiting for the machine and not at work in a stage, says "Its request is still being framed".":
a line of a request not ready, whose chain is not stopped, whose branch took no other work item's unmerged commit, and which is not waiting for the machine and not at work in a stage, says "Its request is still being framed"; a line of a request not ready whose branch took such a commit says that commit's sentence and waits, and a line of a ready request says "Waiting for answers" before that sentence.
```

```ts
// apps/desktop/src/renderer/list.ts:175, the comment, in place of the line:
    // The second row's text is the branch while a search is typed, with the letters that match marked. A parked work item's is its first question, otherwise, where its request is ready, that it waits for answers, otherwise the sentence of its chain where the chain stopped, otherwise the sentence of the commit its branch took from another work item's unmerged work, otherwise that a session of it waits for the machine, otherwise the stage its chain runs, in short, and otherwise, where its request is not ready, that the request is still being framed.

// apps/desktop/test/view.test.ts, in describe("the batch of a request"), after the case at :6484 (it uses `routeOf7`, defined above that case):
  it("says the sentence of a branch that took another work item's unmerged commit in place of \"Its request is still being framed\", and \"Waiting for answers\" in place of that sentence once the request is ready, and the line waits in both (scenario 7, beside #457's line)", () => {
    const took: TakenWork = { at: "7c1e0d2f9a8b3c4d5e6f7a8b9c0d1e2f3a4b5c6d", commit: "4b9d2e1a0c3f5e6d7a8b9c0d1e2f3a4b5c6d7e8f", workItem: "1795388800-other", says: "Commit 7c1e0d2 took 4b9d2e1, a commit of the work item 1795388800-other that the base does not hold." };
    const said = (workItem: WorkItem, workItems: readonly WorkItem[]) => lineText(workItem, undefined, false, null, batchWait(workItem, workItems));
    const framing = [of(1, { questions: [routeOf7(1)], took }), of(2, {})];
    expect(said(framing[0]!, framing)).toEqual({ says: "took", text: took.says });
    expect(said(framing[1]!, framing)).toEqual({ says: "batch", text: "Its request is still being framed" });
    expect(workItemEntries(framing, [], KINDS).map(({ line }) => line.state)).toEqual(["waiting", null]);
    const ready = [of(1, { questions: [routeOf7(1, { since: 50 })], took }), of(2, { noBatch: "None." })];
    expect(said(ready[0]!, ready)).toEqual({ says: "batch", text: "Waiting for answers (1 question)" });
    const entries = workItemEntries(ready, [], KINDS);
    expect(entries.map(({ line }) => line.state)).toEqual(["waiting", "waiting"]);
    expect(lineSince(entries[0]!.workItem, entries[0]!.session, entries[0]!.waits ?? null)).toBe(50);
  });
```

The case was not run here. The fix pass shows it red as contract rule 15 asks: once with the `took` arm of `lineText` moved after the arm of the request still framing, and once with it moved before the ready request's arm.

```iadd
verdict: deferred #484
answer: Two homes, as the last row of `frame/plan.md` *Judgments of the run* gives them, since the rounds had stopped. The frame's side is fixed at `75afd11d`: *Scope* item 6 (`frame/design.md:96`) and *User scenarios* row 7 (`frame/design.md:121`) say that a line of a request not yet ready whose branch took another work item's unmerged commit says that commit's sentence and waits, and says "Its request is still being framed" only where no such commit, stopped chain, machine wait or stage comes first, as `renderer/view.ts#lineText` does since the merge `aaf3b765`. The code's side, the comment at `renderer/list.ts:175` and a case of a line whose request waits beside taken work where `test/view.test.ts:6484` stands, is #484's, with the refusal of taken work that holds a request's other work items as framing, which the round left unjudged.
```

### 2. *Overlap with the release* holds no row of #457, though the merge resolved nine paths where the two works meet and rewrote #457's `Daemon#tookOf`

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:115`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:117`
evidence: executed `git grep -n -F "#457" -- agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen ':!agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/trail'`, `git show --remerge-diff --ignore-submodules=none --format= --name-only aaf3b765`, `grep -n "section:"` over both frames; read `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/design.md:36`, `agentory/threads/1795962753-the-daemon-names-a-merge-of-an-unmerged-branch/frame/plan.md:60`, `apps/desktop/src/daemon/daemon.ts:5954`, `apps/desktop/src/daemon/daemon.ts:6026`
```

Why it matters: the section states where this work meets the merged code of each work item it names, and the inspector reads it as the account of those meetings. The search for `#457` outside `trail/` printed one line, `gaps.md:15`, the row of the shots. The plan names #457 nowhere. Yet the merge resolved by hand `view.ts#inboxLine`, `#lineSince` and `#lineText`, `list.ts`, the screenshot scene and its views, and both editions of `docs/design.md` *A pull request that changes the window carries its screenshots*. It also changed a unit of #457's own: `Daemon#tookOf` now takes whether the base branch names a commit from the read of the repository's branches (`daemon.ts:5954`, `:6026`), where #457's *Scope* item 2 names `worktrees.ts#commitNamed`. Both frames also add a paragraph to `docs/architecture.md` *Code runs the order, the orchestrator judges* and `docs/product.md` *Foundation*, each in both editions. #457's plan holds its row of this work (`frame/plan.md:60` of #457's directory), and this work's holds none of #457. The sentence "Merge order:" at `:117` lists #453 with the merge that brought it, and not #457 with `aaf3b765`. The row that #453's merge brought is the model the fold of `98313b24` followed.

```markdown
frame/plan.md, *Overlap with the release*, a row after the row #453:
| #457 | `renderer/view.ts#inboxLine`, `#lineSince` and `#lineText`, where #457's taken work and this work's request each give the line its state and its text; `renderer/list.ts`, the line's second row; `daemon.ts#readBranch` and `#tookOf`; `test/screenshots.ts#VIEWS` and the scene of `test/screenshots.test.ts`; `docs/design.md` *A pull request that changes the window carries its screenshots*, both editions; `docs/architecture.md` *Code runs the order, the orchestrator judges* and `docs/product.md` *Foundation*, both editions, to each of which both works add a paragraph | #457, merged | The branch holds it since the merge `aaf3b765`. A line waits for an open question of a ready request and for taken work alike. Its text gives the parked question, then the ready request's answers, then the stopped chain, then the taken work, then the machine and the stage, and "Its request is still being framed" after them, so a sentence that needs the person stands before one that does not (*Scope* item 6). `Daemon#tookOf` reads the base branch where the read of the repository's branches found its ref (`worktrees.ts#readBranches`), in place of the `git rev-parse` of `worktrees.ts#commitNamed` that #457's *Scope* item 2 names. A stored base branch is a local or a remote branch by its name (`worktrees.ts#Worktree`, its `baseBranch`), so both reads name the same branches |

frame/plan.md:117, in place of the sentence:
Merge order: #372, #50, #51 and #52, which the branch holds since `9d83af3f`, #453, which it holds since `98313b24`, and #457, which it holds since `aaf3b765`, then #53, then #129.
```

```iadd
verdict: fixed 75afd11d
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:96`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:121`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:142`
answer: Fixed in the records by `75afd11d`: *Overlap with the release* gains a row of #457, naming `renderer/view.ts#inboxLine`, `#lineSince` and `#lineText`, `renderer/list.ts`, `daemon.ts#readBranch` and `#tookOf`, the screenshot run's views and scene, and the policy sections both works add a paragraph to, and a row of #456, which `e75716f7` merged with no hand resolution; the merge order names #457 at `aaf3b765` and #456 at `e75716f7`. The same commit holds finding 1's frame side (`frame/design.md:96`, `:121`) and the orchestrator's row on round 4 (`frame/plan.md:142`). No code changed.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: row 5h (`frame/plan.md:52`), the judgment of the run at `frame/plan.md:138` and the quote at `pr.md:11` say that a work item made from an issue with its route left to the orchestrator is judged with nothing built, and name row 5f for where a judgment reads a build. Round 3's search, run again over `apps`, `docs` and the work item outside `trail/`, prints nothing (executed: `git grep -n -i -F "work item a hand-over makes"`, exit 1). Each quote of `pr.md` stands once in the file it names (executed: a count of each quote in its file, each 1).

```iadd
confirms: round-3#2
```
What holds: the row #51 at `frame/plan.md:112` says that an answer naming another route takes the judgment out with its block and an answer taking the judged route keeps both, as `Daemon#reroutingOf` does (round 3's read of `daemon.ts`, which the merge did not resolve by hand). The old cell's words are gone (executed: `git grep -n -F "A judgment the person answers is taken out with its block"` over the work item outside `trail/`, exit 1).

What matched: `Daemon#tookOf` against #457's rule of leaving out a base branch that names no commit. `distance` is null where the read of the repository's branches lists no ref the base's name reads as (`worktrees.ts:342-344`), and where `baseDistance` finds none for a work item with no branch yet (`worktrees.ts:916-919`). So `baseNamed` is false for a deleted, renamed or pruned base, as `commitNamed` was. A stored base branch is a local or a remote branch by its name (`worktrees.ts:72`), which both reads name alike. The reads differ only where git fails to count against a ref that stands, on the fallback of `readBranches` (`worktrees.ts:359-361`). There the line reads against the base commit alone, as #457's rule reads a base that names nothing. #457's two cases pass on the merged tree (executed, *Probes*). No case of #457's pins the arm that keeps a base branch that names a commit, at the base or after the merge (read: #457's *User scenarios* row 5 and the cases `git grep "of #457)"` lists). That gap is #457's, and it stands as it stood before the merge.

What matched: `inboxLine` waits for a parked question, a stopped chain, a ready request and taken work (`view.ts:336`), the union of the two sides' conditions. `lineSince` gives no time for a ready request with no question of the work item's own, nor for taken work (`view.ts:365-366`), as each side's docstring and cases say. `lineText`'s order follows both frames: this work's ready request comes before the stopped chain, and #457's taken work after the parked question and the stopped chain (#457's *Scope* item 4). The merge chose only where taken work and a ready request stand against each other, which finding 1 weighs. `view.test.ts` passes whole on the merged tree (executed). `list.ts:174-176` passes `waits` to both `lineSince` and `lineText`, as this work's side did.

What matched: the scene and its views. `WORK_ITEMS` holds sixteen work items, and `STORED` names the first nine in their order: the six of the base, #457's took item seventh, and the request's two eighth and ninth (`test/screenshots.test.ts:225-242`, `:411`). The ids the run computes from titles follow that order. `repositories.json` gets `nextWorkItemId: STORED.length + 1` and `nextRequestId: 2` (`:1252`). `VIEWS` holds 32 views, `took` after `frame` (`test/screenshots.ts:11`), and the count case's 192 files are 32 views in six theme appearances (`test/screenshots.test.ts:601-603`, read). The paragraph of the scene counts sixteen in both editions (`docs/design.md:540`, `docs/design.ko.md:540`), and its list of sixteen kinds names the took item and the request's two. The list of views at `docs/design.md:538` names the question screen, the view whose batch waits, the took view and the form with two issues picked, in `VIEWS`' order, in both editions. The documents' leg passes (executed). The list leaves out the view `frame`, as both parents' lists already did (read at `42c82dcf` and `23c76ed8`), so the merge did not make that gap.

What matched: the shots of `5e7dbea8`, read against `docs/design.md` *Components and their states*, *The voice of the window's words* and *Principles*. Nine of the 24 were opened: `night-watch-dark-inbox.png`, `night-watch-light-inbox.png`, `register-light-inbox.png`, `night-watch-dark-questions.png`, `register-light-questions.png`, `night-watch-light-batch.png`, `desk-dark-batch.png`, `night-watch-dark-issues-picked.png` and `desk-light-issues-picked.png`. That covers each view in a dark and a light appearance, and each theme. The inbox lists sixteen lines under "Needs you 7", "Working 2", "Finished 2" and "Asleep 5". The took item waits with "Commit 14315bc took 2502e9e, a commit of the work ..." cut at the list's width, as the row *A line of the inbox* says. The request's two lines say "Waiting for answers (1 question)" and "Waiting for answers (2 questions)", and the sidebar's "Questions" counts 1. The question screen opens with "3 questions for 2 work items", the route question with no "Another answer", and the framer's two with it. The view of the request's first work item holds "Waiting for your answers" with "Answer the questions". The form with two issues picked hides "Name", "Branch" and "Open" and reads "Create 2 work items". The judged-direct line, "Reword the hero's two lines", is now the fifth under "Asleep" and falls below the inbox's fold. Neither `docs/design.md` nor `test/screenshots.ts#VIEWS`' docstring nor #453's frame (its *User scenarios* row 11 asks for the view's shot) says the inbox's shot holds that line, so no text is contradicted. The 24 files at HEAD are those of `5e7dbea8` (executed: `git diff --stat 5e7dbea8 HEAD` over `screenshots/`, nothing). `gaps.md` links each by the full id `5e7dbea80b936b36dfbf65296debb5e541458c62` (executed: `grep -c`, 24).

What matched: the rest of the merge's resolution. `chain.ts:49-50` and `daemon.ts:10` import both sides' names (`JUDGED_LABEL`, `TakenWork`), and `daemon-inbox.test.ts:19` both sides' functions (read). The header comments of `test/screenshots.test.ts` and the docstrings of `WORK_ITEMS` and `STORED` say the order above.

The merge added no test case. The count case's numbers are its only test change, and they hold as read above. The test files declare no `TARGET` for `agentic layout --pairs` to read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole tree and the built-app files that `gaps.md` *Not verified* lists, labelled `unverified` there. The label is honest: the merge and the three commits after it claim no broad run, and none stands on the branch. This round ran one logic file whole, two filtered `pty` files and the documents' leg, each under the machine's lock. With this round's findings closed, the orchestrator's broad run comes due, and then the inspector's spawn. | `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:7-16` | the orchestrator, at the broad gate |
| Whether a work item of a request that holds no batch yet, whose branch took another work item's unmerged commit, should leave its request. `Daemon#whyNoChain` refuses its start with #457's sentence before it reads the batch (`daemon.ts:4417-4418`), so neither its judgment nor its frame runs. A refusal writes no stopped chain, so `Daemon#chainSet`'s leave does not reach it. Its request then stays not ready, and the other work items' lines say "Its request is still being framed" while nothing frames, until the person rebuilds the branch or archives the work item. Neither frame states this meeting. It needs a creation from an issue on a picked branch that already took such a commit, or such a merge before the first judgment. | `apps/desktop/src/daemon/daemon.ts:4417-4431`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:89` | the orchestrator, as a fold of *Scope* item 4 or as an issue |
| `test/screenshots.test.ts`'s cases that need no app, among them the count of 192 files. The session's permission check refused `node scripts/test-in-electron.mjs test/screenshots.test.ts` in the clone, read as the screenshot run the machine rule bars. The count was read instead (*Confirmations*). | `apps/desktop/test/screenshots.test.ts:601-603` | the orchestrator, at the broad gate |
| The stage of a work item with no pane draws on `--terminal-ground`, dark in both appearances, carried from rounds 1 to 3 and seen again in `night-watch-light-batch.png` of `5e7dbea8`. | `apps/desktop/src/renderer/index.html:429` | the orchestrator |
| Whether the summary view's body changed with the scene's request and its took item, carried from rounds 1 to 3. The summary's shot is not among the committed files, and the screenshot run is barred to this round by the machine rule. | `apps/desktop/src/renderer/view.ts`, `apps/desktop/test/screenshots.ts` | the orchestrator, with one screenshot run |

## Probes

Every run below was made in the clone in `apps/desktop`, unless it names the repository's top, each under the machine's lock. The one probe edit restored #457's read in the clone's `daemon.ts:6026` through the `Edit` tool, and a second `Edit` put the line back before the next run; `git status --short` then listed only the two links to the install.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view.test.ts` | 683 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts -t "with one git process at its start"`, at the target | 1 passed, 149 skipped |
| The same command, with `daemon.ts:6026` reading the base through `commitNamed(item.worktree, item.baseBranch)` as #457 did | 1 passed, 149 skipped: the failure the merge's account names did not show in this one run |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "scenario 5 of #457"`, at the target | 2 passed, 113 skipped |
| `node scripts/documents-check.mjs`, from the repository's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
