Closes #1058
Part of #1011

- "Which prefix the pull request's title takes, and which issues it closes: `refactor:`, closing #1058 and part of `#1011`" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The diff moves the daemon's decisions on a chain's stage, the gate and the machine out of `runStage`, `GateSubject` and the machine's subject into `stage-outcome.ts`, `chain/store.ts`, `gate-stage.ts`, `keep-awake.ts` and `machine-turns.ts`, as functions with `logic` cases, and the subjects keep every read, write, commit, ledger entry, signal and message in its order, so what a person sees does not change; `refactor:` is the prefix #1067, #1075 and #1080 took for the other parts of the cut. Each *Done when* item of #1058 is met at HEAD: each decision of its rows is a function with `logic` cases or the frame records why it stays (G4, G5 and the phases' H1), and the cases that pin the order of effects ran before and after unchanged" (`frame/plan.md` *Judgments of the run*, Grounds)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
