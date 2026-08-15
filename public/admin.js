const loginView = document.getElementById('login-view');
const adminView = document.getElementById('admin-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const logoutBtn = document.getElementById('logout-btn');

const productForm = document.getElementById('product-form');
const productIdField = document.getElementById('product-id');
const nameField = document.getElementById('name');
const formulaField = document.getElementById('formula');
const phoneField = document.getElementById('phone');
const descriptionField = document.getElementById('description');
const formError = document.getElementById('form-error');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const productList = document.getElementById('product-list');
const countEl = document.getElementById('count');

const passwordForm = document.getElementById('password-form');
const passwordError = document.getElementById('password-error');

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function showAdmin() {
  loginView.classList.add('hidden');
  adminView.classList.remove('hidden');
  loadProducts();
}

function showLogin() {
  adminView.classList.add('hidden');
  loginView.classList.remove('hidden');
}

async function checkSession() {
  const res = await fetch('/api/admin/session');
  const data = await res.json();
  if (data.admin) showAdmin();
  else showLogin();
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  const password = document.getElementById('password').value;
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (res.ok) {
    loginForm.reset();
    showAdmin();
  } else {
    loginError.textContent = data.error || 'Inloggen mislukt';
  }
});

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  showLogin();
});

function resetForm() {
  productForm.reset();
  productIdField.value = '';
  submitBtn.textContent = 'Product toevoegen';
  cancelEditBtn.classList.add('hidden');
  formError.textContent = '';
}

cancelEditBtn.addEventListener('click', resetForm);

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.textContent = '';

  const payload = {
    name: nameField.value.trim(),
    formula: formulaField.value.trim(),
    phone: phoneField.value.trim(),
    description: descriptionField.value.trim(),
  };

  const id = productIdField.value;
  const url = id ? `/api/admin/products/${id}` : '/api/admin/products';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (res.ok) {
    resetForm();
    loadProducts();
  } else {
    formError.textContent = data.error || 'Opslaan mislukt';
  }
});

function startEdit(product) {
  productIdField.value = product.id;
  nameField.value = product.name;
  formulaField.value = product.formula;
  phoneField.value = product.phone;
  descriptionField.value = product.description;
  submitBtn.textContent = 'Wijzigingen opslaan';
  cancelEditBtn.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deleteProduct(id) {
  if (!confirm('Dit product verwijderen?')) return;
  await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
  loadProducts();
}

async function loadProducts() {
  const res = await fetch('/api/products');
  const data = await res.json();
  countEl.textContent = data.products.length;

  productList.innerHTML = data.products.map((p) => `
    <div class="admin-card">
      <div class="row">
        <div>
          <h2 style="margin:0 0 0.3rem;font-size:1.05rem;">${escapeHtml(p.name)}</h2>
          <span class="formula">${escapeHtml(p.formula)}</span>
          <p class="desc" style="margin:0.4rem 0;">${escapeHtml(p.description)}</p>
          <span>${escapeHtml(p.phone)}</span>
        </div>
        <div class="actions">
          <button type="button" class="secondary" data-edit="${p.id}">Bewerken</button>
          <button type="button" class="danger" data-delete="${p.id}">Verwijderen</button>
        </div>
      </div>
    </div>
  `).join('');

  productList.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = data.products.find((p) => p.id === parseInt(btn.dataset.edit, 10));
      if (product) startEdit(product);
    });
  });
  productList.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => deleteProduct(parseInt(btn.dataset.delete, 10)));
  });
}

passwordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  passwordError.textContent = '';
  const newPassword = document.getElementById('new-password').value;
  const res = await fetch('/api/admin/password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword }),
  });
  const data = await res.json();
  if (res.ok) {
    passwordForm.reset();
    passwordError.style.color = 'var(--accent)';
    passwordError.textContent = 'Wachtwoord gewijzigd.';
  } else {
    passwordError.style.color = '';
    passwordError.textContent = data.error || 'Wijzigen mislukt';
  }
});

checkSession();
