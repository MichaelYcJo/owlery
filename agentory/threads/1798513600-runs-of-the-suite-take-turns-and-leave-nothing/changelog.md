# Changelog: runs of the desktop suite take turns, a run that a signal ended ends what it left, and agents are told not to load the machine

Most of this changes how the desktop app's suite starts and ends on a machine that several runs share, for those who work on this repository. What ships in the app is one rule for Owlery's roles, under issue #620 below.

Issue #2105: a run that found the machine taken tried again each time the turn freed, and whichever run tried first went. A run of one file could be passed without end: on 2026-12-27 one waited over 40 minutes and never started, while runs that came after it ran.

- **The runs that wait for the machine start in the order they began to wait**, whatever each of them asks.
- **A run that ends or is killed while it waits holds nobody up**, and leaves nothing a person has to remove. One that is suspended while it stands in the line is passed within 15 seconds, and has its place again once it goes on.
- **A run that waits says how many runs stand before it**, and which run holds what it waits for.

Issue #2170: one run that was suspended, as by Ctrl-Z, sent the runs that waited off without their slots, although other runs would soon have let enough go. In a probe on 2026-12-29 a suspended run of one file let two whole gates run beside each other.

- **A run beside a suspended one goes on waiting while the free slots and those of the other runs are enough for it**, and takes them at once where enough are free.
- **A run that is suspended while it holds the turn is passed.** The runs behind it take their slots in the order they began to wait, and the suspended run takes its own once it goes on and enough are free.
- **Beside a suspended run, a run starts without its slots only where too few are left for it**, and says so.

Issue #2109: a run that a signal ended left the program that ran its case, that case's app and the app's daemon at work, while its slots read free. The next runs started beside them and failed on time. On 2026-12-27 all three still ran 12 seconds after the signal.

- **A run ended with `SIGTERM`, `SIGHUP` or Ctrl-C ends the processes it left before its slots read free**, and so does one whose vitest a signal ended. It takes 10 seconds at most once vitest has ended.
- **A run beside it goes on**, and so do your editor opened on a file of the run's folder and an agent's session that stood in it. The run ends a process whose environment names its folder other than as the folder a shell stood in, one that lost its caller, names the folder in its arguments and shows no environment, and what descends from either.
- **Where a process does not end in that time, or the processes cannot be read, the run says so in one line** that names its folder, and frees its slots.
- **What a run left whose launcher was killed, as with `SIGKILL`, is ended by the next run that asks for slots**, before that run's own vitest starts and within the same 10 seconds. It names the killed run's folder in one line. Until then a run that ends nothing leaves that folder, by which the next one finds what still runs. A run that works, waits or is suspended goes on.

Issue #620: nothing told an agent not to load the machine on purpose. On 2026-12-01 an agent started 80 processes that only burn CPU, to see what fails under load, while seven other agents ran suites. The runs of other work failed or slowed.

- **Owlery's roles are told to start nothing to load the machine**, in every repository. A role that has to learn whether something fails under load slows the one program it tests, or runs it as it is and records the load the machine already had. What neither shows, it names in its answer.
- **The rules for this repository's suite say the same**, with the command that slows one run.

What to know:

- A small run no longer slips past a large one that has waited longer, also where it would fit in the slots left over. On a machine that is nearly full it can wait for much of a whole run, while slots it could use stand free. Whether the order should let a small run through is issue #2223, which this release does not answer.
- A branch has this once it holds the change. Until it merges the base, its runs can still pass the ones that wait, start without their slots at the first suspended run they meet, and leave what an ended or a killed run left.
- A run that waits finds that a holder is suspended about 20 seconds after the stop at most. Where it starts without its slots then, it runs beside whatever holds them, so the machine can carry more than its count until it ends. A run that measures asks every slot, so it starts so beside any suspended run that holds one.
- A run that still works, but gives no answer within 10 seconds, or within 2 seconds of a run's first question, counts as suspended until it answers.
- The order stands on the machine's clock. Where the clock is set back while two runs wait, by more than the time between their arrivals, the later one can start first.
- What a killed launcher left goes on until that next run, beside free slots. To look into it, do so before another run of the suite starts on the machine.
- A command of your own that names a run's folder in its arguments, such as a `tail` of a file in it, goes on while the shell or program that started it runs. A program you start with the folder in a variable, such as `TMPDIR`, ends with a run that a signal ended.
- A program that nothing ties to its run's folder goes on after either end. So does what a killed run left once that run's folder is gone, as where a launcher of a branch without this change removed it.
- The folder of a run killed while its tests ran stands under `/tmp` until a run that asks for slots and does not measure. A machine that runs `logic` files alone keeps it.
- A run inside a role session's sandbox cannot read the machine's processes. A signal there still leaves what the run started, and a run there ends nothing of a killed one. It says so each time.
- The rule on load is a text that agents read. Nothing refuses a command that loads the machine all the same, and a Claude Code session in a pane, which starts the roles and is none itself, meets it only in this repository's documents.
