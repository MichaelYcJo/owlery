# Review round 4: 1798314455-a-submodules-files-are-seen

```aicd
target: c256f0034f51bb9240a3d1b509295d6bd70f5be7, fixes 77cf09539..c256f0034
```

A verifying round. `scratch` below is the round's scratch directory. Its probe drives the daemon's functions and the chain command, bundled from a clone at the target, over real git. The fixes read are those of round 3's finding and those after the inspection withheld at `a57befd8a`.

## Findings

### 1. The chain command tells a pane's session to set the person's git configuration, and the bundle's skill tells that session to do what a refusal names

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-command.ts`
evidence: executed `node scratch/test_tmp_9.cjs`, read `apps/desktop/role-bundle/skills/inspection/SKILL.md:64-69`, read `apps/desktop/src/daemon/chain/says.ts:214`
```

Why it matters: a crafter of the daemon's chain is handed the sentence without the command, since "which files the chain passes over in every work item is the person's to say" (`chain/says.ts:214`). A pane's session is an agent too, and it is handed the command whole. `start`, `round` and `gate` each printed it (run), and `fix-pass`, `comments` and `inspect` reach the same `noChangeOutside` (read). `start` gave it before these fixes; the fixes brought it to the others. The skill the session follows says of that sentence: "Do what it names, and do not work around it." No sandbox of a role holds that session.

After the command, the chain passes over every untracked file in that submodule, in every work item of the repository, and says nothing of it. `docs/architecture.md:158` has the chain follow no setting of `.gitmodules`, "since a branch can write that file". An agent that sets the other one opens the same way.

C1 of the frame has the chain command's `start` give the command, and the person at the pane needs it. So the text below keeps it and says whose it is. It was run in the clone: the three refusals end with the added line, and a refusal with no such command is unchanged.

```
apps/desktop/src/daemon/chain-command.ts, the import and the two returns of the catch:
import { PASS_OVER_ASKS, chainStoppedSays, withoutPassOver } from "./chain/says";

    const says = error instanceof Refusal ? error.message.replace(/\n+$/u, "") : chainStoppedSays(error instanceof Error ? error.message : String(error));
    return { code: 1, out: "", err: `${says}${withoutPassOver(says) === says ? "" : PASS_OVER_ASKS}\n` };

apps/desktop/src/daemon/chain/says.ts, after withoutPassOver:
/** What the chain command writes after a refusal that holds such a command, since a pane's session does what a refusal names. */
export const PASS_OVER_ASKS = "\nThat `git config` command is the person's to decide. Do not run it on your own: tell the person what it does, and run it only on their word in this run.";

apps/desktop/test/submodule-changes.test.ts, `refusal` of `nested`, which reads to the end of the output, reads to the end of the line, and a case holds the added line:
/remove it first\.(.*)\n/u
```

```aicd
verdict: fixed 1ca699851
answer: The one place where `chainCommand` prints a refusal adds the line through `chain/says.ts#passOverAsked`, so each subcommand whose refusal holds the command prints it with the line, and a later one does too. Cases run `start`, `round` and `gate` over real git to the end of what each prints; a unit over the sentence of a fix pass's and an inspection's refusal holds the rest, and a pass on line comments is worded as a fix pass's. The proposed text is taken as it stood. In the bundle's `inspection` skill "Do what it names" leaves out what the sentence says is the person's to decide, and the rule for a refused call that holds an answer's steps says to mend what the sentence leaves to the session. The bundle's other texts on a refusal name what is mended, and none leads a session to this command. Cases that drive another program: none in `apps/desktop/test/submodule-changes.test.ts` and `apps/desktop/test/taken-back.test.ts`: the chain command in the case's own process, awaited to its end, and units over sentences
location: `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/role-bundle/skills/inspection/SKILL.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/changelog.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/user-flow.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md`
```

### 2. The cut that keeps the command from a crafter fails where a path or a submodule's name holds the words it looks for

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/says.ts`
evidence: executed `node scratch/test_tmp_9.cjs`, executed `node scratch/cut.cjs`
```

Why it matters: `withoutPassOver` cuts from the first "Or run `git config submodule." to the first "in every work item of the repository". Both stand in names the sentence quotes before its own words.

| Name | What the crafter is handed |
|---|---|
| a file `` a Or run `git config submodule.sub.ignore untracked`, in every work item of the repository `` | the whole command |
| a file `` a Or run `git config submodule.b `` | no command, and a path cut short, without where the file stands |
| a submodule or its path that ends "in every work item of the repository" | "commit it thereignore' untracked`, and the chain passes over …" |

No person names a file so, and a role's sandbox refuses the write of that configuration, so the cost is small. The text below takes the last command and the last end in place of the first. It was run over the names above, over a quoted name, a name with a line break and the folder's sentence, with and without a clause after it.

```
export const withoutPassOver = (says: string): string => says.replace(/^(.*[^.])\.? Or run `git config '?submodule\..* untracked`, and the chain passes over each file git does not track in .* in every work item of the repository\.?/su, "$1");
```

```aicd
verdict: fixed 1ca699851
answer: The proposed pattern is taken, and the pattern of before fails on the names of the table under a break. Its cases are the record's names, a quoted name and a name with a line break, each over the sentence of a file and of a folder, with a full stop, without one, and with a clause after it
```

## Confirmations

```aicd
confirms: round-3#1
```

What matched: each sentence of the table reads as proposed or better at the target. Two of the texts round 3 proposed were wrong in a state it did not name, "When you start the chain again" and the comment on the Files tab, and the inspection found both. They are mended.

What matched: the five reasons of the withheld inspection, each searched for everywhere it stood.

- The Files tab marks the submodule and names no file: both editions of `docs/architecture.md`, `changelog.md` and the head of `submodule-loose.ts`.
- The message that names the file gives the command: a stage's stop, a gate's, a frame's and a start's each hold it (run for the start, the round and the gate; the cases of `chain-build.test.ts` and `stages-before-build.test.ts` for a build and a frame).
- A commit left behind by `git submodule update` or `git reset` is not named: `changelog.md`, `gaps.md`, `user-flow.md`, the frame's row and #2123 say one thing.
- Git asks for force where a submodule was made ready: both editions, `protocol.ts`, `daemon-work-items.ts` and `worktree-loss.ts`. No other text says it of any submodule.
- `submodule-pointers.ts` says "Any other read told `dirty`".

What matched: the loose places. `gaps.md`'s last item agrees with the case that runs it, the node `dialog` names what still stands there, and `protocol-files.ts` and `protocol-work-item.ts` say `added` and which commits. The nit below is what is left.

What matched: the ways a stored sentence reaches an agent of the daemon's chain. `failedPass` is the only one, for a fix pass, a comments pass, a failure's pass and a merge pass, and it goes through `failureForAgent`; a commit that is made again keeps its sentence in the run folder, and compares it whole. A build that runs again is told of its drafts and not of the sentence. No commit writes the sentence into `decisions.md` or `trail/`: a failed stage commits its steps, its questions and its changes on the machine alone, a failure's record holds the exit code, and `gate.md` holds passed runs. A ruling is handed findings and verdicts. Read, but for the cut itself.

What matched: a file of the worktree's own. Where it is the first of several, the sentence gives no command and is handed on unchanged (run), as `gaps.md` says.

What matched: the merge `7a61467e3` of `1af83c526` has no text of its own. Of the files this work changed, the base touched the two editions of `docs/architecture.md` alone, in another paragraph, and nothing it says contradicts this work.

What matched: the two commands of `CLAUDE.md` *Review*. `case-candidates.mjs --new` prints two lines, and both stand: `submodule-look.test.ts:146` needs macOS's own file names, and `VIEWS` of `screenshots.ts:13` stands at the base.

Cases that drive another program:

- `apps/desktop/test/chain-build.test.ts` "ends a build that left a new file in a submodule with the command": each read of the chain and its stages (line 152) stands on that run's end, shown reached by `startChain` (line 151), which waits for the lists of its own start, and by the wait of `c.chain` for the state; the command (line 159) stands on the second stop, shown reached by the wait before it, and is awaited to its end before the next start
- none in `apps/desktop/test/stages-before-build.test.ts`, `apps/desktop/test/submodule-changes.test.ts`: the daemon's functions over real git, each awaited to its end; `apps/desktop/test/taken-back.test.ts`: units over sentences the case gives

## Nits

| Where | What | Sentence proposed |
|---|---|---|
| `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not done*, "A sentence of the chain over several paths" | "once no such file is left" is not so where another file of the worktree sorts after the submodule's: the command comes once the submodule's file is the first | Where that is a file of the worktree itself, the command for a file inside a submodule comes once that file is the first named. |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the lint and the typecheck pass at the merged tree | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scratch/test_tmp_9.cjs`: `noChangeOutside` and `failureForAgent` over six names of a file, a submodule and its path | the command is cut for `sub` and for a name with quotes and backticks; finding 2 for the other four |
| the same, `own.txt` beside `sub/x.o` | "at own.txt and 1 more", no command, handed on unchanged |
| the same, `start`, `round` and `gate` of the chain command over a new file in a submodule | each prints the command to the session |
| the same script built with both proposed texts in the clone | each of the three ends with the added line; no name leaves a command of the sentence's own to a crafter |
| `node scratch/cut.cjs`: the cut of the tree and the one proposed, over seven names in two forms | the tree's is off for four names; the proposed one for none |
