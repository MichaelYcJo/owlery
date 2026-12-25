# Phase 2: 1798182933-a-refused-merge-waits-for-the-person

## What this phase found

**What ends the wait of a base, and what the person sees.** The frame's M5 names the ends and leaves how they are met to the build.

- A merge that waits reads the other pull request itself, in its own turn of the base and before the reads that tell it the base's tip (`merge-turns.ts#MergeTurns.unreadInto`). So the wait does not stand on the watch still following that pull request, and a tip read before the unread merge landed is not used. `docs/aicd.md` *What holds for every workflow* 7, which the frame's plan names, asks a merge to read the tip after the one before it.
- Where that read fails too, the wait ends once the store shows the work item archived or deleted, or its pull request merged or closed (`pull-request-watch.ts#unreadStands`). This is what ends the wait on a pull request GitHub never answers for. The store is asked at the next turn of the base, so the merge that waited is asked at its next read, up to `prRestPollMs` after the archive.
- A release has no such second end, since a person cannot remove one from the lists. Its wait ends at an answering read, which the close makes at each of its own reads and each waiting merge makes too, or with the daemon.
- The hold says which work item or release it waits for, what ends the wait, and on a work item that "Merge" in its view asks at once. A release's row leaves that last sentence out, since it holds no such button.
- The holds are in memory, as `frame/plan.md` *Alternatives considered* chose. After a daemon's end, the next daemon reads each pull request before a call for it, and holds no other merge for one whose end the last daemon did not read.

**Gaps of the frame, and what the build took.**

- The settle's merge of a release holds its base as the release's own merge does, and is named "the settle of release X", for the ground `trail/phases/phase-1.md` gives for its judgment.
- Once a read answers for the pull request that held a base, the watch reads the pull requests that waited at once, in place of after their own longer wait (`daemon-pull-request.ts#PullRequestSubject.readBase`).
- M6 speaks of the work item that holds its base's turn. A work item whose merge's end is not read takes that turn where nobody holds it, since the read before its call finds its checks passed and frees the turn. Where another work item holds the turn, it keeps it. That one is not brought up either while the end is not read, by *Scope* item 3, and its pull request says why.
- `docs/architecture.md` and its Korean edition name `merge-end.test.ts` and `watch-merge-end.test.ts` in the `check:` line under the paragraph phase 1 changed, which no item of `## Rule changes` gives.

**The cases, `seen red`.** Each unit was changed with `agentic mutate` from `apps/desktop`, after the commit, and the cases noticed.

The hold on a base's merges, `seen red`: a store that no longer shows the merge ends the hold and forgets it, an answer for another pull request ends nothing, and another base is not held.

```
agentic mutate src/daemon/merge-turns.ts --timeout 0 --replace 'if (!stands) this.answered(merge.url);' '' --replace 'merge.stands?.() ?? true' 'true' --replace '      if (merge.url !== url) continue;' '' --replace 'const merge = this.unread.get(JSON.stringify([repository, base]));' 'const merge = [...this.unread.values()][0]; void base;' --tests "node scripts/test-in-electron.mjs --bail 1 test/merge-turns.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (14.9s)
```

What the store shows of that merge, `seen red` for an archived work item and for another pull request:

```
agentic mutate src/daemon/pull-request-watch.ts --timeout 0 --replace 'item !== undefined && item.archivedAt === null && !(' 'item !== undefined && !(' --replace '!(item.pullRequest?.url === url && ' '!(' --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

The turn's reads, `seen red` for the unanswered reads that pass over no such holder, and for the first that answers:

```
agentic mutate src/daemon/base-bring-up.ts --timeout 0 --replace 'found.is === "unanswered" && before.unread' 'before.unread && limitMs < 0' --replace 'if (found.is === "unanswered" && before.unread)' 'if (before.unread)' --tests "node scripts/test-in-electron.mjs --bail 1 test/base-bring-up.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.2s)
```

The bring-up, `seen red`: a turn another holds is not taken, nothing starts while the end is not read, and the turn is kept through unanswered reads.

```
agentic mutate src/daemon/daemon-bring-up.ts --timeout 0 --replace 'if (holder !== null && holder !== workItemId) return;' '' --replace 'if (unread !== null) return this.leaves' 'if (unread === "") return this.leaves' --replace 'this.reads.set(workItemId, { ...NO_READS, unread: true });' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/base-turn-reads.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1145.9s)
```

The release's merge, `seen red`: held for another's, holding for its own, and its own hold ended by its caller's read.

```
agentic mutate src/daemon/release-merge.ts --timeout 0 --replace 'if (unread !== null) return { asked' 'if (of === "") return { asked' --replace 'if (became.is === "unread") turns.leaveUnread(folder, base, { url, of });' '' --replace $'  turns.answered(url);\n' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/release-merge.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (11.2s)
```

The watch's merge against a started daemon, `seen red`: the second merge is held, is asked as soon as the first's pull request was read, and is asked once the first work item is archived.

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace 'if (waits !== null) return { ...read' 'if (waits === "") return { ...read' --replace 'if (waited !== null) this.readBase(held.repository.id, waited);' '' --replace '() => unreadStands(this.store.workItem(item.id)?.item, viewed.url)' '() => true' --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-merge-end.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (186.7s)
```

The seam from the watch to the bring-up's turn, over real git, `seen red`:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 0 --replace 'this.bringUp.onUnread(repository.folder, viewed.base, item.id);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-bring-up.test.ts"
red: the cases failed against the mutation (exit 1) (114.6s)
```

**The runs.** The set is that of phase 1, chosen for the same reason.

```
node scripts/test-in-electron.mjs test/base-adds-nothing.test.ts test/base-bring-up.test.ts test/base-tip.test.ts test/base-turn-reads.test.ts test/chain-pull-request.test.ts test/check-failures.test.ts test/check-output.test.ts test/comment-events.test.ts test/comment-texts.test.ts test/daemon-bring-up.test.ts test/daemon-merge-leaves.test.ts test/daemon-merge-pass-left.test.ts test/daemon-merge-pass-limit.test.ts test/daemon-merge-pass.test.ts test/daemon-merge-pull-request.test.ts test/daemon-open-pull-request.test.ts test/daemon-prerequisites.test.ts test/daemon-pull-request-chain-run.test.ts test/daemon-pull-request-comments.test.ts test/daemon-pull-request.test.ts test/daemon-release-close.test.ts test/daemon-release-hold.test.ts test/daemon-release-left-out.test.ts test/daemon-release-number.test.ts test/daemon-release-settle-judgment.test.ts test/daemon-release-settle.test.ts test/daemon-stage-turn.test.ts test/gh-stand-in.test.ts test/inspection-apart.test.ts test/merge-ask.test.ts test/merge-end.test.ts test/merge-method.test.ts test/merge-pull-request.test.ts test/merge-reviews.test.ts test/merge-turns.test.ts test/pull-request-comments.test.ts test/pull-request-find.test.ts test/pull-request-owed.test.ts test/pull-request-watch.test.ts test/pull-request.test.ts test/release-close-github.test.ts test/release-close.test.ts test/release-hold.test.ts test/release-members.test.ts test/release-merge.test.ts test/release-number.test.ts test/release-settle-github.test.ts test/release-settle-judgment-git.test.ts test/release-settle-judgment.test.ts test/release-settle-worktree.test.ts test/release-settle.test.ts test/shot-links-stage.test.ts test/submodule-pointers.test.ts test/test-runner-merge.test.ts test/test-runner-press.test.ts test/view-merge-pull-request.test.ts test/watch-merge-end.test.ts test/watch-merge.test.ts test/citations.test.ts test/layers.test.ts test/repositories.test.ts test/repositories-file.test.ts test/chain-merged-by-hand.test.ts test/chain-merged-meanwhile.test.ts test/look-merged-by-hand.test.ts
      Tests  1156 passed (1156)
```
