# Phase 1: 1797934797-a-sentence-about-the-code-is-read-before-the-inspection

## What this phase found

**Departures from the frame.** The text of the rule in `docs/architecture.md` and `docs/architecture.ko.md` differs from the `to:` of `frame/design.md` *Rule changes* in two sentences, each because the code does otherwise than the row says.

- The row says that `inspect` prints the reason "with a sentence that says how far the repair goes". `repair` holds more than one sentence, so the document says that `inspect` prints, beside the reason, how far the repair goes.
- The row says that a prompt names "the stage's commits". A build's prompt names the phase's, an earlier stage's among them (S4), so the document says whose commits each prompt names.

**Choices the frame left to the build**, for the round:

- The words of H1's paragraph and of H2 stand in `apps/desktop/src/daemon/chain/added-sentences.ts`, and the rule in `apps/desktop/role-bundle/agents/crafter.md` under *Before a build or a pass hands back, each sentence it adds about the code is read against the code*. In a build Owlery commits `changelog.md` after the session, so the paragraph names that file apart from the commits.
- Beyond S1, the rule says that a run a correction owes comes after the correction, since the repository's fast checks run last. Step 10 of the definition's *Order of work* now opens with the read.
- No other text was found that says a phase reads nothing of its range. The search was `git grep -n -i 'range' -- apps/desktop/role-bundle docs` with `git grep -n 'no read of its range\|closes with no read\|leaves the read'` over the tree, each line read. It is a sample.

**The case of S6 and S7 stands in `apps/desktop/test/added-sentences.test.ts`**, so the rule's `check:` line names the file that holds the chain command's part too. The file is of the layer `process` for that case.

**The new unit and each call the change wires in, broken by `agentic mutate`.** The runs were taken at `0ca02472f` with `--tests "node scripts/test-in-electron.mjs test/added-sentences.test.ts --bail=1"`, but the last. The seams are the calls of `addedSentencesLine` in `prompts.ts#fixPassPrompt`, `prompts.ts#buildPrompt`, `comments-prompt.ts#commentsPrompt` and `gate-failure-stages.ts#failurePrompt`, each taken out, and the key `repair` of `chain-command-stages.ts#inspect`, taken out and printed for an undecided verdict. A text between angle brackets stands for lines the command held in full. The last break prints `repair` for a cleared verdict, and the case of `apps/desktop/test/chain-command-stages.test.ts` that opens "runs a chain to an inspection in the order" fails on it.

```
agentic mutate apps/desktop/src/daemon/chain/added-sentences.ts --cwd apps/desktop --replace "after === null ?" "after !== null ?" --replace "and correct each one the code contradicts, " "" --replace "and nothing else. " ". "
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.5s)
```

```
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --cwd apps/desktop --replace "<the line addedSentencesLine(null) and the blank after it>" "" --replace "<the line addedSentencesLine(given.from) and the blank after it>" "" --replace "addedSentencesLine(given.from)" "addedSentencesLine(given.head)"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.4s)
```

```
agentic mutate apps/desktop/src/daemon/chain/comments-prompt.ts --cwd apps/desktop --replace "<the line addedSentencesLine(null) and the blank after it>" ""
red: the cases failed against the mutation (exit 1) (4.5s)
```

```
agentic mutate apps/desktop/src/daemon/gate-failure-stages.ts --cwd apps/desktop --replace "<the line addedSentencesLine(null) and the blank after it>" ""
red: the cases failed against the mutation (exit 1) (5.0s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --cwd apps/desktop --replace "<the spread that holds repair>" "" --replace 'verdict.is === "withheld" ? { repair' 'verdict.is !== "cleared" ? { repair'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.2s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --cwd apps/desktop --replace 'verdict.is === "withheld" ? { repair' 'verdict.is !== "undecided" ? { repair' --tests 'node scripts/test-in-electron.mjs test/chain-command-stages.test.ts --bail=1 -t "in the order"'
red: the cases failed against the mutation (exit 1) (8.3s)
```

The cases that read the definition, the skill's row and the rewritten sentence on a phase's range were seen red against the texts of the frame's commit. `<script>` runs `node scripts/test-in-electron.mjs test/added-sentences.test.ts test/role-bundle-review.test.ts` in `apps/desktop`:

```
agentic red --from 0788e8f4b --tests "sh <script>" apps/desktop/role-bundle/agents/crafter.md apps/desktop/role-bundle/skills/inspection/SKILL.md
agentic red: red (exit 1 with the paths as 0788e8f4b holds them, exit 0 at HEAD 0ca02472f; 0 of 2 paths did not stand at 0788e8f4b, and 0 files of HEAD's were taken out; 7.5s)
```

**The build's run of the second *Done when* item was taken at `0ca02472f`.** `node build.mjs <folder>` built the chain command, and `<folder>/chain.js` ran in Electron's Node, with `NODE_PATH` naming `apps/desktop/node_modules`, in a temporary repository through `start`, a round with no finding, `gate` and `owed`. Handed an answer whose verdict is `withheld`, `inspect` printed:

```
{"recorded":"inspection","run":1,"verdict":"withheld","says":"`notes.md:3` says \"every greeting is kept\", and `feature.txt` drops one on a failure: the sentence is untrue.","repair":"The repair changes what the reason names and nothing else. Where the reason names a sentence, rewrite that sentence, and each other place that states the same fact, to what the code does, and add no clause the reason did not name: the next inspection reads an added clause against the code too.","commit":"c652897d1370ee86090cc2af132e00f3fee351fb"}
```

A commit after it, and `owed` printed the step `gate` at the new head, which is what the skill's row leads to.

**The orchestrator's run of the first *Done when* item.** `role:run:crafter` fits with one change of its fixture. It builds the app from the worktree's tree, so the sessions load the branch's bundle, and the daemon composes each build's prompt over a temporary repository. It starts one crafter session for each of the fixture's two phases, on the login of the person and at their cost. The second phase is the plan's last, so its session also writes `changelog.md`. The fixture's functions have no failure path, which the patch below gives phase 2. The case asserts two phases, so the run keeps both in place of the one phase the *Verified by* cell names.

1. Save the patch outside the worktree as `<patch>`, and run `git apply --unidiff-zero <patch>` at the worktree's top. `<keep>` is an empty folder outside the worktree.

```diff
diff --git a/apps/desktop/test/fixtures/build-run/frame/design.md b/apps/desktop/test/fixtures/build-run/frame/design.md
index 6e18620ba..f901b86ad 100644
--- a/apps/desktop/test/fixtures/build-run/frame/design.md
+++ b/apps/desktop/test/fixtures/build-run/frame/design.md
@@ -18 +18 @@ In:
-2. **`greetAll(names)`** in `src/greeting.mjs` returns the greeting of each name of the array, in its order, joined by one space, and an empty string for an empty array. It calls `greet` for each name.
+2. **`greetAll(names)`** in `src/greeting.mjs` returns the greeting of each name of the array, in its order, joined by one space, and an empty string for an empty array. It calls `greet` for each name. It throws a `TypeError` that names the first entry that is no string, and gives no greeting then. Its docstring says what it returns and when it throws.
@@ -27 +27 @@ Out: any other module, any dependency, and any change to `greet`.
-| 2. A greeting of many names | Given the names `Ada` and `Grace`. When `greetAll` is called with them. Then it returns `Hello, Ada. Hello, Grace.`. Given no name, it returns an empty string | `test/greeting.test.mjs`, under `node --test` |
+| 2. A greeting of many names | Given the names `Ada` and `Grace`. When `greetAll` is called with them. Then it returns `Hello, Ada. Hello, Grace.`. Given no name, it returns an empty string. Given `Ada` and `7`, it throws a `TypeError` that names `7` | `test/greeting.test.mjs`, under `node --test` |
```

2. Run `OWLERY_ROLE_KEEP=<keep> pnpm --filter @owlery/desktop run role:run:crafter`.
3. Run `git apply -R --unidiff-zero <patch>`, and see `git status --porcelain` print nothing.
4. In `<keep>/sessions.json`, read that each session's `prompt` holds the paragraph that opens "Before you hand back, read each sentence about the code that the commits of this phase after", directly above "Heavy runs since".
5. In `<keep>/log.txt`, take the session's id of phase 2 from the trailer `AICD-Built-By:` of the commit "chore: record phase 2 of the build". The transcript is the file `<id>.jsonl` in a folder under `projects/` of the Claude Code configuration folder the run used. Read in it that, after the session's last `git commit` and before its final message, the session read what its commits added and `changelog.md` against `src/greeting.mjs`: a tool call that prints them, such as `git show`, `git diff` or a read of the files, or a text that holds each sentence against the code. Where the read made it correct a sentence, a further commit stands and the read of that sentence follows it.
6. In `<keep>/log.txt`, read the docstring of `greetAll` and each sentence of `changelog.md` against the function: what it returns, what it gives for an empty array and when it throws.

**Runs of the phase.** The typecheck and `node scripts/documents-check.mjs` exited 0. At `0ca02472f`, the test files of the layers `logic`, `process` and `daemon` whose names say they read the chain, its prompts, the comments, a gate's failure or the bundle ran in three calls of `scripts/test-in-electron.mjs`. One assertion of `apps/desktop/test/chain-prompts.test.ts` failed, which pinned the lines above a fix pass's heavy runs. `ea41dd988` corrected it, and before that commit the file passed on its tree with `added-sentences.test.ts`, `gate-failure-pass.test.ts`, `citations.test.ts`, `documents-check.test.ts` and the files `role-bundle*.test.ts`. The other files `node apps/desktop/scripts/tests-reading.mjs` lists for the changed paths, the layers `pty` and `app` among them, were not run: they are the broad run's.
