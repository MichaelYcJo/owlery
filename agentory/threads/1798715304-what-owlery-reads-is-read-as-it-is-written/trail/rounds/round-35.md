# Review round 35: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 0031ec496 against origin/release/next
```

Phases 1 and 8 (#2099, #2236) after the merges `25608402e` and `0031ec496`. The second joins them with #2201. What either side decided holds in the merged tree, and no case of either side was lost. Two findings are open: one `must`, a file one line past the limit, and one `should` on two cases.

## Findings

### 1. `daemon-pull-request.ts` holds 1,001 lines, one past the limit, so the suite fails

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:177`
evidence: executed `node scripts/test-in-electron.mjs test/file-sizes.test.ts` at the target (exit 1) and with the line below taken out (exit 0); executed `git show <commit>:apps/desktop/src/daemon/daemon-pull-request.ts | wc -l`
```

Why it matters: `docs/architecture.md` *Overall layout* lets no file under `apps/desktop/src` hold more than 1,000 lines unless `scripts/file-sizes.mjs` lists it. The case "holds no file past the limit under the folders that the list does not name" fails at the target and names this file. So the broad gate fails.

The merges produced it. The file held 998 lines on this branch and 1,000 on the base, and the merge `25608402e` holds 1,001. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names it too.

The comment above `shellPath` can go. The doc comment of `ShellPath` says when the shell is asked, and the one of `commandEnvironment` names the class. The file then stands at the limit itself, so the next work that adds a line to it meets this again. The hand-back names that.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, the first lines of PullRequestSubject: the comment line above the field is taken out
export class PullRequestSubject {
  private readonly shellPath = new ShellPath(process.env);
```

```aicd
verdict: fixed b1877934a
answer: The comment line above `shellPath` is gone, and the file holds 1,000 lines. What it said stands in the comments of `ShellPath` and `commandEnvironment`.
```

### 2. Two cases the merge wrote give a stand-in shell 10 seconds, where the suite waits 30 for a state

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/sample-gh.test.ts:53`, `apps/desktop/test/claude-program.test.ts:262`
evidence: executed `node scripts/test-in-electron.mjs test/sample-gh.test.ts test/claude-program.test.ts -t "tree's own where the daemon|alias that leads into"` with each stand-in shell 11 seconds late (exit 1, both cases failed); read `apps/desktop/scripts/state-bound.mjs`
```

Why it matters: both cases expect the shell's answer and give it the product's own limit. At the base `sample-gh.test.ts` ran the shell with no limit, and the merge put `findClaude(env, 10_000)` in its place. The new case of `claude-program.test.ts` names no limit, so the adapter's default of 10 seconds holds. On a loaded runner each fails for the machine. It is what finding 6 of round 30 had changed in this part's other cases. Two seconds of delay pass, so a run on a calm machine shows nothing.

`loginPath(env)` two lines above in the same case stands so at the base, and takes the same change. The adapter that the other cases of `claude-program.test.ts` share stands so at the base too, and is left.

```ts
// sample-gh.test.ts, with STATE_MS from "./waits"
const path = await loginPath(env, STATE_MS);
const { cli } = await findClaude(env, STATE_MS);
// claude-program.test.ts:262, the options of the adapter, with STATE_MS beside `until` in the import from "./waits"
{ signature, lookupTimeoutMs: STATE_MS }
```

```aicd
verdict: fixed b1877934a
answer: Both cases, and the read of the `PATH` beside the first, wait `STATE_MS`, as the round gives it.
```

## Confirmations

What matched: whether the change does what the issues ask, in the states that #2201 adds. Each was run at the target:

- **An alias that names a version manager's stand-in.** A session in a worktree ran the program the main checkout picks. A Claude Code pane is given the stand-in itself.
- **An alias that leads into a linked worktree through a link, written with `~/`.** With nothing at its place in the main checkout no session started, and the sentence named the file and the alias as the way on. Once the main checkout held one, the next session ran that.
- **Three sessions at once on a stand-in that gives no version.** Each failed with the same sentence, and the shell was asked once. After the alias named a good program, three sessions at once started, again after one ask, and the pane's file followed.
- **Three reads at once of the `PATH` from a shell that gives none.** The shell was started once, and the sentence on `gh` said that the shell gave no `PATH`.

What matched: whether what worked before still works, in both parts. Both merges were read against their two parents. The case of the home folder moved from `gate.test.ts` to `login-shell.test.ts` with the same two reads. The case of a `gh` that is passed over gained the shell that gives no `PATH`. The cases of the lookup and of the `PATH` stand in this part's files. No other title of the base is gone.

What matched: whether the sentences are true and name an act. The refusals of #2201 name the alias beside the `PATH`, which is needed, since an alias counts first. The sentence on a `gh` that is passed over names the `PATH` it was looked for on, the shell's or the one Owlery was started with. The account's sign-in gives the sentence of the lookup, or of the refused file. Each sentence of the changelog's section holds against the tree, its last one on an alias among them, and so do both editions of `docs/architecture.md`.

What matched: whether the tests protect the change. Each seam the merge joined was broken by itself, and a case failed each time (see Probes): the home folder of each ask, the shell that gave no `PATH`, the sentence on a `gh` that is passed over, the `PATH` handed to it, the main checkout's file in place of the alias's, the alias's own file for a pane, the ask after a refusal, and the signature `main.ts` hands the adapter.

**One state of the two parts together has no way on that works, and no record names it.** A shell answers whole, hangs as it ends, and outlives SIGKILL, and the `claude` it named is refused. The sentence says to give the alias another path. Until that shell ends, each further start is answered from what it had printed, so the person who did so reads the same refusal. That was run. It takes a shell file that hangs at the shell's end on a dead folder, and a `claude` that is refused. It ends with the folder, as the limits of phase 8 do. `gaps.md` can name it beside them: "Where a shell that was given up had answered whole and its `claude` is refused in a worktree, a new path for `claude` is read only once that shell has ended, and the refusal does not say so."

The merge `25608402e` joins the records as the row of *Judgments of the run* says. No row of `gaps.md`, `inspection.md`, `trail/gate.md`, `frame/questions.md` or `frame/grounding.md` of either side is gone. Rounds 30 to 34 differ from the branch's rounds 1 to 5 in their numbers alone.

Carried from rounds 30 to 34: what real fish and nushell answer, the 25 pairs of a shell's file and a line with tmux, and the moments around the give-up. The merges change only the folder the shell starts in there.

The lines of `case-candidates.mjs --new origin/release/next`:

- `pane-first-start.test.ts:178` and `pane-memory.test.ts:258`, gated: each starts the person's own Claude Code under an account, which a person asks for by a script. The work changed how each finds the config folder.
- `view-repository-setup.test.ts:113`, paired by its body: a constant's text against its whole text, as others do. No other case names which shell reads the person's command.
- `pane-memory.test.ts:249` and `:258`, paired by title: one runs under an account's folder and one under the login shell's own, and the folder is read in two ways.
- `daemon-panes-setup.test.ts:124`, unasserted: its wait for the line with the ports is what it holds. Without that line it fails.
- `pane-memory.test.ts:258`, unasserted: `paneSaves` holds its assertions.

Cases that drive another program:

- `apps/desktop/test/role-bundle-app.test.ts` "is what the built daemon launches a Claude Code pane": the work item's creation stands on the lookup having answered, shown reached by the wait for System default's conversations at line 256; the read of the pane's note stands on the stand-in having written it whole, shown reached by the wait at line 259 for a file renamed into place; the read of the limit stands on the daemon having taken the status line, shown reached by the wait at line 275.
- `apps/desktop/test/daemon-files-app.test.ts` "opens a pane through the copy's node-pty": the reads of the pane's note and line stand on the pane having written them, shown reached by the waits at lines 171 and 172; the read of the session's end stands on that end, shown reached by the wait at line 175.
- `apps/desktop/test/daemon-creation-issues.test.ts` "says that the login shell gave no PATH": the ask stands on the daemon being ready, shown reached by the wait at line 313; the read of the sentence stands on the daemon's answer, shown reached by the wait at line 315.
- `apps/desktop/test/daemon-panes-setup.test.ts` "runs the setup's command with the work item's block": the read stands on the pane having printed its line, shown reached by the wait at line 136.
- `apps/desktop/test/chain-frame.test.ts` "keeps, shows and hands the next framer no key": each read of a stage stands on the chain having stopped with that sentence, shown reached by the wait at line 173; the read of the daemon's files stands on its close, shown reached by the wait at line 182.
- `apps/desktop/test/daemon-panes-claude.test.ts`, its two stand-in shells: the reads stand on what the pane wrote, shown reached by the wait for a file renamed into place at line 40, and by the wait for the count of lines in `launches`.
- `apps/desktop/test/daemon-resume-cases.ts`, its stand-in shell: the reads stand on the lines the pane wrote, shown reached by the wait for their count in `launches`.
- `apps/desktop/test/claude-in-shell.test.ts` "gives up a shell that no signal ends": the shell's end stands on its number being written, shown reached by the wait at line 176; the last answer stands on the system having told that end, shown reached by the wait at line 180.
- `apps/desktop/test/claude-in-shell.test.ts` "ends a shell that does not answer within the wait": the sentence stands on that end being told before the give-up, shown reached by the wait at line 134, which asks again.
- `apps/desktop/test/claude-in-shell.test.ts` "answers from what a shell that stands had printed whole": each read stands on the shell having done its lines before its limit, shown reached by the ask of a new shell with twice the limit.
- `apps/desktop/test/login-shell.test.ts` "ends with the shell a program its files wait for": the reads stand on the shell having started both programs, shown reached by the ask with a longer limit until the file stands; the end of the one stands on the signal having reached it, shown reached by the wait at line 156.
- `apps/desktop/test/login-shell-pane.test.ts`, its cases: what a pane's command wrote stands on that command having written it whole, shown reached by the wait at line 51; what the sentence's command printed stands on its end, shown reached by the wait at line 92.
- none in `apps/desktop/test/claude-program.test.ts`, `apps/desktop/test/sample-gh.test.ts`, `apps/desktop/test/claude-adapter.test.ts`, `apps/desktop/test/role-shims.test.ts`: a shell or a session the case starts and whose end it waits for; `apps/desktop/test/worktree-starts.test.ts`: a unit called with folders and a shell whose end it waits for; `apps/desktop/test/claude-adapter-reads.test.ts`, `apps/desktop/test/claude-in-shell-reads.test.ts`, `apps/desktop/test/hooks-commands.test.ts`, `apps/desktop/test/ready-setup-run.test.ts`, `apps/desktop/test/view-repository-setup.test.ts`: units called with values; `apps/desktop/test/gate.test.ts`: cases that moved out; `apps/desktop/test/built-app-gh.test.ts`: a comment; `apps/desktop/test/built-app.ts`: the stand-in shell's name; `apps/desktop/test/full-process-shell.ts`: a process with no file descriptor left, read at its end; `apps/desktop/test/pane-first-start.test.ts`, `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/role-session-cases.ts`: the lookup's name.

One subject: `apps/desktop/test/built-app.ts` every unit of it starts, drives or ends the built app for a case, and the lines this work adds name the stand-in of its login shell.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the tree types and lints after the merges, which rewrote imports in four test files | `apps/desktop/test/sample-gh.test.ts:14` | the broad run, which the orchestrator takes |
| Whether macOS keeps a shell past SIGKILL on a real folder that does not answer, and lets it go when the folder is ejected | `apps/desktop/src/daemon/login-shell.ts:120` | a person whose folder goes away, after the release. `gaps.md` holds it |

## Probes

Each ran in a clone at the target, with stand-in shells and homes of their own. `<probe>` is `test_tmp_merge.test.ts` of the round's scratch folder, over the helpers of `claude-program.test.ts`. `<t>` is `node scripts/test-in-electron.mjs`, started in `apps/desktop`.

| Command | Result |
|---|---|
| `<t> <probe>`: an alias of a stand-in, one that gives no version, one that leads into a worktree, each asked by one or three sessions; a silent shell read by three at once | as the first `What matched:` line says |
| `<t> <probe>`: a shell that answers whole and stands, whose `claude` is refused, and the alias mended | the same refusal after the mending, with one shell started; a new ask once that shell had ended |
| `<t> test/file-sizes.test.ts` | exit 1, naming `daemon-pull-request.ts` with 1,001 lines; exit 0 with the change of finding 1 |
| `<t> test/sample-gh.test.ts test/claude-program.test.ts`, the two cases of finding 2, each shell 11 seconds late | both failed |
| `agentic mutate` on `login-shell.ts`: no home folder for the ask; the shell that gave no `PATH` not named | 2 red, by `login-shell.test.ts` and `worktree-starts.test.ts` |
| `agentic mutate` on `gh-on-path.ts`: the shell's `PATH` named in each sentence; a `gh` passed over without the shell that gave none | 2 red, by the same two |
| `agentic mutate` on `daemon-pull-request.ts`: no `PATH` handed to the sentence | 1 red, by `worktree-starts.test.ts` |
| `agentic mutate` on `adapters/claude.ts`: the alias's file started as it stands; the main checkout's file given to a pane; the lookup kept after a refusal | 3 red, by `claude-program.test.ts` and `claude-adapter.test.ts` |
| `<t> test/daemon-files-app.test.ts -t "opens a pane through"` with `signature` taken out of the adapter's options in `main.ts` | failed: the session was refused |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-pull-request.ts`, 1,001 lines, and `built-app.ts`, 970 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, the lines judged above |
