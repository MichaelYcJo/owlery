# Inspection: 1798580923-the-wait-on-checks-knows-every-check

`<scratch>` is the inspector's scratch directory. The tables are of the last part, phase 5, audited as a first run: the branch does not descend from the commits the earlier blocks name. The breaks ran in clones at `5c54f7982`, whose code is that of the audited commit. `<runner>` is `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --bail 1`, in `apps/desktop`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Breaks of which words a merge waits for are red: a finding's mark counted, the mark of the step beside a reversal counted, every step beside a returned decision left out | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/phases/phase-5.md`, *Seen red* | `agentic mutate src/daemon/decision-record-text.ts <3 pairs> --timeout 0 --out <scratch>/m-words --tests "<runner> test/pull-request-watch.test.ts test/merge-waits.test.ts"` | holds: 3 mutants, 3 red |
| Breaks of the refused commit's sentence are red: every word owed named where the hold is not on the record, every one named where it is, every mark named once one holds the merge | the same | the same over `src/daemon/merge-waits.ts` | holds: 3 mutants, 3 red |
| Breaks of the merge's own count are red: every word owed counted, the steps read from the head's record | the same | the same over `src/daemon/pull-request-watch.ts` | holds: 2 mutants, 2 red |
| The cases of A29 to A32 are red against the code before the change | the same, the table over the running daemon | `src` of `7a4e4c274` in a clone, with `node scripts/test-in-electron.mjs test/daemon-stay-answered.test.ts -t "#2180"`, and `test/pull-request-watch.test.ts` for A32 | holds: the five over the running daemon fail, each at its wait for what the lists say, and so does A32 |
| Over the running daemon, a refused commit that names every word owed, and lists that are sent only where `wordOwed` changed, are red | the same table | `agentic mutate src/daemon/daemon-word.ts <2 pairs> --timeout 0 --out <scratch>/m-word --tests "<runner> test/daemon-stay-answered.test.ts -t #2180"` | holds: red at A29, and red at A30 |
| The refused start of the merge of the base stores a sentence that stands past the route's commit | the same table | `agentic mutate src/daemon/daemon-chain-start.ts`, the sentence of the wait put back, with `test/daemon-bring-up.test.ts -t #2180` | holds: red at the stored sentence |
| The sentence, the stay's hold and the merge read one count | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/phases/phase-5.md`, "One function says which words" | a case of the inspector's own that calls `unreadBeforeMerge`, `mergeWords`, `wordsRefused`, `holdShown` and `waitShown` over a record with a returned decision, its step, a step that holds the merge, two findings' steps and a second decision: each set of words in the commit and in the worktree, in both orders | holds over 1298 states: the count is the one the issue's words give, the lists show a hold of the person's exactly where a word, a step left or an unanswered reversal holds the merge, and the sentence names those words alone |
| Which built-app files the listing names for the paths the build copies | the same record, "The listing on the paths of F25" | `node apps/desktop/scripts/tests-reading.mjs <path>` for a file of `role-bundle/`, `src/renderer/index.html`, `themes.css` and a file of `assets/` | holds: 7 of the 101 for the first and none for the others, as `docs/testing.md` and its Korean twin say |
| Nothing of the row of *Removes* stands | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md`, *Removes* | the search of the part before this one, whose hits this diff adds none to, and the changed line of `docs/testing.md` and `docs/testing.ko.md` read whole | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2180: the sentence counts the marks the merge waits for, by the rule the merge reads | `apps/desktop/src/daemon/decision-record-text.ts#mergeWords`, read by `pull-request-watch.ts#unreadBeforeMerge` for the merge and, through `owed-reads.ts#OwedReads.mergeWordsOf`, by `daemon-word.ts#WordSubject.refusedOf` for the sentence | holds |
| #2180: a merge that no such mark holds keeps the background process | `apps/desktop/src/daemon/watch-waits.ts#WatchWaits.mergeWait`, which reads the hold the lists show; `apps/desktop/test/daemon-stay-answered.test.ts`, A29 | holds: the daemon stays, and makes the merge once GitHub answers |
| #2180: a case holds a finding's step alone, and one beside a step that does hold the merge | `apps/desktop/test/daemon-stay-answered.test.ts`, A29 for each kind of finding's step, and A30 | holds |

## Notes

No note.

```aicd
target: c9172da0888e9bce4db621a7d2b7879d6f423d57 against 2be3e510097694919998ef542ad2549b9350a649
Verdict: cleared
```

```aicd
target: ea92262e804846270f103436881bcd957ce831fc against b6afd097b238af3d070658fae7bae348f9d98d2a
Verdict: cleared
```

```aicd
target: dfb4e2c23daa26b606881cdfbbe6b09c629ef0a0 against 1f18931a454676140691e5585b28b65f157a66dc
Verdict: cleared
```

```aicd
target: 643ebed434ef11dbf211ed8291fdbdca2f883b58 against 7a4e4c274c4798f9f0522b218081f74b447c0d31
Verdict: cleared
```
