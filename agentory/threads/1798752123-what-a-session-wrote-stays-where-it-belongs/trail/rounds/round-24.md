# Review round 24: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 10a89119c, fixes bff16c597..10a89119c
```

The round reviews the merge of `release/next` at 3b45e66fd into phase 7 (#2107), which brought phases 1 and 2 (#2201, merged as #2287). Round 23 left no finding to answer. The branch's own commits since bff16c597 change records alone.

## Findings

### 1. A git filter that fills a file from an ignored one brings that text into the judgment's worktree

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/session-worktrees.ts:36`, `docs/architecture.md:716`, `docs/architecture.ko.md:716`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:32`, `apps/desktop/test/judgment-worktree.test.ts:69`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_filter.test.ts` in a clone, at 12e320a6d, and its case B of `test/test_tmp_merge.test.ts` at 10a89119c
```

Why it matters: some people keep a secret out of their commits with a `smudge` filter. The commit holds a placeholder, and the filter fills it from an ignored file such as `.env` when git writes the file. Owlery starts a filter in the main checkout at the making of a worktree (`apps/desktop/src/daemon/git-programs.ts`), and the ignored file stands there. So the judgment's worktree holds no `.env`, and its tracked `config.yml` holds the text of that `.env`. The session may read that file without asking, and its grounds reach GitHub, which is the harm #2107 describes. In the probe, git's own `git worktree add` in the same repository left the place empty, because it starts the filter in the new worktree, where no `.env` stands.

The *Done when* of #2107 is met by its words, since no ignored file stands there. The merge did not bring this: the tree before it gave the same, by the rule of #314. Rounds 21 to 23 did not meet it. No frame row, test or document names the case.

The sentences below say the limit. The cure is a change of the code, and it is the same class as the two ways #2247 holds, so that issue can take it. For a judgment, git would make the worktree with each filter of the configuration off: `filter.<driver>.smudge` and `filter.<driver>.process` empty, and `filter.<driver>.required` false. Git then writes the text of the commit, which a run of git 2.54 with those three settings in a scratch repository showed. A file of `git-lfs` or `git-crypt` stays as the commit holds it, which a judgment of documents can bear. A settle's worktree needs its filters, since its judgment is committed, so the choice belongs to the kind.

```text
docs/architecture.md, line 716, after "a stash among them.":
A filter that git's configuration names still runs as git writes the worktree's files, and one other than `git-lfs` and `git-annex` starts in the main checkout. So where it fills a file of the commit from an ignored file there, the filled text stands in the worktree and the session can read it.

docs/architecture.ko.md, line 716, after "스태시를 포함한 다른 커밋은 읽을 수 있습니다.":
git의 설정이 이름을 댄 필터도 워크트리의 파일을 쓸 때 그대로 돌고, `git-lfs`와 `git-annex`가 아니면 메인 체크아웃에서 시작합니다. 그래서 그런 필터가 거기의 무시된 파일로 커밋의 파일을 채우면, 채워진 내용이 워크트리에 있고 세션이 읽을 수 있습니다.

changelog.md, one more item under the second "What to know", after the one on what git keeps of the repository:
- If a git filter of yours fills a committed file from an ignored one, as some people do with a password, the agent's worktree holds the filled file, and the agent can read it.
```

```aicd
verdict: deferred #2247
answer: The limit stands in `changelog.md` in the round's words. #2247 is in this release and gives the judgment a repository of its own in which no filter runs (S9 of its frame), so the sentence for both editions of `docs/architecture.md` would go with the worktree it describes.
```

## Confirmations

What matched: whether each resolution of the merge holds.

- The comment of `startWithoutHooks` in `apps/desktop/src/daemon/git-hooks.ts` joins both parts. The making and the removal of a worktree for one session both call it, a folder in a linked worktree has the other programs started as at any git there, and the last sentence on `/` is what the function does.
- The hooks paragraph of `docs/architecture.md` takes "for a linked worktree" of #2287 and "a settle's and the one the orchestrator judges for a repository in" of this part. The Korean edition joins the same two. No other word of either side is gone.
- The joined frame takes the newer side of each row: H8, S49 and the status of phases 1 and 2 from #2287, and H4, the row of R3, the sentence under *Rule changes* and the status of phase 7 from this part.
- `gaps.md` holds the three rows of #2287 and the five of this part, and the "Not done" items of both. `trail/gate.md` holds the runs of both, and the next gate takes c5c3252ce as its last run, since HEAD holds that commit and holds none of #2287's.
- Rounds 1 to 15 stand as #2287 left them. Rounds 21 to 23 are this part's rounds 1 to 3 with the number changed in the title, in the `confirms:` lines and in the prose. Each mention of a round in them, in `inspection.md` and in `frame/plan.md` names the right one.

What matched: whether the two parts do what each says once they meet. The round answered it in these cases, by the probes below.

- The judgment's session runs the main checkout's `claude` and `git`. The main checkout picked one program and its commit another. The look started in the main checkout with the main checkout's pick, and the session ran that one in the judgment's worktree. The `git` the program started by name stood in the main checkout and answered for the worktree. The sandbox was given the folder of Owlery's names to read, while the run folder and the main checkout's `.env` files stay refused.
- The start's look, the making and the removal start git in the main checkout. So they do for a repository whose git folder stands elsewhere. For a repository kept inside a linked worktree of another one, git starts in that other one's main checkout with `-C`, and the three acts still hold.
- A session stopped while the look at its `claude` runs keeps its worktree until the look ended, and then it goes. A daemon that closes then leaves no worktree, and no session starts in the place where it was.

What matched: whether the texts still say what is so after the merge. The round read the changelog's two sections together, the head of each module of both parts that names where a git or a session starts, and the paragraphs of `docs/architecture.md` at lines 164, 167 to 183, 716 and 776. But for finding 1, none says something false. The first section's "no session of an agent starts in a worktree", for a `claude` that Anthropic did not sign, now also covers the agent of a release, and the second section says that this agent works in a worktree.

What matched: whether the tests protect the change. The one seam the merge moved under this part is the removal with no hook, since #2287 changed what a git in a main checkout asks before it starts. The break of `gaps.md` row 8 is still red.

Whether a run with Claude Code is owed again: one is, `pnpm run role:run:proposal`. Nothing #2287 changed is expected to change its answer, because the permissions of the launch and the grant are as they were. But the answer stands on a launch that is another one now. Claude Code is found by another way, its `PATH` opens with a folder of Owlery's, its `git` enters the main checkout before it goes to the worktree, and the sandbox gives back one more folder. The case's claim is that nothing of that same main checkout is read, and only Claude Code can answer whether it asks. The runs of #2287 took a crafter and a proofer in a work item's worktree, and none tried a read of the main checkout. `pnpm run role:run:release-number` is not owed. Its session begins by the same unit and the same launch as the second case of the proposal's run, and #2287 changed nothing of the number's prompt or of how its answer is read.

Case candidates, by `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `release-number.test.ts:113` beside `release-proposal.test.ts:131`: both stand, since each prompt has its own text for an absent input, and the proposal's has the ledger's costs beside.
- `release-number.test.ts:75` beside `release-opening.test.ts:145`: both stand, since one reads a prompt and the other a milestone, each through its own unit.
- `release-number.test.ts:97` beside `release-proposal.test.ts:111`: both stand, since each holds the first line of its own prompt, and the two are two texts in two modules.

Cases that drive another program: none in the range, whose merge changed no test file in its resolution

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the headless sessions alone. The 13 lines this work adds are the session's own end, `over`, and the worktree stands in modules of its own.

## Nits

| What differs | Location |
|---|---|
| The rows of `gaps.md` were numbered again, and the texts of this part still name the old ones: 1, 2, 3, 4 and 5 are now 4, 5, 6, 7 and 8 | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/rounds/round-21.md`, `round-22.md` and `round-23.md` beside it *Not judged*, and `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/inspection.md` *Claims re-run* |
| "Each command ran in a clone of the repository at `ed8d636c9`" now stands over phase 7's rows too. Those ran at dddc26859, and the sentence that said so was dropped in the merge. So was the one that says the runs with Claude Code and the screenshot run were not run again, and stand on the orchestrator's at b973cbfc1 and bff16c597 | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/inspection.md` *Claims re-run* |
| The row on the title of #2287's pull request was dropped, though the row on the merge says that what each part decided is kept. #2287 has merged under that title | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md` *Judgments of the run* |
| The lines 159, 165, 697 and 748 of both editions are now 164, 170, 716 and 776 | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/inspection.md` *The change against the issue* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| That a real session of the merged launch reads no ignored file of the main checkout, by a command or by a file tool | `gaps.md` row 4, whose run stood at b973cbfc1 | the orchestrator, by one `pnpm run role:run:proposal` at the merged tree, in a row of its own |
| The suite, the lint and the typecheck at the merged tree | `gaps.md` row 7, whose run stood at c5c3252ce | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` in a clone at the target, case A: the daemon with the real Claude adapter, stand-ins for `claude` and `git` that pick by a file of the folder they start in, and a commit that picks another program than the main checkout | The look and the session ran the main checkout's `claude`. Each of the 12 calls of `git` stood in the main checkout, the one the session's program made among them |
| The same run, case B: a `smudge` filter that fills `config.yml` from the ignored `.env` | The judgment's worktree held the word of `.env` in `config.yml`, and no `.env`. A `git worktree add` of git's own left the place empty |
| The same run, case C: the making, the list and the removal for a repository with its git folder elsewhere, and for one inside a linked worktree of another | Each worktree was made, listed and gone, and no git started in a linked worktree |
| The same run, case D: a session stopped, and a daemon closed, while the look at `claude` ran 1.5 s | The first worktree stood at the stop and went after the look. The second was gone at the close and 4 s later, and no session was asked for a turn |
| `node scripts/test-in-electron.mjs test/test_tmp_filter.test.ts` in the clone at 12e320a6d, the tree before the merge: case B alone | The same as at the target |
| `agentic mutate apps/desktop/src/daemon/session-worktrees.ts --replace ', env, hooks: "none" })(repo' ', env })(repo' --cwd apps/desktop --tests 'node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1'` in the clone at the target | Red in "is removed also where the daemon's close ends its reads" |
| `git -c filter.fill.smudge= -c filter.fill.process= -c filter.fill.required=false worktree add` in a scratch repository whose filter is `required` | The new worktree held the text of the commit, and one made without the settings held the filled text |
