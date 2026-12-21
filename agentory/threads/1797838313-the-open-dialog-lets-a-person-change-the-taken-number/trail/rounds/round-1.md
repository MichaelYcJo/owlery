# Review round 1: 1797838313-the-open-dialog-lets-a-person-change-the-taken-number

```aicd
target: 065cbf7e4 against origin/release/next
```

This is the first round, so it carries no fact from an earlier record. Every verdict below was reached at `065cbf7e4`. The branch has not merged the base since `0f12e4ff3`, and the diff read is `git diff 0f12e4ff3 065cbf7e4`.

## Findings

### 1. After a person's word, the row and the body of the release's pull request say things the word made false

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-number.ts:245-254`, `apps/desktop/src/renderer/view/release.ts:155-171`, `apps/desktop/test/release-number.test.ts:258-261`, `apps/desktop/test/view-release.test.ts:302-306`
evidence: read `apps/desktop/src/daemon/release-number.ts:143-154`, `apps/desktop/src/daemon/release-number.ts:245-254`, `apps/desktop/src/renderer/view/release.ts:161-171`, `apps/desktop/src/daemon/daemon-release-number.ts:349-353`, `apps/desktop/test/daemon-release-number.test.ts` (the case of W5), `apps/desktop/test/view-release.test.ts:290-306`; executed `git grep -n -F "keeps its planned number" -- apps/desktop/src` and `git grep -n -F "asked the orchestrator for none" -- apps/desktop/src apps/desktop/test docs`
```

Why it matters: the paragraph of `wordParagraph` goes into the body of the release's pull request on GitHub, and `numberSays` is the row the person reads to decide the number. In two cases each states something false.

The first case is a release kept as planned whose word gave another number. `NUMBER_SAYS.noChange`, `NUMBER_SAYS.sessionEnded` and `NUMBER_SAYS.unread` each say "so the release keeps its planned number <planned>" (`release-number.ts:143-154`). After a word of another number, `wordParagraph` writes that sentence as it stands after "takes <version> at its close, the number the person gave" (`release-number.ts:248`). `numberSays` does the same after "the number you gave" (`release.ts:171`). The cases pin the contradiction: `view-release.test.ts:302` expects "The release takes 0.8.1, planned as 0.8.0, the number you gave. The orchestrator's answer gives no number, so the release keeps its planned number 0.8.0: ...", and `release-number.test.ts:259` expects the same of the body with `noChange`.

The second case is a word that stopped a judgment under way (W5). `daemon-release-number.ts:349-353` stops the session and calls `giveWord` on a release that holds no `numberTaken`, so the release keeps no proposal and no sentence. The daemon's case of W5 asserts exactly that. `wordParagraph` then falls back to `WORD_SAYS.beforeStep`, "The person gave the number before the close read it, so Owlery asked the orchestrator for none." `numberSays` says "so Owlery asked the orchestrator for none" (`release.ts:165`). Neither holds: the close did read the release, and the orchestrator's session ran until the word stopped it.

The frame's B1 and R1 ask for "the sentence of why it proposed none" and W5 asks for the word kept "as W4 states". Neither says what the sentence is, so the wording is the build's. The fix below keeps what W4 and W5 store and changes only the words. The fix pass owes each statement the two greps printed: the docstrings of `wordParagraph` and `WORD_SAYS` at `release-number.ts:244` and `release-number.ts:251`, the docstring of `numberSays` at `release.ts:150`, the comment at `release-number.test.ts:260`, and the cases at `release-number.test.ts:259-261` and `view-release.test.ts:302-306`. The searches are a sample of the fact's spellings.

```ts
// apps/desktop/src/daemon/release-number.ts
function wordParagraph(version: string, taken: TakenNumber): string {
  const first = taken.planned === version ? `The release keeps its planned number ${taken.planned} at its close, the number the person gave.` : `The release was planned as ${taken.planned} and takes ${version} at its close, the number the person gave.`;
  if (taken.proposed !== null && taken.grounds !== null) return `${first} The orchestrator proposed ${taken.proposed}, on the grounds: ${codeSpan(clause(taken.grounds))}.`;
  if (taken.says === null) return `${first} ${WORD_SAYS.noAnswer}`;
  // The daemon's sentence says the release keeps its planned number, which held only until a word that gave another.
  return taken.planned === version ? `${first} ${taken.says}` : `${first} Before the person's word: ${taken.says}`;
}

export const WORD_SAYS = {
  // True of a word given before the step (W4) and of one that stopped a judgment under way (W5).
  noAnswer: "The person gave the number before the orchestrator answered, so the release takes no number of the orchestrator's.",
} as const;

// apps/desktop/src/renderer/view/release.ts, in numberSays
    if (taken.word !== null) {
      if (taken.proposed !== null) return `${head}, the number you gave; the orchestrator proposed ${taken.proposed}${grounds}.`;
      return taken.says === null ? `${head}, the number you gave before the orchestrator answered.` : `${head}, the number you gave.`;
    }
  // ...
  const says = taken.says !== null && taken.word !== null && taken.planned !== version ? `Before your word: ${taken.says}` : taken.says;
  return [first, says, taken.milestoneSays].filter((sentence) => sentence !== null).join(" ");
```

```aicd
verdict: deferred #1777
answer: Deferred by the default of the plugin's skills/code-review/orchestration.md (a should is deferred unless its fix is small, and no round stands only to read a should's fix): its fix reaches more than the one file the counted clause allows beside round-1#2's, so #1777, the round's one from-review issue in milestone release: 0.16.0, holds it as item 1; its fix changes release-number.ts and view/release.ts and the cases that pin the sentences.
```

### 2. The row draws two full stops after grounds that end with one

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/release.ts:160`, `apps/desktop/test/view-release.test.ts:296`
evidence: read `apps/desktop/src/renderer/view/release.ts:160-168`, `apps/desktop/src/daemon/release-number.ts:136`, `apps/desktop/src/daemon/release-number.ts:240-241`, `apps/desktop/test/release-number.test.ts:150` (grounds of the form "grounds: It.")
```

Why it matters: the orchestrator's grounds are one line of prose and often end with a full stop. The daemon's test answers use "grounds: It.". The daemon takes that stop off before it writes the grounds as code (`clause`, `release-number.ts:136`, used at `release-number.ts:240-241`). `numberSays` puts the whole grounds in the code span and then writes its own stop (`release.ts:160` with `release.ts:164` and `release.ts:168`). So the row reads "on these grounds: `Two fixes merged.`." The scene's grounds end with no stop, so the shots show none. The builder named this in `gaps.md` *Not done* and left it to the round. No case holds grounds that end with a stop.

```ts
// apps/desktop/src/renderer/view/release.ts, in numberSays: the grounds without the full stops at their end, as the daemon's clause writes them
  const grounds = taken.grounds === null ? "" : ` on these grounds: ${asCode(taken.grounds.replace(/\.+$/u, ""))}`;

// apps/desktop/test/view-release.test.ts, in the case of R1
      expect(numberSays({ version: "0.9.0", numberTaken: taken({ grounds: "It moves." }) })).toBe("The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed on these grounds: `It moves`.");
```

```aicd
verdict: fixed fb4dde643
answer: The orchestrator applied the round's paste-ready fix in `numberSays` and its case in `view-release.test.ts`. executed: `node scripts/test-in-electron.mjs test/view-release.test.ts` in `apps/desktop` gave `Tests  23 passed (23)` with the fix and `Tests  1 failed | 22 passed (23)` with `view/release.ts` at `065cbf7e4`, the new assertion the one failed; `pnpm run typecheck` exited 0. The commit changes one file outside its tests and the records, by 2 lines added and 1 deleted, and alters no format another program reads: the row's sentence is drawn and read by no program.
```

### 3. A rename's failure that release 0.15.0 stored stays in the row after the rename holds, and says the close still tries

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/releases.ts:87-99`, `apps/desktop/src/daemon/releases.ts:315-322`, `apps/desktop/src/daemon/releases.ts:340-345`, `apps/desktop/test/releases.test.ts:346`
evidence: executed `git show v0.15.0:apps/desktop/src/daemon/releases.ts` (its `keepMilestone` writes `numberTaken.says`) and `git show v0.15.0:apps/desktop/src/daemon/daemon-release-number.ts` (its `take` writes `says: null` with grounds, and its rename writes `NUMBER_SAYS.milestoneKept`), and `git tag --contains 32aefd307` (prints `v0.15.0`); read `apps/desktop/src/daemon/releases.ts:87-99`, `apps/desktop/src/daemon/releases.ts:340-345`, `apps/desktop/src/renderer/view/release.ts:171`, `apps/desktop/src/daemon/release-number.ts:194`
```

Why it matters: #1673's number shipped in `v0.15.0`. That build writes the sentence of a failed rename, "The release's milestone keeps its title ..., and each read of the close tries again: ...", into `numberTaken.says`. This build reads that entry's `says` as it stands (E1), as the reason the orchestrator gave none. Its rename then writes only `milestoneSays` (`releases.ts:345`), so a rename that holds clears nothing of `says`. The row then says that the milestone keeps its old title and that each read tries again. It says so in every state, after the rename held, and once the release is closed. While the release waits for the word, no read tries at all (`release-number.ts:194`). The frame's chosen row on `milestoneSays` names a narrower failure: "this build shows [it] as the reason the orchestrator gave none".

An exact reading exists. `v0.15.0` writes `says` with a text in `grounds` in one place only, the rename's `keepMilestone`: its `take` writes `says: null` beside grounds, and it renames only a release whose number differs from the planned one, which only an answer with grounds gives. So an entry with no `milestoneSays` key and a text in `grounds` holds the milestone's sentence in `says`. The chosen design, the milestone's sentence apart, stands with the fix. The store's two writes must write out the fields as read, as `giveWord` already writes `proposed`, or the next read would take the old `says` back. E1's sentence "reads `says` as it stands, a rename's sentence an earlier build wrote there among it", the docstring of `numberTakenOf` and the case at `releases.test.ts:346` state the old reading, and the fix pass and the orchestrator owe them.

```ts
// apps/desktop/src/daemon/releases.ts, in numberTakenOf
  // Release 0.15.0 wrote a failed rename's sentence into `says`, and wrote `says` beside grounds in no other place, so an entry of it whose grounds are a text holds the milestone's sentence there (#1673's M5).
  const earlier = !("milestoneSays" in value) && typeof grounds === "string";
  return {
    planned,
    proposed: proposed === null || typeof proposed === "string" ? proposed : typeof grounds === "string" ? version : null,
    grounds,
    says: earlier ? null : says,
    word: typeof word === "number" ? word : null,
    milestoneSays: earlier ? says : typeof milestoneSays === "string" ? milestoneSays : null,
    at,
  };

// in giveWord: the fields written out as read, so the entry no longer reads as an earlier build's
    const kept = held === null ? { planned: entry.release.version, proposed: null, grounds: null, says: null, milestoneSays: null, at } : { ...(isRecord(entry.raw.numberTaken) ? entry.raw.numberTaken : {}), proposed: held.proposed, says: held.says, milestoneSays: held.milestoneSays };

// in keepMilestone
    const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says: entry.release.numberTaken.says, milestoneSays: says } };
```

```aicd
verdict: deferred #1777
answer: Deferred by the default of the plugin's skills/code-review/orchestration.md (a should is deferred unless its fix is small, and no round stands only to read a should's fix): its fix reaches more than the one file the counted clause allows beside round-1#2's, so #1777, the round's one from-review issue in milestone release: 0.16.0, holds it as item 2; its fix changes releases.ts, its two writes and E1's sentence of the frame.
```

### 4. A release whose settle an earlier build started waits for the word, and a word of another number opens a second settle beside the first

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/shared/protocol-release.ts:402-409`, `apps/desktop/src/daemon/daemon-release-close.ts:309-312`
evidence: read `apps/desktop/src/daemon/daemon-release-close.ts:289-336`, `apps/desktop/src/daemon/daemon-release-settle.ts:88`, `apps/desktop/src/daemon/releases.ts:87-99`, `frame/design.md` E1 and *Scope* *Out, and why*, `frame/plan.md` *Alternatives considered* (the rejected row "A word after the settle started, with the settle made again") and *Operational impact*; executed `git tag --contains 32aefd307` (prints `v0.15.0`)
```

Why it matters: under `v0.15.0` a release whose merge the person kept takes its number at the step, and its close goes on to the settle. The release reads `open` while its settle's pull request into the release branch waits, and it moves to `closing` only once the release's pull request opens (`daemon-release-close.ts:315-319`, `daemon-release-close.ts:335`). Under this build, E1 reads that entry's `word` as null. `waitsForWord` then holds, and the close stops before the settle (`daemon-release-close.ts:309`) with the sentence that asks for the word. The row offers "Take this number" because `takesWord` holds too. A word of another number sets `version`. The next read starts the settle under the new number, and the settle's branch is named from `version` (`daemon-release-settle.ts:88`). That is the failure the frame's rejected row names: "a second settle's pull request opens into the release's branch beside the first, whose pull request holds the close". The frame's *Scope* puts "A word after the settle started" out of scope. Its *Operational impact* covers an earlier build's release "once it reaches its close under this build", and decides nothing of one whose close passed the step under the earlier build. The upgrade from `v0.15.0` to the release that carries this work breaks on that choice.

```text
The choice the frame leaves open: how this build reads an open release whose number an earlier build took, whose merge the person kept, and whose settle may have started.
- It may wait and take the word, as the build does now, which reaches the failure of the rejected row whenever the settle had started.
- It may wait for no word and take none, as for a release that took a word, for example by reading an entry that holds a numberTaken and no `word` key as one whose step this build did not run.
- The close may read whether the release's settle started before it waits, and the daemon may refuse a word after that.
Who reads the choice: the close's wait (W1), the rule of H3 in apps/desktop/src/shared/protocol-release.ts, E1's reading of an earlier build's entry, and the settle's branch named from `version`.
```

```aicd
verdict: deferred #1777
answer: Deferred by the default of the plugin's skills/code-review/orchestration.md (a should is deferred unless its fix is small, and no round stands only to read a should's fix): its fix reaches more than the one file the counted clause allows beside round-1#2's, so #1777, the round's one from-review issue in milestone release: 0.16.0, holds it as item 3; the finding leaves a design choice open, which goes to that issue's frame.
```

### 5. What the release's row names is stated twice, in `docs/architecture.md` and in `docs/design.md`

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797838313-the-open-dialog-lets-a-person-change-the-taken-number/frame/design.md:170`, `docs/architecture.md:561`, `docs/architecture.ko.md:561`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree`, the plugin's script; read `docs/architecture.md:561`, `docs/design.md:540`, `frame/design.md` *Rule changes*
```

Why it matters: the chain check printed, at the `add` of `docs/architecture.md`, "this `to` repeats a passage of `docs/design.md`: 2 of its runs of 15 words stand there, one of them "the planned number where the release took another, the number the orchestrator proposed with its"". It printed the same notice at the `add` of `docs/design.md` (`frame/design.md:180`), pointing back at `docs/architecture.md`. The build wrote both operations, so the fact of what the row names now stands in two policy documents and their Korean editions. A later change of the row's sentence, such as the one finding 1 asks for, has to find and amend both, and a reader who meets the two after one drifted has to choose between them. `docs/design.md` *Components and their states* is the home of a part's form (`docs/design.md` *Principles*, item 8, **Every form is stated here.**), so the row's list stays there. The paragraph of `docs/architecture.md` keeps the rule of the word and of the wait, and points to that row for what the row names. The orchestrator owes the `to` of the `add` on `docs/architecture.md` and on `docs/architecture.ko.md` in *Rule changes*, and the fix pass owes the two documents.

```markdown
In docs/architecture.md, the paragraph that opens "The release's row in the dialog "Open a release" shows the number a release took", the second sentence becomes:

A row of a release that took a number says, after what its close says, what the row *The number of a release in the dialog that opens a release* of `docs/design.md` *Components and their states* names.

In docs/architecture.ko.md, the same paragraph's second sentence and the list of four items after it become:

번호를 받은 릴리스의 행은 닫는 일이 말하는 것 다음에, `docs/design.ko.md` *부분과 그 상태*의 "릴리스를 여는 대화 상자의 릴리스 번호" 행이 적는 것을 말합니다.
```

```aicd
verdict: deferred #1777
answer: Deferred by the default of the plugin's skills/code-review/orchestration.md (a should is deferred unless its fix is small, and no round stands only to read a should's fix): its fix reaches more than the one file the counted clause allows beside round-1#2's, so #1777, the round's one from-review issue in milestone release: 0.16.0, holds it as item 4; its fix changes two policy documents with their Korean editions and two operations of the frame.
```

## Confirmations

What matched: whether the change does what #1699 asks. Its *Done when* item 1 is met, apart from the sentences of finding 1. The row says the planned number, the proposed one with its grounds as code, and the daemon's sentence (`apps/desktop/src/renderer/view/release.ts:155-171`). A person changes the number before the settle starts, through the field and "Take this number" (`apps/desktop/src/renderer/release-dialog.ts:278-316`), whether the release has no number yet or its close waits for the word (`apps/desktop/src/shared/protocol-release.ts:402-409`, `apps/desktop/src/daemon/daemon-release-close.ts:309`). Its item 2 is met in part: the paragraph that `docs/architecture.md` gains says whether the close waits, and phase 4 commits the shots. The flow's file is a row of `## Not judged`. Read.

What matched: whether what worked before still works, for a release this build opens. A release whose merge Owlery holds goes from its number to the settle as it did at `0f12e4ff3`, since `waitsForWord` needs an answer on the merge that is not Owlery's. `renameOwed`, `numberParagraph` and `takeNumber` give what they gave for a release with no word. The milestone's sentence moved to `milestoneSays`, and the rename compares that field. An earlier build's entries are findings 3 and 4. Read at `apps/desktop/src/daemon/release-number.ts:191-197`, `apps/desktop/src/daemon/release-number.ts:235-242`, `apps/desktop/src/daemon/releases.ts:290-300` and `apps/desktop/src/daemon/daemon-release-number.ts:250-251`.

What matched: whether the tests protect the change at the seams the diff touches. The round broke the close's call of the wait in `apps/desktop/src/daemon/daemon-release-close.ts:309`, and six cases of `apps/desktop/test/daemon-release-number.test.ts` failed (`## Probes`). The send of the word through the client's socket into the table of handlers is held by the daemon's cases, which send `answerReleaseNumber` over the connection (`apps/desktop/test/daemon-release-number.test.ts:66`). Executed and read.

What matched: the label of the broad gate is honest. `gaps.md` `## Not verified` names the broad run over the tree as not verified, with the orchestrator's broad run as its answerer. No phase record calls the whole suite green. Read.

One subject: `apps/desktop/src/renderer/index.html` It holds the window's markup and its one style sheet, which `scripts/file-sizes.mjs` excepts from the limit, and this change adds five rules for the row of the word under the dialog's existing block and one comment of the dialog's markup.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `paired` at `apps/desktop/test/release-number.test.ts:150`, `:156` and `:162`. Each case stands: each pins the whole text of a different sentence of `NUMBER_SAYS` (`proposing`, `waitsForWord`, `noChange`). A mutant of one sentence fails one case alone, so the three hold three facts.
- `unreached` at `apps/desktop/test/screenshots.ts:12`, `VIEWS`. It stands: the same file reads the list for `View`, for `LAST_VIEWS` and in `shotsOf` (`apps/desktop/test/screenshots.ts:24-25` and `apps/desktop/test/screenshots.ts:56`), and the change only adds the two views of H4 to it.

The three things phase 4 left to the round, and the one phase 2 left, each judged:

- No shot draws `NUMBER_SAYS.waitsForWord`. No finding. The view `release-number` draws a release whose state waits for the word: the field, the press and the hint of the wait stand, and these read the state through `takesWord` and `waitsForWord`, not the close's sentence. That sentence's text is pinned whole at `apps/desktop/test/release-number.test.ts:156`. The daemon's cases of W1 wait for it as the close's sentence.
- The full stop after the grounds' code span is finding 2.
- The scrollbar of the releases' list stands over the right edge of the press that ends a row. No finding of this change. The list's rule `#release-dialog ul { max-height: 14rem; overflow-y: auto; }` stands at `0f12e4ff3`, and "Hand over" met it before. The orchestrator may file it, as `CLAUDE.md` asks for a defect a work item's run shows.
- After a word stops a judgment under way, the close keeps the sentence "proposing". No finding. `stopHeadless` ends a started session at once (`apps/desktop/src/daemon/daemon-role-sessions.ts:332-339`, which calls `headlessChanged`, which calls `session.end()`), and the judgment leaves the map in `follow`'s `finally`, which reads the close again. The read the word asks for (`reread`) first reads GitHub and git before the step, so the step seldom still finds the judgment. Where the adapter was still starting, the sentence stands until it has started. A close's sentence stands until the next read in every other case too.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the issue's *Done when* item 2, "writes the flow into `docs/user-flow.md`", is met by the work item's `user-flow.md`, which a settle removes with the records. The issue names a file the tree does not hold, and the frame reads it through #1677's precedent. The file is not yet written at this target. | `frame/design.md` *User flow* and G11 | the orchestrator |
| Whether #1698's change of the same stretch of `openClose` and `merge` meets this work's wait. The later of the two merges the base, and this round judged this branch against its own base. | `apps/desktop/src/daemon/daemon-release-close.ts:289-336` | the orchestrator, at the merge of the base |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --replace 'if (numbers !== null && waitsForWord(release)) {' 'if (numbers === undefined && waitsForWord(release)) {' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts" --cwd apps/desktop --timeout 580 --out <scratch>/mut-close`, with `<scratch>` the round's scratch directory | red: six cases failed against the break, the cases of N9 with W1 and W3, of N7 and N9 with W1, of N4, of N13 and N14, of W1 with W3 and W10, and of W9 with W2. The file was restored, and `git status --porcelain` printed nothing before and after. |
