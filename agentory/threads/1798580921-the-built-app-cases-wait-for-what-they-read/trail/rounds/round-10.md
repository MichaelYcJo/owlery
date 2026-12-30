# Review round 10: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 932eaf5d0b592efe1f2df903e5a61dedef08070d, fixes d503cfa31..932eaf5d0
```

This round answers the one finding of round 9 and reads the hook's new line, which empties the search above the sidebar. The close holds, and the round leaves nothing open. It took no run of the suite: the three cases do something else only where they fail, and the hook's line runs only after a failed case. What comes due is the orchestrator's broad gate.

## Findings

None.

## Confirmations

```aicd
confirms: round-9#1
```

What holds: the three cases move the folder back in a `finally`, so the sentence of `docs/testing.md` and its twin is what the tree does, and round 9's words are not needed. Each step of the three stands in the order it had, with the same waits, so a passing case does what it did. In `diff-view.test.ts` a line that only names an expression went above the move, which changes nothing.

What matched: emptying the search causes nothing in a file whose cases go on in the same page. Every built-app file that types into that field was read: `draft-releases-view`, `keyboard-place`, `menu-dialogs`, `work-item-menu` and the harness of the screenshots, beside the case of the hook itself in `work-item-form`. Each case that types there empties the field itself before it ends, or has "Show every work item" empty it. No file types into it before its first case, and no case reads a search an earlier one left. So a later case starts from the state a passing case leaves.

What matched: it hides nothing. The line runs after a case that failed and nowhere else, so a green run is unchanged, and a red one has named its case already. It gives the window what a person's Escape in that field gives, but for where the keyboard goes: the field's `input` event asks the same search. A field that holds nothing sends no event, so no draw comes that the page did not have. The field stands in the app's own page, and no file on this path puts another page in its place.

What matched: *Scope* 10, `docs/testing.md` and its twin say what the hook does. The changelog names no search, and what it says of a failed test holds. The lines `gaps.md` names of `work-item-form.test.ts` are the ones the target holds.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines of round 8, one `paired` and three `unasserted`. The range changed none of those cases, and each stands for the reason given there.

One subject: `apps/desktop/test/built-app.ts` It gained one line of the hook and the expression that line runs.

One subject: `apps/desktop/test/work-item-form.test.ts` Its case of the hook gained the words in the search.

One subject: `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`, `apps/desktop/test/workflow-edit.test.ts` The range did not change them, and round 8 judged each.

Cases that drive another program:

- `apps/desktop/test/work-item-form.test.ts` "is left at rest by the hook of a file that goes on in the same page": the hook stands on a search that leaves no line, shown reached by the wait at line 727; on the list open, shown reached by the wait at line 734, and then on the field with no list, shown reached by the wait at line 740
- `apps/desktop/test/changes-place.test.ts` "draws the list once the work item's folder came back" and "reads again the lines of each file that were refused", `apps/desktop/test/diff-view.test.ts` the case whose folder goes away and comes back: each move back in a `finally` stands on the move away right before its `try`, which has ended by then

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified`, and in it each built-app file on the Escape path | `gaps.md` row 6 | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit`, `node scripts/documents-check.mjs` | Exit 0 |
