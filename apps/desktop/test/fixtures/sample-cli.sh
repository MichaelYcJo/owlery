#!/bin/sh
# The stand-in for the `claude` CLI in the screenshot run, which
# sample-pane.sh names to the daemon. It asks no model anything: it prints a
# version where it is asked for one. The adapter writes its handshake and
# then the prompt, and the stand-in fails every prompt at once but the one
# of a release's proposal. The screenshot run and the Machine dialog's case
# each resume one chain, whose first stage waits for the machine; the
# Machine dialog's case and the screenshot run's views but the three of a
# release's proposal never let it start, so the stand-in answers no stage of
# it.
#
# A release's proposal is the session whose prompt opens with the sentence
# `release-proposal.ts#proposalPrompt` gives (#1677). The stand-in names
# the agent of its `--agent` argument and a session of its own in the
# session's first line, as Claude Code does. It holds the session while
# `sample-cli.hold-proposal` stands in the config folder CLAUDE_CONFIG_DIR
# names, as a session that has not answered yet, and a stop of the session
# ends it there. It then fails the session, with a result that says the
# model was overloaded, where `sample-cli.fail-proposal` stands in that
# folder, and otherwise answers with release 0.4.0, moved by #43's pull
# request, and two tracks, #43 in the first and #41 in the second, the two
# issues the stand-in for `gh` lists (sample-gh/gh). The answer names no
# other issue, so a proposal of other picks does not read.
#
# It also answers the CLI's own `auth` commands for the folder
# CLAUDE_CONFIG_DIR names, and keeps a login there as one file, so "Add an
# account" in the run opens no browser and reads no login of the person's.
# `auth login` waits while `sample-cli.hold-login` stands in the daemon's run
# folder, the one that holds the folder the daemon made, as a sign-in waits
# on the browser, so the run captures the sign-in pane while the login runs.
# It then signs the folder in. `auth status` prints JSON and exits 0 where
# the folder is signed in, naming the login by an invented email and giving
# its end 30 days on, and exits 1 where it is not. `auth logout` signs the
# folder out.
if [ "$*" = "--version" ]; then
  echo '2.1.330 (Claude Code)'
  exit 0
fi
if [ "$1" = auth ]; then
  [ -n "${CLAUDE_CONFIG_DIR:-}" ] || exit 64
  login="$CLAUDE_CONFIG_DIR/.sample-login"
  case "$2" in
    login)
      while [ -e "${CLAUDE_CONFIG_DIR%/accounts/*}/sample-cli.hold-login" ]; do sleep 0.1; done
      : > "$login"
      echo "Login successful."
      ;;
    status)
      if [ -e "$login" ]; then
        ends=$(date -u -v+30d +%Y-%m-%dT%H:%M:%S.000Z 2>/dev/null || date -u -d '+30 days' +%Y-%m-%dT%H:%M:%S.000Z)
        printf '{"loggedIn":true,"authMethod":"claude.ai","email":"dana@example.com","configDirectory":"%s","loginExpiresAt":"%s"}\n' "$CLAUDE_CONFIG_DIR" "$ends"
      else
        printf '{"loggedIn":false,"authMethod":"none","configDirectory":"%s","loginExpiresAt":null}\n' "$CLAUDE_CONFIG_DIR"
        exit 1
      fi
      ;;
    logout)
      rm -f "$login"
      echo "Successfully logged out."
      ;;
    *) exit 64 ;;
  esac
  exit 0
fi
# The look Owlery takes at the CLI before a session of a linked worktree asks
# for no transcript, no role and no turn: the handshake is answered, and the
# stand-in waits to be ended (test/claude-look-cases.ts).
case " $* " in *" --no-session-persistence "*)
  read -r handshake || exit 0
  printf '{"type":"control_response","response":{"subtype":"success","request_id":"owlery-initialize","response":{}}}\n'
  while read -r handshake; do :; done
  exit 0
  ;;
esac
agent=
for arg in "$@"; do
  [ "$previous" != --agent ] || agent=$arg
  previous=$arg
done
read -r handshake
read -r prompt
case "$prompt" in
  *'"text":"The proposal of a release of the repository whose main checkout is '*)
    printf '{"type":"system","subtype":"init","claude_code_version":"2.1.330","session_id":"5f0c2b7e-proposal-sample","model":"claude-opus-sample","agents":["claude","%s"]}\n' "$agent"
    while [ -e "${CLAUDE_CONFIG_DIR:-}/sample-cli.hold-proposal" ]; do sleep 0.1; done
    if [ -e "${CLAUDE_CONFIG_DIR:-}/sample-cli.fail-proposal" ]; then
      printf '{"type":"result","is_error":true,"result":"the model was overloaded and gave no answer","total_cost_usd":0.02}\n'
      exit 1
    fi
    fence='```'
    answer="${fence}aicd\\nnumber: 0.4.0\\ngrounds: Exporting the history as CSV is a feature a person sees, so the minor number moves, and the redirect's fix rides with it\\nmoves: #43\\n${fence}\\n\\n${fence}aicd\\ntrack: 1\\nissue: #43\\ngrounds: The export adds the feature that moves the version, so it runs first\\n${fence}\\n\\n${fence}aicd\\ntrack: 2\\nissue: #41\\ngrounds: The fix of the login redirect touches no file the export does, so it runs on a track of its own\\n${fence}"
    printf '{"type":"result","is_error":false,"result":"%s","total_cost_usd":0.43}\n' "$answer"
    exit 0
    ;;
esac
printf 'error: the stand-in of the screenshot run asks no model\n' >&2
exit 1
