# Phase 2: 1798184517-a-role-sessions-findings-reach-the-person

## What this phase found

### Departures and gaps filled

- **The list stands after the decisions, and S9 says "below that list" of the steps.** Between the two lists, an open one would push the decisions down, and the view opens at the first heavy decision nobody read. Below the decisions it moves none of them, open or closed, and the built-app case holds their place to the pixel. Judged against `docs/design.md` *Components and their states*, whose view opens at that decision.
- **The preview draws no "Kept findings".** S9 speaks of the view alone, and the preview offers no press on a step.
- **"One line" of S9 is one row in the form of a step**, which starts with what happens and holds how, the grounds, "Mark taken" and "Copy issue". The settled row of `docs/design.md` gives a step that form.
- **What is copied is posted, so the paths of the machine are taken out of it.** S10 does not say so. A path in the worktree or the repository is written from the repository's top, the home folder as `~`, and a temporary folder or a mounted disk as `<a path of this machine>`. The branch stands in the body, since S10 asks for it, though the step does not hold it.
- **The cases of S8 stand in `apps/desktop/test/kept-findings.test.ts`**, where the frame names `view-line.test.ts`. That file holds 954 of the 1000 lines it may hold.
- **`docs/design.md` had no row in `## Rule changes`.** Its rows of the steps and of a line's counts, and the list of the views a run captures, now say where a kept finding stands. `## Rule changes` holds each pair in both languages. So do the two sentences of the added architecture rule that the build made exact: the grounds of a block nobody could read, and the files of its `check:` line.
- **A code span of Markdown is written by one function, `failing-case-issue.ts#codeSpan`,** which stood inside the issue of a failing case, so a branch with a backtick reads right in both issues.

### Choices taken from `left to the build` rows

- The lines of the list drop the opener, since the head says that they are kept. A step that keeps a round's findings, which the second part writes, reads "Each open `should` of round ..." and offers no "Copy issue", because it holds more than one finding.
- The title is what happens, and the body starts with it again, then the step's `how:` whole, then the branch.

### What the next phase needs

- `keptLines` and `findingIssue` tell a kept finding by H4's opener, so the step phase 5 writes for a round stands in the list with no change of the view.

### The cases shown able to fail

Each `--replace` stands for the change its words name. The first run of the breaks let one of `kept-findings.ts` survive, the order of the two folders, which a case holds now. Three breaks of the copy survived the built-app case, because a wait of the page takes a promise as come. The case now awaits the clipboard, and the three are red.

```
agentic mutate apps/desktop/src/renderer/view/kept-findings.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/kept-findings.test.ts" <12 --replace pairs>
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (26.2s)
```

```
agentic mutate apps/desktop/src/renderer/view/kept-findings.ts --replace '.sort((a, b) => b.length - a.length)' '' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/kept-findings.test.ts"
red: the cases failed against the mutation (exit 1) (4.8s)
```

```
agentic mutate apps/desktop/src/renderer/view/decisions.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/kept-findings.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

The breaks under `kept-findings-view.test.ts` ran with `OWLERY_BACKGROUND=1`. In `shared.ts` they are the list before every other part, the list drawn open, the press without its place for the keyboard, the worktree not given and the branch not given. In `work-item-view.ts` they are the press that opens nothing, the copy not made and the status line not said. The first run gave 5 red and 3 survivors, and the second run of the survivors gave:

```
agentic mutate apps/desktop/src/renderer/shared.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/kept-findings-view.test.ts" <the 2 that survived>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (94.3s)
```

```
agentic mutate apps/desktop/src/renderer/work-item-view.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/kept-findings-view.test.ts" <the 1 that survived>
red: the cases failed against the mutation (exit 1) (53.3s)
```

### The search for sentences on the old facts

This phase closes the first part's build, so the search covers phases 1 to 4.

```
git grep -n -i -E 'filing step|isFilingStep|FILING_STEP_OPENS|does not wait for a step|holds no merge the person delegated' -- apps/desktop/src apps/desktop/role-bundle docs apps/desktop/test pr-check
git grep -n -i -E '(steps? (left )?for (you|the person)|steps left|follow-up issues)' -- docs apps/desktop/src README.md
```

- `docs/architecture.md` and `docs/aicd.md`, each sentence on the step that files a round's follow-up issues: the second part rewrites them from their rows.
- `apps/desktop/src/daemon/github.ts`, "Steps left for you": it lists every step that stands left, which `frame/design.md` *Out* leaves.
- `docs/architecture.md`, "the heavy decisions the person has not read and the steps left": it says what the daemon judges a merge by, and the sentence of the merge rule says which steps hold it.
- The other lines the two searches print speak of a step's form, of the head "Steps for you", or of the step that files follow-up issues, which this part leaves.

### What was run

- `OWLERY_BACKGROUND=1 pnpm run test:app` once, at `df559e3c9`: exit 0, 79 files and 614 cases passed, 13 files and 22 cases skipped, each a file that starts a real agent or measures and that a plain run leaves out.
- The 79 test files that name a unit phases 1 and 2 changed, found by `git grep`. The 14 of the layer `daemon` passed, 215 cases, and so did the 25 of the layers `logic` and `process`, after the count of the screenshot run's files followed the new view. The 40 of the layer `app` stand in the run above. `tests-reading.mjs` prints 588 files for the sources of *Scope* item 4 alone, nearly the whole suite, so the list by name is what was run.
- `OWLERY_BACKGROUND=1 pnpm run screenshots`: exit 0. The four shots of S9 were opened and stand in `screenshots/`: the list closed (`build`) and open (`kept-findings`), dark and light. The scene's work item holds two kept findings beside a step and an unread heavy decision.
- The type check of the desktop package and `node scripts/documents-check.mjs`: exit 0.
