# Review round 3: 1797695880-a-closing-memo-is-checked-where-it-is-written

```aicd
target: 5d6743606, fixes 355e9fc83..5d6743606
```

This is the verifying round after round 2's fix pass. It read round 2's record first, then issue #1626 through `gh issue view` and `routing.md`, then the fix range `355e9fc83..5d6743606` and the code it calls, before it opened the work item's other records. The code of the range stands in `d540bceb9` alone. The other commits of the range change the work item's records: round 2's record and its close, the A8 row of `gaps.md`, and A4, `## Rule changes` and the plan's rows written in place. In the commands below, `<root>` is the worktree of the branch, `<scratch>` is the round's scratch directory, and `<clone>` is the round's `git clone --no-local` of `<root>` at `5d6743606`, made in `<scratch>`, with the worktree's `node_modules` and `apps/desktop/node_modules` copied into it. The probe file, the trial of finding 1's change and the trial of its case were written through the `Edit` and `Write` tools in `<clone>`. Both trials were restored after their runs, and `git -C <clone> status --porcelain` then listed the probe file alone. `agentory/parity.json` is not declared.

The round carried these facts from rounds 1 and 2 and did not establish them again: the four record functions of G3 and their callers in both chains, that only those four hand `memo` to `commitRecords`, and the three passes' readings at the round's target, the batch's head and the failure's head, which round 2 confirmed and the fix range does not change. It read the build's two mutation claims in the close of round 2 finding 1 as claims. Reading settles both: with the base taken out of either list, the new case reads only commits that hold no memo, so the case fails. It ran the new case again at the target, and it re-ran the search on round 2 finding 1's `evidence:` line.

The caller asked whether the reading from the base holds where the chain's base moves. In the daemon's chain, a build's `standing.base` is a name and not a commit: `chain/standing.ts:254` takes the caller's `base.named` before round 1's record stands, and `roundBase` (`chain/standing.ts:44-46`) gives the base branch's name wherever the round block's target takes it. `memoStops` reads that name as git resolves it at the moment of the stage: the base's tip, and then `git log --first-parent <base>..HEAD`. Where the base moved and the branch merged it, the line still reads every commit of the branch's own line, the merge among them, since none of them is reachable from the base. The probe below showed that for a removal before the merge and for a removal in the merge's own resolution. Where the base's tip holds the work item's memo, the reading goes wrong, and finding 1 states how.

## Findings

### 1. A build reads the memo at the base's tip by its name, so a stop there names no commit and says the branch held a memo it never held

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:262`, `apps/desktop/src/daemon/build-stages.ts:328`, `apps/desktop/src/daemon/stage-commit.ts:152`, `apps/desktop/src/daemon/build-stages.ts:245`, `apps/desktop/src/daemon/build-stages.ts:283`, `apps/desktop/src/daemon/stage-commit.ts:67`, `apps/desktop/src/daemon/stage-commit.ts:125`, `docs/architecture.md:419`, `docs/architecture.ko.md:419`, `apps/desktop/test/build-stages.test.ts:691`, `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/changelog.md:5`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_base_moves.test.ts` in `<clone>/apps/desktop`, the case "a base tip that holds the work item's memo where the branch holds none: what the stop names"; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts "--testNamePattern=from the commit the branch last shared"` in `<clone>/apps/desktop` with the finding's case written in; executed `git grep -n -F -e "chain's base for" -e "at the chain's base" -e "base the branch is read against, for a build" -e "브랜치를 읽는 base에서" -e "for a build stage is the work item's base" -e "the base for a build" 5d6743606 -- apps docs agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written ':!*/trail/rounds/*'` in `<root>`; read `apps/desktop/src/daemon/stage-commit.ts:144-155`, `apps/desktop/src/daemon/chain/standing.ts:44-46`, `apps/desktop/src/daemon/chain/standing.ts:254`, `apps/desktop/src/daemon/build-stages.ts:355`, `apps/desktop/test/build-stages.test.ts:50`
regression: round-2#1
recurs: round-2#1
```

The unit is `build-stages.ts#buildStage` and `#recordBuild`, which now hand `memoStops` `[standing.head, standing.base]`. Round 2 finding 1 shares these functions with this finding. The frame says, in A4 as corrected on 2026-12-20, that a build reads the memo "at the commit its phase … started from, which for a build stage is the work item's base". The fix handed `standing.base` as it stands, and that is a branch's name in the daemon's chain (`chain/standing.ts:254`, `:44-46`). The defect came from `memoStops`, whose `held` is documented as commits and whose sentence cuts each entry to seven characters (`stage-commit.ts:152`). Round 1's fix already reached the base by its name on the one path where `phaseCommits` found no start. Round 2's fix made the reading take the base for every build.

Why it matters: a name read as a commit goes wrong in two ways. First, `memoStops` reads the base's tip before the branch's own line. Where the tip holds the work item's `gaps.md` and the head the stage started from holds none, the stop is decided at the tip, a commit the branch has not merged. Second, the sentence then says `the branch held it at release`: the base's name `release/v0.12.0` cut to seven characters, which names no commit, about a commit that is not the branch's. The probe showed it at the target. The prompt's line read "the closing memo agentory/threads/1795388700-cleared-work/gaps.md was removed: the branch held it at release, and the worktree holds none". The crafter and the person act on that sentence: a stop's sentence goes to the window, and the crafter mends the memo by the commit the prompt names. The state is narrow. The base holds a work item's own memo only where that work item's records reached the base, as where a cut part merged first under the same directory. The stop itself is right there, since the branch's earlier commits held the memo, but its sentence is wrong.

The close of round 2 finding 1 lists the paths into and out of the unit's memo reading. It lacks a path the daemon's chain always takes: the base given by its name. Every case of `build-stages.test.ts` gives the base as a commit (`baseAt`, `:50`, and a `standing.base` that is a commit). It also lacks the base that moved and that the branch merged, which the caller asked about. No case holds either. The probe's three other cases showed that the reading is right for a base that moved and was merged, so only the tip's read and the sentence are wrong.

The fix reads the memo from the commit the stage's head last shared with the base, as `roundStage` already reads it (`build-stages.ts:355`). That commit is an ancestor of the base's tip, so the line from it reads every commit the line from the tip reads, and it is a commit the branch holds, by its whole hash. The round ran the change below in `<clone>`. The probe's four cases passed with it, the fourth naming the code's commit, and so did all 18 cases of `build-stages.test.ts` (`Tests  22 passed (22)`). Precondition: `sharedCommit` runs `git merge-base` in the worktree. Where it names no commit, the name stays, and `phaseCommits` has already thrown on a base that names no commit (`lineCommits`), so the reading is never reached with one.

```ts
// apps/desktop/src/daemon/build-stages.ts, buildStage: the memo is read from the commit the head last shared with the base, never from the base's tip by its name.
memo: await memoStops(worktree, directory, [standing.head, (await sharedCommit(worktree, standing.head, standing.base)) ?? standing.base]),

// apps/desktop/src/daemon/build-stages.ts, recordBuild:
await commitRecords(place, files, buildSubject(step.phase), { write, refused: given.refused, trailers: [`${BUILT_BY_TRAILER}: ${given.builtBy}`], memo: [standing.head, (await sharedCommit(worktree, standing.head, standing.base)) ?? standing.base] }, inTurn);
```

The search on the `evidence:` line printed each statement of the base reading outside the round records. It is a sample, and a statement in other words escapes it. The fix owes each of these. In `build-stages.ts:245` (`buildStage`) and `:283` (`recordBuild`), "at the chain's base" becomes "at the commit the stage's head last shared with the chain's base". In `stage-commit.ts:67` and `:125`, "the chain's base for a build" becomes "the commit the head last shared with the chain's base, for a build". In `docs/architecture.md:419`, "at the base the branch is read against, for a build" becomes "at the commit the branch last shared with the base it is read against, for a build". In `docs/architecture.ko.md:419`, "빌드라면 브랜치를 읽는 base에서" becomes "빌드라면 브랜치가 읽히는 base와 마지막으로 공유한 커밋에서". `changelog.md:5` takes the English words. A4 of `frame/design.md:71`, "which for a build stage is the work item's base", becomes "which for a build stage is the commit the branch last shared with the work item's base". The `chosen` row of `frame/plan.md:26` changes the same way. The `to` of the two `add` operations at `frame/design.md:90` and `:100` follows the documents. The orchestrator owes the correction row of `frame/plan.md` *Judgments of the run* for A4 and the plan's row. The case below goes into `build-stages.test.ts` after the case that ends at `:690`. The round's probe gives its shape. The round ran it in `<clone>`. At the target it failed at its prompt read of the base's tip, after its merged part passed. With the change above it passed, beside the file's other 18 cases.

```ts
it("reads a build's memo from the commit the branch last shared with a base given by its name: a removal before a merge of the moved base stops the next stage, and a memo only the base's tip holds is named at a commit of the branch (A4, A5)", async () => {
  const BASE = "release/v0.12.0";
  const named = (commit: string): ChainBase => ({ named: BASE, commit, reads: BASE, branch: BASE });
  const removed = (at: string): string => `the closing memo ${MEMO} was removed: the branch held it at ${at.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
  // The base moves by another work item's commit, and the branch merges it after the commit that removed the memo.
  const merged = built(READING_MEMO);
  git(merged.worktree, "branch", BASE, merged.base);
  git(merged.worktree, "rm", "--quiet", "--", MEMO);
  git(merged.worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
  git(merged.worktree, "checkout", "--quiet", BASE);
  write(merged.worktree, "src/other.ts", "export const other = 1;\n");
  git(merged.worktree, "add", "--", "src/other.ts");
  git(merged.worktree, "commit", "--quiet", "-m", "feat: another work item merged into the base");
  const moved = head(merged.worktree);
  git(merged.worktree, "checkout", "--quiet", "main");
  git(merged.worktree, "merge", "--quiet", "--no-ff", "--no-edit", BASE);
  const after: Standing = { ...merged.standing, base: BASE, head: head(merged.worktree) };
  expect((await buildStage(merged.place, after, merged.step, named(moved), NO_LISTING)).shown).toContain(memoSaid(removed(merged.code)));
  // The base's tip takes the work item's memo by a commit the branch has not merged.
  const tip = built(READING_MEMO);
  git(tip.worktree, "branch", BASE, tip.base);
  git(tip.worktree, "rm", "--quiet", "--", MEMO);
  git(tip.worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
  const dropped = head(tip.worktree);
  git(tip.worktree, "checkout", "--quiet", BASE);
  write(tip.worktree, MEMO, READING_MEMO);
  git(tip.worktree, "add", "--", MEMO);
  git(tip.worktree, "commit", "--quiet", "-m", "chore: the base holds the memo");
  const held = head(tip.worktree);
  git(tip.worktree, "checkout", "--quiet", "main");
  const next: Standing = { ...tip.standing, base: BASE, head: dropped };
  expect((await buildStage(tip.place, next, tip.step, named(held), NO_LISTING)).shown).toContain(memoSaid(removed(tip.code)));
  await expect(recordBuild(tip.place, next, tip.step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${removed(tip.code)}. ${MEMO_HOLDS}`));
});
```

```aicd
verdict: deferred #1638
answer: The finding is a `should` at a chain's third finding: it recurs on round-2#1, which reopened round-1#1. Under `CLAUDE.md` *Review*, from round 3 each open `should` is filed and closed deferred. #1638 holds the cause, the round's fix as tried in its clone, and the case to add. The stop it makes wrongly is reached only where the base's tip holds this work item's own memo before the branch merges it, and it stops a stage rather than letting a memo through, so no open row is lost to the settle. The orchestrator's row of `frame/plan.md` *Judgments of the run* records the deferral.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a commit of the plan alone that `phaseCommits` takes as a first phase's start no longer hides a removal before it. `buildStage` names the removal in its prompt, and `recordBuild` stops with "was removed" and commits nothing. Executed: the case of `build-stages.test.ts` opening "stops the next build stage of a first phase where a commit of the plan alone stands after the commit that removed the memo", run again at the target in `<clone>`, which has the shape of round 2's probe; and the probe's first case, the same order with a merge of a moved base before the commit of the plan. The search on round 2 finding 1's `evidence:` line, run again at `5d6743606`, printed the lines the close names and no statement of the phase's start as where a build's memo is read. Finding 1 above is the one defect left in the unit this close changed.

What matched: the fix does what the issue's first *Done when* item asks for a build whose base moves. A memo that a commit removed before a merge of the moved base, or that the merge's own resolution removed, is read as removed by the next build stage. A build whose branch merged a moved base and never removed its memo is committed as before. Executed: the probe's first three cases.

What matched: what worked before still works. A memo that stands in the worktree is read on the same path as before, since the line is read only where the worktree holds none (`stage-commit.ts:144-155`). The three passes' calls are not in the fix diff. Read: `git diff 355e9fc83..5d6743606 -- apps/desktop/src`.

What matched: the seams the fix diff touches are held. They are `buildStage`'s and `recordBuild`'s calls into `memoStops`, through `commitRecords` for the second. The build's two claimed breaks, the base taken out of each list, are settled by reading: the new case then reads only commits that hold no memo, at the head and on the head's line, and fails. No other seam is in the fix diff.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` is not changed by the fix range, and still holds the daemon's run of a work item's chain alone, as at round 1's and round 2's targets.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed no line, so no case of the change is named as a candidate.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target stay `unverified`. The round ran only its probe, the trial of its fix and the new case again, since contract rule 2 gives the broad gate to the orchestrator. | `scripts/gate.mjs` | the orchestrator, at the broad run |
| Whether the owner accepts the crafter session A8 spends. The frame takes the default **Run as framed**. | `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_base_moves.test.ts` in `<clone>/apps/desktop` at the target. It is a probe of four cases on a repository whose base is the branch `release/v0.12.0`, handed to `buildStage` and `recordBuild` by its name: a removal by a commit, then another work item's commit on the base merged into the branch, then a commit of the plan alone; a removal in the resolution of a merge of the moved base; a merge of the moved base with no removal; and a removal by a commit while the base's tip, unmerged, takes the work item's memo. | exit 1, `Tests  1 failed \| 3 passed (4)`. The first two cases were stopped, and each prompt named the removal at the code's commit. The third committed `chore: record phase 1 of the build` and left the worktree clean. The fourth failed on its own placeholder, and its prompt's line read "the closing memo agentory/threads/1795388700-cleared-work/gaps.md was removed: the branch held it at release, and the worktree holds none". |
| Finding 1's change applied in `<clone>` (`buildStage` and `recordBuild` hand `[standing.head, sharedCommit(standing.head, standing.base) ?? standing.base]`), the fourth case asserting the code's commit, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_base_moves.test.ts test/build-stages.test.ts` in `<clone>/apps/desktop` | exit 0, `Tests  22 passed (22)` |
| Finding 1's case written into `<clone>/apps/desktop/test/build-stages.test.ts` after its line 690, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts "--testNamePattern=from the commit the branch last shared"` in `<clone>/apps/desktop` at the target | exit 1, `Tests  1 failed \| 18 skipped (19)`, at the case's line that reads the prompt of the base's tip case: `expected 'The build of phase 1 of the work item…' to contain '\n- Owlery would not commit this stag…'` |
| The same case with finding 1's change applied, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts` in `<clone>/apps/desktop`; both files restored after | exit 0, `Tests  19 passed (19)` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts "--testNamePattern=a commit of the plan alone stands after"` in `<clone>/apps/desktop` at the target, round 2 finding 1's probe as its case | exit 0, `Tests  1 passed \| 17 skipped (18)` |
| `git grep -n -F -e "phase's start" -e "페이즈의 시작" -e "phase or pass started" -e "phase or its pass started" -e "phase, round, batch or failure" 5d6743606 -- apps docs agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written` in `<root>`, round 2 finding 1's search | `frame/design.md:71`, `frame/plan.md:70` and `:72`, the round records, `build-stages.ts:181`, `build-stages.test.ts:677`, and `chain-start-stopped.test.ts:436` and `:441`, as the close names them |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` in `<root>` | one line: `apps/desktop/src/daemon/daemon-chain-run.ts: 925 lines, past the guide of 800, and 924 at the merge base with origin/release/v0.12.0.`; judged under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` in `<root>` | no line, exit 0 |
