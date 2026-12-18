# Fix pass 1: 1797602918-a-push-for-a-branch-held-under-another-name

This pass repairs the claim the inspection at `37e4b225f` withheld its verdict on, the newest block of `inspection.md`: that `apps/desktop/test/hand-push.test.ts` passes, with its case that opens "pushes nothing and leaves the upstream where gh cannot list" (S3, S7) among it. It corrects the sentence of `trail/phases/phase-1.md` *The phase's runs* that the file passed, which was false of its own commit in one run of two, by this record alone and not by an edit of `phase-1.md`. The pass changes no file under `apps/desktop/src`, so it brings no change of `changelog.md` along. `<root>` below is the repository's top, and `<scratch>` is this pass's scratch directory.

## What this pass found

**The inspector's reading holds.** The case aborted the push once `held.gh.calls().length === 2` (`hand-push.test.ts:255-256` at `37e4b225f`). The stand-in for `gh` (`apps/desktop/test/chain-run.ts#writeGhStandIn`) writes the call's count at line 280, while its trap of line 279, `trap ended=1 TERM`, still only notes a signal. It removes that trap at line 282 and exits 143 at line 283 where a signal came in between. A signal sent after the count and before line 282 therefore ends the call with exit code 143, and the push answers `gh pr list exited with code 143`. The case acted before the state it tests: a held call that a signal ends by the signal's own action. Read at `37e4b225f`, and shown by the run below.

**What produces the failure, shown red.** A probe that slows that window opens it in every run: an `rmdir` placed first on `PATH` that removes the folder and then sleeps 0.5 s, so the stand-in holds the call between its count and its `trap - TERM` for half a second. The case as `279b92463` holds it failed under that probe on the inspector's line, with the inspector's message (executed). The run used the scratch index of contract rule 22 with the test file restored at `279b92463`, and `git status --porcelain` printed nothing before and after:

```
PATH="<scratch>/slow-rmdir:$PATH" node scripts/test-in-electron.mjs test/hand-push.test.ts -t "pushes nothing and leaves the upstream where gh cannot list"
Received: "Nothing was pushed: ... and it could not list them: gh pr list exited with code 143."
 ❯ test/hand-push.test.ts:257:27
 Tests  1 failed | 11 skipped (12)
```

**The repair: the stand-in notes that a held call waits, and the case waits for that note.** No file the stand-in wrote marked the state the case tests. `held-<n>`, which `GhStandIn#heldBy` reads, is written before the count, and so inside the window. So the stand-in changed where the case could see that state no other way. A held call now writes `waits-<n>` before its wait for the release, after `trap - TERM` and the check of a noted end, so a signal that reaches the call from then on ends it by the signal's own action. `GhStandIn#waits(call)` reads that file for the call of that number, counted as `calls` lists them. The case aborts only once the push's list is counted and waits (`2a23d893b`). The case also takes the list's number from the calls counted before the second push, not the number 2. The first push's bound may end the first call before its count, and that call is then counted nowhere: a case that waits for a second call would wait to its bound. The comment of `GhAnswer`'s `held` names the new note (`ba572625f`). Grounds: `skills/implement/fix-pass.md` *Read the round records first* (the finding is a claim, judged at its coordinate), and the spawn prompt's order to make the case wait for its state, and not to add a wait or a retry.

**Every other caller of the stand-in keeps its behaviour.** The change adds one file to the stand-in's folder for a held call, after every note the stand-in wrote before, and one member to `GhStandIn`. No other part of the script moved. `heldBy` still reads `held-<n>`, written where it was, so the cases of `apps/desktop/test/gh-stand-in.test.ts` that read `heldBy` of a call ended between its count and its wait read what they read before. `GhStandIn` has no implementation other than `ghStandInAt` (`git grep -n "heldBy:" apps/desktop/test`, read). Each test file that imports `chain-run.ts`, directly or through a helper, passed (the runs below).

**Mutation claims for the repair** (executed). `<T>` stands for `node scripts/test-in-electron.mjs test/hand-push.test.ts -t 'pushes nothing and leaves the upstream where gh cannot list'`, run in `apps/desktop`.

The stand-in's note broken two ways under the probe's slowed `rmdir`: the note taken out, and the note written at the count, inside the window:

```
PATH="<scratch>/slow-rmdir:$PATH" agentic mutate apps/desktop/test/chain-run.ts --replace 'then : > "$d/waits-$n"; while' 'then while' --replace "'echo \"\$n\" > \"\$d/count\"'," "'echo \"\$n\" > \"\$d/count\"; : > \"\$d/waits-\$n\"'," --tests "<T>" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-stand-in
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (44.4s)
```

The first failed at `hand-push.test.ts:258`, the case's wait, with "timed out after 30000 ms waiting for the push's list of the branch the upstream names, held and waiting for its release". The second failed at `hand-push.test.ts:260` with `gh pr list exited with code 143.`, the inspector's failure. So the case's wait for the note is what keeps the signal out of the window.

The signal's words lost where the push's refusal takes them, `hand-push.ts#nameOf`, and where they are made, `github.ts#whyFailed`:

```
agentic mutate apps/desktop/src/daemon/hand-push.ts --replace 'and it could not list them: ${error.message}.`' 'and it could not list them.`' --tests "<T>" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-hand-push
red: the cases failed against the mutation (exit 1) (6.2s)
agentic mutate apps/desktop/src/daemon/github.ts --replace '  if (ended.signal !== null) return `the signal ${ended.signal} ended ${name}`;
' '' --tests "<T>" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-github
red: the cases failed against the mutation (exit 1) (7.7s)
```

The mutant of `hand-push.ts` drops every reason the refusal gives, and the case failed on its first step, at `hand-push.test.ts:237`, the refusal where no `gh` stands. The mutant of `github.ts` drops the signal's words alone, and the case failed at `hand-push.test.ts:260` with `gh pr list exited with code null.` in place of `the signal SIGTERM ended gh pr list.` No mutant survived.

**The runs of this pass**, in `apps/desktop` at `2a23d893b` unless named (executed):

- `PATH="<scratch>/slow-rmdir:$PATH" node scripts/test-in-electron.mjs test/hand-push.test.ts`: 12 of 12 passed, with the window the probe opens in every run.
- `node scripts/test-in-electron.mjs test/hand-push.test.ts`, 20 runs in four loops of five that ran at once, beside the slowed runs below and the whole runs and inspections of other worktrees: each run passed 12 of 12. The machine's 1-minute load read 14.68 on 10 cores during the runs.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/hand-push.test.ts`, 10 runs in two loops of five beside the runs above: each run passed 12 of 12, the file taking from 19.8 s to 33.1 s where the 20 runs above took from 8.8 s to 23.8 s.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over each test file that imports `chain-run.ts`, directly or through a helper of `apps/desktop/test`, at `ba572625f`: 64 files, 657 cases, all passed. The list was made from the `import ... from "./<file>"` lines of every file of `apps/desktop/test`, closed over the helpers that import `chain-run.ts`: the 63 test files that import it directly, and `daemon-merge-pull-request-pane.test.ts`, which imports it through a helper.
- `pnpm run typecheck`: exit 0.

`agentory/config.json` holds no `Fast checks` key, so no run over the tree was owed. The broad gate is the orchestrator's (contract rule 2), and this pass ran none of it.
