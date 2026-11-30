// Demo coupon API (no dependencies). In-memory store, starts empty.
const http = require('http');

const PORT = Number(process.env.PORT || 4710);
const coupons = new Map();
let nextId = 1;

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve(null); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts[0] !== 'coupons') return send(res, 404, { error: 'not_found' });

  if (parts.length === 1 && req.method === 'GET') return send(res, 200, [...coupons.values()]);
  if (parts.length === 1 && req.method === 'POST') {
    const body = await readBody(req);
    if (!body || typeof body.code !== 'string') return send(res, 400, { error: 'code required' });
    const coupon = { id: nextId++, code: body.code, discount: Number(body.discount || 0), status: body.status || 'active', createdAt: new Date().toISOString() };
    coupons.set(coupon.id, coupon);
    return send(res, 201, coupon);
  }
  if (parts.length === 2) {
    const id = Number(parts[1]);
    const coupon = coupons.get(id);
    if (req.method === 'GET') return coupon ? send(res, 200, coupon) : send(res, 404, { error: 'not_found' });
    if (req.method === 'DELETE') {
      if (!coupon) return send(res, 404, { error: 'not_found' });
      coupons.delete(id);
      return send(res, 204);
    }
  }
  send(res, 405, { error: 'method_not_allowed' });
});

server.listen(PORT, () => console.log(`coupon api on :${PORT}`));
