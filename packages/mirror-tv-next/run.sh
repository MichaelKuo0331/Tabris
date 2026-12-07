#!/usr/bin/env bash
# set -eo pipefail

node server.js &

# Exit immediately when one of the background processes terminate.
wait -n
