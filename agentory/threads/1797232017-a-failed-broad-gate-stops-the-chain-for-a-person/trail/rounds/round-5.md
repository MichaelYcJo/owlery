# Review round 5: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

```iadd
target: f118bbb85, fixes e9c08e9c6..f118bbb85
```

This is a verifying round. It opened round 4's record first, then read issue #147 and its two comments through `gh issue view 147`, `routing.md`, and the fix diff with the code it calls. The fix diff is `bcb68e84c`, `2ad682717` and `63f456296`. The code it calls is `stage-commit.ts#commitRecords`, `commit-reads.ts#uncommittedPaths`, `chain/step.ts#inFolder`, `worktree-stands.ts#commitPaths`, the three callers `gate-failure-stages.ts#recordFailure`, `build-stages.ts#recordFixPass` and `comment-stages.ts#recordComments`, the pane's commands that reach the last two (`chain-command-stages.ts#fixPass`, `chain-command-comments.ts`), the stages that list the drafts a pass is handed (`failureStage`, `fixPassStage`, `commentsStage`), the build's own guard on loose records (`build-stages.ts#looseRecords`), and the readers of `UNSURE` (`round-record.ts#HIDING`, `pr-check/skills/code-review/scripts/chain_check.py#HIDING`). Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records and rounds 1 to 4, all at the target. `agentory/parity.json` is not declared.

The range also holds `53dc77c9f`, which closes the *Done when* 1 row of `gaps.md`; `bb470b6fc`, which records round 4; `b4df6894e` and `41d7e7534`, the orchestrator's corrections and closes of round 4's findings 2 and 3; and `f118bbb85`, the close of findings 1 and 4. Each touches the work item's records alone. The range holds no merge of the base.

Carried from earlier rounds as coordinates, and not re-established: where the `paired` group of `apps/desktop/scripts/case-candidates.mjs` stands, and round 4's account of the walk against two CommonMark parsers. Every verdict below was reached at `f118bbb85`.

## Findings

### 1. A pass's record commit now takes every uncommitted path of the work item's directory, the records no pass writes among them

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/stage-commit.ts:78-79`, `apps/desktop/src/daemon/stage-commit.ts:54-56`, `apps/desktop/src/daemon/gate-failure-stages.ts:255`, `apps/desktop/src/daemon/build-stages.ts:514`, `apps/desktop/src/daemon/comment-stages.ts:135`, `apps/desktop/test/gate-failure-stages.test.ts:133-140`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md:11`
evidence: read `apps/desktop/src/daemon/stage-commit.ts:78-80`, `apps/desktop/src/daemon/commit-reads.ts:135-147`, `apps/desktop/src/daemon/build-stages.ts:166-178`, `apps/desktop/src/daemon/build-stages.ts:304-306`, `apps/desktop/src/daemon/stage-records.ts:104-106`, `apps/desktop/role-bundle/agents/crafter.md:16-33`, `apps/desktop/role-bundle/agents/crafter.md:178`; executed the case below against `commitRecords` at the target in `<clone>` with `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts` (`## Probes`); executed `git grep -n -e "the records the pass corrected" -e "corrected and left uncommitted" -e "records a crafter's pass corrected" -e "as it already did for a build" f118bbb85 -- apps docs agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person`
regression: round-4#4
recurs: round-4#4
```

Why it matters: the unit is `stage-commit.ts#commitRecords` with `corrected`, which `2ad682717` added, and its three callers. *Scope* item 5 of `frame/design.md` says the pass's close "is committed into the failure record". `2ad682717` added to that commit every path of the work item's directory that no commit holds. The defect came from the filter: round 4's own paste-ready fix filtered the same way, and neither it nor the fix carried along the guard the build's recorder has.

`commitRecords` takes `uncommittedPaths(worktree)` and keeps each path `inFolder(path, inside)` (`stage-commit.ts:79`). Nothing else filters it. The crafter's definition gives a pass `gaps.md`, `changelog.md`, the lines of a keep file and the lines of the three frame files as its writes (`crafter.md:16-33`). It forbids `routing.md` (`crafter.md:178`). So a pass's uncommitted edit of `routing.md`, `issue.md`, `inspection.md`, `trail/gate.md`, an earlier round's or phase's record, or another failure record is now committed by Owlery. The commit carries the pass's record subject and the session's `IADD-Built-By:` trailer, and no refusal or notice names the path. A person's own uncommitted edit of those files in a pane is taken the same way by the chain command's `fix-pass` and `comments`, which call the same recorders.

Before the fix, such an edit stayed uncommitted. The next crafter stage's prompt listed it as a draft to keep or undo (`failureStage`, `fixPassStage`, `commentsStage`). Owlery's own stages keep worktree-only text out of these records on purpose: the gate's stage builds `trail/gate.md` "on the file as the head holds it, so no line the worktree alone holds is committed with the run" (`stage-records.ts:105`), and the inspection's stage builds `inspection.md` the same way. A pass's commit now puts such lines into the head. The gate's stage then builds every later run on them. The build's recorder refuses a loose change to exactly these records, `routing.md`, `decisions.md`, `issue.md`, the frame's files, `trail/` but its own phase record, and `inspection.md` (`build-stages.ts:166-178`, called at `:305`). The changelog bullet at `changelog.md:11` says the pass commits each such path "as it already did for a build". The build does not commit them; it refuses them.

The case at `gate-failure-stages.test.ts:133-140` holds a path inside the directory taken and one outside left. No case holds a record a pass does not write being left. The case below, run against `commitRecords` at the target, failed: the commit held `routing.md` and `trail/gate.md` beside `gaps.md`. With the snippet below applied, it and the 26 other cases of the three recorders' files passed (`## Probes`).

The fix leaves out of `corrected` the records no pass writes. They stay uncommitted, as before the fix, and the next crafter stage is handed them as drafts. `decisions.md` and `trail/refusals.md` are committed by `commitRecords` beside the files given, as before, and the stage's own record is in `files`, so the filter leaves none of them out. The search above printed the docstrings at `stage-commit.ts:56`, `comment-stages.ts:97` and `gate-failure-stages.ts:127`, the prompts and `crafter.md`, which say "you corrected" and stay true, and the changelog lines 11 and 21. The docstrings of `recordFailure` (`gate-failure-stages.ts:203-205`) and `recordFixPass` (`build-stages.ts:456-457`) say the same in words split across lines. The search is a sample (contract rules 12 and 19). The fix pass owes the docstrings named here and the changelog's bullet.

```ts
// apps/desktop/src/daemon/stage-commit.ts, beside the imports
import { RECORD_FILE, ROUTING_FILE, changedRecord } from "./decision-record";
import { ISSUE_FILE } from "./issue-record";
import { INSPECTION_FILE } from "./inspection-records";

/** Whether a path from the worktree's top is a record of the work item's directory `inside` that no crafter's pass writes (`role-bundle/agents/crafter.md` *Job* and *Never*): `routing.md`, `issue.md`, `inspection.md` and each file of `trail/`. A stage's own record and the records `commitRecords` commits beside the files given are named apart from `corrected`. */
function noPassWrites(path: string, inside: string): boolean {
  const at = (...parts: string[]): string => [inside, ...parts].join("/").split("\\").join("/");
  return [at(ROUTING_FILE), at(ISSUE_FILE), at(INSPECTION_FILE)].includes(path) || inFolder(path, at("trail"));
}

// commitRecords, at :79
const corrected = stage.corrected === true ? (await uncommittedPaths(worktree)).filter((path) => inFolder(path, inside) && !noPassWrites(path, inside)).map((path) => join(worktree, path)) : [];

// commitRecords' docstring, at :55-56
//   `corrected`, each other path of that directory no commit holds but the
//   records no pass writes (`noPassWrites`), the records a crafter's pass
//   corrected and left, together and nothing else
```

```ts
// apps/desktop/test/gate-failure-stages.test.ts:133-140, the case of `commitRecords` alone
it("commits with a pass's record each path of the work item's directory no commit holds, and none outside it and none of the records no pass writes, where the stage gives `corrected` (round 4 of #147)", async () => {
  const { worktree, place } = failed();
  write(worktree, `${DIRECTORY}/gaps.md`, "# Closing memo\n");
  write(worktree, `${DIRECTORY}/routing.md`, "# Routing\n");
  write(worktree, `${DIRECTORY}/trail/gate.md`, "# Broad gate\n");
  write(worktree, "src/outside.ts", "export {};\n");
  await commitRecords(place, [join(worktree, RECORD)], "chore: a record", { corrected: true });
  expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual([`${DIRECTORY}/gaps.md`]);
  // The fixture commits the failure record alone, so both records stand untracked; `status` sorts its lines.
  expect(status(worktree)).toEqual([`?? ${DIRECTORY}/routing.md`, `?? ${DIRECTORY}/trail/gate.md`, "?? src/outside.ts"]);
});
```

```markdown
- **A pass's corrected records are committed with its close.** The pass on a failed check, the fix pass of a round and the pass of a batch of line comments may correct `gaps.md`, `changelog.md` and the frame lines a correction touches, as the crafter's definition asks, and left them uncommitted for Owlery. Owlery committed only the pass's record, so the round after it read those records stale. Owlery now commits each path of the work item's directory that no commit holds with the pass's record, but `routing.md`, `issue.md`, `inspection.md` and the files of `trail/`, which no pass writes and which stay uncommitted for the next crafter stage, and each pass's prompt says so.
```

The docstrings of `recordFailure`, `recordFixPass` and `recordComments` that say "each other path of the work item's directory no commit holds" take the words "but the records no pass writes" after them.

```iadd
verdict: fixed 3c9381775
answer: The finding holds. The fix filters by the set of records the crafter's definition gives a pass to write (`crafter.md` *Job*), not by a list of the records no pass writes. `commitRecords` takes into `corrected` only `gaps.md`, `changelog.md` and the files of `frame/`: the three frame files, and the keep files `frame/keep-<N>.txt` and `frame/keep-<N>-paths.txt`. Every other uncommitted path of the directory stays uncommitted for the next crafter stage, which is handed it as a draft, as before round 4's fix. I did not reuse `build-stages.ts#looseRecords`: it is a build's list of what a build may not touch, and it refuses the frame's files, which a fix pass may correct, so it holds the wrong set for a pass. An allow-set cannot drift as an exception list does: a record a later version adds to the directory stays out until the definition gives it to a pass. The filter is a local predicate in `commitRecords`' body, so it adds no unit. The paths into and out of the unit, each with the case that holds it: the records a pass writes, `gaps.md`, `changelog.md`, `frame/plan.md` and `frame/keep-1.txt`, are committed; `routing.md`, `issue.md`, `inspection.md`, `trail/gate.md`, `trail/rounds/round-1.md`, an unnamed `draft.md` and a path outside the directory are left uncommitted. Both are held by the rewritten case of `commitRecords` alone in `apps/desktop/test/gate-failure-stages.test.ts`, which was red against `2ad682717`'s filter, committing the six it now leaves. Each of the three callers that gives `corrected` commits the `gaps.md` its pass left, held by the cases in `gate-failure-stages.test.ts`, `build-stages.test.ts` and `chain-command-comments.test.ts` from round 4. The record of decisions and `trail/refusals.md` are committed beside the files given, unchanged, as `commitRecords`' docstring states. Mutation of the filter gave 6 of 6 red: `gaps.md` out of the set, `changelog.md` out, `frame/` out, the set widened to the whole directory, the filter removed, and `corrected` inverted. Statements brought along: `commitRecords`' docstring; the docstrings of `recordFailure`, `recordFixPass` and `recordComments`, which named "each other path of the work item's directory no commit holds" and now name the records a pass writes; the `changelog.md` bullet, whose wrong "as it already did for a build" is replaced; and its `### Process changes` row for `crafter.md`. The three prompts and `crafter.md` say Owlery commits "each other record of the work item's directory you corrected and left uncommitted", and they stand. Runs: `pnpm run typecheck` gave exit 0. `TMPDIR=<scratch> node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/chain-command-comments.test.ts test/stage-records.test.ts test/chain-prompts.test.ts test/gate-failure-pass.test.ts test/round-commits.test.ts test/chain-command-stages.test.ts test/comment-stages.test.ts test/chain-gate-failures.test.ts test/chain-build.test.ts` in `apps/desktop` gave exit 0, 11 files, 148 cases.
```

## Confirmations

```iadd
confirms: round-4#1
```
What holds: `record-blocks.ts:566` and `pr-check/lib/fields.py:367-371` now end "so it opens no `iadd` block; write each fence at the start of its line", and the two strings are equal (executed, a `python3 -B` comparison in `<root>`). The docstring at `fields.py:26-30` now says the line opens no block and sends the reader to `lib/blocks.py#walk`, whose docstring names below which such lines the fences are still paired. The close's class search, run again at the target, prints the two sentences, the docstring and `chain/answers.ts:43`, which says only that `blocksOf` does not read such a fence. The case at `record-blocks.test.ts:302-307` pins the whole sentence on both fence lines and the block below, and passed.

```iadd
confirms: round-4#2
```
What holds: `changelog.md:10` now limits the step-over to a stage's answer and says a record of `iadd` blocks holding such a fence is still refused at the fence's lines (read). The change touches the records alone.

```iadd
confirms: round-4#3
```
What holds: the last correction row of `frame/plan.md` *Judgments of the run* opens with "Which frame statement this corrects:", names *Grounding*'s sentence on `pr-check/` and *Operational impact*'s silence, and states the change of `pr-check/lib/blocks.py#walk` and its port, as round 4's text gave it (read).

```iadd
confirms: round-4#4
```
What holds: each of the three passes now commits the records it corrected with its record. `recordFailure`, `recordFixPass` and `recordComments` give `corrected: true` (`gate-failure-stages.ts:255`, `build-stages.ts:514`, `comment-stages.ts:135`), and the class `git grep -n "noChangeOutside(" -- apps/desktop/src/daemon` lists holds no other stage that commits a crafter's pass's record. The pane's `fix-pass` and `comments` reach the same recorders, so the crafter's sentence "the daemon in a chain it runs and the chain command in a pane" holds. A path outside the directory is refused before the commit by `noChangeOutside` in each caller, and the filter in `commitRecords` leaves it out as well. The three prompts and both sentences of `crafter.md` say Owlery commits the records the pass corrected, which the code does. The mutation claims were broken again in the clone: each caller without `corrected` turned its case red, and the filter to the directory taken out turned the case of `63f456296` red (`## Probes`). Finding 1 above is a defect this fix brought in, and not a part of round 4's defect left standing.

What matched: whether the fix diff does what issue #147 asks. *Done when* 1 asks that a failed gate becomes a fix pass's input and a round reads the fix. The fix makes the round after a pass on a failure read the records that pass corrected, which round 4 found stale on the real path. The case at `gate-failure-stages.test.ts:117-131` holds the pass's commit carrying `gaps.md` with the close, and passed (executed, `## Probes`).

What matched: whether what worked before still works. Executed: the seven test files the fix diff touches passed 119 cases at the target. Read: `fields.read` and `record-blocks.ts#read` refuse the same lines as before, since the diff changes the text of `UNSURE` alone and both `HIDING` lists name the constant and not its words. The pass's record commit still takes the record, `decisions.md` and `trail/refusals.md`, and still refuses a change outside the directory. What it now takes beyond the records the pass corrected is finding 1.

What matched: whether the tests protect the fix. The fix diff splits no module and narrows no behaviour a case held. It wires `corrected` into three callers and adds a filter. Each wiring and the filter were broken in the clone, and a case failed for each (`## Probes`).

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's run of a chain, the loop over the steps from a start to a rest and the stage each step runs, and the fix range does not change it. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed "apps/desktop/src/daemon/daemon-chain-run.ts: 884 lines, past the guide of 800, and 858 at the merge base with origin/release/v0.8.0."

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line: the `paired` group of five cases, whose member of this work is `apps/desktop/test/gate-stage.test.ts:78`. The case stands, on the grounds rounds 3 and 4 gave: it is the one case that pins the words of `gate-stage.ts#rejectedNoteSays`, and the group shares a shape and not a fact. The fix range does not change the file, and the command printed no line for the cases the fix range adds or changes.

## Nits

| What differs | Location |
|---|---|
| The fix range changes `recordFixPass` and `recordComments`, two stages older than #147, which *Scope* does not name. The changelog names the change, and no row of *Judgments of the run* records the orchestrator's choice to take round 4's finding 4 into them. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the whole suite, the repository's lint and the typecheck. The suite is `unverified` (contract rule 2). The round ran seven narrow files and no typecheck. The crafter's claims of a typecheck that exited 0 and of 20 narrow files with 385 cases were read as claims and not run again. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Whether the run on the real path at `e9c08e9c6`, which closed the *Done when* 1 row, still stands for the target. The fix range changes what the pass on a failure commits, and no run on the real path shows that commit. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md:13` | the orchestrator |
| Whether a pass's own commits should be refused where they touch a record no pass writes, as `recordBuild` refuses a build's (`build-stages.ts:231`). No pass's recorder reads the paths of the pass's commits. This stood before #147 for the fix pass of a round and the pass of a batch, and is outside the fix diff. | `apps/desktop/src/daemon/build-stages.ts:499-502`, `apps/desktop/src/daemon/gate-failure-stages.ts:231-245` | the orchestrator, for a follow-up issue |
| Round 4's rows on a case that compares the walk with a CommonMark parser, and on the answers' reader reading a block below a construct that never closes. The fix range does not touch them. | `pr-check/lib/blocks.py:79-83`, `apps/desktop/src/daemon/chain/answers.ts:47-56` | the orchestrator |
| `frame/questions.md` Q1 and Q2 stay `open` with their defaults, which the build follows. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/questions.md` | the owner for Q1; the orchestrator for Q2 |

The round leaves finding 1 open for a fix pass, and a verifying round reads that fix. After it, what comes due is the orchestrator's runs on the real path, then its broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/chain-command-comments.test.ts test/chain-prompts.test.ts test/gate-failure-pass.test.ts test/record-blocks.test.ts test/inspection-records.test.ts` in `apps/desktop` of `<clone>` at `f118bbb85` | exit 0: 7 files, 119 cases passed |
| The filter `inFolder(path, inside)` at `stage-commit.ts:79` made always true through the `Edit` tool in `<clone>`, then `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/chain-command-comments.test.ts`, then restored | exit 1: 1 of 27 cases failed, "commits with a pass's record each path of the work item's directory no commit holds, and none outside it, where the stage gives `corrected` (round 4 of #147)" |
| `corrected: true` taken out of the three callers at `gate-failure-stages.ts:255`, `build-stages.ts:514` and `comment-stages.ts:135` through the `Edit` tool in `<clone>`, then the same three files, then restored. Each file runs one caller. | exit 1: 3 of 27 cases failed, one in each file: the `fixed` close's commit in `gate-failure-stages.test.ts`, the fix pass's record in `build-stages.test.ts`, and the batch's record in `chain-command-comments.test.ts` |
| Finding 1's case and snippet written into `<clone>` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/chain-command-comments.test.ts`; the snippet's filter then taken out and `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts`; both restored | With the snippet: exit 0, 27 cases passed. Without it: exit 1, the case failed at its first `expect`, the commit holding `<directory>/routing.md` and `<directory>/trail/gate.md` beside `<directory>/gaps.md` |
| `python3 -B -c` in `<root>` comparing `record-blocks.ts#UNSURE` with `fields.UNSURE`, and calling `fields.read` on a round record with a list item's fenced command above a `target:` block | the two strings are equal; the block at line 6 is read |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; one `paired` line, read under `## Confirmations` |

`<root>` is the branch's worktree. `<clone>` is a `git clone --no-local` of it at `f118bbb85` in the round's scratch folder, with the worktree's `node_modules` folders copied in. Its `git status --porcelain` printed nothing after the breaks were restored. `<directory>` is the test fixture's work item directory.
