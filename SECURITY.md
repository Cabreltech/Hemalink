# Security Policy

## Reporting a Vulnerability

Hemalink handles sensitive medical logistics, hospital verification documents, and payment workflows. We take security seriously.

If you discover a security vulnerability, **please do not open a public GitHub issue**. Instead, report it privately via email:

- **Contact:** `cabcabrel@gmail.com`
- **Subject:** `[SECURITY] Hemalink Vulnerability Report`

Please include:
1. A clear description of the vulnerability and its potential impact.
2. Steps to reproduce or a minimal proof of concept.
3. Any suggested remediation, if available.

We aim to acknowledge reports within **48 hours** and provide a remediation timeline once verified.

## Security Best Practices for Deployments

- Always set `NEXT_PUBLIC_DEV_BYPASS_AUTH="false"` in staging and production environments.
- Rotate `AUTH_SECRET`, `RESEND_API_KEY`, and `UPLOADTHING_TOKEN` regularly and never commit `.env` files.
- Enforce SSL (`sslmode=require`) for all PostgreSQL / PostGIS connections.
