# Phase 1: 1797602918-a-push-for-a-branch-held-under-another-name

## What this phase found

**The frame holds at the commit it read.** Before the build, `apps/desktop/src/daemon/hand-push.ts` pushed under the local name and wrote no upstream, `apps/desktop/src/daemon/pull-request-send.ts` held the sending's own read of the branch as `pushName`, and `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.githubCli` threw where no `gh` stood on the login shell's `PATH`, as G1, G2 and G5 of `frame/design.md` state (read at `5c50a82f4`). The phase built *Scope* items 1 to 7 to the frame and departed from no `chosen` row and no handover.

**Gap filled: the shape of the rule's module.** The frame names the module `apps/desktop/src/daemon/push-name.ts` and what it holds, and does not say how the two pushes call it. The sending must keep its sentences and its calls of `gh` (S6), and the Changes tab's push must find `gh` only where the list is needed (S3). So `push-name.ts#pushName` takes the person's `gh` as a function it calls only for an upstream of another name. It gives the branch and, where it took the upstream's branch, the list it made, which the sending reuses as it did before, so the sending still lists that branch once. It throws `UpstreamUnread` where git cannot be read, whose message is the sending's sentence of `5c50a82f4`, and `UpstreamUnlisted` where the list cannot be made, whose message is what `gh` threw, so the sending says the same as before without a catch, and the Changes tab's push words its own refusal from the same two errors. Grounds: S3, S4 and S6 of `frame/design.md` and its *Alternatives considered* row that opens "Find the person's `gh` only where the rule needs the list". Reader: the proofer of the round that reads this phase.

**Gap filled: the upstream's write has one home.** H1 asks the Changes tab's push to write the upstream "as the stage does". The two `git config` calls stood inside `github.ts#pushBranch`, which keeps one line of git's refusal where the Changes tab keeps git's whole output, so the Changes tab could not call it. The phase moved the two calls into `github.ts#writeUpstream`, which `pushBranch` and `hand-push.ts#pushWorkItem` both call, in place of a second copy. `apps/desktop/src/daemon/github.ts` is a file the frame does not name among those the work changes, and the move leaves it at 800 lines, the guide of `scripts/file-sizes.mjs`. Grounds: H1 and `skills/core/SKILL.md` *The rule a mechanism is kept against* ("A fact has one source"). Reader: the proofer of the round that reads this phase.

**Gap filled: what the daemon hands the push.** `hand-push.ts#PushBounds` gains a required `github`, the person's `gh` in the worktree, which `daemon-hand-git.ts#HandGitSubject` builds through a new member of `HandGitUses`, `githubCli`, wired in `daemon-wiring-changes.ts` to `PullRequestSubject.githubCli` as `daemon-wiring-pull-request.ts` wires it for other subjects (G5). The phrase that subject's sentence names, "list the pull requests of the branch it pushes to", stands as `hand-push.ts#PUSH_DOES` and as one more literal of the union `PullRequestSubject.githubCli` takes, written on the line that held the union so `daemon-pull-request.ts` does not grow past its 876 lines. Reader: the proofer of the round that reads this phase.

**Choice from the `left to the build` row on the words of the refusals.** The phase took these sentences, each pinned by a case of `apps/desktop/test/hand-push.test.ts`:

- where the list cannot be made: `Nothing was pushed: Owlery pushes to <N> on <remote>, the branch the upstream names, only where GitHub lists one open pull request of this repository on it, and it could not list them: <what gh or the search for gh said>.`
- where git cannot read the branch's refs: `Nothing was pushed: Owlery could not read the branch's upstream: <git's first line>.`
- where the push went and the upstream was not written: `The commit <short> was pushed to <B> on <remote>, and Owlery could not write that branch as the upstream of <L>: <git config's sentence with git's first line>.`

**Choice from the `left to the build` row on the limit and the signal of the list.** The list runs under the push's own bounds: the limit of each process the push starts, and the signal the daemon's close fires (`hand-push.ts#pushWorkItem`, the `limitMs` and `ended` it gives the `gh` it is handed). S7 states that the close and the push's limit end the list as they end the push, and this is that reading.

**Choice from the `left to the build` row on further places that state where the push goes.** The search `git grep -n -i -E "hand-push|pushWorkItem|pushName|pushedTo|the Changes tab's push|which the sending calls|local name|stage pushes to|Pushed <short>|the remote the pull request" -- apps docs scripts`, run at the phase's code commit, printed no place beyond those *Scope* item 6 names that the work makes false. The comment of `pushWorkItem` in `apps/desktop/src/shared/protocol.ts`, "to the remote the pull request stage pushes to", names no branch and holds, as G6 says. The stage's docstring in `apps/desktop/src/daemon/daemon-pull-request.ts` cites `pull-request-find.ts#pushedTo` and the one-open-pull-request test, and holds, as G8 says. The search is a sample: a sentence that states the push's branch in other words is not found by it. Reader: the proofer of the round that reads this phase.

**A constraint found by trying: the suite's stand-in for `gh` gives a `held` answer to one call alone.** The case of S3 and S7 first held its list once and ran two pushes, the first ended by its bound and the second by its signal. Where the first call had already taken the held answer when the bound ended it, the second call was answered at once, the push went on to `git push`, and the signal ended that instead. One run under `agentic mutate` failed so. The case now gives the second push a held answer of its own (`96676c1b1`).

**The case of *Done when* was seen red** against the code at `5c50a82f4`, on the line that reads the answer's branch (`- "branch": "cleared-elsewhere"`, `+ "branch": "owlery/cleared-work"`):

```
agentic red --from 5c50a82f4 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts -t 1509'" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 5c50a82f4 holds them, exit 0 at HEAD 4e1a5c299; 0 of 1 paths did not stand at 5c50a82f4, and 1 files of HEAD's were taken out; 13.3s): a file HEAD holds under the paths did not stand at 5c50a82f4, so a case that loads one fails at its import whatever the change did; read the failing line above
```

**Mutation claims for the units that add behaviour.** Each command ran from `<root>`, the repository's top, and `<scratch>` is this phase's scratch directory. `<T>` stands for the tests `node scripts/test-in-electron.mjs test/hand-push.test.ts test/pull-request-send-head.test.ts test/daemon-hand-git.test.ts --bail 1`, run in `apps/desktop`. The rule of `push-name.ts#pushName` broken seven ways: no list for any upstream, two pull requests of this repository taken, a fork's pull request counted, the list made before the push dropped, git's line dropped from `UpstreamUnread`, the list's failure thrown as it came, and `gh` asked for at every push. The first run of the fifth failed on the flaky case above, so it ran again alone, and the S4 case of `hand-push.test.ts` failed on it:

```
agentic mutate apps/desktop/src/daemon/push-name.ts --replace 'if (upstream === branch) return { name: branch, listed: null };' 'if (upstream !== "") return { name: branch, listed: null };' --replace '.length === 1 ? { name: upstream' '.length >= 1 ? { name: upstream' --replace 'there.filter((each) => !each.fromFork)' 'there.filter((each) => each.number > 0)' --replace '{ name: upstream, listed: there }' '{ name: upstream, listed: null }' --replace 'throw new UpstreamUnread(line === undefined ? null : line.trim());' 'throw new UpstreamUnread(null);' --replace 'throw new UpstreamUnlisted(upstream, error instanceof Error ? error.message : String(error));' 'throw error;' --replace '  const { worktree, branch, baseBranch } = given;' '  const { worktree, branch, baseBranch } = given; given.cli();' --tests "<T>" --cwd apps/desktop --timeout 400 --out <scratch>/mutants-push-name
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (77.2s)
```

```
agentic mutate apps/desktop/src/daemon/push-name.ts --replace 'throw new UpstreamUnread(line === undefined ? null : line.trim());' 'throw new UpstreamUnread(null);' --tests "<T>" --cwd apps/desktop --timeout 400 --out <scratch>/mutants-push-name-2
red: the cases failed against the mutation (exit 1) (41.0s)
```

The Changes tab's push in `hand-push.ts#pushWorkItem` broken seven ways: the push sent to the local name, the upstream not written, the answer naming the local name, the list given a limit of its own, the list given no signal, git's line dropped from the refusal of S4, and the refusal of S5 opened with `Nothing was pushed: `. The sixth ran out of its bound while the run waited for the machine's slots behind another worktree's whole run, so it ran again alone under `hand-push.test.ts`, and the S4 case failed on it:

```
agentic mutate apps/desktop/src/daemon/hand-push.ts --replace '`${commit}:refs/heads/${name}`' '`${commit}:refs/heads/${branch}`' --replace '    await writeUpstream(run, remote, branch, name);' '    void writeUpstream;' --replace 'return { remote, branch: name, commit' 'return { remote, branch, commit' --replace '...bounds.github(), limitMs: run.limitMs,' '...bounds.github(), limitMs: 60_000,' --replace '...(run.ended === undefined ? {} : { ended: run.ended }) }));' '}));' --replace 'Owlery could not read the branch'"'"'s upstream${error.line === null ? "" : `: ${error.line}`}.`' 'Owlery could not read the branch'"'"'s upstream.`' --replace 'throw new Error(`The commit ${commit.slice(0, 7)} was pushed' 'throw new Error(`${NOT_PUSHED}: the commit ${commit.slice(0, 7)} was pushed' --tests "<T>" --cwd apps/desktop --timeout 400 --out <scratch>/mutants-hand-push
agentic mutate: 7 mutants, 6 red, 0 SURVIVED, 1 with no verdict (914.3s)
```

```
agentic mutate apps/desktop/src/daemon/hand-push.ts --replace 'Owlery could not read the branch'"'"'s upstream${error.line === null ? "" : `: ${error.line}`}.`' 'Owlery could not read the branch'"'"'s upstream.`' --tests "node scripts/test-in-electron.mjs test/hand-push.test.ts --bail 1" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-hand-push-2
red: the cases failed against the mutation (exit 1) (131.0s)
```

**Seams the change touches, each seen red when broken.** The call `pull-request-send.ts#sendHead` makes of `push-name.ts#pushName`, replaced by the local name, failed the case of `pull-request-send-head.test.ts` that opens "pushes the head to the branch the remote holds the work item's branch under":

```
agentic mutate apps/desktop/src/daemon/pull-request-send.ts --replace 'await pushName({ worktree, branch, baseBranch: sending.baseBranch, cli: () => cli })' '{ name: branch, listed: null }' --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-send
red: the cases failed against the mutation (exit 1) (193.1s)
```

The call `github.ts#pushBranch` makes of `github.ts#writeUpstream`, taken out, failed the case of `pull-request-send-head.test.ts` that opens "pushes to the local name and opens the pull request from it":

```
agentic mutate apps/desktop/src/daemon/github.ts --replace '  await writeUpstream(cli, remote, branch, as);' '  void writeUpstream;' --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-github
red: the cases failed against the mutation (exit 1) (24.8s)
```

The call `daemon-hand-git.ts#HandGitSubject.pushWorkItem` makes of `HandGitUses.githubCli`, and the wiring of that member in `daemon-wiring-changes.ts#wireChanges`, each turned into a throw, failed the case of `daemon-hand-git.test.ts` that opens "pushes a later commit to the branch the person pushed the work item's branch under":

```
agentic mutate apps/desktop/src/daemon/daemon-hand-git.ts --replace 'github: () => this.githubCli(env, worktree, PUSH_DOES)' 'github: () => { throw new Error(PUSH_DOES); }' --tests "node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts -t 1509" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-hand-git
red: the cases failed against the mutation (exit 1) (18.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-changes.ts --replace 'githubCli: (env, worktree, does) => parts.pullRequest.githubCli(env, worktree, does),' 'githubCli: () => { throw new Error("no gh"); },' --tests "node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts -t 1509" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-wiring
red: the cases failed against the mutation (exit 1) (21.7s)
```

**The cases of S2 to S5 and S7 stand in `apps/desktop/test/hand-push.test.ts`**, at the layer `process`, since each is a decision the push makes over a repository and needs no daemon (`docs/testing.md` *The layers*). The first case of the file now also reads that a push with no upstream writes the local name as the upstream, and the case of a refused push reads that it writes none. The case of *Done when* is the one case over the daemon's socket, as *Scope* item 5 places it.

**The phase's runs.** The phase's paths, given to `node apps/desktop/scripts/tests-reading.mjs`, gave 234 test files, since the daemon's root imports every subject. This is the plan's only phase, so of those the phase ran the files its *Verified by* cell names by name, the files it changed, and `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts`, which `docs/testing.md` *The runs of a work item* names for a unit moved and a file grown; the rest go to the broad gate, whose command runs their suite (`skills/verify/SKILL.md` *Scope: cheap and often, broad and once*). The commands, run in `apps/desktop`:

- `node scripts/test-in-electron.mjs test/hand-push.test.ts test/daemon-hand-git.test.ts test/pull-request-send-head.test.ts test/pull-request-send.test.ts test/pull-request-find.test.ts test/citations.test.ts test/file-sizes.test.ts`
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/hand-push.test.ts test/daemon-hand-git.test.ts`
- `OWLERY_BACKGROUND=1 pnpm run test:app`
- `pnpm run typecheck`
- `node scripts/documents-check.mjs`, from the repository's top, over the four documents the operations of `## Rule changes` wrote.

In the run of `test:app`, the case of `apps/desktop/test/pane-links.test.ts` that opens "shows a card under a link the pointer rests on" failed at its wait for the card, and the file passed when run again alone with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts` at `96676c1b1`. The phase changes no path of the window or of a pane, so it reads the failure as one of a case that fails in one run of two, and does not chase it.

`agentory/config.json` holds no `Fast checks` key, so no run over the tree was owed before this commit.
