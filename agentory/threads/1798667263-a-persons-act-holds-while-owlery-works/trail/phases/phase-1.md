# Phase 1: 1798667263-a-persons-act-holds-while-owlery-works

## What this phase found

**What the act decides by, beside what the next step decides by.** Item 3 of the issue asks for both.

| The act | What it looks at | What the next step then rests on |
|---|---|---|
| The press of the removal | Whether a merge or a tag of a release of the repository is under way (`release-removal.ts#ReleaseRemovals.removal`), at the press and before it waits for its turn | The mark stands from that same moment to the end of the removal, so no write starts between the look and the end |
| The merge of the release's or of its settle's pull request | The repository is kept, no removal has begun, the settle setting is as read, no unmerged work item came (`daemon-release-close.ts#lookOver`), after the last read of GitHub | The write is noted in the same step as the look (`begins`), and the note ends once the read after the merge has answered |
| The making and the push of the tag | The same look, after the reads of the remote's and of the clone's tag | The same note, over the signature and the push |
| Each other write of the close, the settle, the opening and the take-on | The same look for the close and the settle, and for the opening and the take-on whether the repository is kept and no removal has begun | It is asked in `github.ts#runProcess` after the environment is read, with nothing awaited before the process starts |
| The hand-over of a release's issues | Whether the repository is kept and no removal has begun, once its turn of the repository's changes has come | No removal runs beside it from then on, since both take that turn |

**Departures from the frame, each judged against `frame/design.md` *Scope* 1 to 3 and S1 to S6:**

- The look is asked before each `git` and each `gh` of an opening and of a take-on, their reads among them, and not before the writes alone, since one reach serves both there. A read that is not started costs nothing, as the press ends there either way.
- The tag asks the whole look of the close, the settle setting and the late work item among it, where the base asked nothing. A close that finds one of the two changed right before the tag tags at its next read instead. *Scope* 1 asks for one look before each write.
- S4's case refuses the removal over a work item the message does not name, and not over a pane that outlives the wait. Both refusals end in the one place that ends the mark, and the pane's wait takes its whole bound. S1's case that holds the removal in the queue shows the mark over a wait.
- S1 to S4, S6 and H1 stand in `daemon-release-removal.test.ts` and not in the files the scenarios name, since those stand near the line limit and one world serves them all.

**Gaps of the frame filled, for the round to read:**

- A take-on of issues of an open release writes the milestone's description and hands issues over. *Scope* 1 names each step of an opening and not this press. It has the same look, since S5's harm is the same there: the hand-over would bring the repository back.
- A judgment of the settler that a read is about to begin while the removal runs. The removal would find no session to stop, and the session would then start for a repository that is gone. The settle asks the look before it begins one. A judgment whose worktree is still being made begins no session either, as at the base: the role sessions refuse one for a repository the store does not hold.
- The next daemon keeps none of a removed repository's releases among those whose close it reads or that keep it from ending.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:** the module is `release-removal.ts`, and the state under way is two maps in memory by the repository's id, a count of removals and a set of writes, so two presses at once do not end each other's mark. The sentences are those of `underWaySays` and `leftSays`.

**What bounds a refusal.** A merge that hangs is ended by the limit of a call of `gh`, 60 seconds, and the read after it by the same one. A signature that hangs is ended by the limit of a commit, 5 minutes, and the push of the tag by the 60 seconds. Between two tries of a signature nothing is under way, so a removal goes. Judged against S3 and the two limits in `github.ts` and `bounded-git.ts`.

**What the next phases need.** `GitHubCli.starts` is what a write asks right before its process starts. Phase 3's look before a push and an opening can use it: `pushCommit` and `ghCall` hand it on.

**One statement the frame marks `stands` changed.** "null where the merge waits, what the store held at the read's start" now names the removal too, since `lookOver` asks it.

**Seen red against the base.** Each case of `daemon-release-removal.test.ts`, the cases of #2194 in `daemon-releases.test.ts` and the rename's in `daemon-release-number.test.ts` failed with the sources of the base, but "leaves the close going on", which holds what the base does and is red where a removal's end is taken out (`rep`, the first pair). seen red:

```
agentic red --from bbba4c424 --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-release-removal.test.ts test/daemon-releases.test.ts test/daemon-release-number.test.ts -t \"2194|removal|S1|S2|S3|S4|S6|H1\" > <scratch>/red.txt 2>&1'" apps/desktop/src
agentic red: red (exit 1 with the paths as bbba4c424 holds them, exit 0 at HEAD 703989114; 0 of 1 paths did not stand at bbba4c424, and 1 files of HEAD's were taken out; 132.4s): a file HEAD holds under the paths did not stand at bbba4c424, so a case that loads one fails at its import whatever the change did; read the failing line above
```

Two cases came after that run, "pushes no branch where it came while the opening fetched" and "hands nothing over for a take-on". None of the three files loads the module the base lacks, and each failure was an assertion or a wait of its case. The pairs of `relgit` break what the two later cases hold, and the cases of the units are held by the breaks of their files.

**Breaks of each unit and each seam.** The calls stand in this order, each through the function `m`, and under them the line each call ended with. Where one call takes one pair, that line is its verdict.

```
D=apps/desktop/src/daemon
T="node scripts/test-in-electron.mjs"
m() { n=$1; f=$2; t=$3; shift 3; agentic mutate $D/$f --cwd apps/desktop --timeout 0 --tests "$t" --out <scratch>/mut-$n "$@"; }
R="$T test/daemon-release-removal.test.ts --bail 1"
m unit release-removal.ts "$T test/release-removal.test.ts --bail 1" \
  --replace "this.kept(repositoryId) && !this.removing.has(repositoryId)" "!this.removing.has(repositoryId)" \
  --replace "if (!this.stands(repositoryId)) return null;" "" \
  --replace "if (write !== undefined) throw new Error(write.says);" "" \
  --replace "if (left === 0) this.removing.delete(repositoryId);" "if (left >= 0) this.removing.delete(repositoryId);" \
  --replace "      writing.delete(write);" "" \
  --replace "if (merged !== null) return" "if (merged !== null && !mayMerge) return"
m close daemon-release-close.ts "$R" \
  --replace "this.uses.removals.stands(release.repositoryId) && settles()" "settles()" \
  --replace "() => begins(\"merge\") })" "() => () => undefined })" \
  --replace "() => reach.begins(\"tag\") })" "() => () => undefined })" \
  --replace "() => begins(\"settle\")," "() => () => undefined," \
  --replace "openReleasePullRequest(writes," "openReleasePullRequest(cli," \
  --replace "learnt, writes, begins: () => begins(\"settle\")" "learnt, writes: cli, begins: () => begins(\"settle\")" \
  --replace "if (error instanceof ReleaseLeft) learnt.unjudged = true;
      else this.waits" "this.waits" \
  --replace "    this.judgments.dropped(repositoryId);" "" \
  --replace "this.calls.mayMerge(release.close?.pullRequest?.url ?? \"\")" "false"
m rep daemon-repositories.ts "$R" \
  --replace ".finally(ends);" ";" \
  --replace "ends = this.releaseRemovals.removal(message.id);" "ends = () => undefined;" \
  --replace "if (left.length > 0) done.said" "if (left.length > 9) done.said"
m settle daemon-release-settle.ts "$R" \
  --replace "    reach.writes.starts?.();" "" \
  --replace "    if (error instanceof ReleaseLeft) throw error;" "" \
  --replace "openSettlePullRequest(facts.reach.writes," "openSettlePullRequest(facts.reach.cli,"
m merge release-merge.ts "$T test/release-merge.test.ts --bail 1" --replace "    ends?.();" "" --replace "    ends = begins();
    if (ends === null) return { asked: false, says: null };" "    ends = begins();"
m tag release-close-github.ts "$T test/release-close-github.test.ts --bail 1" --replace "  if (ends === null) throw new ReleaseLeft(\`release \${given.version} is not tagged\`);" "" --replace "    ends();" ""
m tries release-signature-tries.ts "$T test/release-signature-tries.test.ts --bail 1" --replace "if (error instanceof ReleaseLeft) throw error;" ""
m github github.ts "$R" --replace "  if (options.ended?.aborted !== true) options.starts?.();" "" --replace "ended: cli.ended, starts: cli.starts });" "ended: cli.ended });" --replace "ended: cli.ended, starts: cli.starts, keepEnd" "ended: cli.ended, keepEnd"
N="$T test/daemon-release-number.test.ts -t while.the.rename.read.the.milestone"
m search github-search.ts "$N" --replace ", starts: cli.starts });" " });"
m number daemon-release-number.ts "$N" --replace " || error instanceof ReleaseLeft" ""
m rename daemon-release-close.ts "$N" --replace "rename(release.id, reach.writes)" "rename(release.id, cli)"
m waited daemon-release-close.ts "$T test/daemon-release-close.test.ts -t closes.wait.for" --replace "kept.has(release.repositoryId) && " ""
O="$T test/daemon-releases.test.ts -t 2194 --bail 1"
m releases daemon-releases.ts "$O" \
  --replace "      this.starts(repository.id, \`release \${version} was not opened\`)();" "" \
  --replace "\"hand the issues over\")), starts };" "\"hand the issues over\")) };" \
  --replace "if (!this.uses.stands(repositoryId)) throw" "if (this.uses.stands(-1)) throw"
m creation daemon-creation.ts "$O" --replace "        given.starts();" ""
m judge2 daemon-release-settle-judgment.ts "$T test/daemon-release-removal.test.ts -t settler --bail 1" --replace "      this.sessions.set(session, release.repositoryId);" "" --replace "of === repositoryId && " "of !== repositoryId && "
m relgit daemon-releases.ts "$T test/daemon-releases.test.ts -t 2194 --bail 1" --replace "limitMs: cli.limitMs, ended: this.closing.signal, starts: cli.starts" "limitMs: cli.limitMs, ended: this.closing.signal" --replace "release: taking, starts }" "release: taking, starts: () => undefined }"
```

```
unit: agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (11.0s)
close: agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (1086.9s)
rep: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (121.3s)
settle: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (399.8s)
merge: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.2s)
tag: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (21.8s)
tries: red: the cases failed against the mutation (exit 1) (3.6s)
github: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (56.2s)
search: red: the cases failed against the mutation (exit 1) (7.7s)
number: red: the cases failed against the mutation (exit 1) (8.6s)
rename: red: the cases failed against the mutation (exit 1) (71.2s)
waited: red: the cases failed against the mutation (exit 1) (8.2s)
releases: each of the three pairs above red; a fourth, on the look before each step, survived, and that look was taken out
creation: red: the cases failed against the mutation (exit 1) (43.3s)
judge2: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (76.1s)
relgit: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (52.9s)
```

Two looks were taken out again since no case failed without them: one before each step of an opening, whose git, `gh` and hand-over each ask by themselves, and a state in the settler's judgment, since the role sessions begin none for a repository the store does not hold (`daemon-role-sessions.ts#RoleSessionsSubject.beginForRepository`, read). The pairs on an opening's `gh` and its hand-over, `"open the release")), starts }` and `release, starts: () => cli.starts?.() }`, were red in a call of `relgit` before the two of its cases that hold the other pairs stood.

**The waits hold on a slow machine.** With 2 seconds of sleep put before each held call of `gh` and of git notes itself and after it is let go, in `release-settle-world.ts` and `daemon-run.ts`, `node scripts/test-in-electron.mjs test/daemon-release-removal.test.ts` exited 0. The sleeps were taken out again.

Cases that drive another program:

- `apps/desktop/test/daemon-release-removal.test.ts`, each case: the press of the removal, or of the setting, stands on the one call of `gh` or of git the case holds, shown reached by the wait on `w.held(...)`, `held.waiting()`, the signing program's file or the adapter's start; the reads of the remote and of the stand-in's calls after it stand on the end of the close's read, shown reached by `readEnded`, by the release read `closed`, or by the judgments' own promises; the press again after a limit stands on the write having ended, shown reached by `removedAtLast`, which presses until it is carried out.
- `apps/desktop/test/daemon-releases.test.ts` "opens no release where it came while the press was read", "pushes no branch where it came", "runs no step after the push", "hands no issue over where it was pressed" and the two of a take-on: the press of the removal stands on the gated list, the held fetch, the push the remote's hook holds, the call of the hand-over or the gated read of the milestone, shown reached by the wait on each; the reads after it stand on the answers `error` and `done`, which each case waits for.
- `apps/desktop/test/daemon-release-number.test.ts` "renames nothing where the person removed": the press stands on the held read of the milestone, shown reached by `gh.held()`; the read of the calls stands on the end of the close's read, which the case awaits.
- `apps/desktop/test/release-gh.ts`, `gate` of a named kind: its waits are those it had. `apps/desktop/test/release-settle-world.ts`, `hold-<kind>`: a held call notes itself before it waits, and `held` reads that note.
- none in `apps/desktop/test/release-removal.test.ts`, `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/release-signature-tries.test.ts`, `apps/desktop/test/changes-named.test.ts`: calls in the process of the case; `apps/desktop/test/release-merge.test.ts`, `apps/desktop/test/release-close-github.test.ts`: calls that return once the stand-in for `gh` or git has ended; `apps/desktop/test/daemon-release-close.test.ts`: the close's subject over stand-ins of the case.
