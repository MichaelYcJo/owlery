# Phase 2: 1798184302-a-heavy-decision-is-read-where-it-was-shown

## What this phase found

What counts as in sight decides whether a merge goes out, so each part of it was settled here (`frame/plan.md` *Alternatives considered*, the row left to the build on how the window tells sight). `apps/desktop/src/renderer/decisions-in-sight.ts` looks at the view four times a second while a decision waits, and `apps/desktop/src/renderer/view/sight.ts` judges what the looks saw:

| Situation | What the build does |
|---|---|
| Under a dialog, a menu or a card | A line counts only where a pointer over it would reach the decision (`document.elementFromPoint`), so nothing of it counts |
| Scrolled out, or in a part folded away | The same reading, inside the column's box |
| A window behind others, or minimised | Nothing counts without `document.hasFocus()`, nor while the page is hidden |
| Taller than the column | It is read once each part of it stood in sight, as the person scrolls. A jump over the middle leaves it unread |
| Drawn anew under the person | The time goes on where the words are the same, and starts over where the words or the height changed |
| Shown for a moment before the view changes | A line counts after one second without a break. A view left and opened again starts over |
| Made while the view stands open | It is read only after the person moved, pressed, scrolled or came back to the window, so an open view on an empty chair reads nothing |

The one second is no measurement. It keeps a key press that passes through a view from counting, and `frame/plan.md` *Judgments of the run* holds why it overrules the frame's dropped row.

Two limits of that reading stay, and no case holds them. A window of another program that floats above Owlery's while Owlery keeps the keyboard is not seen. Nor is a part of the window that hangs off the screen's edge.

A line of `decisions.md` that the reader refused holds a delegated merge (`frame/design.md` *Scope* item 8). Before this, nothing of such a block reached the judgment of the merge: the lists showed the refused line in the view, and the merge went out. Only a repository whose checks refuse the record stopped it. These choices go with it:

- The lists did not tell a refusal from a fence the reader only names. `Unread.notice` marks the second, so the fence holds nothing.
- The hold goes from the lists as soon as the text is mended. This phase left the merge to the watch's next read of the pull request. `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.judgeAgain` came after it and makes that read due at once.
- The notification for it is told apart by the reader's reason and not by the line's number, since a block written above moves the number.

What the other choices left to the build became:

- `looked` and its listeners moved from `apps/desktop/src/renderer/renderer.ts` into the new module, which leaves that file at 961 lines. `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 938, two more than the base.
- Further places that state R1 or the values of `personHold`, each rewritten: the comment of `apps/desktop/src/renderer/view/line.ts#lineText`, and the cases on the field's values in `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/view-line-state.test.ts`.
- The screenshot run opens the view of the work item whose heavy decision it commits. That report is now held back in the run, as its `looked` was, so the inbox says "1 heavy" in every theme and no other shot changes. The view `build` is now taken with the decision in sight, and its two shots are the ones committed.

Gaps of the frame filled:

- The first unread decision is brought into sight once for each decision, at an opening alone. A later opening gives the column the place the person left. The page keeps one scroll place for every work item, so the window now remembers it for a work item it brought to a decision.
- The window keeps a read until the daemon's lists carry it, in the page's session storage, since the window reloads itself when the daemon goes away.

What phase 3 needs:

- `changelog.md` owes a limit. Beside a daemon an earlier build started, the window keeps back that the person looked while a heavy decision stands that nobody opened. That daemon's summary and its counts then go on from the earlier look, so the person sees again what they saw, until they open the view. Nothing is hidden from them. A window of an earlier build beside that daemon still lets the merge go.
- The items of `## Rule changes` for `docs/architecture.md` and its Korean twin gained the sentence on a refused line.
- `apps/desktop/src/daemon/chain/says.ts#heavyUnreadSays` gains the second place to read, and `recordHoldSays` joins it with the refused lines.

Each new unit and seam seen red. The commands were run in a clone of the branch that holds its own copy of the dependencies, `<out>` stands for a directory outside the repository, and a `<…>` in a `--replace` stands for the statement it names, as the file holds it:

```
agentic mutate apps/desktop/src/renderer/view/sight.ts --replace "<each condition of Shown, unreadHeavy, readsOwed and withholdsLook in turn>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-sight.test.ts" --out <out>
agentic mutate: 19 mutants, 18 red, 1 SURVIVED, 0 with no verdict (102.4s)
agentic mutate apps/desktop/src/renderer/view/sight.ts --replace "<the text at another height>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-sight.test.ts"
red: the cases failed against the mutation (exit 1) (6.1s)
agentic mutate apps/desktop/src/renderer/view/decisions.ts --replace "<filter(heavyUnread)>" "<the look's count>" --replace "<the heavy ones left out of the other count>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-decisions.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (16.4s)
agentic mutate apps/desktop/src/shared/heavy-decision.ts --replace "<the file>" "" --replace "<the notice>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/records-sent.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.6s)
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace "<refused.length > 0 of the hold>" "" --replace "<personHold record>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request-owed.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.4s)
agentic mutate apps/desktop/src/daemon/chain/says.ts --replace "<that text or each>" "<that text>" --replace "<the refused part>" "" --replace "<the unread part>" "<always>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-store.test.ts" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (20.9s)
agentic mutate apps/desktop/src/daemon/heavy-reads.ts --replace "<refusedLines in holdShown>" "<true>" --replace "<record in holdShown>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.0s)
agentic mutate apps/desktop/src/shared/merge-left.ts --replace "<the reason>" "<the line>" --replace "<the words>" "<others>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/merge-left.test.ts" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.5s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace "<read.unread in mergeStands>" "<[]>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads-merge.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (149.6s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace "<record.unread at holdShown>" "<[]>" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-reads-merge.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (136.6s)
agentic mutate apps/desktop/src/renderer/decisions-in-sight.ts --replace "<hasFocus>" "" --replace "<the hit test>" "<true>" --replace "<the column's box>" "<the words' own>" --replace "<away at an opening>" "" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts -t 'is not read in a window'" --out <out>
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (115.9s)
```

The first survivor of `sight.ts` had a case too weak to fail on it, which was mended, and the second command is its run after that. The survivor of `decisions-in-sight.ts` is the clip to the column's box: a line outside that box is not reached by the hit test either, so the clip only bounds how many points a tall text asks for.

The same form was red for the notice in `apps/desktop/src/daemon/records-sent.ts` (`records-sent.test.ts`), the refused lines in `apps/desktop/src/daemon/pull-request-watch.ts` (`pull-request-watch.test.ts`) and `record` in `apps/desktop/src/daemon/github.ts` (`repositories.test.ts`). It was red in `heavy-decision-view.test.ts` for each of these in `decisions-in-sight.ts`: the report, the report told again, the storage that outlives a reload, the person's act, the parts of a tall text, the scroll at an opening, its being once, and the place given back.

The focus of these cases is a stand-in: the page answers `document.hasFocus()` as the case sets it and gets the event a window gets. No case puts another window in front of Owlery's, and none minimises it.

`apps/desktop/scripts/tests-reading.mjs` prints most of the suite for the paths changed, so the files of the layers `logic`, `process`, `daemon` and `pty` were those that `git grep -l` over `apps/desktop/test` gives for these: the names `heavyUnread`, `recordHoldSays`, `unreadBeforeMerge`, `mergeOwed`, `mergeTurn(`, `mergeLeftSays`, `mergeLeftNotif`, `personHold`, `heavy:`, `decisionsRead`, `"looked"`, `recordSent`, `decisionMark`, `refusedLines`, `decisions.md` and an assertion on `unread`; and an import of a changed module. With `citations`, `file-sizes` and `layers` they are 214 files, and all passed in one run. In `apps/desktop`:

```
pnpm run typecheck
node scripts/test-in-electron.mjs <the 214 files>
OWLERY_BACKGROUND=1 pnpm run test:app
OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/heavy-decision-view.test.ts
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/heavy-reads-merge.test.ts
OWLERY_BACKGROUND=1 pnpm run screenshots
```
