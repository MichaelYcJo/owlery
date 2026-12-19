# Review round 2: 1797695880-a-closing-memo-is-checked-where-it-is-written

```aicd
target: 355e9fc83, fixes a3dd93814..355e9fc83
```

This is the verifying round after round 1's fix pass. It read round 1's record first, then issue #1626 through `gh issue view` and `routing.md`, then the fix range `a3dd93814..355e9fc83` and the code it calls, before it opened the work item's other records. The code of the range stands in `8916ed2b7` and `65edf9d25`; the other commits of the range change the work item's records alone. In the commands below, `<root>` is the worktree of the branch and `<clone>` is the round's `git clone --no-local` of it at `355e9fc83`, made in the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied into it. Each break and the trial of the paste-ready fix were made through the `Edit` tool in `<clone>` and restored after their run, and `git -C <clone> status --porcelain` then listed the probe file and its output files alone. `agentory/parity.json` is not declared.

The round carried these facts from round 1 and did not establish them again: the four record functions of G3 and their callers in both chains, and that only those four hand `memo` to `commitRecords`. It read the build's mutation claims in round 1's close blocks as claims. It re-ran two of them, the two breaks of round 1 finding 2, and they held. It did not run again the chain command run of A7 that the close of round 1 finding 1 names. During the round the branch's head moved to `20d7db57f`, a commit of `gaps.md` alone made after the target. The round did not review it.

## Findings

### 1. A first phase's build still lets a removed memo through where a commit of the plan alone stands after the commit that removed it

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/build-stages.ts:258`, `apps/desktop/src/daemon/build-stages.ts:262`, `apps/desktop/src/daemon/build-stages.ts:327`, `apps/desktop/src/daemon/build-stages.ts:244`, `apps/desktop/src/daemon/build-stages.ts:282`, `apps/desktop/src/daemon/stage-commit.ts:67`, `apps/desktop/src/daemon/stage-commit.ts:124`, `docs/architecture.md:419`, `docs/architecture.ko.md:419`, `apps/desktop/test/build-stages.test.ts:671`, `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/changelog.md:5`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_retry.test.ts` in `<clone>/apps/desktop`, the case "new: a commit of the plan alone after the removing commit moves the first phase's start past it"; executed `git grep -n -F -e "phase's start" -e "페이즈의 시작" -e "phase or pass started" -e "phase or its pass started" -e "phase, round, batch or failure" 355e9fc83 -- apps docs agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written` in `<root>`; read `apps/desktop/src/daemon/build-stages.ts:210-234`, `apps/desktop/src/daemon/stage-commit.ts:135-155`, `apps/desktop/test/chain-start-stopped.test.ts:441`
reopens: round-1#1
recurs: round-1#1
```

Why the close of round 1 finding 1 does not hold: the fix reads the memo from the phase's start that `phaseCommits` gives, and for a first phase that start moves. Where no earlier phase is closed, `phaseCommits` takes as the start the newest commit on the line that changed `frame/plan.md` and nothing outside the frame's folder (`build-stages.ts:221-224`, `:233`). So a commit of the plan alone that lands after a stage's commit that removed `gaps.md` becomes the start, and the removal stands before it. The function shared with round 1 finding 1 is `build-stages.ts#buildStage` and `#recordBuild`, which hand `memoStops` the commits `[standing.head, start]`.

The round's probe showed the loss. A build stage committed `git rm` of a memo of one open row, and `recordBuild` stopped it with the removal sentence. Then a commit changed `frame/plan.md` alone, as a correction row of the run or a fold is committed while the chain rests. The next stage, read at the head that commit left, got a prompt with no memo line. It built one more commit, and `recordBuild` committed `chore: record phase 1 of the build` with no `gaps.md` at the head. The settle then lets the directory go with the open row it held. That is the loss the `chosen` row of `frame/plan.md` on A4 names as its grounds. The A4 correction row of *Judgments of the run* says the memo is read "at the commit its phase or its pass started from". The phase in the probe started before the removal, and the code reads only from the later plan commit. A commit of the plan alone is an ordinary commit of this repository's flow: `chain-start-stopped.test.ts:441` builds one as "the phase's start".

The fix reads a build's memo from the chain's base. `phaseCommits` takes the start from `lineCommits(worktree, standing.base, head)`, so the base's first-parent line holds the start and every commit after it. Reading from the base therefore reads every commit the start's reading read. It also reads the commits before the start, so no later commit of the plan hides a removal. Where a commit before the phase removed the memo and the worktree holds none, the build stops too. That is the same loss A4 names, and the prompt names it so the crafter can mend it. The round ran the change below in `<clone>`. The probe's three cases then showed the build stopped at the moved start too, and all 17 cases of `build-stages.test.ts` passed. The pins of the existing cases name the same commits under the change.

```ts
// apps/desktop/src/daemon/build-stages.ts, buildStage: `start` is no longer read here.
const { commits } = await phaseCommits(worktree, standing, step.phase, standing.head);
// ...
memo: await memoStops(worktree, directory, [standing.head, standing.base]),

// apps/desktop/src/daemon/build-stages.ts, recordBuild: `start` stays for the stop "the phase holds no commit of the build after".
await commitRecords(place, files, buildSubject(step.phase), { write, refused: given.refused, trailers: [`${BUILT_BY_TRAILER}: ${given.builtBy}`], memo: [standing.head, standing.base] }, inTurn);
```

The search on the `evidence:` line printed each statement of the start the fix changes. The fix owes all of them. The search is a sample, and a statement in other words escapes it. In `build-stages.ts:244-246` (`buildStage`), "at the phase's start and at each commit since" becomes "at the chain's base and at each commit on the branch's line since". In `build-stages.ts:282-285` (`recordBuild`), "at the phase's start or at a commit since" becomes "at the chain's base or at a commit since, so a memo an earlier stage of the phase removed by a commit is read as removed, whatever commit of the plan stands after it". In `stage-commit.ts:67-68` and `:124-126`, "the commits a crafter's stage's phase, round, batch or failure stands on" becomes "the chain's base for a build, or the round's target, the batch's head or the failure's head for a pass". In `docs/architecture.md:419`, "at the commit the stage's phase or pass started from, which is the phase's start, the round's target, the batch's head or the commit the failed check ran on, or at any commit since" becomes "at the base the branch is read against, for a build, or at the commit a pass started from, which is the round's target, the batch's head or the commit the failed check ran on, or at any commit since". The Korean edition at the same line says the same: "빌드라면 브랜치를 읽는 base에서, pass라면 pass가 시작한 커밋, 곧 라운드의 target, 묶음의 head, 실패한 검사가 돈 커밋에서, 또는 그 뒤의 어느 커밋에서". `changelog.md:5` names the base for a build in the same words. A4 of `frame/design.md` and the `to` of its two `add` operations change with the documents. The orchestrator owes the correction row of `frame/plan.md` *Judgments of the run* for them. The case below goes into `build-stages.test.ts` after the case that ends at `:671`. The round's probe is its shape.

```ts
it("stops the next build stage of a first phase where a commit of the plan alone stands after the commit that removed the memo, and names the removal in its prompt (A4, A5)", async () => {
  const { worktree, place, standing, step, base, code } = built(READING_MEMO);
  git(worktree, "rm", "--quiet", "--", MEMO);
  git(worktree, "commit", "--quiet", "-m", "chore: drop the closing memo");
  // A correction row or a fold commits the plan alone while the chain rests, and `phaseCommits` then takes that commit as the phase's start.
  write(worktree, PLAN, `${readFileSync(join(worktree, PLAN), "utf8")}\nA correction row of the run.\n`);
  git(worktree, "add", "--", PLAN);
  git(worktree, "commit", "--quiet", "-m", "docs: correct the plan");
  const next: Standing = { ...standing, head: head(worktree) };
  const removed = `the closing memo ${MEMO} was removed: the branch held it at ${code.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
  expect((await buildStage(place, next, step, baseAt(base), NO_LISTING)).shown).toContain(memoSaid(removed));
  write(worktree, "src/more.ts", "export {};\n");
  git(worktree, "add", "--", "src/more.ts");
  git(worktree, "commit", "--quiet", "-m", "feat: build more of the part");
  await expect(recordBuild(place, next, step, { answer: "The phase is built.", builtBy: "s-1" })).rejects.toThrow(new ChainStop(`${removed}. ${MEMO_HOLDS}`));
});
```

```aicd
verdict: fixed d540bceb9
answer: `build-stages.ts#buildStage` and `#recordBuild` now hand `memoStops` `[standing.head, standing.base]`, so a build reads a removed memo at the chain's base and at each commit on the branch's first-parent line since, and a commit of the plan alone that `phaseCommits` takes as a first phase's start no longer hides a removal before it; `buildStage` no longer reads `start`, and `recordBuild` keeps it for the stop "the phase holds no commit of the build after". The paste-ready fix was read against A4 as the correction row of 2026-12-20 on round 2 gives it and against `phaseCommits`, whose line runs from the same base, and applied as written; the change adds a reading and replaces no mechanism, since `memoStops` and its line reading stand as they were. The case "stops the next build stage of a first phase where a commit of the plan alone stands after the commit that removed the memo, and names the removal in its prompt (A4, A5)" of `build-stages.test.ts` was added, the round's shape with a last line pinning the head and the worktree after the stop, and shown red with `agentic red --from 5acf4215b` over `build-stages.ts` (exit 1, its line `expected 'The build of phase 1 …' to contain '\n- Owlery would not commit this stag…'`, the prompt's memo line), green at HEAD. Two mutants of `agentic mutate` over `build-stages.ts`, the base taken out of `buildStage`'s and of `recordBuild`'s list, each went red on that case and on "stops the next build stage of the phase, read at the head an earlier stage's commit that removed the memo left"; none survived. The paths into and out of the unit's memo reading, read from `buildStage`, `recordBuild` and `memoStops` at HEAD: the memo stands and reads, as rows, `none` or absent from every commit read ("commits a phase whose closing memo holds an open row …", A1); the memo stands and does not read, old form, no block, a refused line or a link (the same case, A2, A3); no memo in the worktree and the head the prompt named holds it ("stops a phase whose stage removed the memo the branch held where it started …", A4); no memo and a commit on the line from the base holds it, with the start at the base ("stops the next build stage of the phase, read at the head …") and with the start moved to a later commit of the plan alone (the new case); a stage that asks and left no phase record returns before any read (the A4/A6 case); the prompt with and without the memo line ("names in a build's prompt why the memo would stop …", A5); a commit the repository does not hold reads as no memo and no line (`gate-failure-stages.test.ts` "commits a `fixed` close where the failure's `head:` names a commit the repository no longer holds", the one `memoStops` path every caller shares). A later phase's start is no path the reading tells apart any more, since the reading no longer takes the start. The sentences changed: the docstrings of `buildStage` ("at the chain's base and at each commit on the branch's line since") and `recordBuild` ("at the chain's base or at a commit since … whatever commit of the plan stands after it"), the docstrings of `commitRecords` and `memoStops` in `stage-commit.ts` ("the chain's base for a build, or the round's target, the batch's head or the failure's head for a pass, and the head the stage started from"), the sentence of `docs/architecture.md` *Records are committed to the repository* and of `docs/architecture.ko.md` *기록은 저장소에 커밋합니다* in the round's words, `changelog.md`'s first item, A4 of `frame/design.md` ("which for a build stage is the work item's base"), and the title of the case "… from the commits since the chain's base (A4, A5)". The `evidence:` search run again at HEAD `d540bceb9` still prints: `frame/design.md:71`, A4 as now written, which names the base for a build; `frame/design.md:90` and `:100`, the `to` of the two `add` operations of `## Rule changes`, which the orchestrator writes in place; `frame/plan.md:70` and `:72`, the correction rows; the round records; `build-stages.ts:181`, `phaseCommits`'s own docstring, and the comments at `build-stages.test.ts:677` and `chain-start-stopped.test.ts:441`, each of which states `phaseCommits`'s start, which still holds. Runs: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts` in `apps/desktop`, exit 0, 18 passed, and once more under `OWLERY_TEST_SLOW=1`, exit 0, 18 passed; the typecheck, the files that read the changed paths and the rest of the suite are the broad run's.
location: `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/design.md`
```

## Confirmations

```aicd
confirms: round-1#2
```
What holds: the pass on a failed check and the pass on line comments each have a case that reads a removed memo. The round ran round 1's two breaks again. `recordComments` handed `[standing.head]` failed the case of `chain-command-comments.test.ts` opening "refuses the pass whose own commit removed the closing memo" (`expected { code: +0, …(2) } to deeply equal { code: 1, … }`). `recordFailure` handed `[]` failed the case of `gate-failure-stages.test.ts` opening "stops the next pass on the same failure" (`promise resolved … instead of rejecting`). Executed: both runs named under `## Probes`.

```aicd
confirms: round-1#3
```
What holds: the bundle's `docs/forms/the-round-record.md` names the memo's refusal in its sentence that lists what a fix pass's record commit refuses. The sentences of `skills/implement/fix-pass.md` and `skills/inspection/SKILL.md` say the same, and `role-bundle-texts.test.ts:405-409` pins all three. Executed: round 1's joined search, run again over every Markdown file of `apps/desktop/role-bundle` and `docs` that `git ls-files` lists in `<clone>`. It printed these three sentences, each with the clause "or the memo the branch held was removed", and no other.

What matched: the fix does what the issue's first *Done when* item asks for the three passes whose anchor does not move. A memo a commit of an earlier pass removed is read as removed at the round's target, the batch's `head:` and the failure's `head:`, both in the prompt and before the record commit. Executed: the round wrote round 1's probe again from its `## Probes` row. The next build stage and the next failure pass, read at the head the removing commit left, were each stopped, and each prompt named the removal. The defect that remains for a build is finding 1.

What matched: what worked before still works. A memo that stands in the worktree is read on the same path as before, since the line is read only where the worktree holds none (`stage-commit.ts:144-155`). A work item with no memo at any commit on the lines read still commits, since `memoStops` then returns null. A commit the repository does not hold still reads as no memo and no line. The round broke that path by taking `.catch(() => [])` off the call of `lineSubjects`, and the case of `gate-failure-stages.test.ts` opening "commits a `fixed` close where the failure's `head:` names a commit the repository no longer holds" failed. Executed: that break's run under `## Probes`.

What matched: the seams the fix diff touches are held. The seams are `memoStops` and `commit-reads.ts#lineSubjects`, and each record function and prompt with `memoStops`. The round broke the seam that no claim covered, the error path of the `lineSubjects` call, and re-ran two claimed breaks. The other breaks stand as the close of round 1 finding 1 claims them.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` is not changed by the fix range, and still holds the daemon's run of a work item's chain alone, as at round 1's target.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed no line, so no case of the change is named as a candidate.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target stay `unverified`. The round ran only its probe, its breaks and its trial of the fix, since contract rule 2 gives the broad gate to the orchestrator. | `scripts/gate.mjs` | the orchestrator, at the broad run |
| A8 after the fix, the second row of `gaps.md` `## Not verified`, open at the target and naming the orchestrator, as `frame/plan.md` *Phases* row 1 gives the run. The fix of finding 1 changes what `recordBuild` reads again. | `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/gaps.md` | the orchestrator, at its run on the real path |
| Whether the owner accepts the crafter session A8 spends. The frame takes the default **Run as framed**. | `agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_retry.test.ts` in `<clone>/apps/desktop`, a probe of three cases: round 1's two cases written again (a build stage and a failure pass that committed `git rm` of a memo of one open row and were stopped, then the next stage read at the head that commit left), and a third where a commit of `frame/plan.md` alone follows the removal in a first phase | First run: exit 1. The failure case was refused on the probe's own answer, which named a case its failed run did not name. The two build cases ran. The build case of round 1 was stopped with "was removed". In the third case the prompt named no removal, and `recordBuild` committed `chore: record phase 1 of the build` with `frame/plan.md` and the phase record, and no `gaps.md` at the head. |
| The same command, after the probe's failed run was made to name the answer's case | exit 0, `Tests  3 passed (3)`. The next build stage and the next failure pass each had a prompt that named the removal, and each was stopped with "was removed". In the third case the prompt named no removal and the phase's record was committed with no memo, as in the first run. |
| A break of `apps/desktop/src/daemon/comment-stages.ts:148`, `memo: [standing.head, before]` to `memo: [standing.head]`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command-comments.test.ts test/comment-stages.test.ts` in `<clone>/apps/desktop` | exit 1, `Tests  1 failed | 13 passed (14)`, the case opening "refuses the pass whose own commit removed the closing memo the batch's head held" |
| A break of `apps/desktop/src/daemon/gate-failure-stages.ts:263`, `memo: [standing.head, failure.head]` to `memo: []`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/gate-failure-pass.test.ts` in `<clone>/apps/desktop` | exit 1, `Tests  1 failed | 16 passed (17)`, the case opening "stops the next pass on the same failure" |
| A break of `apps/desktop/src/daemon/stage-commit.ts:147`, `.catch(() => [])` taken off the call of `lineSubjects`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts test/gate-failure-stages.test.ts test/chain-command-comments.test.ts test/comment-stages.test.ts` in `<clone>/apps/desktop` | exit 1, `Tests  1 failed | 40 passed (41)`, the case opening "commits a `fixed` close where the failure's `head:` names a commit the repository no longer holds" |
| Finding 1's change applied in `<clone>` (`buildStage` and `recordBuild` hand `[standing.head, standing.base]`), then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_memo_retry.test.ts test/build-stages.test.ts` in `<clone>/apps/desktop` | exit 0, `Tests  20 passed (20)`. In the probe's third case the prompt named the removal, and `recordBuild` was stopped with "was removed" and committed nothing. |
| `node <scratch>/joined-search.mjs <clone>`, which joins the runs of white space of every Markdown file of `apps/desktop/role-bundle` and `docs` that `git ls-files` lists and prints each sentence holding "refuses the pass", "commits nothing of the record", "does not hold open" or "memo the branch held" | three sentences, those of `docs/forms/the-round-record.md`, `skills/implement/fix-pass.md` and `skills/inspection/SKILL.md`, each naming the memo's refusal |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` in `<root>` | one line: `apps/desktop/src/daemon/daemon-chain-run.ts: 925 lines, past the guide of 800, and 924 at the merge base with origin/release/v0.12.0.`; judged under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` in `<root>` | no line, exit 0 |
