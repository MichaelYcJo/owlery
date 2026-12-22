# Inspection: 1797897092-the-records-and-the-bundle-name-the-method-aicd

`<scratch>` is the inspector's scratch directory, and `<role-run>` is where the orchestrator kept its run of `role:run:crafter`. `<agenticseal>` is a clone of AgenticSeal.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of S1 and S2 are red against `agentory/README.md` as the base holds it | `trail/phases/phase-1.md:19` | `node <scratch>/test_tmp_red.cjs <root> 7edcd2443 c68d29521 HEAD`, a probe that takes the expected strings from the test files at HEAD and evaluates the cases' expectations on the text of each commit. The cases themselves were not run at the base, since no clone was made and the gate worked in the worktree | holds: both expectations fail at `7edcd2443` and at `c68d29521`, and pass at HEAD |
| The case of S5 is red against the core as the base holds it | `trail/phases/phase-1.md:26` | the same probe | holds: the expectation fails at both commits and passes at HEAD |
| `agentic mode` finds the root at `agentory/` and exits 0 (S6) | `trail/phases/phase-1.md:33` | `agentic mode` of AgenticSeal 0.67.0 in the worktree | holds: `folder: shared agentory/`, `They agree.`, exit 0 |
| `role:run:crafter` passed with two record commits under `AICD-Built-By` that name two sessions (S3) | `gaps.md:7` | `grep -n '^commit\|Built-By' <role-run>/kept/log.txt`, `grep -n 'Tests\|exit' <role-run>/out.log`, and `git diff --quiet 647f38267 HEAD -- apps scripts`. The script was not run again, since it starts agents | holds: two `AICD-Built-By` lines with two different ids, 1 passed and 5 skipped, exit 0, and nothing under `apps` or `scripts` changed since that commit |
| A plugin before 0.63.0 reads the earlier line alone, and from 0.63.0 `MARKERS` holds both | `agentory/README.md:56` | `git -C <agenticseal> grep -n -E '^MARKERS? =\|# What .* keeps' <tag> -- lib/optin.py` at v0.61.1, v0.62.0, v0.63.0 and v0.67.0 | holds: the IADD line alone at the first two, both lines at the last two |
| An Owlery app before 0.10.2 finds no root here | `changelog.md:5` | `git grep -n 'What AICD keeps' <tag> -- apps/desktop/src pr-check` at v0.10.1 and v0.10.2 | holds: nothing at v0.10.1, both readers at v0.10.2 |
| The rows of `## Removes` left nothing standing | `frame/design.md` *Removes* | `git grep -n -i -E "one spelling\|list of the spellings\|IADD line" -- . ':!agentory/threads' ':!docs/experiments'` and `git grep -n -E 'optin\.py#MARKER' -- . ':!agentory/threads'`, a sample by wording | holds: no sentence still pins this root to the IADD line, gives a form one spelling as a rule for every form, or cites `lib/optin.py#MARKER` |
| Finding 1 of round 1 is closed by `0a8dc264f`, which touched records alone | `trail/rounds/round-1.md:29` | `git show --stat 0a8dc264f`, and the phase record read against the crafter's and the fix pass's kept outputs | holds: the record gives the result and exit code of `agentic mode`, of the typecheck and of the two test runs, and the figures match the outputs. The finding asked for no change outside the records |
| `apps/desktop/test/gate-line-view.test.ts` failed in the broad run's first pass and passed when run again | `trail/gate.md:3` | the kept output of the gate, and `git diff --stat c68d29521...HEAD` | the change does not reach it: the case read "The check lint is running." where it expected the failure's sentence, and the diff changes neither the test, nor a source of the app. The built app carries the changed core as text, and the case starts no role session |
| After `56830cb01`, only the closing records and *Rule changes* of `frame/design.md` changed, and the section keeps its words | the message of `9d1be76d4` | `git log --ignore-submodules=none --no-merges --name-only 56830cb01..9d1be76d4 ^c68d29521` and `git diff 56830cb01..9d1be76d4 -- agentory/threads/` | holds: no path outside the work item's directory, no round record and no sentence of `changelog.md` changed. The section is the block `- nothing` with its `why:`, which says what the sentence before it said, and `docs/aicd.md:55` says the same of the marker |
| This repository's own pull request check reads *Rule changes* | the message of `9d1be76d4` | `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline c68d29521` at `9d1be76d4` | holds: the check names the lapsed inspection alone |
| The broad gate's run covers the commit audited | `trail/gate.md:10` | `git log --ignore-submodules=none --no-merges --name-only 56830cb01..9d1be76d4 ^c68d29521` | holds: the run is at `56830cb01`, and only paths of the work item's directory follow it |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1522, *Done when* 1: once every session runs AgenticSeal 0.63.0 or later, `agentory/README.md` opens with the AICD line and the case holds it to that line | `agentory/README.md:1`, `apps/desktop/test/records-place-workflow-text.test.ts:29`. The issue's comment of 2026-12-21 states that the condition holds | holds |
| #1522, *Done when* 2: the text of *The first line of this file is the marker* states the line it opens with | `agentory/README.md:56` | holds |
| #1522's comment: the work also takes #1632 | `apps/desktop/test/role-session.test.ts` | holds |
| #1522's comment: AgenticSeal's `62cfc36e` and `d6d098fb` are weighed for the role bundle, so its taken texts name the method as 0.67.0 does | the two commits' changes to the texts the bundle takes, against `apps/desktop/role-bundle/` at HEAD | holds: the core takes the rule on spellings, fitted to a trailer renamed twice, and the other texts already said AICD. `IADD` and `iadd` stand there only where a text says what a reader still takes or names an earlier form |
| #1632, *Done when*: the case reads the trailer through `BUILT_BY_TRAILER`, and a run of `role:run:crafter` passes that line | `apps/desktop/test/role-session.test.ts:456`, and the kept run at `647f38267` | holds |

## Notes

No note.

```aicd
target: 56830cb01 against c68d29521
confirms: round-1#1
Verdict: cleared
```

```aicd
target: 9d1be76d4 against c68d29521
confirms: round-1#1
Verdict: cleared
```
