# Review round 2: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 1bec4edbb, fixes 7f0df54cd..1bec4edbb
```

A verifying round. `<scratch>` in this record is the round's scratch directory, and `<clone>` is a clone of the target in it. The range holds a merge of the base, `1bec4edbb`, which had no conflict and whose text is another work item's. Finding 1 of round 1 stands deferred to #314.

## Findings

### 1. The policy and the release note name three kinds of program that git's configuration has Owlery's git run, and leave out a fourth, `core.fsmonitor`, which Owlery's reads of the changes run

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:165`, `docs/architecture.md:159`
evidence: executed `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_monitor.mjs` in `<clone>/apps/desktop`, and `git grep -n "fsmonitor" -- docs agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen`
reopens: round-1#2
```

Why it matters: the first *Done when* of issue #314 asks that the policy state what the daemon runs from a worktree outside the sandbox and why, and the decision on `round-1#1` rests on the first pull request saying so. The fix wrote the list of these programs in `docs/architecture.md:159` and `:165`, and gives the ones that sign, change a file and merge. The probe set `core.fsmonitor` to `./scripts/watch`, a tracked script, and had a stage rewrite it. The rewritten script ran at Owlery's read of the changes, at a turn's snapshot, at the commit of a record and at the merge of the base. The rewritten `gpg.program` ran at the last two. The read of the changes and the snapshot are made while a stage works, so this program runs sooner and more often than the three the text names. The search prints only `docs/architecture.md:168` and its Korean twin, which speak of a submodule's configuration alone. So a reader of line 159 or 165, or of the release note, takes it that a read starts nothing a stage wrote. Round 1 named the program outside its findings as read and not run, so the missing kind is not the fix pass's. The listing and the checks, which `round-1#2` was about, are named now, and that part of its close holds.

The code has `-c core.fsmonitor=false` at some of its reads, `planted-gitlinks.ts:72` and `run-files.ts:92` among them. Turning it off at every git in a linked worktree changes no content, since git then looks at the files itself, so the later phase can close this kind without the difficulty a filter has. For this pull request the sentences are enough:

```markdown
docs/architecture.md:159:
and it runs the programs that git's configuration names to sign, to filter, to merge and to watch the files for changes.

docs/architecture.md:165:
Nor does it reach the programs that git's configuration names to sign a commit, to change a file as git stores it or writes it out, to merge a file, and to tell git which files changed (`core.fsmonitor`). They run at Owlery's git in a worktree, the last of them at its reads of the changes too, and one whose command is a file of the tree, or loads one, runs the version a stage wrote before any round reads it.

docs/architecture.ko.md:159:
서명과 필터와 머지와 파일 변경 감시에 쓰도록 git 설정이 이름을 댄 프로그램은 돌립니다.

docs/architecture.ko.md:165:
커밋에 서명하거나, git이 파일을 저장하거나 써낼 때 내용을 바꾸거나, 파일을 머지하거나, 어느 파일이 바뀌었는지 git에 알리도록(`core.fsmonitor`) git 설정이 이름을 댄 프로그램에도 닿지 않습니다. 그런 프로그램은 워크트리에서 Owlery의 git이 돌리고, 마지막 것은 변경을 읽을 때도 돌며, 그 명령이 트리의 파일이거나 트리의 파일을 불러오면 단계가 쓴 판이 어느 회차가 읽기도 전에 돕니다.

changelog.md, the second sentence of the paragraph that opens "A hook that your own commit or push runs":
A program that signs your commits, and one that your configuration names for merging, for changing files as git writes them or for watching which files changed, still run at Owlery's git as you set them.

gaps.md, the bullet that opens "A program that git's configuration names":
**A program that git's configuration names to sign, to filter, to merge or to watch the files, and whose command is a file of the tree or loads one, still runs the version a stage wrote** at Owlery's commit of a record and at its merge of the base, and the last at its reads of the changes too, before a round reads it
```

```aicd
verdict: fixed 1b901c860
answer: `docs/architecture.md:159` and `:165` with both Korean lines (`285151346`), `changelog.md` and `gaps.md` (`1b901c860`) name the monitor, and they name the programs that reach a remote too. Those run at a push: `github.ts#pushBranch`, `github.ts#pushCommit`, `github.ts#remoteBranchHead` and `hand-push.ts#pushWorkItem`, called in a linked worktree at `1bec4edbb`, each ran a `core.sshCommand` and a `credential.helper` that were scripts rewritten in the worktree. The last sentence of line 165 reads "and can do so before any round reads it" in place of the text given, since the pull request stage pushes after the rounds. Two more sentences that list such programs were completed: the one at `docs/architecture.md:467` on what git starts at a commit, with its Korean twin, and *Scope* of `frame/design.md`, which counted three kinds and now names a program of git's configuration as the fourth. The comment that opens `git-hooks.ts` names none of these programs, and the one that opens `bounded-git.ts` names the monitor already. The search prints line 165 with its twin and the judgment row in `frame/plan.md`, both new, line 168 with its twin on a submodule's configuration, which stands, and the paste-ready texts of the round records.
location: `docs/architecture.md:159`, `docs/architecture.md:165`, `docs/architecture.md:467`, `docs/architecture.ko.md:159`, `docs/architecture.ko.md:165`, `docs/architecture.ko.md:467`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:18`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:27`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md:7`
```

### 2. The row that gives the later phase its work names the filter and the merge driver, and not the signing program or the monitor

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:77`
evidence: executed `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_monitor.mjs` in `<clone>/apps/desktop`
```

Why it matters: a framer frames the phase from this row, and it asks about "the filter and the merge driver whose command is a script of the tree". The close of `round-1#1` and `gaps.md` name the program that signs too, which the fix pass ran, and finding 1 adds `core.fsmonitor`. A phase framed on the row would close two of the four, and the pull request that closes #314 would then leave the issue's second *Done when* unmet. #314's comment of 2026-12-30, which the row cites, names the monitor as read and not run, and does not name the signing program.

```markdown
frame/plan.md:77, the first words of the row's judgment:
What becomes of a program that git's configuration names and whose command is a script of the tree: the filter, the merge driver (`round-1#1`), the program that signs a commit (`gpg.program`) and the monitor of files (`core.fsmonitor`, `round-2#1`)? They are no case left out: a phase of their own, whose framer lists every such setting that Owlery's git in a worktree reads,
```

```aicd
verdict: fixed 1b901c860
answer: The row names the filter, the merge driver, `gpg.program`, `core.fsmonitor`, `core.sshCommand` and `credential.helper`, and has the framer list every such setting that Owlery's git in a worktree reads. Its grounds say which run showed each.
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:77`
```

## Confirmations

```aicd
confirms: round-1#3
```
What holds: `docs/architecture.md:162` and `docs/architecture.ko.md:162` except the push of a pull request's branch, and so do the title and the first bold sentence of `changelog.md`. Round 1's searches for the old sentences print nothing. The four acts are counted alike in H1, S5, *Alternatives considered*, line 165 and the opening comment of `apps/desktop/src/daemon/git-hooks.ts`, with `sendMarks` under the fourth.

```aicd
confirms: round-1#4
```
What holds: `apps/desktop/src/daemon/planted-gitlinks.ts#noGitSays` sends the person to the stop first, to a deletion or a putting back next, and to a terminal only to keep the repository or where Owlery cannot read the worktree. The text is shorter than round 1's and says no less. "Owlery's git runs here again" is true: the hold is a read of the worktree at each act, `planted-gitlinks-kept.ts#plantedNow`, and a repository put back reads as it stood, since the read compares the bytes of its settings and hooks. The two sentences are held by exact text in `planted-gitlinks.test.ts:212`, and the act that runs again by `chain-planted-gitlinks.test.ts:177-183`.

```aicd
confirms: round-1#5
```
What holds: `frame/plan.md` *Operational impact* says before its five entries, and `frame/design.md` `## Removes` above its table, which pull request brings what. The two searches print what those sentences say.

```aicd
confirms: round-1#6
```
What holds: the search prints the hook in `record-in-checkout.ts` at a main checkout alone, and none in `loose-records.ts`.

```aicd
confirms: round-1#7
```
What holds: each case holds the next try before it reads. Copies of both cases, with the state sampled for 2.5 s at that point, showed one state each, where round 1 saw the state change three times in 2 s. The narrower conditions are right. In `daemon-word.test.ts` the held `git add` is this work item's, and the other's goes on. In `daemon-route-commit.test.ts` every try has to pass the held read before it writes, whichever read arrived first.

What matched: the merged tree contradicts nothing of this work item. The merge brought the turns of the suite's runs and their sentences in `docs/testing.md`, which name no hook and no git of a worktree.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the nine lines round 1 judged, and none for a case this range adds or changes.

What matched: the case the range adds, "sends the person whose act waits to the stop first…" in `planted-gitlinks.test.ts`, holds the whole of both sentences, which no other case does. It took over the one assertion that the case before it lost.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names the three files round 1 judged, at the same line counts.

Cases that drive another program: `apps/desktop/test/chain-planted-gitlinks.test.ts` "keeps the stop, the record and each git's wait": the presses at :177 to :183 stand on a stopped chain, and each move of the repository on the end of the act before it, shown reached by `ended` at :166 and by the awaited answer of each act; `apps/desktop/test/daemon-word.test.ts` "commits the routing a batch's answer rewrote": the reads at :430 stand on a next try that is held before it stages, shown reached by `next.waiting()` at :429; `apps/desktop/test/daemon-route-commit.test.ts` "takes back the routing and the directory a decla": the read at :153 stands on a next try that is held before it writes, shown reached by `next.waiting()` at :151; none in `apps/desktop/test/planted-gitlinks.test.ts`: awaited functions and git; none in `apps/desktop/test/cut-stage-files.test.ts`: awaited calls of the module and git.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the type check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_monitor.mjs` in `<clone>/apps/desktop`: a worktree whose configuration names tracked scripts as `core.fsmonitor`, `gpg.program`, a `diff.<name>.textconv`, `diff.external` and `core.sshCommand`, each rewritten in the worktree and leaving a mark | Owlery's read of the changes and its snapshot ran the monitor. Its commit of a record and its merge of the base ran the monitor and the signing program. None ran the two programs for a diff. A `git push` from the worktree through `bounded-git.ts#execGit` ran the ssh command. |
| `node scripts/test-in-electron.mjs test/test_tmp_word.test.ts test/test_tmp_route.test.ts -t "commits the routing a batch's answer\|takes back the routing and the directory"` in `<clone>/apps/desktop`, copies of the two cases with the state sampled for 2.5 s while the next try is held | exit 0, 2 passed, and one state in each |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, nine lines, each of them judged in round 1 |
