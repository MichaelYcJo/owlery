# Review round 2: 1796540322-built-app-cases-keep-failing-on-the-hosted-runner

```iadd
target: 7c3869799, fixes da24e4d21..7c3869799
```

This is the verifying round for round 1's fix pass. It read every hunk of `da24e4d21..7c3869799`: the fix commits `7f6cc6e05` to `d6bdb0f5f`, the record of the closes `fb00def4a`, and the orchestrator's fold `7c3869799`. The range holds no merge of the base. The round read the work item's records whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the three phase records and `trail/rounds/round-1.md`.

Carried from round 1 as coordinates, not as verdicts: the list of the 27 helpers the built-app files import (round 1's scratch `helpers.txt`), and the places round 1 named for the raw sends and the fixed sleeps. Re-derived at this target: the list of the 42 files whose first line is `// layer: app`, both searches of finding 1, and every verdict below.

The fix pass's account was read as a claim. It claimed the race case is red against the old sign at `hand-git-view.test.ts:451`; this round's probe showed the same red. It claimed the chain client's methods and `standing` take the bound their caller names; `chain-run.ts:83-106` and `chain-run.ts:356` do. It claimed the page's request ids cannot match an earlier act's; `src/renderer/shared.ts:73` and `:108` give each request of a page a new number, and the noting starts again with each page.

## Findings

### 1. The rule on reading git says the window shows the daemon's answer, and a case of this work reads git with no such answer

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/design.md:131`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/design.md:136`
evidence: executed `git grep -n -F "window shows the daemon" 7c386979 -- .` and `git grep -n -F "창이 데몬의 답을 보인" 7c386979 -- .`; read `apps/desktop/test/decisions-and-questions.test.ts:300-302`, `apps/desktop/test/answered-acts.ts:16-24`, `apps/desktop/test/answered-acts.ts:68-81`
```

Why it matters: the settle writes these two operations into `docs/testing.md` *Waits* and `docs/testing.ko.md` *기다림*. Their bold sentence says a case "reads git once, after the window shows the daemon's answer". The target contradicts that sentence in two ways, and a reader who acts on it does the wrong thing.

- For a stage or an unstage, the window shows nothing the case can wait on. The fix pass found that the staging control's mark can go before the answer, so `answered-acts.ts:68-81` reads the daemon's reply on the page's socket instead. A person writing a new case from the bold sentence would wait for something the window draws. That is the defect the fix pass removed.
- For a person's word in the records, the daemon answers before its git act lands. `decisions-and-questions.test.ts:300-302` says the commit comes after the daemon's `done`, and the window draws no sign of the commit. So the case polls git for up to `STATE_MS`, and it cannot read git once after an answer. A later proofer who reads a change to that file against the settled rule would open a finding that asks for a sign that does not exist.

The search above printed these two lines alone in this work item. The other hits are records of #65 and say something else. A search on the fact's words is a sample, since a sentence that states the fact in other words escapes it. The last sentence of each operation already names the reply on the page's socket, so the paste-ready fix rewrites the bold sentence alone.

```text
- add
  file: docs/testing.md
  section: Waits
  to: **A wait for a state in a built-app file, or in a helper it imports, takes the harness's one bound for a state, and a case that pressed an act the daemon carries out in git reads git once, after the daemon's answer to that act has reached the page; where the daemon answers before its act lands in git, the case waits for git itself under that bound.** <the rest of the operation as it stands>
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **빌드한 앱 파일이나 그것이 import하는 도우미에서 상태를 기다릴 때는 하네스가 상태에 주는 한 가지 한도를 쓰고, 데몬이 git으로 하는 일을 누른 테스트는 그 일에 대한 데몬의 답이 페이지에 닿은 뒤에 git을 한 번 읽습니다. 데몬이 git에 그 일이 남기 전에 답한다면, 테스트는 같은 한도 안에서 git 자체를 기다립니다.** <the rest of the operation as it stands>
```

The fix pass copies the rest of each `to:` from `frame/design.md:131` and `:136` unchanged. The text in angle brackets above marks that copy and is not part of the rule.

### 2. The new `chain-run.test.ts` sleeps a fixed 10 s for a state it could read

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-run.test.ts:26-29`, `apps/desktop/test/chain-run.test.ts:42-54`, `apps/desktop/test/chain-run.test.ts:78-81`
evidence: read `docs/testing.md:71`, `apps/desktop/test/chain-run.test.ts:42-81`, `apps/desktop/test/chain-run.ts:300-358`; executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/chain-run.test.ts --reporter=verbose` and the probe `test_tmp_standing.test.ts` (*Probes*)
regression: round-1#1
```

Why it matters: the unit is `boundOf` of `apps/desktop/test/chain-run.test.ts`, which fix commits `3672195c9` and `cff26288f` added. The frame asks for one bound on each wait for a state (*Scope* item 4, row A5), and `docs/testing.md` *Waits* governs every case. The fix pass held the chain client's bound with a case that holds `Date` and then sleeps on the real clock, and the defect came from that sleep.

`docs/testing.md:71` says a case waits on a state it can read. It also says a fixed wait is right only for a fact about time, and its comment opens with "A wait that measures time on purpose". `boundOf` sleeps `settle` before it moves the clock (`chain-run.test.ts:52`). Its comment says the sleep lets the wait under test read its clock, which is a state. The third case passes `BUILT_MS`, 10 s, so that `standing` can build its world, start its daemon and reach its wait for `ready` (`chain-run.test.ts:29`, `:80`). The probe timed `standing` at 213, 196 and 210 ms. So the case spends about 10 s of each run of the `process` layer asleep, and the file took 14.3 s, 10.4 s of it in that case. Where `standing` takes longer than 10 s, the wait reads its clock after the case has moved it. The wait then never reaches its end, and the case fails at its limit of 40 s with no message about the bound. The sleep of `SEEN_MS` after the clock moves (`chain-run.test.ts:54`) is a fact about time, that the wait does not end in that span. Its comment does not open with the words the rule asks for.

The fix tests the bound `standing` passes with a short bound on the real clock, so nothing is held and nothing sleeps:

```ts
// apps/desktop/test/chain-run.test.ts, in place of the third case and of `BUILT_MS`
it("waits the bound the case names for the `ready` of the daemon `standing` starts", async () => {
  // The daemon takes another token than the client gives, so it never says `ready` to it, and the wait ends at the bound the case names, far inside the 20 s where it names none.
  const from = performance.now();
  await expect(standing(cleanups, ["Waiting work"], { token: "o".repeat(64), readyMs: 500 })).rejects.toThrow("timed out");
  expect(performance.now() - from).toBeLessThan(DEFAULT_MS / 2);
});
```

`boundOf` then needs no `settle` parameter. Its first sleep still waits for `startChain`'s own `await` before the clock is read. That `await` resolves within a turn of the event loop, since the daemon in the case is a stub (`chain-run.test.ts:38`), so `await new Promise((resolve) => setImmediate(resolve))` waits for it as a state. The sleep after the clock moves keeps its `SEEN_MS`, and its comment opens with "A wait that measures time on purpose". The round did not run the snippet. The fix pass shows the new case red with `readyMs` dropped, as it showed the old one.

### 3. Two cases the replaced sign handled are kept in `answered` and held by no case

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/answered-acts.ts:40-59`, `apps/desktop/test/answered-acts.ts:80`, `apps/desktop/test/hand-git-view.test.ts:234`
evidence: read `apps/desktop/test/answered-acts.ts:41-81`, `apps/desktop/test/hand-git-view.test.ts:227-241`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/trail/rounds/round-1.md` the close of finding 1; executed `grep -n "answered(app" apps/desktop/test/*.ts`
regression: round-1#1
```

Why it matters: the unit is `answered` of `apps/desktop/test/answered-acts.ts`, which fix commit `fea43c85b` rewrote. *Scope* item 5 and the `left to the build` row of `frame/plan.md` *Alternatives considered* leave the sign of a stage's answer to the build. The fix pass replaced the sign with the page's socket, and its close says what the replaced code handled. It kept two of those cases, and it said itself that no call of `answered` meets the first.

- A refusal. The daemon answers a refused act with an `error` that carries the request's id, and the listener at `answered-acts.ts:53` counts it as the answer. No case presses through `answered` and is refused. The case at `hand-git-view.test.ts:234` is refused, but it presses with `click` and waits for the bar's sentence. A later edit that counts only `indexChanged` passes every case. A case that is refused would then wait 30 s and fail on "the daemon's answer to the stage the case pressed", a message that hides the refusal.
- Several acts from one press, which `sent.every` at `answered-acts.ts:80` waits for. Every call of `answered` the search printed presses one control, so a mutant that reads only the first or the last act sent passes every case.

The fix for the first case puts the refused press through the wait, so that its refusal is the answer the wait reads:

```ts
// apps/desktop/test/hand-git-view.test.ts, in place of line 234
await answered(app, "stage", () => click(`#changes [data-path="two.txt"] .cm-line.diff-hunk[data-hunk="8,5,8,5"] button`));
```

The wait for the bar's sentence on the next line stays. For the second case, the fix pass either adds a case whose press sends two acts and waits for both answers, or drops the `every` and states in `answered`'s comment that a press sends one act. The round did not run the snippet.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: no wait for a state in the built-app files or their helpers is shorter than 30 s by the two spellings of finding 1. Both of the finding's searches were run again at this target over the 42 built-app files and the 27 helpers. The count search printed only `decisions-and-questions.test.ts:261` and `:266` and `pane-session.test.ts:120`, which count presses or moves. The client search printed `daemon-restart.test.ts:434`, `:461`, `:483`, `:492`, `:507` and `:515`, each passing `STATE_MS`, and `role-session.test.ts`, which `gaps.md` *Not done* names. It also printed `chain-run.ts:101`, `:356` and `:471-478`. Line 356 is `standing`'s wait under `readyMs`, and `daemon-restart.test.ts:431` and `:475`, its only callers in a built-app file, pass `STATE_MS`. `stageWorld`, at lines 471 to 478, is used by files of the layer `pty` alone (executed: `grep -ln stageWorld`). `decisions-and-questions.test.ts:178` and `:302` wait under a deadline of `STATE_MS`. `chain-run.test.ts` passed 3 of 3 at this target. Executed.

```iadd
confirms: round-1#1
```
What holds: the replaced sign of a stage's or an unstage's answer, which round 1's *Not judged* row asked about, now waits for the daemon's reply to the act this press sent and not to an earlier one. The page notes each `changeIndex` it sends, and the wait reads only the acts sent after its own count (`answered-acts.ts:77-80`). Each request of a page gets a new id from a counter that starts at 1 with the page (`src/renderer/shared.ts:73`, `:108`). A page has one socket and loads again when it closes (`src/renderer/renderer.ts:728-739`), and the notes start again with the page. The daemon sends its answer on the asking socket alone (`src/daemon/daemon-hand-git.ts:108-113`), and none of its broadcasts carries a `requestId` (executed: the search for `broadcast(` in `src/daemon`). A case's own replacement of the socket's `send`, as `hand-git-view.test.ts:210` makes after the notes are in place, wraps the noting send and keeps it. Read.

What holds: the race case can fail. The round's probe ran `hand-git-view.test.ts` with `answered` given the old sign, no staging control holding `aria-disabled="true"`. Every case of the file passed except the race case, which was red at its own line, `hand-git-view.test.ts:451`, with `expected [ 'M\tlater.txt' ] to include 'A\twaits.txt'`, 1.3 s into the case. The stage had not landed when the old sign passed. Executed.

```iadd
confirms: round-1#2
```
What holds: the gutter case of `line-comments-view.test.ts:500-505` presses the words of the first comment through `app.click`, after `drawn` and a scroll into view. Its fact, a press of no control that leaves the keyboard on the page's body, goes through the waited press. The renderer gives `.line-comment-text` no handler and no tab stop (`src/renderer/line-comments.ts:183`, `src/renderer/index.html:593`). Read.

```iadd
confirms: round-1#3
```
What holds: each budget operation of `frame/design.md:148-159` gives the slowed run of the whole layer a row of its own, 420 s, in English and in Korean, and every row keeps the table's two cells. `scripts/gate-slowed.mjs:85-97` measures from just before the run to its end and prints the seconds on the line that ends the run, passed or failed. `gate-slowed.test.ts` pins both lines with a stand-in that sleeps 1 s. The seconds include any wait for the launcher's turn. `docs/testing.md` *How a run is measured* has a measuring run taken alone on the machine, so a figure read against the target holds no such wait. Read.

What matched: the fold of `7c3869799` rewrote G6, *Scope* item 5, row A6, the last sentence of both *Waits* operations and the *Grounding* row of the budget, as `frame/plan.md` *Judgments of the run* says. The bold sentence of the *Waits* operations is finding 1. `changelog.md` and `gaps.md` match the target, and the range takes no row out of `gaps.md` `## Not verified`. Read.

What matched: `work-item-menu.test.ts:75` waits on the page's own clock, and its comment opens with "A wait that measures time on purpose". The race case's sleep of 1 s at `hand-git-view.test.ts:448` carries the same comment, and its fact is a span in which a wrong sign would have passed. Read.

Two gaps of the cases' fit, for which the round opens no finding. The race case presses the stage and "Refresh" through a DOM `click()` inside one evaluate (`hand-git-view.test.ts:443`), which *Scope* out names as review's to read: the case needs both in one turn of the page, so the evaluate is its fact. `gate-slowed.test.ts:149` and `:160` assert that the slowed run took under 10 s for a stand-in that sleeps 1 s, a bound on time with a wide margin.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so the round owes no one-subject line. Executed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Every built-app file run slowed under this work's change of the harness (A12), the broad gate over the tree, and the slowed run of the whole layer against its target of 420 s | `trail/gate.md`, `gaps.md` `## Not verified` | the orchestrator, at its broad gate |
| Each built-app case on the hosted runner at the head the inspection reads (A13, Q2) | the draft pull request's `app` job | the orchestrator |
| `hand-git-view.test.ts` as it stands at this target, run whole. The round ran only its mutant copy, whose cases other than the race case passed. | `apps/desktop/test/hand-git-view.test.ts` | the orchestrator, at its broad gate and its slowed run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/chain-run.test.ts --reporter=verbose` in `apps/desktop` of a clone at the target | 3 of 3 passed in 14.3 s, the third case in 10.4 s; load 4.83 before, 5.21 after |
| `test_tmp_standing.test.ts`, layer `process`, which timed `standing(cleanups, ["Waiting work"])` to its `ready` three times, run once by the same command | 213, 196 and 210 ms |
| `test_tmp_race.test.ts`, a copy of `hand-git-view.test.ts` importing a copy of `answered-acts.ts` whose stage and unstage wait for no staging control holding `aria-disabled="true"`, run once by the same command in the launcher's turn | 11 cases passed; the race case failed at line 451 with `expected [ 'M\tlater.txt' ] to include 'A\twaits.txt'`; the run first waited for another clone's run that held the turn |
| finding 1's count search and client search of round 1 over the 42 built-app files and the 27 helpers | the lines the confirmation of round-1#1 names |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | no file grew past the guide, exit 0 |
