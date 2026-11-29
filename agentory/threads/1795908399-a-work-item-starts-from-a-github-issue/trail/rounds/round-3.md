# Review round 3: 1795908399-a-work-item-starts-from-a-github-issue

```iadd
target: 20dd8cf7, fixes 52414156..20dd8cf7
```

This verifying round reviewed `4384fe55^1..20dd8cf7`. The range opens with the merge `4384fe55` of `release/v0.3.0` (second parent `5467eda3`, which is `origin/release/v0.3.0` and the merge base of HEAD). The round reviewed what the merge's resolutions changed, read with `git show --remerge-diff --format= 4384fe55`, and the branch's own commits after it, `30354701`, `ba5f9a03`, `a9a7c320`, `d65a7674`, `112b24f0`, `5e22b8be` and `20dd8cf7`. What the merge brought in from #372, #157, #310 and #376 was not reviewed as code. The round held this work item's code and records against the merged tree. Beside that bound, the round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records and rounds 1 and 2 whole at the target. The work item holds no `pr.md` and no `pr.<lang>.md`. Carried from earlier rounds and not re-established: what git does when a `post-checkout` hook refuses `git switch -c` (round 1's probe), and the coordinates of `issues.ts` and `issue-record.ts`, which the range does not touch. Re-established this round: who calls `githubCli` and with which words, where the merge's delegation is read (`daemon.ts#mergeRead`, `chain.ts#mergeOwed`), and the policy sentences of the merged tree that this work's frame amends. `skills/code-review/scripts/chain_check.py` was run over the worktree before this record was written. Its notices are quoted where a finding takes them.

## Findings

### 1. The frame's rule change for `docs/architecture.md` writes "merges nothing" over #372's merge, and its `from` no longer stands in the merged tree

```iadd
severity: should
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:160-169`, `docs/architecture.md:343`, `docs/architecture.ko.md:343`
evidence: executed `git grep -n -F "The daemon calls \`gh\`" -- docs`, `git grep -n -F "merges nothing" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs apps/desktop/src`, `git grep -n -F "머지하지 않고" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs`; read `docs/architecture.md:343`, `docs/architecture.ko.md:343`, `apps/desktop/src/daemon/daemon.ts:5107`, `apps/desktop/src/daemon/chain.ts:270`, `apps/desktop/src/daemon/github.ts:7-17`
```

Why it matters: the settle writes each `to` of `## Rule changes` into its policy document. The two `change` ops at `design.md:160-169` quote the sentence of *Code runs the order, the orchestrator judges* as it read before the merge: "The daemon calls `gh` to list, create, edit and read a pull request and for nothing else: it writes no review and merges nothing." The merge brought in #372's rewrite of that sentence. `docs/architecture.md:343` now reads "The daemon calls `gh` to list, create, edit, read and merge a pull request and to read the repository's default branch and merge method, and for nothing else: it writes no review." The Korean edition at `docs/architecture.ko.md:343` reads the same. So the `from` of both ops is history, and each `to` says the daemon "merges nothing" (`머지하지 않고`). The merged code merges: `daemon.ts#mergeRead` calls `gh pr merge` where `chain.ts#mergeOwed` owes it (`daemon.ts:5107`, `chain.ts:270`), and the merge's own resolution of `github.ts:7-17` says so. A settle that applies the `to` would write back a sentence that #372's merge made false, and drop the reads of the default branch and the merge method. The code side of the resolution holds both works' facts; only the frame's ops were left at the pre-merge text.

The first search printed `docs/architecture.md:343` alone in `docs`. The second printed `design.md:163`, `design.md:164` and `plan.md:60`. The third printed `design.md:169`. `plan.md:60` is the overlap table's cell, dated to the framer's read on 2026-11-29, and it predicts exactly this rewrite by both works, so it stays. A search on these words is a sample: the same claim in other words would escape it.

```markdown
<!-- frame/design.md:160-169, the two ops become: -->
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon calls `gh` to list, create, edit, read and merge a pull request and to read the repository's default branch and merge method, and for nothing else: it writes no review.
  to: The daemon calls `gh` to list, create, edit, read and merge a pull request, to read the repository's default branch and merge method, and to list a repository's open issues and read one where a person picks a work item's issue, and for nothing else: it writes no review and writes nothing to an issue.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `gh`는 PR을 찾고, 만들고, 고치고, 읽고, 머지하는 데와 저장소의 기본 브랜치와 머지 방식을 읽는 데에만 부르며, 리뷰를 쓰지 않습니다.
  to: `gh`는 PR을 찾고, 만들고, 고치고, 읽고, 머지하는 데와, 저장소의 기본 브랜치와 머지 방식을 읽는 데와, 사람이 작업의 이슈를 고를 때 저장소의 열린 이슈를 찾고 이슈 하나를 읽는 데에만 부르며, 리뷰를 쓰지 않고 이슈에 아무것도 쓰지 않습니다.
```

```iadd
verdict: fixed ba853abd
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:158-167`
answer: The two ops now amend the sentence of `docs/architecture.md:343` and `docs/architecture.ko.md:343` as #372's merge wrote it, and their `to` keeps the merge and the reads of the default branch and the merge method, with no "merges nothing" and no "머지하지 않고". Applied as the round proposes. Each `from` was found once by `grep -c -F` in its document at HEAD, and `rule_changes.apply_op` applied each without an error. The evidence searches run again after `ba853abd`: `git grep -n -F "merges nothing" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs apps/desktop/src` prints `frame/plan.md:60`, the overlap cell dated to the framer's read that the round keeps, and this record's own lines; `git grep -n -F "머지하지 않고" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs` prints this record's lines alone.
```

### 2. Two policy sentences say the routing is written at a chain's first start, and the frame's rule changes leave both false for a work item made from an issue

```iadd
severity: should
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:136-207`, `docs/product.md:61`, `docs/product.ko.md:61`, `docs/architecture.md:289`, `docs/architecture.ko.md:289`
evidence: executed `git grep -n -F "first start" -- docs`, `git grep -n -F "The first step of a chain makes" -- docs agentory/threads/1795908399-a-work-item-starts-from-a-github-issue`, `git grep -n -F "체인을 처음 시작할 때 그 행을" -- docs`, `git grep -n -F "체인의 첫 단계가 작업 디렉터리와" -- docs`, `git show e94f3776:docs/architecture.md | grep -c "The first step of a chain makes the work item's directory and its"` (1), `git show 4384fe55^1:docs/product.md | grep -c "writes its rows into"` (0); read `apps/desktop/src/daemon/daemon.ts:1178`, `apps/desktop/src/daemon/daemon.ts:2526-2527`, `apps/desktop/src/daemon/stage-records.ts:194`
```

Why it matters: the swap (`30354701`) commits the route the person chose into `routing.md` at the creation of a work item made from an issue (`daemon.ts:1178`, `daemon.ts:2526-2527`, `stage-records.ts:194`). Two sentences of the policy root say otherwise, and `## Rule changes` amends neither.

- `docs/product.md:61`, which the merge brought in with #372: "Owlery keeps the answer with its time, writes its rows into `routing.md` at the chain's first start, and names it to each Claude Code pane of the work item." The Korean edition says "체인을 처음 시작할 때 그 행을 `routing.md`에 쓰며". For a work item made from an issue the rows are written at the creation, and the chain's first start writes none, since a directory then names the branch.
- `docs/architecture.md:289`, *Records are committed to the repository*: "The first step of a chain makes the work item's directory and its `routing.md`, which names the implementer as `the session`". The Korean edition says "체인의 첫 단계가 작업 디렉터리와 `routing.md`를 만들고". This sentence stood at `e94f3776`, the framer's read, so the build of phase 1 already made it false. Rounds 1 and 2 did not raise it. The frame amends `<seconds>` in `docs/iadd.md` for the same fact (`design.md:180-189`) and not this sentence.

The searches printed `docs/product.md:61` and `docs/iadd.md:89` for "first start"; `docs/iadd.md:89` is amended by the frame's ops at `design.md:180-189`. They printed `docs/architecture.md:289`, `docs/architecture.ko.md:289` and `docs/product.ko.md:61` for the other wordings, and nothing in this work item's records. A search on these words is a sample. `docs/architecture.md:325` and its Korean edition say the chain command's `start` makes the directory "where no directory names the branch", which holds and stays.

```markdown
<!-- frame/design.md, ## Rule changes, four ops added after the last one: -->
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Owlery keeps the answer with its time, writes its rows into `routing.md` at the chain's first start, and names it to each Claude Code pane of the work item.
  to: Owlery keeps the answer with its time, writes its rows into `routing.md` at the chain's first start, or at the creation of a work item picked from an issue, which commits its `routing.md` then, and names it to each Claude Code pane of the work item.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: Owlery는 그 답을 시각과 함께 간직하고, 체인을 처음 시작할 때 그 행을 `routing.md`에 쓰며, 작업의 Claude Code 칸마다 그 답을 알립니다.
  to: Owlery는 그 답을 시각과 함께 간직하고, 체인을 처음 시작할 때, 이슈에서 고른 작업이면 작업을 만들 때 그 행을 `routing.md`에 쓰며, 작업의 Claude Code 칸마다 그 답을 알립니다.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The first step of a chain makes the work item's directory and its `routing.md`, which names the implementer as `the session`
  to: The first step of a chain makes the work item's directory and its `routing.md` where no directory names the branch, since the creation of a work item picked from an issue makes both at once, and the file names the implementer as `the session`
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 체인의 첫 단계가 작업 디렉터리와 `routing.md`를 만들고, 그 파일은 구현한 쪽을 `the session`으로 적습니다.
  to: 브랜치를 가리키는 디렉터리가 없으면 체인의 첫 단계가 작업 디렉터리와 `routing.md`를 만들고(이슈에서 고른 작업은 만들 때 이미 그 둘을 만듭니다), 그 파일은 구현한 쪽을 `the session`으로 적습니다.
```

```iadd
verdict: fixed ba853abd
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:206-225`
answer: The four `change` ops stand after the last op. The two of `docs/architecture.md` and `docs/architecture.ko.md` *Records are committed to the repository* are applied in this pass's own words for the English edition: its `from` is the whole sentence at `docs/architecture.md:289`, colon and list included, and the `to` opens with "Where no directory names the branch" so the list after the colon still says what the first step of a chain is; the round's `to` put the colon after "the file names the implementer as `the session`", which would have read the list as the file's. The Korean edition is the round's. The two of `docs/product.md` and `docs/product.ko.md` are written in this pass's own words: the round's `to` said every work item picked from an issue commits its `routing.md` at the creation, which a picked branch whose directory stands does not get (`stage-records.ts:186-194`, the case finding 4 names), so each `to` scopes it to a work item whose branch no directory names. Each `from` was found once by `grep -c -F` at HEAD, and `apply_op` applied each without an error. `git grep -n -F "first start" -- docs` prints `docs/iadd.md:89` and `docs/product.md:61`, which the ops at `frame/design.md:178-187` and `:206-215` amend; `git grep -n -F "The first step of a chain makes" -- docs agentory/threads/1795908399-a-work-item-starts-from-a-github-issue` prints `docs/architecture.md:289`, amended by the op at `:216-220`, the op's own `from` and this record's lines.
```

### 3. The fold put a prose line inside `## Rule changes`, so the section does not parse and the settle cannot group the design

```iadd
severity: should
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:138`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree` (the plugin's script); read `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:136-140`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/plan.md:76`
```

Why it matters: the check printed this notice at the target:

> agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:138  `## Rule changes` does not parse, so `settle` cannot group this design by the sections it names and the settle has to read it whole: a line outside an item

The fold `5e22b8be` added the sentence "The rows of `docs/design.md` and `docs/design.ko.md` this work changes are written in this pull request (`docs/design.md` principle 8), and stand in neither edition's ops below." as the first line of the section. The grammar (the plugin's `skills/settle/rule-changes.md` *Rule changes*) refuses any line outside an item, and a design refused so joins no group. Every op of this design then reaches the settle only through a whole read, the two ops of finding 1 among them. The sentence's fact already stands where it belongs: the first row of `plan.md` *Judgments of the run* (`plan.md:76`) says the rows moved out of *Rule changes* into this pull request, with its grounds and the document judged against. So the line can go.

```markdown
<!-- frame/design.md:138-139, removed: the sentence and the blank line after it. ## Rule changes then opens with its first item, and plan.md:76 keeps the judgment. -->
```

```iadd
verdict: fixed ba853abd
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:136-138`
answer: The prose line and the blank line after it are gone, so `## Rule changes` opens with its first item; `plan.md:76` keeps the judgment. Applied as the round proposes. `python3 -I` over `skills/settle/scripts/rule_changes.py#parse` of the plugin 0.41.0, given the design's text and the policy root `docs`, printed `ops 18 errors 0 unread 0`.
```

### 4. The changelog and the frame's product rule say every creation from an issue makes a branch and writes a `routing.md`, which a picked branch does not get

```iadd
severity: should
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/changelog.md:6`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:143`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:148`
evidence: executed `git grep -n -F "branch at once" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs`, `git grep -n -F "브랜치를 바로 만들고" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs`; read `apps/desktop/src/daemon/stage-records.ts:186-194`, `apps/desktop/src/daemon/daemon.ts:2510-2529`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:58`
```

Why it matters: `changelog.md:6` is what a reader of the release takes as what the build does, and the `add` at `design.md:143` (Korean `:148`) is what the settle writes into `docs/product.md`. Both describe one case of the creation as every case. `changelog.md:6` says "Creating the work item makes its branch at once and commits `issue.md` ... beside `routing.md`, which holds the route chosen in the form". The `to` at `design.md:143` says the creation "makes the branch at once, writes the work item's directory with its `routing.md` and its `issue.md` ... and commits the two". The code makes a branch only where none is picked (`daemon.ts:2510-2529`). Where a directory already names a picked branch, `stage-records.ts#recordIssue` writes `issue.md` alone and keeps the `routing.md` that stands there, so the route chosen in the form is not written (`stage-records.ts:186-194`). The frame's own *Scope* item 3 (`design.md:58`) states both cases right. Round 2's paste-ready fix of `changelog.md:6` held "where no branch is picked"; the fix pass `31941dd7` dropped that clause, and the clause the swap added, "which holds the route chosen in the form", widened the claim again.

The first search printed `changelog.md:6`, `design.md:58`, `design.md:143`, `plan.md:79` and `round-2.md:27`. `design.md:58` is right. `round-2.md:27` is round 2's record and does not change. `plan.md:79` is a judgment row of 2026-11-29 whose parenthesis names the case it judged, and it stays. The second search printed `design.md:148`. A search on these words is a sample.

```markdown
<!-- changelog.md:6, the first sentence becomes: -->
- **The issue is kept as it was picked.** Creating the work item makes its branch at once where no branch is picked, and commits `issue.md`, the issue's body and comments each in a fence of its own, before the setup runs, beside the `routing.md` it writes where no directory names the branch, which holds the route chosen in the form.

<!-- frame/design.md:143, the clause becomes: -->
The creation reads the issue again, makes the branch at once where no branch is picked, writes the work item's directory with its `routing.md` and its `issue.md`, the issue's title, body and comments as `gh` gave them, or the `issue.md` alone into the directory that names a picked branch, and commits what it wrote before the setup runs, so a verdict reads the issue as it was picked and no later edit of it.

<!-- frame/design.md:148, the clause becomes: -->
만들 때 데몬은 이슈를 다시 읽고, 브랜치를 고르지 않았으면 브랜치를 바로 만들고, 작업의 디렉터리에 `routing.md`와, `gh`가 준 이슈의 제목과 본문과 댓글을 담은 `issue.md`를 쓰며(고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`만), setup이 돌기 전에 쓴 것을 커밋합니다.
```

```iadd
verdict: fixed ba853abd
location: `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/changelog.md:6`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:141`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:146`
answer: Applied as the round proposes: `changelog.md:6` makes the branch where no branch is picked and writes the `routing.md` where no directory names the branch; the `add` at `frame/design.md:141` and its Korean edition at `:146` make the branch where no branch is picked and write `issue.md` alone into the directory of a picked branch. `frame/plan.md:77` now names the follow-up, issue #435, and `gaps.md:23` names it too. `git grep -n -F "branch at once" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs` prints `changelog.md:6` and `frame/design.md:141`, each now scoped, `frame/design.md:58`, `frame/plan.md:79`, `trail/rounds/round-2.md:27`, which the round keeps, and this record's lines; `git grep -n -F "브랜치를 바로 만들고" -- agentory/threads/1795908399-a-work-item-starts-from-a-github-issue docs` prints `frame/design.md:146`, now scoped, and this record's line. The read of the range ran at `ba853abd`: `agentic range agentory/threads/1795908399-a-work-item-starts-from-a-github-issue --from 20dd8cf7 --out <scratch>/fix-3/range-2.txt` printed "agentic range: 20dd8cf711a58c90bec855d6823f750be7d88eb2..ba853abd7c17808fb1ea1eeb8f058171ea336147" and "wrote: <scratch>/fix-3/range-2.txt, 720 lines", read to its last line. The hunks are `changelog.md`, `frame/design.md`, `frame/plan.md`, `gaps.md` and this record, then `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole. Statements the read leaves standing: `frame/design.md` *Grounding*, the row of *Code runs the order*, says the daemon calls `gh` for pull requests "and for nothing else", dated to `e94f3776`; *Removes* names the same claim, which the ops amend; `frame/plan.md:60` predicts the rewrite of that sentence. The searches above are a sample: the same claims in other words, and the Korean editions beyond the two searched wordings, are the part they did not reach.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `changelog.md:6` no longer says a failed creation of any kind is undone. It says "Where the issue's record cannot be written or committed, the creation undoes the branch, the worktree and the record it made", which is what `daemon.ts#recordPicked` covers (read). `changelog.md:9` now says "Picking an issue writes nothing to GitHub: it calls `gh issue list` and `gh issue view` only", which holds of the pick (read). Finding 4 of this round is a different claim of the same line, the branch and the routing of a picked branch, and is new work of the fix pass and the swap.

```iadd
confirms: round-2#2
```
What holds: the `add` to `docs/product.md` (`design.md:143`) says "where none is assigned, the newest stand with no heading", its Korean edition (`design.md:148`) says "할당된 것이 없으면 새것만 제목 없이", and `changelog.md:5` says "or the newest alone with no heading where none is assigned". The two rows that round 2 found in `## Rule changes` now stand in `docs/design.md:483` and `docs/design.ko.md:483` and say the same. `view.ts:3579#issueRowHead` returns no words where none is assigned (read).

```iadd
confirms: round-2#3
```
What holds: the *Merges first* cell of #372's row in `plan.md:60` reads "#372", and its grounds say #372 puts its rows into this work's creation commit. The swap did that (`stage-records.ts:194` calls #372's `chain.ts#routingText` with the route and the issue), and `4384fe55` merged #372 first (read).

What matched: the merge's resolutions keep both works' facts in each of the 14 conflicted files, read in `git show --remerge-diff --format= 4384fe55`. `chain.ts`: #372's `routingText(…, automation, answer)` stands, and #50's routing of an issue was rebuilt on it, then folded into it by the swap. `daemon.ts`: the imports are the union; `createWorkItem` reads the route, then the issue's number, then #372's `mergeBase`, then reads the issue and makes the worktree; the pull request's read keeps #372's `held` and `mergeRead` with #50's words "read the pull request", which `daemon-word.test.ts:780` pins. `github.ts`: the header says both the issues' calls and the delegated merge. `stage-records.ts`: #372's `declaredDirectory(…, route)` stands, and #50's local `dayOf` went for #372's exported one. `index.html`: #50's `.line .issue` stands beside #157's `.line .says` floor, and #50's issue field beside #372's `.field-hint`. `renderer.ts`: each opening resets the issues and the route. `view.ts`: the imports are the union. `protocol.ts`: the `createWorkItem` comment and type carry `route` and `issue`. `chain.test.ts`: the absent `issue.md` and #372's case of a route with no round both stand. `test/fixtures/sample-gh/gh`: the comment names the issue calls and the pull request into `main`. `screenshots.test.ts` and `screenshots.ts`: `VIEWS` holds both `setup-failed` and `issues`, and the inbox's wait checks #157's and #372's lines and the issue's number. `work-item-form.test.ts`: #50's header and imports. `daemon-work-items.test.ts`: both `describe` blocks stand, with one import of `routingText`. Executed: `test/daemon-work-items.test.ts` 127 passed, `test/chain.test.ts` 112 passed, `test/daemon-word.test.ts` 53 passed, each alone.

What matched: the swap keeps #372's delegated merge on the person's choice alone. `mergeOwed` owes no merge unless `chosen` is true (`chain.ts:270`), and `mergeRead` reads `chosen` from the route the store keeps (`daemon.ts:5107`), which `createWorkItem` stores from the form for a creation from an issue as for any other (`daemon.ts:1182`). The `Merge` `Owlery` row the swap may write is read only after that, so it never grants a merge on its own. `recordPicked` derives the answer from the route as #372's chain start does (`daemon.ts:2526` against `daemon.ts:4069`). A creation with no route, from a repository off the Owl Chain or a window of an earlier build, writes the whole chain's rows with `Merge` absent, which reads as `the person` (read). The new case `chain.test.ts:874` holds the route rows and the issue's closing sentence for five routes and destinations, `whole` with `merge` among them; `daemon-work-items.test.ts:646` holds four routes end to end and explains why the merge is left to `chain.test.ts` (executed, above).

What matched: the refusal of an issue with the direct route holds. `daemon.ts:1172` throws once the route and the number have been read, before `mergeBase`, `pickedIssue` and `createWorktree`. `daemon-work-items.test.ts:646` checks the sentence, that no `issue view` was called after it, that no folder was made and that no work item was listed (executed). The form keeps the pick: the error lands in `#work-item-error` and only the button is turned back on (`renderer.ts:2143-2147`, read), which is what the `add` at `design.md:198-202` says. Issue #435, "the form offers "Direct, no records" while an issue is picked, and refuses it only after Create", is the follow-up that `plan.md:77` mentions without its number (executed, `gh issue list --state open --search "Direct in:body issue"`).

What matched: the window rows at `docs/design.md:483`, `:486`, `:488` and the screenshot sentences at `:534` and `:552` match the code at HEAD, and so do their Korean editions. The head "Open issues of <owner>/<repository>" is `view.ts:3606`. The group words are `view.ts:3579-3585`. The foot is `view.ts:3611`. The "closed" and "Work item <name> carries it" words are `issue-field.ts:108`. The tokens are `index.html:671-692` and `index.html:355-358`. The plan line "Makes owlery/<name> with the issue's record." is `view.ts:3415`. The stand-in answers `issue list`, with `--assignee @me`, and `issue view` (`test/fixtures/sample-gh/gh`). `VIEWS` holds `issues` after `dialog`. The opened figures `night-watch-dark-issues.png` and `night-watch-light-dialog.png` show the list over the form with #41 highlighted under "Assigned to you", and the form with "Review only" and "Stop at the branch", as the rows and the run's sentences say (read).

The new cases were read against their groups. `chain.test.ts:874` adds the issue's sentence to #372's per-route cases, and the case of no route renamed beside it keeps its own arm. `daemon-work-items.test.ts:646` is the only case that commits a route at a creation; #372's case beside it writes the route at a first chain start. Neither repeats its group.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the typecheck and `OWLERY_BACKGROUND=1 pnpm run test:app` over the merged tree and the swap. The suite stays `unverified` | `gaps.md` *Not verified*, the row on the merge | the orchestrator, by `node scripts/gate.mjs` |
| Which files the merge and the swap ran. The row says "the files the merge's resolutions and the route's swap touched" and names none, and no phase record holds the runs of the merge or of the swap | `gaps.md:13` | the orchestrator |
| Whether the swap's two new cases were seen red with their guard removed. No record of the build says how. Read: with `daemon.ts:1172` removed, the creation on the direct route commits the whole chain's routing and answers `workItemCreated`, so the case's wait for the `error` fails | `apps/desktop/test/daemon-work-items.test.ts:646`, `apps/desktop/test/chain.test.ts:874` | the orchestrator, or the inspector |
| The closed row on Register and Desk cites `register-dark-issues.png` and `desk-light-issues.png` of a run over `a9a7c320`. Neither file is committed, and this round did not run the screenshots | `gaps.md:12` | the inspector |
| `test/screenshots.test.ts`, the count of 132 files after `a9a7c320`. Read: 22 views in `VIEWS` times three themes and two appearances. Not run, as a built-app file | `apps/desktop/test/screenshots.test.ts:467-469` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/daemon-work-items.test.ts`, alone, in `apps/desktop` of the worktree at `20dd8cf7` | 1 file, 127 passed, exit 0 |
| `ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/chain.test.ts`, alone, at `20dd8cf7` | 1 file, 112 passed, exit 0 |
| `ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/daemon-word.test.ts`, alone, at `20dd8cf7` | 1 file, 53 passed, exit 0 |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, before this record was written | exit 0; the notice of finding 3, the notice that round 2's `target:` is behind HEAD, and the notices that no gate record and no inspection stand yet |
