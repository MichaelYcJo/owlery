# Design: before a work item starts, its line says where its expected spend passes a budget (#1100)

## Grounding

The tree as read at `51794ca90`. The frames of #1098 and #74 were read on 2026-12-16 from their branches, where each stood as its framer's commit and no build.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *State lives in three places* | The ledger (`ledger.jsonl`) and the record of the work items that cleared (`model-outcomes.jsonl`) are the daemon's state in its run folder, and nothing of them is committed. The expectation is read from both and kept nowhere but the daemon's memory, and its rule is added to this section (`## Rule changes`). |
| `docs/architecture.md` *What changes because Owlery is not a plugin*, the row "Asking the person" | Past the batch no decision stops a work item. So the statement holds nothing and asks nothing (`plan.md` *Alternatives considered* row 9). |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own (*Scope* items 1, 2 and 5), and a file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G10). |
| `docs/design.md` *Components and their states*, the row "A line of the inbox" | It states the parts of a line's second row, their order, their face and which of them give way. The statement is a part of that row, so the row changes in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The inbox's shot shows how the second row shares its width, and the scene writes the daemon's run folder before the app starts. The scene's history and the line it changes are stated there in both editions (phase 3). |
| `docs/testing.md` *The runs of a work item* | A phase runs the test files that `node apps/desktop/scripts/tests-reading.mjs <paths>` names for its paths, through `apps/desktop/scripts/test-in-electron.mjs`, runs each file of the layers `process`, `daemon`, `pty` and `app` it adds or changes once more with `OWLERY_TEST_SLOW=1`, and runs `pnpm run typecheck` once before it hands back (`plan.md` *Phases*, *Verified by*). |

**G1. What produces the symptom** (read, and `executed` for the search). Nothing in the tree reads what earlier work items spent to say what a new one will spend. `git grep -n -i -E 'median|forecast|expected spend|expectedSpend' -- apps/desktop/src`, run at `51794ca90`, printed no line. The one reader of earlier work items' costs is `apps/desktop/src/daemon/chain/judgments.ts` (`routeHistory`, with `costsOf`), which writes one line of words per earlier work item into the prompt of the route's judgment, and reads no budget. #1098's frame checks a budget only at a launch, against what the work item has spent so far (its H6), and stops a stage when the budget is reached. So the producer stands in the repository, and it is what the issue asks to change: this work adds the expectation and the line's statement.

**G2. What this work reads of #1098** (read, from #1098's frame on its branch on 2026-12-16). Its H4: the person's budgets in `budgets.json` of the daemon's run folder, a token budget and a dollar budget for each stage of `ROLE_STAGES` and for each work item, null or absent for none. Its H5: the type `Budgets` in `apps/desktop/src/shared/budgets.ts`. Its H6, in `apps/desktop/src/daemon/budget-hold.ts`: a launch's unit is dollars where the account the session runs under, System default's where it runs under none, has `keyed` true at the launch, and tokens otherwise; the spend in dollars sums the turn's `costUsd`, and in tokens the counts of every model, over the entries of the matching billing. Its `frame/questions.md` Q1 leaves open which token counts a token budget adds up. #1098's build had not merged when this frame was drawn, so this work's build waits for its merge (`plan.md` *Overlap with the release*).

**G3. The ledger and the record of cleared work items** (read). `apps/desktop/src/shared/protocol-ledger.ts` gives an entry its work item, its repository's folder, its `stage` (a pair of `ROLE_STAGES`, the broad gate's, or null for a session no role started, which only a daemon before release 0.0.5 wrote), its `chain` and its `usage` (`costUsd`, `converted`, and four token counts for each model, each nullable), or null for no usage. `apps/desktop/src/daemon/ledger.ts` (`Ledger.readRepository`) reads one repository's entries and counts the lines it could not read. `apps/desktop/src/daemon/model-outcomes.ts` (`ModelOutcomes.ofRepository`) reads one repository's lines of the cleared record. A line holds the work item, the cleared commit and the time, and the daemon writes one only for a work item that holds an entry of the `round` stage (`outcomeOf`), so a work item that cleared with no review round has no line. A work item that cleared at several commits has several lines. Work item ids are never given twice (`apps/desktop/src/daemon/repositories.ts`, `nextWorkItemId`).

**G4. What an entry's usage leaves out** (read, `docs/architecture.md` *State lives in three places*). A stage a pane's session runs enters with no usage. A stage the daemon stopped enters with no usage, until #1098's H7 sums what the adapter reported. The broad gate runs no agent and enters no usage. So a work item whose stages ran in panes, or whose stage was cut, holds entries whose spend the ledger does not know, and its sum is too low.

**G5. Which limit the issue means** (read). The issue's *Done when* reads the expected spend "from the ledger (#74)". The ledger is the daemon's cost ledger of G3, and #74's frame leaves the ledger as it stands (#74's G13). #74's limit is a share of a window of an account's usage limit. The ledger holds a stage's tokens and cost and no share of any window, and no run has measured what share one stage takes (#74's G16). #812, which this issue was split from, named "a limit" among the person's own limits: the budgets, which #1098 took, and the ceilings of rounds and fix passes, which are counts and not a spend. So the limits a spend can be expected past are #1098's budgets (*Scope*, out).

**G6. How a line is made** (read). The daemon gives each work item its line's state from the rows of `apps/desktop/src/shared/line-state.ts` (`lineState`) where it makes the lists of `ready` and `inbox` (`apps/desktop/src/daemon/daemon-clients.ts`, `withLineStates`), from the work item `apps/desktop/src/daemon/daemon-work-items.ts` builds. `apps/desktop/src/renderer/list.ts` draws a line's second row as the line's text, the count of the decisions, the setup's words, the badge and the inspection's place, with the words of each from `apps/desktop/src/renderer/view/line.ts`. The line's text is the agent's words, the chain's sentence or the question while the work item works or waits, so it changes through a run.

**G7. When a work item starts** (read, `docs/architecture.md` *Code runs the order, the orchestrator judges*). A hand-over from issues starts the daemon's chain once the creation's records are committed, so its first stage begins at once, and its build begins after the batch. A branch a person drives takes the daemon's chain only for its inspection, by its pane's chain or by "New inspection", so its build may stand before the work item is made. No moment before a stage lasts in every route.

**G8. The account a work item's stage runs under** (read). `apps/desktop/src/shared/protocol-accounts.ts` (`accountFor`) resolves it: the session's own, then the work item's, then its repository's, then the default. `apps/desktop/src/daemon/accounts.ts` keeps `keyed` for each account and `systemKeyed` for System default, null until a turn reported a usage.

**G9. The ledger on the framer's machine** (executed). The probe `<scratch>/test_tmp_ledger.mjs`, `<scratch>` being the framer's scratch folder of this work item, read the Owlery app's run folder on the machine the frame was drawn on, and printed `ledger entries absent outcome lines absent budgets.json false`. No run has written a ledger there, so no number of this frame is set from runs, and no limit outside the repository bounds one. The counts 20 and 3 of the rule of `## Rule changes` are chosen by `plan.md` *Alternatives considered* rows 1 and 3.

**G10. File sizes against `scripts/file-sizes.mjs`** (executed, `wc -l` at `51794ca90`). The guide is 800 lines and the limit 1,000, which `apps/desktop/test/file-sizes.test.ts` holds. `apps/desktop/src/daemon/daemon.ts` 994, `apps/desktop/test/screenshots-views.ts` 859, `apps/desktop/src/daemon/daemon-work-items.ts` 685, `apps/desktop/test/screenshots-app.ts` 661, `apps/desktop/test/screenshots-scene.ts` 511, `apps/desktop/src/daemon/daemon-clients.ts` 386, `apps/desktop/src/shared/protocol-work-item.ts` 331, `apps/desktop/src/renderer/view/line.ts` 293, `apps/desktop/src/renderer/list.ts` 253. #1098 and #74 each add a subject that the root `daemon.ts` builds, so the root can pass its limit once this work builds one more (`plan.md` *Alternatives considered* row 15).

**G11. What starts the screenshot run, and what the scene says of its lines** (read). `agentory/config.json` `Check inputs` `screenshots` selects `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, so phases 1 and 2 touch its input, and phase 3 takes the run once the scene holds a history. The scene writes `accounts.json` with an account whose `keyed` is not stored, and no `systemKeyed` (`apps/desktop/test/screenshots-app.ts`), so the scene's work items are held in tokens. #1098's scene sets the review rounds' token budget at 400,000 and each work item's dollar budget at $20.00 (#1098's *Scope* item 7). `apps/desktop/test/screenshots.test.ts` says of the work item whose broad gate failed that its line's second row gives its whole width to the chain's sentence, and `docs/design.md` *A pull request that changes the window carries its screenshots* says which parts the line of the work item whose setup failed holds.

**G12. Other places that state the parts of a line's second row** (executed: `git grep -n -i "setup's words\|the words of its setup" -- docs apps/desktop/src apps/desktop/test ':!*.ko.md'` at `51794ca90`). It printed `apps/desktop/src/renderer/index.html` (two comments), `apps/desktop/src/renderer/list.ts` (a comment), `apps/desktop/test/decisions-and-questions.test.ts` (a case on a crowded line), `apps/desktop/test/screenshots.test.ts` (G11), and `docs/design.md`'s row "A line of the inbox" and its scene's paragraph on the work item whose setup failed. *Scope* item 7 names each. `docs/` holds no `README.md` index (executed, `ls docs`), so each `file:` of `## Rule changes` is picked from `docs/` directly, each with its `.ko.md` edition.

## Scope

In:

1. **The expectation is a new subject, `apps/desktop/src/daemon/expected-spend.ts`**, with its cases in `apps/desktop/test/expected-spend.test.ts`. From one repository's ledger entries and cleared lines, the budgets (#1098's H4 and H5) and a unit, it gives the statement H1 holds, or none, by S1 to S6, and reads no file.
2. **The daemon's subject that reads the two files and gives each work item its statement is new, `apps/desktop/src/daemon/daemon-expected-spend.ts`**, with its cases in `apps/desktop/test/daemon-expected-spend.test.ts` (layer `daemon`). It reads a repository's entries and cleared lines again only after the ledger or the cleared record changed, holds what *Scope* item 1 gives for each repository, and gives each work item its statement where the daemon makes its lists, in the unit of S6, by S7 to S11. The root `apps/desktop/src/daemon/daemon.ts` builds it.
3. **One measure of an entry's spend.** The measure S5 counts each entry by is the one `apps/desktop/src/daemon/budget-hold.ts` sums for #1098's H6. Where #1098's build exports no measure of one entry there, phase 1 exports it there and #1098's spend reads it, so a change of what a token budget counts (#1098's Q1) changes both.
4. **The work item carries the statement** (H1), in `apps/desktop/src/shared/protocol-work-item.ts`, and the daemon sends it with each work item of `ready` and `inbox`.
5. **The window says it.** The words of the statement are a new subject, `apps/desktop/src/renderer/view/expected-spend.ts`, with its cases in `apps/desktop/test/view-expected-spend.test.ts`. The line's second row draws them in `apps/desktop/src/renderer/list.ts` beside the setup's words, with their style in `apps/desktop/src/renderer/index.html` beside theirs, in the form the row "A line of the inbox" takes in `## Rule changes`.
6. **The screenshot scene holds a history of cleared work items**, which `apps/desktop/test/screenshots-app.ts` writes into the daemon's run folder before the app starts, so the inbox's shot shows the statement (S12).
7. **The other places that state a line's second row** (G12). The comments of `apps/desktop/src/renderer/index.html` and `apps/desktop/src/renderer/list.ts` that list the second row's parts name the new part (phase 2). `apps/desktop/test/decisions-and-questions.test.ts`'s case on a crowded line holds as it stands, since its line carries no statement. Each sentence of `apps/desktop/test/screenshots.test.ts` and of `docs/design.md` *A pull request that changes the window carries its screenshots* that says what a line of the scene's inbox shows is read against phase 3's shots, and phase 3 corrects each one the statement makes false.
8. **The rules** of `## Rule changes`, each written into `docs/` by the phase that `plan.md` *Phases* names.

Out, with why:

- **An account's usage limit** (#74): the ledger holds no share of a window, and no run measured what share a stage takes (G5). *What the daemon could do beyond the issue* names what would let a later work item expect it.
- **The ceilings of review rounds and fix passes** (#812): they count rounds, not a spend, and #812 is not in this release.
- **A hold, or a question to the person, before a work item whose expectation passes a budget starts**: the issue asks that the inbox say it, and past the batch no decision stops a work item (`plan.md` *Alternatives considered* row 9).
- **The statement in the preview, the work item's view, the hand-over's form and the Settings dialog**: the issue names the inbox, and *What the daemon could do beyond the issue* names each.
- **An expectation read from another repository's work items**: `plan.md` *Alternatives considered* row 3.
- **A pane's own spend**: the ledger reads no cost of a pane (G4), so a work item whose stages ran in panes counts toward no expectation, by S5.

## User scenarios & acceptance *(mandatory)*

A work item of a repository **counts** toward the repository's expectation where the cleared record holds a line of it, it holds at least one entry of an agent's stage, and each such entry holds a usage; in dollars, only where each such usage also holds the turn's `costUsd`. The broad gate's entries add nothing and are no agent's stage. Of the work items that count, the expectation reads the newest 20, each taken once and placed by its newest line in the cleared record.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Said before the start | Given a repository whose counted work items are 3 or more, a budget of each work item in the unit of S6, and the median of the counted work items' sums above it. When a person makes a work item there, before any stage of it begins. Then its line in the inbox carries "Likely over budget" in its second row, and to a pointer and a screen reader it says that each work item's budget is likely passed, the expected spend and the budget in that unit, and how many work items the expectation was read from. | `apps/desktop/test/expected-spend.test.ts`; `apps/desktop/test/daemon-expected-spend.test.ts`; phase 2's app-layer case |
| S2 A stage's budget | Given a stage's budget in the unit of S6, and the median of what the counted work items' sessions of that stage each spent above it, over 3 sessions or more. Then the line carries the same words, and its full words name that stage by its word in the Settings dialog, with the expected spend of one session and the budget. Where several budgets are passed, the full words name each, in H1's order. | `expected-spend.test.ts`; `apps/desktop/test/view-expected-spend.test.ts` |
| S3 Nothing passed | Given no budget set, a budget only in the other unit, or every expectation at or under its budget. Then the line carries no such words, and the work item carries no statement (H1). | `expected-spend.test.ts`; `daemon-expected-spend.test.ts` |
| S4 Too little history | Given fewer than 3 counted work items in the repository, no expectation of the work item stands, and none of a stage. Given 3 counted work items or more and fewer than 3 sessions of a stage among them, no expectation of that stage stands. Nothing is said of an expectation that does not stand. | `expected-spend.test.ts` |
| S5 What counts | A work item whose entry of an agent's stage holds no usage, as a pane's stage or a stopped stage of an earlier build does, does not count. A work item that cleared at several commits counts once. A cleared line of another repository, and a line whose work item holds no entry, count nothing. Each entry counts in the unit by #1098's H6 measure whatever its `converted`: in dollars its turn's cost, and in tokens the counts a token budget adds up. A token count that is null adds nothing. | `expected-spend.test.ts` |
| S6 The unit | Given the account a work item's next stage would run under (G8) with `keyed` true, the expectation and the budgets are in dollars. Given it false or null, they are in tokens, as #1098's H6 holds a launch. A work item set to another account takes that account's unit at the next list. | `expected-spend.test.ts`; `daemon-expected-spend.test.ts` |
| S7 How long it is said | The statement stands from the work item's making while its expectation passes a budget, through its run and its waits, its lapsed inspection among them. A work item whose line is `finished` or `cleared`, and an archived one, carries none. | `daemon-expected-spend.test.ts` |
| S8 It follows what changes | After a line is added to the ledger or to the cleared record, after the budgets change, and after the account a work item runs under or its billing changes, the next lists the daemon sends carry the statement as those now give it. A change of the budgets sends the lists. A list the daemon makes reads neither file where neither changed. When the person raises the budget above the expectation in Settings, the line's words go. | `daemon-expected-spend.test.ts`; phase 2's app-layer case |
| S9 It holds nothing | A work item whose line carries the statement starts and runs as one that carries none. A budget still stops a stage only when it is reached (#1098). | `daemon-expected-spend.test.ts` |
| S10 Files and builds of another time | An absent `ledger.jsonl` or `model-outcomes.jsonl` gives no expectation. A line either reader cannot read is skipped as that reader skips it, and an entry written before entries named their account or model reads as the ledger reads it. A daemon of an earlier build sends no statement, and a window of this build then draws no words. A window of an earlier build reads a work item that carries H1 as before and draws nothing of it. | `expected-spend.test.ts`; `daemon-expected-spend.test.ts`; `apps/desktop/test/view-line.test.ts` |
| S11 Several work items at once | Two work items of one repository are judged on the same expectation, each in the unit of its own account. A ledger line appended while the daemon reads the file is read after the file's next change, and a part of a line reads as a line that does not read (S10). | `daemon-expected-spend.test.ts` |
| S12 Screenshots | The inbox's shot shows, in each theme, the line of the work item whose setup failed with the agent's words, the count of the decisions, "Setup failed", "Likely over budget", the badge and the inspection's place on one line, from a history in which the review rounds' sessions spent more tokens than the review rounds' budget of the scene. | phase 3's screenshot run |
| S13 The rule stands in the documents | The rule of `## Rule changes` stands in `docs/architecture.md` *State lives in three places*, and the rows stand in `docs/design.md`, each in both editions. | `apps/desktop/test/citations.test.ts`; `node scripts/documents-check.mjs` |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WorkItem` in `apps/desktop/src/shared/protocol-work-item.ts` gains `expected?: ExpectedPast \| null`, where `ExpectedPast = { unit: "tokens" \| "usd"; from: number; past: { limit: "work-item" \| StageName; expected: number; budget: number }[] }`. `unit` is the unit of S6. `from` is how many counted work items the expectation was read from. `past` holds one item for each budget the expectation passes, at least one, the work item's first and then the stages in the order of `ROLE_STAGES`. `expected` is the median of S1 for `work-item` and of S2 for a stage, unrounded, and `budget` the budget of #1098's H4 in the unit. `StageName` is a stage's name of `ROLE_STAGES`, as #1098's H4 keys a stage. The daemon sets the field only where something is passed, and leaves it absent or null otherwise. | phase 2's window; a client of another build |

## What the daemon could do beyond the issue

- **Ask in the batch.** The batch is the one moment the person is asked, before a hand-over's first build. Where a work item's expectation passes its budget, the batch could carry a question with "Go on" as its default, so a person with few tokens chooses before the build spends. That changes the batch's rule, so it is a follow-up issue.
- **Say it before the hand-over.** The "Open a release" dialog and the form "New work item" from issues could show, for the picked issues, each one's expectation against each work item's budget, and their sum. That is the moment before any work item exists, and a follow-up issue.
- **Show what a stage takes beside its budget.** Phase 1 computes each stage's median session in each unit. The Settings dialog could show it beside each budget field, as #1098's frame names under its own *What the daemon could do beyond the issue*. It is cheap once this work merges, and it changes #1098's dialog, so it is for the orchestrator to weigh.
- **Expect from the plan.** Once a work item is framed, its plan's count of phases is known, so its builds' expectation could be that count times a build's median session, in place of a whole work item's median. A follow-up issue.
- **Expect a share of the usage limit.** #74's frame names keeping the values an account hands over before and after each stage. With them the daemon could expect what share of a window a work item takes and say where it passes #74's threshold. A follow-up issue, after that one.

## Rule changes

- add
  file: docs/architecture.md
  section: State lives in three places
  to: **Before a work item starts, and until its line finishes, its line in the inbox says where the spend the daemon expects of it passes a budget the person set.** The daemon reads the expectation from the ledger and from `model-outcomes.jsonl`, for each repository. It counts a work item of the repository that cleared only where it holds an entry of an agent's stage and each such entry holds a usage, since an entry with no usage, as a pane's stage has, would make its sum too low, and it reads the newest 20 of those, each once, placed by its newest line in `model-outcomes.jsonl`. A work item's expected spend is the median of what those work items spent in all, and a stage's is the median of what each of their sessions of that stage spent, and neither stands where fewer than 3 work items, or 3 sessions of the stage, are counted. The unit is the one a budget would hold the work item's next stage in: dollars where the account it would run under was last billed for each token, and tokens otherwise. Each entry counts in that unit whatever its own billing, as the cost its agent reported or the tokens a token budget counts, because a cost converted at API prices is what the stage would cost under an API key, and the tokens are the same under either login. Where the work item's expectation passes the budget of each work item, or a stage's passes that stage's budget, the line says so, and names each budget, the expected spend, the budget and how many work items the expectation was read from. The statement holds nothing: the work item starts and runs as one that carries none, and a budget stops a stage only when it is reached. A work item whose line has finished or cleared, and an archived one, carries none. The daemon reads the two files again only after one of them changed, so making a list reads no file, and a change of the budgets sends the lists again. The expectation covers no usage limit of an account: the ledger holds what a stage spent and no share of a limit's window, and no run has measured what share a stage takes.
    check: apps/desktop/test/expected-spend.test.ts apps/desktop/test/daemon-expected-spend.test.ts
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **작업이 시작되기 전부터 그 줄이 끝날 때까지, 작업함의 줄은 데몬이 그 작업에 예상하는 지출이 사람이 정한 예산을 넘는 곳을 말합니다.** 데몬은 저장소마다 장부와 `model-outcomes.jsonl`에서 예상을 읽습니다. 그 저장소에서 검수를 통과한 작업 가운데, 에이전트 단계의 항목을 하나 이상 가지고 그 항목마다 사용량이 있는 작업만 셉니다. 칸의 단계처럼 사용량이 없는 항목은 그 작업의 합을 너무 작게 만들기 때문입니다. 세는 작업 가운데 `model-outcomes.jsonl`의 가장 최근 줄로 놓아 가장 최근의 20개를, 작업마다 한 번씩 읽습니다. 작업의 예상 지출은 그 작업들이 모두 합쳐 쓴 것의 중앙값이고, 단계의 예상 지출은 그 작업들의 그 단계 세션이 하나하나 쓴 것의 중앙값입니다. 세는 작업이 3개보다 적거나 그 단계의 세션이 3개보다 적으면 어느 쪽도 서지 않습니다. 단위는 예산이 그 작업의 다음 단계를 묶을 단위입니다. 그 단계가 돌 계정이 마지막에 토큰마다 청구되었으면 달러이고, 아니면 토큰입니다. 각 항목은 자기 청구 방식과 상관없이 그 단위로, 에이전트가 알린 비용이나 토큰 예산이 세는 토큰으로 셉니다. API 가격으로 환산한 비용은 그 단계가 API 키로 들었을 비용이고, 토큰은 어느 로그인에서나 같기 때문입니다. 작업의 예상이 작업마다의 예산을 넘거나 단계의 예상이 그 단계의 예산을 넘으면 줄이 그렇게 말하고, 넘는 예산마다 예상 지출, 예산, 예상을 읽어 낸 작업의 수를 말합니다. 이 말은 아무것도 붙잡지 않습니다. 작업은 이 말이 없는 작업처럼 시작하고 돌며, 예산은 이르렀을 때에만 단계를 멈춥니다. 줄이 끝났거나(finished) 검수를 통과한(cleared) 작업과 보관한 작업에는 이 말이 없습니다. 데몬은 두 파일 가운데 하나가 바뀐 뒤에만 두 파일을 다시 읽으므로, 목록을 만들 때에는 파일을 읽지 않습니다. 예산이 바뀌면 목록을 다시 보냅니다. 이 예상은 계정의 사용 한도를 다루지 않습니다. 장부에는 단계가 쓴 것이 있고 한도의 창을 얼마나 썼는지는 없으며, 단계 하나가 창을 얼마나 쓰는지 잰 실행도 없기 때문입니다.
    check: apps/desktop/test/expected-spend.test.ts apps/desktop/test/daemon-expected-spend.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: Its second row holds, in this order, the line's text, the count of the decisions made without asking, the setup's words, the badge of the commits since the person last looked and the inspection's place, and a part with no words takes no room.
  to: Its second row holds, in this order, the line's text, the count of the decisions made without asking, the setup's words, the words of a spend expected past a budget, the badge of the commits since the person last looked and the inspection's place, and a part with no words takes no room. Where the daemon expects the work item to spend past a budget the person set, those words read "Likely over budget" in `--ink-muted`, and to a pointer and a screen reader they say each budget the expected spend passes, as "Each work item" or as the stage's word in the Settings dialog, with the expected spend and the budget in dollars or in tokens, and how many cleared work items the expectation was read from.
- change
  file: docs/design.md
  section: Components and their states
  from: The count of the decisions, the setup's words and the badge are set in the line's own face, `--font-ui`, at `--size-caption`, and not in `--font-fact`, so each takes the same width in every theme.
  to: The count of the decisions, the setup's words, the words of a spend expected past a budget and the badge are set in the line's own face, `--font-ui`, at `--size-caption`, and not in `--font-fact`, so each takes the same width in every theme.
- change
  file: docs/design.md
  section: Components and their states
  from: The setup's words, the badge and the inspection's place never give way, and the line ends in the inspection's place.
  to: The setup's words, the words of a spend expected past a budget, the badge and the inspection's place never give way, and the line ends in the inspection's place.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 두 번째 행에는 줄의 글, 묻지 않고 내린 결정의 수, 작업 트리 준비(Setup)의 문구, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지, 검수의 자리가 이 순서로 놓이고, 문구가 없는 부분은 자리를 차지하지 않습니다.
  to: 두 번째 행에는 줄의 글, 묻지 않고 내린 결정의 수, 작업 트리 준비(Setup)의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지, 검수의 자리가 이 순서로 놓이고, 문구가 없는 부분은 자리를 차지하지 않습니다. 데몬이 작업의 지출이 사람이 정한 예산을 넘을 것으로 예상하면, 그 문구는 `--ink-muted`로 "Likely over budget"이라고 쓰고, 포인터와 화면 낭독기에는 예상 지출이 넘는 예산마다 그 이름("Each work item", 또는 Settings 대화 상자의 단계 낱말), 예상 지출과 예산을 달러나 토큰으로, 그리고 예상을 읽어 낸 통과한 작업의 수를 말합니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 결정의 수, 작업 트리 준비의 문구, 배지는 줄의 글꼴인 `--font-ui`로 `--size-caption` 크기에 쓰고 `--font-fact`로 쓰지 않으므로, 어느 테마에서나 같은 폭을 차지합니다.
  to: 결정의 수, 작업 트리 준비의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 배지는 줄의 글꼴인 `--font-ui`로 `--size-caption` 크기에 쓰고 `--font-fact`로 쓰지 않으므로, 어느 테마에서나 같은 폭을 차지합니다.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 작업 트리 준비의 문구, 배지, 검수의 자리는 물러나지 않고, 줄은 검수의 자리로 끝납니다.
  to: 작업 트리 준비의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 배지, 검수의 자리는 물러나지 않고, 줄은 검수의 자리로 끝납니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: with the agent's words, the count of the decisions, "Setup failed", the badge and the inspection's place on one line.
  to: with the agent's words, the count of the decisions, "Setup failed", "Likely over budget", the badge and the inspection's place on one line.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 한 줄에 에이전트의 말, 결정의 수, "Setup failed", 배지, 검수의 자리가 함께 섭니다.
  to: 한 줄에 에이전트의 말, 결정의 수, "Setup failed", "Likely over budget", 배지, 검수의 자리가 함께 섭니다.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The screenshot run's scene holds a history of cleared work items, so a line says its spend is likely over budget.** The run writes `ledger.jsonl` and `model-outcomes.jsonl` into the daemon's run folder before the app starts, beside the budgets the scene sets: three cleared work items of the repository of the work item whose setup failed, each of whose review rounds' sessions spent more tokens than the review rounds' budget. The scene's accounts are held in tokens, so each line of that repository that has not finished or cleared says "Likely over budget", the line of the work item whose setup failed among them.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **스크린샷 실행의 장면은 검수를 통과한 작업의 기록을 가지고 있어서, 한 줄이 지출이 예산을 넘을 것 같다고 말합니다.** 실행은 앱을 띄우기 전에, 장면이 정하는 예산 옆으로 데몬의 실행 폴더에 `ledger.jsonl`과 `model-outcomes.jsonl`을 씁니다. 셋업이 실패한 작업의 저장소에서 검수를 통과한 작업 셋이 있고, 그 작업마다 리뷰 회차의 세션이 리뷰 회차의 예산보다 많은 토큰을 썼습니다. 장면의 계정은 토큰으로 묶이므로, 그 저장소의 줄 가운데 끝나지도 검수를 통과하지도 않은 줄은 모두 "Likely over budget"이라고 말하고, 셋업이 실패한 작업의 줄도 그 가운데 하나입니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

- nothing
  why: The work adds the expectation and its words, and takes nothing out of the tree. `apps/desktop/src/daemon/chain/judgments.ts` (`routeHistory`) keeps writing earlier work items' costs into the route's judgment, which reads no budget (`plan.md` *Alternatives considered* row 13).

Framed 2026-12-16 by framer, before the build.
