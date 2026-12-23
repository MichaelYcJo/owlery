# Inspection: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

`<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the audited commit, and `<item>` is `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle`. Each break was made in that clone alone and restored. With no break, the cases of the seven files the breaks name passed, 81 of 81. The rows that name 055fbe52f are the second audit's, and the others the first's, at 26fc4f68c.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A clone that lacks the merged commit is told apart from a commit that holds no reversal | `<item>/trail/phases/phase-2.md`, the mutants of `late-reversals.ts` | `<run> test/daemon-late-reversals.test.ts`, with the null of a commit the clone lacks turned into an empty set | holds: 2 of 14 failed, S3 and the count of git's calls |
| A reversal the merged commit holds is refused in the worktree | the same record, the mutants of `carry-place.ts` | `<run> test/daemon-late-reversals.test.ts`, with that refusal's condition false | holds: S4 failed |
| The commit in a worktree carries the work item's own trailer | the same record, the mutants of `decision-carry-checkout.ts` | `<run> test/daemon-late-reversals.test.ts`, with the settle's trailer in its place | holds: S1 failed |
| S13 and S14 are red where the checkout is read before what the carry before left | `<item>/trail/phases/phase-1.md`, *seen red* and the mutants of `daemon-carry.ts` | `<run> test/daemon-carry.test.ts`, with the early read of the refusal taken out | holds: S13, S14 and the case of A8 and A9 failed |
| A carry to a given number goes on while it waits behind such a one | the same record | `<run> test/daemon-carry.test.ts`, with the exemption of a given number taken out | holds: S16 failed |
| An address SSH reads is read in a temporary repository | the same record, the mutants of `origin-repository.ts` | `<run> test/origin-repository.test.ts`, with every address handed to `gh` as an argument | holds: 6 of 6 failed |
| No remote of the person's git configuration answers for `origin` | the same record | `<run> test/origin-repository.test.ts`, with `GIT_CONFIG_GLOBAL` left out | holds: the second case of S19 failed |
| No start of the daemon's stands on a pull request that reads merged | round 1's finding 1, its close | `<run> test/daemon-new-inspection.test.ts test/chain-start-refusal.test.ts`, with the start's refusal taken out | holds: the case of #1842 failed in each file |
| Both cases of the send fail with the sentence before the fix | round 2's finding 1, its close | `<run> test/daemon-new-inspection.test.ts test/comment-send.test.ts`, with the old sentence in `comment-send.ts` | holds: one case failed in each file |
| The first judged clause of a small change: a case fails with the fix of `aa6b19241` taken out | round 2's finding 1 | the run of the row above | holds |
| The second judged clause: `aa6b19241` alters no format another program reads | round 2's finding 1 | reading of its diff | holds: it changes the words of one refusal and records |
| The frame says what a running chain, and one started before the merge was read, does, and names the issue that holds it | round 2's finding 2, its close | reading of *Scope*, *Out*, in `<item>/frame/design.md` against `pull-request-watch.ts#watches`, the probe two rows below and issue #1892 | holds |
| Each item of `## Rule changes` says what the diff of `docs/` did, in both editions | round 2's `## Probes` | a script that looks up each `from:`, `to:` and `check:` in the section its item names | holds: each `to:` stands once in its section, and no replaced `from:` is left |
| A work item whose pull request merged starts no chain any more | `<item>/changelog.md:7` | `<run>` of a copy of the case of #1842 in `test/daemon-new-inspection.test.ts`, whose stored pull request is open and which `gh` answers as merged from before the press | does not hold: the press answered `inspectionStarted`, a crafter, a proofer and an inspector ran on the merged branch, and the chain called `gh pr create` |
| A carry to a new issue that waited behind one whose record was not written opens none and names that issue, also where the checkout has changed meanwhile | `<item>/changelog.md:8` | `<run> test/daemon-carry.test.ts`, its case of S16 | does not hold in one state: where a carry to a number between the two wrote the decision, the case expects the third to be told that the checkout moved, with no issue named |
| A work item starts no chain once Owlery has read that its pull request merged, and one started after a merge on GitHub and before that read still runs and can open a second pull request | `<item>/changelog.md:7` at 055fbe52f | `<run>` of the case of #1842 in `test/daemon-new-inspection.test.ts`, and of its copy whose stored pull request is open while `gh` answers it as merged | holds: the case passed, and in the copy three sessions ran and `gh pr create` was called |
| A carry that waited names the first one's issue, and where a carry to a number wrote the decision in between, it opens none and says that the checkout moved on | `<item>/changelog.md:8` at 055fbe52f | `<run> test/daemon-carry.test.ts -t "S16\|S13\|S14"` | holds: 3 of 3 passed |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1842: a reversal made after the merge reaches a record a settle reads, or the view says that it does not and offers the carry | `late-reversals.ts` compares the worktree's record with the head GitHub merged and never with the base, so a squash, a rebase, a merge commit and a settled base read alike; `view/decisions.ts` says it and `shared.ts` offers the carry; a merged commit the clone lacks reads `known: false`, with its own sentence and the carry | holds |
| #1842: a case holds it for a work item whose branch has merged | `daemon-late-reversals.test.ts` S1 on a squashed and settled base, and `late-reversal-carry.test.ts` in the built app | holds |
| #1859: a carry that waited is told of the issue first, whatever the checkout holds, and the window says so at its next opening | `daemon-carry.ts#carry` throws `own.refused` before it reads the place, with `mayStand` | holds |
| #1859: cases for an issue with a number, for one with no address, and for a carry to a given number | S13, S14 and S16 of `daemon-carry.test.ts` | holds |
| #1859, its comment: the two comments become true and the exception leaves the head comment of `daemon-carry.ts` | the three texts at HEAD | holds |
| #1857: an alias carries to the repository it leads to, which the dialog names before the press | `origin-repository.ts#viewedAlone`, S17 | holds |
| #1857: an alias that leads to no host is refused with a sentence that names it | `originRepository` puts the address and `gh`'s words into the refusal, S18 | holds |
| #1857: the issue never goes to a repository other than the one `origin` names | the temporary repository has one remote and no configuration or variable that names another; the opening and the read of a number name the repository, and an address elsewhere is not written | holds |
| `## Removes`: the exception of the waiting carry, and the read of `origin` as a method of the carry's subject | a search of `apps/desktop/src` and `docs/` for `#1859` and for the checkout alone; `goesTo` calls `originRepository` and reads nothing itself | holds |
| The merge of the base, which brings #1738 | `startResting` refuses a merged pull request before it takes a merge back, a refused start ends as `stopped` with that sentence, and `beginChain` asks `whyNoStart` for every other start | holds |
| The release note, read whole | `<item>/changelog.md` | does not hold at lines 7 and 8, by the last two rows of `## Claims re-run` |
| The release note, read whole at 055fbe52f | `<item>/changelog.md` against the source, which no commit changed since 26fc4f68c | holds: no sentence of it is contradicted |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `<item>/pr.md`, "Two states stay as they were" | A third stays: a chain a person starts after a merge on GitHub and before the daemon read it, which #1892 holds beside the running one |
| `<item>/changelog.md:7`, "whose commits reach no pull request" | A whole chain on the merged branch opens a second pull request that carries its commits, as #1892 says; the commits of a send left to a pane reach none |
| `docs/architecture.md`, "The daemon starts no chain on a work item whose pull request merged, whatever asks for the start", and its Korean edition | It reads as the rule #1892 is to make whole; until then HEAD keeps it for a merge the daemon has read |
| Issue #1890, "Two paths lose it" | Two more ways to a second issue stand, neither new: a window that did not wait and presses after the first carry ended, since the daemon keeps nothing; and, where the clone lacks the merged commit, a carry from the view and one from the settle's dialog, which the row tells the person |
| `<item>/user-flow.md`, "Refused" leading back to the draft | Where the checkout moved, the sentence asks the person to open the dialog again, and the draft on screen cannot be carried |
| `<item>/pr.md` at 055fbe52f, "is told of that issue" | Where a carry to a number wrote the decision in between, the waiting window is told that the checkout moved, as `changelog.md:8` now says |
| `<item>/user-flow.md` at 055fbe52f, the arrow "The checkout stands as it did" | Where `origin` names another repository by then, the refusal too asks the person to open the dialog again |

```aicd
target: 26fc4f68cb5d31c0a6fcd52b992c4192c78f3d74 against 52b3183b8c886bd232b796612a7b47586af79162
confirms: round-2#1
confirms: round-2#2
Verdict: withheld reason: `changelog.md:7` says that a work item whose pull request merged starts no chain any more, and HEAD starts one where the merge was made on GitHub and the daemon has not read it yet, up to five minutes, which ran three sessions and opened a second pull request (#1892); and `changelog.md:8` says that a carry to a new issue that waited behind one whose record was not written names that issue, where HEAD tells it only that the checkout moved once a carry to a number between the two wrote the decision (`daemon-carry.ts#takeBack`, the case of S16), so the release note is false in those two states
```

```aicd
target: 055fbe52fd071e9fc30faada4f384011b5fb7a5e against 52b3183b8c886bd232b796612a7b47586af79162
confirms: round-2#1
confirms: round-2#2
Verdict: cleared
```
