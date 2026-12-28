# Changelog: most of what keeps a work item's records can be ended from "Settle the records…"

Issue #2023: "Settle the records…" keeps a work item's directory while something in it is open, such as a question nobody answered. Only a reversed decision could be ended there. For the rest you had to edit the files and commit them yourself, or the same directories were named again at every release.

- **A row under "Keeps" that you can end now holds a press for it.** "Mark taken" stands on a step that asks you to file an issue. "Answer…" stands on an open question, on a question a stage of the run asked, and on an open row of the closing memo, the file `gaps.md`. "Carry to an issue…" stands on those questions and memo rows, on the open phases of the plan, and on a reversed decision as before.
- **"Answer…" takes one of the question's options or your own words.** For a row of the closing memo you say what answered it, or why it is given up. What you typed stays there after a close or a refusal.
- **"Carry to an issue…" drafts the issue from the record.** You can change the draft, and nothing of it leaves the machine before you press. You can give the number of an open issue instead, and Owlery adds nothing to that one. The open phases of a plan go to one issue together.
- **Each mark, answer and carry is one commit on the branch your main checkout stands on, and nothing is pushed.** The commit's message holds none of the words of the record or of your answer. When no row is left, "Settle" removes the directory.
- **A row that no press ends says what ends it.** This is so for a file Owlery cannot read, and for the records of the work the branch itself is doing.
- **A merged work item's view says that a mark or an answer given there does not reach the settle**, and names "Settle the records…".
- **The pull request of a release's settle names "Settle the records…" for the rows it keeps that a press can end.** That settle offers no press itself, and the directory goes at a later settle.
- **A record you edit while a commit's hook runs is left as you saved it when that commit is refused.** Before, a refused carry put the old text back over it.

What to know:

- An answer or a carry changes nothing that has merged. Once the directory is gone, an answer stands in the repository's history alone, and where you take the settle to its base by a squashed pull request, that base's history does not hold it either. So open an issue for what you want built.
- "Settle the records…" reads the commit your main checkout stands at. Where that commit does not hold a merged work item's records, as before you pull the merge, its rows are not listed there.
- Ending a row at the settle changes the main checkout's record alone. The merged work item's own view still shows its step or question as open until you mark or answer it there too.
- A later part of a work item is built from its records. Carry the plan's phases only where the issue is enough to go on, since the settle then removes those records. The dialog says so.
- If the checkout moved since the dialog read it, the press is refused and writes nothing. The carry of a reversed decision notices another commit, but not a switch to another branch at the same commit.
- If GitHub opened the issue and the commit then failed, the dialog names the issue and puts its number in the field, so the next press opens no second one. It forgets the number when the window loads again, and another window does not know it unless its own carry was waiting behind. Then look for the issue on GitHub before you press.
- What you typed and did not send is lost when the window loads again.
- A file saved into a directory while "Settle" removes it is still overwritten when that commit is refused (#2139).
- Until the running Owlery has restarted on this build, its older background part sends none of the new presses.
