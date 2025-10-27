To change the password later, just generate a new hash and replace it in the Caddyfile, then caddy reload.

You can add multiple users by adding more lines under basicauth.

Keep your frids.local hostname set (via hostnamectl) and Avahi running so .local resolves on your LAN.