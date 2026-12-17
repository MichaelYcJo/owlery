# Review round 2: 1797483315-merge-offered-while-the-pull-request-stage-stopped

```iadd
target: b1f3ff5a1, fixes fb1e3d00c..b1f3ff5a1
```

This round verifies the fix pass of round 1: `ce592bbbd` and `9cc559bab`, the close blocks in `2006c4387` and the two correction rows of `frame/plan.md` *Judgments of the run* in `b1f3ff5a1`. The range holds no merge of the base. The fix diff changes no line of code. It changes the documents, comments in three source files, one test's assertion and comment, and the changelog.

Facts carried from round 1 and not re-established: where `adopt` stores `pushed` (`apps/desktop/src/daemon/daemon-pull-request.ts:655`). The way-back case's stand-in for `gh`, which answers `pr view` with the worktree's head (`apps/desktop/test/chain-run.ts:286`). Under `Destination` `stop`, the way back pushes nothing. Round 1's two breaks of the press's seams are carried too, since the fix diff touches no line of code they broke. This round opened again the watch's rewrite (`apps/desktop/src/daemon/daemon-pull-request.ts:500`, `apps/desktop/src/daemon/pull-request-watch.ts:98`) and the offer and the press (`apps/desktop/src/shared/merge-offer.ts:80-90`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:161-177`).

## Findings

### 1. The documents now say the button stands disabled wherever a press would be refused, and at an unpushed cleared head it stands pressable

```iadd
severity: should
kind: unforeseen defect
location: `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`
evidence: read `apps/desktop/src/shared/merge-offer.ts:80-90`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:176`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:8`, `docs/iadd.md:246`; executed `git grep -n -F "would be refused by" -- docs`, `git grep -n -F "7가 말하는 조건" -- docs`
regression: round-1#3
```

Why it matters: the paragraphs the fix rewrote are `docs/product.md` *The inspection* and the merge button's row of `docs/design.md` *Components and their states*. The frame's `## Rule changes` gave them the two refusals of H1 by name. Round 1's paste-ready fix for finding 3, which the fix pass applied, replaced those two refusals with every condition of item 7. That widened the set of states in which the documents say the button is disabled.

`docs/product.md:112` now says that at a cleared head the button "stands disabled too, with the reason under it, where a press would be refused by the conditions [docs/iadd.md] 7 gives". `docs/design.md:477` says the button says "Merge" with the cleared head's sentence where "a press would merge by the conditions [item 7] gives". Its *Disabled* cell says the button is drawn at 45% where, at a cleared head, "a press would be refused by those conditions". Item 7's conditions include that the pull request's head on GitHub is the branch's head (`docs/iadd.md:246`). `mergeOffer` takes no branch head: its input is the stored pull request's `head` and `pushed`, the inspection at the branch's head and the chain (`apps/desktop/src/shared/merge-offer.ts:80-90`). Only the press reads the branch's head and refuses where GitHub's head differs (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:176`).

That state is reachable. One way is the way back to a cleared inspection with `Destination` `stop`: the new cleared head stays local, and GitHub's head is still the stored `pushed`. The offer then gives `cleared`, and the button is pressable with the sentence "Merges pull request #12 into main through your gh, at the head where the inspection is cleared." The press is refused with the sentence that names both heads. The work item's own `changelog.md:8` says this. So the two documents now state a disabled button and a 45% drawing that the window does not draw. A builder who takes `docs/design.md` as the window's source would draw them, or would read the window as wrong. Before the fix, the paragraphs named only the two refusals that the offer makes, and they were right on this point.

The fix keeps the conditions where they are stated, in item 7, as round 1's finding 3 asked. It names which two of them the view reads, by what they are about, and does not copy their words. `docs/product.md` also says what the button does at an unpushed head. The searches on the `evidence:` line are a sample under contract rules 12 and 19. They printed only these four lines. Once the fix lands, the `to` of the operations that correction row 62 of `frame/plan.md` *Judgments of the run* adopted from the tree at `ce592bbbd` needs another correction row. That row is the orchestrator's.

```markdown
docs/product.md, The inspection, replace
  "At a cleared head it stands disabled too, with the reason under it, where a press would be refused by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives, and "Retry pull request" stands above it where the work item's pull request stage stopped, which runs that stage again."
with
  "At a cleared head it stands disabled too, with the reason under it, where a press would be refused by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain or on the commit the pull request stores as sent, and "Retry pull request" stands above it where the work item's pull request stage stopped, which runs that stage again. The button does not read the branch's head, so where GitHub's head is not that head it stays pressable, and the press refuses."

docs/product.ko.md, 검수, replace
  "합격한 head에서도 누름이 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건에 거절당할 때는 단추가 눌리지 않고 그 밑에 까닭이 서며,"
with
  "합격한 head에서도 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건이나 PR이 보냈다고 저장한 커밋에 대한 조건에 누름이 거절당할 때는 단추가 눌리지 않고 그 밑에 까닭이 서며,"
and after the sentence that ends "그 단계를 다시 돌립니다." add
  "단추는 브랜치의 head를 읽지 않으므로, GitHub의 PR head가 그 head가 아닐 때 단추는 그대로 눌리고 누름이 거절됩니다."

docs/design.md, the row "The merge button of a view's pull request", replace
  "and a press would merge by the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives, the button says "Merge""
with
  "and neither of the conditions [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 gives on the work item's chain and on the commit the pull request stores as sent refuses a press, the button says "Merge""
and in its Disabled cell replace
  "a press would be refused by those conditions,"
with
  "one of those two conditions would refuse a press,"

docs/design.ko.md, the row "작업 화면 PR의 머지 단추", replace
  "누름이 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건으로 머지하게 되면,"
with
  "[docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건과 PR이 보냈다고 저장한 커밋에 대한 조건이 누름을 거절하지 않으면,"
and in its Disabled cell replace
  "합격한 head에서 누름이 그 조건에 거절당하게 되면,"
with
  "합격한 head에서 그 두 조건 가운데 하나가 누름을 거절하게 되면,"
```

```iadd
verdict: fixed 1f35798bf
answer: The finding holds. docs/product.md and docs/design.md now name the two conditions of item 7 that the view reads, the work item's chain and the commit the pull request stores as sent, and say that the button does not read the branch's head, so where GitHub's head is not that head it stays pressable and only the press refuses. The Disabled cell of the design row names the same two conditions. Each Korean edition took the same change. The frame's four Rule changes operations now differ again from the documents, which the orchestrator's next correction row covers. The searches of the evidence line are a sample under contract rules 12 and 19, and after the fix git grep -n -F "would be refused by" -- docs prints only the product paragraph, which now names the two conditions. No code changed.
location: `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`
```

### 2. The comments the fix rewrote say `pushed` is the commit Owlery last pushed, which leaves out the head a person pushed and whose body the watch rewrote

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/merge-offer.ts:12-14`, `apps/desktop/src/shared/merge-offer.ts:31`, `apps/desktop/src/renderer/view/merge-pull-request.ts:61-62`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:132`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:6`
evidence: read `apps/desktop/src/shared/protocol-github.ts:53`, `apps/desktop/src/daemon/daemon-pull-request.ts:500`, `apps/desktop/src/daemon/pull-request-watch.ts:98`; executed `git grep -n -F "last pushed" -- apps/desktop/src docs`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the fix of round 1's finding 1 rewrote the comments of three units. These are the head comment and `bodyStaleSays`'s docstring in `apps/desktop/src/shared/merge-offer.ts`, the docstring of the function `mergeShown` in `apps/desktop/src/renderer/view/merge-pull-request.ts`, and the docstring of the method `press` in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`. Round 1's finding 1 named the same function and the same method. Each comment now defines the stored `pushed` as "the commit Owlery last pushed (with its body)" or a pull request's found head. The field's home definition (`apps/desktop/src/shared/protocol-github.ts:53`) names a third case: a cleared head the person pushed, whose body the watch rewrote. Owlery did not push that head. The watch sets `pushed` to it once the rewrite goes through (`apps/desktop/src/daemon/daemon-pull-request.ts:500`).

An editor of the offer who takes these comments at their word would conclude a wrong rule. The rule they would read is that after a person's own push, "Merge" stays refused until Owlery pushes. Per the code, "Merge" is offered again once the watch's rewrite goes through, which the changelog's same bullet also says. `docs/iadd.md` item 7 has the right words, "the commit Owlery last sent with the pull request's body", and so did round 1's paste-ready fix. The comments drifted from those words. The search on the `evidence:` line is a sample under contract rules 12 and 19. It printed the four comment lines on the `location:` line and no other line of this fact. The changelog's second bullet (`changelog.md:6`) states the fact with the same word, "the one Owlery last pushed". A reader of that bullet still gets the right behaviour from its next sentence, so it carries no wrong act. The fix covers it so the fact is stated one way.

```text
apps/desktop/src/shared/merge-offer.ts, head comment, replace
  "the commit Owlery last pushed with its
// body, or, for a pull request found open,"
with
  "the commit Owlery last sent with its
// body, or, for a pull request found open,"

apps/desktop/src/shared/merge-offer.ts, docstring of bodyStaleSays, and
apps/desktop/src/renderer/view/merge-pull-request.ts, docstring of mergeShown, and
apps/desktop/src/daemon/daemon-merge-pull-request.ts, docstring of press, replace each
  "the commit Owlery last pushed or found open" / "the one Owlery last pushed or found open"
with
  "the commit Owlery last sent with the body or found open" / "the one Owlery last sent with the body or found open"

agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md, second bullet, replace
  "the one Owlery last pushed or,"
with
  "the one Owlery last sent with the body or,"
```

```iadd
verdict: fixed 1f35798bf
answer: The finding holds, and the four comments and the changelog's second bullet now say the commit Owlery last sent with the body or found open, the words of item 7 and of the field's home definition in protocol-github.ts. The head a person pushed whose body the watch rewrote is covered by "sent with the body" as that definition states it. The search git grep -n -F "last pushed" -- apps/desktop/src is a sample under contract rules 12 and 19 and now prints no line of this fact; the lines it still prints belong to other subjects. Only comments changed, so no behaviour changed. The changelog's sixth bullet, a nit of the record, now says the documents cite the conditions that item 7 states.
location: `apps/desktop/src/shared/merge-offer.ts:12-14`, `apps/desktop/src/shared/merge-offer.ts:31`, `apps/desktop/src/renderer/view/merge-pull-request.ts:61-62`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:132`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:6`, `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:10`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `docs/iadd.md:246` and `docs/iadd.ko.md:246` now say that the head a press merges at is the commit the pull request stores as sent. That is the commit sent with the body, or, for a pull request Owlery found open, the head it was found at, whose body Owlery did not write and rewrites only once that head moves. This matches `rewriteOf` (`apps/desktop/src/daemon/pull-request-watch.ts:98`) and the store at `apps/desktop/src/daemon/daemon-pull-request.ts:500` (read). The round re-ran the evidence line's four searches. `git grep -n -F "last sent with" -- docs apps/desktop/src` and `git grep -n -F "마지막으로 보낸" -- docs` print only item 7 of each edition. `git grep -n -F "carries its body" -- apps/desktop/src` and `git grep -n -F "sent no body with" -- apps/desktop/src` print nothing (executed). The person-facing sentence of `bodyStaleSays` is unchanged and still holds: in each state where it shows, GitHub's head is not a commit Owlery sent with the body. Finding 2 above is a new defect that the same fix put into the comments' definition of the field.

```iadd
confirms: round-1#2
```
What holds: the fourth bullet of `changelog.md` (line 8) now says the press after the way back with `Destination` `stop` is refused because GitHub's head is not the branch's head, until a person pushes. Once the commits are pushed, the press is refused with the body's sentence until the rewrite. This is the order the press reads, the head's check first (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:176-177`, read). The bullets the close also changed are 6 and 9. Bullet 9 holds. Bullet 6 holds for the found-open case and takes finding 2's change.

```iadd
confirms: round-1#3
```
What holds: the conditions of a press now stand once, in `docs/iadd.md` item 7 and its Korean edition. `docs/product.md`, `docs/design.md` and their Korean editions cite item 7, so none of them copies its words (read at each line 112 and 477). The chain check this round ran still prints its four notices at `frame/design.md:93`, `:103`, `:113` and `:123`. Each one quotes a `to` of `## Rule changes` as the framer wrote it. Correction row 62 of `frame/plan.md` *Judgments of the run* corrects those `to`s: it says the tree at `ce592bbbd` holds the text the operations now give. So the notices give no finding. Docs are unchanged between `ce592bbbd` and the target (`git diff --stat ce592bbbd HEAD -- docs`, executed). The citation the fix put in place claims more than the view does, which is finding 1.

What matched: the fix diff changes no line of code, so what the change does for the issue and what worked before are as round 1 found them. `git diff fb1e3d00c b1f3ff5a1 -- apps` shows only comments and one test's assertion and comment (executed).

What matched: the fix diff touches no seam, so it owes no break. The one assertion it removes, `mergeShown(item({ chain: STOPPED }), IDLE)?.disabled` toBe true, repeats what the case's first assertion holds with `toEqual` on the whole result, `disabled: true` among it (`apps/desktop/test/view-merge-pull-request.test.ts:65`, read). The comment that replaces it now claims only the refusal's line that follows it, which is what round 1's prose asked.

One subject: `apps/desktop/test/screenshots-views.ts` the file holds how the screenshot run brings each view of its list to the front, and the nine lines the change adds are one more such view, `merge-stopped`.

Case candidate `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` stands: `VIEWS` is read in its own file, where `View` is typed from it (`apps/desktop/test/screenshots.ts:13`, read). The export stood at the base, and the change only adds the member `merge-stopped`.

Correction row 62 of `frame/plan.md` *Judgments of the run* opens with the correction row's words. Its statement holds against the target except for what finding 1 names, which the next correction row takes. Correction row 63 opens with those words too, and its statement holds: the way-back case's stand-in answers `pr list` with `[]`, so the watch never rewrites the body there. Its coordinate is a nit below.

## Nits

| What differs | Location |
|---|---|
| The correction row on the way-back case's grounds cites the stand-in `apps/desktop/test/fixtures/sample-gh/gh`. That case runs the case's own stand-in, `ghStandIn` of `apps/desktop/test/chain-run.ts` (`apps/desktop/test/merge-pull-request-way-back-view.test.ts:25`, `:49`, `:64-65`), whose `list` answers `[]` at `apps/desktop/test/chain-run.ts:279`. The fact the row states holds for both. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/plan.md:63` |
| The sixth bullet says `docs/product.md` and `docs/design.md` "state the two refusals". Since round 1's finding 3, they cite `docs/iadd.md` item 7 for the conditions, and item 7 states them. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/changelog.md:10` |
| Correction row 62 corrects *Scope* item 1's "the commit Owlery last sent with its body". S5's heading, *User flow* and the *Delivers* cell of phase 1 still name the second refusal as GitHub's head not being "the commit Owlery sent with the body". S5's *Given* reads `head` against `pushed`, as H1 does, so no reader of S5 acts on the heading alone. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md:71`, `:79`; `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/plan.md:36` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The *Done when* item on the real path, S1 and S3 in the built app with `gh pr edit` refused. The spawn prompt says S1 passed on the probe pull request #1465 and S3 is pending. This round opened neither. Also not judged: the builds of two ages side by side (S8). | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/gaps.md` | the orchestrator |
| The broad gate. No record labels a whole run as passed at the target. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/trail/gate.md` | the orchestrator |
| Round 1's row on whether the check `inspection` refuses a body whose inspection section is no work item's newest verdict at the head (G6). The fix diff does not touch it, and this round did not open the check's code. | `agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/design.md` *Grounding* G6 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, at `<root>` | One line: `apps/desktop/test/screenshots-views.ts` at 892 lines, past the guide of 800, 883 at the merge base. Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, at `<root>` | One line: `unreached`, `export`, `apps/desktop/test/screenshots.ts:12`, `VIEWS`. Exit 0. |
| Round 1's finding 1 searches, re-run at the target: `git grep -n -F "last sent with" -- docs apps/desktop/src`, `git grep -n -F "마지막으로 보낸" -- docs`, `git grep -n -F "carries its body" -- apps/desktop/src`, `git grep -n -F "sent no body with" -- apps/desktop/src` | The first two print item 7 of `docs/iadd.md` and of `docs/iadd.ko.md` alone. The last two print nothing. |
| `git grep -n -F "would be refused by" -- docs` and `git grep -n -F "7가 말하는 조건" -- docs` | `docs/design.md:477`, `docs/product.md:112`, `docs/design.ko.md:477`, `docs/product.ko.md:112`. |
| `git grep -n -F "last pushed" -- apps/desktop/src docs` | Of this fact: `apps/desktop/src/shared/merge-offer.ts:12`, `:31`, `apps/desktop/src/renderer/view/merge-pull-request.ts:62`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:132`. The other lines printed belong to other subjects: `chain/pull-request.ts`, `shared-search.ts`, `protocol-adoption.ts`. |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.1 --root <root> --worktree`, `<plugin>` being the plugin's root, before this record | Exit 0. It printed that a verifying round is owed for round 1's three closes, that no gate record and no inspection stand yet, and the four notices at `frame/design.md:93`, `:103`, `:113` and `:123` that the third confirmation weighs. |
