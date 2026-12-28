# Phase 4: 1798349686-a-roles-words-close-no-issue

## What this phase found

### What phase 3 reads

- **`quiet-text.ts#closingsOf` gives H4**, and besides the words, the repository and the number it gives the reference and the place it begins at, which a quieting needs. A repository a message does not name is the one it is given.
- **`quiet-text.ts#quietTitle` is the title's quieting alone.** H2 has one function for a message and a title. Phase 3 writes the message's beside it, with the issues to leave alone, and without the backticks around a mention.
- **What GitHub reads in a commit's message** was taken from its own drawing of 982 public commits, whose `issue-keyword` marks each closing word. It marks one whose reference stands on the next line, an issue's address with an anchor, a pull request's address, and words between backticks, as in `` `fixes #12` ``. It marks none before a bracket, a parenthesis or a backtick, and none before a discussion's address. `closingsOf` finds each one marked. It finds 27 more, before a reference the drawing makes no link of, such as an issue that does not exist.

### Departures from the frame

- **The body of a hotfix branch names the commits too.** S13 speaks of the sheet's section, and that body holds none, though its branch reaches the default branch sooner than any other.
- **The body says that GitHub can close the issue, where S13 has that it does**, since a doubt is named with the certain ones: an empty line between the word and the reference, and an address on a host that may be no GitHub. Judged against the caller's order for this phase, that a doubt here is found and not left out: a line too many costs a look, and an issue closed unseen is lost from the list.

### Choices the frame did not settle

- **The body names 20 of the texts, the oldest first, and counts the rest.** A text past 160 characters is cut in its middle, so its closing word and its number both stand. The part never gives way to the body's limit, as the inspection section does not.
- **A branch with no known base is not read as one that closes nothing.** Where the base and the head are one name, the body says that the messages were not read.
- **The sentence serves both merges.** A pull request into a release's branch closes nothing until the release reaches the default branch. The sentence therefore names the default branch and a later pull request, and the body does not ask GitHub which branch that is.
- **A title is cut after it is quieted**, one character at a time, so its backticks stand in pairs and it holds no more than the limit.

### The real path

In a scratch repository whose branch an inspection cleared, a commit's message held `fixes`, a line's end and `#12`, then `Closes:` with an issue's address and an anchor, then `Part of #40 (#41)`. The command's bundle, run with Node as `chain.cjs body`, wrote under "Inspection sheet":

```
- `2ece0ca` says `fixes #12`.
- `2ece0ca` says `Closes: https://github.com/octocat/Hello-World/issues/6#issuecomment-1.`.
```

The full stop of the sentence stood in the second one's words. `closingsOf` leaves it out since. GitHub's renderer (`gh api markdown`, mode `gfm`) draws both as code and no link to an issue. `pr-check` over that body, and over the same body without the part, printed the same and exited 0. `node scripts/records-check.mjs origin/release/next --body <file>` on this branch gave the same five lines for the two, none of which names the part.

### The files that read the change

`node apps/desktop/scripts/tests-reading.mjs` prints 508 files for the changed paths. The phase ran the files that name a changed module, those that send a body, follow a pull request or close a release, those that count git's processes among them, the ones that read the role bundle, and `citations`, `file-sizes`, `layers` and the pull request check over a body. The broad gate runs the rest.

### The cases shown able to fail

The grammar of a message and the title's quieting, with each part of them taken out, seen red, and then the punctuation that an address's end leaves out:

```
agentic mutate apps/desktop/src/daemon/quiet-text.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/quiet-text.test.ts" <9 pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (12.7s)
```

```
agentic mutate apps/desktop/src/daemon/quiet-text.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs --bail 1 test/quiet-text.test.ts" --replace <the end's signs> <none>
red: the cases failed against the mutation (exit 1) (3.0s)
```

The read of the messages and what the body says, seen red but for one. The survivor took the case of the letters out of git's search. The case then held a message in capitals alone, and the second call has it seen red:

```
agentic mutate apps/desktop/src/daemon/closing-commits.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/closing-commits.test.ts" <9 pairs>
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (26.5s)
```

```
agentic mutate apps/desktop/src/daemon/closing-commits.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/closing-commits.test.ts" --replace '"--regexp-ignore-case", ' ''
red: the cases failed against the mutation (exit 1) (6.2s)
```

The seams, each with what it hands on taken out, seen red: the title and the sheet's section, the body that is opened, tied and followed, and the release's body.

```
agentic mutate apps/desktop/src/daemon/github.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request-sections.test.ts test/pull-request.test.ts" <4 pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (67.5s)
```

```
agentic mutate apps/desktop/src/daemon/pull-request-send.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/pull-request-send-head.test.ts -t S9" <4 pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (31.8s)
```

```
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/release-close.test.ts" <3 pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

The chain command's body, the watch's rewrite, the hotfix branch's body, the close of a release and the crafter's definition, seen red in a call each, in this order:

```
agentic mutate <file> --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs --bail 1 <the case's file>" --replace <old> <new>
red: the cases failed against the mutation (exit 1) (5.9s)
red: the cases failed against the mutation (exit 1) (19.0s)
red: the cases failed against the mutation (exit 1) (44.0s)
red: the cases failed against the mutation (exit 1) (8.9s)
red: the cases failed against the mutation (exit 1) (5.1s)
```

Cases that drive another program: `apps/desktop/test/closing-commits.test.ts`, git in a repository of its own; `apps/desktop/test/pull-request.test.ts` and `apps/desktop/test/pull-request-send-head.test.ts`, git and a stand-in for `gh`; `apps/desktop/test/daemon-open-pull-request.test.ts`, `apps/desktop/test/daemon-release-close.test.ts` and `apps/desktop/test/pr-check-body.test.ts`, a daemon the case starts, with git and a stand-in for `gh`, and Python in the last. No case drives a window or a process it does not own.
