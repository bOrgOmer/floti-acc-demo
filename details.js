// Demo: shows one coupon from data/coupons.json by ?id=.
const id = new URLSearchParams(location.search).get('id');
fetch('data/coupons.json')
  .then((r) => r.json())
  .then((coupons) => {
    const c = coupons.find((x) => String(x.id) === id);
    const dl = document.getElementById('details');
    if (!c) { dl.textContent = 'Coupon not found'; return; }
    document.getElementById('discount-badge').textContent = `${c.discount / 100}% OFF`;
    dl.innerHTML = `<dt>ID</dt><dd>${c.id}</dd><dt>Code</dt><dd>${c.code}</dd><dt>Discount</dt><dd>${c.discount}%</dd><dt>Status</dt><dd>${c.status}</dd>`;
  });
