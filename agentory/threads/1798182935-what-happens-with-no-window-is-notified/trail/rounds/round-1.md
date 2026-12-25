# Review round 1: 1798182935-what-happens-with-no-window-is-notified

```aicd
target: b74552fa5 against origin/release/next
```

The round read issue #1266 with its two comments, the diff of `origin/release/next...b74552fa5` and the code it calls, and then the frame, the closing memo, the changelog and the three phase records. No earlier round stands, so no fact is carried. The broad suite, the repository-wide lint and the typecheck are `unverified`, and the orchestrator answers them. In the tables below, `<clone>` is the round's clone of the branch at the target, in its scratch directory.

## Findings

### 1. Four or more checks of one work item that fail together are told as "Owlery: 4 things happened in 1 work item", and the click opens the window alone

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-notices.ts:62`, `apps/desktop/test/daemon-notices.test.ts:114`, `docs/architecture.md:832`, `docs/architecture.ko.md:832`, `agentory/threads/1798182935-what-happens-with-no-window-is-notified/frame/design.md:51`, `agentory/threads/1798182935-what-happens-with-no-window-is-notified/frame/plan.md:11`, `agentory/threads/1798182935-what-happens-with-no-window-is-notified/changelog.md:8`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_burst.test.ts` in `apps/desktop` of the clone, and `git grep -n -E 'things happened|More become one|More are one|more than three' -- apps/desktop/src apps/desktop/test docs agentory/threads/1798182935-what-happens-with-no-window-is-notified`
```

Why it matters: the issue's *Done when* asks for a notification "titled with the work item's title and naming the check", and for a click that "opens the app at the work item's view". A push that breaks a pull request's checks often breaks four jobs or more in one read of the watch. The comparison gives one notice for each failed-check event (`apps/desktop/src/shared/notices.ts:305`), and `toTell` turns more than three gathered notices into one that names no work item and no check and opens the window (`apps/desktop/src/daemon/daemon-notices.ts:63` to `:65`). The probe handed the subject one work item whose pull request went from no failed check to four, with no window. The program was handed `{"title":"Owlery","body":"4 things happened in 1 work item","opens":"window"}`. So for the event the issue is about, in the shape it most often takes, the person reads neither which work item nor which check, and the click does not open the work item. A window's page tells the same four as four notifications, each with the title and the check.

The build did what the frame told it: N8 of `frame/design.md` and the row "Notices gather for 5 s, go at most once in 60 s, and more than three become one (N8)" of `frame/plan.md` *Alternatives considered*, which names as its failure scenario that "the one that counts names no work item" and was chosen by judgment. The issue leaves a burst over several work items open. It does not leave open what one work item's failed checks are told as. The fix below changes N8, a `chosen` row, so the orchestrator decides it, and the owner where the orchestrator reads it as a cut of *Done when*.

The fix keeps each rule of N8 but one: more than three notices are first told as one for each work item, and only where those are still more than three as the one that counts. The replaced lines decide three inputs, and the snippet keeps each: up to three notices go as they are; more than three over more than three subjects go as the counting one, with the same words; and a notice that tells of no single work item (a request's batch, a session with no work item, a publish) stays a subject of its own. The cases at `apps/desktop/test/daemon-notices.test.ts:125`, `:136` and `:155` gather five, four and four subjects, so their expectations stand. The search printed the statements of the fact: the two comments of `daemon-notices.ts` (`:22`, `:61`), the case's title at `daemon-notices.test.ts:114`, N8, the plan's row and the changelog's fourth item. It is a sample, since a statement in other words escapes it; the round read `docs/architecture.md:832` and its Korean twin for the fact, and their sentence "a burst is told as one notification that counts it" is among what the fix pass owes. The fix pass owes each of these, and a case of one work item's four failed checks.

```ts
// apps/desktop/src/daemon/daemon-notices.ts, with `opensText` added to the import from "../shared/notices"

/** How many notices that go together are each a notification. More go as one for each work item, and more of those than this as one that counts them. */
const EACH = 3;

/**
 * The notices that go for those gathered: each of up to `EACH`. More go as
 * one for each work item, titled as its notices are, which says the first of
 * them and how many more came, and opens the work item. A notice that tells
 * of no single work item stays alone. Where those are still more than
 * `EACH`, one goes in their place, which counts what happened and in how
 * many work items, and opens the window.
 */
function toTell(gathered: readonly Gathered[]): Notice[] {
  const one = ({ title, body, opens }: Notice): Notice => ({ title, body, opens });
  if (gathered.length <= EACH) return gathered.map(one);
  const groups: Gathered[][] = [];
  const byItem = new Map<number, Gathered[]>();
  for (const notice of gathered) {
    const [id, ...others] = notice.of;
    const single = id !== undefined && others.length === 0;
    const group = single ? byItem.get(id) : undefined;
    if (group) group.push(notice);
    else {
      const made = [notice];
      groups.push(made);
      if (single) byItem.set(id, made);
    }
  }
  if (groups.length <= EACH)
    return groups.map((group) => {
      const [first, ...more] = group as [Gathered, ...Gathered[]];
      if (more.length === 0) return one(first);
      // Notices of one pane keep the pane. Others of the work item open its view.
      const opens = more.every((each) => each.opens === first.opens) ? first.opens : opensText({ at: "work-item", workItemId: first.of[0] as number, pane: null });
      return { title: first.title, body: `${first.body}, and ${String(more.length)} more`, opens };
    });
  const items = new Set(gathered.flatMap(({ of }) => of)).size;
  return [{ title: "Owlery", body: `${String(gathered.length)} things happened${items === 0 ? "" : ` in ${String(items)} work item${items === 1 ? "" : "s"}`}`, opens: "window" }];
}
```

```md
docs/architecture.md:832, in place of "Notices that come close together are told together, and a burst is told as one notification that counts it.":
Notices that come close together are told together. Where more than three come, those of one work item are told as one notification that names the first and counts the rest, and a burst over more than three work items is told as one notification that counts it.

docs/architecture.ko.md:832, in place of "가까이 붙어 일어난 일은 함께 알리고, 한꺼번에 몰리면 몇 건인지 세는 알림 하나로 알립니다.":
가까이 붙어 일어난 일은 함께 알립니다. 셋보다 많으면 한 작업의 일은 첫 일을 말하고 나머지를 세는 알림 하나로 알리고, 셋보다 많은 작업에 걸쳐 몰리면 몇 건인지 세는 알림 하나로 알립니다.
```

```aicd
verdict: fixed 934b01d3c
answer: More than three gathered notices are first one for each work item, titled by it, with its first notice's words and how many more came, and a click opens that work item; the one that counts stands only where more than three are left. The round's text of `toTell` was read against N8 and the code and taken as it stood. What the replaced line handled: up to three stay as they are (kept, "goes as it is where up to three things happened" and "goes as three notifications where three things happened" in `daemon-notices.test.ts`); more than three with work items counted once and what is of no work item left out of that count (kept, the same second case and "counts the work items of a request whose batch is ready"); the same in a window's `ready` (kept, "goes in the `ready` of a window that connects while it gathers"); more than three of three subjects or fewer counted as one (dropped, the finding). New cases: four failed checks of one work item, the pane a click keeps, and the notices that stay alone. Three of the first nine mutants survived (the early return for up to three, a request of several work items grouped with its first, two sessions of no work item grouped as one) and are red against the case "goes as it is where up to three things happened" of 10ab3cf56; the other six were red at once. N8, the row of `frame/plan.md`, both editions of `docs/architecture.md`, the items of *Rule changes* and the changelog say the new rule since 1ee1fb3bd, which also adds the two items of the nit on `docs/product.md` and its Korean edition. The round's `git grep` still prints the texts of the new rule, its code and its cases, the row of `frame/plan.md` *Judgments of the run* that decided it, this record, `notices-with-no-window.test.ts:116`, whose counting notice is only a text the page raises, and `trail/phases/phase-2.md:17`, whose words for the one that counts still hold where it stands.
```

### 2. No case holds that the lists of a `ready` and of a `readLists` answer pass the comparison before they are sent

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-clients.ts:288`, `apps/desktop/src/daemon/daemon-clients.ts:322`, `apps/desktop/test/daemon-notices-run.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace 'this.send(socket, { type: "inbox", ...this.takenLists() });' 'this.send(socket, { type: "inbox", ...this.lists() });' --replace 'const lists = this.takenLists();\n    const untold' 'const lists = this.lists();\n    const untold' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts"`, and the same two breaks against `test/daemon-notices-pane.test.ts test/notices-with-no-window.test.ts test/daemon-inbox-reads.test.ts`
```

Why it matters: the daemon tells nothing of its first lists, and compares each later ones with the last it took (`apps/desktop/src/daemon/daemon-notices.ts:90` to `:92`). `takenLists` is called at three places, and the build's break took the call out of `takenLists` itself, which the cases see through the broadcast. With the `ready` of `greet` (`:288`) or the answer of `answerReadLists` (`:322`) built by `lists()` in its place, each of the four files passed. At `:288` the call is what gives the daemon its `before` where a window's `ready` is the first lists the daemon builds: without it, the first change after that window left is compared with nothing and told by none, which is N1 and N2 for a daemon that changed nothing while its first window stood. It also puts what the hello's read found into that window's `ready`, which `trail/phases/phase-2.md` states as how a daemon that lived for days without a window tells it. The flow is rare, since a pane's start or a read that changed something broadcasts first. A later edit can drop either call and no case fails.

For `:322` the round found no flow in which the answer carries a change that no broadcast carried before it: the reads the answer waits for broadcast what they change. The fix pass pins `:288`, and for `:322` either pins a flow it finds or says in its `answer:` that it found none.

```md
A case of `apps/desktop/test/daemon-notices-run.test.ts`, in the words of its helpers:
- a daemon started on a store that already holds one open work item, so that nothing is broadcast before a client connects;
- a window connects, is sent its `ready`, and leaves with no `inbox` between;
- a pane of the work item begins to wait, or a check of its pull request fails;
- the stand-in program is handed one notice of that change.
Seen red with `const lists = this.takenLists();` of `greet` replaced by `const lists = this.lists();`.
```

```aicd
verdict: fixed a8d18d1bc
answer: Each call serves a flow, so both stay, and no code changed. The daemon stores each pull request of a turn as it is read and sends the lists once the whole turn has ended, so a window can be sent a failure before the daemon sends it to every window. In `greet`: a window that connects then has the failure in its `ready`, and the call makes that `ready` tell it once; without it the window says nothing and the program tells it after the window left. In `answerReadLists`: a window that reads the lists again then is sent the failure and raises it, and without the call the program tells it a second time once the window left. Two cases in `daemon-notices-run.test.ts` hold one of two pull requests' reads while the other is stored: "goes with the `ready` that carries it, and is not told again once that window left" and "is not told again where the window read the lists again and then left". With `this.lists()` in place of the call, the first is red at the missing notice of the `ready` and the second at the notice told twice; `agentic mutate` left no survivor.
```

### 3. Nothing shows that the notice process takes no place in the Dock and no focus, and nothing asks the person to look

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/main/notice-main.ts:12`, `apps/desktop/test/notice-process-app.test.ts:80`, `agentory/threads/1798182935-what-happens-with-no-window-is-notified/frame/questions.md:12`
evidence: executed `agentic mutate apps/desktop/src/main/notice-main.ts --replace 'if (process.platform === "darwin") app.setActivationPolicy("accessory");' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/notice-process-app.test.ts test/notice-process.test.ts"`; read `apps/desktop/src/main/main.ts:128`, `apps/desktop/test/notice-process-app.test.ts:80`
```

Why it matters: P2 of `frame/design.md` promises that the notice process "makes no window, takes no place in the Dock and no focus". The case of P2 (`notice-process-app.test.ts:80`) asserts the window, the lock, the daemon and the files, and nothing of the Dock or the focus. No case can: each start of the process by a case sets `OWLERY_BACKGROUND=1`, as `frame/plan.md` *Phases* requires, and under that value `main.ts:128` sets the same activation policy itself. With the line of `notice-main.ts:12` removed, both files passed. So the one line that keeps a second Owlery icon out of the Dock each time a notification comes, in a person's start, is held by nothing, and Q1 of `frame/questions.md` asks the owner about the notification and the click alone. A person's run is the one place the promise can be seen, so the fix adds it to Q1. The same look answers whether macOS hands the notice process an open at its own start, at which `notice-main.ts:29` would open the app beside it (the row of `## Not judged` on `activate`).

```md
frame/questions.md Q1, added to the cell *Question* after "Does a click open Owlery at that work item?":
While the notification comes: does a second Owlery icon appear in the Dock, does a window of Owlery open by itself, and does the app in front keep the keyboard?

frame/questions.md Q1, added to the option **It does not**:
An icon in the Dock, a window that opens by itself or a lost focus is a defect of phase 3 too.
```

```aicd
verdict: fixed 970a3267a
answer: The process that shows notices now sets its own policy as the first act of `showNotices`, and `main.ts` leaves a start that shows notices to it, so `OWLERY_BACKGROUND` no longer decides what the case sees. The P2 case of `notice-process-app.test.ts` asks macOS what it holds the process as (`lsappinfo`, `UIElement`) and is red without the line, with `Foreground`. The condition added to `main.ts` has no case of its own: under it alone the process sets the same policy twice, which nothing observes, and it stands so that the P2 case reads the process's own act. A probe found more than the finding says: where a person opens Owlery while the process runs, macOS gives the process a place in the Dock, and it kept it until it ended. The process now sets its policy again at each such open; `notice-process.test.ts` holds the act and its order before Electron is ready, both seen red, and the probe on a packaged app showed the icon gone after it. Q1 of `frame/questions.md` asks for the icon, a window that opens by itself and the focus since 1ee1fb3bd. The question on `activate` under *Not judged* is answered: a packaged app started as the daemon starts it was sent none at its own start in three runs, and one at an open by `open`, so 1f8f52268 says so where the process hears it, and nothing else changed for it.
location: `apps/desktop/src/main/notice-process.ts`, `apps/desktop/src/main/main.ts`, `apps/desktop/test/notice-process.test.ts`
```

## Confirmations

What matched: the change does what the issue asks where up to three notices gather. A failed-check event stored with no window is gathered by `NoticesSubject.take` (`apps/desktop/src/daemon/daemon-notices.ts:90`), titled with the work item's title and naming the check (`apps/desktop/src/shared/notices.ts:305`), and handed on once. A window that connects takes its first lists as its `before` and raises only what `ready.notices` names (`apps/desktop/src/renderer/renderer.ts:492`). Each kind filters a muted work item in the comparison both sides run. Finding 1 holds the case where the answer is no.

What matched: each order of a window's end, a window's start, the daemon's start, its idle exit and an update tells an event once or, in the states the phase records name as limits, never, and none twice. Read: a client is a window only from its `ready` on (`daemon-clients.ts:290`), so what is broadcast while it greets is gathered and goes in its `ready`; the gathered notices leave by one `splice` to one taker (`daemon-notices.ts:124`); the idle exit hands on first and waits for the program (`daemon-clients.ts:454`); a close drops them. A notice waits 60 s at most before it goes, so none is told as new days later; what the hello's read finds after days without a window goes in that window's `ready`.

What matched: what worked before still works. `renderer.ts#takeLists` gives the comparison the same lists before and now, the same work item in front and panes on the stage, and raises in the same order of kinds as the loops it replaces; a click resolves against the lists at the click as before (`apps/desktop/src/renderer/view/notice-opens.ts:29`).

What matched: the notice process cannot become a second Owlery and always ends. `main.ts:70` loads its script before anything reads the environment, and `main.ts:286` returns before the lock, the window, the handlers and the daemon; nothing above that line starts a process or writes a file. It ends itself 12 s after its start at the latest and 1 s after that where nobody takes its answers (`apps/desktop/src/main/notice-process.ts:139`), and the daemon ends its process group at 15 s and at its close (`apps/desktop/src/daemon/notifier.ts:97`). An open that reaches it is answered by opening the app beside it, once.

What matched: a notice's text reaches no command line, no shell and no log. The notices go to the program's standard input as JSON, the program is started without a shell, and the log's line holds a count and the program's reason with control characters replaced and 300 characters at most (`notifier.ts:113`). No kind reads what a session printed: the title is the work item's, a pane's label or a release's, and the body is fixed words with a check's name or a login; `keptLists` empties a session's text and a question's and a chain's (`notices.ts:68`).

What matched: a click whose target is gone opens the window and leaves its screen, a notification of another run folder opens the window alone (`apps/desktop/src/main/notice-click.ts:16`), and a pane's id of an earlier daemon that is no tab of the work item is passed over by `apps/desktop/src/renderer/view/stage.ts:109`.

What matched: macOS is asked through the app alone, at a load of its page in a person's start (`main.ts:302`), and never by a start in the background or by the notice process. A refused permission gives one line of the log for each hand, which are 60 s apart at the least.

What matched: `docs/architecture.md` *Memory design*. The daemon holds one trimmed copy of its last lists, the gathered notices for 60 s at most, and one commit for each work item whose way back ended; the notice process holds memory while it runs. The copy grows with the work items held, the archived among them, which the phase record measured at under 1 KB each.

What matched: the merge `75fd9f92b`. `ClientsSubject.busy` holds the base's headless session that waits for the machine beside this work's split of `checkIdle`, and `apps/desktop/src/daemon/main.ts` holds both imports; `git show 75fd9f92b --cc` prints no other hand-resolved hunk of the two files.

What matched: both editions of `docs/architecture.md` and of `docs/product.md` say one thing, and the items of `## Rule changes` stand in the documents as the design gives them.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`. `notice-program.test.ts:100` and `notice-click.test.ts:21` are tables of their own function's refusals and share only a body's shape with the cases they are paired with. `daemon-notices-run.test.ts:255` and `daemon-notices.test.ts:193` hold N5 in a running daemon with real git and in the subject on a clock of its own, which the plan asks for apart. `notice-process-app.test.ts:60` asserts through `app.until` and `app.reload`, which throw, and `notices.test.ts:113` through its helper `alike`.

One subject: `apps/desktop/src/renderer/renderer.ts` is still the window's root, which takes the daemon's messages and hands each to its module; the change replaced its loops over the kinds by one call and added the three functions that hand a click on.

One subject: `apps/desktop/test/view-line.test.ts` holds the cases of a line's words, and the change moved one import.

## Nits

| What differs | Location |
|---|---|
| The diff rewrote a sentence of `docs/product.md` and of `docs/product.ko.md` on a failure a window finds as it connects, and `## Rule changes` holds no item for either | `agentory/threads/1798182935-what-happens-with-no-window-is-notified/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What a signed app shows: the notification under Owlery's name, that it stays once the process ended itself, the click with the app quit and running, and macOS's question at the start (P1, P5, C1, C2) | `frame/questions.md` Q1 | a person |
| Whether macOS hands the notice process an `activate` at its own start. `notice-main.ts:29` hears it as a person's open and opens the app, so Owlery's window would open at each notification. Only a packaged app opens one, so no run here shows it | `apps/desktop/src/main/notice-main.ts:29` | a person, with Q1 |
| Whether the daemon, which runs as Node from a copy of its files, reads the file at `needs` inside the packaged app's archive | `apps/desktop/src/daemon/notifier.ts:88` | a person, with Q1 |
| Whether #1641's kind of notification fits the comparison. Its branch at `0fe9bb3e4` holds no `apps/desktop/src/shared/notices.ts` and its diff adds no kind to `apps/desktop/src/renderer/view/notifications.ts`. It adds `PullRequest.personHold`, which `keptLists` keeps | `apps/desktop/src/shared/notices.ts:79` | the orchestrator |
| `user-flow.md`, which `frame/design.md` *User flow* says the work owes, is not in the work item's directory at the target | `agentory/threads/1798182935-what-happens-with-no-window-is-notified/` | the orchestrator |
| The broad suite, the repository-wide lint and the typecheck | the branch | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_burst.test.ts` in `<clone>/apps/desktop`: `NoticesSubject` with no window, then lists in which one work item's pull request holds four failed checks | the program was handed `[{"title":"Owlery","body":"4 things happened in 1 work item","opens":"window"}]` |
| `agentic mutate apps/desktop/src/daemon/daemon-clients.ts`, three breaks, each `this.takenLists()` replaced by `this.lists()`: in `answerReadLists`, in `greet`, in `broadcastInbox`; `--tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-run.test.ts"` | 1 red, 2 survived: the break in `broadcastInbox` failed a case, those in `answerReadLists` and `greet` failed none |
| The breaks in `answerReadLists` and `greet` again, `--tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-notices-pane.test.ts test/notices-with-no-window.test.ts test/daemon-inbox-reads.test.ts"` | 0 red, 2 survived |
| `agentic mutate apps/desktop/src/main/notice-main.ts --replace 'if (process.platform === "darwin") app.setActivationPolicy("accessory");' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/notice-process-app.test.ts test/notice-process.test.ts"` | survived: no case failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named `apps/desktop/src/renderer/renderer.ts`, 965 lines from 964, and `apps/desktop/test/view-line.test.ts`, 938 from 937 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | printed three `paired` lines and two `unasserted` lines, each judged under `## Confirmations` |
