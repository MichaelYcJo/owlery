# Phase 2: 1797778108-the-open-dialog-shows-the-daemons-proposal

## What this phase found

**The frame holds for this phase.** Each path that `frame/plan.md` *Technical context* and the phase's row name stood at `1bbd12136`. G1, G3 and G7 read as `frame/design.md` *Grounding* states them. Phase 1's record named what this phase calls, and it stood as named: `orderText`, `issuesByTrack` and the press's `proposal`. Each `from` of the four `change` operations on `docs/architecture.md` and `docs/architecture.ko.md` stood in its section once, and each now reads as its `to`. The two `add` operations stand at the end of the section's own text. The build made no departure from the frame.

**The proposal's part is a field of the dialog's state.** `ReleaseDialog` of `apps/desktop/src/renderer/view/release.ts` holds `proposal`, which `apps/desktop/src/renderer/view/release-proposal.ts#ProposalPart` types: the request of the ask that runs, the proposal the last answered ask gave with its `lastTag`, and the sentence of an ask that failed since. `openingOf` adds `release-proposal.ts#carried`, so the press's message is composed in one place. *Scope* item 1 puts the proposal a press carries in the new module, and `carried` stands there. Grounds: the press reads the dialog's state alone, and a second state beside it would leave the press to join the two at the window (`frame/plan.md` *Alternatives considered*, the row on the drawing module of the proposal's part). `release-proposal.ts` imports only types from `./release`, so the two modules hold no cycle at load.

**What stays and what goes at each change of the ask.** These are the build's readings of A3, A6 and A9, judged against those rows of `frame/design.md`:

- A withdrawal leaves the proposal shown and the sentence of a failure as they stood before the ask (A3, "as it stood before the ask").
- An answer clears the sentence of an earlier failure.
- A failure keeps the proposal shown before it. The rows' lines keep that proposal's tracks and grounds, and the press that opens the release carries it (A6, and A9's "failed with none shown before").
- A proposal's issues that are not picked are passed over. Picks the proposal does not name stand after the ones it orders, in their order. A4 states the order of the picks the proposal names and is silent on the others.

**The ask runs outside `apps/desktop/src/renderer/dialog.ts#ask`.** That wait turns the dialog's button off and forgets the dialog's other requests (G7). So the press sends `proposeRelease` and `withdrawProposal` through `shared.ts#request` and `#send`, as the answer again on a release's merge does. The daemon answers a withdrawn ask with the sentence of its withdrawal, and a withdrawal with `done` or with an `error` where the ask had ended (`apps/desktop/src/daemon/daemon-release-proposal.ts#ReleaseProposalSubject.withdrawProposal`). `apps/desktop/src/renderer/release-dialog.ts` keeps the request of each ask it withdrew and of each withdrawal, and takes their answers without a word. Without that, `renderer.ts`'s `error` handler would say the withdrawal's sentence in the status line. The built-app case below holds it.

**The left-to-build row on the ids and the markup, for phase 3.** In `apps/desktop/src/renderer/index.html`, after `#release-picks-says`:

- the press is `button#release-propose`, inside `div.row.propose`, and reads `PROPOSE_LABEL` or `WITHDRAW_LABEL` of `release-proposal.ts` (H5);
- the sentence is `p#release-proposal-says.field-hint`, hidden while a failure stands;
- a failure stands in `p#release-proposal-refusal.refusal`, with `role="alert"`, hidden otherwise. `dialog.ts#refusalsInSight` watches it, so a failure's words scroll into sight.

Each picked issue's row is `#release-picks li`. Its first child is `div.pick`, which holds the title in a `span`, and under it, where the proposal shown names the issue, `p.grounds` with `Track <n>: <grounds>`. The title's `span` stays the one `span` of the row's text, so `#release-picks li span` reads the titles as before. A view of phase 3 waits for these: A2's for `#release-propose` reading `WITHDRAW_LABEL`, A4's for `#release-proposal-says` opening with `The orchestrator proposes ` and a `p.grounds` in each row, and A6's for `#release-proposal-refusal` holding words. The sentences are the constants of `release-proposal.ts`.

**The left-to-build row on where the window learns that its connection closed (A7).** `renderer.ts`'s `close` listener of the WebSocket calls `release-dialog.ts#releaseConnectionClosed`, which reads the ask as failed with `PROPOSAL_CUT_SAYS`. The window reloads one second later, as it did before, and the reload opens no dialog. No case runs the listener: the case of `logic` holds `connectionClosed`.

**The left-to-build row on where the case of H7 stands, and on the files past the guide.** The case is `apps/desktop/test/role-session-proposal-dialog.test.ts`, which `role:run:proposal-dialog` of `apps/desktop/package.json` runs. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named only `apps/desktop/src/renderer/index.html`, which `scripts/file-sizes.mjs` excepts. `apps/desktop/src/renderer/renderer.ts` held 942 lines before and after, since the handler's comment went where the two calls came.

**The left-to-build row on places that say the window asks for no proposal, or that a release keeps none.** The search, from the repository's top, was `git grep -n -i -E "keeps? no proposal|keeps none of it|asks? (for )?no proposal|draws nothing for one|asks for no proposal" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle`, with its lines filtered to those that hold `proposal`. It printed two lines, each still true. `apps/desktop/src/daemon/daemon-release-proposal.ts:13` says the ask's subject keeps no proposal. `apps/desktop/src/shared/protocol-release-proposal.ts:6` says the ask keeps none. The phase removed the comment of the handler of `releaseProposal` in `renderer.ts`, which said this build asks for no proposal (*Scope* item 4).

**The run on the real path of A16 is the orchestrator's, and this phase did not take it.** In `apps/desktop`, the orchestrator types `OWLERY_PROPOSAL_MILESTONE=<title> pnpm run role:run:proposal-dialog`, once for each milestone the phase's *Verified by* cell names. The case's choices of what stands in for the person are the build's, because no other program and no later phase reads them. The orchestrator who runs it reads them:

- it starts the built app with the first `gh` on the launcher's `PATH`;
- `CLAUDE_CONFIG_DIR` is the launcher's own where one is set, and empty otherwise, so the session runs on the CLI's default login;
- git reads the person's configuration through a file of the run's own that includes `$XDG_CONFIG_HOME/git/config` and `~/.gitconfig`, with `GIT_CONFIG_NOSYSTEM` off, in place of the suite's;
- the run folder holds the repository by the main checkout of the checkout the run stands in.

The case prints one JSON block: the sentence, whether it was a refusal, the fields, the seconds from the press to the answer, and the session's entry of the ledger. On a proposal it holds that the sentence names the version's field, that the order's text opens with `Track 1: #`, and that one entry was left. On a refusal it holds that the fields stand as before the press and that no entry was left. Without the variable the file is skipped, which the phase's run below shows.

**What no case of this phase runs: an answer the window takes.** `release-dialog.ts#takeProposal` fills the fields, asks the plan of the proposed version and draws each row's line. No case of this phase runs it. In the built app an ask that reaches its session starts the `claude` the login shell finds. The scene's stand-in that answers a proposal is phase 3's (*Scope* item 8). The cases of `logic` hold `proposalTaken` and `pickLine`. Phase 3's view `release-proposal` and the run of A16 reach the wiring.

The cases of `apps/desktop/test/view-release-proposal.test.ts` were seen red under the breaks below. `agentic mutate` broke each unit of `release-proposal.ts`, and `openingOf`'s call of `carried` in `view/release.ts`. `<root>` is the repository's top and `<scratch>` this phase's scratch directory.

```
agentic mutate src/renderer/view/release-proposal.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-release-proposal.test.ts --bail=1" --out <scratch>/mutants-view --replace 'dialog.picks.length === 0 ? null :' 'false ? null :' --replace 'proposal: { ...dialog.proposal, asking: requestId }' 'proposal: dialog.proposal' --replace 'proposal: { ...dialog.proposal, asking: null } }' 'proposal: dialog.proposal }' --replace '{ ...withdrawn(dialog), picks }' '{ ...dialog, picks }' --replace 'withdraws: dialog.proposal.asking }' 'withdraws: null }' --replace 'return [...named, ...picks.filter((pick) => !order.includes(pick.number))];' 'return [...named];' --replace 'const named = order.flatMap((number) => picks.filter((pick) => pick.number === number));' 'const named = picks.filter((pick) => order.includes(pick.number));' --replace 'answer.requestId !== dialog.proposal.asking) return null;' 'false) return null;' --replace 'version: proposal.version, picks' 'version: dialog.version, picks' --replace 'versionMove: proposal.versionMove, order' 'versionMove: dialog.versionMove, order' --replace 'order: orderText(proposal.tracks), proposal:' 'order: dialog.order, proposal:' --replace 'lastTag: answer.lastTag }' 'lastTag: null }' --replace '}, failed: null } };' '}, failed: dialog.proposal.failed } };' --replace 'refusal.requestId !== dialog.proposal.asking) return null;' 'false) return null;' --replace 'refusal.unknown === true ? PROPOSAL_OLDER_SAYS : refusal.message' 'refusal.message' --replace 'if (dialog.proposal.asking === null) return dialog;' '' --replace 'failed: PROPOSAL_CUT_SAYS' 'failed: null' --replace 'grounds.replace(/\s+/gu, " ").trim()' 'grounds.trim()' --replace 'if (line === "") return "No grounds were given.";' '' --replace 'return /[.!?]$/u.test(line) ? line : `${line}.`;' 'return line;' --replace 'picks.length === named.length && ' '' --replace 'picks.every((pick) => named.includes(pick.number))' 'true' --replace 'if (asking !== null) return { says: PROPOSAL_ASKING, refusal: false };' '' --replace 'if (failed !== null) return { says: failed, refusal: true };' '' --replace 'lastTag === null ? "no release was tagged before it"' 'true ? "no release was tagged before it"' --replace 'const other = sameIssues(dialog.picks, proposal) ? [] : [PROPOSAL_OTHER_ISSUES];' 'const other: string[] = [];' --replace 'return `Track ${String(at + 1)}: ' 'return `Track ${String(at)}: ' --replace 'if (dialog.proposal.asking !== null) return { label: WITHDRAW_LABEL, off: false };' '' --replace 'off: dialog.picks.length === 0 };' 'off: false };' --replace ': { proposal: proposal.shown.proposal };' ': {};'
agentic mutate: 30 mutants, 29 red, 1 SURVIVED, 0 with no verdict (35.3s)
```

Mutant 22 survived. Every pick set the cases changed differed in its count from the proposal's issues. The phase added a pick set of as many issues, one of them another, to `view-release-proposal.test.ts` *says that the proposal was made for other issues*, committed in `a80ba6d93`. The same break was seen red against it:

```
agentic mutate src/renderer/view/release-proposal.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-release-proposal.test.ts --bail=1" --out <scratch>/mutants-view-2 --replace 'picks.every((pick) => named.includes(pick.number))' 'true'
red: the cases failed against the mutation (exit 1) (6.9s)
```

```
agentic mutate src/renderer/view/release.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-release-proposal.test.ts --bail=1" --out <scratch>/mutants-release --replace 'setupCommand: plan.setupCommand, ...carried(dialog.proposal) };' 'setupCommand: plan.setupCommand };'
red: the cases failed against the mutation (exit 1) (7.3s)
```

The calls of `release-dialog.ts` that wire the part in were broken under `apps/desktop/test/release-dialog.test.ts` *asks for the proposal at its press*, the case this phase added, and its seven breaks were seen red. They broke the dialog's close's withdrawal, the silence over a withdrawn ask's answer, the send of `proposeRelease`, the press's withdrawal, the call of `proposalFailed`, the withdrawal at a pick's change, and the draw of the refusal. Each failed at the line that waits for what its break took away, as `<scratch>/mutants-dialog/mutant-<n>.txt` shows: lines 203, 190, 183, 186, 212, 196 and 212 of the case's file.

```
OWLERY_BACKGROUND=1 agentic mutate src/renderer/release-dialog.ts --timeout 1500 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-dialog.test.ts --testNamePattern=proposal --bail=1" --out <scratch>/mutants-dialog --replace '  releaseDialogElement.addEventListener("close", withdrawAsk);' '' --replace '  if (letGo.delete(requestId)) return true;' '' --replace '      send({ type: "proposeRelease", requestId, repo, issues });' '' --replace '    if (dialog.proposal.asking !== null) withdrawAsk();' '    if (false) withdrawAsk();' --replace '  const failed = proposalFailed(dialog, refusal);' '  const failed = null;' --replace '        if (change.withdraws !== null) sendWithdrawal(change.withdraws);' '' --replace '  say("release-proposal-refusal", refusal ? says : "");' ''
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (691.9s)
```

**The phase's set of test files is narrower than the listing's.** `node apps/desktop/scripts/tests-reading.mjs` printed 623 files for the paths `git diff --name-only 1bbd12136 3c3bb02ce` lists. It printed every one of them for `apps/desktop/package.json` alone, which is the whole suite. The plugin's contract rule 2 gives the whole suite to the broad run alone. So the phase ran the listing's files for every other changed path, which are 77, and the readers of `apps/desktop/package.json` that `PATH_READERS` of `scripts/suite-reads.mjs` names. The phase's change of that file is one script, and `PATH_READERS` names those files as the ones that read the file by its path. That gave 13 files of the unit suite and the 68 of the built-app suite. The rest of the suite stays with the broad run, in `gaps.md`.

The phase's runs, in `apps/desktop`, at `3c3bb02ce`. `<files>` are the 13 files of the unit suite:

```
pnpm run typecheck
> tsc --noEmit
```

It exited 0.

```
node scripts/test-in-electron.mjs <files>
 Test Files  13 passed (13)
```

The built-app files, which the listing names for any path the app's bundle reaches. Among the skipped files is `role-session-proposal-dialog.test.ts`, which runs only under its variable:

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  1 failed | 58 passed | 9 skipped (68)
```

The one case that failed was `apps/desktop/test/unsaved-edit-kept.test.ts` *hands the whole text to the daemon while the person types*, at line 273 with `expected 'sent sent kept kept sent kept sent ke…' not to contain 'sent sent'`. It reads the file editor's hand-over of an unsaved edit, and the phase changed no code of that editor or of the daemon. Run again alone, the file passed:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts
 Test Files  1 passed (1)
```

So it failed in one run of two. The broad gate runs it again at the work item's first gate.

From the repository's top:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
