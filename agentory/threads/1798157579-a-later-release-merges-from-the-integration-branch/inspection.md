# Inspection: 1798157579-a-later-release-merges-from-the-integration-branch

`<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a scratch clone at the audited commit. Each break of a module stood in a copy of that module, which a copy of its test file imported, and those copies ran in one run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The release's cases are red against the code before the change | `trail/phases/phase-1.md` *What this phase found* | `<run> test/daemon-release-close.test.ts -t 1696.s`, with the claim's five paths as `94d1aa6d4` holds them | holds: 3 of 3 cases fail, on the old sentence that the head lacks commits of `main` |
| Breaks of the judgment are red: no merge goes on, every merge goes on, more than one shared commit passes | `trail/phases/phase-1.md` *What this phase found* | `<run> test/base-adds-nothing.test.ts` against each break | holds: each red, on a case that names the broken guard |
| A read that throws in place of giving its sentence is red | `trail/phases/phase-1.md` *What this phase found* | the same file, with `throw error;` first in the `catch` | holds: the cases of S7 and S8 fail |
| The seam in `delegatedMerge` is held | `trail/phases/phase-1.md` *What this phase found*; `trail/rounds/round-2.md` *Probes* | `<run> test/release-merge.test.ts` without `tip.behind === null`, without `tip.holds`, and with `lacked(undefined)` | holds: the case "asks what the commits of the base the head lacks change only where" fails under each |
| The seam in `daemon-release-close.ts` that gives the read to the merge is held | `trail/phases/phase-1.md` *What this phase found* | `<run> test/daemon-release-close.test.ts -t 1696.s`, with `lacked` not given | holds: 3 of 3 cases fail |
| The guards of round 1's fixes are held: the tip GitHub names, and git with no replacement ref and no grafts file | `trail/rounds/round-1.md` finding 1, `answer:` | `<run> test/base-adds-nothing.test.ts`, with each guard alone removed | holds: "is held where the clone fetches another tip than GitHub names" and "is read from the commits as they were made" fail, each alone |
| The guards of round 2's fix are held: a cut above the shared commits holds, and one below the shared commit does not | `trail/rounds/round-2.md` finding 1, `answer:` | the same file, with the cut test never matching, and with the shared commits not left out of it | holds: "is held in a shallow clone that lacks the history of either branch" and "is nothing in a clone whose cut hides nothing" fail, each alone |
| GitHub's `behind_by` counts as `git rev-list --count` does | `trail/phases/phase-1.md` *What this phase found* | `gh api repos/{owner}/{repo}/compare/main...94d1aa6d4` and `git rev-list --count 94d1aa6d4..origin/main` | holds: 13 and 13, and `base_commit.sha` is the tip of `origin/main`, `925e3e327` |
| The comment and S5 as `9d8670079` leaves them: a cut at or below the shared commits can hide that one is the ancestor of another, and the merge is then held as sharing more than one newest commit | `apps/desktop/src/daemon/base-adds-nothing.ts:66`; `frame/design.md` S5 | a probe that bundles `baseChangeSays` and asks it in clones of one remote at `--depth` 1 to 6, of the history of the case at `apps/desktop/test/base-adds-nothing.test.ts:143` | holds: 1 to 3 are held with the command. 4 is held as "more than one newest commit", and goes after `git fetch --unshallow origin`. 5 and 6 are whole and go |
| If the repository's folder lacks a part of the two branches' history, the row gives the command that brings the rest | `changelog.md` line 6 | the same probe, its clone of depth 4 | does not hold: the clone lacks a part of that history, the release is held, and the row gives no command |
| Read again at `8c110cddf`: a shallow clone lacks a part of the history, and the row can instead give the command that brings the rest | `changelog.md` line 6, as `8c110cddf` rewrites it | the same probe | holds: the row gives the command in the clones of depth 1 to 3 and not in the one of depth 4, and `changelog.md` states the fact nowhere else |
| `9d8670079`, which no round read, meets the two judged clauses of a small change | `git show 9d8670079` | read against HEAD | holds: outside the records it changes one comment, so no behaviour needs a case and no format changes |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The condition that replaces "the head holds the default branch's tip" | `docs/architecture.md:601`, its Korean edition, `apps/desktop/src/daemon/base-adds-nothing.ts` | holds: the tip's tree is the tree of the one newest commit the head and the tip share |
| What refuses the merge where the default branch holds changes of its own or the release was squashed | `apps/desktop/src/daemon/base-adds-nothing.ts:71`, `apps/desktop/test/base-adds-nothing.test.ts`, `apps/desktop/test/daemon-release-close.test.ts` | holds: the comparison of the two trees refuses both, and the row names the files and the ways on |
| Whether GitHub's comparison (`behind_by`) reads as git's count does | `frame/design.md` *Scope*, and the row above on `behind_by` | holds |
| Owlery merges a second release's pull request from `release/next`, held by a case of the layer `daemon` on a bare remote | the case of S1 in `apps/desktop/test/daemon-release-close.test.ts` | holds: it merges, tags and reads `closed`, with the tree of the head |

## Notes

No note.

```aicd
target: 66d859f29a7efd822bd5d12fb9d5e927dd633885 against 94d1aa6d4f58e724f10e8884a6b876a5a6a6ec91
Verdict: withheld reason: `changelog.md` line 6 says "If the repository's folder lacks a part of the two branches' history, as a shallow clone can, the row gives the command that brings the rest of the history", and HEAD contradicts it: a shallow clone cut at or below the shared commits lacks such a part, is held by `apps/desktop/src/daemon/base-adds-nothing.ts:69`, and its row gives no command. `9d8670079` corrected this fact in the comment and in S5 and left it here. The sentence that mends it: "If the repository's folder is a shallow clone, which lacks a part of the history, the row can instead give the command that brings the rest."
```

```aicd
target: 8c110cddfd0a9cd8db8628b1fa14adf3c1258a48 against 94d1aa6d4f58e724f10e8884a6b876a5a6a6ec91
Verdict: cleared
```
