# Review round 2: 1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft

```iadd
target: 240a1c3d4, fixes 1c9e7590b..240a1c3d4
```

This is a verifying round. Its range holds the orchestrator's correction of round 1's two nits (`972c9d258`), the fix pass's four commits (`6a58835ad`, `b9b4820a1`, `c12c12430`, `cbbda4a8b`) and the close of round 1's findings (`240a1c3d4`). The range holds no merge of the base. Round 1's record was read first, then issue #811 and `routing.md`, then the fix diff with the code it calls, and the work item's records after stage 1.

Carried from round 1 and not established again: where the subjects live (`daemon-drafts.ts` holds when the daemon reads, `draft-releases.ts` holds the call of `gh`, `chain-run.ts#ghStandIn` holds the guard of the built-app cases' calls), and the coordinates of the policy sentence on the refresh (`docs/architecture.md:659`). Every verdict below was reached at `240a1c3d4`. The runs took place in the worktree, through the repository's runner, and no clone was made, so none is left to remove. The scratch folder of the round is written `<scratch>` below.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/daemon-drafts.ts#queue` (lines 150-166) joins a look to a repository's read only where that read has not started (`!pending.started`), and queues one more read behind a read whose call has started. The reads still run one at a time through `tail`, so D9 holds, and a refresh now always gets a read that starts after the press, which `docs/architecture.md:659` and D3 ask. The close's list of what the replaced lines handled is complete for this unit. It names the look with no read pending, the look while a read waits, the look while a read runs and the removal of the entry at a read's end, and a case holds each one. The guard on the removal (`this.reading.get(id) === entry`) is held by the new case "takes the read of a repository that waits behind another repository's read ..." (`apps/desktop/test/daemon-drafts.test.ts:208`). Reading that case confirms it kills the unguarded removal: with the guard gone, the first repository's old read deletes the entry queued behind the second repository's read, and the second refresh queues a fifth call. The fix pass's run in `<scratch>/fix-1/m3b.out` shows that red with `expected [ …(5) ] to have a length of 4 but got 5`. The race's case (`daemon-drafts.test.ts:192`) opens the window with the stand-in's sleep of 0.6 s. Executed: `agentic red` against `972c9d258` turned it red (see *Probes*). Executed: the file passed twice under `OWLERY_TEST_SLOW=1`, so the window of 0.6 s holds on a process slowed four times. The opening comment (`daemon-drafts.ts:10-14`) and the doc comment of `queue` changed with the code.

```iadd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/daemon-clients.ts#readOutside` (line 210) starts the drafts' reads with `void this.drafts.look()`, and `answerReadLists` (line 257) waits for git and for the pull requests alone. `DraftsSubject.look` never rejects, because `queue` catches every read, so the dropped promise cannot raise an unhandled rejection. `docs/architecture.md:659` again states the wait the code has. The D3 case (`daemon-drafts.test.ts:75`) waits for the state through `repositoryWhere`, so it no longer reads the answer's own `inbox`, and the case would fail where a `readLists` read no draft. The held D9 case (`daemon-drafts.test.ts:174`) takes `listsWaitMs: 60_000` with a comment, so an answer that waited for the held read would run past the harness's 30 s bound. Executed: `agentic red` against `972c9d258` turned that case red (see *Probes*). The comments of `readOutside` and `answerReadLists` state the new wait.

```iadd
confirms: round-1#3
```
What holds: `apps/desktop/test/draft-releases-view.test.ts:133` waits for the opener's three addresses through `until` of `waits.ts`, with `read: opened`, and asserts them after the wait. Executed: `git grep -n -F "expect.poll" -- apps/desktop/test` prints nothing at `240a1c3d4`.

```iadd
confirms: round-1#4
```
What holds: each guard round 1 named admits the one call of the read by its whole arguments. `chain-run.ts#ghStandIn` drops only a call equal to `DRAFTS_ARGS` (`isDraftsRead`, line 244), and `calls()` throws on any other `api graphql` call, because its group is not `pr`. `screenshots.test.ts:285-286` and `shared-github-dialog.test.ts:81` compare each call with `DRAFTS_ARGS.join(" ")`. `draft-releases.test.ts:85-86` pins that `DRAFTS_QUERY` opens with `query(` and holds no newline, which the joined comparison depends on. Executed: `git grep -n -E "api graphql" -- apps/desktop/test apps/desktop/scripts` lists every reader of the call. Each one besides those guards chooses the answer a stand-in gives, and no other one admits a call into a list a case asserts. The shell stand-in's `case` at `chain-run.ts:216` is no gap, because `calls()` refuses what the shell answers. Read: the fix pass's outputs. `<scratch>/fix-1/m4.out` shows the mutant that adds `--paginate` to the call red in `shared-github-dialog.test.ts`, with the extra call listed. The guard in `screenshots.test.ts` runs only in the screenshot run, which is a row of *Not judged*.

```iadd
confirms: round-1#5
```
What holds: the case "sends every client the sentence of a timed read that failed, with no look asking for it (D7)" (`daemon-drafts.test.ts:229`) leaves the timer as the only reader after its first look. It asserts the sentence of the 502 answer it set, and the drafts of the last read that succeeded. Both of its departures from round 1's paste hold against the code. Without a remote, `draft-releases.ts#failureOf` answers with the sentence for a missing remote through `hasNoRemote`. A timed read every 40 ms can also meet the stand-in's answer files while they are being rewritten, so the case waits for the exact sentence. Read: `<scratch>/fix-1/m1b.out` shows the case red against the mutant that drops the `failure` term of `changed`, with a timeout on the repository that carries the sentence.

What matched: whether the change does what issue #811 asks, that the inbox shows each release whose GitHub Release is still a draft. Read: the fix diff leaves the read, the group and its drawing as round 1 read them. A published draft now goes after a refresh even where a read was under way at the press. Executed: `node scripts/test-in-electron.mjs test/daemon-drafts.test.ts test/draft-releases.test.ts` passed, 24 cases.

What matched: whether what worked before still works. Read: the refresh's answer waits for what it waited for before this work item, and a hello's `ready` still waits for git alone (`daemon-clients.ts:176`). The seams the fix diff touches are the wiring of `readOutside` to `DraftsSubject.look` and the guards of the stand-ins. The first is held by the D3 case and by the held D9 case, both red against the code before the fix. The second is held by the mutants of the fix pass named above. The fix diff splits no module and narrows no case's behaviour. The case it rewrote at `daemon-drafts.test.ts:192` asserted the defect of round 1's finding 1.

What matched: whether the tests protect the change. Executed: `agentic red` turned the race's case and the held D9 case red against the code before the fix. The new D7 case and the case of the guarded removal are red against their mutants in the fix pass's outputs, and the daemon file passed twice slowed.

One subject: `apps/desktop/src/daemon/github.ts` grew by two lines of its opening comment, which list the read of releases among the calls of `gh`, and it still holds the calls of a pull request through `gh` alone.

One subject: `apps/desktop/src/renderer/index.html` grew by the stylesheet's rules for the rows `.draft` and the sentence `.draft-note`, and it still holds the page's markup and styles alone.

One subject: `apps/desktop/test/screenshots-views.ts` grew by the show and the leave of the view `drafts` and the two constants they read, and it still holds how the screenshot run opens and leaves each view.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed, each judged at `240a1c3d4`:

- `paired`, `draft-releases.test.ts:89` beside `issues.test.ts:96`: the case stands. It holds the sentence of `draft-releases.ts#failureOf` for an exit of 4, "read the repository's releases", and the issues' case holds `issues.ts`'s own sentences for a list and a pick. A change to one module's sentence fails only that module's case.
- `paired`, `draft-releases.test.ts:89` beside `github-search.test.ts:56`: the case stands for the same reason, against `github-search.ts`'s sentence and its rate limit.
- `paired`, `draft-releases.test.ts:94` beside `issues.test.ts:102`: the case stands. It holds the draft read's own call of `hasNoRemote` and its own sentence, and also the repository GitHub does not find, which the issues' case does not hold.
- `unreached`, `github-stand-in.ts:14` `GhCall`: the type stands. It is the parameter of `answer` in the same file, the diff added `api graphql` to it, and its `export` was already in the merge base.
- `unreached`, `github-stand-in.ts:17` `GhAnswer`: the type stands. It is the type of `answer`'s second parameter, the diff added `sleep` to it, and its `export` was already in the merge base.
- `unreached`, `screenshots.ts:12` `VIEWS`: the constant stands. `View` and `shots` in the same file read it, the diff added `drafts` to it, and its `export` was already in the merge base.

The fix's cases were read for a timing they assume. The two cases of D9 with a sleep need a hello and a `readLists`, or a `readLists` alone, to arrive while the stand-in's call of 0.6 s runs. The slowed runs above passed both, so the round opens no finding on that window.

Outside the fix diff, `apps/desktop/test/draft-releases-view.test.ts:65` and `:73` write each call of the stand-in to a file `gh-calls` that no line of the file reads. The variable `callsFile` therefore asserts nothing. That is phase 2's code, it pins no fact of the frame, and the round opens no finding on it.

The chain check refuses the close blocks of round 1's findings 3 and 4, which read `fixed cbbda4a8b`. That commit changes `apps/desktop/test/daemon-drafts.test.ts` alone, and `6a58835ad` holds the changes those two findings name. The check reads that field exactly and refuses it at the pull request, so it is not counted among this round's findings. It is quoted under *Probes* for the orchestrator.

The phase 1 record's sentences under *What a look waits for* and the second bullet of *Gaps of the frame filled* describe the waits as they were before the fix. The fix pass says so in its closes. A phase record is no record a later step acts on, so the round reviews neither sentence.

## Nits

| What differs | Location |
|---|---|
| The row of `## Not verified` on the survivors of `agentic mutate` over `daemon-drafts.ts` still lists the `failure` term of `changed` as a survivor. The D7 case that `cbbda4a8b` added now holds it (round 1's finding 5), and round 1 has judged the rest of the row. | `agentory/threads/1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft/gaps.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide typecheck and the screenshot run of the whole tree: `unverified`, since contract rule 2 gives the broad gate to the orchestrator | the work item's tree at `240a1c3d4` | the orchestrator, at the broad gate |
| The screenshot run's guard on the calls of `gh`, which compares each call with `DRAFTS_ARGS` joined by a space, as the scene's stand-in notes them: it runs only in the screenshot run, which the spawn prompt kept from this round | `apps/desktop/test/screenshots.test.ts:285-286` | the orchestrator, at its screenshot run before the gate |
| The shots of the view `drafts` in Register and Desk, carried from round 1's row and still open in the closing memo | `agentory/threads/1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft/gaps.md:12` | the orchestrator, before the gate |
| Which repository `gh api graphql` resolves `{owner}` and `{repo}` to in a checkout with several remotes, carried from round 1's row; the fix diff does not touch it | `apps/desktop/src/daemon/draft-releases.ts:33` | the orchestrator, by a run in such a checkout |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-drafts.test.ts test/draft-releases.test.ts`, in `<root>/apps/desktop` | 2 files, 24 cases passed |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-drafts.test.ts`, in `<root>/apps/desktop`, twice | 14 cases passed in each run, the two cases of D9 with a sleep among them |
| `agentic red --timeout 600 --from 972c9d258 --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts -t reads.a.repository.once.more" src/daemon/daemon-drafts.ts src/daemon/daemon-clients.ts`, in `<root>/apps/desktop` | `agentic red: red`: the race's case failed against the code before the fix with `timed out after 30000 ms waiting for the read that starts after the look`, and passed at HEAD |
| `agentic red --timeout 600 --from 972c9d258 --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts -t starts.no.second.read" src/daemon/daemon-drafts.ts src/daemon/daemon-clients.ts`, in `<root>/apps/desktop` | `agentic red: red`: the held D9 case failed against the code before the fix with `timed out after 30000 ms waiting for a message done`, and passed at HEAD |
| The same `agentic red` over the whole file, under the default bound of 300 s | no verdict: the run against the old code did not end in 300 s, since each failing case waits out its 30 s bound; the runs of the single cases above replace it |
| `git grep -n -F "expect.poll" -- apps/desktop/test`, at `<root>` | nothing printed, exit 1 |
| `git grep -n -E "api graphql" -- apps/desktop/test apps/desktop/scripts`, at `<root>` | the three guards of round 1's finding 4, the shell stand-ins' answers, and the cases' expected sentences; no other guard admits the call |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.8.0 --root <root> --worktree`, `<plugin>` being the plugin's root | refused nothing of this record. It refused `round-1.md:148` and `round-1.md:187`: "reads `verdict: fixed cbbda4a8b`, and `cbbda4a8b` touches no path its `location:` names ... it changed `apps/desktop/test/daemon-drafts.test.ts`". It also named the gate record and `inspection.md`, which are still to come |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0`, at `<root>` | named `apps/desktop/src/daemon/github.ts` (804, 802 at the merge base), `apps/desktop/src/renderer/index.html` (1762, 1752) and `apps/desktop/test/screenshots-views.ts` (993, 978), each judged under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, at `<root>` | three `paired` lines and three `unreached` lines, each judged under *Confirmations* |
