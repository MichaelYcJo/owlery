# Inspection: 1798021898-an-archived-issue-is-not-offered-again

`<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the audited commit. Each break was made in that clone alone and restored. The rows whose source or item names 08449bead are the second audit's, and the others the first's, at c07c3875b.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the row, the refusal, the null store, the restore and the delete, and the hold's case of A10, are red against the code before the change | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/trail/phases/phase-1.md:29` | `<run> test/daemon-archived-issue.test.ts test/daemon-prerequisites.test.ts -t "an archive removed\|takes an archived work item for the one"`, with `apps/desktop/src` as 633f055f8 holds it | holds: 5 of 5 failed, the first with #7 offered again and its press not refused |
| The hold's case "takes an archived work item for the one of the issue its store names" is red against a break of its assignment | round 1's finding 3, its close | `<run> test/daemon-prerequisites.test.ts -t "takes an archived work item for the one"`, with `issue = carried` taken out of `daemon-prerequisites.ts` | holds: the case failed |
| The free places go to the repository that answered last | round 2's finding 1, its close | `<run> test/archived-issue.test.ts`, with the loop over the free places in `archivedIssues` ended before it begins | holds: that case failed with 2 reads begun where 14 are expected, and the 8 others passed |
| The wiring that hands the store's issue to the release's reads is held by a case | round 1's last row of `## Probes`, which gave no result | `<run> test/daemon-archived-issue.test.ts`, with `storedIssue` of `daemon-wiring-work-items.ts` answering undefined | holds: 3 of 3 failed, on the refusal of a press |
| The lists take the store's issue at the start, after an archive and after a removal in part | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/trail/phases/phase-1.md:50` | `<run> test/daemon-archived-issue.test.ts test/daemon-archive.test.ts -t issue`, with the guard of `takeStoredIssue` turned round | holds: 4 of 5 failed; the fifth reads the manifest alone |
| Each item of `## Rule changes` says what the diff of `docs/` did, in both editions | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/trail/rounds/round-2.md` *Confirmations* | a script that applies the eight items to both editions at 633f055f8 and compares them with HEAD | holds: each `from` stands once and in the section its item names, and both results equal HEAD's text |
| After a restart with the branch gone, the line of a build that waits says that the work item was archived without a merged pull request, or the build goes on | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md:7` | the case of A10 in `test/daemon-prerequisites.test.ts`, copied, with the merge commit left out of the local `main` | does not hold: the build waits, and its line reads "#7 (First work) merged as 384f80e, which the local branch `main` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again." |
| After a restart with the branch gone, the build goes on where the pull request was read as merged and the base holds its merge; where the base does not hold it yet the line says so, and where no merge was read the line says that the work item was archived without a merged pull request | `agentory/threads/1798021898-an-archived-issue-is-not-offered-again/changelog.md:7` at 08449bead | `<run> test/daemon-prerequisites.test.ts -t "says, after a restart, that the first was archived"`, beside a copy of that case with the merge commit left out of the local `main` | holds: the case passed on its two outcomes, and the copy's line read "#7 (First work) merged as 748f12d, which the local branch `main` does not hold" |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A work item archived with its folder removed counts toward its release, as one whose folder stands does, so its issue offers no "Hand over" | `keepInStore` of `worktree-archive.ts` writes the issue, `ArchiveSubject.recover` and `archivedIssues` read an earlier build's store before the daemon listens, and `takeStoredIssue` and `workItemsOf` hand it to the lists and to the refusal | holds |
| A case holds the release's row for such a work item | `apps/desktop/test/daemon-archived-issue.test.ts`, which hands the lists to `releaseIssues` before and after a restart, with the branch deleted, and sends the press | holds |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* and its Korean edition no longer name the exception | the paragraph on the milestone's issues in both editions; no file outside `agentory/threads/` states the exception | holds |
| The release note of the change, read whole at 08449bead | `changelog.md` against `archived-issue.ts`, `daemon-archive.ts`, `daemon-releases.ts`, `daemon-prerequisites.ts` and `prerequisite-hold.ts` | holds: no sentence of it is contradicted |

## Notes

No note.

```aicd
target: c07c3875b31f8a37918a520ffd2b48fee858089e against 633f055f8c603888901fa2b5a7b668c569629387
Verdict: withheld reason: `changelog.md:7` says that after a restart with the branch gone the line of a waiting build says the work item was archived without a merged pull request, or the build goes on; where Owlery had read that pull request as merged and the base does not hold its merge, as with a local base branch nobody brought up to date, the build waits and its line says that the work merged and the base does not hold it yet (`prerequisite-hold.ts#heldSays`), so the release note is false in that state
```

```aicd
target: 08449bead6b701fc95d8cd9b6a18695101a50138 against 633f055f8c603888901fa2b5a7b668c569629387
Verdict: cleared
```
