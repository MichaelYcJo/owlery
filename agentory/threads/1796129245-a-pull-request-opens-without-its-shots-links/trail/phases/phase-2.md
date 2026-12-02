# Phase 2: 1796129245-a-pull-request-opens-without-its-shots-links

## What this phase found

**The frame holds for phase 2, read against the tree at `fecc94bd`.** G1 holds in `apps/desktop/src/daemon/github.ts`: `bodyRecords` read no file under `screenshots/`, and `withSection` replaced two marked sections alone. G2 holds in `apps/desktop/src/daemon/chain-command-stages.ts#body`, which wrote the inspection section and the back's into one file (read). No `chosen` row and no handover of the frame was left unkept.

**The stage's cases stand in a test file of their own, `apps/desktop/test/shot-links-stage.test.ts`, and not in `apps/desktop/test/shot-links.test.ts`.** `frame/plan.md` A12 leaves the test files beyond the two that `frame/design.md` *Scope* items 1 and 4 name to the build. The stage's case starts a `Daemon`, so its file names the layer `pty`, and a run of a `pty` file takes the machine's turn (`docs/testing.md` *The layers* and *The runs of a work item*). `shot-links.test.ts` names the layer `process` and holds every other case of the phase, so each of its mutation runs started at once. The `Verifiable how` cells of S7, S8 and S11 and the `check:` line of both `add` operations in `frame/design.md` *Rule changes* name `shot-links.test.ts`, which holds the composition of S7 and S8 and the refusal of S11 through `body`. The stage's half of S7, S8 and S11 stands in `shot-links-stage.test.ts`, which those lines do not name. They are frame lines this phase does not write, so the hand-back names them for the orchestrator.

**Choices taken from `frame/plan.md` A10 and A11, left to the build.** Each link names the head commit the daemon read (A10). The section stands after the inspection sheet in a new body and before the parts the limit cuts. It holds the heading `## Screenshots`, a sentence that names the folder, and one list item for each file in git's order. Each link's alt text is the file's path below `screenshots/`, cut of `[`, `]` and line endings, since H1 reads no such character in an alt text (A11).

**The section is put into an open pull request's body before the back's section is rewritten.** `daemon-pull-request.ts#PullRequestSubject.runPullRequest` calls `withInspectionSection`, then `withShotsSection`, then `withBackSection`. The back's rewrite lets the rounds' findings give way where the body passes the limit, and it measures a body that already holds the links, so no link is cut (S10). `withShotsSection` puts the section after the back's closing marker, after the inspection's where the body holds no back's, and before the body's first line where it holds neither. Where the section goes in after the inspection's closing marker, the back's section then goes in at the same place, so a body that held neither ends up with the inspection, the back and the links in that order. The judgment is against `frame/design.md` S8, S10 and H4.

**Where no file stands under `screenshots/` any longer, a rewrite takes the section out with one blank line (S8).** `github.ts#withSection` takes a null section as a removal. It takes the blank line after the section where the body's start or a blank line stands before it, and the blank line before it where it ends the body. A body that held the section as the daemon put it in reads as it did before. A body that holds neither marker of the links is left as it is.

**A gap of the frame: the stage pushes the branch before it counts the body.** The stage pushes the head, then lists the branch's open pull requests, since the rewrite starts from the body GitHub holds. The count can run only after that list, so a refused body leaves the branch pushed and no pull request opened or edited. H5 asks that no body is sent or written, and that holds. The frame does not say whether the push may come first. The phase kept the stage's order, since moving the push after the list would change when `gh` sees the branch. The proofer reads the result.

**The daemon's count reads a link as `pr-check/lib/shots.py` does, by a case that runs both.** `shot-links.ts#PYTHON_SPACE` spells out the characters Python's `re` reads as `\s`, which phase 1's record names: it holds U+001C to U+001F and U+0085, and not U+FEFF. `decodedPath` reads a path as Python's `urllib.parse.unquote` does with strict UTF-8. It leaves a `%` that two hexadecimal digits do not follow as it is, and keeps a byte order mark at the path's start, which `TextDecoder` drops unless `ignoreBOM` is set. The case in `shot-links.test.ts` runs `links` of `pr-check/lib/shots.py` with `python3` over 44 texts, the characters each set alone holds among them, and compares its result with `linksOf`'s. So `scripts/suite-reads.mjs` keys `pr-check/lib/shots.py` in `SCRIPT_READERS` with that test file, as `apps/desktop/test/own-repository.ts#ownScript` asks of a script a case runs by its path.

**A part of a new body that holds a marker line of the links is held as one of the other markers' is.** `github.ts#MARKERS` holds the two markers of the links, so `pullRequestBody` replaces such a part by the line that names its record. The case of that rule in `apps/desktop/test/pull-request.test.ts` now loops over the two markers of the links too.

**The cases reach the daemon's refusal through a defect of the composition.** The daemon writes every link it counts, so no tree makes its count refuse. Each new test file mocks `shot-links.ts#shotsSection` with vitest, and the mock drops the section's last link where the case sets `dropping.last`. The stage and `body` call the real count on that body.

**Each new case was seen red (executed).**

- `node scripts/test-in-electron.mjs test/shot-links.test.ts` in `apps/desktop` ran before `github.ts`, the stage and `body` carried the section, with `shot-links.ts` written. It exited 1, and five cases failed, at lines 203, 218, 232, 249 and 271 of the file as it stood: `records.shots` was undefined, the body lacked the section, `withShotsSection` was no function, and `body` exited 0. The five cases of the module passed there. Its code was written before its cases, so their red is the mutation runs below.
- The case of the stage first ran at `3d0c0287`. It failed at line 92, since it read the head before the chain committed its records, and `09d925e8` reads it after the chain rested. Every assertion before that line held. Its red is the stage's mutation runs below.
- The marker loop of `pull-request.test.ts` was red with the two markers of the links taken out of `MARKERS` (mutant 3 of `github.ts`).

**Each unit that adds behaviour was mutated after its commit, and every mutant was red (executed).** The runs were `agentic mutate <file> --cwd apps/desktop --tests "node scripts/test-in-electron.mjs <files>"`. They read `test/shot-links.test.ts` for `shot-links.ts` and `chain-command-stages.ts`, the same file with `test/pull-request.test.ts` for `github.ts`, and `test/shot-links-stage.test.ts` for `daemon-pull-request.ts`. Each baseline passed.

| File | Mutant | Verdict |
|---|---|---|
| `apps/desktop/src/daemon/shot-links.ts` | U+001C to U+001F and U+0085 left out of the white space a path ends at | red |
| `apps/desktop/src/daemon/shot-links.ts` | a space written in a link's path as itself | red |
| `apps/desktop/src/daemon/shot-links.ts` | a byte order mark at a path's start dropped | red |
| `apps/desktop/src/daemon/shot-links.ts` | a path that is no UTF-8 read with replacement characters | red |
| `apps/desktop/src/daemon/shot-links.ts` | a `%XX` in small letters not read | red |
| `apps/desktop/src/daemon/shot-links.ts` | the alt text not cut of `[`, `]` and line endings | red |
| `apps/desktop/src/daemon/shot-links.ts` | every entry but a tree a file | red |
| `apps/desktop/src/daemon/shot-links.ts` | a commit that holds the path at all holds the file | red |
| `apps/desktop/src/daemon/shot-links.ts` | the sentence says `it` of several stale files | red |
| `apps/desktop/src/daemon/shot-links.ts` | the count refuses only from two files | red |
| `apps/desktop/src/daemon/shot-links.ts` | the alt text the whole path | red |
| `apps/desktop/src/daemon/github.ts` | `bodyRecords` reads no screenshot | red |
| `apps/desktop/src/daemon/github.ts` | the section after the parts the limit cuts | red |
| `apps/desktop/src/daemon/github.ts` | the links' markers left out of `MARKERS` | red |
| `apps/desktop/src/daemon/github.ts` | a removal from a body with no marker of the links empties it | red |
| `apps/desktop/src/daemon/github.ts` | a section that opens the body leaves its blank line behind | red |
| `apps/desktop/src/daemon/github.ts` | a section that ends the body leaves its blank line behind | red |
| `apps/desktop/src/daemon/github.ts` | the section after the inspection's marker before the back's | red |
| `apps/desktop/src/daemon/github.ts` | the section put first where the body holds no back's section | red |
| `apps/desktop/src/daemon/github.ts` | a refusal names the section otherwise | red |
| `apps/desktop/src/daemon/chain-command-stages.ts` | `body` counts nothing | red |
| `apps/desktop/src/daemon/chain-command-stages.ts` | `body` writes no section of the links | red |
| `apps/desktop/src/daemon/chain-command-stages.ts` | `body`'s refusal does not say that no body is written | red |
| `apps/desktop/src/daemon/daemon-pull-request.ts` | a new body sent uncounted | red |
| `apps/desktop/src/daemon/daemon-pull-request.ts` | a rewritten body sent uncounted | red |
| `apps/desktop/src/daemon/daemon-pull-request.ts` | a rewrite without the section of the links | red |

**The run on the real path, as `frame/plan.md` row 2 names it (executed).** `node build.mjs <scratch>/built` in `apps/desktop` ran at `09d925e8` and exited 0. The scratch clone was checked out on `feat/425-a-stage-on-the-approval-line-opens-its-record` at #537's head `6a704ac9`, with `release/v0.3.0` named at `0c559d50`, the base the head's inspection names. `ELECTRON_RUN_AS_NODE=1 <Electron> <scratch>/built/chain.js body` ran there with `OWLERY_RUN_DIR` and `OWLERY_BASE=release/v0.3.0`, and with `NODE_PATH` naming `apps/desktop/node_modules`, since the bundle loads `node-pty` from beside it. It exited 0 and wrote the file, and the clone's status stayed empty.

- The file holds the three sections, each marker once. Its section of the links holds 18 links, each at `6a704ac9`. Their decoded paths, sorted, equal the sorted list `git ls-tree -r --name-only HEAD -- agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record/screenshots/` prints: `diff` printed nothing.
- Phase 1's check of this tree, `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline 0c559d50`, ran in the clone with a payload of `{"pull_request": {"draft": false, "body": <the file>, "head": {"sha": "6a704ac9…"}}}`. It exited 0 and printed one line, that it judged a ready pull request: no refusal of the count, and the body arm passed the inspection section the daemon wrote. With the file's last link taken out, the same run exited 1 and refused `register-light-view.png` as a file the body holds no link to.

**The run of the phase boundary (executed).** `node apps/desktop/scripts/tests-reading.mjs` over the eight paths `git diff --name-only fecc94bd HEAD` names, with this phase's `changelog.md`, printed 89 test files and exited 0. `node scripts/test-in-electron.mjs` over them in `apps/desktop` at `09d925e8` passed 87 files and skipped 2, 1409 cases passed and 7 skipped, exit 0. The skipped files are `test/role-session.test.ts` and `test/screenshots.test.ts`, which run only where a variable of their own is set. `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` at `09d925e8` passed 23 files and skipped 3, exit 0. `pnpm run typecheck` in `apps/desktop` exited 0 at `09d925e8`. The boundary run's reporter named ten files past their layer's budget, beside other worktrees' runs, `test/chain-pull-request.test.ts` at 180.7 s among them. None of them is a file this phase adds, and `docs/testing.md` *The budget* reads no budget from a narrow run. `test/shot-links.test.ts` took 7.4 s, `test/shot-links-stage.test.ts` 10.0 s.

**The read of the range corrected three statements after the runs above, and `83041dcd` and `2477f570` make the corrections.** The account at the head of `apps/desktop/src/daemon/shot-links.ts` said that the daemon passes no body the check refuses. In CI the check reads GitHub's merge commit as its head, so the module now says only that both find the same links in a body. The docstring of `shotLink` said the alt text was the path below `screenshots/`, which its caller passes and it does not choose. The changelog said the two count a body the same, and now says they find the same links. The same commits correct a comment and a case's title in `apps/desktop/test/shot-links.test.ts` that claimed more than the case holds. No code changed: `node scripts/test-in-electron.mjs test/shot-links.test.ts` passed 10 cases at `83041dcd`, and `pnpm run typecheck` exited 0 at `2477f570` (executed).

**A rule this phase changes stands in a section `frame/design.md` *Rule changes* does not name.** `docs/architecture.md` *Code runs the order, the orchestrator judges* says that `body` composes the pull request body's two sections, and `docs/architecture.ko.md` says the same in its edition of that section. Where the work item committed screenshots, the body now holds three. That section is in the policy root, which a work item on code leaves to the settle, so the hand-back names the sentence for the framer's rule changes.
