# Design: the gh stand-in's count is read empty while it is rewritten (#1574)

## Grounding

The tree as read at `703843453`, the work item's branch, cut from `3bf67c6cd`, which `origin/release/v0.11.0` and `origin/release/v0.10.5` both name (executed: `git ls-remote origin 'refs/heads/release/*'`, 2026-12-19). The base is `origin/release/v0.11.0`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | The producer is named in G1 below. It stands in the repository, so the work changes it (*Scope* items 1 and 3), and a wait or a retry is a `rejected` row of `frame/plan.md` *Alternatives considered*. |
| `docs/testing.md` *Stand-ins*, the rule opening **A case makes each script it has something run through `apps/desktop/test/stand-ins.ts#standIn`** | Each script a new case puts first on `PATH` to hold a call at a step is made through `standIn` (*Scope* item 2). |
| `docs/testing.md` *The runs of a work item* | Phase 1's *Verified by* cell: the typecheck once, the files that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, and one slowed run of the file whose cases the phase adds. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | The work adds no subject, so it places no new module. The files it grows stay under the guide (G9). |

**G1. What produces the symptom** (read, `apps/desktop/test/chain-run.ts` *writeGhStandIn* and *ghStandInAt*). The stand-in for `gh` writes its count of calls with `echo "$n" > "$d/count"`. The shell opens the file with truncation and then writes the number, so between those two steps the file stands empty. The case-facing reader `count()` reads the file with no lock, takes `Number("")`, which is 0, and `calls()` then lists no call. The producer is the stand-in's truncating write, in the repository's suite, and it is what the issue asks to change.

**G2. The mechanism shows on this machine, and a rename removes it** (executed, a probe under the framer's scratch directory, `sh test_tmp_count.sh <dir> truncate|rename`, /bin/sh being bash 3.2.57, macOS 25.6.0, 2026-12-19). One `sh` wrote a count file 3000 times while one Node process read it in a loop with `existsSync` and `readFileSync`, as `count()` does. Truncate-then-write: 6000 reads, 2042 found the file empty. A new file written, then renamed over the count with `mv`: 435,800 reads, none found it empty.

**G3. The issue's own measurements** (read, issue #1574, not run by the framer): at `cdf1f319c`, 5 of 6233 reads between 300 calls found the count empty; with the write widened by `sleep 0.3`, the case of `apps/desktop/test/daemon-pull-request.test.ts` failed 19 of 30 runs; the same widened write to a new file renamed over `count` passed 30 of 30.

**G4. Only reads from outside the stand-in are unordered** (read, `apps/desktop/test/chain-run.ts` *writeGhStandIn*). A call reads the count with `read -r c` while it holds the lock, which the previous call let go only after its count's write ended. The call files `call-<n>`, `env-<n>`, `body-<n>` and `held-<n>` are written before the count names `<n>`, so a reader that takes the count whole reads them whole.

**G5. The count's step and the daemon's close** (read, the same function). From its count on, a call's trap only notes `SIGTERM` (`trap ended=1 TERM`), and its `rmdir` of the lock runs in a subshell that ignores the signal, run again while it ends with a code past 128. A step that runs an outside command after `trap ended=1 TERM` is held to the same form, or a close's signal ends that command and the count never names a call whose notes stand.

**G6. A case can hold a call at an outside command** (read, `apps/desktop/test/gh-stand-in.test.ts`). The case opening "lets the lock go, keeps a counted call's body and ends the call with 143 when the daemon's close ends the call after its count and before its `rmdir` lets the lock go" puts a stand-in for `rmdir` first on `PATH`, which marks that it arrived and waits for a release.

**G7. Appending one line is read whole** (executed, `sh test_tmp_append.sh <dir>`, the same machine and date). One `sh` appended 3000 lines with `printf '%s\n' "$*" >>` while Node read the file: 2000 reads, none ended inside a line. An empty new file reads as no line, as an absent one does. So a file a stand-in only appends one line at a time to, read as a list of lines, is not of the class of *Scope* item 3.

**G8. The members of the class read so far** (read; the method is *Scope* item 3's). The writes were listed by `grep -rnE "(^|[^>=-])>>? ?[\"'$]" --include='*.ts'` in `apps/desktop/test` and by a search of `apps/desktop/test/fixtures` for redirections and Node writes; the readers that may read while a writer runs were listed by `grep -rnE "(until|waitFor|eventually|poll|settles?)\w*\(.*(existsSync|readFileSync)"` in the same folder (executed at `703843453`). The second search finds only a wait written on one line, so the readers it gave are a sample.
- Members: the count of `apps/desktop/test/chain-run.ts`; the note of the opener stand-in of `apps/desktop/test/diff-view.test.ts` and of `apps/desktop/test/files-view.test.ts`, which `>>` makes empty before it writes, and which each case reads once the file stands; the pane's process id that `apps/desktop/test/fixtures/basics-shell.sh` writes with `>`, which `apps/desktop/test/terminal-pane.ts` *pidOf* reads with `Number` once the file stands, so an empty file gives 0; `filter.pid` and `sleep.pid` of `apps/desktop/test/worktree-snapshot.test.ts`, which the case's `ids()` reads once each stands, and whose cleanup signals each id `ids()` gives, 0 among them.
- Read and not members, since their reader waits past an empty or partial file, reads after the writer ended, or reads a file written whole by a rename: `apps/desktop/test/ready-setup-run-pty.test.ts` (`numberIn` and `child.pid`), `apps/desktop/test/claude-adapter.test.ts` (`cli-pid`, `printed`), `apps/desktop/test/built-app.test.ts`, `apps/desktop/test/daemon-restart.test.ts` (the pane's process id and `port`), `apps/desktop/test/chain-gate.test.ts` (`child`, `shell`), `apps/desktop/test/keep-awake-hold.test.ts`, `apps/desktop/test/gate.test.ts`, `apps/desktop/test/fixtures/receiver.sh`, whose process id stands before the file the case waits for, `apps/desktop/test/archive-earlier-daemon.test.ts` and `apps/desktop/test/daemon-client.test.ts` (`port`), `apps/desktop/test/daemon-panes-claude.test.ts` (its pane's note), `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/daemon-files-app.test.ts`, `apps/desktop/test/role-stand-in.ts`, and `apps/desktop/test/pull-request.test.ts` (`child`).
- Not read: the other redirections the first search printed, among them the process ids of `apps/desktop/test/daemon-panes-claude.test.ts` and `apps/desktop/test/daemon-resume-cases.ts`, `$NOTED` of `apps/desktop/test/chain-start.test.ts`, and the files of `apps/desktop/test/daemon-release-close.test.ts` that one call writes and another reads. *Scope* item 4 gives them to the build.

**G9. File sizes** (executed, `wc -l` at `703843453`): `apps/desktop/test/chain-run.ts` 614 lines and `apps/desktop/test/gh-stand-in.test.ts` 437, against the guide of 800 and the limit of 1000 that `scripts/file-sizes.mjs` sets for `apps/desktop/test`.

**G10. No reader lists the stand-in's folder** (executed, `grep -n readdirSync apps/desktop/test/chain-run.ts` and a search of the suite for reads beside `gh.gh[0]`). So a new file standing in the folder for the moment of its rename meets no reader.

## Scope

In:

1. **The count of the stand-in for `gh` in `apps/desktop/test/chain-run.ts` is published whole.** A call writes its number to a new file and renames it over `count`, as the issue asks. The rename runs in a subshell that ignores `SIGTERM` and runs again while it ends with a signal's code, as the lock's `rmdir` does (G5), so the count names each call whose notes stand. The comments of *writeGhStandIn* that state the count's step are rewritten in the same commit to state the new one. Results: *User scenarios & acceptance* rows 1 and 3.
2. **Two new cases of the stand-in's own cases** hold rows 1 and 3, each holding the call at its step by a script first on `PATH` (G6). The case of row 1 is shown red against the old write widened by the same hold (row 2).
3. **The other members of the class are written the same way.** The class: a file that a stand-in under `apps/desktop/test` writes so that it stands empty or partly written for a moment, and whose content a case, a helper or another call of the stand-in reads at a moment the writer may still write, with nothing that orders the read after the whole write: no lock, no rename, no later file the reader waits for, no wait for the writer's end, and no guard in the reader that waits past an empty or partial file. The method: from what produces the defect, list each write of a stand-in's text, a redirection or a Node write, and read the readers of its target. The members named in G8 are in: each is written to a new file and renamed over its target. Results: row 4.
4. **Members the method finds that G8 does not name** are the build's, as `frame/plan.md` *Alternatives considered* leaves them.

Out:

- The three stand-ins of `apps/desktop/test/creation-issues-cases.ts`, `apps/desktop/test/release-gh.ts` and `apps/desktop/test/github-stand-in.ts`. Issue #1477 rewrites how each publishes its answers, so a member found in them goes to #1477's frame (`frame/plan.md` *Overlap with the release*).
- A file a stand-in only appends one line at a time to, read as lines (G7).
- A file the product writes, such as the daemon's ledger: no stand-in writes it, and the issue's class is the suite's stand-ins.
- A rule in `docs/testing.md` that states the class (`frame/plan.md` *Alternatives considered*).
- A call ended by `SIGKILL` while it holds the lock leaves the lock, as it does at the base. The issue does not ask about it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The count read during its publication | Given a call counted and a second call held after it wrote its number and before its count is published, when the case reads `calls()`, then it lists the first call alone, whole, and once the second call is let go, both. | A new case of the stand-in's cases (*Scope* item 2). |
| 2. The old write is red | The case of row 1, run against the old write with the same hold placed between its emptying and its number, fails on its assertion of the calls listed. | The `seen red` block of `trail/phases/phase-1.md`. |
| 3. The daemon's close at the publication | Given a call held at its count's rename, when the daemon's close sends `SIGTERM` to the call's process group and the call is then let go, then the count names the call, its body stands, the lock is gone and the call ends with 143. | A new case of the stand-in's cases (*Scope* item 2). |
| 4. The other members are read whole | Given each member G8 names, when its reader reads the file once it stands, then it reads the whole note: the opened file's line, the pane's process id, the filter's and the sleep's process ids. | The test files that read each changed path run green (phase 1's *Verified by*). The issue owes no new case for these. |
| 5. Before any call, and between calls | Given no call has run, `calls()` lists none, as at the base. Given calls that each ended, `calls()` lists each. A call that dies between its write and its rename leaves no count a reader takes, and the next call's write takes the new file's place. | The stand-in's existing cases, and row 1's case. |

## User flow

The work changes no flow a user follows: it changes the suite's stand-ins alone.

## Data & interfaces

The work has no handover. The count keeps its format, one decimal number on a line, and its readers, the stand-in's next call and `count()`, are changed in the one phase.

## What the daemon could do beyond the issue

- The daemon keeps each launcher run's failures (`owlery-run-failures`) and each gate's two runs of a failed file. It could list, across the work items of a release, the cases that failed a first run and passed the second, with the work items whose gates each cost. #1574 was found by hand from one such pair in #1510's gate.
- The same list, read against the cases each listed case shares a stand-in with, could point at a stand-in rather than a case as the common cause, as the count here was.

## Rule changes

- nothing
  why: the work fixes the suite's stand-ins to hold the rules `docs/testing.md` already states, and adds no rule (`frame/plan.md` *Alternatives considered*).

## Removes

- nothing
  why: the work replaces how each member writes its file and removes no case, reader, copy or rule; the comments of the count's step are rewritten in place (*Scope* item 1).

Framed 2026-12-19 by framer, before the build.
