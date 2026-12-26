# Review round 3: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 4e43d9adf, fixes 06f6d0cb5..4e43d9adf
```

The verifying round over the pass that answered the withheld inspection of `06f6d0cb5`. `<clone>` is the round's own clone at the target, and `<scratch>` is the round's scratch directory. Round 2 left no finding to confirm. Neither finding below reopens or follows an earlier one, so each opens a chain of its own and no chain is at its third finding.

## Findings

### 1. A finding that closes loses its cost, its way and its place where a plain fence below it stays open, and one that never closes still turns a quoted example into an action

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/met-findings.ts:130-144`, `apps/desktop/test/met-findings.test.ts`
evidence: executed `node <scratch>/test_tmp_real.cjs`, the rows `cut` and `extra`, and `node <scratch>/test_tmp_show.cjs Bc UQL`
```

Why it matters: the new end at the first blank line reads one state where two stand.

- A block with a blank line between its keys that does close, above a plain fence that never closes, is cut at the blank line. The step then holds `met:` alone, and `costs:`, `how:`, `where:` and `shown:` are dropped from the step with no word, where the code before this pass held them. The person reads a step to file with no way to come to the defect. Of 41,356 generated answers of two to four parts, the target cuts such a finding in 709, and the code before the pass did in 2.
- A block that never closes, above an example in a plain fence of four backticks, takes the example's opener for its closer. The quoted `leaves:` block is then live: a step nobody asked for stands before the person and holds a delegated merge. Where the role left no other fence open, that is so in 572 of the answers, and an action or a question between two examples is lost in 2. The code before the pass did this too, and it is the state of the inspection's third note under a fence that note does not name.

Both states need a role's slip, so it is no `must`. The code below tells them apart: a key below the blank line belongs to a finding that closes, and a closer longer than its opener opens a quotation. With it, in `<clone>`, no answer loses or gains an action or a question unless the role left another fence open, and 2 findings are cut, as before the pass.

In place of the comment and the block from `// A finding whose fence never closes` to the line above `const content`:

```ts
      // A finding whose fence never closes is closed by the first line of a plain fence below it, whose last line then opens one over the blocks after it. So the finding ends at its first blank line where a fence with no word below would stay open, or where a closer longer than its opener opens a quotation there. A finding with a key below that line does close.
      const blank = lines.findIndex((each, index) => index > at && index < extent.end && stripped(each) === "");
      if (extent.closed && blank !== -1 && !lines.slice(blank, extent.end).some((each) => KEYED.test(bare(each))) && handsOver(lines.slice(at + 1, blank).map(bare), wordOf(line, opener), role)) {
        const longer = (index: number, { length }: Fence): boolean => (fenceOpener(bare(lines[index] ?? ""))?.length ?? 0) > length;
        const below = (from: number): number => lines.findIndex((each, index) => index >= from && fenceOpener(bare(each)) !== null);
        let open = longer(extent.end, opener);
        for (let from = below(extent.next); !open && from !== -1; ) {
          const plain = fenceOpener(bare(lines[from] ?? ""));
          if (plain === null || wordOf(bare(lines[from] ?? ""), plain) !== "") break;
          const { end, next: after, closed } = extentOf(lines, from, plain);
          open = !closed || longer(end, plain);
          from = below(after);
        }
        if (open) Object.assign(extent, { end: blank, next: blank, closed: false });
      }
```

The case, above the table that opens with `["above its heading"`:

```ts
  it("keeps each line of a finding that closes above a plain fence that never does, and reads no action out of an example below a finding that never closes (S3)", () => {
    const leaves = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
    const blank = metFindingsOf(`${LOSES.replace("costs:", "\ncosts:")}\n\`\`\`\nnode archive.mjs\n`, "crafter");
    expect(blank.steps.map(({ how }) => how.includes("costs: loses"))).toEqual([true]);
    const open = LOSES.replace(/```\n$/u, "");
    for (const between of ["", "```\nnode archive.mjs\n```\n\n"]) {
      const { steps, rest } = metFindingsOf(`${open}\n${between}\`\`\`\`\n${leavesBlock("An example.", "`x`", "It is quoted.")}\`\`\`\`\n\n${leaves}`, "crafter");
      expect(steps).toHaveLength(1);
      expect(leftStepsOf(rest).map(({ does }) => does)).toEqual(["Publish the page."]);
    }
  });
```

```aicd
verdict: fixed 32ef5de80
answer: Both states read as the finding asks: a finding with a key below its first blank line keeps each line, and one that never closes ends at that line where its closer, or the closer of a plain fence below, is longer than its opener. Written differently from the paste: the block is judged once as a finding, and one loop then walks its own fence and the plain fences below it, so the second judgment of the lines above the blank one and the two helpers are gone. Over the round's 41,356 generated answers and the 14 of one part, its steps and its rest equal the paste's in every one. The round's case is taken, and aaf4450e3 adds a finding with no blank line whose last line bears no key, and one whose blank line stands last, for two conditions that no case watched. What is left, a second fence the role left open and a key below the blank line of a finding that never closes, is in `gaps.md`.
location: `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md`
```

### 2. The changelog says that no finding's words stand in a body, and the body lists each finding of a review round by its title

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/changelog.md:18`
evidence: read `apps/desktop/src/daemon/github.ts:625-629`, and executed `node <scratch>/test_tmp_body.cjs`
```

Why it matters: the sentence said "nothing a role met outside its work" and now says "no finding's words". `github.ts#findingText` writes each round's findings into the body of a work item's pull request, with title, places and close, those put off to a follow-up issue among them. The same paragraph speaks of a review's follow-up issues, so a reader takes the review's findings to be left out, and may let a public pull request open on that word. The settle's body also gives the `item:` line of each open row of `gaps.md` as a role wrote it (`closing-memo.ts#memoKeeps`), which the list of a role's own texts leaves out. The code is as the work means it, and the sentence alone is wrong.

In place of the paragraph's first sentence, and of the one that opens "A changelog, a commit message":

```md
**Owlery adds nothing a role met outside its work to the body of a pull request it opens, and the branch still shows it.**

A changelog, a commit message, an open row of a closing memo and the account of a settle are a role's own text, which Owlery posts as the role wrote it. What a review round found in the work itself stands by its title in the body's inspection sheet, as before.
```

```aicd
verdict: fixed 5250acff7
answer: The first sentence is the paste's in substance and speaks of what a role met outside its work. The review's findings are named by where they stand, and the list of a role's own texts also names a decision, an open question, an action left for the person and an inspector's verdict, which the bodies give as written too. The same claim is corrected in `gaps.md`, in the frame's judgment and in *Out* of the frame's design. A last commit has the changelog say that the committed record holds each finding a role handed over, since a failed stage's is not there.
location: `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/plan.md`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/design.md`
```

## Confirmations

What matched: the first ground of the withheld verdict is closed. Over a repository git made, `settleBody` and `judgedBody` name a step that keeps its directory by its id, its line and its record, and hold neither the finding's words nor a path. Taking out `posts` for a step, for a refused line, or its reading in the body is each red (`apps/desktop/test/settle-removal.test.ts`).

What matched: the second ground is closed. In `docs/product.ko.md:58` the reason stands behind the filing step again, as in the English edition, and the sentence on a kept finding follows both.

What matched: the note on a failed stage is closed, in `changelog.md`, `gaps.md` and `frame/design.md`. The note on an unclosed finding is closed for the form it names, a plain code fence below, and finding 1 holds the form it does not name.

What matched: the other texts Owlery writes. The body of a work item's pull request leaves the steps out; the body of a release's pull request lists the titles of merged pull requests; the subjects of the stages' commits and of the settle's commit are fixed words with a number; the issue of a carry holds a reversed decision at a person's press. None reads a finding's step. The decisions, the reversals and the open questions stand in the bodies as before this work.

What matched: the row of a refused line tells enough. It stands under its directory and gives the line and the file, and the window's plan (`apps/desktop/src/renderer/view/settle.ts:51`) gives the reason with the line's words.

What matched: `docs/architecture.md:634` and its Korean edition say one thing, and the code does it.

One subject: `apps/desktop/src/daemon/github.ts` The one added line is an import for the filter of the body's records, and composing that body is part of the file's reach to GitHub.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The added lines define one more kind of block beside the others, and the file holds the kinds and their one reader.

One subject: `apps/desktop/src/renderer/index.html` The two added lines are the form of a button in a step's row and of the new section's head, in the sheet that holds the window's styles.

One subject: `apps/desktop/test/screenshots-views.ts` The added lines are one more view of the list of views a screenshot run captures.

The lines of `case-candidates.mjs --new` are the five of rounds 1 and 2, and each stands for the reason given there: the three `paired` lines are tables titled `%s` whose added row no other holds, `finding-step-merge.test.ts:16` ends on a wait for one merge call, and the run of the screenshots reads `VIEWS`.

## Nits

| What differs | Location |
|---|---|
| "Nor does a finding a role wrote as prose" now follows the sentence on the commit that is made later, so it denies nothing. Put the sentence that opens "One case differs" last in the paragraph | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/changelog.md:14` |
| The row says that no body gives "a finding's words". In its place: "the words of a finding a role met outside its work" | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/frame/plan.md:65` |
| The row's list of what Owlery posts as the role wrote it lacks the open rows of a closing memo | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint at the target | `gaps.md` row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_fuzz.cjs`, 41,160 answers of three and four parts from 14 parts: findings closed, unclosed and with a blank line, fences plain, with a word, of tildes and longer, each closed or open, prose, an action, a question and a close | no finding is lost that the code before the pass kept |
| `node <scratch>/test_tmp_real.cjs`, those answers and the ones of two parts, read by `leftStepsOf` and `asksOf` and held against the same answer with its findings taken out by hand | answers that gain an action or a question: 855, before the pass 755, with finding 1's code 78. That lose one: 124, 264 and 41. With a finding cut: 709, 2 and 2. No answer stops the stage that did not without its findings |
| finding 1's case in `<clone>`, `node scripts/test-in-electron.mjs test/met-findings.test.ts` | red at the target, and 45 of 45 pass with finding 1's code; both were taken back |
| `node <scratch>/test_tmp_body.cjs` | the first confirmation, and the `item:` line of finding 2 |
| `agentic mutate` on `settle.ts` (2), `release-settle.ts` (1) and `met-findings.ts` (2) | 5 red, none survived |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the lines judged under *Confirmations* |
