// Demo: renders data/coupons.json as a table on the list page.
fetch('data/coupons.json')
  .then((r) => r.json())
  .then((coupons) => {
    document.querySelector('#coupon-count').textContent = `${coupons.length} coupons`;
    const body = document.querySelector('#coupons tbody');
    for (const c of coupons) {
      const tr = document.createElement('tr');
      if (c.status === 'active') tr.classList.add('is-active');
      tr.innerHTML = `<td><a href="details.html?id=${c.id}">${c.id}</a></td><td>${c.code}</td><td>${c.discount}%</td><td>${c.status}</td>`;
      body.appendChild(tr);
    }
    document.querySelector('#active-count').textContent = `Active coupons: ${coupons.filter((c) => c.status !== 'expired').length}`;
  });
