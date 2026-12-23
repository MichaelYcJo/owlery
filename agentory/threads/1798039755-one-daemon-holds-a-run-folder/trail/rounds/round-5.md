# Review round 5: 1798039755-one-daemon-holds-a-run-folder

```aicd
target: e53ce0a3a, fixes c40f674d6..e53ce0a3a
```

This is the verifying round of round 4's four closes, by the proofer that wrote it. The range changes sentences alone: the rule in both editions, the changelog, `pr.md`, `frame/design.md`, `frame/plan.md` and one comment. No case and no line of code changed, so the round ran nothing and stands on round 4's probes and on reading.

The four closes hold. The three sentences the round was asked to break do break, each by a case the first round of wording did not think of. Two of them are round 4's own wording. They are one finding, since one cause makes them.

## Findings

### 1. The sentences on an open near a quit hold for two apps of which the first answers, and are false with a third app or a frozen first one

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:86`, `docs/architecture.ko.md:86`, `apps/desktop/src/main/single-instance.ts:67`, `apps/desktop/src/main/main.ts:107`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/changelog.md:15`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/pr.md:5`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/frame/design.md:43`, `agentory/threads/1798039755-one-daemon-holds-a-run-folder/user-flow.md:8`
evidence: read `apps/desktop/src/main/single-instance.ts:84-102`, `apps/desktop/src/main/daemon-control.ts:51-68`; executed in round 4 `test_tmp_r4.mjs`, its starts around a quit and beside a frozen app
recurs: round-4#2
```

Why it matters: each sentence promises an outcome that a case in the same rule takes away.

- **"so once the first has quit none is left."** A second app is refused during the stop, and a third is opened once the quit has begun. The third takes the lock and starts, as all 6 starts launched 50 ms after a quit did in round 4. One is then left.
- **"Until then the running Owlery takes each open."** Where the running one is frozen it takes none. The next bullet of the changelog says that it is ended and replaced. "An app that asks for the lock before it is over is refused" in the rule breaks the same way.
- **"an app opened from then on starts whole."** Two apps opened after the quit began do not both start whole: the first takes the lock and the second goes to it. After a restart into an update that failed, the app has the lock again and refuses an app opened after its quit had begun.

What holds in each case is what the quitting app itself does, and that a refused app does not come back. The wording below says that and no more.

Its place in a chain: by the `recurs:` lines of the rounds it is the second, after round-4#2. With the first inspection's second reason counted, which named the same sentences, it is the third. The words of round 4 fixed the case they were shown and left the promise standing, so this time the promise goes.

`docs/architecture.md`, in place of "An app that begins to quit lets the lock go, so an app opened from then on starts whole.", and the same in `## Rule changes`:

```text
An app that begins to quit lets the lock go, so it refuses no app while it ends, and one opened then starts whole where no other has taken the lock.
```

And in place of the sentence that opens "That stop lasts up to 5 seconds":

```text
It waits up to 5 seconds for the daemon's end and keeps the lock until then. An app it answers in that time exits, and does not start by itself once the first has quit.
```

`docs/architecture.ko.md`, in place of "앱은 종료하기 시작할 때 잠금을 놓으므로, 그때부터 연 앱은 온전히 시작합니다.", and the same in `## Rule changes`:

```text
앱은 종료하기 시작할 때 잠금을 놓으므로, 끝나는 동안에는 다른 앱을 거절하지 않습니다. 그동안 연 앱은 잠금을 먼저 잡은 다른 앱이 없으면 온전히 시작합니다.
```

And in place of the sentence that opens "데몬이 멈추는 데는 길게는 5초가":

```text
앱은 데몬이 끝나기를 길게는 5초 기다리고, 그때까지 잠금을 놓지 않습니다. 그동안 이 앱의 응답을 받은 앱은 종료하고, 먼저 있던 앱이 종료한 뒤에도 저절로 다시 시작하지 않습니다.
```

`changelog.md`, the whole bullet:

```text
- **An Owlery you open once another has begun to quit starts as usual.** One you open before that can close by itself, and it does not start again by itself once the first has quit. Open it again then. "Quit Owlery Completely…" begins to quit only once the background process has stopped, for which it waits up to 5 seconds, so this can happen to one you open during that wait too.
```

`pr.md`, in place of "One that asks for the lock just before that is refused and closes, and none is left once the first has quit.":

```text
One the app answered just before that closes, and does not start by itself once the first has quit.
```

`frame/design.md` B7, in place of "is refused and exits, and none is left once the first has quit":

```text
is refused and exits, and does not start by itself once the first has quit
```

and in place of "and an app that asks for it then is refused and exits":

```text
and an app it answers then is refused and exits
```

`user-flow.md`, the node `leaving`, whose edge leads back to `open`:

```text
leaving["The one you opened closes, and you open it again once the first has quit"]
```

`apps/desktop/src/main/single-instance.ts`, in place of "so an app opened while this one ends is not refused and starts whole":

```text
so an app opened while this one ends is not refused by it
```

and in place of "so until the daemon has stopped the app has the lock and a start is refused":

```text
so until the daemon has stopped the app has the lock and refuses each start it answers
```

`apps/desktop/src/main/main.ts:107`, in place of "so Quit ends the app, and an app opened on the same folder starts whole":

```text
so Quit ends the app, and lets the lock go, so an app opened on the same folder meanwhile is not refused by this one
```

```aicd
verdict: fixed 1ee7ecc23
answer: the round's wording was pasted in each place it names, and the promise is gone
```

## Confirmations

```aicd
confirms: round-4#1
```
What holds: both editions, the changelog and B9 speak of the moment the lock is asked for and of starts some hundredths of a second apart. The row of `gaps.md` on the lock's gap and B2's "B9 has the exception" agree with them.

```aicd
confirms: round-4#2
```
What holds: B7, the changelog and `pr.md` have the round's wording, and the three cases it named are answered: an app that was answered before the quit, one opened late in the stop, and a stop that fails. Finding 1 is on what that wording still promised.

```aicd
confirms: round-4#3
```
What holds: the reason for the order is the one `apps/desktop/src/main/daemon-control.ts` gives, and "before Electron is ready" names its moment in both editions.

```aicd
confirms: round-4#4
```
What holds: the comment names `DevToolsActivePort` as the exception, and it is a comment alone that changed in `apps/desktop/src/main/main.ts`.

What matched: `## Rule changes` follows the documents. The two added rules stand there word for word, with their `check:` lines, in both editions. The two items of *Measure before building* quote the changed opening of a longer rule, before and after, and that opening is the document's. The nit on `frame/plan.md:13` is fixed.

What matched: the two editions say the same in each changed sentence.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the window comes to the front, whether the restart into an update opens the newer app, and whether the dialog shows | `frame/questions.md` Q1 to Q3 | a person |
| What a start does on a disk with no space left | `gaps.md` *Not done* | the orchestrator |
| The suite and the repository-wide checks | `gaps.md` *Not verified* | the broad run |
