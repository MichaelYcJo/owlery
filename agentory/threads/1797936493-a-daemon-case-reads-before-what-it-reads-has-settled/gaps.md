# Closing memo: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite of the desktop app, the repository-wide lint and the typecheck in one run. The phase ran 11 test files; `node scripts/tests-reading.mjs apps/desktop/src/daemon/release-merge.ts` names 221 test files, those that run the built app among them, and each file whose world `apps/desktop/test/worlds.ts` builds takes the new limit, but `apps/desktop/test/daemon-merge-leaves.test.ts`, which names its own. | the broad run: each test file of the suite, at the first run of the gate |
| The cases of `apps/desktop/test/release-merge.test.ts` and the hooks that build a world on GitHub's runner, where #1755 was seen. | the pull request checks, `.github/workflows/check.yml`: the jobs named `unit` |

## Not done

- **The daemon's other calls that make several reads at once and throw before the others settle.** `trail/phases/phase-1.md` lists them; `frame/design.md` *Scope* leaves them to an issue, which is #1829.
- **The count of hosted `unit` jobs in a row that #1755 asks for.** It starts from the merge, and `docs/roadmap.md` *Releases and the tracker* has the orchestrator keep it on the issue.
