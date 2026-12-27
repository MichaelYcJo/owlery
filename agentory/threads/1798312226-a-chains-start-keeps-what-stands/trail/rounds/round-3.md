# Review round 3: 1798312226-a-chains-start-keeps-what-stands

```aicd
target: 1b6a6c8574923eae9609c2fdfa37dd4a828e3127, fixes 4c493b42ec5fe994ee74668815c589956fa4271e..1b6a6c8574923eae9609c2fdfa37dd4a828e3127
```

The verifying round over the merge of the base that brought #2017, by the proofer that ran rounds 1 and 2. The branch's own commits in the range are `4a676f153`, `70383f54f` and `91acf43f3`, which change this work item's records alone. `1b6a6c857` merges `3850af65d`. The round leaves nothing open.

## Findings

None.

## Confirmations

Round 2 left no finding to confirm.

What matched: whether the hand-made resolution of the merge keeps both parents. Each file was compared with both parents, the documents sentence by sentence. In `apps/desktop/src/daemon/daemon-pull-request.ts` the read of round 1's base goes through this work's `recordedRead` with the stored base beside it, and #2017's `heldForPerson: true`, its `persons` and their place in `follows` stand as #2017 has them. The rule on a changed route in `docs/architecture.md` differs from this work's parent by #2017's one sentence, on a chain that rests before the build, and from #2017's by "or an agent it started" alone. `docs/architecture.ko.md` differs in the same two places and says the same. Git merged the other files that both sides changed by itself. No sentence that either parent added to `docs/product.md` or `docs/product.ko.md` is lost.

What matched: whether a start that no person pressed is refused as a person's is, and what becomes of the chain then. When a build's wait has passed, `apps/desktop/src/daemon/daemon-prerequisites.ts` starts the chain through the same `whyNoStart`. A refusal goes to `apps/desktop/src/daemon/chain-restart.ts#restartStopped`. The probe `wait` ran it for each refusal:

| What refuses | What becomes of the wait and of the chain | How the person goes on |
|---|---|---|
| A record that no commit holds | The wait ends and the chain is stored `stopped` once, with "The chain did not start again after its wait for the work its build is built after." and the refusal that names the file. No session starts and the file stands | Commit the file or take it back, then press "Continue chain" |
| An agent that a pane's session started | The same, with the sentence that names the agent. It does not start by itself once the agent has ended | Press "Continue chain" once the agent has ended or the pane is closed. The press then took the base and built |
| A session of a pane at work, which refused such a start before this work too | The same, with the session's sentence | The same |
| A base of an odd name, `release/1.0+rc` | No refusal. The hold names the branch, the chain takes the landed commit, builds and runs round 1 | Nothing |

Later turns of the hold and a second window's opening leave the stopped chain as it stands, with its first time. So the person is told once, on a line that waits for them, and nothing is tried again. Scenario L3 asks for this of a loose record. `docs/architecture.md`, in its rule on an agent of a pane's session, asks that the agent refuse a start, and gives a stopped chain no way on by itself. A start before this work would have run beside the agent. That the wait does not outlive an agent or a session at work is a limit that stood for a session before this work, and it is handed back with the round.

What matched: the bring-up of a branch to its base, the other start of the daemon's own that #2017 touches. A refused start of it merges nothing, writes the refusal on the pull request, marks it as the person's, and is tried again at the next read, as `apps/desktop/src/daemon/daemon-bring-up.ts:122` to `:136` states it. This was read and not run.

What matched: whether the records a later step acts on hold at the target. `changelog.md:18` and `user-flow.md:11` read as round 2 gave them. `changelog.md` says of a start beside an agent that Owlery says so at a press and that the chain can start once the agent has ended, which the probe shows. Block 4 of `gaps.md` is closed by the run it names, and Q1 of `frame/questions.md` names the option that run answered. No sentence of `frame/design.md`, `frame/plan.md` or `changelog.md` is contradicted by what #2017 brought.

What matched: the one line `case-candidates.mjs --new` prints, `paired` for `apps/desktop/test/chain-judgments.test.ts:103`. The case stands, as rounds 1 and 2 judged: its pair writes back a batch's record by another path of the stage.

Cases that drive another program: none

One subject: the four files `file-sizes-notice.mjs --grew` prints are those round 1 judged. This work item's commits of the range changed none of them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The view `file-held` of the screenshot run, as round 2 gave it. No run has drawn it since its sentence changed, and no row of `gaps.md` names it | `apps/desktop/test/screenshots-edit.ts:17` | the orchestrator, by `pnpm run screenshots` or by leaving it to #2076 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts`: a daemon whose build waits for an issue done elsewhere, with a turn of the hold every 100 ms. The issue's work lands while, in turn, a round record is loose, an agent works beside a pane that reads finished, a pane's session works, and the base is `release/1.0+rc` | 4 passed. The first three each gave `stopped` once, no session, the same sentence and time after 600 ms of turns and a second window, the offer `chain`, a press refused with the bare sentence, and no start once the cause was gone. A press after the agent's or the session's end was taken, and the build ran on the landed base. The odd base gave `build:finished` and `round:finished`, with the landed commit taken |
| A comparison of each sentence of `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md` at the merge with both parents | No sentence that a parent added is lost, and none stands that neither parent holds |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, `paired`, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | four files, judged above |
