# Changelog: a decision you reversed says what became of it

Issue #2048: you reversed a decision Owlery made without asking you, and its row read "Applied in" with a commit once a fix pass had run, even where the pass had done nothing about it. In one work item the reversal said "Sign them with my key.", the pass had no key, and the row still read as applied.

- **The fix pass says what became of each reversal it got, and the row shows that.** It reads "Applied in" with the commit the pass named, or "Reversed, and not carried out" with why. A reversal the pass says nothing of reads as not carried out too, unless the next pass gets it: where the first pass of a round asked a question, or where you reversed the decision while the pass ran. Until a pass has answered, and while the work has not merged, the row says "No fix pass has answered this reversal yet.", and on a route with no review it says how to get one.
- **A reversal that was not carried out leaves you a step under "Steps for you".** Press "Reverse" on the decision again to say it in other words, which marks the step taken, and the next fix pass gets it. Or press "Mark taken" on the step to leave the decision as it was made. A merge you gave Owlery waits for that step.
- **"Settle the records…" keeps the work item's directory while that step is left**, and its row offers "Mark taken" and "Carry to an issue…". The issue it drafts gives the reason why the reversal was not carried out.
- **In a pane, the session is told what became of each reversal** and is asked to tell you.
- **Every reversal that waits holds a merge you gave Owlery**, whatever the decision weighs. Owlery used to wait only for the commit of a reversal of a heavy decision, one marked as costly to undo. Where the route has a review, "New inspection" runs a fix pass on the reversal first. Where it has none, the merge waits for you once a new inspection has cleared, one notification tells you, and the pull request names the two ways on: another route by "Route…", or a merge you make yourself.

**What to know:**

- Owlery checks that the branch holds the commit a pass names. Whether that commit does what you asked is read by the next review round and by the inspection.
- A decision an earlier release recorded as applied still reads so.
- A merge you make yourself does not wait for a reversal.
- "Reverse" after the work has merged reaches no fix pass. The row then offers "Carry to an issue…". Where the commit that merged holds that reversal in the same words with no fix pass's answer, "Settle the records…" offers it instead.
