# Grounding: a pull request merged by hand is found by the look, and only a merge into the base counts

`<scratch>` is the framer's scratch folder, outside the repository.

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph on what follows a cleared inspection | The marks of a branch's own merged work and the look of at most once each 5 minutes, which `design.md` *Scope* items 1 to 4 extend |
| `docs/architecture.md` *Overall layout* | A subject stands in one module and no file passes the limit of `scripts/file-sizes.mjs` (*Scope* item 7, G9) |
| `docs/roadmap.md` *Releases and the tracker* | Which idea becomes an issue: neither of *What the daemon could do beyond the issue* meets a condition |

## Facts

- **G1. What produces #1943.** The look lists open pull requests alone, and nothing else asks GitHub for a work item that stores none while no chain runs (`apps/desktop/src/daemon/pull-request-find.ts`). It stands in this repository, and the work changes it.
- **G2. What produces the first half of #1953.** The upstream's name is taken only where the remote-tracking branch holds the work item's `routing.md` (`apps/desktop/src/daemon/pull-request-find.ts`). Executed, `sh <scratch>/test_tmp_prune.sh <scratch>`, git alone: after a remote branch was deleted and `git fetch --prune` ran, `git for-each-ref` still gives the upstream's remote and branch, marked `[gone]`, and the remote-tracking branch is gone. So the name is there to read, and the mark is not.
- **G3. What produces the second half.** Neither the list's fields nor the test holds the base a pull request merged into (`apps/desktop/src/daemon/merged-of-branch.ts`).
- **G4. The commits alone do not decide for a pruned name**, against what #1953 says. Executed, `sh <scratch>/test_tmp_marks.sh <scratch>`, git alone: a branch cut from a shared one, which took the shared branch's later commit in as a `git pull` of its upstream does, holds a commit of the shared branch's pull request that its start does not, and not the merge. By today's marks that pull request reads as the work item's own, and the work item's would never open. In the same run, the commits of the shared branch hold no `routing.md` of the work item, and those of the work item's own pull request do. A next part cut from the base, or one that took the base in, holds the merge and is passed over.
- **G5. What a call costs, and what bounds it outside the repository.** GitHub gives a person 5,000 points an hour and at most 100 pull requests in one page. Executed, `gh api graphql` with `rateLimit{cost}` on this repository: the 100 newest merged pull requests with no commits cost 1 point, and one pull request with its first 100 commits costs 1. Executed: `gh pr list --state merged --limit 100` with those fields made one request in 0.9 s. The list by a branch's name with its commits costs 30, as #1954's frame measured, so the look does not use it.
- **G6. What the look then spends.** At a look each 5 minutes, a repository goes from 12 to 24 points an hour, and each merged pull request that bears a looked-for name and is passed over adds 12, whatever the count of work items. It is under one point in a hundred of G5's quota for a repository with two of them.
- **G7. How far 100 reaches.** Executed, the same query: in this repository, the hundredth newest merged on 2026-12-21, three days before. What a person opens and merges between two looks is among the newest. A daemon that was off for longer in a repository this busy can miss one, which *Scope* Out 3 names.
- **G8. Who acts on a stored merge.** A release's close and a build that waits for a prerequisite read the stored state `merged` as the work having merged (`apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/prerequisite-hold.ts`), so a merge into another branch stored as merged by the look would tell a release that a work it lacks has merged. Both are asked again where the lists are sent, which the watch's turn does after a look that stored (`apps/desktop/src/daemon/daemon-clients.ts`).
- **G9. Room in the files.** Executed, `wc -l`: `apps/desktop/src/daemon/daemon-pull-request.ts` holds 994 lines, `apps/desktop/test/daemon-pull-request.test.ts` 991 and `apps/desktop/test/chain-pull-request.test.ts` 991, against the limit of 1000 that `apps/desktop/test/file-sizes.test.ts` holds. All three take edits in place alone, so the look's cases on a daemon stand in `apps/desktop/test/look-merged-by-hand.test.ts`, which `design.md` *Rule changes* names.
- **G10. The two sendings give the base.** The sending of `apps/desktop/src/daemon/pull-request-send.ts` reads the base's name on GitHub before it asks for merged ones, and hands the same name to `gh pr create`; the look reads it by the same rule from the work item's stored base.
- **G11. Which places store what a look finds.** For a work item that is not archived, the adoption of an open one also rewrites the body, asks for a merge and owes a comments read (`apps/desktop/src/daemon/daemon-pull-request.ts`). The store of a merge the read before a create found does none of these (`apps/desktop/src/daemon/merged-meanwhile.ts`). For an archived one, `apps/desktop/src/daemon/archived-pull-request.ts` stores whatever state it reads.
- **G12. Stand-ins for `gh`.** Executed, `git grep -l 'pr list' -- apps/desktop/test`: `apps/desktop/test/chain-run.ts` answers a list of merged ones apart, with none by default. `apps/desktop/test/bring-up-world.ts` and `apps/desktop/test/fixtures/sample-gh/gh` answer every `pr list` alike, so the look's new list reads their answer too.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Count a merge into another base, and name that branch in the refusal | A person merges the branch into a trial branch: the work item reads as merged, its release closes without the work in it, and the person has to open the pull request by hand (G8) | #1953 allows it, and it leaves the defect standing. #1954 took it, on the ground that the look follows an open one whatever its base; that ground does not hold for a merge nobody saw |
| Pass over a merge into another base unless that branch has since reached the base | One more question of git, for a history nobody has met | A pull request of what is left opens, and the person sees it |
| Take a pruned name with the commits as its one mark, as #1953 proposes | A shared branch pulled in and merged reads as the work item's (G4) | The record's mark costs one read of git and no call |
| Keep in the store each name a branch was pushed under | A new field of the store for what `git config` holds already | G2 |
| List merged ones by each branch's name at a look, as the read before a create does | 360 points an hour for each work item looked for: 14 of them spend a person's whole quota (G5) | One list serves the repository |
| One list of every state in place of two | Closed and merged ones push old open ones off the list, or it grows to many pages at each look | It would lose open pull requests the look finds today |
| Ask for merged ones only at a window's hello or a refresh | A release and a waiting build stay at rest with no window connected (G8) | The look runs with none |
| Store the merge through the adoption of an open one | It asks for a merge and a rewrite of the body of a merged pull request (G11) | The other store does neither |
| A look more often | It narrows the gap and does not close it | It answers the symptom |
| A new module for the look's merged ones | Two files would answer which merged pull request is the branch's own | `merged-of-branch.ts` is that subject's module |
