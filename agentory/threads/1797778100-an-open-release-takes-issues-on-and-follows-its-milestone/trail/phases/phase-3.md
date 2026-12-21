# Phase 3: 1797778100-an-open-release-takes-issues-on-and-follows-its-milestone

## What this phase found

**The frame holds for this phase.** Each coordinate phase 3 builds on was read at the commit the build started from, `587d043ef`. `ListedRelease` of `apps/desktop/src/shared/protocol-release.ts` carries `milestoneIssues` and `milestoneFailure` (H1), and `TakeOnIssues` is the client's message of H4. `apps/desktop/test/release-gh.ts` answers H2's call from `milestone-issues.json` and the calls A21 names, as `trail/phases/phase-2.md` states. `apps/desktop/src/renderer/renderer.ts` hands `releases` to `apps/desktop/src/renderer/release-dialog.ts` alone (G10), and its handler of `error` already hands each refusal to that module's `takeReleaseRefusal`, so the window's new entry in `renderer.ts` is the one of `done` that *Scope* item 6 allows. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A20, the read that gives the dialog the setup it shows before a press, which the build took.** `frame/plan.md` *Alternatives considered* A20 leaves the choice to the build. The build takes the plan of an opening for the release's version, the client's `planRelease`. Grounds: the dialog's module already takes that answer and its refusal by their request (`release-dialog.ts#takeRelease` and `#takeReleaseRefusal`), so the answer reaches no handler of `renderer.ts`. The plan of a new work item, `planWorkItem`, is answered with `workItemPlan`, whose handler in `renderer.ts` hands it to the form, the settings and the route dialog, and taking it would have added a second entry to `renderer.ts`, which *Scope* item 6 keeps to the answers of H4. The dialog asks the plan once at each opening of the dialog, of the first release whose row offers "Hand over", since the setup is the repository's whichever version the plan reads (`daemon-releases.ts#ReleasesSubject.planRelease` reads it with `readSetup` of the main checkout). The plan is not dropped when the releases move, as the plan of the version typed is, since a release's move changes no setup. The reader is the dialog's own module, as the row names it.

**Choices the frame names nowhere, which the build took.** No other program and no later phase breaks on them, so each is the builder's by the guide's question in `skills/implement/SKILL.md` *The frame is judged before it is built to*. The proofer reads them.

- The words of the row. An open issue no work item was made from reads `#<n> <title>, with no work item of the release`. The closed issues read `The milestone's closed issues: #<n>, #<n>.`. A cut reading reads `The milestone may hold more issues on GitHub than the row names.`, a reading with no issue `The milestone holds no issue.`, and a failure `The latest read of the milestone failed: <sentence>.`, with the full stop the drafts' view adds to `draftsFailure` (`trail/phases/phase-1.md`). The setup reads `A hand-over's work item copies ... , then runs: <command>`, with `copies no ignored file` and `runs no setup command` where the plan names neither, and `Asking what a hand-over's work item runs…` before the answer. Judged against `docs/design.md` *The voice of the window's words*.
- The form of the lines. The open issues stand in a list inside the release's row, set in by one step, each a row with "Hand over" at its end, and each sentence after them stands on a line of its own (`apps/desktop/src/renderer/index.html`, the rule of `li.issues`). Grounds: `frame/design.md` *Grounding*, the row of `docs/design.md` *Principles* item 8, says each line is a row with its control at its end, the form the dialog's lists have.
- The press's `done` leaves the dialog open, and its refusal stands in `#release-error`, where the refusal of an opening stands, as W3 asks. The window's own `ask` of `apps/desktop/src/renderer/dialog.ts` closes the dialog at `done`, so the press keeps its request in the module (`handing`) and takes neither `ask` nor `answered`.
- The view's decisions stand in functions of their own, `view/release.ts#releaseIssues`, `#handOverSays` and `#takeOnOf`, and `releaseRows` gains no field. Grounds: W6 has the cases of `apps/desktop/test/view-release.test.ts` that stand hold the other releases, and those cases compare whole rows.

**A gap of the frame this phase filled.** The screenshot run's scene held no release that the daemon follows: its open release 0.2.1 held no milestone. The build gives that release milestone 9 in `apps/desktop/test/screenshots-scene.ts#SCENE_RELEASES`, the stand-in `apps/desktop/test/fixtures/sample-gh/gh` answers H2's call with two open issues and two closed ones, and `apps/desktop/test/screenshots.test.ts` lets that read through its check that every call was a read. The view `release` waits for the "Hand over" of the two open issues and the setup's sentence before its shot. The reader is the round, which reads the shots.

**What a reader of the result needs.** The archived work items count toward S2 by the dialog's read of `held.archived` beside `held.workItems` (`release-dialog.ts#showRelease`). The built-app case holds the work items the opening made, and no case archives one before the row is drawn, so the archived half is held by reading alone, as T3's is in phase 2. A break of the guard `handing !== undefined` in `release-dialog.ts#handOver` changes nothing a case reads, since a disabled button sends no click: the guard on the button (`drawIssues`) is the one a case holds, and the mutant below that breaks it is red.

**Departures from the frame.** None.

**Mutation claims.** Each command ran from the repository's top at `5a96a8769`, `<scratch>` being this phase's scratch directory. The batch over the view broke, in order: the state `open` a row names issues for, the reading or failure it needs, the repository a work item counts in, its base branch, which issue offers "Hand over", the words of such an issue, the list of closed issues, the sentence of a milestone with no issue, the cut, the full stop of a failure, the sentence while the setup is asked, the plan's refusal, the copy of the ignored files, the setup command's trim, the press with no setup, and the setup command and the issue the press sends. Each new case of `apps/desktop/test/view-release.test.ts` under "an open release's issues (#1238)" was seen red in this run:

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace 'if (release.state !== "open") return null;' 'if (release.state === "closed") return null;' --replace 'if (reading === undefined && failure === undefined) return null;' 'if (reading === undefined) return null;' --replace 'item.repoId === release.repositoryId && ofRelease' 'ofRelease' --replace 'ofRelease(item.baseBranch, release.branch)).flatMap' 'true).flatMap' --replace 'const handsOver = !handed.has(number);' 'const handsOver = true;' --replace '${handsOver ? ", with no work item of the release" : ""}' '' --replace '`#${String(number)}`).join(", ")}.`' '`#${String(number)}`).join(" ")}.`' --replace 'reading !== undefined && lines.length === 0 && closed.length === 0' 'lines.length === 0 && closed.length === 0' --replace 'reading?.cut === true ?' 'false ?' --replace 'failed: ${failure.replace(/[.]?$/u, ".")}' 'failed: ${failure}' --replace 'if (setup === null) return "Asking what a hand-over'"'"'s work item runs…";' 'if (setup === null) return "";' --replace 'if ("error" in setup) return setup.error;' 'if ("error" in setup) return "";' --replace 'const copies = setup.includes ?' 'const copies = true ?' --replace 'then runs: ${setup.setupCommand.trim()}`' 'then runs: ${setup.setupCommand}`' --replace 'return setup === null || "error" in setup ? null' 'return setup === null ? null' --replace '{ release, issues: [issue], setupCommand: setup.setupCommand }' '{ release, issues: [issue], setupCommand: null }' --replace '{ release, issues: [issue], setupCommand: setup.setupCommand }' '{ release, issues: [], setupCommand: setup.setupCommand }' --tests "node scripts/test-in-electron.mjs test/view-release.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-view
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (19.6s)
```

The batch over the dialog's module broke, in order: the hold of every "Hand over" while a press waits, the ask of the setup's plan, the refusal said above the dialog's foot, the refusal cleared at a press, the window's work items read beside the archived ones, the end of the wait at the press's `done`, and the setup the plan's answer gives. The new case "names the open release's issues in its row" of `apps/desktop/test/release-dialog.test.ts` was seen red in this run, each mutant failing one of its waits: "every Hand over held while the press waits", "the release's open issues, with Hand over on the two no work item was made from", "the ended press's refusal, with Hand over sending again" or "the row once #9 was handed over":

```
agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace 'button.disabled = handing !== undefined || takeOnOf(dialog, row.id, line.number) === null;' 'button.disabled = takeOnOf(dialog, row.id, line.number) === null;' --replace 'if (setupRequest === undefined && issues.lines.some((line) => line.handsOver)) askSetup(row.version);' '' --replace '    RELEASE.error.textContent = refusedList(refusal).says;' '' --replace $'  RELEASE.error.textContent = "";\n  send({ type: "takeOnIssues"' '  send({ type: "takeOnIssues"' --replace 'releaseIssues(release, [...held.workItems, ...held.archived])' 'releaseIssues(release, held.archived)' --replace $'  handing = undefined;\n  if (releaseDialogElement.open) showRelease();\n  return true;\n}\n\n/** Opens' $'  if (releaseDialogElement.open) showRelease();\n  return true;\n}\n\n/** Opens' --replace 'dialog = { ...dialog, setup: message };' 'dialog = { ...dialog };' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts --bail=1" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-dialog
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (1117.6s)
```

**The seam this phase's change touches, broken at `5a96a8769`.** The entry of `done` in `apps/desktop/src/renderer/renderer.ts` that hands the press's answer to `release-dialog.ts#takeHandOverDone` was taken out, and the same case failed its wait "the row once #9 was handed over":

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace $'    if (takeHandOverDone(message.requestId)) return;\n' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts --bail=1" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-renderer
red: the cases failed against the mutation (exit 1) (117.4s)
```

The case also holds the switch `releaseMilestones: true` that `apps/desktop/src/daemon/main.ts` sets, which `trail/phases/phase-1.md` left to this phase: only the built app runs `main.ts`, and the case's row names the issues the daemon the built app starts read through the stand-in.

**The runs of the phase boundary.** As the plan's last phase, the set is the files the phase changed, the file and the check line's files the row names by name, the screenshot run and the typecheck. The other files that `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths are the broad run's, since `node scripts/gate.mjs` runs the built-app files and the other layers alike (`scripts/gate-course.mjs`), as `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* gives them; `gaps.md` holds that row. In `apps/desktop`, the check line's files, the `logic` file this phase changed among them, at `5a96a8769`:

```
node scripts/test-in-electron.mjs test/daemon-release-milestones.test.ts test/release-take-on.test.ts test/milestones.test.ts test/daemon-releases.test.ts test/view-release.test.ts
 Test Files  5 passed (5)
```

`c79a0528b` changes `apps/desktop/test/screenshots-release.ts` alone after `5a96a8769`, so the shot of the view `release` shows the open release's issues: the first screenshot run's shot showed the releases' list scrolled to its top, with the open release's second issue and its sentences under the list's fold. The built-app file, the screenshot run and the typecheck ran at `c79a0528b`. The screenshot run wrote 182 shots into a folder of the scratch directory, and the work item's `screenshots/` holds its two shots of the view `release`, in Night watch's dark and light appearances:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts
 Test Files  1 passed (1)
```

```
OWLERY_SCREENSHOT_DIR=<scratch>/shots-2 pnpm run screenshots
 Test Files  1 passed (1)
```

```
pnpm run typecheck
> tsc --noEmit
```

`agentory/config.json` declares no `Fast checks` key, so no command ran for it. The issue's second and third items against GitHub itself are `frame/questions.md` Q2's, as the row's *Verified by* cell gives them, and `gaps.md` `## Not verified` holds them.
