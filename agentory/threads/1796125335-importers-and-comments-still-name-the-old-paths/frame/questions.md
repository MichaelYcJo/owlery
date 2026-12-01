# Questions for the planner: importers and comments still name the old paths (#564)

The judgments the issue and the spawn left open that the tree answered, each with where its grounds stand, so nobody reopens them:

- Which old paths stay as entry points: none. `frame/plan.md` *Alternatives considered* A1 to A2b, and `frame/design.md` *Grounding*, the row on the bound's rule.
- Whether the three exports that stood before #532 go too: `frame/plan.md` A3 and A3b, and `frame/design.md` G3.
- What becomes of `chain.ts` and its opening comment: `frame/plan.md` A4 and A4b.
- How the search of the issue's third *Done when* item is run, and whether it stays: `frame/plan.md` A5 to A7b, and `frame/design.md` G6 and H1.
- Whether that search reads the documents under `docs/`: the command does and the case does not. `frame/plan.md` A8 to A9b.
- Whether a sentence of `docs/` is corrected in place or at the settle: `frame/plan.md` A10 and A10b.
- Which of the bound's changes this build waits for, and how it is ordered with #572: `frame/plan.md` *Overlap with the release*.
- Where the comments the issue names stand now: `frame/design.md` G9.

No row asks a person anything.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does a module fail to load once its importers name the declaring modules and no longer reach them through one path? The order in which modules load can change with the imports, and two modules that import each other can then read a value before it is set. The framer runs no file of the suite, so no probe of the frame could show it. | the work: phases 2, 3 and 7, whose test files and built-app batch load the modules | No module fails: nothing follows. One fails: the phase orders or cuts that import so the module loads, changes no behaviour, and names the module in its record. | The sweep goes on as planned. | open |
