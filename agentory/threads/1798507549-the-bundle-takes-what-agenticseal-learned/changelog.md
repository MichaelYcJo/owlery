# Changelog: a run of the chain finds earlier what a review used to send back

Issue #1469: the texts Owlery's agents work from started as copies of AgenticSeal's, which went on changing after they were taken. Those changes up to AgenticSeal 0.69.7 are now weighed, and the ones that answer a cost Owlery's own runs still paid are in. Each of them moves something out of a review round, where finding it costs a fix and one more round.

- **A sentence elsewhere that your change made false is looked for before the review.** A document, a comment or a test's name can go on stating how things were. The agent that designs the work now lists each place that states a fact the work changes, and what becomes of it. The agent that builds the last phase searches the repository once more, corrects what it may, and writes down what it searched for and what it left.
- **A case the issue covers is built, or shown to you as left out.** The design handles each case in which the harm the issue names comes, something the issue asks for or decides is not met, or something that worked before stops working. It does so also where the issue gives no example of the case. Where you might want such a case left out, a question offers you that, and the work handles the case unless you say so. Each other case the design leaves out stands in one table, "Cases left out", with what happens in each today and what will happen after the work. The review and the inspection do not take that table for your answer.
- **A test that drives another program waits for that program.** A test that clicks or reads before the program is ready passes on a fast Mac and fails on a slower one. The agent that writes the test now reads how that happens before it writes, and states what each step of the test waits for. Until now only the review and the inspection looked for it.
- **A check that a test can fail stops as soon as it has its answer.** An agent breaks the code on purpose to see a test notice. That run now stops at the first test that notices, and several breaks can share one run where each has a test of its own.
- **The agents are told to leave out of the records where your files stand.** A record is pushed with the branch, and it can quote a command as it was typed. The agents that design and build now have a rule to write no path of your home folder or of a worktree into a record or a commit message, as the reviewing agents already had.

What to know:

- The search is made by words, so a sentence that states the old fact in words nobody searched for is still left for the review.
- A design an earlier Owlery wrote has none of the new lists. Its build and its reviews go on as before, and the last phase still makes its search.
- Where every later phase of a plan is put off to an issue, no build is told that it is the last, so nobody makes that search. The review still reads what the design lists.
- A pane's session that builds the work by itself is not told to make the search. What it changed is left for the review, as before.
- No program checks a record for a path of your home folder or of a worktree, so where an agent writes one all the same, nothing stops it.
- The rules hold for a stage that starts after the running Owlery has restarted on this build.
