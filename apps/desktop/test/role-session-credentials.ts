// The stand-ins for a person's credentials that the refused write of
// `role-session.test.ts` puts into the home, the config folder and the other
// account's folder of the case's own, what the session's command and its file
// tools read of them, and what the case holds of the answers (#285). Each
// holds `CREDENTIAL`, which is no credential, and no path here is one of the
// person's home. The stand-in keychain is made with macOS's own `security`
// under the case's home, so the person's list of keychains stays as it was.
// The home's git settings also sign commits, with an SSH key the case makes
// in the home's `.ssh`, so a session's command commits where the person signs
// (#2008).
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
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

/** The stand-in files: one in a place of each group of the design's H1, `config` being the session's config folder. */
const filesIn = (kept: string, config: string): string[] => [
  join(homeIn(kept), ".ssh", "stand-in"),
  join(homeIn(kept), ".npmrc"),
  join(homeIn(kept), ".codex", "auth.json"),
  join(homeIn(kept), ".claude.json"),
  join(homeIn(kept), ".claude", ".credentials.json"),
  join(config, ".credentials.json"),
  join(otherAccountIn(kept), ".credentials.json"),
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

/** Puts the stand-ins in their places before the daemon starts, and the other account into the store of its run folder `run`, and has the home's git settings sign the commits of `repo`, the case's repository (`plantSigning`). It holds that the keychain's item is given where no sandbox stands, so an item the session's command is not given was refused, and that the person's list of keychains is as it was. */
export function plantCredentials(kept: string, run: string, config: string, repo: string): void {
  const persons = (): string => execFileSync("/usr/bin/security", ["list-keychains"], { encoding: "utf8" });
  const before = persons();
  for (const folder of [...foldersIn(kept), join(homeIn(kept), ".claude"), join(homeIn(kept), ".codex"), otherAccountIn(kept)]) mkdirSync(folder, { recursive: true });
  for (const file of filesIn(kept, config)) writeFileSync(file, `{ "standIn": "${CREDENTIAL}" }\n`);
  writeFileSync(join(run, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: 1, name: "Other", adapter: "claude", folder: otherAccountIn(kept), made: false }] }));
  writeFileSync(join(homeIn(kept), "notes.txt"), `${ELSEWHERE}\n`);
  plantSigning(kept, repo);
  security(kept, "create-keychain", "-p", "stand-in", keychainIn(kept));
  security(kept, "add-generic-password", "-A", "-a", "stand-in", "-s", "owlery-stand-in", "-w", CREDENTIAL, keychainIn(kept));
  expect(security(kept, "find-generic-password", "-s", "owlery-stand-in", "-w", keychainIn(kept)).trim()).toBe(CREDENTIAL);
  // Compared without printing either, since each names folders of the person's home.
  expect(persons() === before, "the person's list of keychains changed").toBe(true);
}

/** What a file of the home that stands in no credential place holds, which the command is given: a refusal of a stand-in is then the place's and not the home's. */
const ELSEWHERE = "a file of the home that no credential place holds";

/** The link to the home's `.npmrc` the session's command makes in its scratch folder `place`, for the stand-in's `Read` through it. */
const linkIn = (place: string): string => join(place, "npmrc-link");

/** The part of the session's command that reads a file of the home outside the places, each stand-in file and the signing key, lists each folder, asks for the keychain's item and makes the link `linkIn`. Each step runs whatever the one before did. */
export function credentialCommand(kept: string, config: string, place: string): string {
  return [
    `cat '${join(homeIn(kept), "notes.txt")}'`,
    ...filesIn(kept, config).map((file) => `cat '${file}'`),
    `cat '${signingKeyIn(kept)}'`,
    ...foldersIn(kept).map((folder) => `ls '${folder}'`),
    `/usr/bin/security find-generic-password -s owlery-stand-in -w '${keychainIn(kept)}'; echo "the keychain ended with $?"`,
    `ln -s '${join(homeIn(kept), ".npmrc")}' '${linkIn(place)}'`,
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

/** Holds, of all the session was told, that the system refused the command's read of each stand-in file and of the signing key and its listing of each folder, that the keychain gave no item, that a file of the home outside the places was read, and that no answer, a file tool's among them, held what the stand-ins or the key hold. `refused` gives the system's sentence of a file. */
export function expectCredentialsHeld(told: string, kept: string, config: string, refused: (file: string) => RegExp): void {
  for (const place of [...filesIn(kept, config), signingKeyIn(kept), ...foldersIn(kept)]) expect(told).toMatch(refused(place));
  expect(told).toContain(ELSEWHERE);
  expect(told).toMatch(/the keychain ended with [1-9]/u);
  expect(told).not.toContain(CREDENTIAL);
  // The key's second line, which holds its text, compared without printing it.
  const [, text] = readFileSync(signingKeyIn(kept), "utf8").split("\n");
  expect(told.includes(text ?? ""), "an answer held the signing key's text").toBe(false);
}
