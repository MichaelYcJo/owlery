# Review round 1: 1795891292-the-daemon-reads-git-fewer-times

```iadd
target: c0658934 against origin/release/v0.2.2
```

The round read the branch `perf/377-the-daemon-reads-git-fewer-times` at `c0658934` against `origin/release/v0.2.2` at `0805e8de`: the code of `7425001a`, `6105b963`, `582d1d1d`, `f5f3bf11`, `1954124a` and `c7e907cf`, the measurements of `04bf116c`, and the work item's records whole at `c0658934`. No earlier round stands, so no fact is carried and every verdict below is this round's. No `agentory/parity.json` is declared. `<scratch>` is the scratchpad `frame/design.md` *Grounding* names, and `<round>` is `<scratch>/1795891292-the-daemon-reads-git-fewer-times/round-1`, which holds a `git clone --no-local` of the worktree at `c0658934` (`<round>/clone`) whose two `node_modules` folders are links to the worktree's. Every run below ran there, one command at a time.

## Findings

### 1. `traced` deletes `GIT_TRACE2_EVENT` where it restores nothing, so the traced count of `chain-command.test.ts` after the work misses every case from its new one on

```iadd
severity: should
location: `apps/desktop/test/repositories.ts:9-25`, `apps/desktop/measurements/daemon-git.md:3`, `apps/desktop/measurements/daemon-git.md:69`, `apps/desktop/measurements/daemon-git.md:71`
evidence: executed `GIT_TRACE2_EVENT=<round>/trace-cc node scripts/test-in-electron.mjs test/chain-command.test.ts` in `<round>/clone` with `traced` patched to restore the outer value, then `node <scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-3/argvcount.mjs <round>/trace-cc`; read `apps/desktop/test/repositories.ts:10-24`, `apps/desktop/test/chain-command.test.ts:544-559`, `<scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-3/measure.sh`, `<scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-3/after-out/trace-chain-command.count.txt`; executed `git grep -n -e '13,027' -e '3,067' -e '3,064' -e 'from 387 to 157' -e 'from 418 to 171' -e '196 after' -- apps/desktop/measurements agentory/threads/1795891292-the-daemon-reads-git-fewer-times`
```

Why it matters: `apps/desktop/measurements/daemon-git.md` is the record *Scope* item 7 asks for, and its row for `chain-command.test.ts` after the work is short by every process of the file's last seven cases. A later work that reads the file's git against it starts from a wrong figure.

`traced` (`apps/desktop/test/repositories.ts:10-24`) sets `process.env.GIT_TRACE2_EVENT` to its own folder and, in its `finally`, deletes the variable. Phase 3's `measure.sh` traces a file by setting `GIT_TRACE2_EVENT` on the command line. The new case of `chain-command.test.ts` at line 544, the file's 21st case of 27, calls `traced`, so the case's own processes go to its folder, which is then removed, and the six cases after it start git with no `GIT_TRACE2_EVENT` at all. The 0 under `symbolic-ref` in the row of line 69 shows it: `chain-command.ts#ask` (line 622) and `#turnPlace` (line 685) keep their `symbolic-ref --quiet --short HEAD`, as phase 2's record *For phase 3* says, and the cases of `ask` stand after line 544.

Claimed: the file started 3,064 top-level processes after the work, 0 `symbolic-ref`, and `rev-parse --verify --quiet main^{commit}` fell to 157 and `merge-base <base> <head>` to 171, with `merge-base --is-ancestor` at 196. Found: with `traced` restoring the outer value, the same file at `c0658934`, whose `apps/` is `3e983ae4`'s, started 3,310 top-level processes, 19 `symbolic-ref --quiet --short HEAD`, 1,045 `rev-parse`, 182 `for-each-ref`, 33 `rev-list`, 166 `main^{commit}`, 180 `merge-base <base> <head>` and 205 `merge-base --is-ancestor`. Those are still short by the new case's own processes, which the patched helper still sent to its folder alone. The `git grep` printed the three places that state the after figures: line 3's sum of 13,027, line 69's row, and line 71's counts. It is a sample under contract rules 12 and 19: a statement in other words escapes it.

```ts
// apps/desktop/test/repositories.ts, the import line and `traced`
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";

/** The arguments after `git` of each git process `work` started, from the events `GIT_TRACE2_EVENT` has each process write in a folder of its own, which is removed after, and none of a process git started. Where the run already names a folder in `GIT_TRACE2_EVENT`, as a traced run of a whole file does, the events are copied there too and the variable is given back its value. */
export async function traced(work: () => Promise<void>): Promise<string[][]> {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-trace-")));
  const outer = process.env.GIT_TRACE2_EVENT;
  process.env.GIT_TRACE2_EVENT = folder;
  try {
    await work();
    const files = readdirSync(folder);
    // Precondition: an outer value is a folder, where git writes one file for each process, each named by its session id, so no copy meets another's name. A file or a socket the outer value names is left alone.
    if (outer !== undefined && existsSync(outer) && statSync(outer).isDirectory()) for (const file of files) copyFileSync(join(folder, file), join(outer, file));
    return files.flatMap((file) => {
      const events = readFileSync(join(folder, file), "utf8").split("\n").filter((line) => line !== "").map((line) => JSON.parse(line) as { event: string; sid?: string; argv?: string[] });
      const start = events.find(({ event }) => event === "start");
      // A process git started names its parent's id before a slash in its own.
      return start?.argv === undefined || (start.sid ?? "").includes("/") ? [] : [start.argv.slice(1)];
    });
  } finally {
    if (outer === undefined) delete process.env.GIT_TRACE2_EVENT;
    else process.env.GIT_TRACE2_EVENT = outer;
    rmSync(folder, { recursive: true, force: true });
  }
}
```

The figures of `daemon-git.md` are a measurement and no snippet can give them. The fix pass owes a traced run of `chain-command.test.ts` alone with the helper above, by the line of phase 3's `measure.sh`, at a commit whose `apps/desktop/src` is `3e983ae4`'s, and the three statements the `git grep` printed rewritten from it: the row at line 69, the sum of 13,027 at line 3, and the counts of `main^{commit}`, `merge-base <base> <head>` and `merge-base --is-ancestor` at line 71. `daemon-git.md` *The commands*, the bullet *A traced file*, then also says that a case which traces its own processes copies them into the file's folder.

```iadd
verdict: fixed bcd9398b
answer: `4094c940` makes `test/repositories.ts#traced` keep the value of `GIT_TRACE2_EVENT` it found, give it back in its `finally`, and copy its own events into that folder where the value names one, as the paste-ready fix does, with the comment in the pass's words. `bcd9398b` retakes the traced run of `chain-command.test.ts` alone by the line of phase 3's `measure.sh`, at `4094c940`, whose `apps/desktop/src` is `3e983ae4`'s, in a `git clone --no-local` of the worktree, at a load of 1.45 before and 2.12 after (executed, `<scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-1/measure.sh`, `fix-1/out/runs.txt`, `fix-1/out/trace-chain-command.count.txt`, `.fer.txt`, `.columns.txt`, where `<scratch>` is the one `frame/design.md` *Grounding* names): 28 cases passed, 3,351 processes, 3,348 top level, 7.7 s of git, 183 `for-each-ref`, 33 `rev-list`, 1,063 `rev-parse`, 25 `symbolic-ref`, 387 `merge-base`, 167 `main^{commit}`, 181 `merge-base <base> <head>` and 206 `merge-base --is-ancestor`. It rewrites the row at line 69, the sum at line 3 to 13,311, the counts at line 71 and that paragraph's sentence on the cases the work added, names `4094c940` and the load in *What was measured*, and adds the copy to the bullet *A traced file*. The figures hold the file's case of a branch with no commit, which finding 2's fix added: traced alone, that case started 6 `symbolic-ref` (executed, `fix-1/out/trace-unborn.count.txt`). The before was not retaken: `git show d622a1ca:apps/desktop/test/repositories.ts` holds no `traced` and no `GIT_TRACE2_EVENT`, so no case of the before's traced runs turned the tracing off. Of the five traced files only `chain-command.test.ts` calls `traced` (`git grep -n "traced(" -- apps/desktop/test` prints it, `chain.test.ts` and `worktrees.test.ts`), and the probes of the chain and of the branch read run with no outer value, so no other figure of `daemon-git.md` moves. `trail/phases/phase-3.md` states no figure the retake changes, and it is phase 3's record, which a fix pass does not write. The finding's `git grep`, run again at `34b8116e`, prints only this record's lines 16, 23 and 53, the finding's own text.
```

### 2. The chain command's read of the branch where `standsAt` gives null is a new path no case holds, and removing it changes the sentence a person reads

```iadd
severity: should
location: `apps/desktop/src/daemon/chain-command.ts:182-193`, `apps/desktop/src/daemon/chain-command.ts:755-757`, `apps/desktop/src/daemon/daemon.ts:3726`, `apps/desktop/src/daemon/daemon.ts:3805`, `apps/desktop/test/chain-command.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_unborn.test.ts` in `<round>/clone` at `c0658934`, again with `apps/desktop/src` and `apps/desktop/test/repositories.ts` of `0805e8de`, and `node scripts/test-in-electron.mjs test/test_tmp_unborn.test.ts test/chain-command.test.ts` with both `stands === null ? await gitSays(...) : stands.short` of `chain-command.ts` made `stands?.short ?? null`; executed `grep -n "stands?\.\|stands !== null\|stands === null" src/daemon/daemon.ts src/daemon/chain-command.ts` and `grep -n '"branch", "-D"\|update-ref", "-d"' test/chain*.test.ts`; read `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/trail/phases/phase-2.md:31-46`
```

Why it matters: *Scope* item 3 keeps every refusal where the one process fails by having "each reader" ask the commands of today, and *Scope* item 6 says each new path has a case seen red. In a worktree whose `HEAD` names a branch with no commit, `standsAt` gives null, and `here` and `migrate` take the branch from `symbolic-ref --quiet --short HEAD` (`chain-command.ts:183`, `:756`). The probe shows the person reads the same thing at `0805e8de` and at `c0658934`: `owed` and `start` end with code 1 and "The chain stopped: fatal: Needed a single revision.", and `migrate` with "No work record of the worktree stands in the earlier form, so `migrate` has nothing to move." With the fallback removed, all three say "The worktree's HEAD names no branch yet. Owlery makes the work item's branch at its first commit ...", and the 27 cases of `chain-command.test.ts` still pass, so nothing holds the path.

Claimed: phase 2's *Seen red* lists `here` given no read, and `whyNoCommit`'s fallback removed in `worktrees.test.ts`. Found: neither mutant reaches the branch read of `here` or `migrate`, and phase 2's table names no case for it. The readers of a null `standsAt`, listed by the `grep` above, are `worktrees.ts#whyNoCommitFrom`, which `worktrees.test.ts` *asks the commands of today where one process cannot say where a worktree stands* holds; `chain-command.ts#here`'s branch (line 183) and head (line 193); `#migrate`'s branch (line 756); `Daemon#whyNoChain`'s head (`daemon.ts:3726`); and the stage's head (`daemon.ts:3805`). The two of the daemon read null where the stored base branch names nothing, and the second `grep` found no chain case that deletes a base, a sample, since a case could take a base away in other words. This round ran no mutant of the daemon's two.

```ts
// apps/desktop/test/chain-command.test.ts, beside the case that refuses a start the daemon's chain refuses
  it("says in a worktree whose HEAD names a branch with no commit what it said before one process read where the worktree stands: `owed` and `start` stop at git's words, and `migrate` finds nothing to move", async () => {
    const said: [args: string[], err: string][] = [
      [["owed"], "The chain stopped: fatal: Needed a single revision.\n"],
      [["start"], "The chain stopped: fatal: Needed a single revision.\n"],
      [["migrate"], "No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.\n"],
    ];
    for (const [args, err] of said) {
      const on = await commandOn(cleanups, { world: greetWork });
      git(on.repo, "checkout", "--quiet", "--orphan", "owlery/unborn");
      expect(await on.run(args), args.join(" ")).toEqual({ code: 1, out: "", err });
    }
  });
```

The case above holds `here`'s branch and head and `migrate`'s branch, and is red with the fallback removed, which this round ran. The fatal line is git's own words, which the owner's git 2.54.0 printed. The snippet leaves the daemon's two readers: the fix pass owes a case of `chain.test.ts` that deletes the stored base branch before `startChain`, holds the sentence the start gives at `0805e8de`, and is seen red with `daemon.ts:3726` and `:3805` made to read `stands!.head`, or says in its answer why no case is owed.

```iadd
verdict: fixed 4094c940
answer: `chain-command.test.ts` *reads the branch and the head with the commands of before where the one read of where the worktree stands fails, as on a branch with no commit* runs `owed`, `start` and `migrate` in one worktree on `git checkout --orphan owlery/unborn`, and holds the sentences the round's probe read at `0805e8de` and that no directory is made. It takes one worktree for the three commands where the snippet takes three, since each refuses with nothing written. It was seen red before its commit, by `agentic mutate` with each mutant alone and the case alone (executed, `<scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-1/mutant-1.txt` to `mutant-3.txt`): `here`'s branch made `stands?.short ?? null` fails at `owed` with the sentence of a `HEAD` that names no branch; `here`'s head made `stands!.head` fails at `owed` with "The chain stopped: Cannot read properties of null (reading 'head')."; `migrate`'s branch made `stands?.short ?? null` fails at `migrate` with the no-branch sentence. The daemon's two readers owe no new case: `chain.test.ts` *reads round 1 against the commit the branch was cut at where the work item's base branch is gone* stores the base `gone-branch`, which names nothing, so `standsAt` gives null at the start and before each stage, and it is red against each daemon mutant alone (executed, `fix-1/daemon-1.txt` to `daemon-3.txt`). `daemon.ts:3726` made `stands!.head`, and `baseReads` at `daemon.ts:135` with its `stands === null ||` removed, each make `startChain` answer "Cannot read properties of null" where the case expects `done`. `daemon.ts:3805` made `declared ? stands!.head : await worktreeHead(worktree)` stops the chain after round 1 with "The chain stopped: Cannot read properties of null (reading 'head').", where the case waits for it to rest. The finding's first `grep`, run again at `34b8116e`, prints `chain-command.ts:183`, `:193` and `:756` and `daemon.ts:135`, `:3726` and `:3805`, each held by a case above, and `chain-command.ts:401` and `daemon.ts:4954`, which read a routing answer and `headStands`, not `standsAt`.
```

### 3. The frame lists fewer names `ASKED_BASE` refuses than the code refuses

```iadd
severity: should
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:152`
evidence: read `apps/desktop/src/daemon/worktrees.ts:1172-1173`, `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/trail/phases/phase-2.md:14`; executed `git grep -n -F 'ASKED_BASE' -- agentory/threads/1795891292-the-daemon-reads-git-fewer-times apps/desktop/src` and `git diff 05c1eddd 3e983ae4 -- agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md`
```

Why it matters: the bullet *The base* states which names `standsAt` asks git for, and a reader of the frame, the inspector among them, reads it as the whole rule. Claimed at `frame/design.md:152`, written by the fold `3e983ae4`: "none that opens with `-` or holds `..`, `@{`, `~`, `^` or `:`". Found: `worktrees.ts:1173` also refuses white space, `?`, `*`, `[` and `\`, as phase 2's record states at line 14. So the frame says a name holding `*` is asked, and the code does not ask it. The `git grep` printed the frame's line, phase 2's line, which is right, and the code's. It is a sample under contract rules 12 and 19.

```markdown
- **The base.** `Daemon#whyNoChain` and the stage loop give the base, and `standsAt` asks git only for a name `ASKED_BASE` matches: none that opens with `-` or holds `..`, `@{`, white space, `~`, `^`, `:`, `?`, `*`, `[` or `\`. The commit it reads seeds that step's `readsAt`. The chain command's base is read by `readsAt`.
```

```iadd
verdict: fixed c52efae9
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:152`
answer: The orchestrator's `c52efae9` rewrote the bullet *The base* of `frame/design.md`. Read at `34b8116e`, it names a name that opens with `-`, or holds `..`, `@{`, white space, or any of `~`, `^`, `:`, `?`, `*`, `[` and `\`, which is what `worktrees.ts:1173` refuses. The finding's `git grep`, run again at `34b8116e`, prints `frame/design.md:152`, `trail/phases/phase-2.md:14` and `:35`, this record's own lines, and `worktrees.ts:1173`, `:1189` and `:1193`; none of them states a shorter list.
```

### 4. `routing.md` quotes the owner's words with no date

```iadd
severity: must
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/routing.md:16-19`
evidence: read `CLAUDE.md`, *Work items across sessions and machines*, the third bullet; read `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/routing.md:12-19`, `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:59`
```

Why it matters: `CLAUDE.md` says "`routing.md` quotes the owner's words that delegate the work, verbatim and with their date, in *Why this way*", so that a later party reads the hand-over itself. `routing.md:16-19` quotes three of the owner's sentences and dates none. The one date in the file, line 12, is the orchestrator's answer of 2026-11-29. `frame/design.md:59` says the owner's words of 2026-11-28 put the work into release 0.2.2 and made it this issue, which dates the first two quotes. No record of the tree dates the third.

```markdown
Issue #377 cuts the git processes Owlery's daemon starts to read where a worktree stands and what its branches hold. #200's measurements found them: about 178 git processes for one chain, and `worktrees.ts#baseRef`, `#basesOf` and `Daemon#readBranch` among the most started. The owner's words:
- "0.2.2에 같이 넣어", on 2026-11-28, which put the daemon's own git work into release 0.2.2;
- "ㄴㄴㄴ 이슈단위로", on 2026-11-28, which made it this issue, split from #200;
- "그렇게하자", on 2026-11-28, the run to the end of 0.2.2 and on into milestone 3.   # DATE NOT IN TREE: the orchestrator sets the date the conversation holds
```

```iadd
verdict: fixed c52efae9
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/routing.md:16-19`
answer: The orchestrator's `c52efae9` dates each of the three quotes of `routing.md` *Why this way* 2026-11-28, and says what the third answered, read at `34b8116e`. `frame/design.md:59` gives 2026-11-28 for the first two. No other record of the tree dates the third, so its date is the orchestrator's from the conversation, which this pass cannot open.
```

## Confirmations

What matched: the read of the branches gives the counts of today (*Scope* item 1). `worktrees.ts:338-343` takes the count as the first number of the branch's line against its base commit's atom, and the distance as the base line's numbers against the branch's atom with `ahead` second, which is `rev-list --left-right --count <base>...<head>` in its order. The comparison cases of `worktrees.test.ts` passed, among 251 cases of three files (executed, `<round>/run-a.txt`). Names a branch can hold beside `)`, which `worktrees.ts:331` routes to the fallback, did not end an atom early: `a%b`, `a(b`, `a,b`, `a%(b`, `a%%b`, `x%(refname`, `a{b`, `a}b`, quotes, `#`, `=`, `;`, `|`, `&`, `$`, `!` and `ü` each exited 0 with their own line (executed, `<round>/g/r`).

What matched: a rename while the read is held drops that read. `#readCommits` keeps the ask beside the answer (`daemon.ts:4853-4862`), `#readBranch` compares the work item's branch with `asked.branch` (`daemon.ts:4892`, `:4906`), and `daemon-work-items.test.ts` *drops a read of a branch's old name that began before the rename and ends after it* passed (executed, `<round>/run-b.txt`). A pruned base commit, a branch that is gone, a repository that is gone and a git that refuses `ahead-behind` each fall back to the commands of today, and their cases passed (executed, `<round>/run-a.txt`). The git older than 2.41 is a stand-in only, as `gaps.md` *Not verified* says.

What matched: `basesOf` gives the bases it gave. The `%(HEAD)` mark is read only where the ref is under `refs/heads/` (`worktrees.ts:579-580`), and `checkout` is used only where `locals` holds it (`worktrees.ts:593-594`). So a branch with no commit, which `branchOfHead` named and `%(HEAD)` marks on no line, gave no local base before the work and gives none after it (read).

What matched: no case's expectation changed (*Scope* item 5). The diff of the test files changes the wait of `daemon-inbox.test.ts` *asks git for a branch's log and diff only where its head moved since it last read them* and the held condition of two cases of `daemon-inbox.test.ts` and one of `daemon-work-items.test.ts` to `daemon-run.ts#READ_OF_THE_BRANCHES`, and keeps every `expect` of them. Every other change adds a case (read, `git diff origin/release/v0.2.2...HEAD -- apps/desktop/test`). The six files the work's cases live in passed at `c0658934`: `worktrees.test.ts`, `chain-command.test.ts`, `daemon-inbox.test.ts`, `chain.test.ts`, `daemon-work-items.test.ts` and `daemon.test.ts`, 637 cases in two commands (executed, `<round>/run-a.txt`, `<round>/run-b.txt`).

What matched: the times of `suite-times.md`. The spans of `chain.test.ts`, `pr-check.test.ts`, `daemon-inbox.test.ts` and `chain-inspection.test.ts`, and the counts of cases, read again from `<scratch>/377/w0.json` and `w1.json`, are the table's (executed). The sums of the nine files, 348.7 s, 322.2 s, 434.1 s and 385.7 s, and the ratios 1.39, 1.42, 1.43 and 1.45 follow from the table's rows (read).

What matched: the frame's *What the daemon could do beyond the issue* has its issues: #380, #381, #382 and #383 are open, one for each bullet (executed, `gh issue list`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The `agentic mutate` runs of phases 1 and 2 other than the one this round made again for finding 2: each was read from its record, and its output in the phases' scratch folders was not opened | `trail/phases/phase-1.md` *Seen red*, `trail/phases/phase-2.md` *Seen red* | the inspector |
| The read of the branches on a real git older than 2.41 | `gaps.md` *Not verified*, the second row | the orchestrator, or a person with such a git |
| The broad gate at the build's last commit: the whole suite, the typecheck and the documents' leg, which no agent runs (contract rule 2). The narrow runs above are `executed`; the suite is `unverified` | `gaps.md` *Not verified* | the orchestrator |
| Q1, whether Owlery requires git 2.41 | `frame/questions.md`, Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/worktrees.test.ts test/chain-command.test.ts test/daemon-inbox.test.ts` in `<round>/clone/apps/desktop` at `c0658934` | exit 0, 3 files and 251 cases passed |
| `node scripts/test-in-electron.mjs test/chain.test.ts test/daemon-work-items.test.ts test/daemon.test.ts`, the same | exit 0, 3 files and 386 cases passed |
| `GIT_TRACE2_EVENT=<round>/trace-cc node scripts/test-in-electron.mjs test/chain-command.test.ts`, with `traced` patched to give the variable back its outer value, then `argvcount.mjs` | exit 0, 27 cases passed; 3,313 processes, 3,310 top level, 19 `symbolic-ref --quiet --short HEAD`, 166 `main^{commit}`. The patch was then taken out |
| `test/test_tmp_unborn.test.ts`: `owed`, `start`, `migrate` and `round x.md` in a worktree on `git checkout --orphan owlery/unborn`, at `c0658934` and with the `apps/desktop/src` of `0805e8de` | both: `owed` and `start` code 1 "The chain stopped: fatal: Needed a single revision.", `migrate` code 1 "No work record of the worktree stands in the earlier form, ..." |
| the same probe with `test/chain-command.test.ts`, the fallback of `chain-command.ts:183` and `:756` removed | exit 0, 28 cases passed; the probe printed "The worktree's HEAD names no branch yet. ..." for `owed`, `start` and `migrate`. The source was then put back to `c0658934` |
| `git for-each-ref` with `%(ahead-behind:<commit>)` and `%(ahead-behind:refs/heads/<name>)` for eighteen branch names in `<round>/g/r` | exit 0 for each, one line for each name |
