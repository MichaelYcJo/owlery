# Review round 1: 1797902741-a-verifying-round-resumes-its-roles-session

```aicd
target: fa0d356551cf073416c23a5ffccb61affdad71f0 against release/next
```

The round reads phases 1 and 2, the first of the two pull requests `frame/plan.md` *Where the work is cut* names. Phase 3 is not built and nothing here counts it as missing. `<scratch>` is the round's scratch folder, and `<plugin>` the root of the installed AgenticSeal plugin.

## Findings

### 1. A resumed round has no instruction to read the records the fix made false without changing them, and the proofer's definition says two different things about it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/proofer.md:232`, `apps/desktop/role-bundle/agents/proofer.md:186`, `apps/desktop/test/role-bundle-review.test.ts:525`
evidence: executed `git grep -n -e "alike read" -e "then each record of the work item" -- apps/desktop/role-bundle/agents/proofer.md`
```

Why it matters: step 3 of *Order of work* says that *A resumed round reads what changed* gives what a resumed round reads "in place of what steps 1 and 3 to 6 name". That rule names, of the records, only "each record of the work item that the range changed". Line 186 of the same file says that "A finding round and a verifying round alike read these records at the commit the target names, each to its end, at step 5". A resumed round is a verifying round, so the two sentences give it opposite orders, and the replaced step 5 is the one that carries the read of line 186.

The difference is a check that is lost, not only a wording. A fix changes the code, and a sentence of `frame/plan.md`, `gaps.md` or `changelog.md` that described the old code becomes false in a file the range did not touch. A fresh verifying round meets it, because it reads each record whole. A resumed one is told to open only the changed records and is not told to hold the sentences it remembers against the fix. The AgenticSeal text this work item weighs has that sentence, in the plugin's `agents/proofer.md`, the rule opening **A proofer resumed for a verifying round reads what the range changed**. H6 of `frame/design.md` leaves it out, and no row of the frame says why, so the frame's sentence needs the same addition.

The command prints the two statements in the definition. It searches the words, so it is a sample. The case at line 525 of the test pins the new rule and owes the added sentence.

```markdown
<!-- apps/desktop/role-bundle/agents/proofer.md, in *A resumed round reads what changed*, after "whole at the new target." -->
Hold each sentence you read earlier in a record a later step acts on
against the fix diff too: the range shows the records that changed, and
not a record the fix made false.

<!-- the same file, the sentence at line 186 -->
A finding round and a verifying round on a new session alike read
these records at the commit the target names, each to its end, at step 5
of *Order of work*; a resumed round reads them as *A resumed round reads
what changed* gives.
```

```aicd
verdict: fixed db9a9c495
answer: the round's text is taken as proposed. *A resumed round reads what changed* now has the round hold each sentence it read earlier against the fix diff, and the sentence that has every record read whole binds a round on a new session and sends a resumed one to that rule. The case of S13 holds both, and is red without either. The finding's command still prints `apps/desktop/role-bundle/agents/proofer.md:187`, the sentence as reworded, and `:238`, the rule itself.
```

### 2. A round resumes a conversation that a person has gone on with, or that another process still runs

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/session-resume.ts:95`, `apps/desktop/src/daemon/daemon-role-sessions.ts:734`, `apps/desktop/src/daemon/daemon-chain-stage.ts:228`, `apps/desktop/test/chain-resume.test.ts:32`
evidence: executed `git grep -n -e "runningConversations" -e "checkNoneRuns" -- apps/desktop/src`, `node <scratch>/probe/test_tmp_switch.mjs <scratch>/probe/worlds2 <claude>`
```

Why it matters: `resumeOf` decides from the ledger, the start's own values and whether the account's folder still holds the transcript. None of these changes when a person runs `claude --resume <id>` on round 1's conversation, or moves a pane to it with `/resume`. Round 2 then goes on from whatever that person and the model said since. Three things follow.

- The round's independence is no longer the proofer's own. The prompt says "This session ran round 1", and the conversation holds a person's words after it, which can argue for a close the round is about to answer. No record says so.
- The bound is not held. `kept.context` is the size at round 1's end, and the conversation may stand far past 200,000 tokens.
- Round 2's entry holds what the person spent, since the adapter takes away only what the ledger's entries name. A work item's budget then counts it. `trail/phases/phase-2.md` names this last part alone, as *An edge that stays*.

`docs/architecture.md:91` states the rule the daemon already keeps for a pane: before a resume it checks that no process still runs the conversation, "and one conversation is not opened in two processes". That sentence is about a pane's resume, so this is a `should` and not a broken clause. Its reason holds for a round as well. The probe ran two processes on one conversation at once on Claude Code 2.1.354: both exited 0, neither was refused, and the next request held the messages of both. The CLI therefore stops nothing here.

Owlery's own list leaves a role session's conversation out (`apps/desktop/src/daemon/daemon-conversations.ts:122`), so a person reaches this only by typing the id or by Claude Code's own picker. The case is rare. Its cost when it happens is a verdict nobody can tell was influenced.

Two conditions close it, and each falls back to a new session, which is always right:

```ts
// apps/desktop/src/daemon/session-resume.ts, a new member of StartGiven and a line after `if (!start.keeps(conversation)) return null;`
/** Whether the conversation was written to after `at`, or runs in a process now. */
goneOnSince: (conversation: string, at: number) => boolean;

if (start.goneOnSince(conversation, ran.endedAt)) return null;

// NAMES NOT IN TREE: `goneOnSince`, and an adapter method that gives the time a transcript was last written.
// `adapters/claude-conversations.ts#readTranscript` already reads that time as `lastAt`.
// The running part is `daemon-resume.ts#ResumeSubject.checkNoneRuns`, which is asynchronous, so it is asked in
// `daemon-chain-stage.ts#runStage` beside `agentLooked()`, before `beginHeadless`. A listing that cannot be read
// counts as running, as it does for a pane.
// Precondition: the CLI's last write to the transcript comes no later than the entry's `endedAt`. The fix pass
// measures this against the installed CLI and allows the margin it finds.
```

```aicd
verdict: fixed 261511e24
answer: smaller than the proposal: `goneOnSince` is not taken. As the session starts, past its wait for the machine, `daemon-role-sessions.ts#RoleSessionsSubject.startAnewWhereTaken` asks `ResumeSubject.checkNoneRuns` and then whether the transcript was written later than 1,000 ms after the entry's `endedAt`, and either one, or an answer that cannot be read, starts the round on a new session with its own prompt. It takes the place of `keeps` and `agentLooked`, whose two reads it holds. Claude Code 2.1.354 wrote its last line 2 to 19 ms after its result in 28 starts, and 3 ms after the entry in the run by hand. Commit 57fd03b8b keeps the read of the time from failing on a file beside the project folders. The finding's first command also prints the pane's resume and the bring-in, which stand as they were. What `trail/phases/phase-2.md` calls *An edge that stays* no longer holds, and the wait it names `agentLooked` stands in the new method.
```

### 3. A round under a repository's own proofer definition is told to follow a rule that definition does not hold

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/session-resume.ts:67`, `apps/desktop/src/daemon/daemon-role-sessions.ts:616`
evidence: read `docs/aicd.md:215`, `apps/desktop/src/daemon/workflow.ts:74`, `apps/desktop/src/daemon/adapters/claude.ts:595`, `apps/desktop/src/daemon/daemon-role-sessions.ts:616`, `apps/desktop/src/daemon/adapters/claude-stage-agents.ts:29`
```

Why it matters: a repository's workflow may name its own agent definition for the round (`docs/aicd.md:215`), and the session then holds that text in place of the bundle's `agents/proofer.md`. The build resumes such a round like any other: the digest covers the repository's definition, so two rounds under it match. The prompt then says "*A resumed round reads what changed* of your definition binds it". The repository's definition holds no such rule, and nothing tells its author to write one.

The session therefore gets no word that it carries no verdict, that it answers each close at the new target, or that the scratch folder of the earlier round is gone. These are the sentences on which `docs/architecture.md:459` rests its "A resumed round carries no verdict". H5 and H6 of `frame/design.md` speak of the bundle's definition alone.

The reader that breaks is the proofer of such a repository. The choice the build took is to resume it on the same line.

```text
The frame leaves open what a round does whose stage runs a repository's own definition (`Stage.definition` is
present). It can start on a new session, by one more condition beside those of H4. Or it can be resumed on a line
that carries the rule's sentences itself and cites no definition. The first costs such a repository the saving. The
second states the rule in two places. Either way a case of the decision has to hold it.
```

```aicd
verdict: fixed 261511e24
answer: as `frame/plan.md` *Judgments of the run* decided, a stage that runs a definition of the repository's own goes on with no conversation: one condition in `beginHeadless`, H4 (g), S17, and a case over the daemon under such a workflow, red without the condition.
```

### 4. No case fails where the decision is given a wrong clock, a wrong model or a wrong account, or where the adapter is given no version

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-role-sessions.ts:616`, `apps/desktop/src/daemon/main.ts:104`, `apps/desktop/test/chain-resume.test.ts:32`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts` with the three breaks `## Probes` names, `git grep -n "OWLERY_VERSION" -- apps/desktop/test`
```

Why it matters: S11 and S12 promise a new session past the cache's time and under another account or model. `test/session-resume.test.ts` holds that `resumeOf` decides so from the values it is handed. Which values the daemon hands it is the one line at `daemon-role-sessions.ts:616`, and `test/chain-resume.test.ts` runs that line only with the default account, no model and a cache that never lapses. The breaks that handed it a clock of 0, the model `null` and the account 0 each left the file green.

With the first, every round resumes however long the cache is gone, and writes up to 200,000 tokens again at twice the input price. With the other two, a round either resumes under a model or an account its conversation did not run on, or never resumes again once a person sets one. `trail/phases/phase-2.md` lists breaks of this line for `rulesOf` and `keeps` and none for these three.

`gaps.md` *Not done* already says that the version argument at `main.ts:104` has the same hole. The digest leans on that argument for every document of the bundle that a step opens later (`apps/desktop/src/daemon/adapters/claude-roles.ts:86`), so an adapter with a bundle and no version can name no digest, and each round then starts fresh.

```ts
// apps/desktop/test/chain-resume.test.ts, one daemon case beside the one on S12. In words, since the helpers that set
// a stage's model and an account in a chain's world are for the fix pass to pick:
// - a clock moved past `kept.until` between round 1 and round 2 (`now` of the daemon's options): round 2's `resume` is undefined;
// - the proofer's round given a model, the same for both rounds: round 2 resumes; changed between them: it does not;
// - the work item given an account other than System default, the same for both rounds: round 2 resumes; changed: it does not.

// apps/desktop/src/daemon/adapters/claude.ts, `rulesAt`: a missing version gives no digest instead of an empty one.
rules: options.version === undefined ? undefined : rulesDigest(text, definition, options.version),
// `rulesOf` then gives null and `RoleRun.rules` is absent, which `keptOf` and `resumeOf` already read as "start fresh".
```

```aicd
verdict: fixed 261511e24
answer: one case over the daemon runs five rounds: under a chosen model and an account of the person's round 2 goes on, and after the model, the account and the cache's time change each round starts anew. The clock at 0, the model `null` and the account 0 each turn it red. An adapter given no version names no digest before a start or on its run, held by a case of the adapter, so a missing version makes each round start on a new session and the paragraph of `gaps.md` *Not done* is gone. The line of `main.ts` itself stands unchanged, and the finding's `git grep` for `OWLERY_VERSION` in the tests still prints nothing.
location: `apps/desktop/test/chain-resume.test.ts`, `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/test/claude-role-launch.test.ts`
```

### 5. The first pull request's body will say that two stages can go on from an earlier session

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md:159`, `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/plan.md:44`
evidence: executed `git grep -n -i -e "second way to start" -e "round or inspection" -- agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session`
```

Why it matters: `agentic pr-body` copies `## Removes` and *Operational impact* into the pull request's body. `## Removes` says "the work adds a second way to start two stages". *Operational impact* says "the first round or inspection after an update starts fresh", which tells its reader that a later inspection does not. In the first pull request every inspection starts a new session, as the issue's *Merged in two pull requests* and `docs/architecture.md` both say. A person who decides the merge from the body reads a change to the inspection that is not in the diff.

These are the two statements of the frame that leave the frame. The search is on the words and so a sample. The other sentences that name a later inspection stand in rows that `frame/plan.md` *Phases* gives to phase 3. The code, the bundle and `docs/` name the round alone.

```markdown
<!-- frame/design.md, ## Removes -->
  why: the work adds a second way to start a verifying round, and with phase 3 a later inspection, and the fresh start stays for every case H4 leaves out.

<!-- frame/plan.md, *Operational impact* -->
so the first verifying round after an update starts fresh. Every inspection starts a new session until phase 3 merges.
```

```aicd
verdict: fixed c67920910
answer: the orchestrator rewrote both sentences as proposed. The finding's command prints `frame/design.md` *Removes*, which now names the round and leaves the inspection to phase 3, and this record's own quotes.
```

### 6. A row left the closing memo without being closed

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/gaps.md:5`
evidence: executed `git log -p dc924f3bf..HEAD -- agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/gaps.md`
```

Why it matters: commit `91cff9ab1` opened a row on whether a real session's `message_start` names the lifetime of its cache writes, and commit `f564c4292` took the row out. A row of `## Not verified` is ended by marking it `closed` and not by removing it, so that the reader of the memo sees what answered it. `trail/phases/phase-1.md` still says "A row of `gaps.md` holds that part". The answer itself exists, in `frame/grounding.md` *What the measurement of Q1 showed*: "Each write was kept one hour, and each call's `message_start` named it."

```markdown
| closed The stream of a real session on a login names the lifetime of its cache writes in each call's `message_start`, as the counts of the recorded role stream's `assistant` lines do | answered 2026-12-22 by the orchestrator's measurement for Q1, on a login: each write was kept one hour, and each call's `message_start` named it (`frame/grounding.md` *What the measurement of Q1 showed*) |
```

```aicd
verdict: fixed c67920910
answer: the orchestrator put the row back, marked closed, with the measurement that answered it.
```

## Confirmations

What matched: whether the change does what the issue asks of its first part. A verifying round goes on from the session of the round before it under the bound, round 1 and every inspection start new ones, and the ledger names what the resume rests on. Read at `apps/desktop/src/daemon/session-resume.ts:59-107`, `apps/desktop/src/daemon/daemon-chain-run.ts:575` and `apps/desktop/src/daemon/daemon-role-sessions.ts:616`. The first part stands on its own: no code path resumes an inspection, and no text of the bundle or of `docs/` says one does. Finding 5 names the two sentences of the frame that do.

What matched: whether what worked before still works. A stage given no `mayResume` runs the path it ran, a line of the ledger from an older build reads with both fields null, and each other caller of `beginHeadless` is unchanged. Read at `apps/desktop/src/daemon/daemon-chain-stage.ts:227`, `apps/desktop/src/daemon/ledger.ts:89` and `apps/desktop/src/daemon/adapters/claude.ts:123`.

What matched: whether a resumed start's cost is its own. The probe on Claude Code 2.1.354 ran another session in the same folder between two starts of one conversation, as a fix pass stands between two rounds, and the CLI still reported the whole conversation's cost and tokens at the second and the third start. So taking away the earlier entries leaves the start's own part. The same figures bear out the prices `docs/architecture.md:459` names, a twentieth of the input price for a read and twice that price for a write kept an hour.

What matched: whether #1792 and this work still say one thing where both changed a file. The hold on open memo rows stands before the gate and the inspection and starts no session, `runRound` is untouched by it, and the paragraphs at `docs/architecture.md:459` and `docs/architecture.md:465`, with their Korean edition, do not speak of each other's subject. Read in the merged tree.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` the file holds how Owlery launches Claude Code and reads its stream, and what it gained, the resume option, the cache lifetime of a call, the digest of a launch's rules and the errors of a refused resume, are each a part of that launch or that stream; the sums of usage went to a module of their own.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the file runs the steps of a work item's chain, and it gained one argument of the round's step and its docstring, while the decision stands in `session-resume.ts`.

One subject: `apps/desktop/test/role-session.test.ts` the file holds the runs of a role session on the installed CLI, and it gained the reading of the ledger entry that its refusal case already leaves; the resume's own run went to a file of its own.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, both `gated`:

- `apps/desktop/test/role-session-resume.test.ts:49` stands. It alone shows that the CLI goes on under the conversation's own id and that its reported total becomes round 2's part, which no fake adapter can show. It is gated because it starts the person's own CLI, and `role:refusal:resume` runs it.
- `apps/desktop/test/role-session.test.ts:735` stands. It holds the grant of a role against the installed CLI, and what this change added to it, the `kept` of the entry, is the one place that figure is read from a stream the CLI itself printed.

## Nits

| What differs | Location |
|---|---|
| The `check:` lines of the two `add` items on the verifying round name `apps/desktop/test/session-resume.test.ts` alone, and both editions of the document name `apps/desktop/test/chain-resume.test.ts` beside it | `agentory/threads/1797902741-a-verifying-round-resumes-its-roles-session/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a resumed proofer follows the new rule on a login: reads what changed, works at the new target and carries no verdict | the open row of `gaps.md` | the orchestrator, by the chain on a login that row names |
| Whether a resumed round reads a close as strictly as a fresh one. In the measurement of Q1 one fresh run reopened a finding that both resumed runs confirmed, and two runs an arm do not settle it. The reading of the saving compares costs alone | `frame/grounding.md` *What the measurement of Q1 showed* | the orchestrator, who takes the reading of the saving, by counting the `reopens:` lines of resumed and fresh rounds beside the medians |
| Whether the CLI refuses a resume after a person signed in to another account under System default, whose id in Owlery stays 0, so H4 (e) sees no change. The CLI's help names `--allow-account-switch` for it. Stand-in keys and tokens were not refused, which says nothing of two real accounts. A refusal would stop the chain once, and its next start would be fresh | `apps/desktop/src/daemon/session-resume.ts:104` | the orchestrator, on a login |
| Whether a Claude Code between 2.1.329, the oldest version a role session runs on, and 2.1.353 also reports a resumed conversation's whole cost. An older one that reports the start's own part would have the earlier cost taken away once too often wherever the start cost more | `apps/desktop/src/daemon/adapters/claude.ts:38` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck | the merged tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/probe/test_tmp_cost.mjs <scratch>/probe/worlds <claude>`: a stand-in model on the loopback address, no login, a config folder of the probe's own; a start, a resume, and the same again with another session of the folder between the starts | exit 0. Without a session between: 0.240028, then 0.250056 US dollars. With one between: 0.240028, 0.566056 and 0.584084 at the three starts, with cache reads of 0, 30,000 and 100,000 tokens. The CLI counts the whole conversation each time |
| `node <scratch>/probe/test_tmp_switch.mjs <scratch>/probe/worlds2 <claude>`: a resume under another stand-in key and token, and two resumes of one conversation at once | exit 0. No resume was refused. Both processes that ran at once exited 0, and the next request held the messages of both |
| `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --timeout 1500 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-resume.test.ts --bail=1'"`, in a clone of the target, with `--replace` of the argument of `resumeOf`: `model: launchedOn.model` to `model: null`, `now:` to `0`, and `accountId` to `0` | `3 mutants, 0 red, 3 SURVIVED, 0 with no verdict (621.0s)`; the case file passed on the unbroken code first, and no case failed under any of the three breaks |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, three files, each named under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, two lines, each answered under `## Confirmations` |
