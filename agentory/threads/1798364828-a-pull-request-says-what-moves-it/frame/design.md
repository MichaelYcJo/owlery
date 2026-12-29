# Design: 1798364828-a-pull-request-says-what-moves-it

The tree as read at `d09214f373dece83f8518ef2902777a5d9978eb4`.

## Scope

A pull request waits, and Owlery does not say what moves it. After the person marks the last step taken, the commit of that mark stays on their Mac and the merge they gave Owlery waits for good (#2097). On a route that takes no inspection, the view speaks of an inspection that never comes (#2064). What produces each stands in `frame/grounding.md` *Facts*, F1 and F6.

A **mark** below is the change of a work item's `decisions.md` that marks steps taken and changes nothing else there. A **commit of marks** has one parent, changes that file alone and holds marks alone.

In:

1. **Owlery sends commits of marks itself, where the person gave it the merge** (S1 to S4, S8 to S10, H1). Each read of the open pull request judges what parts the branch from GitHub's head. The judgment is a new subject and lives in `apps/desktop/src/daemon/unsent-marks.ts`. The push and the body go through `apps/desktop/src/daemon/pull-request-send.ts`, as those of the pull request stage do. The bound of the push stands in H1, whole.
2. **A step left is named as the hold, and not the two heads** (S3). Where commits of marks alone part the heads, the judgment of `apps/desktop/src/daemon/chain/pull-request.ts` passes over that difference and names what holds the merge next.
3. **Anything else that is not pushed holds the merge, and the person is told** (S5, S7). The value `head` of `PullRequest.personHold` is #2016's. This work narrows it (H2).
4. **Where the route takes no inspection, the view's pull request section says so, says how the pull request opens, and offers no press that can only be refused** (S12 to S17), in `apps/desktop/src/shared/pull-request-offer.ts` and `apps/desktop/src/shared/merge-offer.ts`.
5. **A merge the person gave Owlery on such a route waits for them, and says so** (S18, H3). #2016 left this case to #2064.

Out, with why:

- **The merge that is the person's own.** Nobody gave Owlery the merge, so Owlery pushes nothing. The section says "Push the branch", as today.
- **Opening the pull request of such a route from the window.** `frame/plan.md` *Alternatives considered* weighs it.
- **The commits Owlery makes besides marks.** Each of them lapses the inspection or stands on no such branch. `frame/grounding.md` F4 lists them whole.
- **The restart of the daemon's own chain after a mark.** It stays, since a mark committed beside another word needs its inspection.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "Where a commit of Owlery's own record is all that parts the branch from its pull request" | The mark is committed beside another word of the person's, such as a reversal, and no chain of the daemon rests at the end of its route, as after a pane's chain | The commit lapses the inspection. Nothing is pushed, the line reads "Inspection lapsed", and the view offers "New inspection", whose chain ends in the push and the merge | No party has judged the other word against the build, so the merge waits for an inspection. A press starts it, since it spends the person's usage on a work item whose chain a pane ran | A start of the daemon's chain by itself on a work item whose chain it never ran, with a rule for when a pane still means to run it | deferred 2026-12-27, #2006: the line reads "Inspection lapsed" and names the press that goes on, so the person is told and loses nothing |
| "leads to the merge with no further act of the person's" | The daemon ends between the push and the end of the checks, as it does about a minute after the last agent where no window is connected | Nothing until the daemon starts again. Its first read of the pull request then goes on, with no act on the work item | #2049 of the same milestone holds the daemon's life while checks run | #2049's work | deferred 2026-12-27, #2049: it holds the daemon's life while checks run. Its first part stands in the base since 2026-12-28, and a daemon with no window now stays while a check runs, for six hours at most |

## User scenarios & acceptance *(mandatory)*

"The merge is given" means that the person chose "Merge into <base>" for the work item in Owlery's window, and the routing at the branch's head still gives Owlery the merge.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the mark leads to the merge | Given an open pull request, a cleared inspection, the merge given, one step left and no chain stored, when the person marks the step taken, then Owlery commits the mark, sends that commit, writes the body for it, and asks the merge once GitHub's checks passed there. The person does nothing more | the case #2097 asks for: a daemon over real git with a remote, red without the change |
| S2 whatever ran the chain | Given the same after a pane's chain, a chain of the daemon that stopped, or a daemon that ended between the commit and the send, then the next read of the pull request sends it. The commit of a mark makes that read due at once | cases of a daemon, one with a stopped chain and one started again over the commit |
| S3 several steps | Given two steps left, when the person marks one, then nothing is pushed and the hold names the step that is left. When they mark the second, one push carries both commits | a case of a daemon |
| S4 another hold | Given a hold of H1's third condition, such as a draft, another base or a release that closes, then nothing is pushed and that hold is named. Once it ends, the next read sends | cases of the judgment from values |
| S5 anything else unsent | Given a cleared inspection, the merge given, and between GitHub's head and the branch's a commit that is no commit of marks, or a commit on GitHub that the branch does not hold, then Owlery pushes nothing and merges nothing, and the person is told once by H2 | cases of `unsent-marks.ts` over real git: a closing record, a mark beside another change, a merge commit, a diverged head |
| S6 the clearance holds | Given a commit of marks sent after a cleared inspection, then the inspection reads cleared at it in Owlery, and the check `inspection` of `pr-check/` concludes as cleared at it | the check's program run over the sent head of the case of S1 |
| S7 the send fails | Given a push or an edit of the body that fails, then nothing is merged, the hold says why, and Owlery tries again at a read at least five minutes later. The first failure tells nobody. A second at the same commit sets the wait of H2, told once. A try that succeeds ends it | cases of a daemon with a remote that refuses, once and always |
| S8 two at once | Given that the person pushes the same commit, or that a chain starts, while Owlery sends, then the branch on GitHub holds the commit once and one pull request stands | a case of a daemon |
| S9 the pull request went meanwhile | Given that the pull request closed or merged after the read that found it open, then the send opens none | a case of a daemon |
| S10 the head moved | Given a commit that lands on the branch after the judgment, then the send carries the commit judged and not that one, and the next read judges again | a case of a daemon |
| S11 what the view says | Given commits of marks not sent yet, then the section says that Owlery pushes them, or what holds that, and does not ask the person to push. Once the send failed twice, it asks as today | cases of the offers from values |
| S12 the person's direct route before the build | Given "Direct, no records" and nothing built, then the section says that the route takes no inspection, that Owlery opens no pull request on it, and that nothing is built yet. It holds no button "Open pull request" | cases of the offer and of the section's words |
| S13 after the build | Given the same with a build, then it says that the pane's agent or the person opens the pull request with `gh` or on GitHub, that Owlery shows it here once it stands where its branch has the same name in this repository, and that the check `inspection` does not judge it | the same |
| S14 closed | Given the same with a pull request that was closed, then its rows stay, and the sentence says that it is opened again, or another is opened, in the same way | the same |
| S15 the other two routes without an inspection | Given a route the orchestrator judged direct, or the review alone, then the section says that the route takes no inspection and that Owlery opens no pull request on it. It says that one opened by hand fails the check `inspection`, and that "Route…" gives the work item a route that takes one. A start of the chain that is offered stays beside it. There is no button "Open pull request" | cases for each route, before the build, after it and with a closed pull request |
| S16 what stays | Given a hotfix branch, or a head whose inspection is cleared, on any route, then the press is offered as today. Given a route that takes an inspection, then the sentences and the button are those of today, and no press opens a pull request it does not open today | today's cases of `apps/desktop/test/pull-request-offer.test.ts` for those routes, unchanged |
| S17 an open pull request | Given an open pull request on a route that takes no inspection, then "Merge" stays disabled, and its sentence says that the route takes none and that the person merges on GitHub | cases of the merge offer |
| S18 a merge given there | Given S17 with the merge given, as after the orchestrator judged the route, nothing of the work item at work and no start of its chain offered, then the line stands under "Needs you" with H3's words, told once | cases of the judgment and of the line |
| S19 builds of two ages | Given an earlier window beside this daemon, then its button's press is refused with the new sentence, and it reads past H1's field and H3's value. Given an earlier daemon or a stored pull request beside this window, then an absent field reads as nothing owed | cases with the field absent and the value unknown |

## User flow

The work changes what a person meets after "Mark taken", and what the pull request section tells a person on a route without an inspection. The work owes `user-flow.md`, drawn before the inspection.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **When Owlery pushes by itself after a mark.** All of these hold at one read: (1) the merge is given, into the base the pull request merges into; (2) the branch's head holds GitHub's head, and every commit between them is a commit of marks, read from its bytes whoever made it; (3) the pull request is open and no draft, no chain of the work item runs, the inspection is cleared at the branch's head, and no step left, no heavy decision unread, no hold of the record and no release's close holds the merge. What GitHub says of the old head, its checks and its reviews, is not asked. The push names the commit by its id, goes to the branch the pull request is of, is never forced, and carries nothing more. It opens no pull request. It writes the pull request's body for that commit. While (1) and (2) hold and fewer than two sends of that head failed (H2), the lists carry `PullRequest.marksUnsent: true`, an optional field of `apps/desktop/src/shared/protocol-github.ts`, absent otherwise | the person, and the window |
| H2 | `personHold` `head` of #2016 is not set while H1's (1) and (2) hold, but where two sends of one commit failed at reads at least five minutes apart. A hold that stood when the daemon ended stays until a send succeeds or the head moves. Its words, its notification and its other conditions are #2016's. `heldForPerson` of #2017 is set and left out with it | the window, the daemon's notices, a build that waits for the work item |
| H3 | `personHold` gains the value `route`: the routing at the branch's head takes no inspection and the merge is given, as S18 says. It is standing in #2016's sense: a push does not tell the person again. The line's words are "The route takes no inspection, so the merge is yours". `heldForPerson` is set beside it | the window, the daemon's notices, a build that waits for the work item |

## What the daemon could do beyond the issue

None of these is in the work.

- **Bring the branch up to its base in the same push.** The base often moved while the person took the step. The merge then waits for the checks of the mark's commit and again for those of the merge of the base. It costs a judgment of the tip before the send, and the chain's merge of the base in the place of the push.
- **Open the pull request of the direct route at a press.** It costs a change of the rule that no pull request opens without a cleared inspection, a body of its own and a refusal for each way it fails.
- **Push a mark where the merge is the person's.** It costs a consent: the choice of the destination says today only that Owlery opens the pull request.

## Rule changes

| Rule | Document |
|---|---|
| Where the person gave Owlery the merge and commits that mark steps taken are all that part the branch from its open pull request, the daemon pushes them once nothing it judges itself holds the merge. That choice is its consent, and it pushes nothing else by itself outside a chain's stage and a press. | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "After a cleared inspection the daemon pushes" |
| A work item whose marks the daemon has pushed to the pull request it stores takes the turn of that pull request's base where no other work item holds it, as after its pull request stage. | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "Where a work item's merge that Owlery owes waits only for the head to hold the base's tip" |
| Where a work item's route takes no inspection, its pull request section says so and how the pull request opens, and offers no press that opens one, but at a cleared head and on a hotfix branch. | `docs/product.md` and `docs/product.ko.md`, *The inspection*, *검수*, in the rule that opens "A person opens a work item's pull request from its view" |

## Statements of a rewritten fact

### R1 what sends the branch's head after a mark

*Scope* item 1 and H1 change it.

```
git grep -n -i -E "step taken is a commit the pull request|pushes the commit it read|데몬은 브랜치의 head로 읽은 커밋" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "After a cleared inspection the daemon pushes the commit it read as the branch's head" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "검수가 합격하면 데몬은 브랜치의 head로 읽은 커밋을 올리고" | `rewritten` |
| `apps/desktop/src/daemon/daemon-word.ts` "A step taken is a commit the pull request does not hold yet" | `rewritten`, since the chain is no longer the one way |

### R2 what the pull request section says and offers where the route takes no inspection

*Scope* item 4 changes it.

```
git grep -n -i -E "holds no inspection, so the pull request|NO_INSPECTION_SAYS|nothing on the direct route|no more on the direct route|직접 하는 경로이면" -- docs apps/desktop/src apps/desktop/test
git grep -n -i -E "the button still takes a press|The button takes a press|단추는 그때도 눌" -- docs apps/desktop/src
git grep -n -i -E "opens a work item's pull request from its view only|작업의 PR은 작업 화면에서" -- docs
```

| Statement | The build |
|---|---|
| `docs/design.md` *Components and their states*, the row "The control that opens a pull request": "nothing on the direct route" and "the button still takes a press" | `rewritten` |
| `docs/design.ko.md` *부분과 그 상태*, the row "풀 리퀘스트를 여는 조작": "직접 하는 경로이면" and "단추는 그때도 눌립니다" | `rewritten` |
| `docs/product.md` *The inspection* "A person opens a work item's pull request from its view only at a cleared head" | `rewritten` |
| `docs/product.ko.md` *검수* "작업의 PR은 작업 화면에서 합격한 head에서만" | `rewritten` |
| `apps/desktop/src/shared/pull-request-offer.ts` "none, the sentence says no more on the direct route" | `rewritten` |
| `apps/desktop/src/shared/pull-request-offer.ts` "The head commit holds no inspection, so the pull request does not open." | stands, for the routes that take an inspection |
| `apps/desktop/src/shared/merge-offer.ts` "No inspection is cleared at the branch's head, so the pull request does not merge." | stands, for the routes that take an inspection |
| `apps/desktop/src/shared/merge-offer.ts`, the uses of that sentence, `NO_INSPECTION_SAYS`, in the offer | `rewritten`, so that a route that takes none has S17's sentence |
| `apps/desktop/src/renderer/view/open-pull-request.ts` "The button takes a press whatever the offer" | `rewritten` |
| `apps/desktop/test/pull-request-offer.test.ts` and `apps/desktop/test/merge-offer.test.ts`, the cases on the direct route and on the review alone | `rewritten` |
| `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/pull-request-press.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/view-open-pull-request.test.ts` and `apps/desktop/test/view-merge-pull-request.test.ts`, the other cases | stands, since their work items take an inspection |

### R3 that a branch's head GitHub does not hold is the person's to push

*Scope* items 1 to 3, H1 and H2 change it. What #2016 writes of the value `head` beside `personHold` in `apps/desktop/src/shared/protocol-github.ts` is `rewritten` too, and stands in no file of the commit read.

```
git grep -n -i -E "is not the branch's head|not the pull request's head on GitHub" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/pull-request.ts` "The pull request's head" with "is not the branch's head", the sentence of the hold | `rewritten` where commits of marks part them, and stands otherwise |
| `apps/desktop/src/daemon/chain/pull-request.ts` "that is not the branch's head. A `merged` one owes nothing" | stands, since the stage's own debt does not change |
| `apps/desktop/src/shared/merge-offer.ts` "The sentence of a branch whose head, as the daemon last read it", the sentence under it and the head of the file | `rewritten` for S11 |
| `apps/desktop/src/daemon/daemon-merge-pull-request.ts` "where its head on GitHub is not the branch's head" | stands, since the person's press pushes nothing |
| `apps/desktop/src/renderer/view/merge-pull-request.ts` "`pushed` and a branch whose head is not the pull request's head on GitHub" | stands, since it says when the pull request is unpushed and not who pushes |
| `docs/product.md` *The inspection* "A person merges a work item's open pull request from its view" | stands, since it says when "Merge" is disabled |
| `docs/roadmap.md` *Releases and the tracker*, the row of release 0.10.3 | stands, as that release's history |
| `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts`, `apps/desktop/test/inspection-apart.test.ts` and `apps/desktop/test/daemon-merge-pull-request.test.ts` | stands, since their heads differ by no commit of marks |

## Removes

- nothing
  why: The work adds no gate, check, CI step or rule that a person waits on. The button that could only be refused goes with R2's rewrite of its row.

Framed 2026-12-27 by framer, before the build.
