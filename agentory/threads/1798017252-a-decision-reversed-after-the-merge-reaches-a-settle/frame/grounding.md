# Grounding: a decision reversed after the merge reaches an issue

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the rule that opens "A decision is `decided`" | A reversal no stage took in is written `carried` with the issue it went to, so *Scope* item 2 ends in that state and adds no new one. |
| `docs/architecture.md` *Records are committed to the repository*, the rule that opens "A person carries a reversed decision" | The issue goes to the repository `origin` names and never to one `gh` picks, which decides S19 and rules out a run of `gh` in the checkout itself. |
| `docs/architecture.md` *Records are committed to the repository*, the rule that opens "The daemon commits a person's word" | A word waits while a session works, so S7 blocks the draft until the commit, and the carry takes the worktree's turn (S11). |
| `docs/architecture.md` *Overall layout* | A new subject's code stands in a module of its own: *Scope* items 1, 3 and 5. |
| `CLAUDE.md` *Work items across sessions and machines* | A unit of work is cut where it stands once it grows, which `plan.md` states under its phases. |

## Facts

The three defects stand at the commit `design.md` names. What produces each stands in the repository, and each issue asks to change it.

- G1, the producer of #1842. `apps/desktop/src/daemon/daemon-word.ts` writes a reversal into the work item's worktree and commits it on the work item's branch, and reads nothing of the pull request before it. `apps/desktop/src/daemon/daemon-settle.ts` reads the commit the main checkout stands at, and the settle a release starts reads the tip of the release's branch.
- G2, executed in a scratch repository with git alone: a branch merged by squash, its directory then removed on `main`, and a reversal committed on the branch after. `git show <merged head>:<record>` printed `decided`, `git show HEAD:<record>` on the branch printed `reversed`, and `main` held no such file. So the comparison of H1 answers after a squash merge and after a settle, and neither needs the main checkout.
- G3, executed the same way: `git cat-file -e <an id no object has>^{commit}` exits 128, so a merged head the clone lacks can be told from a commit with no such record. `apps/desktop/src/daemon/commit-reads.ts` answers null for both, which is why H1 carries `known`.
- G4. The stored pull request holds `state` and `head`, the head GitHub held at the last read (`apps/desktop/src/shared/protocol-github.ts`), and a merged one stays stored.
- G5. The functions of `apps/desktop/src/daemon/decision-carry-checkout.ts` take the folder they read and commit in as a parameter, and the trailer is fixed to that of no work item. So a worktree can be given in place of the main checkout, and the trailer and the branch it must stand on are what the place adds.
- G6. A linked worktree reads the same `origin` as the main checkout. Executed in the repository of G2, with a remote added in one and read in the other.
- G7. The view of a work item is offered for one that is not archived. The archived screen shows its preview with no "Reverse" (`apps/desktop/src/renderer/list.ts`). A daemon that starts reads the record of an archived work item too (`apps/desktop/src/daemon/daemon-record.ts`), which S5 stands on.
- G8. A reversal is refused before it is written where the worktree is not on the work item's branch or cannot be read (`apps/desktop/src/daemon/worktree-stands.ts`), so nothing is lost there today.
- G9. The turn of a worktree's commits (`daemon-word.ts`, `inWorktree`) and the queue of the main checkout's changes (`daemon.ts`, `queueChange`) are two orders. The word's commit takes the first alone. The daemon's close waits for the commits of the first and fires the signal that ends them.
- G10, the producer of #1859. In `apps/desktop/src/daemon/daemon-carry.ts` the carry reads the checkout, and throws its refusal, before it reads the refusal a carry before it left. That refusal alone holds `mayStand`, and the window keeps a refusal for its next opening only where that mark stands (`apps/desktop/src/renderer/carry.ts`).
- G11, the producer of #1857, executed with `gh` 2.92.0, reads alone. `gh repo view git@work:cli/cli.git` printed "error connecting to work". In a checkout whose one remote is that address, with an SSH configuration that leads `work` to `github.com`, `gh repo view` printed the repository's address. `gh` had called `ssh -G work`. So `gh` resolves an alias in a remote of the folder it runs in and not in an argument.
- G12, executed the same way. In a checkout with that `origin` and an `upstream`, `gh repo view` answered with `upstream`. With `remote.origin.gh-resolved` set to `base` it answered with `origin`, and where the alias led nowhere it answered with `upstream` again. So no setting of the checkout holds S19.
- G13, executed the same way, in an empty repository with the one remote. The system's own `ssh -G` with a configuration file holding the alias resolved it, and `git@work:`, `work:` with no user and `ssh://git@work/` each answered. A fork answered with itself and not with its parent, with its issues off. An alias that leads nowhere exited 1 with "none of the git remotes configured for this repository point to a known GitHub host". With `GH_HOST` set to another host the same read exited 1, where the read by argument answers.
- G14. Owlery's other reads of a repository on GitHub run `gh` in the checkout or the worktree with no repository named (`apps/desktop/src/daemon/github.ts`), so `gh` resolves the alias there. `apps/desktop/src/daemon/copy-source.ts` and `apps/desktop/src/daemon/daemon-publish-draft.ts` match `github.com` in the text of the address and resolve none.
- G15. `scripts/file-sizes.mjs` refuses a file under `apps/desktop/src` or `apps/desktop/test` past 1000 lines. Executed with `wc -l`: `renderer.ts` holds 955, where the work adds only the wiring of the dialog's opening from the view, and `github.ts` holds 870, where it changes only the head comment.
- G16. `git grep -n "1859"` over the tree outside `agentory/` and the test fixtures, executed, prints the head comment of `daemon-carry.ts` and the row of release 0.18.0 in both editions of `docs/roadmap.md`. The first goes with `design.md` `## Removes`. The row says what that release left, and stays.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Commit the late reversal in the main checkout | The main checkout stands on another branch, has not taken the merge, or was settled already and holds no such record. A file changed there by hand holds the write. Each needs a fallback, and the commit is one the person did not read, on a branch they did not choose, unpushed, so the settle of a release still reads the remote's tip without it. | It reaches a settle in one state out of several, and the carry reaches an issue in all of them. |
| Commit it on the release's branch and push, or through a pull request | Owlery would push to a branch other people build on, at a press that says nothing of a push. After the settle there is again no record. | The same, and at a higher cost for one line. |
| Refuse a reversal after the merge | The person's message is lost at the moment they give it, and must be typed again in an issue. | The issue asks that it not be lost. |
| Say it and offer no carry | The person copies the decision, its grounds and the message by hand. | The carry stands, and G5 shows that a worktree can be given to it. |
| Tell a late reversal by its time against the merge | The times store holds when the daemon first read a block, so a reversal pushed from another machine, or read after a daemon was down, is dated wrong, and a reversal committed before the merge and never pushed looks early. | H1 reads what merged. |
| A settle that also reads each merged branch | The branch and its worktree are the person's to delete, another machine's settle has neither, and a removed directory has nothing to keep. | It holds on one machine and until the first cleanup. |
| Replace the carry's two orders by one queue for the checkout and every worktree | A carry in one work item would wait for a creation, and a word of the person's would wait for both. | The two orders stand on what each protects (G9). |
| Keep the order of the checks in a waiting carry and add the issue to the checkout's sentence | Each refusal of the checkout, the ones it throws among them, needs the addition, and the next one written lacks it. | One earlier check covers each. |
| Run `ssh -G` in the daemon and put the host into the address | Owlery then holds a second copy of `gh`'s rule, with its own case for GitHub's SSH host on port 443. | The issue prefers the way the other reads take. |
| Run `gh` in the checkout with `origin` marked as its default | G12: it answers with `upstream` where the alias leads nowhere. | S19 fails. |
| Read every address through the temporary repository | An `https` address read today would be refused where `GH_HOST` names another host (G13), and no alias stands in one. | It changes what works, for nothing. |
| Units added to `daemon-carry.ts` for the place, the late reversals and the read of `origin` | One class would answer for the order of carries, for where git writes, for what merged and for how `gh` reads an address. | Each is a subject of its own (`docs/architecture.md` *Overall layout*). |
