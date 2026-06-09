const API_BASE = '/api';
let selectedRole = 'Koordinator';
let selectedRegisterRole = 'Donatur';

const roleInfo = {
  Koordinator: {
    icon: 'fa-user-gear',
    title: 'Koordinator',
    desc: 'Mengelola program bantuan, donasi, laporan keuangan, laporan dampak, user, dan export CSV semua riwayat.'
  },
  Relawan: {
    icon: 'fa-solid fa-people-carry-box',
    title: 'Relawan',
    desc: 'Membuat dan memperbarui laporan dampak serta melihat laporan keuangan untuk membantu transparansi program.'
  },
  Donatur: {
    icon: 'fa-hand-holding-dollar',
    title: 'Donatur',
    desc: 'Melihat program bantuan, melakukan donasi, memantau riwayat donasi pribadi, dan mengunduh CSV pribadi.'
  }
};

const demoAccount = {
  Koordinator: { email: 'vanessa@gmail.com', password: 'Password123!' },
  Relawan: { email: 'zevan@gmail.com', password: 'Password123!' },
  Donatur: { email: 'rafael@gmail.com', password: 'Password123!' }
};

function qs(selector) {
  return document.querySelector(selector);
}

function qsa(selector) {
  return [...document.querySelectorAll(selector)];
}

function showAlert(el, message, success = false) {
  el.textContent = message;
  el.classList.remove('hidden', 'success');
  if (success) el.classList.add('success');
}

function hideAlert(el) {
  el.textContent = '';
  el.classList.add('hidden');
  el.classList.remove('success');
}

function toast(message, type = 'success') {
  const root = qs('#toastRoot');
  const item = document.createElement('div');
  item.className = `toast ${type}`;
  item.textContent = message;
  root.appendChild(item);
  setTimeout(() => item.remove(), 3000);
}

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  let data = {};
  const text = await response.text();
  if (text) {
    try { data = JSON.parse(text); }
    catch { data = { message: text }; }
  }

  if (!response.ok) {
    const err = new Error(data.message || 'Request gagal');
    err.details = data.details;
    throw err;
  }

  return data;
}

function updateRoleInfo() {
  const info = roleInfo[selectedRole];
  qs('#roleInfo').innerHTML = `
    <div class="role-info-icon"><i class="fa-solid ${info.icon}"></i></div>
    <div>
      <strong>${info.title}</strong>
      <p>${info.desc}</p>
    </div>
  `;
}

function setRole(role) {
  selectedRole = role;
  qsa('[data-role]').forEach((btn) => btn.classList.toggle('active', btn.dataset.role === role));
  updateRoleInfo();
}

function setRegisterRole(role) {
  selectedRegisterRole = role;
  qsa('[data-register-role]').forEach((btn) => btn.classList.toggle('active', btn.dataset.registerRole === role));
}

qsa('[data-role]').forEach((btn) => {
  btn.addEventListener('click', () => setRole(btn.dataset.role));
});

qsa('[data-register-role]').forEach((btn) => {
  btn.addEventListener('click', () => setRegisterRole(btn.dataset.registerRole));
});

// qs('#fillDemo').addEventListener('click', (event) => {
//   event.preventDefault();
//   const demo = demoAccount[selectedRole];
//   qs('#email').value = demo.email;
//   qs('#password').value = demo.password;
// });

qs('#togglePassword').addEventListener('click', () => {
  const input = qs('#password');
  const icon = qs('#togglePassword i');
  input.type = input.type === 'password' ? 'text' : 'password';
  icon.className = input.type === 'password' ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
});

qs('#loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const alertEl = qs('#authAlert');
  hideAlert(alertEl);

  const payload = {
    email: qs('#email').value.trim(),
    password: qs('#password').value,
    role: selectedRole
  };

  const submitBtn = event.submitter;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses';

  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    toast(`Selamat datang, ${data.user.name}`);
    setTimeout(() => window.location.href = '/dashboard.html', 400);
  } catch (error) {
    showAlert(alertEl, error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-lock"></i> Masuk';
  }
});

qs('#openRegister').addEventListener('click', () => {
  qs('#registerModal').classList.remove('hidden');
  hideAlert(qs('#registerAlert'));
});

qsa('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => qs('#registerModal').classList.add('hidden'));
});

qs('#registerModal').addEventListener('click', (event) => {
  if (event.target.id === 'registerModal') {
    qs('#registerModal').classList.add('hidden');
  }
});

qs('#registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const formEl = event.currentTarget;
  const submitBtn = event.submitter;
  const alertEl = qs('#registerAlert');
  hideAlert(alertEl);

  const form = new FormData(formEl);
  const payload = Object.fromEntries(form.entries());
  payload.role = selectedRegisterRole;

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Membuat Akun';

  try {
    await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    showAlert(alertEl, `Akun ${selectedRegisterRole} berhasil dibuat. Silakan login.`, true);
    formEl.reset();

    setRole(selectedRegisterRole);
    setRegisterRole('Donatur');
    qs('#email').value = payload.email;
    qs('#password').value = '';

    setTimeout(() => qs('#registerModal').classList.add('hidden'), 1000);
  } catch (error) {
    const detailText = error.details?.map((d) => `${d.field}: ${d.message}`).join(', ');
    showAlert(alertEl, detailText || error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Buat Akun';
  }
});

function clearLoginForm() {
  const loginForm = document.querySelector('#loginForm');
  const emailInput = document.querySelector('input[name="email"]');
  const passwordInput = document.querySelector('input[name="password"]');

  if (loginForm) loginForm.reset();
  if (emailInput) emailInput.value = '';
  if (passwordInput) passwordInput.value = '';
}

window.addEventListener('pageshow', () => {
  clearLoginForm();
});

document.addEventListener('DOMContentLoaded', () => {
  clearLoginForm();
});

qsa('[data-toggle-password]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling; 
    const icon = btn.querySelector('i');
    input.type = input.type === 'password' ? 'text' : 'password';
    icon.className = input.type === 'password' ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  });
});

updateRoleInfo();
