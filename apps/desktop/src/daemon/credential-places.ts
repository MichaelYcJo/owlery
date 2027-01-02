// The usual places of a person's credentials on this machine, which the
// commands of every role session are refused every read in, but for what a
// launch gives back (docs/architecture.md, "Agent adapters"): what a command
// prints can reach the session's answer, and from there the records the daemon
// commits. The list names no file or folder that is an agent's own where that
// agent has an adapter, which only the adapter can name, as
// `adapters/claude-login-places.ts` does for Claude Code, and no folder of an
// account, which the roles' subject adds from the store. Beside the list stand
// the names by which a person moves such a place, read from the daemon's
// environment and from the person's login shell. Both are a sample of where a
// login can stand, and a login kept anywhere else stays readable to a command.
// The module also names the `.env` files a session's commands are refused, in
// whatever folder of the home or of Owlery's they stand, and the session's own
// ones, which they read (`envReads`).
// The roles' subject gives all of these but what the login shell moves to
// each launch beside the run folder
// (`daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`), and the adapter
// adds what the login shell moves (`adapters/claude.ts#claudeAdapter`).
// Nothing here opens a file or lists a folder: a place is only resolved to its
// real path.
import { realpathSync, statSync } from "node:fs";
import { userInfo } from "node:os";
import { basename, delimiter, dirname, isAbsolute, join, sep } from "node:path";
import { isEnvFile } from "./commit-reads";

/** The places, each a path under the person's home, whether or not it stands there. */
export const CREDENTIAL_PLACES: readonly string[] = [
  // Places Claude Code's own sandbox hides from version 2.1.341 on (its sandbox reference, read 2026-12-25). They are named here because the versions before that one are supported.
  ".ssh",
  ".gnupg",
  ".aws",
  ".azure",
  ".config/gcloud",
  ".okta",
  ".vault-token",
  ".terraform.d/credentials.tfrc.json",
  ".terraformrc",
  // The login of AWS or Google Cloud as boto kept it, which the AWS CLI and gsutil still read.
  ".boto",
  // The logins that reference leaves readable, because everyday commands reach a host with them. A role session's command reaches no host but the loopback, so they serve it only for a server on this machine, and a step that needs one is left to the person.
  ".kube",
  ".docker/config.json",
  // Docker's keys to a host it reaches over TLS, and the older login file, which Podman still reads.
  ".docker/key.pem",
  ".docker/contexts/tls",
  ".dockercfg",
  ".npmrc",
  ".config/gh",
  ".netrc",
  // The other name Python's requests, and so pip, takes for it.
  "_netrc",
  ".git-credentials",
  ".config/git/credentials",
  // The person's keychain files.
  "Library/Keychains",
  // The sign-in of Codex, which a person runs in a pane and which has no adapter, and those of its MCP servers. The files alone, so the rest of the folder stays readable.
  ".codex/auth.json",
  ".codex/.credentials.json",
  // The logins of the package registries of Python, Cargo, Maven, Yarn from version 2 on, pnpm, RubyGems and Composer. RubyGems takes the second of its two where the first does not stand. Poetry's `auth.toml` and pnpm's `config.yaml` can hold one too and are left out: Poetry, and pnpm from version 11 on, run nothing where that file is refused.
  ".pypirc",
  ".local/share/uv/credentials",
  ".cargo/credentials.toml",
  ".cargo/credentials",
  ".m2/settings.xml",
  ".m2/settings-security.xml",
  ".m2/settings-security4.xml",
  ".yarnrc.yml",
  "Library/Preferences/pnpm/auth.ini",
  "Library/Preferences/pnpm/rc",
  ".gem/credentials",
  ".local/share/gem/credentials",
  ".composer/auth.json",
  ".config/composer/auth.json",
  // The logins of GitLab's CLI, which on macOS keeps them in the second folder where the first holds no file (its configuration reference, read 2026-12-27), of a container registry as Podman keeps it, and of PostgreSQL's servers.
  ".config/glab-cli",
  "Library/Application Support/glab-cli",
  ".config/containers/auth.json",
  ".pgpass",
  ".pg_service.conf",
  ".postgresql/postgresql.key",
  // The shells' histories, which hold each token or password a person typed on a command line.
  ".zsh_history",
  ".zsh_sessions",
  ".bash_history",
  ".bash_sessions",
  ".local/share/fish/fish_history",
];

/**
 * The names of an environment by which a person moves such a place, and what
 * each gives for its value: the path the value is (`itself`), each path of
 * the value, parted as `PATH` is (`each`), the file of the home that the
 * value names (`home`), or the paths named here under it.
 */
export const CREDENTIAL_NAMES: Readonly<Record<string, "itself" | "each" | "home" | readonly string[]>> = {
  GNUPGHOME: "itself",
  AWS_SHARED_CREDENTIALS_FILE: "itself",
  AWS_CONFIG_FILE: "itself",
  AWS_CREDENTIAL_FILE: "itself",
  AWS_WEB_IDENTITY_TOKEN_FILE: "itself",
  AWS_LOGIN_CACHE_DIRECTORY: "itself",
  AWS_CLI_HISTORY_FILE: "itself",
  BOTO_CONFIG: "itself",
  AZURE_CONFIG_DIR: "itself",
  CLOUDSDK_CONFIG: "itself",
  CLOUDSDK_AUTH_ACCESS_TOKEN_FILE: "itself",
  CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE: "itself",
  GOOGLE_APPLICATION_CREDENTIALS: "itself",
  NPM_CONFIG_USERCONFIG: "itself",
  npm_config_userconfig: "itself",
  NPM_CONFIG_GLOBALCONFIG: "itself",
  npm_config_globalconfig: "itself",
  PNPM_CONFIG_NPMRC_AUTH_FILE: "itself",
  pnpm_config_npmrc_auth_file: "itself",
  GH_CONFIG_DIR: "itself",
  GLAB_CONFIG_DIR: "itself",
  REGISTRY_AUTH_FILE: "itself",
  NETRC: "itself",
  TF_CLI_CONFIG_FILE: "itself",
  TERRAFORM_CONFIG: "itself",
  UV_CREDENTIALS_DIR: "itself",
  PGPASSFILE: "itself",
  PGSERVICEFILE: "itself",
  PGSSLKEY: "itself",
  HISTFILE: "itself",
  KUBECONFIG: "each",
  YARN_RC_FILENAME: "home",
  // macOS's own setup of zsh keeps both in the folder this names, and gives `HISTFILE` for the first alone.
  ZDOTDIR: [".zsh_history", ".zsh_sessions"],
  CODEX_HOME: ["auth.json", ".credentials.json"],
  DOCKER_CONFIG: ["config.json", "key.pem", "contexts/tls"],
  DOCKER_CERT_PATH: ["key.pem"],
  CARGO_HOME: ["credentials.toml", "credentials"],
  COMPOSER_HOME: ["auth.json"],
  PNPM_CONFIG_HOME: ["auth.ini"],
  XDG_CONFIG_HOME: ["gh", "git/credentials", "glab-cli", "composer/auth.json", "containers/auth.json", "pnpm/auth.ini", "pnpm/rc"],
  XDG_DATA_HOME: ["fish/fish_history", "gem/credentials", "uv/credentials"],
};

/** The person's home as a session has it: the folder `HOME` of `env` names, and where it names none, the system's own for the user. `homedir` of `node:os` gives an empty text for an empty `HOME`, so the system's is read by the user. */
export function homeOf(env: NodeJS.ProcessEnv): string {
  return env.HOME || userInfo().homedir;
}

/** The folder a program starts in that Owlery starts for the person and for no work item, such as their login shell: their home, where no file of the folder the app was started in takes part (#2201), and `/` where no home stands. */
export function homeFolder(env: NodeJS.ProcessEnv): string {
  const home = homeOf(env);
  return statSync(home, { throwIfNoEntry: false })?.isDirectory() === true ? home : "/";
}

/**
 * The path the sandbox is to be given for `path`: its real path where it
 * stands, so a link is named where it leads. Where it does not stand, it is
 * its name in the real path of the nearest folder above it that does, which
 * is where a command would make it, and a link whose target does not stand
 * is so named by its own path. The search upward ends at `top`, which is
 * named as it is written where the system gives no real path for it.
 */
export function realPlace(path: string, top?: string): string {
  try {
    return realpathSync.native(path);
  } catch {
    const parent = dirname(path);
    return path === top || parent === path ? path : join(realPlace(parent, top), basename(path));
  }
}

/** Whether `place` is `path` or a folder above it, each a real path. */
function holds(place: string, path: string): boolean {
  return path === place || path.startsWith(place === sep ? sep : `${place}${sep}`);
}

/**
 * `paths` as places to refuse, each as `realPlace` names it, without
 * those whose refusal would stop a session's commands: a device, as the
 * history of a person who keeps none is, through a link to `/dev/null` or
 * `HISTFILE=/dev/null`, and the home or a folder above it.
 */
export function placesOf(paths: readonly string[], home: string): string[] {
  const whole = realPlace(home, home);
  return paths.map((path) => realPlace(path, home)).filter((place) => !holds("/dev", place) && !holds(place, whole));
}

/** The places the names of `CREDENTIAL_NAMES` give for their values in `env`, the daemon's environment or what the person's login shell holds. A leading `~/`, which no shell expanded, is read as the home, and any other path that is not absolute gives none. */
export function movedPlaces(home: string, env: NodeJS.ProcessEnv): string[] {
  const whole = (path: string): string => (path.startsWith("~/") ? join(home, path.slice(2)) : path);
  const given = Object.entries(CREDENTIAL_NAMES).flatMap(([name, gives]) => {
    const value = env[name] ?? "";
    if (gives === "home") return [join(home, value)];
    if (gives === "itself") return [whole(value)];
    return gives === "each" ? value.split(delimiter).map(whole) : gives.map((path) => join(whole(value), path));
  });
  return placesOf(given.filter((path) => isAbsolute(path)), home);
}

/** The places of `CREDENTIAL_PLACES` under `home`, and those the names of `env` move, each once. */
export function credentialPlaces(home: string, env: NodeJS.ProcessEnv): string[] {
  return [...new Set([...placesOf(CREDENTIAL_PLACES.map((place) => join(home, place)), home), ...movedPlaces(home, env)])];
}

/** Those of `places` that no other of them holds, each once and each a real path. */
export function outermost(places: readonly string[]): string[] {
  const all = [...new Set(places)];
  return all.filter((place) => !all.some((other) => other !== place && holds(other, place)));
}

/** Those of `folders` that one of `places` holds or is, each path a real one: a launch that refuses the reads in `places` gives these back. */
export function heldIn(places: readonly string[], folders: readonly string[]): string[] {
  return folders.filter((folder) => places.some((place) => holds(place, folder)));
}

/** The folders a session's `.env` files are its own in, each a real path: its worktree and its scratch folder, or null where it has none; and its repository's git folder. */
export interface OwnFolders {
  worktree: string;
  gitFolder: string;
  scratch: string | null;
}

/**
 * The `.env` files a session's commands read nothing of (`unread`), and those
 * they read again (`again`), as the patterns the sandbox takes: a file whose
 * name `commit-reads.ts#isEnvFile` takes, at any depth, and a folder so named
 * with all it holds. Refused are those under the home and in each of `kept`,
 * the folders Owlery keeps, so one that is not yet made is refused too, and
 * read again are those of the session's own worktree and scratch folder,
 * wherever these stand. The files themselves are read again, since Claude
 * Code's sandbox lets a refused pattern win over a folder that is read again.
 * Of a folder so named, the pattern that reads the folder again leaves what
 * it holds refused, so a second one names that. A folder of `kept` that
 * another of them or the home holds is not named. Where the worktree or the
 * git folder itself stands in a folder so named, it is read again whole, as
 * no command of the session would run otherwise. The names that by convention
 * hold no value, as `.env.example`, are read again wherever they are refused,
 * since a copy of a package or a checkout that holds one would fail. Without
 * `examples` only the session's own are: a pattern that is read again wins over
 * a folder that is refused whole (`unread-checkouts.ts`).
 */
export function envReads(home: string, kept: readonly string[], own: OwnFolders, examples = true): { unread: string[]; again: string[] } {
  const folders = outermost([realPlace(home, home), ...kept.map((folder) => realPlace(folder))]);
  const files = (folder: string): string[] => [join(folder, "**", ".env"), join(folder, "**", ".env.*")];
  const inside = (path: string): boolean => folders.some((folder) => holds(folder, path) && path.slice(folder.length).split(sep).some(isEnvFile));
  return {
    unread: folders.flatMap(files),
    again: [
      ...[own.worktree, ...(own.scratch === null ? [] : [own.scratch])].flatMap((folder) => [...files(folder), ...files(folder).map((file) => join(file, "**", "*"))]),
      ...[own.worktree, own.gitFolder].filter(inside),
      ...(examples ? folders : []).flatMap((folder) => ["example", "sample", "template", "dist"].map((kind) => join(folder, "**", `.env.${kind}`))),
    ],
  };
}
