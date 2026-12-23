# Review round 3: 1797996720-fixed-waits-whose-fact-is-an-arrival

```aicd
target: 9a2456bbe, fixes 06efe5feb..9a2456bbe
```

A verifying round of `8d78d8590`, which put round 2's four nits right, and of the merge of the base at `50a667508`. The merge's resolution changed nothing, and no file of this work item's diff is among those it brought in. The runs were taken in a clone of the target, deleted unchanged. Paths with no folder are under `apps/desktop/test`.

## Findings

None.

## Confirmations

Round 2 closed no finding, so none is owed an answer. What this round was asked, and what it found:

What matched: the sentence of `docs/testing.md:90` on the 43 waits. It is true with the two syllable waits beside it, which also stand for a state a case could read and were not changed. The Korean edition says the same, and each edition holds its `to:` text of *Rule changes* word for word.

What matched: the four nits of round 2. The issue #1230 now names `korean:typed` as the run that shows the second wait, as `frame/questions.md` row 2 does.

What matched: no fixed wait came in with the merge. `git grep 'pause('` prints 240 lines before and after it, and the merge adds or takes away none. The test files of #139 wait through `until` and the client's own waits, on something the case then reads. The one second at `daemon-carry.test.ts:319` is a stand-in's late end and no `pause`.

What matched: the merge leaves the counts true. 275 is dated to the commit the framer read, and to 2026-12-23 in `docs/testing.md`. The 232 waits that stand and the four that rows 8, 10, 11 and 43 leave behind are all in the merged tree. The row on #139 in *Overlap with the release* holds: `github-stand-in.ts` is what it changed that a case of this work imports, and that case's file passes.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` its cases all hold the daemon's watch of an open pull request, and nothing in this range touched it.

The two commands of the repository print the lines of round 1 and none that is new. The case at `find-bar.test.ts:179` stands on both, as round 1 says.

## Nits

| What differs | Location |
|---|---|
| "230 that measure time" counts in the nine waits that give a real Claude Code session time to get ready. The table gives those a kind of their own, so 221 measure time | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:5` |
| S4 says each call of `pause` carries the comment. The call at `waits.test.ts:65`, in the text of a file that case writes and runs, has only its reason. The reason names a true absence, and the wait is right | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:108` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The check of this work item that asks for a wait's comment, which the prompt has the round run. There is none: the frame decided to add no check. The search of S4 and `waits-calls.test.ts`, which holds that `pause` refuses a wait with no reason, were run in its place | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/plan.md:12` | the orchestrator, where another check was meant |
| The whole suite, the lint and the typecheck on the merged tree | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/gaps.md:7` | the broad run |

## Probes

The first ran each file with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` of the clone.

| Command | Result |
|---|---|
| `waits-calls.test.ts`, `daemon-drafts.test.ts`, `daemon-pull-request.test.ts` | 15, 23 and 43 passed |
| `node scripts/documents-check.mjs` at the clone's top | exit 0 |
| each line of `pause(` in the test files, read for "A wait that measures time on purpose" on it or in the three lines above it | missing at `waits.test.ts:65`, and at `waits.ts:141`, `limits.test.ts:25` and `limits.test.ts:130`, which are the function and a fixture of its calls |
