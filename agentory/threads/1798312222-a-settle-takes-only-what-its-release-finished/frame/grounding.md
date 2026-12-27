# Grounding: a settle takes only what its release finished

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*: every release is built on one integration branch, and "The branch takes no merge of `main` back" | A release's tag is never reachable from the branch the next release is built on, so the bound has to be read another way; merging the default branch back is no fix |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Before the removal, the settle of a release" | Which directories a settler is handed, and that the daemon commits only the policy root and those directories' `gaps.md` |
| `docs/architecture.md` *Records are committed to the repository*, the rule that opens "A person settles a repository's records from the window" | The removal and the close read one rule, so a row that keeps a directory is added in the reader both share |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "A review that does not converge, the ceiling of rounds" | The ceiling ends a review that does not converge, so it has to count one review |
| `docs/aicd.md` *The inspection and its check*, the rule that opens "A work item merged in parts keeps its rounds" | Round numbers go on across parts, so the ceiling moves and the numbers do not. The earlier part is told by the same record at the same path naming the same commit |
| `docs/architecture.md` *Overall layout* | A new subject takes a module of its own, and a file stays within the counts `scripts/file-sizes.mjs` holds |

## Facts

What produces the three symptoms:

- `executed`: `git describe --tags --abbrev=0 --match 'v[0-9]*'` on the tree read gives `v0.13.0`, while `git tag --list` holds `v0.20.0`. `newestTag` of `apps/desktop/src/daemon/settle.ts` runs that command, so what produces #1744 is the read of the bound by reachability on a branch that never takes the release's merge back.
- `executed`: `git ls-tree --name-only <tag> agentory/threads/` gives one directory at `v0.13.0`, and at `v0.20.0` that one with 1797830000 and 1797988409. `readJudgmentTip` of a bundle of the tree's code, run on a clone, hands the settler 1797830000, 1797988409 and 1798184517 at the commit read, the first two kept by an earlier release.
- `executed`: `readRemoval` of the same bundle, on a made repository whose directory holds a plan with one phase closed and one open, removes that directory. `read`: `rowsOf` and `memoKeeps` read `decisions.md` and `gaps.md`, and no reader of the settle opens `frame/plan.md`. That produces #2010's first half.
- `read`: `apps/desktop/src/daemon/chain/step.ts`, `settlement.ts` and `failed-gate.ts` of that folder compare the round record's number with the ceiling, and the numbers go on across parts. `executed`: with a ceiling of 6, `settlementWhy` and `settlementOffers` of the bundle offer `defer` alone at rounds 7 and 8, so in the daemon's chain each open finding of such a round goes to the person with no fix. The pane's rule answers `ceiling` from round 6 on. That produces #2010's second half.
- `executed`: `gateBefore` of the bundle answers `settlement` at round 5 where a settlement stands after round 3, and `inspectionBefore` withholds `undecided` from the inspector where the file holds 3 `undecided` verdicts, whichever part ran them.

What the bound of H1 rests on:

- `executed`: H1's rule, written as a probe over git alone, on made repositories whose first release merged by a merge commit, a squash or a rebase, gives the second release its own directory alone, where today's rule gives it the kept one too. On a branch cut at a tag, with no later tag, with a hotfix tagged since, and with a later release that settled a directory the cut branch still holds, the probe and today's rule give the same directories. With no tag both give every directory.
- `executed`: read at the first release's tip after its tag, a merge commit's tag changes nothing; after a squash or a rebase the tip reads as shipped, with no directory of its own. The close is over by then, since the tag is its last act.
- `executed`: the shared commit of the commit read and the repository's tags is the settle of release 0.20.0, `d6e569f4f`, which `v0.20.0` holds. The two git commands took under 0.2 s together.
- `read`: `git grep` for `"describe"`, `--merged` and `merge-base` over `apps/desktop/src` shows `newestTag` as the only reader of an earlier release from a branch that need not reach its tag. `release-note.ts` of the daemon reads from the tag's commit on the default branch and is right.

What the signal of H2 rests on:

- `executed`: over the 119 work items' directories that commits of the branch removed, a reader that takes any text of a `Status` cell as closed finds one removed with a phase open: `1798111408-a-hook-that-does-not-end-holds-one-change`, phase 4 of 4, removed by the settle of release 0.19.6. Its plan says that phase 4 is a second pull request. Of the directories at the commit read, 1798184517 alone has open phases, 5 and 6, and its design says that they are a second part.
- `executed`: `readPhases` of `apps/desktop/src/daemon/plan-record.ts` refuses most of those plans, because the AgenticSeal plugin writes a commit with no backticks. So the settle cannot read a plan with that reader as it stands.
- `read`: Owlery writes a `Status` cell where its own crafter built the phase (`apps/desktop/src/daemon/build-stages.ts`), and nothing makes a person who builds fill one, so a plan with every cell empty says nothing of what merged.
- `executed`: at the commit read, 1798184517 is kept by an open row of its `gaps.md` alone, so once that row closes the settle would remove the directory between its two parts.

What the row of H6 rests on:

- `read`: `memoKeeps` of `apps/desktop/src/daemon/closing-memo.ts` keeps a directory for each open row, with its id, line, `item:` and `answerer:`, whatever the row's opening.
- `read`: `apps/desktop/src/daemon/memo-hold.ts` stops a stage, the gate and the inspection over an open row whose opening `memo-openings.ts` of that folder does not hold, and `apps/desktop/role-bundle/agents/inspector.md` withholds over one. So a row on a later part needs an opening the form knows. The one of today that fits with no coordinate is `the person`, which the form gives to a run the person takes.
- `read`: the settler of `apps/desktop/role-bundle/agents/settler.md` may close an open row that nothing on record depends on, and a directory under any opening of today is handed to it. No reader of the settle tells a row on a later part from another open row.
- `read`: the party that builds writes the memo on every route (`apps/desktop/role-bundle/skills/implement/SKILL.md` *3. The SDD file set*), the session in a pane among them. The text of the role bundle holds no sentence on a work item merged in parts for a builder: `git grep -n -i -E 'merged in parts|later part|first part|earlier part' -- apps/desktop/role-bundle` prints one line, the invariant of `apps/desktop/role-bundle/skills/core/SKILL.md` on which `fixed` commits a branch may lack.
- `read`: a mend of the memo alone is one commit that owes no round and no second gate (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Before the broad gate and the inspection").

Structural assumptions of the plan:

- `read`: `readSettledAt`, `readRemoval`, `readJudgmentTip` and the settle command all read a directory through `settle.ts`, so a bound and a row given there reach each of them.
- `read`: `standingOf` of `apps/desktop/src/daemon/chain/standing.ts` names the base's commit and builds the reader of `merged-rounds.ts` on it, and the daemon's chain and the chain command both take their standing from it.
- `read`: the pull request check under `pr-check/` names no ceiling (`git grep -i ceiling` prints nothing there), so H5 has no twin in Python.
- `read`: `apps/desktop/test/chain-command-stages.test.ts` holds 996 lines and `apps/desktop/src/daemon/daemon-chain-run.ts` 952, against the limit of 1000 in `scripts/file-sizes.mjs`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Merge the default branch back into the integration branch after each tag | The symptom goes, and each release's merge adds a commit the policy says the branch does not take | `docs/roadmap.md` *Releases and the tracker* rules it out, and a person's repository that Owlery settles need not do it |
| The newest tag by version, wherever it stands | A branch cut for an older line takes a newer line's release as its bound | #1744's second *Done when* item |
| The tree of every release tag | A directory removed by one release and added again by a later one reads as an earlier release's, and its rules are never judged | H1 reads the newest shared releases alone |
| The shared commit's tree alone | After a squash or a rebase the shared commit is the branch's fork, so the kept directories read as the new release's again | Fails S2 |
| The work items the daemon's store files under a release | The store is one machine's, and the settle command and a second machine have none; a work item in parts stands under its first release alone | A commit answers alike for every reader |
| Keep the bound and tell the settler which directories are older | The close still waits for a kept directory whose rows it closed, and each release pays for the reading again | It treats the symptom, and leaves the bound wrong |
| A branch or an open pull request that still names the work item, as the sign of a part to come | Squashed branches stay, so finished work would be kept, and between two parts no branch need stand | Noisy where it speaks and silent where it matters |
| An empty `Status` cell alone, with no closed phase | Every work item a person built with a plan would be kept for ever | See *Facts*, the third line on H2 |
| An open row of the closing memo for a later part under the opening `the person` | The settler is handed the directory, reads a design whose later part is not built, and may close the row, after which the settle removes the directory; the release that finishes the work never judges it, since an earlier release held it | The text alone keeps the directory and leaves both to a judgment. One more spelling lets code tell the row |
| A later part as a phase the builder adds to `frame/plan.md` | A work item with no plan has nowhere to write it, and a plan whose cells nobody filled reads as naming none | The memo stands on every route |
| A row of `routing.md` that counts a work item's parts | Each routing's reader, the form and the pull request check learn a row that most work items never use | The memo's open row already keeps the directory |
| A check that refuses a first part whose later part is named nowhere | No text a program reads exactly says that a part is left | Whether the issue is done is the inspector's judgment |
| Judge each part's rules at the release that ships it | The settler reads a design whose later part is not built and may write rules the code does not hold, and it writes in the `gaps.md` of work under way | A rule written late does less harm than a rule that is not true yet |
| Number a later part's rounds from 1 | The records of the earlier part stand at those paths, and the pull request check reads them there | It breaks `docs/aicd.md`'s rule on parts |
| A higher ceiling | A work item in one part reviews longer, and a third part meets the ceiling again | It treats the symptom |
| Take the row's code into `plan-record.ts` | That reader refuses a cell Owlery did not write, which the build stage needs, while the settle has to read any plan | Two readings of one cell in one unit; the new module may use its reading of the table |
