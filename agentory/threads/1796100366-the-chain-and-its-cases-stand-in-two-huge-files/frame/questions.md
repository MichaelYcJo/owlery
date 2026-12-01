# Questions for the planner: the chain and its cases stand in two huge files (#532, the chain's part)

Judgments the issue left open that the tree answered. Each stands where its grounds stand, and none is a row below:

- Where `chain.ts` is cut, since the issue says only "where its parts serve different callers": `frame/design.md` *Grounding* G5, G6 and G7, and `frame/plan.md` *Alternatives considered* rows 6 and 7.
- Which import path the daemon's code and the tests use after the split: `frame/plan.md` *Alternatives considered* rows 1 to 3, on `frame/design.md` *Grounding* G2 and G3.
- Where the modules stand: `frame/plan.md` *Alternatives considered* rows 4 and 5, on `frame/design.md` *Grounding* G8.
- Which files the cases move to, and whether the three test files keep their names: `frame/plan.md` *Alternatives considered* rows 8 to 10, on `frame/design.md` *Grounding* G10 and G11.
- Which layer a file cut from a `pty` or built-app file names: `frame/plan.md` *Alternatives considered* rows 11 and 12, on `docs/testing.md` *The layers*.
- Whether this design changes the `check:` lines of `docs/`: `frame/plan.md` *Alternatives considered* rows 16 and 17.
- Which files carry the version: `frame/design.md` *Grounding* G12.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Which command gives the list of the suite's case names that S2 compares? The tree does not answer it: no script of `apps/desktop/scripts` lists names. No probe could either: a listing loads the test modules, which a framer runs none of, and a clone made for a probe holds no installed dependency. | the work | Vitest's own listing through the launcher, `node scripts/test-in-electron.mjs list`, where the launcher passes the word on: no case runs, and phase 1 can take the base's list before it moves a line. Or the names a run reports with `--reporter=json`: each phase runs the files it cut, so the names of those files come from runs the phase owes, and the base's names from one run of the three files at the base. | Phase 1 tries the listing first and takes the report of a run where the listing does not work under the launcher. The phase's record names the command it took, and phases 4 and 5 use the same one. | answered by phase 1 at `aeec0b71`: the launcher does not pass `list` on, so the listing runs vitest's `list --json` under Electron as Node without the launcher (`trail/phases/phase-1.md`) |
| Q2 | Does vitest resolve `./chain` to `chain.ts` where the folder `chain/` stands beside it? `tsc` and `esbuild` do (`frame/design.md` *Grounding* G8). No probe could run vitest: its run needs the installed suite and loads a test module. | the work | It does: nothing changes. It does not: the folder holds no `index.ts`, so the import would fail to resolve and the first test file phase 1 runs would stop at its imports. The phase then names the folder `apps/desktop/src/daemon/chain-parts/`, records it as a departure from H2, and the orchestrator sends it to the framer as a decision. | It does. | answered by phase 1 at `aeec0b71`: it does (`trail/phases/phase-1.md`) |
