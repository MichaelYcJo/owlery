# Inspection: 1798580923-the-wait-on-checks-knows-every-check

`<scratch>` is the inspector's scratch directory. The breaks and the probe ran on the audited commit's `scripts/checks-wait.mjs`, outside the worktree.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Breaks of `scripts/checks-wait.mjs` are red: the hold on a run not ended or waiting for an approval, the count of the runs against the list, the head with no address | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/phases/phase-1.md`, *Mutants* | `agentic mutate scripts/checks-wait.mjs --replace <the pairs> --tests "node scripts/test-in-electron.mjs test/checks-wait.test.ts --bail 1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-3` | holds: each red, at the case that names the broken unit |
| Breaks of the same file are red: the hold on a name that is not listed, a skipped named check that passes, an older run that goes on and is dropped | `trail/rounds/round-2.md`, probe 2 | the same call: 6 mutants, 6 red, 0 survived | holds: each red, at the case that names the broken unit |
| The wait never answers "every check passed" where a named check is missing, was replaced by a newer run, was cancelled, was skipped or belongs to another commit | `frame/design.md`, H1 | a probe of 30 answers of the stand-in `gh`, each through the command itself | holds: 0 only where every named check passed and nothing runs. A missing name, a workflow that never started, a newer queued run and an approval end at 3, a cancelled check, a cancelled newer run and a skipped name at 1, another head at 4, an answer that does not read at 2. The two pull requests on one commit pass as `gaps.md` *Not done* says |
| The command ends at 0 on merged pull requests, and at 3 naming `check` on #1505 | `trail/rounds/round-2.md`, probe 1 and `round-1#1` | `node scripts/checks-wait.mjs <number> <head> --until 2026-12-29T00:00:00Z --check check --check inspection --repo MichaelYcJo/owlery` on #2182, #2181, #2177, #2164 and #1505 | holds: 0 on the first four, 3 on #1505 with `GitHub did not list on the commit: check` |
| GitHub makes a job that needs another only once that one has ended | `frame/grounding.md`, F1 | `gh api repos/MichaelYcJo/owlery/actions/runs/<id>/jobs` over the six newest runs of `check` | holds: in each, `check` and the other dependent jobs were created in the second `changes` ended or the next one |
| The first broad gate found a built-app failure of the work's own in two work items | `frame/grounding.md`, F12 | `git grep -nE "settings-budgets\|heavy-decision-view" <settle>^ -- agentory/threads/*/trail/gate.md` over the settles since 0.17.0 | holds: both gate records name the file as failed, in the gate and in its second run |
| Nothing of the row of *Removes* stands: a phase or a fix pass owes no run of every built-app file | `frame/design.md`, *Removes* | `git grep -nE "in one batch\|한 번에 돌\|end of (a\|the\|its) (phase\|pass)\|(phase\|pass)'s end\|runs at its end" -- . ':!agentory/threads' ':!apps/desktop/test' ':!apps/desktop/src'`, a sample | holds: what is left is the history in `docs/roadmap.md`, the count in `docs/testing.md`, and the product's rule on heavy commands in `docs/architecture.md`, which *Cases left out* leaves. The sentence that #2183's side still held, that a run of them all is owed where a path of the entry changed, is gone from both editions |
| The resolution of the merge holds every sentence of both sides and none twice | `trail/rounds/round-4.md`, probe 1 | a script that cuts `docs/testing.md`, `docs/testing.ko.md` and `apps/desktop/scripts/tests-reading.mjs` into sentences at 2be3e5100, c9172da08, b6afd097b and ea92262e8, and compares the merged file with the base's sentences and what each side added and removed | holds: nothing missing and nothing extra in any of the three |
| The listing names what the rule on the built-app files says of it, on the merged code | `trail/rounds/round-4.md`, probe 2 | `node apps/desktop/scripts/tests-reading.mjs <path>`, the files whose first line is `// layer: app` counted | holds: `apps/desktop/src/renderer/view/line.ts` gives all 100 files of the layer, the helper `apps/desktop/test/menus-app.ts` 5 of 8, and `apps/desktop/src/renderer/themes.css` none |
| `apps/desktop/test/worktree-stands.test.ts` failed in the gate's first run at ea92262e8 and passed in its second | `trail/gate.md` | `node apps/desktop/scripts/tests-reading.mjs` over the work's changed paths, and the kept record of the failure | the diff reaches neither the file nor what it exercises: the listing does not name it. The case read 6048 ms against a limit of 6000 on its elapsed time |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2025: it is read from past work items how often the run at a phase's end found a failure that the first broad gate would have found later | `docs/testing.md:181`; `frame/grounding.md` F9 to F13 | holds: about ten of about 157 work items, against two failures the gate met in 113 with no such run |
| #2025: the rule is kept, narrowed or dropped on that count, and `docs/testing.md` says why | `docs/testing.md:179`, `docs/testing.md:181`, `docs/testing.md:183` and the same lines of `docs/testing.ko.md`; `CLAUDE.md`, "A heavy check runs where its input changed" | holds: narrowed, with the count and its date. The two editions and `CLAUDE.md` say one thing, on the merged tree too |
| #2128: it is known, from a run on GitHub, whether a job that waits on another stands in the list from the start | `scripts/checks-wait.mjs`, the header; `frame/grounding.md` F1 | holds: it does not |
| #2128: where it does not, the wait passes only once the list holds `check` and `inspection`, or the names a repository gives it | `scripts/checks-wait.mjs`, `decide` and `parse`; `CLAUDE.md`, "A run on the real path has a bound" | holds: each `--check` has to be listed and passed, and the command refuses without one |
| #2128: a case holds a list that is complete and green but for a check that is still to come | `apps/desktop/test/checks-wait.test.ts`, "a check the wait is told to wait for" and "a wait whose list is green while a workflow run is still to end" | holds |
| #2128, the daemon's own word on the checks, left to a later pull request | `changelog.md` and the documents of the diff | holds: neither claims anything of it |

## Notes

No note.

```aicd
target: c9172da0888e9bce4db621a7d2b7879d6f423d57 against 2be3e510097694919998ef542ad2549b9350a649
Verdict: cleared
```

```aicd
target: ea92262e804846270f103436881bcd957ce831fc against b6afd097b238af3d070658fae7bae348f9d98d2a
Verdict: cleared
```
