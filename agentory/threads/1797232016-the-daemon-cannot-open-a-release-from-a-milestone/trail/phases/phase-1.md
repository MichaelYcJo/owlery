# Phase 1: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

## What this phase found

### What phase 2 imports

`frame/plan.md` *Alternatives considered* row 14 leaves these names to the build. Each is exported at `e1ca77111`.

- `apps/desktop/src/shared/protocol-release.ts`: the types `Release`, `ListedRelease` (a release with its repository's folder as `repo`), `ReleaseState`, `OpeningStep`, `OpeningStop`, `Answer`, `ReleaseAnswers`, `ReleaseMilestone` and `Milestone`; the constants `RELEASE_STATES` and `OPENING_STEPS`, the steps in the order they run; the message types `ListMilestones`, `Milestones`, `ListMilestoneIssues`, `MilestoneIssues`, `PlanRelease`, `ReleasePlan`, `OpenRelease`, `ContinueRelease` and `ReleaseOpened`; and the functions `isReleaseVersion`, `releaseBranch` and `releaseMilestoneTitle`.
- `apps/desktop/src/daemon/releases.ts`: the class `ReleaseStore(runDir, now)` with `releases()`, `release(id)`, `add(fields: NewRelease)`, `set(id, change: ReleaseChange)`, `stepping(id, step | null)` and `setAside()`; the types `NewRelease` and `ReleaseChange`; `releaseOf`, the reader of one entry; `releasesSetAsideNotice`, the sentence for the window; and the constants `RELEASES_FILE` and `DAEMON_ENDED`.
- `apps/desktop/src/daemon/release-opening.ts`: `inputRefusal(input, personMerges, defaultBranch)`, `standingRefusal(version, { tagStands, milestoneClosed, heldOpen })`, `mergeOffered(version, personMerges, defaultBranch)`, `answersOf(input, at)`, `openingParagraph(release)`, `describedWith(text, release)`, `paragraphLead(version)`, `issuesToMove(picked, inMilestone)`, `releaseTag(version)`, and the type `OpeningInput`.
- `apps/desktop/src/daemon/milestones.ts`: `listMilestones(cli)`, `milestoneTitled(cli, title)`, `listMilestoneIssues(cli, milestone)`, `makeMilestone(cli, title, description)`, `describeMilestone(cli, milestone, description)` and `setIssueMilestone(cli, issue, title)`, each taking the `GitHubCli` of `apps/desktop/src/daemon/github.ts`; the readers `milestoneOf` and `milestonesOf`; the type `ReadMilestone`, a `Milestone` with its `state`; and the constants `MILESTONES_PAGE` and `MILESTONES_ENDPOINT`.

### Decisions phase 2 builds on

- **The store states the step under way in its file, so a daemon that ended during a step is read stopped at that step.** `frame/design.md` A11 asks for this, and H1 holds no field for the step under way. `stepping(id, step)` marks the step. While a step is marked, the file states the release stopped at it with `DAEMON_ENDED`, and the store lists the release as it runs. `set` with a stop, or with the state `open`, clears the mark. A release the file holds as `opening` with no stop is read stopped at `fetch` with `DAEMON_ENDED`: the daemon ended before its first step was marked. Phase 2 marks each step before it runs, and either sets what the step changed and marks the next step, or sets the stop. Grounds: H1 holds no such field, and a field added to it would be a departure; judged against `frame/design.md` H1 and A11.
- **A file with an entry that is not of H1's form is kept aside whole.** `frame/design.md` A14 sets aside a file "not of H1's form", and a list with such an entry is not of that form. An entry whose `state` this build does not give is read, listed as it stands, and changed by nothing: `set` and `stepping` answer `false` for it. A field this build does not know is written back as it stood, inside a field it knows too, such as a later build's field of `milestone`. Judged against A14. The other stores of the run folder differ: `apps/desktop/src/daemon/pane-records.ts` keeps an entry it cannot read and lists it nowhere.
- **A write that fails keeps the releases in memory and logs once.** This follows `apps/desktop/src/daemon/pane-records.ts` and not `apps/desktop/src/daemon/repositories.ts`, which throws. So a step's result that was not written stays in the daemon's memory, and phase 2 sees no throw from `set`. `set` throws only where a change leaves a release that `releaseOf` does not read. Judged against H1, which says nothing of a failed write.
- **The H3 messages are types only.** They are not in `ClientMessage` or `ServerMessage` of `apps/desktop/src/shared/protocol.ts`, and `ready` and `inbox` carry no `releases` yet. `apps/desktop/src/daemon/daemon-handlers.ts#Handlers` requires a handler for each kind a client sends, so a kind added without its handler fails the typecheck. Phase 2 adds each message to the unions together with its handler. Judged against `frame/plan.md` *Phases* row 1, "the types of H3", and row 2, which delivers H3.
- **`ReleaseOpened.release` is the release's id.** H3 does not say whether `release` carries the release or its id. The id was taken because `continueRelease` names the release by its id, and the lists sent before the answer carry the release as it stands. Readers: phase 2 and phase 4.
- **`ReleasePlan.remote` and `ReleasePlan.defaultBranch` may be null.** A4 offers no merge where the default branch is not known, so the plan has to be able to say that. Whether a plan with no remote is answered as a plan or as an `error` is phase 2's choice. Readers: phase 2 and phase 4.
- **`Release.state` is typed `string`.** A state a later build gave has to read and list (A14). `RELEASE_STATES` holds the two states this build gives.
- **`listMilestoneIssues` lists a milestone's open issues, `ISSUES_LISTED` at most, which is what the dialog needs (A2).** It does not tell the opening which picked issues the milestone already holds. Phase 2 chooses that read, and `issuesToMove(picked, inMilestone)` takes the numbers it gives.
- **`milestoneTitled` reads every milestone, open and closed, one page of `MILESTONES_PAGE` per call, until one bears the title or a page is not full.** It makes each page call itself and uses no flag of `gh api` beyond the ones `frame/design.md` G6 read. GitHub refuses a second milestone with a title a repository already uses, so at most one is found. Phase 2 takes an open one (A7) and refuses on a closed one (A8, `standingRefusal`).
- **The milestone calls go through `apps/desktop/src/daemon/github-search.ts#callGh`.** A failure is therefore that `gh` is not logged in, or `gh`'s first line, and never the sentence of `apps/desktop/src/daemon/issues.ts` about a repository with no remote. A8 has phase 2 refuse a repository with no remote before any call. The calls end at the signal in `cli.ended`, and phase 2 gives that signal so the daemon's close ends them (A12).
- **The milestone's paragraph is added only once, whatever day a later continue names.** The day is that of `openedAt` on the machine's clock (`apps/desktop/src/daemon/chain/routing.ts#dayOf`), and it stands in the paragraph's second sentence. `describedWith` finds the paragraph by its first sentence, `paragraphLead(version)`, which names no day. A made milestone's text is the person's `order`, and an empty text takes the paragraph alone.
- **GitHub's secondary rate limit, `frame/design.md` G15, was read on 2026-12-15** on the page *Rate limits for the REST API* (`https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api`). The page gives no more than 80 content-generating requests a minute and 500 an hour, counts the web interface's actions too, and answers a request past the limit with `403` or `429`, with a `retry-after` header where one is given. These are the figures G15 gave from memory. This phase writes no sentence that names a figure.

### Refusals beyond `frame/design.md` A8

`frame/plan.md` *Alternatives considered* row 16 names `trail/phases/phase-2.md` as the place for these. This phase built `inputRefusal`, so they are recorded here, and phase 2 adds its own. Reader: the round's proofer.

- No version typed: "Type the version of the release".
- A version that ends in `.lock`. git refuses `.lock` at the end of a branch's or a tag's name, and H1's form of the version lets it through. `isReleaseVersion` refuses it. The store's `releaseOf` reads any text as the version, so the refusal holds only where phase 2 calls `inputRefusal` before `add`.
- An order that is no text.
- A route that `apps/desktop/src/shared/protocol-route.ts#isRouteChoice` does not read, and the direct route, which makes no records and which a hand-over of issues does not take (`createWorkItem` in `apps/desktop/src/shared/protocol.ts`).
- Words of the two answers that are no text.

### A gap of the frame filled

- **H1's form lets a version git cannot name.** The frame neither decides nor leaves the `.lock` case. Phase 2's push breaks on it, so it is a gap. It was filled with the refusal above. Reader: the round's proofer, and the framer where the orchestrator sends it.

### Places outside `docs/` rewritten

`frame/plan.md` *Alternatives considered* row 15. These places state what the daemon calls `gh` for, or that it writes nothing to an issue. The list was made by `grep -rn -i` over `apps/desktop/src`, `apps/desktop/test`, `apps/desktop/role-bundle`, `apps/desktop/scripts` and `scripts` for `to an issue`, `` gh` for ``, `` calls `gh` ``, `gh issue edit` and `milestone`, at `0319eeb34`. It is a sample of those wordings.

- `apps/desktop/src/daemon/issues.ts`, the opening comment: *Scope* item 11. It also cited `docs/product.md` "What we promise", where that sentence does not stand. It now names `milestones.ts#setIssueMilestone` as the one write to an issue.
- `apps/desktop/src/daemon/github.ts`, the opening comment's list of what `gh` is called for, the doc of `GitHubCli.ended`, and the doc of `runProcess`. The first edit adds three lines, so the file stands at 805 lines, past the guide of 800 (G9). The edit replaces line 15 with lines 15 to 18. #811's branch, read with `git diff origin/release/v0.8.0...origin/feat/811-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft -- apps/desktop/src/daemon/github.ts`, replaces line 13 of the same comment, so line 14 stands unchanged between the two edits. Whether the merge of the base takes both without a conflict is the orchestrator's to see at that merge.
- `apps/desktop/src/daemon/github-search.ts`, the opening comment: `callGh` now runs the calls of `milestones.ts` too.

The comments that say the merge is granted "in the form or in the view" are phase 4's (*Scope* item 11), and this phase left them as they stand.

### `apps/desktop/src/daemon/daemon.ts`

This phase adds no line to it and wires nothing. The store is not constructed in the daemon until phase 2 does it.

### Each new unit shown able to fail

Every unit of this phase is new, so each is shown red by `agentic mutate` in `apps/desktop`. `<root>` is the repository's top.

The names a version gives, at `922e8e655`:

```
agentic mutate src/shared/protocol-release.ts --replace '/^[0-9][A-Za-z0-9.-]*$/u' '/^[0-9A-Za-z][A-Za-z0-9.-]*$/u' --replace '!text.includes("..") && ' '' --replace ' && !/[.-]$/u.test(text)' '' --replace ' && !text.endsWith(".lock")' '' --replace 'return `release/v${version}`;' 'return `release/${version}`;' --replace 'return `release: ${version}`;' 'return `release ${version}`;' --tests "node scripts/test-in-electron.mjs test/release-opening.test.ts"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (6.8s)
```

The decisions of an opening, at `922e8e655`, one break for each refusal, the merge offer, the three standing refusals, the answers, the paragraph's lead, day, cut and route words, the description's once, blank line and empty text, and the issues to move:

```
agentic mutate src/daemon/release-opening.ts --replace 'return `v${version}`;' 'return `${version}`;' --replace 'mergesInto(releaseBranch(version), false,' 'mergesInto(releaseBranch(version), true,' --replace 'version === "") return "Type the version' 'version === "-") return "Type the version' --replace 'issues.length === 0) return "Pick' 'issues.length === -1) return "Pick' --replace 'issues.find((number) => !isIssueNumber(number))' 'issues.find((number) => typeof number !== "number")' --replace 'issues.indexOf(number) !== at' 'issues.indexOf(number) === -1' --replace '!isIssueNumber(versionMove) || !issues.includes(versionMove)' '!isIssueNumber(versionMove)' --replace 'typeof order !== "string") return' 'typeof order === "symbol") return' --replace 'if (!isRouteChoice(route)) return' 'if (false) return' --replace 'if (route.route === "direct") return' 'if (route.route === "none") return' --replace 'route.destination === "merge" && !mergeOffered' 'route.destination === "stop" && !mergeOffered' --replace 'return defaultBranch === null' 'return defaultBranch !== null' --replace 'releaseMerge !== "person" && releaseMerge !== "owlery"' 'releaseMerge === undefined' --replace 'typeof said.releaseMerge !== "string") return' 'false) return' --replace 'if (standing.heldOpen) return' 'if (false) return' --replace 'if (standing.tagStands) return' 'if (false) return' --replace 'if (standing.milestoneClosed) return' 'if (false) return' --replace 'input.route.destination === "merge" ? "owlery" : "person"' '"owlery"' --replace 'if (text.includes(paragraphLead(release.version))) return text;' '' --replace 'kept === "" ? openingParagraph(release) :' 'false ? openingParagraph(release) :' --replace 'const kept = text.trimEnd();' 'const kept = text;' --replace 'release.cutFrom === null ?' 'false ?' --replace 'destination === "merge" ? `Merge into' 'destination === "stop" ? `Merge into' --replace '!standing.has(number)' 'true' --replace '`On ${dayOf(release.openedAt)} ${cut}.`' '`On ${cut}.`' --replace 'return end === null ? named : `${named}, ${end}`;' 'return named;' --tests "node scripts/test-in-electron.mjs test/release-opening.test.ts"
agentic mutate: 26 mutants, 26 red, 0 SURVIVED, 0 with no verdict (27.2s)
```

The store, at `922e8e655`. Three mutants survived this run: the guard `issues.length === 0` of `releaseOf`, whose case the guard that `versionMove` stands among the issues already holds; and the copies of `issues` and of `release(id)`, which no case read because a case shared one array with its constants:

```
agentic mutate src/daemon/releases.ts --replace 'Number.isSafeInteger(value) && value >= 1;' 'Number.isSafeInteger(value) && value >= 0;' --replace '(value.by === "person" || value.by === "owlery")' 'true' --replace 'typeof value.made === "boolean"' 'true' --replace 'OPENING_STEPS.some((step) => step === value.step)' 'true' --replace '!isWhole(versionMove) || !issues.includes(versionMove)) return null;' '!isWhole(versionMove)) return null;' --replace 'issues.length === 0 || ' '' --replace '!isRouteChoice(answers.route) || ' '' --replace '|| typeof state !== "string" ||' '||' --replace 'issues: [...(issues as number[])],' 'issues: issues as number[],' --replace 'isRecord(value) && isWhole(value.nextReleaseId) && Array.isArray' 'isRecord(value) && Array.isArray' --replace 'read.some(({ release }) => release === null)' 'false' --replace 'held.state === "opening" && held.stopped === null' 'false' --replace 'this.nextId = Math.max(top.nextReleaseId as number,' 'this.nextId = Math.max(1,' --replace 'keptAs = path;' '' --replace 'this.top = top;' '' --replace 'this.entries.map(({ release }) => copyOf(release))' 'this.entries.map(({ release }) => release)' --replace 'return found === undefined ? undefined : copyOf(found.release);' 'return found === undefined ? undefined : found.release;' --replace 'if (held === null) throw' 'if (held === undefined) throw' --replace 'this.nextId += 1;' '' --replace 'return copyOf(held);' 'return held;' --replace '(entry.release.state === "opening" || entry.release.state === "open")' 'true' --replace 'if (release === null) throw new Error(`the change' 'if (release === undefined) throw new Error(`the change' --replace '|| change.state === "open") entry.under = null;' ') entry.under = null;' --replace '(change.stopped !== undefined && change.stopped !== null) || ' '' --replace 'entry.under = step;' '' --replace '(under === null ? raw : { ...raw, stopped: { step: under, says: DAEMON_ENDED } })' 'raw' --replace 'if (!this.unwritten) console.error' 'console.error' --replace 'const raw = { ...entry.raw, ...change };' 'const raw = { ...entry.release, ...change };' --tests "node scripts/test-in-electron.mjs test/releases.test.ts"
agentic mutate: 28 mutants, 25 red, 3 SURVIVED, 0 with no verdict (30.2s)
```

`4c6f747de` removed the guard that was already held, and gave the case of copies a copy of its own input and a read of `release(id)`. The two remaining survivors, run again at `4c6f747de`:

```
agentic mutate src/daemon/releases.ts --replace 'issues: [...(issues as number[])],' 'issues: issues as number[],' --replace 'return found === undefined ? undefined : copyOf(found.release);' 'return found === undefined ? undefined : found.release;' --tests "node scripts/test-in-electron.mjs test/releases.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
```

The store's guard that writes nothing over a file it could not move aside survived at `4c6f747de`. The folder that refused the move refused the write too, so the folder's permissions alone held the case (contract rule 13). `e1ca77111` has the case assert that the store tried no write, which the log would name. Run at `e1ca77111`:

```
agentic mutate src/daemon/releases.ts --replace '    } catch {
      this.file = undefined;
    }' '    } catch {}' --tests "node scripts/test-in-electron.mjs test/releases.test.ts"
red: the cases failed against the mutation (exit 1) (2.2s)
```

The reach to milestones, at `4c6f747de`. Mutant 12 reads page 1 at every call, and it went red only at the case's limit, after 61.7 s, as a loop with no end:

```
agentic mutate src/daemon/milestones.ts --replace 'description: typeof description === "string" ? description : ""' 'description: description as string' --replace '|| (state !== "open" && state !== "closed")) return null;' ') return null;' --replace 'typeof openIssues !== "number" ||' '' --replace 'if (!Array.isArray(value)) throw new Error("gh api printed no list' 'if (false) throw new Error("gh api printed no list' --replace 'if (milestone === null) throw new Error("gh api printed a milestone' 'if (false) throw new Error("gh api printed a milestone' --replace 'if (milestone === null) throw new Error("gh api printed no milestone' 'if (false) throw new Error("gh api printed no milestone' --replace '?state=${state}&per_page' '?state=open&per_page' --replace '&page=${String(at)}`;' '`;' --replace 'cut: read.length >= MILESTONES_PAGE' 'cut: false' --replace 'if (found !== undefined) return found;' '' --replace 'if (read.length < MILESTONES_PAGE) return null;' 'return null;' --replace 'const read = await page(cli, "all", at);' 'const read = await page(cli, "all", 1);' --replace '"--milestone", String(milestone), "--state", "open",' '"--milestone", String(milestone),' --replace 'return { issues, cut: issues.length >= ISSUES_LISTED };' 'return { issues, cut: false };' --replace '"-X", "POST", ' '' --replace '`title=${title}`, "-f", ' '' --replace '"-X", "PATCH", ' '' --replace '"--milestone", title]' '"--add-label", title]' --replace 'ask("make the release'"'"'s milestone", "continue the release")' 'ask("make the milestone", "continue the release")' --tests "node scripts/test-in-electron.mjs test/milestones.test.ts"
agentic mutate: 19 mutants, 19 red, 0 SURVIVED, 0 with no verdict (89.6s)
```

### The runs of the phase boundary

Run at `e1ca77111` in `apps/desktop`. `<files>` is the 200 test files `node apps/desktop/scripts/tests-reading.mjs` printed, at the repository's top, for the paths `git diff --name-only 0319eeb34 HEAD` gives. Those paths are the three new modules and the three new test files, `apps/desktop/src/shared/protocol-release.ts`, and the comments changed in `github.ts`, `github-search.ts` and `issues.ts`. The files include `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts`, which read the tree.

The typecheck exited 0:

```
pnpm run typecheck
> tsc --noEmit
```

The set exited 1, and vitest's summary read:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
 Test Files  1 failed | 192 passed | 7 skipped (200)
```

The skipped files are those that start only under a variable of their own (`test/screenshots.test.ts`, `test/memory.test.ts`, `test/editor-typed.test.ts` among them). The one failing case is `test/korean-input.test.ts` > "stays in the background: no Dock icon, and no focus of the system's". Its line 94 expects `lsappinfo info -only ApplicationType` to print `"ApplicationType"="UIElement"`, and on this machine the command printed a block that opens `[ NULL ]  ASN:0x0-0xae0ae:` and holds `type="UIElement"`. The machine runs macOS 27.3 (`sw_vers`). The file failed the same case alone at HEAD, and at `0319eeb34`, the commit before this phase, through a scratch index as contract rule 22 states:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts
      Tests  1 failed | 17 passed | 1 skipped (19)
```

The failing line reads what the system prints of the app's process type, and the case fails the same way at the commit before this phase, so the failure is the base's on this machine and this phase did not chase it. Before that base run, `git status --porcelain` printed the two record files of this phase as untracked, where contract rule 22 asks for a commit first. Neither commit holds those two paths, so neither restore wrote them, and the status check after the run printed the same two files.

The one test file this phase added in the layer `process` ran once more slowed, exit 0:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/milestones.test.ts
      Tests  9 passed (9)
```

`node apps/desktop/scripts/case-candidates.mjs --new 0319eeb34`, run at the repository's top, printed nothing for the cases this phase added.
