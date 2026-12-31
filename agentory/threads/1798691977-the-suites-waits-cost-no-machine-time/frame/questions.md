# Questions for the planner: the suite's waits cost no machine time

What the issues left open and the tree or a probe answered:

- Whether one change mends the 48 files, and whether it mends the nine others: `frame/grounding.md` F3.
- Which of the five files that start a git at each look are taken: all, with every other of their class, F5.
- Whether the saving is large enough for a mechanism, and which of the orders of #2223 is built: F10 to F12.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | May a later run of the suite pass a wide run that waits? | #2105 gave the machine to the runs in the order they came, and its own question on this still waits for the owner, with that order as its default. #2223 asks for the opposite within a bound. No read of the tree says which of the two promises the owner holds higher. | a person | **It takes the slots the wide run does not need**: a run of one file starts beside a wide run that waits, and the wide run starts no later than the end of the runs that held slots when its turn came. Within that bound it can wait longer than in the order the runs came: in a scene built for it, where four small runs held a slot each and six stood free, it waited 32.5 s where it had waited 10.5 s, with a bound of 46.5 s, and three later small runs started at once in place of after about 14 s (`trail/phases/phase-3.md`). A run that asks more than is spare still waits, and nobody passes a run that asks the whole machine. **Each in the order it came**: phase 3's change is left out, small runs go on waiting behind wide ones, and #2223 is closed as decided. | **It takes the slots the wide run does not need** | open |
| Q2 | Does a case with a long chain come to its limit of 60 s when it runs slowed? | A wait no longer fails such a case at 30 s, so the case's own limit is what is left. Only the slowed run of phase 2 shows whether one of them reaches it. The longest takes 18.4 s plain under that limit, and slowing cost 2.5 to 4.6 times. | the work | **Split the case**: each part has a shorter chain, as #2206 did. **Leave it**: it is named with its time, and fails slowed. | **Split the case**. No limit is raised | open |
