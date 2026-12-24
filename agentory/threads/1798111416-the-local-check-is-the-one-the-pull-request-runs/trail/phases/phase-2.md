# Phase 2: 1798111416-the-local-check-is-the-one-the-pull-request-runs

## What this phase found

For the orchestrator and the round, a limit of H3 as the frame states it: the gate's base is the nearest of `origin/main` and each `origin/release/*`, and `scripts/gate-course.mjs#nearestBase` gives `origin/main` where two leave the same count of commits. That is so for a branch cut from `release/next` at what a release then merged into `main`. This branch is one at 17a6dd0b5: `git rev-list --count` gives 5 against `origin/main` and 5 against `origin/release/next`. The gate then judges against `origin/main`, whose workflow pins the released version, so it runs that version's check and not the one at `release/next`. The gate prints which base and copy it took, and a merge of `release/next` with a new commit ends the tie. The build keeps the frame's base, because the course and the notice read it too. The run `CLAUDE.md` asks for names the base itself, so it takes the job's copy.

Gaps of the frame filled, for the framer and the round:

- `docs/testing.md` and `docs/testing.ko.md` *The runs of a work item* said that a work item of documents alone runs "the documents' leg alone". The table of R1 did not name the sentence. It now names the check of the records too, and `## Rule changes` of `frame/design.md` holds an item for each edition.
- Any error the call of the check ends with, and not a `CouldNotRun` alone, is the gate's one line, because the command ends with 2 at such an error and H3 has exit 2 change no exit code of the gate.

Choices from the `left to the build` rows of `frame/plan.md`:

- The gate's own lines are "The records were not checked: <why>" and, after a refusal, that no typecheck and no test file runs. Where no base stands or can be read, one line speaks for the notice and the check together.

The run on the real path, in a clone with GitHub as `origin`, on the branch name of #1966 at `f7d6de13b66694b2c154a21110fd7b02b54e10a9`, with `scripts/` of 17a6dd0b5 laid over it and committed, `origin/release/next` set to that pull request's base and `origin/main` to `v0.19.4`: `node scripts/gate.mjs` printed that `## Rule changes` does not parse, ran no typecheck and no test file, and exited 1. It also refused that commit for a verifying round, which the laid-over code owes. `git status --short --ignored` printed nothing after it.

Each new line of `scripts/gate.mjs` was broken: the comparison with a refusal, `--inspecting`, the exit code, the answer of a check that could not run, the joining of an error's lines, the call of the notice and the call of the check. The case "stops with 1 where the check refuses" noticed the first three:

```
agentic mutate scripts/gate.mjs --timeout 1500 --replace '{ inspecting: true }, say)) === 1;' '{ inspecting: true }, say)) === 9;' --replace '{ inspecting: true }' '{ inspecting: false }' --replace 'fails with 1.");
        return 1;' 'fails with 1.");
        return 0;' --replace 'not checked: ${said(error)}`);
    return false;' 'not checked: ${said(error)}`);
    return true;' --replace '.split(/\s*\n\s*/u).join(" ")' '' --replace '      notice(ref);' '' --replace 'await recordsRefused(ref)' 'false' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs --bail 1 test/repository-gate.test.ts"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (981.2s)
```

The case "goes on to its course" was seen red alone, against a pass read as a refusal and a check that could not run read as one:

```
agentic mutate scripts/gate.mjs --timeout 1500 --replace '{ inspecting: true }, say)) === 1;' '{ inspecting: true }, say)) === 0;' --replace 'not checked: ${said(error)}`);
    return false;' 'not checked: ${said(error)}`);
    return true;' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/repository-gate.test.ts -t 'goes on to its course'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (880.2s)
```

The account of the search, for what the gate runs before its course and for the line it prints where no base can be read:

```
git grep -n -i "documents' leg\|문서 검사" -- . ':!agentory/threads'
git grep -n -i "broad gate runs\|broad gate prints" -- . ':!agentory/threads'
git grep -n "could not take a base" -- . ':!agentory/threads'
git grep -n -i "preflight\|사전 검사" -- docs CLAUDE.md scripts
```

- `.github/workflows/check.yml`, `apps/desktop/test/check-workflow.test.ts`, `apps/desktop/test/fixtures/rerun-unstarted/github.json` and the rows of *`check` on GitHub* in both editions of `docs/testing.md`: they speak of the job `changes`, which runs `--decide` and no check of the records.
- `scripts/documents-check.mjs`, `apps/desktop/test/documents-check.test.ts`, `apps/desktop/test/gate-reruns.test.ts`, `apps/desktop/test/chain-gate.test.ts` and the other lines of `apps/desktop/test/repository-gate.test.ts`: they speak of the leg itself, which did not change.
- `docs/architecture.md`, `docs/aicd.md`, `docs/roadmap.md`, `README.md`, `CLAUDE.md` *Review*, `apps/desktop/role-bundle/`, `apps/desktop/src/`, `apps/desktop/scripts/tests-reading.mjs`, `pr-check/README.md`, the first rule of *The runs of a work item* and the other test files: they speak of the gate's suite, of its notice, of the turn it takes on the machine or of a gate's place in a chain, or of a released version, and none lists what the gate runs before its course.
- `docs/testing.md`, `docs/testing.ko.md` and `CLAUDE.md` on the preflight: this phase wrote those sentences.
