# Review round 2: 1797902741-a-verifying-round-resumes-its-roles-session

```aicd
target: 07f989d98df37936720e281cf4dd1e5ec92625f3, fixes fa0d356551cf073416c23a5ffccb61affdad71f0..07f989d98df37936720e281cf4dd1e5ec92625f3
```

The range holds a merge of the base, `dc189ea41`. The round reads the branch's own commits and what the merge's resolution changed, and holds them against the merged tree. The commit `de12e0592`, which closes the row of `gaps.md` on the real chain, came after the target while the round ran. `<scratch>` is the round's scratch folder.

## Findings

### 1. No case fails where the check for a running process looks under the wrong account

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-role-sessions.ts:765`, `apps/desktop/test/chain-resume.test.ts:184`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts` with the breaks `## Probes` names, the last of them `checkNoneRuns("resume", null,`
regression: round-1#2
```

Why it matters: `startAnewWhereTaken`, which the fix of round 1's finding 2 added, asks whether a process runs the conversation under the account of the session. S16 of `frame/design.md` promises a new session where one does. With `null` handed in place of the account, `test/chain-resume.test.ts` stays green, because its cases of S16 run under System default alone. The daemon would then ask only the folders that share System default's conversations. A person who holds the round's conversation open under an account with a folder of its own would not be seen, unless they had also written to it.

The frame asks for the check under H4 (f), the fix wired it as asked, and what is missing is the case. The code at the target is right. The other twelve breaks of the fix's wiring each turned the file red.

One more assertion in the case that already runs under two accounts holds it. The round ran this text in its clone: it passes at the target and fails under the break.

```ts
// apps/desktop/test/chain-resume.test.ts, in "hands the decision the model and the account ..."
const listed: string[] = [];
// ...the third argument of `reviewed(loginKeeping(), { ... }, `:
{
  running: (folder) => {
    listed.push(folder);
    return [];
  },
}
// ...after the last expect of the case:
// The one round that may go on asks for the running conversations of its own account's folder.
expect(listed).toEqual([work]);
```

```aicd
verdict: fixed 6741008e3
answer: the assertion is taken as given. The case that runs under two accounts notes each folder the listing is asked of, and expects the one folder of the account whose round may go on. With `checkNoneRuns("resume", null,` in `daemon-role-sessions.ts` the case fails on that assertion. The code is unchanged.
location: `apps/desktop/test/chain-resume.test.ts`
```

### 2. The frame gives the reading of the saving in two places, and the one that decides leaves out the reopened findings

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:64`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:66`
evidence: executed `git grep -n -i -e "reading of the saving" -e "It compares the median" -e "is taken out" -- agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame`
```

Why it matters: a new row of `frame/plan.md` *Judgments of the run* says the reading "counts, beside the cost, the findings that resumed and fresh verifying rounds reopen". *The reading that shows the saving* in `frame/design.md` is the section that says what is read, when, and what each result decides. It still names the median cost alone, and it takes the resume out only where the cost is not lower. The orchestrator of a later release who follows that section keeps a resume that made rounds less strict, which is the case the judgment was written for. The issue's third *Done when* item rests on this section.

The search is on the words and so a sample. It prints the section, the judgment, and rows of *Overlap with the release* that name the reading without saying what it holds.

```markdown
<!-- frame/design.md, *The reading that shows the saving*: at the end of its first paragraph -->
Beside the medians it counts, for the resumed rounds and for the fresh ones, the `reopens:` lines their records hold and the closes they answered, since a cheaper round that reopens less may only have read less strictly.

<!-- the same section, after "the resume of that stage is taken out." -->
Where resumed rounds reopen a smaller share of the closes they answer than fresh ones do, the orchestrator reads those closes again before it keeps the resume.
```

```aicd
verdict: fixed 5656c4a2e
answer: both sentences stand in *The reading that shows the saving* as given, so the section and the judgment in `frame/plan.md` say one thing. The finding's command still prints that section, the judgment and the rows of *Overlap with the release*, which name the reading and not what it holds. The same commit names S16 and S17 in phase 2's cell, which answers the nit.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/role-bundle/agents/proofer.md:186` now binds the read of every record whole to a round on a new session, and sends a resumed round to its own rule, which has it hold each sentence it read earlier against the fix diff. The finding's command prints those two places and no third. H6 and S13 of `frame/design.md` say the same, and the case of S13 pins both sentences.

```aicd
confirms: round-1#2
```
What holds: a round whose conversation somebody took up starts a new session with its own prompt, and its entry names no earlier conversation. The smaller fix covers what the finding named. The three points the prompt asks about:

- The margin of 1,000 ms is right on both sides. It is some fifty times the CLI's longest measured last write, and a person cannot open a conversation and send a message within a second of a round's end. A write of the CLI's own that came later would cost one saving and no wrong reading.
- The moment between the look and the CLI's start holds one git read and the spawn. A process that opens the conversation in it is not seen. No order of reads closes that moment without a lock the CLI does not offer. What reaches the round is then an open conversation with at most a message sent in that moment, so the moment is accepted.
- A transcript that cannot be read counts as not kept, and so does a folder that is not known and a listing that failed: each starts a new session. Read at `apps/desktop/src/daemon/adapters/claude-conversations.ts:95` and `apps/desktop/src/daemon/daemon-role-sessions.ts:759`.

One edge stays, and is no finding. A person who goes on with a round's conversation while that round still runs, and stops before it ends, leaves a last write earlier than the entry's end. Finding 1 above names the one wiring of the fix that no case holds.

```aicd
confirms: round-1#3
```
What holds: `beginHeadless` hands the decision nothing where the stage holds a definition of the repository's own, so such a round starts a new session. S17 and H4 (g) say so, `docs/architecture.md:459` says so with its Korean edition, and the case fails without the condition.

```aicd
confirms: round-1#4
```
What holds: the three breaks that survived round 1, a clock of 0, the model `null` and the account 0, each turn `test/chain-resume.test.ts` red at the target. An adapter given no version names no digest, so an argument left out of `apps/desktop/src/daemon/main.ts` makes each round start a new session and never go on under rules it did not have.

```aicd
confirms: round-1#5
```
What holds: *Removes* and *Operational impact* now say that every inspection starts a new session until phase 3 merges. The finding's command prints the reworded sentence and round 1's own quotes.

```aicd
confirms: round-1#6
```
What holds: the row stands in `gaps.md` again, marked `closed`, with the measurement that answered it.

What matched: whether the change does what the issue asks of its first part, and whether what worked before still works. Round 1 and every inspection start new sessions, a stage given no `mayResume` returns from the new look at once (`apps/desktop/src/daemon/daemon-role-sessions.ts:761`), and the pane's resume and the bring-in keep the answers they had, since `keepsConversation` without a time reads as before.

What matched: whether the merged tree still holds the work. The merge's resolution keeps both sides' lines in `scripts/suite-reads.mjs` and in `apps/desktop/test/role-bundle-review.test.ts`. #1791 changes what a crafter carries and leaves the round's stage in `apps/desktop/role-bundle/workflows/owl-chain.json` as it was. Its new rule 24 of the agent contract has a role open a document at the part its step names. The resumed round's "Open no document of the bundle again that this conversation holds" stands beside it, since a part the conversation does not hold is still opened. Rule 23's reads are the same for a resumed round, whose clone is a new one.

What matched: whether each item of `## Rule changes` holds. Every `from` stands once in the base's document, and every `to` once in the tree. The rule of phase 3 stands in `frame/plan.md`, and no document writes it yet.

The time of `apps/desktop/test/chain-resume.test.ts` is no finding. `docs/testing.md` *The budget* reads a file's budget in a whole run, blocks nothing on it and splits no file for it. The file took 32.9 s in the round's own run of it. Its cases start a daemon because the order of a listing, a transcript's time, a wait for the machine and a prompt is what only a running daemon shows. The decision itself stays in the `logic` layer.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` the file holds how Owlery launches Claude Code and reads its stream, and the range changed only when a launch names a digest of its rules.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the file runs the steps of a work item's chain, and the fix pass changed nothing in it.

One subject: `apps/desktop/test/role-session.test.ts` the file holds the runs of a role session on the installed CLI, and the fix pass gave its adapter a version and nothing more.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, both `gated`:

- `apps/desktop/test/role-session-resume.test.ts:49` stands. It alone shows the installed CLI going on under a conversation's own id, and it now also measures the CLI's last write against the margin the daemon allows.
- `apps/desktop/test/role-session.test.ts:735` stands. It holds a role's grant against the installed CLI, and the `kept` of an entry as the CLI's own stream gives it.

## Nits

| What differs | Location |
|---|---|
| The cell of phase 2 lists its scenarios as "S2 to S6, S8, S11 to S13 and S15", and the build and *Scope* item 3 also hold S16 and S17 | `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `apps/desktop/test/chain-resume.test.ts` passes its layer's 60 s in a whole run. It took 52.5 s beside seven files, by the orchestrator's account. Where the report names it, the records owe the sentence `docs/testing.md` *The budget* asks for: which behaviours its cases check and why no lighter layer shows them | `apps/desktop/test/chain-resume.test.ts` | the orchestrator, from the report of the broad run |
| Whether a resumed round reads a close as strictly as a fresh one | finding 2 | the orchestrator who takes the reading of the saving |
| Whether the CLI refuses a resume after a person signed in to another account under the same account of Owlery's. H4 (e) now states the edge and what a refusal ends as | `apps/desktop/src/daemon/session-resume.ts` | the orchestrator, on two logins |
| The whole suite, the repository-wide lint and the typecheck | the merged tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts --bail=1'"`, in a clone of the target. Its breaks: the model `null`, the clock 0 and the account 0 handed to `resumeOf`; the condition on a repository's own definition out; the call of `checkNoneRuns` out; the margin infinite, then none; the call of `startAnewWhereTaken` out; the wait for the adapter's look out; `info.prompt`, then `session.prompt`, left as it was; `foldersOf(null)`; `checkNoneRuns("resume", null,` | `13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (329.6s)`; the file passed unbroken in 32.9 s, and the last break survived |
| The last break again, with the assertion of finding 1 added to the case in the clone, and `-t hands` | the case passed unbroken, and failed under the break on the added assertion |
| `node <scratch>/test_tmp_cost.mjs <scratch>/worlds348 <claude 2.1.348>`: round 1's probe of a conversation's cost on an older CLI, against a stand-in model with no login | exit 0. The CLI counted the whole conversation at each start, with and without another session between: 0.240028, 0.566056 and 0.584084 US dollars. So what round 1 left open for older versions holds from 2.1.348 on, and 2.1.329 to 2.1.347 were not run |
| `python3 <scratch>/test_tmp_rules.py frame/design.md`: each item of `## Rule changes` counted in the base and in the tree | each `from` once in the base, each `to` once in the tree |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, three files, each named under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, two lines, each answered under `## Confirmations` |
