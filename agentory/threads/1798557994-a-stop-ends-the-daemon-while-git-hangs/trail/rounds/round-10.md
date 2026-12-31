# Review round 10: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: ff34e0c70, fixes 9c79c32a3..ff34e0c70
```

The round reads `6252ac150`, which corrects the three sentences that round 9's finding made false, and the merge of the base `ff34e0c70`. Round 9's finding stands deferred to #2192, whose comment holds the case and names the change. Nothing was run. What the round carries from round 9 is where the daemon closes the windows' connections and what the page says after its load.

## Findings

None.

## Confirmations

The finding round 9 left is deferred, so no close waits for a confirmation. The sentences that went with it hold:

- The dialog, its case and both editions of `docs/design.md` promise the status line for a process that does not answer. A process that does not answer keeps the window's connection, so the page that asked is still there and says it. A process that heard the stop is promised nothing.
- `changelog.md:9` holds for both entries. After a quit the page was refused and asks nothing more. After a restart the page asks for the daemon once the 15 seconds are over, and says after 10 more that the process does not answer. The advice can be followed: once git is done, nobody holds the folder, so the same entry quits, or loads the page again, which starts the next daemon. A person who chooses it too early waits, and the dialog, which this time stays, says that the process did not stop.
- `changelog.md:10` holds: the app gives up the quit after 15 seconds, and the earlier build did after five. A process that does not hear the quit is named sooner, as line 14 says.
- The step `says` of `user-flow.md` says the same as `changelog.md:9`, and its way on, "The background process ends once the removal has ended", still follows from it.
- Both pictures of the waiting dialog show the new sentence whole, in three lines, with the dialog's height as before.

What matched: the merge took #2197's files as they stood and needed no resolution. It touches no file of the app's side of a stop, and nothing in it contradicts a sentence of this work item.

Cases that drive another program: none in `apps/desktop/test/view-removal.test.ts`: the case compares sentences.

The two commands of the repository's own rules on a review print no line that an earlier round did not judge.

## Nits

| What differs | Location |
|---|---|
| "and the app says after 15 seconds that the process did not stop": the same sentence as the three that were corrected, left here. In its place: "and the app stays open after 15 seconds, as `changelog.md` says" | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md:41` |
| "and the app says so after 15 s", in the cell on the built work of the row on a git that deletes. In its place: "and the app stays open after 15 s" | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:36`, *Cases left out* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| none | | |

## Probes

| Command | Result |
|---|---|
| none | |
