# Grounding: the unit shards stand within their job's limit (#2073)

What produces the failure stands in the repository: the files of the layers before the built app held 9,296 s in the records the run dealt from, 3,099 s for each of three shards, and a shard runs two files at once.

| Run of `check` | `unit (1)` | `unit (2)` | `unit (3)` | `app` |
|---|---|---|---|---|
| 51793841100, release 0.20.0 | 27 min 43 s | 24 min 8 s | 24 min 46 s | passed |
| 51985530521, release 0.21.0 | cancelled at 30 min | 20 min 3 s | 21 min 17 s | failed in its cases |

In the second run the first shard had spent 3,324 s on files when it was cancelled, past the 3,099 s it was dealt, while the second spent 2,257 s in all: hosted runners differ in speed from one job to the next, so a shard's time cannot be told from its deal alone. Dealt into four, each shard holds about 2,320 s of files.

The limits outside the repository that bound the count: GitHub runs at most five macOS jobs at once for the repository's plan (#1070), so four shards and `app` fill it, and a run of `package` or of `check` on another pull request into `main` waits for a runner meanwhile. The speed of a hosted runner is the other.
