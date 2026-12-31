# Review round 11: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: b384424d5, fixes ff34e0c70..b384424d5
```

The round reads what the branch itself changed since round 10: the resolution of the merge `29870f9f5`, `99a10e229`, `d2bb727fb` and the four pictures of `560890777`. It holds this work's documents and release note against the ten changes the base brought. `<run>` below is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target. No guard was broken, and no signal was sent by the round.

## Findings

None.

## Confirmations

Round 10 left no finding. Its two nits are corrected in `gaps.md` and in `frame/design.md` *Cases left out*.

What matched, for the merge: each of the seven files keeps both sides whole. A merge of the two sides word by word gives the same text as the commit for `agentory/config.json`, `apps/desktop/test/screenshots.ts` and both editions of `docs/design.md`. In `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.test.ts` it differs by the conflict marks alone, with both imports kept. In `apps/desktop/test/screenshot-command.test.ts` the four numbers are the two sides added up: the run draws 116 views in six looks, 696 shots, and the last one before the release's proposals stands at index 677. The case still holds what each side wrote it for: this work's two views stand last before the proposals, and the base's `filter-failed` stands behind `submodule-delete`. The second merge, `b384424d5`, needed no resolution.

What matched, for this work's sentences against the ten changes, each read joined in both editions of `docs/architecture.md`, *Overall layout*, and in `changelog.md`:

- #314's part has git's programs start elsewhere by git's environment, and puts no option before the command. So a `git worktree add` or `remove` is still known as one that deletes (`apps/desktop/src/daemon/daemon-children.ts#deletesFiles`), and an end by force still leaves it. The making that now begins with `worktree add --no-checkout` and a `worktree remove` is made of the same two commands.
- The reading of the configuration before each git is waited for with the thread free, has a limit, and is ended with the reads at a stop. So the sentences on the ten minutes, on what a stop ends and on the ten seconds hold.
- #2028's read of the ignored files is a git with a limit and a thread. A stop ends the wait for it, and where a folder keeps that thread, the stop's limit of ten seconds ends the process.
- #2060 moves the window of a start in the background. The cases of this work read and press the page alone, and no sentence of this work names that window.
- The other changes touch no sentence on a stop, a restart or a quit.

What matched, for the release note: the sentence of `99a10e229` is what `apps/desktop/src/main/held-daemon.ts#endHeldDaemon` does. Where the list gives nothing within its 2 seconds it ends the process alone, and it tells the window nothing of that. "Can go on" is right, since a pane's own program gets the hangup of its terminal all the same. The dialog does say that every running session is cut. Both editions of `docs/architecture.md` say that what the daemon had started ends with it, and leave this state out. That is the sentence #2227 changes with whatever it settles, and no finding here.

What matched, for the case that closes the dialog while the wait's words stand: it holds. Those words are a sign that does not stay, since they go at the answer, about six seconds after the press. So the reading of `docs/testing.md`, the rule opening "A wait on a course of several stages waits for each stage", would ask for one that does. In a slowed run the dialog was closed 0.7 seconds after the press began and the status line named the process at 6.4, so a machine has to be about nine times slower than that run to miss it. The case then fails and names the wait, and never passes by mistake. Should it ever fail so, the three lines from `pressed` to the wait for the status line can go: "stands in the status line" holds the closed dialog with an answer the case gives itself, on a machine of any speed.

The waits that `d2bb727fb` splits follow the same rule: the end of a held daemon, of its pane and of its app are three stages, each is waited for with its own bound and its own name, and each sign stays.

All four pictures show the dialog whole, in both states, as round 10 read them.

Cases that drive another program:

- `apps/desktop/test/held-daemon-app.test.ts` "is named at": the press that ends the first daemon stands on the offer, by the wait in `asked`; the wait for the next daemon on the end of the first and of its pane, by the two waits before it; the press that quits on the offer, by the wait in `asked`
- `apps/desktop/test/held-daemon-app.test.ts` "is named by the window": the press on the open dialog, by the wait before it, and the wait for the app's end on the daemon's
- none in `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshots.ts`: the changed lines are a list, its types and its numbers

The two commands of the repository's own rules on a review print no line that an earlier round did not judge.

## Nits

| What differs | Location |
|---|---|
| none | |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the merged tree | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 <run> test/held-daemon-app.test.ts test/screenshot-command.test.ts test/view-removal.test.ts`, with three lines in the first that write how long after the press each wait ended | 66 cases passed. With the real daemon held: the wait's words read after 0.34 seconds, the dialog closed after 0.68, the status line after 6.42 |
