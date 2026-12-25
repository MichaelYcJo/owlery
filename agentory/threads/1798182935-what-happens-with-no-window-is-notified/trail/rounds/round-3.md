# Review round 3: 1798182935-what-happens-with-no-window-is-notified

```aicd
target: e6c2053a9, fixes 439d5c176..e6c2053a9
```

The round read round 2's record with its close, then the one commit of the branch's own that changes code in the range (`fdb92a2ed`, a test), the three merges of the base in it (`0b1997263`, `4dba07041`, `e6c2053a9`), each against both of its parents, and the records the range changed: the close of row 2 of `gaps.md`. From the earlier rounds it carried where each subject stands and nothing else; each verdict below was reached at this target. The broad suite, the repository-wide lint and the typecheck are `unverified`, and the orchestrator answers them. In the tables below, `<clone>` is the round's clone of the branch at the target, in its scratch directory.

The round leaves no finding open, so no chain of findings stands: no finding of the three rounds carries a `reopens:` or a `recurs:` line. What comes due is the orchestrator's runs on the real path, then its broad run, and the inspector's spawn after them.

## Findings

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the case waits with `until` for the text the pane's process writes (`apps/desktop/test/notices-with-no-window.test.ts:72`), and passes over the file while it is absent or empty. The file ran once at the target in the clone and passed. The close lists each other read of a file that a process of a case writes, in the test files this work added or changed a case in, and says how each waits; the list was read, not opened again file by file.

What matched: neither side lost anything in the three merges. `0b1997263` touched none of this work's files but by the base's lines. In `4dba07041`, `apps/desktop/src/daemon/daemon-clients.ts` differs from the base's parent by this work's lines alone and from this work's parent by the base's alone. In `e6c2053a9`, the paragraph of `docs/architecture.md:829` and its Korean twin differs from the base's parent by this work's words ("of a connected window", and the paragraph and `check:` line that follow) and from this work's parent by the base's sentence on the message of one session and its test file.

What matched: each side's order holds at the three places a list goes out. In `greet` (`daemon-clients.ts:293`), in `answerReadLists` (`:328`) and in `broadcastInbox` (`:403`), the lists are built once, the notices take them, what they say of a hold is kept, and the same lists are sent. `NoticesSubject.take` (`apps/desktop/src/daemon/daemon-notices.ts:121`) compares, keeps and sets a timer; it sends nothing and builds no list, so no list goes out between the take and the send. With each of the three calls of `takenLists()` made `lists()`, a case of `apps/desktop/test/daemon-notices-run.test.ts` failed, and with each of the three calls that keep what was told of a hold removed, a case of `apps/desktop/test/daemon-reads-branches.test.ts` failed, each a case of its own (`## Probes`).

What matched: the base's five commits of the range bring no event the comparison does not hold and no sentence on notifications that this work's documents contradict. Their diff adds no call that raises a notification and no kind (`git diff 27d5da525 e6c2053a9^2 -- apps/desktop/src/shared apps/desktop/src/renderer`). A chain that a wait refused at a start Owlery made by itself now rests on a hold in place of standing stopped, for the window and the daemon alike, since both read one comparison. The one changed sentence that names notifications, the press that outlasts the lists, says the window raises them as each message comes, which the comparison in the window still does.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are the five of rounds 1 and 2, at the same lines as in round 2, and each stands for the reason round 1 gives.

One subject: `apps/desktop/src/renderer/renderer.ts` is still the window's root, which takes the daemon's messages and hands each to its module; this work adds the line that takes `ready.mergesLeftTold`.

One subject: `apps/desktop/test/view-line.test.ts` holds the cases of a line's words; this work moved one import.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What a signed app shows: the notification under Owlery's name, that it stays, the click with the app quit and running, the icon in the Dock and the focus, and macOS's question at the start | `frame/questions.md` Q1 | a person |
| Whether the daemon, which runs as Node from a copy of its files, reads the file at `needs` inside the packaged app's archive | `apps/desktop/src/daemon/notifier.ts:88` | a person, with Q1 |
| The broad suite, the repository-wide lint and the typecheck | the branch | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/daemon-clients.ts`, `this.takenLists()` made `this.lists()` in `greet`, in `answerReadLists` and in `broadcastInbox`; `--tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts"` in `<clone>/apps/desktop` | 3 red; the first waited 838 s for the machine's slots and then failed in 13 s |
| `agentic mutate apps/desktop/src/daemon/daemon-clients.ts`, `this.heldTold.toOne(lists.workItems);` removed in `greet` and in `answerReadLists`, and `this.heldTold.toEvery(lists.workItems);` in `broadcastInbox`; `--tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-reads-branches.test.ts"` | 3 red, each in a case of #1225 of its own |
| For each of the three merges, `git merge-tree --write-tree <merge>^1 <merge>^2` in `<clone>`, and `git diff --name-only` of the tree it wrote against the merge | `0b1997263`: no file differs; `4dba07041`: `apps/desktop/src/daemon/daemon-clients.ts` alone; `e6c2053a9`: `docs/architecture.md` and `docs/architecture.ko.md` alone. So each merge is git's own but for the files resolved by hand |
| `node scripts/test-in-electron.mjs --bail 1 test/notices-with-no-window.test.ts` in `<clone>/apps/desktop` | passed, 2 of 2 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named `apps/desktop/src/renderer/renderer.ts`, 966 lines from 965, and `apps/desktop/test/view-line.test.ts`, 957 from 956 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | printed three `paired` lines and two `unasserted` lines, each judged under `## Confirmations` |
