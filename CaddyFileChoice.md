A) Public domain (example: frids.example.com)
    Replace:
        frids.example.com with your real DNS name (A/AAAA record→ server IP)
        you@example.com with an email for Let’s Encrypt
        user1 and the bcrypt hash if you want basic auth (or remove the basicauth block)

    sudo tee /etc/caddy/Caddyfile >/dev/null <<'EOF'
    {
    email you@example.com
    # Optional: increase timeouts for slow SSE clients
    servers {
        read_timeout  1m
        write_timeout 1m
    }
    }

    # Force HTTP to HTTPS
    :80 {
    redir https://{host}{uri}
    }

    # Main site with auto HTTPS
    frids.example.com {
    # Optional basic auth (remove this block if you don't want it)
    # Replace the hash after user1 with your caddy hash-password output
    basicauth /* {
        user1 $2y$12$REPLACE_WITH_YOUR_BCRYPT_HASH
    }

    # Security headers
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "no-referrer-when-downgrade"
        X-XSS-Protection "0"
        Content-Security-Policy "default-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:"
    }

    # Reverse proxy to Next.js (SSE + WebSockets supported automatically)
    reverse_proxy 127.0.0.1:3000

    # Compression
    encode gzip zstd
    }
    EOF

B) LAN / no domain
Option B1: plain HTTP (easiest on a private network)

    sudo tee /etc/caddy/Caddyfile >/dev/null <<'EOF'
    :80 {
    # Optional basic auth
    # basicauth /* {
    #   user1 $2y$12$REPLACE_WITH_YOUR_BCRYPT_HASH
    # }

    header {
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "no-referrer-when-downgrade"
    }

    reverse_proxy 127.0.0.1:3000
    encode gzip zstd
    }
    EOF

Option B2: HTTPS with Caddy’s internal CA
(Your browsers will need to trust Caddy’s local root cert, or you’ll see a warning.)

    sudo tee /etc/caddy/Caddyfile >/dev/null <<'EOF'
    {
    # Use Caddy's internal CA for certs
    auto_https disable_redirects
    }

    :443 {
    tls internal

    # Optional basic auth
    # basicauth /* {
    #   user1 $2y$12$REPLACE_WITH_YOUR_BCRYPT_HASH
    # }

    header {
        Strict-Transport-Security "max-age=31536000"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "no-referrer-when-downgrade"
    }

    reverse_proxy 127.0.0.1:3000
    encode gzip zstd
    }
    EOF