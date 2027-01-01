# Phase 8: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### How a ring is judged

The daemon judges the rings each time it makes its lists, from what it holds by then. `frameAt` reads the plan for the build that is owed already, and now gives the issues of its `build-after:` block too, so a ring costs no process of git and no call to GitHub.

| What changes | What becomes of the ring |
|---|---|
| A member merges, its plan is changed by hand or by "Start without…", or its plan no longer reads | It ends in the lists that carry the merge or the new head |
| A member is archived | It ends, and it is made anew at the restore |
| A member's worktree folder was removed by hand | It stays, since the plan stands on the branch |
| A member's branch is gone | It ends once two looks in a row found the branch gone (`daemon-branch-follow.ts#isGone`) |
| Git fails at the read of a branch | The work item keeps the wait the ring gave it |
| Two work items of one issue | The ring stands only where both wait. Both are named then, and a press leads to neither |
| The members stand in two repositories or on two bases | No ring, since the hold of a build looks an issue up in one repository and on one base |

### Once for a ring, over a restart

- The store holds the ring each work item was told of (`repositories.ts#StoredWorkItem.ringTold`), as it holds the merges left to the person. It is written once a window was sent the ring or its notice went out, and taken away once the lists show that the ring ended.
- A daemon that starts takes the stored rings as the rings that stood before. So a ring that still stands is told no second time, and a work item whose branch is not read yet does not end it.
- A ring is told apart by its repository, its base and the set of its issues. One that ended and came back is told again, and so is one that another work item joined or left.
- A daemon that closes before the notice went out does not store the ring as told, so the next one tells it.

### Departures from the frame

- H8 has the daemon set the ring "at each read of a branch whose plan changed and at its start". It is judged at each making of the lists instead. A merge and an archive end a ring too, and neither changes a plan.
- No other handover changed. `ring` is the field H8 states.

### Gaps of the frame filled

- **What the window draws** is one more "Waits for" at the end of the path: "“Save the filter”, which waits for this", with "through other work" on a ring of three or more. Its whole line names every work item of the ring and says what ends it. It has the mark of a wait for the person, since only a person's change of a plan ends it. The strip and a lane of the board draw it from `path-live.ts`, so no file of the board changed. The person reads the result, and the proofer.
- **The work item's line in the lists is unchanged.** It says the wait once the build comes to its hold. The ring is told by the notification and the path.
- **A work item whose chain ran a build waits for nothing** until a chain rests on the hold again, since it passed that hold. Where a chain rests on the hold, only the issues that still hold the build count.
- **The notification names muted work items too**, where one of the ring is not muted, as the notification of a request counts them. It opens the first that is not muted. The work item in front of the person does not hold it back, since it tells of the others too.
- **The rule on what a person is told before the daemon's first whole read** gets an exception for a ring (`daemon-notices.ts`). What is found then mostly happened before the daemon ran, and a ring stands now.
- **`docs/product.md` and its Korean edition** said that the rest of what happens now is read as the line in the lists is. The ring is the one thing the line does not say, so the sentence names it. No row of `## Rule changes` names that document.

### What the next phase meets

Phase 7 draws arrows between lanes from the waits of the plans and the chains. Two lanes of a ring each hold a node "Waits for" that names the other already, and `WorkItem.ring` gives the issues of the ring in order. This phase touched none of `renderer/board.ts`, `renderer/view/board.ts`, `index.html` and the board's rows of `docs/design.md`.

### The account of the search

The two reads cover this phase's commits. The phases before it merged, each after its own rounds. The facts that changed are what the notices tell of, what the end of the path is read from, and what `frameAt` gives:

```
git grep -n -w -E 'ring|rings' -- apps/desktop/src docs apps/desktop/role-bundle
git grep -n '고리' -- docs
git grep -n 'what happens now' -- docs
git grep -n 'holds a frame and owes a build'
```

- `apps/desktop/src/daemon/prerequisite-hold.ts` and `apps/desktop/src/daemon/daemon-prerequisites.ts`: the sentences on the hold's own ring, which still hold, and the walk they describe moved to `prerequisite-rings.ts`
- `docs/architecture.md` and `docs/architecture.ko.md`, the rule of the hold: what GitHub is asked of a ring, which did not change
- `docs/architecture.md` on the path of a work item: the window still reads the rest of what happens now from the lists
- `docs/design.md` on a lane of the board: "A wait that names another work item by its title" holds the ring's node too
- the other lines are the keyboard's ring, the icons' ring and the review's loop

### The runs

The launcher ran these files of `apps/desktop/test`:

- 731 cases passed in `prerequisite-rings`, `prerequisite-hold`, `prerequisites-turn`, `notices`, `daemon-notices`, `view-notifications`, `view-line`, `view-line-state`, `view-questions`, `view-inspection`, `inspection-apart`, `draft-releases-view`, `path-live`, `path-strip-now`, `view-board`, `view-approval-line`, `chain-standing`, `branch-follow`, `renamed-branch`, `renamed-routing`, `repositories`, `repositories-file`, `held-told`, `daemon-reads-order`, `branch-read-change`, `records-sent`, `since-merge`, `record-source`, `citations`, `layers` and `file-sizes`.
- 247 of 248 cases passed in `daemon-rings`, `daemon-prerequisites`, `daemon-issue-done`, `daemon-notices-merge`, `daemon-notices-run`, `daemon-branch-facts`, `daemon-branch-follow`, `daemon-reads-branches`, `daemon-reads-build-commits`, `daemon-reads-records`, `daemon-record-reads`, `daemon-inbox`, `daemon-inbox-reads`, `daemon-stay`, `daemon-stay-limit`, `daemon-repositories`, `daemon-restart`, `daemon-gone-reads`, `daemon-work-path`. The one that failed is the first below.
- 980 cases passed, on the phase's last code, in `branch-since-base`, `chain-command`, `chain-start`, `citations`, `closing-commits`, `commit-files`, `commit-ids`, `commit-reads`, `daemon-archive`, `daemon-archived-issue`, `daemon-branch-facts`, `daemon-branch-follow`, `daemon-branch-name`, `daemon-creation-panes`, `daemon-failing-cases`, `daemon-inbox-reads`, `daemon-late-reversals`, `daemon-ledger-export`, `daemon-merge-leaves`, `daemon-notices-pane`, `daemon-pane-agents`, `daemon-panes-agent-state`, `daemon-prerequisites`, `daemon-reads-branches`, `daemon-reads-build-commits`, `daemon-reads-record-file`, `daemon-reads-records`, `daemon-record-reads`, `daemon-rings`, `daemon-role-sessions-end`, `daemon-since-merge`, `daemon-word-panes`, `daemon-word`, `daemon-work-items-archive`, `daemon-work-items`, `documents-check`, `env-files`, `git-hooks`, `git-programs`, `git-remote-programs`, `layers`, `left-git`, `new-inspection`, `path-live`, `prerequisite-hold`, `prerequisite-rings`, `release-stop-notices`, `remove-folder`, `shared-state`, `since-merge`, `work-item-writes`, `work-path-reads`, `worktree-stands`, `worktrees`.
- 41 of 42 cases passed in `board` and `path-strip`, the built app. The one that failed is the second below.
- `daemon-rings` passed slowed (`OWLERY_TEST_SLOW=1`). The type check of `apps/desktop`, `scripts/file-sizes.mjs` and `scripts/documents-check.mjs` passed.

Two cases failed that this phase did not change:

- `daemon-work-path.test.ts` "begins no board's read that still waits for its turn once the daemon closes" failed once in the run above, with four reads begun where it expects two, and passed in three runs of its file alone.
- `board.test.ts` "keeps the step under the pointer, the one with the keyboard and the place a lane was scrolled back to" failed in each run on this machine, and in the same way with `apps/desktop/src` as `e95ec13dc` holds it. The lane stood at 473 px where its end is at 620 px, for as long as 2 s, with the window at a pixel ratio of 1. The case makes a window of 1,440 px 1,230 px wide, and 473 px fits the lane's end at the wider size. What keeps the lane there was not looked into.

### Limits

- **An issue finished outside Owlery can still close a ring** where Owlery holds an unmerged work item of it, until the chain that waits for it comes to its build and GitHub is read. As that build then starts, one list can hold the ring again for a moment.
- A head whose plan git failed to read is read again only once the branch moves, as the other facts of the frame are. A ring that plan closes is not named until then.
- A build that a pane's session runs by hand is not read as a build that began, so its work item can stand on a ring while it works.
- A plan whose `build-after:` block does not read gives no wait. The daemon says so where the chain commits that plan and at the hold, and nothing says so of one a person commits before that.
- A ring that ends within the five seconds the daemon gathers its notices is still told, as every other notice is.
- A work item with no issue or no base branch stands on no ring.

### Seen red

Each block is a mutation run whose mutants were seen red, or the run that showed a case was missing and the run after it. Each command ran from the repository's top, `<scratch>` being the phase's scratch folder, and `$T` stands for `node scripts/test-in-electron.mjs --bail 1`.

Which work items stand on a ring. The 2nd and the 7th survived first:

```
agentic mutate apps/desktop/src/daemon/prerequisite-rings.ts --cwd apps/desktop --out <scratch>/m1 --tests "$T test/prerequisite-rings.test.ts" --replace '!its.some(({ merged }) => merged) && ' '' --replace 'its.filter(({ archived }) => !archived)' 'its' --replace 'open.length > 0 && ' '' --replace 'open.every((other)' 'open.some((other)' --replace ' && sameBase(other.baseBranch, item.baseBranch)' '' --replace ' && other.repoId === item.repoId' '' --replace '!archived && !merged && issue !== null' 'issue !== null' --replace 'if (left.size === stuck.size) break;' 'break;'
agentic mutate: 8 mutants, 6 red, 2 SURVIVED, 0 with no verdict (11.2s)
```

Both have a case since, in "takes a base with its remote's name for the same base":

```
agentic mutate apps/desktop/src/daemon/prerequisite-rings.ts --cwd apps/desktop --out <scratch>/m4 --tests "$T test/prerequisite-rings.test.ts" --replace 'its.filter(({ archived }) => !archived)' 'its' --replace '!archived && !merged && issue !== null' 'issue !== null'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

What the daemon holds that the judgment is given:

```
agentic mutate apps/desktop/src/daemon/daemon-rings.ts --cwd apps/desktop --out <scratch>/m2 --tests "$T test/prerequisite-rings.test.ts" --replace 'new Map(uses.store.workItems().flatMap(({ item }) => (item.ringTold === undefined ? [] : [[item.id, item.ringTold] as const])))' 'new Map()' --replace '(this.uses.branchFollow.isGone(item) ? [] : null)' 'null' --replace 'waitedBefore === undefined ? [] : [waitedBefore]' '[]' --replace ' || named.includes(issue)' '' --replace '=== undefined ? ownBefore :' '=== undefined ? null :' --replace 'waitsFor.some((waited) => waited.issue === issue)' 'true' --replace 'chain?.stages.at(-1)?.kind === "build" ? [] : named' 'named'
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (9.7s)
```

Two of its lines in the form they took after, the issue a record does not name and the build a chain ran:

```
agentic mutate apps/desktop/src/daemon/daemon-rings.ts --cwd apps/desktop --out <scratch>/m15 --tests "$T test/prerequisite-rings.test.ts" --replace '?.issue?.number ?? ownBefore' '?.issue?.number ?? null' --replace '(this.uses.branchFollow.isGone(item) ? [] : null)' 'null'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.6s)
agentic mutate apps/desktop/src/daemon/daemon-rings.ts --cwd apps/desktop --out <scratch>/m22 --tests "$T test/prerequisite-rings.test.ts" --replace 'chain?.stages.some(({ kind }) => kind === "build") ? [] : named' 'chain?.stages.at(-1)?.kind === "build" ? [] : named'
red: the cases failed against the mutation (exit 1) (2.6s)
```

The notification. The 7th and the 8th, which name the work items of two rings through one issue, survived first:

```
agentic mutate apps/desktop/src/shared/rings.ts --cwd apps/desktop --out <scratch>/m3 --tests "$T test/prerequisite-rings.test.ts" --replace 'if (known || first' 'if (first' --replace 'ring === undefined || seen.has(workItem.id)' 'ring === undefined' --replace '[...ring].sort((a, b) => a - b)' '[...ring]' --replace 'find(({ muted }) => !muted)' 'at(0)' --replace ' && sameBase(other.baseBranch, baseBranch)' '' --replace 'other.repoId === repoId && ' '' --replace 'return same.length > 0 ? same : its;' 'return its;' --replace 'return same.length > 0 ? same : its;' 'return same;'
agentic mutate: 8 mutants, 6 red, 2 SURVIVED, 0 with no verdict (15.2s)
```

"names the work items of its own ring where an issue has others on another" holds both since:

```
agentic mutate apps/desktop/src/shared/rings.ts --cwd apps/desktop --out <scratch>/m5 --tests "$T test/prerequisite-rings.test.ts" --replace 'return same.length > 0 ? same : its;' 'return its;' --replace 'return same.length > 0 ? same : its;' 'return same;'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

Once for a ring. The 7th survived, and the line it took out is gone, since a ring nobody was told of always stands among the gathered notices:

```
agentic mutate apps/desktop/src/daemon/daemon-notices.ts --cwd apps/desktop --out <scratch>/m6 --tests "$T test/daemon-notices.test.ts" --replace '? ringNotices(this.rings, lists.workItems) :' '? [] :' --replace 'ringNotices(this.rings, lists' 'ringNotices(new Map(), lists' --replace 'this.begun ? gathered : gathered.filter(({ ring }) => ring !== undefined)' 'this.begun ? gathered : []' --replace 'this.begun ? gathered : gathered.filter(({ ring }) => ring !== undefined)' 'gathered' --replace 'for (const id of ring) this.ringsUntold.add(id);' '' --replace 'if (!this.rings.has(id)) this.ringsUntold.delete(id);' '' --replace $'    this.ringsUntold.clear();\n' '' --replace 'if (ring !== undefined) return ring;' '' --replace 'for (const id of ring) this.ringsUntold.delete(id);' ''
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (17.2s)
```

The window's comparison and the end of the path:

```
agentic mutate apps/desktop/src/shared/notices.ts --cwd apps/desktop --out <scratch>/m8 --tests "$T test/notices.test.ts" --replace $'  ({ held, now }) => ringNotices(ringsIn(held), now.workItems),\n' '' --replace 'ringNotices(ringsIn(held)' 'ringNotices(new Map()'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.9s)
agentic mutate apps/desktop/src/shared/path-live.ts --cwd apps/desktop --out <scratch>/m23 --tests "$T test/path-live.test.ts" --replace '...(mergedWorkItem(workItem) ? [] : inRing(workItem, workItems)),' '...inRing(workItem, workItems),' --replace 'issue !== workItem.ring?.[1]' 'true' --replace 'each.id !== workItem.id && each.ring?.[0] !== next' 'false' --replace 'work === undefined || another !== undefined ? null :' 'work === undefined ? null :' --replace ' || chain.waitsFor?.length === 0)' ')'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (10.6s)
```

The plan at the head, and the store:

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --cwd apps/desktop --out <scratch>/m21 --tests "$T test/chain-standing.test.ts -t frameAt" --replace 'if (error instanceof PrerequisitesUnread) return [];' '' --replace 'buildOwed: true, buildAfter: builtAfter(plan)' 'buildOwed: true, buildAfter: []' --replace 'roundsIn(held).length > 0 ? null : await' 'await' --replace '!readPhases(plan).some((phase) => phase.open)' 'readPhases(plan).length < 0'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (14.0s)
agentic mutate apps/desktop/src/daemon/repositories.ts --cwd apps/desktop --out <scratch>/m17 --tests "$T test/repositories.test.ts -t ring" --replace $'if (ring === null) delete item.ringTold;\n    else item.ringTold = [...ring];' 'if (ring !== null) item.ringTold = [...ring];' --replace ' && value.ringTold.every((issue) => typeof issue === "number")' '' --replace '...(ringTold === undefined ? {} : { ringTold }), ' '' --replace ' || JSON.stringify(item.ringTold ?? null) === JSON.stringify(ring)' ''
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.6s)
```

The seams in the daemon, held by `daemon-rings.test.ts`: the read of a branch in `daemon-reads.ts#frameOf`, the lists in `daemon-clients.ts#linedWorkItems` and `daemon-work-items.ts#workItemOf`, the store behind the notices in `daemon-wiring-clients.ts`, and the looks for a branch that is gone, which `branch-follow.test.ts` holds. The two states of a read that failed, and the field that goes to no client, survived first, and cases were added for them:

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --cwd apps/desktop --out <scratch>/m19 --tests "$T test/daemon-rings.test.ts" --replace 'buildOwed: false, buildAfter: null };' 'buildOwed: false, buildAfter: [] };' --replace 'existsSync(item.worktree) ? [] : null' '[]'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.9s)
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --cwd apps/desktop --out <scratch>/m10 --tests "$T test/daemon-rings.test.ts" --replace '...(ring === undefined ? {} : { ring })' ''
red: the cases failed against the mutation (exit 1) (8.4s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --cwd apps/desktop --out <scratch>/m20 --tests "$T test/daemon-rings.test.ts" --replace 'ringTold: _ring, ' ''
red: the cases failed against the mutation (exit 1) (9.6s)
agentic mutate apps/desktop/src/daemon/daemon-wiring-clients.ts --cwd apps/desktop --out <scratch>/m11 --tests "$T test/daemon-rings.test.ts" --replace 'parts.store.toldRing(id, ring)' 'undefined' --replace '(item.ringTold === undefined ? [] : [[item.id, item.ringTold] as const])' '[]'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.7s)
agentic mutate apps/desktop/src/daemon/daemon-branch-follow.ts --cwd apps/desktop --out <scratch>/m12 --tests "$T test/branch-follow.test.ts" --replace 'known.branch === item.branch && known.reads >= LOOKS' 'known.reads >= LOOKS' --replace 'known.branch === item.branch && known.reads >= LOOKS' 'known.branch === item.branch'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.7s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-rings.test.ts`, each case: every read of a ring and of what was told stands on the daemon's read of git after the case's commit, shown reached by the `done` of a `readLists` in `listsRead`
- `apps/desktop/test/daemon-rings.test.ts` "are named no more once one of them was archived": the read after the archive and after the restore stands on its `done`, and then on that of `listsRead`
- `apps/desktop/test/daemon-prerequisites.test.ts` "holds each of two work items whose plans name each other": the rings stand on the daemon's read of both branches, shown reached by the `until` for the first's ring
- `apps/desktop/test/daemon-prerequisites.test.ts` "names the ring of a frame the chain committed and one committed by hand": the absent ring stands on the first's chain at rest on the hold, shown reached by the `until` before it; the commit by hand on the answer `workItemCreated`; the rings on the `until` for the second's ring
- none in `apps/desktop/test/prerequisite-rings.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/path-live.test.ts` and `apps/desktop/test/repositories.test.ts`: calls in the case's own process; `apps/desktop/test/chain-standing.test.ts`: git runs to its end in the case
