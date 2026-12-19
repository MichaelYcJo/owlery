# Phase 1: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## What this phase found

**The frame holds for this phase.** The correction row of *Judgments of the run* cuts phase 3 and the press "Hide" of phase 4, and leaves phase 1 as `frame/plan.md` *Phases* states it. Each statement of `frame/design.md` *Grounding* about the writer, the reporter and the launcher held at the branch's tip before the build (`77891d3a6`): `keep` wrote `started`, `head`, `words`, `reason`, `unhandled` and `files`, and the reporter took `OWLERY_TEST_FAILURES` out of the environment it was given.

**`gate` reaches `keep` inside its `failures` argument, and `keep` writes `failures.gate === true`.** The reporter is the party that knows whether the gate handed it a file, so it sets the value. `keep` writes `true` or `false` in every record whatever its caller gives, as H1 of `frame/design.md` *Data & interfaces* asks of every record this work writes. Judged against H1.

**The reporter's value is `Boolean(this.target)`, so an empty `OWLERY_TEST_FAILURES` gives `false`.** The reporter already writes no gate record where the variable is empty (`if (this.target)`), so an empty value names no file, and H1 says `gate` is `true` only where the reporter was handed a file. The case `apps/desktop/test/test-failures-record.test.ts` "says the broad gate ran the run where the gate's variable names a file, and not where the variable is empty" holds it. Judged against H1.

**`branch` is read when `keep` runs, at the run's end, as `head` already is.** H1 names the branch HEAD names in the folder the launcher started from and does not say at which moment. Reading it beside `head` keeps the two fields of one record from one moment, so a record never names a commit of one branch and the name of another. Judged against H1.

**S1 stands in two runs of the real launcher, not three.** The plan's *Verified by* cell names a run with `OWLERY_TEST_FAILURES` on a branch, the run without the variable, and the run on a detached HEAD. The existing group "a run the launcher starts with no held turn" of `apps/desktop/test/test-failures.test.ts` now runs on a detached HEAD with no file of the gate's, and holds `"branch": null` and `"gate": false`. The new group "a run the broad gate starts on a branch" runs on the branch `feat/1587-a-work-item` with the variable naming a file, and holds the branch and `"gate": true`. Each field is read both ways in a run of its own, so a third run of the launcher would show no fact these two do not. The writer's own cases in `apps/desktop/test/kept-failures.test.ts` hold the same two fields on the repository's branch and on its detached worktree, without the launcher. Judged against S1 of `frame/design.md` *User scenarios & acceptance*.

**The `left to the build` row on further places that state the kept record's form.** `git grep -n -e owlery-run-failures -e KEPT_FOLDER -e kept-failures -- . ':!agentory/threads'` at `3774c237c` printed the places `frame/design.md` *Grounding* lists and no other. The build changed the header comments of `apps/desktop/scripts/kept-failures.mjs` and `apps/desktop/scripts/test-failures.mjs`, which state the record's fields (*Scope* item 1), and the opening comments of `apps/desktop/test/test-failures.test.ts` and `apps/desktop/test/kept-failures.test.ts`, which name what their cases hold. `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/test/launcher-tree.ts`, `scripts/suite-reads.mjs` and the opening comment of `apps/desktop/test/test-failures-record.test.ts` state no field of the record, and stay as they were. The proofer reads this row's result here.

**The `left to the build` row on the test files' names.** Phase 1 adds no test file. Its cases stand in the files the plan names: `apps/desktop/test/test-failures.test.ts`, `apps/desktop/test/test-failures-record.test.ts` and `apps/desktop/test/kept-failures.test.ts`.

**For phase 2.** A record holds `branch` and `gate` from `3774c237c` on. A record of an earlier build holds neither field, and the records of this clone written before that commit are such records. `branch` is the short name, so a branch whose name holds a slash reads as `feat/…`, never as `refs/heads/feat/…`. The sentence that `docs/testing.md` and `docs/testing.ko.md` take from `## Rule changes` says that the daemon reads both fields. No daemon reads them at `3774c237c`, and phase 2 builds that reader.

The new and changed cases were seen red against the code before the change, with the two scripts as `77891d3a6` holds them, the last line printed:

```
agentic red --from 77891d3a6 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/kept-failures.test.ts test/test-failures-record.test.ts test/test-failures.test.ts'" apps/desktop/scripts/kept-failures.mjs apps/desktop/scripts/test-failures.mjs
agentic red: red (exit 1 with the paths as 77891d3a6 holds them, exit 0 at HEAD 3774c237c; 0 of 2 paths did not stand at 77891d3a6, and 0 files of HEAD's were taken out; 8.3s)
```

The mutants of the writer `apps/desktop/scripts/kept-failures.mjs#keep` dropped `--short`, wrote no branch, started the branch at `""`, and wrote `gate` as `false` and as `true`. Each failed the case of `apps/desktop/test/kept-failures.test.ts` "stands in the shared git folder as <start>-<pid>.json":

```
agentic mutate apps/desktop/scripts/kept-failures.mjs --replace '"symbolic-ref", "--quiet", "--short", "HEAD"' '"symbolic-ref", "--quiet", "HEAD"' --replace '"--short", "HEAD"]) || null' '"--short", "HEAD"]) && null' --replace 'let branch = null;' 'let branch = "";' --replace 'gate: failures.gate === true' 'gate: false' --replace 'gate: failures.gate === true' 'gate: true' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/kept-failures.test.ts test/test-failures-record.test.ts test/test-failures.test.ts --bail=1'" --out <scratch>/mutants-kept
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (16.9s)
```

The mutants of the reporter's value in `apps/desktop/scripts/test-failures.mjs#TestFailures.keepRun` wrote `gate` as `true`, as `false`, and as `this.target !== undefined`. The first failed the case of `apps/desktop/test/test-failures-record.test.ts` "hands `keep` each failed file", and the other two failed its case "says the broad gate ran the run where the gate's variable names a file":

```
agentic mutate apps/desktop/scripts/test-failures.mjs --replace 'gate: Boolean(this.target)' 'gate: true' --replace 'gate: Boolean(this.target)' 'gate: false' --replace 'gate: Boolean(this.target)' 'gate: this.target !== undefined' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/kept-failures.test.ts test/test-failures-record.test.ts test/test-failures.test.ts --bail=1'" --out <scratch>/mutants-reporter
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (187.3s)
```

`<scratch>` is the crafter's scratch folder of this phase. The seam the change touches is the call by which the reporter hands `keep` the value of `gate`, and the two runs above break it on each side. The change removes, moves and narrows no behaviour a case held.

The runs of the phase, each in `apps/desktop` at `3774c237c`:

- `node scripts/tests-reading.mjs` over the seven paths the phase changed printed 14 test files: `case-candidates-new`, `case-candidates`, `citations`, `file-sizes`, `installed-electron`, `kept-failures`, `launcher-list`, `launcher-words`, `stand-ins`, `suite-environment-reads`, `suite-environment`, `suite-turn`, `test-failures-record` and `test-failures`, each `test/<name>.test.ts`. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 14 printed `Test Files  14 passed (14)` and exited 0.
- `pnpm run typecheck` exited 0.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test-failures.test.ts` printed `Tests  6 passed (6)` and exited 0, and the same over `test/kept-failures.test.ts` printed `Tests  4 passed (4)` and exited 0.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.
