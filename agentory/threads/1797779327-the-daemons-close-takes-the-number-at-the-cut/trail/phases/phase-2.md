# Phase 2: 1797779327-the-daemons-close-takes-the-number-at-the-cut

## What this phase found

**The frame holds for this phase, read against HEAD `805c3f05e` with its correction row of 2026-12-21 on G1.** It was judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*. The row puts the number's step before `startSettle`. The build places it in `apps/desktop/src/daemon/daemon-release-close.ts#openClose` after the reads of the pull requests into the branch and of its tip, and before `readSettledAt` and `startSettle`. The step reads the list of H3 on its own: it fetches the default branch and calls `release-close-github.ts#unreleasedOf` (`apps/desktop/src/daemon/daemon-release-number.ts#ReleaseNumberSubject.given`).

**Departure from *Scope* item 3, named for phase 3.** The item has the store change the release's `version` "and the title of its milestone with it". `apps/desktop/src/daemon/releases.ts#ReleaseStore.takeNumber` changes `version` and `numberTaken` alone. The title changes only through the rename of M1, whose title is the one GitHub holds after the rename (H1). That rename is phase 3's, so the store's change of the title waits for it. The decision was judged against `skills/implement/SKILL.md` *The build holds to the request*, which adds no unit before its caller.

**What phase 3 needs.**

- `takeNumber` keeps a number once, for a release that reads `open` and has taken none (N13). The rename of M5 changes `numberTaken.says` and the milestone's title after the step, on a release that reads `open` or `closing`, so phase 3 adds a store method of its own for them.
- `numberTaken` is null in every release of a daemon given no `releaseNumber` (H4), which is B3's condition for the body of `release-close.ts#pullRequestBody`.
- The same read that keeps a planned number for an empty set or a refused start goes on to the settle and the close. Every other outcome is kept once the session has ended, and the close reads the release again through `ReleaseCloseSubject.reread`. The rename of M1 then runs in a read whose release already carries the number taken.
- `apps/desktop/test/daemon-release-number.test.ts` holds the daemon's cases of the number on the world of `apps/desktop/test/release-settle-world.ts`, whose stand-in for `gh` answers no call of a milestone. Phase 3's cases of the rename need the stand-in of `apps/desktop/test/release-gh.ts` beside it, or answers added to the first.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The read of the remote's tags stands in the new subject. `ReleaseNumberSubject.given` runs `git ls-remote --tags <remote>` through the close's git and reads it with `release-proposal.ts#lastTagOf`.
- When the session ends, the subject has the close read the release again through its use `reread`, which the root wires to the new public `ReleaseCloseSubject.reread`. That method queues the read behind every queued read, with no wait for the timer.
- The case of H5 judges without keeping through `ReleaseNumberSubject.judgeApart`. The case reaches the subject through the daemon's parts by a cast, as `apps/desktop/test/daemon-role-sessions-repository.test.ts` reaches the role sessions. It reads the remote and the default branch with `daemon-releases.ts#releaseRemoteOf` and `#remoteReadOf`, the readers the opening uses.
- The words are the build's: `release-number.ts#NUMBER_SAYS.proposing`, and the error a removal stops the session with, "the repository was removed while the orchestrator judged a release's number".

**Decisions settled while writing the code.**

- The root builds the subject only where `releaseNumber` is true (`daemon-wiring-pull-request.ts`), and `DaemonParts.releaseNumber` is null otherwise. The close's use `numbers`, the removal's call and the daemon's close each read that null as the step turned off. The grounds are H4 and `docs/architecture.md` *Overall layout*, under which a subject's construction stands in its group's builder.
- The repository's removal reaches the subject through a use of its own, `RepositoriesUses.releaseNumber`, beside the proposal's. The proposal's use is not widened (`skills/core/SKILL.md` *The rule a mechanism is kept against*, one fact, one home).
- A fetch of the step moves the clone's remote-tracking branch of the default branch, as the close's own fetch does. That is the only write of N1's step. The run of H5 also moves the remote-tracking branch of the branch it judges, which its file's header states.
- Two checks of the first commit were found unreachable by surviving mutants and removed in `c08d678ec`. The daemon's close was checked before the session began and before the outcome was read, in `ReleaseNumberSubject.step` and `#follow`. The reads before the session go through the close's `gh` and git, which the daemon's close ends. The check after the outcome stays and is held.
- `openClose` reads the release again from the store after the step, and goes on with that release. A mutant that took the line out survived at full speed, and `339d62d75` removed it on the reading that a number is kept only after the session has ended, and that the read that follows starts from the store. The slowed run of the case end to end then failed: the judgment ended while a read that had begun before it waited on the list of the pull requests into the branch, and that read opened the settle under the planned number 0.8.0. `17afd1f04` put the read again back. The case "settles under the number a judgment took while the read that follows it waited on GitHub" holds that list in a `gh` of its own until the judgment has ended, and it was seen red against the close as `0c79a4f94` holds it:

```
agentic red --from 0c79a4f94 --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t 'while the read that follows it waited'" src/daemon/daemon-release-close.ts
agentic red: red (exit 1 with the paths as 0c79a4f94 holds them, exit 0 at HEAD 17afd1f04; 0 of 1 paths did not stand at 0c79a4f94, and 0 files of HEAD's were taken out; 5.1s)
```

The case failed at its line that reads the settle's branch of 0.9.0 on the remote, `expected '' not to be ''`.

**The test files' set at the phase boundary.** `node apps/desktop/scripts/tests-reading.mjs` over the phase's 27 changed paths printed 645 test files, every test file of the suite. `apps/desktop/package.json` alone gives that set, through `apps/desktop/test/run-app.ts`, which `scripts/suite-reads.mjs` lists among its readers. A run of every file is the whole suite, which contract rule 2 gives to the broad run and no agent. The set run here is therefore what the command printed over the other 26 paths, 257 files, with the five test files `scripts/suite-reads.mjs` lists as readers of `apps/desktop/package.json`. Of these 261, 190 do not open with `// layer: app` and 71 do. The other files of the suite are the broad run's row of `gaps.md`.

**Mutation claims.** The cases of `apps/desktop/test/daemon-release-number.test.ts` hold a module the change adds, `apps/desktop/src/daemon/daemon-release-number.ts`. The run below broke its units: in `#step`, the check of a judgment under way, the `taken` it hands `numberOwed`, the keep and the `null` of a sentence before a session, the read asked again, and the sentence of N1; in `#dropped`, the cut and the stop; in `#given`, the release left out of `held`, the call of `unreleasedOf` and the read of the tags; in `#begin`, the empty set and the refused start; in `#follow`, the first check of the close; in `#outcome`, the check of the session's state and the sentence of an unread answer; in `#take`, the number taken and the lists sent; in `#close`, the abort; the check of the close before the session; and in `#judgeApart`, its return of a sentence. Mutants 14 and 20 survived, and `c08d678ec` removed both checks:

```
agentic mutate src/daemon/daemon-release-number.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail 1" --timeout 600 --out <scratch>/mutants-number --replace 'if (this.judging.has(releaseId)) return' 'if (false) return' --replace 'if (!numberOwed(release, release.numberTaken !== null, facts)) return null;' 'if (!numberOwed(release, false, facts)) return null;' --replace '      this.take(release.id, begun);
      return null;' '      return null;' --replace '      this.take(release.id, begun);
      return null;' '      this.take(release.id, begun);
      return NUMBER_SAYS.proposing(release.version);' --replace 'if (!this.closing.signal.aborted) this.uses.reread(release.id);' '' --replace '    this.underWay.add(running);
    return NUMBER_SAYS.proposing(release.version);' '    this.underWay.add(running);
    return null;' --replace '      judgment.cut = true;' '' --replace 'if (session.info.state === "working" || session.info.state === "queued") void' 'if (false) void' --replace 'each.id !== release.id && ' '' --replace 'const own = await unreleasedOf(reach.git, { base, tip: facts.tip }, facts.merged);' 'const own = facts.merged;' --replace 'const lastTag = lastTagOf(await reach.git(["ls-remote", "--tags", release.remote]));' 'const lastTag = null;' --replace 'if (given.changes.length === 0) return' 'if (false) return' --replace 'return { says: NUMBER_SAYS.sessionEnded({ error: wordsOf(error), stopped: null }, false, release.version) };' 'throw error;' --replace '    await Promise.race([judgment.session.ended, firedOf(this.closing.signal)]);
    if (this.closing.signal.aborted || judgment.cut) return;' '    await Promise.race([judgment.session.ended, firedOf(this.closing.signal)]);
    if (judgment.cut) return;' --replace 'if (session.info.state !== "finished") return' 'if (false) return' --replace '{ says: NUMBER_SAYS.unread(planned, read.why) }' '{ says: NUMBER_SAYS.noChange(planned) }' --replace 'this.uses.releases.takeNumber(releaseId, outcome.taken.version,' 'this.uses.releases.takeNumber(releaseId, release.version,' --replace 'if (kept) this.uses.broadcastInbox();' '' --replace '    this.closing.abort();
    await Promise.all(this.underWay);' '    await Promise.all(this.underWay);' --replace 'if (this.closing.signal.aborted) return null;
    const begun' 'const begun' --replace 'if ("says" in begun) return { ...counted, taken: null, says: begun.says, session: null };' ''
agentic mutate: 21 mutants, 19 red, 2 SURVIVED, 0 with no verdict (340.6s)
```

The run below broke the check that stayed in `#follow`, once for the daemon's close and once for the removal, at `c08d678ec`:

```
agentic mutate src/daemon/daemon-release-number.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail 1" --timeout 600 --out <scratch>/mutants-number-2 --replace 'if (this.closing.signal.aborted || judgment.cut) return;
    this.take' 'if (judgment.cut) return;
    this.take' --replace 'if (this.closing.signal.aborted || judgment.cut) return;
    this.take' 'if (this.closing.signal.aborted) return;
    this.take'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.0s)
```

The cases of `apps/desktop/test/releases.test.ts` under "the number a release took at its close" hold units the change adds to `apps/desktop/src/daemon/releases.ts`. The run below broke `#numberTakenOf` (the planned number's form, its kind, the grounds, the sentence, the time and the check of a record), `#releaseOf`'s call of it, and `#ReleaseStore.takeNumber` (the state, the number already taken, the planned number, the version, the write). Mutant 6 survived. It replaces the check of a record with a check of null, and the values a JSON file can hold that are neither a record nor null read with no string `planned`, so they read as null under both. The mutant is equivalent, and no case was written for it:

```
agentic mutate src/daemon/releases.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail 1" --out <scratch>/mutants-releases --replace 'if (typeof planned !== "string" || !isReleaseVersion(planned) ||' 'if (typeof planned !== "string" ||' --replace 'if (typeof planned !== "string" || !isReleaseVersion(planned) ||' 'if (!isReleaseVersion(String(planned)) ||' --replace '!isTextOrNull(grounds) || !isTextOrNull(says) || typeof at !== "number") return null;
  return { planned' '!isTextOrNull(says) || typeof at !== "number") return null;
  return { planned' --replace '!isTextOrNull(grounds) || !isTextOrNull(says) || typeof at !== "number") return null;
  return { planned' '!isTextOrNull(grounds) || typeof at !== "number") return null;
  return { planned' --replace '!isTextOrNull(grounds) || !isTextOrNull(says) || typeof at !== "number") return null;
  return { planned' '!isTextOrNull(grounds) || !isTextOrNull(says)) return null;
  return { planned' --replace '  if (!isRecord(value)) return null;
  const { planned, grounds, says, at } = value;' '  if (value === null || value === undefined) return null;
  const { planned, grounds, says, at } = value as Record<string, unknown>;' --replace '    numberTaken: numberTakenOf(numberTaken),' '    numberTaken: null,' --replace 'entry.release.state !== "open" || entry.release.numberTaken !== null' 'entry.release.numberTaken !== null' --replace 'entry.release.state !== "open" || entry.release.numberTaken !== null' 'entry.release.state !== "open"' --replace 'numberTaken: { planned: entry.release.version, grounds' 'numberTaken: { planned: version, grounds' --replace 'const raw = { ...entry.raw, version, numberTaken:' 'const raw = { ...entry.raw, numberTaken:' --replace '    entry.release = release;
    this.write();
    return true;
  }

  /** Sets the person' '    entry.release = release;
    return true;
  }

  /** Sets the person'
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (13.0s)
```

The case of `apps/desktop/test/release-number.test.ts` "says the orchestrator is proposing the release's number" pins the sentence `release-number.ts#NUMBER_SAYS.proposing` adds. The run below broke it, and the line is the verdict the call printed for its one mutant:

```
agentic mutate src/daemon/release-number.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-number.test.ts" --out <scratch>/mutants-number-says --replace 'and the close waits for its answer: the release was planned as ${planned}.' 'and the close waits for its answer.'
red: the cases failed against the mutation (exit 1) (1.8s)
```

**Breaks of the seams the change touches.** The run below, at `339d62d75`, broke the seams the change touches in `apps/desktop/src/daemon/daemon-release-close.ts`: `#openClose`'s choice of the step, its keep of the step's sentence, and the facts it hands `ReleaseNumberSubject.step` (the open pull requests, the work items, the merged pull requests), with `#ReleaseCloseSubject.reread`. The cases ran under `apps/desktop/test/daemon-release-number.test.ts`, which starts both modules of the seam. Its first run at `c08d678ec` left two survivors. One was the read of the release again, whose removal and return the decisions above state. The other was the open pull requests handed to the step, for which the case "begins no judgment while a pull request is open into the release's branch" was written. That case is red at mutant 4 below. The read again is held by the case seen red above, which did not stand at this run:

```
agentic mutate src/daemon/daemon-release-close.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail 1" --timeout 600 --out <scratch>/mutants-close-2 --replace 'const numbers = personMerges === null && release.state === "open" ? this.uses.numbers : null;' 'const numbers = null;' --replace '      this.keep(release.id, { says: judging });
      return null;' '      return null;' --replace 'if (this.on && this.started) void this.queue(id);' '' --replace 'const judging = numbers === null ? null : await numbers.step(release.id, { folder, cli, git }, { workItems, openPullRequests: pulls.open, merged: pulls.merged, tip });' 'const judging = numbers === null ? null : await numbers.step(release.id, { folder, cli, git }, { workItems, openPullRequests: [], merged: pulls.merged, tip });' --replace 'const judging = numbers === null ? null : await numbers.step(release.id, { folder, cli, git }, { workItems, openPullRequests: pulls.open, merged: pulls.merged, tip });' 'const judging = numbers === null ? null : await numbers.step(release.id, { folder, cli, git }, { workItems: [], openPullRequests: pulls.open, merged: pulls.merged, tip });' --replace 'const judging = numbers === null ? null : await numbers.step(release.id, { folder, cli, git }, { workItems, openPullRequests: pulls.open, merged: pulls.merged, tip });' 'const judging = numbers === null ? null : await numbers.step(release.id, { folder, cli, git }, { workItems, openPullRequests: pulls.open, merged: [], tip });'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (62.8s)
```

The run below broke the wiring of `apps/desktop/src/daemon/daemon-wiring-pull-request.ts#wirePullRequest`, the use `numbers` it hands the close and the `reread` it hands the subject, under the same file:

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail 1" --timeout 600 --out <scratch>/mutants-wiring --replace 'roleSessions: parts.roleSessions, numbers: parts.releaseNumber });' 'roleSessions: parts.roleSessions, numbers: null });' --replace 'reread: (releaseId) => parts.releaseClose.reread(releaseId) })' 'reread: () => undefined })'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (47.8s)
```

The run below broke the option's check in the same builder, which turns the step on in every daemon. The cases ran under `apps/desktop/test/daemon-release-close.test.ts`, `apps/desktop/test/daemon-release-settle.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts`, whose daemons are given no option (N2). The line is the verdict the call printed for its one mutant:

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-settle.test.ts test/daemon-release-settle-judgment.test.ts --bail 1" --timeout 600 --out <scratch>/mutants-wiring-2 --replace 'options.releaseNumber === true' 'true'
red: the cases failed against the mutation (exit 1) (25.4s)
```

The runs below broke the removal's call of the subject, `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.removeRepository`, and its wiring in `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, under the case of `apps/desktop/test/daemon-release-number.test.ts` "stops the judgment's session as a request stops one at the repository's removal". Each line is the verdict the call printed for its one mutant:

```
agentic mutate src/daemon/daemon-repositories.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t N12" --out <scratch>/mutants-repos --replace '        this.releaseNumber.dropped(repository.id);' ''
red: the cases failed against the mutation (exit 1) (33.7s)
```

```
agentic mutate src/daemon/daemon-wiring-work-items.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t N12" --out <scratch>/mutants-wiring-3 --replace 'releaseNumber: { dropped: (repositoryId) => parts.releaseNumber?.dropped(repositoryId) },' 'releaseNumber: { dropped: () => undefined },'
red: the cases failed against the mutation (exit 1) (33.8s)
```

The run below broke the daemon's close of the subject, `apps/desktop/src/daemon/daemon.ts#Daemon.close`, under the case of `apps/desktop/test/daemon-release-number.test.ts` "keeps nothing of a judgment the daemon's close ended". Its first run at `339d62d75` survived, since the daemon's close leaves a session working and the judgment's wait then never ends. `0c79a4f94` added to that case a step of the closed subject, which a judgment still held would answer with the sentence of N1. The line is the verdict the call printed for its one mutant:

```
agentic mutate src/daemon/daemon.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t N11" --out <scratch>/mutants-daemon-2 --replace 'this.parts.releaseNumber?.close(), ' ''
red: the cases failed against the mutation (exit 1) (3.7s)
```

The run below, at `17afd1f04`, broke the read again of `#openClose` under the case seen red above. The line is the verdict the call printed for its one mutant:

```
agentic mutate src/daemon/daemon-release-close.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t 'while the read that follows it waited'" --out <scratch>/mutants-close-3 --replace 'const release = this.uses.releases.release(asRead.id) ?? asRead;' 'const release = asRead;'
red: the cases failed against the mutation (exit 1) (4.7s)
```

No case reads the entry's option `releaseNumber: true` in `apps/desktop/src/daemon/main.ts`, as no case reads the entry's other options. Its reading is `read`.

**The runs of the phase boundary.** `<scratch>` is the crafter's scratch directory outside the repository, and `<scratch>/set-unit.txt` lists the 190 files of the set that do not open with `// layer: app`. The first runs, at `0c79a4f94`, passed but for one slowed case. `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-milestones.test.ts test/daemon-release-number.test.ts test/daemon-release-proposal.test.ts test/daemon-releases.test.ts` printed `Tests  1 failed | 77 passed (78)` and exited 1. The case that failed is the one end to end of N1, N5 and N6, whose release waited for the settle's pull request of 0.8.0. The decisions above state what produced it and what `17afd1f04` changed. Each command below ran in `apps/desktop` at `17afd1f04`.

- `pnpm run typecheck` exited 0.
- `node scripts/test-in-electron.mjs $(cat <scratch>/set-unit.txt)` printed `Test Files  190 passed (190)` and exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  59 passed | 12 skipped (71)` and exited 0. It skipped these 12 files whole: `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/role-session-proposal-dialog.test.ts`, `test/role-session-merge.test.ts`, `test/role-session-proposal.test.ts`, `test/role-session-release-number.test.ts`, `test/role-session-settle.test.ts`, `test/role-session.test.ts` and `test/screenshots.test.ts`. The new file is among them, since it runs only under `pnpm run role:run:release-number`.
- The files of the layers `daemon` and `app` the phase adds or changes, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-release-milestones.test.ts test/daemon-release-number.test.ts test/daemon-release-proposal.test.ts test/daemon-releases.test.ts` printed `Test Files  5 passed (5)` and exited 0, and `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts test/role-session-release-number.test.ts` printed `Test Files  1 passed | 1 skipped (2)` and exited 0. The phase changes no file of the layer `process`.
- The run on the real path of R1 is the orchestrator's, by the phase's *Verified by* cell, and stands as a row of `gaps.md`.
- The `Fast checks` key: `agentory/config.json` declares none, so nothing ran for it.
