#!/bin/bash
# BC-76: start the image and check that it serves the page and every script it loads, byte for byte, without root,
# and that its health check turns healthy. Run in the repo: bash tools/check-image.sh IMAGE
set -euo pipefail
image=${1:?Aufruf: bash tools/check-image.sh IMAGE}
name=bcs-check-$$
port=18080
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run -d --name "$name" -p "127.0.0.1:$port:8080" --read-only --tmpfs /tmp "$image" >/dev/null
fail=0
files=(index.html $(grep -o 'src="[^"]*"' index.html | sed 's/src="\(.*\)"/\1/' || true))
[[ ${#files[@]} -gt 1 ]] || { echo "FEHLER: keine Skripte in index.html gefunden"; exit 1; }
for i in $(seq 1 30); do curl -sf "http://127.0.0.1:$port/" >/dev/null && break; sleep 1; done
for f in "${files[@]}"; do
  if curl -sf "http://127.0.0.1:$port/$f" | cmp -s - "$f"; then echo "ok: $f"; else echo "FEHLER: $f fehlt oder weicht ab"; fail=1; fi
done
uid=$(docker exec "$name" id -u)
[[ $uid != 0 ]] && echo "ok: läuft als Benutzer $uid" || { echo "FEHLER: läuft als root"; fail=1; }
health=starting
for i in $(seq 1 40); do
  health=$(docker inspect -f '{{.State.Health.Status}}' "$name")
  [[ $health == starting ]] || break
  sleep 1
done
[[ $health == healthy ]] && echo "ok: Healthcheck healthy" || { echo "FEHLER: Healthcheck $health"; fail=1; }
[[ $fail == 0 ]] && echo "OK: $image liefert ${#files[@]} Dateien" || { echo "FEHLER: $image"; docker logs --tail 20 "$name" 2>&1 || true; }
exit $fail
