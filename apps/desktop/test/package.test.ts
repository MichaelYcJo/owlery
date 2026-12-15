// layer: process
// The package command's decisions: the way of signing the variables give,
// the check of a release's tag against the app's version, the configuration
// the packager is handed, the files the release carries, the check of a
// packaged app's update configuration, the images of the icon file, and the
// Dock's image of a packaged app. No case runs the packager: a run downloads Electron's
// archive and takes many seconds, so `package` and `package:verify` are
// recorded runs of the phase that built them.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dockImage } from "../src/main/dock-image";
import { BUNDLE_ID, type Build, checkTag, iconImages, packageApp, packagerConfig, releaseFiles, SIGNING_VARIABLES, signingWay, updateConfigFinding } from "../src/package/package";

/** Each of the five variables, set to text. */
const ALL = Object.fromEntries(SIGNING_VARIABLES.map((name) => [name, `${name}-value`]));

describe("signingWay", () => {
  it("names the five variables of the installed packager", () => {
    expect(SIGNING_VARIABLES).toEqual(["CSC_LINK", "CSC_KEY_PASSWORD", "APPLE_API_KEY", "APPLE_API_KEY_ID", "APPLE_API_ISSUER"]);
  });

  it("signs ad hoc where none of the variables is set", () => {
    expect(signingWay({ PATH: "/usr/bin" })).toBe("ad-hoc");
  });

  it("signs ad hoc where each variable is set and empty, as GitHub gives a secret that is not set", () => {
    expect(signingWay(Object.fromEntries(SIGNING_VARIABLES.map((name) => [name, ""])))).toBe("ad-hoc");
  });

  it("signs with the Developer ID certificate and notarizes where all five hold text", () => {
    expect(signingWay(ALL)).toBe("developer-id");
  });

  it("refuses where only some hold text, and names each one that is missing", () => {
    const env = { ...ALL, CSC_KEY_PASSWORD: "", APPLE_API_ISSUER: undefined };
    expect(() => signingWay(env)).toThrow(
      "Only some of the signing variables are set. Missing: CSC_KEY_PASSWORD, APPLE_API_ISSUER. Set all five to sign with the Developer ID certificate and notarize, or none to sign ad hoc.",
    );
  });

  it("refuses where one alone holds text, and names the other four", () => {
    expect(() => signingWay({ APPLE_API_KEY_ID: "id" })).toThrow("Missing: CSC_LINK, CSC_KEY_PASSWORD, APPLE_API_KEY, APPLE_API_ISSUER.");
  });
});

describe("checkTag", () => {
  it.each(["v0.1.0", "v0.1.0-rc.1", "v0.1.0-package.1"])("lets %s through for version 0.1.0", (tag) => {
    expect(() => checkTag(tag, "0.1.0")).not.toThrow();
  });

  it.each(["v0.1.1", "0.1.0", "v0.1", "v0.1.0.1", "release-0.1.0"])("refuses %s for version 0.1.0, naming the tag and the version", (tag) => {
    expect(() => checkTag(tag, "0.1.0")).toThrow(`The tag ${tag} is not the app's version 0.1.0.`);
  });
});

describe("packageApp", () => {
  /** A folder that holds the app's package.json alone, so a build started in it fails with a sentence of its own. */
  const bare = (): string => {
    const dir = mkdtempSync(join(tmpdir(), "owlery-package-"));
    writeFileSync(join(dir, "package.json"), JSON.stringify({ version: "0.1.0" }));
    return dir;
  };
  const packager = (): Promise<string[]> => Promise.reject(new Error("the packager ran"));

  it("refuses a tag that is not the app's version before it builds anything", async () => {
    const dir = bare();
    try {
      await expect(packageApp(dir, {}, packager, () => {}, "v0.1.1")).rejects.toThrow("The tag v0.1.1 is not the app's version 0.1.0.");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("refuses only some of the signing variables before it builds anything", async () => {
    const dir = bare();
    try {
      await expect(packageApp(dir, { CSC_LINK: "certificate" }, packager, () => {}, "v0.1.0")).rejects.toThrow("Only some of the signing variables are set.");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("takes the empty signing variables out of the environment the packager reads, before it builds anything, since the packager reads an empty CSC_LINK as a certificate's path", async () => {
    const dir = bare();
    const env: Record<string, string | undefined> = { PATH: "/usr/bin", ...Object.fromEntries(SIGNING_VARIABLES.map((name) => [name, ""])) };
    try {
      await expect(packageApp(dir, env, packager, () => {}, "v0.1.0")).rejects.toThrow("The build of dist/ failed");
      expect(env).toEqual({ PATH: "/usr/bin" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  /**
   * A folder the command packages through to the packager: the app's
   * package.json, a `build.mjs` that builds nothing, and the two drawings of
   * the icon, each a black square.
   */
  const buildable = (): string => {
    const dir = bare();
    writeFileSync(join(dir, "build.mjs"), "");
    mkdirSync(join(dir, "assets", "icon"), { recursive: true });
    const square = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#000"/></svg>`;
    for (const drawing of ["app-icon.svg", "app-icon-small.svg"]) writeFileSync(join(dir, "assets", "icon", drawing), square);
    return dir;
  };
  /** A packager that writes each of `names` under `out/` of the folder it is handed, as the packager writes its files. */
  const writing =
    (names: string[]): Build =>
    async ({ projectDir }) => {
      mkdirSync(join(projectDir, "out"), { recursive: true });
      for (const name of names) writeFileSync(join(projectDir, "out", name), name);
      return names;
    };

  it("lists the files the release carries in out/release-files.txt once the packager wrote each, the .dmg alone where it signs ad hoc", async () => {
    const dir = buildable();
    try {
      const packaged = await packageApp(dir, {}, writing(["Owlery-arm64.dmg"]), () => {}, "v0.1.0");
      expect(packaged.files).toEqual(["Owlery-arm64.dmg"]);
      expect(readFileSync(join(dir, "out", "release-files.txt"), "utf8")).toBe("Owlery-arm64.dmg\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("refuses where the packager wrote no file the release carries, though an earlier run's file of that name stood, and lists none", async () => {
    const dir = buildable();
    const blockmap = join(dir, "out", "Owlery-0.1.0-arm64-mac.zip.blockmap");
    mkdirSync(join(dir, "out"));
    writeFileSync(blockmap, "an earlier run's");
    writeFileSync(join(dir, "out", "release-files.txt"), "an earlier run's\n");
    try {
      await expect(packageApp(dir, { ...ALL }, writing(["Owlery-arm64.dmg", "latest-mac.yml", "Owlery-0.1.0-arm64-mac.zip"]), () => {}, "v0.1.0")).rejects.toThrow(`The packager ended without writing ${blockmap}.`);
      expect(existsSync(join(dir, "out", "release-files.txt"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("keeps the signing variables that hold text, so the Developer ID way hands the packager its certificate", async () => {
    const dir = bare();
    const env: Record<string, string | undefined> = { PATH: "/usr/bin", ...ALL };
    try {
      await expect(packageApp(dir, env, packager, () => {}, "v0.1.0")).rejects.toThrow("The build of dist/ failed");
      expect(env).toEqual({ PATH: "/usr/bin", ...ALL });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("packagerConfig", () => {
  const ICNS = "/tmp/icon/Owlery.icns";

  it("hands the packager the app as a folder, built as the probe built it", () => {
    const config = packagerConfig("ad-hoc", ICNS);
    expect(config).toMatchObject({
      appId: BUNDLE_ID,
      productName: "Owlery",
      asar: false,
      npmRebuild: false,
      directories: { output: "out" },
      files: ["dist/**", "package.json"],
      dmg: { artifactName: "Owlery-arm64.dmg" },
    });
    expect(config.mac).toMatchObject({ category: "public.app-category.developer-tools", icon: ICNS, hardenedRuntime: true });
    expect(config.mac.target).toEqual([{ target: "dmg", arch: ["arm64"] }]);
  });

  it("writes the product name Owlery into the package's package.json, which Electron names the app and its user data folder by, apart from an app started from a checkout", () => {
    expect(packagerConfig("ad-hoc", ICNS).extraMetadata).toEqual({ productName: "Owlery" });
    expect(packagerConfig("developer-id", ICNS).extraMetadata).toEqual({ productName: "Owlery" });
  });

  it("keeps the bundle identifier the owner named", () => {
    expect(BUNDLE_ID).toBe("com.akmaios.owlery");
  });

  it("signs ad hoc by naming the identity `-`, so no certificate of the keychain is used, and does not notarize", () => {
    const { mac } = packagerConfig("ad-hoc", ICNS);
    expect(mac.identity).toBe("-");
    expect(mac.notarize).toBe(false);
  });

  it("names no identity in the Developer ID way, so the packager takes the certificate of CSC_LINK, notarizes, and fails where it finds no identity to sign with", () => {
    const { mac } = packagerConfig("developer-id", ICNS);
    expect("identity" in mac).toBe(false);
    expect(mac.notarize).toBe(true);
    expect(mac.forceCodeSigning).toBe(true);
  });

  it("names no publish configuration and no zip in the ad hoc way, so the app holds no update configuration and the packager writes no update's files", () => {
    const config = packagerConfig("ad-hoc", ICNS);
    expect(config.publish).toBeUndefined();
    expect(config.mac.target).toEqual([{ target: "dmg", arch: ["arm64"] }]);
    expect(config.mac.artifactName).toBeUndefined();
  });

  it("names this repository's GitHub releases and a zip of the app for arm64 beside the .dmg in the Developer ID way, so the packager writes the update's files and the app's update configuration", () => {
    const config = packagerConfig("developer-id", ICNS);
    expect(config.publish).toEqual({ provider: "github", owner: "MichaelYcJo", repo: "owlery" });
    expect(config.mac.target).toEqual([
      { target: "dmg", arch: ["arm64"] },
      { target: "zip", arch: ["arm64"] },
    ]);
    expect(config.dmg).toEqual({ artifactName: "Owlery-arm64.dmg" });
  });
});

describe("releaseFiles", () => {
  it("lists the .dmg alone for an app signed ad hoc", () => {
    expect(releaseFiles("ad-hoc", "0.8.0")).toEqual(["Owlery-arm64.dmg"]);
  });

  it("lists the update's files beside the .dmg for an app signed with the Developer ID certificate, the zip named by the version as the configuration names it", () => {
    expect(releaseFiles("developer-id", "0.8.0")).toEqual(["Owlery-arm64.dmg", "latest-mac.yml", "Owlery-0.8.0-arm64-mac.zip", "Owlery-0.8.0-arm64-mac.zip.blockmap"]);
    const pattern = packagerConfig("developer-id", "/tmp/icon/Owlery.icns").mac.artifactName;
    expect(pattern?.replace("${version}", "0.8.0").replace("${ext}", "zip")).toBe("Owlery-0.8.0-arm64-mac.zip");
  });
});

describe("updateConfigFinding", () => {
  it("lets through an app signed with a Developer ID certificate that holds the update configuration, and an app signed otherwise that holds none", () => {
    expect(updateConfigFinding(true, true)).toBeUndefined();
    expect(updateConfigFinding(false, false)).toBeUndefined();
  });

  it("refuses an app signed with a Developer ID certificate that holds no update configuration, since it could not update itself", () => {
    expect(updateConfigFinding(true, false)).toBe("the app is signed with a Developer ID certificate and holds no Contents/Resources/app-update.yml, so it cannot update itself");
  });

  it("refuses an app signed otherwise that holds the update configuration, since it would ask GitHub for an update it cannot install", () => {
    expect(updateConfigFinding(false, true)).toBe("the app is not signed with a Developer ID certificate and holds Contents/Resources/app-update.yml, so it would ask GitHub for an update it cannot install");
  });
});

describe("iconImages", () => {
  it("lists the ten images iconutil reads, each at its pixels", () => {
    expect(iconImages().map(({ name, pixels }) => [name, pixels])).toEqual([
      ["icon_16x16.png", 16],
      ["icon_16x16@2x.png", 32],
      ["icon_32x32.png", 32],
      ["icon_32x32@2x.png", 64],
      ["icon_128x128.png", 128],
      ["icon_128x128@2x.png", 256],
      ["icon_256x256.png", 256],
      ["icon_256x256@2x.png", 512],
      ["icon_512x512.png", 512],
      ["icon_512x512@2x.png", 1024],
    ]);
  });

  it("draws each image of 32 pixels and under from the small drawing, and each larger one from the full drawing", () => {
    for (const { pixels, drawing } of iconImages()) {
      expect([pixels, drawing]).toEqual([pixels, pixels <= 32 ? "assets/icon/app-icon-small.svg" : "assets/icon/app-icon.svg"]);
    }
  });
});

describe("dockImage", () => {
  it("gives an app started from a checkout the PNG beside its script", () => {
    expect(dockImage(false, "/repo/apps/desktop/dist")).toBe("/repo/apps/desktop/dist/app-icon.png");
  });

  it("gives a packaged app no image, so the Dock shows the bundle's icon file at each size", () => {
    expect(dockImage(true, "/Applications/Owlery.app/Contents/Resources/app/dist")).toBeNull();
  });
});
