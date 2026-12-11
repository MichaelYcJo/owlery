# Review round 1: 1796865002-dead-useless-and-duplicated-cases-stand

```iadd
target: 33f37406 against origin/release/v0.6.1
```

The round read issue #1156 through `gh issue view`, with its one comment, and `routing.md`. It then read the diff from the merge base `2727120a` to `33f37406` and the code the diff calls. Only after stage 1 did it open the frame, the closing memo, the changelog and the four phase records. This is round 1, so no fact is carried from an earlier round. The phase records' mutant commands were read as claims, and the round ran its own mutants. Every run was made in a clone under the round's scratch folder, with the worktree's dependency folders copied in. No `agentory/parity.json` is declared, so no comparison with an original was owed.

## Findings

### 1. The removal of `buffer.test.ts` "keeps a mode that was only reset" has no case that fails under every mutant it fails under

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/buffer.test.ts:178-182`, `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/trail/phases/phase-3.md:301`, `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/changelog.md:7`, `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/frame/questions.md:17`
evidence: executed `agentic mutate src/daemon/buffer.ts` in `apps/desktop` with two `--replace` pairs, `'last.delete(number);' 'if (ends === "l" && !last.has(number)) continue; last.delete(number);'` and `'lastIndexOf(FULL_RESET) + 1' 'lastIndexOf(FULL_RESET) + 2'`, against `test/test_tmp_removed.test.ts -t REMOVED.buffer` (both red), against `--testNamePattern 'keeps a mode that was set and later reset as reset'` (both SURVIVED), against `--testNamePattern 'keeps no mode set before the last full reset'` (red, SURVIVED) and against `--testNamePattern 'keeps one sequence for each number'` (SURVIVED, red); read `apps/desktop/src/daemon/buffer.ts:22-33`
```

Why it matters: the issue takes a case as a `duplicate` only where another case fails under every mutant the case fails under. `frame/design.md` *Scope* item 3 holds the same definition, and the removal does not meet it. The H2 row at `phase-3.md:301` names `buffer.test.ts:140`, "keeps a mode that was set and later reset as reset", as the keeper. It says each mutant of the step the removed case's assertion reads was red against both cases. That holds for the five mutants phase 3 ran, and it fails for two others of the same steps:

- The first mutant drops a reset only where the mode was never set. That is the very fact the removed case's title names. The removed case is red under it. `:140` stays green, because its `?2004` was set before it was reset. Only "keeps no mode set before the last full reset, and each set after it" fails, and that case's title names the full reset.
- The second mutant moves the read past the full reset's search, starting at `lastIndexOf(FULL_RESET) + 2`. Where the text holds no full reset, this drops the text's first character. The removed case is red, since its `?25l` stands at the text's start. `:140` stays green, since its reset stands later in the text. Only "keeps one sequence for each number of a sequence that names several modes" fails.

So no single remaining case fails under every mutant the removed case failed under. The suite still turns red under each of the two mutants, but each time through a case whose title names another fact. The claim at `phase-3.md:11` that the keeper fails "under every mutant it fails under" does not hold. The changelog's bullet at `changelog.md:7` and Q3's count at `questions.md:17` repeat it.

The other removal holds. Under six mutants of `test/launch.ts#judged`, the case removed from `launch-measurement.test.ts` was red under three. Each of the three is red against the whole file at `33f37406`. Reading the keeper "does not take a longer value that begins with the one the reset set" shows that each of the three breaks a step it asserts.

The fix puts the case back where it stood at the merge base, between the case ending at `buffer.test.ts:180` and the case at `:182`:

```ts
  it("keeps a mode that was only reset", () => {
    expect(modesOf("\u001b[?25lone\r\n")).toBe("\u001b[?25l");
  });
```

The statements of the removal that the fix pass also corrects were listed with `git grep -n -F 'buffer.test.ts:182' 33f37406` and `git grep -n -F 'keeps a mode that was only reset' 33f37406`. That search is a sample, since a statement in other words escapes it. It printed `phase-3.md:11`, `:33`, `:37`, `:44`, `:301` and `:303`, `changelog.md:7` and `questions.md:17`.

- The row at `phase-3.md:301` turns from `removed` to `not taken`, and its grounds name the two mutants above.
- The changelog's bullet reads "One case is removed" and names `launch-measurement.test.ts` alone.
- The count in Q3's answer becomes two rows: `daemon-panes-setup.test.ts:124` and `launch-measurement.test.ts:51`. The answer stays **Taken**, so phase 4 still stands.

```iadd
verdict: fixed 89adb52
answer: Restored the case "keeps a mode that was only reset" at its place in `apps/desktop/test/buffer.test.ts` (commit 3204932ca), which round 1 showed fails under two mutants of `src/daemon/buffer.ts` that `buffer.test.ts:140` does not fail under; corrected the records that stated the removal as the phase's own, `trail/phases/phase-3.md` (the opening paragraph, the paragraph on Q3's count, the bullet on the group of 15 tokens, the heading of the mutant paragraph, the row at `:301` now `not taken` with the two mutants, and the closing count of 2) and `changelog.md` (one case removed, in `launch-measurement.test.ts`); a sentence false of its own commit, so the pass repaired it; `frame/questions.md` Q3 and its correction rows were already written at `e31904e9`. Ran `git grep -n -F 'buffer.test.ts:182'` and `git grep -n -F 'keeps a mode that was only reset'` after the last commit: what prints stands as a mutant record of phase 3 (the five mutants and the keeper's run), a sample by two words, not a list of every statement of the removal. `buffer.test.ts` plain passed with the other two files, 48 cases.
```

### 2. A test file that reaches the code through a helper cycle is printed as `unreached` where the cycle is entered from its other side first

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/case-candidates.mjs:473-487`, `apps/desktop/test/case-candidates.test.ts:123-139`
evidence: executed `node test_tmp_lister.mjs` in the round's scratch folder, case A, which printed `["unreached\tfile\tapps/desktop/test/b-second.test.ts"]`; read `apps/desktop/scripts/case-candidates.mjs:475-483`
```

Why it matters: `reachesOut` sets a file to `false` while it is being computed, so that a cycle ends. A file that reads that `false` through the cycle stores its own `false` for good, even where the file in progress turns `true` a step later. The probe used four files:

- `cycle-a.ts` imports `./cycle-b` and then `../src/run`.
- `cycle-b.ts` imports `./cycle-a`.
- `a-first.test.ts` imports `./cycle-a`.
- `b-second.test.ts` imports `./cycle-b`.

`b-second.test.ts` reaches `../src/run` through `cycle-b` and `cycle-a`. The lister still printed it as `unreached`, because `cycle-b` was stored as `false` while `cycle-a` was in progress. Phase 1's record claims that `unreached` "follows the test file's imports through every file of `apps/desktop/test`, around a cycle". `case-candidates.mjs:478` does that only where no member of the cycle reaches out after the cycle closes. The case at `case-candidates.test.ts:123` holds a cycle in which nothing reaches out, so it cannot tell. At `33f37406` the three `unreached file` lines over the tree are each read correctly: none of the three files imports a helper outside `apps/desktop/test`. So the defect is latent, and the next helper cycle prints a false candidate that a proofer has to read.

The fix replaces the memoized walk with a fixed point over every file read. The replaced lines handle five kinds of input: a file that calls `ownPath` or `ownFile` reaches out; an import whose target stands outside `apps/desktop/test` reaches out; an import of a file of the suite that reaches out reaches out; a cycle ends; and an import whose target is no file read does not reach out. The snippet keeps each of the five.

```js
  /** The files of `sources` that reach a file outside `TEST`, or a call of `REACHES`, through their imports: a fixed point, so a cycle's members are read whole. */
  /** @type {Set<string>} */
  const out = new Set([...sources].filter(([, source]) => reaches(source)).map(([path]) => path));
  for (let grew = true; grew; ) {
    grew = false;
    for (const path of sources.keys()) {
      if (out.has(path)) continue;
      if ((imports.get(path) ?? []).some(({ target }) => !target.startsWith(`${TEST}/`) || out.has(target))) {
        out.add(path);
        grew = true;
      }
    }
  }
  for (const path of tested.filter((each) => TEST_FILE.test(each))) {
    const identity = `file\t${path}\t${collapsed(/** @type {ts.SourceFile} */ (sources.get(path)).text)}`;
    standing.push(identity);
    if (!out.has(path)) items.push({ line: `unreached\tfile\t${path}`, members: [identity] });
  }
```

The fix also owes a case in `apps/desktop/test/case-candidates.test.ts`: the probe's four files, with only `b-second.test.ts` expected to stay off the `unreached file` lines. The case should be shown red against the memoized walk.

```iadd
verdict: fixed 3204932
answer: Replaced the memoized walk of `unreached` in `apps/desktop/scripts/case-candidates.mjs` with a fixed point over every file read, as the finding's fix reads, after listing what the replaced lines handled and holding each kind with a case that passed before the change, a call of `ownPath` or `ownFile` (`owned.test.ts`, `direct.test.ts` of the case "prints as `unreached` each test file whose imports ..."), an import whose target stands outside `apps/desktop/test` (`code.test.ts`), an import through a helper (`through.test.ts`), a cycle that ends with nothing reaching out (`alone.test.ts` with `cycle-a.ts` and `cycle-b.ts`), and an import of a file that is no file read, `./fixtures/stand-in.mjs`, which reaches nothing (`alone.test.ts`); added the case "reads a test file as reaching a file outside the suite's folder through a helper cycle, whichever of its two sides a test file imports first" with the finding's four files and a lonely test file, and `agentic mutate` over the fixed point's growth (`grew = true` removed) was red on it, a single pass leaving `a-first.test.ts` and `b-second.test.ts` unreached; the replaced mechanism's list needs no dropped item.
```

### 3. `--new` prints nothing for a verbatim copy of a case that a change adds to the same file

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/case-candidates.mjs:304-335`, `apps/desktop/scripts/case-candidates.mjs:216-223`, `apps/desktop/test/case-candidates.test.ts:258-318`
evidence: executed `node test_tmp_lister.mjs` in the round's scratch folder, case B: `candidates(now)` printed `paired bodies` and `paired titles equal` for the two copies, and `newCandidates(now, before)` printed `[]`; read `apps/desktop/scripts/case-candidates.mjs:324` and `:221`
```

Why it matters: the bullet this diff adds to `CLAUDE.md` *Review* says the command prints the candidates "for the cases the work item's change adds or changes". A case's identity is its file, its function, its title and its call's text (`case-candidates.mjs:324`). `standing` is a set (`:190`), so a second case with the same identity reads as one that stood. The probe gave a test file holding one case at the merge base, and the same file holding that case twice now. The whole listing printed the two copies as `paired bodies` and `paired titles equal`. `--new` printed nothing, since each member's identity stands. A same-file copy is the plainest duplicate a change can add, and the review step the bullet sets up exists to show it to the proofer. `frame/design.md` A4 words standing as "in the same file with the same title or name and the same text", and H3 refers to A4. So the frame's own wording leads to this result, and the issue does not ask for it.

The fix counts the copies of each identity in a file, so the second copy is a case of its own:

```js
function sitesOf(/** @type {string} */ path, /** @type {ts.SourceFile} */ source) {
  const { names, wholes } = vitestNames(source);
  /** @type {Site[]} */
  const sites = [];
  /** How many sites of this file stood before with each identity, so a copy of a case is a case of its own. */
  /** @type {Map<string, number>} */
  const copies = new Map();
  const visit = (/** @type {ts.Node} */ node) => {
    // ... as it stands, through `const text = ...`
        const named = `${path}\t${name}\t${text}\t${CASES.has(name) ? collapsed(node.getText(source)) : (gate ?? "")}`;
        const copy = copies.get(named) ?? 0;
        copies.set(named, copy + 1);
        sites.push({
          path,
          line: lineOf(node),
          title: text,
          identity: `${named}\t${copy}`,
          // ... the other fields as they stand
```

The fix also owes a case among "the candidates a change adds" in `apps/desktop/test/case-candidates.test.ts`: a `now` that holds one case of `before` twice, with `--new` expected to print the pair. The case should be shown red against the identity without its count. The docstring of `Site` at `case-candidates.mjs:103-109`, the header at `:46-52` and A4's sentence say what standing is, and they gain "and as many copies".

```iadd
verdict: fixed 3204932
answer: Built to the correction row of `frame/plan.md` *Judgments of the run* on `frame/design.md` A4: `sitesOf` counts each identity among the sites of its file from the top and appends the count, so a copy within a file is a case of its own where the merge base holds fewer; the header and the `Site` docstring of `case-candidates.mjs` say so; added the case "prints a case copied within its file, a second copy of what the merge base holds once, and not the copy the merge base holds as well" and the case "prints no line for an export that stood at the merge base, whose last importer the change removes", which pins the row's second statement and passed before the change as a kept item; `agentic mutate` with `identity: kind` and with `copies.set(kind, 0)` were both red on the first, and `some` read as `every` over the identities stays red from the earlier run.
```

### 4. `--new` says a ref is not known to git where git knows it and HEAD shares no commit with it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/case-candidates.mjs:624-632`, `apps/desktop/test/case-candidates-new.test.ts:106-116`
evidence: executed `node test_tmp_lister.mjs` in the round's scratch folder, case D: over a repository whose branch `other` is an orphan commit, `main(top, ..., "other")` returned 1 with `The ref other is not known to git in <top>, so no candidate is listed: Command failed: git -C <top> merge-base HEAD other`
```

Why it matters: every failure inside the `try` at `case-candidates.mjs:626-628` gets the one sentence "The ref ... is not known to git". `git merge-base` exits 1 and prints nothing where two commits share no history. A shallow clone is one way to reach that state, and so is a ref of another repository. In either case the message names the wrong cause, and the person or agent fetches a ref that git already holds. A4 asks only for the unknown ref and the folder that is no repository, and phase 4's record says the message covers those two. The fix tells the three apart before it reads the merge base:

```js
    let before;
    const git = (/** @type {string[]} */ ...args) => execFileSync("git", ["-C", top, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    try {
      git("rev-parse", "--verify", "--quiet", `${base}^{commit}`);
    } catch (error) {
      err(`The ref ${base} is not known to git in ${top}, so no candidate is listed: ${/** @type {Error} */ (error).message.trim()}\n`);
      return 1;
    }
    try {
      before = committedTexts(top, git("merge-base", "HEAD", base));
    } catch (error) {
      err(`HEAD and ${base} share no commit in ${top}, so no candidate is listed: ${/** @type {Error} */ (error).message.trim()}\n`);
      return 1;
    }
```

The case at `case-candidates-new.test.ts:106` gains an orphan branch, with the second sentence expected.

```iadd
verdict: fixed 95400f1
answer: Built to the same row: `main` first reads `git rev-parse --verify --quiet <base>^{commit}` and names the ref as unknown where it fails, then reads the merge base and names `HEAD and <base> share no merge base` where that fails, exit 1 each; the case of `apps/desktop/test/case-candidates-new.test.ts` for the unknown ref gained an orphan branch (the second sentence) and a ref that names a tree, `HEAD^{tree}` (the first sentence), and `agentic mutate` was red on the second sentence's text changed, and on the `^{commit}` taken off, which the first run left alive until the tree case was written. Narrow runs after the last commit, in `apps/desktop`: `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts test/buffer.test.ts` passed 48 cases, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/case-candidates-new.test.ts` passed 3, `pnpm run typecheck` exited 0, and from the top `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.6.1` printed the one `13/18` pair and exited 0. Read at `89adb524`: `agentic range agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand --from 33f37406 --out <scratch>/range-fix1.txt` printed 665 lines and I read to the last; it showed the header comment of the lister gaining a line of wrapping that the last commit rewrapped, and `phase-3.md` line 44 and 56 naming `buffer.test.ts:182` as removed, which the last commit corrected (`git grep -n -F 'buffer.test.ts:182' -- agentory` after it prints rows of the sweep's own record only); `phase-4.md` says the error for a ref is one message for an unknown ref and a folder that is no repository, which still holds, and does not name the second error, a sentence a fix makes incomplete and stays as it reads; `case-candidates-new.test.ts` and the lister's other statements stand. The `git grep` sample is a sample of two phrases, and a statement of the removal in other words is not reached.
```

## Confirmations

What matched: the issue's second *Done when* item, that the four commands run again at the last commit print no candidate the record does not account for, holds at `33f37406`. `node apps/desktop/scripts/case-candidates.mjs` exited 0 and printed 278 lines. The lister was also run over the tree of `308bead5` through `committedTexts`, and that output differs from the one at `33f37406` in one line only: phase 4 moved the case at `case-candidates.test.ts:305` to `:367`. A script then checked each case, export and file named in the 278 lines at `308bead5` against `trail/phases/phase-2.md` and `phase-3.md`. It found every one named. The two cases of `launch-measurement.test.ts` at `:84` and `:96` are named at their old lines `:88` and `:100`, as `phase-3.md:38` states (executed).

What matched: what worked before still works outside finding 1. In the clone, `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts test/buffer.test.ts test/launch-measurement.test.ts`, run in `apps/desktop`, passed 61 cases in 4 files. The diff changes no file under `apps/desktop/src` (`git diff --stat 2727120a 33f37406`). Its other changes are three declarations in `scripts/suite-reads.mjs` and one bullet of `CLAUDE.md` (executed, read).

What matched: the diff splits no module, so the seams it touches are the two behaviours its removals took from a case. The round broke each against the case removed and the cases left (`## Probes`). The removal from `launch-measurement.test.ts` holds, and the removal from `buffer.test.ts` is finding 1 (executed).

What matched: the round sampled the sweep's `not taken` rows of `paired`, where the grounds held no mutant run and were the shortest. Two pairs were broken again, `gate-outcome.test.ts:49` with `:53` and `memory-measurement.test.ts:144` with `:148`. For each pair the round ran one mutant that fails each case and leaves the other green, so neither case is a duplicate (executed, `## Probes`).

What matched: *Scope* item 1 places the lister in a module of its own. The diff puts all of its logic in `apps/desktop/scripts/case-candidates.mjs`, and `scripts/suite-reads.mjs` gains only the declarations of the paths its cases read (read).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.1`, run from the top in the clone, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.1." and exited 0, so it named no file to judge (executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.6.1`, run from the top in the clone, printed one line. It pairs by `titles` `13/18` the case at `apps/desktop/test/case-candidates.test.ts:367` with the case at `apps/desktop/test/limits.test.ts:450`. The case stands: the first holds the exit code and the message of this lister over a file that does not parse, and the second holds those of `apps/desktop/scripts/limits.mjs`. A mutant of one script cannot reach the other's case (executed, read).

What matched: each new test file is read against its group. The lister's own cases hold no fact that another case of the suite holds, as the one line `--new` printed above shows. The cases of `case-candidates-new.test.ts` start `git` and `node`, so they stand in `process`. The cases that hand the lister texts stand in `logic` (read: `apps/desktop/test/case-candidates.test.ts:1`, `apps/desktop/test/case-candidates-new.test.ts:1`).

## Nits

| What differs | Location |
|---|---|
| *Scope* item 2 reads a test file as unreached where it "calls neither `ownPath` nor `ownFile`". The build counts such a call in any file the test file's imports reach (`case-candidates.mjs:480`), as phase 1's record says. Over the tree at `33f37406` the two readings print the same lines: an edit that counted only a test file's own call changed no line (executed). | `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/frame/design.md:72` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. The suite is `unverified` at `33f37406`: the round ran four test files, and phase 4's record names a launcher run of every file at `5871817b`, which the round did not run again. | `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/gaps.md` *Not verified* | the orchestrator, after the rounds settle |
| Whether `--new` should print an export of a helper that a change leaves with no importer. An example is a change that removes the last case importing the export. Case C of the probe printed the export in the whole listing and nothing under `--new`, because the export's identity stood at the merge base. A4 makes this the frame's decision, and the issue does not speak to it. | `apps/desktop/scripts/case-candidates.mjs:221` | the orchestrator |
| The `not taken` rows of phases 2 and 3 that the round did not break again. The round broke the two removals and two `paired` pairs. Every other row was read and not run. | `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/trail/phases/phase-2.md`, `agentory/threads/1796865002-dead-useless-and-duplicated-cases-stand/trail/phases/phase-3.md` | the inspector, by A5 and A7 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/case-candidates.test.ts test/case-candidates-new.test.ts test/buffer.test.ts test/launch-measurement.test.ts`, in `apps/desktop` of the clone at `33f37406` | exit 0, 4 files, 61 cases passed |
| `node apps/desktop/scripts/case-candidates.mjs`, then the same with `--new origin/release/v0.6.1`, from the clone's top | exit 0 and 278 lines; then exit 0 and 1 line, the pair of `titles` above |
| `node test_tmp_lister.mjs`, in the round's scratch folder, importing the clone's lister: case A a helper cycle, case B a verbatim copy under `newCandidates`, case C an export whose last importer a change removes, case D an orphan base under `main` | A printed `unreached file` for `b-second.test.ts`, which reaches `../src/run`; B printed two pairs whole and `[]` under `--new`; C printed `unreached export` whole and `[]` under `--new`; D exited 1 with "The ref other is not known to git" |
| `agentic mutate src/daemon/buffer.ts` with six pairs: the pattern with `h` alone, a reset dropped where the mode was never set, `lastIndexOf(FULL_RESET) + 2`, every mode written as set, and the first or the last mode dropped from the output; run against `test/test_tmp_removed.test.ts -t REMOVED.buffer` (the removed case as it stood at `2727120a`), then against `test/buffer.test.ts` | 6 of 6 red against the removed case, 6 of 6 red against the file at `33f37406` |
| `agentic mutate src/daemon/buffer.ts` with the second and third pairs above, against `--testNamePattern` of `buffer.test.ts:140`, of "keeps no mode set before the last full reset", and of "keeps one sequence for each number" | `:140` SURVIVED both; the full reset's case red and SURVIVED; the several modes' case SURVIVED and red |
| `agentic mutate test/launch.ts` with six pairs: `.includes` on the whole environment, the `!` dropped, the sentence changed, `${after}` read as `${before}`, the split on one space, and a word that opens with the value; run against `test/test_tmp_removed.test.ts -t REMOVED.launch`, then against `test/launch-measurement.test.ts` | removed case: 3 red, 3 SURVIVED; file at `33f37406`: red under each of the three, and under two of the others |
| `agentic mutate src/daemon/chain/says.ts` with the signal's line removed and `exit code ${...}` cut to `exit code`, against `gate-outcome.test.ts:49` and then `:53` alone | `:49` SURVIVED and red; `:53` red and SURVIVED |
| `agentic mutate test/memory.ts` with the hidden page's line removed and the frame's line removed, against `memory-measurement.test.ts:144` and then `:148` alone | `:144` red and SURVIVED; `:148` SURVIVED and red |
| `candidates(committedTexts(top, "308bead5"))` from the clone's top, `diff` against the output at `33f37406`, and a script that looks for each case's `<file>:<line>` in `phase-2.md` and `phase-3.md` | one line differs, the case moved from `:305` to `:367`; one line's two cases are named at the lines before phase 3's removal, as `phase-3.md:38` says |
| An edit in the clone counting only a test file's own call of `ownPath` or `ownFile`, the lister run over the tree, then `git checkout` of the file | no line changed but the ones the probe file `test_tmp_removed.test.ts` adds; `git status --porcelain` printed that file alone |
