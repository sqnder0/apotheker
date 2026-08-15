function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function telHref(phone) {
  return 'tel:' + phone.replace(/[^\d+]/g, '');
}

async function loadProducts() {
  const res = await fetch('/api/products');
  const data = await res.json();
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');

  if (!data.products.length) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  grid.innerHTML = data.products.map((p) => `
    <div class="card">
      <h2>${escapeHtml(p.name)}</h2>
      <span class="formula">${escapeHtml(p.formula)}</span>
      <p class="desc">${escapeHtml(p.description)}</p>
      <a class="phone" href="${telHref(p.phone)}">${escapeHtml(p.phone)}</a>
    </div>
  `).join('');
}

loadProducts();
