# Review round 25: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: ebdf9d647b0db0c41ab915b98d076865ca55d31a, fixes e604785ff199953bdd273b98804d7e913e1443e7..ebdf9d647b0db0c41ab915b98d076865ca55d31a
```

The merge of #2255 holds, and the round leaves nothing open. It read the resolution, the code where the two parts meet and the joined records, and ran no case. Four places of the records want other words, the body of the pull request first among them.

## Findings

None.

## Confirmations

What matched, both editions of `docs/architecture.md`: nothing of either part is lost, and nothing was written in the merge alone. Each sentence that one part added to an edition since the commit both start from stands in the merged edition, and no sentence that a part took out is back (the comparison under `## Probes`). Each sentence the two rules hold on this was then read against the code:

- **Where the release's session works.** The rule on the sandbox (line 164) and the two rules on a release (716, 776) say a worktree made from the main checkout's commit. `judgment-worktree.ts#JudgmentWorktrees.run` makes one at `HEAD` of the main checkout, and `daemon-role-sessions.ts#beginForRepository` takes the folder from its caller and has no main checkout to fall back on.
- **Which making of a worktree keeps no hook.** Line 170 names a settle's and the one the orchestrator judges for a repository in. These two alone come through `session-worktrees.ts#makeSessionWorktree`, which passes `hooks: "none"`. Line 164, "at the making of a worktree, as the rule on hooks below says", leaves both exceptions to line 170, and so stays true.
- **The four acts that keep the hooks.** They are the person's commit, save and push, and Owlery's push for a pull request. Line 164 counts the three that run a worktree's hooks there, and line 170 says that the fourth runs the main checkout's. Lines 167 and 173 agree with both.
- **Owlery's push from the main checkout.** The text is the one round 17 confirmed, word for word, and no file of phase 3's push changed in the merge.

What matched, whether the two parts meet in code where git did not see it: they meet in `apps/desktop/src/daemon/git-hooks.ts` alone, where #2255 changed comments and no code. What phase 3 changed there does not reach the judgment's worktree, and the reverse holds too:

- The making and the removal start in the main checkout by `startWithoutHooks`, whose code phase 3 left as it was. It turns off the hooks folder and each hook the configuration names, by the same reading of the names as before. Phase 3 has that reading also keep each `hook.<name>.command`, and `git-programs.ts#startedElsewhere` changes such a command only where it is given `led`, which `apartFrom` alone gives.
- A worktree with an include by its branch or its git directory is made twice, and both makings run no hook: the first is started with `hooks: "none"`, and the second has the environment of `withoutHooks`.
- At Owlery's push, `worktreesOf` also lists a judgment's worktree that stands at that moment. A path of the configuration that leads into it is then the main checkout's, as for any linked worktree, which is what line 170 says. One that is removed between the listing and the look gives no folder, and `ledInto` passes over it.
- The daemon's close waits for the judgments and for the pushes apart from each other, and neither waits for the other.

What matched, the joined records: `changelog.md` holds the three parts under one title, each with its issue, and no sentence of one is made false by another. `gaps.md` holds every row and every item of both sides, the other part's first. Both judgments on how records stand beside each other are kept in `frame/plan.md`, and one row alone gives the title's prefix, this part's. `frame/design.md` has phase 3 as the fold of 2027-01-02 has it, and H4, the row of R3 and the status of phase 7 as #2255 has them.

What matched, the cases: `case-candidates.mjs --new origin/release/next` prints no line.

What the `check:` lines of the two rules leave out, which is no finding, since the code is as the rules say and the broad run reads every file: the lines under 170 and 173 name no file that holds Owlery's push from the main checkout. Those are `apps/desktop/test/pull-request-push.test.ts` and `apps/desktop/test/git-apart.test.ts`. Who changes that push and runs the files the rules name sees them pass. The first case of "where the repository's hooks run" in `apps/desktop/test/git-hooks.test.ts:213` still tells of "the push of a pull request's branch from the worktree", which Owlery makes no more. It calls `github.ts#pushCommit` itself. At the end of line 171 of both editions, and of line 174 of both for the second file:

```text
apps/desktop/test/pull-request-push.test.ts apps/desktop/test/git-apart.test.ts
```

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| The body says that the push runs "no file of the worktree". `docs/architecture.md:170` says so "but for what the next rule says it does not reach", and line 173 then names what that is, such as a program that `PATH` finds by a link into a worktree, or a command that stands in the place of the remote. The sentence can say what holds with no exception: "Owlery's own push for a pull request starts in the main checkout and runs the push hook that stands there, not the worktree's." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/pr.md:3` |
| The same sentence stands in the paragraph that opens "The later part", and takes the same words | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/routing.md` *Why this way* |
| The judgment on #2255's records gives this part the rounds "5 to 17". Rounds 10 to 15 came with #2287, so this part's are 5 to 9, 16 and 17. It also does not say that this part's rows 4 and 5 of `gaps.md` are now 11 and 12, as the judgment on #2287's records does for the other part's | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` *Judgments of the run* |
| The close of row 12 says "The merge of the base after it changed no file the window draws". Two merges follow that run now. The second changed a comment of `apps/desktop/src/shared/protocol-sessions.ts` and the words by which `apps/desktop/test/fixtures/sample-cli.sh` knows a proposal, so the window draws the same, and the sentence can say so of both | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* |
| The item that opens "A document the person changed and did not commit" is phase 7's and stands under "Phase 2:". It came so from the base, and wants a line "Phase 7:" above it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the merged tree, an open row | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 11 | the orchestrator, by the broad run |
| Whether the screenshot run is due once more. `CLAUDE.md` has it run again where a merge's diff touches a path of `Check inputs`, and this merge touches two, the comment and the stand-in of the nits. Neither changes `merge-left`, the one view whose shots this part holds | `agentory/config.json` *Check inputs*, `screenshots` | the orchestrator |
| Whether a repository may lose its push hook's check of the branch's files at Owlery's push. The build stands on the row's default, and the row is open | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/questions.md` Q2 | a person |

## Probes

No case of the suite ran, since reading answered each question.

| Probe | What it gave |
|---|---|
| Each edition of `docs/architecture.md` cut into sentences at de0ca23b4, at both parents and at the target, and compared | English: 18 sentences added by this part and 15 by the other, none lost, none that was taken out back, none new. Korean: 21 and 18, and the same |
| `git merge-tree --write-tree` of the two parents, compared with the target | the seven files that differ are the two editions and five records, so git's own merge stands in every other file |
| `git grep` for conflict marks at the target | none |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
