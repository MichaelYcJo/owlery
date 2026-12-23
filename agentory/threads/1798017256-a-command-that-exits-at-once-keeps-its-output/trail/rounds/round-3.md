# Review round 3: 1798017256-a-command-that-exits-at-once-keeps-its-output

```aicd
target: 26c9d02f9, fixes 91af4dfbd..26c9d02f9
```

## Findings

### 1. The rule says that a closed pane's process ends where it takes the hangup, and a Control-S that lands after the kill's Control-Q holds it all the same

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:53`, `docs/architecture.ko.md:53`
evidence: executed round 2's probe "two", its row on Control-S and the kill in one turn, whose code `fa3254a85` does not change; read `apps/desktop/src/daemon/pty.ts:108` and `:129`, and issue #1876
regression: round-1#1
```

Why it matters: the unit is `kill` and the sentence of the rule that says what it does. The frame has a stopped pane end at its kill, the fix of round 1 wrote Control-Q within the call and ahead of keys that still wait to be written, and the rule was not given that case. In round 2's probe 16 of 20 such processes with output left had not ended after 1 s.

The rule's next sentences leave no room for it. They speak of a program that set its terminal so that Control-Q resumes nothing, and here the program set nothing: Control-Q lands first, finds nothing stopped, and Control-S stops the output after it. "Which resumes the output" itself holds, since it speaks of a terminal that is stopped at the kill. What fails is "the process of a closed pane ends where it takes the hangup". A reader who trusts it would look for another cause of a pane that did not end.

The code's repair stands in issue #1876, and the rule needs one sentence that points there, as its other rules cite an open issue. The frame's S4 and the docstring speak of a terminal already stopped at the kill, and hold.

```text
docs/architecture.md, after "... and the process of a closed pane ends where it takes the hangup.":
  A key typed just before a kill can land after it, so a Control-S typed then can stop the output again and hold the process (issue #1876).

docs/architecture.ko.md, after "... 닫은 칸의 프로세스는 hangup을 무시하지 않는 한 끝납니다.":
  kill 직전에 누른 키는 kill보다 늦게 닿을 수 있어서, 그때 누른 Control-S는 출력을 다시 멈추고 프로세스를 붙들어 둘 수 있습니다(이슈 #1876).
```

```aicd
verdict: fixed 928b845e6
answer: The finding holds. Both editions of the rule take the record's sentence, which names issue #1876, where the late write of a typed key is to be repaired. The fix is two sentences and no code, so no round follows it and the inspection confirms the close.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the rule in both editions, *Scope* item 2 and S4 give examples in place of a count, and the wait ends where something else resumes the output or the daemon ends. Each example was seen to hold with `ixany` off: `ixon` off and another start character in round 2, and a full input in this round, with the terminal in raw mode and in its line mode. With `ixany` on, a full input left nothing stopped, since the keys that filled it had resumed the output. The two editions say the same. The docstring's condition and its pointer to *Overall layout* hold. *Scope* item 3 names the three cases as the file holds them, and the plan's sentence cites that item in place of a count.

What matched: whether what worked before still works, and whether the tests protect the change. The fix changes no line of code outside a docstring and touches no seam.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck | `gaps.md` | the broad run |

## Probes

The probe ran node-pty as the worktree installs it, in the installed Electron run as Node, on macOS.

| Command | Result |
|---|---|
| "full": `test_tmp_full.cjs`, a process stopped with Control-S whose input is then filled and never read, killed with output left | `ixany` off, in raw mode and in line mode: Control-Q refused with `EAGAIN`, not ended in 2 s. `ixany` on, in both: the output was no longer stopped, and the process ended |
