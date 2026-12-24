# Phase 3: 1798111402-a-judgments-commit-that-is-cut-or-refused

## What this phase found

The names phase 2 took for the first `left to the build` row of `frame/plan.md` *Alternatives considered* are kept: in `apps/desktop/src/daemon/chain-command-stages.ts`, `owed` calls `stages-before-build.ts#leftRoute` and `route` calls `#commitLeftRoute`, with no wrapper of either.

Choices the frame left open:

- The sentences of H3 are `chain-command-stages.ts#LEFT_ROUTE_SAYS`, which `owed` prints, and `#ANSWER_NOT_USED_SAYS`, which opens `says` where `route` was given a file and committed the left judgment.
- The cases of S8 and S14 stand in `apps/desktop/test/chain-route-left.test.ts`, whose subject is a left judgment of the route. `apps/desktop/test/chain-command-stages.test.ts` has no room for them under the limit of `scripts/file-sizes.mjs`.

One gap of the frame, which the round reads: H3 says that `route` with no file refuses as today where no judgment is left, and does not say what it answers where the records owe another step. `route` now reads the step before the file, since it has to look for a left judgment first. With no file it gives the same refusal as before where the route's judgment is owed, and where another step is owed it names that step. The same holds for a file that cannot be read. It is judged against H3 of `frame/design.md`: a session that runs `route` a second time is then told what the records owe.

A limit a reader should know: where a refused commit of a first judgment also left the questions of the batch in the worktree, `owed` prints `parked`, since the order reads the worktree's questions before it owes the route. The left judgment is named once they are answered. The daemon's chain rests in the same order (S6).

The seams the change touches are the calls of `leftRoute` in `owed` and of `commitLeftRoute` in `route`, and the sentence on a file that was not used. The breaks also cover a person's change that `owed` lets through. `<scratch>/pane.sh` runs `node scripts/test-in-electron.mjs test/chain-route-left.test.ts -t "in a pane"` in `apps/desktop`:

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --timeout 2400 --replace "    if (left !== null) return none({ step: \"route\", built: step.built, left: left.judgment.route, says: LEFT_ROUTE_SAYS });" "" --replace "const left = await leftRoute(placeOf(at), standing);" "const left = await leftRoute(placeOf(at), standing).catch(() => null);" --replace "const left = await commitLeftRoute(placeOf(at), standing, skeleton);" "const left = await commitLeftRoute(placeOf(at), standing, skeleton).then(() => null);" --replace "left !== null && file !== undefined ?" "false ?" --replace "left !== null && file !== undefined ?" "left !== null ?" --tests "sh <scratch>/pane.sh" --out <scratch>/m-pane
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (57.8s)
```

The new sentences of `apps/desktop/role-bundle/skills/inspection/SKILL.md`, held by `apps/desktop/test/role-bundle-texts.test.ts`, which `<scratch>/texts.sh` runs the same way:

```
agentic mutate apps/desktop/role-bundle/skills/inspection/SKILL.md --timeout 2400 --replace " Where `owed` prints `left`, the orchestrator already judged the route" " Where `owed` prints it, the route is judged" --replace "tell the person, and run `owed` again once they committed it or took it back" "take it back" --replace "holds none of them, since it hands you no role" "holds them" --tests "sh <scratch>/texts.sh" --out <scratch>/m-texts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (12.2s)
```

The facts the work changed are R1 to R4 of `frame/design.md` *Statements of a rewritten fact*, searched with the four commands that section gives, and these, for the same facts in other words:

```
git grep -niE "takesBack|withdrawn\b|commit (that )?(fails|failed|was refused).{0,80}(asked again|taken (back|out)|once)|(asked again|weighs? again|judged again).{0,60}commit" HEAD -- apps/desktop/src apps/desktop/role-bundle docs
git grep -niE "daemon's end cut|cut chain|데몬이 끝나 끊긴|end of the daemon cut" HEAD -- docs apps/desktop/src
git grep -nE "<answer-file>|owed\` (prints|writes|hands).{0,80}(prompt|route)" HEAD -- apps docs
```

Left standing, beside the statements the frame's tables mark `stands`:

- `apps/desktop/src/daemon/daemon-chain-start.ts`, `takesBack`: it is on a merge handed to the crafter, and on no judgment.
- `apps/desktop/src/daemon/settle-removal.ts` and `apps/desktop/src/renderer/index.html`: they are on the commit of a settle and of a person's word.
- `apps/desktop/src/daemon/repositories.ts`: it says that the daemon starts each cut chain again, which still holds.
- `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A judgment that fails or does not read leaves the whole Owl Chain's rows and the block as they stood", with its Korean twin: it is on a judgment that gave no answer. The paragraph this work added states a judgment whose commit was refused.

`<scratch>` is the builder's scratch directory of this phase.
