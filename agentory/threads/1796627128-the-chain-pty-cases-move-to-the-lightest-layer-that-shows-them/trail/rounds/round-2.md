# Review round 2: 1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them

```iadd
target: a68c19d9 against origin/release/v0.5.0
```

The round reviewed the range `b9cc5ff0...a68c19d9`. It holds three parts. The first is round 1's fix pass, `63735981`, `bd752c1c`, `439a249c` and `9dcaac38`. The second is the frame's fold at `4a798780`. The third is phase 2: `7da11d97`, with its records at `eb51c9c3` and `a68c19d9`, and `trail/phases/phase-2.md`. Phase 2 covers the eight chain files of `frame/plan.md` *Phases* row 2. Every fact below was read or run at the target in a clone made for this round. Two things were carried from round 1 and not re-established: where each moved case of phases 1 and 1b went, and the mutants round 1 named. Each of round 1's `executed` lines was run again, and each verdict below is this round's own.

The findings relate as follows. Finding 1 is two facts that removed `pty` cases held and that no case holds at the target: the daemon's wiring of the recorded base into the chain. Finding 2 is a third such fact: the next start after a failed pull request stage. Finding 3 is a new light case that holds nothing its group did not hold already.

## Findings

### 1. No case holds any longer that the daemon reads the base round 1 names, for the pull request and for the round's target

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/chain-start.test.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts:442-445`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md:143`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md:191`
evidence: executed `node scripts/test-in-electron.mjs test/chain-standing.test.ts test/chain.test.ts test/chain-pull-request.test.ts test/chain-start.test.ts` with mutants M1 and M2 both in `apps/desktop/src/daemon/daemon-chain-run.ts:445` in the clone (4 files, 118 cases passed); executed the case "follows the base round 1's record names" of `chain-pull-request.test.ts` and the case "reads round 1 against the commit ... does not take the base branch's name" of `chain-start.test.ts`, both at `origin/release/v0.5.0`, copied verbatim into `test_tmp_chain_base.test.ts` (2 passed unmutated; the first red under M1, the second red under M2); executed `grep -rn "a+b\|release/x" apps/desktop/test` (only `chain-command.test.ts` and `branch-since-base.test.ts` match, and neither starts a daemon); read `apps/desktop/src/daemon/daemon-chain-run.ts:442-445`, `apps/desktop/test/chain-standing.test.ts:313-326`
```

Why it matters: `daemon-chain-run.ts#chainBase` builds the base the chain runs against (`apps/desktop/src/daemon/daemon-chain-run.ts:445`). It hands `baseOf` the base that round 1's record names, read by `recordedBase`. It also hands `baseOf` the round's target line, built by `roundBase(baseBranch, baseCommit, head)`. Two `pty` cases held these two inputs at the merge base:

- "follows the base round 1's record names, whatever base the work item stores" (`chain-pull-request.test.ts:103-120` at `origin/release/v0.5.0`). It asserted that the inspector's target and the `--base` of `gh pr create` name `release/x`.
- "reads round 1 against the commit the branch was cut at where the round block's target line does not take the base branch's name" (`chain-start.test.ts:453-467` at `origin/release/v0.5.0`). It asserted that the round's target names the commit where the base branch is `feat/a+b`.

Phase 2 removed both. Its H1 row at `trail/phases/phase-2.md:143` names `baseOf` and `recordedBase` as the units, held by the call at `apps/desktop/test/chain-standing.test.ts:313-326`. Its row at `:191` names `roundBase`, held by `chain.test.ts`. Those calls hold each function alone. None holds that `chainBase` passes their results on. Phase 2's own row at `:190` names `chainBase` as the daemon's, "which `baseOf` is handed and does not itself read".

The probe applied two mutants at line 445:

- M1 drops `recordedBase` (`null && (await recordedBase(...))`).
- M2 builds the target from the commit alone (`roundBase(null, baseBranch ?? baseCommit, head)`).

With both in place, the four files that the H1 rows and the kept case name all passed. Each base case failed under its own mutant. M1 gave `expected [ '--base', 'main' ] to deeply equal [ '--base', 'release/x' ]`. Under M2, the reader refused the round's `target: ... against feat/a+b`, and the case timed out waiting for `rested`.

`frame/design.md` *Scope* item 2 lets a `pty` case go only where the light case asserts the same fact. Acceptance row 2 asks the light case to assert each value the `pty` case asserted. The `--base` that `gh` received and the target that the round's reader took are values only the daemon's run produces.

The search is a sample. A case that spells these bases another way would escape it, and the probe ran four files, not the suite.

The fix keeps the two cases in their `pty` files as `after a split` rows naming `chainBase`, and corrects the two H1 rows. The cases below are the base's text. They ran green against the target's source in the probe file, but the fix pass runs them in place.

```ts
// apps/desktop/test/chain-pull-request.test.ts: add `roundRecord` to the
// import from "./chain-roles", and restore the base's case in its describe:
  it("follows the base round 1's record names, whatever base the work item stores: the inspector's target names it, and the pull request is opened against it", async () => {
    const targets: string[] = [];
    const { c, workItems, made, gh } = await standing(cleanups, ["Rebased work"], { roleAdapter: roles({ inspector: (given) => (targets.push(given.target), runSection(given)) }) });
    const a = workItems[0]!;
    expect(a.baseBranch).toBe("main");
    // The records of a first round that a pane's chain ran against another base: the routing, and round 1 with no finding, whose target names `release/x`.
    git(made.repo, "branch", "release/x", "main");
    const directory = "agentory/threads/1795388700-rebased-work";
    write(a.worktree, `${directory}/routing.md`, routingText("1795388700-rebased-work", branchOf(a), TODAY));
    const routed = commitAll(a.worktree, "chore: declare the work item's routing");
    write(a.worktree, `${directory}/trail/rounds/round-1.md`, roundRecord("# Review round 1: 1795388700-rebased-work", `${routed} against release/x`));
    const gate = commitAll(a.worktree, "chore: record review round 1");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(targets).toEqual([`${gate} against release/x`]);
    const create = gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create.slice(create.indexOf("--base"))).toEqual(["--base", "release/x"]);
  });

// apps/desktop/test/chain-start.test.ts: restore the base's case beside
// "reads round 1 against the commit the branch was cut at where the work
// item's base branch is gone":
  it("reads round 1 against the commit the branch was cut at where the round block's target line does not take the base branch's name, so the round's record is one the reader takes", async () => {
    const { adapter, started } = noted(roles());
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = stood.workItems[0]!;
    // The run folder as it stands for a work item cut from a branch git allows and the target line's shape does not, read by a second daemon.
    await stood.d.close();
    writeFileSync(join(stood.runDir, "work-items.json"), JSON.stringify([{ ...a, baseBranch: "feat/a+b" }]));
    rmSync(join(stood.runDir, "repositories.json"), { force: true });
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(a.baseCommit).toMatch(/^[0-9a-f]{40}$/u);
    expect(givenRound(started[0]?.prompt ?? "").target).toMatch(new RegExp(`^[0-9a-f]{40} against ${a.baseCommit ?? "none"}$`, "u"));
  });
```

```md
| follows the base round 1's record names, whatever base | after a split | process, `chain-standing.test.ts`, *the base round 1's record names*; pty | `apps/desktop/src/daemon/chain/standing.ts#baseOf`, `#recordedBase`; `apps/desktop/src/daemon/daemon-chain-run.ts#chainBase` | Split by unit. Before round 1 the base is the stored one, and once round 1 names `release/x` it is that branch, as calls of `baseOf` and `recordedBase`. That `chainBase` hands `baseOf` the recorded base, so the inspector's target and the `--base` of `gh pr create` name `release/x`, stays in `chain-pull-request.test.ts`. |
| reads round 1 against the commit the branch was cut at where the round | after a split | logic, `chain.test.ts`; pty | `apps/desktop/src/daemon/chain/step.ts#roundBase`; `apps/desktop/src/daemon/daemon-chain-run.ts#chainBase` | Split by unit. `chain.test.ts` holds that the target names the branch or the commit (`roundBase`, lines 56 to 66). That `chainBase` builds the round's target with `roundBase`, so a base branch `feat/a+b` gives a target the reader takes, stays in `chain-start.test.ts`. |
```

```iadd
verdict: fixed d31b75cc
answer: Restored both cases at the merge base's text, in place: "follows the base round 1's record names, whatever base the work item stores: ..." in `apps/desktop/test/chain-pull-request.test.ts` (with `roundRecord` added to its import from `./chain-roles`), and "reads round 1 against the commit the branch was cut at where the round block's target line does not take the base branch's name, ..." in `apps/desktop/test/chain-start.test.ts` beside the case for a base branch that is gone. Both files passed with the cases in (executed: `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts`, 24 passed; `test/chain-start.test.ts`, 20 passed; `pnpm run typecheck` exited 0). The cases are the base's text, so their red under M1 and M2 is the round's own run (finding 1's probes), which this pass did not run again. The H1 rows of `trail/phases/phase-2.md` at lines 143 and 191 now read `after a split`, name `chainBase` as a unit, and name the `pty` file that keeps the daemon's half. The sentences of that record that a fix makes false of HEAD are none beyond those rows, which were false of their own commit; the H2 times of the two files stand as measured at the phase's commit. The evidence line's search was a sample, and no listing command is run again. `chain-pull-request.test.ts` ran 75.8 s against the pty budget of 60.0 s under another agent's load, a run this pass did not compare with the phase's H2 time.
```

### 2. No case holds any longer that the next start after a failed pull request stage runs that stage alone and opens the pull request

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-pull-request.test.ts:281-283`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md:152`
evidence: executed `grep -rn '"pull-request", "failed"' apps/desktop/test` (one match, `chain-pull-request.test.ts:79`, the helper `failing`, which ends at the stop); read `apps/desktop/test/chain-pull-request.test.ts:72-80`, `apps/desktop/test/chain-pull-request.test.ts:281-283`, `apps/desktop/test/pull-request-send-head.test.ts:97`, and `apps/desktop/test/chain-pull-request.test.ts:299-310` at `origin/release/v0.5.0`
```

Why it matters: at the merge base, the case "stops the chain where gh fails at the list and at the create, ..., and runs the stage alone at the next start once gh answers" (`chain-pull-request.test.ts:299-310` at `origin/release/v0.5.0`) had an arm after the two stops, at lines 301 to 309. Once `gh` answered, a start of the chain ran the pull request stage alone, with no round, no gate and no inspection. That arm asserted four things:

- the stages read `[["pull-request", "failed"], ["pull-request", "finished"]]`;
- the chain says `Pull request #1 is open.`;
- the stored pull request is open at the pushed head;
- `gh` was called with `list`, `create`, `list`, `create` and `view`, in that order, across both starts.

Phase 2 kept the case's list arm (`apps/desktop/test/chain-pull-request.test.ts:281-283`) and dropped the rest. Its H1 row at `trail/phases/phase-2.md:152` sends the create's failure and the send after it to `pull-request-send-head.test.ts:97`, a call of `sendHead`. That call holds what `gh` said and the order of its calls within one send. It does not hold the daemon's choice of stage at the next start, its sentence, or the pull request it stores. Those are the daemon's, the `running system` facts that *Scope* item 2 keeps in `pty`. The search found no other case that starts a chain again after the pull request stage failed. The row names no holder for the restart.

The fix restores the restart in the kept case, which then needs the create's failure as well. Alternatively, the row names the case that holds the restart, if one is found that the search missed.

```ts
  it("stops the chain where gh fails at the list and at the create, with a sentence that names the stage and gives what gh said, commits nothing and keeps the pull request as it was, and runs the stage alone at the next start once gh answers: the arms of an answer of gh refused end to end, whose other answers `pull-request-send-head.test.ts` reads", async () => {
    await failing({}, ({ gh }) => gh.answer("list", { err: "To get started with GitHub CLI, please run:  gh auth login\nmore\n", exit: 4 }), /^The pull request stage failed: gh pr list exited with code 4: To get started with GitHub CLI, please run: {2}gh auth login\.$/u);
    const create = await failing({}, ({ gh }) => gh.answer("create", { err: "\npull request create failed: GraphQL: Head sha can't be blank\n", exit: 1 }), /^The pull request stage failed: gh pr create exited with code 1: pull request create failed: GraphQL: Head sha can't be blank\.$/u);
    // Once gh answers, a start runs the stage again, and no round, no gate and no inspection.
    create.gh.answer("create", {});
    const a = create.workItems[0]!;
    const chain = await again(create.c, a.id, "rested");
    expect(kinds(chain)).toEqual([["pull-request", "failed"], ["pull-request", "finished"]]);
    expect(chain.says).toBe("Pull request #1 is open.");
    expect(create.c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    expect(create.gh.calls().map((call) => call[1])).toEqual(["list", "create", "list", "create", "view"]);
  });
```

The two stops are the base's lines 300 and 301 as they stand. The H1 row at `trail/phases/phase-2.md:152` then reads `after a split` and names the kept case for the restart.

```iadd
verdict: fixed d31b75cc
answer: The kept case at `apps/desktop/test/chain-pull-request.test.ts` now reads "stops the chain where gh fails at the list and at the create, ... and runs the stage alone at the next start once gh answers: ..." and holds the base's two stops and its restart arm as the base wrote them (stages `[["pull-request", "failed"], ["pull-request", "finished"]]`, the sentence `Pull request #1 is open.`, the stored pull request open at the pushed head, and `gh` called with `list`, `create`, `list`, `create`, `view`). It passed in the file's run (executed, 24 passed). The H1 row at `trail/phases/phase-2.md:152` reads `after a split` and names the kept case for the restart; `pull-request-send-head.test.ts` keeps what `sendHead` does. Four other sentences of `trail/phases/phase-2.md` state the case phase 2 added, *stops the chain where gh refuses its list*, which `d31b75cc` removed, and they stay as they read; HEAD holds no such case, and holds the base's case, retitled, in its place. Line 155, in the H1 row of the case that holds an answer of `gh` that does not read ("the new `pty` case *stops the chain where gh refuses its list* holds it (row added below)"): at HEAD the arm of a refused answer of the list is held by the kept case *stops the chain where gh fails at the list and at the create, ...*, whose body is the base's, and no row is added below it. Line 173, the row "stops the chain where gh refuses its list, ..." with "Added by this phase": at HEAD no case of that title stands and no case of the phase was added in its place, so the row names a case the file does not hold, and the case that holds the arm is the one of the row at line 152. Line 327, "One case is added to `pty`: `chain-pull-request.test.ts` *stops the chain where gh refuses its list*": at HEAD the phase added no case to `pty`. Line 324 and line 327 read together at HEAD as follows: line 324, rewritten at `21151d48`, states what HEAD holds, that the case *stops the chain where gh fails at the list* is kept with the base's body, retitled, by this fix; line 327 states what the phase held at `a68c19d9`, before the fix. Where the two disagree, line 324 and the H1 row at line 152 are HEAD's.
```

### 3. A new case of `build-stages.test.ts` holds nothing its group did not hold already

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/build-stages.test.ts:530-535`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md:106`
evidence: executed `node scripts/test-in-electron.mjs test/build-stages.test.ts` with `const target = standing.head;` for `standing.rounds.at(-1)?.target.commit ?? standing.head` at `apps/desktop/src/daemon/build-stages.ts:488` in the clone (2 failed, 11 passed: the case at `:474` failed on its `located` arm with "the round's target already held that commit", and the case at `:530` failed); read `apps/desktop/test/build-stages.test.ts:474-490`, `apps/desktop/test/build-stages.test.ts:530-535`, and `apps/desktop/test/chain-judgments.test.ts:174-197` at `origin/release/v0.5.0`
```

Why it matters: the `pty` case "holds the pass to the record as the commit before the pass holds it, and to the round's target" (`chain-judgments.test.ts:174` at `origin/release/v0.5.0`) had a second arm. In it, a fix that a person committed after round 1's record and before the pass is taken as the finding's `fixed` commit. Phase 2 wrote that arm as a new case, "takes a fixed that names a commit made after the round's target and before the pass" (`apps/desktop/test/build-stages.test.ts:530-535`).

The case at `apps/desktop/test/build-stages.test.ts:474` already holds the same fact. Its `located` arm commits `notes/greeting.md` after the round's target, then passes a close that names that commit, and expects the pass recorded. The probe pointed `recordFixPass` at the head the chain read, not at the round's target. The case at `:474` failed on that arm with "the round's target already held that commit", and so did the new case.

`frame/design.md` *Scope* item 2 says that "A `function now` case that a light case already holds goes with no new case, and its row names that case's file". Round 1's finding 2 applied the same clause to `chain.test.ts`. The H1 row at `trail/phases/phase-2.md:106` names neither the arm nor the case that holds it.

```ts
// apps/desktop/test/build-stages.test.ts: remove the case at lines 530-535,
// "takes a fixed that names a commit made after the round's target and before the pass".
```

```md
| holds the pass to the record as the commit | function now | process, `build-stages.test.ts`, *writes the round record back as committed before the pass*, *commits nothing where a fixed names a commit that changed no path* | `apps/desktop/src/daemon/build-stages.ts#fixPassStage`, `#recordFixPass` | Rewritten as calls of `fixPassStage` and `recordFixPass` for each text the worktree holds: an edit of the proofer's text, a close no commit holds, and Owlery's text a cut left staged. Each prompt names the write-back and not a draft, the record stands as committed with the tree clean, and the pass's commit holds its close alone. The cut's arm is the case #869 added to `chain-start.test.ts` (the last row of that file's table). The arm of a `fixed` commit made after the round's target and before the pass is the `located` arm of *commits nothing where a fixed names a commit that changed no path*, which takes such a commit. |
```

```iadd
verdict: fixed d31b75cc
answer: Removed the case "takes a fixed that names a commit made after the round's target and before the pass" from `apps/desktop/test/build-stages.test.ts`. The file passed without it (executed, 12 passed), and the round's mutant (`const target = standing.head;`) is caught by the case at `:474`'s `located` arm, as the round ran. `commitFix` and `closesBlock` stay imported, since other cases use them. The H1 row at `trail/phases/phase-2.md:106` now names that case and its `located` arm.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the case "commits the record of a fix pass whose session named an id a verdict block cannot name with the routing's trailer alone, and one with an id with `IADD-Built-By:`" stands in `apps/desktop/test/build-stages.test.ts`, a call of `recordFixPass` on a copy of `commandWorld`. The round took the guard out of `apps/desktop/src/daemon/build-stages.ts:502` again (`given.builtBy !== null && isSessionId(given.builtBy)` read `given.builtBy !== null`). The case failed with `two words: expected { …(3) } to match object { …(2) }`, and the twelve other cases of the file passed (executed). The H1 row of `trail/phases/phase-1.md` names `recordFixPass` and the case's file (read).

```iadd
confirms: round-1#2
```
What holds: the case with a ceiling of 1 is gone from `apps/desktop/test/chain.test.ts` (read, `bd752c1c`). The group "what a chain does at the step `inspection`" catches each of round 1's three mutants of `chain/step.ts#inspectionBefore` without it (executed):

- With `defers: undecided >= ceiling`, "owes the newest undecided verdict's ruling" failed.
- With `carried: null`, "offers the inspector `cleared` and `withheld` alone" failed.
- With the count taken as `verdict.is !== "cleared"`, "owes the newest undecided verdict's ruling" failed.

Each run ended with 1 failed, 3 passed and 53 skipped.

```iadd
confirms: round-1#3
```
What holds: the case "refuses a line of the inspection the head holds" copies the file's `builtWork` and reads with the file's `read` (read, `apps/desktop/test/chain-standing.test.ts`, `439a249c`). `rmSync` is no longer imported. `chain-standing.test.ts` passed at the target, 19 cases (executed).

```iadd
confirms: round-1#4
```
What holds: the H2 tables of `trail/phases/phase-1.md` and `trail/phases/phase-1b.md` read `Expected ratio`, with one number or `-` in each cell and the loads in a list below the table (read, `9dcaac38`). Phase 1b keeps its commits in the paragraph above the table and not below it, which changes nothing work item (6) reads from the cells. Phase 2's H2 table takes the same form (read).

What matched: the fold at `4a798780` answers round 1's second row of *Not judged*, the stored pull request of a `sealed` chain. G5 of `frame/design.md` sends it to `repositories.test.ts`. That file's case "keeps a work item's chain" now loads a sealed chain with `pullRequest: opened` and expects `{ ...before, chain: null, pullRequest: opened }` (read). G5's count of 632 lines for that file at `6db14255` is right (executed: `git show 6db14255:apps/desktop/test/repositories.test.ts | wc -l`).

What matched: no file under `apps/desktop/src` changed in the range (executed: `git diff --stat b9cc5ff0...a68c19d9 -- apps/desktop/src` printed nothing).

What matched: the light files of phase 2 pass alone at the target, each under its layer's budget. They are `build-stages.test.ts`, `chain-standing.test.ts`, `stage-records.test.ts`, `stages-before-build.test.ts` and the new `pull-request-send-head.test.ts`, of `process`, and `gate-outcome.test.ts` and `chain-answers.test.ts`, of `logic` (executed; acceptance rows 3 and 6). Each names its layer on its first line (read).

What matched: the crafter's account says 14 rows that phase 2's H1 first sorted `function now` were then removed, each held by a case that stood already. The round read each against the case its row names. The rows read: the close block, the verifying round, a record that holds no finding and a record that no longer stands, in `chain-answers.test.ts`; the park refusal, in `chain-orchestrator.test.ts`; `routeJudgmentOf` and the route prompt's skeleton; the four cases and `roundBase` of `chain.test.ts`; two cases of `chain-skeletons.test.ts`; and two of `workflow-choice.test.ts`. Each holds the values its `pty` case asserted, except for the row at `trail/phases/phase-2.md:191`, which finding 1 takes. The count of 14 is right (read).

What matched: the gate's input sentence that phase 2 moved to `gate-outcome.test.ts` (`withGateInput`) is still held end to end in the daemon by a kept case. The round replaced `unread` with `null` in the running sentence at `apps/desktop/src/daemon/daemon-gate.ts:289`. With that change, the kept case "stops the chain with a sentence that names `lint` where a request stops it" of `chain-gate.test.ts` failed, expecting `Owlery did not read the check lint's input` (executed). The base's removed case failed the same way (executed).

What matched: the 17 mutants that phase 2's mutation table reports red. The round re-ran one that matches its own probe, a `fixed` commit the round's target held. It was caught in `build-stages.test.ts`, by the case at `:468-470` (executed, finding 3's run).

No file grew past the guide: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.5.0." (executed; acceptance row 7). So no line of one subject is owed.

The *Scope item 5* section of `trail/phases/phase-2.md` and the *Not done* row of `gaps.md` answer round 1's first row of *Not judged* for the chain files. Four cases of `chain-workflow.test.ts` still start from the built world, and that row gives the choice of a `gated` world to the orchestrator (read). The round opens no finding for it: the row names a cost neither side measured, and the reader of `gaps.md` acts on that row as written.

Three notes that are no finding:

- The H1 row at `trail/phases/phase-2.md:221` cites `chain-orchestrator.test.ts:443`, which is the destination case. The case that holds the route prompt's skeleton is a few lines below it. A reader who opens the line finds the case beside it.
- The comment at `apps/desktop/test/chain-judgments.test.ts:533`, "The standing reads the record of decisions from the worktree ...", introduces cases that moved to `chain-standing.test.ts`. It now stands over "a decision whose commit failed", which it does not describe. Only the next editor of the file reads it.
- The three describes that moved whole into `chain-standing.test.ts` build their own `temporaryRepository()` (`:330`, `:362`, `:384`). G9's "moves whole" allows this, as round 1 accepted for the cases of `chain-judgments-route.test.ts`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate and the whole suite at the target. The round ran the light files of phase 2, four `pty` files under the mutants of finding 1, `chain-gate.test.ts` under the gate input's mutant, and its probes, and labels the suite `unverified`. | the target `a68c19d9` | The orchestrator, by its runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, before the inspector's spawn. |
| The times of phase 2's H2 table against G7. The caller's prompt says the loads under which phase 2 measured differ from G7's, so the round did not weigh the ratios. | `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md` H2 | Work item (6)'s measured run. |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the clone | Printed that no file grew past the guide of 800 lines since the merge base. |
| `node scripts/test-in-electron.mjs test/test_tmp_chain_base.test.ts`, the two base cases of finding 1 copied verbatim, at the target's source | 2 passed. |
| The same, with M1 at `daemon-chain-run.ts:445` | "follows the base round 1's record names" failed: `expected [ '--base', 'main' ] to deeply equal [ '--base', 'release/x' ]`. |
| The same, with M2 at `daemon-chain-run.ts:445` | "reads round 1 against the commit ... does not take the base branch's name" failed: the reader refused round 1's target `against feat/a+b`, and the case timed out waiting for `rested`. |
| `node scripts/test-in-electron.mjs test/chain-standing.test.ts test/chain.test.ts test/chain-pull-request.test.ts test/chain-start.test.ts`, at the target with M1 and M2 | 4 files passed, 118 cases passed. 1-minute load 23.16 before, 16.35 after. `daemon-chain-run.ts` was restored. |
| `node scripts/test-in-electron.mjs test/build-stages.test.ts`, with the `isSessionId` test taken out of `build-stages.ts:502` | 1 failed (`two words: expected { …(3) } to match object { …(2) }`), 12 passed. Restored. |
| `node scripts/test-in-electron.mjs test/chain.test.ts -t 'step .inspection.'`, under each of round 1's three mutants of `inspectionBefore` in turn | Each: 1 failed, 3 passed, 53 skipped. `>=` and `is !== "cleared"` failed "owes the newest undecided verdict's ruling"; `carried: null` failed "offers the inspector `cleared` and `withheld` alone". Restored. |
| `node scripts/test-in-electron.mjs test/build-stages.test.ts`, with `const target = standing.head;` at `build-stages.ts:488` | 2 failed, 11 passed: the case at `:474` on its `located` arm, and the case at `:530`. `-t 'takes a fixed that names a commit made after'` alone: 1 failed. Restored. |
| `node scripts/test-in-electron.mjs test/test_tmp_base_gate.test.ts -t "says in the gate's sentence, while its command runs"`, the base's `chain-gate.test.ts` copied whole, with `unread` replaced by `null` in the running sentence at `daemon-gate.ts:289` | 1 failed, 22 skipped. |
| `node scripts/test-in-electron.mjs test/chain-gate.test.ts test/gate-outcome.test.ts`, at the target with the same mutant | 1 failed, the kept `lint` case, on the running sentence; 30 passed. Restored, both probe files removed, and `git status --short` printed nothing. |
| `node scripts/test-in-electron.mjs` over the light files of phase 2, at the target | All passed, each under its layer's budget. |
