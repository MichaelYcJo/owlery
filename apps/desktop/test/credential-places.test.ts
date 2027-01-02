// layer: logic
// The places a role session's commands are refused every read in
// (`src/daemon/credential-places.ts`, and Claude Code's own in
// `src/daemon/adapters/claude-login-places.ts`): the list, the names that move
// a place, how a place is named where it is a link and where it does not
// stand, what a launch gives back inside one, and the `.env` files a session's
// commands read and those they do not. Each case makes a home of its own under a temporary
// folder with stand-ins that hold no credential, and opens no real home.
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { commandReads } from "../src/daemon/adapters/claude-login-places";
import { CREDENTIAL_NAMES, CREDENTIAL_PLACES, credentialPlaces, envReads, heldIn, homeOf, movedPlaces } from "../src/daemon/credential-places";
import { cleanups, temporaryFolder } from "./claude-adapter-cases";
import { ownFile } from "./own-repository";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The places every role's launch refuses the reads of, whatever its adapter, in the design's order (H1 of #285, then H1 of #2011). */
const PLACES = [".ssh", ".gnupg", ".aws", ".azure", ".config/gcloud", ".okta", ".vault-token", ".terraform.d/credentials.tfrc.json", ".terraformrc", ".boto", ".kube", ".docker/config.json", ".docker/key.pem", ".docker/contexts/tls", ".dockercfg", ".npmrc", ".config/gh", ".netrc", "_netrc", ".git-credentials", ".config/git/credentials", "Library/Keychains", ".codex/auth.json", ".codex/.credentials.json", ".pypirc", ".local/share/uv/credentials", ".cargo/credentials.toml", ".cargo/credentials", ".m2/settings.xml", ".m2/settings-security.xml", ".m2/settings-security4.xml", ".yarnrc.yml", "Library/Preferences/pnpm/auth.ini", "Library/Preferences/pnpm/rc", ".gem/credentials", ".local/share/gem/credentials", ".composer/auth.json", ".config/composer/auth.json", ".config/glab-cli", "Library/Application Support/glab-cli", ".config/containers/auth.json", ".pgpass", ".pg_service.conf", ".postgresql/postgresql.key", ".zsh_history", ".zsh_sessions", ".bash_history", ".bash_sessions", ".local/share/fish/fish_history"];

/** The names that move a place, each with the places it gives for the value `/v`, `KUBECONFIG` for `/v:/w` (H2 of #2011). */
const NAMES: Record<string, string[]> = {
  ...Object.fromEntries(["GNUPGHOME", "AWS_SHARED_CREDENTIALS_FILE", "AWS_CONFIG_FILE", "AWS_CREDENTIAL_FILE", "AWS_WEB_IDENTITY_TOKEN_FILE", "AWS_LOGIN_CACHE_DIRECTORY", "AWS_CLI_HISTORY_FILE", "BOTO_CONFIG", "AZURE_CONFIG_DIR", "CLOUDSDK_CONFIG", "CLOUDSDK_AUTH_ACCESS_TOKEN_FILE", "CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE", "GOOGLE_APPLICATION_CREDENTIALS", "NPM_CONFIG_USERCONFIG", "npm_config_userconfig", "NPM_CONFIG_GLOBALCONFIG", "npm_config_globalconfig", "PNPM_CONFIG_NPMRC_AUTH_FILE", "pnpm_config_npmrc_auth_file", "GH_CONFIG_DIR", "GLAB_CONFIG_DIR", "REGISTRY_AUTH_FILE", "NETRC", "TF_CLI_CONFIG_FILE", "TERRAFORM_CONFIG", "UV_CREDENTIALS_DIR", "PGPASSFILE", "PGSERVICEFILE", "PGSSLKEY", "HISTFILE"].map((name) => [name, ["/v"]])),
  KUBECONFIG: ["/v", "/w"],
  ZDOTDIR: ["/v/.zsh_history", "/v/.zsh_sessions"],
  CODEX_HOME: ["/v/auth.json", "/v/.credentials.json"],
  DOCKER_CONFIG: ["/v/config.json", "/v/key.pem", "/v/contexts/tls"],
  DOCKER_CERT_PATH: ["/v/key.pem"],
  CARGO_HOME: ["/v/credentials.toml", "/v/credentials"],
  COMPOSER_HOME: ["/v/auth.json"],
  PNPM_CONFIG_HOME: ["/v/auth.ini"],
  XDG_CONFIG_HOME: ["/v/gh", "/v/git/credentials", "/v/glab-cli", "/v/composer/auth.json", "/v/containers/auth.json", "/v/pnpm/auth.ini", "/v/pnpm/rc"],
  XDG_DATA_HOME: ["/v/fish/fish_history", "/v/gem/credentials", "/v/uv/credentials"],
};

/** A home of the case's own, reached through a link, so its path is not its real one: the path through the link, and the real one. */
function homes(): { home: string; real: string } {
  const base = temporaryFolder();
  const real = join(base, "real");
  mkdirSync(real);
  symlinkSync(real, join(base, "home"));
  return { home: join(base, "home"), real };
}

/** Writes a stand-in file, and the folders above it. */
function standInFile(path: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, "stand-in\n");
}

describe("the places where a person's credentials stand", () => {
  it("names each place under the home's real path, one that stands and one that does not alike (C1 and C3 of #285, S2 of #2011)", () => {
    const { home, real } = homes();
    standInFile(join(real, ".npmrc"));
    mkdirSync(join(real, ".ssh"));
    expect(credentialPlaces(home, {})).toEqual(PLACES.map((place) => join(real, place)));
  });

  it("names what each name that moves a place gives for its value beside the home's, by its real path, and a place two names or a name and the list give once (H1 of #285, S4 of #2011)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    for (const folder of ["v", "w"]) mkdirSync(join(elsewhere, folder));
    symlinkSync(join(elsewhere, "v"), join(elsewhere, "via"));
    const own = PLACES.map((place) => join(real, place));
    for (const [name, gives] of Object.entries(NAMES)) {
      const value = name === "KUBECONFIG" ? `${join(elsewhere, "via")}:${join(elsewhere, "w")}` : join(elsewhere, "via");
      expect(movedPlaces(home, { [name]: value }), name).toEqual(gives.map((place) => join(elsewhere, place)));
      expect(credentialPlaces(home, { [name]: value }), name).toEqual([...own, ...gives.map((place) => join(elsewhere, place))]);
    }
    expect(credentialPlaces(home, { CODEX_HOME: join(home, ".codex"), GNUPGHOME: join(elsewhere, "v"), KUBECONFIG: join(elsewhere, "via") })).toEqual([...own, join(elsewhere, "v")]);
  });

  it("names the file of the home that `YARN_RC_FILENAME` names, and nothing where it names none", () => {
    const { home, real } = homes();
    expect(movedPlaces(home, { YARN_RC_FILENAME: ".yarnrc.mine.yml" })).toEqual([join(real, ".yarnrc.mine.yml")]);
    for (const value of [undefined, ""]) expect(movedPlaces(home, { YARN_RC_FILENAME: value }), String(value)).toEqual([]);
  });

  it("reads the `~/` a value opens with, which no shell expanded, as the home (S5 of #2011)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    expect(movedPlaces(home, { HISTFILE: "~/kept/history" })).toEqual([join(real, "kept/history")]);
    expect(movedPlaces(home, { CARGO_HOME: "~/cargo" })).toEqual([join(real, "cargo/credentials.toml"), join(real, "cargo/credentials")]);
    expect(movedPlaces(home, { KUBECONFIG: `~/kube:${join(elsewhere, "k")}:~other/kube` })).toEqual([join(real, "kube"), join(elsewhere, "k")]);
    expect(movedPlaces(home, { HISTFILE: "~/" })).toEqual([]);
  });

  it("names nothing for a value that is empty, is no absolute path, is `/dev` or leads under it, or whose place is the home or a folder above it, and names the value's other paths (S5 of #2011)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    symlinkSync("/dev/null", join(elsewhere, "none"));
    const none = { empty: "", relative: "codex", tilde: "~other/codex", device: "/dev", null: "/dev/null", link: join(elsewhere, "none"), home, above: dirname(real), top: "/" };
    for (const [case_, value] of Object.entries(none)) expect(movedPlaces(home, { HISTFILE: value }), case_).toEqual([]);
    for (const value of ["", "codex", "/dev/null"]) expect(movedPlaces(home, { CODEX_HOME: value }), value).toEqual([]);
    expect(movedPlaces(home, { KUBECONFIG: `:/dev/null:config:${join(elsewhere, "k")}` })).toEqual([join(elsewhere, "k")]);
    // A name beside the home by its spelling alone is no folder above it.
    expect(movedPlaces(home, { HISTFILE: real.slice(0, -1) })).toEqual([real.slice(0, -1)]);
  });

  it("leaves out a place of the list that is a link to `/dev/null`, as the history of a person who keeps none, and names the others", () => {
    const { home, real } = homes();
    symlinkSync("/dev/null", join(real, ".zsh_history"));
    expect(credentialPlaces(home, {})).toEqual(PLACES.filter((place) => place !== ".zsh_history").map((place) => join(real, place)));
  });

  it("names a place that is a link where it leads, and a link whose target does not stand by its own path (C2 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    standInFile(join(elsewhere, "ssh", "id"));
    standInFile(join(elsewhere, "npmrc"));
    symlinkSync(join(elsewhere, "ssh"), join(real, ".ssh"));
    symlinkSync(join(elsewhere, "npmrc"), join(real, ".npmrc"));
    symlinkSync(join(elsewhere, "gone"), join(real, ".aws"));
    const places = credentialPlaces(home, {});
    const named = (place: string): string | undefined => places[PLACES.indexOf(place)];
    expect([named(".ssh"), named(".npmrc"), named(".aws")]).toEqual([join(elsewhere, "ssh"), join(elsewhere, "npmrc"), join(real, ".aws")]);
  });

  it("names a place that does not stand where a command would make it, inside a folder above it that is a link (C3 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    symlinkSync(elsewhere, join(real, ".config"));
    const places = credentialPlaces(home, {});
    expect([places[PLACES.indexOf(".config/gh")], places[PLACES.indexOf(".config/git/credentials")]]).toEqual([join(elsewhere, "gh"), join(elsewhere, "git/credentials")]);
  });

  it("names the places under the home as it is written where the system gives no real path for it (C10 of #285)", () => {
    const { home } = homes();
    const missing = join(home, "missing");
    expect(credentialPlaces(missing, {})).toEqual(PLACES.map((place) => join(missing, place)));
    expect(commandReads({ denyRead: [], allowRead: [] }, missing, [], []).denyRead).toEqual([join(missing, ".claude.json"), join(missing, ".claude")]);
  });

  it("stands whole in the rule of both editions of `docs/architecture.md`, with each name that moves a place, what the name gives under its folder and Claude Code's own places (H1 of #285, H1 and H2 of #2011)", () => {
    expect(Object.keys(CREDENTIAL_NAMES).sort()).toEqual([...Object.keys(NAMES), "YARN_RC_FILENAME"].sort());
    const under = Object.values(NAMES).flatMap((gives) => gives.flatMap((place) => (place.startsWith("/v/") ? [place.slice("/v/".length)] : [])));
    for (const [file, opening] of [["docs/architecture.md", "**A role session's commands run in the operating system's sandbox"], ["docs/architecture.ko.md", "**역할 세션의 명령은 운영체제의 샌드박스 안에서 돌고"]] as const) {
      const rule = readFileSync(ownFile(file, __filename), "utf8").split("\n").find((line) => line.startsWith(opening)) ?? "";
      expect([...CREDENTIAL_PLACES, ...Object.keys(CREDENTIAL_NAMES), ...under, ".claude.json", ".claude", "shell-snapshots"].filter((place) => !rule.includes(`\`${place}\``)), file).toEqual([]);
    }
  });

  it("takes the home `HOME` names, and the system's own for the user where it names none or an empty one", () => {
    expect(homeOf({ HOME: "/a/home" })).toBe("/a/home");
    const own = userInfo().homedir;
    expect([homeOf({}) === own, homeOf({ HOME: "" }) === own]).toEqual([true, true]);
  });

  it("gives back a folder that a place holds or is, and none beside a place or around one (C4 of #285)", () => {
    expect(heldIn(["/h/.ssh", "/h/.aws"], ["/h/.ssh/repo", "/h/.aws", "/h/.ssh-keys", "/h", "/w"])).toEqual(["/h/.ssh/repo", "/h/.aws"]);
    expect(heldIn(["/"], ["/h"])).toEqual(["/h"]);
  });
});

describe("the `.env` files a session's commands read", () => {
  /** What refuses the `.env` files of a folder, and what reads them again, in the sandbox's patterns (H4 of #2011). */
  const refused = (folder: string): string[] => [`${folder}/**/.env`, `${folder}/**/.env.*`];
  const again = (folder: string): string[] => [...refused(folder), `${folder}/**/.env/**/*`, `${folder}/**/.env.*/**/*`];
  /** The files of a refused folder that by their names hold no value. */
  const examples = (folder: string): string[] => ["example", "sample", "template", "dist"].map((kind) => `${folder}/**/.env.${kind}`);

  it("refuses those under the home and in each folder Owlery keeps outside it, each folder by its real path and once, whether or not it stands, and reads again those of the session's worktree and scratch folder, and each example of one in a refused folder (S9 of #2011)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    for (const folder of ["repo", "trees/repo/one"]) mkdirSync(join(elsewhere, folder), { recursive: true });
    symlinkSync(join(elsewhere, "repo"), join(elsewhere, "via"));
    // The main checkout under the home, a worktree under Owlery's folder of worktrees and a second name of a folder add nothing.
    const kept = [join(elsewhere, "trees"), join(home, "repo"), join(elsewhere, "via"), join(elsewhere, "repo"), join(elsewhere, "trees/repo/one"), join(elsewhere, "gone/two")];
    const own = { worktree: join(elsewhere, "trees/repo/one"), gitFolder: join(elsewhere, "repo/.git"), scratch: "/run/scratch/1-a" };
    const folders = [real, join(elsewhere, "trees"), join(elsewhere, "repo"), join(elsewhere, "gone/two")];
    expect(envReads(home, kept, own)).toEqual({ unread: folders.flatMap(refused), again: [...again(own.worktree), ...again("/run/scratch/1-a"), ...folders.flatMap(examples)] });
    expect(envReads(home, [], { ...own, scratch: null })).toEqual({ unread: refused(real), again: [...again(own.worktree), ...examples(real)] });
    // Without the examples, no file outside the session's own folders is read again (#2247).
    expect(envReads(home, kept, own, false)).toEqual({ unread: folders.flatMap(refused), again: [...again(own.worktree), ...again("/run/scratch/1-a")] });
    // A folder beside the home by its spelling alone stands outside it.
    expect(envReads(home, [`${real}-2`], own).unread).toEqual([...refused(real), ...refused(`${real}-2`)]);
  });

  it("refuses the main checkout's and reads the worktree's own where the worktree stands inside the main checkout or the home is the repository, and reads a main checkout's where it is the session's folder (S10 of #2011)", () => {
    const { home, real } = homes();
    const repo = join(temporaryFolder(), "repo");
    const inside = { worktree: join(repo, ".worktrees/one"), gitFolder: join(repo, ".git"), scratch: null };
    expect(envReads(home, [join(repo, ".worktrees"), repo, inside.worktree], inside)).toEqual({ unread: [...refused(real), ...refused(repo)], again: [...again(inside.worktree), ...examples(real), ...examples(repo)] });
    const underHome = { worktree: join(real, ".owlery/worktrees/one"), gitFolder: join(real, ".git"), scratch: null };
    expect(envReads(home, [home, underHome.worktree], underHome)).toEqual({ unread: refused(real), again: [...again(underHome.worktree), ...examples(real)] });
    expect(envReads(home, [repo], { ...inside, worktree: repo })).toEqual({ unread: [...refused(real), ...refused(repo)], again: [...again(repo), ...examples(real), ...examples(repo)] });
  });

  it("reads again the whole worktree and the whole git folder where a folder named as a `.env` file is holds them, and not where the folder Owlery keeps itself is so named", () => {
    const { home, real } = homes();
    const own = { worktree: join(real, ".env.d/trees/one"), gitFolder: join(real, "dev/.env/repo/.git"), scratch: null };
    expect(envReads(home, [], own).again).toEqual([...again(own.worktree), own.worktree, own.gitFolder, ...examples(real)]);
    const kept = join(temporaryFolder(), ".env.d");
    const inKept = { worktree: join(kept, "one"), gitFolder: join(kept, ".envrc/.git"), scratch: null };
    expect(envReads(home, [kept], inKept).again).toEqual([...again(inKept.worktree), ...examples(real), ...examples(kept)]);
  });
});

describe("Claude Code's own places", () => {
  it("refuses `.claude.json` and `.claude` of the home and a config folder it is given wherever it stands, by their real paths, beside what the launch was given, and gives back the shell snapshots of each folder (H1 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    mkdirSync(join(elsewhere, "account"));
    symlinkSync(join(elsewhere, "account"), join(elsewhere, "via"));
    const given = { denyRead: ["/run"], allowRead: ["/run/scratch/1"] };
    const own = [join(real, ".claude.json"), join(real, ".claude")];
    expect(commandReads(given, home, [], [])).toEqual({ denyRead: ["/run", ...own], allowRead: ["/run/scratch/1", join(real, ".claude/shell-snapshots")] });
    expect(commandReads(given, home, [null, join(elsewhere, "via")], [])).toEqual({
      denyRead: ["/run", ...own, join(elsewhere, "account")],
      allowRead: ["/run/scratch/1", join(real, ".claude/shell-snapshots"), join(elsewhere, "account/shell-snapshots")],
    });
    // A session whose config folder is the home's own names it once.
    expect(commandReads(given, home, [join(home, ".claude"), join(home, ".claude")], []).denyRead).toEqual(["/run", ...own]);
  });

  it("gives back shell snapshots that are a link into another config folder both by the link's own path and where it leads (C5 of #285)", () => {
    const { home, real } = homes();
    const elsewhere = temporaryFolder();
    mkdirSync(join(elsewhere, "own", "shell-snapshots"), { recursive: true });
    mkdirSync(join(elsewhere, "account"));
    symlinkSync(join(elsewhere, "own", "shell-snapshots"), join(elsewhere, "account", "shell-snapshots"));
    expect(commandReads({ denyRead: [], allowRead: [] }, home, [null, join(elsewhere, "account")], []).allowRead).toEqual([join(real, ".claude/shell-snapshots"), join(elsewhere, "account/shell-snapshots"), join(elsewhere, "own/shell-snapshots")]);
  });

  it("gives back the worktree and the git folder that a refused place holds, one of Claude Code's or one it was given, and keeps the place refused (C4 of #285)", () => {
    const { home, real } = homes();
    const worktree = join(real, ".claude/worktrees/w");
    const gitFolder = join(real, ".ssh/repo/.git");
    const reads = commandReads({ denyRead: credentialPlaces(home, {}), allowRead: [] }, home, [], [worktree, gitFolder]);
    expect(reads.allowRead).toEqual([join(real, ".claude/shell-snapshots"), worktree, gitFolder]);
    expect(reads.denyRead).toEqual([...PLACES, ".claude.json", ".claude"].map((place) => join(real, place)));
    expect(commandReads({ denyRead: credentialPlaces(home, {}), allowRead: [] }, home, [], ["/w/tree", "/w/repo/.git"]).allowRead).toEqual([join(real, ".claude/shell-snapshots")]);
    // A place a name gives holds them the same way, and one inside the worktree stays refused (S7 of #2011).
    const moved = commandReads({ denyRead: movedPlaces(home, { GNUPGHOME: join(real, "keys"), NETRC: join(real, "keys/w/.netrc") }), allowRead: [] }, home, [], [join(real, "keys/w"), gitFolder]);
    expect(moved.allowRead).toEqual([join(real, ".claude/shell-snapshots"), join(real, "keys/w")]);
    expect(moved.denyRead.slice(0, 2)).toEqual([join(real, "keys"), join(real, "keys/w/.netrc")]);
  });
});
