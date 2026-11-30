# Review round 1: 1795922973-the-questions-of-a-work-item-have-a-screen

```iadd
target: aaa64fa1 against origin/release/v0.3.0
```

This is a finding round over the whole branch, read in a clone of the branch at `aaa64fa1` with the base `origin/release/v0.3.0` at `1f591805`. No earlier round stands, so no fact was carried: each coordinate below was opened at the target. The three merges of the base (`9d83af3f`, `59cff47a`, `2aa4c892`) resolved nothing by hand (executed: `git show --remerge-diff --ignore-submodules=none --format= --name-only` on each printed no file), so the code reviewed is the branch's own commits, held against the merged tree. The records read whole at the target are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the five phase records. No `pr.<lang>.md` stands, since `Commit and pull request language` is English, and no `agentory/parity.json` stands.

The claims the caller named were weighed as follows. The framer's fold named `apps/desktop/src/renderer/index.html:683` as a comment phase 4 left stale: it is, and finding 5 holds it. Phase 5's builder observed that the stage of a work item with no pane draws dark under the light appearance: it does, in `register-light-batch.png` and `night-watch-light-batch.png` alike, and the rule that draws it, `#stage` on `--terminal-ground` at `apps/desktop/src/renderer/index.html:429`, stands unchanged since the base, so it is a row of *Not judged* and not a finding of this diff. Phase 5 commits four views while the sidebar changes in every view: the sidebar's "Questions" item, its count and the request's two lines stand in every one of the 24 committed shots, in each theme and both appearances, so each form this work adds to the sidebar is read in them, and another view's sidebar holds the same forms. The body of the summary view is the one part that may also have changed, and *Not judged* holds it.

## Findings

### 1. A work item that stopped before its batch rejoins its request when its chain runs again, and holds the request's answered work items once more

```iadd
severity: must
location: `apps/desktop/src/shared/batch.ts:56`, `apps/desktop/src/daemon/daemon.ts:4457`, `apps/desktop/src/daemon/repositories.ts:44`, `apps/desktop/src/daemon/repositories.ts:492`
evidence: read `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:89`, `apps/desktop/src/shared/batch.ts:56`, `apps/desktop/src/daemon/daemon.ts:4247`, `apps/desktop/src/daemon/daemon.ts:4425-4441`, `apps/desktop/src/daemon/repositories.ts:44`; executed `git grep -n "newRequest" -- apps/desktop/src`
```

Why it matters: `frame/design.md` *Scope* item 4 says "A work item whose chain stopped before its batch leaves its request, so one stopped stage holds no other work item, and its own batch, once its chain runs again and writes one, is asked on its own." The code makes the leave last only while the chain is stopped. `shared/batch.ts:56` drops a member only where `chain.state` is `stopped` and it holds no batch. `Daemon#beginChain` sets the state to `running` at the next start (`daemon.ts:4247`). The stored `request` never changes: `repositories.ts:44` says "The creation sets it, and nothing changes it after that", and `git grep -n "newRequest"` lists the two creations alone. So take a request of A and B. B's frame stage fails, and B stops with no batch. The request is ready with A's questions alone, the person answers them, and A builds. The person then starts B again. B is a member once more and is framing, so `Daemon#batchHeld` (`daemon.ts:4425`) refuses A's next start with "The work item waits for its request's other work items to be framed: B." A's line says "Its request is still being framed". Once B's frame writes its questions, A is refused with "The work item waits for its request's answers: B." B's batch is then not asked on its own, and A, whose answers the person already gave, is held a second time. The case *leaves out a work item whose chain stopped before its batch* (`apps/desktop/test/view.test.ts:6324`) reads the stopped state alone, so no case holds the restart.

The fix makes the leave a stored fact, so B takes a request of its own at the stop. The other route is a fold of *Scope* item 4 by the framer to say that the work item rejoins, and that fold would have to give the reason the answered work items are held again.

```ts
// apps/desktop/src/daemon/daemon.ts, Daemon#chainSet
private chainSet(workItemId: number, chain: Chain): void {
  try {
    const held = this.store.workItem(workItemId);
    // A work item whose chain stopped before its batch leaves its request for good: it takes a request of its own, so its batch, once written, is asked on its own and holds no work item of the request it left.
    const leaves = held !== undefined && chain.state === "stopped" && held.item.request !== null && !holdsBatch(this.batchItemOf(held));
    if (this.store.setWorkItem(workItemId, { chain, ...(leaves ? { request: this.store.newRequest() } : {}) }) === undefined) return; // NAME NOT IN TREE: setWorkItem takes no `request` at repositories.ts:492, and gains it in its Pick and its destructuring
  } catch (error) {
    console.error(`the chain of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
  }
  this.broadcastInbox();
}
```

The same fix rewrites `repositories.ts:44` ("The creation sets it, and nothing changes it after that") to name the stop that gives a request of its own, and `frame/design.md` *Data & interfaces*, *The store*, with it. The filter at `shared/batch.ts:56` may stay as it is, and its docstring at `shared/batch.ts:48` then says that the leave is stored. A case in `apps/desktop/test/chain.test.ts` that stops a member before its batch, starts it again and reads the other member's start is owed with it.

```iadd
verdict: fixed 6b029b29
location: `apps/desktop/src/renderer/view.ts:281`, `apps/desktop/test/chain.test.ts:2409`, `apps/desktop/test/view.test.ts:6324`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/changelog.md:9`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:23`
answer: Built to the fold's design (`c4133b41`: *Scope* item 4, *Data & interfaces* *The store* **The leave at a stop**, the two *Removes* rows, `frame/plan.md` row 16a). `Daemon#chainSet` reads the work item as the store held it and, where the chain is `stopped`, `request` is not null and `holdsBatch(batchItemOf(held))` is false, writes `request: RepositoryStore#newRequest()` in the same `setWorkItem`, which takes `request` now. `shared/batch.ts#requestBatch` reads no chain state, `BatchItem` loses `chain`, and the docstrings of `StoredWorkItem.request` (no longer "nothing changes it after that"), `setWorkItem`, `RequestBatch.workItems`, `Daemon#batchHeld` and `view.ts#batchWait` (`63fa036a`) say the stored leave. The new case of `test/chain.test.ts` (scenario 14) stops the second work item's judgment, reads its new request, starts it again, and has the first run its round while the second's route question stands open; it was red before the fix at `expect(own).not.toBe(1)` (sources set aside by `git stash`), and green after. `b0085d70` adds to it that a work item stopping after its batch keeps its request: `agentic mutate src/daemon/daemon.ts` over the case gave 2 mutants, 2 red (the leave set to false; the batch guard dropped), after the first run's second mutant survived. The `test/view.test.ts` case that read the stopped state now reads that a stopped member which still names the request is framing in it, red against the old filter. The changelog fragment says the leave (`68af221a`). Not done, in `gaps.md` *Not done*: a chain stored as running is read as stopped at the daemon's load (`chain.ts#chainRead`) and writes nothing through `chainSet`, so such a work item keeps its request; the framer decides whether the leave reaches the load. `git grep -n "newRequest" -- apps/desktop/src` now prints the two creations (`daemon.ts:1282`, `:2708`), `chainSet` (`:4462`, `:4472`) and the store's own lines (`repositories.ts:44`, `:435`, `:446`).
```

### 2. A creation from an issue on a picked branch now writes the batch, and the policy in force from #50 says it writes `issue.md` alone

```iadd
severity: must
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:234`, `apps/desktop/src/daemon/stage-records.ts:336`
evidence: executed `git grep -n -F "issue.md\` alone" -- docs apps/desktop/src agentory/threads`, `git grep -n -F "gets only" -- docs agentory/threads`, `grep -n "^  section: " agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md`; read `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:141`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:220`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:146`, `apps/desktop/src/daemon/stage-records.ts:330-345`
```

Why it matters: #50's design merged into the release, and its *Rule changes* are part of the policy in force until the settle writes them (`skills/implement/SKILL.md` *Document layout — two roots, three lifetimes*). Two of its operations state what a creation from an issue writes. Its `add` to `docs/product.md` *Foundation* (#50's `frame/design.md:141`) says the creation "writes the work item's directory with its `routing.md` and its `issue.md`, ..., or the `issue.md` alone into the directory that names a picked branch, and commits what it wrote". Its `change` of `docs/architecture.md` *Records are committed to the repository* (#50's `frame/design.md:220`) ends "a picked branch whose directory stands gets only `issue.md`." Since phase 2, `stage-records.ts:336` also writes `decisions.md` with `batch: none` into that commit, for a new directory and for a picked branch's directory alike, wherever the routing declares the route, names no framer and the record holds no batch. This work's *Rule changes* (`frame/design.md:234` on) hold no operation for either sentence, so the settle would write a policy that says the creation writes the issue alone. This work's frame names the change in *Overlap with the release* (`frame/plan.md:93`, "whose one commit gains `decisions.md`"), and no rule change follows from it. The Korean edition of #50's `add` (#50's `frame/design.md:146`) holds the same clause. The Korean edition of the `change` holds none. The search is a sample under contract rules 12 and 19, since a statement of the fact in other words escapes it. The code comment that states the same fact is finding 3. #50's sentences "the person picks one by keyboard or pointer" and "The pick fills the name with the issue's title" stand in the same `add`. They read as one issue beside this work's own `add` of several issues. The fix pass weighs whether they need a change too.

The fix adds three operations to this work's *Rule changes*. A `change` here takes its `from:` from the text #50's operation writes, which stands in the section by the time the settle reaches this work, since #50 merged first.

```markdown
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: or the `issue.md` alone into the directory that names a picked branch, and commits what it wrote before the setup runs
  to: or the `issue.md` into the directory that names a picked branch, writes beside them the block `batch: none` of `decisions.md` where that routing declares the route, names no framer and the record holds no batch, and commits what it wrote before the setup runs
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`만)
  to: 고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`를 쓰고, routing이 경로를 정해 두었고 framer를 지목하지 않으며 기록에 묶음이 없으면 `decisions.md`에 `batch: none` 블록도 씁니다)
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: a picked branch whose directory stands gets only `issue.md`.
  to: a picked branch whose directory stands gets `issue.md`, and the block `batch: none` of `decisions.md` where its routing declares the route, names no framer and its record holds no batch.
```

```iadd
verdict: fixed c4133b41
answer: Folded by the framer at `c4133b41`: `frame/design.md` *Rule changes* gains the changes of #50's sentences in `docs/product.md` *Foundation* and `docs/architecture.md` *Records are committed to the repository*, both editions, and a *Removes* row. The fix pass changed no code for it. `git grep -n -F "issue.md\` alone" -- docs apps/desktop/src agentory/threads` now prints #50's own records (its `frame/design.md:141` and rounds 3 and 4), #51's rounds 3 and 4, this design's `from:` at `frame/design.md:360` and this round record; each is another work item's record dated to its commit, or this work's operation that rewrites the sentence. `git grep -n -F "gets only" -- docs agentory/threads` prints #50's `frame/design.md:220` and round 4, this design's `from:` at `frame/design.md:310` and this round record, for the same reason.
```

### 3. The protocol's comment on `createWorkItem` says one issue makes no request and a picked branch's directory gets `issue.md` alone

```iadd
severity: should
location: `apps/desktop/src/shared/protocol.ts:1067`
evidence: read `apps/desktop/src/shared/protocol.ts:1067`, `apps/desktop/src/daemon/daemon.ts:1282`, `apps/desktop/src/daemon/stage-records.ts:336`; executed `git grep -n -F "issue.md\` alone" -- docs apps/desktop/src`
```

Why it matters: the diff rewrote this comment for `issues`, and it states three things the code does not do. It says "or the `issue.md` alone into the directory that names a picked branch, and commits them", and `stage-records.ts:336` writes `decisions.md` there too wherever the picked routing declares the route and names no framer. It names `routing.md` and `issue.md` as what the directory gets, and the commit holds the batch beside them (finding 2). It says "Two numbers or more hand the issues over in one request (`WorkItem.request`)", which reads as one number making none, and `daemon.ts:1282` gives every creation from one issue a request of its own (`this.store.newRequest()`). The comment is the protocol's one statement of the message, read by whoever next writes a client of it. The search for `issue.md` alone printed this line alone in `docs` and `apps/desktop/src`, a sample under contract rule 19.

```text
One number makes one work item from that issue, in a request of its own (`WorkItem.request`). With it, the daemon reads the issue again through the person's `gh`, refusing a number that names a pull request, makes the worktree, makes the work item's branch at once where `branch` is absent, writes the work item's directory with its `routing.md`, which holds the rows of `route` where it is given, and its `issue.md`, or the `issue.md` into the directory that names a picked branch, writes beside them the block `batch: none` of `decisions.md` where that routing declares the route, names no framer and the record holds no batch, and commits them, all before the setup runs. [...] Two numbers or more hand the issues over in one request shared by every work item the creation makes, and the daemon reads neither `title`, `name`, `branch` nor `kind`: [the rest as it stands]
```

```iadd
verdict: fixed 77c2118e
answer: The comment says that one number makes one work item in a request of its own (`WorkItem.request`), that the directory of a picked branch takes `issue.md` and, beside it, the block `batch: none` of `decisions.md` where that routing declares the route, names no framer and the record holds no batch, as `stage-records.ts#recordIssue` writes it, and that two numbers or more hand the issues over in one request shared by every work item the creation makes. Applied in the round's words after reading `recordIssue`'s condition (`rows.left === null && rows.planning !== "framer"`, and the record's `holdsBatch`). `git grep -n -F "issue.md\` alone" -- docs apps/desktop/src` prints nothing now.
```

### 4. The rule change for the commit of a person's word states a narrower condition than the code commits on

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:300`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:305`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:344`, `apps/desktop/src/daemon/daemon.ts:4089`
evidence: read `apps/desktop/src/daemon/daemon.ts:4071-4073`, `apps/desktop/src/daemon/daemon.ts:4089-4098`, `apps/desktop/src/daemon/daemon.ts:328-333`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:95`; executed `git grep -n -F "routing.md\` beside" -- agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen apps/desktop/src docs`
```

Why it matters: `Daemon#routingOwed` (`daemon.ts:4089`) puts `routing.md` into the commit of every person's word, a reversal and a park's answer among them, wherever HEAD holds a routing and the worktree's differs from it, whatever made the difference. *Scope* item 5 (`frame/design.md:95`) states that condition. The rule change the settle writes into `docs/architecture.md` (`frame/design.md:300`) says the commit carries the routing "where the person's answer in the batch rewrote the route and a commit holds the routing it rewrote", and the Korean edition (`:305`) and the *Removes* row (`:344`, "where the person's answer rewrote it") say the same. A routing differs from HEAD for other reasons too: a person's own edit of the rows, which `docs/iadd.md` *A work item's route* gives as how the person steps in, and a rename whose commit of the `Branch` row failed, which the docstring at `daemon.ts:3906-3910` now says the next word's commit carries. In those cases the policy written at the settle would say the routing stays out, and the code commits it. `wordSubject` (`daemon.ts:328-333`) then names "the route they chose" for a park's answers beside a person's hand edit. The search printed the three frame lines and the docstring at `daemon.ts:4036`, which already states the code's condition. It is a sample under contract rule 19. The fix pass may instead narrow the code to the rule's condition. Where it keeps the code, the three statements become:

```markdown
  to: It commits the record where no session of the work item is working and its chain is not running, with the work item's `routing.md` beside it where HEAD holds a routing and the worktree's differs from it, as after the person's answer in the batch rewrote the route.
```

```markdown
  to: 데몬은 그 작업의 세션이 일하고 있지 않고 체인이 돌고 있지 않을 때 기록 파일을 커밋합니다. HEAD에 routing이 있고 worktree의 routing이 그와 다르면, 사람이 묶음에서 한 답이 경로를 고쳐 쓴 뒤처럼, 그 작업의 `routing.md`도 같은 커밋에 담습니다.
```

```markdown
| The commit of a person's word that holds the record alone | `apps/desktop/src/daemon/daemon.ts#commitOwed`; `docs/architecture.md` *Records are committed to the repository*, the paragraph opening **The daemon commits a person's word**, both editions | The commit carries `routing.md` beside the record where HEAD holds a routing and the worktree's differs from it, as after the person's answer rewrote it (*Scope* item 5, *Rule changes*) |
```

```iadd
verdict: fixed 12c18d90
location: `apps/desktop/src/daemon/daemon.ts:328`, `apps/desktop/test/daemon-word.test.ts:527`
answer: The frame's part was folded at `c4133b41` (`frame/plan.md` row 17a keeps `Daemon#routingOwed` and rewrites the rule change, its Korean edition and the *Removes* row to the code's condition). The fix pass changed `wordSubject`: a commit of answers that carries the routing is now "chore: record the person's answers and the work item's routing", since the routing is carried wherever it differs from HEAD, and its docstring says so. The case of `test/daemon-word.test.ts` that pins the subject was changed first and seen red against the old subject. `git grep -n -F "routing.md\` beside"` over this work item, `apps/desktop/src` and `docs` prints `frame/design.md:95`, `:301` and `:385`, which state the code's condition since the fold, this round record, and `daemon.ts:4036`. `frame/design.md:95` still names the old subject, "chore: record the person's answers and the route they chose": a frame line the fix pass does not write, named in the hand-back for a fold.
```

### 5. The comment over the form's "Issue" field says a picked issue stands in the field, and phase 4 moved the picks under it

```iadd
severity: should
location: `apps/desktop/src/renderer/index.html:683`
evidence: read `apps/desktop/src/renderer/index.html:683-688`, `apps/desktop/src/renderer/index.html:952`, `apps/desktop/src/renderer/issue-field.ts:121-170`
```

Why it matters: the comment opens "The "Issue" field: a picked issue stands in it as its number and its title, with "Clear" after it." Phase 4 empties the field at a pick (`issue-field.ts`, `choose`) and draws each pick as a row of `#work-item-issue-picks` under the field with "Remove" (`index.html:952`, and the rules at `:686-690`). The diff removed the `#work-item-issue[readonly]` rule the sentence described and left the sentence. The next person to edit the field's rules reads it first. The framer's fold named this line, and it stands at the target.

```css
      /* The "Issue" field: the field stays empty for words after a pick, and the issues picked stand under it in the order picked, each a row of its number, its title and "Remove", with "Clear" after the field taking them all. While it has the focus its list stands under it and under what it says, over the fields below, each issue a row of a list of records, under the words of its group where issues are assigned to the person, and the row the arrow keys moved to is selected as a selected line is. The list stands over the form and not in it, so a press under it lands where the pointer was when the list closes. */
```

```iadd
verdict: fixed 109a64aa
answer: Applied as the round proposes after reading `issue-field.ts` and `index.html:948-952`: the comment says the field stays empty for words after a pick, the picks stand under it in the order picked, each a row of its number, its title and "Remove", and "Clear" after the field takes them all. A comment alone, so no view's shot changes.
```

### 6. Two citations in the records name a row and a bullet by position, and a later commit moved what stands there

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:22`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:70`
evidence: executed `git grep -n -o -E "(the|its) (first|second|third|fourth|fifth|last) (bullet|row|paragraph|line)[^.;)]{0,40}" -- agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen`, `git log --format=%h -S"stops again" -- agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md`, `git show b8ed6b1:agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md`
```

Why it matters: `gaps.md:22` sends the reader to `frame/plan.md` *Judgments of the run*, "its last row", for the fold that took the warning at the cap. That was the last row when `c86cb7c` wrote it. `aaa64fa1` added the row on the pull request's title after it, so the last row now names `feat:`. `frame/plan.md:70` (row 14b) cites "`gaps.md` *Not done*, the first bullet" for the stop of phase 2. That bullet stood first at `b8ed6b1` and left in `968e219`, and the first bullet at the target is that `answerBatch`'s checks and writes are not one act. *Alternatives considered* is not a section dated to a commit, so the citation is read against the target. The search listed every positional citation in the work item's records. The others name a bullet of *Scope* item 3, a bullet of *What the daemon could do beyond the issue*, or a row of *Judgments of the run* in a phase record dated to its own commit, and each still holds. The command lists the English positional words alone, so it is a sample under contract rule 12.

```markdown
gaps.md:22, in place of "(`frame/plan.md` *Judgments of the run*, its last row)":
(`frame/plan.md` *Judgments of the run*, the row of the fold after phases 3 and 4)

frame/plan.md:70, in place of "(`gaps.md` *Not done*, the first bullet)":
(as `gaps.md` *Not done* said of the stop at `b8ed6b1`)
```

```iadd
verdict: fixed d9d66c05
answer: `gaps.md:22` names the row by its fold, "the row of the fold after phases 3 and 4", as the round proposes. The statement of `frame/plan.md:70` was folded at `c4133b41` ("as `gaps.md` *Not done* said of the stop at `b8ed6b1`"). The finding's search, run again, prints this round record's own lines and the positional citations it judged to hold (`frame/design.md:50`, `:94`, `:96`, `:174`, `frame/plan.md:78`, `:89`, and phases 2 and 3), and the fold's two new ones, `frame/design.md:386` and `:391`, which name bullets of *Scope* item 3 and hold.
```

## Confirmations

What matched: *Scope* item 1. `record-blocks.ts:508-509` refuses `sets:` without `asked: batch` and `sets:` with no option, and `decision-record.ts#blocksOf` refuses a second `batch: none` and one beside a question of the batch, above it or below it. `withBatchQuestion` and `withNoBatch` throw where the reader would refuse what they write (read).

What matched: *Scope* items 5 and 7. `Daemon#answerBatch` checks every answer, every worktree (`whyNoCommit`) and every routing rewrite (`reroutingOf` calls `rerouted` once without writing) before the first `personWrote`. `answerQuestions` refuses a question of the batch with the sentence of *Scope* item 7 (`daemon.ts`, the `answerQuestions` handler, `inBatchSays`). `gaps.md` *Not done* states the window between the checks and the writes (read).

What matched: *Scope* item 8. `Daemon#handOver` reads every issue before it makes a worktree. It undoes every worktree and branch made, the last made first, where a step fails before the first setup, and names the issue in "Issue #N could not be handed over, so no work item was created: ". It starts no pane of the form's kind (`startSetup` starts the setup's shell alone), and answers `done` after the lists. `planWarning` counts every worktree, and nothing refuses at the cap, as `docs/architecture.md` *Creating a work item warns where the disk would not hold its worktree or the worktrees are at their cap, and creates it on the person's word* asks (read).

What matched: *Scope* item 9. `view.ts#questionKey` returns nothing for a key with `isComposing` or the key code 229, and the screen reads every key through it (`question-screen.ts#onKey`) (read).

What matched: `pr.md`. Each of its seven quotes stands word for word in `frame/design.md` *Scope* items 1, 4, 6, 7 and 8 and in `frame/plan.md` *Judgments of the run* rows 4 and 5 (executed: `git grep -c -F` on each quote, one match each). `changelog.md`'s bullets each state what the code at the target does, as read against the units above (read).

What matched: each `from:` of this work's *Rule changes* stands once in the policy root at the target, and no other work item's design rewrites one of them (executed: `git grep -c -F` of each whole `from:` over `docs`, and over `agentory/threads/*/frame/design.md` outside this directory).

What matched: the screenshots of `2ba419d9`, read against `docs/design.md` *Components and their states* and *The voice of the window's words*: `night-watch-dark-questions.png`, `night-watch-dark-inbox.png`, `night-watch-light-batch.png`, `night-watch-light-issues-picked.png`, `register-light-questions.png`, `register-light-batch.png`, `desk-dark-batch.png` and `desk-light-inbox.png`. The screen opens with "3 questions for 2 work items", a card headed "Handed over less than a minute ago", each work item's title with its issue's number, "Default" beside each default, no "Another answer" under the route question, and the hint and "Send answers" at the card's foot. The two lines say "Waiting for answers (1 question)" and "(2 questions)" under "Needs you". The sidebar shows "Questions" after "Inbox" with the count 1. The view lists the route question under "Waiting for your answers" with "Answer the questions". The form with two issues picked shows the picks with "Remove", hides "Name", "Branch" and "Open", and reads "Create 2 work items". The other 16 files were not opened, so this read is a sample of the 24.

The tests the diff adds were read by their names and groups against the tests of the units they cover. Each case states a fact of a *Scope* item or a *User scenarios* row. No case repeats another of its group, and the test files declare no `TARGET` for `agentic layout --pairs` to read. Two gaps that open no finding: no case reaches the batch before the build at a fix pass, the gate, the inspection or the pull request stage, which share the condition of the round's (`daemon.ts`, the arm before a stage that builds, and `trail/phases/phase-2.md` *Mutations* says so). The restart of finding 1 is the behaviour the diff changed that no case holds, which that finding owes.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole tree and the built-app files that `gaps.md` *Not verified* lists, labelled `unverified` there. The label is honest: no phase claims a broad run. This round ran no test file, since the clone holds no install and an install is a heavy command on a shared machine. | `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:7-16` | the orchestrator, at the broad gate |
| The stage of a work item with no pane draws on `--terminal-ground`, dark in both appearances, and `docs/design.md` states no form for a stage with no pane. The rule stands unchanged since the base. This work makes the state common, since a creation of several issues opens no pane, and every handed-over work item's view shows it in the light appearance. Whether the form is filed as an issue or stated in this pull request is not this round's. | `apps/desktop/src/renderer/index.html:429`, `register-light-batch.png`, `night-watch-light-batch.png` | the orchestrator |
| Whether the summary view's body changed with the scene's request, since `view.ts#changeOf` now reads the request (`batchWait`) and the summary's shot is not among the committed files. The screenshot run is barred to this round by the machine rule. | `apps/desktop/src/renderer/view.ts:1837-1857`, `apps/desktop/test/screenshots.ts` | the orchestrator, with one screenshot run |

## Probes

No probe ran this round. Every claim above rests on a read or on the `git` commands named on its `evidence:` line.

| Command | Result |
|---|---|
