# Phase 1: 1798349686-a-roles-words-close-no-issue

## What this phase found

### Departures from H1

GitHub's renderer was asked with `gh api markdown`, mode `gfm`, context `octocat/Hello-World`, on 2026-12-28. Each departure is judged against S1 and S2 of `frame/design.md`: nothing live, and the characters the role's.

- **The mark stands after an entity, and not after its `&`.** `&num;<span></span>12` renders as `#12` with no link. With the mark after the `&` a person reads `&num;12`, which the role's text did not show.
- **An `@` before `/` is not counted.** The renderer reads no mention in `@/octocat`.
- **An `@` or a `GH-` after `_`, or after a letter that is not ASCII, is counted.** The renderer reads a mention in `_@octocat_` and in `가@octocat`. It reads none after a letter or a digit of ASCII. `GH-` counts in any case, since `gh-1` is live.
- **The scheme of every bare address that holds a mark is parted**, as in `https://example.com/@name`, and `www.` is parted after its first letter. Otherwise the address up to the mark stays a link to another page. So a bare address of another page that holds `@name` or `#12` is no link in the body.
- **An address between `<` and `>` loses the two signs.** Parted, the pair is no link any more, and a person would read the two signs.
- **A code span that runs over the end of a line is not certain, and nor is code below it in that paragraph.** A reference there shows the mark. The span before it can end elsewhere under another reading, as in a table or below a text that never closes.

### Gaps of the frame filled

- **Where GitHub's Markdown parts from the CommonMark parser.** The head of `apps/desktop/src/daemon/quiet-text.ts` lists the places, each run against the renderer. The ones a review would not guess: a row of a table that opens with a tag turns the lines below it into HTML, where a reference in backticks is live, and a reference in a formula, `` $`#12`$ `` or a fence of the language `math`, is live.
- **What stays byte for byte beside code:** an image's words, a link's title, and a target or a tag's attribute that names no issue. The renderer reads nothing in them, and the mark would break the target.
- **A role's lines beside each other are quieted as one text.** A decision's lines and a finding's line with its places are one paragraph, so a backtick the first leaves open pairs with one of the next. Quieted one by one, the reference between the two came out live. `frame/plan.md` asks for a quieting part by part, and a part is taken as the list item.
- **A place that holds a backtick** goes through `apps/desktop/src/shared/code-span.ts#asCode`, which the sheet's other names go through already.

### Choices the plan left to the build

- **What reads a text for code:** the package `commonmark` for the lines, with its inline reading off, and `quiet-text.ts#scan` for what stands inside a paragraph. The package came to the daemon with #2059, after the frame. It gives no place of an inline mark, and its inline reading took 15 s on 65,536 characters of `[a](`. `markdown-walk.ts` is not sure of a line in a list, a quote or a table, where the marks would then show in code. Judged against `docs/architecture.md`'s rule that a fact has one home: neither of the two is changed.
- **Names:** nothing but `quietText` is exported yet, so no export stands without a reader.

### What phase 2 reads

- `quiet-text.ts#SIGN` is the one grammar of a reference and a mention, over the characters `read` gives, in which an escape or an entity is what it stands for. No closing word stands in the module yet. H4's `closingsOf` adds it there.
- `placesOf` says for each character whether it is `KEPT`, a `TARGET`, an `UNSURE_TARGET`, an `AUTOLINK` or `PROSE`. Every doubt reads `PROSE`, since here a doubt is written into. S18 asks the reader for the opposite, so a doubt has to be told from prose before the reader takes this one. A comment reads `PROSE` too.
- The first rule of `## Rule changes` stands in both documents for the body alone. Phase 3 adds the title to it, with S9.

### The files that read the change

`node scripts/tests-reading.mjs` prints 483 files for the changed paths, because `github.ts` stands under most of the daemon. The phase ran the files that name `github.ts`'s body, `release-close.ts`, the new module, the body's check or the package, and the files that read the tree's texts. The broad gate runs the rest.

### The real path

Records of invented text, with each form of the set in the heavy decision, its weight and grounds, the step, how and grounds, a finding with a place, a changelog with a heading, a list, a quote, a link of an address to itself, a fence, an indented block and a `<details>`, and a decision with its grounds. The body the build composes of them and the release's body with a session's error went through the renderer, beside the same composition with `quietText` giving its text back. Counted were the renderer's links to an issue, its mentions and each `href` of an issue's address on `github.com`:

```
body live before 220 live after 0 reads the same true
release live before 16 live after 0 reads the same true
```

"Reads the same" compares the characters of the rendering with those of the text before the quieting, drawn by the CommonMark package, since GitHub writes an address as `#1`. Over the 412 Markdown files of the repository, that comparison found no difference, and the longest took 46 ms. Each of 58 shapes of hostile text of 65,536 characters took under 0.2 s.

### The cases shown able to fail

The mutants of the unit, seen red but for one. The survivor took out the reading of a backtick inside a comment and inside a tag that runs over a line's end. A case for each was written then, and the second call has the two seen red:

```
agentic mutate apps/desktop/src/daemon/quiet-text.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/quiet-text.test.ts" <28 pairs>
agentic mutate: 28 mutants, 27 red, 1 SURVIVED, 0 with no verdict (50.7s)
```

```
agentic mutate apps/desktop/src/daemon/quiet-text.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/quiet-text.test.ts" <the survivor's condition, each half taken out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.1s)
```

The seams: each call of `quietText` in `github.ts` (`findingText`, `readFirstSection` twice, `pullRequestBody` twice), the decision quieted line by line, `asCode` of a place, and the call in `release-close.ts#pullRequestBody`:

```
agentic mutate apps/desktop/src/daemon/github.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request-sections.test.ts" <7 pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (46.5s)
```

```
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/release-close.test.ts" --replace 'quietText(number)' 'number'
red: the cases failed against the mutation (exit 1) (16.5s)
```

Cases that drive another program: none in `apps/desktop/test/quiet-text.test.ts`, `apps/desktop/test/pull-request-sections.test.ts` and `apps/desktop/test/release-close.test.ts`, whose changed cases call functions alone.
