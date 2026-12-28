#!/bin/sh
set -eu
cd "$(dirname "$0")"
root=$(mktemp -d "$PWD/tam.XXXXXX")
export PACE=0 START=2027-12-30
for i in 1 2 3; do RUN_DIR="$root/$i" node "PT3-0$i.js"; done
START=2027-12-31 RUN_DIR="$root/nam" node giao-thua.js
for i in 1 2; do START=2027-01-03 RUN_DIR="$root/sim" node SIM.js; done
