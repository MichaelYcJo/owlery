# Phase 1: 1798160985-an-act-of-the-person-withholds-no-inspection

## What this phase found

### A further statement the build found and rewrote

R1's searches did not print `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, whose list of openings gives `the person` to a run alone. The frame keeps an act in a pane under a row, as *Scope* states under Out, so the item now says that in a pane, where no step is written, a row of this kind also holds an act that leaves the machine. Judged against `docs/aicd.md` *The inspection and its check*, which says that a pane's chain command writes no step.

### Choices the frame left to the build

- `framing.md`, the crafter's text and the round's text each name the pane. Without it, a pane's act would have neither a row nor a step, and its inspection would be withheld.
- `framing.md` says that an act the person takes after the merge is no later act. Its own definition of a later act, one that runs only after the merge, would otherwise read as covering a deployment after the merge.
- The inspector sets Owlery's own acts aside, which are the push of the branch, the pull request and a delegated merge. Each leaves the machine, and none is the person's alone.
- The inspector judges whether an act is the person's alone from the act, and not from the step's `grounds:`, since those are the claim of the party that left it.
- The inspector's row names the step's id, so a later run finds the item again where a commit takes the step out.
- The new cases stand in `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`, beside those of the texts they read.

### Seen red

The cases seen red against the texts before the change are the five that hold the new sentences. They pin the inspector's list, its run after a `withheld` verdict, the round, the framer's method and the crafter's hand-back. `<three files>` stands for `test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts`:

```
agentic red --from c982f30bc --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs <three files>" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as c982f30bc holds them, exit 0 at HEAD 8174ff5a9; 0 of 1 paths did not stand at c982f30bc, and 0 files of HEAD's were taken out; 5.1s)
```

Each rule was then turned into its opposite, one sentence at a time, with `agentic mutate <file> --replace <old> <new> --tests <the command above>`: eight sentences of the inspector's text, four of `framing.md`, two of the crafter's, one of the round's and one of the memo's openings. Each of the sixteen turned a case red. The runs that broke more than one sentence ended on these lines:

```
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (20.5s)
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (12.8s)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

### The account of the search

Each sentence the change added was read against the rules it stands beside, and the fact R1 names was searched for with R1's commands and with this one:

```
git grep -n -i -E "only a run can show|row under .?the person|only the person can (take|do)|no row of .?gaps|holds? (the|an|that|no) (item|act|promise)" -- docs apps/desktop/role-bundle pr-check/README.md README.md README.ko.md
```

What it prints and the build leaves standing:

- `apps/desktop/role-bundle/agents/inspector.md`, the exceptions to what a round read: they let the inspector read any row for such an item, which the steps change nothing of.
- `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, on a typecheck, and `apps/desktop/role-bundle/skills/implement/fix-pass.md`, on a kept item of a finding: another fact.

### What the runs showed

At `8174ff5a9`, `node scripts/test-in-electron.mjs test/role-bundle*.test.ts test/citations.test.ts test/added-sentences.test.ts` in `apps/desktop` passed 158 cases of 13 files, the three files of the *Verified by* cell among them, and `node scripts/documents-check.mjs` exited 0. The other files `apps/desktop/scripts/tests-reading.mjs` names for the changed paths are the broad run's.
