# Review round 4: 1795924369-a-role-session-builds-what-the-design-says

```iadd
target: 1fdd61b6, fixes 3319ed90..1fdd61b6
```

This round reads what followed round 3's target. The range holds a merge of the base, `1085478d`, which brought #474 (PR #509) and #393 (PR #511). So the code reviewed here is two things. The first is the branch's own commits, which `git log --ignore-submodules=none --no-merges -p 3319ed90..1fdd61b6 ^origin/release/v0.3.0` prints: `57c5d33f`, `e3bc95f2`, `d739b0bf`, `4a0a5a3a`, `f0ee4741`, `cdca549b`, `c058218a` and `1fdd61b6`. The second is the merge's resolution, which `git show --ignore-submodules=none 1085478d` prints. The text of #474 and #393 is read only where this work's diff or records meet it. The work item's records were read whole at `1fdd61b6`: `routing.md`, the three frame files, `gaps.md`, `changelog.md`, `pr.md`, the three phase records and the three earlier rounds. The record language is English and `Commit and pull request language` is English, so no `pr.<lang>.md` stands.

Carried from round 3 and opened again at the target, not searched for again: `stage-records.ts#phaseCommits` and its filter of Owlery's own commits (`apps/desktop/src/daemon/stage-records.ts:704`), and `chain.ts#isRecordSubject` (`apps/desktop/src/daemon/chain.ts:151-163`). Round 3's finding 1 stands `deferred #497` and is not written up again. Every verdict below is this round's own.

On the caller's second point: the branch adds no caller of `Daemon#commitRouteChange` or `#resumeChain`. `cdca549b` changes `daemon.ts` only by importing `ROUTE_CHANGE_SUBJECT` in place of defining it (read). So #511's queueing of `resumeChain` on `this.changing` is not made worse here, and it is not reported.

## Findings

### 1. The records say the Status cell takes the crafter's last commit, and the code writes the head, which can be a commit of Owlery's own

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/changelog.md:5`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:103`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:262`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:267`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:21`
evidence: read `apps/desktop/src/daemon/stage-records.ts:752-753`, `apps/desktop/src/daemon/stage-records.ts:790`, `apps/desktop/test/chain.test.ts:2079-2080`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:132`; executed `git grep -n -F "last commit" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says/changelog.md agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame` and `git grep -n -F "마지막 커밋" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says` at `1fdd61b6`
```

Why it matters: `recordBuild` writes the Status cell as the head's first eight characters (`stage-records.ts:790`, docstring at `:752-753`), as *Scope* item 7 says (`frame/design.md:132`). The head is the crafter's last commit only where no commit of Owlery's follows it. `cdca549b` makes the person's change of the route one of Owlery's commits that can stand between two stages of one phase. Its new case pins that the cell then names the route change's commit (`test/chain.test.ts:2079-2080`: "The Status cell names the head the phase's record follows, the change's commit"). The ruling's commit during the build is another such commit. The cell must name the commit right before the record commit, because the next phase's start is read as the commit after the cell's commit (*Scope* item 7). So the code is right and the sentences are wrong.

Five sentences still say the crafter's or the session's last commit. The `git grep` on "last commit" prints `changelog.md:5` ("with the first eight characters of the crafter's last commit"), `frame/design.md:103` ("fills the phase's Status cell of `frame/plan.md` with the crafter's last commit"), `frame/design.md:262` ("Owlery then fills the phase's Status cell with the session's last commit"), and `frame/plan.md:21` ("Owlery writes the phase's Status cell with the session's last commit"). It also prints `frame/design.md:132` and `frame/plan.md:56`, which use "the plan's last commit" for another fact and stay. The Korean search prints `frame/design.md:267`, the Korean edition of the `add` at `:262`. Both editions of that `add` go into `docs/architecture.md` at the settle, where an agent reads them as policy. The changelog goes into the release notes. A search on these words is a sample: a statement of the fact in other words escapes it.

```markdown
changelog.md:5, replace
  The same commit writes the phase's Status cell with the first eight characters of the crafter's last commit.
with
  The same commit writes the phase's Status cell with the first eight characters of the commit the head stands at: the crafter's last commit, or a commit of Owlery's made after it, such as the person's change of the route.

frame/design.md:103, replace
  and fills the phase's Status cell of `frame/plan.md` with the crafter's last commit.
with
  and fills the phase's Status cell of `frame/plan.md` with the commit before it, the crafter's last commit where no commit of Owlery's followed it.

frame/design.md:262, replace
  Owlery then fills the phase's Status cell with the session's last commit and commits the records,
with
  Owlery then fills the phase's Status cell with the commit the head stands at, the session's last commit or a commit of Owlery's own after it, and commits the records,

frame/design.md:267, replace
  그러면 Owlery가 그 페이즈의 Status 칸을 세션의 마지막 커밋으로 채우고,
with
  그러면 Owlery가 그 페이즈의 Status 칸을 헤드가 선 커밋, 곧 세션의 마지막 커밋이나 그 뒤에 Owlery가 한 커밋으로 채우고,

frame/plan.md:21, replace
  | 3. Owlery writes the phase's Status cell with the session's last commit |
with
  | 3. Owlery writes the phase's Status cell with the commit the head stands at before its record commit, the session's last commit where no commit of Owlery's followed it |
```

```iadd
verdict: fixed 468c7e06
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/changelog.md`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md`
answer: `changelog.md:5` takes the round's sentence in `468c7e06`, read against `stage-records.ts:752-753` and `:790`, where `recordBuild` hands `withClosed` the head it read before the record commit, and against `test/chain.test.ts:2079-2080`, where that head is the route change's commit; the orchestrator's fold `90277b67` took the round's lines at `frame/design.md:103`, `:262` and `:267` and `frame/plan.md:21`. Both searches of the evidence, run again at `e1029d18`: "last commit" prints `changelog.md:5`, `frame/design.md:103`, `:262` and `frame/plan.md:21`, each now naming the crafter's last commit as the case where no commit of Owlery's followed it, and `frame/design.md:132` and `frame/plan.md:56`, which say "the plan's last commit", another fact; "마지막 커밋" prints `frame/design.md:267`, now the same case, and `trail/rounds/round-4.md:20`, `:44` and `:46`, this record's own text.
```

### 2. The rule change's `add` says a commit of the phase that changed another stage's record fails the stage, and the build leaves Owlery's own commits out, the person's change of the route among them

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:262`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:267`
evidence: read `apps/desktop/src/daemon/stage-records.ts:704`, `apps/desktop/src/daemon/chain.ts:152`, `apps/desktop/test/chain.test.ts:2049-2081`, `agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/design.md` *Rule changes*, its `add` to *Code runs the order, the orchestrator judges*; executed `git grep -n -F "Owlery's own commits" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says` and `git grep -n -o -F "그 페이즈의 어느 커밋도" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says` at `1fdd61b6`
```

Why it matters: the English `add` says Owlery commits the phase where "no commit of the phase, read from the record commit of the phase before or from the commit that wrote the plan and nothing outside the frame's folder, changed one of the records other stages write. Otherwise it commits nothing and the stage fails." `phaseCommits` leaves out every commit whose subject `isRecordSubject` reads and which changes no path outside the directory (`stage-records.ts:704`). Since `cdca549b`, that includes `ROUTE_CHANGE_SUBJECT` (`chain.ts:152`), a commit of `routing.md`, which is a record other stages write. The new case shows the stage let through after such a commit (`test/chain.test.ts:2049-2081`). The merge puts #393's `add` into the same section of `docs/architecture.md`. That `add` says the chain commits the person's change "at the top of its next turn", which is between two build stages. A reader of the settled section who holds both sentences concludes that the person's change of the route fails the next build. The code does the opposite.

The other statements of the rule hold. The search for "Owlery's own commits" prints `changelog.md:6` ("and Owlery's own commits within it are left out"), `frame/design.md:194` and `frame/plan.md:47`, each of which states the exception, and two earlier rounds' records, which stay as they were. The Korean search prints `frame/design.md:267` alone. Both are samples: a statement of the rule in other words escapes them.

```markdown
frame/design.md:262, replace
  and no commit of the phase, read from the record commit of the phase before or from the commit that wrote the plan and nothing outside the frame's folder, changed one of the records other stages write.
with
  and no commit of the phase other than Owlery's own commits of the records, the person's change of the route among them, read from the record commit of the phase before or from the commit that wrote the plan and nothing outside the frame's folder, changed one of the records other stages write.

frame/design.md:267, replace
  설계 폴더 밖은 바꾸지 않고 계획을 쓴 커밋부터 읽은 그 페이즈의 어느 커밋도 다른 단계가 쓰는 기록을 바꾸지 않았을 때만
with
  설계 폴더 밖은 바꾸지 않고 계획을 쓴 커밋부터 읽은 그 페이즈의 커밋 가운데, 사람이 바꾼 경로의 커밋처럼 Owlery가 기록을 커밋한 것을 뺀 어느 커밋도 다른 단계가 쓰는 기록을 바꾸지 않았을 때만
```

```iadd
verdict: fixed 90277b67
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md`
answer: The orchestrator's fold `90277b67` took the round's lines at `frame/design.md:262` and `:267`: the `add` leaves Owlery's own commits of the records, the person's change of the route among them, out of the commits of the phase it reads. Both searches of the evidence, run again at `e1029d18`: "Owlery's own commits" prints `changelog.md:6`, `frame/design.md:194`, `:262` and `frame/plan.md:47`, each stating the exception, and `trail/rounds/round-1.md:61` and `:76` and this record's own lines, which stay as written; "그 페이즈의 어느 커밋도" prints this record's `:59` and `:73` alone, and no longer `frame/design.md:267`.
```

### 3. Q1's cell cites `crafter-run/sessions.json` for an answer that file no longer holds

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/questions.md:21`
evidence: executed a `python3` search of the second answer of `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/sessions.json` at `1fdd61b6` for "proofer" and "record-layout", and of the same file at `3319ed90` through `git show`; read `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/gaps.md:17`
```

Why it matters: Q1's Status cell says of the run at `ae0c32f2` that phase 2's session "followed how the proofer reads it (`crafter-run/sessions.json`, its second answer; #489 holds the citation)". `e3bc95f2` replaced that file with the run at `3319ed90`, and `f0ee4741` wrote that the run "replaced" the kept files without moving the citation. At the target, the second answer holds no "proofer". It says "The bundle ships no changelog template, and the record-layout document `fix-pass.md` cites is missing from it, so I wrote the fragment as plain prose". The quoted answer stands only in `crafter-run/sessions.json` at `3319ed90` ("so I followed how the proofer reads it: list items, each with an opening sentence"). An inspector who opens the coordinate the cell names finds another session's answer. The cell also says nothing of the passing run's answer to Q1's second half, which `gaps.md:17` states.

```markdown
In frame/questions.md Q1's Status cell, replace
  and followed how the proofer reads it (`crafter-run/sessions.json`, its second answer; #489 holds the citation).
with
  and followed how the proofer reads it (the second answer of `crafter-run/sessions.json` at `3319ed90`, which `e3bc95f2` replaced; #489 holds the citation).
and end the cell's last sentence, after "and the chain rested (`crafter-run/run.json`, `crafter-run/ledger.json`)", with
  . In its `crafter-run/sessions.json`, phase 2's session again wrote `changelog.md` as plain prose, since the bundle ships no form for it and `skills/implement/fix-pass.md` cites `docs/layout/the-record-layout.md`, which the bundle does not ship (#489)
```

```iadd
verdict: fixed 90277b67
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/questions.md`
answer: The orchestrator's fold `90277b67` took both of the round's changes to Q1's Status cell: the citation names the second answer of `crafter-run/sessions.json` at `3319ed90`, which `e3bc95f2` replaced, and the cell ends with what the passing run's second answer says of Q1's second half. The evidence's `python3` read, run again: the second answer of `crafter-run/sessions.json` at `1fdd61b6` and at `e1029d18` holds no "proofer" and "record-layout" once, and at `3319ed90` it holds "so I followed how the proofer reads it", as the cell now says.
```

### 4. The real run hands each crafter a `routing.md` whose *Why this way* contradicts its own table

```iadd
severity: should
location: `apps/desktop/test/role-session.test.ts:532-536`
evidence: read `apps/desktop/test/role-session.test.ts:532-536`, `apps/desktop/src/daemon/chain.ts:1097`, `apps/desktop/src/daemon/chain.ts:1111`, `apps/desktop/src/daemon/chain.ts:1112`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/trail/phases/phase-3.md:19`; executed a `python3` read of the second answer of `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/crafter-run/sessions.json` at `1fdd61b6`
```

Why it matters: the caller asked whether this is a defect of this work. It is. The case builds the routing from `routingText` with the answer "Review only" and "Stop at the branch", then replaces three table rows (`role-session.test.ts:532-535`). `routingText` writes *Why this way* from the answer: `The person chose the route "Review only" and "Stop at the branch". The person's own session plans and builds the work.` (`chain.ts:1097`, `:1111`). It also writes "Answered … by the person, in the "New work item" form of Owlery's window." (`chain.ts:1112`). The table then says `Review` `straight to the PR`, `Planning` `framer` and `Implementation` `crafter`. A real crafter reads this file whole. In the run at `3319ed90`, phase 2's session spent part of its answer on it: "`routing.md` contradicts itself … `## Why this way` says "The person's own session plans and builds the work", but the table gives `Planning | framer` and `Implementation | crafter` … The same paragraph quotes "Review only", while the table's Review row reads `straight to the PR`." The script `role:run:crafter` ships with this work, and Q1 measures whether a real session builds from the bundle's rules. Its input should not hand the session a record that contradicts itself. A handover that writes `Implementation` `crafter` (#55) would not write "The person's own session plans and builds the work". Phase 3's decision 2 names the rows and says nothing of the prose (`phase-3.md:19`).

The class is each routing this work writes with `Implementation` `crafter` that a model reads. The fake adapter's routings (`test/chain-run.ts#crafterRouting`) carry the same prose, but no model reads them, so they stay. That list was made by reading the writers this work adds, which is a sample.

```ts
      const routing = routingText(name, BUILT_BRANCH, answered, "yes", { route: "review", destination: "stop", answered })
        .replace("| Review | through the review chain |", "| Review | straight to the PR |")
        .replace("| Planning | the session |", "| Planning | framer |")
        .replace("| Implementation | the session |", "| Implementation | crafter |")
        // `routingText` words *Why this way* and the answer's line for the person's own session on the route "Review only", which the rows above no longer hold.
        .replace(/^Answered .* in the "New work item" form of Owlery's window\.$/mu, `Answered ${answered} by the run of \`role:run:crafter\`.`)
        .replace(/^The person chose the route .*$/mu, "A framer framed the work, and the daemon's chain builds it with a crafter, one phase at a time, with no review round and no inspection after the build. The session that started the chain gave the answer on `Automation`.");
      for (const row of ["| Review | straight to the PR |", "| Inspection | none |", "| Planning | framer |", "| Implementation | crafter |"]) expect(routing, row).toContain(row);
      for (const said of ["The person's own session plans and builds the work.", "Review only", "\"New work item\" form"]) expect(routing, said).not.toContain(said);
```

```iadd
verdict: fixed 8efbe916
location: `apps/desktop/test/role-session.test.ts`
answer: `8efbe916` takes the round's fix in the case of `role:run:crafter`: the routing's "Answered" line and its *Why this way* line are replaced with prose that agrees with the rows, and the case asserts the rows and the absence of the three contradicting phrases. The class, listed by `git grep -n "routingText(" -- apps/desktop/test/role-session.test.ts` (every routing a session of this file reads) at `1fdd61b6`, holds a second instance: the case of `role:run:framer` replaced `Planning` with `framer` and left "The person's own session plans and builds the work", which the real framer reads whole. `8efbe916` rewrites that sentence too, as "A framer frames the work and the person's own session builds it", and asserts the old one absent; the refusal case's routing at `:378` is unchanged by any replacement, so its prose agrees with its rows, and its stand-in model reads nothing. The routings of the other test files that write `Implementation` `crafter` (`git grep -n -F "Implementation | crafter" -- apps/desktop/test`) go to the fake adapter or to no session, so no model reads them, as the round says. The new assertions run only in the two real runs, which spend the person's usage and did not run; a probe, `test_tmp_routing.test.ts` run once under `node scripts/test-in-electron.mjs` and removed, built both routings with the rows replaced alone, and each failed on its first absence assertion ("The person's own session plans and builds the work." and "The person's own session plans"), and with the prose replaced too, each passed; the old crafter routing it printed holds "Review only" and the "New work item" form, which the first failure masked. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts` with no variable set, under the lock and `caffeinate -s -i`: exit 0, 4 skipped. `gaps.md` names the real runs and the typecheck.
```

## Confirmations

```iadd
confirms: round-3#2
```
What holds: scenario 7's cell takes round 3's sentence: the next stage is refused for the commit of the plan and the routing before its session, with the sentence that names the paths, and so is a record of the phase that a stage commits after it (`frame/design.md:172`, read at `1fdd61b6`). The case it describes still refuses before any prompt (`apps/desktop/test/chain.test.ts`, the case of scenario 7, read).

What matched: the merge's resolutions hold both works. `runChain` rests `rested` with `atEnd` at `cleared` and `reviewed` alone, as #393's docstring says ("These two rests, at the end of the route, alone set `Chain.atEnd`"), and `framed` and `unplanned` rest without it (`apps/desktop/src/daemon/daemon.ts:5004`, read). That follows #393's *Judgments of the run* row on its round 1's finding 1, which narrows the restart to a chain at the end of its route (`agentory/threads/1795925893-a-work-items-route-changes-from-the-view/frame/plan.md:74`, read). `test/chain.test.ts` imports both works' names. `test/screenshots.ts#VIEWS` holds `build` after `frame` and `route` after `menu`, 34 views, so 204 shots is 34 views by three themes and two appearances (`c058218a`, read). Both editions of `docs/design.md` list "the view of a work item whose build of a phase failed" and "the route dialog of a work item", and say seventeen work items (read). The fix of `test/decision-record.test.ts:1129` passes `"crafter"` in the place `RouteRows.implementation` takes, and the scenario 2, 3 and 6 case now expects `atEnd: true` at the rest `reviewed`. The other whole-chain comparison this branch adds rests at `unplanned` and rightly holds no `atEnd` (executed: `git diff origin/release/v0.3.0 1fdd61b6 -- test`, searched for `toEqual({ state: "rested"`).

What matched: `cdca549b` takes what #393 handed over (#393's `gaps.md:8`, and its `frame/design.md` *User scenarios* row 14). `ROUTE_CHANGE_SUBJECT` stands in `chain.ts:135`, `daemon.ts` imports it, and `isRecordSubject` reads it (`chain.ts:152`). Every subject Owlery's code writes with `commitPaths` or `commitRecords` was listed from those two writers' callers and from each `"chore: …"` literal under `apps/desktop/src` (executed: `git grep`). Each one that commits a work item's records is read by `isRecordSubject`. The two in `records-migration.ts` and `records-place.ts` commit outside any work item's directory, so the filter's second condition leaves them the crafter's in any case. A crafter that commits `routing.md` under this subject escapes the check. That is plan row 29's named cost, and `ROUTE_SUBJECT`, which also commits `routing.md` alone, already carried it. `commitRouteChange` commits nothing while a stage runs (`daemon.ts:4166`, read), so the route change's commit never falls inside one stage's own commits. The case's shown-red claim (`trail/phases/phase-3.md:75`) follows from reading `stage-records.ts:704`: without the subject, the route change's commit is a commit of the phase that changed `routing.md`.

What matched: `57c5d33f`'s row of "Build the export of the history" in `WORK_ITEMS` and its case, which holds the whole of `STORED` first in `WORK_ITEMS` and would have failed before the row (read). The two shots under `screenshots/` show what `gaps.md:14` says: the framer framed, the crafter's place failed with the build's sentence under the line, and the frame's commit, phase 1's code and phase 1's record among the commits, in both appearances (read: both images opened). The kept run's `run.json` and `ledger.json` say what `gaps.md:17` and Q1 say of the run at `3319ed90`: commit `3319ed90`, two builds of 1.2 and 1.5 minutes, $0.65 and $0.56 on `claude-opus-5-5`, each with the model `opus`, five commits, and the chain rested (executed: a `python3` read of both files).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the repository-wide lint and the suite over the merged tree, outside the files `trail/phases/phase-3.md` lists as run; the suite is `unverified` | `gaps.md:21` | the orchestrator's broad gate, after the rounds settle |
| `OWLERY_BACKGROUND=1 pnpm run screenshots` over the merged tree, where the views `build` and `route` both stand, and the built-app files whose app the merge changed | `gaps.md:18`, `gaps.md:22` | the orchestrator's runs on this machine, with the display on |

## Probes

| Command | Result |
|---|---|
| a `python3` read of each answer of `crafter-run/sessions.json` at `1fdd61b6` and, through `git show 3319ed90:`, of the file before `e3bc95f2` | at `1fdd61b6`, the second answer holds "record-layout" once, beside `fix-pass.md` and "plain prose", holds no "proofer", and flags the routing's contradiction; at `3319ed90` it holds "so I followed how the proofer reads it" |
| `git grep` of each `"chore: …"` literal and each `commitPaths` and `commitRecords` call under `apps/desktop/src` at `1fdd61b6` | the subjects Owlery writes, each read by `isRecordSubject` where it commits a work item's records |
