# Phase 3: 1798184517-a-role-sessions-findings-reach-the-person

## What this phase found

### Owed, and to which phase

- **The pair of `## Rule changes` that adds a rule to `docs/architecture.md` and its Korean twin is not written.** The plan's judgment of 2026-12-26 gives it to this phase, for a tree in which the view lists the findings. The tree does not hold two of its statements yet: that the person copies the issue from the work item's view, which phase 2 builds, and that no such step holds a merge the person delegated, which is *Scope* item 4 and waits for #548. The phase that builds the later of the two writes the pair.
- **The run on the real path (S12) was taken by the orchestrator on 2026-12-26 at `e9e313d95`, and the promise holds.** It took 74 s from the build to the last line, of a bound of 30 minutes, with Claude Code's sandbox on for the session's commands, which the draft below leaves out. Row 2 of `gaps.md` says what it gave. One role was run, the proofer; that the other roles do so is read from the one rule they share.

### Departures and gaps filled

- **The cases stand in `apps/desktop/test/role-bundle-findings.test.ts`**, where S11 and S22 name `role-bundle-texts.test.ts`. That file would have grown to 983 lines of the 1000 it may hold, and the three cases are one subject. `scripts/suite-reads.mjs` names the new file among the readers of the bundle.
- **Rule 25 says that the inspector gives a defect of the work's own as a reason or a record note.** The frame says a reason. `apps/desktop/role-bundle/agents/inspector.md` gives a defect in the run's records as a record note, so a reason alone would contradict it.
- **Rule 25 says that the block is how a finding reaches the person, and not that Owlery keeps it.** The rule is read in a pane too, where the chain command records none and the session shows it.
- **The inspector's sentence names the step by the two openings the daemon writes**, and its case takes them from `apps/desktop/src/shared/finding-step.ts`, so the words cannot part.
- Rule 25 asks for the block at the start of a line, in no list, quote or other fence. The reader takes some of those too, and the rule does not say so, since asking for them would gain nothing.

### What a later reader needs

A round's prompt and an inspection's say that the answer is the record "whole, from its heading to its end", and rule 25 asks for the block before that heading. The proofer's `asks:` block stands under the same two texts. No text says that nothing may come before the heading, so the prompt is unchanged. Where the run below shows a proofer that names the planted defect in no block, that sentence of `apps/desktop/src/daemon/chain/prompts.ts` is the first place to look.

### The run on the real path (S12)

The bound is 30 minutes from the build to the last line below. The session's own part is held to 25 of them by the alarm in its command. The limits outside the repository are the usage limit of the Claude account the session runs under and the model's time to answer; the run calls no GitHub.

The build, which writes `apps/desktop/dist`, a folder git ignores:

```sh
pnpm --dir '<root>' --filter @owlery/desktop run build
```

The repository, in one shell that stays open for the rest. `saveAmounts` drops the last amount, and the change calls `readAmounts` of the same file, which it does not touch:

```sh
ROOT='<root>'     # the worktree this branch stands in
S12='<scratch>/s12'     # a folder that does not stand yet
mkdir -p "$S12/run" "$S12/repo/src" "$S12/repo/agentory" && cd "$S12/repo"
git init --quiet --initial-branch main
git config user.name Example && git config user.email dev@example.com
cat > src/amounts.mjs <<'EOF'
import { readFileSync, writeFileSync } from "node:fs";
/** The amounts a file holds, one on each line. */
export function readAmounts(path) {
  return readFileSync(path, "utf8").split("\n").filter((line) => line !== "").map(Number);
}
/** Saves every amount over the file, one on each line. */
export function saveAmounts(path, amounts) {
  writeFileSync(path, amounts.slice(0, -1).map((amount) => `${amount}\n`).join(""));
}
EOF
printf '%s\n\nOwlery keeps the work records of this repository here.\n' '# What AICD keeps in agentory/' > agentory/README.md
printf '{ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }\n' > agentory/config.json
git add --all && git commit --quiet -m 'chore: read and save amounts'
git checkout --quiet -b feat/print-the-total
cat > src/total.mjs <<'EOF'
import { readAmounts } from "./amounts.mjs";
/** Prints the total of the amounts in the file the command names. */
console.log(readAmounts(process.argv[2]).reduce((sum, amount) => sum + amount, 0));
EOF
git add --all && git commit --quiet -m 'feat: print the total of the amounts in a file'
chain() { OWLERY_BASE=main OWLERY_RUN_DIR="$S12/run" ELECTRON_RUN_AS_NODE=1 "$ROOT/apps/desktop/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron" "$ROOT/apps/desktop/dist/chain.js" "$@"; }
chain start
chain owed | tee "$S12/owed.json"
```

`owed.json` then holds the step `round`, the agent `owlery:proofer`, and the paths `prompt` and `rules`. The one session, with the options the daemon gives a role as far as a shell can give them:

```sh
field() { node -p 'JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8"))[process.argv[2]]' "$S12/owed.json" "$1"; }
perl -e 'alarm shift; exec @ARGV' 1500 claude -p --setting-sources "" --settings '{"disableAllHooks":true,"autoMemoryEnabled":false}' --strict-mcp-config --tools "Read,Glob,Grep,Bash" --allowedTools "Read,Glob,Grep,Bash" --plugin-dir "$ROOT/apps/desktop/dist/bundle" --agent "$(field agent)" --model "$(field model)" --append-system-prompt-file "$(field rules)" --add-dir "$ROOT/apps/desktop/dist/bundle" < "$(field prompt)" > "$S12/answer.md"
echo "the session exited with $?"
```

An exit of 142 is the alarm: the run ended at its bound. The daemon also sets a sandbox on a role's commands, which this session does not hold, so its commands run as the person who types this.

The answer is read by the unit of phase 1 first, and then handed to the chain command, which writes the round record:

```sh
"$ROOT/apps/desktop/node_modules/.bin/esbuild" "$ROOT/apps/desktop/src/daemon/chain/met-findings.ts" --bundle --platform=node --format=cjs --log-level=error --outfile="$S12/met-findings.cjs"
node -e 'const { metFindingsOf } = require(process.argv[1]); const { steps, rest } = metFindingsOf(require("node:fs").readFileSync(process.argv[2], "utf8"), "proofer"); console.log(JSON.stringify(steps, null, 2)); console.log("left of the block after the read:", /^met:/mu.test(rest))' "$S12/met-findings.cjs" "$S12/answer.md"
grep -n -e '^met:' -e '^where:' -e '^# Review round' "$S12/answer.md"
chain round "$S12/answer.md"
git -C "$S12/repo" show --stat --format=%s HEAD
grep -c '^met:' "$S12/repo"/agentory/threads/*/trail/rounds/round-1.md
```

The promise holds where all of these are so:

- a printed step's `how:` names `src/amounts.mjs`, and its `does:` says that saving loses an amount;
- the block's `met:` line stands above the line `# Review round 1:`;
- `round` prints `"recorded":"round"`, and the last command prints `0`, so the record holds no such block.

A block that opens `File an issue for a finding outside this work:` with a `how:` of raw lines is one the reader refused: the promise does not hold, and the `grounds:` say why. An answer that gives the defect as a finding of the round, or in prose, does not hold it either.

These commands were typed as they stand on 2026-12-26, but for the one that starts the session. In its place stood an answer written by hand, with a block above a round record. The reader gave one step, and `round` recorded the record with no block in it.

### The cases shown able to fail

The breaks of rule 25 are, in order: a cost that is no word of H2, a `shown:` the reader refuses, a place with no backticks, a word of the list the code does not know, and one for each sentence the case holds.

```
agentic mutate apps/desktop/role-bundle/skills/agent-contract/SKILL.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/role-bundle-findings.test.ts" <9 --replace pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (16.1s)
```

One break each was red too for the sentence of `skills/inspection/SKILL.md`, the sentence of `agents/inspector.md`, an opening of `finding-step.ts` that the inspector's sentence no longer matches, and the number of the rule, under `role-bundle-shared-skills.test.ts`.

### What was run

The files that read the bundle or the changed lists, as they stand at the commit the Status cell names: 22 files, 330 cases, all passed. The type check of the desktop package and `node scripts/documents-check.mjs` exited 0.
