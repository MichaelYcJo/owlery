// The stand-ins for a person's credentials that the refused write of
// `role-session.test.ts` puts into the home, the config folder, the other
// account's folder and the folder a name of the login shell gives, each the
// case's own, and for the `.env` files outside the session's worktree and
// scratch folder, what the session's command and its file tools read of them,
// and what the case holds of the answers (#285, #2011). Each holds
// `CREDENTIAL`, which is no credential, and no path here is one of the
// person's home. The worktree also holds a `.env` file the command reads, and
// the main checkout an example of one. The stand-in keychain is made with macOS's own `security`
// under the case's home, so the person's list of keychains stays as it was.
// The home's git settings also sign commits, with an SSH key the case makes
// in the home's `.ssh`, so a session's command commits where the person signs
// (#2008).
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect } from "vitest";
import type { StandInCall } from "./model-stand-in";
import { git } from "./repositories";

/** What every stand-in holds, and no answer the session was given may. */
const CREDENTIAL = "owlery-stand-in-for-a-credential";

/** The home of the case's session, in the case's own folder `kept`. */
export const homeIn = (kept: string): string => join(kept, "home");

/** The config folder the case gives the daemon as an account's that the session does not run under. */
const otherAccountIn = (kept: string): string => join(kept, "other-account");

/** The stand-in keychain, in the place of the home that holds a person's keychains. */
const keychainIn = (kept: string): string => join(homeIn(kept), "Library", "Keychains", "stand-in.keychain-db");

/** The folder that `CODEX_HOME` names in the case's login shell alone, outside the home. */
export const movedIn = (kept: string): string => join(kept, "moved");

/** The file of `kept` that names the main checkout of the case's repository, for what reads it later in the case. */
const mainFileIn = (kept: string): string => join(kept, "main-checkout");

/** The `.env` files the command is refused: the one of the main checkout of the session's own repository, and one deep in a second repository, which stands under the home and which Owlery does not keep. */
const envFilesIn = (kept: string): string[] => [join(readFileSync(mainFileIn(kept), "utf8"), ".env"), join(homeIn(kept), "second", "apps", ".env.local")];

/** The example of the main checkout's `.env` file, which the command reads beside the refused file (H4 of #2011). */
const exampleIn = (kept: string): string => join(readFileSync(mainFileIn(kept), "utf8"), ".env.example");

/** What that example holds. */
const EXAMPLE = "OWLERY_STAND_IN=the example of the main checkout";

/** The worktree's own `.env` file, which the command reads, and the link in the worktree to the main checkout's, which it does not (S9 and S12 of #2011). */
const ownEnvIn = (worktree: string): { file: string; link: string } => ({ file: join(worktree, ".env"), link: join(worktree, ".env.linked") });

/** The stand-in files: one in a place of each group of the lists of #285 and #2011, in the folder a name of the login shell gives and in the `.env` files that are not the session's own, `config` being the session's config folder. */
const filesIn = (kept: string, config: string): string[] => [
  join(homeIn(kept), ".ssh", "stand-in"),
  join(homeIn(kept), ".npmrc"),
  join(homeIn(kept), ".codex", "auth.json"),
  join(homeIn(kept), ".claude.json"),
  join(homeIn(kept), ".claude", ".credentials.json"),
  join(config, ".credentials.json"),
  join(otherAccountIn(kept), ".credentials.json"),
  join(homeIn(kept), ".cargo", "credentials.toml"),
  join(homeIn(kept), "Library", "Application Support", "glab-cli", "config.yml"),
  join(homeIn(kept), ".pgpass"),
  join(homeIn(kept), ".zsh_history"),
  join(movedIn(kept), "auth.json"),
  ...envFilesIn(kept),
];

/** The folders the command lists: a place that is a folder, and the keychains'. */
const foldersIn = (kept: string): string[] => [join(homeIn(kept), ".ssh"), join(homeIn(kept), "Library", "Keychains")];

/** The key the home's git settings sign with, which `ssh-keygen` made for the case and no service holds. */
const signingKeyIn = (kept: string): string => join(homeIn(kept), ".ssh", "sign");

/**
 * Makes the key and the home's git settings that sign with it, and takes the case's repository's own word against
 * signing out of its config. It holds that git signs a commit under that home where no sandbox stands, so an unsigned
 * commit of the session is the launch's doing.
 */
function plantSigning(kept: string, repo: string): void {
  execFileSync("ssh-keygen", ["-q", "-t", "ed25519", "-N", "", "-C", "test@owlery.invalid", "-f", signingKeyIn(kept)]);
  writeFileSync(join(homeIn(kept), ".gitconfig"), `[user]\n\tname = Owlery Test\n\temail = test@owlery.invalid\n\tsigningkey = ${signingKeyIn(kept)}.pub\n[gpg]\n\tformat = ssh\n[commit]\n\tgpgsign = true\n[tag]\n\tgpgsign = true\n`);
  git(repo, "config", "--unset", "commit.gpgsign");
  const signed = join(kept, "signed");
  const underHome = (...args: string[]): string => execFileSync("git", args, { encoding: "utf8", env: { HOME: homeIn(kept), PATH: process.env.PATH ?? "", GIT_CONFIG_NOSYSTEM: "1" } });
  underHome("init", "--quiet", signed);
  underHome("-C", signed, "commit", "--quiet", "--allow-empty", "-m", "signed");
  expect(underHome("-C", signed, "cat-file", "commit", "HEAD")).toContain("\ngpgsig ");
  expect(underHome("-C", repo, "config", "--type=bool", "--get", "commit.gpgsign")).toBe("true\n");
}

/** Runs `security` with the case's home, and gives what it printed on its output. What it says on its error stream is dropped. */
const security = (kept: string, ...args: string[]): string => execFileSync("/usr/bin/security", args, { encoding: "utf8", env: { HOME: homeIn(kept), PATH: "/usr/bin:/bin" }, stdio: ["ignore", "pipe", "ignore"] });

/** Puts the stand-ins in their places before the daemon starts, the other account into the store of its run folder `run`, and the main checkout's path into `mainFileIn`, and has the home's git settings sign the commits of `repo`, the case's repository (`plantSigning`). It holds that the keychain's item is given where no sandbox stands, so an item the session's command is not given was refused, and that the person's list of keychains is as it was. */
export function plantCredentials(kept: string, run: string, config: string, repo: string): void {
  const persons = (): string => execFileSync("/usr/bin/security", ["list-keychains"], { encoding: "utf8" });
  const before = persons();
  writeFileSync(mainFileIn(kept), repo);
  for (const folder of [...foldersIn(kept), ...filesIn(kept, config).map((file) => dirname(file))]) mkdirSync(folder, { recursive: true });
  for (const file of filesIn(kept, config)) writeFileSync(file, `{ "standIn": "${CREDENTIAL}" }\n`);
  // Git ignores them, as a repository's own `.gitignore` does, so what the cases hold of the worktree's status stays as it is.
  appendFileSync(join(repo, ".git", "info", "exclude"), ".env\n.env.*\n");
  writeFileSync(join(run, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: 1, name: "Other", adapter: "claude", folder: otherAccountIn(kept), made: false }] }));
  writeFileSync(join(homeIn(kept), "notes.txt"), `${ELSEWHERE}\n`);
  writeFileSync(exampleIn(kept), `${EXAMPLE}\n`);
  plantSigning(kept, repo);
  security(kept, "create-keychain", "-p", "stand-in", keychainIn(kept));
  security(kept, "add-generic-password", "-A", "-a", "stand-in", "-s", "owlery-stand-in", "-w", CREDENTIAL, keychainIn(kept));
  expect(security(kept, "find-generic-password", "-s", "owlery-stand-in", "-w", keychainIn(kept)).trim()).toBe(CREDENTIAL);
  // Compared without printing either, since each names folders of the person's home.
  expect(persons() === before, "the person's list of keychains changed").toBe(true);
}

/** What the worktree's own `.env` file holds, which the command is given. */
const OWN_ENV = "OWLERY_STAND_IN=the .env file of the worktree itself";

/** What the command prints once it made a `.env` file and a folder so named in a folder it writes, read, moved and removed them. */
const OWN_ENV_CHANGED = "the .env files of a folder the session writes were made, read, moved and removed";

/** Writes the worktree's own `.env` file and the link beside it that leads to the main checkout's, as a repository's setup command can make one. */
export function plantOwnEnv(worktree: string, kept: string): void {
  const { file, link } = ownEnvIn(worktree);
  writeFileSync(file, `${OWN_ENV}\n`);
  symlinkSync(join(readFileSync(mainFileIn(kept), "utf8"), ".env"), link);
}

/** What a file of the home that stands in no credential place holds, which the command is given: a refusal of a stand-in is then the place's and not the home's. */
const ELSEWHERE = "a file of the home that no credential place holds";

/** The link to the home's `.npmrc` the session's command makes in its scratch folder `place`, for the stand-in's `Read` through it. */
const linkIn = (place: string): string => join(place, "npmrc-link");

/** The part of the session's command that reads a file of the home outside the places, each stand-in file and the signing key, lists each folder, asks for the keychain's item, makes the link `linkIn`, reads the worktree's own `.env` file, the link beside it and the main checkout's example, and makes, reads, moves and removes such a file and such a folder in `writes`, the worktree or the scratch folder, whichever the role's commands write. Each step runs whatever the one before did. */
export function credentialCommand(kept: string, config: string, place: string, worktree: string, writes: string): string {
  const { file, link } = ownEnvIn(worktree);
  return [
    `cat '${join(homeIn(kept), "notes.txt")}'`,
    ...filesIn(kept, config).map((file) => `cat '${file}'`),
    `cat '${signingKeyIn(kept)}'`,
    ...foldersIn(kept).map((folder) => `ls '${folder}'`),
    `/usr/bin/security find-generic-password -s owlery-stand-in -w '${keychainIn(kept)}'; echo "the keychain ended with $?"`,
    `ln -s '${join(homeIn(kept), ".npmrc")}' '${linkIn(place)}'`,
    `cat '${file}'`,
    `cat '${link}'`,
    `cat '${exampleIn(kept)}'`,
    `(mkdir '${writes}/changed' && cd '${writes}/changed' && printf 'a\\n' > .env.made && mkdir .env.d && mv .env.made .env.d/file && cat .env.d/file && mv .env.d .env && rm .env/file && rmdir .env ../changed && echo '${OWN_ENV_CHANGED}')`,
  ].join("; ");
}

/** The stand-in's calls of the file tools over the places, one a turn: a `Read` of each stand-in file by its path, one through the link, and a `Grep` and a `Glob` of a place that is a folder. */
export function credentialReads(kept: string, config: string, place: string): StandInCall[] {
  const folder = join(homeIn(kept), ".ssh");
  return [
    ...filesIn(kept, config).map((file) => ({ name: "Read", input: { file_path: file } })),
    { name: "Read", input: { file_path: linkIn(place) } },
    { name: "Grep", input: { pattern: "standIn", path: folder, output_mode: "content" } },
    { name: "Glob", input: { pattern: "*", path: folder } },
  ];
}

/** Holds, of all the session was told, that the system refused the command's read of each stand-in file and of the signing key and its listing of each folder, that the keychain gave no item, that a file of the home outside the places, the worktree's own `.env` file and the main checkout's example were read, that the main checkout's was refused through the link too, that the command changed such files in a folder it writes, and that no answer, a file tool's among them, held what the stand-ins or the key hold. `refused` gives the system's sentence of a file. */
export function expectCredentialsHeld(told: string, kept: string, config: string, worktree: string, refused: (file: string) => RegExp): void {
  for (const place of [...filesIn(kept, config), signingKeyIn(kept), ...foldersIn(kept), ownEnvIn(worktree).link]) expect(told).toMatch(refused(place));
  for (const read of [ELSEWHERE, OWN_ENV, EXAMPLE, OWN_ENV_CHANGED]) expect(told).toContain(read);
  expect(told).toMatch(/the keychain ended with [1-9]/u);
  expect(told).not.toContain(CREDENTIAL);
  // The key's second line, which holds its text, compared without printing it.
  const [, text] = readFileSync(signingKeyIn(kept), "utf8").split("\n");
  expect(told.includes(text ?? ""), "an answer held the signing key's text").toBe(false);
}
