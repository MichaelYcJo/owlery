# Review round 1: 1797778104-a-hand-resolved-merge-names-a-dropped-hunk

```aicd
target: ff25cc38a16ecea7c555494a0dd6828dc520908f against origin/release/next
```

This round read `origin/release/next...ff25cc38a`, issue #825, and the code the diff calls (`merge-resolution.ts`, `round-commits.ts#mergesAfter`, `take-base.ts#mergeBase`, `chain-command-own-ends.ts#run`) before it opened the work item's records. It is the first round, so it carried no fact from an earlier one. The last commit of the range, `ff25cc38a`, is a merge git made alone, with no resolution, so it holds nothing this round reviews beyond what its parents hold. In this record, `<scratch>` stands for the round's scratch directory outside the repository.

The two points phase 3's builder named for this round:

- **A path the branch added, which a merge's resolution changed, is named as not read.** This is not noise worth a finding. The reading cannot tell a path the branch added from one the branch renamed without asking git to pair renames, which `frame/design.md` *Scope* item 12 leaves out. The prompt's line says "as a path the branch added or renamed" (`apps/desktop/src/daemon/chain/merge-drops-lines.ts:39`) and names the one command that shows the path. A branch-added path reaches a resolution only where the resolver edits it in the merge commit, since the merged side holds no such path to conflict with. The paragraph of `docs/aicd.md:150` states the condition whole ("neither the shared commit nor the merged commit holds"), and "as one the branch renamed" is one example of it, so the paragraph needs no change for this point. Finding 1 below concerns a different path: one the resolution itself moved a file away from.
- **The reading of the *Verified by* cell that gave the suites to the broad run.** It holds. The plugin's `skills/verify/SKILL.md` *Phase boundary* row gives the plan's last phase the test files it changed and the cases its row names, and sends each test file that reads a changed path to the broad run where the `Broad gate` command runs that file's suite. `scripts/gate.mjs` runs the files the change reaches, and `scripts/gate-course.mjs:33` adds each built-app file where the change holds a path of the `test:app` entry. So phase 3 did not owe `pnpm run test:app`. The eight built-app files that phase 2 names as skipped whole are a separate matter, under `## Not judged`.

One line of the diff is mis-formatted and changes no behaviour: `apps/desktop/src/daemon/build-stages.ts:403` holds two statements on one line (`const drops = ...;    dropped.push(...)`). The repository runs no formatter check, so nothing refuses it. Whoever next edits the line can split it.

## Findings

### 1. A resolution that moves a file away names no run for the lines the merged side inserted into it

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/merge-drops.ts:240`, `apps/desktop/src/daemon/merge-drops.ts:213-220`, `apps/desktop/src/daemon/merge-drops.ts:8-11`, `apps/desktop/test/merge-drops.test.ts`, `docs/aicd.md:150`, `docs/aicd.ko.md:150`, `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/frame/design.md:90`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_825_round1.test.ts` in `apps/desktop` (the probe of `## Probes`); executed `git diff --cached --name-only --no-relative <tree>` and the same with `--no-renames`, then `git show --remerge-diff --ignore-submodules=none --format= --name-only HEAD` and the same with `--no-renames`, in a repository under `<scratch>`; read `apps/desktop/src/daemon/merge-drops.ts:213-220`, `apps/desktop/src/daemon/merge-drops.ts:240`, `apps/desktop/src/daemon/merge-resolution.ts:29`
```

Why it matters: Suppose the merged side inserted two lines into `x.txt`, the resolver took the branch's side of the conflict, and then ran `git mv x.txt y.txt` before staging. The two inserted lines are gone from the result. Under way, `drops` names no run and gives only `y.txt` as "not read: in neither side". The reading of the committed merge gives the same answer. The probe showed both readings: each returned `runs: []` and `notRead: [{ path: "y.txt" }]`, and `y.txt` did not hold the inserted lines.

The cause is git's rename detection. The listing of a merge under way (`merge-drops.ts:240`, `git diff --cached --name-only`) runs without `--no-renames`. With rename detection on, git names only the path a file went to, so `x.txt` is never read. The command run in `<scratch>` showed this: the listing printed `y.txt` alone, and with `--no-renames` it printed `x.txt` and `y.txt`. The commit path takes its paths from `mergeResolution` (`merge-drops.ts:213`, `git show --remerge-diff --name-only`), which detects renames the same way. That command printed `y.txt` alone too, and both paths with `--no-renames`.

Yet `x.txt` is a path both the shared commit and the merged commit hold, so the reading could read it. H1 of `frame/design.md:90` has the under-way listing hold "each path where the staged content differs from git's own merge of the two sides", and `x.txt` is such a path. Rename pairing is also a guess by similarity, and the rule (`docs/aicd.md:150`) says the reading guesses nothing. Phase 1 claimed that the listing keeps git's rename detection "so that the two listings agree (A3)" (`trail/phases/phase-1.md:11`). Turning rename detection off in both listings keeps that agreement, and the probe shows that keeping it on misses the path in both.

`mergeResolution` stays as it is. The order, the check's rounds arm and the round's diff read it, and for them `y.txt` already marks the merge as resolved by hand. The fix changes only the listing that `merge-drops.ts` reads.

The search `git grep -n -F "paths of the merge's resolution"` at the target printed `apps/desktop/src/daemon/merge-drops.ts:8`, `docs/aicd.md:150` and two lines of the work item's records: `frame/design.md` H1 (`:90`) and the *Rule changes* `to` (`:98`), plus `changelog.md:5`. The Korean paragraph `docs/aicd.ko.md:150` states the same fact in other words, and a search on words finds only a sample of such statements. The snippet below covers the code, the case, and both documents. The orchestrator owes the frame's H1 and its `to` lines a correction row. `changelog.md:5` still holds after the fix, since it says the reading reads the paths of the resolution.

```ts
// apps/desktop/src/daemon/merge-drops.ts, lines 8 to 11 of the head comment:
// It reads the paths of the merge's resolution with no rename paired: for a
// commit, the paths `git show --remerge-diff --no-renames` lists, and for a
// merge under way the paths where the staged content differs from git's own
// merge of the two sides, the same listing before and after the commit. A
// path the resolution moved a file away from is then read as one the result
// no longer holds.

// commitDrops: mergeResolution still gives why a merge cannot be read.
async function commitDrops(top: string, merge: string): Promise<Drops> {
  const resolution = await mergeResolution(top, merge);
  if (resolution.why !== null) return refused(resolution.why);
  // The resolution's paths with no rename paired: rename detection names only the path a moved file went to, and the path it left holds the merged side's lines.
  const listed = await run(top, ["show", "--remerge-diff", "--no-renames", "--ignore-submodules=none", "--format=", "--name-only", "-z", merge]);
  if ("why" in listed) return refused(listed.why);
  const parents = await run(top, ["rev-parse", `${merge}^1`, `${merge}^2`, `${merge}^{commit}`]);
  if ("why" in parents) return refused(parents.why);
  const [branch = "", merged = "", commit = ""] = parents.printed.split("\n");
  const shared = await sharedOf(top, branch, merged);
  if (typeof shared !== "string") return refused(shared.why);
  return readPaths(top, shared, merged, fields(listed.printed), [merged, commit]);
}

// underWayDrops, line 240:
  const differs = await run(top, ["diff", "--cached", "--name-only", "-z", "--no-relative", "--no-renames", tree]);

// apps/desktop/test/merge-drops.test.ts, a case beside A4's:
  it("reads the path a resolution moved a file away from, with no rename paired, before and after the commit", async () => {
    const w = await dropping.copy(cleanups);
    startMerge(w.repo, "main");
    stage(w.repo, BRANCH_SIDE);
    git(w.repo, "mv", "cases.txt", "moved cases.txt");
    const read = await mergeDrops(w.repo);
    expect(read.runs.map(({ path, first, last }) => [path, first, last])).toContainEqual(["cases.txt", 3, 5]);
    git(w.repo, "commit", "--quiet", "--no-edit");
    expect(await mergeDrops(w.repo, "HEAD")).toEqual(read);
  });
```

```text
docs/aicd.md:150, the sentence "It reads the paths of the merge's resolution, as the paragraph on a merge's resolution gives them." becomes:
It reads the paths of the merge's resolution, as the paragraph on a merge's resolution gives them, with no rename paired, so a path the resolution moved a file away from is read as one the result no longer holds.

docs/aicd.ko.md:150, the sentence "읽는 경로는 머지의 해결을 말하는 문단이 밝히는 그 머지의 해결 경로입니다." becomes:
읽는 경로는 머지의 해결을 말하는 문단이 밝히는 그 머지의 해결 경로이고, 이름 바꿈을 짝짓지 않고 읽으므로, 해결이 파일을 옮겨 간 원래 경로도 결과에 없는 경로로 읽습니다.
```

```aicd
verdict: fixed de7157943
answer: Fixed in the finding's class, its paste-ready fix read before it was applied. `apps/desktop/src/daemon/merge-drops.ts#commitDrops` lists the commit's paths with its own `git show --remerge-diff --no-renames --ignore-submodules=none --format= --name-only -z`, and calls `mergeResolution` only for why a commit cannot be read; `#underWayDrops` lists with `--no-renames` too, and with `--ignore-submodules=none`, which the commit's listing held and the listing under way lacked: a probe in the fix pass's scratch directory showed that under a repository's `diff.ignoreSubmodules=all` the listing under way left out a submodule's pointer the resolution added while the commit's listing named it, so the two listings disagreed in the finding's class. The head comment of `merge-drops.ts` says both. `docs/aicd.md:150` reads "It reads the paths of the merge's resolution, as the paragraph on a merge's resolution gives them, with no rename paired, so a path the resolution moved a file away from is read as one the result no longer holds.", and `docs/aicd.ko.md:150` takes the finding's Korean sentence; `changelog.md`'s first bullet says the reading pairs no rename, and `gaps.md`'s first `## Not done` item names the one case that sets a `diff.*` setting. The paste-ready case did not hold: it moved `cases.txt` after taking the branch's side, git paired no rename there since the file it left in git's own merge holds the conflict's markers, and `agentic red --from 131012dea` left it green. The case of `apps/desktop/test/merge-drops.test.ts` opening "reads the path a resolution moved a file away from" moves the file the merged side added, whole, and `agentic red --from 131012dea --tests "node scripts/test-in-electron.mjs test/merge-drops.test.ts '--testNamePattern=moved a file away'" src/daemon/merge-drops.ts` in `apps/desktop` ended `agentic red: red`, failing at `merge-drops.test.ts:216`, where the runs under way lacked `added.txt` 1 to 2. The case opening "lists a submodule's pointer the resolution added" and the new entry `--remerge-diff --no-renames` of the case opening "gives the first line git wrote" were red in the same command's run with their titles in the pattern, at the read under way (`:233` at HEAD) and at the list's assertion (`:308` at HEAD). What the replaced listing of `commitDrops` handled, with the case that holds each: a merge git made alone, no path (the case opening "names nothing where the result holds every inserted line"); a path resolved by hand, one the resolution removed, one it added and a binary path (the case opening "names each run of lines the merged commit inserted", whose commit read equals the read under way); a submodule's pointer whatever the configuration, kept (the submodule case's commit assertion, mutant 2); a commit of other than two parents and a commit git cannot read, still `mergeResolution`'s why (the case opening "reads nothing, and says why"); a failure of the listing (the new entry, mutant 6); and a path the resolution moved, read only at the path the file went to, which is the defect and is dropped. `agentic mutate src/daemon/merge-drops.ts` with six `--replace` pairs under `node scripts/test-in-electron.mjs test/merge-drops.test.ts --bail=1` printed `6 mutants, 6 red, 0 SURVIVED`: `--no-renames` taken off the commit's listing (red at `:223`) and off the listing under way (`:216`), `--ignore-submodules=none` taken off each (`:235`, `:233`), `resolution.paths` read in place of the listing (`:223`), and the listing's refusal taken out (`:308`); the change moves no call and narrows no behaviour, so it touches no seam. The file ran green plainly and under `OWLERY_TEST_SLOW=1`, 7 of 7 each, and phase 2's and phase 3's runs on the real path ran again on the built chain command: `drops` named the dropped run, named nothing where the hunk was kept, and, with a file the base added moved whole, named `range.test.ts` 1 to 1 and gave `cases/range.test.ts` as not read; `owed` named the dropped run under the merge with its message and nothing where the merge kept it. This close stands on the orchestrator's correction of what HEAD now contradicts in the frame: H1 at `frame/design.md:90` ("for a commit, those that module gives") and the *Rule changes* `to`s at `frame/design.md:98` and `:103`. `trail/phases/phase-1.md:11` says the listing under way keeps git's rename detection so that the two listings agree; it held at its commit and stays as it reads, and HEAD holds both listings with no rename paired. `git grep -n -F "paths of the merge's resolution"` at HEAD prints `merge-drops.ts:8`, `docs/aicd.md:150` and `changelog.md:5`, which say the reading pairs no rename, `frame/design.md:90` and `:98`, which the correction rewrites, and this record's own lines.
location: `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/changelog.md`, `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/gaps.md`
```

### 2. The rule's opening sentence says every merge a party resolved names its dropped runs before its commit, which only a pane's session does

```aicd
severity: should
kind: acted-on record
location: `docs/aicd.md:150`, `docs/aicd.ko.md:150`, `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/frame/design.md:98`, `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/frame/design.md:103`
evidence: executed `git grep -n -F "A merge that a party resolved names"` and `git grep -n -F "누군가 손으로 해결한 머지는"`; read `docs/aicd.md:150`, `apps/desktop/src/daemon/take-base.ts:94-111`, `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/frame/design.md:45-46`, `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/frame/plan.md:72`
```

Why it matters: The paragraph opens with the rule **A merge that a party resolved names, before its commit, each run of lines the merged side inserted that the result does not hold.** In the tree, this holds only for a pane's session that follows `skills/inspection/SKILL.md` and runs `drops`. Two other parties resolve merges, as the frame's own *Grounding* G4 lists them. A role session of the daemon's chain that takes the base by a merge is told nothing (*Scope* item 7, Q1's **cut**, left to #1697). A person in a terminal runs nothing of Owlery's between the resolution and the commit (*Scope* item 8). The rest of the paragraph never says so.

The documents under `docs/` outrank the code, so an agent that reads this rule takes it as what holds. The framer of the part Q1 cut is one such reader: it would read the naming before the commit as already in place for every party. The builder wrote the sentence as the frame's *Rule changes* `to` gave it (`frame/design.md:98`, `:103`), so the frame needs a correction row from the orchestrator beside the fix of the two documents.

The search printed `docs/aicd.md:150` and `frame/design.md:98` for the English sentence, and `docs/aicd.ko.md:150` and `frame/design.md:103` for the Korean one. A statement of the same fact in other words would escape a search on these words. `changelog.md` already says the daemon's chain does not yet name the runs before the commit.

```text
docs/aicd.md:150, the opening sentence becomes:
**A pane's session that resolved a merge names, before its commit, each run of lines the merged side inserted that the result does not hold.**
and after the sentence that ends "or that it was dropped on purpose." add:
A role session of the daemon's chain and a person in a terminal run no `drops` before their commit, and the next round's prompt names what their merge dropped.

docs/aicd.ko.md:150, the opening sentence becomes:
**pane의 세션이 손으로 해결한 머지는, 머지된 쪽이 끼워 넣은 줄 가운데 결과에 없는 줄 묶음을 커밋 전에 하나하나 밝힙니다.**
and after the sentence that ends "머지 커밋의 메시지에 쓰게 합니다." add:
데몬 체인의 역할 세션과 터미널의 사람은 커밋 전에 `drops`를 실행하지 않고, 그 머지가 뺀 묶음은 다음 회차의 프롬프트가 밝힙니다.
```

```aicd
verdict: fixed fdd92907d
answer: Fixed as the finding gives it. `docs/aicd.md:150` opens "**A pane's session that resolved a merge names, before its commit, each run of lines the merged side inserted that the result does not hold.**" and, after the sentence that ends "or that it was dropped on purpose.", says "A role session of the daemon's chain and a person in a terminal run no `drops` before their commit, and the next round's prompt names what their merge dropped."; `docs/aicd.ko.md:150` takes the finding's two Korean sentences at the same places. `node scripts/documents-check.mjs` exited 0. The evidence's `git grep -n -F "A merge that a party resolved names"` at HEAD prints `frame/design.md:98` and this record's own lines, and `git grep -n -F "누군가 손으로 해결한 머지는"` prints `frame/design.md:103` and this record's own line: both frame lines are *Rule changes* `to`s, which the orchestrator's correction rewrites to what the two documents hold at HEAD, and this close stands on that correction. `changelog.md` already names a pane's session as the party that runs `drops` and says the daemon's chain does not yet name the runs before its commit, so it stands as it reads. A sample of the other places that say who names the runs before the commit: `git grep -n -i "before its commit\|before the commit\|커밋 전에" -- docs apps/desktop/role-bundle README*` printed the two documents' line 150 and lines of `docs/architecture.md` and its Korean edition that state other facts; a statement of the fact in other words is beyond that sample.
```

### 3. The chain command's head says `drops` is the one subcommand that runs while a merge is under way, and `run`, `ask` and `choose-route` run then too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command.ts:25-28`
evidence: executed `git grep -n -F "the one subcommand" -- apps/desktop/src docs`; read `apps/desktop/src/daemon/chain-command.ts:25-28`, `apps/desktop/src/daemon/chain-command-here.ts:1-4`, `apps/desktop/src/daemon/chain-command-own-ends.ts:151-175`, `apps/desktop/src/daemon/chain-command-setup.ts:172-185`
```

Why it matters: The comment at the head of `chain-command.ts` says that `drops` "is the one subcommand that runs while a merge is under way". That is false at the target. Only the read of `chain-command-here.ts#here` refuses a merge under way, and the head of `chain-command-here.ts` lists five subcommands that skip that read: `choose-route`, `migrate`, `drops`, `ask` and `run`. Of those, `run` (`chain-command-own-ends.ts:151`) reads only the top of the worktree and its records, and it runs a heavy command during a merge. `ask` and `choose-route` read no state of what is under way either. Only `migrate` refuses, through `whyNoCommitFrom`.

A builder who adds a subcommand, or who changes `run`, reads this comment to learn which subcommands meet a merge under way, and it gives that builder the wrong set. The search printed this line alone.

```ts
// `drops` names, before the session commits a merge it resolved, each run of
// lines the merged side inserted that what is staged does not hold
// (`merge-drops.ts`). It reads a worktree in which a merge is under way,
// which the read of `chain-command-here.ts#here` that most subcommands take refuses.
```

```aicd
verdict: fixed fdd92907d
answer: Fixed as the finding gives it, rewrapped: the head comment of `apps/desktop/src/daemon/chain-command.ts` says that `drops` reads a worktree in which a merge is under way, which the read of `chain-command-here.ts#here` that most subcommands take refuses, and no longer calls it the one subcommand that runs then. The head of `chain-command-here.ts`, which lists the subcommands that skip that read, stands as it reads. The evidence's `git grep -n -F "the one subcommand" -- apps/desktop/src docs` at HEAD prints nothing. The change is a comment and writes no case; `pnpm run build` in `apps/desktop` bundled the module at `7ecefc64c`, and the run on the real path ran the built chain command.
```

## Confirmations

What matched: Whether the change does what issue #825 asks. Yes, within the cut that the frame's Q1 default and the second row of `frame/plan.md` *Judgments of the run* record. Before the commit, `drops` names each dropped run with its path, its lines and its commits (`apps/desktop/src/daemon/chain-command-drops.ts:65-75`). After the commit, the round's prompt names them under the merge with its message, at both callers of `build-stages.ts#roundStage` (`build-stages.ts:380-389`). A merge that drops nothing adds no line (`chain/merge-drops-lines.ts:65-69`). The daemon chain's naming before the commit is filed as #1697 (`gh issue view 1697`, read), and `take-base.ts:94-111` shows that the daemon's own merge either git makes alone or is taken back. Read.

What matched: Whether what worked before still works. Yes. A prompt with no dropped runs is the prompt from before the change (`apps/desktop/test/merge-drops-lines.test.ts:85-86`). The `here` read of the other subcommands is unchanged. The only new read in `roundStage` is round 1's `mergesAfter` from the commit the branch last shared with its base, whose throw is the same as the verifying round's. Read.

What matched: Whether the tests protect the change at the seams the diff touches. Yes. The diff touches three seams, and each has a break claimed in the phase records that this round read as a claim and did not re-run: the subcommand table of `chain-command.ts` (`trail/phases/phase-2.md:35-40`), the placement of the lines in `prompts.ts#roundPrompt`, and the call of `droppedBy` in `roundStage` at both callers (`trail/phases/phase-3.md:40-50`). In each break the replaced text is the seam, and the tests command runs the modules on both sides. Read.

What matched: The case at `apps/desktop/test/chain-start.test.ts:290` drives the daemon's chain. It reads the proofer's prompt only after the harness waits for the chain's state `stopped` (`apps/desktop/test/chain-run.ts:71`), so it waits on a state and not on the clock. Read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `paired`, for `apps/desktop/test/chain-command-stages.test.ts:231` with `apps/desktop/test/chain-start.test.ts:290`. The pair stands: A8 asks for one case at each caller of the round's stage, and each case reads the prompt that its own caller hands. That is the chain command's `owed`, with the base from its environment, and the daemon's `runRound`, with the base the daemon stores. A change at one caller fails only that caller's case. Executed.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by one comment line from 930 to 931, and still holds the chain's run alone, the stages the daemon runs for a work item.

One subject: `apps/desktop/test/chain-command-stages.test.ts` grew from 962 to 976, and its new case reads `owed`'s round prompt beside the other cases of the chain command's stage subcommands, its one subject.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` grew from 823 to 833, and its new case reads one paragraph of the bundle's `skills/inspection/SKILL.md` as its other cases read the bundle's documents, its one subject.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the app's typecheck and the documents' check over the target, labelled `unverified` here | `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/gaps.md` *Not verified* | the orchestrator, by its broad run `node scripts/gate.mjs` |
| The eight built-app files that phase 2's `test:app` run skipped whole (`role-session`, `role-session-proposal`, `pane-session`, `editor-typed`, `screenshots`, `editor-measurement`, `launch`, `memory`). Each runs only under an environment variable of its own, so the broad run that the `gaps.md` row hands them to skips them too. Whether the change of `skills/inspection/SKILL.md` and of the chain command owes a run of any of them is open. | `agentory/threads/1797778104-a-hand-resolved-merge-names-a-dropped-hunk/gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_825_round1.test.ts` in `apps/desktop`, once. The probe merged a side that inserted two lines into `x.txt`, took the branch's side, ran `git mv x.txt y.txt`, staged, read `mergeDrops` under way, committed, and read it for `HEAD` | `Tests 1 passed (1)`. Both readings gave `runs: []` and `notRead: [{"path":"y.txt","why":"in neither side"}]`, and `y.txt` did not hold the inserted lines (finding 1). The probe file and its repository were removed after the run. |
| In a repository under `<scratch>` set up the same way: `git diff --cached --name-only --no-relative <tree of git merge-tree --write-tree work base>`, then the same with `--no-renames`; after the commit, `git show --remerge-diff --ignore-submodules=none --format= --name-only HEAD`, then the same with `--no-renames`, each under `GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1` | Without the flag each listing printed `y.txt` alone. With `--no-renames` each printed `x.txt` and `y.txt` (finding 1). |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at the repository's top | Named `daemon-chain-run.ts` (931, from 930), `chain-command-stages.test.ts` (976, from 962) and `role-bundle-texts.test.ts` (833, from 823); each is judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the repository's top | One `paired` line, judged under `## Confirmations` |
