# Review round 3: 1798872483-the-release-session-reads-only-what-is-published

```aicd
target: 7fe0427f2, fixes 3240fe0e4..7fe0427f2
```

## Findings

None. Round 2's finding is answered below, and the fix passes leave nothing open.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: with each checkout handed to `checkoutReads` as one of `others`, `apps/desktop/test/unread-checkouts.test.ts` "are refused by the system in the main checkout" is red at the added command, which reads the stash of the repository whose git folder stands apart. The same break survived in round 2.

What matched: the claim that a checkout whose path holds `[` is refused nothing in the cases' helper alone. I judged it against the published `@anthropic-ai/sandbox-runtime` and not against the helper. Round 1 said that such a checkout is read and that the session's own files are refused. That came from the helper's profile of that day, and the published source shows it wrong.

- **Every version of Claude Code that Owlery supports.** `dist/sandbox/path-entries.js#literalReadings` takes an entry also as the name it spells. The file is absent in 0.0.78, and is the same in 0.0.79 and 0.0.84. The program of Claude Code 2.1.329, which `MIN_CLAUDE_VERSION` names, holds that function in readable text, and its calls for what is refused, what is given back and what may not be written. It also holds 66 of the 93 longer messages that 0.0.80 has and 0.0.79 has not, so the sentence on 0.0.80 stands. The code of 2.1.358 is not readable as text. It holds the name `literalAllowWithinDeny`, which 0.0.78 lacks and 0.0.79 brought.
- **What is refused, given back and may be written.** Profiles written by the source's own `wrapCommandWithSandboxMacOS`, at 0.0.80 and at 0.0.84, ran under the system's program with the lists the product's own functions make. There were 30 commands in each of 11 names: `plain`, `[WIP] app`, `[일] 앱`, `a*b`, `what?`, `[a]?*`, `x]y`, `a[b`, `[!a] [z-a]`, `**` and `{a,b}[c]\d`. In each name a judgment's commands were refused the checkout's file, by its path, in capitals and through `/System/Volumes/Data`, its stash, a login of the home and every write, and its own files and git were read. Without the sandbox every refused read that was tried came through. A crafter's commands wrote in their worktree, their scratch folder and the git store, and nowhere else.
- **More than one such letter.** `[a]?*`, `[!a] [z-a]`, `**` and `{a,b}[c]\d` gave what `plain` gave, in the checkout's name and in the folders above it at once.
- **The login places and the `.env` patterns below such a folder.** The home stood below the folder so named. `.ssh` and `.claude.json` were refused, the checkout's `.env` was refused, the work item's own `.env` and the checkout's `.env.example` were read by its session, and the example was refused to a judgment.
- **A folder that does not stand yet.** The source looks at the disk each time it wraps a command. Under a profile made before the folder stood, a name whose pattern does not match itself, as `[WIP] app later`, was read by that one command. Under the next command's profile it was refused. So the gap is a folder that appears while one command runs. The list holds what Owlery keeps as the session starts, and those folders stand.

What matched: one thing is not given back, and it is no finding. Where the config folder of an account stands below a name such as `[WIP] app`, its `shell-snapshots` is a link, and the source gives nothing back through a link that follows such a letter. A command then runs without the person's shell setup. Owlery's folder of accounts stands in the home, so this takes a home folder whose name holds brackets, `adapters/claude-login-places.ts` is the base's, and nothing more is read by it. The corrected helper lets that read through, since it looks at a link only where the letter itself stands. No case stands on the difference.

What matched: the three new cases. With the helper reading an entry as a pattern alone, each is red: `[WIP] app` at the refused file, `a*b` and `what?` at a session's own files. So none repeats another's fact for the letters that match themselves.

What matched: the merge `736715b84`. In both editions of `docs/architecture.md` each sentence is one parent's, and none that a parent dropped is back. `claude-program.test.ts` uses the names of both parents' imports. #2293 finds the person's `claude` through `claude-in-shell.ts` and hands the same `cli` and `path` to the start, which then asks `lookedFrom`, `namesFor` and `programFor` as this work has it (`apps/desktop/src/daemon/adapters/claude.ts:670`). So a `claude` that an alias names is looked at in the main checkout for a judgment's session too, and what #2293 writes of a role session holds for it.

What matched: each sentence of `changelog.md`, and each that this work adds to the two editions of `docs/architecture.md`, is true at the target. None speaks of a folder's letters, and none needs to. The rows of *Judgments of the run* and of `gaps.md` on the letters, `pr.md` and the paragraph of `routing.md` are true as well. The row on the head comment of `worktree-starts.ts` is still due, since #2290 is not in the base.

Carried from round 2, and touched by nothing in the range: the lock on the folder, the making of the repository and the limits `gaps.md` names.

Judged from `case-candidates.mjs --new origin/release/next`:

- `paired`, `release-number.test.ts:97` and `release-proposal.test.ts:111`: both stand. Each holds the text of another prompt.
- `unasserted`, `commit-repository.test.ts:194`: it stands. Its assertions are in `holdsOnly`.
- `unasserted`, `judgment-worktree.test.ts:235`: it stands. Its assertion is the wait `gone`.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` and `apps/desktop/src/daemon/adapters/claude.ts` are past the guide of 800 lines, by lines rounds 1 and 2 judged. The range adds none of this work's to either.

Cases that drive another program:

- `apps/desktop/test/role-session-proposal.test.ts` "reads the files of the main checkout's commit": the changed lines rename the repository's folder and read its name; each read still stands on the sessions' ends, as round 2 found
- none in `apps/desktop/test/unread-checkouts.test.ts`: the changed cases run each command and each git to its end

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A real session in a folder whose name holds `*` or `?`. The brackets alone were met by one | `gaps.md` *Not done* | nobody in this run; the published source and its profiles stand for it |
| How a Claude Code after 2.1.329 reads the entries, beyond the one name found in 2.1.358, since its code cannot be read as text | the program of 2.1.358 | the orchestrator's real run in `[일] 앱`, for the version installed there |
| The whole suite, the lint and the typecheck, labelled `unverified` by the build, and honestly so | `gaps.md` rows 1 and 4 | the broad run |

## Probes

| Command | Result |
|---|---|
| `npm pack` of `@anthropic-ai/sandbox-runtime` 0.0.78, 0.0.79, 0.0.80, 0.0.82 and 0.0.84 and of Claude Code's program 2.1.329, 2.1.341 and 2.1.358, unpacked and read, none installed and none started | as the first item of the claim says |
| `node scripts/test-in-electron.mjs test/test_tmp_real.test.ts` in `<clone>/apps/desktop`: the profiles of 0.0.80 and 0.0.84, 11 names, 30 commands each, then a folder that comes to stand | every command as it should be in both versions, but the read through the account's linked snapshots in the five names whose pattern does not match itself. The later folder: read under the earlier profile in those five names, refused under the next in all |
| The same file, each refused read with no sandbox | each came through |
| `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts`, `checkoutReads(cwd, home, checkouts, others,` to `checkoutReads(cwd, home, [], [...others, ...checkouts],`, over `unread-checkouts` | red at "are refused by the system in the main checkout" |
| `apps/desktop/test/launch-sandbox.ts` with `readings` giving each entry as a pattern alone, over `unread-checkouts` with `-t "in a checkout named"` | three red, one for each name |
| A comparison of each sentence of both editions of `docs/architecture.md` at `736715b84` with its two parents | none in neither parent, none revived, none lost |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three candidates and two files, judged under *Confirmations* |
