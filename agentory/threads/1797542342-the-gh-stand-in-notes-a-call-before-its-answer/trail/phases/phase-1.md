# Phase 1: 1797542342-the-gh-stand-in-notes-a-call-before-its-answer

## What this phase found

The frame holds as built: every `chosen` row and H1 stand as stated, and no departure from it was made. Scope items 1 to 6 of `frame/design.md` are built in `apps/desktop/test/chain-run.ts` and `apps/desktop/test/gh-stand-in.test.ts`.

- Choice from the `left to the build` row "How `answer` makes its answer stand in one step, and where a call keeps the answer it took": each `answer` writes its parts into a folder of its own, `answer-<kind>-<n>`, which nothing writes into again, and moves the link `answer-<kind>` to it with a rename of a new link over the old one. A call reads the link once under the lock, and a held call reads it again after its release. The held mark is a file `held` in the answer's folder, which the first call to take it marks with `held-taken`, so one held answer holds one call as before. `none`, a folder with no part, is what a call takes where no answer was set. Grounds: no reader but the stand-in's functions reads the answer files (G6, rechecked with `git grep` for `answer-`, `released-`, `held-` over `apps/desktop/test`), and `worlds.ts` copies a stand-in's folder before any answer stands, so no link is copied. Judged against H1.
- Choice from the `left to the build` row of the cases' way: A1's case holds the call at the `cat` of its `seconds` file with a `cat` first on `PATH`, which the stand-in runs only once the call has its answer and its count. The case reads `calls()` and the mark, and no fixed time. A2's case reads `heldBy`.
- A3, A4, A5 and A6 are read in the script and in `answer`, as their rows state; no case drives them.
- Seen red, A1's case, against the stand-in at the commit before the change:

```
agentic red --from ce5ac83ed --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts" apps/desktop/test/chain-run.ts
agentic red: red (exit 1 with the paths as ce5ac83ed holds them, exit 0 at HEAD e459ce973; 0 of 1 paths did not stand at ce5ac83ed, and 0 files of HEAD's were taken out; 11.9s)
```

The failing line was `expected { code: +0, out: 'second\n', …(1) } to deeply equal { code: 3, out: 'first\n', …(1) }`: the counted call took the next answer.

- Mutation claim: A2's case, by a break that has the held call keep the answer it took at the count (the re-read after the release removed), and a second mutant that moves the answer's read after the held mark, which changes nothing a call reads.

```
agentic mutate apps/desktop/test/chain-run.ts --replace 'rm -f "$d/released-$k"; r="$d/$(readlink "$a" 2>/dev/null || echo none)"; fi' 'rm -f "$d/released-$k"; fi' --replace 'echo $$ > "$d/held-$n"; fi' 'echo $$ > "$d/held-$n"; fi; r="$d/$(readlink "$a" 2>/dev/null || echo none)"' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts" --out <scratch>/mutants
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (12.6s)
```

Mutant 1 went red. Mutant 2 survived, and it is an equivalent mutant: it reads the same link under the same lock a step later, so no call answers differently. No other seam break was run: the diff touches the stand-in's script and `answer` only, and the files reading the stand-in were run under the phase's set below.
- Runs (executed, at `e459ce973`, in `apps/desktop`). The 64 files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` printed, the three files of the layer `app` among them, with `node scripts/test-in-electron.mjs` over them: `Test Files  64 passed (64)` and `Tests  614 passed (614)`. Slowed, `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/gh-stand-in.test.ts test/daemon-merge-pull-request.test.ts test/chain-pull-request.test.ts`: `Test Files  3 passed (3)` and `Tests  56 passed (56)`. `pnpm run typecheck` printed no error.
- The `Fast checks` key is absent from `agentory/config.json`, so no command of it ran.
- Each *Done when* item of the issue is run on the real path by the case of `gh-stand-in.test.ts` that runs the stand-in's own script as a process; no stand-in stands in for it there.
