# Review round 1: 1797483315-merge-offered-while-the-pull-request-stage-stopped

```iadd
target: e3b63eb4a against origin/release/v0.10.1
```

This is the work item's first round, so no fact is carried from an earlier round: every coordinate below was opened at the target.

## Findings

### 1. The policy now says the press merges only where the body carries the inspection, and a pull request Owlery found open is offered "Merge" whatever its body holds

```iadd
severity: should
kind: unforeseen defect
location: `docs/iadd.md:246`, `docs/iadd.ko.md:246`, `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`, `apps/desktop/src/shared/merge-offer.ts:10-13`, `apps/desktop/src/shared/merge-offer.ts:21`, `apps/desktop/src/renderer/view/merge-pull-request.ts:2-6`, `apps/desktop/src/renderer/view/merge-pull-request.ts:60-62`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:131-132`
evidence: read `apps/desktop/src/shared/merge-offer.ts:88`, `apps/desktop/src/daemon/daemon-pull-request.ts:655`, `apps/desktop/src/shared/protocol-github.ts:53`, `apps/desktop/src/daemon/pull-request-watch.ts:97-98`; executed `git grep -n -F "last sent with" -- docs apps/desktop/src`, `git grep -n -F "마지막으로 보낸" -- docs`, `git grep -n -F "carries its body" -- apps/desktop/src`, `git grep -n -F "sent no body with" -- apps/desktop/src`
```

Why it matters: the second refusal compares the pull request's `head` with its `pushed` (`apps/desktop/src/shared/merge-offer.ts:88`). `pushed` is not always a commit Owlery sent with a body. For a pull request the look found open, one a person or a pane's session opened outside the chain, `adopt` stores `pushed: viewed.head`, the head at the time it was found (`apps/desktop/src/daemon/daemon-pull-request.ts:655`), and `apps/desktop/src/shared/protocol-github.ts:53` defines the field that way. Owlery wrote no body for such a pull request. The watch rewrites the body only where `head` is not `pushed` (`apps/desktop/src/daemon/pull-request-watch.ts:98`), so while that head stands it never rewrites it. At a cleared head the offer therefore gives `cleared`, and a press merges it, whatever the body holds.

The change wrote the opposite into the policy. `docs/iadd.md:246` now says the press merges only where "that head is the commit Owlery last sent with the pull request's body, so the body carries that inspection". `docs/product.md:112` and the merge button's row of `docs/design.md:477` say the same, and so do their `.ko.md` editions and the comments listed on the `location:` line. `docs/iadd.md` item 7 is one of the invariants Owlery's code holds, so a reader takes from it that no merge pressed in the view lands with a body that does not carry its inspection. For an adopted pull request whose body a person wrote, that is false. It is the issue's own defect, a merge whose body does not carry the cleared inspection, reached through a head Owlery did not send with a body. That is the class `frame/plan.md` *Alternatives considered*, the first `chosen` row, gives the second refusal to cover under contract rule 12.

The frame holds two readings of this. *Scope* item 1 and the `to` of each operation of `## Rule changes` say "the commit Owlery last sent with its body". H1 says "the pull request's `head` is not its `pushed`". G2 itself names the adopted head as a `pushed`. The build kept H1 in the code and the `to` in the documents, so the two now disagree in the tree.

Owlery cannot tell an adopted `pushed` from a sent one without a new field of the protocol, which *Operational impact* rules out. So the fix below makes the documents and comments say what the code does. The adopted pull request's body then becomes a follow-up issue for the orchestrator to file. The issue's *Done when* accepts that form: "or the policy says why "Merge" stays offered there". The fix stops at the English text. Each `.ko.md` edition (`docs/iadd.ko.md:246`, `docs/product.ko.md:112`, `docs/design.ko.md:477`) and each comment on the `location:` line takes the same change, which the fix pass owes too. The `to` of the six operations of `frame/design.md` `## Rule changes` that state the body then needs a correction row, which is the orchestrator's. The searches on the `evidence:` line are a sample under contract rules 12 and 19. They printed the places listed on the `location:` line and no other.

```markdown
docs/iadd.md, item 7, replace
  "and that head is the commit Owlery last sent with the pull request's body, so the body carries that inspection,"
with
  "and that head is the commit the pull request stores as sent: the commit Owlery last sent with the pull request's body, or, for a pull request a person or a pane's session opened and Owlery found open, the head it was found at, whose body Owlery did not write and rewrites only once that head moves,"

docs/product.md, The inspection, replace
  "It also stands disabled where the pull request's head on GitHub is not the commit Owlery last sent with its body, since the body then does not carry the inspection cleared at that head."
with
  "It also stands disabled where the pull request's head on GitHub is not the commit the pull request stores as sent, since the body then does not carry the inspection cleared at that head. That commit is the one Owlery last sent with the body, or, for a pull request a person or a pane's session opened and Owlery found open, the head it was found at, whose body Owlery did not write."

docs/design.md, the row "The merge button of a view's pull request", replace each
  "the commit Owlery last sent with its body"
with
  "the commit the pull request stores as sent, the one Owlery last sent with its body or, for a pull request Owlery found open, the head it was found at"
```

```iadd
verdict: fixed ce592bbbd
answer: The finding holds, and the fix says what the code does in the paste-ready fix's own words with the issue number added. Item 7 of docs/iadd.md and its Korean edition name the head as the commit the pull request stores as sent: the commit Owlery last sent with the body, or for a pull request Owlery found open the head it was found at, whose body Owlery did not write and rewrites once that head moves (#1463). The stated conditions of docs/product.md and docs/design.md now stand once, in item 7 (finding 3), so the finding's other copies carry no condition of their own. The comments of merge-offer.ts (the file's head, the `MergeOffer` type and the sentence of `bodyStaleSays`), of the view's two comments and of the press's comment now name the stored `pushed` and no longer claim the body carries the inspection. The `bodyStaleSays` sentence shown to a person is unchanged. The searches of the evidence line (`git grep -n -F "last sent with" -- docs apps/desktop/src`, `git grep -n -F "마지막으로 보낸" -- docs`, `git grep -n -F "carries its body" -- apps/desktop/src`, `git grep -n -F "sent no body with" -- apps/desktop/src`) are a sample under contract rule 12 and were run again after the last fix commit: the first and the second print only item 7 of docs/iadd.md and of docs/iadd.ko.md, which now state the commit Owlery last sent as one of two cases of the stored commit, and the third and the fourth print none. No code changed, so the fix replaces no mechanism and opens no race.
location: `docs/iadd.md:246`, `docs/iadd.ko.md:246`, `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`, `apps/desktop/src/shared/merge-offer.ts:10-13`, `apps/desktop/src/shared/merge-offer.ts:21`, `apps/desktop/src/shared/merge-offer.ts:30`, `apps/desktop/src/renderer/view/merge-pull-request.ts:2-6`, `apps/desktop/src/renderer/view/merge-pull-request.ts:60-62`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:131-132`
```

### 2. The changelog gives the press after the way back a new refusal and a cause that hold only for the test's stand-in

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:8`
evidence: read `apps/desktop/src/daemon/daemon-merge-pull-request.ts:176-177`, `apps/desktop/test/chain-run.ts:286`, `apps/desktop/test/merge-pull-request-way-back-view.test.ts:111-114`, `apps/desktop/src/daemon/pull-request-watch.ts:97-98`
```

Why it matters: `changelog.md` becomes the release note, and the settle publishes its bullets as what changed for a person. Its fourth bullet says the press of "Merge" after the way back with `Destination` `stop` "is refused until Owlery sends the commits that way back left, since GitHub's head is then not the commit Owlery sent with the body". On the real path that holds neither as a change nor as a cause. Under `stop` the way back's chain pushes nothing, so GitHub's head is still the earlier commit. The press is then refused by the check that GitHub's head is not the branch's head (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:176`), which stood before this change. Owlery never sends those commits under `stop`. Only once a person pushes them does the body's refusal apply, and only until the watch rewrites the body (`apps/desktop/src/daemon/pull-request-watch.ts:98`), which the second bullet already says. The bullet reads the built-app case's stand-in for `gh`, which answers `pr view` with the worktree's head as if it were pushed (`apps/desktop/test/chain-run.ts:286`), as the product's behaviour. A reader of the release note would wait for Owlery to send commits that it does not send.

```markdown
- **After the way back to a cleared inspection with `Destination` `stop`, "Merge" waits for the commits the way back left to reach GitHub and for Owlery's rewrite of the body.** Until a person pushes them, a press is refused, as before, because GitHub's head is not the branch's head. Once they are pushed, a press is refused with the sentence of the body until Owlery's rewrite of the body goes through.
```

```iadd
verdict: fixed 9cc559bab
answer: The finding holds and the bullet is the replacement the record gives. The changelog's second bullet and its fifth also said the body's commit was the one Owlery last sent, and the second now names the stored commit and says that a pull request Owlery found open stays offered "Merge" at the head it was found at (#1463), as the fix of finding 1 reads it; the fifth names the stored head. No phase record sentence was made false of HEAD by this fix that the pass found.
location: `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:8`
```

### 3. The two new conditions of the merge are written out whole in three documents, each a copy of another

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md:93`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md:103`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md:113`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md:123`, `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.1 --root <root> --worktree`, `<plugin>` being the plugin's root
```

Why it matters: the chain check printed four notices at the `to` lines of `## Rule changes`:

- "frame/design.md:93  this `to` repeats a passage of `docs/design.md`: 2 of its runs of 15 words stand there, one of them "head, the work item's chain does not stand stopped where its pull request stage failed,""
- "frame/design.md:103  this `to` repeats a passage of `docs/design.md`: 1 of its runs of 15 words stand there, one of them "the pull request's head on github is not the commit owlery last sent with its""
- "frame/design.md:113  this `to` repeats a passage of `docs/iadd.md`: 2 of its runs of 15 words stand there, one of them "head, the work item's chain does not stand stopped where its pull request stage failed,""
- "frame/design.md:123  this `to` repeats a passage of `docs/product.md`: 1 of its runs of 15 words stand there, one of them "the pull request's head on github is not the commit owlery last sent with its""

The operations are written, so the copies now stand in the tree. `docs/iadd.md` item 7 states the conditions a press merges under. `docs/product.md` *The inspection* and the merge button's row of `docs/design.md` then state the same two new conditions again in the same words. Each `.ko.md` edition does the same. A change to either condition now has to find six passages, and finding 1 shows the cost: one wrong condition stands in all six. The fix keeps the conditions in `docs/iadd.md` item 7, the invariant the code holds, and has the other two documents cite it for the press's conditions. They keep what is their own, the button's form and the retry's place above it. Applied before finding 1, it leaves finding 1 to `docs/iadd.md`, its `.ko.md` edition and the code's comments. The `.ko.md` editions take the same change. The four `to`s of `frame/design.md` and their `.ko.md` counterparts then need a correction row, which is the orchestrator's.

```markdown
docs/product.md, The inspection, replace
  "At a cleared head it stands disabled too, with the reason under it, where the work item's chain stopped where its pull request stage failed, and "Retry pull request" above it runs that stage again. It also stands disabled where the pull request's head on GitHub is not the commit Owlery last sent with its body, since the body then does not carry the inspection cleared at that head."
with
  "At a cleared head it stands disabled too, with the reason under it, where a press would be refused by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives, and "Retry pull request" stands above it where the work item's pull request stage stopped."

docs/design.md, the row "The merge button of a view's pull request", replace
  "Where the pull request is open and no draft, the inspection is cleared at the head, the work item's chain does not stand stopped where its pull request stage failed, and the pull request's head on GitHub is the commit Owlery last sent with its body, the button says "Merge""
with
  "Where the pull request is open and no draft, the inspection is cleared at the head, and a press would merge by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives, the button says "Merge""
and replace
  ", or, at a cleared head on any branch, the work item's chain stopped where its pull request stage failed, which the control that retries a stopped pull request stage stands above it for, or the pull request's head on GitHub is not the commit Owlery last sent with its body:"
with
  ", or, at a cleared head on any branch, a press would be refused by those conditions, with the control that retries a stopped pull request stage standing above it where that stage stopped:"
```

```iadd
verdict: fixed ce592bbbd
answer: The finding holds and the fix is the record's, applied before finding 1. docs/product.md and docs/design.md cite docs/iadd.md *What holds for every workflow* 7 for the press's conditions and keep their own: the button's form, the sentence's place, and where "Retry pull request" stands above it. Each Korean edition took the same change. The four `to` operations of frame/design.md `## Rule changes` that the record names now differ from docs/product.md and docs/design.md, which the orchestrator's correction row covers.
location: `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`
```

## Confirmations

What matched: the change does what the issue asks in the issue's state. At a cleared head whose chain stopped at a failed pull request stage, `mergeOffer` refuses with `STAGE_STOPPED_SAYS`, which names "Retry pull request" (`apps/desktop/src/shared/merge-offer.ts:87`), and the view draws "Merge" disabled under #1374's control (read; both committed shots `screenshots/night-watch-light-merge-stopped.png` and `screenshots/night-watch-dark-merge-stopped.png` opened and show the retry's sentence and button above "Merge" at 45% with that sentence). The press refuses by the same rule before any `gh` call (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:161`).

What matched: what worked before still works, apart from the one case the build changed and named. A draft, a lapsed head, a route with no inspection and a hotfix branch with no cleared head keep their arms in their order (`apps/desktop/src/shared/merge-offer.ts:84-94`, read). A press at a head GitHub does not hold keeps its own sentence because the head's check now comes first (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:176-177`, read). After the way back with `Destination` `stop`, a press on the real path is still refused by that head's check, since the way back's commits are not pushed, as before the change (read). A window that sends `readLists` only at a press of the refresh button (`apps/desktop/src/renderer/refresh.ts:79`, read) leaves no read of the watch between the way back and the changed case's wait on a pressable "Merge", so that case's new end does not race the watch.

What matched: the tests protect the seams the diff touches. The two seams of the press, the stored pull request read with its `head` set to its `pushed` and the order of the head's check before the second judgment, were each broken in the round's clone and each turned a case of `apps/desktop/test/daemon-merge-pull-request.test.ts` red (`## Probes`). The window's seam, `mergeShown` passing the whole work item with its `chain` to `mergeOffer` (`apps/desktop/src/renderer/view/merge-pull-request.ts:83`), is held by the new case of `apps/desktop/test/view-merge-pull-request.test.ts` that expects the stopped stage's sentence (read).

One subject: `apps/desktop/test/screenshots-views.ts` the file holds how the screenshot run brings each view of its list to the front, and the nine lines the change adds are one more such view, `merge-stopped`.

Case candidate `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` stands: `VIEWS` is read in its own file, where `View` is typed from it (`apps/desktop/test/screenshots.ts:13`), the export stood at the base, and the change only adds the member `merge-stopped` to it.

In `apps/desktop/test/view-merge-pull-request.test.ts:70`, the comment "A press still under way and the daemon's refusal of the last one stand beside the sentence" heads an assertion that passes no press under way (`IDLE`) and repeats the case's first assertion. That claims more than the line pins, and the next editor of the case should know it.

## Nits

| What differs | Location |
|---|---|
| The correction row on the way back's case gives as its ground that "the watch's rewrite waits `PR_POLL_MS`, which the built app does not shorten". In that case the stand-in for `gh` answers `pr list` with `[]` (`apps/desktop/test/chain-run.ts:279`), so `followCleared` finds no open pull request and the watch never rewrites the body at any wait. The row's statement of what the case now asserts holds. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/plan.md:61` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the check `inspection` refuses a body whose inspection section is no work item's newest verdict at the head, which `frame/design.md` G6 reads to keep Owlery's delegated merge out of the scope. The round did not open the check's code. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md` *Grounding* G6 | the orchestrator |
| The *Done when* item on the real path, S1 and S3 in the built app with `gh pr edit` refused, and the builds of two ages side by side (S8). Both stand as rows of `gaps.md` `## Not verified` naming the orchestrator, as the plan's *Verified by* cell gives them. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/gaps.md` | the orchestrator |
| The broad gate. The phase records label no whole run as passed, and name the orchestrator for the runs after the rounds. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/trail/phases/phase-1.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, at `<root>` | One line: `apps/desktop/test/screenshots-views.ts` at 892 lines, past the guide of 800, 883 at the merge base. Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, at `<root>` | One line: `unreached`, `export`, `apps/desktop/test/screenshots.ts:12`, `VIEWS`. Exit 0. |
| Break in the round's clone, `<clone>` being a `git clone --no-local` of the branch at the target with the worktree's dependencies copied in: `pullRequest: { ...stored, head: stored.pushed } });` replaced by `pullRequest: stored });` in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, then `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/merge-offer.test.ts test/view-merge-pull-request.test.ts` in `<clone>/apps/desktop` | Exit 1. One case failed, "keeps the person's set aside that lands while the press asks gh, in what it stores before a refusal and in the merged pull request it stores (C11 of #71)", whose second press was refused with the body's sentence and never reached `gh pr merge`. 47 others passed. Restored after the run. |
| Break in the same clone: the line that refuses a head on GitHub that is not the branch's head moved after `const under = this.refuseOffer(...)` in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, then `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts` in `<clone>/apps/desktop` | Exit 1. One case failed, "refuses, and merges nothing, where the pull request's head on GitHub is not the branch's head, naming both". 22 others passed. Restored after the run, and `git status --porcelain` in the clone printed nothing. |
