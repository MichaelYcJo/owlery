# Phase 2: 1796016629-a-test-file-run-alone-waits-for-the-machines-turn

## What this phase found

**The frame holds for this phase.** Each coordinate it names was opened at HEAD: rule 2 of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, its pin at `apps/desktop/test/role-bundle.test.ts:185`, the sentence of `CLAUDE.md` that *Removes* quotes, and the heading `docs/testing.md` *The runs of a work item*. The sentences are those of `frame/design.md` *Data & interfaces*, *The texts*, as written there.

**Seen red.** The new `expect` was written after the sentences. With only the bundle's sentences taken out (`git stash push` on the one file), `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` exits 1, and the failing line is the new `toContain`: `AssertionError: expected '--- name: agent-contract description:…' to contain 'Read no list of the machine's proces…'`. The older pin of the `OWLERY_RUN` sentence, two lines above it, did not fail. With the sentences back, the same command exits 0, 32 cases, executed. No `agentic mutate` run was made: the unit is a text, and removing it is the mutation.

**T2 has no case.** `CLAUDE.md` is read at review, as the frame says.

**One link stands ahead of its target.** `CLAUDE.md` and the bundle's second sentence name `docs/testing.md` *The runs of a work item* as the home of the launcher's turn. That section states the rule only after the settle writes it from `Rule changes`, so the link reads true at the release. `gaps.md` names it.
