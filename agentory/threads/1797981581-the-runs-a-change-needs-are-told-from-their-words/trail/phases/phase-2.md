# Phase 2: 1797981581-the-runs-a-change-needs-are-told-from-their-words

## What this phase found

The phase departs from no statement of the frame and fills no gap of it.

### Choices taken from the rows `left to the build`

- **The names and arguments of `scripts/version-alone.mjs`**: `versionAloneMoved(before, after)` takes the two texts of the file, null for a side that does not stand or could not be read, and answers with a boolean. `scripts/gate-course.mjs#harnessChanged` reads the texts and is its one caller.
- **The words of the gate's sentence**: after the opening that names the change's first path, `, and of <path> the top-level version alone differs`, with the paths joined by `and` where more than one moved.
- **Further comments that stated an old reading**: the search `git grep -n -i "package\.json"` over `apps/desktop/scripts`, `apps/desktop/test` and `scripts`, read for `rerun`, `whole suite`, `every` and `harness`, found none to change. It is a sample, since a comment can state the old reading in other words. The headers of `apps/desktop/scripts/tests-reading.mjs` and `scripts/gate-course.mjs` gained the new rule.

### Decisions

Each was judged against `frame/design.md` S8 and S9, and takes every test file where the frame's words leave a doubt, since a wrong narrowing lets a change go untested.

- **White space changed and the version did not**: the file stays a path of the harness. S8 asks that the version differs. White space changed together with the version passes, as `frame/plan.md` *Alternatives considered* states of a formatting change.
- **Fields in another order count as a difference**, but for the place of `version` itself: the order of an `exports` field's conditions decides what an import resolves to.
- **The two sides are the last run's commit and the working tree**, since the suite runs over the working tree. A version moved in a commit and taken back in the working tree leaves the two equal, so every file runs.
- **A link in the working tree is read as no file**, so it runs every file.

### Runs

The listing of a `package.json` over this repository, at `704f69b04`: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` printed 101 of the 684 test files, the 7 that `scripts/suite-reads.mjs` declares for that path and each of the 72 built-app files among them. At `7eec3d1c4` it printed all 683. For `apps/desktop/vitest.config.mts`, `apps/desktop/test/slowed-process.ts`, `docs/design.md`, `apps/desktop/src/renderer/press.ts` and `pnpm-lock.yaml` it printed the same lines before and after the change (S7).

`node scripts/gate.mjs --decide --base HEAD`, in a checkout of the branch with nothing installed, printed `suite` and exited 0, so the gate loads the new module with Node alone.

The narrow runs were `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and in `apps/desktop` `node scripts/test-in-electron.mjs` over the files `tests-reading.mjs` prints for the changed paths but `scripts/suite-reads.mjs`, with `reach-guard`, `import-closure` and `version-files`. For `scripts/suite-reads.mjs` itself the listing prints nearly every file of the suite, which is the broad run's.

`apps/desktop/test/tests-reading.test.ts` took 45 s with two other files and 55 s with twelve, under its layer's budget of 60 s a file. The case over this repository's own `package.json` adds one start of the listing, about 6 s. No lighter layer shows that the command itself, over the real suite, names the declared readers and leaves out a file that reads none of it.

The two cases of the listing were seen red against the old listing, the second for naming `heavy-run.test.ts`:

```
agentic red --from 7eec3d1c4 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/tests-reading.test.ts --testNamePattern=of.#561" apps/desktop/scripts/tests-reading.mjs
agentic red: red (exit 1 with the paths as 7eec3d1c4 holds them, exit 0 at HEAD e12a612c5; 0 of 1 paths did not stand at 7eec3d1c4, and 0 files of HEAD's were taken out; 11.6s)
```

The two cases of S8 were seen red against the old course, each for a run of every file:

```
agentic red --from 7eec3d1c4 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/gate-course.test.ts --testNamePattern=.S8.$" scripts/gate-course.mjs
agentic red: red (exit 1 with the paths as 7eec3d1c4 holds them, exit 0 at HEAD e12a612c5; 0 of 1 paths did not stand at 7eec3d1c4, and 0 files of HEAD's were taken out; 4.5s)
```

The breaks of `scripts/version-alone.mjs`: an absent side and a text that does not parse each read as an object with a version; a version that is no string taken; equal versions taken; values compared as the text JSON writes; a list taken for an object; the count of fields, a field's name and a field's value each left out.

```
agentic mutate scripts/version-alone.mjs --replace <9 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/version-alone.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (8.3s)
```

The breaks of `scripts/gate-course.mjs#harnessChanged`, its seam with the new module among them: a fixture taken; a file of another name taken; a name that ends in `package.json` taken; the call of `versionAloneMoved` taken out; a commit's file that git cannot read ending the gate; HEAD read in place of the last run's commit; a link followed; another path of the harness passed beside a moved version; the sentence left out.

```
agentic mutate scripts/gate-course.mjs --replace <9 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/gate-course.test.ts --testNamePattern=.S[89].$ --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (34.5s)
```

The seam with vitest, the empty list of triggers `tests-reading.mjs#testsReading` hands it, taken out:

```
agentic mutate apps/desktop/scripts/tests-reading.mjs --replace ", forceRerunTriggers: []" "" --tests "node scripts/test-in-electron.mjs test/tests-reading.test.ts --testNamePattern=of.#561 --bail 1" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (10.6s)
```
