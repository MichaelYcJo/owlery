# Review round 1: 1797363381-others-writing-on-the-pull-request

```iadd
target: d531db465 against origin/release/v0.9.0
```

This is the work item's first round, so it carries no fact from an earlier round, and every verdict below was reached at `d531db465`. Stage 1 read issue #71 through `gh issue view 71`, `routing.md`, the diff against `origin/release/v0.9.0` and the code the diff calls, the untouched writers of a stored pull request among it (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/daemon/daemon-open-pull-request.ts`). The probes and the breaks ran in a clone of the branch at the target, with its own install (`pnpm install --frozen-lockfile --offline`). Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, the frame, `frame/questions.md`, `gaps.md`, `changelog.md` and the three phase records.

The base, `origin/release/v0.9.0`, holds #1331 and #1332 past the branch's merge base `a8777687a`. Their diff touches `apps/desktop/src/daemon/daemon.ts` in one line that hands the ready worktrees' keeper its list, `apps/desktop/src/renderer/index.html` in the Machine dialog's styles, `apps/desktop/test/screenshots-views.ts` in the Machine view's wait, and paragraphs of `docs/architecture.md` and `docs/design.md` on the ready worktree and the update. None of it is what this work reads: the watch, the pull request's store, the line's rule, the comments part or the batch of line comments. `git merge-tree --write-tree --name-only HEAD origin/release/v0.9.0` exited 0 and named no conflicted file.

`chain_check.py --baseline origin/release/v0.9.0 --worktree` printed two notices at the frame. At `frame/design.md:134`: "this `to` repeats a passage of `docs/product.md`: 4 of its runs of 15 words stand there, one of them "a review, a comment on a line or a file of the diff, and a"". At `frame/design.md:143`: "this `to` repeats a passage of `docs/architecture.md`: 4 of its runs of 15 words stand there, one of them "a review, a comment on a line or a file of the diff, and a"". The round weighs both as no finding. The shared words are the one enumeration of the three kinds of writing, the subject of each sentence. Of that subject the `docs/architecture.md` sentence says what the daemon stores and reads, and the `docs/product.md` item what the person sees and does. Neither sentence restates a rule the other keeps.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged:

- `paired titles 15/20`, `check-failures.test.ts:75` with `comment-events.test.ts:109`: the case stands, since it holds `isCommentEvent` and `commentEventOf`, the store's reader of a comment event, and its pair holds `isFailedCheck` and `failedCheckOf`, another unit.
- `paired titles equal`, `check-failures.test.ts:57` with `comment-events.test.ts:44`: the case stands, since it holds `withComments` and its pair holds `withFailures`, two functions over two fields of the pull request.
- `unasserted`, `pull-request-comments-view.test.ts:164`: the case stands, since its last `app.until` waits for the long file's lines 250 and 251 marked and in sight and throws where they never are, which phase 2's break of the scroll in `diff-view.ts#drawBody` showed failing.
- `unreached export`, `chain-run.ts:152` `GhKind`, `chain-run.ts:155` `isCommentsRead` and `chain-run.ts:160` `NO_WRITING`: each stands, since `chain-run.ts` itself uses it (lines 184, 186, 263, 287 and 300), so no case is dead and only the `export` keyword is more than the file needs.
- `unreached export`, `screenshots.ts:12` `VIEWS`: it stands, since `screenshots.ts:13` and `:44` read it; the diff only adds the view `pull-request-comments` to it.

## Findings

### 1. A press of "Merge" stores the comment events it read before asking `gh`, so a set aside, a hand's mark or a new event stored meanwhile is undone

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:148`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:156`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:186`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:223-226`, `apps/desktop/test/daemon-merge-pull-request.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge_clobber.test.ts` in `apps/desktop` of the clone (`## Probes`); executed `git grep -n -E "setWorkItem\(.*pullRequest" d531db465 -- apps/desktop/src/daemon`; read `apps/desktop/src/daemon/daemon-merge-pull-request.ts:134-186`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:223-226`
```

Why it matters: the press of "Merge" takes the stored pull request at `daemon-merge-pull-request.ts:134`, copies it at `:148`, asks `gh pr view` and stores `{ ...kept, ...viewed }` at `:156` through `store` (`:223-226`), before its refusals. After a merge it stores `{ ...read, ...viewed }` at `:186`. Both carry the `comments` of the copy taken before the calls. This work made the stored pull request hold the comment events of H1, which three other acts write while a press waits on `gh`: a comments read (`daemon-pull-request-comments.ts:193`), a set aside (`:221`) and a hand's mark (`daemon-line-comments.ts:314`). The watch's own read was taught to keep them (`daemon-pull-request.ts:443`, C11), and the press was not. The probe pressed "Merge" with its `gh pr view` held, set the review aside while it was held, then let the view answer with another head. The press refused, as it should, and the stored review read `taken: null` again, so the line read `waiting`, `wrote` once more. A hand's mark lost the same way leaves a handed comment pickable, so the person can hand it twice once its batch closes. An event a comments read stored meanwhile is lost, and since that read recorded the `updatedAt` it read, no comments read is due again until GitHub's `updatedAt` moves (`commentsDue`). The command above lists every store of a pull request in the daemon. Of them, only the press's two stores carry a copy read before an `await`; the stage carries the events at its store (`daemon-pull-request.ts:270`), the look and the open press store another pull request, and the rest read the store at the moment they write. A case of the press with a set aside during its held `gh pr view` belongs in `apps/desktop/test/daemon-merge-pull-request.test.ts`.

```ts
// apps/desktop/src/daemon/daemon-merge-pull-request.ts
import { withComments } from "./comment-events";

  /** The pull request given, with the comment events the store holds now in place of those the press copied before it asked gh: a comments read, a set aside or a hand may have stored them while gh was asked (`daemon-pull-request-comments.ts`). */
  private withStoredComments(workItemId: number, pullRequest: PullRequest): PullRequest {
    const current = this.uses.store.workItem(workItemId)?.item.pullRequest;
    return current?.url === pullRequest.url ? withComments(pullRequest, current.comments ?? []) : pullRequest;
  }

  // line 186
    this.uses.store.setWorkItem(item.id, { pullRequest: this.withStoredComments(item.id, merged) });

  /** Stores the pull request with the work item, with the comment events stored now, where the daemon has not closed and the work item is still listed, and sends every client the lists where it changed. */
  private store(workItemId: number, pullRequest: PullRequest): void {
    if (this.closing.signal.aborted) return;
    if (this.uses.store.setWorkItem(workItemId, { pullRequest: this.withStoredComments(workItemId, pullRequest) }) === true) this.uses.broadcastInbox();
  }
```

```iadd
verdict: fixed c7e59aa7f
answer: Both stores of the press now go through `MergePullRequestSubject.store`, which writes the press's read with the comment events the store holds at the write (`withComments(pullRequest, current?.comments ?? [])`), as the watch's read keeps them, and takes `lists` so the store after the merge still sends no lists before the answer (f57ec81ed, then c7e59aa7f, which dropped an address check whose other arm no reachable store gives). The fix adds a carry to the write and replaces no way of deciding. It is a race's fix, and the new case "keeps the person's set aside that lands while the press asks gh" of `apps/desktop/test/daemon-merge-pull-request.test.ts` opens the window twice: the stand-in holds the press's `gh pr view` while the review is set aside, and then holds `gh pr merge` while dana's comment is set aside; it was shown red by `agentic red --from 2f75fac6a` on `expected [ null, null ] to deeply equal [ 'set aside', null ]`. `agentic mutate` on the press: the store after the merge put back to a direct `setWorkItem` failed the same case on `[ 'set aside', null ]` against `[ 'set aside', 'set aside' ]`; the carry taken out failed it on `[ null, null ]`; `&& lists` taken out failed "merges at a cleared head into the default branch" on the order of the answer and the lists; 3 mutants, 3 red, none survived. A mutant of the dropped address check survived the first run, and the check went with c7e59aa7f. The evidence's `git grep -n -E "setWorkItem\(.*pullRequest"` at HEAD prints one store of the press, `daemon-merge-pull-request.ts:235`, and the others the finding read. Left out of the fix, and named for a follow-up: the press's copy also carries the failed checks' `output` (#70) and `pushed`, which a read of a check's output or a stage may store while the press waits, a defect the base holds without this work.
```

### 2. The view keeps showing a comment's old text after the daemon kept the new one, and a hand sends a text the person never saw

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/pull-request-comments.ts:42-44`, `apps/desktop/src/renderer/pull-request-comments.ts:168`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:190-192`, `apps/desktop/test/pull-request-comments-view.test.ts`
evidence: read `apps/desktop/src/renderer/pull-request-comments.ts:42-44`, `apps/desktop/src/renderer/pull-request-comments.ts:153-171`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:184-193`, `apps/desktop/src/daemon/comment-events.ts:105-108`, `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md:96`, `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md:100`
```

Why it matters: C6 has the text asked of the daemon when the part shows, and C10 has the daemon keep a text GitHub changed. The daemon keeps it (`daemon-pull-request-comments.ts:190`), but where the events are otherwise the same it stores nothing and sends no lists (`:192`). The part asks for the texts only where `eventsKey` changes (`pull-request-comments.ts:168`), and that key holds each event's kind, id and `words` alone (`:42-44`). So the part shows the old text for as long as the window holds its read. A hand then quotes the daemon's new text (`comment-events.ts#handPicked`), which the person never read in the view. Phase 2's record claims "the view shows the new text at its next opening"; the read is a module value that no closing of the view clears, so closing and opening the same work item's view asks nothing, and only a view of another work item whose pull request holds events makes the part ask again. A case belongs in `apps/desktop/test/pull-request-comments-view.test.ts`: the stand-in's comments read gives a changed text at a moved `updatedAt`, and the part shows it. The fix below adds a server message, which H2 of `frame/design.md` does not hold, so the fix pass or the orchestrator may answer it with a correction row; a field of H1 that changes with the text is the other way, and #72 reads H1.

```ts
// apps/desktop/src/shared/protocol.ts, ServerMessage
  // Tells every client that the daemon kept a changed text of a comment event of a work item's pull request, whose events the lists carry unchanged, so a window that shows them asks for the texts again.
  | { type: "pullRequestCommentsChanged"; workItemId: number } // NAME NOT IN TREE

// apps/desktop/src/daemon/comment-texts.ts: KeptComments.keep answers "same", "written" or "failed" in place of a boolean // NAME NOT IN TREE

// apps/desktop/src/daemon/daemon-pull-request-comments.ts, read(), in place of lines 190 to 192
    const kept = read.comments.map(({ event, text }) => ({ event, did: this.texts.keep(workItemId, event, text) }));
    this.texts.keepOnly(workItemId, events);
    if (JSON.stringify(current.comments ?? []) === JSON.stringify(events)) {
      // A text GitHub changed is no new event, so no lists go out; the window that shows the texts is told to ask again.
      if (kept.some(({ event, did }) => did === "written" && current.comments?.some((each) => sameComment(each, event)))) this.uses.broadcast({ type: "pullRequestCommentsChanged", workItemId }); // NAME NOT IN TREE: CommentsUses has no broadcast
      return false;
    }

// apps/desktop/src/renderer/pull-request-comments.ts
/** Takes the daemon's word that a text of the work item's events changed: the part forgets its read of that work item's texts and draws again, which asks for them. */
export function takePullRequestCommentsChanged(message: Extract<ServerMessage, { type: "pullRequestCommentsChanged" }>): void { // NAME NOT IN TREE
  if (read?.workItemId !== message.workItemId) return;
  read = null;
  redraw();
}
```

```iadd
verdict: fixed d9b2363e0
answer: The daemon sends every client `pullRequestCommentsChanged { workItemId }` where a comments read wrote a new text for an event the stored pull request already held, whether or not the events changed, since the window's key holds only each event's kind, id and `words`; `KeptComments.keep` answers `same`, `written` or `failed`; the window's `takePullRequestCommentsChanged` lets go of its read of that work item's texts and draws again, which asks for them; H2 of `frame/design.md` holds the message and the handler, as the correction row of `frame/plan.md` *Judgments of the run* allows (e8c4842fc). Cases: "tells every client to read the texts again" and the case "reads the comments again where the view's updatedAt moved" of `apps/desktop/test/daemon-pull-request-comments.test.ts`, the keep's answers in `apps/desktop/test/comment-texts.test.ts`, and "shows a comment's new text once its author edited it on GitHub" of `apps/desktop/test/pull-request-comments-view.test.ts`, each shown red by `agentic red --from c7e59aa7f` (the built-app case on "the window never showed the review's text as lee edited it"). `agentic mutate`: the keep's four answers, 4 red; the subject's broadcast taken out, sent for any answer, and sent for a new event, 3 red; the root's and the watch's `broadcast` seams and the window's table entry, each red; the window's `read = null` taken out, red. The guard on the work item survived its first run, and 71dc6c1c1 added to the built-app case a text written for the second work item alone, under which the window sends no `readPullRequestComments`; the mutant then failed on `expected 1 to be +0`. Phase 2's record (`trail/phases/phase-2.md`) says "the view shows the new text at its next opening", which was false at its own commit as the finding showed; HEAD shows the new text once the daemon keeps it.
location: `apps/desktop/src/daemon/comment-texts.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/test/comment-texts.test.ts`, `apps/desktop/test/daemon-pull-request-comments.test.ts`, `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md`
```

### 3. The sentence of a hand, or the refusal of a press, lands in another work item's view where the person moved to it before the answer came

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/pull-request-comments.ts:155-160`, `apps/desktop/src/renderer/pull-request-comments.ts:211-246`, `apps/desktop/test/pull-request-comments-view.test.ts`
evidence: read `apps/desktop/src/renderer/pull-request-comments.ts:27-33`, `apps/desktop/src/renderer/pull-request-comments.ts:95-102`, `apps/desktop/src/renderer/pull-request-comments.ts:153-246`, `apps/desktop/src/renderer/column.ts:449-452`, `apps/desktop/src/renderer/line-comments.ts:405-414`
```

Why it matters: `handed`, `refused`, `picked`, `handing` and `settingAside` are module values with no work item (`pull-request-comments.ts:27-33`). A view of another work item clears `handed`, `refused` and the picks (`:155-160`) and leaves the press waiting. When the answer comes, `takePullRequestCommentsHanded` (`:222-230`) writes the hand's sentence, such as "Batch 1 … waits for the pane", and the refusal arm (`:240-246`) writes the daemon's refusal, then each draws the part of the work item now in view (`column.ts:449-452`) and `showActs` writes them there (`:95-102`). That view then says a batch was handed, or names a refusal, of a work item it does not show, and the person's picks there are cleared. The Changes tab's send keeps its sentence to the work item it was sent from (`line-comments.ts:405-414`). The daemon answers a hand after git's reads and a commit, so a move to another view within that time is a person's ordinary act. A case belongs in `apps/desktop/test/pull-request-comments-view.test.ts`: a hand held at the stand-in, a move to another work item's view, and that view's part saying nothing of the hand.

```ts
// apps/desktop/src/renderer/pull-request-comments.ts
// The work item the press the part waits on was sent for, so its answer speaks only in that work item's view.
let pressedOn: number | undefined;

// in setAside() and hand(), beside `settingAside = request();` and `handing = request();`
  pressedOn = workItemId;

export function takePullRequestCommentsDone(requestId: number): boolean {
  if (requestId !== settingAside) return false;
  settingAside = undefined;
  if (pickedOn === pressedOn) picked.clear();
  drawn = undefined;
  redraw();
  return true;
}

export function takePullRequestCommentsHanded(message: Extract<ServerMessage, { type: "lineCommentsSent" }>): boolean {
  if (message.requestId !== handing) return false;
  handing = undefined;
  if (pickedOn === message.workItemId) {
    picked.clear();
    handed = sentSays(message);
  }
  drawn = undefined;
  redraw();
  return true;
}

// takePullRequestCommentsRefusal, the arm of a press
  if (requestId !== settingAside && requestId !== handing) return false;
  settingAside = undefined;
  handing = undefined;
  if (pickedOn === pressedOn) refused = said;
  drawn = undefined;
  redraw();
  return true;
```

```iadd
verdict: fixed bbf7e3960
answer: The press the comments part waits on now holds the work item it was pressed on (`settingAside` and `handing` hold `{ requestId, workItemId }`), and its answer clears the picks and writes the hand's sentence or the refusal only where `pickedOn` is still that work item; the rest of the part's state was already keyed (`asked`, `read`, `pickedOn`), and a move to another view already cleared `handed` and `refused`. No new name was added. The race's window is opened by the new case "says nothing in another work item's view of a press answered after the person moved to it" of `apps/desktop/test/pull-request-comments-view.test.ts`: the press, the move to the first work item's view and its pick run in one turn of the page, so the answer can only come after the move; the case takes each arm, a hand that goes through, a hand refused while the batch stands open, and a set aside. It was shown red by `agentic red --from d9b2363e0` on `expected [ false, …(2) ] to deeply equal [ true, '', '' ]`. `agentic mutate`, 6 mutants, 6 red: each guard made always true failed the new case at its arm (picks cleared, the sentence shown, the refusal shown), and each made always false failed "makes the line wait naming who wrote" where the press's own view lets go of the picks, says the hand and says the refusal.
```

### 4. A hand refused for a text Owlery keeps none of tells the person to refresh, and nothing then writes the text again

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/comment-events.ts:102`, `apps/desktop/test/comment-events.test.ts:97`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:184`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:190`
evidence: executed `git grep -n -F "Refresh, and hand it" d531db465 -- apps docs`, which printed `apps/desktop/src/daemon/comment-events.ts:102` and `apps/desktop/test/comment-events.test.ts:97`; read `apps/desktop/src/daemon/daemon-pull-request-comments.ts:46-50`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:184-191`, `apps/desktop/src/daemon/comment-texts.ts:45-63`
```

Why it matters: `handPicked` refuses an event whose text the daemon keeps none of with "Refresh, and hand it once the view shows its text" (`comment-events.ts:102`). Such an event stands where the text's write failed: `KeptComments.keep` answers false and logs, and the comments read ignores the answer and records itself as one that succeeded (`daemon-pull-request-comments.ts:184`, `:190`). A refresh makes the watch read the pull request at once, and `commentsDue` owes no comments read while `updatedAt` stands after a read that succeeded (`:46-50`; the case "owes one where the view's `updatedAt` differs … however long ago that read was" holds that). So no refresh writes the text, the view keeps "Owlery keeps no text of this.", and the hand keeps refusing until GitHub's `updatedAt` moves, which a pull request at rest never does. The search above is a sample of the sentence's statements, by its words; the view's `TEXT_NOT_KEPT` (`view/pull-request-comments.ts:28`) states the same absence in other words and gives no advice, so it stays. The changed sentence needs its case at `comment-events.test.ts:97` changed in the same commit (contract rule 14), and the window shows the text once kept only with finding 2's fix.

```ts
// apps/desktop/src/daemon/daemon-pull-request-comments.ts, read(), in place of lines 184 and 190
    // A text that was not written leaves the read owed again after the rest wait, as a read that failed is (`commentsDue`).
    const kept = read.comments.map(({ event, text }) => this.texts.keep(workItemId, event, text)).every(Boolean);
    this.reads.set(workItemId, { url: owed.url, updatedAt: read.updatedAt, began, failed: !kept });

// apps/desktop/src/daemon/comment-events.ts:102
    if (textOf(event) === null) return `Owlery keeps no text of the ${named(ref)}, so it cannot hand it. Owlery reads it from GitHub again at a later read of the pull request; hand it once the view shows its text.`;
```

```iadd
verdict: fixed d9b2363e0
answer: The comments read records itself as failed for `commentsDue` where a text's write answered `failed`, so the next read of the watch owes another after the rest wait though `updatedAt` stands, and the events it stored stand; the hand's refusal now reads "Owlery keeps no text of the …, so it cannot hand it. Owlery reads the text from GitHub again at a later read of the pull request; hand it once the view shows it.", pinned in `apps/desktop/test/comment-events.test.ts` in the same commit, and the window shows the text once written through finding 2's message. The case "owes a read again where a text's write failed, though GitHub's updatedAt stands, and none once the text is written" of `apps/desktop/test/daemon-pull-request-comments.test.ts` was shown red by `agentic red --from c7e59aa7f`, at its wait for the second read; `agentic mutate` of `failed: kept.some(…)` to `failed: false` failed it. The evidence's `git grep -n -F "Refresh, and hand it"` at HEAD over `apps` and `docs` prints none. A text lost from the run folder after a read that succeeded is read again only at the next read something makes due, as `frame/plan.md` row A3 states.
location: `apps/desktop/src/daemon/comment-texts.ts`, `apps/desktop/test/comment-texts.test.ts`, `apps/desktop/test/daemon-pull-request-comments.test.ts`
```

## Confirmations

What matched: the change does what issue #71 asks for each *Done when* item, apart from the defects findings 1 to 4 name. A review, a comment on the diff and a conversation comment by another login become events with author, text, file and lines (`pull-request-comments.ts#commentsOf`, `comment-events.ts#commentsAfter`); the line waits with `wrote` and names the author (`line-state.ts#commentsHolding`, `view/line.ts#wroteSays`), and a notification is raised (`view/notifications.ts#newWriting`); the view lists the comments, and a comment's place opens the Changes tab on the branch at its lines (`diff-view.ts#openCommentPlace`, `view/diff.ts#commentPlaceSays`); a hand writes one batch of H4 through the send's path (`daemon-line-comments.ts#handPullRequestComments`); bots' events stand apart and hold no line. Read at those units and in their cases.

What matched: Owlery writes nothing on the pull request. The diff adds one call of `gh`, `ghCall(cli, "api", "graphql", args)` at `daemon-pull-request-comments.ts:173` with the query `COMMENTS_QUERY`, which opens with `query` and holds no `mutation`, and adds `updatedAt` to the fields of `gh pr view` (`github.ts#VIEW_FIELDS`); the pass's prompt of a handed batch says to write nothing on GitHub (`comments-prompt.ts#NOTHING_ON_GITHUB`). Executed `git diff origin/release/v0.9.0...HEAD -- apps/desktop/src | grep -nE "^\+.*(ghCall\(|pr\(cli|\"api\"|mutation)"`, which printed that call and a comment line alone.

What matched: what worked before still works. The send of line comments, split into `commitBatch` and `chainStarted` (`daemon-line-comments.ts:278-360`), runs the same reads, turn, commit, removal on a failed commit and chain start in the same order; `viewPullRequest` gives what it gave through `viewPullRequestUpdated`; `dropCheckOutputs`, now `dropTexts`, still drops the outputs and the tries. Read at those units; phase 3's breaks of the split's seams are a claim this round did not run again.

What matched: the tests protect the seams the diff touches. Of the seams no phase record claims, the root's entries of `readPullRequestComments` and `setAsidePullRequestComments` (`daemon.ts:699`) and the window's routing of a comments refusal (`renderer.ts:701`) each failed a case when broken (`## Probes`). The other seams the phase records name as broken (the watch's carry, the stage's carry, the look's read, the handler of a hand, the root's text, the part's draw and routes) are claims this round read and did not run again.

What matched: each subject the frame placed in a module of its own stands there. *Scope* items 1 to 4 and 7 each hold their logic in the module the item names; `daemon-pull-request.ts` holds calls into `daemon-pull-request-comments.ts` and the watch's own keep of the events in its store (`daemon-pull-request.ts:437-443`), which is the watch's read; `daemon.ts` gains no line (994 at the target). Read at the diff of each file.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, run from the worktree's top, named the five files below as grown past the guide of 800; the lines under it judge each.

One subject: `apps/desktop/src/daemon/github.ts` holds one subject, as the module of Owlery's calls of `gh` and the store's reader of a pull request, and the change adds the field `updatedAt` to its read and the comment events to that reader.

One subject: `apps/desktop/src/renderer/index.html` holds one subject, the page's markup and its styles, and the change adds the comments part's container and its styles beside the pull request section's others.

One subject: `apps/desktop/src/renderer/renderer.ts` holds one subject, the window's entry that routes each message of the daemon to the part that asked, and the change adds the comments part's routes alone.

One subject: `apps/desktop/test/chain-pull-request.test.ts` holds one subject, the cases of the chain's pull request stage, and the change adds one case of that stage, the carry of the comment events across a later head.

One subject: `apps/desktop/test/screenshots-views.ts` holds one subject, the screenshot run's table of views, and the change adds the one view `pull-request-comments`, whose body stands in `apps/desktop/test/screenshots-comments.ts`.

## Nits

| What differs | Location |
|---|---|
| C7's *Verifiable how* names cases of `apps/desktop/test/diff-view.test.ts`, and the build put the case of C7 in the new built-app file `apps/desktop/test/pull-request-comments-view.test.ts`, since the world of `diff-view.test.ts` stores no pull request (`trail/phases/phase-2.md`). | `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md:97` |
| *Scope* item 8 names `apps/desktop/src/renderer/diff-view.ts` alone for the scroll to a comment's line, and the build also gave `apps/desktop/src/renderer/diff-editor.ts` the marked lines and `markedRow`, `apps/desktop/src/renderer/line-comments.ts` the option `marked`, and `apps/desktop/src/renderer/view/diff.ts` `commentPlaceSays`. | `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md:59` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether resolving a review thread on GitHub moves the pull request's `updatedAt`. Where it does not, a person's comment on a thread resolved on GitHub keeps the line waiting until something else moves `updatedAt` or the person sets it aside, since C4 reads `resolved` only at a comments read. G4 measured comments and reviews alone, and no read-only probe of this round could show it. | `apps/desktop/src/daemon/daemon-pull-request-comments.ts#commentsDue`, `agentory/threads/1797363381-others-writing-on-the-pull-request/frame/design.md` G4 | the orchestrator, in the run on the real path that phase 2's *Verified by* cell names |
| The suite, the repository-wide lint and the typecheck at the target, `unverified` by this round under contract rule 2. | the broad gate | the orchestrator, in its broad run |

## Probes

`<scratch>` below is this round's scratch directory, and `<clone>` the clone of the branch at the target inside it, with its own install.

| Command | Result |
|---|---|
| `agentic mutate src/daemon/daemon.ts --replace 'readPullRequestComments: (socket, message) => this.clientsSubject.send(socket, this.pullRequest.answerComments(message))' 'readPullRequestComments: () => undefined' --replace 'setAsidePullRequestComments: (socket, message) => this.clientsSubject.send(socket, this.pullRequest.setAsideComments(message))' 'setAsidePullRequestComments: () => undefined' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts --bail=1" --out <scratch>/mut-root`, in `<clone>/apps/desktop` | `2 mutants, 2 red, 0 SURVIVED`: the first failed "stores what other logins wrote as events at the daemon's clock …", the second "reads the comments again where the view's updatedAt moved …" |
| `agentic mutate src/renderer/renderer.ts --replace '    if (takePullRequestCommentsRefusal(message.requestId, said)) return;' '' --timeout 1200 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t makes.the.line.wait --bail=1" --out <scratch>/mut-refusal`, in `<clone>/apps/desktop` | red: "makes the line wait naming who wrote …" failed with "the window never showed the refusal of the second hand, with the pick kept" |
| `node scripts/test-in-electron.mjs test/test_tmp_merge_clobber.test.ts`, in `<clone>/apps/desktop`: a probe on `merge-pull-request-cases.ts#pressing` whose comments read stores lee's request for changes, then a press of "Merge" whose `gh pr view` is held while the review is set aside and then answers with another head | the press answered its refusal "The head of pull request #1 on GitHub is ddddddd, and the branch's head is 81688cb …"; the stored review's `taken` read `null` after it, though it read `set aside` before the view was let go, and the line read `waiting`, `wrote`; the case failed on `expected null to be 'set aside'` (finding 1) |
