# Review round 1: 1798111416-the-local-check-is-the-one-the-pull-request-runs

```aicd
target: 5d2c908a8 against release/next
```

`SCRATCH` below is this round's scratch directory, which holds the clone `clone` and the probe `test_tmp_probe.mjs`.

## Findings

### 1. While a ready pull request is open, one bullet of `CLAUDE.md` has the orchestrator push each step and the new one forbids it

```aicd
severity: must
kind: unforeseen defect
location: `CLAUDE.md:23`, `CLAUDE.md:18`
evidence: executed `git grep -n -e "after every step" -e "open and ready pull request" -- CLAUDE.md`; read `CLAUDE.md:18`, `CLAUDE.md:23`, `pr-check/README.md:5`
```

Why it matters: line 18 has the orchestrator push the branch after every step, a fix pass, a round and the gate record among them, so that another session or machine can take the work over from there. The new line 23 has it push to an open and ready pull request at exit 0 alone. A fix pass on such a pull request lapses the inspection (`pr-check/README.md`), so the command exits 1 from that commit until a new inspection clears. During that time one bullet demands each push and the other forbids it. A session that follows the new one keeps the fix, the round and the gate record on its own machine, which is the loss line 18 exists to prevent.

The bullet names no way out, although one stands: the check refuses no draft, so a pull request made a draft takes each step's push. The command's search printed these two lines. The `### Process changes` row of `changelog.md` and *Scope* item 4 of `frame/design.md` state the new rule too, and the fix pass owes the row the same addition.

```markdown
Where a step on a ready pull request leaves records the command refuses, as a fix pass that lapses the inspection does, the orchestrator makes the pull request a draft before it pushes that step, pushes each further step to the draft, and makes it ready again once the command exits 0.
```

The sentence goes into the bullet at `CLAUDE.md:23`, after its first sentence.

```aicd
verdict: fixed 038fda504
answer: The bullet is written as *Scope* item 4 of `frame/design.md` now has it, and not as the paste-ready text, as the first row of round 1 in `frame/plan.md` *Judgments of the run* decides. The command stands before the opening of the pull request and before the push after which the orchestrator waits on the checks to merge, and the push of a step that still owes a round or an inspection does not wait for it. The *Process changes* row, the rule of the command in both editions of *The runs of a work item* and its items of `## Rule changes` say the same. The finding's command still prints `CLAUDE.md:18`, the rule on pushing after every step, which stands, and `CLAUDE.md:23`, which now names that rule and no longer speaks of an open and ready pull request.
location: `CLAUDE.md:23`, `docs/testing.md`, `docs/testing.ko.md`, `agentory/threads/1798111416-the-local-check-is-the-one-the-pull-request-runs/changelog.md`, `agentory/threads/1798111416-the-local-check-is-the-one-the-pull-request-runs/frame/design.md`
```

### 2. The gate of a branch cut at a release's last commit runs the released version's check, and can stop with "the job would refuse the pull request" where the job would pass

```aicd
severity: should
kind: frame gap
location: `scripts/gate-course.mjs:200`, `scripts/gate.mjs:64`
evidence: executed `node SCRATCH/test_tmp_probe.mjs`, and `nearestBase()` in the clone at the target
```

Why it matters: the build's choice is `origin/main` where `origin/main` and `origin/release/next` leave the same count of commits, because `nearestBase` keeps the first of two equal counts and git lists `main` first. H3 says "the nearest" and does not decide a tie. The phase record of phase 2 names the tie and leaves it. Leaving it is not right, for three reasons.

- The tie is the usual state and no rare one. A release merges `release/next` into `main`, so every branch cut from there ties until it merges a newer base. This branch ties at the target, 6 commits against each.
- The two bases name different copies. `origin/main` pins the released tag, and `origin/release/next` pins its `-next` marker, which gives `release/next`. A pull request of a work item goes into `release/next`.
- The gate then says something false. In the probe, whose released check refuses and whose newer check accepts, the gate printed "The check refuses these records, and the job would refuse the pull request." and exited 1, while `node scripts/records-check.mjs origin/release/next --inspecting` on the same commit exited 0. The other way round, the gate passes a record the job refuses, and the session meets the refusal after the inspection, which is the cost issue #1148 was filed for.

No copy differs today: `pr-check/` at `origin/release/next` is the one at `v0.19.5`. The first merge into the release that changes `pr-check/` makes them differ.

```text
The choice the frame leaves open is which base the gate takes where origin/main and an origin/release/* branch leave the same count of commits. The reader that breaks is the session that runs the gate.
Taking the release branch at a tie needs one comparison in nearestBase (`<=` for `<`, since git lists origin/main before origin/release/*), with a comment that says why, and a case in apps/desktop/test/repository-gate.test.ts whose two bases tie. With that comparison every case of that file and of apps/desktop/test/gate-course.test.ts still passes.
The course and the notice read the same base. At a tie of this kind both bases have one merge base with HEAD, so the change they read is the same, and only the name in their lines moves.
```

```aicd
verdict: fixed 038fda504
answer: `nearestBase` takes the later of two equal counts, and git lists `origin/main` before each `origin/release/*`, so a release branch wins the tie. What the replaced comparison handled: a base that leaves fewer commits wins and one that leaves more does not, kept and held by "runs the documents' leg and no typecheck or test file, against the release branch that leaves the fewest commits"; a tie of `origin/main` and a release branch, dropped as the defect; a tie of two release branches, where the last listed now wins in place of the first, which H3 leaves open. The new case "runs against the release branch where it and origin/main leave HEAD as many commits" ties the two and has only the newer check pass. `agentic mutate scripts/gate-course.mjs --replace 'count <= nearest.count' 'count < nearest.count'` over its file printed "red: the cases failed against the mutation (exit 1)", at that case. The paragraph of `trail/phases/phase-2.md` that says the build keeps `origin/main` at a tie states its own commit, and HEAD takes the release branch.
location: `scripts/gate-course.mjs:201`, `apps/desktop/test/repository-gate.test.ts`, `docs/testing.md`, `docs/testing.ko.md`
```

### 3. On an open pull request the command exits 0 without the body, which the job reads at every push

```aicd
severity: should
kind: unforeseen defect
location: `CLAUDE.md:23`
evidence: read `CLAUDE.md:23`, `pr-check/skills/code-review/scripts/chain_check.py:3325`, `pr-check/README.md:5`; executed `node scripts/records-check.mjs origin/release/next --inspecting`, whose output names the body as not read
```

Why it matters: the bullet asks for `--body <file>` only "where it also writes the body". GitHub hands the job the body an open pull request holds at every push, whoever wrote it and when. A push can make that body wrong. The check refuses a screenshot's link whose commit does not hold the file as the head does, and an inspection section that differs from the newest verdict block. So a session that pushes a changed shot and leaves the body alone gets exit 0, and the job then refuses the push. The command prints that the body was not read, but the bullet's condition is the exit code alone.

```markdown
with `--body <file>`, the file being the body it opens the pull request with or, for an open one, the body the pull request will hold after the push (`gh pr view <N> --json body --jq .body` where it writes none),
```

This replaces "with `--body <file>` where it also writes the body," in the bullet.

```aicd
verdict: fixed 038fda504
answer: The bullet always asks for `--body <file>`, the file being the body the pull request holds once it is open or pushed, in the words of *Scope* item 4 and not in the paste-ready text. The *Process changes* row names the body too.
location: `CLAUDE.md:23`, `agentory/threads/1798111416-the-local-check-is-the-one-the-pull-request-runs/changelog.md`
```

### 4. No case holds that an `origin` that never answers cannot hold the command or the gate up

```aicd
severity: should
kind: promise not shown
location: `scripts/records-check.mjs:301`, `apps/desktop/test/records-check.test.ts:300`
evidence: executed `node scripts/test-in-electron.mjs test/records-check.test.ts` in `apps/desktop` of the clone, with `bound: BOUND_MS` taken out of the call at `scripts/records-check.mjs:301`
```

Why it matters: S8 promises that the command waits for no network call without a bound, and the gate now waits on this command. The one case with a silent address holds the bound of the call to the workflow's address. The question put to `origin` is another call with a bound of its own. With that bound taken out, every case still passed, so a later edit that drops it would leave each gate waiting for good on a remote that does not answer. The code at the target is right: the probe's silent `origin` was named after 2 s and the run went on.

```ts
// In the case "names the address that does not answer, ...", after its last line.
tagged(made, "9.9.9", telling("the check of the tag"));
git(made.repo, "remote", "set-url", "origin", `${at}x`);
const unasked = check(made, undefined, environment(made, { RECORDS_CHECK_BOUND_MS: "2000" }));
expect(unasked.stdout).toContain("The run may differ from the job's: origin did not answer whether origin/main is behind it.\n");
expect(unasked.status).toBe(0);
```

```aicd
verdict: fixed 038fda504
answer: The case of the silent address now also gives `origin` that address and expects the line that `origin` did not answer, the check's own output and exit 0. The same commit adds `SIGQUIT`, which the round named under *Confirmations*, to the signals the command handles, names the signals in the header, and has the case of the signal send a quit as well as a request to end. `agentic mutate scripts/records-check.mjs` with the bound taken out of the call to `origin`, and with `SIGQUIT` taken out, over `test/records-check.test.ts` printed "agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (161.1s)", the first at the case of the silent address and the second at the case of the signal.
location: `apps/desktop/test/records-check.test.ts`, `scripts/records-check.mjs:167`
```

## Confirmations

What matched: the change does what the issue asks. The command runs the job's copy with the job's arguments but `--post`, on a payload that differs in the fields `--post` reads and in a body it was not given. Read at `scripts/records-check.mjs:225` to `scripts/records-check.mjs:247` against `.github/workflows/owlery-inspection.yml` and each read of the environment in `pr-check/`, and run at the target from a linked worktree, where it named this work item's missing round and left `git status` empty.

What matched: what worked before still works. The gate keeps its exit codes where the check cannot run, and `--decide` runs no check, read at `scripts/gate.mjs:94` to `scripts/gate.mjs:130`.

What matched: the tests protect the change but for finding 4. The build's claims hold the breaks of the gate's call and of the bytecode's switch, and `ownPath` throws where `scripts/suite-reads.mjs` loses an entry of the new case file.

The ways the command and the job can still answer differently, and whether the command says so:

- Said in a line: a base behind its remote or one its remote does not answer for, uncommitted files, a merge that conflicts or that git cannot make, and a body not given. The first line says that a draft is judged as ready.
- Not said, and harmless before a pull request opens: `HEAD` is not what the remote's branch holds, or the pull request's branch has another name than the local one. The first line names both the commit and the branch.
- Not said: the job falls back to its next ref after any failure of its first clone, a network failure among them. The command ends with 2 there, which is the safer answer.
- Not said: the Python and the git of this machine, and a file git ignores here that a `check:` line names.

What a run leaves: nothing at its own end, at an interrupt and at a `SIGHUP` in the probe, and nothing at a `SIGTERM` in the build's case. At `SIGQUIT`, which Control-Backslash sends, the folder and the call in flight stay, so the sentence of the header of `scripts/records-check.mjs` on "a signal that can be caught" claims one signal too many. Adding it to `signals` settles both. It is no finding, since the frame leaves to the build what a run cut short leaves.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each `unasserted` in `apps/desktop/test/records-check.test.ts`. Each case asserts through the helper `refused`, which compares the sentence, its one line, exit 2 and what the clone holds:

- Line 270 stands: a wrong argument, body, base, folder or `HEAD` each has its own sentence.
- Line 284 stands: it holds each way the workflow or its refs name no copy, which no other case reaches.
- Line 300 stands: it holds the address that fails and the bound of the call to it.
- Line 311 stands: it holds the two ways no Python can run the check.
- Line 322 stands: it holds that exit 2 and a traceback of the check are no refusal, which keeps the gate from stopping for this machine's fault.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

The build's choices on the `left to the build` rows hold: a bound of 60 s for each call, a sparse clone of depth 1 at the same commit, and the wording of the gate's lines.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole desktop suite passes at the target | `gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node SCRATCH/test_tmp_probe.mjs`: a repository whose two bases tie, whose released check refuses and whose newer check accepts | the gate ran the released check against `origin/main` and exited 1; the command against `origin/release/next` exited 0 |
| the same probe, with an `origin` that takes the call and never answers, bound 2 s | one line that `origin` did not answer, exit 0, 3.5 s in all |
| the same probe, with a signal to the gate during that call | `SIGINT` and `SIGHUP`: no folder and no process left; `SIGQUIT`: the folder and two processes of git left |
| the same probe, with `core.fsmonitor` on | exit 0, and no monitor process left 3 s after the worktree's own was stopped |
| `node scripts/records-check.mjs origin/release/next --inspecting` at the target | exit 1 for this work item's missing round alone, in 8.7 s, with no folder and no change in the worktree left |
| `node scripts/test-in-electron.mjs test/records-check.test.ts test/repository-gate.test.ts test/gate-course.test.ts` in the clone, with the bound taken out of the call at `scripts/records-check.mjs:301` and `<=` for `<` at `scripts/gate-course.mjs:200` | 59 cases passed and none failed: no case notices the missing bound (finding 4), and none holds which base a tie takes (finding 2) |
