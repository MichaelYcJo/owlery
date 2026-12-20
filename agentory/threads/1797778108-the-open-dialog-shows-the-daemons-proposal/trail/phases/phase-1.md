# Phase 1: 1797778108-the-open-dialog-shows-the-daemons-proposal

## What this phase found

**The frame holds for this phase.** Each path that `frame/plan.md` *Technical context* and the phase's row name stood at `1d813fc7c`, and G5 and G6 read as `frame/design.md` *Grounding* states them. The build made no departure from the frame.

**`Release.proposal` is a field every release holds, and `OpenRelease.proposal` is one a press may leave out.** Grounds: H2 says a release holds `proposal`, null where its press carried none, and H1 says a press's `proposal` is absent or null where the dialog holds none (`frame/design.md` *Data & interfaces*). `NewRelease` carries the proposal too, so the store writes it with the release's first write of `releases.json` (A11). So every release literal the tests type as `Release` or `ListedRelease` gained `proposal: null`: in `daemon-release-close.test.ts`, `daemon-release-proposal.test.ts`, `daemon-release-settle.test.ts`, `daemon-releases.test.ts`, `release-dialog.test.ts`, `release-opening.test.ts`, `releases.test.ts` and `view-release.test.ts`, each under `apps/desktop/test/`. The untyped release literals of `draft-releases-view.test.ts`, `publish-draft-view.test.ts` and `screenshots-scene.ts` stay without the field, and the store reads such an entry as one that keeps none (A13).

**One reader of H1's form serves the press and the store.** `apps/desktop/src/daemon/release-opening-proposal.ts#proposalRefusal` (A10) and `#proposalRead` (A13) both read through one check. So a proposal the daemon takes at a press always reads back from `releases.json` as the same value. Grounds: H2 says the release keeps the value of H1. `proposalRead` copies the four fields of H1 alone. A field a later build adds to a kept proposal stays in the file, since the store writes back each field of an entry as it stood (G5).

**A press for a stopped opening neither compares nor refuses a proposal.** The daemon reads such a press as `frame/design.md` A11 and G6 state. It runs no `release-opening.ts#inputRefusal` there, so a proposal that does not read on that press is not refused. The opening keeps its first press's proposal. The refusal of A10 stands last in `inputRefusal`, after the refusals of #919's fields. Grounds: A11 says the press is compared as it is today and its `proposal` is not compared.

**The words of the paragraph's sentences are the build's choice.** A12 states what the sentences hold. No other program, and no later phase, reads their words: phase 2 reads `orderText` and the press, and #1250's framer reads the order's text (`frame/plan.md` *Overlap with the release*). The sentences stand after the sentence of the version's move and before the route, as the cases of `apps/desktop/test/release-opening-proposal.test.ts` quote them. A line of grounds is written on one line, ends with a full stop where it ends with none of `.`, `!` and `?`, and reads `no grounds were given.` where it is empty. `apps/desktop/src/daemon/release-proposal.ts#numberOf` and `#tracksOf` give an empty line of grounds where the orchestrator's block holds no `grounds:` line. Where the order is the person's, the paragraph's sentence of the issues' order states the release's issues, which are the person's, and the order's text stays the release's `order`, as A12 states. The proposal's order is written once, in the sentence of the proposed tracks. The round reads the words against A12.

**What phase 2 needs.** The window puts `apps/desktop/src/shared/protocol-release-proposal.ts#orderText` into the order's field and orders the picks by `#issuesByTrack` (H3). The press carries the four fields of `Proposal`, which a `releaseProposal` message holds beside `type`, `requestId`, `lastTag` and `session`. The daemon reads past those other fields, but a `proposal` that is not of H1's form refuses the whole press with `The proposal the press carries does not read, since <why>: ask for the proposal again`.

**The left-to-build row on places that say the window asks for no proposal, or that a release keeps none.** The search, from the repository's top, was `git grep -n -i -E "keeps? no proposal|keeps none of it|asks? (for )?no proposal|no proposal|releases\.json" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle`, with its lines filtered to those that hold `proposal`. It found the known case `apps/desktop/src/daemon/daemon-release-proposal.ts:13`. The phase changed the header of `apps/desktop/src/shared/protocol-release-proposal.ts`, which said that the daemon keeps none of a proposal. It now says that the ask keeps none, and that the press carries the proposal and the release keeps it. It kept three places:

- `apps/desktop/src/daemon/daemon-release-proposal.ts:13`, which says the ask's subject writes nothing to `releases.json` and keeps no proposal. The subject still keeps none.
- The comment on `proposeRelease` in `apps/desktop/src/shared/protocol.ts`, which says the ask writes nothing to `releases.json`. The ask still writes nothing there.
- The comment of the handler of `releaseProposal` in `apps/desktop/src/renderer/renderer.ts`, which *Scope* item 4 gives to phase 2.

The sentence of `docs/architecture.md` and of its Korean edition that nothing of a proposal is written to `releases.json` stands until phase 2 writes its operation of *Rule changes*.

**A word of the launcher that opens with `-` and takes its value as the next word makes the run ask every slot of the machine.** `apps/desktop/scripts/suite-turn.mjs#slotsAsked` reads such a word as one that names no file. The first `agentic mutate` call below gave `--bail 1` and timed out at its baseline, waiting for another worktree's run that held the turn. That run measured nothing. The calls after it wrote `--bail=1` and `--testNamePattern=<pattern>`, which the launcher skips, so a run of `logic` files asks no slot.

`agentic mutate` broke each unit the phase added, and each case below was shown red by those breaks. The new cases of `apps/desktop/test/release-opening-proposal.test.ts` were seen red in these runs. `<root>` is the repository's top and `<scratch>` the scratch directory of this phase.

```
agentic mutate src/daemon/release-opening-proposal.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-opening-proposal.test.ts --bail=1" --out <scratch>/mutants-opening-proposal-2 --replace 'if (value === undefined || value === null) return null;' 'if (value === undefined) return null;' --replace 'if (typeof version !== "string") return "its number is no text";' '' --replace 'if (typeof versionGrounds !== "string") return "the grounds of its number are no text";' '' --replace 'if (!Array.isArray(tracks)) return "its tracks are no list";' 'if (typeof tracks === "string") return "its tracks are no list";' --replace 'if (!isRecord(track) || !Array.isArray(track.issues))' 'if (!isRecord(track))' --replace 'if (!isIssueNumber(number)) return' 'if (number === undefined) return' --replace 'if (typeof (issue as Record<string, unknown>).grounds !== "string") return' 'if (false) return' --replace 'if (!isIssueNumber(versionMove)) return' 'if (versionMove === undefined) return' --replace 'tracks: tracks.map((track: ProposedTrack) => ({ issues: track.issues.map(({ number, grounds }) => ({ number, grounds })) })), versionMove };' 'tracks, versionMove };' --replace 'return release.order === orderText(proposal.tracks) && release.issues.length' 'return release.issues.length' --replace 'release.issues.length === proposed.length && ' '' --replace 'release.issues.every((number, at) => number === proposed[at])' 'true' --replace 'if (line === "") return "no grounds were given.";' '' --replace 'return /[.!?]$/u.test(line) ? line : `${line}.`;' 'return `${line}.`;' --replace 'grounds.replace(/\s+/gu, " ").trim()' 'grounds.trim()' --replace 'proposal.version === release.version ? "The release' 'true ? "The release' --replace 'orderAsProposed(release, proposal) ? "The issues' 'true ? "The issues' --replace 'proposal.versionMove === release.versionMove ? `It proposed' 'true ? `It proposed' --replace 'if (proposal === null) return [];' 'if (proposal === null) return [""];'
agentic mutate: 19 mutants, 18 red, 1 SURVIVED, 0 with no verdict (32.4s)
```

Mutant 4 survived: the only case of tracks that are no list gave a text. The phase added a case of tracks given as an object, in `apps/desktop/test/release-opening-proposal.test.ts` *refuses with one sentence, and reads as none, a proposal that is no object*, committed in `c28d75084`, and the same break was seen red against it.

```
agentic mutate src/daemon/release-opening-proposal.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-opening-proposal.test.ts --bail=1" --out <scratch>/mutants-opening-proposal-3 --replace 'if (!Array.isArray(tracks)) return "its tracks are no list";' 'if (typeof tracks === "string") return "its tracks are no list";'
red: the cases failed against the mutation (exit 1) (5.1s)
```

The two units of H3 in `apps/desktop/src/shared/protocol-release-proposal.ts`, `orderText` and `issuesByTrack`, were seen red under the same cases.

```
agentic mutate src/shared/protocol-release-proposal.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-opening-proposal.test.ts --bail=1" --out <scratch>/mutants-protocol --replace '`Track ${String(at + 1)}: ' '`Track ${String(at)}: ' --replace '.join(", ")}.`).join(" ");' '.join(", ")}.`).join("");' --replace '`#${String(issue.number)}`).join(", ")' '`#${String(issue.number)}`).join(",")' --replace 'return tracks.flatMap((track) => track.issues.map((issue) => issue.number));' 'return tracks.slice(0, 1).flatMap((track) => track.issues.map((issue) => issue.number));'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (12.2s)
```

The seams the change touches are the calls that wire the new module in. These are `apps/desktop/src/daemon/release-opening.ts#openingParagraph`'s call of `proposalSentences` and `#inputRefusal`'s call of `proposalRefusal`, `apps/desktop/src/daemon/releases.ts#releaseOf`'s call of `proposalRead`, the proposal `ReleaseStore.add` writes, and `apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.openRelease`'s hand of the press's proposal to the store. Each was broken under the cases on both of its sides, and each break was seen red. The two calls of `release-opening.ts` were broken under `apps/desktop/test/release-opening-proposal.test.ts` *gives the number with its grounds* and *refuses with one sentence*:

```
agentic mutate src/daemon/release-opening.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-opening-proposal.test.ts test/release-opening.test.ts --bail=1" --out <scratch>/mutants-opening --replace '    ...proposalSentences(release),' '' --replace '  return proposalRefusal(proposal);' '  return null;'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.7s)
```

The store's two were broken under `apps/desktop/test/releases.test.ts` *keeps the proposal its press carried* and *reads an entry with no proposal*:

```
agentic mutate src/daemon/releases.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail=1" --out <scratch>/mutants-store --replace '    proposal: proposalRead(proposal),' '    proposal: null,' --replace 'proposal: fields.proposal } satisfies Release' 'proposal: null } satisfies Release'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.9s)
```

The daemon's hand of the press's proposal was broken under `apps/desktop/test/daemon-releases.test.ts` *keeps the proposal its first press carried*, which failed at its read of `releases.json`:

```
agentic mutate src/daemon/daemon-releases.ts --timeout 1200 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --testNamePattern=proposal --bail=1" --out <scratch>/mutants-daemon --replace 'answers: answersOf(message, now), proposal: message.proposal ?? null });' 'answers: answersOf(message, now), proposal: null });'
red: the cases failed against the mutation (exit 1) (53.4s)
```

The two calls of `release-opening.ts` were broken again under the daemon's cases. The call of `proposalSentences` went red under *keeps the proposal its first press carried*. The call of `proposalRefusal` survived there, since that case carries no proposal that fails to read:

```
agentic mutate src/daemon/release-opening.ts --timeout 1200 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts --testNamePattern=proposal --bail=1" --out <scratch>/mutants-opening-daemon --replace '    ...proposalSentences(release),' '' --replace '  return proposalRefusal(proposal);' '  return null;'
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (12.0s)
```

The case that holds the refusal on the daemon's side is the line the phase added to *refuses, before anything is pushed, written or kept*. That line went red against the same break: the press opened the release, and the case timed out at `test/daemon-releases.test.ts:241` waiting for the refusal.

```
agentic mutate src/daemon/release-opening.ts --timeout 1200 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts '--testNamePattern=refuses, before anything' --bail=1" --out <scratch>/mutants-opening-daemon-2 --replace '  return proposalRefusal(proposal);' '  return null;'
red: the cases failed against the mutation (exit 1) (37.3s)
```

The phase's runs, in `apps/desktop`, at `c28d75084`. The files of the unit suite are the 172 that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only 1d813fc7c c28d75084` lists, `<files>` below. The listing printed 239 files, and the other 67 are the built-app files:

```
pnpm run typecheck
> tsc --noEmit
```

It exited 0.

```
node scripts/test-in-electron.mjs <files>
 Test Files  172 passed (172)
```

The built-app files, which the listing names for any path the app's bundle reaches:

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  1 failed | 58 passed | 8 skipped (67)
```

The one case that failed was `apps/desktop/test/draft-releases-view.test.ts` *says in the dialog Open a release that a closed release's build waits as a draft*, with `timed out after 30000 ms waiting for the opener's address of the draft`. The run had waited 622.1 s for the machine's slots and ran five built-app files at once. That file's release literal leaves out the new field `proposal`, which the store reads as null, and the phase changed no code of the inbox's group of draft releases. Run again alone, the file passed:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts
 Test Files  1 passed (1)
```

So it failed in one run of two. The broad gate runs it again at the work item's first gate.

The files of the layer `daemon` the phase changed, slowed:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-releases.test.ts test/daemon-release-close.test.ts test/daemon-release-proposal.test.ts test/daemon-release-settle.test.ts
 Test Files  4 passed (4)
```

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
