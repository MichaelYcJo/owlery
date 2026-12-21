# Phase 3: 1797779327-the-daemons-close-takes-the-number-at-the-cut

## What this phase found

**The frame holds for this phase, read against HEAD `85bd752e6` with its correction row of 2026-12-21 on G1.** It was judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*. Both `from` sentences of *Rule changes* stand at HEAD as the design quotes them, in `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges*. The build applied the four operations as the design states them, and placed each `add` at the end of the section in its edition. The departure phase 2 named from *Scope* item 3 is closed: `apps/desktop/src/daemon/releases.ts#ReleaseStore.keepMilestone` changes the milestone's title and `numberTaken.says`, as phase 2's record asked, and only the rename of M1 calls it.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The words of the sentences and lines this phase writes are the build's: `release-number.ts#NUMBER_SAYS.milestoneKept` (M5), `#renameLine` (M2) and `#numberParagraph` (B1, B2). The words a failed call of the rename gives after `gh auth login` are `milestones.ts#CLOSE_AGAIN`, "wait for the close's next read".
- Each further place outside the policy root that states what the work changes. The build rewrote the docstrings of `apps/desktop/src/shared/protocol-release.ts#ReleaseMilestone` and `#TakenNumber`, the header, `#RELEASE_CLOSE_EVERY_MS` and `#ReleaseCloseSubject.read` of `apps/desktop/src/daemon/daemon-release-close.ts`, the header of `apps/desktop/src/daemon/milestones.ts`, and `release-close.ts#pullRequestBody`. The search was `git grep -n -I -E 'milestone alone|names the milestone|never renam|no rename|writes nothing to GitHub' -- apps/desktop/src docs`, with `git grep -n -I '1673'` over `docs`, `README.md`, `README.ko.md`, `CLAUDE.md`, `apps/desktop/role-bundle` and `apps/desktop/src/renderer`. Both are samples of the fact's spellings. Neither printed a further place that states the old fact. `release-opening.ts#plannedSays` still holds, since the number names the milestone alone at the opening. The row of release 0.14.0 in `docs/roadmap.md` is the record of a published release and stays. The proofer of the round after this phase reads this list.

**Decisions settled while writing the code.**

- The rename runs at the start of each read of a release that reads `open` or `closing`, before `openClose` and `followClose` (`daemon-release-close.ts#ReleaseCloseSubject.read`). The read that follows the judgment's end therefore renames the milestone before the settle and before the release's pull request opens. Where the judgment ended while a read waited on GitHub, as in phase 2's case of that race, the rename comes at the next read. The grounds are M1, which has the rename run when the close is read, while the release reads `open` or `closing`, and N1, which orders the number before the settle.
- The read awaits the rename, so no later read of the release starts while the rename's calls run, as the close reads one release at a time (`daemon-release-close.ts` header). The case "holds the read of the close while the rename runs" holds that order.
- `release-close.ts#pullRequestBody` takes the paragraph as a fourth argument, `null` by default, and `openClose` hands it `release-number.ts#numberParagraph(release)`. `release-number.ts` imports `release-close.ts`, so the body's unit does not import the paragraph back. The grounds are `docs/architecture.md` *Overall layout*, under which the decisions of the number stand in their own module, and B3, under which a release with no `numberTaken` gets the body of the base, whose cases stand as they were.
- The paragraph of the body is read from `numberTaken.grounds`. Where the grounds stand, it names the numbers and the grounds (B1, B2). Where they are null, it gives `numberTaken.says`, which is then the sentence of N7 or N9. The sentence of M5 stands only on a release whose number differs, which holds grounds, so the body never gives it.
- The release keeps the title GitHub answered the rename with, as H1 states. No case tells that title from `release: <version>`, since the stand-in answers with the title it was given.
- The rename's check of the daemon's close reads the subject's own signal alone. `daemon.ts#Daemon.close` calls `releaseClose.close()` and `releaseNumber.close()` in one array, so both signals fire before a call of `gh` the close ended returns. The case "keeps nothing of a rename the daemon's close ended" holds the check.
- The docstring of `RELEASE_CLOSE_EVERY_MS` counted at most eleven calls of GitHub at a read, under 350 an hour. A failing rename adds two calls at a read, so the docstring now counts thirteen, under 400 of the person's 5,000 an hour.

**Mutation claims.** The cases of `apps/desktop/test/release-number.test.ts` hold the units this phase adds to `apps/desktop/src/daemon/release-number.ts`. The four runs below ran at `f486abf77`. The first broke `#renameOwed` (each state, the planned number, the title, the title taken, the grounds), `#renameLine` (the grounds left out, the day), `#renamedDescription` (the white space at its end, an empty description), `#numberParagraph` (no number taken, no grounds, the planned number kept) and `#NUMBER_SAYS.milestoneKept` (the call's words):

```
agentic mutate src/daemon/release-number.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-number.test.ts --bail 1" --out <scratch>/mutants-number --replace 'if (release.state !== "open" && release.state !== "closing") return null;' 'if (release.state !== "open") return null;' --replace 'if (release.state !== "open" && release.state !== "closing") return null;' 'if (release.state !== "closing") return null;' --replace 'if (milestone === null || numberTaken === null || numberTaken.planned === release.version) return null;' 'if (milestone === null || numberTaken === null) return null;' --replace '  if (milestone.title !== from) return null;' '' --replace 'to: releaseMilestoneTitle(release.version), version' 'to: from, version' --replace 'grounds: numberTaken.grounds };' 'grounds: null };' --replace 'const grounds = rename.grounds === null ? ""' 'const grounds = rename.grounds !== null ? ""' --replace 'return `On ${dayOf(at)} Owlery renamed' 'return `On ${dayOf(0)} Owlery renamed' --replace 'const kept = description.trimEnd();' 'const kept = description;' --replace 'return [...(kept === "" ? [] : [kept]), renameLine(rename, at)].join' 'return [kept, renameLine(rename, at)].join' --replace '  if (taken === null) return null;' '  if (taken === null) return "";' --replace '  if (taken.grounds === null) return taken.says;' '' --replace 'if (taken.planned === release.version) return `The release keeps' 'if (false) return `The release keeps' --replace 'since Owlery could not rename it "${rename.to}", and each read of the close tries again: ${clause(words)}.`' 'since Owlery could not rename it "${rename.to}", and each read of the close tries again: ${words}.`'
agentic mutate: 14 mutants, 14 red, 0 SURVIVED, 0 with no verdict (16.4s)
```

The cases of `apps/desktop/test/releases.test.ts` under "the number a release took at its close" hold `apps/desktop/src/daemon/releases.ts#ReleaseStore.keepMilestone`. The run below broke its checks of a milestone and of a number taken, the title, the sentence, the fields of the milestone it keeps, and the write:

```
agentic mutate src/daemon/releases.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail 1" --out <scratch>/mutants-releases --replace 'if (entry === undefined || entry.release.milestone === null || entry.release.numberTaken === null) return false;' 'if (entry === undefined || entry.release.numberTaken === null) return false;' --replace 'if (entry === undefined || entry.release.milestone === null || entry.release.numberTaken === null) return false;' 'if (entry === undefined || entry.release.milestone === null) return false;' --replace 'const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says } };' 'const raw = { ...entry.raw, milestone: { ...milestone }, numberTaken: { ...taken, says } };' --replace 'const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says } };' 'const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken } };' --replace 'const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says } };' 'const raw = { ...entry.raw, milestone: { title }, numberTaken: { ...taken, says } };' --replace '    const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says } };
    const release = releaseOf(raw);
    if (release === null || release.numberTaken === null) throw new Error(`the milestone of release ${String(id)} leaves no release of the file'"'"'s form`);
    entry.raw = raw;
    entry.release = release;
    this.write();' '    const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says } };
    const release = releaseOf(raw);
    if (release === null || release.numberTaken === null) throw new Error(`the milestone of release ${String(id)} leaves no release of the file'"'"'s form`);
    entry.raw = raw;
    entry.release = release;'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

The case of `apps/desktop/test/milestones.test.ts` "renames a milestone by its number" holds `milestones.ts#renameMilestone`. The run below broke its title and the words a failure gives after the login:

```
agentic mutate src/daemon/milestones.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/milestones.test.ts --bail 1" --out <scratch>/mutants-milestones --replace '"-X", "PATCH", "-f", `title=${title}`, "-f", `description=${description}`], ask("rename' '"-X", "PATCH", "-f", `description=${description}`], ask("rename' --replace 'ask("rename the release'"'"'s milestone", CLOSE_AGAIN)' 'ask("rename the release'"'"'s milestone", "continue the release")'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.4s)
```

The case of `apps/desktop/test/release-close.test.ts` "places the paragraph of the number the release took" holds the paragraph `release-close.ts#pullRequestBody` places:

```
agentic mutate src/daemon/release-close.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mutants-close-body --replace '  if (number !== null) lines.push("", number);' '' --replace '  if (number !== null) lines.push("", number);' '  lines.push("", String(number));'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.5s)
```

The cases of `apps/desktop/test/daemon-release-number.test.ts` under "the release's milestone and the body of its pull request" hold `daemon-release-number.ts#ReleaseNumberSubject.rename`. The run below, at `e8c5ead64`, broke the check of a rename owed, the choice of a rename by the title GitHub holds, the title kept where GitHub holds another, the description GitHub held, the daemon's clock, the check of the daemon's close, the sentence of M5, the send of the lists, and the send's check of the sentence:

```
agentic mutate src/daemon/daemon-release-number.ts --cwd <root>/apps/desktop --timeout 600 --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t 'milestone and the body' --bail 1" --out <scratch>/mutants-rename --replace '    if (owed === null) return;
    let title' '    let title' --replace 'title = read.title === owed.from ?' 'title = true ?' --replace ', (this.options.now ?? Date.now)()))).title : read.title;' ', (this.options.now ?? Date.now)()))).title : owed.from;' --replace 'renamedDescription(read.description, owed,' 'renamedDescription("", owed,' --replace 'renamedDescription(read.description, owed, (this.options.now ?? Date.now)())' 'renamedDescription(read.description, owed, Date.now())' --replace '      if (this.closing.signal.aborted) return;
      says = NUMBER_SAYS.milestoneKept' '      says = NUMBER_SAYS.milestoneKept' --replace 'says = NUMBER_SAYS.milestoneKept(owed, wordsOf(error));' 'says = null;' --replace 'if (this.uses.releases.keepMilestone(releaseId, title, says) && (title !== owed.from || says !== before)) this.uses.broadcastInbox();' 'this.uses.releases.keepMilestone(releaseId, title, says);' --replace '(title !== owed.from || says !== before)' '(title !== owed.from)'
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (203.3s)
```

Mutant 9 survived. The read that failed the rename also moved the close's sentence, so the close's own send carried the rename's sentence. `d6723b478` fails the rename twice with different words, and the second failure comes at a read whose close keeps the sentence it kept. A second mutant, which sends only where the sentence changed, then survived, since each daemon case's title change came with a send of the close. `1263e9e84` added the case "sends every client the lists where a rename changed the title or the sentence", which calls the subject on its own with a store in memory. The run below, at `1263e9e84`, broke each arm of the send's check and the check whole:

```
agentic mutate src/daemon/daemon-release-number.ts --cwd <root>/apps/desktop --timeout 600 --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t 'milestone and the body' --bail 1" --out <scratch>/mutants-rename-3 --replace '(title !== owed.from || says !== before)' '(title !== owed.from)' --replace '(title !== owed.from || says !== before)' '(says !== before)' --replace '(title !== owed.from || says !== before)' '(true)'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (45.9s)
```

**Breaks of the seams the change touches.** The run below, at `1263e9e84`, broke the call of the rename in `daemon-release-close.ts#ReleaseCloseSubject.read`, once by taking it out and once by not awaiting it, and the paragraph `#openClose` hands the body, under the same cases, which start both modules of the seam:

```
agentic mutate src/daemon/daemon-release-close.ts --cwd <root>/apps/desktop --timeout 600 --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t 'milestone and the body' --bail 1" --out <scratch>/mutants-close-seam --replace '      if (this.uses.numbers !== null) await this.uses.numbers.rename(release.id, cli);' '' --replace '      if (this.uses.numbers !== null) await this.uses.numbers.rename(release.id, cli);' '      if (this.uses.numbers !== null) void this.uses.numbers.rename(release.id, cli);' --replace 'pullRequestBody(release, pulls.repository ?? "", own, numberParagraph(release))' 'pullRequestBody(release, pulls.repository ?? "", own)'
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (16.4s)
```

The second mutant survived, since no case read whether a later read starts while the rename's calls run. `2cd94ff9f` added to the case "holds the read of the close while the rename runs" a wait that measures time on purpose, five of the close's intervals, after which the case reads that no read listed the pull requests into the branch again. The run below, at `2cd94ff9f`, broke the same call again under that case, and the line is the verdict the call printed for its one mutant:

```
agentic mutate src/daemon/daemon-release-close.ts --cwd <root>/apps/desktop --timeout 600 --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts -t 'milestone and the body' --bail 1" --out <scratch>/mutants-close-seam-2 --replace '      if (this.uses.numbers !== null) await this.uses.numbers.rename(release.id, cli);' '      if (this.uses.numbers !== null) void this.uses.numbers.rename(release.id, cli);'
red: the cases failed against the mutation (exit 1) (10.9s)
```

The case failed at its read of the count of those lists, `expected 7 to be 2`.

**The runs of the phase boundary.** `<scratch>` is the crafter's scratch directory outside the repository. Each command below ran in `apps/desktop` at `2cd94ff9f`, but for the documents' check, which ran at the repository's top.

- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/tests-reading.mjs <the phase's changed paths>`, run from the repository's top over the 14 paths `git diff --name-only 85bd752e6 2cd94ff9f` printed, printed 261 test files, the five test files the phase changed among them. Of these, 71 open with `// layer: app` and 190 do not, and `<scratch>/set-unit.txt` lists the 190.
- `node scripts/test-in-electron.mjs $(cat <scratch>/set-unit.txt)` printed `Test Files  190 passed (190)` and exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  59 passed | 12 skipped (71)` and exited 0. It skipped these 12 files whole: `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/role-session-proposal-dialog.test.ts`, `test/role-session-merge.test.ts`, `test/role-session-proposal.test.ts`, `test/role-session-release-number.test.ts`, `test/role-session-settle.test.ts`, `test/role-session.test.ts` and `test/screenshots.test.ts`.
- The files of the layers `process` and `daemon` the phase changed, slowed: `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-number.test.ts test/milestones.test.ts` printed `Test Files  2 passed (2)` and exited 0. The phase changes no file of the layer `app`.
- `node scripts/documents-check.mjs` printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0. This is the reading of D1, with the cases its new check line names, which ran in the set above.
- `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/test/role-bundle-texts.test.ts` alone, which phase 1 grew. This phase grew no file past its guide.
- The rename of a milestone on GitHub itself, and the body of the release's pull request there, leave the machine, so they stand as a row of `gaps.md` for Q2.
- The `Fast checks` key: `agentory/config.json` declares none, so nothing ran for it.
