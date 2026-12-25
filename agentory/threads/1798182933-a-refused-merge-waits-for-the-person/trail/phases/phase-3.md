# Phase 3: 1798182933-a-refused-merge-waits-for-the-person

## What this phase found

**Gaps of the frame, and what the build took.**

- M9 names the conflict the chain hands to no crafter. There is a second conflict that is the person's: the chain handed the merge to the crafter once at this head and this commit of the base, and that pass made no merge. No pass takes it again at that place, so `daemon-bring-up.ts` gives it `personHold` `base` too. The rule of `docs/product.md`, its Korean edition and the items of `frame/design.md` `## Rule changes` therefore say "no pass of the crafter makes that merge" where the frame said that no crafter takes it.
- A conflict whose crafter waits for its account's usage limit carries no `personHold`, since the pass goes on by itself once the limit lets it. A merge git could not test carries none either, since the next read tests again. This follows `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, whose line waits only for what the person ends.
- `apps/desktop/src/daemon/last-look.ts` lists the rows of a line's state that a look's file may hold, and gains `merge`. The frame does not name it. Without it a look that held such a line would read as none.

**What phase 4 stands on.**

- A read that finds another cause for the wait drops `personHold`, and a later read may set the same one again. A check that runs again at the head, a release that closes on the base, and a read of the repository that fails once each do so. So the same refusal can leave the lists and come back, and the notification has to know which refusal it told.
- `personHold` can stand while a higher row gives the line, such as a chain that stopped. The field, and not the row, is what M12 has the notification follow.

**The cases, `seen red`.** Each unit was changed with `agentic mutate` from `apps/desktop`, after the commit.

The line's row, `seen red` for a pull request that is not open and for the row itself:

```
agentic mutate src/shared/line-state.ts --timeout 0 --replace 'pullRequest?.state === "open" && pullRequest.personHold !== undefined' 'pullRequest?.personHold !== undefined' --replace $'  if (pullRequest?.state === "open" && pullRequest.personHold !== undefined) return at("waiting", "merge", null);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/line-state.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.1s)
```

The conflict that is the person's, `seen red`:

```
agentic mutate src/daemon/base-bring-up.ts --timeout 0 --replace ', personHold: "base" };' ' };' --tests "node scripts/test-in-electron.mjs --bail 1 test/base-bring-up.test.ts"
red: the cases failed against the mutation (exit 1) (4.8s)
```

The store that keeps the value `base` across a daemon's start, `seen red`:

```
agentic mutate src/daemon/github.ts --timeout 0 --replace ' || personHold === "base"' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts"
red: the cases failed against the mutation (exit 1) (6.5s)
```

What the start of the bring-up carries on, `seen red` for the first read of a conflict and for a read after a pass that made no merge:

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 0 --replace 'return this.leaves(item.id, { ...owed, held: listed(owed.held) });' 'return this.leaves(item.id, { merges: false, held: listed(owed.held) });' --replace '{ ...stands, held: listed(stands.held) }' '{ merges: false, held: listed(stands.held) }' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-bring-up.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (578.7s)
```

The seam from the bring-up to the pull request the watch stores, over real git (M9), `seen red`:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace $'return { ...read, held, ...(personHold === undefined ? {} : { personHold }) };\n      }' $'return { ...read, held };\n      }' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-bring-up.test.ts"
red: the cases failed against the mutation (exit 1) (100.8s)
```

**The runs.** The set is that of phase 2, with the files that read the line's state, the look and the lists. Its first run failed one case, of `test/daemon-merge-leaves.test.ts`, which compared the bring-up's whole answer and held no `personHold`; the case now names it, and the file ran again alone.

```
node scripts/test-in-electron.mjs test/base-adds-nothing.test.ts test/base-bring-up.test.ts test/base-tip.test.ts test/base-turn-reads.test.ts test/chain-pull-request.test.ts test/check-failures.test.ts test/check-output.test.ts test/comment-events.test.ts test/comment-texts.test.ts test/daemon-bring-up.test.ts test/daemon-merge-leaves.test.ts test/daemon-merge-pass-left.test.ts test/daemon-merge-pass-limit.test.ts test/daemon-merge-pass.test.ts test/daemon-merge-pull-request.test.ts test/daemon-open-pull-request.test.ts test/daemon-prerequisites.test.ts test/daemon-pull-request-chain-run.test.ts test/daemon-pull-request-comments.test.ts test/daemon-pull-request.test.ts test/daemon-release-close.test.ts test/daemon-release-hold.test.ts test/daemon-release-left-out.test.ts test/daemon-release-number.test.ts test/daemon-release-settle-judgment.test.ts test/daemon-release-settle.test.ts test/daemon-stage-turn.test.ts test/gh-stand-in.test.ts test/inspection-apart.test.ts test/merge-ask.test.ts test/merge-end.test.ts test/merge-method.test.ts test/merge-pull-request.test.ts test/merge-reviews.test.ts test/merge-turns.test.ts test/pull-request-comments.test.ts test/pull-request-find.test.ts test/pull-request-owed.test.ts test/pull-request-watch.test.ts test/pull-request.test.ts test/release-close-github.test.ts test/release-close.test.ts test/release-hold.test.ts test/release-members.test.ts test/release-merge.test.ts test/release-number.test.ts test/release-settle-github.test.ts test/release-settle-judgment-git.test.ts test/release-settle-judgment.test.ts test/release-settle-worktree.test.ts test/release-settle.test.ts test/shot-links-stage.test.ts test/submodule-pointers.test.ts test/test-runner-merge.test.ts test/test-runner-press.test.ts test/view-merge-pull-request.test.ts test/watch-merge-end.test.ts test/watch-merge.test.ts test/citations.test.ts test/layers.test.ts test/repositories.test.ts test/repositories-file.test.ts test/chain-merged-by-hand.test.ts test/chain-merged-meanwhile.test.ts test/look-merged-by-hand.test.ts test/line-state.test.ts test/last-look.test.ts test/view-line-state.test.ts test/view-line.test.ts test/view-lists.test.ts test/view-summary.test.ts test/daemon-inbox.test.ts test/daemon-inbox-reads.test.ts test/file-sizes.test.ts
      Tests  1 failed | 1460 passed (1461)
node scripts/test-in-electron.mjs test/daemon-merge-leaves.test.ts
      Tests  7 passed (7)
```
