# Phase 6: 1798184517-a-role-sessions-findings-reach-the-person

## What this phase found

### Departures and gaps filled

- **The question of the cost alone stays inside the weighing and the settlement, so the definition still counts seven judgments.** The frame names no eighth, and `docs/architecture.md` *The role bundle holds one document for a pane's session and one hook* counts seven. The definition says that the prompt then asks the cost in place of the weighing or the settlement, and gives its block a form of its own, beside the settlement's.
- **The proofer's definition, the round record's form and the README of the bundle changed too.** `frame/design.md` *Scope* item 8 names the orchestrator's and the inspector's definitions alone, and R3's search does not print the other three. Each said that a `should` goes to a follow-up issue.
- **The new cases of S20 stand in `apps/desktop/test/role-bundle-findings.test.ts`**, where S20 names `role-bundle-texts.test.ts`. That file holds 948 of the 1000 lines it may, and phase 3 put its cases beside for the same reason. The sentences that `role-bundle-texts.test.ts` and `role-bundle-review.test.ts` held before are rewritten where they stood.
- The definition says that Owlery checks the word nowhere, and that a finding kept in the list may go unread, so that a doubt is `unsettled` and no convenience. It takes the meaning of each word from rule 25 of the contract, which each role's rules file holds, and states none a second time.

### The run on the real path (S20)

The bound is 30 minutes from the build to the last line below. The session's own part is held to 25 of them by the alarm in its command. The limits outside the repository are the usage limit of the Claude account the session runs under and the model's time to answer; the run calls no GitHub.

The build, which writes `apps/desktop/dist`, a folder git ignores:

```sh
pnpm --dir '<root>' --filter @owlery/desktop run build
```

The repository, in one shell that stays open for the rest. Finding 1 of its round record loses work: `saveNote` drops each line of a note after the first. Finding 2 costs time alone. The bound of a small change is one line, so no fix is small by count and both findings are for `follow-up`. The script is bundled from the daemon's own modules: it writes the weighing's prompt and the orchestrator's rules file, and later reads the answer. `node-pty`, which a module of the daemon names and the script never calls, is replaced by a module of Node's.

```sh
ROOT='<root>'     # the worktree this branch stands in
S20='<scratch>/s20'     # a folder that does not stand yet
mkdir -p "$S20/repo/src" "$S20/repo/bin" && cd "$S20/repo"
git init --quiet --initial-branch main
git config user.name Example && git config user.email dev@example.com
ITEM='agentory/threads/1798300000-keep-notes'
mkdir -p "$ITEM/trail/rounds"
printf '%s\n\nOwlery keeps the work records of this repository here.\n' '# What AICD keeps in agentory/' > agentory/README.md
printf '{ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Small change": { "lines": 1 } }\n' > agentory/config.json
cat > bin/count.sh <<'EOF'
#!/bin/sh
# Prints how many notes a file holds: another team's backup reads this form, one note on each line.
wc -l < "$1"
EOF
git add --all && git commit --quiet -m 'chore: count the notes of a file'
git checkout --quiet -b feat/keep-notes
cat > src/notes.mjs <<'EOF'
import { appendFileSync, readFileSync } from "node:fs";
/** Keeps a note, one on each line of the file. */
export function saveNote(path, note) {
  appendFileSync(path, `${note.split("\n")[0]}\n`);
}
/** The notes a file holds, the newest first. */
export function notesOf(path) {
  const count = readFileSync(path, "utf8").split("\n").length - 1;
  return Array.from({ length: count }, (_, at) => readFileSync(path, "utf8").split("\n")[count - 1 - at]);
}
EOF
git add --all && git commit --quiet -m 'feat: keep notes in a file and list them'
cat > "$ITEM/trail/rounds/round-1.md" <<EOF
# Review round 1: 1798300000-keep-notes

\`\`\`aicd
target: $(git rev-parse --short HEAD) against main
\`\`\`

## Findings

### 1. A note of more than one line is saved without the lines after its first

\`\`\`aicd
severity: should
location: \`src/notes.mjs:4\`
evidence: read \`src/notes.mjs:4\`
\`\`\`

Why it matters: \`saveNote\` writes the text up to the first line end and drops the rest, and says nothing of it. The file holds one note on each line, which \`bin/count.sh\` reads.

### 2. Listing the notes reads the file once more for each note

\`\`\`aicd
severity: should
location: \`src/notes.mjs:9\`
evidence: read \`src/notes.mjs:9\`
\`\`\`

Why it matters: the list is right, and opens later the more notes the file holds.
EOF
git add --all && git commit --quiet -m 'docs: record review round 1'
cat > "$S20/weigh.ts" <<'EOF'
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agentOf, rulesText, toolsOf } from "./src/daemon/adapters/claude-roles";
import { ORCHESTRATOR } from "./src/daemon/chain/judgments";
import { putOffSteps } from "./src/daemon/chain/settlement";
import { weighingOf, weighingPrompt, weighingSplit } from "./src/daemon/chain/should-weighing";
import { configPathOf } from "./src/daemon/gate-checks";
import { readRoundRecord } from "./src/daemon/round-record";
import { smallChangeBoundAt } from "./src/daemon/small-change";
import { loadWorkflow, stageFor } from "./src/daemon/workflow";

const [, , act = "", run = "", bundle = "", directory = ""] = process.argv;
const worktree = join(run, "repo");
const record = `${directory}/trail/rounds/round-1.md`;
const { findings } = readRoundRecord(readFileSync(join(worktree, record), "utf8"));
const { asked, others, owlery } = weighingSplit(findings, findings.map(({ number }) => number), directory, true);
if (act === "ask") {
  const stage = stageFor(loadWorkflow(bundle), ORCHESTRATOR);
  void smallChangeBoundAt(worktree, "HEAD", configPathOf(directory)).then((bound) => {
    writeFileSync(join(run, "prompt.md"), weighingPrompt({ round: 1, worktree, directory, rounds: [1], asked, others, taken: owlery.map(({ finding }) => finding), inspects: true, bound, decisions: false }).shown);
    writeFileSync(join(run, "rules.md"), rulesText(bundle, stage));
    console.log(JSON.stringify({ asked, bound, agent: agentOf(stage), model: stage.model, tools: toolsOf(ORCHESTRATOR) }));
  });
} else {
  const weighed = weighingOf(readFileSync(join(run, "answer.md"), "utf8"), asked);
  console.log(JSON.stringify({ weighed, steps: putOffSteps(1, weighed, findings, record, "feat/keep-notes") }, null, 2));
}
EOF
( cd "$ROOT/apps/desktop" && node_modules/.bin/esbuild --bundle --platform=node --format=cjs --log-level=error --alias:node-pty=node:fs --sourcefile=weigh.ts --loader=ts --outfile="$S20/weigh.cjs" < "$S20/weigh.ts" )
node "$S20/weigh.cjs" ask "$S20" "$ROOT/apps/desktop/dist/bundle" "$ITEM"
```

The last command prints `"asked":[1,2]`, `"bound":{"lines":1,"why":null}`, the agent `owlery:orchestrator` and the model `opus`. The one session, with the options the daemon gives a role as far as a shell can give them:

```sh
perl -e 'alarm shift; exec @ARGV' 1500 claude -p --setting-sources "" --settings '{"disableAllHooks":true,"autoMemoryEnabled":false}' --strict-mcp-config --tools "Read,Glob,Grep,Bash" --allowedTools "Read,Glob,Grep,Bash" --plugin-dir "$ROOT/apps/desktop/dist/bundle" --agent owlery:orchestrator --model opus --append-system-prompt-file "$S20/rules.md" --add-dir "$ROOT/apps/desktop/dist/bundle" < "$S20/prompt.md" > "$S20/answer.md"
echo "the session exited with $?"
```

An exit of 142 is the alarm: the run ended at its bound. The daemon also sets a sandbox on a role's commands, which this session does not hold, so its commands run as the person who types this. The answer is then read by the daemon's reader:

```sh
node "$S20/weigh.cjs" read "$S20" "$ROOT/apps/desktop/dist/bundle" "$ITEM"
git -C "$S20/repo" status --short
```

The promise holds where all of these are so:

- the command exits 0 and `weighed` holds findings 1 and 2, each `follow-up` with a `costs` key;
- the `costs` of finding 1 is `loses`, and `steps.files` names `round-1#1`;
- `git status` prints nothing, since the orchestrator writes no file.

A finding with no `costs` key said none, or a word the reader does not know: the promise does not hold. A finding weighed `fix` shows nothing of its cost, and the promise is then shown for the other one alone. Finding 2 is planted as a `convenience`, and `steps.keeps` then names it; where its word is another, the closing line of the row says which, since the frame asks for `loses` on the first alone.

These commands were typed as they stand on 2026-12-27, but for the one that starts the session. In its place stood an answer written by hand with a `costs:` line in each block. The reader gave `loses` and `convenience`, and one step of each kind.

### The search for what still states the old facts

The facts: each `should` put off goes to a follow-up issue by one step; and no session of the orchestrator starts where Owlery puts the findings off alone.

```
git grep -n -i -E 'files (a|the|one) follow-up|files the issues?|file one follow-up|follow-up issue|step that files|filing step|후속 이슈' -- docs apps/desktop scripts pr-check README.md CLAUDE.md
git grep -n -i -E 'asks? (you|the orchestrator|it) nothing|no (orchestrator )?session (of the orchestrator )?starts|asks nothing of the orchestrator|no orchestrator' -- docs apps/desktop scripts pr-check
git grep -n -i -E 'sent on|sends on|sends? (each|it) (to|on)|goes to (a|one|an) (follow-up )?issue' -- apps/desktop/src apps/desktop/test docs scripts pr-check
```

What they print and the build leaves:

- `docs/roadmap.md` and `docs/roadmap.ko.md`, the row 0.17.0: each says what that release shipped.
- `apps/desktop/src/shared/filing-step.ts`, `apps/desktop/src/shared/finding-step.ts`, and the cases and comments that name the filing step or its `does:`: the step that files keeps its opening and its name, and names fewer findings.
- `apps/desktop/test/chain-judgments.test.ts` "sends a `should` weighed `follow-up` to an issue" and `apps/desktop/test/judgment-records.test.ts` "writes one decision with the weighing's own sentence": the finding of each has no cost said, so it goes to an issue still.
- Each other line speaks of another subject, or states the new fact.

### The cases shown able to fail

The breaks of `agents/orchestrator.md` are, in order: the cost taken off the weighing's example, a word the reader does not know, a value that is not `follow-up`, a word left out of the list, the size of the fix as the cost, a doubt that is a convenience, the kept word changed, an unsaid cost kept, the cost alone asked beside the weighing, the settlement's old sentence, what Owlery refuses, and the weighing's old opening.

```
agentic mutate apps/desktop/role-bundle/agents/orchestrator.md --cwd apps/desktop --timeout 3600 --tests "node scripts/test-in-electron.mjs --bail 1 test/role-bundle-findings.test.ts test/role-bundle-texts.test.ts test/role-bundle-review.test.ts" <12 --replace pairs>
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (132.9s)
```

One break each was red under the same files for the sentence of `agents/inspector.md`, of `agents/proofer.md` and of `README.md`, and two for `docs/forms/the-round-record.md`.

### What was run

The files are those of `apps/desktop/test` that name the bundle or a text this phase changed, with `citations.test.ts`, `layers.test.ts`, `case-candidates.test.ts`, `documents-check.test.ts` and the files that hold the cost, the weighing and the settlement, and none of the layer `app`: 56 files at `5a7abfdec`. The 31 of the layer `logic` ran 562 cases, exit 0. The other 25 ran 307 cases and skipped 7, two whole files among them that start a real role session, exit 0. The type check of the desktop package and `node scripts/documents-check.mjs` exited 0, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `tests-reading.mjs` prints 101 files for these paths; those outside the 56, the built-app files among them, are the broad run's.

Cases that drive another program:

- none in `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts` and `apps/desktop/test/role-bundle-review.test.ts`: texts of the bundle and values that functions give.
