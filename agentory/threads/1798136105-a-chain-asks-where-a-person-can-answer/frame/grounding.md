# Grounding: a chain asks where a person can answer (#1978, #1982)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *How Owlery runs AICD*, the row "A question after the outset", and *What Owlery takes from each principle*, the row "A question never holds the work" | Past the batch at the outset no question stops a work item. So a work item that no hand-over made is asked no question of the batch by the chain (`frame/design.md` *Scope* item 2). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule "A hand-over's batch is written when it is ready" | The batch is a hand-over's, and a request is what the daemon keeps of one. A work item whose chain stops before its batch already leaves under a request of its own, which is the act *Scope* item 3 reuses. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule "Where another commit takes a judgment of the route to the branch's head" | #1959 already writes no question for a work item in no request on one path. *Scope* item 2 gives the other writers the same rule, and argues it no second time. |
| `docs/design.md` *Components and their states*, the row "The question screen", and *A pull request that changes the window carries its screenshots* | The head of a request's card is stated there, so *Scope* item 4 is a rule change, and the pull request carries the shot of the question screen. |
| `CLAUDE.md` *Framing and research*, the bullet on what produces a symptom | F1, F5 and F9 name what produces each symptom, and each stands in this repository. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet on a heavy check | The screenshot run runs where the diff changes a path of its input, and opens the views whose shots the work item commits (F11). |
| `docs/testing.md` *The runs of a work item* | A phase runs the files that read its change, slowed once where it adds a case of the layers `process`, `daemon`, `pty` or `app`, and no agent runs the whole suite. |
| `scripts/file-sizes.mjs` | No file under `apps/desktop/src` and `apps/desktop/test` passes 1000 lines, and one past 800 is named to the review (F10). |

## Facts

What stands on #1940's branch was read there on 2026-12-25 and is so marked. Every other fact was read at the commit `frame/design.md` names.

**#1982**

- F1. What produces the symptom: `apps/desktop/src/daemon/cut-commit.ts`, on #1940's branch, words one sentence, "Mend that record, and start the chain again", for a record it read from the branch's head and for one it read from the worktree. Where it read the head, a mended file changes nothing the next start reads, since that start reads the head again.
- F2. The same file reads the worktree's text only for a commit that was refused before, and then commits that text as it stands. So the sentence is true there, and *Scope* item 1 leaves it.

**#1978**

- F3. A work item takes a request only where it is made from an issue or by a hand-over: `apps/desktop/src/daemon/daemon-creation.ts` gives a request where an issue was picked, and none otherwise. A work item made on a picked branch with no issue named has none.
- F4. A question of the batch is answered through a request alone. The question screen lists requests (`apps/desktop/src/renderer/view/questions.ts`). The answer of a request refuses a request no work item bears, and the answer of a work item's own questions refuses a question of the batch (`apps/desktop/src/daemon/word-taken.ts`). The work item's view offers "Answer the questions" only where the request is ready. #1959's first round ran such a work item, and each way on was refused (`agentory/threads/1798111404-a-branchs-new-name-reaches-its-records/trail/rounds/round-1.md`, finding 1).
- F5. What produces the symptom: the writers of `apps/desktop/src/daemon/stages-before-build.ts` take the head's `issue.md` as the sign of a hand-over, and a picked branch can carry that file. The class is built from what writes a question of the batch, which is each caller of the one writer `decision-record-text.ts#withBatchQuestion`:
  - the commit of a judgment of the route, which the daemon's chain and the chain command's `route` both call. It reads no request.
  - the commit of a judgment an earlier run left, called by the same two. It reads no request.
  - the commit of what a judgment at the head owes. #1959 gave it the request.
  - the frame's commit, which the daemon's chain alone calls. It reads no request, and it writes the framer's rows for a person beside the route question. This is the path the issue does not name.
  - Beside the writers, a record can arrive holding such a question: a picked branch carries the `decisions.md` of the work item that made it, and a build before this work wrote one by the paths above.
- F6. The chain command of a pane runs in a process of its own and is handed the worktree, not the daemon's store (`apps/desktop/src/daemon/chain-command-stages.ts`), so it does not hold the work item's request. *Scope* item 3 answers its path.
- F7. Structural assumption: the daemon reads a work item's record of decisions through one unit of `apps/desktop/src/daemon/daemon-record.ts`, at its start, at each interval's read and after a stage, and the lists it sends carry what that read gave. *Scope* item 3 stands on it for "when it reads the record".
- F8. Structural assumption: `apps/desktop/src/daemon/request-hold.ts` already decides, with no write of its own, when a work item takes a request of its own, and `apps/desktop/src/daemon/daemon-chain-start.ts` makes the write. A work item in a request alone is `ready` on the question screen once it holds an open question of the batch and none of its request is still being framed (`apps/desktop/src/shared/batch.ts`).
- F9. What produces the untrue head: `apps/desktop/src/renderer/view/questions.ts` heads every ready request "Handed over", with an age where the daemon sent a time. The time it reads is no hand-over's: it is the latest time at which the daemon first read an open question of the batch among the request's work items, as that file's own comment says. So the head names a hand-over where none may have been, and dates it by the last question. A work item is sent with its request's number and nothing that says who gave the request.
- F10. Limits a check of the tree holds the phases to, measured on #1940's branch with `wc -l` on 2026-12-25 (`executed`): `apps/desktop/src/daemon/daemon-chain-start.ts` 830 lines, `apps/desktop/src/daemon/stages-before-build.ts` 746, `apps/desktop/src/daemon/cut-commit.ts` 529.
- F11. `apps/desktop/src/renderer/` and `docs/design.md` are inputs of the screenshot run (`agentory/config.json`, `Check inputs`, `screenshots`), and *Scope* item 4 changes both. The run's view `questions` opens the question screen (`apps/desktop/test/screenshots-views.ts`), and it is the one view whose drawing the head changes.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| #1978: ask every work item whose head holds `issue.md`, and rely on the request of its own alone | A person who picked a branch and handed nothing over is stopped for a route question, on a branch that often holds its build already. | `docs/aicd.md` keeps questions to the batch of a hand-over, and #1959 already chose to go on for one path. *Scope* item 3 is kept only for a record that holds the question already. |
| #1978: keep the writers as they are and close the judgment's commit alone, as the issue names it | The commit of a left judgment and the frame's commit write the same question for the same work item (F5). | It is the fix of one coordinate of a class. |
| #1978: let the work item's own answer form take a question of the batch | An answer to the route question rewrites the routing, which only the request's answer does today, so the form would need that act a second time. | A request of its own reuses the whole path. |
| #1978: give the request at the work item's creation, where its branch holds `issue.md` | A work item stored before this build, and a record that gains the question later, hold none. | The read of the record covers both, and the creation is one of its cases. |
| #1978: head a hand-over's request "Handed over" and a request the daemon gave with other words | The daemon would send who gave each request, a field of the lists that every build of the window reads, and "Handed over 12 min ago" would still date a hand-over by its last question (F9). | One head that names the question's time is true of both, and changes nothing the daemon sends. |
| #1978: leave the head as it is | A person reads "Handed over" over a branch they picked and handed nothing of. | The work gives more such requests (*Scope* item 3). |
| #1982: have Owlery commit the mended file itself where the head's text does not read | Owlery would write over a commit the person made by hand, with a text nobody said was finished. | The issue asks for the sentence, and the act is the person's. |
