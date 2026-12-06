# Phase 1: 1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app

## What this phase found

**The frame holds for this phase.** H1 and H2 of `frame/design.md` were read against the tree at `0c92c7c1`: `pr-check/lib/config.py#accepted_inspectors` and `apps/desktop/src/daemon/accepted-inspectors.ts` give the pattern H1 follows, and `chain_check.py#outcome` and `#summary` are where H2 lands. Nothing in the tree contradicted either.

**The check's reader of the prefix shares one parse with the reader of the accepted inspectors.** This choice comes from the `left to the build` row of `frame/plan.md` *Alternatives considered* that opens "How the check's reader of the prefix is cut". `pr-check/lib/config.py#as_the_daemon_parses` holds the parse that `accepted_inspectors` held inline: `NaN`, `Infinity` and `-Infinity` do not parse, and a long integer parses as a number. Both readers call it, so the two keys cannot drift apart in how they read `JSON.parse`'s grammar. This is judged against `docs/iadd.md` *The inspection and its check*, which says the check and the daemon read `config.json` alike. The daemon's reader, `apps/desktop/src/daemon/hotfix-prefix.ts`, takes `jsonType` and `topKeyCount` from `accepted-inspectors.ts`, now exported. Only the `export` keyword and one docstring changed there.

**The check reads the pull request's branch once (`cc8c8954`).** The phase's set ran at `37b0cc8c`, and one case of `apps/desktop/test/pr-check.test.ts` failed: "starts no git command twice in one run". The hotfix reading had added a second call of `routing.current_branch`, which `chain_check.py#git`'s cache does not cover. `judge` now reads the branch once through `pull_request_branch` and hands it to both `declared_for_this_branch` and `hotfix_branch`. This is judged against that case's rule, which `chain_check.py#git` states: a read the run made before is given its first answer. The 17 files that read `chain_check.py` then passed at `cc8c8954`.

**H2 is built as stated, and one result of it reads oddly.** On a hotfix branch, a ready pull request concludes `neutral` wherever `judged_outcome` would give exit 1. That holds even where the head holds a cleared inspection and something else is refused, for example a body that lacks a screenshot's link. The title then says "no cleared inspection at the head commit", although the head holds one. H2 and the plan's row "On a hotfix branch, the check concludes `neutral` wherever it would otherwise fail" choose this on purpose: which refusal an inspection would answer is a judgment no title can carry. The summary still lists every refusal. This record names the case so the rounds can weigh the wording of the title. It is a matter for the fold, not a departure.

**The source of the prefix is named in two forms.** The summary's first sentence names the prefix and says where it came from. Where `Hotfix prefix` is written at the base, it reads "which `Hotfix prefix` of `agentory/config.json` names at `<baseline>`". Where the key is absent, or the base holds no `config.json`, it reads "the prefix where `agentory/config.json` at `<baseline>` names no `Hotfix prefix`". So the person can tell the default from a chosen prefix. `main` also prints the sentence as a notice in the job's log. A value that does not read is printed as a notice that names the file, the key and the baseline. These sentences are left to the build by the plan's wording row, and were judged against `docs/design.md` *The voice of the window's words*, which this text follows though it is not the window's.

**Cases seen red before the code.**
- `apps/desktop/test/hotfix-prefix.test.ts` failed on the import of the missing `hotfix-prefix.ts`.
- Four of the five cases of `apps/desktop/test/pr-check-hotfix.test.ts` failed before `chain_check.py` changed.
- The fifth case, which says a cleared hotfix branch passes as on any branch, passed on the old code, since it states behaviour that holds. Its rule is held by mutation instead, as the next paragraph says.

**Mutation (`agentic mutate`).** `git hash-object` gave each file the same hash before and after its run:
- `hotfix-prefix.ts`: 8 mutants, 8 red, at `a71067ee…`.
- `config.py`: 6 mutants, 6 red, at `77799c4d…`.
- `chain_check.py`, at `2cdc740f…`: 8 mutants, 6 red. Two survived:
  - dropping `judged.strict` from the hotfix outcome;
  - dropping the `parsed is not None` guard of `written`.

  `37b0cc8c` added a case for a hotfix draft that declares no work item, and one for a base with no `config.json`. It also simplified the guard to `text is not None and any(...)`. A second run at `e7a9d112…`: 3 mutants, 3 red.
- `cc8c8954` changes how often the branch is read, not what is read. The failing case above holds it, so no mutation run was made for it.

**The phase's set.** `node apps/desktop/scripts/tests-reading.mjs` was run over the 11 paths the phase changed. It printed 188 files: 34 `app`, 27 `logic`, 61 `process` and 66 `pty`. The list is wide because `apps/desktop/src/daemon/accepted-inspectors.ts` and `scripts/suite-reads.mjs` are read by many files. All 188 ran through `node scripts/test-in-electron.mjs` at `37b0cc8c`:
- 184 files passed, 3 were skipped, and 1 failed (`pr-check.test.ts`, above).
- Cases: 2853 passed and 1 failed.

At `cc8c8954`, the 17 files that `tests-reading.mjs` prints for `chain_check.py` passed: 392 cases. `pnpm run typecheck` passed at `c91edc46`. Only Python changed after that.

The set held the 34 built-app files, so the built app ran for this phase although its *Verified by* cell names no `test:app`.
