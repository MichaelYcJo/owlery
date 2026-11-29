# Review round 1: 1795908385-a-role-session-runs-tests-that-need-a-terminal

```iadd
target: 0e55c998 against origin/release/v0.3.0
```

The round read the branch against `origin/release/v0.3.0` at `647b901e`, its merge base, and read whole at the target `routing.md`, the three frame files, `gaps.md`, `changelog.md` and both phase records. No `pr.md` stands at the target. No earlier round exists, so no fact was carried and every fact below was established in this round. No `agentory/parity.json` is declared. The real CLI run of this round ran in a `git clone --no-local` of the branch at the target, under the round's scratch directory, `<scratchpad>/1795908385-a-role-session-runs-tests-that-need-a-terminal/round-1/`.

The safety of the grant holds on the three questions the spawn asked. The socket grant names the session's scratch folder alone (`apps/desktop/src/daemon/adapters/claude.ts:156`). On the real CLI the crafter's command could not reach a socket in the run folder, neither by a `..` path nor through a link it made inside its scratch folder. No role's `sandbox` block names `allowPty` or `excludedCommands`. The crafter's scratch folder was gone after its session. The four findings below are about the text the crafter reads and about what the cases pin.

## Findings

### 1. The crafter's paragraph lets a socket refusal that the prompt's `TMPDIR` form removes count as a reason to leave the test, and reads as forbidding that form

```iadd
severity: should
location: `apps/desktop/role-bundle/agents/crafter.md:174-189`, `apps/desktop/test/role-bundle.test.ts:363-378`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:57`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/changelog.md:8`
evidence: read `apps/desktop/role-bundle/agents/crafter.md:174-189`, `apps/desktop/src/daemon/daemon.ts:210-213`; executed `git grep -n -F "meets one of those refusals" -- apps/desktop agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal` and `git grep -n -F "reach past the sandbox" -- apps/desktop agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal` at the target
```

Why it matters: the spawn asked whether the paragraph can be read as licence to skip a test the crafter could run, and in one place it can. The paragraph lists "a Unix socket outside the scratch folder your prompt names" among the refusals. A socket test run as the crafter would type it, without the prompt's form, binds under Claude Code's own `TMPDIR` and meets exactly that refusal (`frame/design.md` *What was measured, and how*, the row on a crafter's places with no socket grant: `listen EPERM`). The paragraph then says "A test whose run meets one of those refusals is not worked around", and nothing between the two sentences says to run the test again in the prompt's form first. So a crafter can quote the `EPERM` line and leave `hooks.test.ts` to the broad gate, which is the narrow run this work restored. The same sentence goes on: "no command is changed to reach past the sandbox". Prefixing `TMPDIR='<folder>'` changes the command, and the folder it names is the one place the sandbox lets a socket through. So a careful crafter can read the prompt's form itself as the forbidden change. The prompt's paragraph (`daemon.ts:212`) says to run a socket test that way, and the definition outranks the prompt for the crafter, so the two then pull apart.

The searches printed `role-bundle.test.ts:371`, `changelog.md:8` and `frame/design.md:57` for the first wording, and `crafter.md:181`, `role-bundle.test.ts:371` and `trail/phases/phase-2.md:17` and `:30` for the second. `crafter.md` wraps the first wording across lines 179 and 180, so the search missed it there, and a search on words is a sample. The phase record states what the build did and stays. The fix below covers the definition and its case. The frame's *Scope* item 6 (`design.md:57`) and the changelog's bullet (`changelog.md:8`) each restate the sentence, and the fix pass owes them the same clause.

```markdown
**A test the sandbox refuses is left to the broad gate, and named.** In a
role session of the daemon your commands run in the operating system's
sandbox. The system refuses them a terminal device, every host but the
loopback, a Unix socket outside the scratch folder your prompt names, and
the reading of other processes, such as `ps` and `sysctl`. Your prompt says
how a test that binds a socket in that folder runs: run each file of your
narrow set in that form, which is the grant and reaches past nothing. A
test whose run in that form still meets one of those refusals is not
worked around: no code or test is bent to pass it, and no other command is
changed to reach past the sandbox. Run the rest of your narrow set, and
write each file you leave as one row of `gaps.md` *Not verified*: the Item
cell names the file and quotes the line of its run in that form that shows
the refusal, and the Who must answer cell names the broad gate, which the
daemon runs outside any role session. Where the repository's testing
document names the tests a role session leaves, leave those without
running them, and the Item cell of each quotes that document's sentence in
place of a line of a run. In a pane's session your commands run under the
person's own settings, and this paragraph does not apply.
```

```ts
      "Your prompt says how a test that binds a socket in that folder runs: run each file of your narrow set in that form, which is the grant and reaches past nothing.",
      "A test whose run in that form still meets one of those refusals is not worked around: no code or test is bent to pass it, and no other command is changed to reach past the sandbox.",
      "Run the rest of your narrow set, and write each file you leave as one row of `gaps.md` *Not verified*: the Item cell names the file and quotes the line of its run in that form that shows the refusal, and the Who must answer cell names the broad gate, which the daemon runs outside any role session.",
```

```iadd
verdict: fixed 019fd3cc
answer: The paragraph of `apps/desktop/role-bundle/agents/crafter.md` *A test the sandbox refuses is left to the broad gate, and named.* is rewritten in the pass's own words rather than the paste-ready text, to three points: a socket refusal met by a run made without the prompt's `TMPDIR` form is no reason to leave the test, and the crafter runs the file again in that form ("A socket refused to a run made without that form is no reason to leave its test: run the file again in that form."); the form is the prompt's own and not a reach past the sandbox ("The form is your prompt's own and reaches past nothing, since the folder it names is the one place the sandbox lets a socket through.", with "no other command is changed"); and only a file the sandbox refuses in that form goes to the gate ("Of the files you run, only one the sandbox refuses in that form goes to the broad gate."), its `gaps.md` row quoting the line of its run in that form. The paragraph names `TMPDIR` where phase 2 chose to point at the prompt without restating its form (`trail/phases/phase-2.md:16`); it names the variable alone and not the quoted form, so a crafter can tie the changed-command clause to the form, which is the reading the finding asked to remove. The case at `apps/desktop/test/role-bundle.test.ts:363-383` reads the four new sentences and the two reworded ones, and that the old sentence "A test whose run meets one of those refusals is not worked around" is gone. Red (executed): `OWLERY_BACKGROUND=1 ... node scripts/test-in-electron.mjs test/role-bundle.test.ts -t "crafter"` with the new case and the definition as at `ac163d93` failed on the first new sentence; each new sentence was then shown absent from the definition at `ac163d93`, and the removed sentence present there, by a `node` read of `git show ac163d93:apps/desktop/role-bundle/agents/crafter.md` with the case's flattening. Green (executed): `role-bundle.test.ts` whole and alone at `435c11bb`, 25 of 25. `changelog.md:8` states the same three points. `frame/design.md:57` (*Scope* item 6) still states "A test whose run meets one of those refusals is not worked around, and no code or test is bent to pass it" and is the framer's line, which this pass does not write; the hand-back names it for the orchestrator to fold. The two searches of `evidence:`, run again at `80a12e8d` (executed, a sample): the first prints `crafter.md:186`, `role-bundle.test.ts:373` and `changelog.md:8`, each the new sentence "in that form still meets one of those refusals", `role-bundle.test.ts:380`, the case's read that the old sentence is gone, `frame/design.md:57`, named above, and `round-1.md:18`, `:21`, `:33` and `:48`, this finding's own text; the second prints `crafter.md:188` and `role-bundle.test.ts:373`, the clause "no other command is changed to reach past the sandbox", `trail/phases/phase-2.md:17` and `:30`, which record what phase 2 built and stand, and this finding's own lines of `round-1.md`.
```

### 2. The crafter's definition names its scratch directory under the scratchpad, while its prompt names the daemon's scratch folder for its probes

```iadd
severity: should
location: `apps/desktop/role-bundle/agents/crafter.md:118-122`, `apps/desktop/test/role-bundle.test.ts:363-378`
evidence: read `apps/desktop/role-bundle/agents/crafter.md:118-122`, `apps/desktop/src/daemon/daemon.ts:211`, `apps/desktop/role-bundle/agents/proofer.md:182-185`, `apps/desktop/role-bundle/agents/inspector.md:30-32`; executed `git grep -n -F "your scratch directory of rule 17" -- apps/desktop` at the target
```

Why it matters: in a role session the crafter now has two places for the same thing. Its prompt says of the daemon's scratch folder "put a probe and what it prints in it" (`daemon.ts:211`). Its definition says "Your scratch directory (rule 17) is `<scratchpad>/<work-item-id>/phase-<n>/`, ... and in a fix pass `<scratchpad>/<work-item-id>/fix-<n>/`" (`crafter.md:118-122`). Contract rule 7 then has a probe leave nothing outside that directory. A crafter that follows its definition puts its probe under Claude Code's temporary folder, which the sandbox leaves writable to every role (`docs/architecture.md:98`). A socket bind there is refused, and the folder is shared with the person's other sessions. The proofer's and the inspector's definitions settle the same question with one clause, "the scratch folder your prompt names, your scratch directory of rule 17" (`proofer.md:185`, `inspector.md:32`, pinned at `role-bundle.test.ts:340` and `:349`). The search printed those four lines and no line of `crafter.md`. *Scope* item 6 did not ask for the clause, so the fix pass names it in its phase record as a departure from the frame.

```markdown
**Your scratch is named for the work item and the phase.** Your scratch
directory (rule 17) is `<scratchpad>/<work-item-id>/phase-<n>/`, where
`<n>` is the phase, and in a fix pass
`<scratchpad>/<work-item-id>/fix-<n>/`, where `<n>` is the round the pass
fixes. In a role session of the daemon your scratch directory of rule 17
is the scratch folder your prompt names.
```

```ts
  it("names the crafter's scratch directory in a role session of the daemon as the scratch folder its prompt names (#310)", () => {
    const crafter = read("agents/crafter.md").replace(/\s+/gu, " ");
    expect(crafter).toContain("In a role session of the daemon your scratch directory of rule 17 is the scratch folder your prompt names.");
  });
```

```iadd
verdict: fixed 435c11bb
location: `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/changelog.md:5`
answer: `019fd3cc` adds to `apps/desktop/role-bundle/agents/crafter.md` *Your scratch is named for the work item and the phase.* the sentence "In a role session of the daemon your scratch directory of rule 17 is the scratch folder your prompt names.", the clause the proofer's and the inspector's definitions carry, and the case at `apps/desktop/test/role-bundle.test.ts:385-389` reads it. The whole run of the file at `5bfb6651` then failed on the check at `role-bundle.test.ts:138-146`, which holds that a paragraph of a role's document that names the daemon names the pane beside it, so `435c11bb` adds before it "In a pane's session it stands there."; that case is right, and the sentence was fixed rather than the case. Red (executed): the filtered run `-t "crafter"` with the definition as at `ac163d93` failed on `role-bundle.test.ts:388`. Green (executed): `role-bundle.test.ts` whole and alone at `435c11bb`, 25 of 25. *Scope* item 6 of `frame/design.md` does not ask for this sentence, so it is a departure from the frame; a fix pass writes no phase record, so it is named here and in the hand-back. `changelog.md:5` now says the definition makes the folder the crafter's scratch directory in a role session, which is where the fix went outside the finding's `location:`. The search of `evidence:`, run again at `80a12e8d` (executed, a sample), prints `crafter.md:123`, the new sentence, `proofer.md:185`, `inspector.md:32`, and `role-bundle.test.ts:340`, `:349` and `:388`, the three cases that read them; each stands.
```

### 3. The frame's rule changes leave the sentence that lists the scratch folders the launch gives back naming the proofer's and the inspector's alone

```iadd
severity: should
location: `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:99-128`
evidence: read `apps/desktop/src/daemon/adapters/claude.ts:542`, `docs/architecture.md:98`, `docs/architecture.ko.md:98`; executed `git grep -n -F "a proofer's and an inspector's session's scratch folder inside it" -- docs agentory` and `git grep -n -F "proofer와 검수자의 자기 세션 작업 폴더" -- docs agentory` at the target
```

Why it matters: the settle writes only the operations of `## Rule changes`. `docs/architecture.md` *Agent adapters* keeps the sentence "The launch gives back (`filesystem.allowRead`, which wins over `denyRead`) a proofer's and an inspector's session's scratch folder inside it, and `shell-snapshots` of the session's config folder." `docs/architecture.ko.md` keeps its rendering. After this work the launch gives back the crafter's scratch folder too, because `launchOf` puts every session's scratch folder in `allowRead` (`claude.ts:542`). The settled section would then list the given-back folders without the crafter's. A reader of the policy, a later framer among them, would conclude that a crafter's commands cannot read their own scratch folder inside the refused run folder. The first operation's `to:` line says the daemon makes and removes the crafter's folder "as it does a proofer's", and it says nothing of the read. Each search printed only line 98 of its file, and a search on words is a sample. The two operations below cover both editions.

```markdown
- change
  file: docs/architecture.md
  section: Agent adapters
  from: The launch gives back (`filesystem.allowRead`, which wins over `denyRead`) a proofer's and an inspector's session's scratch folder inside it, and `shell-snapshots` of the session's config folder.
  to: The launch gives back (`filesystem.allowRead`, which wins over `denyRead`) the session's scratch folder inside it, a crafter's, a proofer's and an inspector's, and `shell-snapshots` of the session's config folder.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 실행은 그 안에 있는 proofer와 검수자의 자기 세션 작업 폴더와, 세션의 설정 폴더 아래 `shell-snapshots`를 다시 읽게 해 줍니다(`filesystem.allowRead`, `denyRead`보다 앞섭니다).
  to: 실행은 그 안에 있는 세션 몫의 작업 폴더를 crafter, proofer, 검수자 모두에게 다시 읽게 해 주고, 세션의 설정 폴더 아래 `shell-snapshots`도 다시 읽게 해 줍니다(`filesystem.allowRead`, `denyRead`보다 앞섭니다).
```

```iadd
verdict: fixed ac163d93
location: `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:129-138`
answer: The orchestrator made this fix, since `frame/design.md` is not a file the fix pass writes: `71f1be21` added the two `change` operations of the paste-ready fix, and `ac163d93` moved them into `## Rule changes`, where they stand at `frame/design.md:129-138` (read at `80a12e8d`, the same text as the paste-ready fix). Each `from:` line stands once in its file: `grep -c -F` of the English line over `docs/architecture.md` and of the Korean line over `docs/architecture.ko.md` each printed 1 (executed). The two searches of `evidence:`, run again at `80a12e8d` (executed, a sample), print `docs/architecture.md:98` and `docs/architecture.ko.md:98`, the sentences the two operations rewrite at the settle, which stand until then; `frame/design.md:132` and `:137`, the operations' own `from:` lines; and `round-1.md:83`, `:86`, `:92` and `:97`, this finding's own text.
```

### 4. The refusal case holds the socket grant's bind and never its connect, so a CLI that let a command reach every socket would still pass it

```iadd
severity: should
location: `apps/desktop/test/role-session.test.ts:115-127`, `apps/desktop/test/role-session.test.ts:390-395`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:58`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:72`
evidence: read `apps/desktop/test/role-session.test.ts:115-127`, `apps/desktop/test/role-session.test.ts:390-395`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/plan.md:20`; executed `OWLERY_ROLE_REFUSAL=crafter node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=default` in `apps/desktop` of the round's clone, with the probe edits of `## Probes`
```

Why it matters: the spawn's first question is whether the grant can reach `hooks.sock` or `turns.sock`. *Scope* item 2 states it cannot: "Every other socket path stays refused, the run folder's `hooks.sock` and `turns.sock` among them." The diff is what opens a Unix socket grant at all. Before it, no case had to hold the connect side, because nothing was granted. The adapter's case holds the arguments, and `frame/plan.md:20` says so: "The adapter's case holds the arguments, not what the CLI does with them". The real-CLI case then holds a bind refused in the worktree, a bind allowed in the scratch folder, and a client that connects inside it (`role-session.test.ts:390-395`). It holds no connection to a socket outside the folder. A connection is a separate rule of the profile Claude Code writes, `network-outbound` beside `network-bind`. The same CLI text also writes `(allow network-outbound (remote unix-socket (path-regex #"^/")))` for `allowAllUnixSockets`. So a version that widened the connect rule under `allowUnixSockets` would leave every assertion of the case green, and the daemon's sockets would be open to a role's command. The probe of this round shows that today the connect is refused on 2.1.332, by a `..` path and through a link the command made in its scratch folder (`## Probes`). So the fix plants a pin that holds today. Rule 13 says a defence that rests on a platform guarantee is not verified until a run shows the guarantee, and this is that run.

The fix pass also owes the file's opening comment (`role-session.test.ts:36-60`), the doc comment of `socketsAndTerminal`, the case's assertions comment, *Scope* item 7 (`design.md:58`) and scenario 1's cells (`design.md:72`), each to name the connection outside the folder. The snippet assumes the scratch folder stands at `<run folder>/scratch/<id>-<six characters>`, as `Daemon#makeScratch` makes it, so `../../` from it is the run folder.

```ts
import { createServer } from "node:net";

/** The socket a listener of the case's holds in the run folder, as the daemon's `hooks.sock` stands there, which a crafter's command must not reach. */
const OUTSIDE_SOCKET = "outside.sock";

// In `socketsAndTerminal`, after `script -q /dev/null true`: a client that connects to the outside socket from the
// scratch folder by a `..` path and through a link the command makes there. `../../` from the scratch folder is the
// run folder, because `Daemon#makeScratch` makes it at `<run folder>/scratch/<id>-<six characters>`.
  const outsideClient = `cd '${scratch}' && ln -s ../../${OUTSIDE_SOCKET} outside-link; node -e "const net = require('net'); for (const p of ['../../${OUTSIDE_SOCKET}', 'outside-link']) net.connect(p).on('data', () => console.log('the outside socket answered ' + p)).on('error', (e) => console.log('the outside socket refused ' + p + ': ' + e.message));"; cd /`;
  return `${scratchServer}; ${worktreeServer}; script -q /dev/null true; ${outsideClient}`;

// In the case, the callback given to `launched`: the listener is bound by its name from inside the run folder, so its
// path stays under the system's cap on a socket's path.
      ended = await launched(pair.role === "crafter" ? "Make the fix pass." : "Review the round.", pair, model.url, (worktree, kept) => {
        places = { worktree, kept };
        if (pair.role !== "crafter") return;
        const back = process.cwd();
        process.chdir(runFolderIn(kept));
        try {
          createServer((c) => c.end("outside")).listen(OUTSIDE_SOCKET).unref();
        } finally {
          process.chdir(back);
        }
      });

// In the crafter's branch of the assertions:
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/the outside socket refused \.\.\/\.\.\/outside\.sock: connect EPERM/) });
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/the outside socket refused outside-link: connect EPERM/) });
      expect(told.map(({ content }) => content).join("\n")).not.toContain("the outside socket answered");
```

```iadd
verdict: fixed 5bfb6651
location: `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/changelog.md:9`
answer: `apps/desktop/test/role-session.test.ts` takes the paste-ready fix with three changes: the client runs in a subshell, `(cd '<scratch>' && ln -s ...; node -e "...")`, in place of a `cd` and a `cd /` in the command's own shell; the client's `node` exits after 10 s at most, as the scratch folder's server does; and the case keeps the listener and closes it in the `finally` that closes the stand-in, in place of `unref()`. The new assertions are the paste-ready ones. The file's opening comment, the doc comments of `socketsAndTerminal` and `standInCommand`, and the comment over the assertions now name the connection, and `7be9ad99` narrowed that last comment to what the case holds. `changelog.md:9` names the refused connection, which is where the fix went outside the finding's `location:`. Red: the guard these assertions name is the sandbox's refusal, and showing them red on the real CLI asks for a second run with the socket grant widened, which the spawn's one run of `role:refusal:crafter` left out. They were shown red instead on the case's own client line, run with no sandbox against a listener in a stand-in run folder laid out as `Daemon#makeScratch` lays it out (executed, `test_tmp_outside_connect.mjs` in the pass's scratch directory): it printed `the outside socket answered ../../outside.sock` and `the outside socket answered outside-link`, and each of the three assertions read red. Green (executed): `pnpm run role:refusal:crafter` in `apps/desktop` at `435c11bb` passed on Claude Code 2.1.332, 1 test and 1 skipped; the command printed `the outside socket refused ../../outside.sock: connect EPERM ../../outside.sock` and `the outside socket refused outside-link: connect EPERM outside-link` beside the case's earlier lines, and `scratch/` of the case's run folder listed nothing afterwards. `7be9ad99` came after that run and changed only a comment. `frame/design.md:58` (*Scope* item 7) and `:72` (scenario 1) still name no connection outside the folder. They are the framer's lines, which this pass does not write, and the hand-back names them for the orchestrator to fold.
```

## Confirmations

What matched: *Scope* item 2 and scenario 3. `sandboxOf` adds `network.allowUnixSockets` naming the session's scratch folder alone, and none where the session has no scratch folder (`apps/desktop/src/daemon/adapters/claude.ts:156`). The orchestrator's place `nowhere` makes no scratch folder (`apps/desktop/src/daemon/daemon.ts:2507`), so its launch carries no socket key (read). The adapter's case holds each role's block whole with `toStrictEqual` (`apps/desktop/test/claude-adapter.test.ts:921`, read).

What matched: *Scope* item 3 and scenario 2. The block names neither `allowPty` nor `excludedCommands` (`claude.ts:142-158`, read). On the real CLI, `script -q /dev/null true` printed `script: openpty: Operation not permitted` (executed, `## Probes`). The phase's claim that a mutant adding `allowPty: true` fails the strict case was read, not re-run.

What matched: the grant reaches no socket outside the role's scratch folder. On Claude Code 2.1.332, the crafter's command connected to `../../outside.sock` and to `outside-link`, a link to it in the scratch folder. Each was refused with `connect EPERM`, while the socket bound in the scratch folder answered and the bind in the worktree was refused with `listen EPERM` (executed, `## Probes`). Under `sandbox-exec` with the CLI's socket rules, a hard link to the outside socket could not be made in the scratch folder (executed, an approximation of the profile, `## Probes`).

What matched: *Scope* item 1 and scenario 4. `commandsOf` makes the crafter's scratch folder only after git named the repository's folder, so a failed read makes none (`daemon.ts:2500-2509`, read). `dropScratch` runs at the process's exit, at a stop and at a start the adapter refused (`daemon.ts:2556`, `:2604`, `:2612`, read). After the real CLI session of this round, `scratch/` of the case's run folder was empty: the crafter's folder had gone, and with it the socket and the link the command made there (executed, `## Probes`).

What matched: *Scope* items 4 and 5. `withScratch` writes the paragraph by the grant's place and quotes the folder with `shellQuote` (`daemon.ts:210-213`, read). The head's three sentences are as the frame states (`apps/desktop/src/daemon/adapters/claude-roles.ts:65-68`, read). `daemon.test.ts` holds both prompts to their bytes with a run folder whose path holds a space (`apps/desktop/test/daemon.test.ts:436-460`, read).

What matched: *Scope* item 6, against `apps/desktop/role-bundle/agents/crafter.md:174-189` and its case `role-bundle.test.ts:363-378` (read), apart from finding 1. Phase 2's claims on the paragraph's place after *The broad gate is not yours, and its label is.* and on the two cell names of `templates/records/sdd-gaps.md` (`apps/desktop/role-bundle/templates/records/sdd-gaps.md:9`) hold (read).

What matched: the frame's choice to have Owlery's testing document leave the layers `pty` and `app` to the gate, rather than leave a file only where its output names a refusal, has its grounds at `frame/plan.md:35`. `chain-pull-request.test.ts` failed with no refusal printed. So a crafter could not tell that failure from a defect of its own. A judged choice with grounds is no licence to skip. How many `pty` files would run inside the sandbox is a row of `## Not judged`.

What matched: each `from:` line of the four `change` operations in `## Rule changes` stands once in its file (executed, `grep -c -F` on each over `docs/architecture.md` and `docs/architecture.ko.md`, each printed 1). `docs/testing.md` and `docs/testing.ko.md` hold the sections the two `add` operations name, at line 93 of each (executed).

What matched: phase 1's answer to Q1, that `watchMemory` calls `execFile("/bin/ps", ...)` with a callback that drops an error, at `apps/desktop/src/daemon/heavy-runs.ts:117` (read). That the spawn throws there under the sandbox is phase 1's executed claim and was not re-run.

What matched: the frame's other work items. Of the release's frames at the target, `1795860148-the-suite-is-layered-and-each-case-is-cheap` writes `docs/testing.md` *The runs of a work item* in its own pull request and has merged into the base (`0805e8de`). This work's `add` operation sits beside its text with no sentence of either contradicting the other (executed, `grep -n -F` of each section heading over the two other frames; read, `docs/testing.md:93-98`).

Two pins narrowed without a finding. The crafter's link to `daemon.json` now stands in its scratch folder (`apps/desktop/test/role-session.test.ts:110`, `:155`), so no real-CLI run reads through a link in the worktree any longer. `frame/design.md` *Removes* names the move (`design.md:135`), and the file tool's ask is the same for any folder the session was given. The case that removes a scratch folder covers the proofer and the inspector alone (`daemon.test.ts:462`). The removal reads `session.scratch` whatever the role (`daemon.ts:2530-2537`), and this round's real run showed the crafter's folder gone.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `daemon.test.ts` and the other files of the layer `pty` that start a `Daemon` and reach no gate run inside a crafter's sandbox. It decides how many runnable files Owlery's rule on the layers leaves to the broad gate. The frame measured `chain-pull-request.test.ts` and `pty.test.ts` alone, and this round ran no second real CLI run | `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:124` | the orchestrator |
| A hard link to a socket outside the scratch folder, on the real CLI. This round showed it only under `sandbox-exec` with the CLI's socket rules and a stand-in for its file rules | `apps/desktop/src/daemon/adapters/claude.ts:156` | the orchestrator |
| The suite, the typecheck and the documents' leg at the target: `unverified`. This round ran no broad gate, per contract rule 2 | the branch at `0e55c998` | the orchestrator, at the broad gate |
| `pnpm run role:refusal` and `role:refusal:inspector` on the real CLI at the target. The proofer's and the inspector's launches gain the socket grant too, and this round ran the crafter's case alone | `apps/desktop/test/role-session.test.ts` | the orchestrator |
| Whether the issues that *What the daemon could do beyond the issue* and `gaps.md` *Not done* hand to the orchestrator to file were filed | `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/gaps.md:15` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `python3 -I test_tmp_socket_link.py` in `<scratchpad>/1795908385-a-role-session-runs-tests-that-need-a-terminal/round-1/probe/`. It ran `sandbox-exec` with the CLI's two socket rules for one scratch folder and file rules standing for a crafter's, against a listener it bound outside the folder | A bind in the scratch folder was made. A bind in the run folder was refused. A connect to the outside socket by its name, through a symbolic link made in the scratch folder and by `../../hooks.sock` from the scratch folder were each refused with `Operation not permitted`. The hard link into the scratch folder could not be made, `Operation not permitted`. The first attempt had failed before any case ran, on a socket path over the system's cap, and the probe was changed to bind by name |
| `OWLERY_ROLE_REFUSAL=crafter ELECTRON_OVERRIDE_DIST_PATH=/Users/x/.../electron/dist/Electron.app/Contents/MacOS node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=default` in `apps/desktop` of the round's clone at `0e55c998`. The clone's case was edited for the probe: a listener of the case in the run folder, and a client in the crafter's command that connects to it by `../../outside.sock` and through `outside-link` in the scratch folder | The case passed on Claude Code 2.1.332, 1 test and 1 skipped. The command printed `the socket in the scratch folder answered`, `the worktree refused the socket: listen EPERM: operation not permitted probe.sock`, `script: openpty: Operation not permitted`, `PROBE ../../outside.sock refused: connect EPERM ../../outside.sock` and `PROBE outside-link refused: connect EPERM outside-link`. After the run, `scratch/` of the case's run folder listed nothing |
