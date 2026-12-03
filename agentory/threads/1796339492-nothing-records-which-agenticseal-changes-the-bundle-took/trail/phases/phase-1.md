# Phase 1: 1796339492-nothing-records-which-agenticseal-changes-the-bundle-took

## What this phase found

**The frame held, with the departures below.** Every coordinate this phase built on was opened: the 23 files of the four folders (`find` over them printed the list of H1's initial content, one entry each), the notice's *Where the files come from* section, the two cases of `apps/desktop/test/role-bundle.test.ts` that pin provenance, and `scripts/suite-reads.mjs`'s `PATH_READERS` entry for `apps/desktop/role-bundle`. `agentory/follow-up.md` does not exist in this tree, so no item of it waited on this work.

**Seen red, by what.** The case file `apps/desktop/test/role-bundle-taken.test.ts` was written before `taken.json` stood. With the file absent the run failed on `ENOENT` for `taken.json` (no tests ran). With `taken.json` present, removing the `agents/crafter.md` entry failed the S1 case and the S3 case, the S3 case's failing diff naming `agents/crafter.md: no entry names it, in taken or in own`. Removing the `release` key of `agents/proofer.md` failed the S1 case and the S2 case, the S1 case's diff naming `agents/proofer.md: the entry holds the keys from and not from and release alone`. The record was restored from a copy in the scratch folder after each run, and `git status` shows it as the one added file. The S2 and S3 cases also pass faulty records to the same function in memory, so they stay red-capable in the tree without an edit to the record.

**Mutation.** No `agentic mutate` run was made. The only unit that adds behaviour is `faultsOf`, a helper inside the case file; breaking it is what the red runs above do to the record it judges, and the cases that pass faulty records in memory pin each of its refusals by the exact lines it returns.

**Departure 1: the framer-stage case was kept, not removed.** `## Removes` names the case whose title opened "says in its notice where each file of the framer's stage comes from" as going. Besides the three provenance sentences, that case also pins sentences on the stages, on the launches and on the `tracer` line, and checks that five files exist. Those do not state provenance, and `taken.json` does not hold them. The build removed the three provenance sentences and kept the rest, with the title rewritten to say what it holds now. The proofer reads the retitled case in `apps/desktop/test/role-bundle.test.ts`.

**Departure 2: the notice no longer pins the 0.38.4 tag.** The licence case required the notice to contain `v0.38.4`. The release now stands in `taken.json` alone, so the case requires `` `taken.json` `` in its place, and keeps the source's address, the licence's name and `` `LICENSE` ``.

**Choices of the `left to the build` rows.**

- Row 12: `taken.json` keys stand in the order `taken` then `own`, `taken` sorted by bundle path, one entry per line, indented by two spaces. Its reader is the case, which reads by key.
- Row 15: the further places that state provenance. `git grep -n -E 'Where the files come from|0\.38\.4|0\.41\.0|596c79a|0eca6e7|follows no (AgenticSeal )?release|follow no release' -- ':!agentory/threads'` printed, before this phase's edits, exactly the places the frame's *Grounding* lists, and no other. After them it prints only the pull request check's and the policy documents' places the frame leaves.

**Other facts the next phase needs.**

- The notice names the command as `` `node scripts/agenticseal-changes.mjs` `` in one span with a space, because the citation case of `role-bundle.test.ts` refuses a span that opens with `scripts/` as a script of AgenticSeal's (kind E) and skips a span that holds a space (kind M). It cites a file the bundle does not ship, and the case's kinds leave it unread. The command does not exist until phase 2, and the notice already names it, as `## Scope` item 2 asks.
- The notice's citation of `skills/settle/rule-changes.md` went with the per-file sentences, so the citation case's expectation for the notice dropped from two refused citations to one, `A: docs/iadd.md`.
- The `holds no script, no library and no drawing` case lists the files beside the four folders, and now names `taken.json` between `inspectors/owl-chain.json` and `workflows/owl-chain.json`.
- `scripts/suite-reads.mjs` names `apps/desktop/test/role-bundle-taken.test.ts` among the readers of `apps/desktop/role-bundle`. Phase 2 adds the command's place and its case file as readers there.
- The listing `node apps/desktop/scripts/tests-reading.mjs` for the changed paths names 85 files, because `scripts/suite-reads.mjs` is among them (it is a module the listing itself reads). The 59 of them that are no app-layer file passed in one run of `node scripts/test-in-electron.mjs <files>` (977 cases). The app-layer files ran as `OWLERY_BACKGROUND=1 pnpm run test:app` (277 cases passed, 11 skipped, in 28 files of which 3 were skipped as a whole). The typecheck, `pnpm run typecheck` in `apps/desktop`, passed.
