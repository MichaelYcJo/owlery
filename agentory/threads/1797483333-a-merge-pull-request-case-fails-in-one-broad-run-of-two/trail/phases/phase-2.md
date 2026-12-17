# Phase 2: 1797483333-a-merge-pull-request-case-fails-in-one-broad-run-of-two

## What this phase found

The frame held. The stand-in of `apps/desktop/test/github-stand-in.ts` noted a call in `calls` first and read its answer's files after, as G6 states, and `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/github-stand-in.ts` printed the 12 files of G8 with `citations.test.ts` and `file-sizes.test.ts`. The `Fast checks` key is absent from `agentory/config.json`, so no run of it stands here.

`githubStandIn` now makes a folder `call.XXXXXX` under its own with `mktemp -d` at each call, copies the case's files for the call's key into it (`hold`, `sleep`, `err`, `out` and `exit`) and then notes the call, and the call reads its answer from that copy. The copy is a choice of the build: the frame states the answer taken before the note (H2) and leaves how. A held call appends its process id to `held` after its note, as before. The folders of the calls stay in the stand-in's folder, which the case's cleanup removes. The case of *Scope* item 4 is `test/github-stand-in.test.ts`, a file of its own in the layer `process`, since no file held a case of the stand-in itself. F8's `readWith` comment says the call it waits for answers with the permission set there. No gap of the frame was filled and no `left to the build` row of `frame/plan.md` *Alternatives considered* named a choice of this phase. Judged against `frame/design.md` H2 and `docs/testing.md` *A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come*.

Suite commands, run in `apps/desktop` at `181db48ec`, the code commit before the case gained its check of the error stream:

```
node scripts/test-in-electron.mjs <the 15 files the census printed with the case's file among them>
Test Files  15 passed (15)
Tests  105 passed (105)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-drafts.test.ts test/github-stand-in.test.ts
Tests  22 passed (22)
```

The run at `987a6d502`, which adds the `err` check to the case, is the baseline of the second `agentic mutate` call below: the case passed against the file as it stood. `pnpm run typecheck` ended with exit 0 at `987a6d502`.

A4 probe: the framer's probe of G7 rerun in the crafter's scratch against the phase's stand-in, with a wrapper script as the daemon's `gh` that ran the stand-in and logged the permission each drafts' answer carried, each drafts' answer given `sleep: 0.2`. The 4 runs each answered READ, TRIAGE, null and MAINTAIN after the first failed read, and read the tags once, at the case's read and 1.5 s after it.

```
node scripts/test-in-electron.mjs test/test_tmp_1407_drafts.test.ts
Tests  4 passed (4)
```

The probe file was moved out of the tree after the run. Two earlier runs of it failed, from the probe's own text: it added no remote to the repository in the first, and a stray line of its wrapper was no shell syntax in the second.

The case of *Scope* item 4 seen red against the stand-in at `59a1f079e`, which the case's first form (`out` alone) was run against; the check of the `err` came after, and its mutant is shown red below.

```
agentic red --from 59a1f079e --tests "node apps/desktop/scripts/test-in-electron.mjs test/github-stand-in.test.ts" apps/desktop/test/github-stand-in.ts
agentic red: red (exit 1 with the paths as 59a1f079e holds them, exit 0 at HEAD 181db48ec; 0 of 1 paths did not stand at 59a1f079e, and 0 files of HEAD's were taken out; 5.4s)
```

The failing line was `AssertionError: expected 'second' to be 'first'`, the case's assertion on the first call's answer.

Mutation claim: `agentic mutate` over `apps/desktop/test/github-stand-in.ts` broke the stand-in's read of the answer's `out`, of its `hold` and of its `err`, each from the case's folder at the call's run in place of the copy, against the case and `github-search.test.ts` and `daemon-drafts.test.ts`. The `out` break was red and the other two survived. The `err` was then pinned by the case, and its break, run against the case alone, was red.

```
agentic mutate apps/desktop/test/github-stand-in.ts --replace 'if [ -e "$t/out" ]; then cat "$t/out"' 'if [ -e "$d/$k.out" ]; then cat "$d/$k.out"' --replace 'if [ -e "$t/hold" ]; then echo' 'if [ -e "$d/$k.hold" ]; then echo' --replace 'cat "$t/err" >&2' 'cat "$d/$k.err" >&2' --tests "node apps/desktop/scripts/test-in-electron.mjs test/github-stand-in.test.ts test/github-search.test.ts test/daemon-drafts.test.ts" --timeout 900 --out <scratch>/mutants
agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict (653.8s)
agentic mutate apps/desktop/test/github-stand-in.ts --replace 'cat "$t/err" >&2' 'cat "$d/$k.err" >&2' --tests "node apps/desktop/scripts/test-in-electron.mjs test/github-stand-in.test.ts" --timeout 900 --out <scratch>/mutants2
red: the cases failed against the mutation (exit 1) (253.8s)
```

The `hold` break stands survived: no case sets a `hold` between a call's note and the shell's read of it, a window of a few commands, so no case can tell the two reads apart. The `sleep` was not broken. Both stand in `gaps.md` `## Not verified`.
