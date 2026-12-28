# Review round 5: 1798314458-a-renamed-branch-keeps-its-work-item

```aicd
target: abdc581e2, fixes d9fb39240..abdc581e2
```

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: with the branch renamed on GitHub and in git and fetched with no prune, the look gives the old name and then the new one, finds the pull request on the new one, and the push goes there, with the old upstream or none (E7). It finds it too where this branch pushed the new name before the rename (E2) and after a rename there and back (E5). A colleague's branch of the new name with a base of its own stays unread, merged in or not (E1, E6), and so does one with a commit of theirs that this branch does not hold (L). Each of the two conditions fails a case of `apps/desktop/test/hand-push.test.ts` when taken out. The docstrings and both editions of `docs/architecture.md` give the condition as the code has it.

What matched: every probe of rounds 2 to 4 gives at the merged tree what it gave before, or what the tried snippet of round 4 gave.

What matched: the resolution of `354520979` in `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts` and `apps/desktop/test/daemon-run.ts` keeps `branchGone` of this work and `buildTaken` of #2135 at each place, with the base's new words of the count of commits and this work's words of a branch that is gone. Counted word by word, each file both sides changed, the ones git merged by itself among them, holds the sum of the two changes in both merges, and no merge changed a file that neither side did.

What matched: the merged tree contradicts nothing of this work. What #2135 reads newly is read at the head of the branch under the name the store holds, which the follow changes and then has read again.

What matched: a limit, and no finding. Where another person made the branch of the new name from commits this branch holds, and it holds nothing this branch does not, as before their first commit is fetched or once theirs were merged in here, the look asks for it second. With one open pull request on the old name the work item takes that one (L). With none there, or more than one, it takes the colleague's: the view shows its number, its state and its checks as the work item's, and the next push goes to the colleague's branch, which is #2134. Owlery merges it only while its head is this branch's head. Before this work, and with no rename, the look takes it the same way.

Cases that drive another program: none in `apps/desktop/test/hand-push.test.ts`: git and the stand-in for `gh`, each run to its end before the next line, and the push the case awaits

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the range does not touch it, and the file still holds the pull request of a work item alone.

One subject: `apps/desktop/src/renderer/index.html` the range does not touch it, and the file still holds the window's page and its styles.

## Nits

| What differs | Location |
|---|---|
| The last paragraph names the push's side of a colleague's branch of the new name and not the look's. After "It is the same with no rename: #2134." add: "The look has the same limit where another person made the branch of the new name from commits this branch holds, and it holds nothing this branch does not: where other than one open pull request stands on the earlier name, the work item takes theirs." | `gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target, the three files resolved by hand among it: it is labelled `unverified`, which is honest | `gaps.md` *Not verified* | the broad run |

## Probes

Each ran in a clone at the target, from `apps/desktop`, over a bare repository as the remote. The file `test_tmp_own.test.ts` is the round's own and is in no commit.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_own.test.ts`, the probes O, B, C and E of rounds 2 to 4 | as `## Confirmations` gives them |
| The same file, L: a colleague's branch of the new name made from this branch's pushed commit | with no commit of theirs, and with one merged in here: the look gives the old name, then the new one, and takes the colleague's pull request where none stands on the old name; the push then lands on the colleague's branch. With one fetched and not merged: the look gives the old name alone, and git refuses the push to the new one. With one open pull request on the old name, push and look are on it in all three |
| `node scripts/test-in-electron.mjs test/hand-push.test.ts` without the `--is-ancestor` of `own`, then without its `holds` | one case fails for each |
| Each file both sides of `354520979` and `abdc581e2` changed, its words counted at the merge's base, both parents and the merge | the sum of both changes in each |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | names `apps/desktop/src/daemon/daemon-pull-request.ts`, 985 lines, 980 at the base, and `apps/desktop/src/renderer/index.html`, 2276 lines, 2275 at the base, as in round 2 |
