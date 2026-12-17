# Review round 1: 1797491844-owlery-reads-only-the-iadd-spellings

```iadd
target: 4c52ca881 against origin/release/v0.10.1
```

This is the first round, so no fact is carried from an earlier one. Every verdict below was reached at `4c52ca881`. The diff was read against the merge base `9bb0bb975`, since the base's one later commit, `3edd47a68` (#1427), changes no file this work changes. Stage 1 read issue #1426 through `gh issue view 1426`, which held no comment, and `routing.md`, then the diff of `c1a731a9c` and the code it calls. It read no other record of the work item before its answers. The probe and the break ran in the branch worktree, written `<root>` below, which the spawn prompt names. Each file they changed was restored, and `git -C <root> status --porcelain` printed nothing after them. `<scratch>` is the round's scratch directory.

The spawn prompt asked whether each reader takes its own list of spellings apart from the writers' constants (H2). It does. The daemon's four readers of a trailer take `ROUTING_TRAILERS_READ` or `BUILT_BY_TRAILERS_READ` (`apps/desktop/src/daemon/chain/record-names.ts:166`, `:172`). The check takes `TRAILERS` (`pr-check/skills/code-review/scripts/chain_check.py:2725`). The block readers take `OPENERS_READ` and `INFOS_READ` (`apps/desktop/src/daemon/record-blocks.ts:38-40`), and `OPENERS` and `INFOS` (`pr-check/lib/fields.py:80-81`). The gate's scan has its own literals (`scripts/gate-course.mjs:211`). Each list is spelt in literals, and none is built from `ROUTING_TRAILER`, `BUILT_BY_TRAILER` or `OPENER`, which only the writers use.

## Findings

### 1. A record of IADD's root opened by `aicd` whose blocks are all refused is read as a record of the earlier form, and `migrate` would strip its openers

```iadd
severity: should
kind: decision changed
location: `apps/desktop/src/daemon/records-migration.ts:196`, `apps/desktop/src/daemon/records-migration.ts:346`, `apps/desktop/src/daemon/records-migration.ts:162-167`, `apps/desktop/test/records-migration.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<root>/apps/desktop`, the probe of row 3 of `## Probes`
```

Why it matters: the change makes `fencesMoved` rewrite every `aicd` opener as a fence of no info, in both of its modes (`records-migration.ts:196`). It does this for a record below IADD's root too, and not only for a record of the earlier root. `rewrite` leaves such a record alone only where IADD's reader reads at least one block of it (`:346`). A record written with `aicd` openers whose every block the reader refuses therefore comes back from `rewrite` changed. Examples are a `trail/gate.md` with one malformed run block, or a round record whose one block holds a blank line. `earlierRecordsSays` reads that change as the mark of a record the earlier form wrote (`:162-167`). The chain start and the chain command then refuse with the sentence that the work item's directory "holds records in the form the AgenticSeal plugin wrote". `planMigration` offers a move that rewrites the record in place, with its `aicd` openers as plain fences.

The probe ran the two openers side by side, each in a round record of IADD's root whose one block holds a blank line. Under `iadd`, `earlierRecordsSays` gave null, and the plan was blocked as having nothing to move. Under `aicd`, `earlierRecordsSays` gave the sentence above, and the plan held one move of `agentory/threads/1-x/trail/rounds/round-1.md`, `rewritten: true`, and was not blocked. Before this change the same `aicd` record was read as holding no block. The person was then told the record lacks its round block, which is true.

`frame/plan.md` *Alternatives considered* chose that "the move from the earlier form treats an `aicd` opener as it treats an `iadd` one". Below IADD's root, the move keeps an `iadd` opener as it stands, and the build rewrites an `aicd` one. The case the phase added runs only a record of the earlier root (`records-migration.test.ts:246`), so no case reaches this path. This happens only once a writer writes `aicd`. That is #1405's work, or the plugin's after its writers move, and this work exists for that day.

The fix below leaves a record of IADD's root alone where it holds no opener of the earlier form. For such a record, `rewrite` before this change gave back the text unchanged. `fencesMoved` rewrote only the `seal` opener, and `decisionsMoved` read no block without one. So the fix keeps every behaviour the old lines had and takes out only the new effect of the `aicd` branch. The earlier root's records keep S8's reading, which the case at `records-migration.test.ts:246` holds. The fix pass also owes a case of the probe's shape in `apps/desktop/test/records-migration.test.ts`: a record of IADD's root whose one block opens with `aicd` and is refused. In that case `earlierRecordsSays` gives null, and the plan is blocked as having nothing to move. The case must be seen red against the target.

```ts
// apps/desktop/src/daemon/records-migration.ts, beside `fencesMoved`; no OS boundary, it reads the text alone.
/** Whether the walk opens a fence at a line of the text that is the opener of the earlier form. */
function holdsEarlierOpener(text: string): boolean {
  const all = parts(text);
  return [...walk(gfmLines(text)).opens.keys()].some((index) => all[2 * index] === EARLIER_OPENER);
}

// in `rewrite`, in place of the line at :346:
  if (stray && (read(text, kinds.now).blocks.length > 0 || !holdsEarlierOpener(text))) return null;
```

```iadd
verdict: fixed 7b3047304
answer: `rewrite` in `records-migration.ts` now gives null for a record below IADD's root that holds no opener of the earlier form, as well as for one whose block IADD's reader reads, so such a record keeps every behaviour the old lines gave it. The paste-ready snippet named a new helper `holdsEarlierOpener`, which `frame/design.md` and the phase row do not hold, so the fix pass wrote the same test inline in the body of `rewrite` and added no unit. Paths into the code that tells a stray record apart: IADD-form record with a block the reader reads, and IADD-form record with no earlier opener, each unchanged and null; record with an earlier `seal` opener, read with the earlier grammar as before; a record of the earlier root, not stray, whose `aicd` opener is written as a fence of no info by `fencesMoved` as S8 says. The case "reads a record of IADD's root opened by `aicd` whose one block the reader refuses as IADD's" holds the first two paths for both openers, and the case at "moves a record in the earlier form that holds a fence opened by `aicd`" holds the last; "reads a round IADD's form wrote under IADD's root as IADD's" holds the `seal` opener path. Seen red: `agentic red --from 93aaa0f88 --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/records-migration.test.ts'" apps/desktop/src/daemon/records-migration.ts` ended `agentic red: red (exit 1 with the paths as 93aaa0f88 holds them, exit 0 at HEAD 7b3047304; 0 of 1 paths did not stand at 93aaa0f88, and 0 files of HEAD's were taken out; 19.4s)`. Mutation: removing the new `|| ![...walk(gfmLines(text)).opens.keys()].some(...)` clause ended `red: the cases failed against the mutation (exit 1) (15.5s)`, the new case failing; no mutant survived. Narrow set at 7b3047304, from `apps/desktop`: `pnpm run typecheck` exit 0; `test/records-migration.test.ts`, `test/chain-standing.test.ts`, `test/chain-start-refusal.test.ts` and `test/pr-check-records.test.ts` exit 0 (86 passed); the first two again with `OWLERY_TEST_SLOW=1`, exit 0 (37 passed); `OWLERY_BACKGROUND=1 pnpm run test:app` exit 0 (384 passed, 13 skipped). The range read ran as `agentic range agentory/threads/1797491844-owlery-reads-only-the-iadd-spellings --from 4c52ca881 --out <scratch>/range.txt`, which printed 288 lines, read to the last; the statements it holds stand: the frame's S8 and H2 hold their correction rows, and the phase record's account of S8 is true of HEAD for the earlier root, which the fix leaves as built.
```

### 2. No case holds that the chain start reads `AICD-Routing:` in `whyTookUnmerged`

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain/standing.ts:138`, `apps/desktop/test/chain-standing.test.ts:106-128`
evidence: executed `node scripts/test-in-electron.mjs test/chain-standing.test.ts test/chain-start-refusal.test.ts` in `<root>/apps/desktop` against the break of row 4 of `## Probes`
```

Why it matters: *Scope* item 1 promises that the daemon reads the routing trailer under the three keys "in each reader G2 names", and G2 names `chain/standing.ts`. Its `whyTookUnmerged` now passes `ROUTING_TRAILERS_READ` (`standing.ts:138`). This is the reading by which the chain start refuses a branch that took another work item's commit. The round broke that one call so it read without `AICD-Routing`. `chain-standing.test.ts` (23 cases) and `chain-start-refusal.test.ts` (18 cases) both passed. The phase record says "the callers' lists are pinned by `daemon-reads-records.test.ts` and `inspection-sheet-records.test.ts`". Those files pin the calls in `daemon-reads.ts` and `inspection-sheet-records.ts`, and the break of the shared constant in `record-names.ts`. They do not pin the call in `standing.ts`. A later edit that gives this call its own list would stop the chain start from refusing a commit taken under `AICD-Routing:`, and no case would fail. The case of scenario 6 of #457 is where such a commit belongs. It gains the following lines after its last `expect`, and its name gains the AICD key. It must be seen red against the break.

```ts
    // A commit written under the method's new name carries `AICD-Routing:` alone, and the chain start names it as well (Scope item 1 of #1426).
    git(repo, "checkout", "--quiet", "-b", "aicd", base);
    write(repo, "aicd.txt", "Aicd\n");
    git(repo, "add", "aicd.txt");
    execFileSync("git", ["commit", "--quiet", "-m", "feat: aicd", "-m", "AICD-Routing: 1795388900-aicd"], { cwd: repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
    const aicd = head(repo);
    git(repo, "checkout", "--quiet", "took");
    git(repo, "reset", "--quiet", "--hard", `${merge}^1`);
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge aicd", "aicd");
    const aicdMerge = head(repo);
    expect(await whyTookUnmerged(repo, aicdMerge, baseAt(base), "1795388700-took")).toBe(takenWorkSays({ at: aicdMerge, commit: aicd, workItem: "1795388900-aicd" }));
```

```iadd
verdict: fixed 7b3047304
answer: The case of scenario 6 of #457 in `apps/desktop/test/chain-standing.test.ts` gained the paste-ready lines, with its name now saying the commit may carry `IADD-Routing:` or `AICD-Routing:`. The snippet was read against the case: its `reset --hard ${merge}^1` returns the branch `took` to the commit before the first merge, so the second merge holds the `AICD-Routing:` commit alone, and it adds no unit, only test lines. Seen red against the break the round made: `agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace 'head, own, ROUTING_TRAILERS_READ)' 'head, own, ROUTING_TRAILERS_READ.filter((key) => key !== "AICD-Routing"))' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-standing.test.ts'"` ended `red: the cases failed against the mutation (exit 1) (27.2s)`, the failing case being the scenario 6 case; no mutant survived. The path the call serves, `whyTookUnmerged` reading a commit under `IADD-Routing:` alone, stays held by the case's earlier assertion. The narrow set is the one finding 1's close names.
```

## Confirmations

What matched: the change does what the issue asks, apart from finding 1. The round listed the readers from what produces the defect. These were every caller of the three trailer readers of `apps/desktop/src/daemon/commit-reads.ts` (`trailerValues`, `carriesTrailer`, `takenWork`), every place under `apps/desktop/src`, `scripts`, `apps/desktop/scripts`, `pr-check` and `.github` that names `IADD-`, `Seal-Routing`, `Seal-Built`, `iadd` or `OPENER`, and every code line there that names `iadd` in any case. The readers found were `standing.ts:138`, `daemon-reads.ts:418`, `inspection-sheet-records.ts:156` and `stage-records.ts:294` in the daemon. `chain_check.py#routing_trailers` reads the trailer for the check. `record-blocks.ts#read` and `fields.py#read` read the blocks, and `gate-course.mjs#lastRunBlock` reads the run block. Each now takes the AICD spelling. The move from the earlier form also decides which line opens a block (`records-migration.ts:195-196`), and finding 1 is about it. Every other use is a writer or a sentence. The records root's marker is read under one spelling, and the plugin's 0.62.0 `lib/optin.py` reads it under that spelling too. Executed.

What matched: what worked before still works. Each list keeps the IADD key and the earlier key, and each block reader keeps the `iadd` opener. The writers still take `ROUTING_TRAILER`, `BUILT_BY_TRAILER` and `OPENER`, unchanged (`record-names.ts:163`, `:169`, `record-blocks.ts:35`, `fields.py:79`). No file under `pr-check`, `apps/desktop` or `scripts` still names the removed `INFO`, `TRAILER`, `EARLIER_TRAILER`, `EARLIER_ROUTING_TRAILER` or `EARLIER_BUILT_BY_TRAILER`. No file of the tree holds a fence opened by `aicd` in any case, so no record committed before this change reads otherwise after it. Executed.

What matched: older builds and stored data. Every writer still writes the IADD spellings, so a daemon or a check of an earlier release reads all this build writes. No record or commit is rewritten. When a check of an earlier release meets the AICD spellings is the `gaps.md` row that names #1405. Read.

What matched: the security and concurrency axes. The change takes no new input across a process boundary: the trailers are read by git's own parser with the keys as before, and an opener is compared whole. It adds no state held between a read and a write. Read.

What matched: the diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. It splits no module, and no case it changes loses an assertion it held. The cases of `commit-reads.test.ts`, `inspection-sheet-records.test.ts`, `stage-records.test.ts` and `pr-check-records.test.ts` keep each IADD and earlier key they asserted. The one break the round ran is a probe of a claim of absence, which is finding 2. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's subject that runs a work item's chain (`ChainRunSubject`), and the change grew it by one docstring line of the builders a verdict names, from 917 lines to 918.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line, so no case candidate was judged.

The name of the case at `apps/desktop/test/pr-check-records.test.ts:117` says it refuses a pull request "whose gate record opens with `AICD` in capitals". Its body writes the capitals into `inspection.md`. The case holds S6 as the body writes it.

## Nits

| What differs | Location |
|---|---|
| H2 says each reader's openers stand "in one list ... for the opener". Each block reader holds two: the openers and their info words (`OPENERS_READ` and `INFOS_READ` in `record-blocks.ts:38-40`, `OPENERS` and `INFOS` in `fields.py:80-81`). They agree at the target, so no reader acts otherwise. | `agentory/threads/1797491844-owlery-reads-only-the-iadd-spellings/frame/design.md` *Data & interfaces* |
| S8 says a record of the earlier form moves with an `aicd` fence read as no block "as a fence opened by `iadd` is", and that "the plan refuses nothing it did not refuse before". The move refuses a record of the earlier form that holds an `iadd` fence (`records-migration.test.ts:243`), so the two clauses differ. The `chosen` row of the move says the move treats the two openers alike. The build follows the clause on refusals for the earlier root, as `trail/phases/phase-1.md` says. A correction row that states which reading holds keeps the inspector from holding the build to the other one. | `agentory/threads/1797491844-owlery-reads-only-the-iadd-spellings/frame/design.md` *User scenarios & acceptance*, `agentory/threads/1797491844-owlery-reads-only-the-iadd-spellings/frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified`, as `gaps.md` labels it with the orchestrator named. This round ran only its probe and its break. | `apps/desktop/test/` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-chain-run.ts`, 918 lines, past the guide of 800, and 917 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; printed nothing. |
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, in `<root>/apps/desktop`, with the probe copied from `<scratch>/test_tmp_round1.test.ts` and removed after the run | 2 cases ran. For a round record of IADD's root on the branch `feature`, whose one block holds a blank line: under `iadd`, `earlierRecordsSays` gave null and the plan was blocked as having nothing to move. Under `aicd`, `earlierRecordsSays` gave the sentence that the directory holds records the AgenticSeal plugin wrote, and the plan held the move of `round-1.md` in place, `rewritten: true`, not blocked. |
| The call at `apps/desktop/src/daemon/chain/standing.ts:138` edited to pass `ROUTING_TRAILERS_READ.filter((key) => key !== "AICD-Routing")`, then `node scripts/test-in-electron.mjs test/chain-standing.test.ts test/chain-start-refusal.test.ts` in `<root>/apps/desktop`, then the edit restored | exit 0; 23 and 18 cases passed, none failed. |
| `git grep -n -E` over `apps/desktop/src`, `scripts`, `apps/desktop/scripts`, `pr-check` and `.github`, markdown left out, for `IADD-`, `Seal-Routing`, `Seal-Built`, three backticks and `iadd`, the word `iadd` and `OPENER`; then `git grep -n -i 'iadd'` over the same paths for code lines; then `git grep` of the callers of `trailerValues`, `carriesTrailer` and `takenWork`; each in `<root>` | the first printed 91 lines in 29 files. The readers are the eight that the first line of `## Confirmations` names, with the move of finding 1. The rest are writers, comments, messages or the HTML comment opener. |
