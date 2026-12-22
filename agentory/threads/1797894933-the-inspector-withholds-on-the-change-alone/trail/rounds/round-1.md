# Review round 1: 1797894933-the-inspector-withholds-on-the-change-alone

```aicd
target: 8abcbb493 against origin/release/next
```

This round reviews phase 1 of `frame/plan.md`. Phase 2 is not built, so its promises are judged by the round after it.

## Findings

### 1. A row split as the closing memo's rules ask is withheld, although the memo still holds every part of its item

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/inspector.md:317`, `apps/desktop/role-bundle/agents/inspector.md:325`, `apps/desktop/test/role-bundle-review.test.ts:184`, `docs/aicd.md:183`, `docs/aicd.ko.md:183`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:44`
evidence: executed `git grep -n -E 'no longer names something|names something it|names less than|names less|적은 것을 말하는' 8abcbb493 -- apps docs agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone`; read `apps/desktop/role-bundle/skills/implement/SKILL.md:476`, `apps/desktop/src/daemon/memo-unread.ts:64`
```

Why it matters: `apps/desktop/role-bundle/skills/implement/SKILL.md:481` says what a party does when a run showed only part of a row's item. The closure claims no part the run did not show, and each such part "stays open in a row of its own". Take row 4, `item: The menu and the dialog.`, and a run after the last round that showed the menu alone. The party has two ways to follow that rule, and the new paragraph withholds on both:

- It narrows row 4 to `The menu.`, closes it, and adds row 5, `The dialog.`, open. The prompt names row 4 as changed. Its line no longer names the dialog, so the bullet at line 325 makes it a `withheld` reason. The bullet does not ask whether another row holds the dialog.
- It keeps row 4's item, closes it with a closure that says the run showed the menu, and adds row 5. The record or the run does not show the whole item, so the bullet at line 317 makes it a `withheld` reason.

Nothing left the memo in either case, and the paragraph's own first sentence says the reading is for whether an item "was answered or left the memo unanswered". The only mend that clears is to put the row back open, whole, which discards what the run showed. Each such withhold costs a mend and a second inspection, which is the cost issue #1793 is about.

The build follows its frame here: S9 of `frame/design.md` states the same test, and `frame/grounding.md` weighs no split row. So the fix changes S9 too. The command above prints the statements of the narrowing test: S9, the definition, the case that pins it, and both editions of `docs/aicd.md`. The phase record's line it also prints is a quoted mutation command and is owed nothing. The search is a sample, since a statement in other words escapes it.

```markdown
- A row named as closed: read the record its `closure:` names, or, where it
  names a command, what the closure says the run showed and the case or the
  code that command runs. You run no such command. Where the command or the
  record does not show a part of the row's item, and no other row of the memo
  at the audited commit names that part, it is a `withheld` reason, naming the
  row's id and what the run or the record does show.

- A row named as one whose item changed: read its `item:` line against the
  same row's line in the memo at the commit the last round record's
  `target:` names. Where the line no longer names something it named there,
  and no other row of the memo at the audited commit names it, it is a
  `withheld` reason, naming the row's id and what it left out. Where the line
  names as much or more, or another row holds what it left out, it gives no
  reason.
```

The two bullets replace those at lines 317 and 325. An open row that holds the part is read at step 3, and a new closed row is named by the prompt's first line, so each part keeps a reader. S9, the two editions' sentence on "a row whose item names less than it did", and the pinned strings and title of the case take the same condition.

```aicd
verdict: fixed 277b0f0c4
answer: The bullets on a closed row and on a row whose item changed take the condition that no other row of the memo at the audited commit names the part, as S9 states it, and so do the pinned case with its title and the sentence of both editions of `docs/aicd.md`, which read as the `to` of `## Rule changes`. The bullet on a row that stands no more keeps no such condition. Three breaks of `apps/desktop/role-bundle/agents/inspector.md`, each of the two conditions and the clause on another row taken out, turn the pinned case red. The command of `evidence:`, run again at `185cca205`, prints `frame/grounding.md`, which names the dropped approach, this record, and `trail/phases/phase-1.md`, whose quoted mutation command names the sentence as it stood at that phase's commit; each stands.
```

### 2. The inspector has no rule for a closed row whose closure names neither a record nor a command

```aicd
severity: should
kind: frame gap
location: `apps/desktop/role-bundle/agents/inspector.md:317`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:317`, `apps/desktop/role-bundle/skills/implement/SKILL.md:464`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md:44`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md:42`
```

Why it matters: the bundle's own example of a closed row reads `closure: seen on screen, session of 2026-08-25` (`skills/implement/SKILL.md:464`). It names no record and no command. The bullet tells the inspector to read "the record its `closure:` names, or, where it names a command," the case or the code, and to withhold "where the command or the record does not show the row's item". For the example's closure one inspector reads that nothing shows the item and withholds. Another reads that the rule covers records and commands alone, gives the row a line in its table, and clears. That is one row read two ways, which is the defect the issue reports for open rows.

The frame does not settle it. S9 speaks of "the command or the record its `closure:` names" and says nothing of a closure that names neither, and `frame/plan.md` *Overlap with the release* has phase 1 read a closed row "whatever its form". Issue #1792's frame gives a closed row two openings, a run and a record, but holds them only at a crafter stage's record commit. A row a person or a pane's session closes by hand after the last round is not held there, and that row is the one this paragraph exists to read. The build's choice is silence, and the inspector is the reader that breaks on it.

```text
The choice the frame leaves open: what the inspector does with a row a line of the
prompt names as closed, where its `closure:` names no command and no record, such as
a person's look at a screen. Either such a closure is a `withheld` reason, since
nothing in the tree or the records shows the item, or it is read by its own words
against the row's item. Where it is a reason, the example in
`skills/implement/SKILL.md` of a row the person closed shows a form that is withheld
after the last round, and changes with it.
```

```aicd
verdict: fixed 277b0f0c4
answer: The bullet on a closed row says what S9 now decides: where the `closure:` names no command and no record, the inspector reads the closure's own words against the item, words that say who answered or that the item is done show no part of it, and that a closure names neither is no reason. The example of `apps/desktop/role-bundle/skills/implement/SKILL.md` stands as it was. Three breaks of the definition, one for each of those sentences, turn the pinned case red. The second open row of `gaps.md` names what the first work item of S20 holds, a split row and such a closure among it.
location: `apps/desktop/role-bundle/agents/inspector.md:317`, `apps/desktop/test/role-bundle-review.test.ts:184`, `docs/aicd.md:183`, `docs/aicd.ko.md:183`, `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md:8`
```

### 3. No case fails when the prompt compares the memo with the first round's target in place of the last one's

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/stage-records.ts:233`, `apps/desktop/test/chain-command-inspection-reads.test.ts:119`
evidence: executed `agentic mutate apps/desktop/src/daemon/stage-records.ts` with `standing.rounds.at(-1)` of `memoRowsUnread` replaced by `standing.rounds.at(0)`, over `test/chain-command-inspection-reads.test.ts`, `test/memo-unread.test.ts` and `test/stage-records.test.ts`: the mutant survived
```

Why it matters: S15 has the prompt compare the memo at the audited commit with the memo at the last round record's target. The code does that. Every new case that goes through `memoRowsUnread` holds one round record, so the first and the last are the same and the choice between them is not tested. A work item whose fix pass owed a second round holds two. Under the break its prompt names each row that round 2 already read as one no round read, and the inspector judges those closures again. The build's own four breaks of this seam change the commit and the argument, and none changes which round is taken.

The case below ran in this round's clone. It passes at the target and fails under the break, whose prompt names `unverified: 1` beside `unverified: 2`. It uses only names the file already imports or defines.

```ts
  it("names the rows changed since the second round's target alone, where two round records stand (S15 of #1793)", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", null], [2, "The screenshots.", null]));
    commitAll(on.repo, "docs: open the closing memo");
    const first = givenRound(read((await on.said(["owed"])).prompt));
    await on.said(["round", on.answer("round-1.md", roundRecord(first.heading, first.target, [1]))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass" });
    // The pass closes row 1, and round 2 reads that close.
    const fix = commitFix(on.repo);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", "ran `true`"], [2, "The screenshots.", null]));
    commitAll(on.repo, "docs: close row 1 of the memo");
    await on.said(["fix-pass", on.answer("fix-pass-1.md", closesBlock(1, `fixed ${fix}`)), "--by", "agent-crafter"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2 });
    const given = givenRound(read(second.prompt));
    await on.said(["round", on.answer("round-2.md", roundRecord(given.heading, given.target, [], ["round-1#1"]))]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", "ran `true`"], [2, "The screenshots.", "seen at 0123abc"]));
    commitAll(on.repo, "docs: close row 2 of the memo");
    await on.said(["gate"]);
    const lines = read((await on.said(["owed"])).prompt).split("\n").filter((line) => line.includes("closing memo"));
    expect(lines).toEqual([`- ${CLOSED_SINCE_LINE} \`unverified: 2\`. Read each by the paragraph of your definition that opens ${MEMO_RULE_LEAD}`]);
  });
```

```aicd
verdict: fixed 185cca205
answer: The round's case stands in `apps/desktop/test/chain-command-inspection-reads.test.ts`, and it goes red under the break the round names, on a line that names `unverified: 1` beside `unverified: 2`. `apps/desktop/src/daemon/stage-records.ts` takes the last round in two more places, `roundsUnread` and the findings an inspection may confirm. The same break of `roundsUnread` survived this file, and that of the findings survived `stage-records.test.ts`, `chain-command.test.ts`, `chain-command-stages.test.ts`, `chain-inspection.test.ts`, `chain-workflow.test.ts` and `chain.test.ts`, so the case also holds that the prompt names no commit round 2 read and that `inspect` refuses `confirms: round-1#1`. With these, each of the three breaks turns the case red at its own assertion.
```

## Confirmations

What matched: whether the change does what the issue asks, for the part phase 1 builds. The issue's third *Done when* item holds: `apps/desktop/src/daemon/chain/step.ts:490` owes the gate wherever a check does not hold at the head, so neither launch reaches the inspection before the gate's run is recorded, and the new case of `apps/desktop/test/chain-command-inspection-reads.test.ts` holds `owed` and `inspect` to it before the gate ran, after a commit of its input and after it failed. Read, with the case's run in the baseline of this round's first probe.

What matched: whether what worked before still works. `memoStops` of `apps/desktop/src/daemon/stage-commit.ts` stops a crafter's stage in the same words for the same readings, now through `closing-memo.ts#memoUnreadWhy`; an inspection's prompt with no memo row to name is the prompt as before; and the verdict block and its reader are not touched. Read, and the second probe's baseline passed.

What matched: whether the tests protect the change, finding 3 aside. The breaks of the other seams are the build's claims or the rows of *Probes* below.

Sizes: `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so there is no file to judge.

Case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no candidate to judge.

## Nits

| What differs | Location |
|---|---|
| The issue, narrowed on 2026-12-22, holds three *Done when* items, and the sentence on a broad run that failed at the base still speaks of "the issue's fourth *Done when* item", as does the row of `frame/plan.md` *Alternatives considered* that opens "`615ab9af` is filed". | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/design.md` *Scope* |
| The third row of the closing memo gives S20 a second work item, whose memo does not read. S20 and the *Verified by* cell of phase 2 name one work item, and S20's list of cases leaves out a memo that does not read. | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's first and second *Done when* items, the grounds of a `withheld` verdict and the kinds of open row that give no reason, which phase 2 builds | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/frame/plan.md` *Phases* | the proofer of the round after phase 2 |
| Whether an inspector session follows the new paragraph, since a round starts no agent | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the orchestrator, by the run of S20 |
| The suite, the repository-wide lint, the typecheck and the documents' check at the target | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/stage-records.ts`, `memoRowsUnread` taking `standing.rounds.at(0)` for `.at(-1)`, over `test/chain-command-inspection-reads.test.ts`, `test/memo-unread.test.ts` and `test/stage-records.test.ts` | The baseline passed. The mutant survived, which is finding 3. |
| The same command and files, `inspectionStage` handing `standing.head` for `step.commit` to `memoRowsUnread` | The mutant survived, and it is equivalent: only closing records follow the inspected commit, and `gaps.md` is none of them, so both commits hold one memo. |
| `agentic mutate apps/desktop/src/daemon/stage-commit.ts`, `memoStops` giving null for a memo that does not read, then its sentence without the reason, over `test/build-stages.test.ts` | The baseline passed. Both mutants red. |
| `test_tmp_second_round.test.ts` in the clone, the case finding 3 gives, at the target and under that finding's break | It passed at the target. Under the break it failed at its last `expect`, on a line that names `unverified: 1` and `unverified: 2`. |
