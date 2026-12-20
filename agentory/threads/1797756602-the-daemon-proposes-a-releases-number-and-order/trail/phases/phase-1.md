# Phase 1: 1797756602-the-daemon-proposes-a-releases-number-and-order

## What this phase found

### The frame before the build

The frame holds against the tree at `18d93cb5e` in every part phase 1 builds, with one exception, the listing of *Scope* item 4 below. Each path the plan's *Technical context* names for phase 1 stands. `apps/desktop/src/daemon/record-blocks.ts` held no key `number:`, `track:` or `moves:` (G15). The orchestrator's definition and the role bundle's README held the counted sentences G13 names. The plan's *Judgments of the run* holds no correction row, so the frame was read as its sections state.

### A departure: the messages of H4 are not yet listed in `protocol.ts`

*Scope* item 4 has `apps/desktop/src/shared/protocol.ts` list the messages of H4 among the messages of a client and of the daemon. Phase 1 writes the messages in their own module, `apps/desktop/src/shared/protocol-release-proposal.ts`, as the shapes of H4 the plan's row names. It does not list them in `protocol.ts`.

The grounds are two tables whose keys are the listed messages. `apps/desktop/src/daemon/daemon-handlers.ts#Handlers` is `{ readonly [K in Exclude<MessageKind, "hello">]: Handler<K> }`, so a `proposeRelease` or a `withdrawProposal` listed in `ClientMessage` fails the typecheck until the daemon's table holds a handler of it. `apps/desktop/src/renderer/renderer.ts`'s `Handlers` is `{ [Kind in ServerMessage["type"]]: ... }`, so a `releaseProposal` listed in `ServerMessage` fails it until the window's table holds a handler of it. The daemon's handler is phase 3's subject (*Scope* item 7). A handler written in phase 1 would be a stub in the daemon's dispatch, which `skills/implement/SKILL.md` *The build holds to the request* forbids. The window's handler is the second part's, issue #1677.

What the next phase needs: phase 3 lists `ProposeRelease` and `WithdrawProposal` in `ClientMessage` with the daemon's handlers. Listing `ReleaseProposal` in `ServerMessage` also asks `renderer.ts`'s `HANDLERS` for a handler of `releaseProposal`, which no part of the window reads before #1677. The frame decides neither where that handler stands nor what it does, so it is a gap for the orchestrator to decide before phase 3. Judged against `frame/design.md` *Scope* item 4 and H4, and `skills/implement/SKILL.md` *The frame is judged before it is built to*.

### A reading of *Scope* item 1: which sentences of a refusal stand in `release-proposal.ts`

*Scope* item 1 puts "each sentence of a refusal" in `apps/desktop/src/daemon/release-proposal.ts`, after the decisions it lists: A1, the set of A2, the prompt of A3 and the reading of A4 and A5. Phase 1 reads it as the refusals of those decisions: the ask's sentences of A1, and the reading's sentence of A5, which `unreadSays` composes as `The orchestrator's answer gives no proposal: <why>.` The sentences of A10, A12 and A13 name a repository, a remote, a read of `gh`, a budget, a session and an ask that phase 3's subject reads or starts, so they stand with phase 3's build, in this module or its own. Judged against `frame/design.md` *Scope* items 1 and 7, and the *Phases* rows of phases 1 and 3.

### Decisions settled while writing the code, for phase 3 and for the framers H1 names

- **The two units of H1 that take a set and no issue** are `release-proposal.ts#changesShown`, the prompt's part on a set, and `release-proposal.ts#numberOf`, the reading of the `number:` block against a set's references. `tracksOf` takes references too. `changesOf` turns issues into an opening's set, and `proposalOf` reads an opening's answer into the `Proposal` of `protocol-release-proposal.ts`. The case "reads the number of a set whose references are no issues' (H1)" of `apps/desktop/test/release-proposal.test.ts` holds that a set of commits reads as it stands.
- **`moves:` is a line the release's block holds once**, as H2 gives the block's three lines. A caller whose set names no change that moves the version, as the judgment at the cut, decides the block it reads in its own frame, as H2's *Read by* cell says.
- **A body with no line end inside its first 4,000 bytes** is cut at the last whole character inside them, and the sentence after it says so. A2 names the last line end, and such a body has none inside the bound. No other program reads the prompt's text, so the choice is the build's, as `skills/implement/SKILL.md` *The frame is judged before it is built to* states. A line end written `\r\n` is cut before its `\r`.
- **What phase 3 passes `proposalPrompt`**: `costs` are the lines `chain/judgments.ts#routeHistory(entries, repo, 0)` gives, since no work item carries the id 0 (G2) and so the call leaves none out. `held` is the versions of the repository's releases that are not `closed`. `lastTag` is the remote's tag that reads as the highest version, or null. `askRefused` takes the message's `issues` as it arrived, before anything is read.
- **`release-latest.ts#above`** is exported for `numberOf`, which compares a proposed version with the last tag by it. Its body is unchanged.

### The rows of *Alternatives considered* left to the build

- **The places outside `docs/` that count the orchestrator's judgments.** The search `git grep -n -i -E "(four|five|six) (judg|forms)|one of (four|five)|judgments? (the daemon|of its orchestrator)|orchestrator agent for|the orchestrator's judgments" -- . ':!agentory'`, run at `18d93cb5e` before any edit, printed the places. Phase 1 changed each one that counts the judgments: the definition's frontmatter, *Job* and *Order of work* step 4 and its *The six forms of an answer*, the README's bullet on what the bundle leaves out, and the cases of `apps/desktop/test/role-bundle-texts.test.ts` that hold those sentences, with its case's title. It kept four places, each for its reason. `apps/desktop/src/daemon/chain/judgments.ts:1` lists that module's units and counts no judgment. `apps/desktop/test/chain-routing.test.ts:276` counts the four routes. The list of `gone` words at `apps/desktop/test/role-bundle-texts.test.ts:669` holds "one of four judgments" as a sentence that must not stand. `docs/architecture.md:438` is the operation of *Rule changes* that phase 3 writes. The places that say a headless session or a ledger's entry belongs to a work item are phase 2's. The proofer reads this list.
- **Whether a file the work grows stays whole past the guide.** `apps/desktop/test/role-bundle-texts.test.ts` holds 823 lines after phase 1, past the guide of 800 and under the limit of 1,000 of `scripts/file-sizes.mjs`. A14's case stands there, as *Scope* item 3 names, beside the other cases of the orchestrator's definition, and the file still holds one subject, the texts of the role bundle. `apps/desktop/src/daemon/record-blocks.ts` holds 763 lines, under the guide. The proofer reads both through `node scripts/file-sizes-notice.mjs --grew <base>`.

### Each new case seen red, and each break

Each case of `apps/desktop/test/release-proposal.test.ts` was seen red under a break of the unit it covers, in two calls over `apps/desktop/src/daemon/release-proposal.ts` in `apps/desktop`. Each break named one guard: each refusal of `askRefused`, the bound and the two cuts of `bodyGiven`, the cut set of `changesOf` and its reference, each absent input's sentence of `proposalPrompt` and of `changesShown`, each defect of `numberOf` and of `tracksOf`, the order of the tracks, the issue that moves the version, and the catch of a refused block. `<scratch>` is the phase's scratch directory.

```
agentic mutate src/daemon/release-proposal.ts --replace 'if (!Array.isArray(issues)) return' 'if (false) return' --replace 'if (issues.length === 0) return' 'if (false) return' --replace 'issues.length > PROPOSAL_ISSUES)' 'issues.length > PROPOSAL_ISSUES + 1)' --replace '|| value < 1)' '|| value < 0)' --replace '!Number.isSafeInteger(value)' '!Number.isFinite(value)' --replace 'if (seen.has(value)) return' 'if (false) return' --replace 'if (bytes <= BODY_BYTES) return body;' 'if (bytes < BODY_BYTES) return body;' --replace '.replace(/\r$/u, "")' '' --replace 'const end = head.lastIndexOf("\n");' 'const end = head.indexOf("\n");' --replace 'if (held > BODY_BYTES) break;' 'if (held > BODY_BYTES + 3) break;' --replace 'text: bodyGiven(body)' 'text: body' --replace 'reference: issueReference(number)' 'reference: String(number)' --replace 'labels.length === 0 ? "none"' 'labels.length === 9 ? "none"' --replace '...(text === "" ?' '...(text === "x" ?' --replace 'given.lastTag === null ? "- The' 'given.lastTag !== null ? "- The' --replace 'given.held.length === 0' 'given.held.length === 9' --replace 'given.costs.length === 0 ?' 'given.costs.length === 9 ?' --replace 'given.changes.length === 1 ?' 'given.changes.length === 9 ?' --replace 'if (blocks.length > 1) return' 'if (blocks.length > 2) return' --replace 'if (!isReleaseVersion(version)) return' 'if (false) return' --replace 'if (last !== null) {' 'if (false) {' --replace 'if (!above(proposed, last)) return' 'if (false) return' --replace 'if (given.held.includes(version)) return' 'if (false) return' --replace 'if (!given.references.includes(moves)) return' 'if (false) return' --replace 'if (!references.includes(reference)) return' 'if (false) return' --replace 'if (named.has(reference)) return' 'if (false) return' --replace 'if (missing !== undefined) return' 'if (false) return' --replace '.sort(([a], [b]) => a - b)' '.sort(([a], [b]) => b - a)' --replace 'versionMove: issue(number.read.moves)' 'versionMove: 0' --replace 'if (error instanceof ChainStop) return error.message;' '' --replace 'Number(reference.slice(1))' 'Number(reference.slice(0))' --replace 'if (block === undefined) return' 'if (false) return' --tests "node scripts/test-in-electron.mjs test/release-proposal.test.ts" --out "<scratch>/mutants-release-proposal"
agentic mutate: 32 mutants, 32 red, 0 SURVIVED, 0 with no verdict (42.4s)
```

The second call broke the guards that the cases of the bound taken whole, of a remote with no tag (A11) and of a set of commits (H1) hold, each case of which the first call left green.

```
agentic mutate src/daemon/release-proposal.ts --replace 'issues.length > PROPOSAL_ISSUES)' 'issues.length >= PROPOSAL_ISSUES)' --replace 'const last = given.lastTag === null ? null : versionOf(given.lastTag);' 'const last = versionOf(given.lastTag ?? "0.0.0");' --replace 'if (!given.references.includes(moves)) return' 'if (!moves.startsWith("#") || !given.references.includes(moves)) return' --replace 'if (!references.includes(reference)) return' 'if (!reference.startsWith("#") || !references.includes(reference)) return' --tests "node scripts/test-in-electron.mjs test/release-proposal.test.ts" --out "<scratch>/mutants-release-proposal-2"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (12.7s)
```

The case of `apps/desktop/test/record-blocks-text.test.ts` that opens "reads a release's proposal as one block of the number" was seen red under each break of the two kinds of `apps/desktop/src/daemon/record-blocks.ts`: a track's number, a reference of one word, the count of `moves:` and a number of one word. The first run of these breaks left the last one green, and the case gained the refusal of `number: 0.15 or 0.16`, committed before this run.

```
agentic mutate src/daemon/record-blocks.ts --replace '["track:", spec(`(?<track>${ID})`' '["track:", spec(`(?<track>[0-9]+)`' --replace 'const REFERENCE = `${NOT_SPACE}+`;' 'const REFERENCE = `.+`;' --replace '["moves:", spec(REFERENCE, "one"' '["moves:", spec(REFERENCE, "at most one"' --replace '["number:", spec(`${NOT_SPACE}+`, "one"' '["number:", spec(`.+`, "one"' --tests "node scripts/test-in-electron.mjs test/record-blocks-text.test.ts test/release-proposal.test.ts" --out "<scratch>/mutants-record-blocks-3"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.4s)
```

The case of `apps/desktop/test/role-bundle-texts.test.ts` that opens "holds the orchestrator's judgment of a release's proposal" was seen red under three breaks of the definition's example, its version, its `moves:` line and a change's reference. The case that opens "holds the orchestrator's definition for its six judgments" holds the seam of the counted judgments, and the fourth break, the definition's count put back to five, turned it red.

```
agentic mutate role-bundle/agents/orchestrator.md --replace 'moves: #41' 'moves: #42' --replace 'number: 0.15.0' 'number: 0.14.0' --replace 'issue: #43' 'issue: #44' --replace 'skips a stage. Your prompt asks one of six judgments' 'skips a stage. Your prompt asks one of five judgments' --tests "node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts" --out "<scratch>/mutants-orchestrator-3"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

The seam of the README's sentence of the judgments, held by the same two cases, was broken at its changed end and at the proposal's name, and each break turned a case red.

```
agentic mutate role-bundle/README.md --replace 'which the daemon alone asks, in the chain it runs; and' 'which the daemon alone asks, in the chain it runs. And' --replace 'and a release'"'"'s proposal, the number the release is planned to take' 'and a release'"'"'s plan, the number the release is planned to take' --tests "node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts" --out "<scratch>/mutants-readme"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

### The runs of the phase boundary

The typecheck of the project, in `apps/desktop`:

```
pnpm run typecheck
> tsc --noEmit
```

It exited 0. The test files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed were 368: 302 of the layers `logic`, `process`, `daemon` and `pty`, which hold `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts`, the files that read the tree whole, and 66 of the layer `app`. The 302 ran in one call in `apps/desktop`, `<list>` being the file that holds them; the line quoted is the run's summary, since the lines after it are the run's times and the path of its record of failures.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list>)
      Tests  1 failed | 3870 passed | 7 skipped (3878)
```

The case that failed is in `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, which phase 1 did not change: "archives a work item whose pane runs only where the archive names the pane ...", with `AssertionError: expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`. It reads a pane's replay after a restore, and no path phase 1 changed holds a pane's output. The file passed when run again alone at the same head:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts
      Tests  8 passed (8)
```

So it failed in one run of two, and phase 1 does not chase it.

The 66 built-app files ran in one batch in `apps/desktop`:

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  1 failed | 435 passed | 13 skipped (449)
```

The case that failed is in `apps/desktop/test/theme-controls.test.ts`, which phase 1 did not change: "adds an account at one press of Add an account, with no field to fill ...", where the account's row read `Signed in, the login may have ended` and the case expects a row that opens `Signed in, the login ends in `. It failed again when run alone at the same head:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts
      Tests  1 failed | 10 passed (11)
```

So it was run with the base's code: the paths `apps/desktop/src` and `apps/desktop/role-bundle` as `18d93cb5e` holds them, through a scratch index as `skills/agent-contract/SKILL.md` rule 22 gives the forms, `<index>` being a file of the scratch directory, with the two records of this phase set aside in the scratch directory for the run so that the tree was clean.

```
GIT_INDEX_FILE=<index> git -C <root> read-tree HEAD
GIT_INDEX_FILE=<index> git -C <root> restore --source=18d93cb5e --staged --worktree -- apps/desktop/src apps/desktop/role-bundle
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts
      Tests  1 failed | 10 passed (11)
GIT_INDEX_FILE=<index> git -C <root> restore --source=HEAD --staged --worktree -- apps/desktop/src apps/desktop/role-bundle
```

It failed there with the same message, so it fails on the base too, and phase 1 does not chase it.

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
