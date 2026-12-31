// What the person's login shell answers for `claude`: the file it names, by
// `PATH` or by an alias that holds that file's path alone, with the shell's
// `PATH`, its config folder and the names that move a place of the person's
// credentials, or the sentence that says what the shell answered in its
// place. An alias is read as text. Neither an alias nor a function is run to
// find out more (docs/architecture.md, "Agent adapters").
import { accessSync, constants, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { CONFIG_DIR_VARIABLE } from "./adapters/claude-accounts";
import { CREDENTIAL_NAMES } from "./credential-places";
import { askShell, inLoginShell, kindOf, markedLine, PATH_SCRIPT, printedPath, type ShellEnd, type ShellStart, shellOf, tryLine } from "./login-shell";

/**
 * What the lookup has a POSIX shell print: what it answers for `claude`, its
 * `PATH`, the config folder it names, and the value of each name that moves a
 * place of the person's credentials (`credential-places.ts#CREDENTIAL_NAMES`),
 * each on a marked line of its own, the config folder's and a name's empty
 * where the shell holds none. A name counts whether or not the shell exports
 * it, as zsh keeps `HISTFILE`; from a shell that is no POSIX shell, `/bin/sh`
 * sees the exported ones alone.
 */
export const LOOKUP_SCRIPT = [
  `printf '\\n__owlery_cli=%s\\n' "$(command -v claude)"`,
  PATH_SCRIPT,
  `printf '__owlery_config=%s\\n' "\${${CONFIG_DIR_VARIABLE}:-}"`,
  `printf '__owlery_env_%s=%s\\n' ${Object.keys(CREDENTIAL_NAMES).map((name) => `${name} "\${${name}:-}"`).join(" ")}`,
].join("; ");

/** Whether what a shell printed holds the last line `LOOKUP_SCRIPT` prints. Without it a shell that ran past its limit answered in part, and a config folder or a name it holds would read as one it does not. */
function answeredWhole(printed: string): boolean {
  return markedLine(printed, `env_${Object.keys(CREDENTIAL_NAMES).at(-1)!}`) !== undefined;
}

/** What a shell holds for `claude` before it looks on `PATH`: an alias with its text, or a function. */
type Held = { alias: string } | "function";

/**
 * How a shell that is no POSIX shell is asked, in its own words, what it
 * holds for `claude`, and how its answer is read, by the shell's kind. The
 * `/bin/sh` that takes over sees no alias of the shell's. fish keeps an alias
 * as a function that its own description names, so the function's text is
 * read; tcsh and csh print an alias's text; nushell prints the text and
 * counts the functions of the name. A shell of any other kind is asked for
 * none.
 */
const ASKS: Record<string, { ask: string; held: (printed: string) => Held | null }> = {
  fish: { ask: `printf "\\n__owlery_definition=\\n"; functions claude; `, held: fishHeld },
  tcsh: { ask: `/usr/bin/printf "\\n__owlery_alias="; alias claude; `, held: aliasHeld },
  csh: { ask: `/usr/bin/printf "\\n__owlery_alias="; alias claude; `, held: aliasHeld },
  nu: {
    ask: `print $"(char nl)__owlery_alias=(scope aliases | where name == "claude" | get expansion | str join)"; print $"__owlery_functions=(scope commands | where name == "claude" and type == "custom" | length)"; `,
    // The `^` that marks a command outside nushell is nushell's own, as the quotes around the path are.
    held: (printed) => {
      const held = aliasHeld(printed);
      if (held !== null) return typeof held === "string" ? held : { alias: held.alias.replace(/^\^/, "").replace(/^(["'])([^"']*)\1$/, "$2") };
      return Number(markedLine(printed, "functions") ?? 0) > 0 ? "function" : null;
    },
  },
};

/** An alias on the marked line a shell's own words printed, or null where the line is empty or missing. */
function aliasHeld(printed: string): Held | null {
  const text = markedLine(printed, "alias")?.trim() ?? "";
  return text === "" ? null : { alias: text };
}

/** What fish holds, from the text of its function: an alias where the description calls it one and the function is a single command that passes its arguments on, so an alias the person edited since is read as the function it is. */
function fishHeld(printed: string): Held | null {
  const text = printed.split("\n__owlery_definition=\n")[1]?.split("\n__owlery_cli=")[0] ?? "";
  const lines = text.split("\n").filter((line) => line.trim() !== "" && !line.startsWith("#"));
  if (lines.length === 0) return null;
  const command = /^\s*(.*?)\s+\$argv\s*;?\s*$/.exec(lines[1] ?? "")?.[1];
  return lines.length === 3 && command !== undefined && /--description .?alias claude[ =]/.test(lines[0]!) ? { alias: command } : "function";
}

/** A word as a POSIX shell quoted it to print it, without that quoting. An escape of `$'…'` that is no quote and no backslash keeps its backslash. */
function unquoted(word: string): string {
  return word.replace(/\$'((?:[^'\\]|\\.)*)'|'([^']*)'|"((?:[^"\\]|\\.)*)"|\\(.)/gs, (_whole, ansi?: string, single?: string, double?: string, escaped?: string) => ansi?.replace(/\\(['\\])/g, "$1") ?? single ?? double?.replace(/\\(["\\$`])/g, "$1") ?? escaped ?? "");
}

/** What a POSIX shell holds, from what it answered `command -v`: `alias claude=` with the text, the name alone for a function, and in ksh, whose answer comes without its quoting, that or the alias's text with no more, which is an alias where its folder is not on `PATH`. */
function posixHeld(kind: string, cli: string, path: string | null): Held | null {
  if (cli === "claude") return "function";
  const alias = /^alias claude=(.*)$/.exec(cli)?.[1];
  if (alias !== undefined) return { alias: unquoted(alias) };
  return kind !== "ksh" || cli === "" || (path ?? "").split(":").includes(dirname(cli)) ? null : { alias: cli };
}

/** What stands for one word a shell would read as it is: no white space, no quote, no `$`, no backtick, no backslash, no operator, no bracket and no wildcard. */
const PLAIN = /^[^\s'"$`\\;&|<>()[\]{}*?]+$/;

/** The file an alias's text names where the text is a path alone, opening with `/`, `~/` or `$HOME/`, both of which are `home`; nothing for any other text. */
export function aliasPath(text: string, home: string): string | undefined {
  const rest = /^(?:~|\$HOME)\/(.*)$/s.exec(text)?.[1];
  if (rest !== undefined) return PLAIN.test(rest) ? join(home, rest) : undefined;
  return text.startsWith("/") && PLAIN.test(text) ? text : undefined;
}

/** Whether a path names a file the person may run. */
export function runnable(file: string): boolean {
  try {
    accessSync(file, constants.X_OK);
    return statSync(file).isFile();
  } catch {
    return false;
  }
}

/** What a lookup found: the CLI's file, the shell's `PATH`, the config folder the shell names or null, each name of `CREDENTIAL_NAMES` that holds a value, and whether an alias named the file. */
export interface ClaudeInShell {
  cli: string;
  path: string;
  configDir: string | null;
  names: Record<string, string>;
  aliased: boolean;
}

/** How the lookup is started in the person's interactive login shell, as a terminal pane starts a line there (`login-shell.ts#inLoginShell`). */
export function lookupStart(env: NodeJS.ProcessEnv): ShellStart {
  return inLoginShell(env, LOOKUP_SCRIPT, ASKS[kindOf(shellOf(env))]?.ask);
}

/**
 * The command by which a person sees what their shell holds for `claude`, by
 * the shell's kind. A sentence of the lookup shows no function and no alias
 * but one that is a path alone, since any other may hold a key, and a failed
 * stage keeps its sentence, in the window, in Owlery's files and in the
 * prompt of the next stage.
 */
function shownBy(kind: string): string {
  return ["tcsh", "csh", "nu"].includes(kind) ? "which claude" : "type claude";
}

/**
 * Reads what a login shell printed for the lookup: what it found, or the
 * sentence that says what the shell answered in its place. An alias or a
 * function goes before a file on `PATH`, as in the person's terminal: an
 * alias whose text is the path of a file they may run is that file, and any
 * other alias, and a function, is a failure, since what it sets for `claude`
 * would be dropped with no word. Undefined where the shell printed no marked
 * line, so it did not run what it was asked.
 */
export function parseLookup(printed: string, env: NodeJS.ProcessEnv): ClaudeInShell | { failure: string } | undefined {
  const printedCli = markedLine(printed, "cli");
  if (printedCli === undefined) return undefined;
  const shell = shellOf(env);
  const kind = kindOf(shell);
  // ksh quotes a path it answers with where the path holds a character a shell would read, such as a space.
  const answer = kind === "ksh" ? unquoted(printedCli) : printedCli;
  const path = printedPath(printed);
  const held = ASKS[kind]?.held(printed) ?? posixHeld(kind, answer, path);
  const file = held === null || held === "function" ? undefined : aliasPath(held.alias, env.HOME || homedir());
  const aliased = file !== undefined && runnable(file);
  if (held !== null && !aliased) {
    const says = held === "function" ? "a function" : file === undefined ? "an alias that Owlery cannot read as the path of one file" : `the alias "${held.alias}", which names no file you can run`;
    return { failure: `the login shell (${shell}) answers claude with ${says}, as \`${shownBy(kind)}\` in a terminal shows. Owlery starts the file of claude alone, and runs neither an alias nor a function. Have an alias named claude hold the path of that file, with no space in it and nothing else, or give the ${held === "function" ? "function" : "alias"} another name and have claude's folder on PATH` };
  }
  const cli = aliased ? file : answer;
  if (!cli.startsWith("/")) return { failure: `claude was not found by the login shell (${shell})` };
  if (path === null) return { failure: `the login shell (${shell}) gave Owlery no PATH to start claude with` };
  const names = Object.fromEntries(Object.keys(CREDENTIAL_NAMES).map((name) => [name, markedLine(printed, `env_${name}`) ?? ""]).filter(([, value]) => value !== "")) as Record<string, string>;
  return { cli, path, configDir: markedLine(printed, "config") || null, names, aliased };
}

/** The variable that holds the command a shell was given with `-c`, by the shell's kind. A line of the shell's files that asks for it beside a variable of the terminal's still acts in a terminal, and lets a shell run the command it was given: Owlery's lookup, a Claude Code pane's line and a setup's. */
const COMMAND_GIVEN: Record<string, string> = { zsh: "$ZSH_EXECUTION_STRING", bash: "$BASH_EXECUTION_STRING" };

/** What a person reads of a shell that did not run what it was asked: how it ended, the command that shows them why, and what to do, also where that command prints `ok` since the person's terminal hands it a variable Owlery has not (`login-shell.ts#tryLine`). What the shell printed as an error is never read (`login-shell.ts#askShell`), since a shell told to print each line it reads prints a key its files set, and a failed stage keeps the sentence. */
export function refusedSays(shell: string, end: Pick<ShellEnd, "code" | "signal" | "unstarted">): string {
  const refused = `the login shell (${shell}) could not run what Owlery asked it to find claude with`;
  if (end.unstarted !== null) return `${refused}: ${end.unstarted}`;
  const ended = end.signal === null ? `ended with the exit code ${String(end.code)}` : `was ended by ${end.signal}`;
  const given = COMMAND_GIVEN[kindOf(shell)];
  const kept = given === undefined ? "" : `, or have it ask for a command too, as \`[ -z "$TMUX${given}" ] && exec tmux\` does`;
  return `${refused}. It ${ended}. Run \`${tryLine(shell)}\` in a terminal: it should print ok. Where it does not, mend the error it shows, or take out the line of the shell's files that ends the shell, if only where no terminal is open, or that starts another shell, such as \`exec fish\`. Where it prints ok all the same, look for such a line that asks for a variable your terminal sets, as \`[ -z "$TMUX" ] && exec tmux\` does, and take it out${kept}. To keep another shell that such a line starts, make that shell your login shell: add its path to /etc/shells where it is not listed, then run \`chsh -s\` with that path`;
}

/** Asks the person's login shell for `claude`, with a pane's environment, so a profile that refuses a package script's variables, as nvm does, still sets the `PATH` the session gets. It rejects with the sentence a person reads. */
export async function findClaude(env: NodeJS.ProcessEnv, timeoutMs: number): Promise<ClaudeInShell> {
  const shell = shellOf(env);
  const end = await askShell(lookupStart(env), env, timeoutMs);
  // The exit code is the profile's last word, not the lookup's: what was printed decides.
  const answer = end.overdue && !answeredWhole(end.stdout) ? undefined : parseLookup(end.stdout, env);
  if (answer !== undefined && !("failure" in answer)) return answer;
  if (end.standing) throw new Error(`the login shell (${shell}) did not answer where claude is and could not be ended. A file of that shell may read a disk or a network folder that does not answer. Eject or disconnect that one. Owlery asks again only once that shell has ended, as it does once the folder answers or is gone`);
  if (end.overdue) throw new Error(`the login shell (${shell}) did not answer where claude is`);
  throw new Error(answer?.failure ?? refusedSays(shell, end));
}
