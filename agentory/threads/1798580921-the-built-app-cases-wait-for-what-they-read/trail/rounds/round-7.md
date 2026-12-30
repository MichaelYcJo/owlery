# Review round 7: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: 92b038336f9dcd69f0030223fce011f4219e3b38, fixes c3a7ee371..92b038336
```

This round answers the four findings of round 6. All four closes hold, and the round leaves nothing open. The app's code did not change. The round took no run of the suite: the changes are the ones round 6 ran, and what differs from them is read below. What comes due is the orchestrator's broad gate.

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```

What holds: `namedForm` and its three calls are the code round 6 ran with every second case failing and then every other one. The wait for "Fetched:" stands before the commit on the remote, where round 6 had it, so a form opened anew has fetched the commit the case names. Where each case passes, the form stands open and the helper does nothing.

```aicd
confirms: round-6#2
```

What holds: both editions say one thing, and S10 names the four files whose cases do it. "can fail with the case before them" is better than round 6's "fail", since a case that failed after it left what the next one needs takes nothing with it.

```aicd
confirms: round-6#3
```

What holds: the two cases give the worktree the 10 s and 13 s they hold back themselves, and each other creation keeps the bound of a state. The two waits of such a case can together pass a case's limit, as `trail/phases/phase-5.md` says, and the case then fails at that limit.

```aicd
confirms: round-6#4
```

What holds: the case is the one round 6 ran, which passed over the tree's `sheet.ts` and failed with the break.

What matched: does the change do what the findings asked, and nothing else. The rest of the range is a comment on the clone `named`, the nit of round 6 on item 11, the changelog's bullet and the records.

What matched: the changelog as a person reads it. What it tells a person who uses the app did not change and holds. Its bullet on a failed test now names the form's tests, which is true. One word of that bullet reaches too far, in `## Nits`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines:

- `paired`, the two cases of `work-item-form-choice.test.ts` on a fetch under way: both stand, since the keep answers before the fetch in one and after it in the other.
- `unasserted`, "opens the finding the person sees": it stands, since its waits name the finding's own words.
- `unasserted`, "shows a record that an open line names only now": it stands. Its last wait asks for both paths, the first one's text and the second one's refusal, and it was red with the break.
- `unasserted`, "says under the field why a search was refused": it stands, since its waits hold the whole refusal and then the issue found.

One subject: `apps/desktop/test/held-answers.test.ts` The case it gained is on the sheet while answers arrive.

One subject: `apps/desktop/test/work-item-form.test.ts` It gained the opening its own first cases share.

One subject: `apps/desktop/test/built-app.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`, `apps/desktop/test/workflow-edit.test.ts` The range did not change them, and round 6 judged each.

Cases that drive another program:

- `apps/desktop/test/held-answers.test.ts` "shows a record that an open line names only now": the ask at line 569 stands on the record shown, shown reached by the wait at line 568; the change of the kept answer at line 571 on both answers kept back, shown reached by the two waits of `answerKept` in `readsAnew`
- `apps/desktop/test/work-item-form.test.ts` "fetches the remote's branch the menu holds": the read at line 288 stands on the fetch answered, shown reached by the wait at line 287
- `apps/desktop/test/work-item-form.test.ts` "shows the branch of a name as it is typed": the commit on the remote at line 301 stands on the form's fetch answered, shown reached by the wait at line 300
- `apps/desktop/test/work-item-form.test.ts` "creates a work item named by the generated name": the key at line 315 stands on the form open, shown by the read in `namedForm` or by the wait of `openForm`
- `apps/desktop/test/work-item-form-choice.test.ts` the two cases of a fetch under way: the press of Create stands on the fetch asked and not answered, shown by the reads at lines 385 and 408; the wait for the view on the worktree made, shown reached by line 112

## Nits

| What differs | Location |
|---|---|
| "One failure in the tests of the Files tab used to fail the ones after it. Those tests, and the ones of the "New work item" form, now also make for themselves": two cases of `files-view.test.ts`, which is on the Files tab too, still go on from the tab as the case before left it. "One failure in the tests that edit a file in the Files tab" says it | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/changelog.md`:40 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified` | `gaps.md` rows 4 and 5 | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/limits.mjs`, `node scripts/documents-check.mjs` | Exit 0 |
| `git merge-tree --write-tree` of the target with `origin/release/next` at `dfcd9af6b` | No conflict |
