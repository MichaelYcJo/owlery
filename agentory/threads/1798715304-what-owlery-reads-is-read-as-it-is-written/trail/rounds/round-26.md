# Review round 26: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: aced25f53, fixes d7dadc3f0..aced25f53
```

This round answers the findings of round 25 of phase 3, issue #2080. It opens none.

## Findings

## Confirmations

```aicd
confirms: round-25#1
```
What holds: a dialog that stays open at its answer takes the words back from the status line (`apps/desktop/src/renderer/renderer.ts:658`). Round 25's probe, run again on the built app, reads "Daemon running, no agent" beside the open settings' answer once they close, in one line and in the line's own ink. Where the settings closed before the answer, the status line says it. The case of #2080 fails without the line. A delete keeps what git left of it in the status line: its dialog closes at the answer, so `dialogOpen` is false and nothing is taken back. The new case of `branch-owed-window.test.ts` holds that. This round read the case and did not run it, since its run waited behind a whole suite and was ended: with the words always taken back the line would say the state of the daemon, which the case refuses, as the close says it saw. The two statements of the old fact are rewritten.

```aicd
confirms: round-25#2
```
What holds: the case opens another repository's settings right after ones that name a pattern, and reads them in the turn of the press. It fails with the call of `showIdleMerges` taken out of `openSettings`.

Finding 3 stands deferred to #2243, and is not written up again. `changelog.md` and `gaps.md` name the limit in both directions, and what they say is true.

What matched: whether the change does what the issue asks, by the new text. Each sentence was read for these cases:

- A mistyped pattern: it does not stop a merge into the branch the person meant to keep. True also where the default branch or another pattern stops that merge, since the sentence speaks of this pattern alone.
- A branch still to come, and one on GitHub that the clone has not fetched: Owlery merges no work item's pull request into it. True, since the merge judges GitHub's own name by the stored patterns (`apps/desktop/src/daemon/chain/pull-request.ts:260`), whatever the clone holds.
- Several patterns at once: "If you mistyped one" and "If one matches" each speak of one of the list, so the text stays true where one is mistyped and the next is right.

Both editions of `docs/design.md` and `docs/product.md` say the same as the text and as each other. The two shots were opened: the text stands whole in seven lines, one fewer than before, with the warning first.

What matched: whether what worked before still works. Only the settings give their request words of their own, so every other dialog closes at `done` and the status line keeps what the daemon said. The other acts of round 25's probe gave what they gave then.

What matched: whether the tests protect the change. The taking back and the clearing at the opening each turned the case of #2080 red when taken out. The condition the taking back stands on is held by the new case of a delete, as read.

Cases that drive another program:

- `apps/desktop/test/menu-dialogs.test.ts` "stays open at a Save of a branch pattern that matches no branch": the read of the status line beside the answer stands on the Save's answer, shown reached by the wait for the answer's text and the button; the read after "Cancel" stands on the settings closed, shown reached by `dialogClosed`; the press of "Settings" stands on the menu, shown reached by `menuShown`, and the read shares its turn of the page
- `apps/desktop/test/branch-owed-window.test.ts` "says in the status line what git left of a delete whose dialog the answer closes": the press of "Delete" in the menu stands on the menu, shown reached by the wait for it; the press of the dialog's button stands on the loss read, shown reached by the wait for that button on; the read of the dialog and of the status line stands on the answer, shown reached by the wait for the line gone, which the lists sent after the answer bring
- none in `apps/desktop/test/idle-merge-patterns.test.ts`: a function called; `apps/desktop/test/idle-merges.test.ts`: git run to its end by each call; `apps/desktop/test/setup-approval-window.test.ts`: a comment alone changed

One subject: `apps/desktop/src/renderer/renderer.ts` the window's handler of each message of the daemon, whose `done` gains the four lines.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the dialogs the menus open over one start of the app.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the repository's checks over the tree | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_settings.test.ts`, round 25's probe of the built app | exit 0: the status line told of the daemon after the settings closed, and of the pattern where they had closed before the answer |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts`, the call of `showIdleMerges` taken out of `openSettings` | exit 1: the case of #2080 failed on `[true, ""]`, with the pattern of the other repository in the text |
| `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts`, the line that takes the words back taken out of `renderer.ts` | exit 1: the case of #2080 failed at the read of the status line beside the answer |
