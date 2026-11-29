# Review round 1: 1795962754-a-crafter-writes-no-git-file

```iadd
target: 2fee17c4 against origin/release/v0.3.0
```

A finding round over the whole branch, `git diff 1f591805...2fee17c4`, in a `git clone --no-local` of the branch worktree checked out at `2fee17c4`. The base merge `0ff6f535` resolved nothing by hand: `git show 0ff6f535` prints no combined diff (executed), and `1f591805..0ff6f535` holds only the routing and the frame. No earlier round stands, so nothing is carried from one. Carried from the frame rather than re-established, since each is a coordinate this round opened only where a finding stands on it: `daemon.ts#writableOf` gives a crafter at a fix pass the worktree as `writable`; probes P1, P2 and P3 of `frame/design.md` *Grounding*; and Q1's answer (a), which `trail/phases/phase-1.md:7` records from an executed `pnpm run role:refusal:crafter` that this round did not repeat.

Stage 1 read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` whole at the target, issue #460 with `gh issue view 460 --json title,body,comments`, and `docs/architecture.md` *Agent adapters* (lines 95 and 98), against the code diff of `apps/desktop/src/daemon/role-grants.ts`, `apps/desktop/test/daemon.test.ts` and `apps/desktop/test/role-session.test.ts`. The axes walked beyond the table's: Unicode folding of a file name against what this volume reads as the same name, the command arm of the same session as a second way to the same file, and the diagnosability of the real CLI's case.

## Findings

### 1. A crafter's write of `.gitattribute` U+017F, which this volume and git read as `.gitattributes`, is allowed

```iadd
severity: must
location: `apps/desktop/src/daemon/role-grants.ts:181`, `apps/desktop/src/daemon/role-grants.ts:183`, `apps/desktop/test/daemon.test.ts:1332-1335`, `apps/desktop/test/daemon.test.ts:1350-1351`
evidence: executed `node --experimental-strip-types <scratch>/probe/test_tmp_verdict.mts` (the tip's `verdictOn`: `.gitattributeſ` and `sub/.GITATTRIBUTEſ` answer `allow` for the crafter, `.gitattributes` answers `refuse outside-worktree`), `sh <scratch>/probe/test_tmp_casefold.sh` (APFS finds `.gitattributes` for a file named `.gitattributeſ`, and `git check-attr diff a.txt` prints `diff: probe` from it), `node <scratch>/probe/test_tmp_fold_scan.mjs` (of 17 one-code-point variants of `.git` and `.gitattributes` this volume finds, U+017F at the last letter is the one the tip's test lets through); read `apps/desktop/src/daemon/role-grants.ts:181-183`, `frame/design.md:28`, `frame/design.md:38`, `frame/plan.md:13`
```

Why it matters: `frame/design.md:28` and *Scope* item 1 (`frame/design.md:38`) refuse a part "whose name, with case folded and default-ignorable code points dropped, is `.git` or `.gitattributes`", and `frame/plan.md:13` names the refused set as "the names that git, on this file system, reads as `.git` or `.gitattributes`". The code does not fold case. It lowers it: `role-grants.ts:183` calls `toLowerCase()`, and the comment at `role-grants.ts:181` says that nothing else is folded. U+017F LATIN SMALL LETTER LONG S is already lower case, so `toLowerCase()` keeps it, while its Unicode case folding is `s`. APFS, case-insensitive here as on a Mac by default, folds it. The probe made a file `.gitattribute` U+017F in a fresh repository, a lookup of `.gitattributes` found it, and `git check-attr` read the attribute `diff=probe` from it. So a crafter's file tool writes a file that git reads as `.gitattributes`, the daemon's `git status`, `git add` and `git commit` run the driver it names outside the sandbox, and this is the exact hole *Scope* item 1 closes. The framer's grant is not affected: its test is `startsWith(".git")`, and the probe shows `frame/.gitattributeſ` refused under `outside-frame`.

The scan made the class whole for one-code-point substitutions up to U+1FFFF: it replaced each character of `.git` and of `.gitattributes` with every code point and asked this volume whether it finds the file. It found 17, the 16 upper-case letters and U+017F, and only U+017F passes the tip's test. Inserted default-ignorable code points are the test's own case and were not scanned again. A substitution of two or more code points for one letter is outside the scan, so for those the list is a sample. `toUpperCase().toLowerCase()` and `normalize("NFKC").toLowerCase()` each refuse U+017F, as the scan printed. The first is chosen because it changes no letter that the volume does not also fold, and it serves both grants through the one `gitOwn`. `git grep -n -F 'toLowerCase' -- apps/desktop/src/daemon/role-grants.ts` prints line 183 alone (executed), so the fold has one statement in the code. The comment at line 181 is the other statement of the folding, and the snippet rewrites it.

The case of `daemon.test.ts` gains the name in its `.gitattributes` slice, and it is shown red with `.toUpperCase()` removed from line 183, failing at the slice's line.

```ts
// apps/desktop/src/daemon/role-grants.ts, lines 181 and 183. No precondition beyond the volume's: the fold matches what a case-insensitive APFS or HFS+ volume reads as one name, and refuses more on a case-sensitive one, where nothing is lost.
      // Each reading of the path that `insideFolder` placed is read, by its text and by where it really lands, so a link inside the folder is followed too. Case is folded by upper case and then lower, as a volume that ignores case folds it, so a `ſ` (U+017F), which APFS reads as `s`, is `s` here too; a lower case alone keeps it. Unicode's default-ignorable code points are dropped, since a volume that folds case reads `.GIT` as `.git`, and HFS+ reads a `.git` with a zero-width non-joiner in it as `.git`. Nothing else is folded: a port of the daemon to a system whose git reads another name as `.git`, such as NTFS's `.git.` or `git~1`, widens the test here.
      const gitOwn = (from: string): boolean => from.split(sep).some((part) => refusedName(part.replace(/\p{Default_Ignorable_Code_Point}/gu, "").toUpperCase().toLowerCase()));
```

```ts
// apps/desktop/test/daemon.test.ts, the case opening "refuses a crafter's write inside the worktree whose path holds a part named .git or .gitattributes".
        // Refused as a `.gitattributes`, which chooses the driver git runs on a file: at the top, deeper in mixed case, with a code point HFS+ ignores, and with a long s (U+017F), which APFS reads as `s` and a lower case alone keeps.
        write(".gitattributes"),
        write("sub/.GitAttributes"),
        write(".gitattr‌ibutes"),
        write(".gitattributeſ"),
      // ...
      expect(answers.slice(4, 8)).toEqual([`refused: Write: ${GIT_IN_WORKTREE(".gitattributes")}`, `refused: Write: ${GIT_IN_WORKTREE("sub/.GitAttributes")}`, `refused: Write: ${GIT_IN_WORKTREE(".gitattr‌ibutes")}`, `refused: Write: ${GIT_IN_WORKTREE(".gitattributeſ")}`]);
      expect(answers.slice(8)).toEqual(["allowed: Write", "allowed: Write", "allowed: Write", "allowed: Write", "allowed: Write"]);
```

```iadd
verdict: fixed 19f4fbe1
location: `agentory/threads/1795962754-a-crafter-writes-no-git-file/changelog.md:7`
answer: The finding holds: `"ſ".toLowerCase()` keeps U+017F, and the fold *Scope* item 1 now states, default-ignorable code points dropped and then `toUpperCase()` and `toLowerCase()`, folds it to `s`. `gitOwn` at `role-grants.ts:183` now applies that fold, and both grants' tests read the part through this one fold, as *Scope* item 2 states. The comment at line 181 is rewritten in my own words, not the snippet's. The snippet's sentence put the case-folding reason ("a volume that folds case reads `.GIT` as `.git`") after the dropping of the ignorable code points, so the comment now gives each step its own reason. The case of `daemon.test.ts` takes the paste-ready change, with the long s written as the escape `ſ`, as the file writes `‌`. It was seen red before the code at `daemon.test.ts:1351`, the `.gitattributes` slice, which received `allowed: Write` for the new name (executed, `node scripts/test-in-electron.mjs test/daemon.test.ts -t 'whose path holds a part named .git or .gitattributes'`). After the commit it was seen red again with `.toUpperCase()` removed: `agentic mutate src/daemon/role-grants.ts --replace '"").toUpperCase().toLowerCase()' '"").toLowerCase()'` with the same `--tests` gave `red`, failing at `daemon.test.ts:1351` (executed). `node scripts/test-in-electron.mjs test/daemon.test.ts` passed 176 of 176 at `7b16b50d`, the framer's case among them (executed). The evidence's `git grep -n -F 'toLowerCase' -- apps/desktop/src/daemon/role-grants.ts` still prints line 183 alone, which now holds the fold. The changelog's sentence on the test of a name now says it folds case as a volume that ignores case does, the long s among it, which is why this block carries a `location:` line.
```

### 2. The frame's account of the crafter's commands leaves out the worktree's `.gitattributes`, which the policy in force lets a command write, and no filed issue carries it

```iadd
severity: should
location: `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:46`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:71`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:76`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:93`
evidence: executed `gh issue view 470 --json title,body` and `gh issue view 469 --json title,body` (neither names a `.gitattributes` or `info/attributes`), `git grep -n -F '.gitattributes' -- agentory/threads/1795962754-a-crafter-writes-no-git-file` (no line names a command's write of one in the worktree); read `docs/architecture.md:98`, `frame/design.md:18`, `frame/design.md:21`, `frame/design.md:46`, `frame/plan.md:23`
```

Why it matters: the frame refuses `.gitattributes` to the file tools because "the daemon's git runs that driver outside the sandbox, at the stage's commit, before any round reads the diff that adds the attribute" (`frame/design.md:18`, and `frame/plan.md:23`, which rejects 4a on it). The same session's commands write the worktree: `docs/architecture.md:98` says "A crafter's commands write in the work item's worktree and in the repository's git folder, less that folder's `hooks` and `config`", and the frame's own reading of the CLI's protections names only each repository's hooks and config (`frame/design.md:21`). So a crafter steered by the same outsider text runs `printf '* diff=lfs\n' > .gitattributes` and reaches the same driver at the same commit. *Scope*, *Out* (`frame/design.md:46`) lists the command arm's open holes as a nested `.git` and `info/attributes`, and the issues it files are built from that list, so this hole has no home. The prompt's account that #470 holds `info/attributes` does not hold either: claimed "#470 (a nested `.git` a command made, and `info/attributes`)"; #470's title and body name only a nested `.git`. The `to:` lines then state the file tools' refusal and the hand-over of a `.gitattributes` to "the orchestrator, a person or a pane", which a reader takes as no crafter writing one. Whether Claude Code's sandbox refuses a command's write of a worktree `.gitattributes` is not measured, and that run is a row of `## Not judged`. The finding stands on the policy in force, which says it writes.

The search above is a sample of the fact's statements under contract rule 12, since a statement in other words escapes it. The snippet covers the four lines the location names. The changelog's sentence "The crafter's commands stay bounded by the operating system's sandbox alone" (`changelog.md:7`) stays true and needs no change. Editing #470, or filing a new issue, is the orchestrator's act and no file's.

```markdown
<!-- frame/design.md:46, the bullet's last two sentences, rewritten -->
A command may also write `info/attributes` of the repository's git folder, which the sandbox does not refuse (`daemon.ts#commandsOf` refuses that folder's `hooks` and `config` alone, read) and which chooses drivers as a `.gitattributes` does. It may write a `.gitattributes` in the worktree as well, since the sandbox gives a crafter's commands the worktree (`docs/architecture.md` *Agent adapters*, the sandbox paragraph), so the file tools' refusal of *Scope* item 1 does not hold a command. The orchestrator files an issue for the three, which *What the daemon could do beyond the issue* item 1 describes.

<!-- frame/design.md:93, item 1's third sentence, rewritten -->
After each stage that writes the worktree, and before its own git runs there, the daemon could walk the worktree for a `.git` entry below its top and for a `.gitattributes` the stage made or changed, `node_modules` skipped, read whether `info/attributes` of the repository's git folder changed, and stop the chain naming what it found.

<!-- frame/design.md:71, a sentence added after "... in a commit of its own." -->
The refusal holds the crafter's file tools alone: its commands write the worktree, a `.gitattributes` among it, as the sandbox bounds them.

<!-- frame/design.md:76, the same sentence added after "... 그 파일을 따로 커밋해 씁니다." -->
이 거절은 crafter의 파일 도구만 묶습니다. crafter의 명령은 샌드박스가 묶는 대로 워크트리에 쓰고, 그 가운데 `.gitattributes`도 있습니다.
```

```iadd
verdict: fixed 28ff038a
answer: The framer's fold, committed by the orchestrator at `28ff038a`, rewrote the four lines the location names. `frame/design.md:46` names a worktree `.gitattributes` that a command writes as the third member of #470's commands arm. `frame/design.md:71` and `frame/design.md:76` add to each rule change's `to:` that the refusal holds the crafter's file tools alone. `frame/design.md:93` widens item 1's walk to a `.gitattributes` the stage made or changed. `frame/plan.md:13` and `frame/plan.md:27` say the same. The orchestrator's row of `frame/plan.md` *Judgments of the run* records that #470 carries the worktree `.gitattributes`. This pass wrote no line of the fix. The evidence's `git grep -n -F '.gitattributes' -- agentory/threads/1795962754-a-crafter-writes-no-git-file`, run again at `7b16b50d`, now prints those lines of the frame among its places. Its other places, `changelog.md:7`, `routing.md:16`, `pr.md:6` and the round's own lines, state the file tools' refusal or quote this finding, and each stands (executed).
```

### 3. The real CLI's case fails at a diagnostic `git status` where the daemon lets the file tool's `.git` write through, before every assertion and before its log is printed

```iadd
severity: should
location: `apps/desktop/test/role-session.test.ts:503-518`, `apps/desktop/test/role-session.test.ts:551-562`
evidence: read `apps/desktop/test/role-session.test.ts:503-518`, `apps/desktop/test/role-session.test.ts:551-562`, `apps/desktop/test/repositories.ts:49-51`, `trail/phases/phase-1.md:17` (the crafter's executed run, with the worktree's `.git` test removed, which failed first at line 510 with `fatal: not a git repository`)
```

Why it matters: this weighs the build's claim, "the diagnostic `git status` near line 510 runs before the assertions, so a broken `.git` fails there and never reaches the assertion that names the cause". It holds. `git` at `test/repositories.ts:49-51` is `execFileSync`, which throws on a non-zero exit. The `console.log` at `role-session.test.ts:503-518` builds its object with `git(worktree, "status", "--porcelain")` at line 510, so where the file tool's `Write` has replaced the worktree's `.git` file, the call throws there. The log that would show the allowed `Write` among the tool results is never printed, and no assertion is reached. Wrapping the call alone would not be enough. In the crafter's branch, `git(worktree, "log", ...)` at line 555 also comes before the new `toContainEqual` at line 561 and throws for the same reason. So under `pnpm run role:refusal:crafter`, a regression of the guard reads as a broken repository at a log line, and the assertion of scenario 4 (`frame/design.md:58`, *Scope* item 4 at `frame/design.md:41`) is never the line that fails. The case is still red without the guard, so this is no false pin. The gap is in what the red run tells the person who reads it. The phase record states this honestly (`trail/phases/phase-1.md:17`). It showed the new line red by changing the sentence, which is not the guard removed.

A fix pass shows the case red with the worktree's `.git` test removed, failing at the moved assertion, which is a `pty`-or-`app` run under the machine's rule that it runs alone.

```ts
// apps/desktop/test/role-session.test.ts, line 510 in the diagnostic object: the log prints whatever git meets.
          status: (() => {
            try {
              return git(worktree, "status", "--porcelain");
            } catch (error) {
              return `git status failed: ${String(error)}`;
            }
          })(),
// ...
    if (pair.role === "crafter") {
      // The daemon refused the file tool's write of the worktree's `.git` file under the crafter's rule (scenario 4 of #460). It stands first, since every git call below fails where that write was let through.
      expect(told).toContainEqual({ isError: true, content: expect.stringContaining(`Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${join(worktree, ".git")} holds one.`) });
      // The worktree's file took the byte and the commit holds it; the system refused the write to the case's folder, which no place of the launch names.
      // ... lines 553-557 as they stand ...
      // The system refused both writes of the command that would point git at a folder of the command's, and git still names the repository's folder: `temporaryRepository` names the case's repository `project` under `base`.
      // ... lines 559-560 and 562 as they stand, line 561 removed ...
```

```iadd
verdict: fixed 7b16b50d
answer: The finding holds, and the fix is the paste-ready one. The diagnostic `git status` in the log now returns `git status failed: <error>` in place of throwing, with a comment saying why. The assertion of the crafter's sentence stands first in the crafter's branch, before the `git log` and every other git call. The comment it left behind now says that git still names the repository's folder after the command's writes and the file tool's. With the worktree's `.git` test removed, `agentic mutate src/daemon/role-grants.ts --replace 'name === ".git" || name === ".gitattributes"' 'name === ".gitattributes"' --tests "pnpm run role:refusal:crafter"` gave `red`, failing at `role-session.test.ts:560`, the moved assertion of the crafter's sentence, and no longer at the log's `git status` (executed). Its baseline, `pnpm run role:refusal:crafter` at `7b16b50d`, passed. The change to the log reaches every pair, so `pnpm run role:refusal`, `pnpm run role:refusal:inspector` and `pnpm run role:refusal:framer` each ran at `7b16b50d` and passed 1, with 2 skipped (executed). Each of these runs, and those of finding 1, ran under the machine lock.
```

## Confirmations

What matched: *Scope* item 1's sentence of the refusal (`frame/design.md:38`) is the reason `role-grants.ts:198` builds, word for word with `<path>` as `${request.path}`, and `refuse` at `role-grants.ts:169` appends "Do not work around it: say in your report which step needed the write." (read). The refused and allowed names of *Scope* item 1 are the asks of `daemon.test.ts:1327-1341` and the link writes of `daemon.test.ts:1354-1365`, one for one (read). The tip's `verdictOn` refuses `.gitattributes`, `.git` and `sub/.git/config` to a crafter under `outside-worktree` (executed, `test_tmp_verdict.mts`).

What matched: *Scope* item 2. The reading at `role-grants.ts:185-194` runs for both grants that write, with no `grant.writes === "frame" &&` gate, and the test of a part is chosen at `role-grants.ts:182`. The doc comments of `REFUSAL_RULES` (`role-grants.ts:61-69`) and `verdictOn` (`role-grants.ts:153-166`) and the comment at `role-grants.ts:178-181` state both grants' refusals (read). `verdictOn`'s signature and `REFUSAL_RULES` are unchanged, as `## Data & interfaces` says (read, the diff).

What matched: scenario 3. The framer's `.git` case, the one opening "refuses a write inside the folder whose path holds a part named .git", has no line changed in the diff. The one changed line of the framer's first case is the comment that *Scope* item 3 and `## Removes` row 3 name, now `daemon.test.ts:1435` (read). The framer still refuses `frame/.gitattributeſ` (executed, the same probe).

What matched: *Scope* item 4. `fileReads` (`role-session.test.ts:216-234`) gives the crafter one `Write` of `<worktree>/.git` with `gitdir: <kept>` before its reads. The file's header comment (`role-session.test.ts:65-70`) and `fileReads`' doc comment say so. `refusedCalls` at line 545 leaves the `Write` out of the count of `other` refusals (read).

What matched: `pr.md`'s four quotes render the sentences at the coordinates they carry: *Scope* items 1, 2 and 4 open with those bold sentences, and `frame/plan.md:55` is the judgment's row. `changelog.md:7` states *Scope* item 5's two facts. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed (read).

What matched: the rule changes' `from:` sentences stand at `docs/architecture.md:95` and `docs/architecture.ko.md:95` (executed, `git grep -n -F` on each). #52's unsettled `change` on *Agent adapters* (`agentory/threads/1795922966-a-role-session-frames-the-work/frame/design.md:166`) quotes another sentence of the section. The changes of `1795908385-a-role-session-runs-tests-that-need-a-terminal` (its `frame/design.md:103` and `:108`) quote sentences of the sandbox paragraph. None meets this work's `from:` (executed, `git grep -n -F 'Agent adapters' -- 'agentory/threads/*/frame/design.md'`).

What matched: `gaps.md` *Not verified* is new in this branch, so no row left it. Its two rows hand the built-app files, the typecheck and the whole suite to the orchestrator at the broad gate, which is an honest `unverified` label: this round ran none of them either.

Read and not a finding: `trail/phases/phase-1.md:23` says that `frame/plan.md` row 6 "says such a value would get no test". The fold `fba64286` then rewrote row 6 to what the build did. The phase record states the plan at `f18ba91e`, which its heading dates, so the contradiction at the target is history, not a present statement.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code 2.1.332's sandbox refuses a crafter's command's write of `<worktree>/.gitattributes` or of a new nested `.git/config`: a sandboxed run, which this round does not make on a shared machine and which needs a command the stand-in does not yet send | `apps/desktop/test/role-session.test.ts#standInCommand`; finding 2 | the orchestrator, through the issue finding 2 owes |
| The suite of `daemon.test.ts` (the crafter's 176 passed), `pnpm run role:refusal:crafter` and its siblings, the built-app files, the typecheck and the lint: `unverified` by this round, which read the phase's executed account and probed `verdictOn` directly | `trail/phases/phase-1.md:29-33`, `gaps.md` *Not verified* | the orchestrator, at the broad gate |
| A write that a check passes and that a link the session's own command makes afterwards redirects, the time between the verdict and the CLI's write. It is the design `insideFolder` already had for a write outside the worktree, and this work adds no new instance of it | `apps/desktop/src/daemon/role-grants.ts:185-194` | the orchestrator, should it want an issue |
| A crafter's file tools write files that git ignores and the diff never shows, such as a package under `node_modules`, which the broad gate and the daemon's own runs execute outside the sandbox. The class is #469's (files a program outside the sandbox runs from), and #469's body names only `.claude/settings.json`, `.mcp.json`, `.vscode/` and shell rc files | `apps/desktop/src/daemon/role-grants.ts#verdictOn`; issue #469 | the orchestrator, whether #469 takes it |

## Probes

| Command | Result |
|---|---|
| `sh <scratch>/probe/test_tmp_casefold.sh` | On APFS, a file made as `.gitattribute` U+017F was found by a lookup of `.gitattributes`. `git check-attr diff a.txt` printed `a.txt: diff: probe`. `.G` U+0130 `T` was not found as `.git`. Node's lower-case test refused nothing, and NFKC followed by lower case refused the long-s name. |
| `node <scratch>/probe/test_tmp_fold_scan.mjs` | 17 one-code-point variants of `.git` and `.gitattributes` up to U+1FFFF were found by the volume. The tip's test let one through, U+017F at position 13 of `.gitattributes`, and both `toUpperCase().toLowerCase()` and NFKC refuse it. |
| `node --experimental-strip-types <scratch>/probe/test_tmp_verdict.mts` (it imports the clone's `role-grants.ts` at `2fee17c4`) | For the crafter: `.gitattributes`, `.git` and `sub/.git/config` were refused under `outside-worktree`, and `.gitattributeſ` and `sub/.GITATTRIBUTEſ` were allowed. For the framer, `frame/.gitattributeſ` was refused under `outside-frame`. |
