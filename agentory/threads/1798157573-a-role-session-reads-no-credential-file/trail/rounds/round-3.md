# Review round 3: 1798157573-a-role-session-reads-no-credential-file

```aicd
target: 52ecf238c, fixes 7db594c2a..52ecf238c
```

`<scratch>` is this round's scratch folder. Every probe ran over files with made-up content under a home of its own, and none opened a credential of the machine. Round 2 left no finding, so this round answers the four sentences for which the inspection withheld its verdict at `7db594c2a`, and reads what the fix wrote beside them.

## Findings

### 1. The changelog offers a committed `.yarnrc` line without saying that it changes Yarn for everybody in the repository and drops the repository's own registry settings

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798157573-a-role-session-reads-no-credential-file/changelog.md:9`
evidence: executed `bash <scratch>/test_tmp_yarn.sh`, `bash <scratch>/test_tmp_yarn2.sh`, `git grep -n -F -e 'yarnrc' -- docs apps/desktop/src apps/desktop/role-bundle agentory/threads/1798157573-a-role-session-reads-no-credential-file`
```

Why it matters: the line becomes the release note, and a person whose crafter cannot run a nested `yarn` follows it. It says that a `.yarnrc` committed in the repository "also keeps Yarn 1 from reading any `.npmrc` there, for you as well". Two things are missing, and each costs the person something.

- **Who it changes.** "For you as well" names the reader alone. A committed file changes Yarn 1 for each person who works in the repository and for its checks.
- **What it drops.** Yarn 1's own help says that the flag stops it from detecting "yarnrc and npmrc files". In the probe, a planted repository named one registry in its `.yarnrc` and another for a scope in its `.npmrc`. `yarn config list` showed both. With the line in the repository's `.yarnrc`, it showed neither, and the registry was the public one. A team with a private registry would then fetch from the public one, or fail to install.

The same line in the home's `.yarnrc` reaches a nested `yarn` too: `yarn outer`, whose script calls `yarn t`, ran whole with the home's `.npmrc` refused. It commits nothing and changes Yarn 1 for that person alone, and it drops the same settings. The changelog does not offer it.

The search printed the changelog's line alone, so the snippet covers each statement it found. It is a search on one word, and so a sample. `frame/design.md` and both editions of the rule do not offer the `.yarnrc` way.

```text
changelog.md, in place of "A `.yarnrc` committed in the repository that holds `--no-default-rc true` does, and it also keeps Yarn 1 from reading any `.npmrc` there, for you as well.":
A `.yarnrc` that holds the line `--no-default-rc true` does. In your home it changes Yarn 1 for you alone, in every repository. Committed in a repository, it changes Yarn 1 for everybody who works there and for its checks. Either way Yarn 1 no longer uses a registry or a login that an `.npmrc` or a `.yarnrc` names, the repository's own among them, so do not add it where your packages come from a private registry.
```

```aicd
verdict: fixed ab60cb096
answer: The round's text is taken word for word. It says whom the line changes in each of its two places, what it drops, and where not to add it.
```

## Confirmations

What matched: whether the change does what the issue asks. The fix changes no place of the list and no code that gives it to a launch: outside the texts, the range holds one constant of the head.

What matched: whether what worked before still works. With the home's `.npmrc` refused, `yarn run t` of Yarn 1.22.22 ended with exit 1 and `EPERM`, and `yarn --no-default-rc` ran the script. Where the home holds no `.npmrc`, Yarn 1 ran it with no flag, as "while the home holds an `.npmrc`" says.

What matched: whether the tests protect the change. The diff touches no seam. The two cases of `apps/desktop/test/claude-roles.test.ts` hold the head's sentence word for word, one of them for each pair.

The four sentences of the inspection are mended. The changelog no longer says that npm, pnpm and Yarn 1 behave alike, its title promises the usual places alone, and its list names what `.npmrc` and Docker's `config.json` hold in place of every registry. Both editions of the rule and the comment in `apps/desktop/src/daemon/credential-places.ts:30` say that the logins serve a command only for a server on this machine.

The other rewritten sentences hold against the list and the launch. "But for what this paragraph says is given back" is what `commandReads` gives back. "The config folder your login shell names and the folder of each account you had added to Owlery when the session started" is what `commandsOf` and the adapter name. "Is told to say so" is what the head does. The Korean edition says the same as the English in each rewritten sentence, the versions of the package managers among them. Each `to:` text of `## Rule changes` stands once in its document, word for word. Each package manager the rule dates was run again at the version it names, under a profile of this round's own, and each did what the rule says. The build's output of the runs in Claude Code 2.1.341's sandbox was read for the same.

The head's sentence on Yarn is worth its place in every prompt. The sentence after it tells a role not to work around a refusal. So without it, a crafter in a repository on Yarn 1 whose person keeps an `.npmrc` would run no script, and would report every test as a step it could not take. A role that uses no Yarn is asked for nothing by it, and it names Yarn 1, so a role on a later Yarn is not told to add the flag. It can be followed as written: the flag works before the script's name and after `run`, a script's commands typed by hand ran with it, and `yarn --no-default-rc tool` ran a program of `node_modules/.bin`. In a repository that pins a later Yarn by `yarnPath`, a plain `yarn` ran the later one with the `.npmrc` refused and needs no flag. With the flag, the installed Yarn 1 ran in its place, which matters only to a role that adds the flag where the sentence does not ask for it.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` it still holds the life of the headless role sessions, and the range does not touch it.

One subject: `apps/desktop/test/role-session.test.ts` it still holds the runs of a role session on the real path, and the range does not touch it.

The case `apps/desktop/test/role-session.test.ts:743`, which `case-candidates.mjs` names `gated`, stands: the five `role:refusal` scripts open its gate, and no case without the real CLI can show the system's refusal.

Finding 1 stands on no chain. It is the first finding on that sentence, which this range wrote, and it names no earlier finding by `reopens:` or `recurs:`. It is located in the work item's records alone, so it counts toward neither signal of convergence.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_yarn.sh` | Yarn 1.22.22, a planted home and project, under `sandbox-exec` with the home's `.npmrc` refused and no network. No `.npmrc` in the home: exit 0. Refused: `yarn run t` exit 1 with `EPERM`; `--no-default-rc run t`, `--no-default-rc t` and `run --no-default-rc t` exit 0; `t --no-default-rc` exit 1; a script that calls `yarn` itself exit 1. With the line in the repository's `.yarnrc` or in the home's, the script that calls `yarn` itself exit 0. |
| `bash <scratch>/test_tmp_pnpm.sh` | npm 10.9.2, pnpm 10.33.0, pnpm 11.29.1 and the program of pnpm 12.30.1, with the home's `.npmrc` readable and refused: each ran the script, exit 0. With it refused, each pnpm printed one warning that names the file. |
| `bash <scratch>/test_tmp_yarn2.sh` | `yarn config list` showed the registries of the repository's `.yarnrc` and `.npmrc` without the line, and only the public registry with it, in either `.yarnrc`. By hand: `yarn --no-default-rc t && echo OUTER` exit 0, `yarn --no-default-rc tool` exit 0. With `yarnPath` set, plain `yarn t` ran the pinned program and `yarn --no-default-rc t` ran Yarn 1. |
