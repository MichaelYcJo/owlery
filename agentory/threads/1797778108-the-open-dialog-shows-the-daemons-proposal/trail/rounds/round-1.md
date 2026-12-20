# Review round 1: 1797778108-the-open-dialog-shows-the-daemons-proposal

```aicd
target: 1e94265aa against origin/release/next
```

The round read `origin/release/next...1e94265aa`, whose merge base is the tip of `origin/release/next` (`981dbb11e`), so that range is the whole branch. It also read the resolution of the merge `1e94265aa` with `git show 1e94265aa`, as `skills/code-review/merge-round.md` asks. The round carried these facts from the build's records and did not establish them again: the mutation runs of `trail/phases/phase-1.md`, `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, which break each seam the daemon's side and the dialog's sends touch, and the run of A16 that the closed row of `gaps.md` holds. Each was read as a claim against the code it names, and none was run again.

One stray edit stands outside the findings. `apps/desktop/test/screenshots.test.ts:263` holds two import statements on one line, `import { MILESTONES_ENDPOINT } from "../src/daemon/milestones";import { commentsArgs } from "../src/daemon/pull-request-comments";`, which commit `a8233fc55` joined. It changes no behaviour and no check refuses it. The fix pass may put the second import back on its own line where it touches that file.

## Findings

### 1. `docs/design.md` still says the screenshot run's resumed chain never starts its first stage, though the views of a release's proposal now start it and fail it

```aicd
severity: should
kind: frame gap
location: `docs/design.md:587`, `docs/design.md:685`, `docs/design.ko.md:587`, `docs/design.ko.md:685`, `apps/desktop/test/screenshots-scene.ts:198`, `apps/desktop/test/screenshots-release.ts:57-74`, `apps/desktop/test/screenshots.ts:11-24`
evidence: executed `git grep -n -F "never starts" -- docs/design.md apps/desktop/test/screenshots-scene.ts` and `git grep -n -F "기계를 기다리기만 하고 시작하지 않습니다" -- docs/design.ko.md` at `1e94265aa`; read `apps/desktop/test/screenshots-release.ts:57-74`, `apps/desktop/test/screenshots.ts:11-24`, `apps/desktop/test/screenshots.test.ts:99-105`, `trail/phases/phase-3.md` *What this phase found*
```

Why it matters: `docs/design.md` is a policy document, and a person or an agent who changes the screenshot run reads it for what the run does. The paragraph that opens **`pnpm run screenshots`, run in `apps/desktop`, makes the screenshots.** (`docs/design.md:587`) says "No agent runs" and "The run starts no chain itself, and no stage of a chain starts: its chains stand recorded, but for the one the daemon resumes once the run answers its question, which runs while its first stage waits for the machine and never starts." The Korean edition says the same at `docs/design.ko.md:587` ("에이전트는 실행하지 않습니다." and "그 첫 단계는 기계를 기다리기만 하고 시작하지 않습니다."). At the target that no longer holds. Each view of a release's proposal first calls `roomForAProposal` (`apps/desktop/test/screenshots-release.ts:57-74`). Where a session waits or no place is free under the cap on agents, it raises the cap, so the resumed chain's first stage starts and the stand-in for the CLI fails it. The proposal's own session is a session of the orchestrator agent, run by the stand-in. The run therefore draws those three views after every other shot (`apps/desktop/test/screenshots.ts:11-24`, `LAST_VIEWS` and `shots`), so that every earlier view still shows the stage waiting. A reader who goes by the document would add a view after `LAST_VIEWS` that expects the stage still waiting, or would move the views of a proposal back among the others, and the run would then fail at the inbox's wait for that stage, as phase 3's first run did. The paragraph the frame added at `docs/design.md:685` and `docs/design.ko.md:685` says nothing of the order or of the raised cap. The docstring of `QUEUED` at `apps/desktop/test/screenshots-scene.ts:198` says the stage "waits for the machine and never starts" too. The test's opening comment (`apps/desktop/test/screenshots.test.ts:99-105`) and the stand-in's comment (`apps/desktop/test/fixtures/sample-cli.sh`) were brought up to date; these three places were not.

The frame did not decide how a proposal's session gets a place under the scene's cap on agents. It did not leave that choice to the build either. Its `left to the build` row on the scene's stand-in covers how the stand-in tells a proposal's prompt apart and how the run tells it to hold, answer or fail, and not the queue. Phase 3 found the gap and filled it (`trail/phases/phase-3.md`, "The gap: a proposal's session never reaches the stand-in"), and it left to this round and to the orchestrator whether the paragraph owes a sentence. It does: P1 holds the documents to the `to` of each operation of *Rule changes*, so the documents can only be corrected once a correction row of `frame/plan.md` *Judgments of the run* adds the two operations below to *Rule changes*. The searches are a sample under contract rules 12 and 19, because a sentence that states the same fact in other words escapes them. The round also read `docs/design.md:637` and `docs/design.md:640`, on the delete dialog's session that waits, and they still hold, since that view is drawn before the views of a proposal.

```text
The choice the frame leaves open: how the screenshot run gives a proposal's
session a place under the scene's cap on agents, where the scene holds a
chain's first stage waiting for the machine at the queue's last rank. The
build's choice: the three views of H6 are drawn after every other shot of
every theme and appearance, and the first of them raises the cap, which
starts that stage, and the stand-in for the CLI fails it.

The statements a correction row of `frame/plan.md` *Judgments of the run*
would reach, by two `change` operations of *Rule changes* and an amended
`to` of the paragraph *Rule changes* adds, in both editions:

- `docs/design.md:587` and `docs/design.ko.md:587`: "No agent runs" and
  "...which runs while its first stage waits for the machine and never
  starts." A wording the documents could take: "...which runs while its
  first stage waits for the machine, and which starts only once the views of
  a release's proposal, drawn after every other shot, raise the cap on agents,
  where the stand-in for the CLI fails it." "No agent runs" would then name
  the one session that runs, the proposal's, which the stand-in holds,
  answers or fails.
- `docs/design.md:685` and `docs/design.ko.md:685`: one sentence more, such
  as "The run draws the three views after every other shot of every theme
  and appearance: before the first of them it raises the cap on agents so
  the proposal's session can start, which starts the stage that waits for
  the machine and has the stand-in fail it, so every view drawn before them
  shows that stage waiting."
- `apps/desktop/test/screenshots-scene.ts:198`, the docstring of `QUEUED`,
  a code comment that the fix pass corrects in the same commit, to the same
  fact: its first stage waits for the machine until the views of a release's
  proposal raise the cap.
```

```aicd
verdict: fixed 78732f81d
answer: Fixed in c687c6ffe and 78732f81d. `docs/design.md:587` and `docs/design.ko.md:587` now say that no agent asks a model, that a session the daemon starts runs the stand-in for the `claude` CLI, and that the resumed chain's first stage waits for the machine until the views of a release's proposal, drawn after every other shot, raise the cap on agents, where the stand-in fails it at once; the same paragraph's sentence that opens "No shot shows a stage at work" says the same in both editions, which the pass's read of its range found as another statement of the fact. `docs/design.md:685` and `docs/design.ko.md:685` gain one sentence: the run draws the three views after every other shot of every theme and appearance (`apps/desktop/test/screenshots.ts#LAST_VIEWS`), raises the cap before the first of them, which starts that stage and has the stand-in fail it, and every view drawn before them shows that stage waiting. The docstring of `QUEUED` (`apps/desktop/test/screenshots-scene.ts:198`) says the stage waits until the first view of a release's proposal raises the cap (`roomForAProposal`). The fix also went to `apps/desktop/test/screenshots.test.ts`, which the finding does not name: its opening comment said "No agent runs" (line 88) and that the resumed stage waits for the machine with no end (line 205), and both now say the same as the document; the joined import line the round named stands as two lines. The frame part waits on the orchestrator's correction: P1 holds the documents to the `to` of each operation of `frame/design.md` *Rule changes*, so a correction row of `frame/plan.md` *Judgments of the run* has to add the `change` operations on the paragraph at line 587 and amend the `to` of the paragraph at line 685, in both editions; the fix pass's hand-back gives each passage's old and new text. The evidence's searches, run again at 78732f81d: `git grep -n -F "never starts" -- docs/design.md apps/desktop/test/screenshots-scene.ts` and `git grep -n -F "기계를 기다리기만 하고 시작하지 않습니다" -- docs/design.ko.md` each print nothing (exit 1). `node scripts/documents-check.mjs` passed at 78732f81d. The screenshot run (`OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` in `apps/desktop`, at 990e1f914, whose code and tests 78732f81d changes only in comments) passed, 188 shots; the eight shots under the work item's `screenshots/` differ from that run's only in the scene's relative times and a commit hash behind the dialog, so no view changed and no shot is committed again.
location: `apps/desktop/test/screenshots.test.ts:88`, `apps/desktop/test/screenshots.test.ts:205`
```

## Confirmations

What matched: whether the change does what issue #1677 asks. *Done when* item 1 is kept by `apps/desktop/src/renderer/release-dialog.ts:357-368` and `apps/desktop/src/renderer/view/release-proposal.ts`: the dialog asks at the press "Propose the number and the order", says what an ask spends, shows the proposal in the fields for the person to change and withdraws the ask at a change of the picks or at the dialog's close. The frame decided to ask at a press, against G2's measured cost. Item 2 is kept by `proposalFailed` and `connectionClosed` of `apps/desktop/src/renderer/view/release-proposal.ts:97-106`: the fields stay as #919 left them, with the daemon's sentence as a refusal. Item 3 is kept by `apps/desktop/src/daemon/release-opening-proposal.ts#proposalSentences`, which `openingParagraph` calls in `apps/desktop/src/daemon/release-opening.ts:128`: the paragraph holds the proposed number with its grounds and the tracks as proposed, and says whether the release took them or the person's. Item 4's shots are committed under `screenshots/`, and the round opened four of them. `user-flow.md` comes once no round follows (`skills/implement/SKILL.md` *Document layout*), and the owner's run goes to #1239 (Q1). Read.

What matched: whether what worked before still works. A release that keeps no proposal writes the paragraph character for character as before (`apps/desktop/test/release-opening-proposal.test.ts`, *is the paragraph of a release with no proposal*). An entry of `releases.json` with no `proposal`, or with one that does not read, is a release that keeps none, and the file is not set aside (`apps/desktop/src/daemon/releases.ts:72`, `proposalRead`). A press with no proposal is refused by nothing new (`proposalRefusal` returns null for `undefined` and `null`). A daemon of an earlier build that does not know `proposeRelease` gets the window's own sentence. A press whose answer crosses a withdrawal is let go by `letGo` (`apps/desktop/src/renderer/release-dialog.ts:245`, `:340`). The paragraph that #1250's `takenDescription` strips is cut at its lead (`apps/desktop/src/daemon/release-opening.ts:143-146`), so the longer paragraph does not change what a framer is handed. Read.

What matched: whether the tests protect the change, with the seams the diff touches broken. The daemon's seams, the window's sends and withdrawals and `openingOf`'s call of `carried` hold the build's breaks, read as claims in the three phase records. The seam those records hold no break of is the window's take of an answer: `takeRelease`'s call of `takeProposal` (`apps/desktop/src/renderer/release-dialog.ts:309`). The round broke it, and the built-app case of the suite did not notice, since no case of the suite answers an ask (`## Probes`). The screenshot run's view `release-proposal` holds it: `proposalShown` (`apps/desktop/test/screenshots-release.ts:109-115`) waits until the fields hold the answer, so a break of the take times that wait out. A change of `apps/desktop/src/renderer/` selects the screenshot run through the `screenshots` entry of `Check inputs`. A4's *Verifiable how* cell names that view and the run of A16. The window's hearing of a closed connection (`apps/desktop/src/renderer/renderer.ts:850`) is held by no case, and A7 gives that wiring to the build with a case of `logic` on the state. Executed and read.

What matched: the merge's resolution. The opening comment of `apps/desktop/src/daemon/release-opening.ts:1-12` keeps #1250's clause on the order the person gave and adds this work's sentence. The imports hold #1250's `fenced` beside this work's `proposalRefusal` and `proposalSentences`. `git diff 981dbb11e 1e94265aa -- docs/architecture.md docs/architecture.ko.md` removes only the two paragraphs this work's *Rule changes* rewrites, in each edition, so the paragraphs of #1250 and #684 stand word for word. Executed.

What matched: the cases that drive the built app (`skills/code-review/when-a-case-acts.md`). The new case of `apps/desktop/test/release-dialog.test.ts:166-218` waits for each state it acts on, through the stand-in's held reads and `app.until`. Its one-second bound at line 189 is an absence whose running out is the result, so a slow machine lets it pass, and it does not fail. The views of `apps/desktop/test/screenshots-release.ts` wait on the daemon's count of agents and on the dialog's text, and the leave of `release-proposal-asked` holds that the dialog still asked once its shot was taken. Read.

What matched: where the diff put each subject the frame placed. What the dialog says and sends of a proposal stands in `apps/desktop/src/renderer/view/release-proposal.ts` (*Scope* item 1). What an opening writes of one stands in `apps/desktop/src/daemon/release-opening-proposal.ts` (*Scope* item 3). The order's text stands in `apps/desktop/src/shared/protocol-release-proposal.ts`, as its `chosen` row places it. `release-dialog.ts`, `release-opening.ts` and `releases.ts` hold calls into those modules, which are wiring. Read.

What matched: each new case against its group. The cases of `view-release-proposal.test.ts` and `release-opening-proposal.test.ts` are the first of their modules. The two cases added to `releases.test.ts` hold A11 and A13 of the store, the case added to `daemon-releases.test.ts` holds the daemon's keeping of the first press's proposal and the description `gh` was given, and the case added to `release-dialog.test.ts` holds the wiring in the built app. No case repeats another, and `case-candidates.mjs --new` printed no `paired` line. Executed and read.

`case-candidates.mjs` `gated` `apps/desktop/test/role-session-proposal-dialog.test.ts:65`: the case stands. It is the run on the real path of A16 that H7 names, which spends a session on the person's login and so runs only under `OWLERY_ROLE_RUN=proposal-dialog`. The orchestrator ran it twice at `e5d1e12a6`, as the closed row of `gaps.md` holds, and no code of `apps/desktop/src` changed between that commit and `62eb29823`.

`case-candidates.mjs` `unreached export` `apps/desktop/test/screenshots.ts:12` `VIEWS`: the export stands. The file's own `shots` uses it. No file imported it at the base either, and this work only appends the three views of H6 to it, so the candidate is the `export` keyword and no dead case or helper.

`case-candidates.mjs` `unreached export` `apps/desktop/test/screenshots.ts:24` `LAST_VIEWS`: the export stands. `shots` in the same file uses it to order the shots, its `satisfies` clause ties it to `VIEWS`, and the opening comment of `apps/desktop/test/screenshots.test.ts:105` cites it as `screenshots.ts#LAST_VIEWS`. Only the `export` keyword reaches no importer, and no case's fact rests on that keyword.

One subject: `apps/desktop/src/renderer/index.html` still holds one subject, the window's page, its markup and its style with no logic, which `scripts/file-sizes.mjs` excepts by name; the nine lines this work adds are the markup and the style of the proposal's part of the dialog "Open a release".

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A3 reads "the dialog's part stands as it stood before the ask, with no sentence of a failure". The build reads that as the part before the ask, an earlier ask's failure sentence included (`trail/phases/phase-2.md`, *What stays and what goes at each change of the ask*). So after an ask fails, a second ask that the person withdraws shows the first ask's failure again as a refusal. The view test `view-release-proposal.test.ts` *leaves the part as it stood before the ask at a withdrawal* pins it (`expect(withdrawn(asked(failed, 23))).toEqual(failed)`). The frame's words admit both readings. Whether a withdrawal clears an earlier failure is the frame's to say. | `frame/design.md` *User scenarios & acceptance* A3; `apps/desktop/src/renderer/view/release-proposal.ts:64-67` | the orchestrator, by a correction row where the frame meant the failure cleared |
| The desktop suite and the typecheck at the merged tree `1e94265aa`, beyond the one case the round's break ran. The label stays `unverified`, as `gaps.md` holds it. | `gaps.md` *Not verified*, first row | the orchestrator's broad run, `node scripts/gate.mjs` |
| GitHub's bound on the length of a milestone's description, which A12's paragraph grows against with each picked issue (G13). | `frame/design.md` *Grounding* G13 | a person, Q1: the owner's run of #1239 |

## Probes

`<root>` is the repository's top and `<scratch>` this round's scratch directory.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 agentic mutate apps/desktop/src/renderer/release-dialog.ts --timeout 1200 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/release-dialog.test.ts --testNamePattern=proposal --bail=1" --out <scratch>/mutants-take --replace '  if (message.type === "releaseProposal") return takeProposal(message);' ''` | `SURVIVED`: the case *asks for the proposal at its press* passed with the window's take of an answer removed, since no case of the suite answers an ask. The run built the app with the break. The file was restored, and `git status --porcelain` printed nothing after it. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Exit 0. It named `apps/desktop/src/renderer/index.html`: 2068 lines, past the guide of 800, and 2059 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Exit 0. It printed `gated` `apps/desktop/test/role-session-proposal-dialog.test.ts:65`, `unreached export` `apps/desktop/test/screenshots.ts:12` `VIEWS` and `unreached export` `apps/desktop/test/screenshots.ts:24` `LAST_VIEWS`. |
| `git grep -n -F "never starts" -- docs/design.md apps/desktop/test/screenshots-scene.ts` | It printed `docs/design.md:587` and `apps/desktop/test/screenshots-scene.ts:198`. |
| `git grep -n -F "기계를 기다리기만 하고 시작하지 않습니다" -- docs/design.ko.md` | It printed `docs/design.ko.md:587`. |
| `grep -ln "release-propose" apps/desktop/test/*.ts` in `<root>` | It printed `release-dialog.test.ts`, `role-session-proposal-dialog.test.ts` and `screenshots-release.ts`: the only files that press the dialog's ask, of which the first holds no answered ask, the second is gated, and the third runs in the screenshot run. |
