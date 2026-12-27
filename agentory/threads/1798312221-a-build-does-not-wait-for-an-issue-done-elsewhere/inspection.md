# Inspection: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

`<scratch>` below is the inspector's scratch directory, which a restart of the machine cleared after these runs. The test files of pure units ran there against a copy of `apps/desktop/src` and `apps/desktop/test` at the audited commit, bundled with esbuild and vitest's own `expect`, since the machine's test slots were taken. The unbroken copies passed: `prerequisite-hold` 23 cases, `issue-done` 5, `line-state` 44, `release-hold` 14, `release-close` 35, `pull-request-owed` 27, `release-settle` 30. `<scratch>/head2/mut.py` made each break below in that copy, ran the named test file and restored the unit.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Three breaks of `prerequisite-hold.ts` are red: an issue done on GitHub no longer breaks a ring, a ring's issues are not asked of, the closing commit is not taken | `trail/phases/phase-1.md`, *The cases shown able to fail* | `python3 <scratch>/head2/mut.py` | holds: each red, 2 cases of `prerequisite-hold.test.ts` |
| Six breaks of `issue-done.ts` are red: the instant of the reopening, another repository, the closer of an open issue, the order, a page with no cursor, a pull request that did not merge | the same section | the same | holds: each red, 1 case of `issue-done.test.ts` |
| The two rows of the line's rule are red once removed | `trail/phases/phase-2.md`, *The cases shown able to fail* | the same | holds: 4 and 3 cases of `line-state.test.ts` red |
| The mark `person` of the hold is held by a case | the same section | the same | holds: 4 cases of `prerequisite-hold.test.ts` red |
| A merge held for the person, and a merged pull request, are read by `withLineStates` | `trail/rounds/round-3.md`, *Confirmations* | the same | holds: 1 case of `line-state.test.ts` red for each |
| Round 3's fix: `ahead` in `mergeOwed`, both conditions of `mergeHold`, and `opened` in `closeMergeOwed` are each held by a case | `trail/rounds/round-3.md`, the `answer:` of finding 1 | the same | holds: 1 case red for each, in `pull-request-owed.test.ts`, `release-hold.test.ts` and `release-close.test.ts` |
| The run on the real path: the build that names #1248 took the base in and started the crafter; the one that names #2006 rested under "Needs you" with "Build waits for #2006"; no write to GitHub | `gaps.md` rows 1 and 4 | read of the run's script, its log and its evidence; not run again | holds: exit 0, with each point printed beside what it read |
| A build that waits for a work item whose chain stopped, whose pull request was closed while its chain runs, or whose plan stands on a ring with its own reads "Needs you" | `trail/rounds/round-5.md`, *Confirmations*, and `docs/product.md:79` | `node <scratch>/p.cjs`, `prerequisiteHold` and `withLineStates` over each state, at `51a809aef`, whose `prerequisite-hold.ts` and `line-state.ts` are the same | holds: `waiting`, `prerequisites`, with `person: true` in each |
| An issue closed by hand no longer holds the build once a pull request that says "Closes #7" merged into the base | `changelog.md` | the same, over `issuePageOf` and `IssueDoneReads`, whose files are the same too | holds: `done`, with the issue open and with it closed |
| The merge of the base has no conflict and adds nothing of its own | `trail/rounds/round-5.md` | `git merge-tree --write-tree 204279050^1 204279050^2` | holds: the tree is that of `204279050` |
| The row of `## Removes`: the pin that a chain at rest on its prerequisites gives its line no row of its own | `frame/design.md`, *Removes* | `git grep` for the old case's words, and the searches R1 to R3 of the frame | holds: the case is gone, and no old statement is left |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The build starts by itself once GitHub reads the issue closed by a merged pull request into the work item's base, also where no work item of this daemon did it. A case holds it. | `issue-done.ts`, `issue-done-reads.ts`, `daemon-prerequisites.ts` (`holdOf`, `arm`, `look`), `prerequisite-hold.ts`; `daemon-issue-done.test.ts` | holds |
| Excepted: while no daemon runs, the build starts at the daemon's next start (#2049) | the issue's edit of 2026-12-27 04:23 KST, before the branch's first commit outside `agentory/` at 04:58; `gaps.md` *Not done* | holds |
| The inbox line says that the build waits and for what, and a wait that nothing on this machine will end is one that waits for the person | `line-state.ts` rows 7 and 11 and `withLineStates`, `view/wait.ts` (`buildWaitsSays`), `prerequisite-hold.ts` | holds. A workflow run that waits for an approval on GitHub is deferred to #2098 |
| The release note | `changelog.md`, each sentence against the code | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-4.md`, *Confirmations*, on #2100: the build reads "Working" beside a stopped chain | It reads "Needs you", as `trail/rounds/round-5.md` says |

```aicd
target: 38b7fa816b2dbb9209429ff23b7ed4b2ddb343a9 against d09214f373dece83f8518ef2902777a5d9978eb4
Verdict: cleared
```
