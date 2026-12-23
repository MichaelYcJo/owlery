# Review round 2: 1798017256-a-command-that-exits-at-once-keeps-its-output

```aicd
target: 91af4dfbd, fixes 9d12b25cf..91af4dfbd
```

## Findings

### 1. The texts name two terminals a kill cannot resume, and there are more, and the wait they describe does not always last until the daemon ends

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:53`, `docs/architecture.ko.md:53`, `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/frame/design.md:12`, `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/frame/design.md:36`, `apps/desktop/src/daemon/pty.ts:117`
evidence: executed `git grep -n -F 'ixany' -- .` and the probe "two" of `## Probes`; read `apps/desktop/src/daemon/daemon-panes.ts:332`
regression: round-1#2
recurs: round-1#1
```

Why it matters: the unit is the sentence of the rule on a write that resumes nothing, with its two copies in the frame. The frame had a stopped pane end at every kill, the fix named two exceptions, and the defect came with that list. The rule is what the next change to a pane's end is built on.

- **The list is not whole.** A program that turned `ixany` and `ixon` off, as `stty raw -ixany` does, while the output was stopped left it stopped after the kill's Control-Q. So did a Control-V typed after Control-S with `ixany` off, which makes the next key a literal one. Neither has another start character or a full input. So `frame/design.md` is wrong to say "Two terminals stay stopped" and "but for the two terminals", and the rule's first half, that the write resumes the output, fails in cases its second half does not name.
- **"Waits until the daemon ends" does not always hold.** Where the start character was another one, typing it after the kill ended the process. The pane is still listed after a change of account that ran out its wait, and `daemon-panes.ts:332` still passes on what a person types there.

With `ixany` on, the write resumed the output in each setting the probe tried, `raw`, `ixon` off and another start character among them. That is a sample of settings, so the wording below gives examples and no list. The release note's sentence, that a program that turned `ixany` off *can* leave the resume without effect, holds.

`kill`'s docstring says without a condition that Control-Q resumes the output. It shares the method `kill` with round 1's finding 1, and it takes a clause that sends the reader to the rule. The search is on one word, so a statement in other words escapes it. It printed the rule in both editions, *Scope* item 2, the release note and round 1's record; S4 and the docstring were found by reading.

```text
docs/architecture.md, in place of the sentence that opens "The write resumes nothing where":
  A program can set its terminal so that Control-Q resumes nothing: with `ixany` off, for example, by turning `ixon` off, by naming another start character, or by leaving its input unread until the terminal takes no more. A process with output left to read then waits until something else resumes the output or the daemon ends.

docs/architecture.ko.md, in place of the same sentence:
  칸의 프로그램은 Control-Q가 아무것도 다시 흐르게 하지 못하도록 터미널을 설정할 수 있습니다. 예를 들어 `ixany`를 끈 채 `ixon`을 끄거나, 시작 문자를 다른 것으로 바꾸거나, 터미널이 더 받지 못할 때까지 입력을 읽지 않는 경우입니다. 그러면 읽을 출력이 남은 프로세스는 다른 무엇이 출력을 다시 흐르게 하거나 데몬이 끝날 때까지 기다립니다.

frame/design.md, Scope item 2, in place of its last two sentences:
  A program can set its terminal so that Control-Q resumes nothing, with `ixany` off and, for example, `ixon` off, another start character or a full input. The process there waits until something else resumes the output or the daemon ends.

frame/design.md, S4: "but for the two terminals *Scope* item 2 names" becomes
  but for a terminal whose program set it so that Control-Q resumes nothing (*Scope* item 2)

apps/desktop/src/daemon/pty.ts, the docstring's first sentence:
  Signals the process, and writes Control-Q, which resumes output a person
  stopped with Control-S, unless the program set its terminal otherwise
  (`docs/architecture.md` *Overall layout*).
```

```aicd
verdict: fixed fa3254a85
answer: The finding holds, and the record's wording was taken at each place it names: the rule in both editions, the first sentence of `kill`'s docstring, and `frame/design.md` *Scope* item 2 and S4. The rule now gives examples and no list, and says the wait ends where something else resumes the output. *Scope* item 3 names the third case, as the round's nit asks, and the `frame/plan.md` sentence that counted two cases cites *Scope* item 3 instead. The release note's sentence says that a program that turned `ixany` off can leave the resume without effect, which agrees with the rule and stands. `git grep -l -F 'ixany' -- .` still prints both editions of the rule, `frame/design.md`, the release note and the two round records; the first three hold.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `pty.ts:127-138` writes the byte within the call. The descriptor cannot close between the check of `destroyed` and the write:

- The library's native side closes a master only where the start failed (`src/unix/pty.cc:377`). Its thread that waits for the exit closes no terminal, and hands the exit to JavaScript on the thread `kill` runs on.
- Its JavaScript closes the descriptor by destroying the socket, and Node does so itself at the end of the output. A probe found the flag set and the descriptor closed in the same turn. Over 200 ends, 87,647 looks found no closed descriptor whose socket was not marked destroyed.

The close's list of what the replaced call handled is whole but for one item. A Control-S still waiting for the pool can now land after the kill's Control-Q. With both sent in one turn, 16 of 20 processes with output left did not end. It takes the late write of a typed key, so it belongs to the issue filed for that, and no finding stands here.

The case of S4 can fail: at round 1's target its race half ran out its wait for the exit, and the close reports the write's removal red too. Where it fails midway it releases the pool's threads through the fifo, resumes and signals the process, and removes the folder. The new case of an ended session can fail: with the guard gone, `writeSync` puts a byte into the file that holds the number, and the case reads each file's size. The file it needs is held to by an assertion, so it cannot pass without it. Its `finally` closes the files and removes the folder, and its process has ended by then. A failure before either `try`, at the start of the process or the wait for its exit, leaves an empty or near-empty folder in the run's temporary folder.

```aicd
confirms: round-1#2
```
What holds: both sentences now carry their condition in both editions and in the release note. A process that ignores its hangup is excepted, and a command that ends by itself under Control-S keeps its pane open only with output left unread. Finding 1 is on the sentence the fix added beside them.

What matched: whether what worked before still works. The fix changes `kill` alone, and every caller of it stands as round 1 read them.

What matched: whether the tests protect the fix. Its seams are the guard and the write in `kill`, and the close block names a red mutant for the guard, for the write and for the write handed back to the library.

The other sentences the whole change adds, in the patch, the code, the cases, the rule and the release note, were read again as claims, and hold.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 3 names two cases, one for S2 and one for S4, and the fix added a third, on the kill of a session that has ended | `agentory/threads/1798017256-a-command-that-exits-at-once-keeps-its-output/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the issue filed for the late write of typed keys names the Control-S that lands after a kill's Control-Q | the tracker | the orchestrator |
| The whole suite, the lint and the typecheck | `gaps.md` | the broad run |

## Probes

The probe ran node-pty as the worktree installs it, in the installed Electron run as Node, on macOS, with the target's `kill` copied into it.

| Command | Result |
|---|---|
| "two": `test_tmp_two.cjs`, the flag and the descriptor across ends | `destroy()` set the flag and closed the descriptor in the same turn; 200 ends, 0 closed while not destroyed |
| "two", processes stopped with Control-S that print more and are then killed | ended: the default settings; `ixany` off alone; another start character with `ixany` on; `ixon` off or `raw`, set while stopped. Not ended in 2 s: `ixany` off with another start character, with `start undef`, with `ixon` off, with `raw`, or with Control-V typed after the stop. The other start character, typed later, ended its process |
| "two", Control-S and the kill in one turn, with output left | 16 of 20 not ended after 1 s, until a Control-Q |
