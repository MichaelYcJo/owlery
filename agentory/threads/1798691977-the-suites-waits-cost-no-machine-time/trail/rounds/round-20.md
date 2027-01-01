# Review round 20: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: 681e6fadb, fixes 47665fd7f..681e6fadb
```

The range is one merge of the base, whose conflicts were resolved by hand. This round reads the resolution and what stands beside the base after it. The rounds between 6 and this one are the other part's.

## Findings

### 1. The merge takes #2221's text out of the changelog, so the release's note says nothing of it

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/changelog.md`
evidence: executed `git diff de02328f0 681e6fadb -- agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/changelog.md`, `git grep -c 2221 <commit> -- <that file>` at both commits; read `apps/desktop/src/daemon/release-note.ts:55`, `docs/product.md` on "Publish…"
```

Why it matters: the owner publishes the release with a note that leaves out #2221, which is merged and ships in it. The note is built from one `changelog.md` for each work item, as the newest commit of the release holds it (`release-note.ts#addedOf`). This work item has one directory for its pull requests. At the base the file holds #2221's text. At the target it holds #2223's alone, and #2221 stands nowhere in it. Once this merges, the text is gone from the integration branch, and #2223's text goes out under the number of #2221's pull request.

Every bullet of #2221's text is still true at the target. `docs/roadmap.md` has a later work item rewrite a bullet that its own work makes untrue, and no other. Earlier work items of several pull requests kept the text of the earlier ones and added a section, such as the one of #1670, #1009, #1644, #2061 and #2206, whose file stands at `e0c95e242`.

The fix keeps both texts under one title. Each `[…]` stands for the lines of the named commit, unchanged but for what is written here.

```markdown
# Changelog: a test's wait for a chain has 30 seconds for each step, and a line of waiting test runs leaves the Mac's ports free

Issues #2221 and #2223. This is for whoever works on Owlery's code, and the app that ships is the same. No limit of a test was raised.

## A wait for a chain of several stages

Issue #2221.

[… de02328f0, from "A test could wait once" to the end of the section "A wait that reads git", its last "What to know:" with it]

## The line of waiting test runs

Issue #2223.

[… 681e6fadb, from "Runs of the desktop app's suite that share a machine" to its end]
```

```aicd
verdict: fixed 4bef7b364
answer: Both texts stand under one title, as the finding gives them, and the memo holds the two closed rows of the first part again, with this part's as the third.
```

## Confirmations

What matched: beside the base only this part's own change stands. `git diff de02328f0 681e6fadb` names 16 files. In 13 of them, the three scripts, the three test files and both editions of `docs/testing.md` among them, the added and removed lines are those of `git diff 786e80b0d 47665fd7f`. The other three are `changelog.md`, `gaps.md` and `frame/plan.md`.

What matched: nothing of #2221 came back in an earlier state. A merge that `git merge-tree` made by itself from `786e80b0d` gives the same tree but for those three files. `chain-run.ts`, `chain-stages.ts`, `chain-run-steps.test.ts`, `daemon-run.ts` and `waits.ts` are the base's, byte for byte.

What matched: `frame/plan.md` holds the base's rows and this part's. Its row on the title now names `fix:` for this pull request, as the last change of the launcher's line has it (`e55956324`), and #2221's `test:` stands in the title of its merged commit.

What matched: both editions of `docs/testing.md` say one thing after the merge. The base's new sentences on waits, the typecheck and the shards stand in both as at the base, and this part's sentences on a port that cannot be asked stand in both as at `47665fd7f`. Neither contradicts the other.

What matched: this part works on the merged tree. `waits.ts` now rests longer after a slow read, and the cases of the line and of the slots wait through it. They passed four times of four.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named nothing, so there is no line to judge.

Cases that drive another program: none in the range. The merge changes no test file of this part.

## Nits

| What differs | Location |
|---|---|
| Rows 1 and 2 of #2221 left the memo, both closed. `frame/questions.md` Q2 names "the 93 files of `gaps.md` row 2", and `trail/phases/phase-2.md` and three rounds name those rows too. The number 1 now stands for another row. The base's two rows and their lists can stay as they are, with this part's row as the third | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| `test/suite-turn.test.ts` and `test/suite-ended-runs.test.ts`, which start real launchers. This round's run of them stood in the machine's line for about 5 minutes behind five runs and was ended there. The launcher's modules and both files are those of `47665fd7f` | the tree at the target | the broad run |
| The whole suite and the typecheck over the merged tree | the tree at the target | the broad run |

## Probes

`<scratch>` is this round's scratch folder, with a clone at the target. No probe of the line was run.

| Command | Result |
|---|---|
| `git merge-tree --write-tree --merge-base=786e80b0d 47665fd7f de02328f0`, then `git diff --stat <its tree> 681e6fadb` | Conflicts in `changelog.md`, `gaps.md` and `frame/plan.md` alone, and no other file differs |
| `node scripts/test-in-electron.mjs test/suite-line.test.ts test/suite-turn-slots.test.ts`, 4 times at a load of 18 to 25 | 58 passed each time |
