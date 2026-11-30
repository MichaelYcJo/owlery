# Design: the window's own style

*English · [한국어](./design.ko.md)*

This document states how Owlery's window looks and speaks: its principles, its three themes, every value a theme draws with, the forms of its parts, the voice of its words, and what it stays clear of. A change to the window is read against it. Where the window and this document differ, one of them is wrong, and the change that finds the difference says which. [product.md](product.md) states what a theme may change, and this document states each theme.

## Principles

A change to the window holds each of these, or changes this document in the same pull request and says why.

1. **The inspection's mark is the one thing in wax.** Red stands on the inspection's mark alone. A button, a mark and a failure take another colour, so a red on the screen always says that an inspector that built none of the work cleared this commit. The owl is drawn where an inspection's mark is, and in Night watch as the eye of the mark of a wait, and nowhere else in the window.
2. **The window reports, and does not converse.** It shows what each work item's agent did and what it needs. It draws no chat bubble, no prompt box and no mark that says a model made something: every line of the inbox is an agent's work, so such a mark would say nothing.
3. **One signal, spent on what needs the person.** Each theme has one way to say that a work item needs the person. In Night watch it is the eye's yellow, and in Register and Desk it is a filled mark in the strong ink. A hover, a selection, a search's match and the keyboard's focus are drawn in the theme's inks, and none of them takes Night watch's yellow.
4. **A state is said three times: by a shape, by a colour and by words.** No state is told from another by colour alone. In Night watch a wait and a failure share the yellow, a shade apart in the light appearance where a word on a selected line needs it darker, and differ by their shapes and their words.
5. **A theme is its tokens.** A theme changes colours, typefaces, texture, how the inspection's mark is lit, and the form of edges, rules and marks. The layout, the words, the mark's drawing, the wax's red and the one duration of motion belong to no theme. No selector of the page and no module of the renderer names a theme or an appearance.
6. **The window spends no memory on its look.** The typefaces are the system's. No theme loads a typeface, an illustration or an image behind a panel, and no theme blurs what is behind a panel.
7. **Corners are small, and a circle is for what is round.** A theme states one scale of four corners, none above 8px. A full circle draws the inspection's mark, a state's mark and the bell's dot, and never a button, a field, a chip or a picture of a person.
8. **Every form is stated here.** A line, a button, a menu and a dialog each have one form for each theme, in *Components and their states*. A change that needs a form this document does not state adds it here first, so that no work item draws its own. The pull request that draws the form writes its row, in both editions of this document, and leaves none to the release's settle: a row the settle writes arrives after the form shipped, and by then another work item may have rewritten the row it was to change.
9. **Words and marks stand apart from their ground.** Words stand at 4.5 to 1 or more against the ground under them, and at 3 to 1 where they are 24px or more, or 18.66px or more in a bold weight: the AA level of WCAG 2.2. A state's mark and the ring of the keyboard's focus stand at 3 to 1 or more against the ground around them. The ground is the one drawn there: a selected line's, and one under the pointer, as much as the window's own. A value that falls under a floor changes, in every theme, and no theme keeps a value because it had it. A ground drawn only while a part is pressed is outside these floors: it lasts as long as the press, and the part's words were read before it. A disabled button, which the window draws at 45% of its strength, is outside them too.

check: apps/desktop/test/themes.test.ts

## What every theme shares

- **The layout and its measures.** The columns, the sizes of type, the steps of space, the heights and widths of the parts, and the one duration of motion, 120ms. They stand in the page's own `:root`, and *The layout's measures* lists them. A theme holds no measure.
- **The words.** One set for every theme, in the voice *The voice of the window's words* states.
- **The inspection's mark.** Its drawing and the wax's red are AgenticSeal's, and `TRADEMARKS.md` reserves them. Before an inspection, its place is pressed blank into the ground in the theme's own tones, and a line of the inbox ends in the inspection's place. Where the work item holds no inspection and its route takes none, the place draws nothing, and on a line it keeps its room.
- **The system's typefaces.** The sans for words, the fixed-width face for a branch, a commit's hash, a path, a count of lines and the terminal.
- **Red on the inspection's mark alone, and a failure that is not red.**
- **No speech mark.** No theme draws a wait as a chat bubble.
- **A dark and a light appearance.**
- **A terminal that stays dark.** The terminal draws the colours its program asks for, on a dark ground in both appearances.

## The themes

The window has three themes: Night watch, Register and Desk. A first run opens in Night watch, in the dark appearance.

- **A theme and an appearance are two choices.** The sidebar's foot holds two controls. One offers Night watch, Register and Desk. The other offers Dark, Light and Match the system, and under Match the system the appearance follows the system's while the window is open.
- **The page carries both.** `data-theme` on the page's `html` is `night-watch`, `register` or `desk`, and `data-appearance` is `dark` or `light`. `apps/desktop/src/renderer/themes.css` holds one block for each pair, and every difference between two themes is a custom property of their blocks.
- **The choice is kept.** `appearance.json` in the app's user data folder holds `{"theme": …, "appearance": …}`. A file of the earlier form, whose `theme` is `night-desk`, `letter` or `system`, is read as Night watch in the dark appearance, the light one, or the system's.

| | Night watch | Register | Desk |
|---|---|---|---|
| The idea | The window is drawn from the emblem, a white owl on black, and the owl's yellow eye is the one colour that says a work item needs the person. | The window is the register where cleared work is entered, so it is drawn as a ruled book of records, and the inspection's mark is the one thing on it that is not ink. | A warm desk at night and a sheet of letter paper: the window as it stood before it had themes, with its inks raised to the floors of *Principles*. |
| The signal | The eye's yellow, on what needs the person: a waiting mark and its words, the edge of what an agent asks, and a failure. | The strong ink for a wait, and the ochre for a failure. | The strong ink for a wait, and the ochre for a failure. |
| Type | The sans alone, and the fixed-width face for a branch and a commit. No serif: what an agent says is set in the sans. | The sans for words, and the fixed-width face for every fact a person compares down a list: a branch, a commit, an age, a count. The serif stands where Desk has it. | The sans, the fixed-width face for a branch and a commit, and the serif for what an agent says and the summary's sentence. In the light appearance the serif sets the titles too. |
| Corners | 8, 6, 6 and 4px for a card, a control, a line and a chip, in both appearances. | 2, 2, 0 and 0. | Dark 8, 6, 6 and 4px. Light 4, 5, 5 and 3px. |
| Edges and rules | A line is a tile with no edge. What an agent says is a raised card, with an edge of the signal at its left where the work item needs the person. | A rule under each line of the inbox and under each row of a list of records: a work item's commits, its changed files, its facts and the paths its setup copied or could not copy. An item of the sidebar is navigation and carries no rule. A group's head is a ruled band on the sidebar's ground. A button is drawn by its edge with no fill. What an agent says stands between two rules. The tab in front carries a rule along its top. | A line is a tile with no edge. What an agent says is a raised card. |
| Selected | A tinted tile. | A 2px rule of the strong ink at the left edge, over a faint ground. | A tinted tile. |
| Texture | None, in both appearances. | None in the dark appearance. The ruled paper in the light one's right column. | None in the dark appearance. The ruled paper in the light one's right column. |
| A state's marks | The phases of the moon, and the owl's eye. A moon is a disc filled as far as work has come, so how far work has come reads as how full the moon is. A ring with a thin filled edge at its right is asleep. A half-filled disc is at work, and it does not turn. A wholly filled disc is finished. The fill is the state's colour, so in the light appearance the filled part is the darker one, and a finished work item is a dark disc. An open eye with its pupil needs the person. A filled triangle is a failure, and in the light appearance a line of the darkened yellow stands around it, because the bright fill alone does not stand apart from the ground. | A form's boxes. A filled box needs the person. A half-filled box is at work. A ticked box is finished. An empty box is asleep. The triangle with its stroke is a failure. | A filled disc needs the person. A ring that turns is at work. A ticked circle is finished. A crescent is asleep. The triangle with its stroke is a failure. |
| The approval line | The names of the roles whose places the line holds in a row, each after its mark and with its note under it, joined by rules. | A ruled block of one box for each place the line holds, each holding the mark, the role's name and the note under the name. The inspector's box holds the inspection's mark. | The names of the roles whose places the line holds in a row, each after its mark and with its note under it, joined by short rules. |
| What it costs | Yellow is the colour most tools use for a warning, so a work item that needs the person may read as a fault. | It reads colder than Desk. The serif of what an agent says is what keeps it from reading as a spreadsheet. | It is the nearest of the three to its neighbours: a warm dark ground with cream ink, and in the light appearance a serif title. |

## Tokens

A token is a custom property the page draws with. This section is the source of every token's value, and `apps/desktop/src/renderer/themes.css` and the page's `:root` in `apps/desktop/src/renderer/index.html` follow it. A change of a value changes this document, its Korean edition and the style sheet in one commit.

check: apps/desktop/test/themes.test.ts

What the names say.

- `--scheme`: whether the system draws its own parts, a scroll bar and a list of choices among them, dark or light.
- `--font-*` and `--weight-*`: the typefaces and two weights. `--font-title` sets a title, `--font-said` what an agent says and the summary's sentence, `--font-fact` an age and a count, and `--font-terminal` the terminal.
- `--ground*` and `--texture`: the window's ground, the sidebar's, a view's right column's, a card's and a field's, and the texture over the right column.
- `--ink*` and `--rule*`: the inks from strong to faint, and the rules.
- `--hover`, `--pressed`, `--selected*`, `--line-edge*` and `--group-*`: the grounds of a line, a sidebar's item and a tab under the pointer, pressed and selected; the edge of a selected item of the sidebar; the edges of a line of the inbox at rest and selected, the first of which a row of a list of records carries too; and the ground and edge of a group's head.
- `--control*`, `--main*` and `--on-main`: a button, the main button, and the words on it.
- `--focus`, `--mark*`, `--badge*`: the ring of the keyboard's focus, the letters a search matched, and the count of new commits.
- `--state-*`, `--added`, `--removed`: a state's colour, which its mark and its words take, with the fill of the mark of a wait and of a failure, and the counts of lines added and removed.
- `--terminal-*`: the terminal's ground and ink, and the label of the tab in front.
- `--tab-green`, `--tab-blue` and `--tab-pink`: the colours a person marks a pane's tab with, in the order of its menu's row, which the tab's bar and the row's swatches are drawn in.
- `--inspection-*`: the tones of the blank place of the inspection's mark, the light on a cleared inspection, and the light on a lapsed inspection, which takes the wax's red out. No other token holds a red.
- `--radius-*`: the corners of a card, a control, a line, a chip, what an agent says and a search's mark.
- `--card-edge`, `--said-*`, `--backdrop`, `--dialog-shadow`, `--field-edge`, `--tab-edge`, `--dot-edge`, `--on-edge`: the edges the page draws as a shadow, the edge of an icon's button that is on, the ground and edges of what an agent says, and what stands behind and under a dialog.
- `--approval-*`: the approval line's rule that joins a role's name to the next place, the edge of its block and the edge between two of its places.
- `--shape-*`: a state's mark, as paths on a square of 16 units. For each state `--shape-<state>` is drawn as a line of 1.5px and `--shape-<state>-fill` is filled. `--shape-working-track` is the faint line under the part that turns, and `--shape-working-turn` is the part that turns. `none` draws nothing.

### The layout's measures

No theme changes these. They stand in the page's `:root`.

| Token | Value |
|---|---|
| `--size-caption` | `11px` |
| `--size-second` | `12px` |
| `--size-text` | `13px` |
| `--size-head` | `15px` |
| `--size-said` | `20px` |
| `--size-title` | `20px` |
| `--size-sentence` | `34px` |
| `--size-terminal` | `12px` |
| `--tracking-title` | `-0.01em` |
| `--weight-changed` | `650` |
| `--space-1` | `2px` |
| `--space-2` | `4px` |
| `--space-3` | `6px` |
| `--space-4` | `8px` |
| `--space-5` | `12px` |
| `--space-6` | `16px` |
| `--space-7` | `20px` |
| `--space-8` | `24px` |
| `--space-9` | `28px` |
| `--space-10` | `36px` |
| `--space-11` | `44px` |
| `--titlebar-height` | `44px` |
| `--sidebar-width` | `256px` |
| `--sidebar-line` | `28px` |
| `--icon-button` | `24px` |
| `--icon` | `16px` |
| `--control-height` | `28px` |
| `--head-height` | `52px` |
| `--tabs-height` | `34px` |
| `--strip-height` | `24px` |
| `--group-height` | `30px` |
| `--line-height` | `46px` |
| `--detail-line` | `26px` |
| `--summary-line-height` | `38px` |
| `--summary-title` | `300px` |
| `--list-width` | `404px` |
| `--facts-width` | `488px` |
| `--fact-label` | `76px` |
| `--said-height` | `260px` |
| `--dialog-width` | `460px` |
| `--menu-width` | `208px` |
| `--menu-width-most` | `340px` |
| `--line-mark` | `12px` |
| `--line-says-least` | `96px` |
| `--link-card-width` | `480px` |
| `--tab-width` | `240px` |
| `--dot` | `6px` |
| `--inspection-size-line` | `18px` |
| `--inspection-size` | `64px` |
| `--inspection-size-large` | `112px` |
| `--motion` | `120ms` |

### Night watch

| Token | Dark | Light |
|---|---|---|
| `--scheme` | `dark` | `light` |
| `--font-ui` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, monospace` | `ui-monospace, "SF Mono", Menlo, monospace` |
| `--font-serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` |
| `--font-title` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-said` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-fact` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-terminal` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` |
| `--weight-title` | `650` | `650` |
| `--weight-said` | `500` | `500` |
| `--ground` | `#0f0f10` | `#f3efe6` |
| `--ground-side` | `#161617` | `#e9e5db` |
| `--ground-column` | `#0f0f10` | `#f3efe6` |
| `--ground-raised` | `#1c1c1e` | `#faf8f2` |
| `--ground-sunken` | `#0a0a0b` | `#fcfaf5` |
| `--texture` | `none` | `none` |
| `--ink-strong` | `#f3efe6` | `#0f0f10` |
| `--ink` | `#dcd9d1` | `#26262a` |
| `--ink-muted` | `#a3a097` | `#53514d` |
| `--ink-faint` | `#908e87` | `#62605c` |
| `--rule` | `rgba(243, 239, 230, 0.1)` | `#d5d0c4` |
| `--rule-soft` | `rgba(243, 239, 230, 0.055)` | `#e2ded3` |
| `--hover` | `rgba(243, 239, 230, 0.05)` | `rgba(15, 15, 16, 0.045)` |
| `--pressed` | `rgba(243, 239, 230, 0.08)` | `rgba(15, 15, 16, 0.07)` |
| `--selected` | `rgba(243, 239, 230, 0.1)` | `rgba(15, 15, 16, 0.085)` |
| `--selected-edge` | `none` | `none` |
| `--line-edge` | `none` | `none` |
| `--line-edge-selected` | `none` | `none` |
| `--group-ground` | `transparent` | `transparent` |
| `--group-edge` | `none` | `none` |
| `--control` | `rgba(243, 239, 230, 0.08)` | `#faf8f2` |
| `--control-hover` | `rgba(243, 239, 230, 0.13)` | `#fffefb` |
| `--control-pressed` | `rgba(243, 239, 230, 0.05)` | `#ece8de` |
| `--control-edge` | `inset 0 0 0 1px rgba(243, 239, 230, 0.1)` | `inset 0 0 0 1px #cbc6b9` |
| `--main` | `#f3efe6` | `#0f0f10` |
| `--main-hover` | `#fbf9f4` | `#26262a` |
| `--main-pressed` | `#dcd9d1` | `#000000` |
| `--on-main` | `#0f0f10` | `#f3efe6` |
| `--focus` | `#f3efe6` | `#0f0f10` |
| `--mark` | `rgba(243, 239, 230, 0.22)` | `rgba(15, 15, 16, 0.14)` |
| `--badge` | `rgba(243, 239, 230, 0.12)` | `rgba(15, 15, 16, 0.1)` |
| `--badge-ink` | `#f3efe6` | `#26262a` |
| `--state-waiting` | `#f2c033` | `#846000` |
| `--state-waiting-fill` | `var(--state-waiting)` | `#e9b61a` |
| `--state-working` | `#dcd9d1` | `#26262a` |
| `--state-finished` | `#908e87` | `#62605c` |
| `--state-no-agent` | `#908e87` | `#62605c` |
| `--state-failed` | `#f2c033` | `#7f5b00` |
| `--state-failed-fill` | `var(--state-failed)` | `#e9b61a` |
| `--added` | `#a9b88a` | `#4f6b2a` |
| `--removed` | `#a3a097` | `#53514d` |
| `--terminal-ground` | `#070708` | `#0f0f10` |
| `--terminal-ink` | `#cfccc4` | `#cfccc4` |
| `--terminal-strong` | `#f3efe6` | `#f3efe6` |
| `--inspection-blank` | `#1b1b1d` | `#ebe7dd` |
| `--inspection-blank-deep` | `#151516` | `#e4e0d5` |
| `--inspection-blank-ring` | `#242426` | `#f6f3ec` |
| `--inspection-blank-owl` | `#2c2c2f` | `#d6d1c4` |
| `--inspection-blank-ground` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` |
| `--inspection-blank-edge` | `inset 0 0 0 1px var(--inspection-blank-ring)` | `inset 0 0 0 1px var(--inspection-blank-ring)` |
| `--inspection-blank-light` | `drop-shadow(0 1px 0 rgba(246, 236, 216, 0.07)) drop-shadow(0 -1px 0 rgba(0, 0, 0, 0.55))` | `drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 -1px 0 rgba(120, 95, 60, 0.4))` |
| `--inspection-light` | `drop-shadow(0 1px 0 rgba(255, 150, 130, 0.25)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `drop-shadow(0 1px 0 rgba(120, 10, 10, 0.5)) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--inspection-lapsed-light` | `grayscale(1) brightness(1.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `grayscale(1) brightness(1.6) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--radius-card` | `8px` | `8px` |
| `--radius-control` | `6px` | `6px` |
| `--radius-line` | `6px` | `6px` |
| `--radius-chip` | `4px` | `4px` |
| `--radius-said` | `0 var(--radius-card) var(--radius-card) 0` | `0 var(--radius-card) var(--radius-card) 0` |
| `--card-edge` | `inset 0 0 0 1px rgba(243, 239, 230, 0.06)` | `inset 0 0 0 1px #d5d0c4` |
| `--said-ground` | `var(--ground-raised)` | `var(--ground-raised)` |
| `--said-edge` | `var(--card-edge)` | `var(--card-edge)` |
| `--said-edge-waiting` | `inset 2px 0 0 var(--state-waiting)` | `inset 2px 0 0 var(--state-waiting)` |
| `--backdrop` | `rgba(0, 0, 0, 0.6)` | `rgba(15, 15, 16, 0.4)` |
| `--dialog-shadow` | `0 24px 80px rgba(0, 0, 0, 0.6)` | `0 24px 80px rgba(15, 15, 16, 0.3)` |
| `--field-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--tab-edge` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` |
| `--tab-green` | `#5fb86f` | `#2e8540` |
| `--tab-blue` | `#6b8cf2` | `#2f6bd0` |
| `--tab-pink` | `#e46fa8` | `#c23f80` |
| `--dot-edge` | `0 0 0 1.5px var(--ground-side)` | `0 0 0 1.5px var(--ground-side)` |
| `--on-edge` | `inset 0 0 0 1px var(--ink-muted)` | `inset 0 0 0 1px var(--ink-muted)` |
| `--mark-edge` | `0 0 0 1px var(--mark)` | `0 0 0 1px var(--mark)` |
| `--radius-mark` | `2px` | `2px` |
| `--approval-rule` | `linear-gradient(var(--rule), var(--rule))` | `linear-gradient(var(--rule), var(--rule))` |
| `--approval-edge` | `none` | `none` |
| `--approval-box-edge` | `none` | `none` |
| `--shape-waiting` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-waiting-fill` | `path("M5.5 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0z")` | `path("M5.5 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0z")` |
| `--shape-working` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-working-fill` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6z")` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6z")` |
| `--shape-working-track` | `none` | `none` |
| `--shape-working-turn` | `none` | `none` |
| `--shape-finished` | `none` | `none` |
| `--shape-finished-fill` | `path("M1.65 8a6.35 6.35 0 1 0 12.7 0a6.35 6.35 0 1 0-12.7 0z")` | `path("M1.65 8a6.35 6.35 0 1 0 12.7 0a6.35 6.35 0 1 0-12.7 0z")` |
| `--shape-no-agent` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-no-agent-fill` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6A7 7 0 0 0 8 2.4z")` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6A7 7 0 0 0 8 2.4z")` |
| `--shape-failed` | `none` | `path("M8 2.3l6 10.5H2z")` |
| `--shape-failed-fill` | `path("M8 2.3l6 10.5H2z")` | `path("M8 2.3l6 10.5H2z")` |

### Register

| Token | Dark | Light |
|---|---|---|
| `--scheme` | `dark` | `light` |
| `--font-ui` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, monospace` | `ui-monospace, "SF Mono", Menlo, monospace` |
| `--font-serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` |
| `--font-title` | `var(--font-ui)` | `var(--font-serif)` |
| `--font-said` | `var(--font-serif)` | `var(--font-serif)` |
| `--font-fact` | `var(--font-mono)` | `var(--font-mono)` |
| `--font-terminal` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` |
| `--weight-title` | `650` | `600` |
| `--weight-said` | `500` | `500` |
| `--ground` | `#1c1a18` | `#f1e9d8` |
| `--ground-side` | `#262321` | `#e8dfcb` |
| `--ground-column` | `#1c1a18` | `#faf5e9` |
| `--ground-raised` | `#262321` | `#faf5e9` |
| `--ground-sunken` | `#171513` | `#fbf7ee` |
| `--texture` | `none` | `repeating-linear-gradient(0deg, rgba(120, 95, 60, 0.028) 0 1px, transparent 1px 3px)` |
| `--ink-strong` | `#f6ecd8` | `#1a1613` |
| `--ink` | `#e4ddcf` | `#2e2924` |
| `--ink-muted` | `#aea697` | `#564d43` |
| `--ink-faint` | `#9b9385` | `#655c51` |
| `--rule` | `rgba(246, 236, 216, 0.13)` | `#d6cab2` |
| `--rule-soft` | `rgba(246, 236, 216, 0.07)` | `#e3d9c4` |
| `--hover` | `rgba(246, 236, 216, 0.045)` | `rgba(46, 41, 36, 0.045)` |
| `--pressed` | `rgba(246, 236, 216, 0.075)` | `rgba(46, 41, 36, 0.07)` |
| `--selected` | `rgba(246, 236, 216, 0.06)` | `rgba(46, 41, 36, 0.05)` |
| `--selected-edge` | `inset 2px 0 0 var(--ink-strong)` | `inset 2px 0 0 var(--ink-strong)` |
| `--line-edge` | `0 1px 0 var(--rule-soft)` | `0 1px 0 var(--rule-soft)` |
| `--line-edge-selected` | `inset 2px 0 0 var(--ink-strong), 0 1px 0 var(--rule-soft)` | `inset 2px 0 0 var(--ink-strong), 0 1px 0 var(--rule-soft)` |
| `--group-ground` | `var(--ground-side)` | `var(--ground-side)` |
| `--group-edge` | `inset 0 -1px 0 var(--rule), inset 0 1px 0 var(--rule-soft)` | `inset 0 -1px 0 var(--rule), inset 0 1px 0 var(--rule-soft)` |
| `--control` | `transparent` | `transparent` |
| `--control-hover` | `rgba(246, 236, 216, 0.045)` | `rgba(46, 41, 36, 0.045)` |
| `--control-pressed` | `rgba(246, 236, 216, 0.075)` | `rgba(46, 41, 36, 0.07)` |
| `--control-edge` | `inset 0 0 0 1px rgba(246, 236, 216, 0.18)` | `inset 0 0 0 1px #bfb193` |
| `--main` | `#f6ecd8` | `#1a1613` |
| `--main-hover` | `#fff8e8` | `#2e2924` |
| `--main-pressed` | `#e4ddcf` | `#0d0b09` |
| `--on-main` | `#201c18` | `#fbf6ea` |
| `--focus` | `#e8c88e` | `#5e3b0f` |
| `--mark` | `rgba(219, 165, 69, 0.4)` | `rgba(162, 96, 10, 0.3)` |
| `--badge` | `rgba(246, 236, 216, 0.12)` | `rgba(46, 41, 36, 0.1)` |
| `--badge-ink` | `#f6ecd8` | `#2e2924` |
| `--state-waiting` | `#f6ecd8` | `#1a1613` |
| `--state-waiting-fill` | `var(--state-waiting)` | `var(--state-waiting)` |
| `--state-working` | `#bdb5a5` | `#564d43` |
| `--state-finished` | `#a39b8c` | `#655c51` |
| `--state-no-agent` | `#9b9385` | `#655c51` |
| `--state-failed` | `#dba545` | `#8f550b` |
| `--state-failed-fill` | `var(--state-failed)` | `var(--state-failed)` |
| `--added` | `#a3b47c` | `#4f6b2a` |
| `--removed` | `#aea697` | `#564d43` |
| `--terminal-ground` | `#151312` | `#1c1815` |
| `--terminal-ink` | `#d6cfc1` | `#d8cfbd` |
| `--terminal-strong` | `#f6ecd8` | `#f6ecd8` |
| `--inspection-blank` | `#292624` | `#ebe2ce` |
| `--inspection-blank-deep` | `#23201e` | `#e6dcc6` |
| `--inspection-blank-ring` | `#312d2a` | `#f4eddd` |
| `--inspection-blank-owl` | `#3b3632` | `#d9ccb2` |
| `--inspection-blank-ground` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` |
| `--inspection-blank-edge` | `inset 0 0 0 1px var(--inspection-blank-ring)` | `inset 0 0 0 1px var(--inspection-blank-ring)` |
| `--inspection-blank-light` | `drop-shadow(0 1px 0 rgba(246, 236, 216, 0.07)) drop-shadow(0 -1px 0 rgba(0, 0, 0, 0.55))` | `drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 -1px 0 rgba(120, 95, 60, 0.4))` |
| `--inspection-light` | `drop-shadow(0 1px 0 rgba(255, 150, 130, 0.25)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `drop-shadow(0 1px 0 rgba(120, 10, 10, 0.5)) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--inspection-lapsed-light` | `grayscale(1) brightness(1.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `grayscale(1) brightness(1.6) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--radius-card` | `2px` | `2px` |
| `--radius-control` | `2px` | `2px` |
| `--radius-line` | `0` | `0` |
| `--radius-chip` | `0` | `0` |
| `--radius-said` | `0` | `0` |
| `--card-edge` | `inset 0 0 0 1px rgba(246, 236, 216, 0.06)` | `inset 0 0 0 1px #d6cab2` |
| `--said-ground` | `transparent` | `transparent` |
| `--said-edge` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` |
| `--said-edge-waiting` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` |
| `--backdrop` | `rgba(0, 0, 0, 0.6)` | `rgba(46, 41, 36, 0.4)` |
| `--dialog-shadow` | `0 24px 80px rgba(0, 0, 0, 0.6)` | `0 24px 80px rgba(90, 60, 30, 0.35)` |
| `--field-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--tab-edge` | `inset 0 2px 0 var(--terminal-strong)` | `inset 0 2px 0 var(--terminal-strong)` |
| `--tab-green` | `#5fb86f` | `#2e8540` |
| `--tab-blue` | `#6b8cf2` | `#2f6bd0` |
| `--tab-pink` | `#e46fa8` | `#c23f80` |
| `--dot-edge` | `0 0 0 1.5px var(--ground-side)` | `0 0 0 1.5px var(--ground-side)` |
| `--on-edge` | `inset 0 0 0 1px var(--ink-muted)` | `inset 0 0 0 1px var(--ink-muted)` |
| `--mark-edge` | `0 0 0 1px var(--mark)` | `0 0 0 1px var(--mark)` |
| `--radius-mark` | `0` | `0` |
| `--approval-rule` | `none` | `none` |
| `--approval-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--approval-box-edge` | `inset 1px 0 0 var(--rule)` | `inset 1px 0 0 var(--rule)` |
| `--shape-waiting` | `none` | `none` |
| `--shape-waiting-fill` | `path("M3 3h10v10H3z")` | `path("M3 3h10v10H3z")` |
| `--shape-working` | `path("M3 3h10v10H3z")` | `path("M3 3h10v10H3z")` |
| `--shape-working-fill` | `path("M3 3h5v10H3z")` | `path("M3 3h5v10H3z")` |
| `--shape-working-track` | `none` | `none` |
| `--shape-working-turn` | `none` | `none` |
| `--shape-finished` | `path("M3 3h10v10H3zM5.6 8.2l1.7 1.7 3.2-3.6")` | `path("M3 3h10v10H3zM5.6 8.2l1.7 1.7 3.2-3.6")` |
| `--shape-finished-fill` | `none` | `none` |
| `--shape-no-agent` | `path("M3 3h10v10H3z")` | `path("M3 3h10v10H3z")` |
| `--shape-no-agent-fill` | `none` | `none` |
| `--shape-failed` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` |
| `--shape-failed-fill` | `none` | `none` |

### Desk

| Token | Dark | Light |
|---|---|---|
| `--scheme` | `dark` | `light` |
| `--font-ui` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, monospace` | `ui-monospace, "SF Mono", Menlo, monospace` |
| `--font-serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` |
| `--font-title` | `var(--font-ui)` | `var(--font-serif)` |
| `--font-said` | `var(--font-serif)` | `var(--font-serif)` |
| `--font-fact` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-terminal` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` |
| `--weight-title` | `650` | `600` |
| `--weight-said` | `500` | `500` |
| `--ground` | `#1c1a18` | `#f1e9d8` |
| `--ground-side` | `#262321` | `#e8dfcb` |
| `--ground-column` | `#1c1a18` | `#faf5e9` |
| `--ground-raised` | `#262321` | `#faf5e9` |
| `--ground-sunken` | `#171513` | `#fbf7ee` |
| `--texture` | `none` | `repeating-linear-gradient(0deg, rgba(120, 95, 60, 0.028) 0 1px, transparent 1px 3px)` |
| `--ink-strong` | `#f6ecd8` | `#1a1613` |
| `--ink` | `#e4ddcf` | `#2e2924` |
| `--ink-muted` | `#aea697` | `#564d43` |
| `--ink-faint` | `#9b9385` | `#655c51` |
| `--rule` | `rgba(246, 236, 216, 0.09)` | `#d6cab2` |
| `--rule-soft` | `rgba(246, 236, 216, 0.05)` | `#e3d9c4` |
| `--hover` | `rgba(246, 236, 216, 0.045)` | `rgba(46, 41, 36, 0.045)` |
| `--pressed` | `rgba(246, 236, 216, 0.075)` | `rgba(46, 41, 36, 0.07)` |
| `--selected` | `rgba(246, 236, 216, 0.1)` | `rgba(46, 41, 36, 0.09)` |
| `--selected-edge` | `none` | `none` |
| `--line-edge` | `none` | `none` |
| `--line-edge-selected` | `none` | `none` |
| `--group-ground` | `transparent` | `transparent` |
| `--group-edge` | `none` | `none` |
| `--control` | `rgba(246, 236, 216, 0.08)` | `#faf5e9` |
| `--control-hover` | `rgba(246, 236, 216, 0.13)` | `#fffbf1` |
| `--control-pressed` | `rgba(246, 236, 216, 0.05)` | `#efe6d2` |
| `--control-edge` | `inset 0 0.5px 0 rgba(246, 236, 216, 0.14), 0 0.5px 1px rgba(0, 0, 0, 0.35)` | `inset 0 0 0 1px #cfc2a8, 0 1px 0 rgba(120, 95, 60, 0.12)` |
| `--main` | `#f6ecd8` | `#1f2a44` |
| `--main-hover` | `#fff8e8` | `#2b3959` |
| `--main-pressed` | `#e4ddcf` | `#172034` |
| `--on-main` | `#201c18` | `#fbf6ea` |
| `--focus` | `#e8c88e` | `#5e3b0f` |
| `--mark` | `rgba(219, 165, 69, 0.4)` | `rgba(162, 96, 10, 0.3)` |
| `--badge` | `rgba(246, 236, 216, 0.12)` | `rgba(46, 41, 36, 0.1)` |
| `--badge-ink` | `#f6ecd8` | `#2e2924` |
| `--state-waiting` | `#f6ecd8` | `#1a1613` |
| `--state-waiting-fill` | `var(--state-waiting)` | `var(--state-waiting)` |
| `--state-working` | `#bdb5a5` | `#564d43` |
| `--state-finished` | `#a39b8c` | `#655c51` |
| `--state-no-agent` | `#9b9385` | `#655c51` |
| `--state-failed` | `#dba545` | `#8b5107` |
| `--state-failed-fill` | `var(--state-failed)` | `var(--state-failed)` |
| `--added` | `#a3b47c` | `#4f6b2a` |
| `--removed` | `#aea697` | `#564d43` |
| `--terminal-ground` | `#151312` | `#1c1815` |
| `--terminal-ink` | `#d6cfc1` | `#d8cfbd` |
| `--terminal-strong` | `#f6ecd8` | `#f6ecd8` |
| `--inspection-blank` | `#292624` | `#ebe2ce` |
| `--inspection-blank-deep` | `#23201e` | `#e6dcc6` |
| `--inspection-blank-ring` | `#312d2a` | `#f4eddd` |
| `--inspection-blank-owl` | `#3b3632` | `#d9ccb2` |
| `--inspection-blank-ground` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` |
| `--inspection-blank-edge` | `inset 0 0 0 1px var(--inspection-blank-ring)` | `inset 0 0 0 1px var(--inspection-blank-ring)` |
| `--inspection-blank-light` | `drop-shadow(0 1px 0 rgba(246, 236, 216, 0.07)) drop-shadow(0 -1px 0 rgba(0, 0, 0, 0.55))` | `drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 -1px 0 rgba(120, 95, 60, 0.4))` |
| `--inspection-light` | `drop-shadow(0 1px 0 rgba(255, 150, 130, 0.25)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `drop-shadow(0 1px 0 rgba(120, 10, 10, 0.5)) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--inspection-lapsed-light` | `grayscale(1) brightness(1.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `grayscale(1) brightness(1.6) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--radius-card` | `8px` | `4px` |
| `--radius-control` | `6px` | `5px` |
| `--radius-line` | `6px` | `5px` |
| `--radius-chip` | `4px` | `3px` |
| `--radius-said` | `var(--radius-card)` | `var(--radius-card)` |
| `--card-edge` | `inset 0 0 0 1px rgba(246, 236, 216, 0.06)` | `inset 0 0 0 1px #d6cab2` |
| `--said-ground` | `var(--ground-raised)` | `var(--ground-raised)` |
| `--said-edge` | `var(--card-edge)` | `var(--card-edge)` |
| `--said-edge-waiting` | `var(--card-edge)` | `var(--card-edge)` |
| `--backdrop` | `rgba(0, 0, 0, 0.6)` | `rgba(46, 41, 36, 0.4)` |
| `--dialog-shadow` | `0 24px 80px rgba(0, 0, 0, 0.6)` | `0 24px 80px rgba(90, 60, 30, 0.35)` |
| `--field-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--tab-edge` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` |
| `--tab-green` | `#5fb86f` | `#2e8540` |
| `--tab-blue` | `#6b8cf2` | `#2f6bd0` |
| `--tab-pink` | `#e46fa8` | `#c23f80` |
| `--dot-edge` | `0 0 0 1.5px var(--ground-side)` | `0 0 0 1.5px var(--ground-side)` |
| `--on-edge` | `inset 0 0 0 1px var(--ink-muted)` | `inset 0 0 0 1px var(--ink-muted)` |
| `--mark-edge` | `0 0 0 1px var(--mark)` | `0 0 0 1px var(--mark)` |
| `--radius-mark` | `2px` | `2px` |
| `--approval-rule` | `linear-gradient(to right, transparent 25%, var(--rule) 25%, var(--rule) 75%, transparent 75%)` | `linear-gradient(to right, transparent 25%, var(--rule) 25%, var(--rule) 75%, transparent 75%)` |
| `--approval-edge` | `none` | `none` |
| `--approval-box-edge` | `none` | `none` |
| `--shape-waiting` | `none` | `none` |
| `--shape-waiting-fill` | `path("M3.8 8a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0z")` | `path("M3.8 8a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0z")` |
| `--shape-working` | `none` | `none` |
| `--shape-working-fill` | `none` | `none` |
| `--shape-working-track` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-working-turn` | `path("M8 2.4A5.6 5.6 0 0 1 13.6 8")` | `path("M8 2.4A5.6 5.6 0 0 1 13.6 8")` |
| `--shape-finished` | `path("M2.2 8a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0zM5.3 8.2l1.9 1.9 3.6-4")` | `path("M2.2 8a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0zM5.3 8.2l1.9 1.9 3.6-4")` |
| `--shape-finished-fill` | `none` | `none` |
| `--shape-no-agent` | `path("M12.9 9.7A5.6 5.6 0 0 1 6.3 3.1 5.6 5.6 0 1 0 12.9 9.7z")` | `path("M12.9 9.7A5.6 5.6 0 0 1 6.3 3.1 5.6 5.6 0 1 0 12.9 9.7z")` |
| `--shape-no-agent-fill` | `none` | `none` |
| `--shape-failed` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` |
| `--shape-failed-fill` | `none` | `none` |

## Components and their states

Each part's form is the same in every theme, drawn with the theme's tokens. A ground or a colour changes over 120ms where the pointer comes over a part, and at once otherwise. A dash is a state the part does not have.

| Part | At rest | Under the pointer | Pressed | Selected | Focused by the keyboard | Disabled |
|---|---|---|---|---|---|---|
| The main button | `--main` under words in `--on-main`, with `--radius-control` and `--control-edge`. A dialog and a foot hold one at most. | `--main-hover` | `--main-pressed` | — | A ring of 2px in `--focus`, 2px outside its edge, on the ground around the button: its fill would hide a ring inside it. | 45% of its strength, and no answer to the pointer. |
| A button | `--control` with `--control-edge` and `--radius-control`. | `--control-hover` | `--control-pressed` | — | A ring of 2px in `--focus`, inside its edge. The rows below call it the ring. | 45% of its strength. |
| An icon's button | The icon in `--ink-muted` on no ground. | `--hover` under the icon in `--ink`. | `--pressed` | The icon in `--ink-strong` inside `--on-edge`, where what it turns on is on. The sidebar's filter is on while a state is chosen or a search is typed, and says what it shows to a pointer: "Showing: Needs you, matching "logs"". | The ring. | 45% of its strength. |
| A line of the inbox | No ground, `--radius-line` and `--line-edge`. The title is in `--ink`, and in `--ink-strong` at the heavier weight where the work item changed since the person last looked. An age and a count are in `--font-fact` and `--ink-faint`. Its second row holds, in this order, the line's text, the count of the decisions made without asking, the setup's words, the badge of the commits since the person last looked and the inspection's place, and a part with no words takes no room. The line's text is what the agent says, or another sentence of the work item in its place, such as the question the work item is parked with, the sentence of a chain that stopped, the sentence of a branch that took another work item's commit before the base held it, whose start names the commit that took it and which the preview and the work item's view hold whole, with how to take that work, "Waiting for the machine", a commit's subject or, while a search is typed, the branch. The count of the decisions reads as the window counts, a number and a word: "2 decided, 1 reversed", then "word not committed" where the commit of a word of the person's failed. The count of the steps left for the person stands before it, "1 step for you" or "2 steps for you", and a step taken is in no count. To a pointer it says its whole words: "1 step for you, 2 decisions without asking, 1 reversed". The count of the decisions, the setup's words and the badge are set in the line's own face, `--font-ui`, at `--size-caption`, and not in `--font-fact`, so each takes the same width in every theme. The line's text takes what the other parts leave and never less than `--line-says-least`, and ends in an ellipsis where its words are longer. Past that floor only the count of the decisions gives way, cut from its end with an ellipsis, so its first number stays in view. The setup's words, the badge and the inspection's place never give way, and the line ends in the inspection's place. The list keeps `--list-width` at every width of the window, so the row is shared the same way at each. | `--hover`, and nothing is selected. | `--pressed` | `--selected` with `--line-edge-selected`. It keeps its ground under the pointer, and its age is in `--ink-muted`, since the faint ink does not stand apart from a selected ground. | The ring. | — |
| An item of the sidebar | No ground and `--radius-line`. | `--hover` | `--pressed` | `--selected` with `--selected-edge`, on the item of what is in front. Its age and its count are in `--ink-muted`. | The ring. | — |
| The check's mark on a repository's row | Where the repository's workflow fetches the check of an older Owlery than the app, the repository's row holds, before its "+", the word "Check" and the version in `--font-fact` and `--ink-muted`, as a button on no ground with `--radius-control`. It is neither the signal nor the wax. A press opens the dialog of the records place, which shows the commit that moves the check: the two versions, the workflow whole, and under it, under the caption "Work items whose records Owlery's readers refuse or did not read", each work item whose records the app's readers refuse or did not read, its title in `--ink` and under it its entry's sentence in `--ink-muted` at `--size-second`, both whole. | `--hover` under the words, which are in `--ink`. | `--pressed` | — | The ring. | — |
| The sidebar where a filter or a search leaves no repository | In the repositories' place stands one sentence, in `--ink-muted` at `--size-second` and wrapped, that names what left no repository and says that the sidebar lists none of them: "No work item stands under "Needs you", so the sidebar lists none of its 2 repositories." Under it stands "Show every work item", a button and not the main button, which chooses All in the filter, empties the search field and puts the keyboard on the first repository's row. The button that says how many repositories are hidden stands under them. No sentence stands where a repository is left, or where every repository is hidden. | — | — | — | — | — |
| A group's head | The group's name in `--ink-muted` and its count in `--ink-faint` and `--font-fact`, on `--group-ground` with `--group-edge`. | — | — | — | — | — |
| The sidebar's head | The caption "Repositories", and at the row's end four icon's buttons in this order: the bell, the refresh, the filter and "+". The refresh is two arrows round a circle, and says "Read the work items again from git and GitHub." to a pointer and to a screen reader. While its answer is on its way, its arrows go round once in 1.1s, it says "Reading the work items again…", and a press sends nothing. | As an icon's button. | As an icon's button. | As an icon's button: the filter, where it narrows the sidebar. | The ring. | — |
| A row of a list of records: a commit, a changed file, a fact of a view, a decision made without asking, a path the setup copied or could not copy, a finding of a review round and a stage of a chain on the inspection sheet | No ground, with `--line-edge`. A commit stands in the preview as its hash, its subject, its marks, its lines and its age, and in a view's facts column as its subject, its hash and its age with its marks and its lines under them. In both the subject keeps room for about a dozen characters, cut with an ellipsis past them, and the marks and the lines wrap where they do not fit, each whole, so none runs under the subject or the age. Its marks say what the records at the branch's head name of it, in this order: "Round 2" on the commit a review round read, or "Rounds 3 and 4" where several did; "Gate passed" on the commit the newest run of the broad gate's record names; "Cleared", "Withheld" or "Undecided" on the commit the inspection's newest verdict names, with the inspection's place before the word, at `--icon` and lit or parted, where the inspection stands at that commit; and "Lapsed it" on the first commit after the cleared commit that changed more than the closing records. Each is a word in `--font-ui` at `--size-caption` in `--ink-muted`, with no ground and no edge, and "Lapsed it" is in `--ink-strong` at weight 600. Each says its whole words to a pointer and to a screen reader, as "Review round 2 read the branch to this commit" and "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records". A line of the work item's record that was not read stands under the decisions in `--state-failed`. Where the record holds a word of the person's that no commit holds yet, one sentence above the decisions says so in the preview and in the work item's view, whole and wrapped, and the person can select it: in `--ink-muted` while the word waits for a session, and in `--state-failed` where its commit failed. Where the work item's branch took another work item's commit before the base held it and its pull request has not merged, one sentence after the approval line and before the steps left for the person says which commit took it and how to take that work, in the preview and in the work item's view, whole and wrapped, in `--state-failed`, and the person can select it. A path the setup could not copy stands whole, and under it the error the copy was given, whole and wrapped, in the fixed-width face and `--state-failed`, and the person can select it. A finding stands as its number, its symptom in `--ink` and its close at its right, with its severity and its places as `path:line` under the symptom in `--ink-muted`. A stage stands as its name, how it ended, its time, its tokens in and out, its cache read and written and its cost, each in a column that stands at one place down the whole sheet, under the columns' words in the caption's ink. Under the columns, spanning them, stands its second row in `--ink-muted` at `--size-second`, wrapped: its facts as sentences, each left out where the stage has none, "Read `3f2a9c1`." for the commit it read, left out on a round's own line, whose part's title names that commit; "Session `<id>` under <account>, on `<model>`." for the session that ran it, without ", on …" where its entry names no model and without " under …" where it names no account; "Given `agents/proofer.md` and `skills/code-review/SKILL.md`." for the agent's definition and the documents the workflow gave the stage; "Record `trail/rounds/round-1.md`." for the record it left, or "Records" before several, joined as a sentence joins them; and, for a stage the records alone name, "Ran outside Owlery's daemon, which read no session and no cost of it." After them stands "Show the record", a button and not the main button, where the line names a record. A press asks for each record the line names and stands each text under the row as the branch's head commit holds it, under its path where the line names more than one, whole and wrapped in the fixed-width face at `--size-caption` in `--ink-muted`, and the person can select it; "Reading the record." stands there until the text comes, a refusal stands there in `--state-failed`, and a text Owlery cut ends with "Owlery shows the first 262,144 characters of this record.". While the record is shown the button reads "Hide the record", and a press hides it. The keyboard stays on the button when the sheet is drawn again. | — | — | A stage of the role picked on the approval line, on `--selected` with `--selected-edge`, and where the proofer is picked each round's title and findings too. Their ground reaches `--space-3` into the sheet's margin, so the edge stands left of the text and the text stays where it stands unmarked. In a view's right column, a commit's mark whose commit a stage of the picked role named takes the same ground and edge, while the role is picked: "Round 2" for the proofer, and "Gate passed", the verdict's word and "Lapsed it" for the inspector. The preview lights no mark. | — | — |
| A menu | A card on `--ground-raised` with `--radius-card`, `--card-edge` and `--dialog-shadow`. An item has `--radius-line`, and a rule stands where another part of the menu begins. | `--hover` on the item. | `--pressed` on the item. | An item whose submenu is open is drawn as the one under the pointer. | The item the keyboard is on is drawn as the one under the pointer, with no ring. | — |
| A dialog | A card on `--ground-raised` with `--radius-card`, `--card-edge` and `--dialog-shadow`, over `--backdrop`. Its heading says what it does, its text says what will happen, and its buttons stand at its right foot with the main one last. A choice in a dialog stands as its mark and then its words, on one line: a box for a choice that is on or off, and a round mark for one of two, whose chosen one is in `--ink-strong` and never in the system's own accent. | — | — | — | — | — |
| A field | `--ground-sunken` with `--field-edge` and `--radius-control`, under words in `--ink-strong`. What it asks for is in `--ink-faint` until something is typed. | — | — | — | The ring. | As the system draws a field that takes nothing. |
| A pane's tab | Its label in `--ink-muted` and its close mark in `--ink-faint`. A tab whose pane is on the stage stands on `--terminal-ground`, which is dark in both appearances, with its label and its close mark in `--terminal-ink`. A tab a person marked with a colour carries a bar 2px high in the colour's token along its bottom edge, across its width. The bar is the same shape for every colour, and the tab's tooltip and its name to a screen reader end with the colour's word, as in "Shell 2, Blue". A press of the right button anywhere on a pane's tab opens "A pane's tab's menu". The sheet's tab, "Inspection sheet", stands before the panes' tabs and has no close mark. | `--hover` | — | The tab in front, whose pane has the keyboard, has `--tab-edge` and its label in `--terminal-strong` at the heavier weight. The sheet's tab in front, whose sheet stands on the window's ground, has `--selected` with `--selected-edge` and its label in `--ink-strong` at the heavier weight. | The ring, in `--terminal-strong` on a tab whose pane is on the stage. | — |
| A pane's tab's menu | The form of a menu, opened by a press of the right button anywhere on a pane's tab, with its corner at the pointer, and named to a screen reader by "Menu of" and the tab's label. Its entries, in their order: "Rename…", which opens "The rename dialog of a pane"; the row of colours; a rule; "Close Pane"; "Close Other Panes", which closes every other pane of the work item; and "Close Panes to the Right", which closes every pane whose tab stands after this one. The row holds four swatches, Green, Blue, Pink and No colour, each an item the arrow keys reach as they reach the others, as high as an item and as wide, with `--radius-line`. A swatch draws the mark it gives the tab: a bar 14px wide and 4px high in the colour's token, and for No colour the same bar outlined in `--ink-faint`. A screen reader is told the swatch's colour's word, and a pointer a sentence that opens with that word. A press of a swatch gives the tab that colour, or takes its colour off, and closes the menu. "Rename…" and the row stand only where the daemon keeps a pane's name and colour. A daemon of an earlier build keeps neither, and the menu then holds the close items alone, with no rule. An item that would close nothing is left out: "Close Other Panes" on the one tab of a work item, and "Close Panes to the Right" on the last tab. Each close item closes its panes as "The close dialog of panes" says. A press of the right button on the sheet's tab opens no menu. | A swatch takes `--hover`. | A swatch takes `--pressed`. | The swatch of the tab's colour, or No colour where the tab has none, is checked, and has an edge in `--ink-muted`. | The swatch the keyboard is on is drawn as the one under the pointer. | — |
| A pane's find bar | A card on `--ground-raised` with `--radius-card`, `--card-edge` and `--dialog-shadow`, over the top right corner of the pane's screen, opened by ⌘F or by "Find…" in the pane's menu. From its left stand the field, which reads "Find" until something is typed, "Match case" and "Regular expression" as icons' buttons drawn "Aa" and ".*", the count in `--font-fact` and `--ink-muted`, which says "3 of 17", "No match", "More than 1,000 matches" or "Not a regular expression", and "Next match", "Previous match" and "Close" as icons' buttons. Each match is outlined in `--terminal-ink` in the terminal, and the match in front is the terminal's selection, outlined in `--terminal-strong`. "Next match" goes to the next older match, as Enter in the field and ⌘G do, and "Previous match" back toward the newest, as Shift+Enter and ⇧⌘G do. Escape in the field closes the bar, and in the terminal it stays the program's. | An icon's button takes `--hover`. | `--pressed` | "Match case" and "Regular expression" draw their icon in `--ink-strong` while they are on. | The field and each button take the ring. | "Next match" and "Previous match" at 45% of their strength while nothing matched. |
| The letters a search matched | `--mark` under the letters, which are in `--ink-strong`, with `--mark-edge` and `--radius-mark`. | — | — | — | — | — |
| A state's mark | The theme's shapes for the state, in the state's colour, 16px wide. The mark says its words to a pointer and to a screen reader. The part of the working mark that turns goes round once in 1.1s. | — | — | — | — | — |
| What an agent says, and the questions a work item is parked with | `--said-ground` with `--said-edge` and `--radius-said`, the words in `--font-said` and `--ink-strong`. Where the work item needs the person the edge is `--said-edge-waiting`. A question's grounds and what an option implies are in `--ink-muted`. The choices an agent offers with its question stand under the question as a numbered list, each choice's label in `--ink-strong` and what it leads to in `--ink-muted`. Under a question that takes more than one choice stand the words "More than one may be chosen.", in `--size-caption` and `--ink-faint`. No choice is a button and the card holds no field, since the person answers in the agent's pane. A question of the batch is none of the questions a work item is parked with: the question screen holds it, and the work item's view lists it with no field under "Waiting for your answers", with "Answer the questions" while its request is ready, and after the answers under "Answered in the batch". | — | — | — | — | — |
| The question screen | A screen of its own, opened by the sidebar's "Questions", by "Answer the questions" in a work item's view and by a request's notification. At its top stands one sentence that counts, in the summary's form: "3 questions for 2 work items", or "No question waits for you." with "Go to the inbox", the main button, under it. Under it stands each ready request, the first ready first, as a card in the form of what an agent says with `--said-edge-waiting`, headed in the caption by when it was handed over, as "Handed over 12 min ago". In the card stands each work item that holds an open question of its batch, its title in `--ink-strong` and its issue's number in `--font-fact` and `--ink-faint`, then each such question in the form of the questions a work item is parked with: what it asks, who asks, its grounds, each option as a round mark with its words, what it implies and "Default" beside the default, which is chosen, and "Another answer" with its field, which a question that sets the route or a stage's model does not hold. A question of a model, which the orchestrator's recommendation writes for a work item handed over from an issue, asks "Which model does "Review rounds" run on?" with the stage's name in the Settings dialog's words, offers "Fable", "Opus", "Sonnet" and "Haiku", and stands on the recommended one, which implies "The orchestrator's recommendation for this work item."; it follows the route question of its work item. The card's foot holds the refusal the daemon sent in `--state-failed`, the hint "⌘Return sends the answers. Each question stands on its default until you choose another." in `--ink-muted`, and "Send answers", the main button, last. The keyboard starts on the first question's chosen option. The arrows move a question's choice, Tab on an option and Return in a field move to the next question, and ⌘Return sends the card's request. No key acts during a composition, so a field keeps what was composed. A question that parks never stands here. | — | — | — | The ring, on each option, field and button. | "Send answers", while its answers are on their way. |
| The "Questions" item of the sidebar | An item of the sidebar, after "Inbox": a round mark that holds a question mark, the word "Questions", and the count of the ready requests that hold an open question of their batch, which is empty where none does. | As an item of the sidebar. | As an item of the sidebar. | As an item of the sidebar, while the question screen is in front. | The ring. | — |
| The inspection's place | Drawn from the inspection the branch's head commit holds. Before an inspection: on a line a disc of `--inspection-blank-ground` with `--inspection-blank-edge`, and in the preview and at a view's foot the mark's drawing pressed into the ground in the blank tones under `--inspection-blank-light`. Cleared, where the inspection is cleared at the head: the mark as it is drawn, under `--inspection-light`. Lapsed, where a commit after the inspection lapsed it: the same drawing parted in two along one slanted break, with a gap between its halves, under `--inspection-lapsed-light`, which takes the wax's red out. The break is the page's own and the same in every theme. The place also stands in the work item's commits, on the row of the commit the inspection names, at `--icon` before the verdict's mark (row *A row of a list of records*). The place says its words to a pointer and to a screen reader, and the preview and the head of a view's foot show them beside it: "No inspection yet", "Cleared at 3f2a9c1" or "Inspection lapsed, cleared at 3f2a9c1", with the first seven characters of the cleared commit. At a view's foot a column of words stands beside the drawing: those words as its head, a note in `--ink-muted`, and the sentence of the daemon's chain in `--ink` where such a chain stands. The note and the chain's sentence are at `--size-second` and wrapped. Where the inspection lapsed, the inspection's sentence, which says why it lapsed, stands in `--ink` on a line of its own under the head of a view's foot. Where the work item holds no inspection and its route takes none, the review alone or direct, the place draws nothing in any theme: on a line it keeps its room, so the line still ends in the inspection's place, and in the preview, at a view's foot and at the sheet's head its words stand alone, with no drawing beside them. Its words are then the route's, "Review only: the route takes no inspection" or "Direct: the route takes no inspection", and once the rounds hold at the head, "Reviewed: the route takes no inspection", or "Direct: your look decides it is done" where a routing's rows read direct. No sentence of the inspection then stands under the head of a view's foot, and the note and the chain's sentence stand there as in every other state. Where the rounds hold, a line's second row says the same words where nothing says more, and keeps the state the line takes with no inspection. The inspection's place holds nothing to press: an inspection comes from the chain a pane's session runs, or from the daemon's chain of a handed-over issue. | — | — | — | — | — |
| The inspection sheet | In the stage's place, behind its own tab, on the window's ground and in its inks, and the person can select its text. From its top: the large inspection's mark with the words of its state, a lapsed inspection's sentence in `--ink` and the line "Lapsed by" with the commit and its subject in `--ink-muted`; the inspection's record as labels in `--ink-muted` beside their values; the head's sentences in `--ink-strong`; each round under its title in the caption's ink, with its findings, a round's sentence and its stages; the stages after the rounds; and the sums, the line of the sessions outside the chain, the sentence on a converted cost and the refused calls. Code in a text stands in the fixed-width face. A cost is in `--ink` and `--font-fact`, and its word "converted" in `--ink-muted`. How a stage that failed ended is in `--state-failed`, and so is a line not read. An open finding's close is in `--ink-strong` at the heavier weight, and a closed one's in `--ink-muted`. Nothing of the sheet is red but the inspection's mark. Until the records and the ledger have both answered, and where either was refused, the place holds one sentence in `--ink-muted`. A press of a place of the approval line in a work item's view puts the sheet in front, as its tab does, and marks there each stage of the place's role, as the row of a list of records gives a marked stage; once both readings have answered after the press, the sheet scrolls to the first part it marks, once, and a later list keeps the person's scroll. Where the sheet holds no stage of the role, one sentence stands first, before the inspection's mark, in `--ink`: "The records at `3f2a9c1` hold no stage of the crafter's.", with the head commit the records were read at. The role stays picked until another place is pressed, a pane comes in front or the view is left. | — | — | — | — | — |
| The approval line | A section headed "Approval line", after what the agent says and before the steps left for the person and the decisions, in the preview and in a view's right column. Its places stand in the order framer, crafter, proofer, inspector, in the form *The themes* gives for the theme, as places of one width that share the line's width. A work item whose route the daemon sends holds the place of each role whose stages its route runs, as [A work item's route](iadd.md#a-work-items-route) names them: the crafter's, the proofer's and the inspector's under the whole Owl Chain, the crafter's and the inspector's under the inspection only, the crafter's and the proofer's under the review only, and the crafter's under a routing whose rows read direct, the one the orchestrator judged and the one whose judgment's block the person removed alike, since its records stand. A route left to the orchestrator holds the whole Owl Chain's places until the orchestrator judges it, and the places of the route it judged once it has. No route holds the framer's place, since no route the window offers runs the frame stage. A place out of the route stands only where something says of it: an open question its role asks, a stage of its role that runs or failed, or records that say how far it came, such as a frame, an inspection or a run of the broad gate. A work item that carries no route, as one made before routes were offered or in a repository not on the Owl Chain, holds the crafter's, the proofer's and the inspector's places, and the framer's only where something says of it. A work item on the direct route the person chose draws no approval line. After the heading "Approval line" stand the route's words, as the "Route" field of the "New work item" form names the route, such as "Review only", and for a route the orchestrator judged, and for a routing's direct whose judgment's block the person removed, as the fact "Route" of the view names it, such as "Direct, left to your look", in `--ink-faint` at weight 500, as the sum after the heading "Changes" stands. Each place holds the mark of how far its role came, the role's name with one capital in `--ink`, and under the name a note of two words at most in `--ink-muted`: "Not started" for a place not started, "Needs you" for one that waits on the person's answer, the stage the work item's chain runs for the role, or the stage the chain command handed a pane's session for it, "Framing", "Phase 2", "Round 2", "Fix pass" or "Judging", for a place at work, "Broad gate" for the inspector's place while the chain or a pane's chain command runs the repository's broad gate, "Failed" for one whose stage failed, "Gate failed" for the inspector's place where that broad gate failed, and otherwise how it ended, such as "Framed", "1 commit", "3 rounds", "Cleared", "Withheld" or "Undecided". The role's name stands on one line, and a view's right column, `--facts-width`, is wide enough for four places that each hold on one row the place's mark, the longest role's name and the inspection's place in every theme, with the column's scroll bar beside them where the system shows scroll bars. So a place's sides and the gaps of its row are `--space-2`. A note wider than its place breaks between its two words. An inspector's place not started where the gate's run is recorded says "Gate passed". A place not started takes the mark of a work item asleep, a place at work the mark of work, and one whose role failed the mark of a failure. The inspector's place where the broad gate failed takes the mark of a wait, since that failure is no failure of the inspector. The mark says the role's name and the place's whole words to a pointer and to a screen reader, with the commit a verdict names, the round a stage belongs to, and the age of a wait or of a stage that runs. After each place's name but the last place's stands the rule that joins it to the next place, where the theme draws one. The inspector's place holds the inspection's place there, drawn as on a line at the size of an icon, `--icon`. The inspector's place says "Cleared" only where the inspection is cleared at the branch's head commit. Where a later commit lapsed the inspection, the place takes the mark of a wait and the note "Inspection lapsed", and the inspection's sentence, which says why it lapsed, stands under the places. Under the places stands one line of text for each place that has something to say, the role's name, a colon and the text: the question it waits on, why its stage failed, or the verdict's reason or question. The line is in `--ink-muted`, and in `--state-failed` for a place that failed. In a work item's view a place that has started is a button that fills its place, with its mark, its name and its note, and says the mark's words to a screen reader; a press puts the inspection sheet in front with the place's role picked. A place not started stays a mark, and so does every place of the preview. | — | `--hover` under a place that is a button. | `--pressed` | The picked place, on `--selected` with `--selected-edge`, under the pointer too. | The ring, on a place that is a button. The keyboard stays on the place when the column is drawn again. | — |
| The route of a work item's view | A fact of a view's right column, labelled "Route", after "Base" and before "Worktree", in the form of the column's other facts, where the work item carries a route. A route the orchestrator judged reads its judged words, "Whole Owl Chain", "Inspection only", "Review only" or "Direct, left to your look", then ", judged by the orchestrator on" the day, a colon and the judgment's grounds, which break over as many lines as they take. A route left to the orchestrator and not judged yet reads "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges." A routing whose rows read direct and whose judgment's block the person removed reads "Direct, left to your look", since its records stand. A route the person chose reads its label in the form's "Route" field. A work item that carries no route has no such fact. | — | — | — | — | — |
| The steps of a work item's view | A section headed "Steps for you", after the approval line and before the decisions, in the preview and in a view's right column, where the work item's record holds a step left for the person, such as the look a route the orchestrator judged direct leaves. Each step is a row of a list of records in the form of a decision: what it asks in `--ink-strong` at weight 500, with "Mark taken" at the row's end in a view while the step is left, in the form of a button, then how the person takes it, and its grounds after "Grounds: " in `--ink-muted`. Each text is plain, with its line breaks kept, and the person can select it. A press of "Mark taken" sends the person's mark, and once the daemon's answer arrives the step reads "Taken" in `--ink-muted` at `--size-caption` in place of the control, and what it asks turns `--ink-muted`. A refusal is said in the status line. | — | — | — | — | — |
| An account's name | The name in `--font-fact` and `--ink-faint`, after the facts of a line of the inbox and after a pane's label on its tab, only where the account differs from the one its repository or its work item gives. In the Accounts dialog an account is a row of a list of records, with the default said in words. Under its name stand its folder in `--font-fact` and `--ink-faint`, then the state of its sign-in, its usage with the time it arrived, its last refresh and the sentence on what a refresh spends, each in `--ink-muted` at `--size-caption` and wrapped. The name and these lines take the row's whole width, so a name breaks inside a word only where it is longer than the row. Under them, the default said in words and the row's buttons stand on a line of their own, and wrap where they do not fit. "Refresh usage" is a button of that row and not the main button. The form under the list holds no field: "Add an account" opens the sign-in pane at once, and the account's row appears, named from the login, when the sign-in ends signed in. The sign-in pane stands under the list. | — | — | A selected line draws the name in `--ink-muted`, as it draws its age. | — | While a sign-in this window started waits on the daemon or runs, "Add an account" and each row's "Sign in" are disabled, so no second sign-in replaces the pane the dialog draws. |
| The Machine dialog | The form of a dialog, headed "Machine". Under the heading stands what the daemon read of the machine, as one sentence in `--font-fact`, wrapped. Under it stands a row for each cap, "Agents at once", "Worktrees", "Panes side by side", "Scrollback lines" and "Heavy commands at once": the cap's name, its field, eight characters wide, with "Use the default" beside the field, and under them the sentence that states the default and the numbers it came from, in `--ink-muted` at `--size-caption` and wrapped. "Use the default" is a button and not the main button, and is disabled while the cap follows its default and nothing else is typed. The row "Scrollback lines" is not drawn where the daemon sends no scrollback, as one of an earlier build does. Where sessions wait for the machine, the agents' row ends with the caption "Waiting for the machine", and under it stands a row for each session that waits, in the order they start: its work item's name in `--ink`, and under the name what it waits to run in `--ink-muted`: a chain's stage by its name, as in "Proofer, round 1"; a session whose stage the work item's chain does not list yet by its role and its stage, as in "Proofer, round"; and a session with no role, which only a daemon before release 0.0.5 started, as "Session" and its number. No session is named by its prompt. Where heavy commands run or wait, the row of heavy commands ends with the caption "Running and waiting", and under it stands a row for each, in the queue's order: its work item's name, or the last part of the folder it runs in, in `--ink`, and under the name in `--ink-muted` whether it runs or waits, the command's name, why one that waits stands where it does, and how long it has run or waited. Where heavy commands ran, the caption "What ran" follows, with a row for each command of each repository: the repository's name and the command's in `--ink`, and under them in `--ink-muted` how many runs, the longest, the most memory and the highest load, "not read" where no reading was made. "Save" is the main button. | — | — | — | — | — |
| The Settings dialog | The form of a dialog, headed "Settings", opened by "Settings…" of the application menu, on ⌘,, and by a ⌘ click on a file a pane printed where no editor was chosen. It holds the field "Open files in", a menu of the editors of Owlery's list the Mac holds, by name, with "Show in Finder" last. The menu stands on the choice kept, or on the first editor where none was kept. Under the field stands the sentence "A ⌘ click on a file a pane printed opens it here, at the line the pane named. ⇧ ⌘ click shows it in Finder." in `--ink-muted`. Under the sentence stands a row for each stage, in the order of the daemon's stages, each named by its word in `src/shared/stage-models.ts#STAGE_WORDS`, "Frames" first. A row is the stage's name, a menu of the models "Fable", "Opus", "Sonnet" and "Haiku" standing on the stage's model in force, and "Use the default" beside the menu. Where the workflow's model of a stage is none of the four, the menu offers it first, by the name the file gives it, or as "Claude Code's default" where the file names none. "Use the default" is a button and not the main button, and is disabled while the stage follows its workflow's model and nothing else is chosen. Under the rows stands one sentence in `--ink-muted` that says where a stage's model comes from, and names the Owl Chain's model where every stage's is the same. The rows and their sentence are not drawn where the daemon sends no models of the stages, as one of an earlier build does. "Save" is the main button: it keeps the editor and sends the daemon each stage whose menu was changed or whose "Use the default" was pressed, and closes the dialog once the daemon has taken each. A refusal stands in the daemon's words above the buttons, and the dialog stays open. A Save that names an editor, after a click on a file opened the dialog, opens that file. | — | — | — | — | — |
| The delete dialog | The form of a dialog, headed "Delete" and the work item's name. Its first sentence, which says what the delete does or what it would lose, is its lead, in `--ink`. Under it stands a section for each kind of thing the delete removes or loses, its head stating how many: "39 commits no other branch, no remote and no tag holds". A section that would hold the branch and the folder names them in its head: "The branch and the folder removed from disk". Each entry stands on one row of `--detail-line`, with no gap between rows. A commit's row holds its short hash in the fixed-width face and `--ink-muted`, in a column as wide as the list's widest hash, then its subject in `--ink`, cut to one line. A path's row holds the path in the fixed-width face, cut to one line. Each row's tooltip holds its whole subject or path. A list of more than ten rows is ten rows tall and scrolls, and comes to rest on whole rows. Where the daemon listed fewer entries than it counted, "and N more" stands under the list. "Nothing on a remote is removed." stays in `--ink-muted`. Under the losses the dialog names the work item's sessions in two sections: "Running sessions that end", and "Sessions waiting for the machine that leave the queue" for a session that has not started. A section stands only where it holds a session. The dialog before an archive, the repository's removal dialog and the dialog that asks before the daemon ends name their sessions in the same sections. While the dialog is open, a list whose entries did not change stays as it is drawn when the daemon sends its lists, so it keeps its scroll and the tooltip under the pointer. Each opening of the dialog starts every list at its top. The repository's removal dialog draws each work item's loss in this form. | — | — | — | — | — |
| The close dialog of panes | The form of a dialog whose one sentence stands in the place of its heading. It opens before a close of panes where the session of any of them is working: at a pane's "×", at ⌘W, at "Close Pane" of the pane's own menu and at each close item of a pane's tab's menu. A close where no session is working asks nothing. The sentence names each working pane by its tab's label and says how many panes the close ends: "Claude Code is working. Closing the pane ends its session." for one pane, and "Claude Code is working. Closing 3 panes ends its session." for more. The keyboard starts on "Cancel". "Cancel" and Escape close nothing. The main button closes every pane of the close, and reads "Close pane" for one pane and "Close 3 panes" for more. Where the daemon stops listing a pane of the close while the dialog is open, the dialog closes and closes no pane. | — | — | — | — | — |
| The rename dialog of a pane | The form of a dialog, headed "Rename" and the tab's label, opened by "Rename…" of a pane's tab's menu. It holds one field with the tab's label in it, all of it selected, which takes 60 characters at most, and under it the sentence "An empty name names the pane by its kind again." in `--ink-muted`. "Save" is the main button. It gives the pane the field's name without the white space at its ends, and the name then names the pane wherever the window names it by its tab's label. A renamed pane keeps its place among the panes of its kind, so the other tabs keep their numbers. An empty name takes the name off, and so does the label the pane's kind gives it, which the field holds at the opening for a pane with no name, so a Save of the untouched field changes no tab's number. The daemon keeps the name as long as the pane, through a reload of the window. The dialog closes once the daemon has kept the name. A refusal stands under the field in `--state-failed`, and "Save" can be pressed again. Where the daemon stops listing the pane while the dialog is open, the dialog closes and names nothing. | — | — | — | — | "Save" while the daemon has not answered it. |
| The route dialog of a work item | The form of a dialog, headed "Route" and the work item's name, opened by "Route…" of a work item's menu, which stands after "Rename" on the menu of a work item that is not archived. It holds the "New work item" form's "Route" and "When it is done", with their options, their order and the hint under each, for the work item's repository and its stored base, so a merge is offered only into a base that none of the branches the person merges matches, and under "Review only" "When it is done" offers "Stop at the branch" alone. Under "Direct, no records" the hint goes on: "Panes opened before the change carry the Owl Chain until you close them." The fields open on the route the work item holds, on "Leave it to the orchestrator" where its route was left to the orchestrator, judged or not, and on "Whole Owl Chain" and "Open the pull request" where its route is none the field offers. Under them stands the field "Why", with "Owlery writes this into routing.md with the change." under it in `--ink-muted`, and the keyboard goes there once the fields stand. The fields stand once the daemon has answered the plan of the work item's repository. Where the plan says the repository is not on the Owl Chain, the dialog says "This repository is not on the Owl Chain, so its work items have no route." in their place. "Change" is the main button. The dialog closes once the daemon has stored the change, and the work item's preview and view then show the route it changed to, and say what its commit waits for while it waits. A refusal stands under the fields in `--state-failed`, and "Change" can be pressed again. | — | — | — | — | "Change" while no field stands and while the daemon has not answered it. |
| The warning of the "New work item" form | Under the form's name, after the branch, the folder and the setup, where the daemon sent the disk. One sentence says that the disk may not hold the worktree, or the worktrees of a creation of several issues, with the free disk, the 10 GB kept free and what a worktree of the repository takes. Another says that the worktrees pass their cap, with the worktree's number, or the first and the last number of a creation of several, and the cap. The two stand in one paragraph, wrapped, at `--size-second` in `--ink`, and in no state's colour: they are no work item's state, and principle 3 keeps the theme's one signal for a work item that needs the person. "Create", and "Create N work items", can still be pressed under them. | — | — | — | — | — |
| The stage side by side | Where "Side by side" is pressed and the stage holds two panes or more, the panes stand as tiles, row by row: in two columns for 2 to 4 tiles, three for 5 to 9 and four for 10 to 16. The last tile spans what is left of its row. A rule of 1px in `--rule` stands between two tiles, in the middle of the margin between them. | — | — | — | — | — |
| The lines of the daemon's chain | At a view's foot, above the inspection's place, a list with no heading of its own, which a screen reader names "The daemon's chain". First stands the line of the broad gate the work item's chain ran last, then a line for each session of the chain's stages the daemon still lists, the latest first. A line is a row of a list of records: the mark and the word of its state, then "Broad gate" with the gate's command in the fixed-width face, or the stage's prompt as the daemon shows it, with "Stop" while the gate's command or the session runs and "Show output" where the daemon kept what the gate printed. Under it stand a session's answer, or the error of a gate or a session that failed, in `--ink-muted`, and what a failed session's process printed on its error stream, or what the gate's command printed, whole and wrapped in the fixed-width face at `--size-caption` in `--ink-muted`, and the person can select it. Where the daemon lists no session of the work item and its chain holds no gate's run, no list is drawn and the foot holds the inspection's place alone. | — | — | — | Each button takes the ring. | — |
| The issues of the "New work item" form | A field "Issue" above "Name", in the form of a field, empty when the form opens. Once it has the focus, a list of the repository's open issues stands over the form below it, headed "Open issues of <owner>/<repository>" for the repository the issues' addresses name: the issues assigned to the person under "Assigned to you", the rest under "Newest open issues", and, once the words typed in the field pause, each open issue of that repository GitHub's search found for them that no row above holds, under "Found on GitHub", or, where the newest stand alone, the newest with no heading, each issue a row of a list of records: the number in `--font-fact`, the title in `--ink`, then its labels and its assignees' logins in `--font-fact` and `--ink-faint`, "closed" in `--ink-muted` for a closed issue read by its number, and, for an issue another work item carries, "Work item <name> carries it" in `--ink-muted`. With nothing typed, a cut list says under its last row "The 100 newest open issues. Type words to search them all, or a number." While the search runs, the list says there "Searching GitHub for "<words>"…", and where the search found as many issues as it asks for, "The first 100 issues GitHub's search found. Type more words for fewer." Where no row stands for the words, the field says under itself "No open issue matches "<words>". Type a number for another." once the search found none, or why the search was refused. Against a background process of an earlier build, which searches no issues, it says "No listed issue matches "<words>". Type a number for another." and that the process searches no issues. A list that could not be read says why under the field, at `--size-second` in `--ink` and in no state's colour, with a button "List again". Return and a press pick the highlighted issue in place of the pick and close the list; ⌘Return and a press with ⌘ held add it after the issues picked and keep the list open, where "Picked" in `--ink-muted` marks each issue picked, and an issue picked joins the pick once. The issues picked stand under the field in the order picked, one to a row, each as its number in `--font-fact` and `--ink-muted` and its title in `--ink`, cut at the room the row leaves, with a quiet button "Remove" after it that takes that issue out, and the field stays empty for more words. "Clear" after the field takes every issue out. One issue picked fills "Name" with its title. With two issues or more picked, "Name", "Branch" and "Open" are hidden, the place under the name says nothing of a branch or a folder, since each work item takes its issue's title and a branch Owlery makes from it and the creation opens no pane, its warning counts every worktree the creation makes, and the main button reads "Create N work items". | A row: `--hover` | A row: `--pressed` | The row ↑ and ↓ moved to: `--selected` with `--line-edge-selected`, which a screen reader reads as the active option | The ring, on the field | Where "Register the repository only" is checked, as the system draws a field that takes nothing |
| The route of the "New work item" form | Under "Open", two fields in the form of a field, "Route" and "When it is done", each with a sentence under it in `--ink-muted` at `--size-second` for the option it holds. "Route" offers "Whole Owl Chain", chosen when the form opens, "Leave it to the orchestrator", "Inspection only", "Review only" and "Direct, no records". "When it is done" offers "Open the pull request", chosen when the form opens, "Stop at the branch", and "Merge into <base>" where the base, without a remote's name, matches none of the branches the person merges; under "Review only" it holds "Stop at the branch" alone, and under "Direct, no records" it is hidden. Both are hidden where "Register the repository only" is checked and where the repository is not on the Owl Chain. The sentences are those of [A work item's route](iadd.md#a-work-items-route) in the window's words: the merge's names the base and the branches the person merges, and the one under "Leave it to the orchestrator" names the four routes the orchestrator chooses from, the whole chain, the inspection only, the review only and direct, and that direct leaves the person's look as a step. | — | — | — | The ring. | — |
| The branches you merge of a repository's settings | A field "Branches you merge" after "New work items start from", in the form of a field, holding the repository's patterns with commas between them, and `~DEFAULT_BRANCH` as its placeholder where it holds none. Under it, in `--ink-muted` at `--size-second`, a sentence says that Owlery never merges into the default branch, named where the daemon read it, nor into a branch the patterns match, how a pattern is written, and that Owlery refuses a pattern with any other part of a ruleset's syntax. | — | — | — | The ring. | — |
| The branch of the "New work item" form | A field "Branch" under "Starts from", in the form of a field. Its first option is "No branch yet", chosen when the form opens. Under it stand the groups "Local" and "Remote", each branch by its name. A branch another worktree has checked out stands among them disabled, labelled "<branch>, checked out in <folder>", and so does a remote's branch whose local branch of its name another worktree has checked out. Under the name, the branch's place says what the creation does: "No branch yet. The first commit or a rename makes owlery/<name>.", with an issue picked "Makes owlery/<name> with the issue's record.", "Checks out <branch>." or "Checks out <branch>, tracking <remote>/<branch>.", in `--font-fact` for the names. | — | — | — | The ring. | An option of a held branch, as the system draws an option that takes nothing. |
| The place of a work item's branch | The branch's name in the fixed-width face, in a line's preview and a view's head. A work item with no branch says "No branch yet" there, in the sans and `--ink-muted`, its line's last fact says the same where nothing says more, its menu holds no "Copy branch name", its inspection's place is blank, and its view shows no pull request section. | — | — | — | — | — |
| The issue of a work item | The issue's number, as `#50`, in `--font-fact` and `--ink-faint` after the title in the first row of its line, at the end of the room the title takes and before the line's marks and its age, which the title's cut never hides, and in a view's facts as the row "Issue", with the number and the title. A press on either opens the issue on GitHub, and a press on the line's number selects no line. The line's menu holds "Open issue #50 on GitHub". A work item with no issue shows none of them. | The number underlined | — | The number in `--ink-muted` on a selected line | The ring, on the view's row | — |

The app draws the approval line for every work item whose daemon sends what its records say, but for a work item on the direct route the person chose, which makes no records. A route the orchestrator judged direct keeps its records, and its line holds the crafter's place. It lights the inspection's mark where the inspection is cleared at the branch's head commit, and draws the mark parted where a commit after the inspection lapsed it, each in the form above.
check: apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts

## The voice of the window's words

No theme changes a word. The window speaks as a clerk's note does: it says what is so and what will happen, and leaves the judgment to the reader.

- **A whole sentence that names the thing.** "A delete removes the work item's worktree and its local branch, and takes the work item off Owlery's lists." A label of a part is a noun, and a button is the act it does: "Open the work item", and never "OK" or "Yes".
- **What will be lost is said before it is lost, and so is what will not be.** "Nothing on a remote is removed."
- **A fact of the inspection is said as a fact.** "An inspection binds to one commit and lapses if another lands after it."
- **A key is named in a sentence.** "J K move through the inbox."
- **A state is two words at most.** The four states are "Needs you", "Working", "Finished" and "Asleep", and the window names a state by those words wherever it names one. Where a sentence counts the work items in a state, the words follow the count: "1 needs you, 2 working". The sidebar's status line reports the daemon: "Daemon running, 2 agents".
- **Sentence case.** A heading, a label and a button begin with one capital. No label is set in capitals with its letters spaced apart.
- **No first person, and no greeting.** The window is not the agent and does not speak as one. What an agent says is shown as the agent's, in its own card.
- **No word that sells.** No "magic", no "supercharge", no claim of speed, no exclamation mark and no emoji.

## What to avoid

A change to the window that draws one of these is refused at its review, whichever theme it is drawn in. The products below are named for what their public pages showed on 2026-11-22. No product's app was run, so what an app looks like past its own front page is not stated here.

### The marks of a generic AI product

1. **Purple, and gradients of purple into blue or pink.** A violet glow behind a panel, or a gradient across a headline or a button. No theme holds a purple, and no theme draws a gradient across a headline, a button or a panel.
2. **Sparkles.** A four-pointed star beside a word, to say that a model does it. The Claude Code documentation page carries one on its "Ask Assistant" button.
3. **Chat bubbles and the prompt box.** A transcript of rounded bubbles over a box that says "Ask anything", with a model's name on a chip under it. The front pages of Orca, Conductor and Cursor each show their app as that screen. The desktop has no chat screen, and the window's mark of a wait was once a speech mark, which no theme draws again.
4. **Glass.** A translucent panel that blurs what is behind it. A blur costs the graphics process memory the product measures.
5. **Rounded everything.** Buttons and fields as full pills, cards with corners of 12px and more, round pictures of people. Linear's "Sign up" button and Cursor's download buttons are pills.
6. **The eight marks this window once had.** A blue slate ground with amber and sky accents. Inter, Space Grotesk and JetBrains Mono. Labels in tracked capitals. A 30px title over 68px lines and 44px buttons. An empty preview. One radius of 8px and one 1px edge on everything, with a dashed circle for the inspection's mark. A logo's row of its own under the traffic lights. No hover, no motion and no icon of a state. The study of 2026-11-19 diagnosed them and the window has none of them now.
7. **Words that sell.** "Magic", "supercharge", "100x", an exclamation mark, a greeting from the agent in the first person, an emoji in a label. Orca's front page opens with "Ship 100x with the agent IDE", and [product.md](product.md) refuses claims of throughput.

### The patterns of the nearest products

| Product | Source | What its page draws | What Owlery does not take |
|---|---|---|---|
| Orca | `https://www.orca.dev/` | A cool near-black ground, a white grotesque headline and a strip of pill tabs. The app is a tree of worktrees with each agent's logo on its row, split panes of chat with a prompt box in each, and a status bar of usage meters. | The agents' brand logos as a row's icon, the prompt box, the bar of meters, the claim of speed. |
| Conductor | `https://www.conductor.build/` | A black ground under a field of pixel stars and ASCII figures, and a pixel logo. The app is a sidebar of workspaces, a chat transcript in the middle, and a right column of changed files with green and red counts under a green "Merge" button. Team members' round photographs stand in the sidebar. | The decoration of pixels and ASCII, the green button of a merge, photographs of people. Its right column of commits and changed files is close to the window's own, so the window's column is told apart by the approval line and the inspection's mark at its foot. |
| Linear | `https://linear.app/` | A near-black neutral ground, a tight grotesque, a headline whose first sentence is white and whose rest is grey, captions in tracked fixed-width capitals, and figures drawn as isometric hairlines. | The two-tone headline, the tracked capitals, the hairline figures. |
| Cursor | `https://cursor.com/` | A warm near-black with cream ink, the app's windows floating over an oil painting of a landscape, an orange for links, and pill buttons. | The painting behind a window, the orange. Its warm ground and cream ink are close to Desk's dark appearance. |
| Claude Code's desktop app | `https://code.claude.com/docs/en/desktop` | The documentation page: a warm dark ground, page titles in a serif, a terracotta orange for the active item and for the line over a title, the spark logo, and a sparkle on "Ask Assistant". | The orange, the spark, the sparkle. Its serif titles on a warm ground are close to the serif titles of Desk's light appearance and to the serif of what an agent says in Desk and Register. |

The neighbours fall into two camps. Orca, Conductor and Linear draw in neutral black with a grotesque, and Night watch stands on that ground with the eye's yellow and the eye mark, which none of those pages draws. Cursor and Claude draw in warm black with cream, and Desk stands there. No page opened draws a ruled register, an approval line or an inspection's mark.

## A pull request that changes the window carries its screenshots

A pull request that changes the window carries a screenshot of each view it changed, in Night watch's dark and light appearances, and in each other theme that draws the changed part differently. Its review reads the screenshots against this document: each form against *Components and their states*, each value against *Tokens*, each word against *The voice of the window's words*, and the whole against *Principles* and *What to avoid*. A screenshot is made from the built app, and the views are the summary, the inbox, the question screen, a work item's view, the find bar over a pane of that view, the view of a work item parked with questions, the view of a work item whose batch waits, the view of a finished work item, that view with its proofer's place pressed and a round's record shown, the view of a work item whose inspection lapsed, that work item's commits in the inbox's preview, marked with what its records name, the views of the work items made on "Review only", on "Inspection only" and on "Direct, no records", the view of a work item whose route the orchestrator judged direct, with the step left for the person's look, the view of a work item whose build of a phase failed, with the failure under its approval line, the view of a work item whose branch took another work item's unmerged commit, with the whole sentence of how to take that work, the view of a work item whose setup failed, scrolled to its setup, a menu, the route dialog of a work item, a work item's view whose tabs carry each colour with a tab's menu open, the rename dialog of a pane, the "New work item" form with "Review only" chosen, the "New work item" form listing a repository's issues, the "New work item" form with words typed and the issues GitHub's search found, the "New work item" form with two issues picked, a repository's settings, the Accounts dialog, the Accounts dialog while the login of an account "Add an account" adds runs, the Accounts dialog with the row that login named, the Machine dialog, the Settings dialog, the delete dialog of a work item with many commits, the sidebar where a filter and a search leave no repository, and the dialog of the records place moving the check. The pull request that adds a view to the run adds it to this list, in both editions of this document, as principle 8 says of a form's row. No other sentence of this section counts the views.

**`pnpm run screenshots`, run in `apps/desktop`, makes the screenshots.** It builds the app and starts it in the background, so the window takes neither the keyboard nor the pointer of the person who runs it. The window is drawn at opacity 0, so their screen shows nothing of it, and the command captures the page and not the screen. The app opens on a temporary repository with seventeen invented work items: one needs the person, one is at work, one is at review, one is finished, one is asleep, one is parked with two questions, one holds an inspection that a later commit lapsed, one holds decisions made without asking with a reversal, a setup that failed and a commit since the person last looked, one was made through the form on "Review only" and holds its routing and a round that left no finding, so its line says that its route took no inspection, one was made through the form on "Inspection only" and holds its routing, one was made through the form on "Direct, no records" and holds one commit and no records, one holds one commit, then its routing, whose route the orchestrator judged direct on that commit, and the step that judgment left for the person's look, committed together as the judgment commits them, one holds a routing that names a framer and is stored with a chain that stopped where its frame stage failed, one holds a routing that names a framer and a crafter, its frame, its first phase's build and that phase's record, and is stored with a chain that stopped where the build of its second phase failed, one holds its routing and a merge of another work item's commit that the base does not hold, so its line in the inbox waits and names the commit its branch took, and its view says after its approval line the whole sentence, with how to take that work, and two were handed over together from two invented issues, as one request whose questions wait for the person. The views of the work items made on "Review only" and on "Inspection only" show the approval line, which holds the places their routes take after the route's words, above the work item's commits and changes, the view of the direct one shows its commit, no approval line, and a foot whose head says that its route takes no inspection, and the view of the one judged direct shows its approval line, which holds the crafter's place after "Direct, left to your look", its foot, which says that the person's look decides it is done, and its step under "Steps for you" with "Mark taken", above the commits and the changes. The view of the one whose frame stage failed shows the approval line with the framer's place failed and the stage's failure under the places, and the view of the one whose build of phase 2 failed shows it with the crafter's place failed and the stage's failure under the places. The view's work item is the one that needs the person. The run stores it with a chain that stopped where its broad gate failed, so the gate's line at the view's foot shows the mark and the words of a failure, and the screens show the mark and the words of every state. The run presses "Show output" on that line before the view's shot, so the shot shows what the gate's command printed, in the fixed-width face, under the line. It carries no decision made without asking and no words of its setup, so its line's second row gives its whole width to the chain's sentence. No agent runs: a pane's process is a fixture, and a state is what the run tells the daemon. The run starts no chain itself, and no stage of a chain starts: its chains stand recorded, but for the one the daemon resumes once the run answers its question, which runs while its first stage waits for the machine and never starts. It commits with git, in a work item's worktree, the records a chain's stages write there, through the writers the chain's own code calls. It also stores the chains of the parked work item, of the finished one, of the view's work item and of the work item whose stage waits for the machine in the daemon's run folder before the app starts, as a daemon that ran them stored them. The work item at review holds one commit and no record, and four panes: the tabs of three of them carry green, blue and pink, and the blue one is renamed. The view's work item holds its routing, whose route the orchestrator judged as the whole Owl Chain, and one round's record, so its facts show the route with the judgment's day and grounds, and its approval line, on the whole Owl Chain, which holds no framer's place, shows the crafter's and the proofer's places finished and the inspector's place, which says that the broad gate failed, in the inbox's preview and in the view, whose shot scrolls the right column until the approval line is the last thing in it. The parked work item is stored with a parked chain. Its worktree holds the records of a round that left no finding and of the broad gate's run, and its record of questions holds two questions of the inspector's, which the run writes there. Its approval line counts the one round and marks the inspector's place, which waits on the questions. The parked view's shot scrolls its column until the decisions stand last, so it shows the approval line and the sentence of a word not committed. The finished work item is stored with a rested chain and a pull request, as the paragraphs below say. No shot shows a stage at work: the daemon reads a chain stored as running as stopped when it starts, and the stage of the chain it resumes waits for the machine. The repository is on the Owl Chain, so a Claude Code pane of the scene carries the bundle. The command writes one PNG file of the window's size, 1440 by 900, for each view of the list above in each appearance of Night watch, named `<theme>-<appearance>-<view>.png`. `OWLERY_SCREENSHOT_THEMES` adds themes: `all` for every theme, or names with commas between them, such as `register,desk`. The files go into `apps/desktop/screenshots/`, in a folder named by the time the run started, which git ignores. Where `OWLERY_SCREENSHOT_DIR` names a folder, they go there.
check: apps/desktop/test/screenshots.test.ts

**The scene holds a work item whose inspection is cleared and one whose inspection lapsed.** The finished work item's branch holds the records of a chain that ended in a cleared inspection, so its line and its view show the lit mark, and its view's foot says "Cleared at" with the cleared commit. The run commits the records of a cleared inspection in one more work item's worktree with git, as Owlery's code writes them, and one commit after them, and that work item holds no pull request. Its line shows the parted mark, waits, and says "Inspection lapsed" in its second row. Its view's foot shows the parted mark with its words and the inspection's sentence under them, and nothing to press. The view `commits` opens that view, then the inbox, whose preview then shows that work item, and scrolls the preview until its commits are the last thing in it. No other view shows that preview, so the shot differs from the lapsed view's whether or not the view's right column holds everything. There the commit round 1 read says "Round 1". The commit that the gate's run and the inspection name says "Gate passed" and "Cleared", and "Cleared" carries the parted mark. The commit after them that changes `avatars.ts` says "Lapsed it".
check: apps/desktop/test/screenshots.test.ts

**The files are committed with the change, and the pull request's body shows each as `![what it shows](../blob/<commit>/<path>?raw=true)`.** They are committed in the pull request's own records under the records root's `threads/`. `<commit>` is the full id of the commit that holds the file, and `<path>` is the file's path from the repository's root. GitHub reads that link from the pull request's own address, and it is the form GitHub's documentation gives for an image of the repository in a pull request. A path written as a Markdown file of the tree links an image, such as `images/inbox.png`, is not drawn in a pull request's body. The link names a commit and not the branch, so the image the body shows is the one made at that commit, whatever lands on the branch after it.

No gate decides whether a pull request "changes the window". That is a judgment of meaning, and the review holds it.

**The parked work item of the screenshot run carries a chain whose broad gate passed.** The run stores that chain, and what its gate printed, in the daemon's run folder before the app starts. The view of the parked work item shows that gate's line at its foot, above the inspection's place, with the finished mark, the gate's command and the button that shows what the command printed.
check: apps/desktop/test/screenshots.test.ts

**The finished work item of the screenshot run carries a pull request whose checks passed.** The run stores the pull request with the work item before the app starts, with the cleared commit as its head. The daemon reads a stored pull request again through `gh` while a window is connected, so the run puts a stand-in for `gh` first on the login shell's `PATH`. The stand-in answers that read and notes each call, and no call reaches GitHub. Its line says so in its second row, and its view shows the pull request's number, its state and each check under the inspection's place.
check: apps/desktop/test/screenshots.test.ts

**The screenshot run's "New work item" form lists two invented issues and finds a third, and the view's work item carries one of them.** The run's stand-in for `gh` answers `issue list`, the list of the issues assigned to the person and the search among it, and `issue view` beside the read of the pull request, and notes each call. Its search finds, for any words, one more invented open issue that neither list holds. The view's work item's records hold an `issue.md`, so its line shows the issue's number and its view the row "Issue". Beside the view `dialog`, the run takes the view `issues`: it opens the form, puts the focus in "Issue" and presses ↓ once, so the list stands over the form with its first issue highlighted. After it, the run takes the view `issues-found`: it opens the form, types into "Issue" a word no listed issue holds, and waits until the issue the search found stands under "Found on GitHub".
check: apps/desktop/test/screenshots.test.ts

**The scene holds a request of two work items whose questions wait, and the run captures the question screen.** The run stores two work items under one request before the app starts, each named by the title of an invented issue that the stand-in for `gh` does not list, and starts no pane for either, as a creation of several issues opens none. In each one's worktree it commits with git, through the writers the stages call, the routing and `issue.md` in one commit, as the creation commits them, then the batch. The first one's route was left to the orchestrator, which judged the whole Owl Chain and recommended Sonnet for the review rounds, so its judgment's commit holds the route question and, after it, the question of that model. The second one's routing names a framer, and its frame's commit holds `frame/questions.md` with two rows a person answers and a question of the batch for each. The request is then ready, so the inbox's shot shows both lines waiting for answers and the sidebar's "Questions" counting the request. The view of the question screen opens it from the sidebar, with each question's default chosen. The view of a work item whose batch waits opens the first one's view, whose section lists its questions under "Waiting for your answers" with "Answer the questions". The view of the form with two issues picked opens the form, adds both listed issues to the pick with ↓ and ⌘Return, and presses the form's head, which takes the keyboard out of "Issue" and closes its list. So the two picks stand under the field, "Name", "Branch" and "Open" are hidden, and the main button reads "Create 2 work items". Cancel then closes the form, and nothing is created.
check: apps/desktop/test/screenshots.test.ts

**The screenshot run captures the summary.** The run takes the look before the scene's inspections are cleared. It makes the finished work item's cleared commits before the app starts, sets the branch back to the commit before them, and moves the branch forward to the cleared commit once the look is taken. So the summary leads with a work item whose inspection was cleared since the look and one whose inspection lapsed since it.
check: apps/desktop/test/screenshots.test.ts

**The views of the finished work item and of the lapsed one show an inspection sheet.** Each opens to its sheet, so the sheet is in front in both shots. The finished work item's records hold two rounds: the first leaves one finding, a commit fixes it and the finding's close names that commit, and the second leaves none. The run appends an entry for each stage of that chain to the daemon's ledger, each with what the stage used, so the ledger holds a converted cost for each stage. Each agent's entry also names the session it ran in, the account the scene keeps beside System default, the model its stage in the bundle's workflow gives and the agent's definition and documents that workflow gave the stage, as a headless session's entry names them, and the gate's entry names none of them, as the daemon writes a broad gate's entry. That sheet shows a finding at its file and line with the commit that fixed it, a round that caught nothing, the cost of each stage with its sum, and under each agent's line its session under that account on its model and what it was given. The view `picked` is that view with its proofer's place pressed: the place stands picked, the sheet marks both rounds and scrolls to the first, and the view's commits light "Round 1" and "Round 2". The run then presses "Show the record" on round 1's own line, so the round's record stands under that line in the fixed-width face, and scrolls the right column until the approval line stands at its top. The lapsed work item's sheet shows the commit that lapsed its inspection and a round that caught nothing. The ledger holds no entry of that work item, so its sheet shows no stage's cost and says that the stages ran outside the daemon and that Owlery read no cost of them.
check: apps/desktop/test/screenshots.test.ts

**The screenshot run's scene keeps one account beside System default.** The run writes `accounts.json` before the app starts. The account is handed over by an empty folder of the run's own, is stored as signed in, and holds two limit values. The parked work item is set to it, so its line in the inbox names the account, the settings show the account's field, and the Accounts dialog draws its row. The parked work item's shell pane runs under the account, so its row offers no refresh.
check: apps/desktop/test/screenshots.test.ts

**The screenshot run's scene sets one stage off its default model.** The run writes `stage-models.json` into the daemon's run folder before the app starts, with the review rounds on Sonnet. So the Settings dialog's shot shows "Review rounds" on Sonnet with "Use the default" enabled, and every other stage on Opus with it disabled.
check: apps/desktop/test/screenshots.test.ts

**The screenshot run's scene holds a work item with many commits no other branch holds, and the run captures its delete dialog.** Before the look is taken, the run commits 39 commits on the branch of the work item whose chain's stage waits for the machine, some with a subject longer than a row of the dialog. It writes an untracked file at a nested path and the ignored `.env` into that work item's worktree. The view of the delete dialog opens that work item's menu in the sidebar, presses Delete, and waits until the head of its commits counts at least 39, since the branch also holds the commits of its records. Cancel then closes the dialog, and nothing is deleted. So the shot shows a list longer than the dialog shows at once, cut subjects, and the untracked and the ignored path lists.
check: apps/desktop/test/screenshots.test.ts

**The delete dialog's shot shows a session that runs apart from one that waits for the machine.** The work item whose delete dialog the run captures holds a shell pane and a session that waits under the cap on agents. The view of the delete dialog waits until "Running sessions that end" lists the pane and "Sessions waiting for the machine that leave the queue" lists the session that waits. So the shot shows both sections, each with its head.
check: apps/desktop/test/screenshots.test.ts

**The scene's parked work item holds a reversal whose commit failed.** The run writes one decision made without asking into that work item's record, with the person's reversal of it. Before the app starts, after the parked worktree's commits, it writes a `pre-commit` hook that refuses only a commit holding that record, so the daemon's commit of the word fails each time it is tried. The inbox's screenshot shows the line's words for a word not committed, and the parked view's shows the sentence above the decisions with the hook's line.
check: apps/desktop/test/screenshots.test.ts

**The scene holds a work item whose line carries the count of its decisions, the words of its setup and its badge beside the agent's words, and the run captures its setup.** The run stores it before the app starts, with a setup that failed: its copy of the ignored files met a file the main checkout keeps unreadable while that copy runs, so the setup names the path it could not copy with the error the copy was given. Its record holds a decision made without asking with the person's reversal of it, committed before the app starts, so no word of the person's is owed. Once the look is taken, the run commits two more decisions to that record in one commit, so its line counts two decisions the person has not seen and one reversal, and its badge counts that commit. Its agent says a sentence longer than the line's second row. So the inbox's screenshot shows, in each theme, how the second row shares its width as the row "A line of the inbox" of *Components and their states* says, with the agent's words, the count of the decisions, "Setup failed", the badge and the inspection's place on one line. The view of a work item whose setup failed opens that work item and scrolls its right column until the section "Setup" is the last thing in it, so its screenshot shows the path not copied with its error and "Run setup again". Neither its title nor its branch holds the word the sidebar's search is given in the view where a filter and a search leave no repository, so that view still lists none.
check: apps/desktop/test/screenshots.test.ts

**The screenshot run adds an account by a press, and captures the Accounts dialog during and after its login.** After the view of the Accounts dialog, the run presses "Add an account". The run's stand-in for the CLI holds the login, and the next view shows the sign-in pane of a new account under the list. The run then lets the login end, and the view after it shows the row the login named, by an invented email, as signed in. The run removes that account before the next view, so every appearance draws the same rows. No login of the person's is read and no browser opens.
check: apps/desktop/test/screenshots.test.ts
