# Review round 2: 1797491844-owlery-reads-only-the-iadd-spellings

```iadd
target: 3b0181b43, fixes 4c52ca881..3b0181b43
```

This is a verifying round. Its range holds three commits. `93aaa0f88` is the orchestrator's correction of S8 and H2, with two correction rows in `frame/plan.md` *Judgments of the run*. `7b3047304` is the fix pass. `3b0181b43` is round 1's record with its two closes. The range holds no merge of the base. Round 1's record was read first. Then the round read issue #1426 through `gh issue view 1426`, which held no comment, and `routing.md`. Then it read the diff of `7b3047304` and the code it calls in `apps/desktop/src/daemon/records-migration.ts`, and only after that the work item's records, each whole at `3b0181b43`. The probe and the break ran in the branch worktree, written `<root>` below, which the spawn prompt names. Each file they changed was restored, and `git -C <root> status --porcelain` printed nothing before and after them. `<scratch>` is the round's scratch directory.

Facts carried from round 1 and not established again: where each reader of a trailer and of a block stands (round 1's first confirmation and the last row of its `## Probes`), and that `daemon-reads-records.test.ts` and `inspection-sheet-records.test.ts` pin the calls of `daemon-reads.ts` and `inspection-sheet-records.ts`. The routing fixture of `records-migration.test.ts` names the branch `feature` (`records-migration.test.ts:139`), so the new case's `earlierRecordsSays(repo, "feature")` reads the work item's directory and can fail. Round 1's probe was written again from its `## Probes` row, and widened to the other record kinds, as row 3 below states.

## Findings

### 1. A record of IADD's root whose `aicd` block is refused and whose prose shows a `seal` fence is still moved with its `aicd` opener stripped, where the same record under `iadd` blocks the move

```iadd
severity: should
kind: decision changed
location: `apps/desktop/src/daemon/records-migration.ts:196`, `apps/desktop/src/daemon/records-migration.ts:348-353`, `apps/desktop/src/daemon/records-migration.ts:207-209`, `apps/desktop/src/daemon/records-migration.ts:239-240`, `apps/desktop/test/records-migration.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts test/chain-standing.test.ts test/chain-start-refusal.test.ts` in `<root>/apps/desktop`, the probe of row 3 of `## Probes`; read `apps/desktop/src/daemon/records-migration.ts:192-199`, `:338-354`, `:470-472`
reopens: round-1#1
recurs: round-1#1
```

Why the close does not hold: the fix of `7b3047304` leaves a record below IADD's root alone only where it holds no `seal` opener. Finding 1 named the cause as `fencesMoved` rewriting every `aicd` opener as a fence of no info, below IADD's root as well as in the earlier root (`records-migration.ts:196`). That branch still runs for a record below IADD's root that holds a `seal` opener. The fix's own comment states the rule this case breaks: "the opener of the method's new name is written as a fence of no info only in a record of the earlier root" (`records-migration.ts:349`). The close's `answer:` lists the path "record with an earlier `seal` opener, read with the earlier grammar as before". That holds for an `iadd` opener. For an `aicd` one, it is the path finding 1 named. The two findings share `rewrite` and `fencesMoved`.

Why it matters: a round record that IADD's form wrote can show an earlier block in its prose. The case at `records-migration.test.ts:475` holds that shape. Where every block of such a record is refused, `rewrite` reads it as a record of the earlier form (`:348-353`). Under `iadd` this is the behaviour before this work. The plan keeps the `iadd` opener (`:196`), reads the refused block in the moved text, and blocks the move with "its blocks would read otherwise in IADD's form than in the earlier one" at the refused line (`:470-472`). Under `aicd`, `fencesMoved` writes the opener as three backticks alone. The moved text then reads one block, the quoted `seal` one written as `iadd`, at the line where the earlier grammar read one, so the plan is not blocked. The probe ran a round record of IADD's root with a refused block and a top-level `seal` fence, under each opener. Under `iadd` the plan was blocked as above. Under `aicd` the plan held the move of `agentory/threads/1-x/trail/rounds/round-1.md` in place, `rewritten: true`, and was not blocked. A person who runs the move commits a record whose own block is now a fence of no info, and whose quoted earlier block is now the round block. Under `iadd`, the same person is told the line to fix.

`frame/plan.md` *Alternatives considered* chose that "the move from the earlier form treats an `aicd` opener as it treats an `iadd` one", and no correction row corrects that row. The S8 correction row says how a record of the earlier root moves, and that a record under IADD's root whose only openers are `iadd` or `aicd` is left. It says nothing of a record under IADD's root that also shows a `seal` fence. Such a record is one an AICD writer wrote, so its `aicd` opener is a block the writer meant, as an `iadd` one is. The fix below treats it so. It keeps S8 for the earlier root, where the build writes the `aicd` fence as a fence of no info and refuses nothing new. That earlier-root behaviour is held by the case at `records-migration.test.ts:246`.

The fix keeps an `aicd` opener in the moved text of a record below IADD's root, as `fencesMoved` keeps an `iadd` one there. The plan's reading of the moved text then blocks the move where the `aicd` block reads otherwise, as it does for `iadd`. The earlier grammar's reading still writes both openers as fences of no info (`stray` set to `unread`), so the refusals it names are unchanged. The inline test of `7b3047304` can stay as it is. With the change, a record below IADD's root with no `seal` opener comes back from `fencesMoved` unchanged, which `earlierRecordsSays` and the plan already read as no record of the earlier form. The functions this reaches are `fencesMoved` (`:192`), `readEarlier` (`:207`), `decisionsMoved` (`:239`) and the last line of `rewrite` (`:353`). `apps/desktop/test/records-migration-texts.test.ts:93` calls `decisionsMoved` with one argument and keeps the default. The fix has no OS boundary. It reads the text alone.

```ts
// apps/desktop/src/daemon/records-migration.ts, `fencesMoved`; its docstring gains the last sentence.
/**
 * ... With `root` set to `iadd`, the record stands below IADD's root, where an
 * opener of `aicd` is a block a writer wrote, so it stays as it stands, as an
 * `iadd` one does, and the plan's reading of the moved text blocks the move
 * where that block reads otherwise.
 */
function fencesMoved(text: string, stray: "kept" | "unread" = "kept", root: "earlier" | "iadd" = "earlier"): string {
  const all = parts(text);
  for (const [index] of walk(gfmLines(text)).opens) {
    const line = all[2 * index];
    if (line === EARLIER_OPENER) all[2 * index] = "```iadd";
    else if ((line === "```aicd" && (root === "earlier" || stray === "unread")) || (line === "```iadd" && stray === "unread")) all[2 * index] = "```";
  }
  return all.join("");
}

function readEarlier(text: string, kinds: { earlier: readonly Kind[] }, root: "earlier" | "iadd" = "earlier"): { moved: string; got: ReturnType<typeof read> } {
  return { moved: fencesMoved(text, "kept", root), got: read(fencesMoved(text, "unread"), kinds.earlier) };
}

export function decisionsMoved(text: string, root: "earlier" | "iadd" = "earlier"): string {
  const { moved, got } = readEarlier(text, { earlier: [DECISION_BLOCK, QUESTION_BLOCK] }, root);
  // the rest as it stands
}

// in `rewrite`, in place of the last line:
  const root = stray ? "iadd" : "earlier";
  return inside === "decisions.md" ? decisionsMoved(text, root) : fencesMoved(text, "kept", root);
```

The fix pass also owes a case in `apps/desktop/test/records-migration.test.ts`, beside the case at `:493`. It writes a round record of IADD's root whose one block is refused and whose prose shows a top-level fence opened by three backticks and `seal`, and runs it under each opener. Under each, the plan is blocked with "its blocks would read otherwise in IADD's form than in the earlier one" at that record. The case must be seen red against `3b0181b43`, where the `aicd` run is not blocked. The S8 correction row of `frame/plan.md` *Judgments of the run* names the record of the earlier form and the record of IADD's root with no `seal` opener. A record of IADD's root that shows a `seal` fence is the orchestrator's to add to it, so the inspector does not hold this case to S8's clause "the plan refuses nothing it did not refuse before".

```iadd
verdict: fixed ea79ee568
answer: The paste-ready fix was read against the frame and the code and taken as written, since it adds a parameter to `fencesMoved`, `readEarlier` and `decisionsMoved` and no unit: `fencesMoved` takes `root` ("earlier" by default), and `rewrite` passes "iadd" for a record below IADD's root, so there an `aicd` opener stays in the moved text as an `iadd` one does, while the earlier grammar's reading (`stray` set to `unread`) still writes both as fences of no info. The comment in `rewrite` was corrected to what the code does: a record below IADD's root that holds a `seal` opener and no readable block is moved with its `aicd` openers kept, and only a record of the earlier root has them written as fences of no info; the docstring of `fencesMoved` gained the sentence on `root`. The class: `fencesMoved` is entered by `rewrite` for the earlier root (root "earlier", held by the case "moves a record in the earlier form that holds a fence opened by `aicd`"), by `rewrite` below IADD's root (root "iadd", held by the new case "blocks the plan for a record of IADD's root whose one block is refused and whose prose shows a fence of the earlier form" for both openers), by `readEarlier` for `decisionsMoved`, whose one other caller in `records-migration-texts.test.ts` keeps the default and the earlier-root reading, and by `readEarlier` for `inspectionFromGuarantee`, an earlier-root path with the default; below IADD's root with no `seal` opener `rewrite` still gives null (the case "reads a record of IADD's root opened by `aicd` whose one block the reader refuses as IADD's"), and with a readable block it still gives null (the case "reads a round IADD's form wrote under IADD's root as IADD's"). Seen red: `agentic red --from 3b0181b43 --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/records-migration.test.ts'" apps/desktop/src/daemon/records-migration.ts` ended `agentic red: red (exit 1 with the paths as 3b0181b43 holds them, exit 0 at HEAD ea79ee568; 0 of 1 paths did not stand at 3b0181b43, and 0 files of HEAD's were taken out; 17.1s)`, the new case failing. Mutation: `agentic mutate apps/desktop/src/daemon/records-migration.ts` with the `root === "earlier" || stray === "unread"` condition dropped and with `rewrite`'s `root` fixed at "earlier" ended `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.3s)`. Narrow set at ea79ee568, from `apps/desktop`: `pnpm run typecheck` exit 0; `test/records-migration.test.ts`, `test/records-migration-texts.test.ts`, `test/pr-check-records.test.ts` and `test/chain-start-refusal.test.ts` exit 0 (65 passed); `test/records-migration.test.ts` with `OWLERY_TEST_SLOW=1` exit 0 (15 passed); `OWLERY_BACKGROUND=1 pnpm run test:app` exit 0 (384 passed, 13 skipped). The range read ran as `agentic range agentory/threads/1797491844-owlery-reads-only-the-iadd-spellings --from 3b0181b43 --out <scratch>/range.txt`, which printed 413 lines, read to the last; no statement of it is contradicted by HEAD: the S8 and `chosen`-row corrections hold for both roots, and `changelog.md`'s sentence that the move writes an `aicd` fence as a fence of no info states the earlier root, which stays true.
```

## Confirmations

```iadd
confirms: round-1#2
```
What holds: the case of scenario 6 of #457 in `apps/desktop/test/chain-standing.test.ts:106-139` now merges a commit that carries `AICD-Routing:` alone and asserts the sentence `whyTookUnmerged` gives (`:138`). The round ran finding 2's break again: `standing.ts:138` passing `ROUTING_TRAILERS_READ.filter((key) => key !== "AICD-Routing")`. That case failed, `expected null to be 'Commit f8fb0a0 took 3031f88, a commit…'`, and the other 22 cases of the file and the 18 of `chain-start-refusal.test.ts` passed. The case's earlier assertion still holds the `IADD-Routing:` path. The `reset --hard ${merge}^1` puts the branch back before the first merge, so the second merge holds the `AICD-Routing:` commit alone. Executed, row 3 of `## Probes`.

What matched: the fix keeps what worked before. For a record of IADD's root whose blocks are all refused and that shows no `seal` fence, `rewrite` now gives null. That is the outcome such a record had before `c1a731a9c`, when `fencesMoved` rewrote only the `seal` opener. The probe ran this shape for a round record, a `trail/gate.md` and a `decisions.md`, each under `iadd` and under `aicd`. All six gave `earlierRecordsSays` null and a plan blocked as having nothing to move. A record of the earlier root keeps S8's reading, which the case at `records-migration.test.ts:246` holds, and the fix does not reach it. Executed, row 3 of `## Probes`.

What matched: the fix diff adds no unit and takes no new input. The inline test in `rewrite` reads the text it already reads. It decides a `seal` opener by the same exact comparison of the walk's opening lines that `fencesMoved` uses (`records-migration.ts:195`, `:351`), so the two cannot disagree on which line is the earlier opener. It holds no state between a read and a write. Read.

What matched: the fix diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. It splits no module. The case it changes in `chain-standing.test.ts` keeps every assertion it held and gains one. The one break the round ran is finding 2's break run again. Read.

The new case at `records-migration.test.ts:493` covers what no case of its group covered: a record of IADD's root opened by `aicd` whose block is refused. Its `iadd` run is the pair the frame's chosen row asks for. The fix pass's `seen red` claim for it, made with `agentic red --from 93aaa0f88`, agrees with round 1's probe at `4c52ca881`, which gave that record the earlier form's sentence and a move. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's subject that runs a work item's chain (`ChainRunSubject`), and this round's fix range does not touch it, so it stands at round 1's 918 lines, one docstring line over the merge base.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line, so no case candidate was judged.

## Nits

| What differs | Location |
|---|---|
| The `chosen` row of the move says the move "treats an `aicd` opener as it treats an `iadd` one". The S8 correction row has the move refuse a record of the earlier root holding an `iadd` fence, and write an `aicd` fence there as a fence of no info. That correction row names S8 alone, so the `chosen` row still states the reading it set aside for the earlier root. Finding 1 holds the row for records of IADD's root, where it is the decision a reader acts on. | `agentory/threads/1797491844-owlery-reads-only-the-iadd-spellings/frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified`, as `gaps.md` labels it with the orchestrator named. This round ran only its probe and finding 2's break, in one command. | `apps/desktop/test/` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-chain-run.ts`, 918 lines, past the guide of 800, and 917 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; printed nothing. |
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts test/chain-standing.test.ts test/chain-start-refusal.test.ts`, in `<root>/apps/desktop`, with the probe copied from `<scratch>/test_tmp_round2.test.ts` and the call at `apps/desktop/src/daemon/chain/standing.ts:138` edited to pass `ROUTING_TRAILERS_READ.filter((key) => key !== "AICD-Routing")`; the probe removed and the edit restored after the run | exit 1. The probe's 8 cases ran on records of IADD's root on the branch `feature`. A round record with a blank line in its one block, a `trail/gate.md` with an unknown key in its run block and a `decisions.md` with an unknown key in its block, each under `iadd` and under `aicd`: `earlierRecordsSays` gave null, and the plan was blocked as having nothing to move. A round record with a refused block and a top-level `seal` fence: under each opener `earlierRecordsSays` gave the sentence that the directory holds records the AgenticSeal plugin wrote. Under `iadd` the plan was blocked with "its blocks would read otherwise" at `round-1.md`. Under `aicd` the plan held the move of `round-1.md` in place, `rewritten: true`, with `blocked` null. Against the break, the scenario 6 case of `chain-standing.test.ts` failed, `expected null to be 'Commit f8fb0a0 took 3031f88, a commit…'`; 22 other cases there and 18 in `chain-start-refusal.test.ts` passed. |
