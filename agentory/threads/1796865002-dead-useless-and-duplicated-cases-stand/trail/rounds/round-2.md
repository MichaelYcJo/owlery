# Review round 2: 1796865002-dead-useless-and-duplicated-cases-stand

```iadd
target: f043a8d6, fixes 33f37406..f043a8d6
```

This is a verifying round. It opened `trail/rounds/round-1.md` first, then issue #1156 through `gh issue view`, with its one comment, and `routing.md`. It then read the fix diff from `33f37406` to `f043a8d6` and the code that diff calls. Only after stage 1 did it read the correction rows of `frame/plan.md` *Judgments of the run*, then the frame, the questions, the closing memo, the changelog and the phase records. The range holds no merge of the base. Every run was made in a clone under the round's scratch folder at `f043a8d6`, with the worktree's two dependency folders copied in. No `agentory/parity.json` is declared, so no comparison with an original was owed.

Carried from round 1 and not established again: round 1's mutants of `test/launch.ts#judged` for the removal from `launch-measurement.test.ts`, its two broken pairs of `gate-outcome.test.ts` and `memory-measurement.test.ts`, its run that showed `buffer.test.ts:140` and its two neighbours each survive one of the two mutants of finding 1, and its check of each line at `308bead5` against the phase records. The fix diff touches none of them. Re-derived this round: each close, the lister's output over the tree at `f043a8d6`, and `--new` at `f043a8d6`.

## Findings

### 1. No case fails when the copy count of `--new` is keyed on a case's title alone, which prints a case that stood as new

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/scripts/case-candidates.mjs:327-334`, `apps/desktop/test/case-candidates.test.ts:323-329`
evidence: executed `agentic mutate scripts/case-candidates.mjs` in `apps/desktop` with the pair `const copy = copies.get(kind) ?? 0; copies.set(kind, copy + 1);` read as `const copy = copies.get(text) ?? 0; copies.set(text, copy + 1);`, against `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts` (SURVIVED) and against `node test_tmp_probe.mjs key` in the round's scratch folder (red); read `apps/desktop/scripts/case-candidates.mjs:327-334`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the unit is the copy count in `sitesOf`, which the fix of round 1's finding 3 added. The correction row of `frame/plan.md` *Judgments of the run* on A4 states that a case's identity "takes its place among the cases of the same file, title and text". The fix counts by the whole kind, file, function, title and call text, so the code keeps the row. No case holds the part of the row that says "and text". Before the fix, an identity had no count, so a case added beside another case could never change that case's identity. The count added that risk, and the fix pass did not list this as an item the replaced identity handled. Its two mutants, `identity: kind` and `copies.set(kind, 0)`, break the count itself and not the key.

A mutant that keys the count on the title alone survives both test files. The probe shows that the mutant changes what `--new` prints. At the merge base, a file holds `it.skip("t", ...)` with `expect(1)`. Now it also holds `it("t", ...)` with `expect(2)` above that case. The code as it stands prints the two `paired` lines of the two cases. Under the mutant it also prints `gated` for the skipped case at `:4`, which stood at the merge base. So the next edit that simplifies the key prints old cases as new, and no case stops it. The row asks for the count among cases of the same text, and the fix built it; the defect is the missing case, which the fix pass owed under `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*.

The fix adds one expectation to the case at `case-candidates.test.ts:323`, as its last line:

```ts
    const other = text('import { it } from "vitest";', 'import "../src/run";', 'it("the same", () => { expect(2).toBe(2); });', 'it.skip("the same", () => { expect(1).toBe(1); });');
    const skipped = text('import { it } from "vitest";', 'import "../src/run";', 'it.skip("the same", () => { expect(1).toBe(1); });');
    expect(newCandidates({ [file]: other }, { [file]: skipped }).lines).toEqual([`paired\tbodies\t12 tokens\t${file}:3\tthe same\t${file}:4\tthe same`, `paired\ttitles\tequal\t${file}:3\tthe same\t${file}:4\tthe same`]);
```

The expectation is shown red against the mutant above. The case's title gains "and not a case of the same title and another text that stood below where the change adds".

```iadd
verdict: fixed 2037b93
answer: Added the round's expectation to the case "prints a case copied within its file ...", with its title gaining the clause on a case of the same title and another text, so a skipped case the merge base held is not printed as new where the change adds a case of the same title above it; `agentic mutate` with the count keyed on `text` in place of `kind` was red on it (the first run of that mutant stood SURVIVED against the earlier cases, and the round's own run is the same mutant). The class of the unit, the identity's key, is held by one case per part: the file and the function by the `gated` and `paired` lines of the case at `case-candidates.test.ts:285`, the title by the same case, the text by this expectation, and the count by the pair of copies and by the earlier mutants `identity: kind` and `copies.set(kind, 0)`; the rule of the key is "file, function, title, call text or gate text, and the place among those".
```

### 2. `--new` names a cause the failure did not have where the ref names a tree, and where a file of the merge base cannot be read

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/case-candidates.mjs:636-651`, `apps/desktop/scripts/case-candidates.mjs:52-55`, `apps/desktop/test/case-candidates-new.test.ts:106-122`
evidence: executed `node test_tmp_probe.mjs` in the round's scratch folder, case P2: in a clone made with `--filter=blob:none` whose remote is gone, `main(<root>/partial, ..., "base")` returned 1 with `HEAD and base share no merge base in <root>/partial, so no candidate is listed: Command failed: git -C <root>/partial show 7e5e470e...:apps/desktop/test/x.test.ts` and git's `fatal: could not fetch`; executed `git rev-parse --verify --quiet 'HEAD^{tree}'` in the clone, which printed a tree's name and exited 0; executed `git grep -n -F 'is not known to git' f043a8d6` and `git grep -n -F 'share no merge base' f043a8d6`; read `apps/desktop/test/case-candidates-new.test.ts:118-119`
reopens: round-1#4
recurs: round-1#4
```

Why it matters: the close does not hold for the class round 1 named. Round 1's grounds were that every failure inside one `try` got one sentence, so the message could name the wrong cause. The fix split the `try` in two, and each half still reports a failure it did not check for.

- **A ref that names a tree.** `HEAD^{tree}` is a name git knows: `git rev-parse --verify HEAD^{tree}` exits 0. The check `rev-parse --verify --quiet <base>^{commit}` fails because the object is no commit. The message then says "The ref HEAD^{tree} is not known to git". The case at `case-candidates-new.test.ts:119` pins that sentence. The correction row on A4 gives a separate error to a ref git knows that shares no merge base with `HEAD`, so the row does not support the sentence either.
- **A file of the merge base that cannot be read.** The second `try` holds both `git merge-base` and `committedTexts`. Where the merge base is found and a `git show` of one of its files fails, the message says `HEAD` and the ref "share no merge base". The text git appends then names the merge base's commit, so the message contradicts itself. The probe reached this with a partial clone whose remote was gone. A missing or corrupt object reaches it too.

Round 1's own fenced fix put `committedTexts` inside the second `try`, so the round's snippet led to the second instance. The fix tells the three steps apart, and each sentence names what failed:

```js
    let commit;
    try {
      git("rev-parse", "--verify", "--quiet", `${base}^{commit}`);
    } catch (error) {
      err(`The ref ${base} names no commit git knows in ${top}, so no candidate is listed: ${/** @type {Error} */ (error).message.trim()}\n`);
      return 1;
    }
    try {
      commit = git("merge-base", "HEAD", base);
    } catch (error) {
      err(`HEAD and ${base} share no merge base in ${top}, so no candidate is listed: ${/** @type {Error} */ (error).message.trim()}\n`);
      return 1;
    }
    try {
      before = committedTexts(top, commit);
    } catch (error) {
      err(`The files of ${commit}, the merge base of HEAD and ${base}, could not be read in ${top}, so no candidate is listed: ${/** @type {Error} */ (error).message.trim()}\n`);
      return 1;
    }
```

The searches above list the statements of the two sentences. They are a sample, since a statement in other words escapes them. The fix pass also owes these:

- the header comment at `case-candidates.mjs:52-55` and the docstring of `main`, which gain the third failure;
- the three expectations of "The ref ... is not known to git in " at `case-candidates-new.test.ts:109`, `:119` and `:121`, which read "names no commit git knows in ";
- the same case gains a third failure. It commits once, removes the loose object of the blob of `apps/desktop/test/a.test.ts` at the base (its path from `git rev-parse base:apps/desktop/test/a.test.ts`), and expects the third sentence. That fixture is not run by this round, so the fix pass shows it red before it plants it.

`trail/phases/phase-4.md:13` and `round-1.md` state the old sentence too. No later step acts on them, so the fix does not owe them.

```iadd
verdict: fixed 9b0b5ab
answer: `main` now reads four steps, each with a sentence naming the ref in `<top>` and git's message: `The ref <base> is not known to git` (`rev-parse --verify --quiet <base>`), `The ref <base> names no commit` (`<base>^{commit}`), `HEAD and <base> share no merge base` (`merge-base`), and `The files of <commit>, the merge base of HEAD and <base>, could not be read` (`committedTexts`, in a `try` of its own); the header comment, the docstring of `main` and `changelog.md` name them. Cases of `case-candidates-new.test.ts` pin each: the unknown ref and the folder that is no repository, `HEAD^{tree}` as the ref that names no commit, an orphan branch for no merge base with git's `merge-base HEAD other` in the message, and the loose object of the blob of `a.test.ts` removed for the failed read, with the merge base's commit and git's `fatal` in the sentence. `agentic mutate` over six mutants was red on four, the first-step check read as the commit check, the sentence of the second step read as the first, the sentence of the fourth read as the third, and the count keyed on the title; two stood SURVIVED, `committedTexts(top, git("merge-base", ...))` in place of the variable, which is equivalent since it reads the same commit, and the third step's error cut to an empty message, which the orphan case now pins with git's words and was then red. Narrow runs after the last commit in `apps/desktop`: `test/case-candidates.test.ts` and `test/case-candidates-new.test.ts` passed 22, `OWLERY_TEST_SLOW=1` over the second passed 3, `pnpm run typecheck` exited 0; `node scripts/documents-check.mjs` exited 0 from the top. Read at the pass's HEAD, the statements of the old sentence: `git grep -n -F 'is not known to git'` prints the first step's sentence and its cases and `trail/phases/phase-4.md:13` and `round-1.md`, which a later step acts on in no way and a phase record states at its own commit, so they stand; `git grep -n -F 'share no merge base'` prints the third step's sentence, its case and the changelog, all current; a sample of two phrases, and the part it did not reach is a statement in other words.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/test/buffer.test.ts` at `f043a8d6` is the file the merge base `2727120a` holds (`git diff --stat 2727120a f043a8d6 -- apps/desktop/test/buffer.test.ts` printed nothing). Round 1's two mutants of `src/daemon/buffer.ts`, run again against the restored case alone, were both red (executed, `## Probes`). The records the finding listed now state one removal: `trail/phases/phase-3.md` reads the row of `buffer.test.ts:182` as `not taken` with the two mutants, `changelog.md` names one removed case in `launch-measurement.test.ts`, and Q3's count is two (read).

```iadd
confirms: round-1#2
```
What holds: `unreached` is a fixed point over every file read (`case-candidates.mjs:483-496`). The case at `case-candidates.test.ts:141` holds a cycle entered from either side. Two mutants of the fix were red against the lister's two test files: the loop's `grew = true` removed, and `out.has(target)` read as `false` (executed). A probe of a three-file cycle that reaches out at its last member, with a test file on each member, printed no `unreached file` line (executed). The five kinds of input the replaced walk handled each stand under a case: the cases at `case-candidates.test.ts:123` and `:141` (read).

```iadd
confirms: round-1#3
```
What holds: a second copy within a file prints under `--new`, and a file that holds the same copies at the merge base prints nothing. The case at `case-candidates.test.ts:323` holds both. Its two mutants are red in the fix pass's run, and the key of the count is finding 1 (read; executed for the case's pass).

What matched: the fix does what the issue asks of the parts it touches. The issue takes a case as a `duplicate` only where another case fails under every mutant the case fails under, and the restoration leaves no removal that misses that test. The issue's second *Done when* item holds at `f043a8d6`. `node apps/desktop/scripts/case-candidates.mjs` exited 0 and printed 278 lines. That output differs from the same lister's output over the tree at `33f37406` in two lines. The group of `bodies` of 15 tokens names `buffer.test.ts:182` again, as the bullet of `trail/phases/phase-3.md` on that group states. The `titles` pair `13/18` of `case-candidates.test.ts` with `limits.test.ts:450` names the first case at `:393`, after the fix pass's new cases moved it; the row at `trail/phases/phase-3.md:238` names it by its title (executed, read).

What matched: what worked before still works. `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts test/buffer.test.ts`, run in `apps/desktop` of the clone, passed 48 cases in 3 files. The whole listing does not depend on the identity or on the walk's order, since the two lines above are the only lines that differ, and both come from changes of the test files. The fix diff changes no file under `apps/desktop/src` (executed).

What matched: the tests protect the fix, except for finding 1. Five mutants of the fix's units were run against the two test files of the lister, and four were red: the walk's `out.has(target)` read as `false`, its `grew = true` removed, the `^{commit}` taken off, and the check of the commit removed. The fifth is finding 1 (executed, `## Probes`).

What matched: the fix diff splits no module and removes, moves or narrows no case. It puts one case back and adds three, so it touches no seam that a break would test (read: `git diff 33f37406 f043a8d6 -- apps/`).

What matched: the fix diff puts all of the lister's new logic in `apps/desktop/scripts/case-candidates.mjs`, the module *Scope* item 1 gives it (read).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1`, run from the top of the clone, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.1." and exited 0, so it named no file to judge (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.6.1`, run from the top of the clone, exited 0 and printed one line. That line pairs by `titles` `13/18` the case at `apps/desktop/test/case-candidates.test.ts:393` with the case at `apps/desktop/test/limits.test.ts:450`. The case stands. The first holds the exit code and the message of this lister over a file that does not parse. The second holds those of `apps/desktop/scripts/limits.mjs`, which also prints the places of the other files. A mutant of one script cannot reach the other's case (executed, read).

What matched: each new test of the fix diff holds a fact its group does not already hold. The helper-cycle case at `case-candidates.test.ts:141` holds a cycle that reaches out, where the case at `:123` holds one that does not. The copy case at `:323` and the export case after it hold the two statements of the correction row on A4. The orphan and tree expectations stand in the case of the unknown ref, `case-candidates-new.test.ts:106` (read).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. The suite is `unverified` at `f043a8d6`. The round ran three test files, and the fix pass names the same three, with a slowed run of `case-candidates-new.test.ts`. | `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/gaps.md` *Not verified* | the orchestrator, after the rounds settle |
| The `not taken` rows of phases 2 and 3 that no round broke again. Round 1 broke the two removals and two `paired` pairs, and this round, held to the fix diff, broke none of the rows. | `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/trail/phases/phase-2.md`, `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/trail/phases/phase-3.md` | the inspector, by A5 and A7 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts test/buffer.test.ts`, in `apps/desktop` of the clone at `f043a8d6` | exit 0, 3 files, 48 cases passed |
| `agentic mutate scripts/case-candidates.mjs` in `apps/desktop`, five pairs: the copy count keyed on `text`, `out.has(target)` read as `false`, `grew = true;` removed, `${base}^{commit}` read as `base`, and the line of `rev-parse` removed; against `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts` | baseline passed; the first SURVIVED, the other four red; `git status --porcelain` printed nothing after |
| `agentic mutate scripts/case-candidates.mjs` with the first pair above, against `node test_tmp_probe.mjs key` in the round's scratch folder | red: the probe printed `gated` for `k.test.ts:4`, the case that stood at the merge base |
| `agentic mutate src/daemon/buffer.ts` in `apps/desktop`, round 1's two pairs of finding 1, against `node scripts/test-in-electron.mjs test/buffer.test.ts -t 'keeps a mode that was only reset'` | baseline passed; both red |
| `node test_tmp_probe.mjs` in the round's scratch folder, importing the clone's lister: P1 a case of the same title and another text added above a skipped case that stood, under `newCandidates`; P3 a three-file helper cycle reaching out at its last member; P2 `main` over a clone made with `--filter=blob:none` whose remote is gone, with a branch at the first commit as the base | P1 printed the two `paired` lines and no `gated` line; P3 printed no `unreached file` line; P2 returned 1 with "HEAD and base share no merge base", followed by git's failed `show` of the merge base's file |
| `node apps/desktop/scripts/case-candidates.mjs`, then the same with `--new origin/release/v0.6.1`, from the clone's top | exit 0 and 278 lines; then exit 0 and 1 line, the `titles` pair above |
| `candidates(committedTexts(<clone>, "33f37406"))` through `test_tmp_old.mjs` in the round's scratch folder, and `diff` against the output at `f043a8d6` | two lines differ, the group of 15 tokens and the pair at `:367` now `:393` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1`, from the clone's top | exit 0, no file named |
| `pnpm run typecheck` in `apps/desktop` of the clone | exit 0. Contract rule 2 keeps the typecheck for the broad gate, and the round ran it without that being asked; it is no result of the broad gate |
