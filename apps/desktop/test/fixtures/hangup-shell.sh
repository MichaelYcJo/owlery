#!/bin/sh
# A pane's process that outlives the daemon that started it: it ignores the
# hangup of its terminal and reads nothing. The case starts the app with SHELL
# set to this file. With no terminal, as the daemon runs $SHELL to look for
# `claude`, it answers nothing. It writes its process id beside the file
# OWLERY_RECEIVER_FILE names, and makes that file.
[ -t 0 ] || exit 0
: "${OWLERY_RECEIVER_FILE:?}"
trap '' HUP
echo "$$" > "$OWLERY_RECEIVER_FILE.pid"
: > "$OWLERY_RECEIVER_FILE"
exec sleep 300
