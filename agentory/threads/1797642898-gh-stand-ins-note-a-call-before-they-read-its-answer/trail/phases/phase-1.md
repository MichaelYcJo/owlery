# Phase 1: 1797642898-gh-stand-ins-note-a-call-before-they-read-its-answer

## What this phase found

**The frame holds, and the plan has no correction row.** The coordinates of `frame/design.md` G1, G4, G6, G7 and G8 were read at `f2a09f73d` and match the tree. `node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths printed G7's files of the three helpers and the new `apps/desktop/test/stand-in-answers.test.ts`, and G7's "a built-app file" of `release-gh.ts` is `apps/desktop/test/release-dialog.test.ts`. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**The choice taken from the `left to the build` row "The form an answer stands in, for each stand-in":** no step in the shell replaces a link to a folder, so no step needs `mv -h`, and the hosted runner's `mv` is not reached by this form. The new module `apps/desktop/test/stand-in-answers.ts` holds the two forms. `publishAnswer` makes the parts of an answer stand as a new folder under `answers/` and moves the link `answer-<kind>` to it with Node's `renameSync`. `issueGh` and `githubStandIn` take this form: a call reads the link once with `readlink` (`takeAnswer`), notes itself, and then reads each part from that folder, which nothing writes into again. `publishFile` writes a new file beside its target and renames it over the target. `releaseGh` takes this form for each file a case writes (`write`, `fail`, `hold`). Its own rewrites in the shell, the list a call of `make` writes and the description a call of `describe` writes, are written to `<file>.<process id>` and renamed over the file with `mv -f`, which renames a regular file. A call of `releaseGh` opens the file it answers from on its descriptor 3 before its note and prints from that descriptor after it. A rename replaces the name and leaves the opened file as it was, so the call answers with the file that stood at its note.

**The choice taken from the `left to the build` row "How each new case holds a call at its step":** a stand-in made through `standIn`, first on the call's `PATH`. The cases of `issueGh` and `releaseGh`, in the new file `apps/desktop/test/stand-in-answers.test.ts`, hold the call at its first `cat`, which both the base's order and the new one run only after the note. The case of `githubStandIn`, in its group `apps/desktop/test/github-stand-in.test.ts`, holds the call inside its take: at the `readlink` of its answer, after that `readlink` has read the link, or, in the base's form, at the `cp` of its answer's output, after the `cp` of its error.

**The choice taken from the `left to the build` row "Each member of the class that G6 does not name":** none was fixed beyond the three stand-ins, and each was read and left with its reason.
- Method among the test files, which G6 sampled: `git grep -l 'standIn\(From\)\?(' -- 'apps/desktop/test/*.test.ts'` printed 94 files, and of them the files that also hold `>> ` and `cat ` were read, run at `814ff6a43`. That filter is a sample: a stand-in that notes a call with another spelling is not listed. It listed `approval-line`, `claude-adapter`, `daemon-files-app`, `daemon-prerequisites`, `daemon-release-close`, `draft-releases-view`, `issues`, `milestones`, `release-close-github`, `role-bundle-app`, `watch-merge` and `work-item-form`, each `.test.ts`.
- Not of the class, since their stand-in notes no call that a case reads beside an answer a case sets later: `approval-line`, `claude-adapter`, `daemon-files-app`, `daemon-prerequisites` (its `issueGh` writes its issues once before it is made), `role-bundle-app`, and `issues` and `milestones` (G6).
- Of the class, read and left: `closeGh` of `daemon-release-close.test.ts`, the stand-in of `release-close-github.test.ts`, the stand-in for `gh` of `work-item-form.test.ts` and the one of `draft-releases-view.test.ts` note a call before they read files a case can set later. A search for a set, a drop, an answer or a write within three lines after a wait on `calls()` or `held()` in these files printed none, so no case of them sets an answer for a call it has read the note of, which is G3's question. `watch-merge.test.ts` already reads its flags before it notes a call. The reason to leave them: the issue names the three helpers, and each of these stand-ins is read by one test file alone. `gaps.md` *Not done* names them.

**#1574's members in the three files.** #1574's `trail/phases/phase-1.md`, read at `5042e2932` of its branch with `git show`, names two. The rewrite of `milestones.json` by a call of `make` in `apps/desktop/test/release-gh.ts` is fixed as *Scope* item 3 states, with the rewrite of `description` beside it. The note of `calledGh` in `apps/desktop/test/github-stand-in.ts`, written with one `>` in two writes, was read and left: each reader of `noted()` reads it after it has awaited the call, in `apps/desktop/test/tag-runs.test.ts` (the cases at lines 32 and 68) and `apps/desktop/test/draft-releases.test.ts` (the cases at lines 62 and 101), so no reader reads it while it is written. The frame's *Overlap with the release* has the build read that record from the tree once #1574 merges. This phase read it from #1574's branch, and the orchestrator reads it again after that merge.

**Decisions settled while writing the code.**
- A read of one issue takes the answer of `view-<number>` where its link stands, that is where an answer with any part was set for it. The base chose it only where its `out` part stood. Judged against `frame/design.md` *Scope* item 1, "where an answer for that number stands". Every consumer sets `view-8` with an `out` (`apps/desktop/test/daemon-creation-issues.test.ts` lines 336 and 410), so no consumer reads the difference.
- A fail of `releaseGh` is one file, its code on the first line and its words after it, and a call spends it by `mv` to `spent-<process id>` before its note. A fail stands over a hold, and a hold over the gate, as at the base. Judged against `frame/design.md` *Scope* item 2 and row 6 of *User scenarios & acceptance*.
- A read of an issue whose file does not stand prints `cat`'s words for a missing file and exits 1, as the base's `cat` did, since the call no longer runs `cat` on that path.
- The variable that names the file `releaseGh` answers from is `file`. A first build named it `a`, which the loop over the arguments for `description=` reuses, and the mutation run below showed it: the read named the call's last argument. It was renamed in `d0bab35e0`.

**A departure from *Scope* item 6: four new cases, not three.** The fourth, "answer a read of one issue with its own answer while one stands, and with the answer of every read once its own is set with no part", holds the step of `publishAnswer` that removes the link for an answer of no part (row 4 of `frame/design.md` *User scenarios & acceptance*). No consumer sets an answer of no part on the three stand-ins, and no other case failed with that step taken out. Judged against `skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour*.

**A departure from *Scope* item 7: the opening comment of `apps/desktop/test/github-stand-in.test.ts` gained one sentence** that names the new case of that file. Its sentence on the order stands as it was.

Each new case was seen red against the stand-in at the base. `<root>` is the repository's top, and each command ran there.

```
agentic red --from f2a09f73d --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts -t \"an issue\"'" apps/desktop/test/creation-issues-cases.ts
agentic red: red (exit 1 with the paths as f2a09f73d holds them, exit 0 at HEAD 54c118fac; 0 of 1 paths did not stand at f2a09f73d, and 0 files of HEAD's were taken out; 159.4s)
```

That case failed at its first answer, with `out: 'second'`, code 0 and the base's `cat: …/view.err: No such file or directory` in place of `first`, `warned` and 3.

```
agentic red --from f2a09f73d --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts -t \"list of milestones\"'" apps/desktop/test/release-gh.ts
agentic red: red (exit 1 with the paths as f2a09f73d holds them, exit 0 at HEAD 54c118fac; 0 of 1 paths did not stand at f2a09f73d, and 0 files of HEAD's were taken out; 60.9s)
```

That case failed at its first answer, which printed milestone 5, the list set after the note, in place of milestone 4.

```
agentic red --from f2a09f73d --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/github-stand-in.test.ts -t \"every part of one of the two\"'" apps/desktop/test/github-stand-in.ts
agentic red: red (exit 1 with the paths as f2a09f73d holds them, exit 0 at HEAD 54c118fac; 0 of 1 paths did not stand at f2a09f73d, and 0 files of HEAD's were taken out; 2.8s)
```

That case failed at `expect([before, after]).toContainEqual(await first)`, with `{ out: 'second', err: 'warned', … }`, one answer's output with the other's error.

The units of `apps/desktop/test/stand-in-answers.ts` were broken at `814ff6a43`, which holds the fourth case. `<scratch>` is this phase's scratch directory outside the repository, and `<T>` is `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts test/github-stand-in.test.ts'`. Mutant 1 wrote `publishFile`'s text in place, mutant 2 wrote every answer of a kind into one folder, mutant 3 took out the removal of the link for an answer of no part, and mutant 4 had `takeAnswer` set `r` to the link itself, so a call read each part through the link after its note.

```
agentic mutate apps/desktop/test/stand-in-answers.ts --replace "<publishFile's write and rename>" "<a write of the file in place>" --replace "<the mkdtempSync of the answer's folder>" "<one folder for each kind>" --replace "<the removal of the link and its return>" "" --replace "<takeAnswer's readlink>" "<r set to the link>" --tests "<T>" --out <scratch>/mutants-answers
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (171.5s)
```

Mutant 1 failed the case of the release's list; mutant 2 the case of the order, the case of the take and the case of an issue's read; mutant 3 the fourth case, at the read that falls back; mutant 4 every case of the two files but the release's.

The units and the seams of `apps/desktop/test/release-gh.ts`, at `814ff6a43`. Mutant 1 printed the list from its file at the moment of the print, in place of the descriptor opened before the note. Mutant 2 copied a fail in place of moving it. Mutant 3 wrote the make's list in place, and mutant 4 the description in place. Mutants 5 and 6 broke the seams to the new module: `write` and `fail` each wrote nothing in place of calling `publishFile`.

```
agentic mutate apps/desktop/test/release-gh.ts --replace "'  list|describe) cat <&3 ;;'," "'  list|describe) cat \"\$d/\$a\" ;;'," --replace 'if mv "$d/fail-$key" "$d/spent-$$"' 'if cp "$d/fail-$key" "$d/spent-$$"' --replace "<the make's write and mv>" '> "$d/milestones.json"' --replace "<the description's write and mv>" '> "$d/description"' --replace 'write: (file: string, value: unknown) => publishFile(' 'write: (file: string, value: unknown) => void (' --replace 'fail: (key: string, code: number, words: string) => publishFile(' 'fail: (key: string, code: number, words: string) => void (' --tests "<T>" --out <scratch>/mutants-release
agentic mutate: 6 mutants, 4 red, 2 SURVIVED, 0 with no verdict (216.9s)
```

Mutant 1 of that call failed on the variable that the description's loop reused, not on the take, so it was run again at `d0bab35e0`, once the variable was renamed, and failed the case of the release's list at its first answer, which printed milestone 5 in place of milestone 4.

```
agentic mutate apps/desktop/test/release-gh.ts --replace "'  list|describe) cat <&3 ;;'," "'  list|describe) cat \"\$d/\$file\" ;;'," --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts'" --out <scratch>/mutants-release-2
red: the cases failed against the mutation (exit 1) (111.1s)
```

**Mutants 3 and 4 survived, and no case was written for them.** A write in place of the make's list or of the description truncates and writes inside one builtin of the shell, so no stand-in first on `PATH` can hold a call between the two, and a case would read the moment only by chance. Row 7 of `frame/design.md` *User scenarios & acceptance* owes no new case for it and gives it to the consumer files' runs, which a write in place passes as the base passed. #1574's frame measured the mechanism on this machine (its G2). Judged against `skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour*.

The units and the seam of `apps/desktop/test/creation-issues-cases.ts`, at `814ff6a43`: mutant 1 took the answer of `view` alone for a read of one number, and mutant 2 broke the seam to the new module, the `answer` that calls `publishAnswer`.

```
agentic mutate apps/desktop/test/creation-issues-cases.ts --replace 'takeAnswer("view-$3", "$k")' 'takeAnswer("$k")' --replace 'answer: (call, answer) => publishAnswer(folder, call,' 'answer: (call, answer) => void (folder, call,' --tests "<T>" --out <scratch>/mutants-issues
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.4s)
```

The seam of `apps/desktop/test/github-stand-in.ts#githubStandIn`, its `answer` that calls `publishAnswer`, broken at `814ff6a43`, failed both cases of `apps/desktop/test/github-stand-in.test.ts`, "answers a call with what the case set before the call was noted" and "answers a call that takes its answer while the case sets another", each printing `[]`. The removed copy of each part (`frame/design.md` *Removes*) is held by the first of those cases, which mutant 4 of `stand-in-answers.ts` failed when the call read its parts after its note.

```
agentic mutate apps/desktop/test/github-stand-in.ts --replace 'publishAnswer(folder, call.replaceAll(" ", "-"),' 'void (folder, call.replaceAll(" ", "-"),' --tests "<T>" --out <scratch>/mutants-github
red: the cases failed against the mutation (exit 1) (5.3s)
```

The phase's runs, at `d0bab35e0`, in `apps/desktop`. Each block holds the command, then the counts it printed and its exit code. The typecheck:

```
pnpm run typecheck
exit 0
```

The test files that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's changed paths, 20 files in one run, `test/release-dialog.test.ts` of the layer `app` among them. They are the run on the real path that the plan's *Verified by* cell names for *Done when* 1, since their daemon or their dialog calls each stand-in. `<files>` stands for those files, each written from `apps/desktop`.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
Test Files  20 passed (20); Tests  154 passed (154); exit 0
```

The two files whose cases the phase adds, each slowed once:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stand-in-answers.test.ts
Test Files  1 passed (1); Tests  3 passed (3); exit 0
```

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/github-stand-in.test.ts
Test Files  1 passed (1); Tests  2 passed (2); exit 0
```

`agentory/config.json` declares no `Fast checks` key, so no such run was made. The repository configures no linter and no formatter for `apps/desktop`, so the typecheck is the check of the files each commit changed.
