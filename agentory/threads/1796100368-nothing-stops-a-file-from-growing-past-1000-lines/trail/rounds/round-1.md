# Review round 1: 1796100368-nothing-stops-a-file-from-growing-past-1000-lines

```iadd
target: 4713bf27 against release/v0.3.1
```

The round reviewed the work's own diff, `git diff origin/release/v0.3.1...HEAD`, whose merge base is `bd95f442`. It is the first round, so no fact was carried from an earlier one. It held the build to the part of #532 under *Keeping it so* and its *Done when*, to S1 to S20 and H1 to H4 of `frame/design.md`, and read the records a later step acts on at `4713bf27`.

The notice the work's `CLAUDE.md` asks a round to read: from the worktree's top at `4713bf27`, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.1` printed that no file under the two folders grew past the guide, and exited 0. With no argument it named six files past 800 lines, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/test/chain-judgments.test.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/role-session.test.ts`. The diff touches none of them, so this work grew none, and no line of why is owed for any of them.

## Findings

### 1. The broad gate ends at 1 with a stack trace where the notice cannot read a file under the folders, so the notice changes the gate's exit code

```iadd
severity: should
location: `scripts/file-sizes-notice.mjs:47`, `scripts/file-sizes-notice.mjs:16`, `scripts/file-sizes-notice.mjs:97`, `scripts/gate.mjs:34`, `scripts/gate.mjs:191`, `scripts/gate.mjs:213`, `apps/desktop/test/repository-gate.test.ts:290`
evidence: executed `node test_tmp_bound.mjs <clone>` (`## Probes`), whose step 5 ran `node scripts/gate.mjs` in a clone at `4713bf27` with `apps/desktop/src/daemon/record-blocks.ts` at mode 000 and a stand-in `pnpm`; executed `git grep -n -E 'call of git|calls of the notice|notice fails|notice failed' -- scripts apps/desktop/test/repository-gate.test.ts apps/desktop/test/file-sizes-notice.test.ts`; read `scripts/gate.mjs:197-216`, `scripts/file-sizes-notice.mjs:47-65`, `frame/design.md` S13 and the second `change` of `docs/testing.md` in `## Rule changes`
```

Why it matters: S13 promises that the gate's exit code is what it was without the notice. The second `change` of `docs/testing.md` in `frame/design.md` *Rule changes*, which the settle writes into the policy, says it more widely: "The notice changes no exit code of the gate: where no such branch stands or the notice fails, the gate says so in one line and goes on." The gate's opening comment at `scripts/gate.mjs:8-10` says the same.

The code keeps that promise only for a failed call of git. `treeCounts` at `scripts/file-sizes-notice.mjs:47` rethrows every error of `readdirSync` but `ENOENT`, and lets every error of `readFileSync` through. `notice()` at `scripts/gate.mjs:213` catches `NoticeFailure` alone and rethrows the rest. So a file under the folders that the gate cannot read ends the gate with Node's uncaught error. Two causes are a file of mode 000, and a file that another session removes between the walk's `readdirSync` and its `readFileSync`. Phases 1 and 3 of this work item were built in one worktree at once, so the second case can happen in this repository.

The probe showed the change. With every file readable, the gate in the clone printed the notice's line, decided `suite` and exited 0 through the stand-in `pnpm`. With `record-blocks.ts` at mode 000, it printed the documents' leg and then `node:fs:624 ... readFileUtf8` on the error output, and exited 1 before it decided anything. Before this work the gate read no file under the folders, so on a change of documents alone it exited 0 for that same tree.

The fix makes a failed read of the tree a `NoticeFailure` that names the path. The command then ends at 1 with one line, as S12 has it end for a failed call of git. The gate says so in one line and goes on. The size case still fails, since `treeCounts` still throws. The replaced lines handle three inputs: a folder that does not stand is skipped, and the fix keeps that; any other error of the folder's read throws, and still throws, now as a `NoticeFailure`; an error of a file's read throws, and still throws, now as a `NoticeFailure`.

The search above printed four comments that state the failures as calls of git alone: `scripts/file-sizes-notice.mjs:17` and `:98`, and `scripts/gate.mjs:36` and `:194`. The snippet covers each of them. Contract rules 12 and 19 make that search a sample, since a statement in other words escapes it. The opening comment at `scripts/gate.mjs:9`, the `to` of `frame/design.md` *Rule changes* and `changelog.md:8` already say "the notice fails", and they hold once the fix lands. S13 at `frame/design.md` names a failed call of git and is not contradicted.

```js
// scripts/file-sizes-notice.mjs, in place of treeCounts (lines 38-65).
/**
 * Each file under a folder of `FOLDERS` in the working tree at `top`, by its
 * path from `top` with `/` between its parts, with its line count. It reads the
 * file system and no git, so a file nobody has committed is counted too. A
 * folder that does not stand holds no file. A folder or a file it cannot read
 * is a `NoticeFailure` that names it.
 *
 * @param {string} top
 * @returns {Record<string, number>}
 */
export function treeCounts(top) {
  /** @type {Record<string, number>} */
  const counts = {};
  for (const folder of FOLDERS) {
    let entries;
    try {
      entries = readdirSync(join(top, folder), { recursive: true, withFileTypes: true });
    } catch (error) {
      if (/** @type {NodeJS.ErrnoException} */ (error).code === "ENOENT") continue;
      throw new NoticeFailure(`${folder} could not be read: ${/** @type {Error} */ (error).message}`);
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const file = join(entry.parentPath, entry.name);
      const path = relative(top, file).split(sep).join("/");
      let text;
      try {
        text = readFileSync(file, "utf8");
      } catch (error) {
        throw new NoticeFailure(`${path} could not be read: ${/** @type {Error} */ (error).message}`);
      }
      counts[path] = lineCount(text);
    }
  }
  return counts;
}
```

```js
// scripts/file-sizes-notice.mjs, lines 16-18 of the opening comment:
// annotation of that file. Either form exits 0 whatever it names. A ref that
// names no commit, any other call of git that fails, and a file under the
// folders it cannot read end it at 1 with one line on the error output that
// names the call or the file.
//
// scripts/file-sizes-notice.mjs, lines 97-98 of grewNotice's docstring:
 * it names, or null for the line that names none. It throws a `NoticeFailure`
 * where `ref` names no commit, a call of git fails, or a file under the
 * folders cannot be read.
//
// scripts/gate.mjs, lines 36-37 of the opening comment:
// answer no, and for the calls of the notice and its reads of the tree, which
// it names in one line and goes past (apps/desktop/test/repository-gate.test.ts).
//
// scripts/gate.mjs, lines 193-195 of notice()'s docstring:
 * base stands, the base could not be read, or the notice failed. It throws
 * nothing a call of git or a read of the tree makes, so the gate's exit code
 * is what it would be without it.
```

```ts
// apps/desktop/test/repository-gate.test.ts, a case in the describe "the notice of the files past the guide";
// `chmodSync` joins the import from "node:fs". Precondition: mode 000 stops a read only for a user
// who is not root, as the runner of `check` and a person's session are.
it("says in one line that the notice failed where a file under the folders cannot be read, and exits with the suite's code (S13 of #532)", async () => {
  const copy = await repository.copy(cleanups);
  write(copy.repo, "apps/desktop/src/locked.ts", "export {};\n");
  const locked = join(copy.repo, "apps/desktop/src/locked.ts");
  chmodSync(locked, 0o000);
  cleanups.push(() => chmodSync(locked, 0o644));
  const ran = gate(copy, [], { PNPM_EXIT: "3" });
  expect([ran.status, ran.pnpm]).toEqual([3, ["-r run check"]]);
  expect(ran.stdout.startsWith(`${LEG}The notice of the files past the guide against ${RELEASE} failed: apps/desktop/src/locked.ts could not be read: EACCES`), ran.stdout).toBe(true);
});
```

```iadd
verdict: fixed c428065e
location: `apps/desktop/test/file-sizes-notice.test.ts:168`, `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/changelog.md:7`
answer: The fix pass read the paste-ready fix against H2, S12 and S13 of `frame/design.md` and applied it: `treeCounts` in `scripts/file-sizes-notice.mjs` turns an error of the folder's read other than `ENOENT`, and any error of a file's read, into a `NoticeFailure` that names the folder or the file's path from the top, so the command ends at 1 with that one line and the gate's `notice()` says so in one line and goes on. The change is to the body of `treeCounts` and adds no unit, since `NoticeFailure` stood. The four comments take the snippet's words, widened to "a folder or a file" in the notice's opening comment and in `grewNotice`'s docstring, because the folder's read throws the same failure. The fix went to two paths the finding's `location:` does not name. `changelog.md:7` said the command exits 1 only where a call of git fails, and now names the folder and the file too. `apps/desktop/test/file-sizes-notice.test.ts` holds a new case, "says in one line which file or folder under the folders it could not read and exits 1, with no argument and with --grew (S12 of #532)", which pins the command's own line for a file of mode 000 with no argument and with `--grew`, and for a folder of mode 000; the gate's case alone reaches neither the no-argument form nor the folder's guard. The gate's case stands in `apps/desktop/test/repository-gate.test.ts` under "the notice of the files past the guide" as "says in one line that the notice failed where a file under the folders cannot be read, naming the file, and exits with the suite's code (S13 of #532)". It is the snippet's case, made to pin the documents' leg line, the notice's line up to Node's own message, the suite's line, an empty error output, exit 3 and the one call of the stand-in `pnpm`. Seen red (executed): at the code before the fix, `node scripts/test-in-electron.mjs test/repository-gate.test.ts test/file-sizes-notice.test.ts -t "cannot be read|could not read"` in `apps/desktop` failed both cases. The gate's case failed at the notice's line, which was empty because the gate stopped after the documents' leg. The command's case failed at its error output, which held Node's uncaught stack and not the one line. With the fix both passed. The folder's half was seen red on its own guard: with only that line put back to `throw error`, the case failed at `file-sizes-notice.test.ts:184`, the folder's assertion, and the gate's case passed. Mutation (executed, after the commit): `agentic mutate scripts/file-sizes-notice.mjs` with two mutants, each guard's `throw new NoticeFailure(...)` put back to `throw error;`, against the same two cases, gave 2 red, 0 SURVIVED. The fix adds a guard and replaces no mechanism. Of the three inputs the round listed, the skip of a folder that does not stand is kept and held by every case of `repository-gate.test.ts`, whose built repository holds no `apps/desktop/test`, and the other two are the two guards above. The size case after the fix: `treeCounts` throws the `NoticeFailure` naming the path, so the case "holds no file past the limit under the folders..." of `apps/desktop/test/file-sizes.test.ts` fails with that error and the suite fails. A probe on the worktree's real tree, with `apps/desktop/src/daemon/record-blocks.ts` at mode 000, showed that case red, and its eight other cases green (executed). So S1 to S6 still hold. S1, S3, S4, S5 and S6 rest on the pure functions `refusals` and `lineCount`, which the fix leaves as they were. S2's case on the tree fails on a file it cannot count and lets no such file through. The same probe showed it red with `record-blocks.ts` lengthened past the limit, and green once the file's bytes and mode were restored (executed). The round's search, `git grep -n -E 'call of git|calls of the notice|notice fails|notice failed' -- scripts apps/desktop/test/repository-gate.test.ts apps/desktop/test/file-sizes-notice.test.ts`, run again at `c428065e`, prints ten lines. Each still stands. `file-sizes-notice.test.ts:160` and `repository-gate.test.ts:290` are titles of cases on a failed call of git alone. `repository-gate.test.ts:326` is the new case. `scripts/file-sizes-notice.mjs:17` and `:107`, and `scripts/gate.mjs:36` and `:193-194`, now name the read of the tree. `scripts/gate.mjs:9` says "the notice fails", which holds. `scripts/gate.mjs:34` is the gate's own calls of git. The narrow set (executed): from the top, `node apps/desktop/scripts/tests-reading.mjs` over the five changed paths printed `apps/desktop/test/file-sizes-notice.test.ts`, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/repository-gate.test.ts`, of the layers `process`, `logic` and `process`. In `apps/desktop`, `node scripts/test-in-electron.mjs test/file-sizes-notice.test.ts test/file-sizes.test.ts test/repository-gate.test.ts` passed 3 files and 36 cases, exit 0. The runs on the real path of phase 2's cell were taken at `c428065e`, and each exited 0 (executed). `node scripts/file-sizes-notice.mjs` named six files, `daemon.ts` at 834 and `chain-run.ts` at 955, as `wc -l` counts them. `--grew origin/release/v0.3.1` printed the line of S11. `--grew v0.2.0` named five files, `chain-run.ts` among them at 684 at the merge base, as `git show <merge base>:apps/desktop/test/chain-run.ts | wc -l` counts it. S13 on the real path and S14 stay with the orchestrator, in their open rows of `gaps.md` `## Not verified`.
```

### 2. `routing.md` says the bound's pull request is the one part that does not carry `Part of #532`, and its `pr.md` carries it

```iadd
severity: should
location: `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/routing.md:31`, `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/pr.md:1`
evidence: read `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/routing.md:30-31`, `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/pr.md:1`
```

Why it matters: `routing.md:30` says the bound "finishes #532", and `routing.md:31` says "Each part but the bound carries `Part of #532` in its `pr.md`." The sentence tells its reader that the bound's pull request is the one that closes the issue. `pr.md:1`, which `agentic pr-body` composes into the body, reads `Part of #532`. Two readers act on the routing sentence. The inspector holds `pr.md` against the records and would raise the difference after the gate, which costs another pass. The session that closes #532 after the release would expect the bound's pull request to have closed it, and leave the issue open. The orchestrator's spawn prompt for this round states that the pull request says `Part of #532`, so the fix below changes the routing sentence. If the orchestrator meant the bound to close the issue, `pr.md:1` changes in its place.

```markdown
Each part carries `Part of #532` in its `pr.md`, the bound among them.
```

```iadd
verdict: fixed 9a72f7e9
location: `agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines/frame/plan.md:118`
answer: The orchestrator took the finding's other branch in `9a72f7e9`: `pr.md:1` now reads `Closes #532`, and the row of `frame/plan.md` *Judgments of the run* at line 118, which the finding's `location:` does not name, records that this pull request closes #532, with its grounds. The fix pass read that commit against the routing at HEAD (read). `routing.md:30` says the bound "finishes #532", and `routing.md:31` says "Each part but the bound carries `Part of #532` in its `pr.md`". Both now agree with `pr.md:1`, so the routing sentence stands unchanged, and the paste-ready sentence above was not applied. The account of the fix pass's read of the range, at HEAD `c428065e`: it ran `agentic range agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines --from 4713bf27 --out <scratch>/fix-1/range.txt`, which printed `agentic range: 4713bf273a25afa61de54520ae9f3b52032a1198..c428065e5d897b7b11acf855dbb2ead253db597c`, `wrote: <scratch>/fix-1/range.txt, 960 lines` and `bound: 40 lines, printed hunks cut at it: 1`, and the file was read to its last line. No correction followed `c428065e`, so no later hunk was printed. The sample: `git grep -n -E 'call of git|calls of the notice|notice fails|notice failed|1 where a call|cannot be read|could not be read|cannot read' -- scripts apps/desktop/test/repository-gate.test.ts apps/desktop/test/file-sizes-notice.test.ts apps/desktop/test/file-sizes.test.ts .github CLAUDE.md agentory/threads/1796100368-nothing-stops-a-file-from-growing-past-1000-lines docs`, with the round's search, whose places finding 1's close names. The read leaves these statements standing. `frame/design.md` S12, at line 93, and S13, at line 94, name a failed call of git as the notice's failure. H2 says the command exits 1 "as S12 states". HEAD keeps each of them, and none names the read of the tree that now fails the same way. They are frame lines the crafter does not write, so the hand-back names them for the orchestrator. The `to` of the second `change` of `docs/testing.md` in `frame/design.md` *Rule changes* and `changelog.md:8` say "the notice fails", which holds. The hits under `docs/` are about the daemon's own reads and not about the notice. The phase records under `trail/phases/` print no hit. The sample reaches only these words, so a statement of the notice's failures in other words, in those paths or elsewhere in the tree, stands unread.
```

## Confirmations

What matched: the size case reads the real tree. `apps/desktop/test/file-sizes.test.ts:89-93` hands `refusals` the counts of `treeCounts(TOP)` with the default `EXCEPTIONS` and `LIMIT`. It first checks that each folder held a counted file and that its own count is right, so a walk that read nothing fails there. The probe's steps 1 to 3 ran the same calls on a clone at `4713bf27`. The tree gave no refusal. A new file of 1,001 lines under `apps/desktop/src` was refused by its path and count. `index.html` shortened to 1,000 lines was refused as a stale line of the list. The restored tree again gave no refusal (executed).

What matched: `index.html`'s exception is honest. At `4713bf27` the file holds 1,385 lines: its `<style>` element at lines 9 to 759, markup, and one `<script src="./renderer.js">` at line 1383. It holds no inline script and no `on*=` attribute, and its policy at line 5 allows scripts from `'self'` alone (executed `grep -n -i -E '<script|on[a-z]+=|javascript:'`). The reason's citation holds: `docs/design.md:57` names the page's `:root`, and `apps/desktop/test/themes.test.ts:23` reads the page (read).

What matched: H1 and H2 hold word for word at `scripts/file-sizes.mjs` and `scripts/file-sizes-notice.mjs`. H1 exports `GUIDE` 800, `LIMIT` 1000, `FOLDERS`, `EXCEPTIONS`, `lineCount`, `refusals`, `pastGuide` and `grown`, and it imports nothing. The notice imports Node's modules and H1 alone, exports `grewNotice` and `treeCounts`, and `scripts/gate.mjs` calls `grewNotice` and starts no process for it. A search over `scripts`, `apps/desktop/scripts`, `.github` and the new test files found no other statement of 800, 1000 or a folder in a script (executed `git grep -n -E '"apps/desktop/(src|test)"|\b(800|1000|1_000)\b'`). The one hit is the fixture path `SRC` at `apps/desktop/test/file-sizes-notice.test.ts:39`, where a temporary repository is built. It is a case's fixture and states no bound, so this round opens no finding on it.

What matched: the `--grew` judgment reads the working tree against the merge base of the ref and HEAD, and counts zero for a path that the merge base does not hold (`scripts/file-sizes-notice.mjs:104-119`, `scripts/file-sizes.mjs:105-109`). On GitHub's `pull_request` checkout, HEAD is the merge commit, so the merge base is the base's tip and the notice reads the pull request's own change. Under `GITHUB_ACTIONS=true` each named line is printed and then printed again as `::notice file=<path>::<line>`, with `%`, CR, LF, `:` and `,` escaped as the runner reads them. The line that names no file is not annotated (`apps/desktop/test/file-sizes-notice.test.ts:143-156`; executed with `GITHUB_ACTIONS=true` on the worktree, which printed the one line and no annotation).

What matched: `--decide` prints no notice. `notice()` is called only in the branch with no argument (`scripts/gate.mjs:229`), and the case at `apps/desktop/test/repository-gate.test.ts:312` holds it. Against how the gate ran before, the one change of order is the read of `nearestBase()` for the notice ahead of `newestRun()`. A `Refusal` there is caught, and the gate's own read of the base still refuses as before, which the case at `apps/desktop/test/repository-gate.test.ts:290` holds for a HEAD with no commit. A failed call of git ends in one line and the gate goes on. Finding 1 is the one other failure.

What matched: the step of `check.yml` can fail the job `changes` only where the command exits non-zero: on a failed call of git, a bad argument, or a throw (`.github/workflows/check.yml:57-63`). The checkout takes the whole history and the base exists as `origin/$BASE`, as the step `decide` before it already relies on. The workflow triggers on `pull_request` alone, so `github.base_ref` is never empty there.

What matched: `CLAUDE.md` keeps *Scope* item 8. A line under *Where the other rules stand* links `docs/architecture.md` *Overall layout* and names `scripts/file-sizes.mjs`. The new `## Review` has each proofer's spawn prompt name `node scripts/file-sizes-notice.mjs --grew <base>`, with the branch the work item merges into, and says what the proofer writes for each file named (`CLAUDE.md:30-32`). Until the settle, the linked section holds no such rule, which `frame/plan.md` A15 chose.

What matched: the `check:` lines of phase 4. The 88 changed lines in each edition are `check:` lines alone. No other line of `docs/` changed. Each document's two editions hold the same `check:` lines at the same line numbers. The plan's search for targets that are no file printed nothing (executed: a pairing script over `git show origin/release/v0.3.1:docs/<d>.md` against the tree, `grep -n -E '^ *check: '` of each edition compared, and the search of `frame/plan.md` *Phases*). This round sampled ten lines and opened the cases each named file holds: `architecture.md:39` (`daemon-machine-awake`, *keeping the Mac awake*), `:169` (`claude-role-launch`, the role check), `:520` (`daemon-role-sessions-end`, `HEADLESS_KEPT` is 50), `:346` (`chain-command-own-ends`, the `AskUserQuestion` hook), `:315` (`worktree-stands`, committing a worktree's files), `:71` (`chain-handover-cut`), `iadd.md:141` (`pr-check-post`), `product.md:47` (`branch-since-base` and `daemon-reads-branches`, ahead and behind), `product.md:188` (`worktree-loss` and `daemon-work-items-archive`) and `testing.md:63` (`daemon-pull-request`, `held` calls of `gh`). Each named file holds a case of its line's rule (executed `grep` of each file's `it(` titles and identifiers). This round also checked the grounds of three of the 19 lines phase 4 kept: `architecture.md:68` (`daemon.test.ts:55` and `:579`), `:549` (`terminal-basics.test.ts:105` and `:115`) and `:217`. Each holds. The 15 lines of `docs/design.md` name the test file that runs the scene, and a helper module is no test file, so those grounds hold too.

What matched: each `from` of the six `change` operations of `docs/testing.md` and its Korean edition stands once in its section and once in its document. All four `add` operations place (executed `test_tmp_rule_changes.py`, which calls `parse` and `apply_op` of the vendored `pr-check/skills/settle/scripts/rule_changes.py` on the documents at `4713bf27`). Each Korean `to` says what its English `to` says: the size case in the listing's sentence with its reason and link, the notice after the documents' leg against the nearest base with its exit-code sentence, and the job's row with the annotation and the failure of the command alone (read).

What matched: H3 and H4. The listing names `apps/desktop/test/file-sizes.test.ts` for a path under a folder of `FOLDERS` read from H1, and none for a path beside the folder (`apps/desktop/scripts/tests-reading.mjs:27`, `:52`, `:60`). The framer text's paragraph and the frame stage's sentence state H4's three parts and name no structure and no count (`apps/desktop/role-bundle/agents/framer.md:163-170`, `apps/desktop/src/daemon/chain/prompts.ts:231`). The six test files the diff touches passed: `node scripts/test-in-electron.mjs test/file-sizes.test.ts test/file-sizes-notice.test.ts test/repository-gate.test.ts test/tests-reading.test.ts test/chain-prompts.test.ts test/role-bundle.test.ts` in `apps/desktop`, 6 files and 83 cases, exit 0 (executed).

What matched: the new tests against their groups. The S10 case of the command and the S10 case of `grown` hold different units, the merge base's read and the pure judgment, so neither covers only what the other does. The S7 case over this repository holds the wiring to `FOLDERS`, and the fixture case holds the prefix's boundary.

Two gaps that no promise rests on. A change of `scripts/file-sizes-notice.mjs` alone lists its own case file and `file-sizes.test.ts`, and not `apps/desktop/test/repository-gate.test.ts`, which reaches the module through the gate. `frame/plan.md` A27 named that cost, and the gate's import of `scripts/documents-check.mjs` stands the same way (`scripts/suite-reads.mjs:38`). The seen-red and mutation claims of the phase records were read as claims. Where this round could reach them, the probe's steps 2 and 3 and the narrow run bear them out.

## Not judged

| What | Location | Who answers |
|---|---|---|
| S14 on GitHub's runner. GitHub may cap a step's notice annotations at a count, and past that count a file the notice names would show in the log alone. This round could not read that limit from the tree. | `.github/workflows/check.yml:57-63` | the orchestrator, reading the job `changes` on the pull request, as `gaps.md` `## Not verified` already gives it |
| The broad gate over the work item's tree, the size case among the suite's files, and S13 on the real path | `gaps.md` `## Not verified` | the orchestrator's broad run, after the rounds settle (contract rule 2) |

## Probes

| Command | Result |
|---|---|
| `python3 -I -B test_tmp_rule_changes.py <worktree>` | `parse` gave no error and nothing unread. All ten operations applied, and each `from` matched once in its document. |
| `node test_tmp_bound.mjs <clone at 4713bf27>` | 1: `[]`. 2: a new 1,001-line file was refused by its path and count. 3: `index.html` at 1,000 lines was refused as a stale line. 3b: `[]` after the restore. 4: the gate exited 0, printed the notice's line, and ran the stand-in `pnpm`. 5: with one file under `apps/desktop/src` at mode 000, the gate exited 1 with Node's uncaught `readFileUtf8` error after the documents' leg. |
| `node scripts/file-sizes-notice.mjs`, then the same with `--grew origin/release/v0.3.1`, again with `GITHUB_ACTIONS=true`, and with `--grew origin/nope`, at the worktree's top | Six files past 800 lines, exit 0. No file grew past the guide, exit 0. The same single line with no annotation, exit 0. One line on the error output naming `git rev-parse`, exit 1. |
