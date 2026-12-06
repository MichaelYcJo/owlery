Closes #970

- "Which prefix the pull request's title takes, and which issues it closes: `test:`, closing #970" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The work changes the built-app cases, their harness and the gate's slowed run of them, and no product code, so the prefix is `test:`. *Done when* 1 to 3 hold in the tree: `BuiltApp`'s presses wait (`built-app-presses.test.ts`), the git reads wait for the daemon's answer under the one bound of 30 s (`answered-acts.ts`), and the broad gate runs the changed built-app files slowed (`scripts/gate-slowed.mjs`, 329.7 s at `ceadc1f91`). *Done when* 4, the proofer's and the inspector's texts, is carried by #972 for the role bundle and AgenticSeal#1862 for the plugin, as *Alternatives considered* chose, so #970 has nothing left that this repository's tree holds" (`frame/plan.md` *Judgments of the run*, Grounds)
- "Does each built-app case pass on the hosted runner at the head the inspection reads (A13)? The run needs GitHub's hosted macOS runner, which neither the build's machine nor the framer's environment has." (`frame/questions.md` Q2, Question)
- "The orchestrator runs the draft pull request's `app` job up to five times and goes on where none fails a case, as `plan.md` phase 3 states." (`frame/questions.md` Q2, Default until answered)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
