# Phase 2: 1798111412-a-shared-history-is-read-as-the-branchs-own

## What this phase found

**What phase 3 needs.**

- `apps/desktop/src/daemon/inspection-records.ts` holds the word after `against` in a verdict's target line: `baseWord` writes it, and `readBaseWord` gives the name and the id H1 states, or a null id where the word holds none.
- `apps/desktop/src/daemon/commit-reads.ts#heldCommit` gives the commit that id names where the base now is or holds it, and null otherwise. The two together are S12's and S13's reading in the daemon. Their one caller now is S8's.
- **The check reads no recorded base yet.** Its `VERDICT_BLOCK` in `pr-check/lib/fields.py` takes the new word as it stands, and nothing in the check reads the group `base`. A reader of H1 in Python would have had no caller in this phase, so S12's and S13's reading in the check is phase 3's, with H2's module. `skills/core/SKILL.md` *The rule a mechanism is kept against* is what this was judged against.

**For the changelog fragment.** An inspection's verdict in `inspection.md`, and its copy in a pull request's body, now name the commit of the base the inspection was read against, beside the base's name. The app's inspection sheet still shows the name alone. In a pane, a verdict given after the base gained a commit is recorded with the commit its prompt named, where the verdict's line would otherwise say it was read against a base it never saw.

**Statements of the frame this phase read one way.**

- H1 has the base "given by a commit" take the word as today. The build tells that from the name: hexadecimal of 4 characters or more that opens the id of the commit it names. A name of 4 to 6 characters is written alone too, and H1's reader then finds no recorded base in it, as in a verdict from before the change.
- *Scope* item 3 has the prompt read its diff against the commit the line names. Where the target line does not take the base branch's name, as with a `+` in it, the word is the commit the work starts from, and the prompt still reads the branch against the branch's own name. Reading it from that older commit would name each later merge of the base as the branch's work.
- S8 refuses a line that names another inspected commit, another base or a commit the base does not hold. It refuses two more lines: one with the base's commit cut short, and one with the base's name alone. So an inspector's answer to a prompt that an earlier build of the app wrote is refused after the update, and `owed` writes the prompt anew.

**What S8's reading changed beside it.** `inspect` of the chain command built the whole inspection's prompt again to learn its target line. It now reads the line alone (`apps/desktop/src/daemon/stage-records.ts#answeredTarget`).

**The run of S6 that is the orchestrator's.** Its row stands in `gaps.md`, with the bound of 30 minutes the plan gives. `<root>` is this worktree, `<clone>` and `<run>` two new folders of a scratch directory, and `<uuid>` a new UUID. `<target>`, `<prompt>` and `<rules>` are what the second `owed` prints under those names, the last two as paths. The commands, one after another:

```
git clone --no-local <root> <clone>
cd <clone> && pnpm install --frozen-lockfile
node apps/desktop/build.mjs
git checkout -b probe-base
# in agentory/config.json, "Broad gate": "node scripts/gate.mjs" becomes "Broad gate": "true"
git commit -am "chore: a gate that passes, for the probe"
git checkout -b probe/inspection
printf '\nA line of the probe.\n' >> README.md && git commit -am "docs: a line of the probe"
mkdir -p <run> && export OWLERY_BASE=probe-base OWLERY_RUN_DIR=<run> OWLERY_ROUTE='{"route":"inspection","destination":"stop","answered":"2026-12-24"}'
node apps/desktop/dist/chain.js start --automation yes
node apps/desktop/dist/chain.js owed
node apps/desktop/dist/chain.js gate
node apps/desktop/dist/chain.js owed
claude -p --plugin-dir <clone>/apps/desktop/dist/bundle --agent owlery:inspector --model opus --session-id <uuid> --add-dir <run> "Read the file at <rules> to its end, then do what the file at <prompt> says." > <run>/answer.md
node apps/desktop/dist/chain.js inspect <run>/answer.md --inspected-by <uuid> --model opus
grep '^target:' agentory/threads/*-inspection/inspection.md
printf '{"pull_request":{"draft":false,"head":{"sha":"%s"},"body":"x"}}' "$(git rev-parse HEAD)" > <run>/event.json
GITHUB_EVENT_PATH=<run>/event.json python3 pr-check/skills/code-review/scripts/chain_check.py --baseline probe-base
```

S6 holds where the inspector's own answer carries `target: <target>` whole and `inspect` records it. A `withheld` verdict shows that as a `cleared` one does, and the check then fails on the verdict alone. The clone's install waits behind the release's install lock. The build runs from `<clone>`, since it writes `apps/desktop/dist` of the folder its own file stands in.

This phase took each of these commands at f74f99ca1 but the install, the inspector's session and the build in the clone: the build was this worktree's, and a text written by hand stood in for the answer. The second `owed` printed the target with the whole id of `probe-base`. A commit was then added to `probe-base`, and `inspect` recorded the line the prompt gave. The next `owed` printed `cleared`, and the check of the clone and the check of `v0.19.5` each exited with 0.

**S7.** The check of the tag `v0.19.5`, taken with `git archive`, read a cleared branch whose verdict holds H1's line and one whose verdict names `main` alone. It gave the same lines and exit code 0 for both. With a commit of the work after the inspection, it named the inspection of H1's line as lapsed, as it does for any.

**Runs.** Each new case holds a unit this phase adds or a call it changes, so each was shown able to fail by a mutant. The mutants ran at 6b9f78da7, and each line below gives the file and the last line `agentic mutate` printed of the verdict. They broke the word's form for a base given by a commit and for a name that gives none, the reading at the last `@`, the length of an id, both conditions of `heldCommit`, the commit the prompt's diff is read against, each condition of S8's reading, the call to it in `inspect`, the name on the sheet, and the word the check takes:

```
agentic mutate apps/desktop/src/daemon/inspection-records.ts: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (19.9s)
agentic mutate apps/desktop/src/daemon/commit-reads.ts: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (309.1s)
agentic mutate apps/desktop/src/daemon/stage-records.ts: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (181.9s)
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts: red: the cases failed against the mutation (exit 1) (101.6s)
agentic mutate apps/desktop/src/daemon/inspection-sheet-records.ts: red: the cases failed against the mutation (exit 1) (26.0s)
agentic mutate pr-check/lib/fields.py: red: the cases failed against the mutation (exit 1) (19.7s)
```

The files the plan names and those that read the change beside them ran in three commands, at 429beb88d, f74f99ca1 and 6b9f78da7. The first failed in six existing cases that hold the target line as it was before, and the second in one that holds a sentence of the inspection's form. The cases follow H1 now, the sentence was put back as it stood with the new one beside it, and each of the files passed in a later command. `node scripts/documents-check.mjs` and `pnpm --dir apps/desktop typecheck` exited with 0 at 6b9f78da7.
