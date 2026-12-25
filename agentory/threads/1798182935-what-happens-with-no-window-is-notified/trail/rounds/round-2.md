# Review round 2: 1798182935-what-happens-with-no-window-is-notified

```aicd
target: 439d5c176, fixes b74552fa5..439d5c176
```

The round read round 1's record with its closes, then the branch's own commits of the range (`git log --no-merges -p b74552fa5..439d5c176 ^origin/release/next`), the resolution of the merge `4b2d6a023` (`git show 4b2d6a023`) and that merge against each parent, and then the records the range changed: the frame, `gaps.md`, `changelog.md` and the new `user-flow.md`. From round 1 it carried where each subject stands and nothing else; each verdict below was reached at this target. The broad suite, the repository-wide lint and the typecheck are `unverified`, and the orchestrator answers them. In the tables below, `<clone>` is the round's clone of the branch at the target, in its scratch directory.

Two limits the build read and did not run were run here, in the subject on a clock of the probe's own, and neither is a finding. A merge left to the person that the daemon finds before its first whole read ended, with no window, is told by none, and stays untold where its hold later goes and comes back the same, since the daemon keeps it as told (N7 of `frame/design.md`). A daemon exists with no window in that time only where the app that started it left within the seconds that read takes, so a person comes to it by quitting Owlery right after opening it while something keeps the daemon; the work item's line and the summary then say what no notification did. A daemon that restarts while a refusal's hold is away tells the same refusal again once the hold comes back, which costs one notification that repeats a true thing; a daemon that restarts while the hold stands tells nothing again.

## Findings

### 1. A case of the built app reads the file the pane's process writes before that process has written it, and fails under load

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/notices-with-no-window.test.ts:72`
evidence: executed `node scripts/test-in-electron.mjs --bail 1 test/notices-with-no-window.test.ts` in `apps/desktop` of the clone, twice
```

Why it matters: the case "tells once what happened while the app was quit" opens with one read of the file `pane-saw`, which the stand-in for the pane's shell writes as it starts, and expects it to hold `unset`. Nothing before that line waits for the pane's process: `beforeAll` ends once the page shows Alpha as working, which the hook's event fed by the case makes, not the shell. The first of the round's two runs of the file at the target, started right after other runs of the suite in the clone, failed there with `expected 'the pane noted nothing' to be 'unset'` after 8 ms of the case, and nothing of the tree had been changed for it. The second run, by itself, passed. So the case fails on a machine that is busy, as the broad gate's is, with no defect in what it holds, and what it holds (no pane sees `OWLERY_NOTIFIER`) is then not read at all. The line stands since `971b56f4f` of phase 2; round 1 did not meet it. The fix waits for the file's text, with the wait the file already imports. It has no precondition at the file system beyond the one the case has: the stand-in writes the file with one `printf`, so the wait also passes over the moment in which the file stands empty.

```ts
// apps/desktop/test/notices-with-no-window.test.ts:72, in place of the `expect(existsSync(...) ? ... : "the pane noted nothing").toBe("unset");` line
    const noted = join(made.base, "pane-saw");
    expect(await until(() => (existsSync(noted) ? readFileSync(noted, "utf8") || undefined : undefined), "what the pane's process noted of its environment")).toBe("unset");
```

```aicd
verdict: fixed fdb92a2ed089dfe66d5dad43dd96612dffd862b7
answer: The case waits with `until` for what the pane's process notes, and passes over the file while it is absent or empty. The round's two lines were read against the stand-in and taken as they stood. With the stand-in made to wait 3 s before it writes, the old line failed after 8 ms with "expected 'the pane noted nothing' to be 'unset'" and the new one passed; the delay is not committed. The case is still red where the pane sees `OWLERY_NOTIFIER`: with the daemon reading the variable and not taking it out of its environment, this line fails with the program's JSON in place of `unset`. Each other read of a file that a process of a case writes, in the test files this work added or changed a case in, was read and waits already: for the text or the count of runs (`daemon-notices-run.test.ts`, `daemon-notices-merge.test.ts`, `daemon-notices-pane.test.ts`, `notice-process-app.test.ts`), for a file put in place by a rename (`notice-program.test.ts` and the port in this file), or for the end of the process that wrote it (`notice-program.test.ts`, `daemon-client.test.ts`). So no other line changed.
location: `apps/desktop/test/notices-with-no-window.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `toTell` at `apps/desktop/src/daemon/daemon-notices.ts:69` tells more than three gathered notices as one for each work item first, and the probe that gave "Owlery: 4 things happened in 1 work item" in round 1 now gives `Fix the login | Check failed: build, and 3 more | work-item/1`. The fix replaced a mechanism, and the close lists what the replaced line handled with a case for each kept item. The early return for up to three and the grouping of a request of several work items, two of the three mutants the close names as first surviving, are red against `apps/desktop/test/daemon-notices.test.ts` at the target. N8, the plan's row, both editions of `docs/architecture.md:832`, the items of `## Rule changes` and the changelog's fourth item state the new rule.

```aicd
confirms: round-1#2
```
What holds: both calls stay, and each has a flow and a case. `apps/desktop/test/daemon-notices-run.test.ts` holds one of two pull requests' reads while the other is stored, so a window's `ready` and its `readLists` answer carry a failure no broadcast carried yet. With `this.lists()` in place of `this.takenLists()` at `daemon-clients.ts:288` and at `:322`, each break failed a case of that file, where both passed in round 1.

```aicd
confirms: round-1#3
```
What holds: the process sets its own policy as the first act of `showNotices` (`apps/desktop/src/main/notice-process.ts:123`) and again at each open it hears (`:126`), and `apps/desktop/src/main/main.ts:128` leaves a start that shows notices to it. With either call removed, `apps/desktop/test/notice-process.test.ts` failed. The case of P2 asks macOS what it holds the process as (`apps/desktop/test/notice-process-app.test.ts`, `lsappinfo`), which no value of `OWLERY_BACKGROUND` answers for it now. Q1 of `frame/questions.md` asks the owner for the icon, a window that opens by itself and the focus. The build's claim that the built-app case is red without the policy was read and not run again: the break gives the process a place in the Dock of the person at the machine and may take their focus.

What matched: the merge `4b2d6a023` dropped nothing of either side. Against the base's parent, `apps/desktop/test/view-line-state.test.ts` and `apps/desktop/test/view-line.test.ts` differ by this work's three import lines alone, so each case the base added stands. `apps/desktop/src/renderer/view/line.ts` keeps the base's `runFilesMark` and its row of a merge left to the person, and `renderer.ts` keeps the base's `repositorySetup` and raised the base's notification beside the comparison. The base changed the comment at the head of `renderer/view/notifications.ts` alone, and `apps/desktop/src/shared/notices.ts` says the same of `merge-left.ts` since `7fcbf2335`. Against this work's parent, the merge changed `renderer.ts`, `shared/line-state.ts` and `shared/protocol-github.ts` among this work's files, each by the base's lines.

What matched: a merge left to the person is told once in an ordinary day, by the window or by the daemon. It is one entry of `KINDS` (`notices.ts:138`), so the daemon tells it with no window; the daemon and the window each keep the last refusal of a work item, the daemon also while a window tells, and `ready.mergesLeftTold` hands the daemon's to a window that connects (`daemon-notices.ts:138`, `apps/desktop/src/renderer/renderer.ts:492`). Read and run: told with no window and not again where its hold goes and comes back; in the `ready` of a window that connects while it gathers, and then handed to nobody; not told by the daemon after a window that was sent it left; none for a muted work item. Each of the five wirings of the join failed a case when broken (`## Probes`). A window of an earlier build beside this daemon raises none and counts as a window, and a window of this build beside a daemon of an earlier build is sent no such field and keeps its own, as before the join; two windows each raise their own, as for every kind.

What matched: the documents' sentences on notifications say one thing in both editions and hold against the tree: `docs/product.md:79` and `:120` with their Korean twins, `docs/architecture.md:829` and `:832` with theirs, each as its item of `## Rule changes` gives it. `changelog.md` and `user-flow.md` state the grouping of more than three, the mute, the wait of 5 s and of a minute, and the click as the code has them.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are the five of round 1, at `daemon-notices-run.test.ts:303`, `daemon-notices.test.ts:233` and `notices.test.ts:126` now, and each stands for the reason round 1 gives: two tables of a function's refusals paired by a body's shape, N5 held in a running daemon and in the subject, and two cases that assert through a helper that throws. The cases the join added hold the refusal at four layers, the comparison, the subject, a running daemon and the page, and none repeats `apps/desktop/test/merge-left.test.ts`, which holds the function.

One subject: `apps/desktop/src/renderer/renderer.ts` is still the window's root, which takes the daemon's messages and hands each to its module; the range added the line that takes `ready.mergesLeftTold`.

One subject: `apps/desktop/test/view-line.test.ts` holds the cases of a line's words; this work moved one import, and the cases the merge brought are the base's.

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
| `node scripts/test-in-electron.mjs test/test_tmp_refusal.test.ts` in `<clone>/apps/desktop`: `NoticesSubject` with no window, over six orders of lists | told once where a refusal goes and comes back the same; told by none where it came before the first whole read ended, also after it went and came back; told by none where a daemon starts with it stored and it goes and comes back; told again where a daemon starts while its hold is away and the same one comes back; four failed checks of one work item gave `Fix the login`, `Check failed: build, and 3 more`, `work-item/1` |
| `agentic mutate apps/desktop/src/daemon/daemon-notices.ts`, five breaks: the early return of `toTell` removed; `const single = id !== undefined;`; `mergesLeftTold: new Map()` in `take`; the told merges left out of the loop that forgets a work item that is gone; `ready.mergesLeftTold` never sent; `--tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-notices.test.ts test/daemon-notices-merge.test.ts"` | 5 red |
| `agentic mutate apps/desktop/src/shared/notices.ts`, the entry of `KINDS` for a merge left to the person removed; `--tests "node scripts/test-in-electron.mjs --bail 1 test/notices.test.ts test/daemon-notices.test.ts"` | red |
| `agentic mutate apps/desktop/src/daemon/daemon-clients.ts`, `this.takenLists()` replaced by `this.lists()` in `answerReadLists` and in `greet`; `--tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts"` | 2 red |
| `agentic mutate apps/desktop/src/main/notice-process.ts`, each of the two calls of `system.staysOut()` removed; `--tests "node scripts/test-in-electron.mjs --bail 1 test/notice-process.test.ts"` | 2 red |
| `agentic mutate apps/desktop/src/renderer/renderer.ts`, `held.mergesLeftTold.set(workItemId, refusal);` removed and `mergesLeftTold: new Map()` handed to the comparison; `--tests "node scripts/test-in-electron.mjs --bail 1 test/notices-with-no-window.test.ts"`, first run | no baseline: the file failed as it is, at `notices-with-no-window.test.ts:72`, and no break was written |
| `node scripts/test-in-electron.mjs test/notices-with-no-window.test.ts`, by itself | passed, 2 of 2 |
| The same two breaks of `renderer.ts`, second run | baseline passed, 2 red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named `apps/desktop/src/renderer/renderer.ts`, 966 lines from 965, and `apps/desktop/test/view-line.test.ts`, 957 from 956 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | printed three `paired` lines and two `unasserted` lines, each judged under `## Confirmations` |
