# Review round 2: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 99aeed1f7, fixes 92a96a27d..99aeed1f7
```

The verifying round over fix pass 1. `<clone>` is the round's own clone at the target, and `<scratch>` is the round's scratch directory. The round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `leftStepsOf` (`apps/desktop/src/daemon/chain/answers.ts:84-90`) and `rulingsOf` (`apps/desktop/src/daemon/chain/judgments.ts:377-383`) put "Take this action: " before an action that would open as a finding's step. The two `spoof` rows of round 1's probe now give the merge one step to wait for, where they gave none. Four openings, each behind eleven prefixes, through both ways, were written with `withStep` and read back with `readDecisionRecord`: 40 were written, 48 were refused by the reader before a step stood, and none of the 40 read as a finding's step. The prefixes were none, a byte order mark, a zero-width space, a line separator, a no-break space, control characters, bold, and mixes of them. The value is trimmed as the record writes it, so a write takes nothing off the opening that the guard did not see. Without either guard, or without the trim, a case fails. Every other writer of a step gives Owlery's own words at the opening.

```aicd
confirms: round-1#2
```
What holds: the placeholder is `(a path of this machine)` at its one place in the code (`apps/desktop/src/renderer/view/kept-findings.ts:52`). The probe that reads a body for an open tag finds none, and the text a reader sees holds the words. With the old placeholder put back, a case of `apps/desktop/test/kept-findings.test.ts` fails.

```aicd
confirms: round-1#3
```
What holds: each of the six forms gives one step that files an issue (`apps/desktop/src/daemon/chain/met-findings.ts:75-89`). The generated forms were 20 ways to write a key, under 24 first lines, in the answer of each of the five roles. With the key plain, in bold, as code, in italics, in capitals, behind a list marker or with a space before its colon, a finding is taken under each first line but one that opens a block of another kind Owlery reads for that role. Ten blocks of other kinds, in six layouts and for each role, stayed in the answer unchanged. A quotation of a finding's block in a longer fence, between tildes, in a comment or in a difference gave no step.

```aicd
confirms: round-1#4
```
What holds: the two breaks of round 1, each alone, are now red (`apps/desktop/test/chain-met-findings.test.ts`), and the baseline passes.

What matched: the body of a new pull request. `bodyRecords` (`apps/desktop/src/daemon/github.ts:604`) leaves out what `isFindingStep` tells and keeps each other step that stands `left`, one opening "Take this action: " among them, so the body, the merge and the view decide by one predicate. A break that lists every step, and one that lists the step of a review's follow-up issues alone, are each red. No document in either language and no text of a role says that the body lists a finding's step: `agents/inspector.md`, `docs/aicd.md` and `docs/architecture.md` each say it does not. `pr-check/` asks for no step in a body.

What matched: the reader of blocks. The guard for a fence above the first key, the kinds of the role, the reading of a line separator as a space, and `costs:` beside `where:` or `shown:` are each held by a case, since each break alone is red.

One subject: `apps/desktop/src/daemon/github.ts` The one added line is an import for the filter of the body's records, and composing the body it sends is part of the file's reach to GitHub.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The added lines define one more kind of block beside the others, and the file holds the kinds and their one reader.

One subject: `apps/desktop/src/renderer/index.html` The two added lines are the form of a button in a step's row and of the new section's head, in the sheet that holds the window's styles.

One subject: `apps/desktop/test/screenshots-views.ts` The added lines are one more view of the list of views a screenshot run captures.

The lines of `case-candidates.mjs --new` are the five of round 1, and each stands:

- `left-steps.test.ts:180`, `:285` and `:395`, paired with each other, with `included-paths.test.ts:75` and with `cut-files-merge.test.ts:204`: tables whose titles are `%s` alone, and the added row holds what no other row does.
- `finding-step-merge.test.ts:16`, `unasserted`: it ends on a wait for one merge call, which never comes where a finding holds the merge.
- `screenshots.ts:13`, `VIEWS` unreached: the run of the screenshots reads it.

## Nits

| What differs | Location |
|---|---|
| The row tells of a round's record alone, and a block that opens with `closes:`, `account:` or `no-merge:` in the answer of a crafter's phase, or with `rules:` in an answer that rules on nothing, has no reader at that stage either. In place of the last sentence: "Outside the record, or at a stage whose answer Owlery reads no such block from, nothing reads it, so the finding in it is not seen." | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint | `gaps.md` row 1 | the broad run |
| The run of the screenshots, which the round did not take | `apps/desktop/test/screenshots.test.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_probe.cjs` and `node <scratch>/test_tmp_tag.cjs`, over the target's sources bundled with esbuild | the six forms give one step each, the two `spoof` rows `steps: 1`, and no body holds a tag |
| `node <scratch>/gen.cjs`, 2,400 generated blocks and 300 blocks of other kinds | as the third confirmation says. With every key behind a no-break space, a zero-width character, a heading's mark, a tag of HTML or in a table, or with a wide colon, no step is made, and with the first key alone behind a no-break space or a zero-width character, one is |
| `node <scratch>/gen2.cjs`, 88 openings of an action and 13 quotations and fences of other languages | none read as a finding's step. A fence of another language whose lines hold both `met:` and `costs:` as keys gives a step, as the rule of the module says and as it did at round 1 |
| `agentic mutate` on `daemon-chain-stage.ts` with the two breaks of round 1's finding 4 | 2 red, the baseline passed |
| `agentic mutate` on `answers.ts` (2), `judgments.ts` (1), `github.ts` (2), `met-findings.ts` (4) and `kept-findings.ts` (1) | 10 red, none survived |
| `node build.mjs`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/adoptions-dialog.test.ts test/inspection-sheet-view.test.ts test/shared-github-dialog.test.ts` in `<clone>` | 3 files, 11 cases, all pass |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the lines judged under *Confirmations* |
