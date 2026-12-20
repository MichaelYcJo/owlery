# Phase 2: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

## What this phase found

**The frame holds for this phase.** Each coordinate phase 2 builds on was read at the commit the build started from, `78fd78180`. `apps/desktop/src/daemon/daemon-releases.ts` holds the turn of presses (`inTurn`), the close that ends their `gh` and git, and the read of a release's work items from the worktrees (`workItemsOf`), as A8 states. `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.handOverFrom` makes every work item or none (G7). `apps/desktop/src/daemon/releases.ts#releaseOf` reads a release whose `issues` holds any whole numbers that include `versionMove` (G9). The follow's `readNow` of phase 1 stands in `apps/desktop/src/daemon/daemon-release-milestones.ts`. `apps/desktop/src/daemon/milestones.ts` held no read of one milestone by its number, so the build adds one (`readMilestone`) for the description H5 starts from. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A21, the calls of `gh` the press makes before its hand-over, for phase 3's builder.** `frame/plan.md` *Alternatives considered* A21 leaves them to the build and names phase 3's builder as their reader. In the press's order of issues, and each in the repository's main checkout:

1. `gh issue view <n> --json milestone` for each issue, which `apps/desktop/src/daemon/milestones.ts#issueMilestone` reads. The press stops at the first issue whose milestone is not the release's, with T2's sentence, and reads no further issue.
2. `gh api repos/{owner}/{repo}/milestones/<number>`, with no `-X`, which `milestones.ts#readMilestone` reads for the description.
3. `gh api repos/{owner}/{repo}/milestones/<number> -X PATCH -f description=<text>`, which `milestones.ts#describeMilestone` makes, and only where the description lacks the line of an issue of the press (T4).

The hand-over then reads each issue with `gh issue view <n> --json number,title,url,state,labels,assignees,updatedAt,body,author,createdAt,comments`, as every hand-over does. The stand-in `apps/desktop/test/release-gh.ts` answers the first from whether `in-<n>` stands in its folder. It answers the second, its key `read`, as milestone 33 with the text the last change of a description left in its file `description`, or as `made.json` holds it where no description was given. It answers the third, its key `describe`, as before this phase. The case "adds each issue's line to the milestone's description" of `apps/desktop/test/daemon-releases.test.ts` holds the calls in this order.

**Choices the frame names nowhere, which the build took.** No other program and no later phase breaks on them, so each is the builder's by the guide's question in `skills/implement/SKILL.md` *The frame is judged before it is built to*. The proofer reads them.

- An empty description takes the lines alone, with no blank line before the first. H5 says "a blank line and the line" for each issue, and its reader is a person who reads the milestone on GitHub, whom neither form breaks. Grounds: an empty description takes an opening's paragraph alone the same way (`apps/desktop/src/daemon/release-opening.ts#describedWith`).
- The milestone of the press's release is read again at the end of every press whose release reads `open`, a press refused by T2 among them. S5 says "whether it handed over or failed". Grounds: a refusal can come from lists that were behind GitHub, and the read is the one that brings the row up to date. A press for a release that does not read `open` asks for no read, as the follow reads no such release (S10).
- The store keeps a take-on's issues (`releases.ts#ReleaseStore.takeOn`) for a release that reads `open` or `closing`, since a close may begin while the issues are handed over. H6 names no state. The close reads the release's work items and not its list (G8), so a release that reads `closing` loses nothing by the list.
- The release keeps the request of its opening's hand-over in `request`, and a take-on's hand-over gives its work items a request of their own that the release does not keep. At `78fd78180`, `git grep -nE "(release|held|first|taking|kept)\??\.request" 78fd78180 -- apps/desktop/src` printed no line that reads a release's `request`, only lines of `apps/desktop/src/renderer/file-tree.ts` that read a folder's ask, so no reader breaks on it.
- The sentences of the refusals T2 lists, and what the person does after `gh auth login` in a press: "hand the issue over again". `issueMilestone` and `describeMilestone` take that as a parameter, `again`, whose default keeps the opening's "continue the release".
- A release that holds no milestone holds no issue: `release-take-on.ts#outsideRefusal` refuses each issue with the milestone's title as the release's version gives it. An open release always holds one once its opening ends, so no case of the daemon reaches it, and the `logic` case holds it.

**What the next phase needs.** The release's work items are read from each worktree's `issue.md`, as the opening's hand-over reads them, so a work item archived with its folder removed is not counted, and its issue can be handed over again. The window's lists read each work item's `issue` from the same file, so S2 in phase 3 offers "Hand over" for that issue too, and the two agree. The `daemon` cases of T2 do not archive a work item: the archive of a work item whose chain runs names its sessions, and `apps/desktop/src/daemon/repositories.ts#RepositoryStore.workItems` lists the archived ones among the others (read), so T3's archived work item stands on that reading. `gaps.md` `## Not done` holds it.

**Departures from the frame.** None.

**Mutation claims.** Each command ran from the repository's top, `<scratch>` being this phase's scratch directory. The batches over the decisions of a take-on, the store and the reach to milestones ran at `fd22e50c7`, and every other command at `900d63fe8`, which changes no file of `fd22e50c7` but `apps/desktop/test/daemon-releases.test.ts`. Each new case was seen red in these runs. The batch over the decisions of a take-on broke, in order: the state `open`, the kept repository, the empty list, the whole number from 1, the issue named twice, the issue that has a work item, the milestone's number, the milestone's title, the ` on:` of the lead, the day of the line, the test of a line held, the description given back as it stands, the lines alone for an empty text, the white space taken off the end, and the blank line between lines. Each mutant failed a case of `apps/desktop/test/release-take-on.test.ts`: "refuses a press for a release the daemon keeps none of", "refuses no list of issues", "refuses an issue the release's milestone does not hold", "names the issue, the release's branch and the day of the press", "adds after the description without its white space at the end" or "adds no line for an issue whose line the description holds".

```
agentic mutate apps/desktop/src/daemon/release-take-on.ts --replace 'if (release.state !== "open") return' 'if (release.state === "closed") return' --replace 'if (!facts.repositoryKept) return' 'if (facts.repositoryKept === null) return' --replace 'if (!Array.isArray(issues) || issues.length === 0) return' 'if (!Array.isArray(issues)) return' --replace 'Number.isSafeInteger(value) && value >= 1;' 'Number.isSafeInteger(value) && value >= 0;' --replace 'issues.find((number, at) => issues.indexOf(number) !== at)' 'issues.find(() => false)' --replace '.find((number) => facts.made.has(number));' '.find(() => false);' --replace 'release.milestone !== null && standsIn === release.milestone.number' 'release.milestone !== null' --replace 'release.milestone?.title ?? releaseMilestoneTitle(release.version)' 'releaseMilestoneTitle(release.version)' --replace 'return `Owlery took #${String(issue)} on:`;' 'return `Owlery took #${String(issue)}`;' --replace 'on ${dayOf(at)}.`;' 'on ${dayOf(0)}.`;' --replace 'issues.filter((issue) => !text.includes(takenLead(issue)))' 'issues.filter(() => true)' --replace '  if (lines.length === 0) return text;' '' --replace 'kept === "" ? [] : [kept]' '[kept]' --replace 'const kept = text.trimEnd();' 'const kept = text;' --replace '...lines].join("\n\n");' '...lines].join("\n");' --tests "node scripts/test-in-electron.mjs test/release-take-on.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-take-on
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (47.8s)
```

The case "says the first refusal in its order where a press meets several" was seen red with the refusal of an issue named twice put before the refusal of a number that is no issue's. It failed reading "Issue #919 is named twice" where it expects "0 is no issue's number":

```
agentic mutate apps/desktop/src/daemon/release-take-on.ts --replace $'  const wrong = issues.find((number) => !isIssueNumber(number));\n  if (wrong !== undefined) return `${JSON.stringify(wrong) ?? "nothing"} is no issue\'s number: an issue is named by a whole number from 1`;\n  const twice = issues.find((number, at) => issues.indexOf(number) !== at) as number | undefined;\n  if (twice !== undefined) return `Issue #${String(twice)} is named twice: name each issue once`;' $'  const twice = issues.find((number, at) => issues.indexOf(number) !== at) as number | undefined;\n  if (twice !== undefined) return `Issue #${String(twice)} is named twice: name each issue once`;\n  const wrong = issues.find((number) => !isIssueNumber(number));\n  if (wrong !== undefined) return `${JSON.stringify(wrong) ?? "nothing"} is no issue\'s number: an issue is named by a whole number from 1`;' --tests "node scripts/test-in-electron.mjs test/release-take-on.test.ts --bail=1 '--testNamePattern=says the first refusal in its order'" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-order
red: the cases failed against the mutation (exit 1) (3.1s)
```

The batch over the store's `takeOn` broke the states it takes, the issues it already holds, an issue given twice, the issues it held before, and its write of the file. Each mutant failed the case "keeps the issues a take-on handed over at the end of a release's issues" of `apps/desktop/test/releases.test.ts`, which holds T9's read of the file as an earlier build reads it:

```
agentic mutate apps/desktop/src/daemon/releases.ts --replace $'  takeOn(id: number, issues: readonly number[]): boolean {\n    const entry = this.closable(id);' $'  takeOn(id: number, issues: readonly number[]): boolean {\n    const entry = this.known(id);' --replace 'issues.filter((number, at) => !held.includes(number) && issues.indexOf(number) === at)' 'issues.filter((number, at) => issues.indexOf(number) === at)' --replace 'issues.filter((number, at) => !held.includes(number) && issues.indexOf(number) === at)' 'issues.filter((number) => !held.includes(number))' --replace 'issues: [...held, ...issues.filter' 'issues: [...issues.filter' --replace $'    entry.release = release;\n    this.write();\n    return true;\n  }\n\n  /** Marks' $'    entry.release = release;\n    return true;\n  }\n\n  /** Marks' --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-store
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (22.2s)
```

The batch over the reach to milestones broke the endpoint of the read of one milestone and the `again` of that read, of the change of a description, of the read of an issue's milestone, and the default the opening keeps. Each mutant failed a case of `apps/desktop/test/milestones.test.ts`: "reads one milestone by its number with its description" or "says that gh is not logged in where it exits with 4":

```
agentic mutate apps/desktop/src/daemon/milestones.ts --replace '["api", `${MILESTONES_ENDPOINT}/${String(milestone)}`], ask(' '["api", MILESTONES_ENDPOINT], ask(' --replace 'ask("read the release'"'"'s milestone", again)' 'ask("read the release'"'"'s milestone", "continue the release")' --replace 'ask("add to the milestone'"'"'s description", again)' 'ask("add to the milestone'"'"'s description", "continue the release")' --replace 'ask("read the issue'"'"'s milestone", again)' 'ask("read the issue'"'"'s milestone", "continue the release")' --replace 'issue: number, again = "continue the release")' 'issue: number, again = "read again")' --tests "node scripts/test-in-electron.mjs test/milestones.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-milestones
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (28.9s)
```

The batch over the press in the releases subject broke, in order: the turn of presses, the sentence of a press after the close, the release's work items read at the press, the kept repository, the refusal of an issue outside the milestone, the change of the description made only where a line is lacking, the store's keep of the issues, the lists sent after it, the setup command the press carries, the release branch the hand-over starts from, the release handed to the routing, the release's route, the `again` of the read of an issue's milestone, the `done`, the day of the line, the read of the milestone at the press's end, and that read for a release that reads `open` alone. Each mutant failed a case of `apps/desktop/test/daemon-releases.test.ts`: "adds each issue's line to the milestone's description", "refuses, before anything is written", "refuses a press for a release that does not read open", "hands nothing over where the read of the milestone", "runs a take-on and the press after it one after the other" or "ends at its close the gh of a take-on under way":

```
agentic mutate apps/desktop/src/daemon/daemon-releases.ts --replace $'    this.inTurn(\n      socket,\n      message.requestId,\n      async () => {\n        const { release: id, issues }' $'    this.answer(\n      socket,\n      message.requestId,\n      async () => {\n        const { release: id, issues }' --replace $'      "the issues were not handed over",\n' '' --replace 'made: new Set(release === undefined ? [] : this.workItemsOf(release).keys())' 'made: new Set<number>()' --replace 'repositoryKept: repository !== undefined,' 'repositoryKept: true,' --replace '            if (outside !== null) throw new Error(outside);' '' --replace 'if (description !== read.description) await describeMilestone(' 'await describeMilestone(' --replace $'          this.releases.takeOn(taking.id, numbers);\n' '' --replace $'          this.releases.takeOn(taking.id, numbers);\n          this.uses.broadcastInbox();' '          this.releases.takeOn(taking.id, numbers);' --replace 'setupCommand: typeof message.setupCommand === "string" ? message.setupCommand : null, ...SETUP_SIZE, release: taking' 'setupCommand: null, ...SETUP_SIZE, release: taking' --replace 'base: `${taking.remote}/${taking.branch}`, numbers' 'base: `${taking.remote}/main`, numbers' --replace '...SETUP_SIZE, release: taking });' '...SETUP_SIZE, release: null });' --replace 'numbers, route: taking.answers.route,' 'numbers, route: { route: "inspection", destination: "pull-request" },' --replace 'outsideRefusal(number, await issueMilestone(cli, number, TAKE_ON_AGAIN), taking)' 'outsideRefusal(number, await issueMilestone(cli, number), taking)' --replace $'          this.uses.send(socket, { type: "done", requestId: message.requestId });\n' '' --replace 'taking.branch, (this.options.now ?? Date.now)());' 'taking.branch, 0);' --replace '          if (release?.state === "open") this.uses.readMilestoneNow(release.id);' '' --replace '          if (release?.state === "open") this.uses.readMilestoneNow(release.id);' '          if (release !== undefined) this.uses.readMilestoneNow(release.id);' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1 '--testNamePattern=issues an open release takes on'" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-releases
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (203.3s)
```

The case "reads the release's milestone at once when a take-on ends" was seen red with the read at the press's end taken out: it timed out waiting for the read at the take-on's end.

```
agentic mutate apps/desktop/src/daemon/daemon-releases.ts --replace '          if (release?.state === "open") this.uses.readMilestoneNow(release.id);' '' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1 '--testNamePattern=reads the release'\''s milestone at once when a take-on ends'" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-s5
red: the cases failed against the mutation (exit 1) (36.8s)
```

**The seam this phase's change touches, broken at `900d63fe8`.** The entry `takeOnIssues` of `apps/desktop/src/daemon/daemon-handlers.ts#handlerTable` was given a handler that does nothing, and the case "adds each issue's line to the milestone's description" of `apps/desktop/test/daemon-releases.test.ts` failed, timed out waiting for its `done`. The press's calls of `milestones.ts`, of the store and of `handOverFrom`, and its ask for the follow's `readNow`, are seams too, and the batch over the releases subject above broke each of them.

```
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --replace 'takeOnIssues: (socket, message) => releases.takeOnIssues(socket, message),' 'takeOnIssues: () => undefined,' --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1 '--testNamePattern=adds each issue'\''s line'" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-handlers
red: the cases failed against the mutation (exit 1) (108.9s)
```

No case breaks the words "hand the issues over" that `ReleasesDoes` gives the sentence of a `gh` that stands nowhere: each case's daemon is given a stand-in for `gh`, and the sentence's form is the one every other `does` of `daemon-pull-request.ts#PullRequestSubject.githubCli` takes.

**The runs of the phase boundary, at `900d63fe8`.** The set is each test file the phase changed and each that `node apps/desktop/scripts/tests-reading.mjs` names for the paths `git diff --name-only 78fd78180 HEAD` printed, written to `<scratch>/reading.txt`: 242 files, of which 175 of the layers `logic`, `process`, `daemon` and `pty` and 67 of the layer `app`. The `pty` files run under the same command as the three layers the row names. In `apps/desktop`:

```
node scripts/test-in-electron.mjs $(cat <scratch>/unit-files.txt)
 Test Files  175 passed (175)
```

The 67 built-app files read the change through the bundle the built app is built from, so they run under their own suite, whose command the row's *Verified by* cell does not name: `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs those 67 files and no other (`docs/testing.md` *The runs of a work item*). Eight of them skip their cases outside their own commands, the same eight phase 1 names: `role-session.test.ts`, `role-session-proposal.test.ts`, `pane-session.test.ts`, `editor-typed.test.ts`, `editor-measurement.test.ts`, `launch.test.ts`, `memory.test.ts`, and `screenshots.test.ts`, whose run is phase 3's `pnpm run screenshots`.

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  59 passed | 8 skipped (67)
```

The typecheck exited 0:

```
pnpm run typecheck
> tsc --noEmit
```

`agentory/config.json` declares no `Fast checks` key, so no command ran for it. The issue's third item on the real path is `frame/questions.md` Q2's, as the row's *Verified by* cell gives it, and `gaps.md` `## Not verified` holds it.
