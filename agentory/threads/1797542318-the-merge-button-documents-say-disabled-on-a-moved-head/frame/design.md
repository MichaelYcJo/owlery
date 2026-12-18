# Design: the merge button's documents say it is disabled where only the branch's head moved, though the window draws it pressable there (#1466)

## Grounding

The tree as read at `90c6132ee`, the commit the release branch was cut at. #1463's work, which this build starts after (`frame/plan.md` *Overlap with the release*), had no branch on `origin` when it was read on 2026-12-18 (G10), so no line of its change is read here.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, item 7, the sentence that opens "At the press the daemon reads the branch's head" | It states every condition of a person's press of "Merge". Its condition on the commit the pull request stores as sent is stated on the branch's head, which the condition before it sets equal to GitHub's head. The work leaves the item as it stands, and the two documents of *Scope* items 1 and 2 keep citing it for its condition on the work item's chain (*Scope*, out item 1). |
| `docs/product.md` *The inspection*, the paragraph that opens **A person merges a work item's open pull request from its view while the inspection is cleared at its head, or on a hotfix branch.**, and the same paragraph of `docs/product.ko.md` *검수* | It says where the button stands disabled, and it says the state of G4 both ways in two sentences (G1). *Scope* item 1 rewrites those sentences. |
| `docs/design.md` *Components and their states*, the row "The merge button of a view's pull request", and the row "작업 화면 PR의 머지 단추" of `docs/design.ko.md` *부분과 그 상태* | Its text says when the button reads "Merge" at a cleared head, and its *Disabled* cell lists where it stands at 45% of its strength. Both put the state of G4 among the disabled ones (G1). *Scope* item 2 rewrites both places. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Only a pull request that changes the window carries screenshots. This work changes no code, so it commits no shot (G8). |
| `docs/testing.md` *The runs of a work item* | A phase runs the test files `node apps/desktop/scripts/tests-reading.mjs` prints for its paths (G7). A change of documents alone runs the documents' leg alone at the broad gate. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens **A heavy check runs where its input changed** | The screenshot run runs in a work item whose diff changes a path that the `screenshots` entry of `Check inputs` selects, and `docs/design.md` is one (G8). So the phase owes that run (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the symptom. It stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks. |
| `skills/implement/SKILL.md` *Document layout* of the plugin | A work item whose subject is the text of the policy documents edits them directly in its own pull request. This work's subject is that text, so `## Rule changes` holds the no-change block. |

**G1. What produces the symptom: the documents cite item 7's condition on the stored commit for what the view compares** (read; executed: the search of G5). `docs/design.md` *Components and their states*, in the row of the merge button, says the button reads "Merge" where neither of the conditions item 7 gives on the work item's chain and on the commit the pull request stores as sent refuses a press. Its *Disabled* cell draws it at 45% where one of those two conditions would refuse a press. `docs/product.md` *The inspection* first says the button stands disabled where a press would be refused by those two conditions. Its next sentence says the button does not read the branch's head, so where GitHub's head is not that head it stays pressable. Item 7 states the condition on the stored commit as "that head is the commit the pull request stores as sent", and that head is the branch's head. In the state of G4 the branch's head is not the stored commit, so item 7's condition refuses a press there. The view does not read the branch's head (G2), so it draws "Merge" pressable there. The documents' sentences are what the issue asks to change. Each `.ko.md` edition says the same at the same place. #1388's round 3 found this as the third finding of one chain over these sentences, and deferred it to this issue with a fix ready to paste, read with `git show 239d289fd:agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/trail/rounds/round-3.md`. The tag `v0.10.1` holds that commit.

**G2. The view compares GitHub's head, as Owlery last read it, with the stored commit, and reads no commit of the branch's head** (read; executed: a probe). `apps/desktop/src/shared/merge-offer.ts` judges the offer from the work item's archive time, branch name, stored pull request, inspection, route, commit marks, hotfix prefix and chain. At a cleared inspection it refuses where the chain stands stopped at a failed pull request stage, otherwise where the stored pull request's `head` is not its `pushed`, and offers `cleared` otherwise. Since #1463 merged (#1506) `pushed` is the commit Owlery last sent with the pull request's body, `""` for a pull request found open until Owlery writes the inspection into its body, so that refusal says the body does not carry the inspection cleared at GitHub's head. `apps/desktop/src/shared/protocol-github.ts` defines `head` as the commit GitHub held as the pull request's head at the last read. `apps/desktop/src/renderer/view/merge-pull-request.ts` draws the button from that offer. The probe ran the offer at `90c6132ee` in a clone made with `git clone --no-local`, through a script `test_tmp_moved_head.ts` bundled with the worktree's `esbuild` and run with `node`. The inspection was cleared at a commit `c2`, and the stored pull request held `head` and `pushed` both at `c1`. The offer printed `{"is":"cleared","github":null}`. With `head` at `c2` it printed the refusal of `bodyStaleSays`.

**G3. The press refuses in that state, and names both heads** (read). `apps/desktop/src/daemon/daemon-merge-pull-request.ts` reads the branch's head and the pull request again at the press. Where GitHub's head is not the branch's head, it refuses before any merge with a sentence that names both and says to push the branch. The case "refuses, and merges nothing, where the pull request's head on GitHub is not the branch's head, naming both" of `apps/desktop/test/daemon-merge-pull-request.test.ts` holds it, and the check line under item 7 names that file.

**G4. The state the issue names** (read, from G1's record, which carried it from #1388's rounds 1 and 2; this frame did not establish it again). Under `Destination` `stop` the way back to a cleared inspection pushes nothing. After it the branch's head is a cleared commit that GitHub does not hold, and the stored pull request's `head` and `pushed` are still the commit sent before. The results of *User scenarios & acceptance* do not turn on how the branch's head moved, only on G2 and G3.

**G5. The sentences the search prints at the read commit** (executed from the repository's top: `git grep --no-color -n -o -P 'on the commit the pull request stores as sent|one of those two conditions|does not read the branch.s head|PR이 보냈다고 저장한 커밋에 대한 조건|그 두 조건 가운데 하나|브랜치의 head를 읽지 않' 90c6132ee -- docs ':!agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head'`). It printed two matches on each of `docs/design.md:477`, `docs/design.ko.md:477`, `docs/product.md:112` and `docs/product.ko.md:112`. Those are the lines *Scope* items 1 and 2 change. It printed nothing in `docs/aicd.md`, whose item 7 says "that head is the commit the pull request stores as sent". So the search finds each known case and none of item 7. Run with `90c6132ee` left out, it is the search of `frame/plan.md` *Phases*, which prints no line once the phase is done.

**G6. The other places that state the view's or the press's conditions** (executed: `git grep -n -F "stores as sent" 90c6132ee -- .`, `git grep -n -F "보냈다고 저장한 커밋" 90c6132ee -- .`, `git grep -n -F "does not read the branch's head" 90c6132ee -- .` and `git grep -n -E "GitHub's head (is not|against)" 90c6132ee -- docs apps/desktop/src`). Beyond G5's lines they printed these places, and each holds as it stands:

- `docs/aicd.md` item 7 and its `.ko.md` edition state the press, which reads the branch's head (G3).
- The row `0.10.1` of `docs/roadmap.md` *Releases and the tracker* and its `.ko.md` edition state what the published release 0.10.1 did. They say "Merge" stands disabled while GitHub's head is not the commit Owlery stores as sent, which is the view's comparison.
- The head comment of `apps/desktop/src/shared/merge-offer.ts` describes the code. `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/daemon.ts` and `apps/desktop/src/daemon/github.ts` describe the watch's wait, another subject.

The searches are a sample (contract rule 12). `frame/plan.md` *Alternatives considered* leaves each further place outside the policy root to the build.

**G7. What the checks of the tree hold the commit to** (read; executed: `node apps/desktop/scripts/tests-reading.mjs docs/design.md docs/design.ko.md docs/product.md docs/product.ko.md` at `90c6132ee`). `scripts/documents-check.mjs`, the documents' leg of the broad gate, refuses a document whose `.ko.md` edition holds a different count of lines opening with `#` or with `|`, and the Korean word for seal it rules out. The listing printed `apps/desktop/test/themes.test.ts`, of the layer `logic`, which reads the tables of tokens of both editions of `docs/design.md`. It also printed `apps/desktop/test/tests-reading.test.ts`, of the layer `process`, which hands `docs/design.md` to the listing. No bound on a file's size reads `docs/`.

**G8. The screenshot run is owed, and no shot is** (read). `Check inputs` in `agentory/config.json` selects `docs/design.md` for the `screenshots` entry. `docs/design.md` *A pull request that changes the window carries its screenshots* asks for a shot of each view a pull request changes, and this work changes no code (*Scope*, out item 2).

**G9. No unsettled design names these sections, and the policy root has no index** (executed: `git ls-tree --name-only origin/release/v0.10.2 agentory/threads/` printed nothing, and `ls docs` lists no `README.md`, on 2026-12-18).

**G10. #1463 changes the definition these sentences cite, and may change what the view refuses** (read: `gh issue view 1463` on 2026-12-18; executed: `git ls-remote --heads origin` on 2026-12-18 listed no branch of #1463, #1435, #1420 or #1441). #1463's *Done when* has the look either write the body of a pull request it adopts, or have the view say the body does not carry the inspection and hold the press. It also has item 7 say which of the two holds. Item 7 already names #1463 where it defines the commit the pull request stores as sent. So #1463's merge may change that definition, and may add a refusal to `mergeOffer`. Both are what *Scope* items 1 and 2 describe. #1463 merged into the release branch as #1506 on 2026-12-18: it added no refusal and left the button's sentences of G5 as they stood, glossed item 7's term as the commit Owlery last sent with the pull request's body, and gave `pushed` that meaning (G2).

## What the daemon could do beyond the issue

- **The view could hold "Merge" where the branch's head is a cleared commit GitHub does not hold**, with a sentence that says to push the branch, as the press's refusal already says (G3). The daemon reads the branch's head at each read of the branch, and the window receives no whole commit of it, so the view needs one more field of the protocol. #1388 rejected that comparison for its own scope (`frame/plan.md` *Alternatives considered*). `beyond the scope`: it is a change of code in a patch whose issue asks for documents, and a follow-up draft holds it.
- **The two documents could say what the press's refusal tells the person to do in that state**, to push the branch or bring GitHub's head into it (G3), in the sentence of *Scope* item 1. `inside the scope, cheap`: one clause in each edition of `docs/product.md`, read against `apps/desktop/src/daemon/daemon-merge-pull-request.ts`.

## Scope

In:

1. **The paragraph of `docs/product.md` *The inspection* on a person's merge, and the same paragraph of `docs/product.ko.md` *검수*.** The sentences that open "At a cleared head it stands disabled too" and "The button does not read the branch's head" are rewritten to give A1, A3 and A4. The rest of the paragraph stands, its `check:` line among it.
2. **The row "The merge button of a view's pull request" of `docs/design.md` *Components and their states*, and the row "작업 화면 PR의 머지 단추" of `docs/design.ko.md` *부분과 그 상태*.** The clause that says when the button reads "Merge" at a cleared head, and the clause of the *Disabled* cell on a cleared head, are rewritten to give A2, A3 and A4. The row stays one line, so G7's counts hold.
3. **The two documents of items 1 and 2 describe the view as `apps/desktop/src/shared/merge-offer.ts` judges it at the commit the build starts from**, after the merge of #1463 (A5).

Out:

1. **`docs/aicd.md` *What holds for every workflow* item 7 and its `.ko.md` edition.** They state the press, which reads the branch's head (G3), and #1463 rewrites the item in the same release (G10).
2. **Any change of code.** The view keeps comparing GitHub's head with the stored commit, as #1388 chose (`frame/plan.md` *Alternatives considered*). The view that holds "Merge" on a branch's head that GitHub does not hold is a follow-up draft (*What the daemon could do beyond the issue*).
3. **The row `0.10.1` of `docs/roadmap.md`.** It states a published release, and what it states holds (G6).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. The product document on a moved branch's head | Given a person reading `docs/product.md` *The inspection* about the state of G4, then the paragraph says once that the button does not compare GitHub's head with the branch's head. It says that where only the branch's head moved past GitHub's, the button stays pressable and the press refuses. No sentence of the paragraph says the button stands disabled in that state. | The proofer reads the paragraph at the phase's commit against `mergeOffer` (G2) and the press (G3) at that commit; the search of `frame/plan.md` *Phases* prints no line |
| A2. The design document's row | Given a person reading the row of the merge button in `docs/design.md` *Components and their states*, then its "Merge" clause and its *Disabled* cell name, for a cleared head, the condition on the work item's chain, cited to item 7, and the view's own comparison: the pull request's head on GitHub, as Owlery last read it, against the commit the pull request stores as sent. Neither place cites item 7 for that comparison. The row says once that the button does not compare GitHub's head with the branch's head, so a move of the branch's head alone leaves it pressable. | As A1, for the row |
| A3. The Korean editions | Given `docs/product.ko.md` and `docs/design.ko.md`, then each place of A1 and A2 says in Korean what its English edition says, and each edition holds as many lines opening with `#` and with `|` as its twin. | The proofer reads each pair; `node scripts/documents-check.mjs` exits 0 |
| A4. Item 7 still cited for the chain | Given both documents and both editions, then each still cites `docs/aicd.md` *What holds for every workflow* item 7 for the condition on the work item's chain. It names the stored commit by item 7's term, the commit the pull request stores as sent. Item 7 itself is as #1463's merge left it. | The proofer reads the citations; `git diff` of the phase shows no line of `docs/aicd.md` or `docs/aicd.ko.md` |
| A5. After #1463 | Given #1463's merge has changed what `mergeOffer` refuses at a cleared head, or how item 7 defines the stored commit, then the sentences of A1 and A2 name each refusal `mergeOffer` makes at a cleared head at the commit the build starts from, and no other. A refusal #1463 added stands there as #1463's build wrote it, or as A1 and A2 shape it. | The proofer reads the arms of `mergeOffer` at the phase's commit against A1 and A2 |
| A6. GitHub's head moved | Given GitHub's head, as Owlery last read it, is not the stored commit at a cleared head, then both documents still say the button stands disabled with its reason. | As A1 and A2 |

## User flow

The work changes no flow a user follows: it changes documents alone.

## Data & interfaces

The work hands over no format, field, grammar or interface. What a person reads in the documents is the results of *User scenarios & acceptance*.

## Rule changes

- nothing
  why: This work item's subject is the text of the policy documents, and its pull request edits `docs/product.md`, `docs/design.md` and their Korean editions directly (*Scope* items 1 and 2). On 2026-12-18 the release branch held no unsettled design with an operation on those sections (G9).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The citation of item 7 for the condition on the stored commit, where the button's disabled state is stated | `docs/product.md` *The inspection*, and the same paragraph of `docs/product.ko.md` *검수* | The view's own comparison is named in its place (A1). Item 7 keeps stating the press's condition, and the paragraph keeps citing it for the condition on the chain (A4) |
| The same citation in the "Merge" clause and the *Disabled* cell | `docs/design.md` *Components and their states*, the row of the merge button, and the same row of `docs/design.ko.md` *부분과 그 상태* | As above, for the row (A2) |

The work removes no code and no test.

Framed 2026-12-18 by framer, before the build.
