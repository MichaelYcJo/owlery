# Phase 1: 1798136113-a-work-item-merged-in-parts-keeps-its-rounds

## What this phase found

For phase 2, whose daemon rebuilds H1:

- The docstring of `pr-check/lib/merged_rounds.py` states H1 whole. The caller asks each rule only where the head does not hold the commit, so a close or a target the head holds is never read at the shared commit.
- Same means written the same. A close whose commit id the later part writes shorter or longer than the base's record does is refused, and so is a last round whose `target:` is so rewritten.
- The places are compared as two lists: the `location:` paths of the finding, and those of its close. A path moved from one to the other is refused.
- A path at which the shared commits conflict holds nothing, though the record git wrote there can still read whole: where the conflict stands in the record's prose, git's marks leave every block intact.
- Where the branch and the base share more than one newest commit, any one of them gives the same commits after a held last round, since the base holds them all. The check takes the first in the order of their ids.
- Where the last round is held and the later part has no round of its own, each `fixed` finding of that round located in code is owed a `confirms:` line again in the later part's inspection, or a verifying round, as on one branch. That holds too where the later part's commits touch the records alone.
- `apps/desktop/test/pr-check-merged-parts.test.ts` builds the histories S1 to S9 name. A case of the daemon over the same histories can take its builds from there.

Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- The names: `Earlier` in `pr-check/lib/merged_rounds.py`, with `closes` for a held close and `since` for a held last round.
- The statements of R1 and R2 the searches do not print: the docstrings of `channel`, `verdict_problems` and `records` in `pr-check/skills/code-review/scripts/chain_check.py` spoke of a `fixed` commit alone, and now name the close the base holds.

`scripts/suite-reads.mjs` and `apps/desktop/test/pr-check-folder.test.ts`, which the frame does not name, each gain the new file in a list they keep: a case that runs the check has to stand in the first, and the second lists what `chain_check.py` loads.

The run on the real path, in two clones with pull request #1818's head fetched from GitHub, `<with>` holding the first part's commits and `<without>` not. At `ade081469`, the first parent of the merge that joined them, the check of `c81c330f1` refused the eight closes of rounds 1 and 2 in both. This branch's check at `568a1992b` refused none of them in either, and exited 1 for round 3's open finding, the gate, and the inspection with its two `confirms:` lines on round 2. At that commit's parent, before round 3, it said that a verifying round is owed, with 9 files and 188 lines. The command:

```
GITHUB_HEAD_REF=perf/1794-a-later-inspection-goes-on-from-the-inspectors-last-session GITHUB_EVENT_PATH=<a payload of a ready pull request> python3 <root>/pr-check/skills/code-review/scripts/chain_check.py --root <with or without> --baseline 9ba280f65
```

Each rule of the reading and each call that wires it in was seen red. The mutants of `pr-check/lib/merged_rounds.py` break, in order: the conflict, the record that does not read, the finding's number, the commit, the finding's places, the close's places, the shared commit in place of the base's tip, the target named, and the last round held at all. The first survived, because the case's conflict stood inside a block. The case now has it in the record's prose, and the second block shows it red. `<cases>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/pr-check-merged-parts.test.ts --bail 1`:

```
agentic mutate pr-check/lib/merged_rounds.py --replace 'if shared.state is None or path in shared.conflicts:' 'if shared.state is None:' --replace 'return None if errors else record' 'return record' --replace '(held.number, held.verdict, held.located, held.paths)' '(finding.number, held.verdict, held.located, held.paths)' --replace '(held.number, held.verdict, held.located, held.paths)' '(held.number, finding.verdict, held.located, held.paths)' --replace '(held.number, held.verdict, held.located, held.paths)' '(held.number, held.verdict, finding.located, held.paths)' --replace '(held.number, held.verdict, held.located, held.paths)' '(held.number, held.verdict, held.located, finding.paths)' --replace 'f"{shared.state}:{path}"' 'f"{self.base}:{path}"' --replace 'if record is None or record.target != target:' 'if record is None:' --replace 'if record is None or record.target != target:' 'if record is not None:' --tests "<cases>"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (207.5s)
```

```
agentic mutate pr-check/lib/merged_rounds.py --replace 'if shared.state is None or path in shared.conflicts:' 'if shared.state is None:' --tests "<cases>"
red: the cases failed against the mutation (exit 1) (177.4s)
```

The seams in `chain_check.py#records`, in order: the ask only where the head lacks the commit, a held close, a held fix of the records alone, a held last round, the count's start, and the start of the walk for merges after a small change:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --replace 'and not is_ancestor(root, f.verdict[1], "HEAD")
            and earlier' 'and earlier' --replace 'and earlier.closes(path, f)' 'and False' --replace 'closed_on_base(last.path, f) or records_only' 'records_only' --replace 'since = earlier.since(last.path, since) or since' 'pass' --replace 'small.read(git, root, home, item, since, base)' 'small.read(git, root, home, item, last.target, base)' --replace 'follows(root, since, base, item, merges_only=True)' 'follows(root, last.target, base, item, merges_only=True)' --tests "<cases>"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (233.9s)
```

The suite ran over each file `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths but `scripts/suite-reads.mjs`, whose listing is the whole suite, and over the case files that name that module. The rest is the broad gate's.
