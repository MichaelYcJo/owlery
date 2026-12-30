# Review round 8: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: 193667690f7822acf7026c9d283ad47fc8174d98, fixes 49965019b60770cb219cc0183e12848e607911d7..193667690f7822acf7026c9d283ad47fc8174d98
```

The fixes stand in d53b78db5, and the records in e1e22dde9 and 193667690. Nothing was carried as judged but what the earlier rounds say of the files this range leaves alone.

## Findings

None.

## Confirmations

```aicd
confirms: round-7#1
```
What holds: `held-silence.ts` gives the timers back by `onTestFinished`, which vitest calls after the case's clean-ups whether or not one threw. With a first case whose clean-up throws, the next case finds both timers restored, and the one after it holds a silence and passes. The parameter is gone at the helper and at each caller, and the comment says when the timers come back.

What matched: "lists a pane that sent no event in the time after its start as waiting" still shows the daemon's own behaviour. The daemon sets the timer, reads the clock and sends the lists; the case says only when the time is over. It fails where the state takes the pane's start in place of the time the silence was called at, and where the silence tells nobody.

What matched: its second inbox. The wait of 200 ms stood for "no second inbox came". The case now lets the time pass once more, which calls a timer the silence set anew, and then has each client answered by the daemon, which comes after all it had sent. It fails for a second inbox sent at once, for one sent on the next turn of the loop, and for one from a timer set anew. An inbox from a timer of another length would go unseen, as one longer than 200 ms did before.

What matched: the changelog's item on the silent pane, and the sentence of `trail/phases/phase-5.md` that round 7's nit named.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program:
- `apps/desktop/test/daemon-panes-agent-state.test.ts` "lists a pane that sent no event in the time after its start": the time passes at line 264 on the pane having started, shown reached by the wait for `started`, and the count of the inboxes stands on the daemon having sent what the second pass asked for, shown reached by `settled` at line 269; the other changed cases changed in the helper's call alone
- none in `held-silence.ts`: it holds no case, and the timers are those of the case's own process

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over phase 5 | `gaps.md` *Not verified*, row 7 | the orchestrator, from the first broad gate of this pull request |
| This work beside #2205, which `origin/release/next` took in after the target at 0be7aa1e4. It merges with no conflict. It changes what the lists say of a refused commit that a merge waits for, which `finding-step-merge.test.ts` waits on | `apps/desktop/test/finding-step-merge.test.ts:27` | the orchestrator, at the merge of the base before the gate |

## Probes

Each but the last two rows stood in a clone outside the repository, in one turn of the launcher.

| Command | Result |
|---|---|
| A scratch file of three cases that hold a silence or read the timers, the first with a clean-up that throws | The first failed with its clean-up's own error, and the two after it passed |
| `daemon-panes-agent-state.test.ts` "lists a pane that sent no event", with a second inbox sent at once, with one sent by `setImmediate`, and with a timer set anew that sends one | Failed each time at the count of the inboxes |
| The same case with the silence given the time of the pane's start | Failed: `stateSince` 100 where 700 is expected |
| The same case with a silence that sends no lists | Failed at its wait for the inbox |
| `git merge-tree --write-tree` of the target and `origin/release/next` in the clone | No conflict |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No file and no line |
| `node scripts/documents-check.mjs` | Passed: 8 documents, each with its Korean twin |
