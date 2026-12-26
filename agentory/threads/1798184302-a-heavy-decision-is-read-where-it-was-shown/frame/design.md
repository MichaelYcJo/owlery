# Design: a heavy decision is read where it was shown (#548)

The tree as read at `c9ab44828`, and folded on 2026-12-26 onto `e64a5ac63`, which holds #1641, #1266 and #2031.

Words used below. A **delegated merge** is the merge of a work item's pull request that the person gave Owlery in its window. A **heavy decision** is a decision of the work item's `decisions.md` whose block holds a `heavy:` line and that stands `decided`. The **look** is the daemon's record of the lists as they stood when the window last left the front, `last-look.json`. The **hold** is the sentence a pull request carries in `PullRequest.held`, which the work item's view shows under the pull request. The **read record** is the daemon's new record of the heavy decisions the person read (H1).

## Scope

1. **Which heavy decisions the person read is a record of its own, and the delegated merge is held on it** (S1, S2, S7 to S11). The record, its store and the judgment of which heavy decisions of a work item stand unread are a new subject, in a module of its own, `apps/desktop/src/daemon/heavy-reads.ts`. The count that holds a merge in `apps/desktop/src/daemon/pull-request-watch.ts` takes its unread heavy decisions from that judgment, and no longer reads the look. Each judgment of a delegated merge, the one right before the call among them, takes that count anew (`apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeStands`). Whether one decision stands unread is one function, `apps/desktop/src/shared/heavy-decision.ts#heavyUnread`, which the daemon and a client read by the mark of H3.
2. **The daemon takes a window's report of a read, sends each heavy decision with whether it is read, and reads the work item's pull request at once** (H2, H3, S2, S10), in `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/shared/protocol-decisions.ts` and the daemon's wiring.
3. **The hold says how many heavy decisions are unread and where they are read** (S4), in `apps/desktop/src/daemon/chain/says.ts`.
4. **The window reports a heavy decision as read where a work item's view showed it in front of the person** (S1 to S3, S5, S6). Telling what the view shows in front of the person is a new subject, in a module of its own, `apps/desktop/src/renderer/decisions-in-sight.ts`. The line's count of heavy decisions in `apps/desktop/src/renderer/view/decisions.ts` counts by H3. In sight means that each line of what was decided and of its `Heavy:` words stood where a pointer over it would reach it, for one second, in the focused window, within five seconds after the person opened the view or acted in the window, or during a drag of the column's scroll bar that they released, and since the decision was drawn and the window came to the front (S3, S27). The window holds a read until the daemon's lists carry it, and sends it again (S28).
5. **The pull request's *Read before merging* says of each heavy decision that the merge given to Owlery waits for its read, and where it is read** (S30). It says so only where the person gave Owlery the merge, the routing at the head leaves the merge to Owlery, and the read record does not hold the decision as the body is written. `apps/desktop/src/daemon/pull-request-send.ts#clearedBody` judges that, and `apps/desktop/src/daemon/github.ts#readFirstSection` writes it. Only a new pull request's body carries the section, as before this work.
6. **The hold on an unread heavy decision makes the line wait for the person and raises one notification** (H5, S19 to S24). It takes a value of the field #1641 adds for a hold that is the person's, in `apps/desktop/src/shared/protocol-github.ts`, with the line's rule in `apps/desktop/src/shared/line-state.ts`. Its words and its notification stand in `apps/desktop/src/shared/merge-left.ts`, which the window's line reads, and which `apps/desktop/src/shared/notices.ts` runs for the window and, while no window is connected, for the daemon (#1266). After this work a delegated merge is held on an unread heavy decision far more often than today and only the person ends that hold, so a line that did not wait would be a stop this work brings in.
7. **The policy documents say the rule**, as `## Rule changes` gives it, in both editions.
8. **A line of `decisions.md` that was not read holds a delegated merge** (S25, S26), an addition of the run, which phase 2 builds and the fix pass of round 1 widens. A heavy decision whose block does not read is in no list, so the merge went out on a decision nobody read, which is this issue's own fault. The daemon already gives each such line with its reason (`apps/desktop/src/daemon/records-sent.ts#recordSent`), the ones the reader refused and each fence it names as one that looks like a block's and is none. The merge is held on both. `apps/desktop/src/shared/heavy-decision.ts#refusedLines` is the one function that tells them from the lines of the routing.
9. **The merge is judged by the record at the branch's head and by the one in the worktree together** (S31, S32), an addition of the run, which the fix pass of round 1 builds. The merge takes the head, and the person reads the worktree. `apps/desktop/src/daemon/branch-record.ts#headRecord` reads the head's record once for each read that judges the merge, since a commit does not change, and `apps/desktop/src/daemon/pull-request-watch.ts#unreadBeforeMerge` counts both at every judgment, the one right before the call among them. The store keeps beside the hold what the worktree's record does not tell (H6), so the lists say the hold from the record as it then stands (S33).

The look has other readers, and the work changes two of them:

| Reader of the look | After the work |
|---|---|
| the count that holds a delegated merge, in `apps/desktop/src/daemon/pull-request-watch.ts` | changes: reads the read record |
| the line's count of heavy decisions, "1 heavy", in `apps/desktop/src/renderer/view/decisions.ts` | changes: counts by H3, so the line and the hold count the same decisions |
| the line's count of the other decisions made without asking, "2 decided" | stays on the look: such a decision holds nothing |
| the summary of what changed since the person last looked, its count of new decisions among it, in `apps/desktop/src/renderer/view/summary.ts` | stays: it says what is new since the look, heavy or not |
| the badge and the dots of the commits gained since the look | stays |
| the answered questions a view lists until the look holds them, in `apps/desktop/src/renderer/view/questions.ts` | stays |

The window still sends `looked` where it does today, and the daemon still writes the look whole. One case differs: a daemon of an earlier build takes a heavy decision the look lists as read, so the window keeps `looked` from it while such a decision stands that no view of this window showed (S29).

Out, with why:

- **A read in the inbox's preview.** The preview draws the same decision, and the inbox draws it for the line it selects by itself as the app opens, with no act of the person. The issue's *Done when* names the work item's view. `frame/questions.md` Q1 offers the preview.
- **The steps left for the person.** They hold the merge as today, by the record's own state.
- **A person's press of "Merge" in the view.** It is the person's own merge, and no unread decision holds it today.
- **Every other cause of a heavy decision's mark on the line.** A heavy decision of a work item whose merge is not delegated, one whose merge another condition holds first, a read heavy decision, and a step left for the person change no state of the line, as today (S20).
- **A read taken back.** A view closed leaves the decision read.
- **A read on GitHub.** Reading the decision in the pull request's body, or ticking a box there, is no read, for the ground `frame/plan.md` *Alternatives considered* gives. `frame/questions.md` Q2 has the owner confirm it.
- **A release's pull request.** A release has no `decisions.md`, and its merge is held on no decision.

## User scenarios & acceptance *(mandatory)*

In each scenario the work item's merge is delegated and owed on every other condition `apps/desktop/src/daemon/chain/pull-request.ts` reads, and its record holds one heavy decision unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 listed, never opened | Given the window lists the work item in the inbox and the person never opens its view, when the window loses focus, is hidden or closes, then Owlery asks no merge, the pull request carries the hold of S4, and the line still counts "1 heavy" | a built-app case, and a case of the layer `daemon` whose client sends `looked` and no report |
| S2 opened | Given S1, when the person opens the work item's view and the decision stands in sight while the window is in front, then the window reports it (H2), the daemon records it (H1), the line counts it no more, and the daemon reads the pull request at once and asks the merge, with no further act of the person | a built-app case, and a case of the layer `daemon` |
| S3 not in front of the person | Given the view is open, when the window is not focused or is hidden, or a line of the decision stands outside the visible part of the view, under a dialog, a menu or a card, or in a part that is folded away, or the view is left before the second is over, then nothing is reported. It is reported once the whole of it stood in sight in the focused window | a built-app case, and cases of `apps/desktop/test/view-sight.test.ts` |
| S4 the hold's words | Given a merge held on the record, then the hold says how many heavy decisions the person has not read and that they are read under "Decided without asking" in the work item's view. Where steps hold the merge it says how many, and where no heavy decision is unread it names none | cases of the unit that makes the sentence |
| S5 the open view shows it | Given a work item with an unread heavy decision, when the person opens its view, then the first unread heavy decision stands in sight without a scroll | a built-app case |
| S6 a read costs nothing of the branch | Given S2, then the read writes nothing in the worktree and makes no commit, so the head does not move and no check runs again. Ten work items held on one heavy decision each are ended by opening ten views | a case of the layer `daemon` that reads the worktree's status and the branch's head after the read |
| S7 the line and the hold agree | Given a daemon of this build, then the line's "N heavy" counts each decision H3 marks unread, which are the decisions the hold counts. Given a daemon of an earlier build, which sends no such mark, then the line counts each heavy decision | cases of `apps/desktop/test/view-decisions.test.ts` |
| S8 what an earlier build wrote | Given a `last-look.json` that holds the decision, as an earlier build's look does, and no read record, then the decision is unread and the merge is held | a case of the layer `daemon` |
| S9 a record that does not read | Given a read record the daemon cannot read at its start, then it is set aside as the other stores' files are, the notice of the stores names it, and each heavy decision is unread | a case of the store |
| S10 a decision that changed | Given a read decision, when its block's `decided:` or `heavy:` text changes, then it is unread. A report whose texts are not the ones the daemon's last read of the record holds records nothing | a case of the new module |
| S11 reports that name nothing to record | Given a report that names a work item the store does not hold, a decision the record does not hold, or one that is not heavy or no longer `decided`, or a second report of a read decision, then the record is unchanged and nothing is answered | a case of the layer `daemon` |
| S12 the record's write | Given a write of the read record that fails, then the read stands in the daemon's memory, and a daemon that starts later reads the decision as unread. A daemon that ends before the write leaves the same | a case of the store |
| S13 another build at the other end | Given a window of an earlier build, which sends no report, then the merge stays held and the hold says where the decision is read. Given a daemon of an earlier build, then the window's report is dropped there and nothing in the window waits for an answer | a case of the layer `daemon` for the first; H2 holds no `requestId` for the second |
| S18 two windows | Given two windows that show the decision, then each may report it and the record holds it once | a case of the layer `daemon` |
| S19 the line waits | Given S1, then the pull request carries `personHold` `read` (H5), the line's state is `waiting` with the row `merge` that #1641 adds, and the line stands under "Needs you" and says "A heavy decision waits for your read before the merge" | a case of the layer `daemon`, cases of `apps/desktop/test/line-state.test.ts` and `apps/desktop/test/view-line.test.ts`, and the built-app case of S1 |
| S20 nothing else of a heavy decision moves the line | Given an unread heavy decision where the merge is not delegated, where the pull request is not open, or where another condition holds the merge before the record is judged, as a check that still runs; or a merge held on a step left alone; then the pull request carries no `personHold` `read` and the line's state is what it is today, with its "N heavy" mark | cases of the layer `daemon`, and the case of `apps/desktop/test/line-state.test.ts` that a heavy decision changes no state, which stays |
| S21 one notification for one hold | Given lists in which the pull request carries `personHold` `read` that the lists before did not hold for it, then the window raises one notification, as #1641's rule for the field gives it. A second unread heavy decision that joins the hold, a later read of the pull request, and a later `looked` raise none. A muted work item, the work item in front of a focused window and the first lists a window finds raise none. While no window is connected the daemon tells the hold, once | cases of `apps/desktop/test/merge-left.test.ts`, and a case of the layer `daemon` |
| S22 reading ends it | Given S19, when the read record gains the last unread heavy decision, by a report (H2), then the lists the daemon sends for that read carry no `personHold` `read`, and the line leaves "Needs you" without waiting for GitHub's answer | a case of the layer `daemon`, and the built-app case of S2 |
| S23 a later hold | Given S22, when a new heavy decision later holds the merge again, then the field is set again and one notification is raised for that hold, at the same head too. A hold that a running check took away and that comes back on the same decision raises none | a case of `apps/desktop/test/merge-left.test.ts` |
| S24 another build | Given a window of an earlier build that knows the field, then it draws the line with the state the daemon sent, and says and notifies nothing of a value it has no words for. Given a store that holds no `read`, then the first read of the pull request sets it or leaves it absent | the case of `apps/desktop/test/view-line-state.test.ts` on a value a later daemon may send, which stands, and the case of S8 |
| S25 a line that was not read | Given a delegated merge whose earlier conditions are met, when the reader refuses a block of the work item's `decisions.md`, names a fence there that looks like a block's and is none, or cannot read the file, then Owlery asks no merge. The hold names the first such line with the reader's reason, how many more there are, and that its text is mended or taken out. The line waits for the person and says "The merge waits for you to put the work item's records right", and one notification says it. Where a heavy decision is unread too, the hold says both and the line says the decision | a case of the layer `daemon`, and cases of `pull-request-watch`, `pull-request-owed`, `chain-store` and `merge-left` |
| S26 mending ends it | Given S25, when the text is mended or taken out, then the next lists carry no such hold, and the pull request is due at once, so the merge is judged anew without waiting for the watch's next read. Where the head holds a line that was not read too, the merge stays held on the head, whatever the worktree's record holds, until a commit holds a file that reads, which lapses the inspection, and the hold says so from the start. The commit makes the pull request due at once as well. So it is where a heavy decision that holds the merge is reversed or taken out. A write of the record that changes neither what the reader refuses nor which heavy decisions stand makes no read of GitHub due. A mended block that is a heavy decision then waits for its read | the same case of the layer `daemon` |
| S27 what the person was shown | Given a decision taller than the column, then it is read once each part of it stood in sight, as the person scrolls. Given a decision made while the view stands open, then it is read only after the person moved the pointer within the window, pressed or scrolled. Given a drag of the column's scroll bar, then what it showed is read at the release, however long the drag lasted, and nothing of it where another act tells that the release was lost. Given a decision that a change of the page brings into sight or uncovers more than five seconds after the person's last act, then it is read only after their next one. A pointer that comes into the window, a window that moves under a pointer at rest and the window's focus are no act of the person, since the system sends each with nobody there. Given a redraw with the same words, then its time in sight goes on, and with other words it starts over. Given a view opened again, then the column stands where the person left it, and the keyboard is where an opening puts it today | built-app cases, and cases of `apps/desktop/test/view-sight.test.ts` |
| S28 a report that was lost | Given a read whose report did not reach the daemon, as where the daemon went away, then the window sends it again at the daemon's next lists, after its own reload too, with no press | a built-app case, and cases of `apps/desktop/test/view-sight.test.ts` |
| S29 a newer window, an earlier daemon | Given a daemon that sends heavy decisions with no mark, then the window sends it no `looked` while an unmerged work item holds one that neither the look of the hello nor a view of this window showed, so that daemon makes no merge on this window's word | cases of `apps/desktop/test/view-sight.test.ts` |
| S30 what the body says | Given a pull request opened with an unread heavy decision whose merge the person gave Owlery, then the decision's item under *Read before merging* says that the merge, while it is Owlery's, waits until the person has read the decision in the work item's view, and that the person can still merge by hand. Given a merge that is the person's, by the window's route or by the routing at the head, or a decision read before the body was written, then the item says nothing of it. The words hold after the read, after the merge, and where the decision is reversed or its words change, since Owlery does not write the section again | cases of `apps/desktop/test/pull-request.test.ts` and `apps/desktop/test/chain-handover.test.ts` |
| S31 the head holds a decision the worktree does not show | Given a head whose record holds an unread heavy decision, a step left or a line that was not read, when the worktree's record is in a state of the table below, then the merge is held as the table says, at the first judgment and at the one right before the call, and the hold says how it ends as the table says. One function chooses those words by the head and the worktree together (`apps/desktop/src/daemon/chain/says.ts#headEndsSays`). Who does once what they say ends the hold, or meets the next hold that row names. Where something that `mergeOwed` asks before the record keeps the merge back, that is said, with no `personHold` and no notification | cases of `apps/desktop/test/pull-request-watch.test.ts`, and of the layer `daemon` in `apps/desktop/test/heavy-merge-head.test.ts`, and one for each row of the table in `heavy-merge-walks.test.ts` and `heavy-merge-mended.test.ts`, which do what the hold says and judge again |
| S32 the read of the head's words stands | Given a person who read the decision with the words the head holds, when the worktree's file goes or is emptied, then nothing is unread and the merge goes out. When the words change in either record, the new words wait for their read | the same cases |
| S33 GitHub does not answer | Given a merge held on the record, when the record changes or the person reads a decision while each read of GitHub fails, then the lists say the counts as they now stand, and carry no hold once nothing holds | cases of `apps/desktop/test/heavy-reads.test.ts`, and one of the layer `daemon` |
| S34 the view names what the hold counts | Given a heavy decision that stands as made, then the view and the preview say "Not read yet" under its grounds until the daemon holds it read, and "Read" from then on, on one line in both cases. A daemon of an earlier build gives no mark, and nothing is said | cases of `apps/desktop/test/view-decisions.test.ts`, and a built-app case |
| S35 large text | Given a page so narrow that the middle of the view has less room than its tabs, then the tabs cover no decision beside them, the view reads it, and each tab is still reached by the keyboard | a built-app case |

The states of S31, by what the head's record holds. "A" are the words of one heavy decision that stands `decided` there:

| The head holds | The worktree's record | Unread | Read with the words "A" | What the words say, and what stands after a person did it |
|---|---|---|---|---|
| the decision "A" | holds it with the same words | held, `read`: the decision is counted once | goes out | Read it. The merge goes out |
| the decision "A" | is missing or emptied | held, `record`: the head's decision | goes out | Bring the file back, with the command that does it, and read the decision. The merge goes out |
| the decision "A" | holds it no longer as heavy | held, `record`: the same | goes out | The same, and that this drops what the file holds now. Or commit the file: the inspection lapses, and "New inspection" comes next |
| the decision "A" | cannot be read, as a link, a file over the bound or no plain file | held, `record`: the line that was not read, and the head's decision | held, `record`: the line that was not read | Mend the text or take it out, or bring the file back, and read the decision. The merge goes out |
| the decision "A" | holds it with other words | held, `read`: both the worktree's words and the head's | held, `read`: the worktree's words | Read the worktree's words, bring the file back and read "A". The merge goes out. Or commit the file: the inspection lapses, and "New inspection" comes next |
| the decision "A" | holds it reversed, and no commit holds that yet | held until a commit does, with no `personHold`, since Owlery makes that commit | the same | Nothing is the person's. The commit lapses the inspection, and "New inspection" comes next |
| the decision "A" | holds a further line that was not read | held, `read`: the decision, and the line | held, `record`: the line | Read the decision, and mend the line or take it out. The merge goes out |
| the decision "A" | stands in a second directory that names the branch too, in none, or in another than the head's | held, `record`: which decisions are this work item's cannot be told | the same | Bring the head's directory back, or the records root or its `README.md` where the worktree lost that or the file no longer opens with the root's line, and take the branch out of the others, each by its path. The merge is then judged by the row above that fits |
| a step left | is missing | held, `record`: the step | the same | Bring the file back and take the step. Owlery commits that, the inspection stands, and the pull request's body is written for the new head |
| a line that was not read, or a file that cannot be read | cannot be read either, or holds such a line | held, `record`: the worktree's line, and what the head holds | the same | Mend the file and commit it. The inspection lapses, and "New inspection" comes next |
| a line that was not read, or a file that cannot be read | reads | held, `record`: what the head holds | the same | Commit the file as it stands. The inspection lapses, and "New inspection" comes next |
| a line that was not read, or a file that cannot be read | is missing or emptied | held, `record`: what the head holds | the same | Bring the file back, mend it and commit it. The inspection lapses, and "New inspection" comes next |
| no one directory that names the branch | whatever it holds | held on what `mergeOwed` asks first, as a draft or no inspection cleared there, with no `personHold` | the same | What that ground says. The record is not named |

Where git fails, no merge is asked, as before.

## User flow

The work changes a flow the person follows, so it owes `user-flow.md`. The person is the one who gave Owlery a work item's merge. Today the merge goes out once the window has listed the work item and left the front. After the work the merge waits, a notification says so, the line stands under "Needs you" and counts the heavy decision, and the hold says where it is read. The person opens the work item's view, where the decision stands in sight, and the merge follows with no press. A person who meets the pull request on GitHub finds there, under *Read before merging*, that the merge waits for that view, and can still merge by hand.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The read record, `heavy-reads.json` in the daemon's run directory, kept through `apps/desktop/src/daemon/state-file.ts` as `last-look.json` is. It holds `{ workItems: { id: number; decisions: { id: number; says: string; heavy: string }[] }[] }`: for each work item's id, each heavy decision read, with its id and the `decided:` and `heavy:` texts that were read. A heavy decision of a work item is read where the record holds, under that work item's id, an entry with its id and both of its texts as the daemon's last read of `decisions.md` gives them. A file that is not of this form is no record. An entry is never removed by a later read | phases 2 and 3; a daemon of a later build |
| H2 | The client's message `{ type: "decisionsRead"; workItemId: number; decisions: { id: number; says: string; heavy: string }[] }`, with no `requestId` and no answer. The texts are the decision's `says` and `heavy` as the window drew them. The daemon records each named decision that its last read of the work item's record holds as a heavy decision with the same two texts, and drops each other. Where the record gained an entry, it sends every client the lists and makes the work item's pull request due at once | phase 2, which sends it; a daemon of an earlier build, which drops it |
| H3 | `Decision.read`, an optional boolean the daemon sends on each decision whose block holds a `heavy:` line: `true` where the read record holds it (H1), `false` otherwise. It is absent on every other decision. A client reads its absence on a heavy decision as unread | phase 2; a window of another build, through the lists |
| H5 | `PullRequest.personHold`, the field #1641 adds, gains the value `"read"`. A read of the watch sets it on an open pull request where the judgment of the merge reaches the record with every earlier condition met and at least one heavy decision is unread. It is absent where steps alone hold the merge. The lists carry it, with the sentence of that hold in `held`, only while a heavy decision of the work item stands unread: the daemon leaves both out as it makes the lists, and the stored pull request keeps them until the next read of GitHub, which H2 makes due at once. A read that judged the merge before the person's report and stores after it is so sent without them too. The line's rule reads it as it reads the field's other values: `waiting` with the row `merge`. An addition of the run gives it the value `"record"`, where no heavy decision is unread and a line of `decisions.md` was not read or the head holds what the worktree does not show; the lists carry that one while either stands | phase 2; a window and a daemon of another build, through the lists and `repositories.json` |
| H6 | `PullRequest.recordHold`, which `repositories.json` alone keeps and no client is sent: `{ marked?: number; reversed?: number; apart?: string }`, set with each hold on the record. It holds what the worktree's record does not tell the lists: the steps marked taken and the reversals no commit holds yet, and the sentence of what the head holds that the worktree does not show, or that was not read there. A store of an earlier build holds none, and its hold is sent as it stands until the next read of GitHub | the daemon's lists; a daemon of an earlier build, which drops it |

## What the daemon could do beyond the issue

- **The summary leads with the merges that wait on a read**, each with its decision's words, so ten held work items are read on one screen. It takes a new part of the summary and a report of sight from it.
- **A decision made heavy while no window runs raises a notification** where it holds no delegated merge. The one that holds a merge does, by H5.
- **The view marks which heavy decisions are unread.** With several heavy decisions in one record, the person sees which one still holds the merge.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A delegated merge waits until the person's look holds every heavy decision and no step is left but one that files follow-up issues.
  to: A delegated merge waits until the person has read every heavy decision and no step is left but one that files follow-up issues. A heavy decision is read where the work item's view showed it in the window in front of the person, and nowhere else: a pull request's body is edited with the person's login by an agent in a pane too, so nothing done to it on GitHub is a read. A work item that the window only lists has none of its decisions read. A line of `decisions.md` that was not read holds the merge too, until its text is mended or taken out, in the last commit too where that holds it, since a heavy decision may stand there: a line the reader refused, and a fence that looks like a block's and is none. The merge takes the branch's last commit, so what the record holds there counts beside what it holds in the worktree. A record that the worktree lacks, cannot read or holds otherwise is never taken for one that holds nothing. The hold says what ends it by what stands in the commit and in the worktree together, and it says so where only a commit ends it, since such a commit lapses the inspection. The record holds the merge only once nothing before it does, as a draft, a check that runs or an inspection not cleared, so the person is not called to it while the work is not ready.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 맡긴 머지는 사람이 본 것에 무거운 결정이 모두 들고, 후속 이슈를 올리는 단계 말고는 남은 단계가 없을 때까지 기다립니다.
  to: 맡긴 머지는 사람이 무거운 결정을 모두 읽고, 후속 이슈를 올리는 단계 말고는 남은 단계가 없을 때까지 기다립니다. 무거운 결정은 사람 앞에 있는 창의 작업 화면이 그 결정을 보였을 때만 읽은 것입니다. PR 본문은 pane 안의 에이전트도 사람의 로그인으로 고칠 수 있으므로, GitHub에서 본문에 한 일은 읽은 것이 아닙니다. 창이 목록에 띄우기만 한 작업의 결정은 읽은 것이 아닙니다. `decisions.md`에 Owlery가 읽지 못한 줄이 있어도 그 글이 고쳐지거나 빠질 때까지 머지를 붙듭니다. 마지막 커밋에도 그 줄이 있으면 커밋에서도 고쳐지거나 빠져야 합니다. 읽는 쪽이 거절한 줄과, 블록의 펜스처럼 보이지만 블록이 아닌 펜스가 그런 줄이고, 거기에 무거운 결정이 있을 수 있기 때문입니다. 머지는 브랜치의 마지막 커밋을 가져가므로, 작업 트리의 기록과 그 커밋의 기록을 함께 셉니다. 작업 트리에 기록이 없거나, 읽을 수 없거나, 커밋과 다르게 적혀 있어도 아무것도 담지 않은 기록으로 여기지 않습니다. 머지를 붙드는 문장은 커밋과 작업 트리에 무엇이 있는지를 함께 보고 무엇을 하면 풀리는지 말합니다. 커밋을 해야만 풀리면 그렇다고 말하는데, 그런 커밋을 하면 검수가 무효가 되기 때문입니다. 초안이거나, 검사가 돌고 있거나, 검수가 통과되지 않은 것처럼 먼저 머지를 막는 것이 있으면 기록은 머지를 붙드는 이유로 말하지 않으므로, 작업이 준비되기 전에 사람을 기록으로 부르지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A settlement that defers a finding holds one `heavy:` line naming each finding it defers, so the pull request's *Read before merging* shows it, and a delegated merge waits until the person's look holds it.
  to: A settlement that defers a finding holds one `heavy:` line naming each finding it defers, so the pull request's *Read before merging* shows it, and a delegated merge waits until the person has read it.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 지적을 넘긴 정리에는 넘긴 지적을 하나하나 이름 대는 `heavy:` 줄이 하나 있어서, PR의 *Read before merging*이 그것을 보이고, 맡긴 머지는 사람이 본 것에 그것이 들 때까지 기다립니다.
  to: 지적을 넘긴 정리에는 넘긴 지적을 하나하나 이름 대는 `heavy:` 줄이 하나 있어서, PR의 *Read before merging*이 그것을 보이고, 맡긴 머지는 사람이 그것을 읽을 때까지 기다립니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: The daemon treats three files of its own notes as files of entries: `last-look.json`, `record-times.json` and `agent-memory.json`.
  to: The daemon treats these files of its own notes as files of entries: `last-look.json`, `heavy-reads.json`, `record-times.json` and `agent-memory.json`.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬이 스스로 적어 두는 `last-look.json`, `record-times.json`, `agent-memory.json`은 목록 파일처럼 다룹니다.
  to: 데몬이 스스로 적어 두는 `last-look.json`, `heavy-reads.json`, `record-times.json`, `agent-memory.json`은 목록 파일처럼 다룹니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: because GitHub did not make it at Owlery's call or because git cannot merge the base into the branch alone and no pass of the crafter makes that merge, and says which
  to: because GitHub did not make it at Owlery's call, because git cannot merge the base into the branch alone and no pass of the crafter makes that merge, because a heavy decision waits for their read, or because the work item's decisions do not read, or read otherwise in the worktree than in the commit the merge takes, and says which
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: Owlery의 요청에 GitHub가 머지하지 않았을 때와, git이 base를 브랜치에 혼자 머지할 수 없고 crafter의 패스도 그 머지를 하지 않을 때입니다.
  to: Owlery의 요청에 GitHub가 머지하지 않았을 때, git이 base를 브랜치에 혼자 머지할 수 없고 crafter의 패스도 그 머지를 하지 않을 때, 무거운 결정이 사람이 읽기를 기다릴 때, 작업의 결정 기록에 Owlery가 읽지 못한 줄이 있거나 작업 트리의 기록이 머지가 가져갈 커밋의 기록과 다를 때입니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A decision made without asking, a heavy decision, a question carried to the person and a step left for the person change no state, and the line marks them in every state.
  to: A decision made without asking, a heavy decision, a question carried to the person and a step left for the person change no state, and the line marks them in every state. One case differs: where what holds a merge the person delegated is an unread heavy decision, or decisions that do not read or read otherwise in the worktree than in that commit, the line waits for the person until they have read the decision or put the record right.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 묻지 않고 내린 결정, 무거운 결정, 사람에게 넘긴 질문, 사람의 몫으로 남긴 단계는 상태를 바꾸지 않고, 줄은 어느 상태에서든 그것을 표시합니다.
  to: 묻지 않고 내린 결정, 무거운 결정, 사람에게 넘긴 질문, 사람의 몫으로 남긴 단계는 상태를 바꾸지 않고, 줄은 어느 상태에서든 그것을 표시합니다. 한 가지는 다릅니다. 사람이 맡긴 머지를 붙드는 것이 읽지 않은 무거운 결정이거나, 읽지 못했거나 그 커밋과 다른 결정 기록이면, 사람이 그 결정을 읽거나 기록을 바로잡을 때까지 줄은 사람을 기다립니다.
- change
  file: docs/design.md
  section: Components and their states
  from: The count of the heavy decisions the person has not seen stands first, "1 heavy" or "2 heavy", and the count of the decisions counts them no more.
  to: The count of the heavy decisions the person has not read stands first, "1 heavy" or "2 heavy", and the count of the decisions counts them no more.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 맨 앞에는 사람이 아직 보지 않은 무거운 결정의 수가 "1 heavy"나 "2 heavy"로 오고, 결정의 수는 그 결정을 더는 세지 않습니다.
  to: 맨 앞에는 사람이 아직 읽지 않은 무거운 결정의 수가 "1 heavy"나 "2 heavy"로 오고, 결정의 수는 그 결정을 더는 세지 않습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A heavy decision, one costly to undo, stands first in the list, with "Heavy:" and why it is costly to undo under what was decided, in the ink of what was decided.
  to: A heavy decision, one costly to undo, stands first in the list, with "Heavy:" and why it is costly to undo under what was decided, in the ink of what was decided. While it stands as made, "Not read yet" or "Read" in `--ink` at `--size-caption` under its grounds says whether the person read it.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 되돌리기 비싼 무거운 결정은 목록의 맨 앞에 서고, 무엇을 결정했는지 아래에 "Heavy:"와 왜 되돌리기 비싼지가 결정한 내용과 같은 잉크로 옵니다.
  to: 되돌리기 비싼 무거운 결정은 목록의 맨 앞에 서고, 무엇을 결정했는지 아래에 "Heavy:"와 왜 되돌리기 비싼지가 결정한 내용과 같은 잉크로 옵니다. 그 결정이 뒤집히지 않고 서 있는 동안에는 근거 아래에 사람이 읽었는지를 `--ink`와 `--size-caption`으로 "Not read yet"이나 "Read"라고 말합니다.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: so every role's commands are refused each read in the run folder (`filesystem.denyRead`).
  to: so every role's commands are refused each read in the run folder (`filesystem.denyRead`). A pane's session runs as the person and outside that sandbox, so a command of it can read both, and could tell the daemon that the person read a heavy decision nobody opened.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 어느 역할의 명령도 실행 폴더 안의 파일은 읽지 못합니다(`filesystem.denyRead`).
  to: 어느 역할의 명령도 실행 폴더 안의 파일은 읽지 못합니다(`filesystem.denyRead`). pane의 세션은 그 샌드박스 밖에서 사람의 권한으로 돌아가므로, 그 안의 명령은 둘 다 읽을 수 있고, 아무도 열지 않은 무거운 결정을 사람이 읽었다고 데몬에 알릴 수도 있습니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: A decision holds nothing.
  to: A decision holds nothing, except that a heavy one the person has not read holds a merge they delegated.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 결정은 아무것도 멈추지 않습니다.
  to: 결정은 아무것도 멈추지 않습니다. 사람이 읽지 않은 무거운 결정이 맡긴 머지를 붙드는 것만 다릅니다.

## Statements of a rewritten fact

### R1 what makes a heavy decision read, and what the delegated merge is held on

*Scope* items 1 to 4 change it: the read record takes the look's place for a heavy decision.

```
git grep -n -E "heavyUnreadSays|unreadBeforeMerge|UnreadReads" -- apps docs
git grep -n -E "heavy decisions? (the|that the) (person|look)|look holds (it|every heavy)|look does not hold, and no step|what the person has seen|본 것에|보지 않은 무거운|heavy decisions the person has not read" -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/pull-request-watch.ts`, "What `unreadBeforeMerge` counts from: the record as the daemon last read it", with the interface under it | rewritten |
| `apps/desktop/src/daemon/pull-request-watch.ts`, "What of a work item's record the person has still to read or take before a merge Owlery makes", with the function under it | rewritten |
| `apps/desktop/src/daemon/chain/pull-request.ts`, "`unread` counts no heavy decision that stands decided and that the person's look does not hold", with the import and the use of `heavyUnreadSays` | rewritten |
| `apps/desktop/src/daemon/chain/says.ts`, "Why Owlery holds a merge the person delegated while a heavy decision the person's look does not hold stands decided", with the constant under it | rewritten |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "The person's last look, which says which heavy decisions the person has read.", with the member under it | removed `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestUses.lastLook` |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "What the daemon itself holds of a delegated merge into `base`, as it stands", over the function that calls `unreadBeforeMerge` | rewritten |
| `apps/desktop/src/daemon/last-look.ts`, "The decisions and the questions a look holds, each under its work item's id" | rewritten |
| `apps/desktop/src/daemon/decision-record-text.ts`, "The record holds no clock and nothing of what the person has seen" | stands: the read record is the daemon's too, and `decisions.md` holds none of it |
| `apps/desktop/src/shared/filing-step.ts`, "(`daemon/pull-request-watch.ts#unreadBeforeMerge`), and the window so that" | stands: it speaks of the count of the steps, which the work leaves |
| `apps/desktop/src/renderer/list.ts`, "After the text, how many heavy decisions the person has not seen" | rewritten |
| `apps/desktop/src/renderer/view/decisions.ts`, "The mark a work item's line carries for the steps left for the person", whose text says which decisions the person has not seen | rewritten |
| `apps/desktop/src/renderer/view/summary.ts`, "A work item's state as the look holds it" | stands: the summary keeps reading the look |
| `apps/desktop/src/renderer/view/work-item.ts`, "not: the work item as the look holds it", and "A work item as the look holds it, or nothing where no look is recorded" | stands: the look is still what the window listed, which the line's other counts and the summary read |
| `apps/desktop/test/pull-request-watch.test.ts`, the helper `given` and the cases of `unreadBeforeMerge` that count heavy decisions | rewritten |
| `apps/desktop/test/pull-request-watch.test.ts`, the case "counts no heavy decision the person's last look holds for the work item, and each one the look holds only for another work item" | removed `apps/desktop/test/pull-request-watch.test.ts`, that case |
| `apps/desktop/test/pull-request-watch.test.ts`, the cases of `unreadBeforeMerge` that count steps | stands: the steps' count is as it was |
| `apps/desktop/test/pull-request-owed.test.ts`, "owes none while a heavy decision the person's look does not hold stands decided", with each pin of `heavyUnreadSays` | rewritten |
| `apps/desktop/test/chain-store.test.ts`, "expect(heavyUnreadSays).toBe(", with the import | rewritten |
| `apps/desktop/test/merge-ask.test.ts` and `apps/desktop/test/cut-files-merge.test.ts`, each pin of `heavyUnreadSays` | rewritten |
| `docs/architecture.md`, "the heavy decisions the person has not read and the steps left", in the item on the turn of the worktree | stands: it says no more than that the judgment before the call counts them |
| `apps/desktop/test/chain-pull-request.test.ts`, "The person reads the decision. What of the record holds the merge" | rewritten |
| `apps/desktop/test/view-decisions.test.ts`, "puts first on a line how many heavy decisions the person has not read" | rewritten |
| `apps/desktop/test/view-decisions.test.ts`, "A decision the look holds for the work item is one the person has seen" | stands: it speaks of a decision that is not heavy |
| `apps/desktop/test/decisions-and-questions.test.ts`, "A work item as the look holds it: the fields the daemon lists it with" | stands: the case reads the summary and the line's other counts |
| `apps/desktop/test/view-questions.test.ts`, "lists an answered question until the look holds it as answered", and "lists the questions of a work item's batch in its view" | stands: the questions keep reading the look |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A delegated merge waits until the person's look holds every heavy decision" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "맡긴 머지는 사람이 본 것에 무거운 결정이 모두 들고" | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A settlement that defers a finding holds one `heavy:` line" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "지적을 넘긴 정리에는 넘긴 지적을 하나하나 이름 대는" | rewritten |
| `docs/architecture.md` *Where Owlery started*, "Moving records to another machine", whose row names "what the person has seen" among the daemon's state | stands: the read record is the daemon's state as the look is |
| `docs/architecture.md` *Where Owlery started*, "The daemon", whose row names "what the person has seen" | stands, for the same reason |
| `docs/design.md` *Components and their states*, "The count of the heavy decisions the person has not seen stands first" | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, "맨 앞에는 사람이 아직 보지 않은 무거운 결정의 수가" | rewritten |

### R2 the form of a heavy decision's item in the pull request's body

*Scope* item 5 changes it.

```
git grep -n -E "### Heavy decisions|\"  Heavy: " -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/github.ts`, "if (records.heavy.length > 0) parts.push(\"### Heavy decisions\"", with the comment above its function, "What a person reads before a merge, above a new body's inspection section" | rewritten |
| `apps/desktop/test/pull-request.test.ts`, the lines "### Heavy decisions" and "  Heavy: A record format that a later build reads." of the case "opens with Read before merging above the inspection section, outside both pairs of markers" | rewritten |

### R3 whether a heavy decision changes the line's state

*Scope* item 6 and H5 change it.

```
git grep -n -E "change no state|changes no state|상태를 바꾸지 않고" -- apps docs
```

| Statement | The build |
|---|---|
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A decision made without asking, a heavy decision, a question carried to the person" | rewritten |
| `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, "묻지 않고 내린 결정, 무거운 결정, 사람에게 넘긴 질문" | rewritten |
| `apps/desktop/test/line-state.test.ts`, "changes no state for a decision made without asking, a heavy decision unread, a question carried to the person or a step left for the person" | stands: its work item holds no pull request with the field, which is S20 |
| `apps/desktop/test/line-state.test.ts`, "queue, of a request, of what changes no state, and of the lists the" | stands, for the same reason |
| `apps/desktop/src/renderer/view/summary.ts`, "so an inspection that only one side read changes no state" | stands: it speaks of an inspection |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the watch's reach to the look | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestUses.lastLook` | the watch reads the read record of `apps/desktop/src/daemon/heavy-reads.ts` through `PullRequestUses.heavyReads`; the clients' connection keeps the look |
| the case that a decision the look holds ends the hold | `apps/desktop/test/pull-request-watch.test.ts`, the case "counts no heavy decision the person's last look holds for the work item, and each one the look holds only for another work item" | the behaviour it held is the one the issue removes. That a read ends the hold for its own work item alone is held by a case of the new module's test file, and the call that wires the judgment into the watch by S2's case of the layer `daemon` |

The work adds no gate, check, hook or mark, so nothing is owed in return for one.

Framed 2026-12-25 by framer, before the build.
