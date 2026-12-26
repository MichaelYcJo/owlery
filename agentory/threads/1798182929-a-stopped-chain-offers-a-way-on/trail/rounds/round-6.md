# Review round 6: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: 495ec2fd2db40dae05b3e9a1120f5ea5517f510a, fixes 27c2818e9..495ec2fd2db40dae05b3e9a1120f5ea5517f510a
```

This round reads the fix pass over the withheld inspection, in a clone at the target, with a proofer that took no earlier round. The base is `origin/release/next` at `e48f91638`. Round 5 closed no finding, so none is owed a confirmation.

**One chain of findings stands at its third finding: `round-6#2`, `round-2#2`, `round-1#2`**, each in `apps/desktop/src/shared/new-inspection.ts#inspectionOffer`. So by `CLAUDE.md` *Review* the fix pass takes the open `must` findings alone, 1 and 2, and each open `should`, 3 and 4, is put off. The repair of 2 also ends 3: the case of 3 passed under the slowed read with that repair and no change of its own. The case the repair of 1 needs is not put off with 4.

The repairs of 1 and 2 were built in the clone. With them each probe below that failed offers nothing and starts nothing, the TypeScript check is clean, and P1, P2, P6, P9 and P11 of *Probes* were run again. In the text below `T` stands for `node scripts/test-in-electron.mjs`, run in `apps/desktop`.

## Findings

### 1. Once the base branch is gone, "First inspection" stands over a branch with nothing built, and a press opens an empty pull request

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/standing.ts:91`, `apps/desktop/src/daemon/chain/standing.ts:104`, `apps/desktop/src/daemon/chain/standing.ts:376`, `apps/desktop/src/daemon/daemon-reads.ts:409`, `apps/desktop/src/shared/protocol-work-item.ts:244`, `apps/desktop/src/daemon/chain/step.ts:265`, `apps/desktop/test/daemon-new-inspection.test.ts`
evidence: executed P1, P1b, P6 and P9 of *Probes*; executed `git grep -n -i -E 'names no commit|commit leaves the build unknown' -- apps/desktop/src/daemon/chain/standing.ts apps/desktop/src/daemon/chain/step.ts apps/desktop/src/shared docs`
regression: round-5
```

Why it matters: it is the defect the inspection withheld on, by another way in. `buildAt` hands `buildStands` the commit the base names, and a base that names none is read as built. `docs/architecture.md:517` gives "First inspection" to a branch that holds a build, and W20 starts nothing with nothing built.

- **How a person comes to it.** The base branch is renamed or deleted, or a `git fetch --prune` takes the remote-tracking name away, as after a release branch or the branch of a stacked work item merged. The daemon sees the distance from the base change, reads `built` again at the head that stayed, and the button appears with no act on the work item.
- **What happened.** The branch held its `routing.md` alone. With `main` standing, the offer was refused and `built` was false. After `git branch -m main trunk`, `built` was true and `buildCommits` still 0, and the offer was `first`. The press ran round 1, the gate and the inspector, and opened a pull request. The offer before this fix pass read `buildCommits`, so it offered nothing here: the fix pass brought this in.
- **One failed git read does the same, and it stays.** `commitNamed` answers null for a name that is gone and for a git that failed. One refused `rev-parse` of the base at the head's move left `built` true over nothing built, and it was still true after git worked again, since the value is read again only where the head or the base moves.
- **The chain reads it the same wrong way.** So `built` agrees with the chain here, and both are wrong. Where the routing names a framer, `standingOf` reads a build, passes the frame by, and round 1 reads a branch that holds nothing (P9). `standing.ts:376` shares the function and takes the same repair.

The daemon already has the answer elsewhere: `chainBase` and `changesFrom` read the branch against `baseCommit` where the base branch names no commit. The repair keeps each input the replaced lines decide: the base round 1's record names first, then the stored branch, then the commit the work started from, and null, "git could not say", where none names a commit. It leaves one state: the base was merged into the branch and its name went after that. The base's own commits then count from `baseCommit`, so "First inspection" still stands there with nothing built.

The search is on the fact's words, so it is a sample. Besides the code it lists the comments at `standing.ts:375`, `step.ts:265` and `protocol-work-item.ts:244`, and the block over `standingOf` says it over a line's end. Each says that a base that names no commit reads as built, and takes the new words.

```ts
// apps/desktop/src/daemon/chain/standing.ts, above `buildStands`
/** The commit the first of the names gives that names one in the worktree, or null where none does. */
async function firstNamed(worktree: string, names: readonly (string | null)[]): Promise<string | null> {
  for (const name of names) {
    const commit = name === null ? null : await commitNamed(worktree, name);
    if (commit !== null) return commit;
  }
  return null;
}

/**
 * Whether the branch holds a build at `head` as the chain reads it there
 * (`buildStands`, which `standingOf` reads `Standing.built` by), whatever
 * the routing names: against the base round 1's record names at `head`, and
 * otherwise against the first of `bases` that names a commit, so a base
 * branch that is gone makes no build. `directory` is the work item's, a
 * folder of `worktree`, or null where none is found, so every path counts.
 * It throws where no base names a commit.
 */
export async function buildAt(worktree: string, directory: string | null, head: string, bases: readonly (string | null)[]): Promise<boolean> {
  const recorded = directory === null ? null : await recordedBase(worktree, directory, head);
  const base = await firstNamed(worktree, [recorded, ...bases]);
  if (base === null) throw new Error(`no base of the branch names a commit at ${head}`);
  return buildStands(worktree, base, head, directory === null ? null : relative(worktree, directory));
}

// `standingOf`, line 376
const built = reads && (await buildStands(worktree, baseHead ?? (await firstNamed(worktree, stored)), head, from(directory)));

// apps/desktop/src/daemon/daemon-reads.ts, `builtOf`; the import of `roundBase` goes
return await buildAt(place?.folder ?? repo, place?.directory ?? null, head, [item.baseBranch, baseCommit]);

// apps/desktop/test/daemon-new-inspection.test.ts, a case of its own beside W20's
it("offers and starts nothing with nothing built once the base branch is gone, and still offers the first inspection of a build there (W20 of #927)", async () => {
  const { adapter, started } = noted(roles({ proofer: clean }));
  const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter, commitPollMs: 100 });
  const a = workItems[0]!;
  git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
  write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
  const unbuilt = commitAll(a.worktree, "chore: declare the work item's routing");
  await c.until(() => (c.workItem(a.id)?.branchHead === unbuilt && c.workItem(a.id)?.aheadOfBase === 1 ? true : undefined));
  git(a.repo, "branch", "-m", "main", "trunk");
  // The distance goes with the base's name, in the reading that reads the build again.
  await c.until(() => (c.workItem(a.id)?.aheadOfBase === null ? true : undefined));
  expect(inspectionOffer(c.workItem(a.id)!)).toHaveProperty("refused");
  expect([(await press(c, 1, a.id)).type, started]).toEqual(["error", []]);
  write(a.worktree, "feature.txt", "A greeting\n");
  const built = commitAll(a.worktree, "feat: greet");
  await c.until(() => (c.workItem(a.id)?.branchHead === built ? true : undefined));
  expect(inspectionOffer(c.workItem(a.id)!)).toEqual({ offers: "first" });
});
```

```aicd
verdict: fixed 88aa77de1d1e697af7b173f4781c2e557cd0668e
answer: `buildAt` and `standingOf` read the build at the base's name and, where it names no commit, at the first stored base that names one, the base branch and then the commit the work started from, so the offer and the order part in no base; the pasted case and one over both readings are red on the code before. What stays, a base merged in before its name went, is a row of `gaps.md`, and the policy and the changelog say it.
location: `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/user-flow.md`
```

### 2. "Continue chain" stands for a frame nobody committed, and for a plan whose phases are all built, where the chain has nothing to build

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/shared/new-inspection.ts:77`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/src/daemon/chain/standing.ts`, `docs/architecture.md:517`, `docs/architecture.ko.md:517`, `apps/desktop/test/new-inspection.test.ts`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`
evidence: executed P2 and P11 of *Probes*; read `apps/desktop/src/daemon/chain-records.ts:65`, `apps/desktop/src/daemon/chain/standing.ts:378`, `apps/desktop/src/daemon/chain/step.ts`; executed `git grep -n -F 'recorded.framed' -- apps agentory docs`
regression: round-2#2
recurs: round-2#2
```

Why it matters: the constant `planned` of `inspectionOffer`, which the fix of `round-2#2` added, is the same class as the withheld defect: the window decides by one reading and the chain by another. The frame says in W19 that before the commit the button stands nowhere, and in W20 that once the base took the build there is nothing. The fix read "a frame stands" from `Recorded.framed`, and the defect came from what that value is: whether `frame/design.md` is a file in the **worktree**, committed or not. The chain reads `frame/plan.md` and its phases at the **head**.

- **A frame not committed yet (P2).** The routing names a crafter, the chain rests for the frame, and the person writes it. The button appears as soon as the file is saved. The press is answered as a start, and the chain rests at once with "the branch's head holds no frame/plan.md for it to build to. Commit a frame and start the chain again". The button still stands.
- **A plan with no phase left (P11).** The one phase was built and closed, and the base took the branch. `built` turned false, so the offer turned from `first` to `chain`. The press ran a round, the gate and an inspector over a branch with nothing in it, and the chain stopped at the inspector.
- **The two readings are also of two moments.** The worktree's record is read when a pass begins and the head later in it, so the lists can carry a new head beside the record of the old one until the next pass. Finding 3 is the case that meets it.

The repair replaces the reading. What `recorded.framed` decided here is: a committed frame, which it keeps; one the worktree alone holds, which it stops offering; and one whose phases are all closed, which it stops offering. It also ends the row of `gaps.md` *Not done* on the design and the plan, since a plan committed alone is then offered and a design alone is not. A plan the reader refuses is offered, so the press answers with the reader's sentence. `Recorded.framed` stays for the approval line.

```ts
// apps/desktop/src/daemon/chain/standing.ts
/** Whether the crafter's build is owed at `head` as the order reads it once the routing names a crafter (`step.ts#stepOwed`): the head holds no round record and its `frame/plan.md` holds an open phase. True as well where the plan does not read, so a start says what the reader refuses. It throws git's words. */
export async function buildOwedAt(worktree: string, directory: string, head: string): Promise<boolean> {
  const from = relative(worktree, directory);
  if ((await filesAt(worktree, head, join(from, ROUNDS_FOLDER))).some((path) => roundNumber(path.slice(path.lastIndexOf("/") + 1)) !== null)) return false;
  const plan = await fileAt(worktree, head, join(from, FRAME_FOLDER, PLAN_FILE));
  if (plan === null) return false;
  try {
    return readPhases(plan).some((phase) => phase.open);
  } catch (error) {
    if (error instanceof PhasesUnread) return true;
    throw error;
  }
}
// daemon-reads.ts: read it beside `builtOf` at a head that moved, false where `place` is null, and false with the log's line where git failed
// BranchReading and WorkItem gain `buildOwed` (optional on the protocol), beside `built`; the list of fields in test/daemon-run.ts and the cases that leave `built` out take it too
// apps/desktop/src/shared/new-inspection.ts:77
const planned = workItem.built === false && workItem.buildOwed === true && workItem.roles?.implementation === "crafter";
```

```markdown
<!-- docs/architecture.md:517 and design.md, Rule changes -->
where it holds a frame and nothing built and the routing names a crafter
-> where it holds a committed plan with a phase still to build and nothing built and the routing names a crafter
or a frame, where the routing names a crafter and nothing is built.
-> or a frame whose committed plan has a phase still to build, where the routing names a crafter and nothing is built.
<!-- docs/architecture.ko.md:517 and design.md, Rule changes -->
routing이 crafter를 밝혔고 구현 없이 프레임만 있으면
-> routing이 crafter를 밝혔고 구현 없이 아직 만들 단계가 남은 계획이 커밋되어 있으면
routing이 crafter를 밝혔고 구현이 없을 때의 프레임이 그것입니다.
-> routing이 crafter를 밝혔고 구현이 없을 때, 커밋된 계획에 아직 만들 단계가 남은 프레임이 그것입니다.
<!-- design.md H1 (9): "`recorded.framed` holds" -> "`buildOwed` holds"; H4 gains: `WorkItem.buildOwed`, true where the head holds no round record and a `frame/plan.md` with an open phase, read at the head beside `built`; gaps.md: the row "Continue chain" after a frame goes -->
```

```aicd
verdict: fixed 88aa77de1d1e697af7b173f4781c2e557cd0668e
answer: "Continue chain" of a named crafter stands by `WorkItem.buildOwed`, which `buildOwedAt` reads at the head by the functions `standingOf` reads its rounds and phases by; a case of the daemon over seven states, with presses, is red on the code before, and one of the process layer holds `buildOwedAt` against `stepOwed`. The row of `gaps.md` on the design and the plan is gone.
location: `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-creation.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/new-inspection.test.ts`, `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/user-flow.md`
```

### 3. The new case of W20 fails where the daemon's read of the branches is slow

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-new-inspection.test.ts:262`, `apps/desktop/test/daemon-new-inspection.test.ts:300`
evidence: executed P12 of *Probes*, red in four of four runs
regression: round-5
```

Why it matters: it is the second cause the round was asked to look for, a case that acts before the state it stands on is reached, and the broad gate and the release's `check` run it under load. `offered` waits for the head and for `inspection`, and then reads an offer that also stands on `recorded.framed`. A pass reads the worktree's records first and git after. A frame committed while that pass waits for git comes back as the new head beside the old record, so the state `unbuiltFrame` reads `refused` in place of `chain`. With 2 s put before the read of the branches it failed each time, and the case of W19 beside it passed each time.

The repair of finding 2 takes `recorded` out of the offer's frame, so head and frame come from one reading. The case then passed under the same 2 s with no change. Where finding 2 is not repaired that way, the case waits for the record:

```ts
// apps/desktop/test/daemon-new-inspection.test.ts, before the comparison at line 300
const frame = mergedBase(framed);
await c.until(() => (c.workItem(a.id)?.branchHead === frame && c.workItem(a.id)?.recorded?.framed === true ? true : undefined));
const unbuiltFrame = await offered(frame);
// and in the comparison: `unbuiltFrame,` in place of `unbuiltFrame: await offered(mergedBase(framed)),`
```

```aicd
verdict: deferred the orchestrator's report
answer: a chain of findings stands at its third, so this pass takes the `must` findings alone and the case takes no change of its own. The repair of 2 ends what it failed on: with 2 s put before the read of the branches, the cases of W19 and W20 passed in three runs of three.
```

### 4. No case holds three of the four things the new reading of the build decides

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:361`, `apps/desktop/src/daemon/daemon-reads.ts:407`, `apps/desktop/src/daemon/chain/standing.ts:106`, `apps/desktop/test/daemon-reads-build-commits.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/daemon-branch-facts.test.ts`
evidence: executed M1 to M4 of *Probes*; executed `git grep -n buildAt -- apps/desktop/test`, which prints one comment
regression: round-5
```

Why it matters: H4 promises that `built` is null where git could not say, and that it is read against the base round 1's record names. Each was broken, and the narrow tests stayed green: a failed read that answers true, which brings "First inspection" back over nothing built; the recorded base left out; and the arm that keeps the value of a work item whose records' place is gone. The fourth, the read again at a base that moved, is held by W20's case. The logic cases hold what the window does with a null, and none holds that the daemon sends one.

```ts
// apps/desktop/test/daemon-reads-build-commits.test.ts, beside the case whose git refuses the log
it("sends `built` as null, and no value that offers a start, where git refuses the build's paths, and says why in the log (H4 of #927)", async () => {
  const said = logged();
  const path = process.env.PATH ?? "";
  const { listed } = await started({}, ({ base }) => {
    mkdirSync(join(base, "refusing-bin"));
    standIn(join(base, "refusing-bin", "git"), `case "$*" in diff*--name-only*) echo "fatal: the case's git refuses the diff" >&2; exit 128;; esac\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${join(base, "refusing-bin")}:${path}`;
    cleanups.push(() => {
      process.env.PATH = path;
    });
  });
  expect(await listed((item) => item.built !== undefined)).toMatchObject({ newCommits: 2, built: null });
  expect(said.filter((line) => line.startsWith("whether work item 1 holds a build was not read:"))).toEqual([expect.stringContaining("the case's git refuses the diff")]);
});
// apps/desktop/test/chain-standing.test.ts: a case of `buildAt` on a head whose round 1 names `other`, which holds the build, and a stored base `main`, which does not: false. Red with `recorded` left out.
// apps/desktop/test/daemon-branch-facts.test.ts: `built` stays as read where the folder is gone, the head then names no directory, and the base moves. Red with `builtOf` asked at any place.
```

```aicd
verdict: deferred the orchestrator's report
answer: a chain of findings stands at its third, so this pass takes the `must` findings alone. No case of 1 or 2 holds one of the three breaks: a refused git that answers true, the recorded base left out, and the build asked where the records' place is gone stay unheld.
```

## Confirmations

What matched: the policy documents say which heads offer a way to an inspection and whether a stopped chain goes on, as the issue asks, and the view offers it but for findings 1 and 2: `docs/architecture.md:517`, `docs/architecture.ko.md:517`, `apps/desktop/src/shared/new-inspection.ts`. The sentence this pass added says the same in both editions.

What matched: what worked before still works. `buildCommits` is left to the approval line alone, `standingOf` calls the function the old lines became with the same arguments, and the chain's neighbouring test files pass with the repair of 1 and 2 in place.

What matched: `built` is not stale in the other states asked about.

- A head that moves, a base that moves or is fetched: the distance from the stored base is read at each pass, and either change reads `built` again (M1). Until that read, 3 s at most and for as long as git takes, the window and the daemon's judgment of a press both hold the old reading whole.
- A folder that is gone: the build is read in the repository's folder by the directory its branch names, and a press is refused because nothing runs in the work item.
- A daemon that starts holds no reading, so nothing is offered until the first one. A work item taken up is read at once. Nothing in the daemon changes a work item's stored base after its creation.
- Null offers nothing that stands on a build or on none. An absent value, as an earlier daemon sends, leaves "New inspection" and the first inspection of an open pull request, which that daemon takes.

What matched: the other values the offer, `wayElsewhere` and the section's sentences decide by, each beside the chain's reading.

- `route`, `route.left.judged` and `roles`: `routeRows` of the routing at the head, on both sides. A route the person just changed shows before its commit, and the commit lands in the worktree's turn that a start waits for.
- `inspection` and `reviewed`: the answer of `stepUnder` on `standingOf` at the head, the chain's own order. They differ in the record of decisions, which a run reads in the worktree and these at the head. An open question that only the worktree holds is refused by the start with its own sentence.
- `chain.state` and `chain.waits`: the stored chain itself, on both sides.
- `noRecords`: the root at the head, where the start reads it in the worktree. They part only over a change no commit holds, which the start refuses. A failed read says that a root stands, and the start then answers.
- `pullRequest`: the stored pull request, on both sides.
- `recorded.framed`: finding 2. `recorded.verdict`: read in the worktree, and the chain reads the head. They part over an `inspection.md` nobody committed (P3). That arm stood before this work, so it is handed back as met outside it.
- `built`: finding 1.

What matched: each sentence of `changelog.md` and of `user-flow.md` was read against the code in the states it covers, and holds once findings 1 and 2 are repaired. "A merge of the base is no build" and "the commit came" are the two that those findings make untrue now.

What matched: the two commands of `CLAUDE.md` *Review* were run. `case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain alone: the 2 lines this work adds hand the press's refusal its reads.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds where a repository keeps its records: the 11 lines are `rootlessAt`, which asks that of a commit.

## Nits

| What differs | Location |
|---|---|
| H4 says that the daemon reads `built` "where the head or the base moved". The base watched is the stored one, so a move of another base that round 1's record names is met only at the next move of the head | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the head, labelled `unverified` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |
| Whether the committed shots still show what the views draw, since the pass changed what the offer reads and no screenshot run followed it | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/screenshots/` | the orchestrator |

## Probes

`P` stands for `T test/test_tmp_round6.test.ts -t <the probe>`, a file of the round's clone on the fake adapter, over a temporary repository whose base is `main`. The files of M are `test/daemon-new-inspection.test.ts`, `test/daemon-branch-facts.test.ts`, `test/daemon-reads-build-commits.test.ts`, `test/daemon-reads-branches.test.ts` and `test/daemon-reads-branches-pane.test.ts`.

| Command | Result |
|---|---|
| P1: the whole chain's routing alone on the branch, then `git branch -m main trunk`, then the press | base there: `built` false, refused. Base gone: `built` true, `buildCommits` 0, `first`. The press: round, gate, inspection and pull request stage finished, `gh pr create` called, and the diff outside the directory empty |
| P1b: the same with a named crafter's frame | base gone: `first` in place of `chain` |
| P2: a crafter's routing committed, the frame's files written and not committed, then the press | `chain` before the commit; `inspectionStarted`, no stage run, the chain rests with "holds no frame/plan.md", and `chain` again |
| P3: a build and its routing committed, an `inspection.md` with a withheld verdict not committed, then the press | `new`, beside "The head commit holds no inspection". The chain ran from round 1 and committed an `inspection.md` that holds its own `Run 1` alone: the withheld verdict is in neither the file nor a commit |
| P6: git refuses one read at the head's move, then works again at the same head | the diff refused on a built branch: `built` null, nothing offered, and the same after git works. `rev-parse` of `main` refused with nothing built: `built` true and `first`, and the same after |
| P9: a routing that names a framer, the base gone, nothing built, then the press | `first`; no framer ran; round 1, the gate, the inspection and the pull request |
| P11: a named crafter's one phase built and closed, `main` merges the branch, then the press | `first`, then `built` false and `chain`. Round and gate finished, and the inspection failed: no session is named as having built the work |
| P12: `T test/daemon-new-inspection.test.ts` with a `git` first on the path that sleeps 2 s before a command that asks `ahead-behind`, once whole and three times with `-t "W19\|W20"` | W20's case red in each: `unbuiltFrame` is `refused`. Every other case green |
| M1: the move of the base keeps the build read before | red: W20's case |
| M2: `builtOf` answers true where git failed | none failed |
| M3: `buildAt` reads the stored base alone | none failed |
| M4: `builtOf` asked where the records' place is gone | none failed |
| The repairs of 1 and 2 in the clone: `P` again; P12 with `-t "W19\|W20"`; `tsc --noEmit` | P1, P2, P9 and P11 offer nothing and their press is refused; P6's refused `rev-parse` gives false; P1b's frame offers `chain`; W19 and W20 green; clean |
| The case pasted under 1 and the one pasted under 4 for a null `built`, at the target and with the repairs of 1 and 2 | at the target the case of 1 is red, `first` where nothing is offered, and the null case green; with the repairs both green |
| The wait pasted under 3, at the target, under P12's `git`, with `-t W20` | green |
| The repair of 1, with a first form of 2: `T` over `test/chain-standing.test.ts`, the three `test/chain-judg*.test.ts`, `test/chain-test-runner.test.ts`, `test/inspection-state.test.ts`, `test/daemon-reads-build-commits.test.ts`, `test/daemon-reads-records.test.ts` and `test/daemon-new-inspection-pane.test.ts` | 160 passed |
