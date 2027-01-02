# Review round 3: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: d535274066946d90d925a86e8fb3ec30ee182a94, fixes 51f39d06a..d53527406
```

The finding shows in the texts of the script below. It ran from the repository's root in a clone at the base 129da2945, at the target, and at the target with the rule of finding 1.

```python
import sys
sys.path[:0] = ["pr-check/lib", "pr-check/skills/code-review/scripts"]
import chain_check, lines
F = "`" * 3
found = [F + "aicd", "severity: must", "location: `a.ts`", F]
close = [F + "aicd", "verdict: rejected", "answer: No.", F]
head = ["# Review round 1: x", F + "aicd", "target: 0123abc against main", F, "## Findings", "### 1. A",
        *found, "A close would read:"]
texts = {
    "1": head + [F + "`md", *close, F],
    "2": head + [F + "`md", *close],
    "3": head + ["~~~md", *close, F],
    "4": head + [F + "``md", *close, F + "`"],
    "5": head + ["- " + F, F + "`md", F, *close, F + "`"],
    "6": head + [F + "`md", *close, F + "`"],
}
for name, text in texts.items():
    got = chain_check.round_read(lines, "\n".join(text), "round-1.md")
    print(name, [(f.number, f.verdict[0]) for f in got.findings], [(n, why[:88]) for _, n, why in got.errors])
```

| Text | What stands above and around the quoted `verdict: rejected` | At the base | At the target | With the one rule |
|---|---|---|---|---|
| 1 | a fence of four backticks closed with three | finding 1 `open`, the record refused at line 12 | finding 1 `rejected`, nothing refused | line 13 refused |
| 2 | a fence of four that is never closed | `open`, refused at line 12 | `rejected`, nothing refused | line 13 refused |
| 3 | a fence of tildes closed with three backticks | `open`, refused at line 12 | `rejected`, nothing refused | line 13 refused |
| 4 | a fence of five closed with four | `open`, refused at line 12 | `rejected`, nothing refused | line 13 refused |
| 5 | a closed fence of four that holds a lone line of three, below a fence of three on a list mark's line that never closes | `open`, refused at line 12 | `rejected`, nothing refused | line 15 refused |
| 6 | a closed fence of four, as the roles ask | `open`, nothing refused | as at the base | as at the base |

## Findings

### 1. A quoted `verdict: rejected` still closes an open `must` with no word, after one slip of the pen: a fence of four backticks closed with three

```aicd
severity: must
kind: decision changed
location: `apps/desktop/src/daemon/record-lines.ts:288`, `apps/desktop/src/daemon/record-lines.ts:312`, `pr-check/lib/record_lines.py:390`, `pr-check/lib/record_lines.py:418`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`
evidence: executed the script above at 129da2945, at the target and with the one rule
reopens: round-2#1
recurs: round-2#1
```

Why it matters: the review quotes how a close would read, and types three backticks where four were owed. Owlery then takes the example for the close, the finding that blocks the merge stands as rejected, and neither the daemon nor the pull request check says anything. The release a person has now refuses that record with its line. A quoted `confirms:` in such a fence confirms a fix the same way: `roundRecordOf` stopped on it at the base and accepts it at the target.

The unit is `recordLines` and its port `record_lines`. The close of finding 1 of round 2 does not hold for its class: its own text is refused now, but text 5 is the same harm in the same place, an example in a closed fence of four that closes a `must`. It is the shape of the fix pass's 400 texts, which `gaps.md` states. The other four texts come of the build phase and not of a fix pass. S9 and H3 of the frame say that a longer fence, or one of tildes, that never closes "holds its own line alone", the code does as they say, and neither round 1 nor round 2 asked what that does to a quotation. Nothing about a longer fence differs from the fence of three for which `frame/plan.md` changed that decision on 2026-12-31: "Reading the block can close an open `must` or confirm a failed fix in silence, and refusing it names the line and what to change." The issue's third *Done when* item asks that a record that cannot be read fails with its line.

`gaps.md` *Not done* says that an example is read as the record's own only where "each takes several slips or odd fences in one record". Texts 1 to 4 take one. Whoever weighs the limit by that sentence weighs it wrongly.

**One rule ends the class.** A block is read only where Markdown has no fence open at its line. It is passed over in silence only in a closed longer fence at the line's start where nothing is odd, and refused at its line anywhere else in a fence. Two blocks that Markdown does show stay refused, since a slip explains them better: one that the end of a list alone parts from a fence whose closing line stands below it, and one between a fence of three that holds another's opener and a bare one that never closes. Built in both readers in the round's clone, it gives:

| Measured | At the target | With the one rule |
|---|---|---|
| Texts of up to six of eleven pieces whose fences all close and that hold a block, 206,125 by the round's count: an example read as the record's own | 388, of them 376 with nothing refused | 0 |
| Of the same: refused | 93,160 | 96,803 |
| Of the same: read clean at the target and refused by the rule | | 3,791. In 1,204 of them Markdown shows a block as text. In 2,587 it shows every block, and each of those holds a fence that opens on a list mark's line |
| Texts that leave a fence open, 631,480: an example read as the record's own | 255,715, of them 243,127 with nothing refused | 0 |
| Of the same: a block Markdown shows is passed over with no word | 476 | 0 |
| Of the same: a block Markdown shows is refused | 22,076 | 14,803 |
| Records of sound prose the base reads clean, 10,731 of 64,000: refused | 190 | 0 |
| Records of three findings with one of 22 shapes of a fix after each, 10,648: a finding lost with no word | 188 | 132, each at the record's end |
| Of the same: read whole | 4,730 | 1,782. The base refused each of the 3,404 it newly refuses, and each holds a longer fence or one of tildes that is left open or closed with too few marks |
| The history, 10,506 texts, 1,627 of them round records: a block, a refusal or a notice that changes | | none |
| Lines of `record-lines.ts` and `record_lines.py` | 353 and 503 | 297 and 412 |
| 40,000 lines and more of fences that close none of each other | 1.7 s | 0.08 s |

What a person pays: a review that leaves a fence of four or of tildes open above a finding, or a compiler's underline of tildes outside a fence, fails again, with its line, as it does at the base, and as it does at the target for a fence of three. A plan's `build-after:` block below such a fence, which the base read, is refused too, with its line. No text of the history changes by it.

What goes: `markdownFences`, `shortEnds`, `unevenIn`, `closes`, `nextBare`, `inShort`, and the signs `strays`, `uneven`, `lone`, `ended`, `listFence`, `open` and `candidate`, with their like in Python. The sentences `inShortFenceSays` and `inUnevenFenceSays` become `inFenceSays` and `inOddFenceSays`, which name a fence and not its three backticks. `mayBeExampleSays` stays.

The rows of `apps/desktop/test/record-lines.test.ts`: of the 89, 56 stand as they are, 18 keep their result with another sentence, and 15 change theirs:

- Read before and refused now: "a fence of tildes left open"; "a longer fence left open above one behind a list mark, which closes none"; the block below in "a quotation above a comment and a fence left open of another character", in "a block in a longer fence in a list" and in "a block between two longer fences where a third pairs with neither".
- Passed over before and refused now, since a fence of the text never closes: the quotations "above a longer fence left open in a list", "whose fence names a language, below a longer fence left open", "above a longer fence that names a language and is closed with three backticks", "below a longer fence behind an indent that holds a lone fence", "above a bare fence in a list that is left open", and the one above a comment again.
- Refused before and read now, as Markdown shows them: "below a longer fence that closes one of three backticks, above another longer one", "in a longer fence behind a tab", "in a longer fence behind four spaces".
- Refused before and passed over now, as Markdown quotes them: "in a longer fence below one closed with three backticks", and the first block of "between a longer fence left open and one closed with three backticks".

Thirteen rows come new: one for each of texts 1, 2, 3 and 5, one for a longer fence that the closing line of a fence in a list opens, and eight for conditions that a break left standing. Of 26 breaks of the new lines, 21 fail a row then. The other five changed no text of up to six of the eleven pieces. One of them, the openers of blocks that `alone` leaves out, is needed by one text of the history, and the other four may be needless. A case of `round-record.test.ts` holds that no close is taken from the shapes of texts 1 to 4, and it is red at the target. Four cases elsewhere used an open fence of tildes as harmless prose and take a closed one, a row of `record-blocks.test.ts` is refused with its line, and `prerequisites-record.test.ts` gains the open one as a row that is refused with its line.

The rule in the daemon's words. The port holds the same steps, and 300,000 generated texts and 40,000 generated round records read alike in both:

````ts
/** A fence as Markdown has it: its lines, the last the text's length where it never closes. */
interface Fence extends PlacedBlock {
  run: Run;
  /** Whether the fence opens at the line that ends one of its character in a list, so the writer may have meant its end. */
  ends: boolean;
}

/**
 * The fences of a text as Markdown has them, each block among them, past the
 * comments, whose last line `pastComment` gives for their first. A fence
 * ends at the first bare run of its character below it that is as long, and
 * one in a list also above the first line indented less than its item, so a
 * closing line at the line's start opens a fence of its own there. A block
 * that never closes ends above the next one's opener.
 */
function fencesOf(lines: readonly string[], runs: readonly (Run | null)[], opensBlock: (index: number) => boolean, pastComment: (index: number) => number): Fence[] {
  const fences: Fence[] = [];
  // How far the text of each list item that is open is indented, and the fence that is open with its own item's indent.
  const items: number[] = [];
  let open: Fence | null = null;
  /** Whether the next fence line below the block opened at a line can end the fence of a list above it, which then may quote the block. */
  const endsBelow = (run: Run, opener: number): boolean => {
    let at = opener + 1;
    while (at < lines.length && !BLOCK_CLOSER.test(lines[at] ?? "")) at += 1;
    const next = runs.slice(at + 1).find((each) => each !== null) ?? null;
    return next !== null && next.bare && !next.marked && next.character === run.character && next.length >= run.length;
  };
  let base = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (stripped(line) === "") continue;
    const run = runs[index] ?? null;
    const indent = columnsOf(/^[ \t]*/u.exec(line)?.[0] ?? "");
    let ends = false;
    if (open !== null && (indent < base || (opensBlock(open.first) && opensBlock(index)))) {
      open.last = opensBlock(index) && !opensBlock(open.first) && endsBelow(open.run, index) ? index : index - 1;
      ends = run !== null && run.bare && run.character === open.run.character && run.length >= open.run.length;
      open = null;
    }
    if (open !== null) {
      if (run !== null && run.bare && !run.marked && run.character === open.run.character && run.length >= open.run.length && run.width <= base + 3) {
        open.last = index;
        open = null;
      }
      continue;
    }
    const past = pastComment(index);
    if (past > index) {
      index = past;
      continue;
    }
    while (indent < (items.at(-1) ?? 0)) items.pop();
    const prefix = containerOf(line);
    if (!prefix.includes(">") && stripped(prefix) !== "") items.push(columnsOf(prefix));
    base = items.at(-1) ?? 0;
    if (run === null || run.width > base + 3) continue;
    open = { first: index, last: lines.length, run, ends };
    fences.push(open);
  }
  return fences;
}

// In `recordLines`, after `misplaced` and `isWord`:
  /** The comments that open at a line's start outside every fence and close below, by their first line. */
  const comments = new Map<number, number>();
  const fences = fencesOf(lines, runs, opensBlock, (index) => {
    const last = leftStripped(lines[index] ?? "").startsWith(COMMENT_OPENER) ? (nextEnd[index] ?? count) : count;
    if (last === count) return index;
    comments.set(index, last);
    return last;
  });
  const opensAt = new Map(fences.map((fence) => [fence.first, fence]));
  const never = fences.find(({ first, last }) => last === count && !opensBlock(first));

  /** A fence of three backticks that closes and holds a line that would open another. Where a bare one below never closes, that may be the first one's end, and what stands between them its text. */
  const nested = fences.find(({ first, last, run }) => isShort(run) && last < count && !opensBlock(first) && runs.slice(first + 1, last).some((each) => isShort(each) && (!each.bare || each.marked)));
  const mayEnd = nested !== undefined && never !== undefined && isShort(never.run) && never.run.bare && !never.run.marked;

  /** The line that says a longer fence may be no quotation: one inside it that would open another, a fence of three there that pairs with none, or a fence of the text that never closes. A fence closed with another length than its own leaves one of them. */
  const oddOf = ({ first, last, run, ends }: Fence): number | undefined => {
    if (ends) return first;
    const alone: number[] = [];
    for (let at = first + 1; at < last; at += 1) {
      const each = runs[at];
      if (each === null || each === undefined) continue;
      if (!each.shifted && each.character === run.character && each.length >= run.length) return at;
      if (!isShort(each)) continue;
      if (alone.length > 0 && each.bare && !each.marked) alone.pop();
      else alone.push(at);
    }
    return alone.find((at) => !opensBlock(at)) ?? never?.first;
  };


// In its loop, at a line that opens a block:
      const fence = within !== null && index <= within.last ? within : null;
      const why =
        last >= stop ? NO_CLOSER
        : index < comment.last ? inCommentSays(comment.first + 1)
        : fence === null ? (mayEnd && nested.last < index && index < never.first ? mayBeExampleSays(nested.first + 1, never.first + 1) : null)
        : fence.run.shifted && !isShort(fence.run) ? inListFenceSays(fence.first + 1)
        : inFenceSays(fence.first + 1);

// In its loop, at any other line, after the sign of an opener with something before it:
    const fence = opensAt.get(index);
    if (fence === undefined) continue;
    const quotes = !isShort(fence.run) && !fence.run.shifted;
    const holds = (nextOpener[index] ?? count) <= fence.last;
    if (fence.last === count || (holds && !quotes)) {
      within = fence;
      continue;
    }
    for (let at = index; at <= fence.last; at += 1) {
      shown[at] = "";
      if (!quotes && at > index && misplaced(at, true)) refusals.push({ index: at, why: MISPLACED });
    }
    if (holds) {
      quotations.push({ first: index, last: fence.last });
      const odd = oddOf(fence);
      for (let at = nextOpener[index] ?? count; odd !== undefined && at < fence.last; at = nextOpener[at + 1] ?? count) {
        refusals.push({ index: at, why: inOddFenceSays(index + 1, odd + 1) });
        opened.push(at);
      }
    }
    index = fence.last;
  }
````

The sentences that follow it:

| Where | What to put |
|---|---|
| `docs/aicd.md` and `docs/aicd.ko.md` *The record blocks* | for "below a fence of three backticks that Markdown still has open there, between two such fences that can hold it, in a longer fence in a list, or in a longer fence where another fence was left open or closed with another length than its own": "below any fence that is still open there, in a longer fence in a list, or in a longer fence where another fence was left open or closed with another length than its own. A block is refused too where a slip is likelier than what Markdown shows: below a fence in a list that a line under the block would close, and between a fence of three backticks that holds another's opener and a bare one that never closes" |
| `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`, third point | for "one below a fence of three backticks that is still open there": "one below a fence that is still open there, or in a list and closed only under the block" |
| `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not done* | the paragraph that opens "Two more were left on the orchestrator's word" goes whole, since the rule leaves neither |
| `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md` S9, S11 and H3, and the row of 2026-12-31 in `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md` | the orchestrator's: any fence that never closes refuses the blocks below it, and a longer fence behind four spaces or a tab is code to Markdown and quotes nothing |

```aicd
verdict: fixed be9c2c656
answer: The one rule, in both readers: a block is read only where Markdown has no fence open at its line, passed over with no word only in a closed longer fence at the line's start with nothing odd about it, and refused at its line anywhere else in a fence. The round's patch was taken as a proposal and changed, so the code is not its text. Three of its conditions that no text needed are out: the question whether the fence of three that holds another closes, the question whether the block stands above the fence that never closes, and the separate handling of a line of tildes behind more than three spaces, which the width decides. The openers of blocks left out of the lone fences are needed, and held by "a quotation of an opener alone". Beyond the patch, an opener on a comment's own first line or behind its end is refused as misplaced, and an example in a longer fence of a list item's text is refused where the patch passed it over. Texts 1 to 3 are held in both readers by the three rows that open "a block quoted in a fence of", texts 1 to 4 in the daemon's by "takes no close out of an example whose longer fence is closed with too few marks or never, and refuses it at its line (S11 of #2104)" of `round-record.test.ts`, and text 5 by "a block below a lone fence of three backticks in a longer fence, below one on a list mark's line that never closes"; all are red with the target's readers. Each path of `recordLines` and `record_lines`, by its row: no fence open, "a fence left open above one that closes"; a fence of three open, closed or not, "a block between a fence left open and a bare one" and "a block below a fence of prose left open, with no bare fence below it"; a longer fence or one of tildes that never closes, "a block quoted in a fence of four backticks that never closes" and "a block below a fence of tildes left open"; a closed longer fence with nothing odd, "a fence of four backticks"; one with a line that would open another, "a block between a longer fence left open and one that closes"; one with a lone fence of three, "two blocks in a longer fence that holds a lone fence of three backticks"; one a list's fence may end at, "a block in a longer fence that the closing line of one in a list opens"; one while a fence of the text never closes, "a quotation above a longer fence left open in a list"; one in a list, "a block in a longer fence in a list"; one a list's end parts from its closing line, "a block in a longer fence of a list item's text, which the list's end parts from the closing line below it"; a block a fence of three that holds another may quote, "the second of two blocks below a fence left open"; one in a comment, "a block inside a comment"; one that never closes, "a block that never closes above another"; an opener behind something, "an indented opener"; and an opener misspelt, "a fence like a block and not one, beside a block". What the replaced code handled and the rule keeps, by its row: the lines a compiler draws, "a line of tildes a compiler draws under code, above and below the block"; a quotation that holds pairs, "a quotation that holds fences of three backticks that pair"; the headings a quotation hides, the case of `round-record.test.ts` on a finding between two lines of tildes. What it drops: a longer fence or one of tildes that never closes held its own line alone, which is the defect; and a block between two longer fences behind a tab or four spaces was refused, and is read now, since Markdown opens no fence there. An example that one slip leaves outside every fence is still read as the record's own, since Markdown shows it as a block: 2,360 of 38,601 generated texts with at most one slip, 9,316 at the target and 203 at the base. `gaps.md` *Not done* says so, and its paragraph on two more misreadings is gone. Statements corrected in place: S9, S10, H3 and the row on `record-blocks.test.ts` of `frame/design.md`, S11 being true as it stood, a row of 2027-01-01 in `frame/plan.md` *Judgments of the run*, three points of `trail/phases/phase-2.md`, the changelog, both editions of `docs/aicd.md`, and two texts of the role bundle. Mutants: 2 of `prerequisites-record.ts`, 2 red; 60 of `record_lines.py`, 60 red; 76 of `record-lines.ts`, 74 red. One of these ended with no verdict at its 60 s and is red against the table's rows in a run of its own; the one that survived looks for a block's closing line past the next opener, and is equivalent, since the block is refused with the same words either way. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/record-blocks.test.ts`: the Python readers, each run to its end; none in `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/records-migration-texts.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: readers and texts of the repository
location: `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/trail/phases/phase-2.md`, `apps/desktop/role-bundle/docs/forms/the-round-record.md`, `apps/desktop/role-bundle/skills/implement/SKILL.md`, `apps/desktop/src/daemon/prerequisites-record.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/records-migration-texts.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/round-record.test.ts`, `docs/aicd.ko.md`, `docs/aicd.md`
```

## Confirmations

```aicd
confirms: round-2#2
```

What holds: text 2 of round 2's script is read as at the base, in both readers. Of the round's 10,731 records of sound prose the target refuses 190, where 51f39d06a refused 454. The 190 are the two kinds the close names, an example that holds a lone line of three itself and one that opens with a bare fence of four below such a line. The one rule of finding 1 reads those too.

```aicd
confirms: round-2#3
```

What holds: text 3 of round 2's script reads findings 1 and 3 and refuses nothing. Text 4 is refused at line 13, and the sentence now offers a finding of another round the mark `>`, which `readRoundRecord` and `round_read` both read past. The added words say nothing false.

What matched: the fix pass is the diff round 2 gave, with one more ending of a sentence, two rows of the table and one paragraph of `gaps.md`. At the target the two readers agree on 200,000 generated texts, and 10,506 texts of the history read as they did at 51f39d06a.

What matched: the two sentences of `trail/phases/phase-2.md` that round 2 named as nits say what the code does now.

`node apps/desktop/scripts/case-candidates.mjs --new 51f39d06a` printed no line. `node scripts/file-sizes-notice.mjs --grew 129da2945` named no file.

Cases that drive another program:
- none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`: the Python readers, each run to its end

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app and the lint, which the round did not run | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| The script above, `python3 -B` from the root of a clone at 129da2945, at the target, and with the one rule | the table under it. The daemon's `readRoundRecord`, bundled with `esbuild`, gave the same on the same shapes |
| `roundRecordOf` on a verifying round that quotes `confirms: round-1#2` in a fence of four closed with three | stops at the base and with the one rule, accepted at the target |
| The scripts of rounds 1 and 2 at the target | each text as its round promised for its fixes |
| 1,948,705 texts of up to six of eleven lines and blocks, against `commonmark`, at the target and with the one rule | the first six rows of finding 1's table |
| 64,000 records of three kinds of prose between two blocks, and 10,648 records of three findings and 22 shapes of a fix | the next three rows |
| 10,506 texts of the history, at 51f39d06a, at the target and with the one rule | no block, refusal or notice differs. With the rule, nine versions of a `frame/design.md` differ in the lines a round's reader looks for headings in, which no reader of that file asks for |
| 300,000 generated texts and 40,000 round records through both readers with the one rule | 0 differ |
| 26 breaks of the new lines of the one rule against the 102 rows | 21 change a row, five change none |
| `node scripts/test-in-electron.mjs` in the clone with the one rule, over `record-lines`, `round-record`, `record-blocks`, `closing-memo`, `inspection-records`, `decision-record-text`, `prerequisites-record`, `record-closes`, `comment-batch`, `records-migration-texts`, and over `left-steps`, `pr-check`, `pr-check-writer`, `pr-check-records`, `pr-check-folder`, `pr-check-merged-parts`, `routing-declaration`, `settle`, `record-blocks-text`, `met-findings`, `citations`, `chain-gate`, `chain-memo` | all passed, one expected line number of the new case put right first |
| `tsc --noEmit` of the desktop app with the one rule | no error |
| `round-record` with the rule's cases and without the rule | the new case failed, and three more on the new words of the sentences |
