# Phase 1: 1797542315-a-failed-body-rewrite-is-only-logged

## What this phase found

**The frame was read against the tree after the merge of `origin/release/v0.10.2` (`8438013c6`), and two of its statements no longer hold there.** Both changes came with that merge. `5ffeda861` (#1492) made `followHead` ask git for the branch's head where the daemon's reading of the branch is missing or stands at another head than GitHub's. `132afee09` (#1506, issue #1463) made `adopt` store `pushed` as the empty string and call `followHead` before it stores. `git merge-base --is-ancestor` exits 0 for each against HEAD.

- **Departure: S4's sentence that the look's adoption stores no sentence, and G5's account of the adoption, do not hold at HEAD.** `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.adopt` now passes the pull request it found through `followHead`, so an adoption whose rewrite was owed and did not go stores the sentence. The build follows *Scope* out item 4 of `frame/design.md`, which says that where #1463 makes the watch rewrite such a body, this work stores the outcome as any other. The build adds no code for it: the sentence reaches the adoption's store through `followHead`. The pull request stage and a person's open press still store a fresh pull request with none. Judged against `frame/design.md` *Scope* out item 4 and `skills/implement/SKILL.md` *The frame is judged before it is built to*. The orchestrator writes the correction row.
- **Gap filled: an outcome G3 does not list.** At HEAD, `followHead` gives up after `rewriteOf` answered with a rewrite where git names another head than GitHub's for the branch, or none. The build stores no sentence there: the branch no longer stands at GitHub's head, so no rewrite is owed at that head, as S4 says of a head whose reading does not hold it cleared. Where git was asked before `rewriteOf` and named another head, the reading is undefined and `rewriteOf` owes nothing, so both places answer alike. The proofer of the next round and the framer read this. Judged against `frame/design.md` S4 and `skills/implement/SKILL.md` *The frame is judged before it is built to*.
- **S4's example "a head the daemon's last read of the branch did not find" no longer owes no rewrite at HEAD by itself.** Where the daemon's reading stands at another head and git says the branch stands at GitHub's head with a cleared inspection, `followHead` owes the rewrite. The build stores the sentence wherever `rewriteOf`'s conditions before its rest wait hold, with the reading `followHead` gives it. This is a name for the orchestrator to fold into S4.

**#1463's change does not already do what this issue asks.** `apps/desktop/src/shared/merge-offer.ts#bodyStaleSays` says that the body does not carry the inspection cleared at GitHub's head, so "Merge" is refused. It says nothing of why the watch did not rewrite the body. The sentence this phase adds stands under the pull request beside it (read).

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The words of each sentence: `Owlery did not rewrite the pull request's body for its head on GitHub, \`<7 characters>\`, so the body does not carry the inspection cleared there: <why>.` The `<why>` part is the failed step's own sentence, `gh`'s first line where `gh` failed. For a missing directory it is "the worktree holds no one directory of the work item's records that names the branch". For a count it is "GitHub lists 2 open pull requests of the branch, and Owlery rewrites the body only where it lists one", or "no open pull request" for none. `apps/desktop/src/daemon/pull-request-watch.ts#rewriteFailureSays` holds them, and `apps/desktop/test/pull-request-watch.test.ts` pins each. Phase 2's shot shows them as they stand.
- The view draws the sentence in an element of its own, `#pull-request-rewrite-failure`, right after `#pull-request-failure` in `apps/desktop/src/renderer/index.html`, with the same rule of ink, wrap and selection. Its own element keeps each sentence whole and one per line, as the rule change of `docs/design.md` *Components and their states* states them.
- Further places that state what a failed rewrite does, beyond those *Scope* item 5 names: the docstring of `adopt` in `apps/desktop/src/daemon/daemon-pull-request.ts` now says the adoption stores why where its write did not go. The search was `git grep -n -i -e "rewrit.*body" -e "body.*rewrit" -e "followHead" -e "followCleared" HEAD -- apps/desktop/src docs/*.md README.md apps/desktop/test`, which printed 83 lines with HEAD at `914c54fb0`. It searches wordings, so it is a sample (contract rule 12). Among the lines outside the files the phase changed, none says that a failed rewrite is only logged or omits the stored sentence where it says what a failed rewrite does. The proofer of the next round reads this.

**Decisions settled while writing the code.**

- `rewriteOf` keeps its signature and its cases. Its conditions before the rest wait, and the rest wait, moved into two private helpers that `unrewrittenSays` shares. So the sentence of a read that tries no rewrite is decided from the same conditions, with no second read of the directory. `unrewrittenSays` gives the sentence of a missing directory where the read owes a rewrite and does not rest, the one other way `rewriteOf` gives none. Judged against `frame/plan.md` *Alternatives considered*, the row that puts the sentence and its decision among the watch's decisions, and S7, whose verifiable cell keeps the existing cases of `apps/desktop/test/pull-request-watch.test.ts` as they stand.
- `follows` holds the failed try's sentence beside its head and clock (`SaidRewrite`), so each read within the rest wait stores that sentence again without asking `gh` (S1, S7).
- `followCleared` in `apps/desktop/src/daemon/pull-request-send.ts` answers how many open pull requests it listed, where it answered whether it sent. S3's sentence needs the count, and `followHead` is its one caller.
- `PullRequestFacts` gains `rewriteFailure`, so the two existing cases of `apps/desktop/test/view-line.test.ts` that compare the whole facts of a pull request with no sentence now name `rewriteFailure: ""` beside `failure: ""`. Their other assertions stand as they were.
- A read of the watch drops `rewriteFailure` of the pull request before it, as it drops `held`, and `followHead` sets it again only where the read owes a rewrite that did not go (S4). A read that fails keeps the pull request before it whole, so the sentence stands beside the failed read's (S5).

**For phase 2.** No case of phase 1 draws `#pull-request-rewrite-failure`: no test file reads the elements of the pull request section of `apps/desktop/src/renderer/index.html` (`grep -rln "pull-request-failure\|pull-request-held" test scripts` in `apps/desktop` printed nothing). Phase 2's screenshot of S9 is the first run that shows the line `apps/desktop/src/renderer/column.ts` adds.

**Mutation claims.** Each was run after the commit that holds the code, as typed in `apps/desktop`, with `<scratch>` the crafter's scratch directory of this phase. Each new case was shown red by one of them, with the guard it names broken alone where the case asserts that something is not stored or not shown.

The watch's new units: the full stop taken off a failed step's sentence, the words of a missing directory, the count of none, the head's seven characters, the guard of `unrewrittenSays` that owes no rewrite (the case "stores none where the read owes no rewrite at GitHub's head" alone fails on it), the rest wait of `unrewrittenSays`, and the two conditions `rewriteOf` now takes from its helpers, the cleared inspection and the rest wait's bound, which are seams the refactor touches and which the cases of `rewriteOf` in `apps/desktop/test/pull-request-watch.test.ts` hold:

```
agentic mutate src/daemon/pull-request-watch.ts --replace ': String(why.failed)).replace(/\.+$/u, "")' ': String(why.failed))' --replace '"the worktree holds no one directory of the work item'"'"'s records that names the branch"' '"no directory"' --replace 'why.listed === 0 ? "no open pull request"' 'why.listed < 0 ? "no open pull request"' --replace '\`${head.slice(0, 7)}\`, so the body' '\`${head}\`, so the body' --replace '  if (!rewriteOwed(read, branch, reads.reading)) return undefined;' '' --replace 'if (reads.failed !== undefined && rests(read.head, reads)) return reads.failed.says;' 'if (reads.failed !== undefined) return reads.failed.says;' --replace 'reading?.head === read.head && reading.inspection?.state === "cleared";' 'reading?.head === read.head;' --replace 'reads.now - reads.failed.at < reads.restMs' 'reads.now - reads.failed.at <= reads.restMs' --tests "node scripts/test-in-electron.mjs test/pull-request-watch.test.ts" --out "<scratch>/mutants-watch"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

The view's words: the guard that reads the sentence on an open pull request alone (the case "says under an open pull request ..." fails on it), and the sentence itself:

```
agentic mutate src/renderer/view/facts.ts --replace 'rewriteFailure: pullRequest.state === "open" ? (pullRequest.rewriteFailure ?? "") : "",' 'rewriteFailure: pullRequest.rewriteFailure ?? "",' --replace 'rewriteFailure: pullRequest.state === "open" ? (pullRequest.rewriteFailure ?? "") : "",' 'rewriteFailure: "",' --tests "node scripts/test-in-electron.mjs test/view-line.test.ts" --out "<scratch>/mutants-facts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

The store's reader and copier, `isPullRequest` and `pullRequestOf` in `apps/desktop/src/daemon/github.ts`: the copy left out, a null copied, the check left out, and a null refused:

```
agentic mutate src/daemon/github.ts --replace '...(typeof rewriteFailure === "string" ? { rewriteFailure } : {}), ' '' --replace '...(typeof rewriteFailure === "string" ? { rewriteFailure } : {}), ' 'rewriteFailure, ' --replace '    (value.rewriteFailure === undefined || value.rewriteFailure === null || typeof value.rewriteFailure === "string") &&\n' '' --replace ' || value.rewriteFailure === null || ' ' || ' --tests "node scripts/test-in-electron.mjs test/repositories.test.ts" --out "<scratch>/mutants-github"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The daemon's store in `followHead` and `readPullRequest`: the sentence of a failed step left out of the read that tried, the count's sentence left out, the drop of the sentence before a read left out (a seam of `readPullRequest`), the rest wait's sentence left out, and the sentence `follows` keeps emptied. The first survived this batch: the next read within the rest wait stored the sentence from `follows`, so the case read it there. The case "stores why the watch's rewrite did not go where gh pr edit refused it ..." was then rewritten to hold the next read's `gh pr view` until the read that tried had stored, in `914c54fb0`, and the second command shows the first mutant red after it, on the line that waits for the sentence:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace '      return { ...read, rewriteFailure: says };\n    } finally {' '      return read;\n    } finally {' --replace ': { ...read, rewriteFailure: rewriteFailureSays(read.head, { listed }) };' ': read;' --replace 'rewriteFailure: _____, ...kept } = before;' '...kept } = before;' --replace 'return says === undefined ? read : { ...read, rewriteFailure: says };' 'return read;' --replace 'this.follows.set(item.id, { head: read.head, at: Date.now(), says });' 'this.follows.set(item.id, { head: read.head, at: Date.now(), says: "" });' --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts" --out "<scratch>/mutants-daemon"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (184.7s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --replace '      return { ...read, rewriteFailure: says };\n    } finally {' '      return read;\n    } finally {' --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 1435" --out "<scratch>/mutants-daemon-2"
red: the cases failed against the mutation (exit 1) (49.9s)
```

The seam of `followCleared`'s answer, whose type changed: a body sent read as none listed, and a count other than one read as sent. In the first call the second mutant waited for the machine's slots behind other worktrees' runs past the bound of 300 s and gave no verdict, so the second call ran it again with a longer bound. There it failed the case "has the watch rewrite the body of a pull request the press opened ..." on its assertion that `pushed` is not the cleared head while the branch has a second open pull request:

```
agentic mutate src/daemon/pull-request-send.ts --replace '  await replaceSections(given.cli, given.worktree, given.head, open, await given.body(), given.bodyFile);\n  return 1;' '  await replaceSections(given.cli, given.worktree, given.head, open, await given.body(), given.bodyFile);\n  return 0;' --replace 'if (listed.length !== 1 || open === undefined) return listed.length;' 'if (listed.length !== 1 || open === undefined) return 1;' --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t rewrite" --out "<scratch>/mutants-send"
agentic mutate: 2 mutants, 1 red, 0 SURVIVED, 1 with no verdict (454.0s)
```

```
agentic mutate src/daemon/pull-request-send.ts --timeout 1200 --replace 'if (listed.length !== 1 || open === undefined) return listed.length;' 'if (listed.length !== 1 || open === undefined) return 1;' --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t rewrite" --out "<scratch>/mutants-send-2"
red: the cases failed against the mutation (exit 1) (494.2s)
```

A line break inside a quoted argument of the commands above is written `\n`. The `red:` line of a single mutant is the verdict line `agentic mutate` prints before the cases' output.

**Runs of the phase, at `914c54fb0`, in `apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs`, run from the repository's top over the phase's paths (the source, `index.html`, the four documents and the four test files changed), printed 242 test files. 60 of them are built-app files, which ran in one batch under `test:app`, as `docs/testing.md` *The runs of a work item* states. The other 182 ran under the launcher, with `<scratch>/nonapp.txt` holding their paths:

```
node scripts/test-in-electron.mjs $(cat <scratch>/nonapp.txt)
  logic, process, daemon, pty: 231.8 s across, 1823.0 s of files 8 at once, a bound of 227.9 s and 3.9 s above it; the last to start test/daemon-role-sessions-panes.test.ts at 229.2 s, the longest test/chain-pull-request.test.ts, 134.3 s
```

That run printed `Test Files  182 passed (182)` and `Tests  2115 passed (2115)`. Four files it names past their layer's budget are files the phase did not change: `test/chain-pull-request.test.ts`, `test/chain-judgments.test.ts`, `test/chain-gate.test.ts` and `test/chain-start.test.ts`.

```
OWLERY_BACKGROUND=1 pnpm run test:app
  app: 126.1 s across, 609.3 s of files 6 at once, a bound of 101.5 s and 24.5 s above it; the last to start test/memory.test.ts at 95.5 s, the longest test/built-app-navigation.test.ts, 36.3 s
```

That run printed `Test Files  53 passed | 7 skipped (60)`. The changed file of the layers `process`, `daemon`, `pty` and `app` is `test/daemon-open-pull-request.test.ts` alone, run once slowed; it printed `Tests  16 passed (16)`:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts
  daemon: 107.4 s across, 107.4 s of files 8 at once, a bound of 13.4 s and 94.0 s above it; the last to start test/daemon-open-pull-request.test.ts at 0.2 s, the longest test/daemon-open-pull-request.test.ts, 107.4 s
```

`pnpm run typecheck` exited 0. `agentory/config.json` declares no `Fast checks` key, so no run of one stands here.
