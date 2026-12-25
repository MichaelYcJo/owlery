# Review round 2: 1798183522-a-role-session-commits-where-commits-are-signed

```aicd
target: 76ef9d5655479a8c5c6ce367b64971fa6b7462dd, fixes fbf27f08cc0f94f57f0f26b24fcda1981b053eb0..76ef9d5655479a8c5c6ce367b64971fa6b7462dd
```

## Findings

### 1. After a stop on a repository a stage left, the person's own commit is told of as an agent's, or an agent's commit is never told of

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:382`, `apps/desktop/src/daemon/role-signing.ts:85`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts:68`, `apps/desktop/test/chain-role-signing.test.ts:129`, `apps/desktop/test/role-signing.test.ts:196`, `apps/desktop/test/chain-planted-gitlinks.test.ts:178`, `docs/architecture.md:511`, `docs/architecture.ko.md:511`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/design.md`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/plan.md`
evidence: executed the three cases of the probe `test_tmp_person.test.ts` at the target and on the shape below (`## Probes`); executed `git grep -n -i -e 'unsigned-since' -e 'keptStart' -e 'leaves this to the next stage' -e '이 결정을 다음 단계에'`; read `docs/architecture.md:150`, `apps/desktop/src/daemon/run-files.ts:91`, `apps/desktop/src/daemon/run-files.ts:226`
regression: round-1
```

Why it matters: the unit is the kept head, `apps/desktop/src/daemon/role-signing.ts#keepStart` with `#keptStart` and `#dropStart`, and the condition on `plantedStop` in `apps/desktop/src/daemon/daemon-chain-stage.ts#runStage`. The frame said that the stage whose session commits is the one that tells. The fix pass put the read off to the next stage after #470 merged, and both defects come from that delay.

- **Told falsely.** The session made no commit and left an untracked repository, so the chain stopped. The person deleted it and made one unsigned commit of their own, then continued. The next stage read from the head before the first session, found the person's commit and recorded that the agents' commits are not signed. No agent had made one.
- **Never told.** On a route with no review round and no inspection, the build stopped so with an unsigned commit, the person continued, and the chain rested at the end of its route. No session ran after the stop, so no stage read the kept head. The record holds no decision.

Two more ways follow from the same delay, both read. A person's rebase of the branch during the stop leaves the kept head readable, and the read from it then also takes in the commits of the base the rebase set the branch on. A daemon of 0.20.0 that runs stages beside the file leaves it as it stands, so the read after the next update starts from before those stages.

**A simpler design holds the same with no file of its own: read at the stage's end, over the repository too.** The rule of #470 holds back a git "that can enter a repository there" (`docs/architecture.md` *Agent adapters*). The two gits of this read are `git config --get` in the worktree and `git log --format=raw`, which prints commits, draws no diff and enters no submodule. The read of the files another program runs already calls git at the same place over the same repository, `ls-files` and `diff-index` among it. The decision then travels as #470 has the stage's questions travel: in the stage's own commit, which waits in the run folder until the person continues. The head of a stage the daemon's end cut is in the kept read of those files already, which is how the target of round 1 had it.

This round built that shape in its clone. The person's own commit was told of by nothing. The build on the short route was told of. A failed pass with a commit and an untracked repository was told of once. The case of #470 in `apps/desktop/test/chain-role-signing.test.ts` told once, in the pass's own commit, and the program the planted repository names did not run in any of them. The cases of the cut stage, the failed stage and the two stages passed as they stand. Of the cases that stood, those that failed on it are the three that assert the file or the delay.

The other two designs weighed do not hold:

- **Reading the branch's own commits from where it left its base.** Nothing in a crafter's commit says that an agent made it: it carries the person's name, and no trailer. A person's own unsigned commit, or an earlier one on a branch handed over later, would be told of as an agent's.
- **The head in something the daemon keeps already, with the read still put off.** The record of the repositories is let go when the person continues, before the next stage starts. The kept read of the files goes with the commit that names those files. A field of the chain's stage would hold it, but it goes to every window and owes the screenshot run. Each keeps the delay, and so both defects above.

What the replaced code handles, and what the shape keeps: a cut stage (kept, by the read of the files), a stop on a repository (kept, at once), a later stage of a role that writes nothing (no longer needed), a deleted work item and one made under a freed id (kept, by the same drops of the read of the files), and a file that does not read (kept, as that read has it).

A read that git fails is no finding in either shape. S9 of `frame/design.md` has such a stage end as it would without the read, and a setting git cannot read stops Owlery's own commit too, so the person meets git's words.

The search printed the sentences and cases that owe the change. It is a sample. In `docs/architecture.md` take out "A stage that stops on a repository it left in the worktree leaves this to the next stage.", in `docs/architecture.ko.md` "워크트리에 남긴 저장소 때문에 멈춘 단계는 이 결정을 다음 단계에 넘깁니다.", and both from `apps/desktop/test/role-signing.test.ts:240` and from `## Rule changes`. *Scope* item 3 and S12 of `frame/design.md`, *Operational impact* and the row of 2026-12-26 in *Judgments of the run* of `frame/plan.md`, and the head comments of `apps/desktop/src/daemon/role-signing.ts`, of `runStage` and of `apps/desktop/test/chain-role-signing.test.ts` state the delay or the file.

```ts
// apps/desktop/src/daemon/daemon-chain-stage.ts, runStage. Out: the import of dropStart, keepStart and keptStart, `startKept` with its `start`, the call of keepStart, `startRead` and `localsStand`, whose two calls read `runNamed()` again.
    const runRead = runBefore === null ? null : await runFilesAfter(worktree, runBefore);
    // What git signs of the session's commits is read from the same start: the one a cut stage left, where it is kept, so the commits of that stage count. Neither git of the read enters a repository inside the worktree, so it runs over one the session left too.
    const start = runBefore !== null && "head" in runBefore ? runBefore.head : (envBefore?.head ?? null);
    const unsigned = await unsignedDecision(worktree, start, directory, OWLERY_DECIDES);
    // ...
    if (runBefore !== null && runDecision === null && unsigned === null) runNamed();

// apps/desktop/src/daemon/role-signing.ts: out go STARTS_FOLDER, startFile, keepStart, keptStart, dropStart and the imports only they use.
// apps/desktop/src/daemon/daemon-wiring-work-items.ts: out go the import of dropStart and its two calls.

// apps/desktop/test/chain-role-signing.test.ts: the first case lists "run-files" in place of "unsigned-since", and the case of #470 holds that the stage's own commit tells:
    expect([under(worktree, PASS), existsSync(asked), planted.ran()]).toEqual([[], true, false]);
    // ... the person continues ...
    expect([ran, holdsRecord(worktree, pass), holdsRecord(worktree, round), told(worktree).length]).toEqual([1, true, false, 1]);
    expect([git(worktree, "show", `${pass}:${DECISIONS}`).includes(UNSIGNED_DECIDED), planted.ran()]).toEqual([true, false]);
// The case of the kept head in apps/desktop/test/role-signing.test.ts and the lines on "unsigned-since" in apps/desktop/test/chain-planted-gitlinks.test.ts go with the file.
```

```aicd
verdict: fixed 790b631f5db45c10816393b4ca3a740f8372e97f
answer: The round's design is built: the commits are read as the stage ends, over a repository it left too, and the decision waits in the stage's own commit. The kept head, its folder, its drops, its cases and the sentences on it are out, and the finding's search prints this record alone. What the replaced code handled: a cut stage starts from the kept read of the files another program runs, held by the case of the cut stage; a stop on a repository is told at once, held by the cases of a fix pass and of a build with no review and no inspection; a later stage of a role that writes nothing is dropped, since no read is put off; a deleted work item, one under a freed id and a file that does not read are the kept read's, held by `apps/desktop/test/run-files.test.ts` and the drops that stood. The person's own unsigned commit after the stop is told of by nothing, held by its case. A planted repository's program does not run at the read, untracked or committed, and neither does a program the person's settings name for a log, `log.showSignature` with its checking program among them. Each break of the pass is red, `--no-show-signature` taken out among them, and none survived.
location: `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/role-signing.ts`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, `apps/desktop/test/chain-role-signing.test.ts`, `apps/desktop/test/role-signing.test.ts`, `apps/desktop/test/chain-planted-gitlinks.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/design.md`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/plan.md`
```

### 2. The decision says that no agent's commit on the branch is signed, which is false of an agent in a pane

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/role-signing.ts:41`, `apps/desktop/src/daemon/role-signing.ts:44`, `apps/desktop/src/daemon/role-signing.ts:47`, `apps/desktop/test/chain-role-signing.test.ts:82`
evidence: read `apps/desktop/src/daemon/role-signing.ts:41`, `apps/desktop/src/daemon/adapters/claude.ts:670`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/frame/design.md` *Scope*; executed `git grep -n -i -e 'the agents make' -e "agents' commits"`
regression: round-1#2
```

Why it matters: the unit is the decision's three sentences. The frame speaks of a role session's commits and leaves a session in a pane out, "so git signs there as the person's settings say". The fix put "the agents" in place of "a role session", and the wider word came with it.

A work item's pane runs an agent on the same branch, with the person's own git settings and no sandbox of Owlery's. Its commits are signed. The decision tells the person that "the commits the agents make on this branch are not signed" and that "Owlery gives no agent your key, so git signs none of the agents' commits". A person who works in the pane beside the chain reads both as false. This sentence is also the mark that a work item was told, so a later correction would tell each open work item again.

The window calls the run "the chain" in its own sentences, so "the chain's agents" is a word the person has met. Everything else in the reworded texts holds: a reversal signs nothing, the next act is the person's, and a commit signed again takes a new id. The search printed the case that quotes the sentences, and `changelog.md` and `user-flow.md`, which speak of the chain where they say it first and stay as they are.

```ts
export const UNSIGNED_DECIDED = "The commits the chain's agents make on this branch are not signed, though git is set to sign commits here. The commits Owlery itself makes are signed by your git.";

export const UNSIGNED_GROUNDS = "`commit.gpgsign` is on here, and a commit made on the branch since an agent of the chain started its work carries no signature. A signature says that you stand behind a commit, and Owlery gives no agent of the chain your key, so git signs none of their commits.";

export const UNSIGNED_HEAVY = "No later commit adds a signature to one of these, and a rule that requires signed commits refuses them. Reversing this decision signs none of them, since no agent of the chain holds your key. Where such a rule stands, signing them yourself, which gives each a new id, or changing the rule is up to you.";
```

```aicd
verdict: fixed 790b631f5db45c10816393b4ca3a740f8372e97f
answer: The three sentences are the round's, word for word, and the case quotes the first and the third whole. `changelog.md` and `user-flow.md` say the chain's agents too, as the orchestrator asked, though the round let them stand. The finding's search prints this record alone.
location: `apps/desktop/src/daemon/role-signing.ts`, `apps/desktop/test/chain-role-signing.test.ts`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/user-flow.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the three S9 facts are calls of `unsignedDecision` in `apps/desktop/test/role-signing.test.ts:171`, with the signed merge of an unsigned branch and the SHA-256 repository beside them. `apps/desktop/test/chain-role-signing.test.ts` holds none of them and four cases in all, each on the order of a stage's end. The cases are the ones round 1 ran against its four breaks, unchanged.

```aicd
confirms: round-1#2
```
What holds: the `heavy:` line says that a reversal signs none of the commits, and that signing them or changing the rule is the person's (`apps/desktop/src/daemon/role-signing.ts:47`). `changelog.md` says the same, and the case at `apps/desktop/test/chain-role-signing.test.ts:82` quotes the whole. The word that goes too far is finding 2.

What matched: whether the merge `e48687650` lost anything. Each sentence either side added to `docs/architecture.md` and `docs/architecture.ko.md` stands in the merged text, each sentence either side took out is gone, and no sentence stands there that neither side wrote. The imports of `apps/desktop/src/daemon/daemon-chain-stage.ts` hold both sides', and its other hunk holds #470's first read ahead of this work's.

What matched: whether what worked before still works. The cases of #470 and of this work passed at the shape of finding 1 but for those that assert the file or the delay, and the program a planted repository names ran in none.

What matched: whether the tests protect the seams the fix diff touches. They are the kept head's three calls in `runStage` and its two drops in `apps/desktop/src/daemon/daemon-wiring-work-items.ts`. Taking all of them out made the cases of `apps/desktop/test/chain-role-signing.test.ts`, `apps/desktop/test/role-signing.test.ts` and `apps/desktop/test/chain-planted-gitlinks.test.ts` that hold the file fail, so none was broken once more by itself. What no case holds is what finding 1 names.

The kept head's file otherwise lives as its comments say. It goes with a deleted work item and with a new one under a freed id. A stop the person never continues, and an archived work item, leave one small file until the work item is deleted. A file of another work item, or one that does not read, gives no head.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` is still the adapter of one agent, and this range changes nothing in it.

One subject: `apps/desktop/test/role-session.test.ts` still holds the refusal runs of a role's session on the real path, and what the range brought to it is the base's.

The one line of `case-candidates.mjs --new` is `gated`, the case at `apps/desktop/test/role-session.test.ts:751`. It stands as round 1 gave it: it is the only case that runs the real CLI in the real sandbox, and the scripts `role:refusal` run it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck over the merged tree. The shape of finding 1 ran in Electron's Node and was not typechecked | `gaps.md` *Not verified* | the broad run |
| The runs of the person's own CLI in the real sandbox after the merge with #470, which changed the places a role's commands may write. Phase 1 ran them before it | `trail/phases/phase-1.md` *What this phase found* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_person.test.ts` at the target. Case A: a fix pass whose session commits nothing and leaves an untracked repository, then the person deletes it, makes one commit with `-c commit.gpgsign=false` and continues | The record held the decision once, though no agent had committed |
| The same, case B: a pass that commits, unsigned, and leaves an untracked repository, so the stage fails | Told once, by a later stage |
| The same, case C: a build on the route `straight to the PR` with `Inspection` `none`, which commits a gitlink of a planted repository, then the person takes it out and continues | The chain rested at the end of its route with one stage, and the record held no decision |
| The same three cases on the shape of finding 1 | A: none told. B: told once. C: told once. The program the planted repository names ran in none of them |
| `node scripts/test-in-electron.mjs test/role-signing.test.ts test/chain-role-signing.test.ts test/chain-planted-gitlinks.test.ts` on that shape | The case of the kept head, the case of #470 and the case on the deleted work item failed, each on an assertion of the file or of the delay. With the assertions finding 1 gives, the four cases of `test/chain-role-signing.test.ts` passed. The rest passed |
| A comparison of the sentences of `docs/architecture.md` and `docs/architecture.ko.md` at the merge, its two parents and their merge base | Nothing lost and nothing kept that a side removed, in either edition |
