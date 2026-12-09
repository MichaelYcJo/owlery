Closes #1060
Part of #1011

- "Which prefix the pull request's title takes, and which issues it closes: `refactor:`, closing #1060 and part of `#1011`" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The diff moves the decisions of the chain's judgments out of `ChainRunSubject`'s `run*` methods into `judgment-records.ts`, `chain-turn.ts#fixPassAct`, `chain/settlement.ts#settlementSplit` and `#settledWhole` and `chain/answers.ts#passFails`, as functions with `logic` cases, and the methods keep every session, write, commit, take-back and message in its order, the write, commit and take-back now done by one private method in the same order for each of the five, so what a person sees does not change; `refactor:` is the prefix #1067, #1075, #1143 and #1150 took for the other parts of the cut. Each *Done when* item of #1060 is met at HEAD: each decision of its rows is a function with `logic` cases, or the frame records why its daemon case stays (G5 keeps every row, the phases' H1), and the cases that pin the order of effects ran before and after unchanged" (`frame/plan.md` *Judgments of the run*, Grounds)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
