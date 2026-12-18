# Implementation Plan: the merge button's documents say it is disabled where only the branch's head moved, though the window draws it pressable there (#1466)

## Technical context

The tree as read at `90c6132ee`.

The work builds on four documents and reads two files of code:

- `docs/product.md` *The inspection* and `docs/product.ko.md` *검수*, the paragraph on a person's merge (`frame/design.md` G1).
- `docs/design.md` *Components and their states* and `docs/design.ko.md` *부분과 그 상태*, the row of the merge button (G1).
- `apps/desktop/src/shared/merge-offer.ts`, what the view compares (G2), read and not changed.
- `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, what the press refuses (G3), read and not changed.

The structural assumptions are G2, G3 and G7 of `frame/design.md`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Rewrite the sentences of both documents, in both editions, to name the view's own comparison for the second refusal, keep citing item 7 for the condition on the chain, and say once that a move of the branch's head alone leaves the button pressable (*Scope* items 1 and 2) | A reader who follows the citation to item 7 for the condition on the chain still meets the press's conditions there, which read the branch's head. The documents then say plainly that the view does not, so the two readings no longer give two answers. | chosen: what produces the symptom is the documents' citation (`frame/design.md` G1), which the issue asks to change. The code already does what the rewritten sentences say (G2, G3). |
| The view reads the branch's head and holds "Merge" where GitHub's head is not it, so the design document's row stands as it is | The window receives no whole commit of the branch's head, so the protocol needs one more field, and the view needs a sentence and a case of its own. That is a change of code in a patch whose issue asks for documents. #1388 weighed the same comparison and rejected it (`git show 239d289fd:agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/frame/plan.md`, *Alternatives considered*, the row that opens "Compare `pushed` with the branch's head"). The premise that keeps the view as it is, checked: the press refuses in that state before any merge, names both heads and says to push the branch (G3), so no merge goes through at a head GitHub does not hold. | rejected. A follow-up draft holds it (`frame/design.md` *What the daemon could do beyond the issue*). |
| Rewrite item 7 so its condition on the stored commit reads GitHub's head, which makes the documents' citation hold | Item 7 states the press, which reads GitHub's head again at the press, and the view reads it as Owlery last read it, so the citation would still name another reading than the view's. #1463 rewrites the same sentence of item 7 in this release (G10), so the two items would edit one sentence. The issue's *Done when* keeps item 7 cited for the condition on the chain alone. | rejected |
| Rewrite `docs/product.md` alone, which says the state both ways, and leave the design document's row | The row still says the button stands disabled where only the branch's head moved, and the *Disabled* cell still lists that state (G1). | rejected |
| The phase is built after #1463's squash merge into the release branch, and its first act merges the release branch into this work's branch | The build waits for #1463's merge. | chosen: #1463 may change what `mergeOffer` refuses at a cleared head and how item 7 defines the stored commit (G10), and A5 asks the sentences to describe the view at the commit the build starts from. A build on #1463's text writes the sentences once. |
| The phase is built now at `90c6132ee`, and #1463's change is taken at the merge of the release branch | Where #1463 adds a refusal of the view, the merge leaves this work's sentences silent on it, or in conflict with #1463's own edit of the same sentences. The fix and a second round's read of the same sentences follow. | rejected |
| The pull request edits the documents directly | None found. | chosen: the work's subject is the text of the policy documents, and `skills/implement/SKILL.md` *Document layout* of the plugin has such a work item edit them in its own pull request (`frame/design.md` `## Rule changes`). |
| The design writes `## Rule changes` operations on the two documents and leaves them to the settle | The documents would keep saying the state both ways until the settle after the release, and the release would ship them so. | rejected |
| The words of each rewritten sentence, and whether round 3's text ready to paste (G1) is taken as it stands or reworded on #1463's text | None found. | left to the build: no other program reads these sentences. `scripts/documents-check.mjs` counts lines opening with `#` and `|`, and `apps/desktop/test/themes.test.ts` reads the tables of tokens (G7). No later phase reads them, and the results of `frame/design.md` *User scenarios & acceptance* fix what a person reads. |
| A further place outside the policy root that states the view's or the press's conditions, beyond the places G6 names | None found. | left to the build: the proofer reads what the build took, in `trail/phases/phase-1.md` under `## What this phase found`. The builder names there each further place it met and whether it changed it. G6's searches are a sample (contract rule 12). |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The merge button's sentences in the product and design documents, in both editions, name what the view compares and say that a move of the branch's head alone leaves the button pressable while the press refuses. The build starts after #1463's merge, from the release branch merged in (*Alternatives considered*). *Scope* items 1, 2 and 3 | From the repository's top: `node scripts/documents-check.mjs`. From `apps/desktop`: `node scripts/test-in-electron.mjs test/themes.test.ts test/tests-reading.test.ts`, the files `node apps/desktop/scripts/tests-reading.mjs` prints for the four documents (`frame/design.md` G7), and `pnpm run typecheck`. The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, owed because `Check inputs` selects `docs/design.md` (G8); the work item commits no shot. From the repository's top, the command of `frame/design.md` G5 with `90c6132ee` left out, so it reads the tree: it prints no line once the phase is done and keeps none, so no keep file stands. For the issue's two *Done when* items, the run on the real path is that search over the documents in the tree, and the probe of G2 run again in the builder's scratch directory at the commit the build starts from, which shows `mergeOffer` there still offers `cleared` in the state of G4; the round reads the four documents at the phase's commit against `mergeOffer` and the press at that commit | done at `b9c420dd1` |

## Overlap with the release

The release's items were read on 2026-12-18 from their issues, with no branch of #1463, #1435, #1420 or #1441 on `origin` (`frame/design.md` G10).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1463 | `docs/aicd.md` *What holds for every workflow* item 7, the sentence that opens "At the press the daemon reads the branch's head", with its `.ko.md` edition: #1463 rewrites its definition of the commit the pull request stores as sent, which *Scope* items 1 and 2 cite. Where #1463 takes the view's refusal of an adopted head's body, it also adds a refusal to `apps/desktop/src/shared/merge-offer.ts` and changes the sentence of `docs/product.md` *The inspection* that opens "At a cleared head it stands disabled too", the "Merge" clause and the *Disabled* cell of the merge button's row of `docs/design.md` *Components and their states*, and the same places of each `.ko.md` edition. Those are the sentences this work rewrites. | #1463 | The routing of this work orders it after #1463. This work's sentences describe the refusals #1463 may change (A5), so a build on #1463's merged text writes them once (*Alternatives considered*). Where #1463's design holds a `## Rule changes` operation on one of those sentences, this work keeps what that `to` decides, and the settle reads the section as `skills/implement/SKILL.md` *Document layout* of the plugin states. |
| #1435 | The paragraph of `docs/product.md` *The inspection* and the merge button's row of `docs/design.md`, with their `.ko.md` editions, where #1435 shows a failed rewrite of the body under the pull request: its issue names the sentence of the view's second refusal, which *Scope* items 1 and 2 rewrite. | #1466 | Both build after #1463. This work changes four sentences and no code, so it is likelier to be cleared first. #1435 then merges the release branch and writes its sentence beside this work's, keeping what each adds. |

#1420, #1441, #1189, #1034, #1146, #1448, #1453, #1444, #1335 and #1351 were read from their issues. None names the sentences of *Scope* items 1 and 2. A change one of them makes to another section of `docs/design.md` or `docs/product.md` is merged by git with no order.

## Operational impact

None: the work changes documents alone, with no migration, setting, dependency or version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. It frames the documents' sentences the issue names, in both languages, and builds after #1463's squash merge; the screenshot run stays in its Verified by, since the screenshots entry of Check inputs selects docs/design.md. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which frame statement this corrects: G2 and G10 of `frame/design.md`, rewritten in place: the frame was read at `90c6132ee` before #1463 merged, and phase 1's build, after the merge of the release branch, found `pushed` now the commit Owlery last sent with the body, `""` for a pull request found open, so the view's second refusal says the body does not carry the inspection; #1463 added no refusal and left G5's sentences standing. *Scope* item 3 already sends the documents to the view as `merge-offer.ts` judges it after #1463's merge, so no item of *Scope* changes. | Phase 1's hand-back and `trail/phases/phase-1.md`, read against `apps/desktop/src/shared/merge-offer.ts#mergeOffer` and `docs/aicd.md` item 7 at `b9c420dd1` | `frame/design.md` `## Grounding` |
| 2026-12-18 | Which part of *What the daemon could do beyond the issue* the orchestrator takes: item 2, one clause in each edition of `docs/product.md` saying that the press's refusal tells the person to push the branch or bring GitHub's head into it, built in fix pass 1 (`3f570c4a2`). Item 1, the view holding "Merge" where the branch's head is a cleared commit GitHub does not hold, stands in open issue #1474 and is not taken. | Item 2 is marked inside the scope and cheap, and round 1 named it untaken; item 1 changes code and the protocol, which *Scope* *Out* item 2 leaves out, and #1474 already holds it. | `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks for a short part of `frame/design.md` headed *What the daemon could do beyond the issue***. |
