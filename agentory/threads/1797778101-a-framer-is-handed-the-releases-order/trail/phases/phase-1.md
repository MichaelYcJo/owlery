# Phase 1: 1797778101-a-framer-is-handed-the-releases-order

## What this phase found

**The frame holds, as no correction row corrects it.** `frame/plan.md` *Judgments of the run* holds no row that opens with `Which frame statement this corrects:`. The build read G1 to G5 in the files they name, and each held at `b2ae6f3f3`: `apps/desktop/src/daemon/daemon-chain-run.ts#runFrame` hands `frameStage` the release `releaseOf` finds, `frameStage` took its version and its version's move alone, a kept release holds `order` as a text and `issues` as numbers, and `apps/desktop/src/daemon/issue-record.ts#fenced` builds a fence no line of the quoted text closes. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Where the paragraph stands in the prompt.** It follows the paragraph of the other work items of the base and stands just before the ask for the `build-after:` block, with a blank line on each side. A1 asks only that it stands before that ask, and that place keeps every earlier line of the prompt where it stood, so the prompt of a work item of no release is unchanged byte for byte (A3). The decision stands on `frame/design.md` A1 and A3.

**Row 13 of *Alternatives considered*, the paragraph's words, left to the build.** The build took these words, which A1, A2, A4 and A5 hold in `apps/desktop/test/release-opening.test.ts`:

- With an order: `This work item is one of release <version>'s, and the person who opened the release gave it this order, quoted whole as the release keeps it:`, then the order in a fence of info string `text`, then `The release's issues, in the release's order: #<N>, ...`, then the sentence of A2, that the order is one more source of the block and that an order alone is no prerequisite, since the tracks of a release run beside each other.
- With no order, an empty text or white space alone: the first sentence says the person gave the release no order, the issues' line follows, and the last sentence says that no issue's place in that list holds the build back. A2 is given for A1 alone, so the sentence of the order's source does not stand where there is no order. The list's sentence answers the failure scenario of row 9, a framer that reads the list as an order the person wrote.

The rule of `apps/desktop/role-bundle/agents/framer.md` that A7 states took the words of the design's first `to` for the order: one more source, a dependency no issue states, and an order alone as no prerequisite. Row 13 names the framer session as the reader, and no program reads either text by its words.

**Row 14 of *Alternatives considered*, the check line's targets, left to the build.** The cases of A1, A2, A4 and A5 stand in `apps/desktop/test/release-opening.test.ts`, beside the cases of `versionMoveSays`, the other text a release hands its work item's frame stage, because `apps/desktop/test/chain-prompts.test.ts` stood at 758 lines and the guide of `scripts/file-sizes.mjs` is 800 (G8). The placement's cases of A1, A3 and A6 stand in `apps/desktop/test/chain-prompts.test.ts`, which now holds 771 lines. So the check line written into `docs/architecture.md` and `docs/architecture.ko.md` names `apps/desktop/test/release-opening.test.ts` too, beside the three files the second and fourth operations of `frame/design.md` `## Rule changes` name. This departs from those operations' `to`, as row 14 allows. The orchestrator reads it for the operations' correction row.

**Row 12 of *Alternatives considered*, the further places that state what a framer judges the block from or what the frame stage's prompt carries of a release.** The build searched with `git grep -n "build-after" -- apps/desktop/role-bundle apps/desktop/src docs README* CLAUDE.md` and `git grep -n "frame stage's prompt\|설계 단계의 프롬프트" -- docs apps/desktop/role-bundle apps/desktop/src`, and read each place they printed. Beyond the places G7 names, the build changed the comment of `apps/desktop/src/daemon/daemon-chain-run.ts#runFrame`, which said that the prompt names the release's version's move and nothing else of it, and the opening comment of `apps/desktop/src/daemon/release-opening.ts`. These places hold as they stand: `docs/architecture.md` and its Korean edition, the paragraph that opens **A person's press opens a release from a milestone's issues**, which says the prompt of the issue named for the version's move says its pull request moves the version and does not say that is all the prompt carries; `apps/desktop/role-bundle/templates/records/sdd-plan.md`, whose block placeholder cites the definition's rule; `apps/desktop/role-bundle/skills/implement/framing.md` step 2; `docs/aicd.md` *The record blocks* with its Korean edition; and the comment of `ChainRunUses.releases` in `apps/desktop/src/daemon/daemon-chain-run.ts`. The search is a sample, since a sentence that states the fact in other words holds neither phrase. The proofer of the round after this phase reads it.

**The cases shown red.** Each new case of code that stood before the change was seen red against `b2ae6f3f3` with `agentic red`, which wrote the one path back as that commit holds it:

```
agentic red --from b2ae6f3f3 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-prompts.test.ts -t 'paragraph before the ask'" apps/desktop/src/daemon/chain/prompts.ts
agentic red: red (exit 1 with the paths as b2ae6f3f3 holds them, exit 0 at HEAD 4e6bcbe2a; 0 of 1 paths did not stand at b2ae6f3f3, and 0 files of HEAD's were taken out; 5.5s)
```

The case of A7 in `apps/desktop/test/role-bundle-frame.test.ts` was seen red against the definition before the change, failing on the new sentence of the rule's sources:

```
agentic red --from b2ae6f3f3 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'build waits for'" apps/desktop/role-bundle/agents/framer.md
agentic red: red (exit 1 with the paths as b2ae6f3f3 holds them, exit 0 at HEAD 4e6bcbe2a; 0 of 1 paths did not stand at b2ae6f3f3, and 0 files of HEAD's were taken out; 3.6s)
```

The daemon case of A1 and A6 in `apps/desktop/test/daemon-releases.test.ts` was seen red against `frameStage` before the change, failing on issue #7's prompt, which lacked the paragraph:

```
agentic red --from b2ae6f3f3 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-releases.test.ts -t 'release.s order and issues'" apps/desktop/src/daemon/stages-before-build.ts
agentic red: red (exit 1 with the paths as b2ae6f3f3 holds them, exit 0 at HEAD 4e6bcbe2a; 0 of 1 paths did not stand at b2ae6f3f3, and 0 files of HEAD's were taken out; 7.8s)
```

**The unit the change adds, broken.** `apps/desktop/src/daemon/release-opening.ts#releaseOrderSays` was broken four ways under `apps/desktop/test/release-opening.test.ts`: the blank test reading an empty text alone, which the case of A4 failed on its white space; the order's branch never taken, which the same case failed; the order quoted with no fence, which the case of A1 failed; and the issues listed with no `#`, which the case of A1 failed:

```
agentic mutate apps/desktop/src/daemon/release-opening.ts --replace 'if (release.order.trim() === "") {' 'if (release.order === "") {' --replace 'if (release.order.trim() === "") {' 'if (false) {' --replace 'fenced(release.order, "text").slice(0, -1)' 'release.order' --replace "release's order: \${release.issues.map(issueOf).join(\", \")}" "release's order: \${release.issues.join(\", \")}" --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/release-opening.test.ts --bail=1" --out "<scratch>/mutants-release-opening"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.8s)
```

`<scratch>` is the crafter's scratch directory of this phase.

**The seams the change touches, broken.** The guard of `apps/desktop/src/daemon/chain/prompts.ts#framePrompt` that gives a work item of no release no paragraph was broken so a null paragraph still stood, and the paragraph's place was taken out; the case of `apps/desktop/test/chain-prompts.test.ts` that opens "gives each frame stage of a release's work item the release's paragraph" failed on each:

```
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --replace 'given.release === undefined || given.release === null ? []' 'given.release === undefined ? []' --replace '...(given.release === undefined || given.release === null ? [] : [given.release, ""]),' '' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail=1" --out "<scratch>/mutants-prompts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.7s)
```

The call `apps/desktop/src/daemon/stages-before-build.ts#frameStage` makes of `releaseOrderSays` was taken out, and the case of `apps/desktop/test/daemon-releases.test.ts` that opens "commits in each work item's routing the release's sentences" failed on it:

```
agentic mutate apps/desktop/src/daemon/stages-before-build.ts --replace 'release: release === null ? null : releaseOrderSays(release) })' 'release: null })' --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-releases.test.ts --bail=1" --out "<scratch>/mutants-stages"
red: the cases failed against the mutation (exit 1) (15.3s)
```

**The runs of the phase**, in `apps/desktop` unless named otherwise, at `4e6bcbe2a`:

- `pnpm run typecheck`: exit 0.
- `node scripts/documents-check.mjs`, at the repository's top: exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."
- `node scripts/test-in-electron.mjs test/chain-prompts.test.ts test/release-opening.test.ts test/role-bundle-frame.test.ts test/daemon-releases.test.ts`, the four test files the phase changed: exit 0, 4 files and 94 cases passed.
- `node apps/desktop/scripts/tests-reading.mjs` over the eleven paths `git diff --name-only b2ae6f3f3 4e6bcbe2a` printed, at the repository's top: exit 0, 280 test files, 67 of them of the layer `app`.
- `node scripts/test-in-electron.mjs <the 213 listed files of the layers logic, process, daemon and pty>`: exit 0, 213 files and 2742 cases passed.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, the built-app files in one batch, since the phase changed `apps/desktop/src/` and `apps/desktop/role-bundle/`: exit 0, 59 files passed and 8 skipped whole, 436 cases passed and 14 skipped. The files skipped whole by their own guards are `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/role-session-proposal.test.ts`, `test/role-session.test.ts` and `test/screenshots.test.ts`, so what each reaches stays unrun by this run.

**Which files the phase ran, and why.** The phase is the plan's last, and `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* leaves the files that read a changed path to the broad run where the `Broad gate` command runs their suite, as `node scripts/gate.mjs` does at a work item's first gate. `docs/testing.md` *The runs of a work item* has a phase run the files it changed and the files that read what it changed, and the plan's *Verified by* cell names the files the listing prints and the built-app suite. The policy root and the plan both ask for the readers, so the phase ran them, at the cost of a run the first broad gate repeats. The repository's `agentory/config.json` holds no `Fast checks` key, so no fast check ran.
