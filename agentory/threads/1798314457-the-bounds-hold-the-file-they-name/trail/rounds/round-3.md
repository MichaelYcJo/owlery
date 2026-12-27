# Review round 3: 1798314457-the-bounds-hold-the-file-they-name

```aicd
target: 9040dd53612a7afef4a40761d52e625bfb9b457d, fixes d416537286e9b20b5b8dbedfd560d41edf64ff8f..9040dd53612a7afef4a40761d52e625bfb9b457d
```

The range holds four commits of the branch's own, which change documents and records alone, and a merge of the base, `d2c09b4a5`, which made no change of its own. What it brought in, #2106, was not reviewed, and nothing of this work contradicts it. An inspection that withheld was reported to this round and stands in no record. The range mends the two sentences it named. This round read, and ran no session of `claude` and no case.

## Findings

### 1. The head of the session that proposes a release says that the system refuses its commands the `.env` files of the main checkout, which it reads

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/adapters/claude-roles.ts:114`, `apps/desktop/test/claude-roles.test.ts:58`, `apps/desktop/test/claude-roles.test.ts:88`
evidence: read `apps/desktop/src/daemon/adapters/claude-roles.ts:114`, `apps/desktop/src/daemon/daemon-role-sessions.ts:342`, `apps/desktop/src/daemon/credential-places.ts:232`, `docs/architecture.md:150`; executed `git grep -n "such as the main checkout" -- .`
```

Why it matters: `COMMANDS_READ` is in the head of every role session, whatever its grant and wherever it works. It says that the system refuses a session's commands the read "of each `.env` file under the home or in a folder Owlery keeps, such as the main checkout, but" an example and "those of your worktree and your scratch folder". The orchestrator's session for a release's proposal or number works in the main checkout (`beginForRepository`), so `envReads` takes that folder as the session's own and gives its `.env` files back. The build wrote the sentence. `docs/architecture.md:150` now says that a command of that session, such as `cat .env`, reads them. So two sentences of the tree disagree, and the false one is told to the one session it is false for. That session's grounds are the text that reaches GitHub (#2107). Rounds 1 and 2 read this sentence for a work item's session alone and passed it, which was wrong.

The sentence holds for a work item's session, the orchestrator's among them, and for a settler's, each of which works in a worktree of its own. The search printed the sentence, the test's two copies and a command that `trail/phases/phase-3.md` quotes, which stands as it ran.

```diff
--- apps/desktop/src/daemon/adapters/claude-roles.ts, in COMMANDS_READ, and the same in both copies of apps/desktop/test/claude-roles.test.ts
-and of each `.env` file under the home or in a folder Owlery keeps, such as the main checkout, but an example, such as `.env.example`, and those of your worktree and your scratch folder. A link in your worktree to a refused file is refused too.
+and of each `.env` file under the home or in a folder Owlery keeps, such as the main checkout, but an example, such as `.env.example`, those of the folder you work in, which is the main checkout itself where your prompt says so, and those of your scratch folder. A link in the folder you work in to a refused file is refused too.
```

The second copy in the test stands in a template string, where each backtick keeps its backslash. The fix changes what the head says and not what is refused, which #2107 owns.

```aicd
verdict: fixed f396570882ca2d7f83cddc2858ff592ae0e03b0d
answer: The head and both copies of the test hold the round's text, `claude-roles.test.ts` passes, and the five nits stand in the frame as given. The two optional wordings of `docs/architecture.md` are taken too.
```

## Confirmations

What matched: whether the mended sentences say what the code does.

- `docs/architecture.md:150` and its Korean edition. The daemon starts a session of no work item in two ways alone: the orchestrator's in the main checkout, for a proposal (`apps/desktop/src/daemon/daemon-release-proposal.ts:223`) and for a number (`apps/desktop/src/daemon/daemon-release-number.ts:380`), and the settler's in a worktree the settle made under Owlery's folder of worktrees (`apps/desktop/src/daemon/daemon-release-settle-judgment.ts:173`). `commandsOf` names every main checkout, that folder and each work item's worktree as kept, and the session's folder as its own. So a work item's session and a settler's are refused the main checkout's files, and the orchestrator's session for a release is given them back. What the installed `claude` printed for `cat .env` is the inspection's run, which this round did not repeat.
- `docs/architecture.md:634` and its Korean edition: the orchestrator's grant runs no command that asks (`apps/desktop/src/daemon/role-grants.ts:53`), and the answer is given only where Claude Code asks.
- `changelog.md`: "the folder they work in" is what `envReads` gives back in each session, and the two sentences added to the paragraph on what stays readable hold.
- S10, the added row of *Cases left out* and the added row of `gaps.md` hold. A name that a tool sets by folder is said to stay readable always in the frame, in the changelog and in both editions.

What matched: whether another sentence says more than the code does. The paragraphs of both editions of `docs/architecture.md` that tell what a session may do were chosen by going through the opening of each paragraph and read whole. The changelog, the frame, the role's head, the prompts of a release's proposal and number, and `agents/orchestrator.md` and `agents/settler.md` of the role bundle were read as well. Each statement stands below with the sessions it is true for.

| Statement | Work item's session | Settler's | Release's proposal or number | Pane's |
|---|---|---|---|---|
| `docs/architecture.md:150`, commands are refused the run folder but the scratch folder, and the credential places | holds | holds | holds, and it has no scratch folder | says that it is outside the sandbox |
| `docs/architecture.md:150`, commands are refused each `.env` of a kept folder but the session's own | holds, also in a worktree inside the main checkout | holds | holds, with the main checkout as its own and, in it, a worktree that stands inside it | not said of it |
| `docs/architecture.md:150`, a file tool's read outside the session's folders asks the daemon, which refuses it | holds | holds | holds, and the main checkout is inside | not said of it |
| `docs/architecture.md:150`, what stays readable to a command | holds | holds | holds | not said of it |
| `docs/architecture.md:147`, `:335`, the sandbox refuses a judging role the worktree and the git folder | holds, of writes, as each sentence's ground says | not said of it | holds, of writes | `:335` says that the person's settings answer |
| `docs/architecture.md:153`, a settings file reached through a link | the daemon's own read, no session's | the same | the same | the same |
| `docs/architecture.md:634`, `:679`, the session reads the main checkout and writes nowhere | not said of it | not said of it | holds | not said of it |
| `docs/architecture.md:643`, the settler works in a worktree of the tip | not said of it | holds | not said of it | not said of it |
| The role's head, `COMMANDS_READ` | holds | holds | finding 1 | not given to it (`rulesHead`) |
| `agents/orchestrator.md` steps 1 and 2, and the two prompts, which say to work in the main checkout, to read its documents and to run no command | holds | not said of it | holds, and says nothing of ignored files | holds |
| `changelog.md`, each entry on #2011, and its last line | holds | holds | holds, by its sentence on that agent | the last line holds |
| The frame's S9, S10, S12, C6 and *Cases left out* | holds | not said of it | holds | not said of it |
| The frame's *Scope* item 5, H4, two rows of `## Rule changes` and phase 3 | holds | holds | the rows of `## Nits` | not said of it |

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| "So the `.env` file of the session's own repository in its main checkout is refused" leaves out the session that works there, which S10 gives | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/design.md:15` |
| `<own>` is "the session's worktree and its scratch folder", and for a release's proposal or number it is the main checkout | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/design.md:64` |
| The rule on `.env` files says "with the main checkout's among those refused", and the document it names now gives the session that works there | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/design.md:73` |
| The rule on what stays readable names the first three rows of *Cases left out* and a name set later, and the document also says it of a name set by folder and of the session in the main checkout, the last row | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/design.md:74` |
| Phase 3 delivers that a session reads no `.env` "but their own worktree's, so not the one of the main checkout", which leaves out the same session | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/plan.md:25` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the two copies in the test follow the head once finding 1 is fixed | `apps/desktop/test/claude-roles.test.ts:58`, `apps/desktop/test/claude-roles.test.ts:88` | the fix pass's run of that file, and the broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n "such as the main checkout" -- .` | The head's sentence, its two copies in the test, and a command that `trail/phases/phase-3.md` quotes |
