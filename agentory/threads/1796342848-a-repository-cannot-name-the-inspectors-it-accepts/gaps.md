# Closing memo: 1796342848-a-repository-cannot-name-the-inspectors-it-accepts

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide checks and the typecheck of the broad gate, at the head the inspection reads | The orchestrator's broad gate ran at `a34725b8` against `7040a039`, after the merge of #768 and round 3, and passed: suite exit 0, chain exit 0 (`trail/gate.md`). |
| closed The screenshots in the themes Register and Desk. Phase 2's screenshot run took Night watch alone, as `docs/design.md` *A pull request that changes the window carries its screenshots* asks for a changed view. The two dialogs draw the list's line as one more line of the same list and the move's sentence as part of the same paragraph, so no other theme draws the changed part differently, which is a reading of the shots and not a run | Round 1's proofer judged the two other themes owe no run: the new line is one item of `namedLines` and the move's sentence part of the same paragraph, and `themes.css` holds no rule for those two elements alone (`trail/rounds/round-1.md`). Round 2 ran the screenshot run after the merge and found the dialogs' text unchanged (`trail/rounds/round-2.md`). |

## Not done

- The check's reader and the daemon's still read apart a `config.json` nested past the Python interpreter's recursion limit. Under Python 3.12 and 3.13, `json.loads` raises `RecursionError` on a text nested 100,000 levels deep, `accepted_inspectors` does not catch it, and the check ends on the error, where the daemon's `JSON.parse` reads the list. Python 3.14 and 3.15 read the same text (executed, a probe of round 1's fix pass under each interpreter). Left, because the depth at which the error comes is the interpreter's and not the list's, so a case of it passes or fails by the Python that runs the suite, and because the check then clears nothing where the daemon reads, so no module clears that the list leaves out. Fix pass 1 of round 1, finding 1.

The shots of the views `records` and `check-move` in Night watch's dark and light appearances, taken in phase 2. The other themes owe no run (round 1), and the run after the merge of #768 retook none (`frame/plan.md` *Judgments of the run*).

![The Records and check dialog listing the accepted inspectors, Night watch dark](../blob/ade819cce5d0492f3abde470ae2e4615b05d8765/agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/screenshots/night-watch-dark-records.png?raw=true)

![The Records and check dialog listing the accepted inspectors, Night watch light](../blob/ade819cce5d0492f3abde470ae2e4615b05d8765/agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/screenshots/night-watch-light-records.png?raw=true)

![Records and check offering to move an older check, which reads no Accepted inspectors, Night watch dark](../blob/ade819cce5d0492f3abde470ae2e4615b05d8765/agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/screenshots/night-watch-dark-check-move.png?raw=true)

![Records and check offering to move an older check, which reads no Accepted inspectors, Night watch light](../blob/ade819cce5d0492f3abde470ae2e4615b05d8765/agentory/threads/1796342848-a-repository-cannot-name-the-inspectors-it-accepts/screenshots/night-watch-light-check-move.png?raw=true)
