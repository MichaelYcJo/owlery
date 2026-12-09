# Phase 1: 1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0

## What this phase found

**The frame holds for this phase.** Each path, text and pinning case that `frame/design.md` *Grounding* facts 5 and 13 name stood at `5a0ecf31` as stated: the proofer's list, the framing item, the round record's `should` sentence, the template's head and the `Status` spelling each read as the facts say, and the three cases that pin them are the ones fact 13 names. No `chosen` row or handover failed.

**Choices taken from `left to the build` rows** (the row on where each new sentence stands, and the row on where each case stands):

- `agents/proofer.md`: the new list item sits between the *Operational impact* item and the rows of `frame/questions.md`, where the list names the frame's sections. The reason sentence follows the sentence that ends "no finding" in the rule's second paragraph, so the rule's own order, the finding and then its exception, is kept. It names `agents/inspector.md` *Order of work* and not "step 4 of the inspector", because the number is the inspector's to change.
- `agents/framer.md`: the *Done when* rule is a paragraph of its own after the paragraph on the kinds a rule reads, which is the framer's other rule about holding a list to scenarios. The summary, options and default sentences stand in the paragraph on `frame/questions.md`, after the sentence the case at `role-bundle-frame.test.ts` already pins, so that pin is untouched. The sentence that lists the frame's three files also names the summary, the named options and the default.
- `docs/forms/the-round-record.md`: the lines Owlery copies into the body join the proofer's list in one sentence, so the form still names the changelog, a finding's heading with its close's verdict, the newest verdict block, the newest gate run and a decision's words.
- `skills/agent-contract/SKILL.md` rule 22: the new sentences end the second way's paragraph, where the sentence on files git ignores already stands, and name the third way by its place in the rule, not by a number.
- The cases stand in the files that already pin the neighbouring sentence: the framer's and the template's in `apps/desktop/test/role-bundle-frame.test.ts` (291 lines before, 312 after), the proofer's and the form's in `apps/desktop/test/role-bundle-review.test.ts` (354 before, 368 after), rule 22's in `apps/desktop/test/role-bundle-shared-skills.test.ts` (207 before, 209 after). No file grew past the guide of 800. `role-bundle.test.ts`, at 862 lines, is untouched.

**Gaps of the frame filled.** None. Every item of *Scope* 2 to 8 had its text named in the design.

**Departures from the frame.** None. The template's `Default until answered` cell holds an example that opens with the bold option name, which H1 asks for.

**Seen red.** Every new or rewritten case was run against the texts of `5a0ecf31` with the cases at HEAD, by the way of contract rule 22's second way (a scratch index, `git restore --source=5a0ecf31 --staged --worktree -- apps/desktop/role-bundle`, the run, then the same restore from HEAD; `git status --porcelain` printed nothing before and after). Five cases failed, each on the line of the sentence it pins: the template's head (`expected ... to contain '| # | Summary | Question ...'`), the framing list (`... two stated cases that hold at once, an input that is empty or unreadable ...`), the proofer's list item, the proofer's reason sentence, and rule 22's two sentences. The framer's rules and the `Status` spelling sit in the second of those cases, and the form's three sentences in the fourth, so they were red with them. A case that asserts several sentences fails at its first missing one, so the later sentences of a case were not each seen red alone.

**Mutation.** No unit of code was added: the phase changes texts and cases, and `agentic mutate` takes a unit of behaviour, so none ran.

**The sentences of the range that name other places.** `git grep -n "by <who>\|two stated cases\|a script reads or copies\|a row \`agentic unverified\`\|Question | Who can answer\|Options & what each implies" -- . ':!agentory/threads' ':!apps/desktop/test'` prints the daemon's `stages-before-build.ts` (its `QUESTION_COLUMNS` and a docstring that says a framer's row is asked with one option), which is phase 2's, and the template, the framer and the skill the phase wrote. The fixtures that hold the older head stay (*Grounding* fact 13, S9).
