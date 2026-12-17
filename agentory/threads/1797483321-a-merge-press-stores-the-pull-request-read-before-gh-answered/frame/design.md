# Design: a merge press stores the pull request read before gh answered (#1342)

## Grounding

The tree as read at `59a1f079e`. The release's other work items were read on 2026-12-17, as `frame/plan.md` *Overlap with the release* states.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **A person's press of "Merge" in a work item's view merges its pull request outside the chain, through the person's `gh`.** | It says the daemon stores the pull request as merged before the press answers. *Scope* item 2 keeps that order, and the paragraph says nothing of the other fields, so no sentence of it changes (`## Rule changes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **After a cleared inspection the daemon pushes the commit it read as the branch's head** | It says the daemon reads once what GitHub gives of a check's failure and stores each failed check as an event with the pull request. A press that puts an event's output back to `unread` has the daemon read it again (G1), so the work makes the press hold to the paragraph as it stands. |
| `docs/architecture.md` *Overall layout* | The work adds no subject: what the press stores is the press's, and stays in its module (*Scope* item 1). |
| `docs/testing.md` *The runs of a work item* | The phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, the typecheck, and each changed daemon file once slowed (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the loss. It stands in the repository, and it is what the issue asks to change, so the frame changes it and offers no narrowing. |

**G1. What produces the loss: the press writes back a whole pull request it copied before its calls of `gh`** (read). `apps/desktop/src/daemon/daemon-merge-pull-request.ts` takes the stored pull request when the press starts. After `gh pr view` answers, it stores that copy with the read's fields spread over it. After `gh pr merge` and the read after it, it stores that object again with the second read's fields over it, or as it was where the second read failed. Its store takes one field from the store at the write, the comment events, which #71's fix pass 1 added. `apps/desktop/src/daemon/repositories.ts` replaces a work item's `pullRequest` whole at each write. So each field another writer stored while the press waited on `gh` goes back to its value at the press's start: a failed-check event's `output` and `taken`, the list of failed-check events itself, and `pushed`. The producer stands in the repository, and changing it is what the issue's *Done when* asks.

**G2. The writers that can store the work item's pull request while a press waits on `gh`** (read). The watch's read stores new failed-check events, and `pushed` where it rewrote the body of a head the person pushed (`apps/desktop/src/daemon/daemon-pull-request.ts`, the read and its follow of the head). A read of a failure's output stores that event's `output` (same file). A hand to the crafter stores the `taken` of failed-check and comment events (`apps/desktop/src/daemon/daemon-line-comments.ts`). A comments read and a set aside store comment events (`apps/desktop/src/daemon/daemon-pull-request-comments.ts`). No code of the files named here reads whether a press runs (executed: `git grep -n "MergePullRequestSubject"` over them at `59a1f079e` prints nothing). The press refuses at its start and again just before `gh pr merge` where the chain runs or a pane's stage stands, so a stage's store between those two points is possible, though no case of the tree makes one.

**G3. Every writer of a work item's stored pull request, and which of them shares G1** (executed: `git grep -n "setWorkItem(.*pullRequest" -- apps/desktop/src` at `59a1f079e`, with the store's one setter, `repositories.ts#RepositoryStore.setWorkItem`, as the only place a stored pull request changes; `git grep -n "\.pullRequest = "` finds no other write; a client's `setWorkItem` takes the pin, the mute, the group and the account alone, read in `apps/desktop/src/daemon/work-item-setting.ts`). Each place the command printed, and what it writes:

| Writer | What it writes | Writes an object read before an await? | Shares G1? | Changed here? |
|---|---|---|---|---|
| The press of "Merge", `daemon-merge-pull-request.ts`, its two writes | the copy of G1 | yes | it is G1 | yes, *Scope* items 1 to 3 |
| The watch's read, `daemon-pull-request.ts` | the pull request it read at its start with the read's fields over it | yes | no: at the write it compares the store with what it read at its start, keeps out its write where anything but outputs, hands and comment events changed, and takes those three from the store (G4) | no |
| The pull request stage, `daemon-pull-request.ts` (#1346's first place) | a pull request newly read after its push, with the comment events of the store at the write where the address is the same | no: the object comes from `gh`'s answer, and the store's part is read at the write | no: it replaces the stored pull request on purpose, and what it carries over is #1346's question (G5) | no |
| The look's adoption, `daemon-pull-request.ts` (#1346's second place) | a pull request found and newly read, with the comment events of the store at the write | no, and it stores nothing where the work item stored an open pull request meanwhile | no, as for the stage | no |
| The press of "Open pull request", `daemon-open-pull-request.ts` (#1346's third place) | a pull request newly read after its push, with the comment events of the store at the write | no | no, as for the stage | no |
| A read of a failure's output, `daemon-pull-request.ts` | one event's `output`, over the store read after `gh` answered | no | no | no |
| A comments read, `daemon-pull-request-comments.ts` | the comment events, over the store read after `gh` answered | no | no | no |
| A set aside, `daemon-pull-request-comments.ts` | the comment events, with no await | no | no | no |
| A hand to the crafter, `daemon-line-comments.ts` | the `taken` of the events handed, over the store read after the batch's commit | no | no | no |

**G4. The watch's read already keeps what other writers stored while it waited** (read). Its comparison at the write is in `apps/desktop/src/daemon/daemon-pull-request.ts`, beside the comment that opens "A read of an output stores the pull request with that event's output alone changed". The case of `apps/desktop/test/daemon-merge-pull-request.test.ts` that opens "keeps what a press read while a read of the watch asked gh" holds that the watch does not store over a press.

**G5. #1346's three places store a pull request newly read and carry only its comment events** (read). The issue's own *What produces it* names them, and `apps/desktop/src/daemon/comment-events.ts#commentsCarried` is the carry. Whether they also carry failed-check events is the decision #1346's *Done when* asks for. Their objects are not copies read before an await, so G1 does not produce their loss, and this work leaves them to #1346.

**G6. The tree already writes a read's fields over a store as it stands at the write** (read). `apps/desktop/src/daemon/daemon-release-close.ts` keeps what a read of a release's pull request found over the release's close as the store holds it at that moment, with the read's time. *Scope* items 1 and 2 give the press the same shape.

**G7. The offer the press judges by reads only fields the press's own read sets** (read). `apps/desktop/src/shared/merge-offer.ts#mergeOffer` reads the pull request's `state`, `draft` and `mergeState`. So the offer's answer is the same whether it is given the press's read or the store after the press's write, and the order of the press's refusals does not change.

**G8. The files the work changes, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `59a1f079e`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/daemon-merge-pull-request.ts` stands at 259 lines and `apps/desktop/test/daemon-merge-pull-request.test.ts` at 300. `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 806, past the guide, and the work changes three of its comments alone (*Scope* item 4).

**G9. The sentences that state what the press stores** (executed: `git grep -n -e "or a press" -e "a press's" -e "as the press copied" -e "press replaced" -e "stores the pull request as" -- apps/desktop/src docs ':!docs/*.ko.md'` at `59a1f079e`). Of the lines it printed, these state what the merge press stores, and *Scope* item 4 names each: `daemon-merge-pull-request.ts`, the press's doc comment and its store's; `daemon-pull-request.ts`, the watch's read's doc comment, its comment that opens "A read of an output stores", and the doc comment of the settle of failures. `docs/architecture.md`, the paragraph on the press of "Merge", says the merged pull request is stored before the answer, which still holds. `daemon-pull-request-comments.ts` and `repositories.ts` name the press that opens a pull request. Every other line names a press of the window's pointer or keyboard.

**G10. The suite's stand-in for `gh` holds one call while the daemon takes other requests** (read). The cases of `apps/desktop/test/daemon-merge-pull-request.test.ts` that open "keeps what a press read" and "keeps the person's set aside" hold `gh pr view` and `gh pr merge` with `held: true`, send another request to the daemon meanwhile, and let the call go.

**G11. No probe ran, and the policy root has no index** (executed: `ls` of the worktree's `node_modules` and `apps/desktop/node_modules`, which do not stand; `ls docs`, which holds no `README.md`). G1 is a reading of the code, and the new case shown red against the code before the change, as contract rule 15 asks, is the run that shows the loss. With no index, `## Rule changes` would name the document that states a rule, and this work changes none.

**G12. The change reaches what the built app is built from, and nothing the window draws** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, and `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and `apps/desktop/src/main/` for `screenshots`. The work changes files under `apps/desktop/src/daemon/` alone.

## Scope

In:

1. **The press's first write**, after its `gh pr view` answers, sets on the pull request as the store holds it at that write the fields the read gives, and no other: `number`, `url`, `state`, `head`, `base`, `draft`, `checks`, `list`, `listCount`, `mergeState`, `mergeCommit` where the read gives one, `readAt` at the daemon's clock and `failure` as null. It removes `held`, and `mergeState` where the read gives none, as the press does now. Every other field stands as the store holds it at the write: `pushed`, `failedChecks` with each event's `output` and `taken`, `comments`, and `mergeCommit` where the read gives none. The write stays in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`.
2. **The press's second write**, after the merge went through, sets the same fields from the read after the merge, with `state` as `merged`. Where that read fails, it sets `state` as `merged` and removes `held`, and sets nothing else. Every other field stands as the store holds it at the write. The merge is stored before the press answers, as now.
3. **A write finds another pull request or none.** Where at a write the store holds no pull request for the work item, or one at another address than the one the press read, that write stores nothing. At the first write the press then refuses with a sentence and calls no `gh pr merge`. At the second write the merge has gone through on GitHub, and the press answers it as it does now.
4. **The sentences that say what the press stores** say what it does after items 1 to 3, each place G9 names in `daemon-merge-pull-request.ts` and `daemon-pull-request.ts`. The three comments of `daemon-pull-request.ts` change in place, and the file does not grow (G8).
5. **The cases** of *User scenarios & acceptance*, among them the case the issue's *Done when* names: the store's other fields are written while the press waits on a stand-in `gh`, and the case shows them kept.

Out:

1. The three places #1346 names, the pull request stage, the look's adoption and the press of "Open pull request". They replace the stored pull request with one newly read, which G1 does not produce (G3, G5), and what they carry over is #1346's.
2. The watch's read, which keeps what other writers stored while it waited (G4).
3. One mechanism every writer of the stored pull request would share, beyond the issue, as *What the daemon could do beyond the issue* states.
4. What the press refuses and when, apart from item 3. The offer reads only fields the press's read sets (G7).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. An output read while the press reads the pull request stays | Given a failed-check event at the head whose output reads `unread`. When the daemon reads that output and stores it as `kept` while the press's `gh pr view` is held. Then after the press's first write the event's output reads `kept`, and the daemon asks `gh` for that output no second time. | A daemon case with the stand-in `gh`, shown red against the code before the change. |
| S2. What is stored while the merge is asked stays in the merged pull request | Given a press whose `gh pr merge` is held. When another writer of G2 stores a field the press does not set meanwhile, a failed-check event's `output` or `pushed`. Then the pull request stored as merged holds that field as the other writer stored it. | A daemon case with the stand-in `gh`, shown red against the code before the change. |
| S3. The press's own fields are set | When a press merges and the read after the merge answers. Then the stored pull request reads `merged`, with the `head` and `base` of that read. | The case of `apps/desktop/test/daemon-merge-pull-request.test.ts` that opens "merges at a cleared head", which holds `state`, `head` and `base`, unchanged. |
| S4. The read after the merge fails | When the merge went through and the read after it fails. Then the stored pull request reads `merged`, holds no `held`, and holds every other field as the store held it at the write. | The case that opens "stores the pull request merged where the read after the merge fails", with the other fields asserted. |
| S5. Comment events stay, as #71 fixed | When a set aside lands while the press asks `gh`. Then both writes keep it. | The case that opens "keeps the person's set aside", unchanged. |
| S6. The store holds another pull request or none at the first write | When at the first write the store holds no pull request, or one at another address. Then the press stores nothing, refuses with a sentence, and calls no `gh pr merge`. | A case of the press's write. |
| S7. The daemon closes during the press | When the daemon closes while the press waits on `gh`. Then the press stores nothing, as now. | The two cases that hold scenario 10, unchanged. |
| S8. A pull request an earlier build stored | Given a stored pull request with no `base`, `draft`, `failedChecks` or `mergeState`, as an earlier build writes it. When the press writes. Then the fields its read gives stand, and the fields that were absent and the read does not set stay absent. | A case of the press's write. |

## User flow

The work changes no flow a user follows: the press of "Merge" and what the view shows after it stay as they are, and only fields the press used to undo stay as they were stored.

## Data & interfaces

The work has no handover: the stored pull request (`apps/desktop/src/shared/protocol-github.ts#PullRequest`) and every message keep their form.

## What the daemon could do beyond the issue

- **Inside the scope, cheap.** The press's writes also keep the `taken` of a failed-check event that a hand to the crafter stores while the press waits, which the issue does not name. *Scope* items 1 and 2 already hold it, so it costs no more than the issue.
- **Beyond the scope.** One count of the stores of each work item's pull request, kept by the store's setter, which every writer that reads before an await compares at its write. It would take the place of the watch's comparison of the whole object (G4) and of each writer's own list of what it carries, and a writer added later could not undo another's store by forgetting a field. Drafted as a follow-up.
- **Beyond the scope.** The daemon sees each read of a failure's output it makes. It could log a second read of the output of one event, which is the cost this defect made, so the next writer that undoes a store shows in the log before a review finds it. Drafted as a follow-up.

## Rule changes

- nothing
  why: `docs/architecture.md` *Code runs the order, the orchestrator judges* already says that the press stores the merged pull request before it answers and that the daemon reads a failure's text once. The work makes the press hold to both and changes no sentence.

## Removes

- nothing
  why: the work changes what the press's two writes take from the store. The carry of comment events that #71 added stays true as a part of writing over the store as it stands, and its case stays.

Framed 2026-12-17 by framer, before the build.
