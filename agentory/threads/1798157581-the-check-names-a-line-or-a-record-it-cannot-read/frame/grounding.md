# Grounding: the pull request check names a line or a record it cannot read

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, on where the check runs and which copy the workflow fetches | *Scope* item 1: the decision stands beside that rule |
| `docs/aicd.md` *A work item's directory*, "The closing records are" | *Scope* item 4: `pr.md` is written after the verdict and no party clears it, so only a check can hold its form |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`, the row `pr.md` | P5: a person's `pr.md` in a run of Owlery's own is free text |
| `pr-check/README.md` *Where the files come from* | the check's files are Owlery's own and follow no release of the plugin, so the check learns a form by a change here |
| `apps/desktop/role-bundle/skills/core/SKILL.md` *The rule a mechanism is kept against* | code refuses only what it reads exactly: P1 and P3 are refusals, P4 is a notice, and the plugin's table is judged by no code |

## Facts

**What produces the symptom of #735.** Two writers write records in forms of their own, and the one check, whose copy the workflow names, knows a form only once a change to `pr-check/` taught it. The producer stands in this repository and is what the issue asks to decide.

**What produces the symptom of #703.** Nothing reads `pr.md` against its form: the plugin's `agentic pr-body` reads only its quotes. That producer is the check the issue asks for. The withheld inspections it reports have ended, because no inspection reads the file now.

**What produces the symptom of #1994.** Two things, both in this repository. The form shows its examples in code fences and nowhere says that a design's section holds none, and the design's template leaves the section empty. The reader then drops the text inside a fence and refuses the fence's first line as "a line outside an item".

- executed: `gh issue view 735 --json body,comments`. The check refused #733 over `plugin:`, #1882 and #1966 over the table of `## Rule changes`. Each writer was the plugin.
- executed: a comparison of `pr-check/lib/fields.py` with the plugin's `lib/fields.py` at release 0.69.2 by `diff`. Each key and value shape of that release's round, finding, close, confirmation, verdict and run blocks reads here. The plugin's reader knows none of `built-by:`, `inspected-by:`, `model:`, `rules:`, `workflow:`, `inspector:` and `check:`, which Owlery's daemon writes.
- The plugin's `skills/settle/rule-changes.md` *Rule changes* at release 0.69.2. The section holds a table `Rule`, `Document`, or one sentence where no rule changes. "No script reads the section".
- executed: a probe over the parser of `pr-check/skills/settle/scripts/rule_changes.py`. The table, one sentence and `nothing — why` are each refused as "a line outside an item"; `- none` is refused as no operation; no line of the table or the sentence opens as an item does.
- executed: the same probe over `pr-check/lib/fields.py`. An unknown key in a run block refuses the block, so its `plugin:` line is read by no field reader. H1 reads it as a line for that.
- The plugin's `skills/code-review/pr-first-part.md` at release 0.69.2, and at 0.67.0 in the plugin's repository. `pr.md` holds the `Closes` and `Part of` lines, quotes of a framer's judgment left standing, the sentence of `routing.md` on the languages, and the attribution, and "no sentence of the orchestrator's own account".
- The plugin's `skills/code-review/scripts/pr_body.py` and `lib/body_quotes.py` at release 0.69.2. The command refuses a quote its record does not hold and a plan with no prefix row or two. It refuses no other line of `pr.md`.
- executed: a probe over this repository's history on 2026-12-25. Each of the 14 work items recorded under release 0.69.2 holds a `pr.md` of `Closes` lines and the attribution alone, a `frame/plan.md` with one prefix row, and an inspection with no `rules:` line. So P1 and P3 refuse none of them. Work items recorded under 0.67.0 held whole paragraphs in `pr.md`, against the same form, and each reached a pull request's body.
- executed: `git show v0.55.0:lib/body_quotes.py` in the plugin's repository holds the prefix row's spelling already, as does each later release read, up to 0.67.0.
- The daemon writes `rules: owlery <version>` into every verdict block it appends (`apps/desktop/src/daemon/inspection-records.ts`), and refuses to save a `pr.md` from the window (`apps/desktop/test/daemon-hand-save.test.ts`). No code of `apps/desktop/src` writes a `pr.md`.
- `apps/desktop/package.json` holds the version, and `Version files` of `agentory/config.json` names it, so each release and its marker move it. The workflow clones the whole repository. `scripts/records-check.mjs` writes `pr-check/` and the files at the top alone, so that file is absent there.
- executed: a probe over the parser on 2026-12-25. A fence round `- nothing`, one round operations, one of tildes, one with a word after it, and two fences in a row are each refused at the opener, and no line inside is read. The same operations with no fence parse.
- An empty section is refused as "the section is empty", and `apps/desktop/role-bundle/templates/records/sdd-design.md` leaves `## Rule changes` empty.
- No script of `pr-check/` reads `## Removes`, and no code of `apps/desktop/src` names it. The proofer, the inspector and a person read it.
- The daemon runs no Python (`docs/architecture.md` *Where Owlery started*). What it refuses of a frame at its commit stops the chain and leaves the files as the next frame stage's draft (`apps/desktop/src/daemon/stages-before-build.ts`).
- `apps/desktop/role-bundle/agents/proofer.md`: a field a check reads is the check's, which refuses it "at the pull request at the latest, so a round does not read a record for it".
- No code of the daemon parses `## Rule changes`. The settler reads it (`apps/desktop/src/daemon/release-settle-judgment.ts`, `apps/desktop/role-bundle/agents/settler.md`).
- The window marks a repository whose workflow fetches the check of an older Owlery (`docs/design.md`, "The check's mark on a repository's row").
- `scripts/suite-reads.mjs` lists the test files that run the check, so a new one is added there. `scripts/file-sizes.mjs` holds a file of `apps/desktop/test` to 1,000 lines and names one past 800; `apps/desktop/test/pr-check-records.test.ts` holds 821 at `fefd26a74`, so new cases stand in files of their own. The bound does not reach `pr-check/`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The check clones the release the record names and runs that release's check, as the plugin's own workflow does | A record of the plugin is judged without the accepted inspectors, the lapse at work the base gained and each other rule Owlery added, and the plugin's check refuses the daemon's lines | neither writer's reader knows the other's forms |
| The check says "a field this check does not know" with no release | The session searches its record for a mistake that is not there | the issue asks for the gap by name |
| A constant in `pr-check/` naming the newest plugin release the check was compared with | Nobody moves it, and the check calls a known form unknown or the reverse | a value beside the tree that has to stay in step with it |
| The plugin's table stays refused, with the sentence of H1 | Each work item under the plugin rewrites its section into Owlery's form, as each did in this release, and a connected repository meets it first on GitHub | the symptom's fix alone: a form known today would still be refused |
| The check judges the rows of the plugin's table | A row that names a document in words the reader does not take is refused, though the plugin wrote it | the plugin refuses nothing there, and what a row means is the proofer's |
| A line of `pr.md` outside the form is a notice | The paragraphs nobody clears go on reaching bodies, as they did under 0.67.0 | the issue asks for a refusal, and the line is a fact read exactly |
| `pr.md` is read in every work item | A person's own `pr.md` in a run of Owlery's is refused, though Owlery copies it nowhere | the role bundle leaves that file to the person |
| A `Closes` beside an open row of `gaps.md` is refused | A row that waits on the pull request's own checks refuses the pull request it waits for | which row belongs to which item of which issue is meaning |
| A pull request for each issue | #703 and #735 both change `chain_check.py` and `pr-check/README.md`, and #703's refusals carry #735's sentence. #1994 changes the parser and the form that #735's part changes | they share files, so each would wait for the one before |
| The daemon parses `## Rule changes` at the frame's commit and stops the chain where the check would refuse it | The chain rests until a person starts it again, and a framer that misspells the section twice rests it twice, for a section no build and no inspection stands on. The daemon also needs a second reader of the section's Markdown, which has to answer as the Python one does | it costs a stop and a second reader for the operations that are themselves wrong, and none of the refusals #735, #1289, #1148 and #1994 report was one |
| The daemon parses it and hands the framer the refusal in a session of its own | Each misspelling costs a framer's session, and the same second reader is needed | the same grounds |
| The proofer checks the section against the form at each round | A role judges what a script reads exactly, in every round of every work item | `apps/desktop/role-bundle/agents/proofer.md` leaves a field a check reads to the check |
| The form's text alone says that the section holds no fence | A framer copies the example whole again, and the pull request fails after the inspection | #1994 asks for the reading, and a text is no guarantee |
| The fence alone is read, and the text stays | A framer goes on writing what the form shows | the producer stays |
