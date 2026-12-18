# AFAGHX Seller Portal

**Canonical hostname:** https://seller.afaghx.com  
**Experience module:** AFX-EXP-SELLER-001  
**Layer:** EXPERIENCE  
**API authority:** https://api.afaghx.com  
**Status:** Initial governed UI foundation; not production-authorized.

## Purpose

A standalone seller workspace for managing a seller's commercial presence and authorized operations. This application is separate from the public storefront and buyer center.

## Local development

This first release is a Persian-first, RTL static experience shell with no runtime package dependencies:

```bash
cd experience/seller
npm test
```

Serve `public/` with any static HTTP server for visual review. English LTR localization is a planned follow-up and is not represented as complete in this foundation.

## Deployment

The Netlify site must use:
- Base directory: `experience/seller`
- Build command: `npm test`
- Publish directory: `public`
- Production domain: `seller.afaghx.com`

The included `netlify.toml` is scoped to this app. It does not modify the repository root deployment or the existing public storefront.

DNS/TLS still require the hosting provider's assigned target and domain verification. Do not invent a CNAME target.

## Security boundary

- Identity and authorization remain owned by AFX-CORE.
- The UI calls only the canonical API origin and sends browser credentials with `credentials: include`.
- No bearer tokens are stored in localStorage or sessionStorage.
- A successful `/v1/auth/context` response is not proof of seller membership or permission.
- 401, 403, malformed responses, and network failures fail closed.
- No sample orders, balances, revenue, inventory counts, or seller permissions are presented as live data.
- Seller-specific data APIs and permissions must be approved and implemented before operational modules are enabled.

## Scope of this foundation

- Seller workspace shell and responsive navigation.
- Persian RTL presentation; English LTR localization remains pending.
- Nine-group navigation map; groups without an approved module contract remain visibly unavailable.
- Group 2 navigation with the 13 approved submenu labels.
- Context connectivity indicator only; no seller identity or operational data claims.
- Static regression tests.

## Release gate

This repository change is not a production deployment. Production requires exact-SHA CI, independent review, approved seller API/permission contracts, CORS and cookie validation, browser tests, hosting configuration, DNS, TLS, and post-deployment verification.
