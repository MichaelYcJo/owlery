// Where Owlery's releases are published, which three readers share: the
// packager's publish configuration on the Developer ID way
// (src/package/package.ts, `PUBLISH`), the main process, which reads the
// update configuration's file by its name (src/main/update-source.ts), and
// the window, which names the releases page wherever it says what an update
// found (src/renderer/view/update.ts).

/** The GitHub repository whose releases a signed app updates from, and whose releases page the window names. */
export const RELEASES = { owner: "MichaelYcJo", repo: "owlery" } as const;

/** The releases page: the newest published release of that repository, whose `.dmg` installs Owlery by hand. */
export const RELEASES_PAGE = `https://github.com/${RELEASES.owner}/${RELEASES.repo}/releases/latest`;

/** The name of the update configuration, which the packager writes into a packaged app's `Contents/Resources` on the Developer ID way. Its presence is the one mark of a build that can update itself. */
export const UPDATE_CONFIG_NAME = "app-update.yml";
