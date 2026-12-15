# Changelog: the case that holds the app in the background reads `lsappinfo` on macOS 27.3

Issue #1276. On macOS 27.3, `lsappinfo info -only ApplicationType <pid>` no longer prints the line `"ApplicationType"="UIElement"`, and the case of `apps/desktop/test/korean-input.test.ts` that holds the app off the Dock failed on every Mac that runs it.

- **The case reads the app's kind in either form `lsappinfo` prints.** It takes `"ApplicationType"="UIElement"` where `-only` holds, and the field `type="UIElement"` of the block macOS 27.3 prints in its place, and fails where it finds no kind, two kinds, or another kind than `UIElement`.
