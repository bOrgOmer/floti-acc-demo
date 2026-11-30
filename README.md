# floti-acc-demo

Demo target for Floti acceptance tests.

- Web (GitHub Pages): `index.html` lists coupons from `data/coupons.json`; `details.html?id=N` shows one.
- API (`api/`): `node api/server.js` on port 4710 — GET /coupons, GET /coupons/:id, POST /coupons, DELETE /coupons/:id. In-memory, starts empty.
- `deploy-web` deploys the site to Pages on push to main; `deploy-api` marks an API deploy (the API is run outside GitHub).
