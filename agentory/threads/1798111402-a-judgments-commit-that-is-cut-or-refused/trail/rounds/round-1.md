# Review round 1: 1798111402-a-judgments-commit-that-is-cut-or-refused

```aicd
target: 2f98153cb against release/next
```

## Findings

### 1. A person who changes the route's rows in a left judgment has the change committed as the orchestrator's judgment

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/route-left.ts:47`, `docs/architecture.md:550`, `docs/architecture.ko.md:550`, `agentory/threads/1798111402-a-judgments-commit-that-is-cut-or-refused/changelog.md:6`, `agentory/threads/1798111402-a-judgments-commit-that-is-cut-or-refused/frame/design.md:36`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_pure.test.ts test/test_tmp_chain.test.ts` (probes P2 and P3), and `git grep -n "whole text is what\|every byte of it\|글 전체가\|differs from H1 in any byte" 2f98153cb -- docs apps/desktop/src apps/desktop/role-bundle agentory/threads/1798111402-a-judgments-commit-that-is-cut-or-refused`
```

Why it matters: the `route` block of a routing holds the day, the commit read and the grounds, and not the route. `routingLeft` reads the route from the `Review` and `Inspection` rows of the worktree's own text and writes the head's text again with it. So an edit of those two rows alone, to any other route the orchestrator judges, always reads as Owlery's.

In probe P3 a hook refused the commit of a judgment of `direct`. The person then changed `Inspection` from `none` to `the inspector`, left it uncommitted and pressed the start. The chain did not stop. It committed the edit under "chore: record the orchestrator's judgment of the work item's route", ran the gate and an inspection, and opened the pull request. The committed `decisions.md` still says that the orchestrator judged that no review round, broad gate or inspection runs. In a pane, `owed` names the person's route in `left` and says that the orchestrator judged it.

The person's route is the one that runs, so no work is lost. The records name the wrong author, though, and the texts say the opposite. S4 promises the stop for "a left judgment that a person then edited". The rule in both editions says that any other uncommitted change is a person's and is not committed, and that the judgment stands "in its `route` block". The changelog tells the person that their uncommitted edit still stops the chain. `frame/plan.md` *Alternatives considered* accepts that an edit which gives Owlery's own text is committed as Owlery's, and does not say that these are the two rows a person would change. S4's cases edit `Merge`, a row the judgment never writes.

The part a script can tell exactly is small: a look step or a route question in `decisions.md` names the route judged, and a judgment with neither says it nowhere. So the fix below states the exception. If the owner wants the stop, the block has to name the route, which is a change of its form for the framer. The search is on the words of the fact, so it is a sample. The fix pass owes the same exception in the doc comment of `routingLeft`, in S4 and in H1, and a case in `apps/desktop/test/route-left.test.ts` that holds it.

```text
docs/architecture.md, after "stops with a sentence that names the file before it starts a session for the judgment.":
The `route` block does not name the route, which the `Review` and `Inspection` rows alone hold. So a left judgment whose two rows a person changed to another route the orchestrator judges is committed as it stands too, with that route.

docs/architecture.ko.md, at the same place:
`route` 블록은 경로를 적지 않고, 경로는 `Review`와 `Inspection` 행에만 있습니다. 그래서 남은 판단의 그 두 행을 사람이 orchestrator가 고를 수 있는 다른 경로로 고쳤으면, 체인은 그것도 그 경로로 있는 그대로 커밋합니다.

changelog.md, at the end of the second item:
One edit does not stop it: where the uncommitted file already held the orchestrator's judgment and you changed only its `Review` and `Inspection` rows to another route, Owlery commits the file with your route.
```

```aicd
verdict: fixed b7a4911d8
answer: The texts state the exception, and the block's form is unchanged. The wording is wider than the one proposed: the day, the commit read, the grounds and the models are read back from the uncommitted file as the route is, so an edit of the grounds alone is committed too. Both editions of the rule, the changelog's second item, the doc comment of `routingLeft`, and S4, H1 and the two `add` items of `frame/design.md` say so. The new case in `route-left.test.ts` changes the route, the grounds, the day and the commit read each alone, and expects a judgment with the person's value. It failed with the route written into the grounds by `judgedRoutingText`, which is what a block that names the route would do. The finding's search, run again over the tree, still prints both editions, the changelog, S4 and the two `add` items, which now hold the exception beside the matched words. It also prints this record, and `docs/design.ko.md:541`, which is about comments on a pull request.
location: `docs/architecture.md:550`, `docs/architecture.ko.md:550`, `agentory/threads/1798111402-a-judgments-commit-that-is-cut-or-refused/changelog.md:6`, `agentory/threads/1798111402-a-judgments-commit-that-is-cut-or-refused/frame/design.md`, `apps/desktop/src/daemon/route-left.ts:42`, `apps/desktop/test/route-left.test.ts:107`
```

### 2. Where another commit takes a cut judgment to the branch before its questions were written, the route is never asked and the record says that no judgment was owed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/stages-before-build.ts:86`, `apps/desktop/src/daemon/stages-before-build.ts:382`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts -t 'P4|P5'` (probe P5)
```

Why it matters: `recordRouteJudgment` writes `routing.md` first and `decisions.md` second. `commitLeftRoute` completes an end between the two only while the head does not hold the judgment. A commit of a person's word carries `routing.md` wherever it differs from the head (`apps/desktop/src/daemon/daemon-word.ts#WordSubject.routingOwed`), and so does a person's own commit of the file.

Probe P5 built that tree for a work item made from an issue in a request. The next daemon asked nobody. It committed the block `batch: none` with the grounds "No step before the build asked the person: the records owed no judgment of the route and no frame", ran the gate and the inspection, and opened the pull request. That sentence is false, and nothing tells the person that the route was judged without the question they were owed. A judgment of `direct` loses its look step the same way, by reading.

The window is two writes that follow each other in one act, or a second write that fails, as on a full disk, so it is rare. The base has the same loss at this commit. `trail/phases/phase-2.md` names the limit, and no record a later step acts on does. The fix is worth making here only if it stays small, and it can be put off.

```text
In stages-before-build.ts#recordNoBatch, take the standing and the skeleton. Where the routing the head holds
has a judged `route` block, the routing names no framer and the head holds the directory's issue.md, write the
route question and the questions of a model (routeQuestion and modelQuestions, over the head's routing) through
withBatchQuestion, in place of withNoBatch. The next turn then reads an open question and parks.
routeAsks cannot be called as it is: it gives nothing once standing.left.judged is not null.
This leaves the look step of a judged direct unrestored.
```

```aicd
verdict: deferred #1959
answer: Not fixed here. The loss needs another commit to take the judgment to the branch between the two writes, and the base has it too. The commit of a branch's new name in #1959 is such a commit, so the second phase of #1959 meets the same tree and writes the missing questions and the look step there, as `frame/plan.md` *Judgments of the run* states.
```

### 3. No case fails when the daemon's commit of a left judgment stops waiting for the worktree's turn

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-run.ts:398`, `apps/desktop/test/chain-route-left.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/chain-route-left.test.ts` and `node scripts/test-in-electron.mjs test/stages-before-build.test.ts` with `, this.turnOf(held.item)` taken out of the call of `commitLeftRoute`
```

Why it matters: S5 promises that an edit saved while the commit waits for the worktree's turn is neither committed nor written over. Its case gives `commitLeftRoute` a turn of its own, so it holds the function and not the chain's call. With the argument taken out of the call, both files pass, 7 and 25 cases. The daemon would then run this commit beside a push, a commit of a person's word or one of the Changes tab in the same worktree, and git's index lock would refuse one of them. The build's break of this line takes the whole call out, which is another fault.

```text
A case in chain-route-left.test.ts, on one daemon: refuse the first judgment's commit with refuseOnce, so a
judgment is left. Start a push of the person's behind a pre-push hook that waits on a file, as the S10 cases of
chain-judgment-cut.test.ts hold the turn. Start the chain, wait until it reads `running`, edit the `Merge` row
of routing.md, then let the push go. Expect the chain `stopped` with "holds a change no commit holds", the
branch's head where it stood and the file as the person left it.
See it red with `, this.turnOf(held.item)` taken out of the call. The start itself takes the turn
(daemon-chain-start.ts#beginChain), so the push has to be asked for after the chain reads `running`, for which
the chain may need a wait of its own before the commit.
```

```aicd
verdict: fixed 0f2983a01
answer: A case of `chain-route-left.test.ts` holds the chain's call, with no change of the app's code. The window is held by a stand-in `git` (`heldGit` of `chain-run.ts`), which stops the chain at its read of `issue.md`, after it read the left judgment and before its commit asks for the turn. The person's push then takes the turn behind a waiting `pre-push` hook, and the chain is let go. The case expects no commit for a second while the push stands, saves an edit of the `Merge` row, ends the push, and expects the stop, the head unmoved and the file as the person left it. With `, this.turnOf(held.item)` taken out of the call it failed: a commit was made beside the push.
location: `apps/desktop/test/chain-route-left.test.ts:154`
```

## Confirmations

What matched: the change does what #1941 and #1942 ask. A cut judgment of the route is committed at the next start with no session, a person's edit is never overwritten, and a word given on a judgment whose commit fails stays; read in `apps/desktop/src/daemon/stages-before-build.ts:456` and `apps/desktop/src/daemon/record-judgment.ts:55`, and the cases of S1 to S4 and S6 in `apps/desktop/test/chain-route-left.test.ts` passed under the break of finding 3.

What matched: what worked before still works. The refactor of `recordRouteJudgment` keeps its order of writes and its refusals, and the take-back of a decision whose step was not written stays, read against the merge base.

What matched: no judgment Owlery writes was read as a person's. Probe P1 made 6251 judgments the way the writer does, over random grounds, models, line ends and a second judgment, and `routingLeft` found each with its route.

What matched: the answers start a cut chain that rests `parked`. `startsAtTurn` starts it after a batch and `resumeChain` after a question outside one, and probe P4 answered another route while a hook held the answer's commit for 4 seconds: the start waited for that commit and ran the answered route.

What matched: a judgment met by the pane and the daemon at once is committed once. Each reads the file again before its commit, and `apps/desktop/src/daemon/worktree-stands.ts:284` takes a commit with nothing left to carry as done. The one git's index lock refuses says so, and its next run finds nothing left; this one was read and not run.

What matched: both editions of `docs/architecture.md` say one thing, and the items of `## Rule changes` stand in them as the design gives them.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it grew by the one call and its comment, and still holds the chain's turn and its stages.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` it grew by comment lines alone, and still holds how a chain starts and starts again.

One subject: `apps/desktop/test/chain-judgments.test.ts` it grew inside cases it already held, on the chain's judgments.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` it grew by expectations on the bundle's texts, which is all it holds.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, a pair: the `SIGKILL` cases of `apps/desktop/test/chain-judgment-cut.test.ts:210` and `apps/desktop/test/chain-route-left.test.ts:106`. Both stand. The first ends a process in the commit of a settlement, found in `decisions.md` by its blob, and the second in the commit of a route, found in `routing.md` by its text. The finders and the commits are different code, and the shared set-up stands in `apps/desktop/test/killed-commit.ts`.

The choices the build took in the `left to the build` rows hold: the names and their sharing, the wording of the look step and of H3's sentences, and the places of the cases. `route` reads the owed step before it refuses a missing file, which names the more useful of the two reasons.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck | the finished branch | the orchestrator's broad run |

## Probes

`<scratch>` is this round's scratch directory, whose clone ran each command in `apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_pure.test.ts`, P1: judgments made as `recordRouteJudgment` makes them, over random grounds, models, a `Models` row, CRLF ends and a second judgment | 6251 read as a judgment with its route, none as an edit; 1119 texts the writer itself refused |
| the same run, P2: a left `direct` whose `Review` and `Inspection` rows were changed to the whole Owl Chain | read as a judgment of `whole` on the grounds of `direct` |
| `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts`, P3: a refused `direct`, `Inspection` changed by hand to `the inspector`, then a start | committed under the orchestrator's subject; an inspector ran and the pull request opened |
| the same file with `-t 'P4\|P5'`, P4: S6 with "Whole Owl Chain" answered and a `pre-commit` hook that sleeps 4 seconds | one commit of the answers and the routing, then round 1 |
| the same run, P5: S6's cut with `decisions.md` taken out and `routing.md` committed alone before the next daemon | no question asked, the block `batch: none` committed, an inspector ran and the pull request opened |
| `, this.turnOf(held.item)` taken out of `apps/desktop/src/daemon/daemon-chain-run.ts:398`, then `test/chain-route-left.test.ts` and `test/stages-before-build.test.ts` | no case failed: 7 and 25 passed |
