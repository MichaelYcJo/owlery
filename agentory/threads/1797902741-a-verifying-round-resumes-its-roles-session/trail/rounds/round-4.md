# Review round 4: 1797902741-a-verifying-round-resumes-its-roles-session

```aicd
target: b701cb277d51d63b3d93e7edede2291b1a07ae9c, fixes 1ff92ea714f4fd023526e72591908467be6ccf9a..b701cb277d51d63b3d93e7edede2291b1a07ae9c
```

The range changes documents, records and one docstring, and no line of code that runs. It also joins the first part's own commits to this branch by two merges. The round reads what changed, holds it to the code round 3 read, and compares the trees of the merges.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `docs/architecture.md:463` and its Korean edition now say that an inspection starts a new session after a round because a round read the branch since, and that it starts a new one too where the branch no longer holds the inspected commit. Both hold after every verdict. The two `to` texts of `frame/design.md` say the same words, and the docstring of `earlierInspection` leaves what the new session is handed to `stage-records.ts#inspectionStage`. The finding's command, run again at the target, prints the two right lines of `apps/desktop/role-bundle/agents/inspector.md`, the row of `frame/grounding.md`, and round 3's own text.

The close names one further place, the lead of a bullet of `changelog.md`. It now says that a new session starts where the inspection "cannot go on from an earlier one, or should not", which holds for each case the bullet lists. `frame/grounding.md:90` now ties the audit as a first one to a `withheld` verdict, as the inspector's definition does.

What matched: whether the frame's corrected sentences hold against the code. H4 (b) says that the session's entry started on the parent of the commit that recorded the verdict, as `verdictReads` and `resumeOf` have it. H6 says that the run takes each read and each command again, carries nothing over from its conversation, and stands on the committed section only where a new session does, as the definition has it. *Operational impact* says that the first verifying round and the first later inspection after an update start fresh. That holds, since an older entry names no `kept` and the digest of the rules covers Owlery's version.

What matched: whether what worked before still works. The one source file the range changes is `apps/desktop/src/daemon/session-resume.ts`, in a docstring. The range touches no seam, so no break is owed.

What matched: whether the joined history changes the tree. It does not. `69744d44f` holds the tree of `ade081461`, and `042ebcc52` holds the tree of `7ac642da4`, which is also the tree of `1eb6c6f30`, the head #1813 merged. Git's own merge gives the same tree for each, so no resolution hides a change. The merge base with the release branch is still `9ba280f65`, so the pull request's diff is the second part alone.

What matched: whether the join hides something from the pull request check. The round found nothing that it does:

- Each `fixed` commit of rounds 1 to 3 is now an ancestor of HEAD. The statement the check asks for was true of the tree before, since the squash and the first part's head hold one tree.
- The first part's gate run and inspection are ancestors now too, where the check called them unrelated before. It still refuses both, the gate run as behind HEAD and the inspection as lapsed, each over a commit of phase 3. So neither old record can stand in for this part's own.
- Against round 3's target the check counted the first part's old commits as changes no round read. With this round's target at HEAD they are behind it. Rounds 1 and 2 read them, and the first part's inspection cleared them.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the file runs the steps of a work item's chain, and the range changed nothing in it.

One subject: `apps/desktop/test/chain-prompts.test.ts` the file holds what the prompts of the chain say, and the range changed nothing in it.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, `gated`: `apps/desktop/test/role-session-resume.test.ts:50` stands, for the reason round 3 gives.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What the closed row of `gaps.md` says of the run on a login: the two costs, the one session in both entries and both verdicts, and what the second section read. The round read the row and not the run's ledger or its `inspection.md` | `gaps.md` *Not verified* | the inspector, from what the run left |
| Whether a resumed inspection costs less over several work items, and withholds as readily as a new one | `frame/design.md` *The reading that shows the saving* | the orchestrator who takes that reading |
| The whole suite, the repository-wide lint and the typecheck | the merged tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `git rev-parse <commit>^{tree}` for the six commits of the join, and `git merge-tree --write-tree` for each of its two merges | `69744d44f`, `ade081461` and the second merge: `3d8cfb921`. `042ebcc52`, `7ac642da4`, `1eb6c6f30` and the first merge: `307f3337c` |
| `git merge-base --is-ancestor <commit> HEAD` for `db9a9c495`, `261511e24`, `c67920910`, `6741008e3`, `5656c4a2e`, `d8c2840e9`, `8e6efd0c3` and `e403d2048` | exit 0 for each |
| each item of `frame/design.md` *Rule changes* counted in the documents of `9ba280f65` and of the target | each `from` once in the base and not in the target, each `to` once in the target and not in the base |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two files, each named under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, answered under `## Confirmations` |
