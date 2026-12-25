// What git signs of a role session's work: nothing (docs/architecture.md,
// "Agent adapters"). A person's signature says that the person stands behind a
// commit, no person has read a role's commit when it is made, and the launch
// refuses a role's commands the key and the agent, so a git that signed would
// make no commit there (#2008). The adapter gives the settings to a role's
// launch alone. The daemon's own git runs with the person's settings as they
// are.

/** The settings by which git signs a commit or a tag that no command line asked it to sign, each of which a role's launch turns off. */
export const SIGNING_SETTINGS = ["commit.gpgsign", "tag.gpgsign", "tag.forceSignAnnotated"] as const;

/**
 * The names a role's launch adds to its environment, by which git in each
 * command reads every one of `SIGNING_SETTINGS` as `false`. Git reads a
 * setting given so above the repository's own config and the person's, and no
 * file of either is written. The count is the whole of the session's, since
 * its environment is made new and holds none of the daemon's.
 */
export function signingOff(): Record<string, string> {
  return Object.fromEntries([["GIT_CONFIG_COUNT", String(SIGNING_SETTINGS.length)], ...SIGNING_SETTINGS.flatMap((setting, index) => [[`GIT_CONFIG_KEY_${String(index)}`, setting], [`GIT_CONFIG_VALUE_${String(index)}`, "false"]])]) as Record<string, string>;
}
