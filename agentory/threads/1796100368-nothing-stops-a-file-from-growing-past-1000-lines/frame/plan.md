# Implementation Plan: nothing stops a file from growing past 1,000 lines

## Technical context

The tree as read at `fcc83de2`.

The work builds on these files, and each assumption about one is a row of `frame/design.md` *Grounding*:

- `scripts/gate.mjs`, the broad gate, whose order and bases are G5.
- `.github/workflows/check.yml`, the job `changes`, which is G6.
- `apps/desktop/scripts/tests-reading.mjs` and `scripts/suite-reads.mjs`, the listing and its maps, which are G7.
- `apps/desktop/test/own-repository.ts`, by which a test file reads a script of the repository's top, which is G8.
- `apps/desktop/role-bundle/agents/framer.md` *Rules*, and the frame stage's prompt with the test files that pin both, which are G9.
- `agentory/config.json`, `Check inputs`, which is G10.
- `CLAUDE.md` *Where the other rules stand* and *Framing and research*.
- The `check:` lines of the documents under `docs/`, which are G15, and what reads them, which is G16.

The build starts after the four splitting parts of issue #532 have squash-merged into the release branch and this branch has merged that base. The files of G9 are the chain's part's to move, so the build reads where they stand at that base before phase 3 (`frame/questions.md` Q1).

Where this work's own code stands, by the structure issue #532 sets: the size of files is a new subject, and it stands in two modules of its own, its judgment in H1 and its acts on the file system and git in H2's command. Three files of other subjects take a unit, each for the reason given: `scripts/gate.mjs` takes the call that prints the notice, because the gate's subject is the order of its legs; `apps/desktop/scripts/tests-reading.mjs` or `scripts/suite-reads.mjs` takes the reader of H3, because naming the test files that no import names is the listing's subject; and the frame stage's prompt takes one sentence, because the prompt's text is that unit's subject.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. The limit is held by a case of the desktop suite, a `logic` test file that walks the two folders in the working tree and counts each file | A file a person has not committed yet is counted too, so a stray file past the limit fails a local run and not `check`. | chosen: the issue asks for a case in the suite, so the broad gate and `check` both hold it with no new step. The working tree is what a phase has before its commit, and a `logic` file runs beside the others in seconds (`docs/testing.md` *The layers*). G3 shows the folders hold tracked files alone today. |
| A2. The limit is held by a leg of `scripts/gate.mjs` or of `scripts/documents-check.mjs` | A phase's narrow runs never meet it, and the listing names no test file for it, so a file past the limit is found after the rounds settle. | rejected |
| A3. The limit is a linter's rule, such as `max-lines` | The repository holds no linter (G4), so the rule brings a dependency and its configuration, and it reads no `.html`, `.css` or fixture. | rejected |
| A4. The counts, the folders and the exceptions stand in one module at the repository's top, H1 | A reader that restates a count stays green while the home changes. | chosen: the gate and the job `changes` run with Node alone at the repository's top, and a test file already imports a module from there (G8). One module is one place for the work that takes AgenticSeal#1727 to replace. A case of the size file holds that the command and the case read the home's values. |
| A5. The counts stand in keys of `agentory/config.json` now | AgenticSeal#1727 names those keys later (G11), so keys invented here are a second grammar that work has to migrate, and the plugin's check would read a key it does not know. | rejected |
| A6. The counts stand in the test file | The gate and the job `changes` would import a test file, or restate the numbers. | rejected |
| A7. The exceptions are an object in H1, path to reason, and a stale line fails the case | A file that drops under the limit fails the case until its line is removed, which costs one edit in the change that shrank it. | chosen: the issue asks for a list, and a list kept beside the tree goes stale unless a case holds it in step (`skills/core/SKILL.md` *The rule a mechanism is kept against*). |
| A7b. An exception is a marker comment inside the excepted file | A `.json` or `.html` file holds no such comment in one spelling, and the exceptions are then spread over the tree, where no reviewer reads them together. | rejected |
| A8. One command computes the notice, and three places show it: the gate's output, a notice annotation of the job `changes`, and each proofer's spawn prompt, which names the command and the work item's base | The proofer's part rests on the orchestrator's prompt, which no case holds. A round whose prompt omits the command judges no file. | chosen: the issue asks that the gate and the pull request name the files and that the proofer judges them. The gate runs after the rounds settle, so the gate's output alone reaches no proofer. The command reads only git and the tree, so a proofer runs it in a round. The job `changes` runs for a pull request a person opens too, which passes no gate. |
| A9. The notice is a block of the pull request body | The body is what `agentic pr-body` composes from the work item's records, and the pull request check refuses a body that differs (`skills/core/SKILL.md`, the table of invariants). A block a script of this repository wrote would be refused, or would need the plugin's composer to know it, which is AgenticSeal#1727's work. | rejected. The proofer's line of why stands in the round record, which the body already carries. |
| A10. The daemon's round prompt carries the notice | The daemon runs any repository's chain, so it needs the command or the counts from a setting every repository can write, which AgenticSeal#1727 defines. Built now, it would read a script path that only this repository holds. It also changes the chain's files while the chain's part moves them. | rejected: `frame/design.md` *What the daemon could do beyond the issue* item 2 |
| A11. The gate alone prints the notice | The gate runs once, after the rounds settle, so no proofer reads it, and a person's pull request never passes through it. | rejected |
| A12. The gate reads the notice against the nearest of `origin/main` and each `origin/release/*`, whichever base decides the suite | A stale remote-tracking branch gives an older base and names more files. | chosen: the base that decides the suite after a run is that run's commit (G5), so the notice against it would name only what grew since the last run, and the work item's whole change is what a reader judges. |
| A13. A file is one the change grew where its count in the working tree is greater than its count at the merge base, and a path the merge base does not hold counts zero | A file past the guide that only moved is named once, though no line was added. | chosen: the count is exact at both ends, and a moved file costs the proofer one line of why. |
| A13b. Every file past the guide is named at every run | The same files are named in every work item, whoever touched them, so the lines are skipped. | rejected for the gate and `check`. The command prints that list with no argument (S9), for the inspection to read against the issue's first *Done when* item. |
| A13c. A moved file is compared with its old path by git's rename detection | Whether two paths are one file is git's guess from similarity, and a guess would then decide who is named (`skills/core/SKILL.md` *The rule a mechanism is kept against*). | rejected |
| A14. The listing names the size case for every path under the folders | Every phase that changes a file there runs one more `logic` file. | chosen: without it a phase that grows a file past the limit learns of it at the broad gate, after the rounds settle, and the fix is a change no round reads. |
| A15. The rules this work adds are stated in `## Rule changes`, and the pull request writes no rule into `docs/` | Until the settle of the release writes it, the section `CLAUDE.md` links holds no such rule, and a reader finds the text in this design. | chosen: the work item's subject is the code, and the other work items of the release may state rules of the same document (`skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*). |
| A15b. The pull request edits `docs/architecture.md` and its Korean edition directly | Two work items that edit one section side by side conflict at the merge, and this work item's subject is not the policy root. | rejected |
| A15c. The rules stand under a heading of their own in `docs/architecture.md` | An `add` places its text inside a section that stands, and none opens a heading in a document that stands (`skills/settle/rule-changes.md` *Rule changes*). | rejected: the rules are two bullets of *Overall layout*, in the shape of that section's rules. |
| A16. The role bundle's framer text states the placement rule alone, with no structure of Owlery's and no count | A framer of another repository gets no word on a root, a handler table or a bound. | chosen: the bundle ships to every repository Owlery runs, and each repository's structure is its own policy, which the framer reads first. |
| A17. `scripts/gate.mjs` keeps its order, and the notice is one print after the documents' leg | The gate's file grows by a call and its output by lines a person may not read. | chosen: the premise is that the gate's order has a place for a print that changes no decision, and G5 shows it: the documents' leg ends before the base is taken, and nothing between them reads the output. |
| A17b. The gate's legs become a list that the notice joins as a leg of its own | A leg has an exit code the gate obeys, and a notice has none, so the list would need a kind of leg that cannot fail, for one member. | rejected |
| A24. The orchestrator's proposal of 2026-12-01, agreed with a change: this work re-points the `check:` lines of `docs/` in a phase of its own, the last, by editing both editions in place | The phase is as large as the lines the splits made stale, 226 of 276 at `fcc83de2` (G15), and whether a line names the right files is a judgment a round reads line by line. | chosen: this work finishes #532 and builds from the base that holds every moved case, and the daemon root's part leaves the lines to one hand (G17). A `check:` line states no rule, so the edit is no rule change, and the files a case moved to are known only at the build, after this design is written. The change to the proposal: nothing holds the lines before this phase, and nothing fails on them (G16), where the proposal read `scripts/documents-check.mjs` as their reader. |
| A24b. Each re-pointed line is a `change` operation of `## Rule changes` | The framer writes the operations before any split has merged, so no `to` can name a file that does not exist yet, and the pull request check refuses a `check:` line of a `to` that names no file. Many lines are equal text, which a `from` cannot tell apart. | rejected |
| A24c. The re-pointing is a work item of its own after #532 closes | The issue closes with lines that name files which no longer hold their rule's cases, and a second routing, frame and inspection are spent on a change of documents alone. | rejected |
| A25. How the build finds the files a rule's cases moved to: by the cases' names, which each split keeps, read against the split file at the release's cut, or by another reading | None: S18 to S20 fix the result, and the phase's record names each changed line with the cases it followed. | left to the build |
| A18. Which test file holds the cases of the gate's print and of the command, an existing file or a new one | None: no program reads a test file's name but the listing, which reads the tree. | left to the build: the listing and `check` find a test file wherever it stands. A file the phase grows past the guide is named by the notice itself. |
| A19. The words of each line the command prints after the path and the count, of the one-line answers, and of the case's failure messages | None: a person and a proofer read them, and no program parses them. | left to the build: H2 fixes that a line opens with the path and holds the count. |
| A20. How the command learns that it runs under GitHub Actions, by the runner's environment or by a flag | None: the command and the workflow's step are written in one phase, and no other caller asks for annotations. | left to the build |
| A21. Whether the walk of the folders is shared by the case and the command, and in which module it stands | None: H1 holds the judgment, and both readers hand it paths and counts. | left to the build |
| A22. Where the reader of H3 stands, in the listing or beside the maps of `scripts/suite-reads.mjs` | None: H3 fixes what the listing prints and that the folders come from H1. | left to the build |
| A23. Where in *Rules* of the framer text the paragraph stands, and its sentences | None: H4 fixes what the paragraph states, and the case pins the sentences the build writes. | left to the build |

## Phases

The build waits for the four splitting parts to squash-merge into the release branch. It then merges that base into this branch, and reads `find apps/desktop/src apps/desktop/test -type f | xargs wc -l | sort -rn` there for *Scope* item 4 before phase 1.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | `frame/design.md` *Scope* items 1 to 4, H1 and H3, and the cases of S1 to S8 | In `apps/desktop`, the unit suite (`test:unit`) by file: `node scripts/test-in-electron.mjs test/file-sizes.test.ts test/tests-reading.test.ts`, then each further test file `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` prints from the repository's top, a built-app file among them as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` (`test:app`). The run on the real path for the first *Done when* item of the issue, the limit's half: the case of `test/file-sizes.test.ts` that reads this repository's tree passes, and is shown red once with a real file under `apps/desktop/src` lengthened past the limit in the working tree and restored. For S7, from the repository's top, `node apps/desktop/scripts/tests-reading.mjs <a source file under apps/desktop/src>` prints `apps/desktop/test/file-sizes.test.ts` among its lines. Each new case shown red as contract rule 15 asks. | d73efc42 |
| 2 | H1 | *Scope* items 5 to 8, H2, and the cases of S9 to S13 | In `apps/desktop`, the unit suite (`test:unit`) by file: the test file that holds the gate's cases, `node scripts/test-in-electron.mjs test/repository-gate.test.ts` as it stands at `fcc83de2`, the file that holds the command's cases, and each further test file the listing prints for the paths the phase changed. The run on the real path for the first *Done when* item, the guide's half: from the repository's top, `node scripts/file-sizes-notice.mjs` prints each file past the guide, read against the `wc -l` of one file it names and of one it does not, and `node scripts/file-sizes-notice.mjs --grew v0.3.0` names a file that tag holds with fewer lines or does not hold. The gate's own print on the real path is the orchestrator's broad run (contract rule 2). S14 needs GitHub's runner, a platform the build's machine lacks: the orchestrator reads the log and the annotations of the job `changes` on this work item's pull request. | a28bb443 |
| 3 | nothing | *Scope* items 9 and 10, H4, and the cases of S15 and S16 | In `apps/desktop`, the unit suite (`test:unit`): the `pty` test file that pins the frame stage's prompt, `node scripts/test-in-electron.mjs test/<that file>`, alone. The built-app suite (`test:app`): the `app` test file that pins the framer text, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<that file>`, then `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, the heavy command whose input the phase changes (G10). Which files those are is `frame/questions.md` Q1. The fifth *Done when* item is what two files of the tree state, so its run on the real path is those two cases, which read the framer text in the tree and call the prompt's own builder. Each new assertion shown red with its sentence deleted. | 5d8fc72a |
| 4 | nothing | *Scope* item 12, and S18 to S20 | The change is of documents, so no suite runs for it but the test files the listing prints for the documents the phase changed, `node apps/desktop/scripts/tests-reading.mjs <those documents>` from the repository's top, under the suite that owns each, in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. From the repository's top, `node scripts/documents-check.mjs` exits 0, the search below prints nothing, and for each document of G15 `diff` of the `check:` lines of its two editions prints nothing. The run on the real path for the fifth *Done when* item's lines is the search, which reads the documents in the tree. Shown able to fail once, with one target's path altered in the working tree and restored. | 964719ae |

The search of phase 4, run from the repository's top:

```
grep -rh -E "^ *check: " docs | sed -E 's/^ *check: //' | tr ' ' '\n' | sort -u | while read -r t; do [ -e "$t" ] || echo "MISSING $t"; done
```

At `fcc83de2` it prints nothing (executed), because no split has merged there. It prints a line for each target that is no file, so it can fail. No line is kept.

Phase 4 comes last so that phases 1 to 3 go to their rounds while it is built, and it changes no path of code.

The typecheck a phase runs before it hands back is `docs/testing.md` *The runs of a work item*'s. The whole suite and the broad gate are the orchestrator's, once, after the review rounds settle (contract rule 2).

Phase 1 closes with the case on the tree green, so the release branch stays whole at each phase. Phases 1 and 2 change no path of `test:app`'s input, unless *Scope* item 4 has phase 1 touch a file under `apps/desktop/src`.

The policy's half of the fifth *Done when* item is `frame/design.md` *Rule changes*, which the pull request check reads with the reader of G14 and the settle of the release writes into the policy root. Its `check:` line names phase 1's test file, so no phase builds it. The issue's fourth *Done when* item, that the suite holds the same cases with the same names, is the splitting parts' promise: this work adds cases and renames none.

The search of phase 4 keeps no line, so the frame holds no keep file.

## Overlap with the release

When this frame was first written on 2026-12-01, no frame of another work item of the release stood on its branch (G12). At the fold of the same day the daemon root's part's frame stood at `a6d6611d` and #558's at `f560cda6`, and their rows are read from those. The other rows are read from the issue and the spawn prompt's table of the parts.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #532, the chain's part | The file that builds the frame stage's prompt, and the test files that pin that prompt and the framer text (G9), which that part moves. `.github/workflows/check.yml`, where that part moves the workflow's pin and this work adds a step to the job `changes`. Every file that part leaves under the two folders, which the case of *Scope* item 2 reads. | #532, the chain's part | This work's case reads the whole of both folders, and a check that reads the whole tree merges after the content it reads. That part also carries the release's version move. |
| #532, the daemon root's part | Every file it leaves under the two folders, which the case reads. The `check:` lines of `docs/` that name the four test files it splits, which it keeps as files and leaves to this work (G17). | #532, the daemon root's part | The case fails on `apps/desktop/src/daemon/daemon.ts` and its test files until that part merges (G1), and phase 4 follows that part's cases to where they stand. That part's plan states the same order. |
| #532, the daemon modules' part | Every file it leaves under the two folders. A file with no logic that it leaves past the limit, such as a table of message types, has no list to stand on until this work merges. | #532, the daemon modules' part | The same. That part names each such file with its reason in its own records, and phase 1 lists it (*Scope* item 4). |
| #532, the view's part | Every file it leaves under the two folders, `apps/desktop/src/renderer/index.html` among them | #532, the view's part | The same |
| #558 | The view's files that #558 changes, which the case reads once both have merged | #558, where it is cleared by then. Neither waits for the other. | #558 is the smaller change. Where this work merges first, #558 meets the case at its next merge of the base, through the listing of H3, which is what the bound is for. #558's plan, at `f560cda6`, states the same order and that either holds. A `check:` line a `to` of #558's `## Rule changes` adds is the settle's to write, after both merged. |

## Operational impact

No migration, no environment variable and no dependency. The pull request edits `check:` lines under `docs/` and no rule's sentence. The suite gains one `logic` test file, and a file past the limit fails it from this merge on, in every branch that merges the release branch after it. The job `changes` gains one step that needs Node and git alone. This pull request does not carry the release's version move, which the chain's part carries.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
