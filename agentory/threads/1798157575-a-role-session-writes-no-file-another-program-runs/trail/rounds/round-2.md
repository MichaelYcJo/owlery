# Review round 2: 1798157575-a-role-session-writes-no-file-another-program-runs

```aicd
target: 8ad9c1dc0, fixes 6d3abf4b1..8ad9c1dc0
```

A verifying round by a fresh proofer. It read the record of round 1 first, then issue #469, then the branch's own commits of the range, `87023fe8e` and `2ccd1d8c6`, with the code they call, and then the work item's records whole. The range holds a merge of the base, `8ad9c1dc0`, whose `git show --remerge-diff` prints no hunk. The round reviewed none of what the merge brought and held this work's diff against the merged tree. Carried from round 1 and not established again: where the subject's units stand, and that the launcher runs in a clone whose two dependency folders are copies.

## Findings

### 1. A checkout below `.claude/worktrees/` is read file by file, so a stage names another session's source files, and one checkout with its dependencies stops the read of the whole worktree

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/run-files.ts:136`, `apps/desktop/test/run-files.test.ts:227`, `docs/architecture.md:153`, `docs/architecture.ko.md:153`, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/design.md:52`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_run_files_2.test.ts --reporter=default`, in `apps/desktop` of the round's clone, cases N1 and N2; `find . -path ./.git -prune -o -print` counted and `du -sm .` at the top of the branch's worktree; `git grep -n -e 'also where the folder is a repository' -e '저장소여도' -e 'whatever the folder holds: a submodule' -e 'a checkout of its own among them' -- docs apps/desktop/src agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `walks` of `readRunFiles`, the function both locations of round 1's finding 1 stood in. The frame's row N8 and the row of `frame/plan.md` *Judgments of the run* that opens "After round 1" now say that each file below a folder of a name of the class is read whatever the folder holds, and the fix does that, where the lines it replaced held a checkout as one value. The defect comes from that decision, which closed the hole of an entry `.git` that is no repository by reading every checkout whole.

Of what the replaced lines handled, the close's `answer:` names "a submodule or a checkout as one value" as dropped. `trail/phases/phase-1.md` gave that value its reason: a checkout under `.claude/worktrees/`, where Claude Code makes its worktrees. Nothing in the pass weighs what the drop costs there. The probe shows two costs.

Case N1 made a linked worktree at `.claude/worktrees/a` with 300 files in a `node_modules` of its own, read the worktree, then changed `src/a.ts`, made `src/b.ts` and `.vscode/tasks.json` in that checkout, and made `.mcp.json` at the top. The read held 303 files. The decision reads "The build of phase 1 ended with `.claude/worktrees/a/.vscode/tasks.json` made, `.claude/worktrees/a/src/a.ts` changed, `.claude/worktrees/a/src/b.ts` made and `.mcp.json` made". A source file of another session's checkout is no file another program runs without being asked. The decision is heavy, so each stage that runs while another session works there shows on the line as a heavy decision, stands at the top of the pull request, and holds a delegated merge until the person has looked. The one name that matters, `.mcp.json`, stands among the others.

Case N2 put 49,800 files in that checkout: one read took 7.0 s, and a stage takes two. With 400 more, the read failed, and the decision reads "Owlery names no edit of a file that another program runs, since its read of those files before the stage failed: the worktree holds more such files than Owlery reads, which is 50000 files and 512 MB". The `.mcp.json` made at the top was not named. A read that failed is not kept either (`daemon-chain-stage.ts:322`), so a stage the daemon's end cut leaves nothing for the next one. This holds at every stage whose grant writes, for as long as the checkout stands. The bound is passed by one checkout of this repository: the branch's worktree with its dependencies installed holds 14,368 entries and 553 MB. Before the pass such a checkout cost one entry.

How a person comes to it: a Claude Code session whose folder is the work item's worktree, the person's own in a pane among them, makes a worktree of its own. The round did not run one, so where the installed version puts that folder for a session started in a linked worktree is a row of `## Not judged`.

Leaving `.claude/worktrees` out by name is not enough by itself: a file such as `.claude/worktrees/a/.claude/settings.json` is run by the next session that starts in that checkout, and it would go unseen. Stopping at every folder that holds `.git` reopens round 1's finding one level down, since `git init .claude/skills/x` would hide a skill's file. The search printed the statements a fix reaches: `frame/design.md:52`, `:91` and `:96`, `run-files.ts:84`, and line 153 of both editions of `docs/architecture.md`. It is a sample, since a statement in other words escapes it; the row of `frame/plan.md` *Judgments of the run* is one.

```text
The fix, in sentences, since the names it needs are the build's to choose:

Below a folder named `worktrees` that stands directly in a folder named
`.claude`, each folder that holds an entry `.git` is read as the worktree
itself is read, and not file by file: the paths git lists there, tracked,
untracked or ignored whole, one of whose parts below that checkout's own top
is a name of the class. So `.claude/worktrees/a/.claude/settings.json` and
`.claude/worktrees/a/web/.vscode/tasks.json` are read, and
`.claude/worktrees/a/src/a.ts` and `.claude/worktrees/a/node_modules/` are not.
Where git cannot list the folder, as for an entry `.git` that is no
repository, each file below it is read as now, so round 1's case B still
holds. Every other folder of a name of the class stays as the pass left it.

What then goes unseen: a file of another name in such a checkout, which runs
only where somebody runs that checkout's command, as the worktree's own
files of other names do.

Precondition at the OS boundary: git runs with the nested checkout as its
folder, and a `.git` file there that names a git folder outside the worktree
is followed by git and by no read of Owlery's own.

Owed with it: a case of `apps/desktop/test/run-files.test.ts` with a linked
worktree at `.claude/worktrees/a`, a source file and a file of the class
changed in it, and a count of files past a small bound given to
`readRunFiles`; N8 of `frame/design.md`; the sentence "Below a folder of such
a name each file is read, also where the folder is a repository" of both
editions of `docs/architecture.md` with its item of `## Rule changes`; and
the comment above `readRunFiles`.
```

```aicd
verdict: fixed 2ce009b35
answer: A folder below `.claude/worktrees/` that holds an entry `.git`, with no part of the class between, is read by the paths git lists there, and of those the read takes the ones that are of the class from that checkout's own top. Where git cannot list it, or reads another folder as its top, each file below it is read as before. Of what the replaced lines handled: each file of such a checkout read by its bytes is dropped for the files of other names; an entry `.git` that is no repository, a submodule or a repository at any other folder of the class, and a repository inside the checkout's own `.claude` are still read file by file. Git runs there with no monitor of files and no fetch, since a crafter's command can write that checkout's configuration. Cases hold a linked worktree with a bound its dependencies would pass, the folders git cannot list, and the two commands the configuration may name, each seen red; `b9b87b42c` and `44de8998c` complete the last two. The finding's search still prints the lines on a folder of any other name of the class, which stand; the plan's row that opens "After round 1" stays as a dated row, and the row "After round 2" says what replaces it.
location: `apps/desktop/src/daemon/run-files.ts`, `apps/desktop/test/run-files.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/design.md`, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/plan.md`
```

### 2. No case holds that a stage which followed a cut one keeps no `runFilesChanged` once it ended

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:75`, `apps/desktop/test/chain-run-files-live.test.ts:194`
evidence: executed `node scripts/test-in-electron.mjs test/chain-run-files-live.test.ts test/claude-streams.test.ts --reporter=default` against `withoutLive` with `runFilesChanged` kept, and `git grep -n 'runFilesChanged' -- apps/desktop/test`
regression: round-1
```

Why it matters: the unit is `withoutLive`, to which the pass added the drop of `runFilesChanged`. H4 of `frame/design.md` says both fields are absent on a stage that ended otherwise than by the daemon's end, and the pass keeps that in code and pins it for `runFiles` alone. The round took `runFilesChanged` out of the fields `withoutLive` drops: every case of the file passed. The case of M8 and L7 reads the chain after it rested (`chain-run-files-live.test.ts:194`), by which time the round that follows the fix pass was listed and `withNewestStage` had dropped the field from the stage before it. The three cases of L3 end a stage that holds `runFiles` alone. The search printed no other reader of the field but `chain-store.test.ts` and `view-line.test.ts`, which call neither unit. Where a later change drops this line, a stage that followed a cut one and then failed keeps "A file that runs changed" on the work item's line after its decision named the files, until the chain lists another stage.

The same break of `withNewestStage` in `chain/store.ts` passed `test/chain-store.test.ts` too. It changes nothing a person gets, since the line reads the newest stage alone, so it is no finding of its own, and the case below holds neither less.

```ts
// apps/desktop/test/chain-run-files-live.test.ts, a case beside the three of L3, or a fourth row of them.
// The daemon ends during a fix pass that wrote a file of the class, as the case of M8 and L7 sets it up.
// The next daemon's fix pass then fails as the first row of L3 fails, so the chain stops at that stage.
const chain = await ended(n); // `n`: the next daemon's client, as in the case of M8 and L7
expect([chain.state, chain.stages.at(-1)?.state]).toEqual(["stopped", "failed"]);
expect(chain.stages.at(-1)).not.toHaveProperty("runFilesChanged");
expect(chain.stages.at(-1)).not.toHaveProperty("runFiles");
```

```aicd
verdict: fixed 2ce009b35
answer: A case ends the daemon during a fix pass that wrote a file of the class, has the next daemon's fix pass fail, and reads neither field on the failed stage. It was seen red on the round's break of `withoutLive`.
location: `apps/desktop/test/chain-run-files-live.test.ts`
```

### 3. No case holds `.zed` in the class

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/run-files.ts:25`, `apps/desktop/test/run-files.test.ts:55`
evidence: executed `node scripts/test-in-electron.mjs test/run-files.test.ts --reporter=default` against `RUN_NAMES` with `".zed"` taken out, and `git grep -c -F -e '.zed' -- apps/desktop/test`
regression: round-1
```

Why it matters: the unit is `RUN_NAMES`, to which the pass added `.cursor` and `.zed`. H1 of `frame/design.md` lists both, and the pass wrote both into the list and into both editions of the rule. With `".zed"` taken out of `RUN_NAMES`, each of the 20 cases of `run-files.test.ts` passed, and the search printed no test file that holds the name. The case of H1 (`run-files.test.ts:55`) and the case of D1 (`:88`) both start from `RUN_NAMES`, so they hold that a name of the list is of the class and stands in the documents, and not that a name of the documents is in the list. `.cursor` is held by the path `.cursor/hooks.json` of the case of N10. A later edit that loses `.zed` passes the suite, and a stage's write of `.zed/tasks.json` then shows on no line and in no decision, while both editions of `docs/architecture.md` say it does. The same holds for the names of the build that no case writes out, `.worktreesetup`, `.bash_profile`, `.bash_login`, `.zprofile`, `.zshenv` and `.zlogin`, which the fix below covers with it.

```ts
// apps/desktop/test/run-files.test.ts, in the case of D1: the names the rule holds are the list, each way.
// The rule's sentence of names runs from "Such a file has a part of its path" to "from its home", and holds
// no other text in backticks but `.git`. The Korean edition's runs from "그런 파일은" to "`.zlogin`입니다".
const named = [...sentence.matchAll(/`(\.[^`]+)`/gu)].map(([, name]) => name).filter((name) => name !== ".git"); // NAME NOT IN TREE: `sentence`, that sentence of `rule`
expect(named.sort()).toEqual([...RUN_NAMES].sort());
```

```aicd
verdict: fixed 2ce009b35
answer: The case of D1 now holds the names in the rule's sentence and `RUN_NAMES` equal, in both editions. It was seen red with `.zed` taken out of the list and with a name added to the list.
location: `apps/desktop/test/run-files.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both answers the finding asked for. The round ran round 1's probe again at the target. Case B, an empty `.vscode/.git` with a changed `tasks.json` and a new `launch.json` beside it, gives `.vscode/launch.json made` and `.vscode/tasks.json changed`, whether the entry was made in the stage or stood before it. A link of the class into the repository's git folder is read by the bytes behind it (`run-files.ts:147`), from the main worktree and from a linked one, by the case at `run-files.test.ts:246`. Case F, a link to a folder outside the worktree, still gives no edit for a change behind it, which both editions of `docs/architecture.md` now say with the reason. The `answer:` lists what the replaced lines handled and says of each that it is dropped or kept; finding 1 is what the first of those drops costs.

```aicd
confirms: round-1#2
```
What holds: the round replaced `spoken("runs", runFilesMark(workItem))` of `apps/desktop/src/renderer/list.ts:184` with a part that holds no words, as round 1 did. The case "draws on a work item's line, from the stages the daemon sends, that its newest stage wrote a file that runs" of `decisions-and-questions.test.ts` failed, and no other case of the two files did.

What matched: the change still does what the issue asks. The name of an allowed write stands before the answer (`daemon-role-sessions.ts:490`), the decision at the stage's end names each edit, and the rule of *Agent adapters* states the choice in both editions.

What matched: a true name is not taken back by another call. `called` of `daemon-chain-stage.ts:300` holds each allowed call's paths by the request's id, and `callFailed` removes one id, so a path that a second allowed call names stays; the first case of L8 holds it with `.mcp.json`. A call the daemon refused was never in `called`. The adapter reports a failure only for a call whose request it holds (`adapters/claude.ts:784`). A command's write of a path whose file tool call failed is not on the line, and it never was the line's to name: *Scope*, *Out* of `frame/design.md` leaves a command's write to the decision at the stage's end. What a call that failed after it wrote does is a row of `## Not judged`.

What matched: a link into the repository's git folder leads the read to each file of that folder but entries named `.git`, up to `READ_BOUND`, and to nothing outside it. Probe N3 made `.vscode` a link to the whole git folder: one commit of the stage gave 13 edits, each loose object among them, in a decision of 740 characters. Probe N4 put a named pipe and a file closed to reading behind such links: the read ended, the pipe held as `no file` and the closed file as `unread`. A read that throws is caught by `runFilesBefore` and `runFilesAfter` and becomes the decision that says the files were not read, so none throws past the stage. Each file is read whole into memory (`run-files.ts:127`, `:156`), so a pack below the bound costs its size in the daemon twice a stage while such a link stands.

What matched: the stored chain. `chainOf` keeps `runFilesChanged` where it is a list of texts and reads any other value as none, `withoutProcess` keeps it on a cut stage, and `CHAIN_FIELDS` of `repositories.ts:292` names it, which `Known` of that file's type makes the typecheck require. A chain of the released build holds neither field and reads as before. What a build before this one does with a field it does not know is the store's own, and the pass adds one name to it. The kept read gained `staged` under the same `form`, so one written before the pass reads as none and the stage takes a new read; no released build wrote one.

What matched: the words agree. The line says "Wrote a file that runs" for `runFiles` and "A file that runs changed" for `runFilesChanged` alone (`view/line.ts:43`), as the row "A line of the inbox" says in both editions of `docs/design.md`. The decision's word for the index is `staged`, its grounds name the index, and both editions of the rule say "in the index or in the branch's tree". Each `to:` and `check:` of `frame/design.md` `## Rule changes` stands in its file, and no `from:` does.

What matched: the merge. `49d2504a6` of the base makes Owlery run `.worktreesetup` only once the person approved its text. This work's rule says of that file "which Owlery runs when it makes a worktree", which leaves the approval out and says nothing false, and the class still holds the name.

The seams of the fix diff and their breaks: the adapter's report of a failed call and the daemon's hand of it to the stage were each broken and each failed its case, the adapter's in `claude-streams.test.ts` and the daemon's in both cases of L8. The two drops of `runFilesChanged` and the list of names are findings 2 and 3. The units the pass added, `failedCallsOf`, `stagedOf` and the link into the git folder, are the build's to break; round 1's close blocks claim the two cases of finding 1 and the case of finding 2 seen red, and claim none for the cases of L7, L8 and N10. Of those, the round's own breaks failed the cases of L8.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` holds the Claude adapter and its reading of the CLI's stream; the pass adds the read of a failed call's result beside the read of a request.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain and what its next daemon does with a cut stage; the pass adds no line to it.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds a role's headless sessions and the answers to their requests; the pass adds the field a stage is told a failed call through.

One subject: `apps/desktop/src/renderer/index.html` holds the window's page and its styles; the pass changes one comment.

One subject: `apps/desktop/test/screenshots-views.ts` holds the views the screenshot run opens; the pass does not change it.

One subject: `apps/desktop/test/view-line.test.ts` holds the cases of `view/line.ts`; the pass adds one of `runFilesMark`.

Case stands: `apps/desktop/test/role-session-run-files.test.ts:73`, printed `gated`. It starts an agent on the person's login, so it runs under `role:run:run-files` alone, and row 3 of `gaps.md` gives it to the orchestrator.

Case stands: `apps/desktop/test/view-line.test.ts:484`, printed `paired` with `apps/desktop/test/pull-request-owed.test.ts:139`. The two hold unlike facts and share the shape of one `expect`.

## Nits

| What differs | Location |
|---|---|
| "The protocol gains one optional field of a working stage (H4)": H4 now holds two, `runFiles` and `runFilesChanged`. In its place: "The protocol gains the two optional fields of a working stage that H4 names". | `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/plan.md` *Operational impact* |
| "a field of a working stage": the same. In its place: "the two fields of a working stage that H4 names". | `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/design.md` *Removes* |
| The `chosen` row on the name at the call says "and the line shows it until the stage ends", and row L8 of `frame/design.md` takes the name back where the call fails. In its place: "and the line shows it until the agent says the call failed or the stage ends". | `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/plan.md` *Alternatives considered* |
| The row for #1094 names #469 as the one that merges first, and the base at the target holds #1094's change, `49d2504a6`. | `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/plan.md` *Overlap with the release* |
| Row 3's `answerer:` opens `before the preflight:` and names no party, where row 2 names the orchestrator after it. | `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the installed Claude Code reports a file tool's call as failed after the call wrote its file, as where something after the write throws, and whether a hook that runs after the tool marks the result as an error. The name would then leave the line while the file stands, until the decision at the stage's end names it. The cases hold a stand-in's stream alone, as row 3 of `gaps.md` says. | `apps/desktop/src/daemon/adapters/claude.ts:288` | the orchestrator: the run on the real path cannot force it, so a reading of the CLI's tools, or a line of its report |
| Where the installed Claude Code puts a worktree it makes for a session started in a linked worktree, and whether a crafter's session can make one. Finding 1 stands on a checkout below `.claude/worktrees/` of the work item's worktree. | `apps/desktop/src/daemon/run-files.ts:136` | the orchestrator, beside the run on the real path |
| The whole suite at the target. The round ran its probes, its breaks and round 1's evidence again. | `gaps.md` row 1 | the orchestrator, by the broad run |
| The run on the real path over the fix pass. | `gaps.md` row 3 | the orchestrator, whose run is under way |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_run_files_2.test.ts --reporter=default`, in `apps/desktop` of the round's clone. The file is kept as `test_tmp_run_files_2.test.ts` of the round's scratch folder. It calls `readRunFiles`, `runFileEdits`, `runFilesBefore`, `runFilesAfter` and `runFilesDecision` in temporary repositories and asserts nothing but that it ran. | Exit 0. N1, a linked worktree at `.claude/worktrees/a`, untracked and ignored: 303 files read, and the edits named are its `.vscode/tasks.json`, `src/a.ts`, `src/b.ts` and the top's `.mcp.json`. N2: 49,802 files read in 7,003 ms; with 400 more, "the worktree holds more such files than Owlery reads, which is 50000 files and 512 MB", and no edit named. N3, `.vscode` a link to the whole git folder and `.mcp.json` one to its `config`, both committed by the probe's own commit: 13 edits, six of them loose objects. N4, a named pipe and a closed file behind links into the git folder: the read ended with `.zed/pipe no file`, `.zed/closed.json unread` and `.zshrc unread`. N5: a mode alone put in the index and a file staged before and staged otherwise are each `staged none`, and each is `committed commit` once a commit takes the index. |
| `find . -path ./.git -prune -o -print` counted, and `du -sm .`, at the top of the branch's worktree | 14,368 entries and 553 MB with the dependencies; 1,995 entries without the two dependency folders. |
| Three breaks at once, each with a case of its own to fail: the call of `session.callFailed` taken out of `daemon-role-sessions.ts:499`, the `call-failed` event taken out of `adapters/claude.ts:784`, and `runFilesChanged` kept by `withoutLive` of `daemon-chain-start.ts:75`; then `node scripts/test-in-electron.mjs test/chain-run-files-live.test.ts test/claude-streams.test.ts --reporter=default`; each line restored after the run. | Exit 1. Failed: both cases of L8, and the adapter's case "reports the request whose call the stream says failed". No case failed for `withoutLive`. |
| `runFilesChanged` kept by `withNewestStage` of `chain/store.ts:15`, then `node scripts/test-in-electron.mjs test/chain-store.test.ts --reporter=default`; restored after the run. | Exit 0: no case failed. |
| `".zed"` taken out of `RUN_NAMES`, then `node scripts/test-in-electron.mjs test/run-files.test.ts --reporter=default`; restored after the run. | Exit 0: no case failed. |
| Round 1's evidence again: its probe file, and the break of `apps/desktop/src/renderer/list.ts:184`, with `node scripts/test-in-electron.mjs test/test_tmp_run_files.test.ts test/decisions-and-questions.test.ts test/view-line.test.ts --reporter=default`; the line restored after the run. | Exit 1. Failed: the case of L5 in `decisions-and-questions.test.ts` alone. The probe printed for B `.vscode/launch.json made` and `.vscode/tasks.json changed` both ways, for F no edit behind the link, and for G `.mcp.json staged none`. |
| `git grep -n 'runFilesChanged' -- apps/desktop/test` and `git grep -c -F -e '.zed' -- apps/desktop/test` | The first: `chain-run-files-live.test.ts`, `chain-store.test.ts` and `view-line.test.ts`. The second: no file. |
| `git grep -n -e 'also where the folder is a repository' -e '저장소여도' -e 'whatever the folder holds: a submodule' -e 'a checkout of its own among them' -- docs apps/desktop/src agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame` | `frame/design.md:52`, `:91` and `:96`, `apps/desktop/src/daemon/run-files.ts:84`, `docs/architecture.md:153` and `docs/architecture.ko.md:153`. |
| `python3 -I test_tmp_rule_changes.py`, round 1's script, with the clone as its one word | Each `to:` and `check:` stands, each `from:` is gone. |
| `node scripts/documents-check.mjs`, at the clone's top | Exit 0. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | The six files of the `One subject:` lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | The two lines of the `Case stands:` lines. |
