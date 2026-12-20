# Phase 3: 1797778108-the-open-dialog-shows-the-daemons-proposal

## What this phase found

**The frame holds for this phase, but for one gap of G8.** Each path that `frame/plan.md` *Technical context* and the phase's row name stood at `6038d4366`. G9 and G16 read as `frame/design.md` *Grounding* states them. Phase 2's record named the ids and the waits this phase's views use, and they stood as named: `#release-propose`, `#release-proposal-says`, `#release-proposal-refusal` and `p.grounds` in each row of `#release-picks`. Each `from` of the two `change` operations on `docs/design.md` and `docs/design.ko.md` stood in its section once, and each now reads as its `to`. The row of *Components and their states* stands last in that section's table, and the paragraph of *A pull request that changes the window carries its screenshots* stands last in that section, in both editions.

**The gap: a proposal's session never reaches the stand-in in the scene as it stands.** G8 says the stand-in for the CLI is the one place where a proposal's session can be held or answered. It does not name the cap on agents. The scene sets the cap to the agents that run and has the chain of "Rename the settings file" wait for the machine at its first stage (`apps/desktop/test/screenshots-app.ts`). `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.beginForRepository` puts a proposal's session at the queue's last rank, behind that stage. So the session waits for the machine and never starts. A raise of the cap starts the queued stage first, and the stand-in fails that stage. The views drawn before it then no longer show it waiting: the inbox, the Machine dialog's views and the delete dialog do. The first run at the build's tree showed this. The inbox's view failed on "the wait for the machine on the line of Rename the settings file" after the first view of a proposal had raised the cap.

The build filled the gap so. A run draws the three views of H6 after every other shot of every theme and appearance (`apps/desktop/test/screenshots.ts#LAST_VIEWS` and `#shots`). Each of them first makes room under the cap (`apps/desktop/test/screenshots-release.ts#roomForAProposal`). Where a session waits or no place is free, it raises the cap by the queue's length and one, waits until no session waits, and waits until the agents that run are as many as before. The views of a proposal put the inbox in front without the inbox view's wait for the queued stage. The grounds are *Scope* item 8 and the paragraph `docs/design.md` gains, which have the stand-in hold, answer and fail the session, and the views the scene already holds, which `docs/design.md` *A pull request that changes the window carries its screenshots* lists and which show that stage waiting. A change of the daemon's queue for the run is the kind of path that only the tests take, which `frame/plan.md` *Alternatives considered* rejects in its row on a switch in the daemon. The order of the shots is written in `screenshots.ts` and in the opening comment of `apps/desktop/test/screenshots.test.ts`. The paragraph `docs/design.md` gains is written as its `to` states, and that `to` says nothing of the order or the cap. The round, and the orchestrator for a correction row, read whether that paragraph owes a sentence of it.

**The `left to the build` row on the scene's stand-in.** It stays a shell script, `apps/desktop/test/fixtures/sample-cli.sh`.

- It tells a proposal's prompt by the sentence the prompt line opens with, which `apps/desktop/src/daemon/release-proposal.ts#proposalPrompt` gives.
- It names the agent of its `--agent` argument in its first line, so the adapter's check of the agent passes.
- It holds the session while `sample-cli.hold-proposal` stands in the folder `CLAUDE_CONFIG_DIR` names. It fails the session where `sample-cli.fail-proposal` stands there, with a result that is an error. Otherwise it answers with release 0.4.0, moved by #43's pull request, #43 in track 1 and #41 in track 2.
- The folder is the scene's config folder, which a session of System default runs with. The repository names no account, so a proposal's session runs under System default. `apps/desktop/test/screenshots-scene.ts` names the folder and the two files.

The answer orders the picks other than the person picked them, so the shot shows the picks reordered by the tracks (A4). No other program and no later phase reads how the run and the stand-in speak to each other.

**The `left to the build` row on where the views of H6 stand.** They stand in `apps/desktop/test/screenshots-release.ts` beside the view `release`, whose opening of the dialog they share (`opened`). The file holds 182 lines. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named only `apps/desktop/src/renderer/index.html`, which `scripts/file-sizes.mjs` excepts.

**Further choices of the build, none read by another program or a later phase.**

- The views of a proposal give the scene repository a remote of their own, which holds the tag `v0.3.0` on `main`. So the sentence names the last release's tag, and 0.4.0 stands above it. The view `release` keeps its remote with no tag.
- The stand-in for `gh` changed in its comment alone. It already answered `issue view` for #41 and #43, and a proposal's read asks for the body too, which it answers with none (G9).
- The `screenshots` entry of `Check inputs` in `agentory/config.json` gained `apps/desktop/test/fixtures/sample-cli.sh` and `apps/desktop/test/fixtures/sample-pane.sh`, the two files of G16 the three views stand on. `screenshots-release.ts`, `screenshots-scene.ts`, `screenshots-app.ts` and the folder of the stand-in for `gh` were selected already.
- The work item commits the shots of the view `release` with the three views'. Phase 2 changed that view's dialog: the press and its sentence stand under the picks. `docs/design.md` *A pull request that changes the window carries its screenshots* asks a pull request to carry a screenshot of each view it changed.

**What the phase changed of the screenshot run's order.** `apps/desktop/test/screenshot-command.test.ts` *names one file for each view in each appearance of each theme, the shots of a release's proposal after every other* holds the order. Its two breaks below were seen red at `a8233fc55`.

`<root>` is the repository's top and `<scratch>` this phase's scratch directory.

```
agentic mutate apps/desktop/test/screenshots.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/screenshot-command.test.ts --bail=1" --out <scratch>/mutants-shots --replace 'return [...all.filter((shot) => !last(shot)), ...all.filter(last)];' 'return all;' --replace '"update-waits", "release-proposal-asked", "release-proposal", "release-proposal-failed"] as const;' '"update-waits"] as const;'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.3s)
```

**The stand-in's proposal was broken under the screenshot run, at `a8233fc55`.** The cases are the views' waits in `screenshots-release.ts`. The four breaks were the hold taken out, the failure taken out, the agent left out of the first line, and #41 named in both tracks.

```
agentic mutate apps/desktop/test/fixtures/sample-cli.sh --timeout 1500 --cwd <root>/apps/desktop --tests "sh -c 'OWLERY_SCREENSHOT_DIR=<scratch>/mut-cli-$$ pnpm run screenshots'" --out <scratch>/mutants-cli --replace '    while [ -e "${CLAUDE_CONFIG_DIR:-}/sample-cli.hold-proposal" ]; do sleep 0.1; done' '' --replace 'if [ -e "${CLAUDE_CONFIG_DIR:-}/sample-cli.fail-proposal" ]; then' 'if false; then' --replace '  [ "$previous" != --agent ] || agent=$arg' '  :' --replace 'issue: #43\\ngrounds: The export adds' 'issue: #41\\ngrounds: The export adds'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (2573.4s)
```

Mutants 2, 3 and 4 failed at the wait of the guard each broke, as `<scratch>/mutants-cli/mutant-<n>.txt` shows: "the daemon's sentence of the failed session", "the proposal's session never started", and "the dialog with the proposal in its fields". Mutant 1 failed at the view `files-finding`, a view drawn before every view of a proposal, which the hold does not reach. So that red pins nothing of the hold, and the break of the hold was run again alone. That run, at `a8233fc55`, ended `SURVIVED`. The view `release-proposal-asked` had caught the ask and the session started in the span before the stand-in's answer, and its shot then showed the proposal. So the view's waits did not hold that the dialog still asked when its shot was taken. Commit `12ef0e563` gave that view's leave the check: before it closes the dialog, the dialog still asks and the session still runs. The same break was then seen red at `12ef0e563`. It failed at the show's wait that the held session runs, "the proposal's session never started", at line 146 of `screenshots-release.ts`, as `<scratch>/mutants-hold-2/mutant-1.txt` shows. Where that wait catches the session in the span before its answer, the leave's check fails instead.

```
agentic mutate apps/desktop/test/fixtures/sample-cli.sh --timeout 1500 --cwd <root>/apps/desktop --tests "sh -c 'OWLERY_SCREENSHOT_DIR=<scratch>/mut-hold2-$$ pnpm run screenshots'" --out <scratch>/mutants-hold-2 --replace '    while [ -e "${CLAUDE_CONFIG_DIR:-}/sample-cli.hold-proposal" ]; do sleep 0.1; done' ''
red: the cases failed against the mutation (exit 1) (897.0s)
```

**The phase's runs, at `12ef0e563`, in `apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs` printed six files for the phase's changed paths, and the phase ran each:

```
pnpm run typecheck
> tsc --noEmit
```

It exited 0.

```
node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/citations.test.ts test/file-sizes.test.ts test/records-place-config.test.ts test/tests-reading.test.ts test/themes.test.ts
 Test Files  6 passed (6)
```

The screenshot run is `screenshots.test.ts`, the sixth file, which the suite skips without `OWLERY_SCREENSHOTS`. The last `agentic mutate` call above ran it at `12ef0e563` with the stand-in unbroken first, in the first theme's two appearances, and runs the break only where that run passes (the plugin's `skills/verify/agentic-mutate.md`). That run wrote its shots into the folder its shell's process named:

```
ls <scratch>/mut-hold2-70537 | wc -l
188
```

The shots the work item commits under `screenshots/` are that run's, those of the views `release`, `release-proposal-asked`, `release-proposal` and `release-proposal-failed`, in `night-watch`'s dark and light appearances.

From the repository's top:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
