# Phase 4: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

## What this phase found

### The frame before the build

The frame holds against the tree at `e61656e29` in every part phase 4 builds. Each path *Technical context* names for *Scope* items 5, 6 and 8 stands. The two correction rows of 2026-12-21 move the settle's worktree under the root of the ready worktrees. Phase 4 reads that place for A13: a worktree an earlier daemon left stands at `<worktrees root>/<the clone's folder name>/.owlery-settle-<8 hex digits>`.

`SettleJudgments` now keeps the last judgment of each release whatever it gave. `JudgmentEnd` is what the judgment's commit made, or `{ stopped }`, the sentence of a judgment that pushes nothing (A6, A8). `daemon-release-settle.ts#judgeSettle` gives that sentence at each read of the same tip, so no second session begins there (A7).

### Gaps filled

- **A step of git that fails.** A8 names a session that failed, was stopped or was refused, and says nothing of git. A worktree git did not make, a judgment's commit git did not make, and a read of the commit that failed now end the judgment with the sentence of A8 and git's words, and the tip is judged once, as A7 says of "a judgment of a tip that ended, whatever it gave". Before this phase they kept nothing, and the close's next timed read began another session. The reader is the proofer. The documents judged against are `frame/design.md` A7 and A8.
- **A6 where the judgment made no commit.** A6 reads the memos "at the judgment's commit". Where the session changed no path the commit takes, the memos are read at the tip, where a memo the settler was to rewrite still reads `old form` or `no block`, so the settle stops with A6's sentence. A11's removal alone on the tip would otherwise push a memo the settle was read for. The reader is the proofer. Judged against A6 and A11.
- **A10 where the person kept the release's merge.** A10's Given is a release whose merge the person gave Owlery. The settle reads whether the open pull request's branch holds a judgment's commit only there (`readSettleBranch`, one `ls-remote` and one fetch at a read), and says `settleSays.judged`. Where the person kept the release's merge, the sentence stays `settleSays.waits`, as phase 3 left it, and the read costs no git. The readers are the proofer and phase 5, whose documents say who merges. Judged against A10 and `docs/aicd.md` *What holds for every workflow* 7.
- **When the left worktrees are removed.** A13 says the next daemon removes the worktree "before it judges the tip". `SettleJudgments` removes them once for each clone while it lives, before its first judgment of that clone, and every judgment of the clone waits for that removal. A worktree is one an earlier daemon left where git lists it in the clone, its folder stands in that place, its name opens with `.owlery-settle-`, and its lock gives the reason `owlery settle worktree`. Git lists a worktree by its real path, so the place is compared with every link resolved. A daemon removes its own worktrees, so each listed before its first judgment is an earlier daemon's. The reader is the proofer. Judged against A13 and the correction row of *Scope* item 4.
- **The setting turned off and on (A7).** A read of a release whose repository's setting is off forgets the release's ended judgment (`daemon-release-close.ts#read`, `SettleJudgments.forget`). A judgment that runs is kept, so the setting turned off and on while a session works begins no second one beside it. The reader is the proofer. Judged against A7 and *Scope* item 5's "one judgment at a time for a release".

### The run on the real path, as built (*Scope* item 8)

`apps/desktop/test/role-session-settle.test.ts`, run by `pnpm run role:run:settle` in `apps/desktop`, beside `role:run:proposal`. The file runs nothing without `OWLERY_ROLE_RUN=settle`. Its choices, each a gap the plan's row leaves, for the orchestrator that takes the run and the proofer:

- **The remote and the clone.** The run makes a bare repository with `git clone --bare` of the checkout it stands in, clones that bare repository, fetches the checkout's `HEAD` into the clone, and pushes it as the release's branch. A clone of the checkout pushed to an empty bare repository would copy the whole history through a push.
- **The release and the setting.** The run writes the run folder's stores before the daemon starts: the clone as the repository with the setting on, one work item based on the release's branch whose pull request #1001 reads merged, and the release, with the person to merge it. No message opens a release whose work has already merged without GitHub. The person's merge keeps A10 apart from A3: the sentence held is `settleSays.waits(91, release/v0.0.0)`.
- **The version.** The release's version is `0.0.0`, a label of the run's own. The settle reads the release's directories from the tip and the tags, and its version only names the branch, the commit and the sentences. The test harness's reach guard refuses a read of `apps/desktop/package.json` that `scripts/suite-reads.mjs` does not list.
- **The stand-in and the store.** `test/release-settle-world.ts` gives the stand-in for `gh` as `settleGh` and the store as `workStore`, moved out of the world and `settling` with their text unchanged but for parameters, so the case files and the run write the same ones. The stored work item's title is now "The work of the release"; no case reads it (`grep -rn "The work of 0.8.0" apps/desktop/test` printed nothing). The moved helpers are held by the cases of `daemon-release-settle.test.ts` and `daemon-release-settle-judgment.test.ts`, which call them through `settling`.

A copy of the file with the fake adapter in place of Claude Code's, a settler that rewrote each memo of the release as `unverified: none`, added a line to `docs/architecture.md` and wrote `probe-note.txt`, ran once as `test_tmp_settle_run.test.ts` and was then moved to the scratch directory. It held each assertion, and its print named three directories whose memos read `old form` at the tip and `none` at the judgment's commit, one pull request opened, and the ledger entry of the stage `settle`:

```
node scripts/test-in-electron.mjs test/test_tmp_settle_run.test.ts --reporter=default
     ✓ runs the settler's session on this repository's released records, commits only the policy documents and the memos on the tip, puts the removal on it and opens one pull request whose body holds the settler's account (A3 to A5, H3 to H5)  3807ms
```

That run shows the run's harness with a stand-in for the session. The run with Claude Code is the orchestrator's, as `gaps.md` names it.

### Row 22 of *Alternatives considered*

Phase 4 changed no place outside the policy root that states what the work changes.

### What the next phase needs

- **The documents.** `docs/aicd.md` *What holds for every workflow* 7 and the sentence under the setting's box say that Owlery does not merge a settle a settler wrote into. The release's row now says it too (`settleSays.judged`).
- **The grant's refusal still names a work item.** Phase 3's record names it, and phase 4 leaves it.

### Each new case seen red, and each break

Every mutant below ran in `apps/desktop`, one batch at a time, with its output under `<scratch>/mutants-<name>`, `<scratch>` being this phase's scratch directory. `$D` was `node scripts/test-in-electron.mjs --bail=1 --testTimeout=20000 test/daemon-release-settle-judgment.test.ts`.

`daemon-release-settle-judgment.ts`: `forget` turned off, `forget` dropping a judgment that runs, the left worktrees' removal, the call of `clear`, the sentence of a failed session, the check of the session's state, the memos left unread, the read at the judgment's commit, the sentence of a thrown step, the worktree kept at the daemon's close, and the read again at a judgment's end. The second survived:

```
agentic mutate src/daemon/daemon-release-settle-judgment.ts --replace 'if (this.judgments.get(releaseId)?.end !== null) this.judgments.delete(releaseId);' 'if (false) this.judgments.delete(releaseId);' --replace 'if (this.judgments.get(releaseId)?.end !== null) this.judgments.delete(releaseId);' 'this.judgments.delete(releaseId);' --replace '          for (const worktree of left) await removeSettleWorktree(reach, worktree);' '' --replace '      await this.clear(reach);' '' --replace '        unfinished(session.info.error ?? "the settler'"'"'s session failed");' '' --replace 'if (session.info.state !== "finished") {' 'if (false) {' --replace 'judgment.end = unread.length > 0 ?' 'judgment.end = false ?' --replace 'const after = made.commit === null ? tip : await readJudgmentTip(reach.folder, made.commit, release.branch);' 'const after = tip;' --replace '      if (!this.closing.signal.aborted) unfinished(wordsOf(error));' '' --replace 'if (worktree !== null && !this.closing.signal.aborted) await removeSettleWorktree' 'if (worktree !== null) await removeSettleWorktree' --replace '      if (!this.closing.signal.aborted) this.uses.reread(release.id);' '' --tests "$D" --timeout 1500 --out <scratch>/mutants-judgments
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (295.7s)
```

Commit `240e6c439` added the case opening "begins no second session beside one that works while the setting is turned off and on". The break is red against it:

```
agentic mutate src/daemon/daemon-release-settle-judgment.ts --replace 'if (this.judgments.get(releaseId)?.end !== null) this.judgments.delete(releaseId);' 'this.judgments.delete(releaseId);' --tests "$D" --timeout 1500 --out <scratch>/mutants-judgments-2
red: the cases failed against the mutation (exit 1) (37.9s)
```

`daemon-release-settle.ts`: the stopped judgment's sentence, the read of a judged branch under Owlery's merge, the opening's sentence of a judged settle, and the account of the release's own judgment. The opening's sentence survived, since a later read gave the same sentence before the case looked:

```
agentic mutate src/daemon/daemon-release-settle.ts --replace '  if (end !== null && "stopped" in end) return end.stopped;' '' --replace 'if (owlery && found?.state === "open") holdsJudgment =' 'if (false) holdsJudgment =' --replace 'return pushed.judged === null ? settleSays.opened(opened.number, release.branch) : settleSays.judged(opened.number, release.branch);' 'return settleSays.opened(opened.number, release.branch);' --replace 'const own = made?.commit === judged ? made : null;' 'const own = null;' --tests "$D" --timeout 1500 --out <scratch>/mutants-daemon-settle
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (103.9s)
```

Commit `8f9c0f1c4` has the case opening "does not merge the settle's pull request a settler wrote into" hold every sentence the release's row carried. The break is red against it:

```
agentic mutate src/daemon/daemon-release-settle.ts --replace 'return pushed.judged === null ? settleSays.opened(opened.number, release.branch) : settleSays.judged(opened.number, release.branch);' 'return settleSays.opened(opened.number, release.branch);' --tests "$D" --timeout 1500 --out <scratch>/mutants-daemon-settle-2
red: the cases failed against the mutation (exit 1) (64.6s)
```

The seam of `daemon-release-close.ts#read` and `SettleJudgments.forget`:

```
agentic mutate src/daemon/daemon-release-close.ts --replace '      if (!reach.settles) this.judgments.forget(release.id);' '' --tests "$D" --timeout 1500 --out <scratch>/mutants-close
red: the cases failed against the mutation (exit 1) (54.0s)
```

The seam of `release-settle.ts#settleStep`'s new `judged`, which the logic case and the daemon's case read:

```
agentic mutate src/daemon/release-settle.ts --replace '    if (judged) return { does: "say", says: settleSays.judged(found.number, branch) };' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle.test.ts test/daemon-release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-step
red: the cases failed against the mutation (exit 1) (25.4s)
```

`release-settle-worktree.ts#leftSettleWorktrees`: the lock's reason, the name's prefix, the place, and the place's real path. The real path survived, since the case's folders hold no link:

```
agentic mutate src/daemon/release-settle-worktree.ts --replace '.filter((lines) => lines.includes(`locked ${SETTLE_WORKTREE_REASON}`))' '' --replace 'basename(path).startsWith(SETTLE_WORKTREE_PREFIX) && place.has(dirname(path))' 'place.has(dirname(path))' --replace 'basename(path).startsWith(SETTLE_WORKTREE_PREFIX) && place.has(dirname(path))' 'basename(path).startsWith(SETTLE_WORKTREE_PREFIX)' --replace '    each.add(realpathSync(path));' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-worktree.test.ts" --timeout 1500 --out <scratch>/mutants-worktree
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (10.3s)
```

A probe in the scratch directory showed that git lists a worktree made through a linked folder by its real path. Commit `8f9c0f1c4` has the case opening "lists the settle's worktrees a daemon left" read them through a link to the folder of worktrees. The break is red against it:

```
agentic mutate src/daemon/release-settle-worktree.ts --replace '    each.add(realpathSync(path));' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-worktree.test.ts" --timeout 1500 --out <scratch>/mutants-worktree-2
red: the cases failed against the mutation (exit 1) (5.3s)
```

`release-settle-judgment.ts#judgmentSays.unfinished`'s one full stop:

```
agentic mutate src/daemon/release-settle-judgment.ts --replace '${words.trim().replace(/\.+$/u, "")}' '${words}' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-sentence
red: the cases failed against the mutation (exit 1) (2.8s)
```

Phase 3's two survivors are answered here: the check of the session's state (`if (false) {` above, red against the case of a failed session) and the sentence of Owlery's merge (the read of a judged branch above, red against the case of A10).

### The runs of the phase

- `pnpm run typecheck` in `apps/desktop` at `8f9c0f1c4`: exit 0 (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `e61656e29` printed 628 test files. `apps/desktop/package.json` alone printed all 628, through `test/run-app.ts`, which copies it into the run's app folder, and phase 4 changed only its scripts by the line of `role:run:settle`. So, as phase 1 did for `scripts/suite-reads.mjs`, phase 4 took the 210 files the other paths printed, with the files `scripts/suite-reads.mjs` names as reading `apps/desktop/package.json` by name and `test/package.test.ts`: 215 files. `node scripts/test-in-electron.mjs <the 215 files>` in `apps/desktop` at `8f9c0f1c4` (executed) printed `Test Files  206 passed | 9 skipped (215)` and `Tests  2015 passed | 15 skipped (2030)`, and exit 0. The nine files skipped whole run only under a variable of their own (`docs/testing.md` *The layers*), `role-session-settle.test.ts` among them. The sandbox refused no file of the layers `daemon`, `pty` and `app`.
- No path of the change is one the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran over the tree.
- `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/test/role-bundle-texts.test.ts` alone, which this phase did not change.
- The run on the real path that phase 4's *Verified by* gives the orchestrator was not taken here: `gaps.md` names its command, its environment and its bound.
