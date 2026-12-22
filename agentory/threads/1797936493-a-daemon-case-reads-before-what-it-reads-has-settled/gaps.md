# Closing memo: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite of the desktop app, the repository-wide lint and the typecheck in one run. The phase ran 11 test files; `node scripts/tests-reading.mjs apps/desktop/src/daemon/release-merge.ts` names 221 test files, those that run the built app among them, and each file whose world `apps/desktop/test/worlds.ts` builds takes the new limit, but `apps/desktop/test/daemon-merge-leaves.test.ts`, which names its own. | ran `node scripts/gate.mjs` at `05f288fe9`: every test file and the typecheck passed, as `trail/gate.md` holds |

## Not done

- **The daemon's other calls that make several reads at once and throw before the others settle.** `trail/phases/phase-1.md` lists them; `frame/design.md` *Scope* leaves them to an issue, which is #1829.
- **The run on GitHub's runner, where #1755 was seen.** The jobs named `unit` run on a pull request into `main` and are skipped on one into `release/next`, so the release's own pull request is the first that runs `apps/desktop/test/release-merge.test.ts` and the hooks that build a world there. #1755 asks for a count of such jobs in a row, which starts from the merge, and `docs/roadmap.md` *Releases and the tracker* has the orchestrator keep it on the issue.
