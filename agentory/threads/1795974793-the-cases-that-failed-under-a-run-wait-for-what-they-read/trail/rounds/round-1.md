# Review round 1: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

```iadd
target: e18d976f against origin/release/v0.3.0
```

The round reviewed the branch against `origin/release/v0.3.0` at `4750a1ca`, which the branch holds through the merge `7d9e080c`. `git show --cc 7d9e080c` holds no hand resolution, so the code under review is the diff of `git diff 4750a1ca e18d976f`. No earlier round stands, so no fact was carried: every coordinate below was opened at the target. Every file step 3 names was read whole at `e18d976f`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the five phase records. No `pr.<lang>.md` stands, since the pull request language is English. No `agentory/parity.json` stands. `agentory/config.json` has no `Pact` key.

## Findings

### 1. The daemon's close now waits for a measure's `du` and a creation's `gh issue view`, which no signal ends, past the 5 s the app gives a daemon to stop

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:1142-1143`, `apps/desktop/src/daemon/daemon.ts:3384-3392`, `apps/desktop/src/daemon/machine.ts:62`, `apps/desktop/src/daemon/daemon.ts:2692-2694`, `apps/desktop/src/daemon/issues.ts:153`, `apps/desktop/src/daemon/daemon.ts:1094-1110`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/gaps.md`
evidence: read `apps/desktop/src/daemon/daemon.ts:1142-1143`, `apps/desktop/src/daemon/daemon.ts:1300-1330`, `apps/desktop/src/daemon/daemon.ts:2692-2694`, `apps/desktop/src/daemon/daemon.ts:3384-3392`, `apps/desktop/src/daemon/machine.ts:62`, `apps/desktop/src/daemon/machine.ts:114`, `apps/desktop/src/daemon/issues.ts:153`, `apps/desktop/src/daemon/worktrees.ts:700`, `apps/desktop/src/daemon/main.ts:64-76`, `apps/desktop/src/main/daemon-client.ts:151-163`, `apps/desktop/src/main/main.ts:111-115`
```

Why it matters: the change adds a new failure path to "Restart Daemon…" and "Quit Owlery Completely…". The app stops its daemon through `stopDaemon` (`main/daemon-client.ts:151`, called from `main/main.ts:113` with no timeout given). That function sends SIGTERM, waits 5 s for the process to go, and then throws "Owlery's background process did not stop." The daemon's process exits only once `Daemon#close` resolves (`daemon/main.ts:73-75`). After this change the close ends with `await this.changing; await this.measuring;` (`daemon.ts:1142-1143`). Two of the steps it now waits for run a process that no signal reaches:

- A measure of a worktree runs `/usr/bin/du -sk <worktree>` with a 120 s timeout and no signal (`machine.ts:62`, reached through `sizeOf` at `daemon.ts:3391`). A worktree that holds `node_modules` can take `du` many seconds. The daemon measures every worktree that has no size at its start, and a new one once its setup's pane exits, so a restart soon after either now waits for the `du`.
- A creation from an issue reads the issue again inside its queued step (`daemon.ts:1323`, `pickedIssue`). That `gh issue view` goes through `issues.ts:153`, which passes no signal to `runProcess`, with the 60 s `GITHUB_LIMIT_MS`. The step's checkout through `createWorktree` (`worktrees.ts:700`) takes no signal either, so a repository's `post-checkout` hook runs to its own end.

The frame's grounds for waiting on `this.measuring` do not hold. `frame/design.md` *What each cause is* lists `this.measuring` among the members "each of which starts git or `gh` in a repository's folder". The measure runs `du`, which is neither and writes nothing, so waiting for it protects no folder the rule names. The close already keeps no size that a measure gives after the close (`daemon.ts:3392`). `gaps.md` *Not done* names the unwaited requests of a client. It does not name these two waits, or the stop they can now outlast.

Only the processes need to end, not the waits. `execFile` takes a `signal`, and `runProcess` takes `ended` since phase 2. A creation that reads its issue has made nothing before `pickedIssue` returns, so ending that read leaves nothing half made. The snippet below covers the measure and the issue's read. A checkout's hook stays unbounded, and the fix pass owes either an end for it or a `gaps.md` *Not done* line that names it beside the 5 s stop. Precondition: Node's `execFile` with `signal` sends SIGTERM to `du` when the signal fires, and the callback's empty `stdout` reads as no size (`machine.ts#sizeIn`). `this.ending` fires after the close's commit wait (`COMMIT_CLOSE_WAIT_MS`, 3 s), so a `du` ends about 3 s into the close.

```ts
// apps/desktop/src/daemon/machine.ts — the probe and the reader take the close's signal
  /** What `du -sk <folder>` prints: the folder's size in kilobytes, a tab and the folder. A folder that is gone prints nothing on stdout, and so does a `du` that `ended` ended. */
  du(folder: string, ended?: AbortSignal): Promise<string>;
  du: (folder, ended) => new Promise((resolve) => execFile(DU, ["-sk", folder], { encoding: "utf8", timeout: 120_000, signal: ended }, (_, stdout) => resolve(stdout ?? ""))),
  sizeOf(folder: string, ended?: AbortSignal): Promise<number | null>;
    sizeOf: async (folder, ended) => sizeIn(await probes.du(folder, ended)),

// apps/desktop/src/daemon/daemon.ts#measureWorktree
        const kilobytes = await machine.sizeOf(held.item.worktree, this.ending.signal);

// apps/desktop/src/daemon/issues.ts:153 — the caller's signal reaches the process, as `github.ts#ghCall` passes it
  const ended = await runProcess(command, [...first, "issue", call, ...args], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });

// apps/desktop/src/daemon/daemon.ts#pickedIssue — a creation's read of its issue ends at the close, before anything is made
    return readPickedIssue({ ...this.githubCli(await this.commandEnvironment(), await this.issuesRepository(folder), "read the issue"), ended: this.ending.signal }, number);
```

```iadd
verdict: fixed eca15492
location: `apps/desktop/src/daemon/github.ts`, `apps/desktop/test/machine.test.ts`, `apps/desktop/test/issues.test.ts`, `apps/desktop/test/daemon.test.ts`, `apps/desktop/test/daemon-work-items.test.ts`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/changelog.md`
answer: The fix applies the snippet after reading it against `frame/design.md` *Scope* item 2 as the fold after round 1 states it. `MachineProbes#du` and `MachineReader#sizeOf` take an optional signal, `SYSTEM.du` passes it to `execFile`, `measureWorktree` gives `this.ending.signal`, `issues.ts#issue` passes `cli.ended` to `runProcess`, and `pickedIssue` gives `this.ending.signal`. These are parameters of parts the tree held, so no unit is new. Each end has a case, each seen red against the old code (executed): `machine.test.ts` *reads a folder's size with one `du`, handing it the signal …* ("expected [ undefined ] to deeply equal [ AbortSignal … ]"); `daemon.test.ts` *ends at its close the measure of a worktree under way through the close's signal …* ("expected undefined to be false"); `issues.test.ts` *ends a read under way where the caller's signal fires …* (the 20 s bound); and `daemon-work-items.test.ts` *ends at its close a creation's read of its issue under way …* (the 20 s bound, the close waiting on gh's 60 s). `agentic mutate` was red once for each of the four call sites, and the existing measure case still passes. `SYSTEM.du`'s `signal: ended` has no case, since `machine.test.ts` is a `logic` file that starts no process. That it ends `du` is Node's documented `execFile` behaviour (read). The checkout's `post-checkout` hook was not ended: ending a checkout in the middle would leave a worktree half made, so `gaps.md` *Not done* names it beside the 5 s stop, and `Daemon#close`'s docstring says the hook runs to its end. `close`'s docstring, `GitHubCli#ended`'s docstring and `changelog.md`'s first item now name both ends.
```

The same fact stands in `Daemon#close`'s docstring (`daemon.ts:1094-1110`), which should say that the close ends a measure's `du` and a creation's read of its issue. It also stands in `changelog.md`'s first item, which says the close "waits … for a measure of a worktree", and in the rule `frame/design.md` *Rule changes* adds to `docs/architecture.md`. The measure's case, `daemon.test.ts` *waits at its close for the measure of a worktree under way …*, uses a `sizeOf` that ignores the signal, so it still holds. No case shows the `du` ended, and the fix pass owes one in that case's group.

### 2. The records say issues are still to be filed where they stand already: #441, #485 and #488

```iadd
severity: should
location: `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:63`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:66`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:93-95`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/gaps.md:27`
evidence: executed `gh issue list --state all --limit 40 --json number,title,createdAt`, `gh issue view 441 --json body,state`, `gh issue view 485 --json body`, `gh issue view 488 --json body`, `grep -rn -i -e "orchestrator files" -e "orchestrator to file" -e "goes to an issue" -e "taken here or filed" -e "files it" agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/`
```

Why it matters: the orchestrator and the inspector act on these sentences, and an agent that does what they say files a duplicate issue. Each sentence predicts a filing, and contract rule 19 holds such a prediction as a state outside the branch. Here the state has already moved:

- `frame/design.md:66` sends `daemon-restart.test.ts`'s case "holds one line of a daemon that SIGINT stopped" to "an issue of its own, which the orchestrator files". #441, opened on 2026-11-29 before this work's frame, is that case's issue: it names `daemon-restart.test.ts:356` and the same failure in PR #439's `app` job.
- `frame/design.md:63`, `:93` and `:95` give the one runner and the ledger of failures to "an issue the orchestrator files", and `:94` leaves the stop line's names to the orchestrator's choice. #485 holds all three, and its body cites this work item's frame.
- `gaps.md:27` ends with "the orchestrator files it" for a creation that starts a pane after the close. #488 is that issue, and it cites phase 2 of this work item.

`frame/design.md:67` already names #492 in the form this finding asks for. The grep above is a sample under contract rules 12 and 19: a filing stated in other words escapes it. `frame/plan.md:27` ("filed as an issue") and `trail/phases/phase-2.md:31` say it in the past or in a phase's account, and the snippet leaves them.

```md
frame/design.md:63  … `frame/plan.md` *Alternatives considered* weighs it, and #485 holds it (*What the daemon could do beyond the issue*).
frame/design.md:66  … It has no `ENOTEMPTY` and no removal, and the issue says #50 changes nothing on its path. #441, filed before this work, holds it.
frame/design.md:93  … It is not cheap: it reads job logs and keeps a store. #485 holds it.
frame/design.md:94  … It is cheap and inside the close this work changes, and no issue asks it; #485 holds it with the one runner.
frame/design.md:95  … (`frame/plan.md` *Alternatives considered*). #485.
gaps.md:27          … It is a defect of the close that this phase found and did not take: #488.
```

```iadd
verdict: fixed 367b04fb
answer: `gaps.md` *Not done* now ends the line of the creation's pane after the close with "#488", and says "phase 2" where it said "this phase", since the line stands in the memo of every phase. The line of the requests a client sent now names #485 for the one runner, where it said that the frame gives it an issue: that is the same prediction of a filing, and the search below did not print it. The lines of `frame/design.md` are the framer's, and the fold `1abf5572` wrote them. The search of the `evidence:` line was run again at `367b04fb` (executed). It prints `gaps.md:9` and `:11` and `frame/design.md:14` ("the files it changed"), `trail/phases/phase-2.md:32` ("the `pid-<pane>.txt` files its shells wrote"), `frame/design.md:67`, which names #492, the finding's own lines in this record, and `trail/phases/phase-2.md:31`, which names the creation's pane "for the orchestrator to file". That last line is phase 2's account of what it found, which the finding leaves, and `gaps.md` now names #488 for it. No line of `gaps.md` or the frame predicts a filing.
```

### 3. The list of commands that still end in the `wait` builtin misses `daemon-work-items.test.ts:1623`, since the search reads no `wait` after a lone `&`

```iadd
severity: should
location: `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/gaps.md:28`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:56`
evidence: executed `git grep -n -E '(^|[^a-zA-Z_.])wait([^a-zA-Z(_]|$)' e18d976f -- apps/desktop/test apps/desktop/scripts | grep -v -E 'await|// |\* '`
```

Why it matters: the hand-back claims that #477's fixture no longer rests on `wait`, by a one-line search that only multi-line scripts escape. That search is `git grep -n -E '(;|&&|\\n) *wait([^a-zA-Z(]|$)'` (`trail/phases/phase-4.md:9`), and it prints a `wait` only after `;`, `&&` or a line break. Phase 2 had already added a stand-in for git whose `wait` follows a lone `&`. In the fetch case of `daemon-work-items.test.ts` *leaves no fetch under way once the daemon has closed …*, it reads `trap '…; exit 1' TERM; PATH='…' git "$@" & wait; exit; fi` (`daemon-work-items.test.ts:1623`). The search does not print it. The wider search above prints three shell `wait`s at the target: `chain-gate.test.ts:54`, `gate.test.ts:81` and `daemon-work-items.test.ts:1623`.

The class verdict holds. The stand-in traps the signal and exits, so it is not a command that ignores the signal, and the build owed it no `exec`. But `gaps.md:28` lists "the commands of the cases that do not ignore the signal" that "still end in `wait`" as two, and the target holds a third. That third command also rests on `wait` returning only at the signal: a `wait` that returned early would skip the `touch` and fail `expect(existsSync(exited))` at `:1635`. `frame/design.md:56` says the search misses only "a command written over several lines of a script", which understates the sample. My wider search is a sample too: a `wait` built from a variable, or one in a script file outside `apps/desktop/test`, escapes it.

```md
gaps.md:28  - **The commands of the cases that do not ignore the signal still end in `wait`**: `gate.test.ts:81`, `chain-gate.test.ts`'s `SLEEPS`, and the stand-in for git of `daemon-work-items.test.ts` *leaves no fetch under way once the daemon has closed …* (`:1623`), whose trap takes the signal and exits. …
frame/design.md:56  … The class was listed by the search of `trail/phases/phase-4.md` *The frame, judged before the build*, which reads one line at a time and a `wait` only after `;`, `&&` or a line break, so a command written over several lines of a script, or one whose `wait` follows a lone `&`, is not in it, and the list is a sample.
```

```iadd
verdict: fixed 367b04fb
answer: `gaps.md` *Not done* now lists three commands that end in `wait` without ignoring the signal: `gate.test.ts:81`, `chain-gate.test.ts`'s `SLEEPS`, and the stand-in for git of `daemon-work-items.test.ts` *leaves no fetch under way once the daemon has closed …*, whose trap takes the signal and exits. The line names the case of the trap by its name, where it gave `chain-gate.test.ts:358`. It says what the list's search reaches: the search of this finding's `evidence:` line, which prints a shell `wait` after any character but a letter, `_` or `.`, read line by line among the case names that use the word. It also says what escapes that search, a `wait` built from a variable and one in a script outside `apps/desktop/test` and `apps/desktop/scripts`, and that phase 4's narrower search missed the stand-in for git. The line of `frame/design.md` is the framer's, and the fold `1abf5572` wrote it. The search was run again at `367b04fb` (executed). Its shell `wait`s are `chain-gate.test.ts:54`, `daemon-work-items.test.ts:1641` (the stand-in, moved by this pass's new case above it) and `gate.test.ts:81`, the three the line names. Its other lines are names of cases that use the word.
```

### 4. The Issue field's redraw at each list message scrolls the list back to its active row, where the person had scrolled away from it

```iadd
severity: should
location: `apps/desktop/src/renderer/issue-field.ts:199-203`, `apps/desktop/src/renderer/issue-field.ts:291`, `apps/desktop/src/renderer/renderer.ts:1673`
evidence: read `apps/desktop/src/renderer/renderer.ts:1648-1674`, `apps/desktop/src/renderer/renderer.ts:1718`, `apps/desktop/src/renderer/issue-field.ts:172-223`, `apps/desktop/src/renderer/issue-field.ts:291`, `apps/desktop/src/renderer/index.html:701-704`
```

Why it matters: phase 5's fix makes `drawLists` call `IssueField#redraw` at every `inbox`, `accounts` and `machine` message while the form is open (`renderer.ts:1673`, `:1718`). `redraw` is the field's whole `draw` (`issue-field.ts:291`). Where a row is active, `draw` calls `scrollIntoView({ block: "nearest" })` on it (`:202`). The list scrolls inside its own box, five rows high (`index.html:704`). A person who moved to a row with the arrow keys and then scrolled the list with the trackpad to read further rows is scrolled back to the active row at the daemon's next message. Those messages come often while agents run. Before the fix, `draw` ran only at the field's own events, where the scroll follows a key the person pressed. Nothing the frame states needs the redraw to scroll: the redraw exists to change what the field says and which rows carry an issue (`issue-field.ts:37`). This was read, not shown: no probe opened the form.

```ts
// apps/desktop/src/renderer/issue-field.ts — a draw the daemon's lists ask for leaves the list where the person scrolled it
  function draw(scroll = true): void {
    // …unchanged down to the active row…
    else {
      field.setAttribute("aria-activedescendant", `work-item-issue-${String(activeRow.number)}`);
      if (scroll) document.getElementById(`work-item-issue-${String(activeRow.number)}`)?.scrollIntoView({ block: "nearest" });
    }
    // …unchanged…
  }
  // in the returned field:
    redraw: () => draw(false),
```

```iadd
verdict: fixed 77bbf12f
location: `apps/desktop/test/work-item-form.test.ts`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/changelog.md`
answer: The snippet was applied after reading it against `frame/design.md` *Scope* item 5 and every caller of `draw`. The field's own events and answers call `draw()` and keep the scroll to the highlighted row, and only `redraw` passes `false`. `draw`'s docstring says which draws scroll, and `redraw`'s says that the list stays where the person scrolled it. The case `work-item-form.test.ts` *keeps the Issue field's list where the person scrolled it when the daemon's lists draw the field again …* lists thirteen rows, highlights the first, scrolls the list to its end, and commits in a work item's worktree so that the daemon sends its lists. It then waits until every row was drawn again, and asserts the scroll and the highlight. It was seen red before the fix ("expected 23 to be 161"), and `agentic mutate` of `if (scroll)` to `if (true)` was red with the same line (executed). The file passed whole after the fix, 20 cases (executed). `changelog.md`'s item of #440 says the list keeps its scroll. The case of the records place now reads the file's own `issueSays`, of which phase 5 had written a second copy inside the case.
```

`redraw`'s docstring at `issue-field.ts:37` should then say that it keeps the list's scroll. The case that pins this belongs in `work-item-form.test.ts`, the group of the field's built-app cases.

### 5. Coordinates of the records that do not stand at the target

```iadd
severity: should
location: `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:55`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:57`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:59`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/design.md:83`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/frame/plan.md:77`, `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/pr.md:9`
evidence: executed `git show <c>:apps/desktop/test/work-item-form.test.ts | grep -n 'it("lists the open issues once the Issue field'` for `a61e7c09`, `bef7daa4` and `f305aae8` (365, 366, 366), `grep -n` of the loop at `apps/desktop/test/approval-line.test.ts:409` and of the cleanup at `apps/desktop/test/daemon-word.test.ts:1174`
```

Why it matters: these sentences say where the work stands now, and each coordinate opens on the wrong line. *Scope* item 5 and the acceptance row of the records place (`frame/design.md:57`, `:83`) say the case that holds the fix is `work-item-form.test.ts:365`. The fix commit `bef7daa4` moved it to `:366`, and the fold after it wrote `:365`. *Scope* item 3 (`:55`) puts the deadline loop the work changed at `approval-line.test.ts:406`, and it stands at `:409`. *Scope* item 7's heading (`:59`) puts `holdingShell`'s removal at `daemon-word.test.ts:1090`, and the cleanup stands at `:1174`. The *Removes* rows keep their coordinates before the change, which is what a *Removes* row names. `pr.md:9` quotes "`frame/plan.md` *Judgments of the run* row 6". That table opens with an empty row left from the template (`frame/plan.md:77`), so a reader who counts rows finds the quoted judgment seventh. A `path#name` coordinate does not move with a line, and the snippet uses one where the code gives a name.

```md
frame/design.md:55  3. … The deadline loop of the case *marks the proofer …* (`approval-line.test.ts:409`) also waits …
frame/design.md:57  … The case of a creation from an issue (`work-item-form.test.ts` *lists the open issues once the Issue field has the focus …*) holds the fix: …
frame/design.md:59  7. **The removal of `holdingShell`'s folder waits for the panes' shells to be gone, and makes the removal once** (`daemon-word.test.ts#holdingShell`, built in phase 2). …
frame/design.md:83  | … | `work-item-form.test.ts` *lists the open issues once the Issue field has the focus …*, seen red before the fix and with the call of `IssueField#redraw` removed |
frame/plan.md:77    (the empty row `| | | | |` goes)
```

```iadd
verdict: fixed 1abf5572
answer: The framer's fold `1abf5572` wrote the coordinates of `frame/design.md` *Scope* items 3, 5 and 7 and the acceptance row of the records place by the names of their cases, as the snippet gives them, and its row of `frame/plan.md` *Judgments of the run* replaced the table's empty first row. At `871fdd17` the table's rows that open with a date read the title's judgment sixth, so `pr.md:9`'s "row 6" opens on it (executed, `awk` over the table). This pass wrote none of these lines.
```

## Confirmations

What matched: the frame's *Scope* items 1 to 7 stand built at the target, each read in the diff. `removeFolder` removes once and names only the paths that came during the removal (`test/remove-folder.ts:39-48`). It is called at every removal *Scope* item 1 names and at those `trail/phases/phase-1.md` lists, read at `accounts.test.ts:31`, `chain-gate.test.ts:49`, `chain.test.ts:1886`, `daemon.test.ts:419`, `:425`, `:466`, `:1014`, `:2089`, `:2496` and `:2818`, and `gate.test.ts:25`. `Daemon#close` waits for the watch's turn, the fetches, the queue and the measures (`daemon.ts:1126-1143`). Every write of `this.changing` goes through `queueChange`: `grep -n "this.changing\b"` printed only `daemon.ts:1142`, `:1153` and `:1154` as code (executed). `runProcess` takes `ended` and starts nothing once it has fired (`github.ts:119-166`). Only the watch's `GitHubCli` carries the signal (`daemon.ts:5336-5338`, `:5763`, `:5859`).

What matched: the two searches the frame names to print nothing printed nothing at the target. From the repository's top level, `git grep -n -e REMOVAL_TRIES -e REMOVAL_PAUSE_MS -- . ':(exclude)agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/'` and `git grep -n -e maxRetries -e retryDelay -- apps/desktop` each exited 1 (executed).

What matched: #477's three commands end in `exec sleep` with the signal ignored before it, at `gate.test.ts:94`, `chain-gate.test.ts:375` and `built-app.test.ts:15` (read). Finding 3 is about the list beside them, not about these three.

What matched: #466's loop waits for the stage and for the owed file's first line with its line end, and parses that line (`approval-line.test.ts:408-413`, read).

What matched: the claim that the runs made while the Mac slept are not counted, and that the counted runs of the fixed tree had no sleep. `pmset -g log` lists, on 2026-11-30, an entry into sleep at 08:11:36, a dark wake at 08:11:39 and the next entry into sleep at 08:17:43, which is when phase 5's ten runs of 08:13:00 to 08:17:43 ended (executed). What the runs themselves gave, red before the fix and ten of ten after, is read from `trail/phases/phase-5.md` and was not run again by this round.

What matched: the quotes of `pr.md:3-9` stand word for word at `frame/design.md` *Scope* items 1 to 5, `frame/questions.md` Q5's default and `frame/plan.md:83` (read). Each item of `changelog.md` states what the code at the target does (read against the diff). The policy sections the two rule changes name, `docs/architecture.md` *Overall layout* and `docs/testing.md` *Waits*, stand at `docs/architecture.md:15` and `docs/testing.md:67` (executed, `grep -n`). No other work item's frame names either section: `grep -n -F` of each heading over `agentory/threads/*/frame/design.md` printed none outside this work item (executed).

The new tests were read against their groups. The watch's case joins `daemon-word.test.ts` *the watch of an open pull request*. The rename's case joins *the commit of a person's word*. The measure's case joins the measures of scenario 13 in `daemon.test.ts`. The restore's case joins `daemon-work-items.test.ts` *what a person sets on a work item*. `worktrees.test.ts`'s fetch case pins the refusal of a fetch after the close and the fetch's own result, which the daemon-level fetch case of `daemon-work-items.test.ts:1614` does not. `pull-request.test.ts`'s signal case joins *a call of gh past its time limit*. Each covers a unit its group did not cover.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #440 may close while its *Done when*'s ten runner runs in a row stay open (`frame/questions.md` Q5 open, `gaps.md:19`). `frame/plan.md:80` decides it on Q2's default, which allows the close once phase 5 shows and fixes the cause, so the close is grounded in the SDD set; the issue's own clause is still unmet | `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/pr.md:1` | the orchestrator, under the owner's delegation quoted in `routing.md` |
| Whether the git reads of the requests `gaps.md:24` leaves unwaited, such as `readLoss` and `planWorkItem`, write into a worktree after the close, for example by refreshing its index. The rule `frame/design.md:102` adds says that no git of the daemon writes there after the close | `apps/desktop/src/daemon/daemon.ts` `Daemon#handle` | the orchestrator, before the settle writes the rule |
| The suite, the repository-wide typecheck and the built-app layer at `e18d976f`. This round ran no test command. `gaps.md` *Not verified* labels each of them `unverified` for the orchestrator, and that label is honest: no phase record claims a broad run | the branch at `e18d976f` | the orchestrator's broad run, then the inspector |

## Probes

| Command | Result |
|---|---|
| the search of finding 3's `evidence:` line, over `apps/desktop/test` and `apps/desktop/scripts` at `e18d976f`, with lines holding `await` or a comment dropped | three shell `wait`s: `chain-gate.test.ts:54`, `daemon-work-items.test.ts:1623`, `gate.test.ts:81`, beside the names of cases that use the word; a sample, as finding 3 says |
| `gh issue list --state all --limit 40 --json number,title,createdAt`, then `gh issue view` of 441, 485 and 488 | #441 holds `daemon-restart.test.ts:356`'s case; #485 holds the ledger, the one runner and the stop line; #488 holds the creation's pane after the close |
| `pmset -g log`, the lines of 2026-11-30 08:05 to 08:25 that enter or leave sleep | sleep at 08:11:36, dark wake at 08:11:39, sleep at 08:17:43 |
| the two searches of `frame/plan.md` *Phases* rows 1 and 2, from the repository's top level | each printed nothing and exited 1 |
| `python3 skills/code-review/scripts/chain_check.py --baseline 4750a1ca --root <the branch worktree> --worktree` before the record | it named the missing round record, gate record and inspection, and printed no notice at a line of `frame/design.md` |
