# Phase 1: 1797483333-a-merge-pull-request-case-fails-in-one-broad-run-of-two

## What this phase found

The frame held. Each coordinate of phase 1 read as the frame states it at the build's tree: `pressing` in `apps/desktop/test/merge-pull-request-cases.ts` waited for one call of the stand-in, and `answerReadLists` in `apps/desktop/src/daemon/daemon-clients.ts` sends `done` after the watch's reads end or after `listsWaitMs`. The `Fast checks` key is absent from `agentory/config.json`, so no run of it stands here.

`pressing` now sends `{ type: "readLists", requestId: 900 }` for every case, the archived case and the case of no `gh` among them, and throws with the answer's message where the answer is no `done`. It starts the daemon with `listsWaitMs: 60_000`, before `more`, and awaits the answer with `asked`'s default bound of 30 s, so `done` cannot come on the lapse of `listsWaitMs` in a run that does not hang (H1). Judged against `frame/design.md` H1 and `docs/testing.md` *A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come*.

Two choices from `left to the build` rows of `frame/plan.md` *Alternatives considered*: the value of `listsWaitMs` is 60 s with the answer's bound at the default 30 s, and the `readLists` is sent for the archived case and the case of no `gh` too. Neither changes an assertion, and no reader of the record is named by either row. No gap of the frame was filled.

Census of the readers: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/merge-pull-request-cases.ts` printed `citations.test.ts`, `daemon-merge-pull-request-pane.test.ts`, `daemon-merge-pull-request.test.ts` and `file-sizes.test.ts`. No case sends a request under the id 900 and none sets `listsWaitMs` (`grep -n "listsWaitMs\|requestId: 900"` over the two press files printed nothing).

Suite commands, run at `59a58a66c` in `apps/desktop`:

```
node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts test/citations.test.ts test/file-sizes.test.ts
Tests  41 passed (41)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts
Tests  17 passed (17)
pnpm run typecheck
exit 0 (printed nothing)
```

A1 probe: the framer's probe of G5's third item, rerun against a copy of the phase's helper in the crafter's scratch with each `gh pr view` taking 0.3 s and the case's read taken 0.8 s after the press's answer. The copy repeats the helper's text and adds only the slowed answer, since `pressing` gives a case no way to set an answer before the daemon starts.

```
node scripts/test-in-electron.mjs test/test_tmp_1407_phase1.test.ts
Tests  6 passed (6)
```

Each of the 6 runs printed `atReturn=2 afterFrom=[] late=[]`: two `pr view` stood at the helper's return and none came after the press within 3.3 s. The probe file was moved out of the tree after the run.

Mutation claim: `agentic mutate` over `apps/desktop/test/merge-pull-request-cases.ts` broke the helper's `readLists` call (replaced by an assumed `done`), its refusal of a non-`done` answer, and its `listsWaitMs`, against the two press files. All three survived.

```
agentic mutate test/merge-pull-request-cases.ts --replace 'const lists = await c.asked({ type: "readLists", requestId: 900 });' 'const lists = { type: "done" } as { type: string; message?: string };' --replace 'if (lists.type !== "done") throw' 'if (false) throw' --replace 'listsWaitMs: 60_000, ' '' --timeout 3600 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts" --out <scratch>/mutants3
agentic mutate: 3 mutants, 0 red, 3 SURVIVED, 0 with no verdict (1281.5s)
```

The survivors stand as the frame decided: `frame/plan.md` *Alternatives considered* rejects a case that pins H1, since it needs a hook that holds the daemon's first read and its red holds only where the hello's read lands in the race's window, and A3 has the proofer read the refusal because no case of the two files makes git fail at the start. The `listsWaitMs` break changes nothing a calm run shows, since the default 5 s lies above the watch's turn there. This phase did not run the old helper in the probe, so no run of mine shows the first break failing; the framer's probe of G5 shows the old helper failing in 3 of 6 runs.
