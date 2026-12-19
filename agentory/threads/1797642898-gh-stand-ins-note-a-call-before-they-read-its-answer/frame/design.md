# Design: the stand-ins for gh of the issue reads and of the release's milestones note a call before they read its answer (#1477)

## Grounding

The tree as read at `d75fe0e75`, the work item's branch, cut from `3bf67c6cd`. The base is `origin/release/v0.11.0`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | The producer is named in G1. It stands in the repository's suite and is what the issue asks to change, so the work changes it (*Scope* items 1 to 4), and a wait, a retry or a guard in each case is a `rejected` row of `frame/plan.md` *Alternatives considered*. |
| `docs/testing.md` *Stand-ins*, the rule opening **A case makes each script it has something run through `apps/desktop/test/stand-ins.ts#standIn`** | Each script a new case puts first on `PATH` to hold a call at a step is made through `standIn` (*Scope* item 6). |
| `docs/testing.md` *Waits*, the rule opening **A case waits on a state it can read** | Each new case holds a call at a step it can read and lets it go, and waits no fixed time (*Scope* item 6). |
| `docs/testing.md` *The runs of a work item* | Phase 1's *Verified by* cell: the typecheck once, the files that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, and one slowed run of each file whose cases the phase adds. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The publication of an answer is a new subject, so it stands in a module of its own (*Scope* item 5). The files the work grows stay under the guide (G8). |

**G1. What produces the symptom** (read, `apps/desktop/test/creation-issues-cases.ts` *issueGh*, `apps/desktop/test/release-gh.ts` *releaseGh* and `apps/desktop/test/github-stand-in.ts` *githubStandIn*).
- The stand-in of `issueGh` appends the call to `calls` on the line after it names its folder, and only then reads `<kind>.hold`, `<kind>.err`, `<kind>.out` and `<kind>.exit`. Its `answer` removes or writes each of those files in place, one after the other.
- The stand-in of `releaseGh` appends the call to `calls` first, and only then reads `fail-<kind>`, `hold-<kind>`, `gate-list` and the file it answers from. Its `write` and `fail` write each file in place, and `fail` writes the code and the words as two files.
- The stand-in of `githubStandIn` copies each part of its answer with `cp` into a folder of its own before it notes the call (#1407). Its `answer` removes or writes each part in place, one file at a time with no lock, so a call whose copy runs while `answer` runs takes parts of two answers.

So a case that waits for a call in `calls()` and then sets the next answer can change what the noted call answers in the first two, and a case that sets an answer while a call takes one can give that call parts of two answers in the third. The producer is the order and the in-place writes of the three stand-ins, in the repository's suite, and it is what the issue asks to change. No failure is traced to it (issue #1477, read).

**G2. The suite's own form for this since #1444** (read, `apps/desktop/test/chain-run.ts` *writeGhStandIn* and *ghStandInAt*). The `answer` of `ghStandIn` writes the parts of an answer into a new folder and moves a link to it in one rename, and a call reads the link once, answers from that folder, and takes its answer before the count names it. The alternatives #1444's frame argued and dropped, a lock taken in `answer`, a copy part by part, a queue of answers in place of one standing answer for each kind, and a wait in each case, stand in `agentory/threads/1797542342-the-gh-stand-in-notes-a-call-before-its-answer/frame/plan.md` *Alternatives considered*, read at `e1cc7571d`, which `origin/main` and `origin/release/v0.11.0` hold (executed: `git for-each-ref --contains e1cc7571d`, 2026-12-19). `frame/plan.md` does not argue them again.

**G3. No consumer sets an answer for a call already noted** (read; a sample). A search for an answer set within three lines after a wait on `calls()`, `held()` or `gated()`, in each test file that imports one of the three helpers, printed `apps/desktop/test/daemon-shared-github.test.ts`, `apps/desktop/test/github-search.test.ts`, `apps/desktop/test/shared-github-dialog.test.ts`, `apps/desktop/test/shared-users.test.ts`, `apps/desktop/test/daemon-creation-issues.test.ts`, `apps/desktop/test/daemon-releases.test.ts` and `apps/desktop/test/release-dialog.test.ts`. In each, the answer is for a call that the case's next act starts. So the order of *Scope* items 1 to 4 keeps what each consumer reads, and the consumer files' runs of phase 1 hold the cases the search did not show.

**G4. The release stand-in rewrites a file another of its calls reads** (read, `apps/desktop/test/release-gh.ts` *releaseGh*). A call of the kind `make` writes `milestones.json` with `>`, which a call of the kind `list` reads with `cat`, and a call of the kind `describe` writes `description` with `>`. #1574's frame, read from its branch on 2026-12-19 (`frame/design.md` G2 there), measured on this machine that a file written by truncation and then a write read empty in 2042 of 6000 reads, and a file renamed over its target in none of 435,800. Its *Scope* gives each such member in this work's three files to this work.

**G5. A plain `mv` does not replace a link to a folder** (executed, under the framer's scratch directory: `mkdir v1 v2; ln -s v1 link; ln -s v2 link.new; mv -f link.new link`, then the same with `mv -fh`; macOS 26.6, 2026-12-19). The plain `mv` exited 0, left `link` naming `v1`, and moved `link.new` into `v1`. The `mv -fh` replaced `link` with a link to `v2`. Whether the hosted runner's macOS takes `-h` was not run: `unverified`, and the hosted `check` of the release's pull request into `main` answers it where the build takes that form (`frame/plan.md` *Alternatives considered*). Node's `renameSync` of a link, which `ghStandIn` uses, replaces the link.

**G6. The members of the class** (executed at `d75fe0e75`: `git grep -l 'standIn\(From\)\?(' -- 'apps/desktop/test/*.ts' ':!*.test.ts'`, each file it printed read for a function that sets a stand-in's answer while calls run). The class: a stand-in of the suite's helpers that notes each call in a file a case reads, and answers from what a case can set after the stand-in is made. Members: `issueGh`, `releaseGh`, `githubStandIn`, and `ghStandIn` of `apps/desktop/test/chain-run.ts`, which #1444 fixed. The other files printed, `apps/desktop/test/accounts-cases.ts`, `apps/desktop/test/built-app.ts`, `apps/desktop/test/claude-adapter-cases.ts`, `apps/desktop/test/daemon-resume-cases.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/repositories.ts`, `apps/desktop/test/role-session-cases.ts`, `apps/desktop/test/role-stand-in.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/stand-ins.ts` and `apps/desktop/test/terminal-pane.ts`, set no such answer. Among test files, a search for a stand-in's text that both appends a note and runs `cat` printed `apps/desktop/test/issues.test.ts` and `apps/desktop/test/milestones.test.ts`, whose `calling` writes its answer once before the stand-in is made; that search is a sample.

**G7. The test files that read each helper** (executed: `node apps/desktop/scripts/tests-reading.mjs <path>`, run in the worktree of #1566, whose tree differs from `d75fe0e75` in `apps/desktop/package.json` and `apps/desktop/test/daemon-files-starts.test.ts` alone, since this worktree holds no installed dependencies, 2026-12-19).
- `apps/desktop/test/creation-issues-cases.ts`: `citations.test.ts`, `daemon-creation-issues.test.ts`, `daemon-creation-panes.test.ts`, `file-sizes.test.ts`.
- `apps/desktop/test/release-gh.ts`: `citations.test.ts`, `daemon-releases.test.ts`, `file-sizes.test.ts`, `release-dialog.test.ts`, a built-app file.
- `apps/desktop/test/github-stand-in.ts`: `citations.test.ts`, `daemon-drafts.test.ts`, `daemon-shared-github.test.ts`, `draft-releases-view.test.ts`, `draft-releases.test.ts`, `file-sizes.test.ts`, `github-search-limit.test.ts`, `github-search.test.ts`, `github-stand-in.test.ts`, `publish-mark.test.ts`, `shared-github-dialog.test.ts`, `shared-search.test.ts`, `shared-users.test.ts`, `tag-runs-text.test.ts`, `tag-runs.test.ts`.
- `apps/desktop/test/chain-run.ts`: 67 test files.

**G8. File sizes** (executed, `wc -l` at `d75fe0e75`): `apps/desktop/test/creation-issues-cases.ts` 88 lines, `apps/desktop/test/release-gh.ts` 81, `apps/desktop/test/github-stand-in.ts` 125 and `apps/desktop/test/github-stand-in.test.ts` 44, against the guide of 800 and the limit of 1000 that `scripts/file-sizes.mjs` sets for `apps/desktop/test`.

## Scope

In:

1. **The stand-in of `issueGh` takes its whole answer before it notes the call.** A call reads what one publication made stand for its kind once, the choice of `view-<number>` where an answer for that number stands among it, then appends its note to `calls`, then answers from what it read. Results: rows 1, 4 and 5.
2. **The stand-in of `releaseGh` takes its whole answer before it notes the call.** A call reads its fail, its hold, its gate and the file it answers from before it appends its note, and answers from what it read. `write`, `fail` and `hold` make each answer stand whole, a fail's code and words as one. A fail is spent by a step that one call alone can win. Results: rows 2, 4, 5 and 6.
3. **The release stand-in's own rewrites are made to stand whole** (G4). The list a `make` writes and the description a `describe` writes are each written in full and made to stand by one rename. A case's `write` of the same file and a `make` keep their order at the base: the later of the two is what the next list reads. Each member of #1574's class in the three files that #1574's `trail/phases/phase-1.md` names under `## What this phase found` is fixed the same way. Result: row 7.
4. **`githubStandIn` publishes each answer whole, and a call reads it from one publication and copies nothing.** Result: row 3.
5. **A new module, `apps/desktop/test/stand-in-answers.ts`, makes an answer that a stand-in reads stand whole in the stand-in's folder by one rename.** The `answer`, `write` and `fail` of the three helpers publish through it. Each helper keeps the functions its consumer files call, with their arguments and their meaning.
6. **One new case for each of the three stand-ins** holds rows 1, 2 and 3, each holding a call at its step by a state it reads, as the `docs/testing.md` clauses of the table above state, and each shown red against the stand-in at the base.
7. **The comments that state the order or the publication are rewritten in the same commit**: the opening comment and the comment of the take in `apps/desktop/test/github-stand-in.ts`, and the doc comments of `issueGh`, `releaseGh` and `githubStandIn`. The opening comment of `apps/desktop/test/github-stand-in.test.ts` and the comment of `readWith` in `apps/desktop/test/daemon-drafts.test.ts` state that a call takes its answer before its note, which stays true, and hold as they stand.
8. **Members of this issue's class that G6 does not name** are the build's, as `frame/plan.md` *Alternatives considered* leaves them.

Out:

- `ghStandIn` of `apps/desktop/test/chain-run.ts`. #1444 fixed its order and its publication, #1574 changes its count in the same release, and moving its `answer` onto the new module is a `rejected` row of `frame/plan.md` *Alternatives considered*.
- A stand-in written inside a test file that writes its answer once before it is made, such as `calling` of `apps/desktop/test/issues.test.ts` and of `apps/desktop/test/milestones.test.ts`, and the local `issueGh` of `apps/desktop/test/chain-handover.test.ts`, which notes no call: no answer changes while its calls run (G6).
- `calls` and `held`, which a stand-in only appends one line at a time to: #1574's frame (G7 there) read such a file whole on this machine.
- A rule in `docs/testing.md` (`frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. A noted call of the issue reads | Given an answer A for `issue view` and a call of it that `calls()` lists, when the case sets answer B before that call prints, then the call prints A's output and error and exits with A's code, and the next call answers with B. | A new case (*Scope* item 6), shown red against the base. |
| 2. A noted call of the release | Given a list of milestones and a call of the list that `calls()` lists, when the case writes another list, or sets a fail of the list, before that call prints, then the call prints the list that stood when it was noted and exits 0, and the next call answers with what the case set. | A new case (*Scope* item 6), shown red against the base. |
| 3. One whole answer of several parts | Given an answer A with an output, an error and an exit code for a kind of `githubStandIn`, when the case sets answer B with other parts while a call of that kind takes its answer, then the call answers with every part of A or every part of B, and never A's output with B's code. | A new case (*Scope* item 6) that holds the call inside its take, shown red against the base. |
| 4. Every other call answers as at the base | Given no answer set for a kind, each stand-in answers as at the base: `issueGh` with `[]` for a list and nothing for a read, and exit 97 for a call of no kind it answers; `releaseGh` from the files its folder holds, and exit 97 for a call of no kind it answers; `githubStandIn` with `[]` and exit 0 for any call. An answer set with no part leaves its kind with none, so a read of one number falls back to the answer of `view`. A held call notes its process id and stands until a signal ends it, the gate of the release's list holds as at the base, and `moved` and `description` read what the calls wrote. | The consumer files of G7 run green (phase 1's *Verified by*). |
| 5. A call ended before its note | Given a call that the daemon's close ends after it took its answer and before its note, then `calls()` lists it nowhere, and every answer stands as it stood for the next call, except a fail of `releaseGh` the call took, which is spent, as at the base for a call ended after it removed the fail. | The proofer reads the take in each stand-in. |
| 6. Two calls of one kind and one fail | Given a fail set for a kind of `releaseGh` and two calls of that kind at once, then one call exits with the fail's code and words, and the other answers as though no fail stood. | The proofer reads the step that spends the fail, which one call alone can win. |
| 7. A list read while a make rewrites it | Given a call of the list that runs while a `make` writes the list, then the list call prints the list before the make or the list after it, whole, and never an empty or partial text. | The consumer files of G7 run green. The issue owes no new case for it. |

## User flow

The work changes no flow a user follows: it changes the suite's stand-ins alone.

## Data & interfaces

The work has no handover. The new module and the three helpers change in the one phase, and each helper keeps the functions its consumer files call (*Scope* item 5).

## What the daemon could do beyond the issue

- The daemon runs `Tests reading paths` before each build. It could show a framer, for each helper of the suite a frame proposes to change, the test files that read it and their summed time from the launcher's records, so a choice such as keeping `apps/desktop/test/chain-run.ts` out of this change (G7 lists its readers against those of the three helpers) rests on the measured cost of the runs and not on a listing run by hand.
- The daemon could keep the census of G6, the suite's helpers that note calls and take answers a case sets, and list it for the proofer of each work item that adds a helper, so a new stand-in that notes a call before it reads its answer is read at its first round.

## Rule changes

- nothing
  why: the work brings three stand-ins to the form `ghStandIn` already holds, and adds no rule (`frame/plan.md` *Alternatives considered*).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The copy of each part of a call's answer into a folder of the call's own (`call.XXXXXX`) | `apps/desktop/test/github-stand-in.ts#githubStandIn` | A call reads its answer once from what one publication made stand (*Scope* item 4), so no copy of the case's files is needed, and the case's existing `github-stand-in.test.ts` case of the order holds that a call answers with what stood at its note. |

Framed 2026-12-19 by framer, before the build.
