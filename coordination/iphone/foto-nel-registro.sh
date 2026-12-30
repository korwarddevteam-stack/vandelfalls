#!/bin/bash
# Le sessioni in cloud non raggiungono il deposito degli artifact: le foto stanno nel registro, piccole.
shopt -s nullglob
for f in out/foto/*.png; do sips -Z 1100 -s format jpeg -s formatOptions 70 "$f" --out /tmp/f.jpg > /dev/null && echo "FOTO $(basename "$f" .png) $(base64 -i /tmp/f.jpg | tr -d '\n')"; done
