# Phase 2: 1798349686-a-roles-words-close-no-issue

## What this phase found

### One reading, two answers

`quiet-text.ts#placesOf` is the one reading of a text's blocks. It now says `PROSE` where the text certainly is prose and `KEPT` where it certainly is code, and a doubt has the place `UNSURE`. `quietText` writes into `UNSURE` as into prose. `closing-issues.ts#closingIssues` counts `PROSE` alone. `quietText` gives the same text as at `c708ff0cde243c48712a64560ac0d5b1e0df44d3` for each of the repository's 414 Markdown files and the descriptions of its 623 merged pull requests.

### Departures from the frame

- **A closing word in a link's words is not read as closing**, as in `[Closes #12](https://example.com)`, where the base read it. The renderer makes no reference of it. Judged against S18.
- **The text of a formula between two `$`, of `~~struck~~` words and of `<kbd>` is read as prose**, since the renderer links the references in it. Text between `<code>` and `</code>`, over an empty line too, is not, since it links none there.
- **An address counts on `https://github.com` alone.** H3 keeps the reader's arguments, which name no host, so on another GitHub server an issue closed by its address is not read, as at the base. `#<number>`, `<owner>/<name>#<number>` and `GH-<number>` are read there.

### Choices the frame did not settle

- **The grammar** is `quiet-text.ts#CLOSING`, beside `SIGN`, as *Scope* item 1 asks. It reads the text as it is written, so an escaped `\#12` closes nothing.
- **What the renderer links and the reader leaves out**, each a doubt under S18, since whether GitHub also closes there was not found out: a reference on the line below its closing word, an address between `<` and `>`, one that ends in a comment's anchor, a query or a slash, a pull request's address, and the cases of `apps/desktop/test/closing-issues.test.ts` whose name ends in "(S18)".

### What phase 3 reads

`CLOSING` holds what surely closes. H4 asks for each closing word before a reference in a commit's message, which is no Markdown, and there a doubt has to be quieted. So `closingsOf` needs the wider set: an end of a line before the reference, a pull request's address and a host in capitals, for each of which it finds out what GitHub does or quiets it. A link's target there is text.

### Who reads closing words

`git grep -nE "close\[sd|clos\(|fix\(\?|resolve\[sd"` over the tree without `agentory/`, and the search of R1, find `quiet-text.ts#CLOSING` and no other grammar. Its reader is `closing-issues.ts`, which `release-close.ts#pullRequestBody` and `issue-done.ts#issuePageOf` call. `issue-done.ts` also takes the commit GitHub itself names as what closed an issue, and reads no text for it. `pr-check` reads no closing word.

### The time of a reading

On the owner's Mac, 2026-12-28, over 87 shapes of hostile text of 65,536 characters, each with a closing word before and behind it, the best of three runs each: the longest took 23 ms, a list 45 deep above empty lines. A text four times as long took 103 ms at the longest. The longest single run over a description of the repository was 86 ms, with a load of 91 on the machine, and 21 ms in a later run. A description with no closing word before a reference to the repository is not read for its blocks at all. The package's inline reading stays off.

### The real path

Each text of S16 to S18 went through `gh api markdown`, mode `gfm`, context `octocat/Hello-World`, with that repository's name and an issue it holds, and the reader's answer was compared with the references the renderer links behind a closing word. Of 56 texts the two agree on 42. On the 14 others the renderer links one and the reader leaves it out, never the other way: the image, whose own link leads to its address, and 13 of the texts whose case names a doubt.

The descriptions of the 623 merged pull requests, read with `gh pr list --state merged --limit 2000 --json number,body,baseRefName,closingIssuesReferences`: for each of the 52 into `main`, 48 of which close an issue, the reader's answer is GitHub's own. No difference is left to name. The reader of the base gives the same answers for all 623, so none of them holds a form this phase changes.

### The files that read the change

`node apps/desktop/scripts/tests-reading.mjs` prints 485 files for the changed paths. The phase ran the files that name a changed module, the ones that drive a release's close and the wait for an issue, and the files that read the tree's texts. The broad gate runs the rest.

### The cases shown able to fail

The base's reader answers otherwise on eight texts of S17, on each of S16 but the image, and on nine of S18. Each doubt of the reading and each condition of the reader, seen red:

```
agentic mutate apps/desktop/src/daemon/quiet-text.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/closing-issues.test.ts" <27 pairs>
agentic mutate: 27 mutants, 27 red, 0 SURVIVED, 0 with no verdict (50.7s)
```

```
agentic mutate apps/desktop/src/daemon/closing-issues.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/closing-issues.test.ts" <7 pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (14.0s)
```

The two seams, the release's body with no issue read, and the wait for an issue with any mention of the issue taken as closing it:

```
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/release-close.test.ts" --replace 'closingIssues(body, repository)' '[...body].map(() => 0).slice(1, 1)'
red: the cases failed against the mutation (exit 1) (8.0s)
```

```
agentic mutate apps/desktop/src/daemon/issue-done.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/issue-done.test.ts" --replace 'closingIssues(source.body, repository.nameWithOwner).includes(issue)' 'source.body.includes(`#${String(issue)}`)'
red: the cases failed against the mutation (exit 1) (4.1s)
```

Cases that drive another program: none in `apps/desktop/test/closing-issues.test.ts`, `apps/desktop/test/release-close.test.ts` and `apps/desktop/test/release-number.test.ts`, whose changed cases call functions alone.
