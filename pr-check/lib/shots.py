"""The count of the screenshots' links in a pull request's body.

Each file git carries at the head commit under a judged work item's
`screenshots/`, at any depth, holds a link of the body: `![`, an alt text
with no `[`, `]` or line ending, `](../blob/`, a commit of forty lowercase
hexadecimal digits, `/`, a path with no white space, `(`, `)` or `?`, then
`?raw=true)`. The path is read percent-decoded as UTF-8, and a link holds the
file whose path equals it where the object git gives for `<commit>:<path>` is
the head commit's. A link may stand on any line of the body, and the count
reads every line: a body another tool composes carries the links where that
tool puts them. `docs/design.md` *A pull request that changes the window
carries its screenshots* states the rule.

What a text that names a shot in another form meant, a short commit or an
address among them, is a reader's judgment: the count names the file, and
reads no other spelling.

`chain_check.py` hands `count` its own `git`, so every git command of the
check is built and answered in one place. Standard library only.
"""

import re
import urllib.parse

# The folder under a work item's directory that holds its screenshots.
FOLDER = "screenshots"
# One link of the form the count reads. No group crosses a line: the alt
# text takes no line ending, and the path no white space.
LINK = re.compile(
    r"!\[[^\[\]\r\n]*\]\(\.\./blob/(?P<commit>[0-9a-f]{40})/(?P<path>[^\s()?]+)\?raw=true\)"
)
# What a refusal of the count ends with: the form a link takes.
LINK_IS = (
    f"the body holds one link for each file under the work item's `{FOLDER}/`, "
    "`![what it shows](../blob/<commit>/<path>?raw=true)`, whose `<commit>` is "
    "the full id of a commit that holds the file as the head commit does"
)
NO_LINK = (
    "the pull request's body holds no link to `{path}`, a screenshot the work "
    "item committed; " + LINK_IS
)
STALE = (
    "each link of the pull request's body to `{path}` names a commit that does "
    "not hold it as the head commit does; " + LINK_IS
)


def files_at(git, root, ref, item):
    """`{path: object}` of every file git carries at REF under ITEM's
    `screenshots/`, each path from the repository's top; empty where git
    cannot list REF, as for a commit the clone does not hold."""
    out = git(root, "ls-tree", "-r", "-z", ref, "--", f"{item}/{FOLDER}/")
    found = {}
    for entry in (out or "").split("\0"):
        meta, tab, path = entry.partition("\t")
        fields = meta.split()
        if tab and len(fields) == 3 and fields[1] == "blob":
            found[path] = fields[2]
    return found


def links(text):
    """`{path: [commit, ...]}` of every link of TEXT, each path
    percent-decoded as UTF-8. A path that does not decode is no file's."""
    found = {}
    for match in LINK.finditer(text):
        try:
            path = urllib.parse.unquote(match["path"], encoding="utf-8", errors="strict")
        except UnicodeDecodeError:
            continue
        commits = found.setdefault(path, [])
        if match["commit"] not in commits:
            commits.append(match["commit"])
    return found


def count(git, root, items, text):
    """The refusals of the body TEXT's links, `(path, line, why)` each: one on
    the work item's directory for each file of ITEMS, the judged work item
    directories, that no link of TEXT holds, saying whether the body holds no
    link to it or only links whose commit does not hold it as HEAD does.
    Where TEXT is None nothing is counted; the body arm's notice says so."""
    if text is None:
        return []
    linked = links(text)
    listed = {}
    problems = []
    for item in items:
        for path, held in sorted(files_at(git, root, "HEAD", item).items()):
            commits = linked.get(path, [])
            if not commits:
                problems.append((item, 0, NO_LINK.format(path=path)))
                continue
            for commit in commits:
                if (commit, item) not in listed:
                    listed[(commit, item)] = files_at(git, root, commit, item)
            if not any(listed[(commit, item)].get(path) == held for commit in commits):
                problems.append((item, 0, STALE.format(path=path)))
    return problems
