# Review round 2: 1797838314-a-gate-record-names-the-processes-its-run-left

```aicd
target: 5edfa4fec, fixes 947827ebe..5edfa4fec
```

This is a verifying round after a fix pass and a merge of the base. Its range holds the orchestrator's rewrite of H2 (`522864b59`), the merge of `origin/release/next` at `715699e84` that took #615 (`d4edd4aea`), the two fixes (`ae2c6332a`, `9b51da6b9`) and round 1's record with its closes (`5edfa4fec`). The round reviewed the fix commits and the merge's resolution, which `git show --remerge-diff d4edd4aea` printed for `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/daemon-gate.ts`, `docs/architecture.md` and `docs/architecture.ko.md`, and it held the work item against the merged tree. The text the merge brought in from the base is #615's, and the round reviewed none of it as code. The issue was read with `gh issue view 602 --json title,body,comments`. The probe and the break ran in a clone of the branch at `5edfa4fec`, made with `git clone --no-local` in the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in. That clone is written `<clone>` below.

Carried from round 1 and not re-established: the claims of phase 1's seven breaks of `daemon-gate.ts` and phase 2's eight breaks of `chain-command-stages.ts`, which round 1 read against the cases they name; the merge moved none of the lines those breaks replaced. The coordinates round 1 named, `apps/desktop/role-bundle/agents/inspector.md:214`, `apps/desktop/src/daemon/failing-cases.ts#lineOf` and `apps/desktop/src/daemon/worktrees.ts:30`, were opened again at `5edfa4fec` and still state what round 1 read there.

## Findings

### 1. A leftover's command line still names the person's home folder where no `/` follows it in the line

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-leftovers.ts:136`, `apps/desktop/src/daemon/gate-leftovers.ts:150`, `apps/desktop/test/gate-leftovers.test.ts:146`, `agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/frame/design.md:87`, `agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/changelog.md:6`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `<clone>/apps/desktop`; executed `git grep -n -F "home folder" -- apps/desktop/src/daemon/gate-leftovers.ts apps/desktop/test/gate-leftovers.test.ts agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/frame agentory/threads/1797838314-a-gate-record-names-the-processes-its-run-left/changelog.md`; read `apps/desktop/src/daemon/gate-leftovers.ts:150`, `apps/desktop/src/daemon/failing-cases.ts:34`, `apps/desktop/role-bundle/agents/inspector.md:214`
reopens: round-1#1
recurs: round-1#1
```

Why the close does not hold: round-1#1 asked that no committed record name a person's home folder. The fix writes the home folder `~` only where `/` follows it (`gate-leftovers.ts:150`, `command.split(`${home}/`)`). That is the rule round 1's own paste-ready fix gave, and the fix pass applied it as given. The case at `gate-leftovers.test.ts:146` pins it: it asserts that `/Users/x` standing as the last argument stays `/Users/x`. So the defect stands for every command line that holds the home folder with anything but `/` after it. The probe gave `leftItems` the home `/Users/x` and four such lines: `/usr/bin/find /Users/x -name a`, `/usr/bin/a --root=/Users/x --b`, `/usr/bin/a /Users/x:/usr/bin` and `/usr/bin/a '/Users/x'`. Each came back with `/Users/x` in it. With the default home, the paragraph and the clause both kept the home folder of the probe's own process for `/usr/bin/find <home> -name a`. A home folder given with a `/` at its end, as `HOME` may hold it, matches nothing: `split("/Users/x//")` finds no place in `/Users/x/a`, so every path under it stays whole (read, `gate-leftovers.ts:150`). H2 at `frame/design.md:87` and the bullet at `changelog.md:6` both end the rule with "so no record names a person's home folder". The code does not keep that promise, and the settle copies the changelog's sentence into the release's notes.

Why it matters: the paragraph is committed in `trail/gate.md` and pushed in the pull request, as round-1#1 states. The role bundle forbids a real absolute path in a record (`inspector.md:214`). `failing-cases.ts#lineOf` (`failing-cases.ts:34`) writes every place of the home folder `~`. A leftover whose arguments name the home folder alone is rarer than one that names a path under it. A file watcher, a `find` or a server given the home folder as its root is one such leftover, and the record then names the person's login.

The fix writes the home folder, with any `/` at its end taken off, as `~` wherever no character that continues a folder's name follows it. Such a character is a letter, a digit, `.`, `_` or `-`. So `/Users/xy`, `/Users/x.bak` and `/Users/x-old` stay whole, and `/Users/x`, `/Users/x/…`, `/Users/x:` and `'/Users/x'` are written with `~`. An empty home, or `/`, still changes nothing, since taking the end's `/` off leaves it empty. The replacement stays in `leftItems`' own body, as the fix pass kept the last one there (round-1#1's close). The round ran the replacement over the inputs of the case below with `node <scratch>/test_tmp_snippet.mjs`, where `<scratch>` is the round's scratch directory, and it gave the strings the case asserts. The search on the fact's words above printed these statements of the rule: `changelog.md:6`, `frame/design.md:87`, the docstring of `leftItems` at `gate-leftovers.ts:140`, `:143` and `:145`, the docstring of `plain` at `gate-leftovers.ts:65`, and the case's name and comment at `gate-leftovers.test.ts:146` and `:148`. The docstring of `plain` and the comment at `:148` state nothing the fix changes. The search is a sample under contract rules 12 and 19, since a statement of the rule in other words escapes it. A home folder a command line spells another way, such as through `/System/Volumes/Data`, is outside what the fix reaches and stays a sample's gap.

```ts
// apps/desktop/src/daemon/gate-leftovers.ts
/**
 * The leftovers as a paragraph and a clause name them: the first
 * `LEFTOVERS_NAMED`, each by its command line in a span of code, its id, its
 * age and its CPU time, separated by `; `, and the count of the rest. The
 * command line has the home folder `home`, with any `/` at its end taken off,
 * written `~` wherever no letter, digit, `.`, `_` or `-` follows it, so a
 * record names no person's folder (as `failing-cases.ts#lineOf` writes a
 * message), and a folder whose name only begins with the home folder's name
 * stands as it is; it is then made `plain` and cut to `COMMAND_CHARS`
 * characters with `…` after a cut. `home` is the home folder of the process
 * that writes the record where none is given, and an empty `home`, or `/`,
 * changes nothing.
 */
export function leftItems(left: readonly Leftover[], home: string = homedir()): string {
  const bare = home.replace(/\/+$/u, "");
  const homeAt = bare === "" ? null : new RegExp(`${bare.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?![\\p{L}\\p{N}._-])`, "gu");
  const items = left.slice(0, LEFTOVERS_NAMED).map(({ pid, command, age, cpu }) => {
    const named = homeAt === null ? command : command.replace(homeAt, "~");
    const chars = [...plain(named)];
    // ...the rest as it stands
  });
  // ...the rest as it stands
}
```

```ts
// apps/desktop/test/gate-leftovers.test.ts, the case at :146, its name and its first assertion replaced, and two assertions added after it
it("name a command line with the home folder, with any `/` at its end taken off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, before the cut, and leave a folder whose name begins with the home folder's name as it stands; the paragraph and the clause write the home folder of the process that writes them so (round-1#1, round-2#1)", () => {
  expect(leftItems([left(1, "/Users/x/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a /Users/x.bak /Users/x-old /Users/x")], "/Users/x")).toBe("`~/.owlery/worktrees/r/b/node_modules/.bin/esbuild --service /Users/xy/a /Users/x.bak /Users/x-old ~` (pid 1, running for 00:05, 0:00.01 of CPU)");
  expect(leftItems([left(1, "/usr/bin/find /Users/x -name a --path=/Users/x:/bin '/Users/x'")], "/Users/x/")).toBe("`/usr/bin/find ~ -name a --path=~:/bin '~'` (pid 1, running for 00:05, 0:00.01 of CPU)");
  // ...the cut, the empty and the `/` home and the two lines of `mine` as they stand, then:
  expect(leftParagraph({ left: [left(1, `/usr/bin/find ${homedir()} -name a`)] }, "below")).not.toContain(homedir());
});
```

H2 of `frame/design.md` then reads `` `<command>` is the command line with the home folder of the process that writes the record, with any `/` at its end taken off, written `~` wherever no letter, digit, `.`, `_` or `-` follows it, then each backtick replaced by `'` and each control character replaced by a space, cut to its first 200 characters with `…` after a cut, so no record names a person's home folder``. The orchestrator rewrites H2 in place (`skills/implement/decisions-after-the-frame.md`). The fix pass rewrites the sentence of `changelog.md:6` the same way: `A command line has the home folder of the process that writes the record written ~ wherever it ends a folder's name, then its backticks and control characters replaced, and is cut at 200 characters.`

```aicd
verdict: fixed 5a14fdc14
answer: The orchestrator applied the round's paste-ready fix in `leftItems`' own body (no new unit), the case at `gate-leftovers.test.ts:146` with its two assertions, and the sentences of H2 and `changelog.md:6`. executed: `node scripts/test-in-electron.mjs test/gate-leftovers.test.ts` in `apps/desktop` gave `Tests  11 passed (11)` with the fix, and `Tests  1 failed | 10 passed (11)` with `gate-leftovers.ts` at `5edfa4fec`, the new case the one failed; `pnpm run typecheck` exited 0. The commit changes one file outside its tests and the records, by 11 lines added and 8 deleted, and alters no format another program reads: the paragraph's reader reads it as prose. The paths into and out of `leftItems`, each with the case of `gate-leftovers.test.ts` that holds it, the case opening "name a command line with the home folder" unless another is named: a home given, and the home of the process by default (its lines of `mine`, through `leftParagraph` and `withLeftClause`); an empty home and `/` (its loop over `""` and `"/"`); a home with a `/` at its end (its second assertion, `/Users/x/`); the home followed by `/` (its first assertion); followed by a character that continues a folder's name, a letter, `.` or `-` (`/Users/xy`, `/Users/x.bak`, `/Users/x-old`); followed by anything else, a space, `:`, `'` or the line's end (its first and second assertions); a home whose name holds characters a pattern reads as more (its assertions on `/Users/a.b+c` and `/Users/a(b`, added at d9a041bd5, which fail with the escape taken out: `Tests  1 failed | 10 passed (11)`); several places in one line (its second assertion); the cut after the replacement (its assertion on `long`); the count past ten and `plain` (the cases of S5 and S6). The items the replaced split on the home folder followed by `/` handled: the home followed by `/`, written `~/` as before (its first assertion); a folder whose name begins with the home folder's name, left as it stands as before (`/Users/xy`); an empty home and `/`, which change nothing as before; and the home as a whole argument, which the split left whole and the pattern writes `~`, the change the finding asks for (`/Users/x` at its first assertion's end).
```

## Confirmations

```aicd
confirms: round-1#2
```
What holds: the case of `apps/desktop/test/chain-gate-leftovers.test.ts` opening "are named in the failure of a pass whose record the reader refused" holds the clause the daemon adds after the record's refusal. The round broke `daemon-gate.ts:431` as round-1#2's `evidence:` line gives it, so the clause follows only a failure of the command's end, and ran that line's command again. The case failed on its `toMatchObject` of the stage's failure, which came back as the reader's sentence alone. The other 26 cases of the two files passed. The close's two changes to the round's case stand: the case reads the chain's sentence of the stop, and reads that the head holds no `trail/gate.md` (`chain-gate-leftovers.test.ts:90`). The fix replaced no mechanism and is of no race, and its mutation run of one break left no survivor, so the close owes no list the `answer:` lacks. executed.

What matched: whether the change does what the issue asks, at the merged tree. Both runners still read the machine's processes once each run's command has ended, and before the run's folder is removed: `daemon-gate.ts:416`, before the removal at `daemon-gate.ts:442`, and `chain-command-stages.ts:597`, before the removal at `chain-command-stages.ts:600`. #615 now names the run's folder by its maker's id (`gate-folder.ts:54`). Both runners hand `runLeftovers` the path `GateFolder.folder` holds, so the match by the folder's path holds that name too. The cases that read a child by its folder read the path from the child itself (`left.tmp`), and hold no name of the folder. read.

What matched: whether what worked before still works after the merge. The resolution by hand kept both modules' imports in both runners. It kept #615's docstring sentences on the removal of left folders and the signal hold in `chain-command-stages.ts#gate`, with this work's sentence on the read after them. In both editions of `docs/architecture.md` it kept #615's paragraph, with this work's operation before the sentence on the folder's removal, and one `check:` line naming both works' files. Each `to` of `frame/design.md` *Rule changes* stands whole in its document, and each `from` on `docs/architecture.md` and its Korean edition stands once. The break's run above passed every other case of `chain-gate-leftovers.test.ts` and `chain-gate.test.ts` at the merged tree. read and executed.

What matched: whether the tests protect the change. The seam the fix diff adds is `leftItems`' default home, which `leftParagraph` and `withLeftClause` reach. The two lines of `mine` in the case at `gate-leftovers.test.ts:146` hold it, and the build's mutant that set the default to `""` went red on that case (round-1#1's close). The resolution by hand changed imports, docstrings and documents, and no seam of code. read.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stages; this work's two lines extend its existing case of the left child to read that child's paragraph in the committed record, and the merge's two lines from #615 change that file's existing cases of the run's folder, so the file still holds one subject.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed:

- `paired titles 20/26`, `chain-command-gate-leftovers.test.ts:93` with `chain-gate-leftovers.test.ts:93`: the case stands. The first runs the pane's `chain-command-stages.ts#gate`, and the second runs the daemon's `daemon-gate.ts#GateSubject.runGate`. Each holds the run again for load on its own runner, and a break of either runner's `earlier` seams fails only its own case.
- `paired titles 36/41`, `chain-command-stages.test.ts:517` with `chain-gate.test.ts:530`: the case stands, for the same reason. Each holds the child left in a group of its own, named by its folder, on its own runner.

The case the fix pass added to `chain-gate-leftovers.test.ts` covers what no case of its group covered: the daemon's clause on a refused record, which round 1's break showed no case held. The pane's case of the same path stands in `chain-command-gate-leftovers.test.ts`, on the other runner.

## Nits

| What differs | Location |
|---|---|

Round 1's nit on the missing `check:` lines of the operations on `docs/architecture.md` and `docs/architecture.ko.md` still stands as round 1 wrote it, and this round does not write it again.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop app's whole suite, the repository-wide checks and the typecheck at the audited commit, with the test files that read the paths the merge resolved, which the fix pass left to the broad run. The round's runs are the probe and the break below. The suite stays `unverified`. | `gaps.md` `## Not verified`, the rows of phases 1 and 2 | the orchestrator, by the broad run |
| An inspector spawned under the changed `apps/desktop/role-bundle/agents/inspector.md` reads the paragraph as a row and no reason (S10). | `gaps.md` `## Not verified`, the row of phase 2 (S10) | the orchestrator, before the preflight |
| Whether a run that left a process should withhold the work. `frame/questions.md` Q1 went on its default, a row and no reason. | `frame/questions.md` Q1 | a person |
| Whether a pane's run that an interrupt, `SIGTERM` or `SIGHUP` ends should name what it left. The merge brought #615's signal hold into `chain-command-stages.ts#gateRun`. Such a run reads its leftovers, but its refusal at `chain-command-stages.ts:604` names only the signal. The hold raises the signal once the stop and the removal end, so that refusal seldom reaches the error output (`chain-command-signals.ts`). Before the merge a signal ended the command at once and named nothing either, so nothing that worked before broke. A process outside the command's group, the kind that spins for hours, stays unnamed for such a run. The frame predates #615, and H3 does not say whether a run a signal ends counts. Whether to file this beside #1303 is not this round's call. | `apps/desktop/src/daemon/chain-command-stages.ts:604`, `frame/design.md` H3 | the orchestrator |

With finding 1 closed and these rows answered, what comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `<clone>/apps/desktop` | exit 0, 2 passed. Round-1#1's probe, written again with the home folder of the probe's process: the record `gateText` built from a leftover at `<home>/.owlery/worktrees/repo/branch/node_modules/@esbuild/darwin-arm64/bin/esbuild --service=0.28.2 --ping` held `~/.owlery/…` and no home folder, and its reader refused nothing and read one run. Four lines that hold `/Users/x` with no `/` after it, given the home `/Users/x`, each kept `/Users/x`. With the default home, the paragraph and the clause of `/usr/bin/find <home> -name a` each held the home folder (finding 1). |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-gate-leftovers.test.ts test/chain-gate.test.ts` in `<clone>/apps/desktop`, with `daemon-gate.ts:431` broken to `if (failure !== null && outcome.failure !== null) failure = withLeftClause(failure, left);`, then restored | exit 1, 1 failed and 26 passed: the case opening "are named in the failure of a pass whose record the reader refused" failed on its `toMatchObject` of the stage's failure (round-1#2 confirmed) |
| `node <scratch>/test_tmp_snippet.mjs`, `<scratch>` the round's scratch directory | exit 0. Finding 1's replacement wrote `~` for the home `/Users/x` at the line's end and before `/`, kept `/Users/xy`, `/Users/x.bak` and `/Users/x-old`, wrote `~` for the home `/Users/x/` before a space, before `:` and inside quotes, and changed nothing for an empty home or `/` |
