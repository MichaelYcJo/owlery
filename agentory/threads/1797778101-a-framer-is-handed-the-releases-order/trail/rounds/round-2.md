# Review round 2: 1797778101-a-framer-is-handed-the-releases-order

```aicd
target: 1ef2b96b3, fixes 6d28d1300..1ef2b96b3
```

The round read round 1's record first, then issue #1250 with `routing.md`, then the diff and the code it calls. It reached each answer of stage 1 before it opened the frame and the other records. The range holds the merge `1ef2b96b3` of `origin/release/next` at `05853827f`. So the round reviewed the branch's own commits since round 1 (`git log --no-merges -p 6d28d1300..1ef2b96b3 ^origin/release/next`) and the merge, which git made with no conflict and whose resolution changes nothing of its own. The base's work came in through that merge: #1685, #1700, the settle of 0.14.0 and the version's move. The round reviewed none of that work, and it read this work item's diff and records against the merged tree. The round also read `origin/release/next...1ef2b96b3` whole for context.

The code since round 1 is the build of `e02224d43`, `fb782776a` and `a00bb81eb`. It replaced the build of `0aa82a769` and `87dac182a`, as the correction row committed at `77009c819` decided. The round carried one thing from round 1: where the paragraph's code stands (`release-opening.ts#releaseOrderSays`, `stages-before-build.ts#frameStage`). Every verdict below was reached at the target.

## Findings

### 1. A milestone the opening made, and then took back after a step failed, is quoted to the framer as a description the person wrote before the release opened

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/release-opening.ts:189`, `apps/desktop/src/daemon/daemon-releases.ts:339-342`, `apps/desktop/test/release-opening.test.ts:134-138`
evidence: read `apps/desktop/src/daemon/daemon-releases.ts:330-344`, `apps/desktop/src/daemon/release-opening.ts:128-139`, `apps/desktop/src/daemon/release-opening.ts:186-201`, `apps/desktop/src/daemon/milestones.ts:100-102`, `docs/architecture.md:522`; executed `grep -rn "milestone?*\.made\|\.made\b" src` in `apps/desktop`, which printed `releases.ts:36`, `releases.ts:61` and `release-opening.ts:189` among the release lines, so `releaseOrderSays` is the one reader of `made`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `release-opening.ts#releaseOrderSays`, with the `milestone` case of `daemon-releases.ts#ReleasesSubject.step` that feeds it. The correction row committed at `77009c819` says that "A release whose milestone the daemon made, or that took none yet, reads as A1 to A4 state". The fix keeps a taken milestone's description on the release and quotes it wherever `made` is false. The defect comes from `made`: it records only whether this press found the milestone, and not who made it.

An opening's steps hold where they are already done. `docs/architecture.md:522` says that "an opening that a failure or the daemon's end stopped is continued by one more press ... or by the release's "Continue"". The `milestone` step calls `makeMilestone` (`milestones.ts:101`, a `gh api ... -X POST`) and only then keeps the milestone with `made: true` (`daemon-releases.ts:336`). Suppose GitHub makes the milestone and the step still fails. The daemon's close might end `gh` after the request went out, or `gh` might fail to read the answer. The release then keeps no milestone. The next press or "Continue" runs the step again. `milestoneTitled` finds the milestone the daemon made, and line 342 keeps it with `made: false`. Its description is `describedWith(release.order, release)`: the order, a blank line, and the opening's paragraph (`release-opening.ts:128-133`). `takenDescription` cuts it at the paragraph's lead, which leaves the release's own order.

For each work item of that release, `releaseOrderSays` then quotes the order the dialog gave, quoted whole. After it comes `The release took the milestone "release: <version>" (<address>), which stood on GitHub before the release opened, and the person wrote this description on it`, followed by the same text a second time. Two claims of that sentence are false: the milestone did not stand before the release opened, and the person did not write the text on it. The framer reads one order as two sources. Before this fix, `made` was wrong in the same case, but nothing read it. The fix made `made` the gate of a paragraph a framer acts on. The case at `apps/desktop/test/release-opening.test.ts:134-138` covers a made milestone only through `made: true`, so no case holds this path.

The answer of round 1's close lists the paths into the paragraph from `0aa82a769`. This path is missing from that list, and no case of the replacing build holds it either.

The fix below keeps the description out of the paragraph where it holds nothing but the release's own order. That covers this path. It also covers a person who typed the same text in the dialog and on the milestone, where the quote would only repeat the order. An alternative fix is in `daemon-releases.ts:342`. It keeps the milestone as made where `found.description === describedWith(release.order, release)`. That alternative stands on GitHub giving back the description byte for byte as the daemon sent it, which no case of the stand-in `gh` shows. The snippet compares line ends normalized and white space trimmed, and it assumes no other precondition.

```ts
// apps/desktop/src/daemon/release-opening.ts, in releaseOrderSays
const { milestone } = release;
const same = (text: string): string => text.replace(/\r\n?/gu, "\n").trim();
// A taken description that holds the release's own order and nothing else is the text this opening wrote on a milestone it made before a step that then failed, which the next press took back as standing (`daemon-releases.ts`, the `milestone` case), or a repeat of the dialog's order: it names no milestone, as a made one does.
const written = milestone !== null && !milestone.made && milestone.description !== null && milestone.description.trim() !== "" && same(milestone.description) !== same(release.order) ? milestone.description : null;
```

```ts
// apps/desktop/test/release-opening.test.ts, in the case that opens "names no milestone the daemon made"
const ours = takenDescription(describedWith(RELEASE.order, { ...RELEASE, milestone: null }), RELEASE.version);
expect(releaseOrderSays({ ...RELEASE, milestone: { ...TAKEN, description: ours } })).toBe(releaseOrderSays({ ...RELEASE, milestone: null }));
```

The docblock of `releaseOrderSays` (`release-opening.ts:166-185`) also needs a clause for the description that repeats the order, and the case's name needs the same clause.

```aicd
verdict: fixed 28ea0b059
answer: Built the round's fix in `release-opening.ts#releaseOrderSays` after reading it against `frame/design.md` A4 and the correction row committed at `77009c819`: a taken milestone's description that, with its line ends normalised and its edge white space trimmed, equals the release's order, likewise normalised, is quoted nowhere, so the text the opening wrote on a milestone it made before a step failed after GitHub's POST, which the next press keeps with `made: false`, is no longer called a description the person wrote, and a description that only repeats the dialog's order is not quoted twice; the round's alternative in `daemon-releases.ts:342` was not taken, since the step and the reader see the same text and the reader's comparison also covers the repeat; the docblock of `releaseOrderSays` gained the clause and a comment beside the comparison says where such a description comes from. The case "names no taken milestone whose description holds the release's own order and nothing else ..." (`release-opening.test.ts:140-149`, widened at 56b7b0e76 with an order that opens with a space and ends with CRLF, a CRLF description with edge white space, and a description with bare CR) feeds `takenDescription(describedWith(order))`, the step's own output, and was shown red with `agentic red --from 155bea617` on its first assertion, the daemon's own text. `agentic mutate` over the fix's lines ran seven mutants, each red and none surviving: the comparison removed, the normalisation of line ends dropped, the trim dropped, bare CR left unnormalised, the comparison inverted, the order left unnormalised, the description left unnormalised. The paths into and out of `releaseOrderSays`, read from its code at 56b7b0e76, each with the case that holds it: no milestone with an order, "gives a framer the order the person gave the release ..." (`release-opening.test.ts:86`); no milestone with a blank order, closing on the sentence that no place holds a build back, "says the person gave no order ..." (`:98`); a made milestone, a taken one with no description kept and a taken one with a blank description, "names no milestone the daemon made ..." (`:134`); a taken one whose description is the order and nothing else, the new case (`:140`); a taken one with a description of its own beside an order, and beside a blank order with the dialog's wording and a fence the description holds, "quotes the description a person wrote ..." (`:108`), whose description holding more than the order is also the new case's last assertion; an order holding fences, "quotes an order that holds a fence ..." (`:159`); the step's taken description with a stopped opening's paragraph cut, "keeps of a taken milestone's description ..." (`:151`) and `daemon-releases.test.ts:238`; the paragraph reaching each framer of a release, `daemon-releases.test.ts:176` and `:208`. Executed: `node scripts/test-in-electron.mjs test/release-opening.test.ts test/daemon-releases.test.ts` in `apps/desktop` at 56b7b0e76, 2 files and 36 cases passed. The finding's `evidence:` command `grep -rn "milestone?*\.made\|\.made\b" src` is no list of the places stating the fact, and the reader of `made` is unchanged. `docs/architecture.md:534`, its Korean edition and `changelog.md` are unchanged: their sentence says the prompt quotes the description a person wrote on a milestone that stood, which still holds, since the text the daemon wrote is no person's and a repeat of the order reaches the prompt in the order's own quote, so the row finding 2 offers quotes the sentence as it stands.
```

### 2. The frame's first and third rule changes give a `to` that the policy documents no longer hold, so a settle that applies them takes out the milestone sentence

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/design.md:86`, `agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/design.md:96`, `agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/plan.md`
evidence: executed `git grep -n -F "carries neither. An order alone is no prerequisite" 1ef2b96b3 -- docs/architecture.md agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/design.md`, which printed `frame/design.md:86` alone, and `git grep -n -F "둘 다 담지 않습니다. 순서만으로는" 1ef2b96b3 -- docs/architecture.ko.md agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/design.md`, which printed `frame/design.md:96` alone; executed a whitespace-collapsed containment test of each `to` of `## Rule changes` in its `file:` at the target: the first and third are not contained, and the second and fourth are; read `frame/plan.md:67-70`
regression: round-1#1
```

Why it matters: the unit is the paragraph that opens **A work item's build waits** in `docs/architecture.md:534` and its Korean edition. The frame's `## Rule changes` states the first `to` as one passage: "... the prompt of a work item of no release carries neither. An order alone is no prerequisite: ...". The fix of round 1's finding 1 (`0aa82a769`, then `e02224d43` by the correction row at `77009c819`) put a sentence between those two sentences in both editions: "Where the release took a milestone that stood on GitHub, the prompt also quotes ...". No row of *Judgments of the run* corrects the first or the third operation. The row at `plan.md:67` corrects the second and the fourth, the check lines. The row at `plan.md:70` corrects *Operational impact* and *Removes*. So the defect comes from a docs change that no correction row followed.

The settling session reads each operation's `to` as the text the section holds once the release settles (the plugin's `skills/settle/rule-changes.md` *Rule changes*: "the text `from` quotes becomes `to`"). The dry run compares `to` with the section, white space collapsed. It finds neither the `from` nor the `to` of these two operations in their files. A settle that applies the `to` writes the paragraph without the milestone sentence. A settle that reports the operation unapplied asks the owner about a rule that the tree already holds. The search is a sample, as contract rules 12 and 19 say: it looked for the `to` passages, and a statement of the same fact in other words escapes it. The changelog at `changelog.md:5` already states the milestone sentence, and `frame/plan.md:68-69` states it in the correction rows. Neither is a `to`.

```markdown
| 2026-12-21 | Which frame statement this corrects: `frame/design.md` *Rule changes*, the `to` of the first operation, on `docs/architecture.md`, whose `from` opens "A framer reads its work item's issue"; `frame/design.md` *Rule changes*, the `to` of the third operation, on `docs/architecture.ko.md`, whose `from` opens "framer는 자기 작업의 이슈". In their place: Each `to` also holds, after its sentence on the prompt of a work item of no release, the sentence on a milestone the release took as it stood, as both editions now read it: in `docs/architecture.md`, "Where the release took a milestone that stood on GitHub, the prompt also quotes the description a person wrote on that milestone, with its title and address, since a release's order may be written there before the release opens: the opening keeps that description on the release as it read it before adding its paragraph, so the frame stage makes no call to GitHub for it."; in `docs/architecture.ko.md`, the three sentences that open "릴리스가 GitHub에 이미 있던 마일스톤을 썼으면" and end "설계 단계는 그 설명 때문에 GitHub를 부르지 않습니다.". The two `to` lines read as both editions now read. | Round 2's finding 2: the fix of round 1's finding 1 wrote the sentence into both editions, and no row corrected the two operations. | the plugin's `skills/implement/decisions-after-the-frame.md` *Orchestrator: a decision made after the frame is committed* |
```

Where finding 1's fix changes what the paragraph says of a taken milestone, the sentence this row quotes changes with it. The row then quotes the sentence as the fix leaves it.

```aicd
verdict: fixed 80acafc01
answer: The orchestrator rewrote the `to` of the first and third operations of `frame/design.md` *Rule changes* to the passage `docs/architecture.md` and `docs/architecture.ko.md` hold at `80acafc01`, from "A framer reads its work item's issue" (and "framer는 자기 작업의 이슈") to the end the old `to` reached, the milestone sentence included, and placed the correction row of 2026-12-21 in `frame/plan.md` *Judgments of the run*. The same commit took out of `changelog.md` the clause that an order changed since the opening reaches the next frame, since `releases.ts` gives no change of a release's order.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: at the target, the framer of a release that took a standing milestone gets the description the person wrote on it, and is no longer told only that the person gave no order. `daemon-releases.ts:342` keeps `takenDescription(found.description, release.version)` on the release. `releases.ts:61` reads it back, and an entry an earlier build wrote reads as null. `stages-before-build.ts:499` hands the release whole to `releaseOrderSays`, which quotes the description in a fence of its own after the milestone's title and address (`release-opening.ts:189-200`). With a blank order, the first sentence says the dialog gave no order. The close's `answer:` describes the build of `0aa82a769`, whose sentence "the prompt does not carry that description" no longer stands. The round read the replacing build `e02224d43`..`a00bb81eb` in its place. The paths the replaced code handled all hold, each by a case: no milestone, a made milestone, and a taken milestone with or without an order (`release-opening.test.ts:108-138`). The replacing build adds a taken milestone with no description kept, one with a blank description, and one whose description holds a stopped opening's paragraph (`release-opening.test.ts:140-146`, `releases.test.ts:68`, `daemon-releases.test.ts:238`). Finding 1 is the one path the list lacks, and it carries the `regression:` line. The three breaks of `## Probes` were executed. The rest was read.

What matched: the change does what issue #1250 asks, read at the target. Each *Done when* item stands as round 1 found it, and the change reaches the issue's own case. That case is an order that a milestone's description gives in prose and that no issue states. Where the opening took such a milestone, the order reaches the framer now (read: `release-opening.ts:186-201`, `daemon-releases.ts:330-344`).

What matched: what worked before still works. A made milestone, no milestone, a taken one with no description kept, and a taken one with a blank description all give the paragraph a release with no milestone gives. The case at `release-opening.test.ts:134-138` compares each with it. A release that `releases.json` kept before this build reads with `description: null` and reads as it did (`releases.test.ts:68`). A description that already holds the opening's paragraph gets no second write (`daemon-releases.test.ts:238`). The clients' lists now carry the new field `milestone.description`. A search of `apps/desktop/src` found no reader of a milestone's fields in the renderer, so no view changes. The search was executed; the rest was read.

What matched: the tests protect the change. Three breaks of the seams the fix diff touches each failed a case: the milestone step's call of `takenDescription`, the store's read of the field, and the frame stage's hand-on of the milestone. The rows of `## Probes` give them. The new units' own logic is the build's to break, and the commits record no mutation run of it. Reading settles that the cases can fail. `release-opening.test.ts:140-146` asserts both branches of `takenDescription`, with the trailing white space taken off. `release-opening.test.ts:134-138` fails where the `made` guard or the blank guard is dropped. The second assertion of `release-opening.test.ts:108-132` fails where the wording "in the dialog" is dropped.

The cases the fix diff adds were read against their groups. Each holds a fact no other case of its file holds. The extended A7 case and the case at `daemon-releases.test.ts:238` wait for their state through `c.message` and `until`, which polls under the harness's own bound (`test/waits.ts:75`). Neither acts before its state stands. `takenDescription` stands in `release-opening.ts`, the module `frame/plan.md` *Alternatives considered* row 5 gives to what a release tells its work item, so no subject's logic stands outside its module.

`node scripts/file-sizes-notice.mjs --grew origin/release/next`, run at the target, named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next." `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run at the target, printed no line and exited 0.

## Nits

| What differs | Location |
|---|---|
| *Scope*, out, item 11 says no message of a client changes. At the target, each release the daemon sends its clients in the lists carries `milestone.description`, which no view reads. | `agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/design.md:45` |
| *Scope* item 1 says `stages-before-build.ts` hands the prompt the release's order and issues. At the target it hands the release's milestone too, as the correction row at `frame/plan.md:69` decided for A4 and no row says of item 1. | `agentory/threads/1797778101-a-framer-is-handed-the-releases-order/frame/design.md:32` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, the repository-wide typecheck and the lint at the target. The commits since round 1 record no run of their own, and the round's runs were its breaks alone: `releases.test.ts`, `daemon-releases.test.ts` and `chain-prompts.test.ts` ran, each with one break. `gaps.md`'s first row labels the suite for the broad run, and that label is honest. | `gaps.md` *Not verified*, the first row | the orchestrator, by its broad run `node scripts/gate.mjs` |
| *Done when* item 1 on the real path: a release opened on GitHub from the built app, and the prompt of one of its frame stages. A release that takes a standing milestone with a description is the case finding 1 of round 1 opened. | `gaps.md` *Not verified*, the second row; `frame/questions.md` Q2 | a person, the owner, in the run of #1239, as Q2's default gives it |

## Probes

| Command | Result |
|---|---|
| In the clone at `1ef2b96b3`, `apps/desktop/src/daemon/daemon-releases.ts:342` changed by the `Edit` tool from `description: takenDescription(found.description, release.version)` to `description: found.description`, then `node scripts/test-in-electron.mjs test/daemon-releases.test.ts` in `apps/desktop` | exit 1: 1 failed, 14 passed. The case "takes a milestone whose description holds the paragraph an opening that stopped wrote ..." failed. The source was restored afterwards. |
| In the clone, `apps/desktop/src/daemon/releases.ts:61` changed by the `Edit` tool so that `description` reads `null` for every milestone, then `node scripts/test-in-electron.mjs test/releases.test.ts test/daemon-releases.test.ts` in `apps/desktop` | exit 1: 3 failed, 29 passed. The cases that failed were "keeps a taken milestone's description and reads it back ...", the extended A7 case and "takes a milestone whose description holds the paragraph ...". The source was restored afterwards. |
| In the clone, `apps/desktop/src/daemon/stages-before-build.ts:499` changed by the `Edit` tool from `releaseOrderSays(release)` to `releaseOrderSays({ ...release, milestone: null })`, then `node scripts/test-in-electron.mjs test/daemon-releases.test.ts test/chain-prompts.test.ts` in `apps/desktop` | exit 1: 1 failed, 56 passed. The extended A7 case failed with "expected 'The frame of the work item ...' to contain '\n\nThis work item is one of release ...'". The source was restored afterwards, and `git status --porcelain` in the clone listed no change. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `<root>`, at the target | exit 0, and it named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `<root>`, at the target | exit 0, and it printed no line |
| A whitespace-collapsed containment test, in Python, of each `to` of `frame/design.md` `## Rule changes` in its `file:`, at `<root>` at the target | the first and the third `to` are not contained in their files; the second and the fourth are |
