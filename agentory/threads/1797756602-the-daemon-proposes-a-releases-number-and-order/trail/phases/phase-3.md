# Phase 3: 1797756602-the-daemon-proposes-a-releases-number-and-order

## What this phase found

### The frame before the build

The frame holds against the tree at `8d7973c5b`, as its two correction rows correct it, in every part phase 3 builds. The correction row at `340976fe5` has phase 3 list H4's messages in `apps/desktop/src/shared/protocol.ts` with a handler on each side, which this phase did. The row at `8d7973c5b` has A10's spent stage budget read as a session that stops at its limit, and the case of the session arms holds it so. Phase 2's record named one thing phase 3 had to build: a repository's removal stops no session of no work item, since `daemon-work-items.ts` finds the running sessions by work item. The subject stops the session of an ask itself at a removal (`ReleaseProposalSubject.dropped`, called from `daemon-repositories.ts#RepositoriesSubject.removeRepository`).

### Gaps of the frame the build filled

Each of these is judged against `frame/design.md` H1, H4 and A9 to A13. The proofer reads them.

- **Where an ask's connection is watched.** A13 says a closed connection stops the ask's session, and names no reader of it. The subject watches each asking client's socket once (`socket.once("close")`), and answers nothing on it, since nobody can read an answer.
- **How an issue of a proposal is read.** `apps/desktop/src/daemon/issues.ts#readProposedIssue` reads one issue with the form's fields and its body, and no comment (A2). It refuses a pull request's number with a sentence of the proposal's own. The read of a picked issue for a work item, `readPickedIssue`, asks for the comments too, and says a work item starts from an issue.
- **The sentences of a proposal the daemon makes none of.** They stand in `apps/desktop/src/daemon/release-proposal.ts` as `PROPOSAL_SAYS`, `PROPOSAL_STOPS` and `sessionEndSays`, beside the refusals of phase 1. The subject only chooses which to send. A sentence that ends a read carries the read's own clause, with its full stops taken off its end.
- **How the remote's last tag is read.** The daemon runs `git ls-remote --tags <remote>` in the main checkout, with `GIT_TERMINAL_PROMPT=0` so that git asks the person nothing. `lastTagOf` takes the highest tag that reads as a version of three whole numbers, and reads an annotated tag's peeled line as its tag. Of two tags of one version, it keeps the first listed. The remote is the one a release is pushed to (`daemon-releases.ts#releaseRemoteOf`). A clone with no remote, or with several and none named origin, gets a sentence of its own.
- **The daemon's close.** `daemon.ts#Daemon.close` enters a working session as stopped by the daemon and changes no session's state after that, so the session's `ended` never settles. The subject therefore waits for the first of the session's end and the ask's cut. Its `close` cuts every ask, which ends each git and `gh` call under way, waits for each ask to settle, and answers none. An ask that arrives after the close is answered nothing, not even an ask that A1 refuses unread, since a client's message can still reach the handlers while the close runs (`daemon-clients.ts` dispatches with no check of the close).
- **An ask cut while git names its repository** returns before it reads anything more. Without that check, an ask withdrawn at that moment would still take the place of another ask for the same repository.

### The rows of *Alternatives considered* left to the build

- **One call of `gh` for each picked issue.** The subject reads the issues one at a time, in the ask's order, each with `gh issue view <n> --json ...`. The first read that fails ends the ask with that issue's sentence, and no later issue is read. H1 bounds the issues of an ask.
- **Where the case of H5 stands.** In a file of its own, `apps/desktop/test/role-session-proposal.test.ts`, which `pnpm run role:run:proposal` runs. `apps/desktop/test/role-session.test.ts` already holds 872 lines and the cases of the chain's own roles. The case asks a daemon built from the app's bundle, on a run folder of its own, with the person's git configuration and not the suite's.
- **The files the work grows past the guide.** `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/src/renderer/renderer.ts`, 942 lines against 939 at the merge base: phase 3 added the window's handler of `releaseProposal`, which H4 asks for there. It also names `apps/desktop/test/role-bundle-texts.test.ts`, which phase 1 grew. The proofer judges both.

### Each new case seen red, and each break

`<scratch>` is the phase's scratch directory. Each run is from `apps/desktop`.

The cases of `apps/desktop/test/release-proposal.test.ts` that phase 3 added were seen red under each break of `lastTagOf`, of the clause and of the sentences:

```
agentic mutate src/daemon/release-proposal.ts --cwd . --tests "node scripts/test-in-electron.mjs test/release-proposal.test.ts --bail=1" --out <scratch>/mutants-rp --replace '(?:\^\{\})?$/u' '$/u' --replace '(last === null || above(version, last.version))' '(last === null || !above(last.version, version))' --replace '/^[^\t]*\trefs\/tags\/' '/^[^\t]*\trefs\/[a-z]+\/' --replace 'return last?.tag ?? null;' 'return last?.tag ?? "";' --replace 'text.replace(/\.+$/u, "")' 'text' --replace 'clause(info.error ?? "it gave no reason")' 'clause(info.error ?? "")' --replace 'if (info.stopped === "request") return' 'if (info.stopped === "limit") return' --replace 'if (!started) return' 'if (started) return' --replace '`Owlery could not read issue ${issueReference(number)}' '`Owlery could not read issue ${String(number)}' --replace '${names.join(", ")}' '${names.join(" ")}'
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (13.4s)
```

The case of `apps/desktop/test/issues.test.ts` that opens "reads an issue of a release's proposal" was seen red under each break of `readProposedIssue`:

```
agentic mutate src/daemon/issues.ts --cwd . --tests "node scripts/test-in-electron.mjs test/issues.test.ts --bail=1" --out <scratch>/mutants-is --replace 'export const PROPOSED_FIELDS = `${VIEW_FIELDS},body`;' 'export const PROPOSED_FIELDS = `${VIEW_FIELDS},body,comments`;' --replace '"--json", PROPOSED_FIELDS]' '"--json", VIEW_FIELDS]' --replace 'if (isRecord(value) && typeof value.url === "string" && namesPullRequest(value.url)) throw' 'if (false) throw' --replace 'body: isRecord(value) && typeof value.body === "string" ? value.body : "" };' 'body: isRecord(value) && typeof value.body === "string" ? value.body : "-" };' --replace '"read the picked issues", "ask for the proposal again"' '"read the issue", "create the work item again"'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (12.0s)
```

The cases of `apps/desktop/test/daemon-release-proposal.test.ts` were first broken in 18 places of `daemon-release-proposal.ts`, at commit `904be9d8b`. The breaks were: the replacement of an ask, the withdrawal's sentence, the removal, the closed connection, the stop of the session, the sentence of a cut, the check that a cut ask gets no second answer, the wait on the cut, the filter of closed releases, the ledger's costs, the clone with no remote, the last tag in the answer, whether the session started, the check of a closed daemon, the check of an ask cut while git names its repository, the refusal of A1, the refusal of a withdrawal of no ask, and the read of every picked issue. Two pairs span two lines of the file, so the block gives their text in angle brackets.

```
agentic mutate src/daemon/daemon-release-proposal.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-drp --replace 'if (other !== ask && other.repositoryId === repository.id) this.cut(' 'if (false) this.cut(' --replace 'this.cut(ask, PROPOSAL_SAYS.withdrawn, PROPOSAL_STOPS.withdrawn);' 'this.cut(ask, null, PROPOSAL_STOPS.withdrawn);' --replace 'if (ask.repositoryId === repositoryId) this.cut' 'if (ask.repositoryId !== repositoryId) this.cut' --replace 'socket.once("close", () => this.left(socket));' 'socket.once("close", () => undefined);' --replace 'void this.uses.roleSessions.stopHeadless(session, why, "request");' 'void why;' --replace 'if (says !== null) this.uses.send(' 'if (says === "") this.uses.send(' --replace 'if (!ask.cut.signal.aborted) this.uses.send(socket' 'this.uses.send(socket' --replace 'await Promise.race([session.ended, firedOf(ask.cut.signal)]);' 'await session.ended;' --replace 'release.repositoryId === repository.id && release.state !== "closed"' 'release.repositoryId === repository.id' --replace 'routeHistory(this.uses.ledger.ofRepository(repository.folder), repository.folder, NO_WORK_ITEM)' 'routeHistory([], repository.folder, NO_WORK_ITEM)' --replace 'if (names.length === 0) throw new Refused(PROPOSAL_SAYS.noRemote);' '' --replace '...read.proposal, lastTag, session' '...read.proposal, lastTag: null, session' --replace '(await session.started) !== undefined' 'true' --replace '<the check of a closed daemon and the line after it>' '<the line after it alone>' --replace '<the check of an ask cut while git names its repository and the line after it>' '<the line after it alone>' --replace 'const refused = askRefused((message as { issues?: unknown }).issues);' 'const refused = null as string | null;' --replace 'if (ask === undefined) {' 'if (false as boolean) {' --replace 'for (const number of message.issues) {' 'for (const number of message.issues.slice(1)) {'
agentic mutate: 18 mutants, 13 red, 5 SURVIVED, 0 with no verdict (409.4s)
```

The five that survived were the check that a cut ask gets no second answer, the filter of closed releases, the ledger's costs, the check of a closed daemon, and the check of an ask cut while git names its repository. The cases then gained what holds each, committed before the next run. The cases of A12 and A13 count each ask's answers. The case of A9 starts its daemon with a release whose opening stopped, a closed release and a release of a repository the daemon does not keep, and writes an earlier work item's entry to the ledger. A describe of the subject called on its own holds the two checks that no daemon's case can wait for. The second run broke the five again, with a sixth break that drops the repository from the filter of releases:

```
agentic mutate src/daemon/daemon-release-proposal.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-drp-2 --replace 'if (!ask.cut.signal.aborted) this.uses.send(socket' 'this.uses.send(socket' --replace 'release.repositoryId === repository.id && release.state !== "closed"' 'release.repositoryId === repository.id' --replace 'routeHistory(this.uses.ledger.ofRepository(repository.folder), repository.folder, NO_WORK_ITEM)' 'routeHistory([], repository.folder, NO_WORK_ITEM)' --replace '<the check of a closed daemon and the line after it>' '<the line after it alone>' --replace '<the check of an ask cut while git names its repository and the line after it>' '<the line after it alone>' --replace 'release.repositoryId === repository.id && release.state' 'true && release.state'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (47.5s)
```

At that run, a case of the subject alone held the releases and the costs. It was then removed, because the case of A9 now holds both through the daemon. The three breaks of the filter and the costs were run again against the cases as committed:

```
agentic mutate src/daemon/daemon-release-proposal.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-drp-3 --replace 'release.repositoryId === repository.id && release.state !== "closed"' 'release.repositoryId === repository.id' --replace 'release.repositoryId === repository.id && release.state' 'true && release.state' --replace 'routeHistory(this.uses.ledger.ofRepository(repository.folder), repository.folder, NO_WORK_ITEM)' 'routeHistory([], repository.folder, NO_WORK_ITEM)'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (13.4s)
```

The seams the change touched were each broken once against the same file. These were the daemon's close of the subject, the removal's call of `dropped`, the handler of `withdrawProposal`, and in the wiring the releases, the removal and the ledger given to the subject. The four seams outside the wiring were broken at `0c82a1d43`. The releases' wiring survived a first run at that commit, before the case of A9 started its daemon with releases. The ledger's wiring survived a second run at `b5b50d435`, before that case wrote an entry to the ledger. The run of the wiring below is the one at `ef8722d6d`.

```
agentic mutate src/daemon/daemon.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-daemon --replace 'const proposing = this.parts.releaseProposal.close();' 'const proposing = Promise.resolve();'
red: the cases failed against the mutation (exit 1) (13.4s)
```

```
agentic mutate src/daemon/daemon-repositories.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-repositories --replace 'this.releaseProposal.dropped(repository.id);' ''
red: the cases failed against the mutation (exit 1) (43.4s)
```

```
agentic mutate src/daemon/daemon-handlers.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-handlers --replace 'withdrawProposal: (socket, message) =>' 'withdrawProposalX: (socket, message) =>'
red: the cases failed against the mutation (exit 1) (43.1s)
```

```
agentic mutate src/daemon/daemon-wiring-work-items.ts --cwd . --timeout 240 --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail=1" --out <scratch>/mutants-wiring-3 --replace 'releases: () => parts.releases.releases.releases(),' 'releases: () => [],' --replace 'releaseProposal: { dropped: (repositoryId) => parts.releaseProposal.dropped(repositoryId) },' 'releaseProposal: { dropped: () => undefined },' --replace 'ledger: parts.ledger, releases:' 'ledger: { ofRepository: () => [] }, releases:'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (47.6s)
```

The window's handler of `releaseProposal` in `apps/desktop/src/renderer/renderer.ts` does nothing until #1677, so no case holds it, and the typecheck holds that the window has one. The GIT_TERMINAL_PROMPT setting of the subject's git was not broken: no case can make git prompt, since the daemon's git has no terminal. The case of A15 in `apps/desktop/test/role-session-proposal.test.ts` has not been seen red. Its first run is the orchestrator's run on the real path, which `gaps.md` names.

### The runs of the phase boundary

This is the plan's last phase. So its set is the test files it changed, and the cases its plan row names, which are the case of A15 alone. The files that read a changed path, 620 of them since `apps/desktop/src/shared/protocol.ts` and `apps/desktop/src/daemon/daemon.ts` changed, are the broad run's. `node scripts/gate.mjs` runs every test file at a work item's first gate, built-app files among them. Each run below is from `apps/desktop` but the last, and each exited 0.

```
pnpm run typecheck
> tsc --noEmit
```

```
node scripts/test-in-electron.mjs test/release-proposal.test.ts test/issues.test.ts test/daemon-release-proposal.test.ts
      Tests  34 passed (34)
```

The two files of the layers `process` and `daemon` the phase added or changed ran slowed once:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/issues.test.ts test/daemon-release-proposal.test.ts
      Tests  17 passed (17)
```

The file of the layer `app` that the phase added ran under the built-app suite, and skipped its one case, as it does without `OWLERY_ROLE_RUN=proposal`:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app test/role-session-proposal.test.ts
      Tests  1 skipped (1)
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken. `apps/desktop/test/theme-controls.test.ts` fails at the base, as `trail/phases/phase-1.md` found. Phase 3 did not run it, since the broad run reads it.
