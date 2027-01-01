# Review round 32: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: ac2bb2b1f1ece04f56d41f44ea858d68e4fb0c78, fixes e4c4f3f2b..ac2bb2b1f
```

The round reads the fixes of round 31's three findings, the hold of a build that now names a ring by the lists' judgment, and the board's case. It opens no finding, and each close of round 31 holds.

## Findings

None.

## Confirmations

```aicd
confirms: round-31#1
```
What holds: `daemon-rings.ts#RingsSubject.waitedBefore` gives a work item whose plan is not known the issue after its own on each ring of its repository and base. Round 31's P1 and D1, run again, told nothing at the second and the third start, and nothing after a failed read. The close's account of round 31's own code is right: that code put the ring of the work item itself first. Over 26,924 random states of two to six work items, with any of the plans unread, it gave another ring in 89. With `prerequisite-rings.ts#ringOf` on the lowest issue at each step, none of them differed. Its search for the old sentence prints nothing.

```aicd
confirms: round-31#2
```
What holds: round 31's D2, run again, names no ring where the routing at the branch's head reads `the session`. `RingsSubject.itemOf` then has the work item wait for nothing, and a routing with no answer counts as before. Both editions of the rule, `changelog.md`, S31 and the limits of `gaps.md` say it.

```aicd
confirms: round-31#3
```
What holds: the case "names none once the chain of one started its build, its pull request merged, or its routing gives the build to the session, and one again under a routing that names a crafter" of `prerequisite-rings.test.ts` holds both wires. The round broke each again over the new code, the chain handed on as `null` and the merged state as `false`, and both were red, as was the line of finding 2 taken out.

**The hold of a build, by the lists' judgment.** The hold at e4c4f3f2b and the one at the target were given the same 30,000 random states: up to seven work items, two repositories, two bases, several work items of one issue, archived, merged, stopped and closed ones, issues GitHub holds as done, closed or unread, and plans and routings that were not read. The 48,662 holds judged gave the same answer on whether the build starts, the same commits, the same issues that hold it and the same work items it waits for. So no build starts that the base held, and none stays held that the base started. Only the ring's sentence and the mark that an issue is the person's differ. With every plan read, the old sentence said "none can start" of 8,284 holds and was wrong of 5,101. The new one says it of 2,062 and is wrong of 144, each where GitHub holds as done an issue the hold does not ask of.

What matched: no endless read. The turns of the hold and the lists were run in turn until neither changed anything. That took at most three rounds in each of the 30,000 states. Which issues hold a build follows from the merges and GitHub's answers, and no hold reads another's sentence, so no two of them can drive each other. Once the records were read, no sentence said that none can start of a work item the lists named on no ring.

What matched: the issues the hold does not ask GitHub of. 139 of the 144 are the work item's own issue, which the hold at the base did not ask of either. The other 5 are the limit on the second work item of an issue. There a work item of the ring can start, since the issue it waits for was done outside Owlery. The hold still says that none can start, until the chain of that second work item comes to its build, asks GitHub and starts. It holds no build that would start otherwise. The first limit of phase 8 in `gaps.md` says this case: such an issue can close a ring "until the chain that waits for it comes to its build and GitHub is read". It needs no record of its own.

What matched: a build the routing gives to the session, as the person meets it. Nothing in Owlery holds such a build, so a sentence that none can start would be false. Where such a work item is handed to a crafter later, the commit of its routing is a new head, and the ring is named at that read. The window draws the words of a ring only from `WorkItem.ring`, so it says nothing false. `user-flow.md` and both editions of `docs/product.md` speak of builds that wait for each other, which this build does not, so neither had to change.

What matched: the board's case. It was red with the check of the window's socket taken out of `daemon-board.ts#BoardSubject.next`, where the third work item's read began after the close. It counts work items by their heads, so the second git of a read made again adds none.

What matched: the two editions of `docs/architecture.md` say the same in each changed line, and the comments of the changed units say what the code does.

Two parts of the new code are held by no case. Neither leaves a wrong sentence standing. `prerequisite-rings.test.ts` "has the hold of the repository read again where a ring came, went or changed" holds a ring that came and one that went, and no ring whose issues changed while the same work items stand on it. The hold that hands its own plan to the judgment (`this.ringItems({ id: item.id, named })` in `daemon-prerequisites.ts#PrerequisitesSubject.holdOf`) can lose that plan and every case passes, since the next lists have the hold read again.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case of the change. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named the four files it named in round 31. Of these the range changed `daemon-prerequisites.test.ts` alone, by one case made longer, and it is still the hold of a build.

Cases that drive another program:
- `apps/desktop/test/daemon-prerequisites.test.ts` "names the ring of a frame the chain committed and one committed by hand": the daemon's end and start stand on the first's chain at rest, shown reached by `restsOn`; each commit by hand stands on the worktree, shown reached by `workItemCreated`; each read of a ring stands on the daemon's read of the commit, shown reached by the `until` for `branchHead`; each sentence stands on the hold's turn, shown reached by `restsOn`
- `apps/desktop/test/daemon-work-path.test.ts` "begins the read of no work item that still waits for its turn once the daemon closes": the close stands on two reads that hang in git, shown reached by the `until` for `reads.hung()`; the end of those gits stands on the close, shown reached by the call before it; the last count stands on the daemon's end, shown reached by `await closed`, and on 500 ms in which a read begun late would have noted itself, which the break above did
- `apps/desktop/test/prerequisites-turn.test.ts` "marks the issue it waits for as the person's where that one stands on a ring of plans": the commit and the new readings stand on the end of the turns before them, shown reached by `settled`, and the last read on the turn after them, by `settled` too
- none in `apps/desktop/test/prerequisite-hold.test.ts`, `apps/desktop/test/prerequisite-rings.test.ts`: calls in the case's own process

## Nits

| What differs | Location |
|---|---|
| The row says that the line and the path of a work item cannot say different things. Where GitHub's answer ended a ring for the hold alone, the line says what the build waits for and the path still names the ring, until the chain of the work item that waits for that issue rests on its own hold. Both editions of the rule say so | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md` *Judgments of the run* |
| The row on a failed read says "the wait the ring gave it", which is now each wait the rings gave it; the close of round 31's first finding says so | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/trail/phases/phase-8.md:15` |
| The limit on a build a pane's session runs by hand holds now only where the routing does not give it the build; the close of round 31's second finding says so | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/trail/phases/phase-8.md:80` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop`, which the phase hands over as `unverified` | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:86` | the orchestrator, by the broad run |

## Probes

Each probe file stood in the round's clone, in `apps/desktop/test`, and ran by `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| `test_tmp_hold_compare.test.ts` H1: the hold of e4c4f3f2b beside the target's, each asking GitHub until it asks no more, over 30,000 random states | 48,662 holds judged, of which 42,950 wait: no difference in the start, the commits, the issues listed and the work items waited for; 5,757 lists with another mark of the person's |
| H2: every hold's turn and then the lists, over and over until neither changed, over 30,000 states, a half of them with plans not read at first | at most three rounds. "None can start" stood on a work item the lists named on no ring in 36, each in a state whose records are never read. The lists named a ring the sentence did not in 14, each with an issue GitHub holds as done |
| H3: round 31's code beside the lowest issue at each step, for rings kept over plans not read | 26,924 states: 89 differ with the first, none with the second |
| H4: "none can start" beside a run of every merge that can come, every plan read | wrong of 5,101 in 8,284 at e4c4f3f2b and of 144 in 2,062 at the target |
| Round 31's `test_tmp_rings_logic.test.ts` P1, P2, P5 and `test_tmp_rings_daemon.test.ts` D1, D2 | P1 and D1 told nothing again, D2 named no ring, P5 as before, which `gaps.md` now says. P2's generator was poor, so it ran with a better one: 20,000 sets, 1,227 work items on a ring, no difference |
| `agentic mutate src/daemon/daemon-board.ts`, the socket's check taken out, and three reads at once | both red, the first at `[0, 1, 2]` in place of `[0, 1]` |
| `agentic mutate src/daemon/prerequisite-hold.ts`, five breaks: GitHub's answer not marked, `theirs` and `ring` each left out of `asks`, the rings of the other work items read as its own, its own issue asked of | all red |
| `agentic mutate src/daemon/daemon-rings.ts`, seven breaks | red: no call of `moved`, a build of the session's that waits, the chain handed on as `null`, and the merged state as `false`. Survived: a ring changed though the same work items stand on it, which the prose above names; the hold's own plan cut to what its chain still waited for, which the next lists correct; and one wait taken of each ring, which is all a ring gives |
| `agentic mutate src/daemon/daemon-wiring-chain.ts`, `moved` wired to nothing | red in `daemon-prerequisites.test.ts` |
| `agentic mutate src/daemon/daemon-prerequisites.ts`, the hold's own plan not handed on | survived `prerequisite-hold`, `prerequisite-rings`, `prerequisites-turn` and the cases of `daemon-prerequisites` on rings, which the prose above names |
| The files the change reads, at the coordinator's word, in runs of one to five files: `prerequisite-hold`, `prerequisite-rings`, `notices`, `daemon-notices`, `daemon-work-path`, `prerequisites-turn`, `daemon-rings`, `daemon-prerequisites`, `daemon-issue-done`, `archived-pull-request`, `daemon-stay`, `repositories` | 268 cases passed, none failed |
