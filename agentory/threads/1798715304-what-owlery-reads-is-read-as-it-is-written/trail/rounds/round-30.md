# Review round 30: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: b7bbf60dc against 20d5c14d2
```

This round reviews phase 1 (#2099) alone. `20d5c14d2` is the commit of the frame of all six phases, on the base of the release.

In the tables below, `<probe>` is a script of this round in its scratch folder. It runs the units of the target, bundled, each shell under a home of its own. Where a row names the base, the same script ran the units of `20d5c14d2`. fish 4.10.0, nushell 0.118.0 and elvish 0.21 are the unpacked programs the frame and the build left in their scratch folders. The other shells are the Mac's.

## Findings

### 1. A key in an alias of `claude`, or in what a login shell prints as an error, is shown, stored, and handed to the next agent, whose records are committed

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/claude-in-shell.ts:127`, `apps/desktop/src/daemon/claude-in-shell.ts:151`, `apps/desktop/src/daemon/claude-in-shell.ts:170`, `apps/desktop/src/daemon/chain/taken-back.ts:32`, `docs/architecture.md:150`, `docs/architecture.ko.md:150`
evidence: executed `node <probe>` over eight aliases and four broken configurations (rows 1 and 2 of Probes); read `apps/desktop/src/daemon/daemon-role-sessions.ts:588`, `apps/desktop/src/daemon/stage-outcome.ts:99`, `apps/desktop/src/daemon/chain/step.ts:601`, `apps/desktop/src/daemon/chain/prompts.ts:329`, `apps/desktop/src/daemon/chain/prompts.ts:368`
```

Why it matters: `shownAlias` takes out the value of a `NAME=value` alone. These aliases kept their key whole in the sentence:

- tcsh: `setenv ANTHROPIC_API_KEY sk-SECRET; ~/bin/claude`. tcsh and csh set a variable in this form, and this work is the first that starts anything there.
- fish: `set -x ANTHROPIC_API_KEY sk-SECRET; command claude`, fish's own form.
- zsh and bash: `claude --api-key sk-SECRET`, `claude --settings '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-SECRET"}}'` and `claude --header "Authorization: Bearer sk-SECRET"`.

The sentence of a shell that refused the line leaks too. A `.zshrc` that holds `set -x`, exports a key and then ends printed `export ANTHROPIC_API_KEY=sk-SECRET` into it, so not even `NAME=value` is taken out there.

Where the sentence goes: the adapter rejects with it, the session keeps it as its `error`, and `sessionFailure` makes it the stage's `failure`, which the daemon stores and the window draws. That much stays on the person's Mac. But `failedPass` reads the failure of the last fix pass or frame stage, and `stoppedLine` writes it into the prompt of the next one: "The chain's last pass stopped: … Read why before you hand back your answer." The person mends the alias, as the sentence tells them to, and starts the chain again. The crafter's session then holds the key, the model's provider gets it, and the crafter writes the `answer:` lines and the commits that go to GitHub. The same line stands in the prompts of the comments' pass, the merge pass and a failed check's pass. This route was run at the last two units and read at the others. No run had a model quote the key into a commit.

At the base the sentence held nothing the shell printed, so the work opens the route. H2 of `frame/design.md` asks for the shell's answer in the sentence, and the build's phase record names the form that is shown as a choice.

No pattern takes out every form of a key. So the fix shows an alias's text only where it is one path, and hands no agent what a shell printed as an error. The person reads that part in the window. The person can read their alias with `alias claude`. `shownAlias` and `ALIAS_CHARS` go. The sentence for a function stays. What the replaced lines handled is kept: a long text and a `NAME=value` no longer appear at all. The fix pass also owes the cases of `apps/desktop/test/claude-in-shell-reads.test.ts` and `apps/desktop/test/claude-in-shell.test.ts` that pin an alias's text, with the forms above as rows that must not show `sk-SECRET`, and a case of `failureForAgent` in `apps/desktop/test/taken-back.test.ts`. H2 follows by the orchestrator's hand.

```ts
// claude-in-shell.ts, in parseLookup
const says = held === "function" ? "a function" : file === undefined ? "an alias that holds more than the path of a file" : `the alias "${held.alias}", which names no file you can run`;

// claude-in-shell.ts, beside refusedSays, whose sentence it reads
/** A failure without the end of what a login shell printed as an error, which can hold a key of the person's: the window shows it, and no agent is handed it. */
export function withoutShellError(failure: string): string {
  return failure.replace(/ and printed this as an error: .*$/su, " and printed an error, which the person reads in the window");
}

// chain/taken-back.ts, in failureForAgent, with withoutShellError imported from "../claude-in-shell"
return alone === null ? null : withoutPassOver(withoutCopies(withoutShellError(alone)));
```

```text
docs/architecture.md, in place of "It leaves out each value the alias gives as `NAME=value`, which may be a key.":
It shows no text of an alias that holds more than a path, since the text may hold a key.
And after "the failure holds the end of what the shell printed as an error and its exit code": , of which an agent of the chain is handed the exit code alone,

docs/architecture.ko.md, in place of "별칭이 `이름=값`으로 준 값은 키일 수 있어서 문장에 넣지 않습니다.":
경로보다 많은 것을 담은 별칭의 글자는 키가 들어 있을 수 있어서 문장에 넣지 않습니다.
And after the sentence on what the shell printed as an error:
셸이 오류로 찍은 것은 창에만 보이고, 체인의 에이전트에게는 종료 코드만 넘깁니다.
```

```aicd
verdict: fixed abb3a6857b39e5fcdde8b012e09cc2b7af9a7d08
answer: A sentence shows an alias's text only where it is one path that names no file the person may run. Of any other alias it says that Owlery cannot read it as the path of one file, and names the command that shows it: `type claude`, or `which claude` in tcsh, csh and nushell. Nothing a shell printed as an error stands in any sentence. The sentence gives the exit code or the signal and a command that prints ok where the shell runs a line, which was run in zsh, bash, tcsh, csh, fish and nushell. It goes further than the paste-ready fix, by the orchestrator's word: the sentence of a stage holds no error text at all, so `withoutShellError` has nothing to take out, `taken-back.ts` is unchanged and `failureForAgent` got no case. H2, S6 and *Scope* 4 of the frame are rewritten, with a row in *Judgments of the run*. What the replaced lines handled: the value of a `NAME=value` and a text over 200 characters are dropped, since no such text is shown; the colours and the length of an error are dropped with the error; the exit code, the signal and the system's error for a shell that never started are kept, held by "says of a shell that refused the line" in `claude-in-shell-reads.test.ts`. Each form the round names stands in "shows no text of an alias that holds more than a path", for each kind of shell that is asked, and in "shows no key a person's files hold" in the Mac's zsh, bash and tcsh. The way to the next agent is "keeps, shows and hands the next framer no key" in `chain-frame.test.ts`: with a real zsh, a key in an alias and a key a traced shell prints reach neither the daemon's files, nor a message to the window, the inbox among them, nor the next framer's prompt, which holds the sentence itself. The prompts of a fix pass, of a comments' pass, of a merge pass and of a failed check's pass take the same stored failure through `failedPass`, which was read. No mutant survived. Two lines of `trail/phases/phase-1.md` are false of HEAD: that the sentence holds the last 400 characters of the error, and that it shows an alias's text cut at 200 characters with each value left out; so are the rows of its table on the alias that sets a key and on the script that prints an error. Cases that drive another program: none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with text; none in `apps/desktop/test/claude-in-shell.test.ts`: a shell the case starts and whose end it waits for; `apps/desktop/test/chain-frame.test.ts` "keeps, shows and hands the next framer no key": each next start of the chain stands on the stage before it having failed with its sentence, shown reached by the wait for the stopped chain in the inbox, and the read of the daemon's files stands on the daemon having closed, shown reached by the wait for its close.
location: `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`, `apps/desktop/test/chain-frame.test.ts`, `apps/desktop/test/claude-in-shell-reads.test.ts`, `apps/desktop/test/claude-in-shell.test.ts`
```

### 2. The documents still say that a setup command runs in the login shell, and nothing but the release note tells a fish user that their words are now read by `/bin/sh`

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:386`, `docs/architecture.ko.md:386`, `README.md:53`, `README.ko.md:53`
evidence: executed `git grep -n -i "login shell\|로그인 셸" -- README.md README.ko.md docs`, and `node <probe>` with a setup line of fish (row 6 of Probes)
```

Why it matters: the paragraph this work adds at `docs/architecture.md:150` says that a setup's pane and a ready worktree's setup, under a shell that is no POSIX shell, run in `/bin/sh`. Line 386 of the same document still says that the command runs "in the person's login shell as a terminal pane's process does". Both cannot hold for fish. The Korean edition holds the same pair.

A person meets it. The line `set -x SETUP_MODE ci; echo "mode=[$SETUP_MODE]"` printed `mode=[ci]` under fish at the base. At the target it prints `mode=[]` and exits with 0: `/bin/sh` reads `set -x` as "print each command". So a setup of the person's own that worked in fish can now read as "succeeded" with its variables unset. `changelog.md` says that such a command has to be written anew, which is true. `README.md:53` is where a person reads how to write one, and it says only "through your login shell".

A person whose shell is zsh, bash, sh, ksh, dash, mksh or yash loses nothing: their setup's command is started with the same words as at the base, so `nvm` and the other functions of their shell files still stand.

The search is a sample. Its other lines about a setup, `README.md:65`, `README.md:63` and `docs/architecture.md:422`, stay true, since the login shell still starts first.

```text
docs/architecture.md:386, in place of "in the person's login shell as a terminal pane's process does":
through the person's login shell, which reads it itself where it is a POSIX shell and otherwise hands it to `/bin/sh` ([Agent adapters](#agent-adapters))

docs/architecture.ko.md:386, in place of "터미널 칸의 프로세스처럼 사람의 로그인 셸에서":
사람의 로그인 셸을 거쳐(POSIX 셸이면 그 셸이 직접 읽고, 아니면 `/bin/sh`에 넘깁니다, [에이전트 어댑터](#에이전트-어댑터))

README.md:53, after "A command that runs several steps names a script of the repository's, such as `./scripts/setup.sh`.":
Where your login shell is fish, tcsh, csh or nushell, `/bin/sh` reads the command, with what your shell exports, so write it in the words of `sh`.

README.ko.md:53, after the sentence on `./scripts/setup.sh`:
로그인 셸이 fish, tcsh, csh, nushell이면 그 셸이 내보낸 값을 가지고 `/bin/sh`가 명령을 읽으므로, 명령은 `sh`의 문법으로 적습니다.
```

```aicd
verdict: fixed 3a3c1e0bcf3ed304b1aaa414221a0028aa3a6438
answer: The four places read as the record gives them. The settings say it too, under the field where the person types their own command: "If your login shell is fish, tcsh, csh or nushell, /bin/sh reads it." `docs/design.md` and its Korean edition describe that hint and follow. The change of the view owes a screenshot run of `settings` and `settings-setup`, a row of `gaps.md` for the orchestrator. The evidence command prints, in both editions, these places besides the ones this work wrote, each of which stands: `README.md` 32, how `claude`, `git` and `gh` are found; 63, when the ports are set; 65, that a ready worktree's command goes through the login shell, which holds in every shell; `docs/architecture.md` 86, 162, 217, 308, 316, 422 and 773, on the `PATH`, the names, the config folder and the environment that shell gives, and not on who reads a command; `docs/design.md` 629 and 724, on the stand-ins of the screenshot run; `docs/testing.md` 47, 69 and 88, on the suite's stand-ins. The break that takes the sentence out of the settings is red. Cases that drive another program: none in `apps/desktop/test/view-repository-setup.test.ts`: a text.
location: `apps/desktop/src/renderer/view/repository-setup.ts`, `apps/desktop/test/view-repository-setup.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 3. A login shell whose files hang is never given up: the 10 seconds end nothing where the shell is a real zsh, bash, tcsh or csh

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/login-shell.ts:95`, `apps/desktop/src/daemon/claude-in-shell.ts:178`
evidence: executed `node <probe>` with shell files that sleep 12 seconds and a limit of 2 seconds, at the base and at the target, and again with `killSignal: "SIGKILL"` (rows 3 and 4 of Probes)
```

Why it matters: at its limit `execFile` sends SIGTERM and then waits for the process to exit. An interactive zsh, bash and tcsh ignore SIGTERM. With a limit of 2 seconds and files that take 12, the lookup and the read of the `PATH` answered after 12 seconds. With files that never end, such as one that waits on a network folder, they never answer. The role session stays at its start, and each gate, push and `gh` call that asks `commandEnvironment` waits for good behind the one promise `ShellPath` keeps. No sentence is ever said, though H2 has one for it ("No end within the limit: as today").

zsh and bash gave the same at the base, so "as today" is true of them. tcsh and csh are new to it. The cases that hold the limit, in `apps/desktop/test/claude-adapter.test.ts` and `apps/desktop/test/login-shell.test.ts`, use a script that `sleep` replaced, which SIGTERM ends, so none shows it.

With SIGKILL the same shells were given up at 2.0 seconds with today's sentence. The shell holds nothing Owlery needs at that point. A command its files had started goes on until it ends by itself, as under fish today.

```ts
// login-shell.ts and claude-in-shell.ts, in the options of each execFile
timeout: timeoutMs,
// An interactive zsh, bash or tcsh ignores SIGTERM, and execFile answers only once the shell is gone.
killSignal: "SIGKILL",
```

```ts
// login-shell.test.ts, beside the case of the wait; precondition: /bin/zsh, which every Mac holds
it("gives up on an interactive shell whose own files do not end, which ignores a request to end", async () => {
  const home = folder();
  writeFileSync(join(home, ".zshrc"), "sleep 60\n");
  expect(await loginPath({ SHELL: "/bin/zsh", HOME: home, PATH: "/usr/bin:/bin" }, 2000)).toBeNull();
}, 30_000);
```

```aicd
verdict: fixed ae19adf643c9b4737e15aef5bc105b9cc04e39ad
answer: Both lookups end the shell with SIGKILL at the limit. They are the only starts of a login shell of this work that a limit ends by one signal: a pane has no limit, and a ready worktree's setup already ends each group of the shell with SIGKILL. A case for each lookup has a real `/bin/zsh` wait ten minutes in its own file, and ended at one second; with SIGTERM in its place both ran into the case's bound. With the adapter and `loginPath` as the daemon uses them, a zsh whose file sleeps was given up at 10 seconds each time. What the shell's file had started goes on by itself, since only the shell is ended: the hand-back names it. Cases that drive another program: none in `apps/desktop/test/login-shell.test.ts` and `apps/desktop/test/claude-in-shell.test.ts`: a shell the case starts and whose end it waits for.
location: `apps/desktop/test/login-shell.test.ts`, `apps/desktop/test/claude-in-shell.test.ts`
```

### 4. One failed read of the login shell's `PATH` is kept for the daemon's life, so every gate and every call of `gh` runs on the app's own `PATH` until Owlery's background process is started again

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/login-shell.ts:108`, `apps/desktop/src/daemon/daemon-pull-request.ts:179`, `apps/desktop/src/daemon/daemon-pull-request.ts:285`
evidence: executed `node <probe>` with a shell that fails once and answers after (row 5 of Probes); read `apps/desktop/src/daemon/daemon-gate.ts:388`, `apps/desktop/src/daemon/gate.ts:46`, `apps/desktop/src/daemon/chain/failed-gate.ts:50`
```

Why it matters: a login shell that is slower than 10 seconds once, on a loaded machine or while the person edits its files, leaves `null` in `ShellPath.asked`. The probe mended the shell, and `read()` still gave `null` while a new ask gave the `PATH`. From then on `gh` is not found. Worse, a broad gate starts its command on the `PATH` the app was started with and says nothing of it: `pnpm` is not found, the command exits with 127, and `failedAlone` reads that as a failure of the work and hands it to a crafter. The way out is to end the background process, which no sentence names. The lookup of `claude`, beside it, asks again after a failure.

The base kept a failed read too. The change belongs here because this work moved the read into a class of its own and gave the failure its first sentence, and because it is small. A shell that never answers would be asked again at each poll, so the fix asks no sooner than a minute after a failed read.

```ts
/** How soon after a read that gave no `PATH` the shell is asked again: the polls of the pull requests read it too, and a shell that hangs costs each ask its whole limit. */
const ASK_AGAIN_MS = 60_000;

// in ShellPath
private failedAt: number | null = null;

read(): Promise<string | null> {
  if (this.failedAt !== null && Date.now() - this.failedAt >= ASK_AGAIN_MS) {
    this.failedAt = null;
    this.asked = undefined;
  }
  return (this.asked ??= loginPath(this.env).then((path) => {
    this.missing = path === null;
    this.failedAt = path === null ? Date.now() : null;
    return path;
  }));
}
```

The doc comment of `ShellPath` ("kept, also where the shell gave none") and the two comments of `daemon-pull-request.ts` that say the shell is asked once follow. A case asks a shell that fails, mends it, moves the clock by a minute and reads the `PATH`.

```aicd
verdict: fixed ae19adf643c9b4737e15aef5bc105b9cc04e39ad
answer: A read that gave no `PATH` stands for a minute, and the first read after that asks the shell again; a `PATH` once given is kept for the daemon's life. While the shell is asked again, `noGhSays` still says that it gave none. The comments of `ShellPath` and the two of `daemon-pull-request.ts` follow. The case moves a clock of its own and is red with the answer kept for good, with it asked at each read, and with `noGhSays` forgetting the last answer during the ask. Cases that drive another program: none in `apps/desktop/test/login-shell.test.ts`: a shell the case starts and whose end it waits for.
location: `apps/desktop/test/login-shell.test.ts`
```

### 5. In ksh, a `claude` on `PATH` in a folder whose name holds a space is told as an alias

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/claude-in-shell.ts:142`, `apps/desktop/src/daemon/claude-in-shell.ts:86`
evidence: executed `node <probe>` with `/bin/ksh` and homes with and without a space, and again with the change below (row 7 of Probes)
```

Why it matters: ksh quotes the path that `command -v` prints where it holds a space or an apostrophe. `posixHeld` compares the quoted text's folder with `PATH`, finds it nowhere and calls it an alias. No session starts, and the person reads that the shell "answers claude with the alias "…/k space/bin/claude"", while no alias stands. The base started none there either, and said that claude was not found. The other shells of the probe find `claude` in such a folder.

```ts
// parseLookup, in place of the first line of its body
const printedCli = markedLine(printed, "cli");
if (printedCli === undefined) return undefined;
const shell = shellOf(env);
const kind = kindOf(shell);
// ksh quotes the path it answers with where a shell would read a character of it.
const answer = kind === "ksh" ? unquoted(printedCli) : printedCli;
```

With this change the probe found the file in the folder with a space, read ksh's alias of `~/.claude/local/claude` as before, and told an alias with an option and one whose file is gone as before.

```aicd
verdict: fixed abb3a6857b39e5fcdde8b012e09cc2b7af9a7d08
answer: The lookup takes ksh's quoting off its answer before it reads it as a path or as an alias. `13963b5fe` keeps what the replaced line also read, an answer that opens with `alias claude=`, as another ksh prints it. What the replaced line handled: that form, held by a new line of "reads an alias as each kind of shell prints it"; an alias's text alone, a file whose folder is on `PATH` and a function, held by that case and by S5's; no answer, whose break survived until "says that claude was not found" took ksh in, and is red now. The new case has a folder with a space and one with an apostrophe. In the Mac's own ksh a `claude` in a folder with a space, an alias and no `claude` were each answered as they are. Cases that drive another program: none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with text.
location: `apps/desktop/test/claude-in-shell-reads.test.ts`
```

### 6. Cases the work adds give the shell 10 seconds, where the suite waits 30 for a state

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/login-shell.test.ts:92`, `apps/desktop/test/login-shell.test.ts:112`, `apps/desktop/test/claude-adapter.test.ts:317`, `apps/desktop/test/claude-adapter.test.ts:327`
evidence: read `apps/desktop/test/login-shell.test.ts:92`, `apps/desktop/test/login-shell.test.ts:112`, `apps/desktop/test/claude-adapter.test.ts:317`, `apps/desktop/test/claude-adapter.test.ts:327`, `apps/desktop/scripts/state-bound.mjs:17`; executed `node <probe>`, whose shell slower than its limit gave `null` (row 3 of Probes)
```

Why it matters: each of these reads what a shell answers within the product's own limit of 10 seconds, and expects an answer. A shell that takes longer gives `null` or a refusal, and the case fails for the machine's load. `apps/desktop/scripts/state-bound.mjs` gives 30 seconds because the hosted runner is slower. The build saw this in `apps/desktop/test/claude-in-shell.test.ts`, whose `LOOKUP_MS` is 30 seconds "over what the shells took on a loaded machine". A shell delayed by 2 seconds passes in each, so a run on a calm machine shows nothing.

```ts
// login-shell.test.ts:92, with LOOKUP_MS = 30_000 as claude-in-shell.test.ts has it
expect(await loginPath({ SHELL: "/bin/tcsh", HOME: home, PATH: "/usr/bin:/bin" }, LOOKUP_MS)).toBe("/of/tcshrc:/usr/bin:/bin");
// login-shell.ts, so that line 112 can give the limit: constructor(private readonly env: NodeJS.ProcessEnv, private readonly limitMs = 10_000) {}, and loginPath(this.env, this.limitMs)
const given = new ShellPath({ SHELL: counting, PATH: "/usr/bin:/bin" }, LOOKUP_MS);
// claude-adapter.test.ts, the adapters of the two cases that are to answer
claudeAdapter(env, { lookupTimeoutMs: 30_000 })
```

```aicd
verdict: fixed ae19adf643c9b4737e15aef5bc105b9cc04e39ad
answer: Each read of a shell that answers takes 30 seconds in the cases of `login-shell.test.ts` and in the four adapters of the two cases of `claude-adapter.test.ts`; `ShellPath` takes its wait from its caller. Every other case the work adds or changes was read for the same: the ones of `claude-in-shell.test.ts` had 30 seconds already; `daemon-creation-issues.test.ts` expects the sentence of a shell that gave no `PATH`, which a shell ended at the limit gives too; `role-bundle-app.test.ts` and `daemon-files-app.test.ts` start the built daemon, whose limit no case can set. A limit shorter than that stands only where the limit is the case's fact. Cases that drive another program: none in `apps/desktop/test/login-shell.test.ts` and `apps/desktop/test/claude-adapter.test.ts`: a shell or a session the case starts and whose end it waits for.
```

## Confirmations

What matched: whether the change does what the issue asks. Under real fish, nushell, tcsh, csh, zsh, bash and ksh the lookup gave the path of `claude`, the shell's `PATH` and the exported names. It did so with a home whose name holds a space and an apostrophe (all but ksh, finding 5), with files that print with no line end, that read the input, and that turn on `verbose`, `echo` or `set -x`. A shell that refuses the line is told by its own words. Finding 1 is about what those words hold.

What matched: whether what worked before still works. For zsh, bash, sh, ksh, dash, mksh and yash each of the five starts is the same command, words and environment as at the base, read at `apps/desktop/src/daemon/login-shell.ts:64` against the base's `gate.ts`, `hooks.ts`, `claude.ts` and `ready-setup-run.ts`. A setup in fish's or nushell's own words stops working, which `changelog.md` says and finding 2 takes up.

What matched: whether a pane is a pane under the new start. Under a pseudo-terminal the line ran in the pane's own process, which led its session and held the terminal's foreground in zsh, bash, tcsh, csh, fish and nushell. It read a typed line, and Ctrl-C reached it. No signal was blocked, SIGINT and SIGTERM were ignored in none, and the variable that carries the line was gone.

What matched: whether the tests protect the change. The seams are the environment a line gains (`hooks.ts`, `ready-setup-run.ts`, `claude-in-shell.ts`, `login-shell.ts`), the alias's file from the adapter to a pane through `main.ts`, and the missing `PATH`'s sentence. A break of the build's claims holds each, and reading found each break on its seam. The gaps are in findings 1, 3 and 4.

What matched: whether a built-app case leans on what the suite's stand-in shell answered before. Each script a case gives as `SHELL` reads its line as the fourth word or reads no line, and `shellName` calls each of them `zsh`, so each still gets the line there. The only programs given are `/usr/bin/true`, `/bin/sh` and the machine's own shell. `true` ignores its words, and the other two keep their names. The fixtures `sample-pane.sh`, `receiver.sh`, `basics-shell.sh` and `hangup-shell.sh` are run by their own path behind the stand-in, so what they read beside `$0` still stands there. `run-folder-hold-app.test.ts` and `daemon-stop-hangs.test.ts` start a daemon with no such stand-in, and their scripts read no line.

Cases that drive another program:

- `apps/desktop/test/login-shell-pane.test.ts` "starts claude from the PATH the shell's files set", "starts the file an alias names" and "runs a setup's command of more than one line": the read of what the pane's command wrote stands on that command having written it whole, shown reached by the wait for the file at line 37, which the command renames into place
- `apps/desktop/test/role-bundle-app.test.ts` "is what the built daemon launches a Claude Code pane on the Owl Chain with": the creation of the work item stands on the lookup having answered, shown reached by the wait for System default's conversations at line 252; the read of the pane's note stands on the stand-in having written it whole, shown reached by the wait for the file at line 255, which is renamed into place; the read of the limit stands on the daemon having taken the status line, shown reached by the wait for the `accounts` message at line 271
- `apps/desktop/test/daemon-files-app.test.ts` "opens a pane through the copy's node-pty that prints its line": the reads of the pane's note and its printed line stand on the pane having written both, shown reached by the waits at lines 169 and 170
- `apps/desktop/test/daemon-creation-issues.test.ts` "says that the login shell gave no PATH where it gave none": the ask stands on the daemon being ready, shown reached by the wait for `ready`; the read of the sentence stands on the daemon's answer, shown reached by the wait for the error of that request
- `apps/desktop/test/daemon-panes-setup.test.ts` "runs the setup's command with the work item's block": the read stands on the pane having printed its line, shown reached by the wait for that output, which is the case's assertion
- none in `apps/desktop/test/login-shell.test.ts`, `apps/desktop/test/claude-in-shell.test.ts`, `apps/desktop/test/claude-adapter.test.ts`: a shell or a session the case starts and whose end it waits for, with the limit of finding 6; `apps/desktop/test/claude-in-shell-reads.test.ts`, `apps/desktop/test/claude-adapter-reads.test.ts`, `apps/desktop/test/hooks-commands.test.ts`, `apps/desktop/test/ready-setup-run.test.ts`: units called with values; `apps/desktop/test/gate.test.ts`: cases that moved out; `apps/desktop/test/built-app-gh.test.ts`: a comment; `apps/desktop/test/built-app.ts`, `apps/desktop/test/daemon-panes-claude.test.ts`, `apps/desktop/test/daemon-resume-cases.ts`: the name of a stand-in shell; `apps/desktop/test/pane-first-start.test.ts`, `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/role-session-cases.ts`: the lookup's name

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the daemon's reads of and acts on a work item's pull request, and grew by the one line that imports `ShellPath`, while the read of the shell left it.

One subject: `apps/desktop/test/built-app.ts` holds the start, the stand-ins and the end of a built app under a case, and grew by the name its stand-in shell takes.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new 20d5c14d2`:

- `gated`, `apps/desktop/test/pane-first-start.test.ts:178`: the case stands. It needs an account folder only a person has, and the work changed its lookup's name alone.
- `gated`, `apps/desktop/test/pane-memory.test.ts:258`: the case stands, for the same reason.
- `paired`, `apps/desktop/test/pane-memory.test.ts:249` with `:258`: both stand. One is a named account's folder and the other the System default's, which the login shell names.
- `unasserted`, `apps/desktop/test/daemon-panes-setup.test.ts:124`: the case stands. Its wait for `ports=41000/10/41000` is the assertion, and it fails by its bound where the line does not come.
- `unasserted`, `apps/desktop/test/pane-memory.test.ts:258`: the case stands. `paneSaves` asserts, and the case gives it the folder.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the layer app among it, and the repository-wide lint. The build labels them `unverified`, and the label is honest | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` | the broad run: the broad gate |
| The build's run on the real path, in which the built app opened a pane under fish, nushell, tcsh and zsh and the person's own `claude` drew its first screen. This round ran the lines with a stand-in and starts no `claude` of the person's | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/trail/phases/phase-1.md` | the orchestrator, who has the build's record of it |
| mksh and yash, which no run of the frame, the build or this round started. Both are handed the line as at the base | `apps/desktop/src/daemon/login-shell.ts:17` | nobody owes it: a shell of that name that fails is told by its own words |

## Probes

| Command | Result |
|---|---|
| `node <probe>`: `findClaude` over aliases that hold a key as `setenv`, `set -x`, an option, JSON, a header, `export`, `env` and a value of two lines | The key stood in the sentence in the first five and was left out in the last three |
| `node <probe>`: a `.zshrc` with `set -x`, an exported key and `exit 3`; then `stoppedLine(failedPass(…))` over a failed fix pass with the sentence of a tcsh alias | The key stood in the sentence, and the alias's key stood in the line of the next pass's prompt |
| `node <probe>`: shell files that sleep 12 s, limit 2 s | `at the base:` the lookup answered after 12.0 s in zsh and bash and 2.0 s in fish, and tcsh refused at once; `at the target:` after 12.0 s in zsh, bash and tcsh and 2.0 s in fish. `loginPath` at the target gave `null` after the same times |
| The same with `killSignal: "SIGKILL"` in both calls | 2.0 s in zsh, bash and tcsh, with "did not answer where claude is" and `null` |
| `node <probe>`: `ShellPath` over a shell that exits with 1 once and answers after | `null`, then `null` again after the shell was mended, while `loginPath` gave the `PATH`. The base keeps its one promise the same way, by reading |
| `node <probe>`: the setup line `set -x SETUP_MODE ci; echo "mode=[$SETUP_MODE]"` under fish | `at the base:` `mode=[ci]`, exit 0; `at the target:` `mode=[]`, exit 0 |
| `node <probe>`: `/bin/ksh`, `claude` on `PATH` in a folder with no space, with one, and with a slash at the end of the `PATH`'s entry | Found; told as an alias; found. With finding 5's change all three were found |
| `node <probe>`: `*Cases left out*` 1, a name fish holds and does not export | The name is not given and the exported one is, as the row says. Deferred, and nothing worked at the base |
| `node <probe>`: `*Cases left out*` 2, elvish with `claude` on the daemon's own `PATH` and without | Found; "claude was not found by the login shell". As the row says |
| `python3 <probe>`: `inLoginShell` under a pseudo-terminal in zsh, bash, tcsh, csh, fish and nushell, with a child that prints its process, its group, the foreground group and its signals, reads a line and takes Ctrl-C | In each the child was the pane's process and held the foreground, read the line and got the interrupt |
| `node <probe>`: a `.zshrc` that ends in `exec fish`; a `.tcshrc` that aliases `exec` | Each told that the shell could not run what Owlery asked, with exit code 0 and no error |
