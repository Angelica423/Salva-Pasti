# Architecture rules
- Spesa Sospesa partner access uses per-organisation codes hashed in the database and revocable opaque HttpOnly cookie sessions; verify the session and partner type in every database operation because client state is not an access boundary.
- Provision or revoke partner codes only through trusted project management using service-role-only database functions; never expose code issuance through a public endpoint.
- Keep grocery credits and payment records service-role-only; use atomic database functions for assignment and redemption to prevent double spending and city/organisation leaks.
- Do not record family identities in the credit workflow; keep QR capabilities behind verified partner access and require a separately issued shop code for redemption.
- Client-imported server functions live in src/lib/*.functions.ts and dynamically import server-only helpers within handlers to preserve Worker/client boundaries.
- Keep incomplete payment setup visibly unavailable; never create paid donations or redeemable credit from an unverified browser success redirect.