# Phase 1: 1797684990-settle-fallback-rejects-the-plan-over-the-read-limit

## What this phase found

**The frame holds at HEAD.** `frame/plan.md` *Judgments of the run* holds no correction row. Each coordinate of `frame/design.md` *Grounding* and `frame/plan.md` *Technical context* stood at `7da40fd87` as the frame states it (`read`): the fallback of `apps/desktop/src/daemon/settle.ts#readCommit` called `records-place.ts#git` under the name `gitAt`, and nothing else in the module called it, so the import goes as `frame/design.md` `## Removes` names it.

**A decision made while writing the code: the read's error message is trimmed.** Node's message for a failed `execFile` is `Command failed: <command>` followed by a line break and the error stream, so where git printed nothing the message ends with a line break. The fallback takes `error.message.trim()`, so the reason ends at the command, as `frame/design.md` *User scenarios & acceptance* gives the reason's form and as `frame/plan.md` *Alternatives considered*, the `chosen` row on a reason's words, quotes Node's message. Where git printed words, the reason holds those words alone, as before.

**The choice taken from the `left to the build` row of `frame/plan.md` *Alternatives considered* ("How a case makes one object's read in the fallback end with no exit code, and how one makes git exit other than 0 with no words").** The new case of `apps/desktop/test/settle-removal.test.ts` that opens "keeps only the directory whose record's read alone ends with no exit code" puts a `git` first on the process's `PATH`, made with `apps/desktop/test/stand-ins.ts#standIn` as `docs/testing.md` *Stand-ins* asks. The stand-in exits 1 at `cat-file --batch`, so the fallback runs; ends itself with `kill -9` at the read of one record's object, so that read has no exit code; exits 3 with no words at the read of another's; and runs the real git for every other call. The case restores `PATH` in its cleanup. The row names no reader, and none breaks on the choice: it is how a case makes its input.

**What runs on the real path, and what a stand-in holds.** Done when 1, the plan: the new case of `apps/desktop/test/daemon-settle.test.ts` that opens "answers the plan where git cannot read one record whole beside one past 16 MiB" starts the daemon on a repository committed with real git, holding a record of more than 17 MiB beside a record whose loose object is cut to half its bytes, and asks its `planSettle`, with no stand-in. Done when 1, the close: the case of `apps/desktop/test/settle-removal.test.ts` that opens "keeps a directory whose record git holds and cannot read whole" now holds a record of more than 17 MiB too, and calls `readSettledAt(repo, "HEAD")` and reads `unsettled`, as `apps/desktop/src/daemon/daemon-release-close.ts` calls it, over real git. Done when 2: the cut object's read in both runs is a failed read of one object that decides its folder alone; the read with no exit code and the exit with no words are held by the stand-in case above, which holds what its stand-in makes and no more.

Each of the three new or changed cases was seen red against `7da40fd87`, the commit before the change. The two cases of the record past 16 MiB failed on `RangeError: stdout maxBuffer length exceeded`, the plan rejected, and in the daemon's case the daemon answered the plan with the error `stdout maxBuffer length exceeded` and the case's wait for `settlePlan` ended at its bound of 30 s. The stand-in case failed on `Error: Command failed: git cat-file blob <object>`, the rejection of the read ended by a signal.

```
agentic red --from 7da40fd87 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/daemon-settle.test.ts -t \"#1605\"'" apps/desktop/src/daemon/settle.ts
agentic red: red (exit 1 with the paths as 7da40fd87 holds them, exit 0 at HEAD bc406b5e3; 0 of 1 paths did not stand at 7da40fd87, and 0 files of HEAD's were taken out; 35.6s)
```

After that run, `a7de13087` made the case of the record past 16 MiB read that the cut object's reason holds git's own words and not Node's message, which names the command (`(?!Command failed)` in its pattern); mutant 3 below shows it red.

The mutation run broke the fallback of `apps/desktop/src/daemon/settle.ts#readCommit` four ways, under the cases of `apps/desktop/test/settle-removal.test.ts` whose titles name #1605. Mutant 1 read each object alone at 16 MiB in place of `BRANCH_OUTPUT_BYTES`, and the case that opens "keeps a directory whose record git holds and cannot read whole" failed with `1-b` kept for `stdout maxBuffer length exceeded`. Mutant 2 dropped the read's error message where git printed nothing, and the case that opens "keeps only the directory whose record's read alone ends with no exit code" failed with both reasons lacking their words. Mutant 3 took the read's error message where git printed words, and the first case failed on the reason that held `Command failed: git -C <the case's repository> cat-file blob <object>`. Mutant 4 gave each object read alone an empty text, and the first case failed with `1-r`'s neighbour `1-s` removed. `<scratch>` is this phase's scratch directory outside the repository.

```
agentic mutate apps/desktop/src/daemon/settle.ts --replace 'maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr)' 'maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr)' --replace 'stderr.toString("utf8").trim() || error.message.trim()' 'stderr.toString("utf8").trim()' --replace 'stderr.toString("utf8").trim() || error.message.trim()' 'error.message.trim()' --replace 'if ("text" in one) texts.set(object, one.text);' 'if ("text" in one) texts.set(object, "");' --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts -t \"#1605\" --bail 1'" --out <scratch>/mutants-settle
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (10.2s)
```

**No seam of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* is touched.** The change splits no module and wires in no moved unit. The import of `records-place.ts#git` leaves `settle.ts`, and `records-place.ts` and its other callers do not change. The one behaviour the change narrows, a reason with no words where git exits other than 0 with no words, was held by no case at `7da40fd87`; the stand-in case now holds what replaced it.

The phase's runs, at `a7de13087`, in `apps/desktop`. The files of `frame/design.md` *Grounding* G7 that read the settle by name, `settle-dialog.test.ts` of the built-app layer among them:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/daemon-settle.test.ts test/settle.test.ts test/settle-dialog.test.ts test/daemon-release-close.test.ts
Test Files  5 passed (5); Tests  62 passed (62); exit 0
```

The two files a case of the phase stands in, again under the slow run:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/daemon-settle.test.ts
Test Files  2 passed (2); Tests  19 passed (19); exit 0
```

The typecheck:

```
pnpm run typecheck
exit 0
```

`agentory/config.json` declares no `Fast checks` key, so no run over the tree was made for it. The desktop suite and the built-app suite beyond these files are the orchestrator's broad run, `node scripts/gate.mjs`, as `frame/plan.md` *Phases* row 1's *Verified by* cell gives them.
