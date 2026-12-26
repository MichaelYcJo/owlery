# Review round 3: 1798182931-a-person-starts-work-that-waits

```aicd
target: 5c2d4e3ac, fixes f6de8a96c..5c2d4e3ac
```

The merge base stays `3b49e005b`. The round ran in a clone at the target.

## Findings

None. No chain of findings reaches a third.

## Confirmations

```aicd
confirms: round-2#1
```

What holds: `committed` searches no file for the word's lines any more. It puts a file back only where `takenBack` finds the word's own text but for white space or the branch's name, and writes nothing into any other. The four states of the finding and the two closed folders were run again. Each file that held other words stayed as it was, each file left was named, and git's reason stood in the answer.

I then did by script what the dialog's words say, and nothing else: each line that reads as the named line of the plan got back what it read before, and the line of `routing.md` that opens as named went. In the states of round 2 and the closed folders the plan's block then named the issues the build waits for, and `routing.md` did not say that the build starts without #8. So the way that started the build past every issue is closed.

Two states end true but not as the file was. Where the plan also quotes the word's new line, two lines read as the named one, and the quote changes too where the person undoes both. Where `routing.md` had no "Why this way", the heading the word wrote stays with nothing of the word's under it. Neither says a false thing of the wait, and taking the file back, which the dialog offers beside it, leaves neither.

A named line does not stand in the file where the hook or the person rewrote it, put the block back, added an issue to it or removed the file. The dialog says that the change "can still stand there" and gives the line's words, so a person finds a reworded line by its opening. No file that holds the word's change was left without its name.

```aicd
confirms: round-2#2
```

What holds: both editions of `docs/architecture.md` say that an edit of words stands and that an edit of white space alone goes back, as `route-change.ts#takenBack` does it.

S6 of `frame/design.md`, `changelog.md` and `user-flow.md` were read against the code, and each stands.

The lines of the two commands `CLAUDE.md` names are those round 1 judged, and the range changed no file and no case of theirs. The cases the range added are named by none.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Mermaid parser takes the drawing. The range took one node and its arrows out, and I read the rest against the grammar | `user-flow.md` | the orchestrator, by opening the file on GitHub |

## Probes

| Command | Result |
|---|---|
| `test_tmp_r3.test.ts` on `daemon-wait-cases.ts#waiting`: a `pre-commit` hook that refuses after it did one of these: a line added to both files; the old line quoted; the block put back; the new line quoted, with the block changed and not; no "Why this way"; the word's line reworded; it wrapped, or the block's line spaced wider, beside words of the hook's; `#12` added; `routing.md` removed; the folder of the plan, of the routing and of both closed to writes | As *Confirmations* gives it. A block's line spaced wider is refused by `readPrerequisites` with its line, and is not taken for a block that waits for nothing. The press after the last one was taken |
| `agentic mutate` on `committed`: a file with other words left without its name; without the `now === before` line | Red, each, at the new table of cases |
| `daemon-wait-word.test.ts`, `wait-word.test.ts` and `route-change.test.ts` with `OWLERY_TEST_SLOW=1` | Passed, 59 cases |
| `test_tmp_order.test.ts`: the case of `daemon-route-commit-panes.test.ts` that failed once, with the first fresh read of `WordSubject.readOwed` held for 600 ms, at the target and at the merge base | Red at both, with the answer's commit before the change's. The last commit's `routing.md`, the store's route and the clean worktree are as in the expected order. The order is no promise of the code: `daemon-word.ts#passWords` promises that a word written after the change is committed after it, and this answer is written before it. No code of this work runs there, since `ReadsSubject.readBranch` asks for the wait's read only where `restsOnWork` holds, and the case's work item has no chain |
