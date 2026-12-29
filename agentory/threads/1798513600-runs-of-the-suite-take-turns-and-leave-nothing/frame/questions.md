# Questions for the planner: runs of the suite take turns, and leave nothing behind

What the issues left open and the tree or a probe answered, each with where its grounds stand:

- Whether an interrupt from the terminal takes the same path as `SIGTERM` (#2109): `frame/plan.md` *Alternatives considered*, row 6.
- In which order the processes of an ended run end, and within which bound (#2109): `frame/plan.md` *Alternatives considered*, row 8.
- Whether a killed launcher's vitest goes on (#2109): `frame/grounding.md` *Facts*, F16.
- Whether #620 takes a sentence or a mechanism: `frame/plan.md` *Alternatives considered*, rows 9 and 10.
- Whether the order they came makes the wait behind a run of many slots worse: `frame/grounding.md` *Facts*, F5.
- What a run does behind one that is suspended while it holds the turn (#2170): `frame/plan.md` *Alternatives considered*, row 16.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A small run may pass a large one that waits | May a run of one file start before a broad gate that has waited longer, where it fits in slots the gate cannot use yet? The issue's *Done when* says no, and only the person who set it can loosen it. No probe answers it, since it weighs one kind of run against another. The figures are F5's of `frame/grounding.md`, from an assumed mix of runs. | a person | **In the order they came**: each run starts before every one that began to wait after it, as #2105 asks. On a machine that is nearly full, a run of one file waits 13 minutes at the median, and 95 of 100 wait 103 minutes at most. **A run that fits passes**: a run of one file hardly waits, 10 minutes at the longest, and gates wait about as long as in the order they came. A gate can be passed by some 30 later runs, and the first item of the issue's *Done when* no longer holds as written. | **In the order they came**, which cuts nothing of the issue | open |
