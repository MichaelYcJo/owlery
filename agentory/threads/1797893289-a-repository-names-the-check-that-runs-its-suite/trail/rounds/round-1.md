# Review round 1: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: b5bced5e1 against origin/release/next
```

`<clone>` in this record is the round's clone of the branch at the target, in the round's scratch folder. The probe files it names stand there and nowhere else.

## Findings

### 1. The named check reads as passed while the newest run of its workflow holds a failed job of that name

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/test-runner-check.ts:37`, `apps/desktop/test/test-runner-check.test.ts:101`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md:100`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, case A; read `apps/desktop/src/daemon/test-runner-check.ts:30`
```

Why it matters: a merge goes through on a suite that failed. `entriesRead` compares the start of one job with the start of another job, whichever run each stands in. Two runs of one workflow for one event can overlap at one head, as where `pull_request` starts a run at `opened` and another at `edited`. A job of the older run that began late then replaces a failed job of the newer run.

The probe gave it these entries of one workflow and one event:

- run 1, the older: a pass begun at minute 1 and a pass begun at minute 5;
- run 2, the newer: a failure begun at minute 3 and a pass begun at minute 6.

Run 2 alone reads `failed`. With run 1 beside it the state reads `passed`. The failure of minute 3 is replaced by run 1's pass of minute 5, which run 2's pass of minute 6 then replaces.

Row 35 of `frame/design.md` *User scenarios & acceptance* says that where one run lists two jobs of the name, one failed and one passed, the verdict is `failed`. Row 10 says that only the run that began last is read. The code keeps the wording of H2, which replaces "an entry" by an entry "that began later in another workflow run", so H2's sentence needs the same correction as the code. The case at `test-runner-check.test.ts:101` holds two runs that do not overlap.

The fix replaces how an entry is dropped, so here is what the replaced line decides, all of which the snippet keeps: a run a later run of the same workflow and event replaced; two jobs of one run, both read; another workflow or another event, both read; two runs that began together, both read; a run that has not begun, the newest; an entry with no run in its address, never dropped. One result becomes stricter. Where one job of an older run of several such jobs is run again after a newer run began, the newer run is still the one read. With the snippet in the clone the probe read `failed`, and the 14 cases of `test-runner-check.test.ts` passed.

```ts
  /** When a workflow run began, by the first of the check's jobs in it to begin. */
  const runBegan = (run: string | undefined): number => Math.min(...named.filter((each) => each.run === run).map(({ began }) => began));
  // An entry that names no run has no workflow and event either, so it is equal to none that names one.
  return named.filter((one) => !named.some((other) => other.run !== one.run && other.of === one.of && runBegan(other.run) > runBegan(one.run))).map(({ entry }) => entry);
```

The function's docstring, which says that an entry is replaced by an entry that "began later in another workflow run", then says that every entry of a run is replaced where another run of the same workflow and event began later. The missing case, beside the one at line 101:

```ts
    // A job of the older run that began after the newer run did replaces nothing of the newer one.
    const overlap = runsOf({ 1: [7, "pull_request"], 2: [7, "pull_request"], 3: [7, "pull_request"], 4: [7, "pull_request"] });
    expect(stateOf([job(1, 1, "SUCCESS", 1), job(1, 2, "SUCCESS", 5), job(2, 3, "FAILURE", 3), job(2, 4, "SUCCESS", 6)], overlap)).toBe("failed");
```

```aicd
verdict: fixed 930a6b6eb
answer: A workflow run is replaced as a whole by a later run of the same workflow and event, and a run began when the first of its entries of the name began. The round's snippet stands, less its comparison `other.run !== one.run`, which decides nothing once one run has one beginning. The case beside line 101 has the older run's late job begin at minute 9 and not 5, so it also fails where a run's beginning is read from its last job. What the replaced line handled, each held by a case that stood green before: a run a later run of the same workflow and event replaced, and a run that has not begun as the newest, and two runs that began together both read ("reads only the run that began last"); two jobs of one run both read ("reads both of two jobs of one workflow run"); another workflow or another event both read, and an entry with no run in its address never dropped ("reads each entry two workflows report"). The dropped item is the defect. It also means that a job of an older run started again after a newer run began is no longer the one read, as H2 states. Five breaks of the new lines went red, the old comparison among them, and none survived. `docs/aicd.md` *The inspection and its check* states the rule in both editions.
location: `apps/desktop/src/daemon/test-runner-check.ts:37`, `apps/desktop/test/test-runner-check.test.ts:101`, `docs/aicd.md:183`, `docs/aicd.ko.md:183`
```

### 2. A press of "Merge" goes through while the named check of the base it merges into failed, where the work item stores another base

```aicd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:176`, `apps/desktop/src/daemon/daemon-pull-request.ts:304`, `apps/desktop/src/daemon/test-runner.ts:96`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, case B; read `apps/desktop/src/daemon/daemon-chain-run.ts:488`, `apps/desktop/src/daemon/chain/standing.ts:88`, `apps/desktop/src/daemon/chain-command-stages.ts:679`
```

Why it matters: the press merges without asking for the check that the target base names. In the probe the round 1 record names `main`, the pull request merges into `main`, and `main` names `suite`, which failed at the head. The work item stores the base `other`, which names no check. The press answered `pullRequestMerged` and called `gh pr merge` once.

H1 fixes that the daemon reads the key "at the commit `Accepted inspectors` is read at". That is the chain's base: the one round 1's record names, and the stored one before that record stands (`daemon-chain-run.ts#chainBase`, `chain/standing.ts#baseOf`). `baseTestRunner` reads the stored base alone. The two differ by a path Owlery itself offers: `BASE_NAMED_IN_A_PANE` tells a person to name another base in a pane, which round 1's record then carries. They also differ where a person moves the pull request to another base on GitHub, which the press does not compare with the stored one.

The pull request stage shows the same split in one call. `daemon-pull-request.ts:304` opens the pull request into `base.branch`, the chain's base, and reads the key at the stored one. The chain command's `body` reads it at the chain's base, so the two writers of one body can name different checks. The daemon's own merge is not reached, since it holds where the pull request's base is not the one the person chose.

`trail/phases/phase-1.md` records this as a choice and gives a ground: a commit on the branch can change round 1's record. That ground argues against following the record alone. It does not make the stored base the one the pull request merges into. Today the local run still stands before each inspection. Once phase 4 takes that run away at the chain's base, this press merges a tree whose suite ran nowhere.

```text
Read the key at both bases, and let neither remove the other's name:

- In the pull request stage (daemon-pull-request.ts:304), read the key at the chain's base the stage already holds, with testRunnerAt(worktree, [base.reads]).
- At a press, and at each read of the watch, read it at the base the pull request merges into and at the stored base. One that names a check holds the merge on that check. Two that name different checks, or one git cannot read, hold it with a sentence, as an unreadable base does today.
- Give baseTestRunner's docstring the bases it then reads. Correct the paragraph "The commit the watch reads the base's answer at" of trail/phases/phase-1.md, since phase 4 reads that note.
- Add a case of the press in apps/desktop/test/test-runner-press.test.ts: the stored base names no check, the pull request's base names one that failed, and the press answers with testRunnerHeldSays("suite", "failed").

How the pull request's base on GitHub is found in the worktree is open: github.ts#pushTarget gives the stored base's name on GitHub, and the reverse is not in the tree.
```

```aicd
verdict: fixed 33106e55b
answer: `baseTestRunner` reads the stored base and, where the pull request merges into another branch on GitHub, `refs/remotes/<remote>/<name>`, the remote being the one `github.ts#pushTarget` gives. Two different names, or a base git cannot read, hold with a sentence, and for a branch the clone lacks the sentence says to fetch it. `viewPullRequestUpdated` asks which check to read with the base of its own one answer, so the name, the base, the head and the verdict come from one `gh pr view`, and a press makes no second one. The press, the watch and the look's read all go through it. Where no key stands and the pull request merges into its stored base, no call and no hold is added. The body names the check of the chain's base at the stage, at a person's press and at the watch's rewrite, as H1 says of whichever party writes it, and the inspection sheet in the window reads it there too so that the two agree. The stage takes the bases `chainBase` reads in its order and not `base.reads`, which is the head where no base stands. The cases are "holds the merge on the check the base the pull request merges into names" and "refuses, and says which branch to fetch" in `test-runner-press.test.ts`, "stores the state of the check" and "names, in the inspection sheet and in the body" in `test-runner-merge.test.ts`, and "reads the base a pull request merges into" in `test-runner.test.ts`. The breaks of each seam went red and none survived. An existing case of `watch-merge.test.ts` presses into a base its clone held no copy of, and met the new hold; its clone now holds that branch (72a250cfb). `trail/phases/phase-1.md` is corrected, two rows of `frame/design.md` *Rule changes* are added, and the documents say it in both editions (02b92deb8). `trail/phases/phase-2.md` *The commit the press reads the base's answer at* says that the press and the sheet read the stored base alone, and its bullet on a base git cannot read says that the press refuses before it calls `gh`; HEAD reads the second base after the one `gh pr view`, and the sheet at the chain's base.
location: `apps/desktop/src/daemon/test-runner.ts:104`, `apps/desktop/src/daemon/github.ts:479`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:178`, `apps/desktop/src/daemon/daemon-pull-request.ts:305`, `apps/desktop/src/daemon/daemon-open-pull-request.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/test/watch-merge.test.ts:440`, `docs/aicd.md:183`, `docs/architecture.md:519`, `docs/design.md:484`, `docs/product.md:121`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/trail/phases/phase-1.md`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md`
```

### 3. The chain command names the branch's own check in the pull request's body where round 1's base is gone

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/chain-command-stages.ts:679`, `apps/desktop/src/daemon/chain-command-here.ts:183`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, case D; read `apps/desktop/src/daemon/chain/standing.ts:88`
```

Why it matters: the body tells a reader that a check runs the suite which only the branch names. H1 says that no reader takes the key from the branch's head, and `docs/aicd.md` *The inspection and its check* says that a branch cannot name the check that judges it.

Where nothing in the environment names a base, `baseHere` states `reads: head`. `baseOf` returns that statement where the recorded base names no commit, as after the branch `main` was renamed. `testRunnerAt(at.worktree, [base.reads])` then reads the head. In the probe the branch's own commit names `mine`, `main` was renamed to `trunk`, `OWLERY_BASE` was unset, and the body named `mine`.

It is `should` because the line in the body judges nothing at this target. Phase 4 is told to read the key at the chain's base, and there the same fallback would let a branch take away its own local run.

`acceptedHere` reads the list of accepted inspectors through the same `base.reads`. That stood before this work and is not part of this finding.

```ts
  // A base that names neither a commit nor a branch is the head's stand-in (`chain-command-here.ts#baseHere`), and the head names no check.
  const stands = base.commit !== null || base.branch !== null;
  records = { ...records, testRunner: stands ? namedCheck(await testRunnerAt(at.worktree, [base.reads])) : null };
```

```aicd
verdict: fixed b102bab12
answer: The round's snippet stands as given. The case "names no check in the body the chain command writes where round 1's base is gone" is the round's probe D, in `test-runner.test.ts` since `chain-command-stages.test.ts` stands near its limit of lines. It went red with the guard taken out, and the case of `pr-check-records.test.ts` whose base names `suite` went red with the guard always closed.
location: `apps/desktop/src/daemon/chain-command-stages.ts:679`, `apps/desktop/test/test-runner.test.ts`
```

### 4. No case holds that a press drops the stored state of a check the base no longer names

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:295`, `apps/desktop/test/test-runner-press.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace 'inspectionCheck: ___, testRunner: ____, ...rest' 'inspectionCheck: ___, ...rest' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts test/test-runner-press.test.ts test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts'"`
```

Why it matters: `afterRead` takes the stored `testRunner` out before the press reads the offer again. Without that, a base that stopped naming the check since the watch's last read leaves the old state in place, and the press refuses for a check nobody names. The mutant that keeps the member survived the four files of the press and the merge.

Phase 1 saw this line red. Phase 2 then had the press read the check itself, and that read overwrites the member wherever a check is named. So the phase 1 case, whose base still names `suite`, no longer reaches the line.

The case below passes at the target, and fails against the same mutant with the press answering an error.

```ts
  it("merges where the base stopped naming the check since the watch stored its state, and stores that state no more", async () => {
    const p = await pressing(() => ({}), {}, {}, (worktree) => baseNames(dirname(git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim()), "main", "suite"));
    expect(p.c.workItem(p.a.id)?.pullRequest?.testRunner).toEqual({ name: "suite", state: "absent" });
    baseNames(p.made.repo, "main", null);
    p.gh.answer("view", viewAt(p.at, { baseRefName: "main", statusCheckRollup: [] }));
    p.gh.answer("repo", repoView("SQUASH"));
    expect(await p.press(1)).toMatchObject({ type: "pullRequestMerged", under: "cleared" });
  });
```

The file then imports `dirname` from `node:path`.

```aicd
verdict: fixed 2028e53bd
answer: The round's case is added to `apps/desktop/test/test-runner-press.test.ts`, with one line more, that the merged pull request stores no `testRunner`. It went red against the round's mutant of `daemon-merge-pull-request.ts`, which survives no more.
```

### 5. `docs/product.md` still says the required check `inspection` is what protects a base, which no longer covers the suite where the base names a check

```aicd
severity: should
kind: unforeseen defect
location: `docs/product.md:121`, `docs/product.ko.md:121`
evidence: executed `git grep -n -F 'what protects a base for everyone else' -- docs README.md`; read `docs/aicd.md:183`, `pr-check/skills/code-review/scripts/chain_check.py:3244`
```

Why it matters: a person who follows this sentence requires `inspection` alone. Since phase 3, `inspection` passes with no record of the suite's run where the base names a check, and it does not read how that check ended. A merge on GitHub's own page then goes through on a failed suite. `docs/aicd.md` *The inspection and its check* says that the base's ruleset must require the named check too. The diff rewrote this paragraph and left the sentence. The search printed the one English line. It is a sample, since the same fact in other words escapes it, and the Korean twin was found by reading its paragraph.

```text
docs/product.md, the end of the sentence:
... and what protects a base for everyone else is the required check `inspection`, and beside it the check the base names in `Test runner`, where it names one, which the base's ruleset has to require too.

docs/product.ko.md, the end of the sentence:
... 다른 모든 사람을 위해 base를 지키는 것은 필수 검사 `inspection`이고, base가 `Test runner`로 검사를 밝혔으면 ruleset이 함께 필수로 정해야 하는 그 검사입니다.
```

```aicd
verdict: fixed 02b92deb8
answer: Both editions end the sentence as the round gives it. The round's search still prints `docs/product.md:121`, which is the corrected sentence itself.
```

## Confirmations

What matched: whether the change does what the issue asks. For the part phases 1 to 3 carry, a base can name the check, the daemon reads its result at the pull request's head, and the pull request check asks for no gate record under a name; findings 1 to 3 are where that reading goes wrong. This repository's `agentory/config.json` holds no `Test runner` key and keeps the local run. Read `apps/desktop/src/daemon/chain/pull-request.ts:161`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:174`, `apps/desktop/src/daemon/github.ts:496` and `pr-check/skills/code-review/scripts/chain_check.py:3244`. The local run that still stands under a name is phase 4's.

What matched: whether what worked before still works. With no name at the base, `mergeOwed`, the press, the merge offer and the gate arm take the paths they took, and a store of an earlier build reads. `readCheckEvents` asks GitHub the same query through `readHeadSuites`. Read `apps/desktop/src/daemon/pull-request-checks.ts:220`, `apps/desktop/src/daemon/github.ts:849` and `apps/desktop/src/shared/merge-offer.ts:112`.

What matched: whether the tests protect the change, findings 1, 2 and 4 aside. The build's mutation claims name each other seam the diff touches, and the round ran again the two breaks of the press that phase 2's rewrite could have changed. Every state but `passed` holds the daemon's merge, the press and the button: absent, failed, pending, neutral and skipped, with a cancelled or a timed out run among the failed ones.

The characters around `Test runner` in the window: the sentence matches the others of its place. The button's sentence and the line of why a merge was held are set as plain text (`apps/desktop/src/renderer/merge-pull-request.ts:45`, `apps/desktop/src/renderer/column.ts:420`). So the backticks of `bodyStaleSays`, `branchNotPushedSays`, `lapsedSays` and the hotfix sentence show as typed too, and did before this work. The inspection sheet, the Changes and Files tabs, the commit bar and the release dialog draw such a run as code through `withCode`. It is no finding of this change. A fix belongs to the two elements and not to this sentence.

The line `unreached export` for `VIEWS` of `apps/desktop/test/screenshots.ts` stands: it is the list a run of the screenshots walks, the same file reads it for the shots and for the type `View`, and the diff only adds the view `merge-check` to it.

The line `unreached export` for `RunnerInput` of `apps/desktop/test/test-runner-cases.ts` stands: it is the type of the shared inputs, which that file's own list and helper use, and no case hangs on whether it is exported.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds one subject, the daemon's stage, watch and merge of a work item's pull request, and the change adds only the calls that pass the base's answer to modules of their own.

One subject: `apps/desktop/src/daemon/github.ts` still holds one subject, the reach to GitHub for a pull request and the body sent there, and the change adds one field of that read and one line of that body.

One subject: `apps/desktop/test/pr-check-records.test.ts` still holds one subject, the pull request check's reading of a work item's records, and the change extends one case of the body the chain command composes.

One subject: `apps/desktop/test/view-line.test.ts` still holds one subject, the lines and the facts the window composes for a work item, and the change adds the case of the sentence that stands once.

## Nits

| What differs | Location |
|---|---|
| Row 20 has the line say the check runs "in place of a local run", and the build leaves those words out while the local run still stands, as `trail/phases/phase-2.md` records | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md` *User scenarios & acceptance* |
| "each merge Owlery makes also waits for the check" leaves out the merges of a release's and of a settle's pull request, which *Out* item 6 of `frame/design.md` sets apart | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/plan.md` *Where the work is cut* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's whole suite, the built-app files, the lint and the typecheck pass at the target | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |
| Whether `gh pr view` lists every check of a head that holds more than one page of checks; a list cut short that leaves out one failed entry of a shared name would read as passed | `apps/desktop/src/daemon/github.ts:475` | the owner, from a pull request with that many checks, as F15 of `frame/grounding.md` gives it |
| The daemon's merge under a real named check on GitHub, from a cleared head to the merge | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/questions.md` Q1 | the owner, after the release |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop` | Exit 0, four cases that print what they read. A: the newer run alone `failed`, with the older run beside it `passed`. B: `pullRequestMerged`, one call of `gh pr merge`, with `suite` failed at `main`. C: a stored state the base no longer names; the watch's read at the daemon's start had already dropped it, so the case showed nothing. D: the body names the branch's own check |
| The same file with `test/test-runner-check.test.ts`, with finding 1's snippet in the clone | Exit 0, 18 passed. A: `failed` both times |
| `agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace 'inspectionCheck: ___, testRunner: ____, ...rest' 'inspectionCheck: ___, ...rest' --replace 'const runner = named === null ? null : namedCheck(named);' 'const runner = named === null ? null : (namedCheck(named) ?? "");' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts test/test-runner-press.test.ts test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts'"` | 2 mutants, 1 red, 1 SURVIVED: the first, which keeps the stored state |
| `agentic mutate` with the first of those two breaks alone, over `test/test_tmp_unnamed.test.ts`, which holds finding 4's case | Red: the press answered `error` in place of `pullRequestMerged`. The case passed with no break |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Four files, each a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Two lines, `VIEWS` and `RunnerInput`, each judged above |
