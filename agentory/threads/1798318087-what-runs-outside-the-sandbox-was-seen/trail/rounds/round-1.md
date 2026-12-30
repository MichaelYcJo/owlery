# Review round 1: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 7f0df54cd against origin/release/next
```

The round reads phases 1 and 2 of `frame/plan.md`. `<scratch>` in this record is the round's scratch directory, and `<clone>` is a clone of the target in it.

## Findings

### 1. A filter or a merge driver whose command is a script of the tree runs the version a stage wrote at Owlery's own commit and at its merge of the base

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-stands.ts:168`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r1.test.ts` in `<clone>/apps/desktop`
```

Why it matters: the second *Done when* of issue #314, in its comment of 2026-12-25, asks that no program a stage wrote runs outside the sandbox by a commit of the daemon's before a round, or the person, has read it. The probe set `filter.fmt.clean` to `./scripts/fmt`, a tracked script, and had a stage rewrite the script. `worktree-stands.ts#commitPaths`, which commits a stage's record, ran the rewritten script, also where `.gitattributes` stood as before. With `merge.m.driver` set to `./scripts/m %A %O %B`, `take-base.ts:113`, `mergeBase`, ran the rewritten driver. The configuration is the person's, and a crafter's command cannot write it, so the state needs a repository that keeps such a script in its tree. A crafter's command can write that script.

No text says this. `docs/architecture.md:174` says that a `.gitattributes` "names a filter whose command only the configuration gives", which is true and leaves out that the command can be a file of the tree. The last paragraph of `changelog.md` says that these programs "still run at Owlery's git as you set them", and names a stage's unread file only for the person's own commit and push. No row of `frame/design.md` *Cases left out* holds the case, and neither #2086 nor the issue's *Left out* item does. The base gives the same, which is no ground, since the issue asks for the change.

The choice is the orchestrator's, and leaving the case out cuts the *Done when*. Turning a filter off is safe only where the base commit's attributes give the record's path no filter: a repository that encrypts through a filter would otherwise commit plain text. A probe shows that git takes `filter.<name>.required=false` and an empty `filter.<name>.clean` through `GIT_CONFIG_COUNT`, and then adds the file without the filter. A merge needs its driver. Where the case is left out, these sentences say so, with a row in *Cases left out* and its home:

```markdown
docs/architecture.md, at the end of the paragraph at line 165:
The rule does not reach the programs that git's configuration names to change a file as git writes it or to merge one. They run at Owlery's git in a worktree, and one whose command is a file of the tree, or loads one, runs the version a stage wrote before any round reads it.

docs/architecture.ko.md, at the end of the paragraph at line 165:
이 규칙은 git이 파일을 쓸 때 내용을 바꾸거나 머지하도록 설정이 이름을 댄 프로그램에는 미치지 않습니다. 그런 프로그램은 워크트리에서 Owlery의 git이 돌리며, 그 명령이 트리의 파일이거나 트리의 파일을 불러오면 단계가 쓴 판이 어느 리뷰 회차가 읽기도 전에 돕니다.

changelog.md, at the end of the last paragraph:
Where such a program is a file of the repository, or loads one, it runs as an agent left it, before a review or you have read it.
```

```aicd
verdict: deferred #314
answer: No code changes here. A later phase of this work item, framed after this pull request merges, closes the case within #314 (`frame/plan.md` *Judgments of the run*, 2026-12-30, and #314's comment of that day). These sentences now say that such a program still runs: the last two of the rule on hooks at `docs/architecture.md:165` and `docs/architecture.ko.md:165`; the clause on `.gitattributes` at `docs/architecture.md:174` and `docs/architecture.ko.md:174`, which points to that rule; the last sentence of the paragraph in `changelog.md` that opens "A hook that your own commit or push runs"; and the bullet of `gaps.md` *Not done* that opens "A program that git's configuration names". They name a program that signs too: in a linked worktree with `gpg.program=./scripts/sign`, `git commit` ran that script of the tree (executed).
```

### 2. The policy and the release note do not say that Owlery still runs the command of `Tests reading paths` outside the sandbox

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:159`
evidence: executed `git grep -n -F "What the daemon runs afterwards is its own process, outside the sandbox" -- docs` and `git grep -n "runListing" -- apps/desktop/src`
```

Why it matters: the first *Done when* of issue #314 asks that the policy state what the daemon runs from a worktree outside the sandbox and why. The sentence the change rewrote at `docs/architecture.md:159` lists the daemon's git and the broad gate. The daemon also runs the command of `Tests reading paths` in the worktree a session writes, at `apps/desktop/src/daemon/daemon-chain-stage.ts:780` and `apps/desktop/src/daemon/chain-command-stages.ts:399`, until phase 3 merges. The sentence also leaves out the programs that sign, filter and merge, which the change relies on elsewhere. `docs/architecture.ko.md:159` has the same list. `changelog.md` names neither this command nor the gate, and only `gaps.md` *Not done* does. A person who reads the release note takes the hooks of their own commit and the three programs for all that still runs.

The text for line 159 also takes in finding 3:

```markdown
docs/architecture.md:159:
What the daemon runs afterwards is its own process, outside the sandbox. Its git runs none of the repository's hooks in a worktree but at the four acts that the rule on hooks below names, and it runs the programs that git's configuration names to sign, to filter and to merge. The command of `Tests reading paths`, whose list a crafter's prompt holds, and the broad gate run the repository's code on files a crafter's commands wrote.

docs/architecture.ko.md:159:
그 뒤에 데몬이 돌리는 것은 데몬 자신의 프로세스이고 샌드박스 밖에 있습니다. 데몬의 git은 아래의 훅 규칙이 드는 네 가지 일에서만 워크트리에서 저장소의 훅을 돌리고, 서명과 필터와 머지에 쓰도록 git 설정이 이름을 댄 프로그램은 돌립니다. crafter의 프롬프트에 실을 목록을 내는 `Tests reading paths`의 명령과 전체 검사는 crafter의 명령이 쓴 파일을 대상으로 저장소의 코드를 돌립니다.

changelog.md, a new last paragraph:
Owlery also still runs two of the repository's own commands in the worktree with your rights: the one that lists the test files a change touches (`Tests reading paths`), and the checks before a pull request. Both run files an agent wrote, and the first runs before a review has read them.
```

```aicd
verdict: fixed ecaf0e260
answer: `docs/architecture.md:159` and `docs/architecture.ko.md:159` list the four acts with hooks, the programs that sign, filter and merge, the command of `Tests reading paths` and each check the daemon runs (`faa57b0f5`), and the last paragraph of `changelog.md` names the listing and the checks (`ecaf0e260`). Wider than the text given in one place: "each check the daemon runs, the broad gate among them", since the gate's step also runs the other checks an inspector module names. The first search prints line 159 as rewritten. The second still prints `runListing` in `gate.ts`, its callers in `daemon-chain-stage.ts` and `chain-command-stages.ts`, and a comment of `build-stages.ts`: that code stands until phase 3.
location: `docs/architecture.md:159`, `docs/architecture.ko.md:159`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:20`
```

### 3. Three sentences say that no git of Owlery's runs a hook in a worktree, and the rule itself excepts the push of a pull request's branch

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:162`
evidence: executed `git grep -n -F -e "A hook runs at no git of Owlery's own in the worktree" -e "which runs none of the repository's hooks in a worktree" -- docs/architecture.md`, `git grep -n -F -e "단계의 기록을 커밋할 때를 포함해 훅을 돌리지 않습니다" -e "워크트리에서 저장소의 훅을 돌리지 않고" -- docs/architecture.ko.md`
```

Why it matters: the change wrote these sentences, and `docs/architecture.md:165`, which it wrote too, says otherwise: "The push of a pull request's branch keeps them too". That push is Owlery's, since line 165 calls only the other three the person's own git. `docs/architecture.md:162` says "A hook runs at no git of Owlery's own in the worktree", and `docs/architecture.md:159` says that the daemon's git "runs none of the repository's hooks in a worktree". `docs/architecture.ko.md:162` and `docs/architecture.ko.md:159` say the same. In `changelog.md`, the title and the first bold sentence say it, and the second bullet excepts the push. The code does what line 165 says. A reader who takes line 162 alone relies on a protection the push does not give. Line 159 is replaced in finding 2.

```markdown
docs/architecture.md:162:
No git of Owlery's own in the worktree runs a hook but the push of a pull request's branch. The commit of the stage's record runs none, so what a stage wrote in a hooks folder does not run before a round reads it, unless the person commits or pushes from the window first.

docs/architecture.ko.md:162:
워크트리에서 Owlery가 스스로 띄우는 git 가운데 훅을 돌리는 것은 PR 브랜치의 푸시뿐입니다. 단계의 기록을 커밋할 때도 훅을 돌리지 않습니다.

changelog.md, the title:
# Changelog: Owlery's own commits, merges and reads run none of a repository's hooks in a work item's worktree

changelog.md, the first bold sentence:
**Git that Owlery starts by itself in a work item's worktree runs no hook now, but for the push of a pull request's branch.**
```

```aicd
verdict: fixed ecaf0e260
answer: `docs/architecture.md:162` and `docs/architecture.ko.md:162` except the push of a pull request's branch (`faa57b0f5`), and so does the first bold sentence of `changelog.md`, whose title now names commits, merges and reads (`ecaf0e260`). The four acts are counted alike in H1, S5 and *Alternatives considered* of the frame, in the opening comment of `git-hooks.ts` and at `docs/architecture.md:165`: the fourth is the push of a pull request's branch, which the pull request stage makes, and `pull-request-send.ts#sendMarks` with a person's later marks. Neither search prints a line.
location: `docs/architecture.md:162`, `docs/architecture.ko.md:162`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:1`
```

### 4. Where Owlery's git waits for a repository a stage left, the window sends every person to a terminal, or names no way on

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/planted-gitlinks.ts:282`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r1.test.ts` in `<clone>/apps/desktop`
```

Why it matters: since this work the window's own commit waits until a Continue is taken, as S10 asks. Before it, the first refused Continue opened that commit. So the sentence of the refused act is now the person's way on, and it fails in two states.

- Where the read names the repository, `noGitSays` says "commit in a terminal any change that keeps the chain from starting". The chain's stop says of the same state "run no git there, in a terminal or an editor, until" the repository is gone or was read, and `noMergeSays` agrees with it. A person who made no such repository, and reads the later sentence, runs `git commit` in the terminal, where git runs what the planted settings name. Deleting the repository is their way on, and the window's commit works again after it. The release note gives this order, and the window does not.
- Where Owlery could not read which repositories stand there, `noGitSays` gives git's words and no way on. `gaps.md` *Not done* says that the way on stands in the chain's stop. That stop ends "Then continue the chain.", which is refused over the uncommitted change, and the window refuses the commit of that change.

The way out exists in both states, a terminal, so nothing is lost. `apps/desktop/test/cut-stage-files.test.ts:617` holds the present words.

```ts
const WAY_ON = "Read the chain's stop once it has stopped, and first do what it says. Where the chain then still does not start over a change no commit holds, commit that change here once the repository is gone, or in a terminal where you keep it, and continue the chain";

export function noGitSays(planted: Planted): string {
  if ("unread" in planted) return `Owlery could not read which repositories stand inside the worktree, so it ran no git that enters one: ${clause(planted.unread)}. Read the chain's stop once it has stopped, and first do what it says. Where the chain then still does not start over a change no commit holds, commit that change in a terminal and continue the chain`;
  return `Owlery ran no git here, since ${namedClause(planted, "it")}, and git runs what the settings of a repository inside the worktree name. ${WAY_ON}`;
}
```

```aicd
verdict: fixed 78797b888
answer: Both sentences of `planted-gitlinks.ts#noGitSays` now name the way on, shorter than the text given. Where the read names a repository: "Read the chain's stop once it has stopped. Delete or put back what it names and you do not keep, and Owlery's git runs here again. Where you keep it, commit in a terminal any change that keeps the chain from starting, and continue the chain". "Put back" stands because the stop has a person delete no repository that stood before the stage. Where the read failed: "Read the chain's stop once it has stopped, commit in a terminal any change that keeps the chain from starting, and continue the chain". A case of `planted-gitlinks.test.ts` holds both by their exact text, and the S10 case of `chain-planted-gitlinks.test.ts` shows that staging in the window works while the repository is out of the worktree. The cases were seen red against `34330ec20`. S10 of the frame, `gaps.md` and `changelog.md` say the same (`ecaf0e260`). The sentence that `trail/phases/phase-2.md:12` gives for a held git is that phase's and no longer HEAD's. Cases that drive another program: `apps/desktop/test/chain-planted-gitlinks.test.ts` "keeps the stop, the record and each git's wait": each press and each read before the last start stands on the chain's stop, shown reached by `ended(c)` at line 166; the moves of the repository at lines 179 and 182 stand on the end of the act before, shown reached by its awaited answer at lines 175 and 181; the last read stands on the chain's rest, shown reached by `ended(c)` at line 187; none in `apps/desktop/test/planted-gitlinks.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: values of functions the case awaits, over git it runs itself.
location: `apps/desktop/src/daemon/planted-gitlinks.ts:285`, `apps/desktop/test/planted-gitlinks.test.ts:212`, `apps/desktop/test/cut-stage-files.test.ts:617`, `apps/desktop/test/chain-planted-gitlinks.test.ts:177`
```

### 5. *Operational impact* and `## Removes` state what phases 3 to 6 will do as done, and the pull request's body copies both

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:61`
evidence: executed `git grep -n "runListing" -- apps/desktop/src`, `git grep -c "OWLERY_GATE_BRANCH" -- apps scripts docs .github`
```

Why it matters: `agentic pr-body` copies *Operational impact* and `## Removes` into the body, and a person who merges acts on it. Five bullets of *Operational impact*, `frame/plan.md:61-65`, say that a check runs in a checkout made for the run, that the gate's record says what it loaded, that a check finds no build folder, that `HEAD` is detached and `OWLERY_GATE_BRANCH` holds the branch, and that the daemon no longer runs `Tests reading paths`. None holds at the target. The second search prints nothing, and the first prints the function and its two callers. The first four rows of `## Removes`, `frame/design.md:202-205`, name code that stands. A person who reads the body would change a check to read a variable nothing sets.

```markdown
frame/plan.md, *Operational impact*, after the bullet "A repository with git hooks":
The next five entries come with the pull requests of phases 3 to 6, and nothing of them holds before those merge: phase 3 for `Tests reading paths`, phases 4 to 6 for the others.

frame/design.md, `## Removes`, above the table:
The first four rows are phase 3's and leave the tree with its pull request. The pull request of phases 1 and 2 removes what the last row names.
```

```aicd
verdict: fixed ecaf0e260
answer: *Operational impact* says before its next five entries that they come with the pull requests of phases 3 to 6 and hold only once those merge, and `## Removes` says above its table whose each row is. The first search still prints the listing's code and the second prints nothing, as the new sentences say.
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:61`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md:202`
```

### 6. Comments the frame marks as rewritten still say that Owlery's commit of a record runs the repository's hooks

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/record-in-checkout.ts:6`
evidence: executed `git grep -n "hook" -- apps/desktop/src/daemon/record-in-checkout.ts apps/desktop/src/daemon/loose-records.ts`
```

Why it matters: `frame/design.md:132` marks these words of `decision-carry-checkout.ts` "rewritten where the folder it commits in is a linked worktree". The text had moved to `record-in-checkout.ts`, and `trail/phases/phase-1.md` says that each such row is rewritten. `record-in-checkout.ts:4-7` says that the commit is made as every commit of Owlery's on a branch is, "with the person's git identity and the repository's hooks". `commitRecord` also commits in a merged work item's worktree, where no hook runs. Its lines 94, 96 and 98 name a hook as what refuses or ends the commit. `apps/desktop/src/daemon/loose-records.ts:81` speaks of a record "whose commit a hook refused" by the chain command, which commits in a worktree. Two other places name hooks and stand: `apps/desktop/src/daemon/cut-commit.ts:598` speaks of the person's own commit, and `docs/architecture.md:496` of the main checkout.

```ts
// record-in-checkout.ts, lines 3 to 7:
// alone. The commit is made as every
// commit of Owlery's on a branch is (`worktree-stands.ts#commitPaths`), with
// the person's git identity, under the daemon's bounds, and nothing is
// pushed. The repository's hooks run at it in a main checkout, and none runs
// in a linked worktree (`git-hooks.ts`). The carry of a decision

// record-in-checkout.ts, the comment of commitRecord:
 * says why, what a program of the commit printed among git's words. It is put back only while the
 * file holds what this call wrote: a record that another party wrote or
 * removed since, as a person who edits it while such a program runs, is left as that
 * party left it, and the error says so (`editedSays`). Either way the change
 * is left out of the index. A commit ended in a hook of a main checkout that
 * runs after it, such as `post-commit`, was made, and stands.

// loose-records.ts:81:
one whose commit was refused is made again by that command
```

```aicd
verdict: fixed 8a0538431
answer: The comments of `record-in-checkout.ts` and `loose-records.ts` say it as the texts given do, in near words. The search still prints two lines of `record-in-checkout.ts` that name a hook, the opening comment and the one of `commitRecord`, and both say that it runs in a main checkout. A search of every comment under `apps/desktop/src/daemon` that names a hook beside a commit, a merge or a push found no other that a worktree makes false. The claim in `trail/phases/phase-1.md:35`, that each row marked `rewritten` is rewritten, was false of this row until now.
location: `apps/desktop/src/daemon/record-in-checkout.ts:4`, `apps/desktop/src/daemon/record-in-checkout.ts:95`, `apps/desktop/src/daemon/loose-records.ts:81`
```

### 7. Two changed cases read the worktree while the daemon's next try of a refused commit can be under way

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-word.test.ts:428`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_word.test.ts test/test_tmp_route.test.ts -t "commits the routing a batch's answer|takes back the routing and the directory"` in `<clone>/apps/desktop`
```

Why it matters: both cases wait until the lists say that a commit was refused, and then read the index and the files. The daemon tries again 200 ms later (`QUICK.wordRetryMs`), and each try holds the files staged until its reset. Copies of the two cases, with the state sampled for 2 s in place of the read, showed it. In "commits the routing a batch's answer rewrote…" both files stood staged at 309 ms to 406 ms, 932 ms to 1,013 ms and from 1,932 ms, and the read after the samples failed with `M  ` for ` M`. In "takes back the routing and the directory a declaration wrote…", `apps/desktop/test/daemon-route-commit.test.ts:149`, the routing stood in the worktree at 221 ms to 331 ms, 767 ms to 887 ms and 1,744 ms to 1,916 ms, where the case expects nothing. A delay of 220 ms before the read passed in the first case, so the read has to land in a span of about 0.1 s. The form stood before this work, and the change rewrote what makes each try fail. The case beside each holds the next try for this reason, `daemon-word.test.ts:387-390` (#586) and `daemon-route-commit.test.ts:122-126` (#580). On a loaded machine the two cases fail with nothing wrong in the app.

```ts
// daemon-word.test.ts, after line 426:
    // The next try is held before it stages the files, so the case reads the index between two tries (#586).
    const next = heldGit(cleanups, given.made.base, '[ "$1" = add ]');
    await c.until(() => (next.waiting() ? true : undefined));
// and after its `signsNoMore();`:
    next.release();

// daemon-route-commit.test.ts, after line 146:
    // The next try is held at its first read of the worktree once a try has reset what it staged, as in the case above (#580).
    const reset = join(made.base, "a-try-reset");
    const next = heldGit(cleanups, made.base, `{ [ "$1" != reset ] || touch '${reset}'; [ "$1" = rev-parse ] && [ "$2" = --git-path ] && [ -e '${reset}' ]; }`);
    await c.until(() => (next.waiting() ? true : undefined));
// and after its `signsNoMore();`:
    next.release();
```

```aicd
verdict: fixed 5e06bcdaf
answer: Each case holds the next try before it reads the worktree. Two holds are narrower than the texts given. In `daemon-word.test.ts` only the `git add` of the work item the case reads is held, since the other work item's `git add` could be held while a try of this one is under way. In `daemon-route-commit.test.ts` the hold also waits until no routing stands, since another read of the worktree can come between a try's reset and its removal of the routing. Sampled every 20 ms for 2 s before the read, the state stayed one in both cases with the hold, and changed in both without it. The other cases that wait for a refused commit read nothing a try changes, or have the next try a minute away. Cases that drive another program: `apps/desktop/test/daemon-word.test.ts` "commits the routing a batch's answer rewrote": the reads at lines 430 to 432 stand on a refused try that ended and a next one not begun, shown reached by `rests` at line 426 and `next.waiting()` at line 429; the reads at lines 437 to 439 stand on the commit, shown reached by the wait at line 436; those at lines 442 and 443 stand on the other work item's commit, shown reached by the wait at line 441; `apps/desktop/test/daemon-route-commit.test.ts` "takes back the routing and the directory a declaration wrote": the read at line 153 stands on a try that took its routing away and a next one not begun, shown reached by `next.waiting()` at line 151; the reads at lines 157 to 160 stand on the commit, shown reached by the wait at line 156.
location: `apps/desktop/test/daemon-word.test.ts:427`, `apps/desktop/test/daemon-route-commit.test.ts:147`
```

## Confirmations

What matched: the change does what #314's reopened half asks for hooks. Each start of git under `apps/desktop/src/daemon` asks `apps/desktop/src/daemon/git-hooks.ts`, read at each start, and the four places that say `hooks: "kept"` are `hand-commit.ts#commitStaged`, `hand-save.ts#commitOne`, `hand-push.ts#pushWorkItem` and `github.ts#pushCommit`. The programs of finding 1 are the part that is not met.

What matched: the planted repository of the issue's comment stays held after a refused Continue. `apps/desktop/src/daemon/planted-gitlinks-kept.ts#whyStartStops` lets go of nothing, and `dropsStood` is called in `daemon-chain-start.ts#beginChain` in the same turn as the write of the chain as `running`, and in `#startInspection` where the press rests on the hold of its request.

What matched: the *Scope* is built and nothing beside it. Phases 1 and 2 are items 1 and 2, S1 to S12, H1, R1 and R4, but for what the findings name. The rule stands in a module of its own, and each other file calls it.

What matched: the rows of `## Rule changes` for phases 1 and 2 stand in the documents, and both editions of `docs/architecture.md`, `docs/aicd.md`, `docs/product.md` and `docs/design.md` say one thing. Findings 1 to 3 hold in both editions.

What matched: the choices the frame left to the build hold. Each start gives its folder, and no caller decides the rule. The names of configured hooks are read once for each state of the files git named, `git-hooks.ts#readListing`. The signing program stands for a hook, and git starts it at the same commit.

What matched: a repository inside the worktree runs none of its own hooks at Owlery's git. The probe set `core.hooksPath` and a named hook in a submodule: a `git status` by hand ran both, and Owlery's commit of a record, read of changes, snapshot, staging and merge ran none.

What matched: what the changed tests no longer hold cannot happen. `chain-stage-recorded.test.ts` and `daemon-wait-word.test.ts` dropped the change a program stages during Owlery's commit. Git holds the lock of the index while it signs, and no hook runs there.

What matched: each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` was judged, and each case stands:

- `gated` `role-session.test.ts:759`: the scripts `role:refusal` and beside it run it on the real path, and it needs the real command line tool.
- `unasserted` `finding-step-merge.test.ts:16`: its assertions stand in the walk of `heavy-merge-cases.ts` that it calls.
- `paired` `chain-build-cut.test.ts:109`, `chain-frame-cut.test.ts:97` and `chain-inspection-cut.test.ts:67`: one refused commit for each of three stages, whose records and subjects differ.
- `paired` `chain-route-left.test.ts:107`, `chain-stage-cut.test.ts:62` and `chain-judgment-cut.test.ts:213`: the daemon's end between the file and the commit, for the route, a stage and a ruling, each kept by a writer of its own.
- `paired` `chain-judgments.test.ts:104` and `comment-stages.test.ts:161`: a record written back, for a round and for a batch of comments.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` the start of a chain, whose Continue now lets go of the record as the chain starts.

One subject: `apps/desktop/src/daemon/github.ts` Owlery's runs of `gh` and of the git beside them, which now ask the rule on hooks at their one start.

One subject: `apps/desktop/test/role-session.test.ts` the runs of the real command line tool against a stand-in model, whose hook part went to `role-session-hooks.ts`.

Cases that drive another program: `apps/desktop/test/chain-branch-name.test.ts` "stops the chain with git's reason before any sta": the presses at :105 and the start at :179 stand on a chain that stopped, or on the program's own file, shown reached by the chain's answer at :110 and :116, and `until` at :179; `apps/desktop/test/chain-build-cut.test.ts` "stops the chain with git's words where it is ref": the second start at :116 stands on a stopped chain, shown reached by `c.chain` at :114, and `ended` at :117; `apps/desktop/test/chain-cut-files.test.ts` "stands written in the worktree's record where th": the read of the record stands on a chain that ended, shown reached by `atEnd` at :200; `apps/desktop/test/chain-failed-questions.test.ts` "stand in the worktree's record where a signing p": the daemon's close at each cut stands on a program that holds the commit, shown reached by `until` on the program's file at :146, :226, :249 and :274; `apps/desktop/test/chain-failed-steps.test.ts` "are committed once by the next daemon, with no s": the daemon's close stands on the held commit, shown reached by `until` at :111, and `until` at :117 for the next daemon; `apps/desktop/test/chain-frame-cut.test.ts` "stops the chain with git's words where it is ref": the second start at :104 stands on a stopped chain, shown reached by `c.chain` at :102, and `ended` at :105 and :133; `apps/desktop/test/chain-gate-leftovers.test.ts` "are named in the daemon's log where the daemon c": the read of the log stands on the line itself, shown reached by `until` at :422; `apps/desktop/test/chain-inspection-cut.test.ts` "stops the chain with git's words where it is ref": the second start at :74 stands on a stopped chain, shown reached by `c.chain` at :72, and `ended` at :75; `apps/desktop/test/chain-judgment-cut.test.ts` "is committed once by the next daemon where the f": the daemon's close stands on the held commit, shown reached by `until` at :438 and :441, and the chain at :224 and :446; `apps/desktop/test/chain-judgments.test.ts` "writes the round record back as committed where": the read of the record at :113 stands on a stopped chain, shown reached by `c.chain` at :112; `apps/desktop/test/chain-merge-cut.test.ts` "is committed once by the next daemon, which star": the close at :63 stands on a stopped chain, shown reached by `first.chain` at :62; the two other cases by `c.chain` at :84 and :95; `apps/desktop/test/chain-planted-gitlinks.test.ts` "keeps the stop, the record and each git's wait w": the refused Continue and the window's commit stand on a stopped chain, shown reached by `ended` at :166, and the daemon's answer to each press; the two other cases by `ended` at :133 and :194; `apps/desktop/test/chain-pull-request-merge.test.ts` "merges nothing the person delegated while the co": the change of the pull request stands on a commit the program holds, shown reached by `until` on the program's file at :186, :293, :331, :434 and :495, each before the act after it; `apps/desktop/test/chain-role-signing.test.ts` "are told in one heavy decision of the first such": the read of the decision stands on the end of the chain, shown reached by `ended` at :82, and `until` at :90; `apps/desktop/test/chain-route-left.test.ts` "is committed once by the next daemon where the f": each start stands on a chain that stopped or parked, shown reached by `c.chain` at :114, :123, :139, :153, :184 and :200; `owed` at :229 ends before its read; `apps/desktop/test/chain-run-files.test.ts` "keeps the name once where git refuses the stage'": the second start stands on a stopped chain, shown reached by `c.chain` at :137, and `until` at :140; `apps/desktop/test/chain-session-away.test.ts` "takes no word and commits no change of the route": the presses at :283 stand on a stopped chain, shown reached by `c.chain` at :280, and `until` at :285 for the change of the route; `apps/desktop/test/chain-session-commits.test.ts` "is given back by the commit of the failed stage": the read of the branch stands on a stopped chain, shown reached by `c.chain` at :148; `apps/desktop/test/chain-session-records.test.ts` "stands in no commit that git refused and the nex": the second start stands on a stopped chain, shown reached by `c.chain` at :134, and `until` at :136; `apps/desktop/test/chain-stage-cut-worktree.test.ts` "leaves each of its steps once where a word of th": the daemon's close stands on the held commit, shown reached by `until` at :105 and :130; `apps/desktop/test/chain-stage-cut.test.ts` "stays kept over a daemon that closed while git h": the daemon's close stands on a commit the signing program holds, shown reached by `until` on the program's process at :87 and :97; `apps/desktop/test/chain-stage-questions.test.ts` "stop the chain with the same sentence at the nex": the second start stands on a stopped chain, shown reached by `c.chain` at :213 and :364; `apps/desktop/test/chain-stage-recorded.test.ts` "is committed by the next start as the program th": the next start stands on a chain that ended, shown reached by `ended` at :59, :97 and :136; `apps/desktop/test/chain-stage-refused.test.ts` "keeps the person's word on its step, given while": the word at :78 stands on a commit the program holds, shown reached by `until` on the program's file at :76; the other cases by `c.chain` at :47 and `ended` at :97 and :122; `apps/desktop/test/chain-word-during-build.test.ts` "lets the build go on, stands marked as not commi": the end of the build's session stands on the refused word in the lists, shown reached by `until` at :257 in the session, `until` at :265 before the start; `apps/desktop/test/comment-stages.test.ts` "writes the batch's record back as committed wher": the read of the record at :172 stands on a stopped chain, shown reached by `c.chain` at :171; `apps/desktop/test/cut-files-merge.test.ts` "asks no merge where the chain told it while GitH": the merge's answer stands on the chain's end, shown reached by `until` at :116 and :118, and `c.chain` at :119; the press at :199 by its own answer; `apps/desktop/test/daemon-branch-making.test.ts` "is owed where git was ended with the worktree no": the read of the lists stands on a git the daemon ended, shown reached by `c.message` at :100 and `until` at :104; the other cases by the answer of the act, and `until` on the stand-in's file at :139, :153 and :169; `apps/desktop/test/daemon-branch-name.test.ts` "is tried at once, before the wait after a failur": the press stands on a commit that was refused, shown reached by `rests` at :82; the other cases by `rests` at :65, :107, :120 and :135; `apps/desktop/test/daemon-bring-up.test.ts` "takes back a merge whose commit the program that": the read of the branch stands on the answer, shown reached by `c.message` at :551, `c.chain` at :552 and `until` at :559; `apps/desktop/test/daemon-creation-issues.test.ts` "undoes a creation from an issue whose commit the": the read of the branches stands on the daemon's refusal of the creation, shown reached by `c.message` at :312, :330, :342, :353, :367, :382, :392, :403, :479, :492 and :512; `apps/desktop/test/daemon-late-reversals.test.ts` "names the issue where it was opened and the sign": the read of the words stands on the answer to the press, shown reached by `carried` at :306 and :310; `apps/desktop/test/daemon-line-comments.test.ts` "refuses a send with the daemon's sentence and ke": the read of the worktree at :330 stands on the refusal of the send, shown reached by `sent` at :329, which returns at the answer; `apps/desktop/test/daemon-merge-pass-left.test.ts` "leaves the merge, and the record of a repository": the read of the record stands on the end of the chain, shown reached by `c.chain` at :127; `apps/desktop/test/daemon-open-pull-request.test.ts` "is refused at each press while the signing progr": the press stands on the refused commit in the lists, shown reached by `until` at :731 in `waiting`; the case at :702 by the same wait; `apps/desktop/test/daemon-release-left-out.test.ts` "ships beside the delegated work whose committed": the read of the name at :151 stands on the program's file, shown reached by `message` and `until` in `renamed`, and `until` at :151; `apps/desktop/test/daemon-release-settle.test.ts` "holds before it opens the release's pull request": the read of the close stands on what the lists say, shown reached by `until` at :435 and :456, and the wait for the refusal at :505; `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits the second of two changes alone where th": the second change stands on a commit the program holds, shown reached by `until` at :203 and :211; `apps/desktop/test/daemon-route-commit.test.ts` "takes back the routing and the directory a decla": the read at :149 stands on the time between two tries, shown reached by nothing: finding 7; the other cases by `heldGit` at :125, and `until` on the program's file at :165, :195, :270, :296 and :330; `apps/desktop/test/daemon-route-work-item-panes.test.ts` "sends the stored answer as the work item's route": the press at :113 stands on the refused commit in the lists, shown reached by `until` at :101 and :107; `apps/desktop/test/daemon-stage-turn.test.ts` "is said lost no more once a read gives it back t": the start stands on what the lists say, shown reached by `c.message` at :375 and `until` at :377; `apps/desktop/test/daemon-stay-acts.test.ts` "finishes the commit of a person's word that was": the client's leave stands on a commit the program holds, shown reached by `signer.reached()` at :163, and `staysUntil` at :165; `apps/desktop/test/daemon-unruled-questions.test.ts` "stands in the record with the rest of what the s": the press at :76 stands on a stopped chain, shown reached by `c.chain` at :64 and :110, and `until` at :289 and :367; `apps/desktop/test/daemon-wait-word.test.ts` "puts both files back where the program that sign": the read of both files at :180 stands on the answer to the word, shown reached by `stood.word` at :179; the two other cases by the same answer; `apps/desktop/test/daemon-word.test.ts` "commits the routing a batch's answer rewrote wit": the read at :428 stands on the time between two tries, shown reached by nothing: finding 7; the other cases by `heldGit` at :389, and `until` on the program's file at :333, :470, :488 and :512; `apps/desktop/test/finding-step-merge.test.ts` "goes out over a head whose record holds two find": the count of merges stands on the daemon's read of the lists, shown reached by `until` at :24; `apps/desktop/test/heavy-merge-mended.test.ts` "a delegated merge held on what a commit, a mended": the presses stand on the lists' hold, shown reached by the waits of `heavy-merge-cases.ts#walked`; `apps/desktop/test/merge-ask.test.ts` "merges nothing where the program that signs it h": the merge at :125 stands on a commit the program holds, shown reached by `until` on the program's file at :122, :271 and :292; `apps/desktop/test/pull-request-left.test.ts` "sends nothing while that commit cannot stand, wi": the read of the calls to GitHub stands on what the lists say, shown reached by `until` at :120; `apps/desktop/test/reversal-merge.test.ts` "waits while no commit holds the reversal, for th": the read of the calls to GitHub stands on the hold in the lists, shown reached by `until` at :44 and :48; `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model, at n": the daemon's commit in `role-session-hooks.ts` stands on the branch the daemon makes, shown reached by `until` in `role-session-hooks.ts#expectNoHookRan`, and `until` at :918 to :920; `apps/desktop/test/watch-merge-unread.test.ts` "follows a branch renamed while the reads fail an": the rename stands on a failed read in the lists, shown reached by `until` at :123, :183, :189 and :198; `apps/desktop/test/watch-merge-waits.test.ts` "is the person's while the program that signs it": the program's next words stand on the hold in the lists, shown reached by `refused` at :121 and `until` at :126; the other cases by `until` at :99, :215, :251, :293 and :372; `apps/desktop/test/work-item-menu.test.ts` "says in the view that the branch's new name in r": the press stands on what the window's lists hold, shown reached by `until` at :486, :589 and :597; none in `apps/desktop/test/cut-stage-files.test.ts`: awaited calls of the module in the case's own process, and git, `apps/desktop/test/release-settle-worktree.test.ts`: awaited calls and git, `apps/desktop/test/branch-making.test.ts`: the making of a branch in the case's own process, with a stand-in git whose file `until` waits for, `apps/desktop/test/chain-command-comments.test.ts`: the chain command, which ends before each read, `apps/desktop/test/chain-command-left.test.ts`: the same, `apps/desktop/test/chain-command-loose-records.test.ts`: the same, `apps/desktop/test/chain-command-ruling.test.ts`: the same, `apps/desktop/test/chain-command-stages.test.ts`: the same, `apps/desktop/test/gate-failure-stages.test.ts`: an awaited call and git, `apps/desktop/test/git-hooks.test.ts`: awaited calls and git, and a git the case ends at its limit, `apps/desktop/test/index-copy.test.ts`: a stand-in git whose file `until` waits for, `apps/desktop/test/merge-pass-stages.test.ts`: an awaited call and git, `apps/desktop/test/merge-take-back.test.ts`: awaited calls and git, `apps/desktop/test/planted-gitlinks.test.ts`: awaited calls and git, `apps/desktop/test/settle-removal.test.ts`: an awaited call and a stand-in git, `apps/desktop/test/stage-commit-kept.test.ts`: awaited calls and git, `apps/desktop/test/stages-before-build.test.ts`: an awaited call and git, `apps/desktop/test/screenshots.test.ts`: the pictures of the window, whose changed words come from `screenshots-scene.ts`, `apps/desktop/test/chain-work-item.ts`: a helper that sets the signing program, `apps/desktop/test/cut-daemon-run.ts`: a helper whose `holdsCommitOf` waits for the stand-in's file, `apps/desktop/test/cut-stages.ts`: texts of the cut stages, `apps/desktop/test/daemon-run.ts`: a stand-in git's list of runs, less the read of the hooks' names, `apps/desktop/test/hanging-hook.ts`: a stand-in git and the files it writes, `apps/desktop/test/heavy-merge-cases.ts`: the walk that stops the signing before its last step, `apps/desktop/test/release-settle-world.ts`: a stand-in git that refuses by its input, `apps/desktop/test/role-session-cases.ts`: the commands the stand-in model gives, `apps/desktop/test/role-session-hooks.ts`: the part of `role-session.test.ts` named above, `apps/desktop/test/screenshots-app.ts`: a helper that sets the signing program, `apps/desktop/test/screenshots-scene.ts`: texts of the scenes, `apps/desktop/test/screenshots-views.ts`: texts of the views, `apps/desktop/test/signing-program.ts`: the program itself, `apps/desktop/test/watch-merge-cases.ts`: a stand-in's own commit, now made unsigned.

## Nits

| What differs | Location |
|---|---|
| H1 names four acts that keep the hooks. A fifth is built: the send of a person's marks to an open pull request, `pull-request-send.ts#sendMarks`, which goes through the same push. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md:81` |
| The bullet on a repository with git hooks does not say that `post-checkout` no longer runs where git makes the work item's branch inside the worktree. The changelog says it. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md:60` |
| No row names `docs/product.md` or `docs/aicd.md`, which the build rewrote and had to. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the hooks at the person's own acts, at the pull request's push, in the gap before a deletion, an archive and a push by hand, and at a restore may stay as they are. The issue's own *Left out* item of 2026-12-27 excepts them and names #2086, so the round raised none. Whether that item is within what the owner handed over is not read here. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/design.md` *Cases left out* | the orchestrator |
| The rows on the chain command's `gate` and on a package store, and S13 to S31, which phases 3 to 6 build. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/frame/plan.md` *Phases* | the rounds of those pull requests |
| The run on the real path, `pnpm --filter @owlery/desktop run role:refusal:crafter:build`, which ran beside this round. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the orchestrator |
| The whole suite, the lint and the type check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r1.test.ts` in `<clone>/apps/desktop` | exit 0, 4 passed. A stage's version of a filter's script ran at `commitRecords`, with and without a change of `.gitattributes`. A stage's version of a merge driver ran at `mergeBase`. A submodule's hooks ran at a `git status` by hand and at none of five acts of Owlery's. `noGitSays` printed the two sentences of finding 4. |
| `git add` in a repository of `<scratch>` with `filter.fmt.clean` empty and `filter.fmt.required=false` through `GIT_CONFIG_COUNT` | exit 0, and the filter did not run |
| `node --experimental-transform-types test_tmp_look.mjs` in `<clone>/apps/desktop`, with `core.hooksPath=hooks` and a named hook in the person's own configuration, over `submodule-look.ts` as it is and with its hook environment taken out | `lookInside` ran no hook in either, and a `git add` by hand in the submodule ran both. So the change there is a guard, and no case can fail without it in this state. |
| `node scripts/test-in-electron.mjs test/test_tmp_word.test.ts -t "commits the routing a batch's answer"` in `<clone>/apps/desktop`, with 220 ms before the case's read | exit 0, 1 passed |
| the same two cases with the state of the worktree sampled for 2 s before the read | exit 1, 1 failed and 1 passed: the spans of finding 7, and `daemon-word.test.ts`'s read of the index failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, and it names the three files of the *One subject* lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, and it prints the lines judged under *Confirmations* |
