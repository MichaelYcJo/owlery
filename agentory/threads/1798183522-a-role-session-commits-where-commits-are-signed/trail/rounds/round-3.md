# Review round 3: 1798183522-a-role-session-commits-where-commits-are-signed

```aicd
target: a7e13c9ec02e4fcb3e8629e588cfe07ea42aab17, fixes 76ef9d5655479a8c5c6ce367b64971fa6b7462dd..a7e13c9ec02e4fcb3e8629e588cfe07ea42aab17
```

## Findings

### 1. The release note says that a merge waits until the decision was read, and a merge goes out while the decision waits in the stage's own commit

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md:6`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/plan.md:48`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` (`## Probes`); read `apps/desktop/src/daemon/pull-request-watch.ts:195`, `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`, `apps/desktop/src/daemon/cut-commit.ts#finishCut`
```

Why it matters: the unit is the sentence "A merge you gave Owlery waits until you have read it", which a person who upgrades reads, and its like in *Operational impact*, "one heavy decision on each such work item, which a delegated merge waits for the person to read", which the pull request's body copies.

The merge counts the heavy decisions of the record in the worktree and nothing else. Where a stage left a repository in the worktree, Owlery makes no commit, so the decision stands in the kept commit in the run folder alone. A run of the chain is all that brings it into the record. A person who instead takes the repository out, finishes the work in a pane, inspects it and has its pull request opened never starts that run. The probe put such a kept commit beside a cleared head with an open pull request and a merge given to Owlery: Owlery asked the merge once, the work item listed no decision and no hold, and the kept commit still stood. With the same decision in the record, no merge was asked and the pull request said why. #2031 mends this for the reads a cut stage leaves, and its round 1 took out the clause that held a merge back over a kept commit, so it does not make the sentence true.

What the person loses is the telling, and no commit: the merge goes out before they learn that the agent's commits are unsigned. A base whose rule requires signatures still refuses the merge. The same holds of each other decision a kept commit carries, and stood before this work, so the words are what this work owes and the mechanism is not (`## Not judged`).

In `changelog.md`, the second bullet:

```md
- **You are told once for each work item.** The first time a stage leaves an unsigned commit in such a repository, Owlery adds one heavy decision to the work item. It says that the commits of the chain's agents are not signed, that Owlery's own are, and what is left to you where a rule asks for signatures. Once the decision stands on the work item, a merge you gave Owlery waits until you have read it. Where the chain stopped before Owlery could commit what the stage recorded, as over a repository the stage left in the worktree, the decision comes when you continue the chain. If you finish the work yourself without continuing it, the decision does not come, and no merge waits for it.
```

In `frame/plan.md` *Operational impact*, in place of "and one heavy decision on each such work item, which a delegated merge waits for the person to read.":

```md
and one heavy decision on each such work item, which a delegated merge waits for the person to read once it stands in the work item's record. Where the chain stopped before that commit, the decision comes when the person continues the chain, and a person who finishes the work in a pane instead is not told.
```

```aicd
verdict: fixed c7aa9696a5eb7c29fbbdc7a54e91f22e481c1d10
answer: both places name the two stops apart: over a repository the stage left the decision comes when the person continues the chain, and where git refused Owlery's commit it stands on the work item already. The first wording, which said the first of both, was withheld by the inspection
location: `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/plan.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the kept head is gone with its folder, its functions, its drops and its cases. The search for its names prints nothing in code, tests, documents or the frame outside `trail/`; the words "kept head" that `apps/desktop/src/daemon/cut-commit.ts` holds are the kept commit's own and older. The three cases of round 2's probe give what they should at this target: the person's own commit is told of by nothing, a failed pass's commit once, and the build with no session after the stop once. The program of the planted repository ran in none.

```aicd
confirms: round-2#2
```
What holds: the three sentences speak of the chain's agents, the case at `apps/desktop/test/chain-role-signing.test.ts` quotes the first and the third whole, and no sentence of the old wording is left.

What matched: the read as the stage ends. `start` is the head of the read a cut stage left, else that of the read before this session, else that of the `.env` read, and null for a role that writes nothing. The kept read is let go only where neither it nor the signature owes a decision, or once the stage's commit or a failed stage's own holds both, so an end of the daemon between loses neither. Reading no kept head and dropping the read without asking `unsigned` turned two of the six cases red, the first and the cut stage's.

What matched: the read over a planted repository. `git config --get` and `git log --format=raw` with `--no-show-signature` ran no program the case plants, untracked or committed, and none the person's settings name for a log, a pager, a diff or a file watch. The case shows two of those programs live after it.

What matched: where the kept commit is not made as it stands. `apps/desktop/src/daemon/cut-commit.ts#withoutKept` keeps every decision of the kind `local`, so a take-back records this one too (read).

What matched: the other sentences of `changelog.md`, its title among them. The title and the first bullet say what `apps/desktop/src/daemon/role-signing.ts#signingOff` does at a role's launch. The third bullet is held by the first case. Of *What this does not do*, `git commit -S` still fails and the part for GPG ran with a stand-in, as round 1 found. The last sentence is what the read does, which asks only whether the record holds the decision. "The chain's agents" are those of the chain Owlery runs, as the bullets on the work item say; an agent in a pane keeps signing as the person's settings say, and the note says nothing against it to a reader of that chain.

What matched: whether a case acts before its state is reached. Each of the six cases of `apps/desktop/test/chain-role-signing.test.ts` waits for the chain to read `stopped` or `rested` through the harness's own wait before it reads git, changes the worktree or starts the chain again. The commit of a failed stage is made before the chain lists it as stopped. The cut case closes the daemon only after its session said the commit stands, and the read it needs is kept before the session starts. The cases of `apps/desktop/test/role-signing.test.ts` wait on each program they start. No case waits on a span of time.

What matched: the case taken from `apps/desktop/test/chain-planted-gitlinks.test.ts` stands as #470 wrote it.

No chain of findings stands. This round's finding carries no `recurs:` and no `reopens:` line, and no finding of rounds 1 and 2 does, so the longest run back is one finding.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` is still the adapter of one agent, and this range changes nothing in it.

One subject: `apps/desktop/test/role-session.test.ts` still holds the refusal runs of a role's session on the real path, and this range changes nothing in it.

The one line of `case-candidates.mjs --new` is `gated`, the case at `apps/desktop/test/role-session.test.ts:751`. It stands: it is the only case that runs the real CLI in the real sandbox, and the scripts `role:refusal` run it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a merge should wait for a heavy decision that stands in a kept commit alone. It holds for each decision such a commit carries and is older than this work | `apps/desktop/src/daemon/pull-request-watch.ts:195` | the orchestrator |
| The merge with #2031, which conflicts in `runStage` and takes out the read a cut stage left from there. The unsigned commit of a cut stage is told of from that read's head, so whichever of the two merges second has to carry it | `apps/desktop/src/daemon/daemon-chain-stage.ts:377` | the orchestrator |
| The full suite, the repository-wide lint and the typecheck at the target | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`: a work item whose merge was given to Owlery, at a cleared head with passed checks, its chain stopped, with the decision in a kept commit written by the probe | Owlery asked the merge once. The work item listed no decision and its pull request no hold, and the kept commit still stood |
| The same, with the decision in the work item's record instead | No merge was asked, and the pull request said that the merge waits for the heavy decisions |
| `node scripts/test-in-electron.mjs test/test_tmp_person.test.ts`, round 2's three cases, at the target | A: told of by nothing. B: told once. C: told once. The planted program ran in none |
| `test/chain-role-signing.test.ts`, `test/role-signing.test.ts` and `test/chain-planted-gitlinks.test.ts` at the target, one at a time | 6, 19 and 10 cases passed, in 22.4 s, 2.1 s and 33.5 s |
| `test/chain-role-signing.test.ts` with `start` read from the `.env` read alone and `&& unsigned === null` taken out | 2 of 6 cases failed: the first and the cut stage's |
| `git merge-tree --write-tree` of the target with the branch of #2031 | Conflicts in `daemon-chain-stage.ts`, `stage-commit.ts`, `stage-outcome.ts` and both editions of `docs/architecture.md` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | The two files and the one case judged above |
