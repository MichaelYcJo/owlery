# Phase 1: 1797778107-the-daemon-opens-a-release-on-the-integration-branch

## What this phase found

**The frame holds for this phase.** `frame/plan.md` *Judgments of the run* holds no correction row: none of its rows opens with `Which frame statement this corrects:`. Each coordinate the phase's row and `frame/design.md` *Scope* items 1 to 3 name stood at `bb37e3c46` as G2, G4, G5 and G8 state them. The phase built H3 and H4, the two operations of *Rule changes* it names in both editions, and the two rows of `## Removes` on a test pin: the case of `apps/desktop/test/daemon-releases.test.ts` that held a release by its base branch alone is gone, and its fact stands in `apps/desktop/test/release-members.test.ts` and the M4 case.

**A gap of the frame, filled: the `check:` line of the opening's paragraph.** The operation on the sentence that opens "The work items of a release" changes a rule, and `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* has a rule end with a `check:` line that names its case. The frame names no change of that line. The build added `apps/desktop/test/release-members.test.ts` to the `check:` line under that paragraph in `docs/architecture.md` and in `docs/architecture.ko.md`. The close's paragraph already names `apps/desktop/test/release-close-github.test.ts` and `apps/desktop/test/daemon-release-close.test.ts`, which hold its new sentences. The round reads this.

**A choice taken from the `left to the build` row on further places that state the rule of the base branch alone.** The search was `git grep -n -I -E "work items? of (a|the) release|release's work items|whose base branch|base branch, (read )?without a remote|the newest merged|merged one with the highest|pull requests merged into the release" -- apps scripts .github ':(exclude)agentory/threads'`, which is a sample of the spellings. Of what it printed, the build rewrote the docstring of `Release` and of `ofRelease` in `apps/desktop/src/shared/protocol-release.ts`, the docstrings of `CloseFacts` and of `pullRequestBody` in `apps/desktop/src/daemon/release-close.ts`, the docstrings of `workItemsOf` and `releaseOf` in `apps/desktop/src/daemon/daemon-releases.ts`, the docstrings of `workItemsOf` and `openClose` in `apps/desktop/src/daemon/daemon-release-close.ts`, the citation of `releasePullRequestOf` in `apps/desktop/src/daemon/release-settle-github.ts`, and the title of the case of `ofRelease` in `apps/desktop/test/release-opening.test.ts`, which now reads that the base names the branch and points to the membership's cases. It kept the rest: the settle's files (`daemon-release-settle.ts`, `release-settle.ts`, `settle.ts`) read the work items the close hands them and restate no rule of membership (G9); `chain/prompts.ts`, `stages-before-build.ts`, `prerequisite-hold.ts` and their cases speak of work items beside a work item on its base, which reads no release (G4); and `menus.ts`, `view/release.ts` and `settings.ts` are the opening's words, which phases 2 and 3 change. The proofer reads this.

**A decision: `ofRelease` keeps its name and its place, and states one condition of the rule.** `apps/desktop/src/daemon/prerequisite-hold.ts` compares two bases through it and reads no release, which G4 of `frame/design.md` says holds as it stands. A rename would change that file for no reader. The rule of H3 stands in `apps/desktop/src/daemon/release-members.ts`, as *Scope* item 1 places it. Judged against `frame/design.md` G4 and *Scope* item 1.

**A decision: `ReleasesSubject.releaseOf` takes the work item, not its base branch.** The frame stage's prompt reads the release of a work item through it (`apps/desktop/src/daemon/daemon-chain-run.ts`), and H3 needs the time the work item was made, so `runFrame` hands it the stored work item. Judged against `frame/design.md` H3 and scenario M4.

**A decision: a merge commit the clone does not hold fails the read of the body's list as it fails the read of the release's pull request.** Scenario C4 says the close opens nothing, takes nothing and tags nothing where the clone does not hold a merge commit after the fetch, and it names no exception for the list. So `unreleasedOf` throws git's sentence there, the release keeps the sentence of a read that failed, and the next read tries again. Judged against `frame/design.md` C4 and H4.

**A decision: the close fetches the default branch once in each read of an open release that owes its close, before it looks for the release's pull request.** H4 reads the default branch's tip "as a fetch at that read gives the tip", and the merge commit of an earlier release's pull request stands on the default branch, so the clone holds it after that fetch. `tagRelease` fetches the default branch the same way. Judged against `frame/design.md` H4 and C4.

**A decision: each read of git is one call.** Whether a merge commit holds the release branch's tip is `git rev-list --max-count=1 <tip> ^<merge commit>`, which prints nothing where it holds it. The body's list is one `git rev-list ^<default branch's tip> <each named merge commit>`, whose output holds a named merge commit exactly where that tip does not reach it. A branch with many merged pull requests then costs the close one call of git for its body, and a commit the clone does not hold ends the call with exit code 128, which is C4's failed read. Judged against `frame/design.md` H4 and C4.

**A decision: a line of GitHub's list with no `merge_commit_sha` reads as GitHub naming no merge commit.** Scenario C5 lists such a pull request. The listing's lines of the cases that stood before this phase carry no such key, so those cases read every pull request as listed, as C6 holds for a branch cut for one release. A value of the key that is no commit's id refuses the line, as every other field does. Judged against `frame/design.md` C5 and C6.

**What the next phase needs.** `apps/desktop/src/daemon/release-members.ts#releaseOfWorkItem` and `ReleasesSubject.releaseOf(repositoryId, item)` are what phase 2's opening on a shared branch stands on. The opening still names the branch `release/v<version>` through `protocol-release.ts#releaseBranch`, which phase 2 replaces. `apps/desktop/test/daemon-releases.test.ts#releasing` now takes the releases a case keeps before its daemon starts, as its second argument.

**Each new case was seen red.** The cases of the daemon's close that hold code which stood before the phase, run in `apps/desktop`:

```
agentic red --from bb37e3c46 --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t 'earlier release closed from'" src/daemon/daemon-release-close.ts src/daemon/release-close-github.ts src/daemon/release-close.ts
agentic red: red (exit 1 with the paths as bb37e3c46 holds them, exit 0 at HEAD 6ce131e21; 0 of 3 paths did not stand at bb37e3c46, and 0 files of HEAD's were taken out; 75.8s)
```

The case of the hand-over and the frame stage's prompt (M4), seen red in `apps/desktop`; a first run with the default bound of 300 s timed out while it waited for the machine's slots, so this run waits with no bound:

```
agentic red --timeout 0 --from bb37e3c46 --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t M4" src/daemon/daemon-releases.ts src/daemon/daemon-chain-run.ts
agentic red: red (exit 1 with the paths as bb37e3c46 holds them, exit 0 at HEAD 6ce131e21; 0 of 2 paths did not stand at bb37e3c46, and 0 files of HEAD's were taken out; 50.7s)
```

The mutation claim for `apps/desktop/src/daemon/release-members.ts`, run in `apps/desktop`: the bound at the work item's creation made `>=`, the tie of ids reversed, the order of openings reversed, the repository's condition taken out, the base's condition taken out, the membership's comparison of ids negated, and the pick of the latest opening taken out; `<scratch>` is this phase's scratch directory:

```
agentic mutate src/daemon/release-members.ts --tests "node scripts/test-in-electron.mjs test/release-members.test.ts --bail=1" --out <scratch>/mutants-members --timeout 0 --replace "release.openedAt > item.createdAt" "release.openedAt >= item.createdAt" --replace "one.id > other.id" "one.id < other.id" --replace "return one.openedAt > other.openedAt ||" "return one.openedAt < other.openedAt ||" --replace "release.repositoryId !== repositoryId || " "" --replace "!ofRelease(item.baseBranch, release.branch)" "false" --replace "?.id === release.id" "?.id !== release.id" --replace "if (found === null || openedAfter(release, found)) found = release;" "if (found === null) found = release;"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (19.4s)
```

The mutation claim for `apps/desktop/src/daemon/release-close-github.ts`, run in `apps/desktop`: `holdsCommit`'s answer negated, the find's check of the tip taken out, the open pull request's precedence taken out, the listing's arm for a merge GitHub names no commit for changed, the default branch's exclusion taken out of the list, the merge commit read as none, the check of a merge commit's form taken out of both readers, the merged pull requests' order reversed, and a missing `mergeCommit` read as a refusal:

```
agentic mutate src/daemon/release-close-github.ts --tests "node scripts/test-in-electron.mjs test/release-close-github.test.ts --bail=1" --out <scratch>/mutants-github --timeout 0 --replace '.trim() === "";' '.trim() !== "";' --replace "mergeCommit !== null && (await holdsCommit(git, mergeCommit, given.tip))" "mergeCommit !== null" --replace "if (open !== null) return open;" "" --replace "mergeCommit === null || outside.has(mergeCommit)" 'outside.has(mergeCommit ?? "")' --replace '["rev-list", `^${base}`, ...named, "--"]' '["rev-list", ...named, "--"]' --replace 'mergeCommit: typeof sha === "string" ? sha : null' "mergeCommit: null" --replace '(typeof sha !== "string" || !isCommitId(sha))' 'typeof sha !== "string"' --replace ".sort((a, b) => b.number - a.number);" ".sort((a, b) => a.number - b.number);" --replace "&& isCommitId(mergeCommit.oid) ?" "?" --replace "mergeCommit === undefined || mergeCommit === null) return null;" "mergeCommit === undefined || mergeCommit === null) return undefined;"
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (834.1s)
```

Mutant 4 survived because it means what the code means: git's output ends with a new line, so the set of commits it read holds the empty text, and `outside.has(mergeCommit ?? "")` is true for a merge GitHub names no commit for, as `mergeCommit === null` is. The arm itself is held: the mutant that drops it went red, and the line below is the verdict the call printed for it before the cases' output.

```
agentic mutate src/daemon/release-close-github.ts --tests "node scripts/test-in-electron.mjs test/release-close-github.test.ts --bail=1" --out <scratch>/mutants-github-2 --timeout 0 --replace "mergeCommit === null || outside.has(mergeCommit)" "mergeCommit !== null && outside.has(mergeCommit)"
red: the cases failed against the mutation (exit 1) (7.1s)
```

**Each seam the change touches was broken, and a case failed on each.** The seams are the calls that wire the membership module and the close's reads into their readers: `apps/desktop/src/daemon/daemon-release-close.ts#workItemsOf` (its call of `membersOf`, made a filter by repository alone), `apps/desktop/src/daemon/daemon-release-close.ts#openClose` (its call of `unreleasedOf`, and the tip it hands `findReleasePullRequest`), `apps/desktop/src/daemon/daemon-releases.ts#releaseOf` and `apps/desktop/src/daemon/daemon-releases.ts#workItemsOf` (their calls of `releaseOfWorkItem` and `membersOf`), and `apps/desktop/src/daemon/daemon-chain-run.ts#runFrame` (the work item it hands `releaseOf`). The cases that failed are, in `apps/desktop/test/daemon-release-close.test.ts`, "counts no work item of the earlier release" for the first break and "takes no merged pull request of the earlier release" for the second and the third, and, in `apps/desktop/test/daemon-releases.test.ts`, "hands over an issue a work item of an earlier release" for the other three.

```
agentic mutate src/daemon/daemon-release-close.ts --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts -t 'earlier release closed from' --bail=1" --out <scratch>/seams-close --timeout 0 --replace "return membersOf(release, this.uses.releases.releases(), this.uses.store.workItems());" "return this.uses.store.workItems().filter(({ repository }) => repository.id === release.repositoryId);" --replace "const own = await unreleasedOf(git, base, pulls.merged);" "const own = pulls.merged;" --replace "{ branch: release.branch, base: release.defaultBranch, tip });" "{ branch: release.branch, base: release.defaultBranch, tip: base });"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1082.6s)
```

```
agentic mutate src/daemon/daemon-releases.ts --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t 'frame stage' --bail=1" --out <scratch>/seams-releases --timeout 0 --replace "return releaseOfWorkItem(this.releases.releases(), repositoryId, item);" "return this.releases.releases().find((release) => release.repositoryId === repositoryId) ?? null;" --replace "for (const { item } of membersOf(release, this.releases.releases(), this.uses.store.workItems())) {" "for (const { item } of this.uses.store.workItems().filter(({ repository }) => repository.id === release.repositoryId)) {"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (590.0s)
```

The line below is the verdict the call printed for its one mutant before the cases' output.

```
agentic mutate src/daemon/daemon-chain-run.ts --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t 'frame stage' --bail=1" --out <scratch>/seams-chain --timeout 0 --replace "this.releases.releaseOf(repository.id, item))" "this.releases.releaseOf(repository.id, { ...item, createdAt: Number.MAX_SAFE_INTEGER }))"
red: the cases failed against the mutation (exit 1) (203.4s)
```

**The suite commands of the phase boundary, each run in `apps/desktop` at `6ce131e21`.** `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only bb37e3c46 6ce131e21` printed gave 242 test files, 67 of them of the layer `app`; the case of the bound on a file's size and the case of the citations are among them. `<files>` below is the other 175, and each block's second line is the run's count of files.

```
node scripts/test-in-electron.mjs <files>
 Test Files  175 passed (175)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/release-close-github.test.ts test/daemon-release-close.test.ts test/daemon-releases.test.ts
 Test Files  3 passed (3)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  59 passed | 8 skipped (67)
```

`pnpm run typecheck` exited 0, and `node scripts/documents-check.mjs`, run at the repository's top, printed `The documents' leg passed: 8 documents, each with its Korean twin.`

**Built-app files that belong to a suite the *Verified by* cell does not name.** The built-app run skipped eight files whole, each of which runs only under its own script of `apps/desktop/package.json`: `test/role-session.test.ts` (`role:run` and its variants), `test/role-session-proposal.test.ts` (`role:run:proposal`), `test/screenshots.test.ts` (`screenshots`), `test/pane-session.test.ts` (`pane:run`), `test/editor-typed.test.ts` (`editors:typed`), `test/editor-measurement.test.ts` (`measure:editors`), `test/launch.test.ts` (`measure:launch`) and `test/memory.test.ts` (`measure:memory`). The phase ran none of those scripts: they start real sessions of a model or take measurements, the screenshot run is phase 3's, and the listing names these files because every built-app file reads the app's bundle. `gaps.md` holds the row.
