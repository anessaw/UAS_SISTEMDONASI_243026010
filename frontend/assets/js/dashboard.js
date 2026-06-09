const API_BASE = '/api';

const state = {
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  currentPage: 'dashboard',
  dashboard: null,
  programs: [],
  donations: [],
  reports: [],
  financials: [],
  users: [],
  charts: [],
  filters: {
  dashboard: { start_date: '' },
  donations: { start_date: '' },
  history: { start_date: '' },
  financials: { start_date: '' }
},

  profileMode: 'view'
};

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const dateFmt = new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

const menus = {
  Koordinator: [
    ['dashboard', 'fa-chart-line', 'Dashboard'],
    ['programs', 'fa-seedling', 'Program Bantuan'],
    ['donations', 'fa-hand-holding-dollar', 'Data Donasi'],
    ['reports', 'fa-images', 'Laporan Dampak'],
    ['financials', 'fa-file-invoice-dollar', 'Laporan Keuangan'],
    ['users', 'fa-users-gear', 'Data User'],
    ['profile', 'fa-id-card', 'Profile']
  ],
  Relawan: [
    ['dashboard', 'fa-chart-line', 'Dashboard'],
    ['programs', 'fa-seedling', 'Program Bantuan'],
    ['reports', 'fa-images', 'Laporan Dampak'],
    ['financials', 'fa-file-invoice-dollar', 'Laporan Keuangan'],
    ['profile', 'fa-id-card', 'Profile']
  ],
  Donatur: [
    ['dashboard', 'fa-chart-line', 'Dashboard'],
    ['programs', 'fa-seedling', 'Program Bantuan'],
    ['history', 'fa-receipt', 'Riwayat Donasi Saya'],
    ['reports', 'fa-images', 'Laporan Dampak'],
    ['profile', 'fa-id-card', 'Profile']
  ]
};

function qs(selector) { return document.querySelector(selector); }
function qsa(selector) { return [...document.querySelectorAll(selector)]; }

function escapeHTML(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}

const monthId = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function dateOnly(value) {
  if (!value) return '';

  const text = String(value);
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }

  return '';
}

function fmtDate(value) {
  const text = dateOnly(value);
  if (!text) return '-';

  const [year, month, day] = text.split('-');
  return `${day} ${monthId[Number(month) - 1]} ${year}`;
}

function money(value) {
  return rupiah.format(Number(value || 0));
}

function clampProgress(value) {
  return Math.min(100, Math.max(0, Number(value || 0)));
}

function todayDateOnly() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function getProgramProgress(program) {
  return clampProgress(
    program.progress_percent ||
    (Number(program.collected_amount) / Number(program.target_amount || 1) * 100)
  );
}

function getProgramStatus(program) {
  const today = todayDateOnly();
  const endDate = dateOnly(program.end_date);
  const progress = getProgramProgress(program);

  const targetReached =
    progress >= 100 ||
    Number(program.is_fully_funded) === 1 ||
    Number(program.collected_amount) >= Number(program.target_amount);

  const programFinished = endDate && today >= endDate;

  if (targetReached && programFinished) {
    return {
      label: 'Target Tercapai & Selesai',
      className: 'success',
      closedForDonation: true
    };
  }

  if (targetReached && !programFinished) {
    return {
      label: 'Target Tercapai',
      className: 'success',
      closedForDonation: true
    };
  }

  if (!targetReached && programFinished) {
    return {
      label: 'Program Selesai',
      className: 'finished',
      closedForDonation: true
    };
  }

  return {
    label: 'Aktif',
    className: 'active',
    closedForDonation: false
  };
}

function isProgramTargetReached(program) {
  const progress = getProgramProgress(program);

  return (
    progress >= 100 ||
    Number(program.is_fully_funded) === 1 ||
    Number(program.collected_amount) >= Number(program.target_amount)
  );
}

function isProgramFinished(program) {
  const today = todayDateOnly();
  const endDate = dateOnly(program.end_date);

  return Boolean(endDate && today >= endDate);
}

function hasProgramDonation(program) {
  return Number(program.collected_amount) > 0;
}

function canRelawanCreateReport(program) {
  return (
    (isProgramTargetReached(program) || isProgramFinished(program)) &&
    hasProgramDonation(program)
  );
}

function photoUrl(url) {
  if (!url) return 'https://images.unsplash.com/photo-1593113598332-cd59a93f7d0d?auto=format&fit=crop&w=1200&q=80';
  return url.startsWith('/uploads') ? url : url;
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
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (state.token) headers.Authorization = `Bearer ${state.token}`;

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await response.text();
  let data = {};
  if (text) {
    try { data = JSON.parse(text); }
    catch { data = { message: text }; }
  }
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    const err = new Error(data.message || 'Request gagal');
    err.details = data.details;
    throw err;
  }
  return data;
}


async function downloadCsvFile() {
  const page = state.currentPage === 'history' ? 'history' : 'donations';

syncDateInputsToState(page);

const response = await fetch(`${API_BASE}/export/donations.csv${dateQuery(page)}`, {
  headers: { Authorization: `Bearer ${state.token}` }
});

  if (!response.ok) {
    let message = 'Download CSV gagal.';
    try {
      const data = await response.json();
      message = data.message || message;
    } catch {}
    throw new Error(message);
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/);
  const fileName = match ? match[1] : 'riwayat-donasi.csv';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function setHeading(title, subtitle = 'Sistem Pengelolaan Donasi & Laporan Keuangan NGO') {
  qs('#pageHeading').textContent = title;
  qs('#pageSubheading').textContent = subtitle;
}

function renderPageToolbar(left = '', right = '') {
  return `
    <div class="page-toolbar">
      <div>${left || ''}</div>
      <div class="page-toolbar-actions">${right || ''}</div>
    </div>
  `;
}

function clearCharts() {
  state.charts.forEach((chart) => chart.destroy());
  state.charts = [];
}

function chart(id, type, labels, datasets, options = {}) {
  const ctx = qs(id);
  if (!ctx) return;
  const instance = new Chart(ctx, {
    type,
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
      scales: type === 'doughnut' ? {} : { y: { beginAtZero: true } },
      ...options
    }
  });
  state.charts.push(instance);
}

function initAuth() {
  if (!state.token || !state.user) {
    window.location.href = '/';
    return false;
  }
  return true;
}

function updateUserUI() {
  qs('#sidebarName').textContent = state.user.name;
  qs('#sidebarRole').textContent = state.user.role;
  qs('#topName').textContent = state.user.name;
  qs('#topRole').textContent = state.user.role;
}

function renderNav() {
  const nav = qs('#sidebarNav');
  nav.innerHTML = menus[state.user.role].map(([page, icon, label]) => `
    <button class="nav-item ${state.currentPage === page ? 'active' : ''}" data-page="${page}">
      <i class="fa-solid ${icon}"></i>
      <span>${label}</span>
    </button>
  `).join('');

  qsa('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.currentPage = btn.dataset.page;
      qs('#sidebar').classList.remove('open');
      renderPage();
    });
  });
}

function getPageFilter(page = state.currentPage) {
  if (!state.filters[page]) {
    state.filters[page] = { start_date: '' };
  }

  return state.filters[page];
}

function dateQuery(page = state.currentPage) {
  const filter = getPageFilter(page);
  const params = new URLSearchParams();

  if (filter.start_date) {
    params.set('start_date', filter.start_date);
  }

  return params.toString() ? `?${params.toString()}` : '';
}

function syncDateInputsToState(page = state.currentPage) {
  const filter = getPageFilter(page);
  const start = qs('#startDate');

  if (start) {
    filter.start_date = start.value || '';
  }
}

function renderDateFilter(label = 'Filter tanggal', page = state.currentPage) {
  const filter = getPageFilter(page);

  return `
    <div class="filter-card">
      <strong><i class="fa-regular fa-calendar"></i> ${label}</strong>

      <input
        id="startDate"
        type="date"
        min="2000-01-01"
        max="2099-12-31"
        value="${escapeHTML(filter.start_date)}"
        aria-label="Pilih tanggal"
      >

      <button class="btn btn-primary btn-sm" id="applyDateFilter" type="button">
        <i class="fa-solid fa-filter"></i> Terapkan
      </button>

      <button class="btn btn-soft btn-sm" id="resetDateFilter" type="button">
        Reset
      </button>
    </div>
  `;
}

function bindDateFilter(page = state.currentPage) {
  const filter = getPageFilter(page);
  const start = qs('#startDate');
  const apply = qs('#applyDateFilter');
  const reset = qs('#resetDateFilter');

  if (apply) {
    apply.addEventListener('click', () => {
      filter.start_date = start?.value || '';
      renderPage();
    });
  }

  if (start) {
    start.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        filter.start_date = start?.value || '';
        renderPage();
      }
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      filter.start_date = '';
      renderPage();
    });
  }
}

async function loadDashboard() {
  const data = await api(`/dashboard${dateQuery('dashboard')}`);
  state.dashboard = data;
  state.programs = data.programs || [];
}

async function loadPrograms() {
  const data = await api('/programs');
  state.programs = data.data || [];
}

async function loadDonations() {
  const page = state.currentPage === 'history' ? 'history' : 'donations';
  const data = await api(`/donations${dateQuery(page)}`);
  state.donations = data.data || [];
}

async function loadReports() {
  const data = await api('/reports');
  state.reports = data.data || [];
}

async function loadFinancials() {
  const data = await api(`/financial-reports${dateQuery('financials')}`);
  state.financials = data.data || [];
}

async function loadUsers() {
  const data = await api('/users');
  const roleOrder = { Koordinator: 0, Relawan: 1, Donatur: 2 };
  state.users = (data.data || []).sort((a, b) => {
    const roleDiff = (roleOrder[a.role] ?? 99) - (roleOrder[b.role] ?? 99);
    if (roleDiff !== 0) return roleDiff;
    return String(a.name || '').localeCompare(String(b.name || ''), 'id', { sensitivity: 'base' });
  });
}

function renderDashboard() {
  clearCharts();
  const d = state.dashboard;
  const kpi = d.kpi || {};
  const counts = d.counts || {};
  setHeading('Dashboard', `Selamat Datang, ${state.user.role} ${state.user.name}`);

  qs('#content').innerHTML = `
    <div class="welcome-card">
      <div>
        <h2>Selamat Datang, ${escapeHTML(state.user.role)} ${escapeHTML(state.user.name)}</h2>
        <p>Ringkasan realisasi anggaran, tren donasi, dan dampak program terbaru tersaji secara dinamis sesuai hak akses Anda.</p>
      </div>
      <div class="welcome-badge"><i class="fa-solid fa-shield-heart"></i> ${escapeHTML(state.user.role)}</div>
    </div>

    <div style="margin-bottom:18px">${renderDateFilter('Filter dashboard', 'dashboard')}</div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-top"><small>Donasi Berhasil</small><div class="kpi-icon"><i class="fa-solid fa-circle-check"></i></div></div>
        <strong>${money(kpi.donasi_berhasil)}</strong>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><small>Donasi Pending</small><div class="kpi-icon"><i class="fa-solid fa-clock"></i></div></div>
        <strong>${money(kpi.donasi_pending)}</strong>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><small>Program Bantuan</small><div class="kpi-icon"><i class="fa-solid fa-seedling"></i></div></div>
        <strong>${counts.total_programs || 0}</strong>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><small>Laporan Dampak</small><div class="kpi-icon"><i class="fa-solid fa-images"></i></div></div>
        <strong>${counts.impact_reports || 0}</strong>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="panel-card">
        <h3>Tren Donasi Berhasil</h3>
        <div class="chart-box"><canvas id="trendChart"></canvas></div>
      </div>
      <div class="panel-card">
        <h3>Status Transaksi</h3>
        <div class="chart-box"><canvas id="statusChart"></canvas></div>
      </div>
      <div class="panel-card">
        <h3>Realisasi Anggaran</h3>
        <div class="chart-box"><canvas id="financeChart"></canvas></div>
      </div>
      <div class="panel-card">
        <h3>Progress Program Bantuan</h3>
        <div class="chart-box"><canvas id="programChart"></canvas></div>
      </div>
    </div>

    <div class="dashboard-bottom-grid">
      <div class="panel-card dashboard-latest-card">
        <h3>Donasi Terbaru</h3>
        <div class="mini-list">
          ${(d.latestDonations || []).slice(0, 3).map((item) => `
            <div class="mini-item">
              <div>
                <strong>${escapeHTML(item.donor_name)} - ${escapeHTML(item.program_name)}</strong>
                <small>${escapeHTML(item.transaction_code)} • ${fmtDate(item.donated_at)}</small>
               </div>
              <div>
            <strong>${money(item.amount)}</strong>
          <small><span class="badge ${item.status}">${item.status}</span></small>
        </div>
      </div>
    `).join('') || '<div class="empty-state">Belum ada donasi.</div>'}
        </div>
      </div>
      <div class="panel-card dashboard-summary-card">
  <h3>Ringkasan Data Sistem</h3>
    <div class="mini-list">
    <div class="mini-item"><strong>Program Bantuan</strong><strong>${counts.total_programs || 0}</strong></div>
    <div class="mini-item"><strong>Donatur Terdaftar</strong><strong>${counts.active_donors || 0}</strong></div>
    <div class="mini-item"><strong>Relawan Terdaftar</strong><strong>${counts.volunteers || 0}</strong></div>
    <div class="mini-item"><strong>Laporan Dampak</strong><strong>${counts.impact_reports || 0}</strong></div>
    </div>
    </div>
    </div>
  `;

  bindDateFilter('dashboard');

  const trend = d.trends || [];
  chart('#trendChart', 'line',
    trend.map((x) => x.label),
    [{ label: 'Donasi', data: trend.map((x) => Number(x.total || 0)), tension: .35, fill: true }]
  );

  const statuses = d.status || [];
  chart('#statusChart', 'doughnut',
    statuses.map((x) => x.status),
    [{ label: 'Transaksi', data: statuses.map((x) => Number(x.total || 0)) }]
  );

  const fin = d.financeTrend || [];
  chart('#financeChart', 'bar',
    fin.map((x) => x.label),
    [
      { label: 'Pemasukan', data: fin.map((x) => Number(x.income || 0)) },
      { label: 'Pengeluaran', data: fin.map((x) => Number(x.expense || 0)) }
    ]
  );

  const funding = d.programFunding || [];
  chart('#programChart', 'bar',
    funding.map((x) => x.label),
    [
      { label: 'Terkumpul', data: funding.map((x) => Number(x.collected || 0)) },
      { label: 'Target', data: funding.map((x) => Number(x.target || 0)) }
    ]
  );
}

function programCard(program) {
  const progress = getProgramProgress(program);
  const status = getProgramStatus(program);

  return `
    <article class="data-card program-card">
      <img src="${escapeHTML(photoUrl(program.photo_url))}" alt="${escapeHTML(program.name)}">
      <div class="program-body">
        <div class="program-title-row">
          <h3>${escapeHTML(program.name)}</h3>
          <span class="badge ${status.className}">${status.label}</span>
        </div>

        <p>${escapeHTML(program.description).slice(0, 125)}${String(program.description || '').length > 125 ? '...' : ''}</p>

        <div class="program-meta">
          <span class="meta-pill"><i class="fa-solid fa-location-dot"></i>${escapeHTML(program.location || '-')}</span>
          <span class="meta-pill"><i class="fa-regular fa-calendar"></i>${fmtDate(program.start_date)}</span>
          <span class="meta-pill"><i class="fa-solid fa-flag-checkered"></i>${fmtDate(program.end_date)}</span>
        </div>

        <div class="progress-wrap">
          <div class="progress-info">
            <span>${money(program.collected_amount)}</span>
            <span>${progress.toFixed(1)}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
          <div class="progress-info">
            <span>Target</span>
            <span>${money(program.target_amount)}</span>
          </div>
        </div>

        <div class="card-actions">
          <button class="btn btn-soft btn-sm" data-detail-program="${program.id}">
         <i class="fa-solid fa-eye"></i> Detail
          </button>

          ${state.user.role === 'Donatur' ? `
            <button class="btn btn-primary btn-sm btn-donate" data-donate-program="${program.id}" ${status.closedForDonation ? 'disabled' : ''}>
              <i class="fa-solid fa-hand-holding-dollar"></i>
              <span>${status.closedForDonation ? status.label : 'Donasi Sekarang'}</span>
            </button>
          ` : ''}

          ${state.user.role === 'Koordinator' ? `
            <button class="btn btn-outline btn-sm" data-edit-program="${program.id}">
              <i class="fa-solid fa-pen"></i> Edit
            </button>
            <button class="btn btn-danger btn-sm" data-delete-program="${program.id}">
              <i class="fa-solid fa-trash"></i> Hapus
            </button>
          ` : ''}
        </div>
      </div>
    </article>
  `;
}

async function renderPrograms() {
  clearCharts();
  setHeading('Program Bantuan', 'Daftar program sosial beserta lokasi dan periode pelaksanaannya.');
  await loadPrograms();

  const summary = `<div class="toolbar-summary"><span class="badge neutral">${state.programs.length} Program</span></div>`;
  const actions = state.user.role === 'Koordinator'
    ? `<button class="btn btn-primary" id="addProgramBtn"><i class="fa-solid fa-plus"></i> Tambah Program</button>`
    : '';

  qs('#content').innerHTML = `
    ${renderPageToolbar(summary, actions)}
    <div class="cards-grid">
      ${state.programs.map(programCard).join('') || '<div class="empty-state">Belum ada program bantuan.</div>'}
    </div>
  `;

  qs('#addProgramBtn')?.addEventListener('click', () => openProgramForm());
  qsa('[data-detail-program]').forEach((btn) => btn.addEventListener('click', () => openProgramDetail(Number(btn.dataset.detailProgram))));
  qsa('[data-donate-program]').forEach((btn) => btn.addEventListener('click', () => openDonationForm(Number(btn.dataset.donateProgram))));
  qsa('[data-edit-program]').forEach((btn) => btn.addEventListener('click', () => openProgramForm(Number(btn.dataset.editProgram))));
  qsa('[data-delete-program]').forEach((btn) => btn.addEventListener('click', () => deleteProgram(Number(btn.dataset.deleteProgram))));
}

function openProgramDetail(id) {
  const program = state.programs.find((p) => Number(p.id) === Number(id));
  if (!program) return;
  const progress = getProgramProgress(program);
  const status = getProgramStatus(program);

  openModal(`
    <div class="modal large">
      <div class="modal-head">
        <h2>Detail Program Bantuan</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body">
        <div class="detail-hero" style="background-image:url('${escapeHTML(photoUrl(program.photo_url))}')">
          <div>
            <span class="badge ${status.className}">${status.label}</span>
            <h3>${escapeHTML(program.name)}</h3>
            <p>${escapeHTML(program.location || '-')}</p>
          </div>
        </div>
        <p style="line-height:1.7;color:#475569;margin:0">${escapeHTML(program.description)}</p>
        <div class="detail-grid">
          <div class="detail-box"><small>Lokasi</small><strong>${escapeHTML(program.location || '-')}</strong></div>
          <div class="detail-box"><small>Dibuat Oleh</small><strong>${escapeHTML(program.created_by_name || '-')}</strong></div>
          <div class="detail-box"><small>Tanggal Mulai</small><strong>${fmtDate(program.start_date)}</strong></div>
          <div class="detail-box"><small>Tanggal Selesai</small><strong>${fmtDate(program.end_date)}</strong></div>
          <div class="detail-box"><small>Target Donasi</small><strong>${money(program.target_amount)}</strong></div>
          <div class="detail-box"><small>Donasi Terkumpul</small><strong>${money(program.collected_amount)}</strong></div>
        </div>
        <div class="progress-wrap">
          <div class="progress-info"><span>Progress Program</span><span>${progress.toFixed(1)}%</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-light" data-close-modal>Tutup</button>
          ${state.user.role === 'Donatur'
            ? `<button class="btn btn-primary" data-modal-donate="${program.id}" ${status.closedForDonation ? 'disabled' : ''}>${status.closedForDonation ? status.label : 'Donasi Sekarang'}</button>`
            : ''}
        </div>
      </div>
    </div>
  `);

  qs('[data-modal-donate]')?.addEventListener('click', () => {
    closeModal();
    openDonationForm(id);
  });
}

function openProgramForm(id = null) {
  const program = id ? state.programs.find((p) => Number(p.id) === Number(id)) : null;
  openModal(`
    <div class="modal large">
      <div class="modal-head">
        <h2>${program ? 'Edit Program' : 'Tambah Program'}</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form class="modal-body" id="programForm">
        <div class="form-grid">
          <div class="full"><label>Nama Program</label><input name="name" value="${escapeHTML(program?.name || '')}" required></div>
          <div class="full"><label>Deskripsi</label><textarea name="description" required>${escapeHTML(program?.description || '')}</textarea></div>
          <div><label>Target Donasi</label><input name="target_amount" type="number" min="1" step="1" onwheel="this.blur()" value="${program?.target_amount || ''}" required></div>
          <div><label>Lokasi</label><input name="location" value="${escapeHTML(program?.location || '')}" required></div>
          <div><label>Tanggal Mulai</label><input name="start_date" type="date" min="2000-01-01" max="2099-12-31" value="${String(program?.start_date || '').slice(0,10)}" required></div>
          <div><label>Tanggal Selesai</label><input name="end_date" type="date" min="2000-01-01" max="2099-12-31" value="${String(program?.end_date || '').slice(0,10)}" required></div>
          <div class="full"><label>Upload Foto Program</label><input name="image_file" type="file" accept="image/jpeg,image/png,image/webp"></div>
          <div class="full"><label>Atau URL Foto</label><input name="photo_url" value="${escapeHTML(program?.photo_url || '')}" placeholder="https://..."></div>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-light" type="button" data-close-modal>Batal</button>
          <button class="btn btn-primary" type="submit">Simpan</button>
        </div>
      </form>
    </div>
  `);

  qs('#programForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = event.submitter;
    submit.disabled = true;
    try {
      const formData = new FormData(event.currentTarget);
      await api(program ? `/programs/${program.id}` : '/programs', {
        method: program ? 'PUT' : 'POST',
        body: formData
      });
      toast(program ? 'Program berhasil diperbarui.' : 'Program berhasil ditambahkan.');
      closeModal();
      await renderPrograms();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}

async function deleteProgram(id) {
  const program = state.programs.find((p) => Number(p.id) === id);
  openConfirm(`Hapus program "${escapeHTML(program?.name || '')}"?`, async () => {
    try {
      await api(`/programs/${id}`, { method: 'DELETE' });
      toast('Program berhasil dihapus.');
      await renderPrograms();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

function openDonationForm(id) {
  const program = state.programs.find((p) => Number(p.id) === Number(id));
  if (!program) return;
  const status = getProgramStatus(program);
  if (status.closedForDonation) {
  toast(`Donasi tidak dapat dibuat karena status program: ${status.label}.`, 'error');
  return;
 }

  openModal(`
    <div class="modal">
      <div class="modal-head">
        <h2>Donasi Sekarang</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form class="modal-body" id="donationForm">
        <div class="detail-box">
          <small>Program Bantuan</small>
          <strong>${escapeHTML(program.name)}</strong>
        </div>
        <div class="form-grid">
          <div class="full"><label>Nominal Donasi</label><input name="amount" type="number" min="1000" step="1000" onwheel="this.blur()" placeholder="100000" required></div>
          <div class="full">
            <label>Metode Pembayaran</label>
            <select name="payment_method" required>
              <option value="Transfer Bank">Transfer Bank</option>
              <option value="GoPay">GoPay</option>
              <option value="OVO">OVO</option>
              <option value="DANA">DANA</option>
              <option value="QRIS">QRIS</option>
            </select>
          </div>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-light" type="button" data-close-modal>Batal</button>
          <button class="btn btn-primary" type="submit">Kirim Donasi</button>
        </div>
      </form>
    </div>
  `);

  qs('#donationForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget).entries());
    form.program_id = program.id;
    const submit = event.submitter;
    submit.disabled = true;
    try {
      const data = await api('/donations', { method: 'POST', body: JSON.stringify(form) });
      toast(`${data.message} Kode: ${data.transaction_code}`);
      closeModal();
      await renderPrograms();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}


function donationTable(rows, admin = false) {
  if (!rows.length) return '<div class="empty-state">Belum ada data donasi.</div>';
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Kode</th>
            ${admin ? '<th>Donatur</th>' : ''}
            <th>Program</th>
            <th>Nominal</th>
            <th>Metode</th>
            <th>Status</th>
            <th>Tanggal</th>
            ${admin ? '<th>Aksi</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${rows.map((item) => `
            <tr>
              <td>${escapeHTML(item.transaction_code)}</td>
              ${admin ? `<td>${escapeHTML(item.donor_name)}</td>` : ''}
              <td>${escapeHTML(item.program_name)}</td>
              <td>${money(item.amount)}</td>
              <td>${escapeHTML(item.payment_method)}</td>
              <td><span class="badge ${item.status}">${item.status}</span></td>
              <td>${fmtDate(item.donated_at)}</td>
              ${admin ? `
                <td>
  <div class="status-dropdown">
    <button class="status-action ${item.status}" type="button" data-status-toggle>
      <span>${item.status}</span>
      <i class="fa-solid fa-chevron-down"></i>
    </button>

    <div class="status-menu">
      <button class="status-option pending ${item.status === 'pending' ? 'active' : ''}" type="button" data-set-status="${item.id}" data-value="pending">
        pending
      </button>
      <button class="status-option success ${item.status === 'success' ? 'active' : ''}" type="button" data-set-status="${item.id}" data-value="success">
        success
      </button>
      <button class="status-option gagal ${item.status === 'gagal' ? 'active' : ''}" type="button" data-set-status="${item.id}" data-value="gagal">
        gagal
      </button>
    </div>
  </div>
</td>
                ` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function renderDonations(admin = true) {
  clearCharts();
  setHeading(admin ? 'Data Donasi' : 'Riwayat Donasi Saya', admin ? 'Kelola status donasi semua donatur.' : 'Pantau donasi pribadi dan unduh CSV.');
  await loadDonations();

  const summary = `<div class="toolbar-summary"><span class="badge neutral">${state.donations.length} Transaksi</span></div>`;
  const actions = `
    ${renderDateFilter(admin ? 'Filter data donasi' : 'Filter riwayat', admin ? 'donations' : 'history')}
    ${state.user.role !== 'Relawan' ? `<button class="btn btn-primary" id="downloadCsv"><i class="fa-solid fa-file-csv"></i> Download CSV</button>` : ''}
  `;

  qs('#content').innerHTML = `
    ${renderPageToolbar(summary, actions)}
    ${donationTable(state.donations, admin)}
  `;

  bindDateFilter(admin ? 'donations' : 'history');

  qs('#downloadCsv')?.addEventListener('click', async () => {
    try {
      await downloadCsvFile();
      toast('CSV berhasil diunduh.');
    } catch (error) {
      toast(error.message, 'error');
    }
  });

  qsa('[data-status-toggle]').forEach((button) => {
  button.addEventListener('click', (event) => {
    event.stopPropagation();

    const dropdown = button.closest('.status-dropdown');

    qsa('.status-dropdown.open').forEach((item) => {
      if (item !== dropdown) item.classList.remove('open');
    });

    dropdown.classList.toggle('open');
  });
});

qsa('[data-set-status]').forEach((button) => {
  button.addEventListener('click', async (event) => {
    event.stopPropagation();

    try {
      await api(`/donations/${button.dataset.setStatus}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: button.dataset.value })
      });

      toast('Status donasi diperbarui.');
      await renderDonations(true);
    } catch (error) {
      toast(error.message, 'error');
    }
  });
});
}

function reportCard(report) {
  const canManage = state.user.role === 'Koordinator' || (state.user.role === 'Relawan' && Number(report.created_by) === Number(state.user.id));
  return `
    <article class="data-card program-card">
      <img src="${escapeHTML(photoUrl(report.photo_url))}" alt="${escapeHTML(report.title)}">
      <div class="program-body">
        <h3>${escapeHTML(report.title)}</h3>
        <p>${escapeHTML(report.description)}</p>
        <div class="program-meta">
          <span class="meta-pill"><i class="fa-solid fa-seedling"></i>${escapeHTML(report.program_name || '-')}</span>
          <span class="meta-pill"><i class="fa-regular fa-user"></i>${escapeHTML(report.created_by_name || '-')}</span>
          <span class="meta-pill"><i class="fa-regular fa-calendar-check"></i>${fmtDate(report.activity_date || report.created_at)}</span>
        </div>
        <div class="card-actions">
          ${canManage ? `<button class="btn btn-outline btn-sm" data-edit-report="${report.id}"><i class="fa-solid fa-pen"></i> Edit</button>` : ''}
          ${canManage ? `<button class="btn btn-danger btn-sm" data-delete-report="${report.id}"><i class="fa-solid fa-trash"></i> Hapus</button>` : ''}
        </div>
      </div>
    </article>
  `;
}

async function renderReports() {
  clearCharts();
  setHeading('Laporan Dampak', 'Dokumentasi kegiatan dan dampak program bantuan.');
  await Promise.all([loadReports(), loadPrograms()]);

  const summary = `<div class="toolbar-summary"><span class="badge neutral">${state.reports.length} Laporan</span></div>`;

  const restrictedReportRoles = ['Koordinator', 'Relawan'];
  const hasEligibleProgramForReport = state.programs.some(canRelawanCreateReport);
  const actions = ['Koordinator', 'Relawan'].includes(state.user.role)
    ? `<button class="btn btn-primary" id="addReportBtn">
        <i class="fa-solid fa-plus"></i> Tambah Laporan
      </button>`
    : '';

  qs('#content').innerHTML = `
    ${renderPageToolbar(summary, actions)}
    <div class="cards-grid">
      ${state.reports.map(reportCard).join('') || '<div class="empty-state">Belum ada laporan dampak.</div>'}
    </div>
  `;

  qs('#addReportBtn')?.addEventListener('click', () => {
  if (restrictedReportRoles.includes(state.user.role) && !hasEligibleProgramForReport) {
    toast('Laporan dampak hanya bisa dibuat jika target program sudah tercapai atau program sudah selesai dan sudah memiliki donasi.', 'error');
    return;
  }

  openReportForm();
});

  qsa('[data-edit-report]').forEach((btn) =>
    btn.addEventListener('click', () => openReportForm(Number(btn.dataset.editReport)))
  );
  qsa('[data-delete-report]').forEach((btn) =>
    btn.addEventListener('click', () => deleteReport(Number(btn.dataset.deleteReport)))
  );
}
function openReportForm(id = null) {
  const report = id ? state.reports.find((r) => Number(r.id) === Number(id)) : null;

  const restrictedReportRoles = ['Koordinator', 'Relawan'];
  const availablePrograms = report
  ? state.programs
  : restrictedReportRoles.includes(state.user.role)
    ? state.programs.filter(canRelawanCreateReport)
    : state.programs;
  if (!report && restrictedReportRoles.includes(state.user.role) && !availablePrograms.length) {
  toast('Belum ada program yang bisa dibuat laporan. Program harus sudah mencapai target atau sudah selesai dan memiliki donasi.', 'error');
  return;
}

  const options = availablePrograms.map((p) => `
    <option value="${p.id}" ${Number(report?.program_id) === Number(p.id) ? 'selected' : ''}>
      ${escapeHTML(p.name)}
    </option>
  `).join('');

  openModal(`
    <div class="modal large">
      <div class="modal-head">
        <h2>${report ? 'Edit Laporan' : 'Tambah Laporan'}</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form class="modal-body" id="reportForm">
        <div class="form-grid">
          <div class="full"><label>Program</label><select name="program_id" required>${options}</select></div>
          <div class="full"><label>Judul</label><input name="title" value="${escapeHTML(report?.title || '')}" required></div>
          <div class="full"><label>Tanggal Kegiatan</label><input name="activity_date" type="date" min="2000-01-01" max="2099-12-31" value="${dateOnly(report?.activity_date || report?.created_at || '')}" required></div>
          <div class="full"><label>Deskripsi</label><textarea name="description" required>${escapeHTML(report?.description || '')}</textarea></div>
          <div class="full"><label>Upload Foto Laporan</label><input name="image_file" type="file" accept="image/jpeg,image/png,image/webp"></div>
          <div class="full"><label>Atau URL Foto</label><input name="photo_url" value="${escapeHTML(report?.photo_url || '')}"></div>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-light" type="button" data-close-modal>Batal</button>
          <button class="btn btn-primary" type="submit">Simpan</button>
        </div>
      </form>
    </div>
  `);

  qs('#reportForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = event.submitter;
    submit.disabled = true;
    try {
      const formData = new FormData(event.currentTarget);
      await api(report ? `/reports/${report.id}` : '/reports', {
        method: report ? 'PUT' : 'POST',
        body: formData
      });
      toast(report ? 'Laporan diperbarui.' : 'Laporan ditambahkan.');
      closeModal();
      await renderReports();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}

async function deleteReport(id) {
  openConfirm('Hapus laporan dampak ini?', async () => {
    try {
      await api(`/reports/${id}`, { method: 'DELETE' });
      toast('Laporan berhasil dihapus.');
      await renderReports();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function renderFinancials() {
  clearCharts();
  setHeading('Laporan Keuangan', 'Realisasi pemasukan dan pengeluaran program.');
  await Promise.all([loadFinancials(), loadPrograms()]);

  const summary = `<div class="toolbar-summary"><span class="badge neutral">${state.financials.length} Laporan</span></div>`;
  const actions = `
    ${renderDateFilter('Filter laporan', 'financials')}
    ${state.user.role === 'Koordinator' ? `<button class="btn btn-primary" id="addFinancialBtn"><i class="fa-solid fa-plus"></i> Tambah Laporan</button>` : ''}
  `;

  qs('#content').innerHTML = `
    ${renderPageToolbar(summary, actions)}
    ${state.financials.length ? `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Program</th><th>Pemasukan</th><th>Pengeluaran</th><th>Sisa</th><th>Tanggal</th><th>Deskripsi</th>${state.user.role === 'Koordinator' ? '<th>Aksi</th>' : ''}</tr></thead>
          <tbody>
            ${state.financials.map((item) => `
              <tr>
                <td>${escapeHTML(item.program_name)}</td>
                <td>${money(item.total_income)}</td>
                <td>${money(item.total_expense)}</td>
                <td>${money(Number(item.total_income) - Number(item.total_expense))}</td>
                <td>${fmtDate(item.report_date)}</td>
                <td>${escapeHTML(item.description)}</td>
                ${state.user.role === 'Koordinator' ? `
              <td class="action-cell">
                <div class="table-actions">
                  <button class="btn btn-outline btn-sm" data-edit-financial="${item.id}">
                    Edit
                  </button>
                  <button class="btn btn-danger btn-sm" data-delete-financial="${item.id}">
                    Hapus
                  </button>
                </div>
              </td>
            ` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : '<div class="empty-state">Belum ada laporan keuangan.</div>'}
  `;

  bindDateFilter('financials');

  qs('#addFinancialBtn')?.addEventListener('click', () => openFinancialForm());
  qsa('[data-edit-financial]').forEach((btn) => btn.addEventListener('click', () => openFinancialForm(Number(btn.dataset.editFinancial))));
  qsa('[data-delete-financial]').forEach((btn) => btn.addEventListener('click', () => deleteFinancial(Number(btn.dataset.deleteFinancial))));
}

function openFinancialForm(id = null) {
  const item = id ? state.financials.find((f) => Number(f.id) === Number(id)) : null;
  const options = state.programs.map((p) => `<option value="${p.id}" ${Number(item?.program_id) === Number(p.id) ? 'selected' : ''}>${escapeHTML(p.name)}</option>`).join('');

  openModal(`
    <div class="modal">
      <div class="modal-head">
        <h2>${item ? 'Edit Laporan Keuangan' : 'Tambah Laporan Keuangan'}</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form class="modal-body" id="financialForm">
        <div class="form-grid">
          <div class="full"><label>Program</label><select name="program_id" required>${options}</select></div>
          <div><label>Total Pengeluaran</label><input name="total_expense" type="number" min="0" step="1" onwheel="this.blur()" value="${item?.total_expense || ''}" required></div>
          <div class="full"><label>Tanggal Laporan</label><input name="report_date" type="date" min="2000-01-01" max="2099-12-31" value="${String(item?.report_date || '').slice(0,10)}" required></div>
          <div class="full"><label>Deskripsi</label><textarea name="description" required>${escapeHTML(item?.description || '')}</textarea></div>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-light" type="button" data-close-modal>Batal</button>
          <button class="btn btn-primary" type="submit">Simpan</button>
        </div>
      </form>
    </div>
  `);

  qs('#financialForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    const submit = event.submitter;
    submit.disabled = true;
    try {
      await api(item ? `/financial-reports/${item.id}` : '/financial-reports', {
        method: item ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      toast(item ? 'Laporan keuangan diperbarui.' : 'Laporan keuangan ditambahkan.');
      closeModal();
      await renderFinancials();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}

async function deleteFinancial(id) {
  openConfirm('Hapus laporan keuangan ini?', async () => {
    try {
      await api(`/financial-reports/${id}`, { method: 'DELETE' });
      toast('Laporan keuangan berhasil dihapus.');
      await renderFinancials();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

async function renderUsers() {
  clearCharts();
  setHeading('Data User', 'Kelola akun Koordinator, Relawan, dan Donatur.');
  await loadUsers();

  const summary = `<div class="toolbar-summary"><span class="badge neutral">${state.users.length} User</span></div>`;
  const actions = `<button class="btn btn-primary" id="addUserBtn"><i class="fa-solid fa-user-plus"></i> Tambah User</button>`;

  qs('#content').innerHTML = `
    ${renderPageToolbar(summary, actions)}
    <div class="table-wrap">
      <table>
        <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Telepon</th><th>Alamat</th><th>Aksi</th></tr></thead>
        <tbody>
          ${state.users.length ? state.users.map((item) => `
            <tr>
              <td>${escapeHTML(item.name)}</td>
              <td>${escapeHTML(item.email)}</td>
              <td><span class="badge neutral">${escapeHTML(item.role)}</span></td>
              <td>${escapeHTML(item.phone || '-')}</td>
              <td>${escapeHTML(item.address || '-')}</td>
              <td>
                <button class="btn btn-outline btn-sm" data-edit-user="${item.id}">Edit</button>
                <button class="btn btn-danger btn-sm" data-delete-user="${item.id}">Hapus</button>
              </td>
            </tr>
          `).join('') : '<tr><td colspan="6" class="empty-table">Belum ada data user.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  qs('#addUserBtn').addEventListener('click', () => openUserForm());
  qsa('[data-edit-user]').forEach((btn) => btn.addEventListener('click', () => openUserForm(Number(btn.dataset.editUser))));
  qsa('[data-delete-user]').forEach((btn) => btn.addEventListener('click', () => deleteUser(Number(btn.dataset.deleteUser))));
}

function openUserForm(id = null) {
  const item = id ? state.users.find((u) => Number(u.id) === Number(id)) : null;
  openModal(`
    <div class="modal">
      <div class="modal-head">
        <h2>${item ? 'Edit User' : 'Tambah User'}</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <form class="modal-body" id="userForm">
        <div class="form-grid">
          <div class="full"><label>Nama</label><input name="name" value="${escapeHTML(item?.name || '')}" required></div>
          <div class="full"><label>Email</label><input name="email" type="email" value="${escapeHTML(item?.email || '')}" required></div>
          <div><label>Password ${item ? '(kosongkan jika tidak diganti)' : ''}</label><input name="password" type="password" placeholder="Password123!" ${item ? '' : 'required'}></div>
          <div><label>Role</label>
            <select name="role" required>
              ${['Koordinator','Relawan','Donatur'].map((role) => `<option value="${role}" ${item?.role === role ? 'selected' : ''}>${role}</option>`).join('')}
            </select>
          </div>
          <div><label>Telepon</label><input name="phone" value="${escapeHTML(item?.phone || '')}"></div>
          <div><label>Alamat</label><input name="address" value="${escapeHTML(item?.address || '')}"></div>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-light" type="button" data-close-modal>Batal</button>
          <button class="btn btn-primary" type="submit">Simpan</button>
        </div>
      </form>
    </div>
  `);

  qs('#userForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (item && !payload.password) delete payload.password;
    const submit = event.submitter;
    submit.disabled = true;
    try {
      await api(item ? `/users/${item.id}` : '/users', {
        method: item ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      toast(item ? 'User diperbarui.' : 'User ditambahkan.');
      closeModal();
      await renderUsers();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}

async function deleteUser(id) {
  openConfirm('Hapus user ini?', async () => {
    try {
      await api(`/users/${id}`, { method: 'DELETE' });
      toast('User berhasil dihapus.');
      await renderUsers();
    } catch (error) {
      toast(error.message, 'error');
    }
  });
}

function renderProfile() {
  clearCharts();
  setHeading('Profile', 'Kelola informasi akun Anda.');
  const user = state.user;
  const joined = fmtDate(user.created_at);

  qs('#content').innerHTML = `
    <div class="profile-grid">
      <div class="profile-card profile-hero professional-profile">
        <div class="profile-avatar"><img src="assets/img/avatar.svg" alt="Avatar"></div>
        <h2>${escapeHTML(user.name)}</h2>
        <p>${escapeHTML(user.role)} • ${escapeHTML(user.email)}</p>
        <div class="profile-stat-grid">
          <div class="stat-chip"><small>Role</small><strong>${escapeHTML(user.role)}</strong></div>
          <div class="stat-chip"><small>Bergabung</small><strong>${joined}</strong></div>
        </div>
      </div>

      ${state.profileMode === 'edit' ? `
        <div class="profile-card">
          <div class="card-inline-head">
            <div>
              <h3 style="margin:0">Edit Profile</h3>
              <p style="margin:6px 0 0;color:var(--muted)">Perbarui data akun Anda, lalu simpan untuk kembali ke tampilan profile.</p>
            </div>
          </div>
          <form id="profileForm" class="profile-edit-form">
            <div class="form-grid">
              <div class="full"><label>Nama Lengkap</label><input name="name" value="${escapeHTML(user.name)}" required></div>
              <div class="full"><label>Email</label><input name="email" type="email" value="${escapeHTML(user.email)}" required></div>
              <div><label>No. Telepon</label><input name="phone" value="${escapeHTML(user.phone || '')}" placeholder="08xxxxxxxxxx"></div>
              <div><label>Password Baru</label><input name="password" type="password" placeholder="Kosongkan jika tidak diganti"></div>
              <div class="full"><label>Alamat</label><textarea name="address" placeholder="Alamat lengkap">${escapeHTML(user.address || '')}</textarea></div>
            </div>
            <div class="confirm-actions">
              <button class="btn btn-light" type="button" id="cancelEditProfile">Batal</button>
              <button class="btn btn-primary" type="submit"><i class="fa-solid fa-floppy-disk"></i> Simpan</button>
            </div>
          </form>
        </div>
      ` : `
        <div class="profile-card profile-view-card">
          <div class="card-inline-head">
            <div>
              <h3 style="margin:0">Informasi Profile</h3>
              <p style="margin:6px 0 0;color:var(--muted)">Tampilan profile profesional dan ringkas. Klik tombol edit jika ingin mengubah data.</p>
            </div>
            <button class="btn btn-primary" type="button" id="editProfileBtn"><i class="fa-solid fa-pen"></i> Edit Profile</button>
          </div>
          <div class="profile-summary-grid">
            <div class="info-sheet"><span>Nama Lengkap</span><strong>${escapeHTML(user.name)}</strong></div>
            <div class="info-sheet"><span>Email</span><strong>${escapeHTML(user.email)}</strong></div>
            <div class="info-sheet"><span>Role</span><strong>${escapeHTML(user.role)}</strong></div>
            <div class="info-sheet"><span>No. Telepon</span><strong>${escapeHTML(user.phone || '-')}</strong></div>
            <div class="info-sheet full"><span>Alamat</span><strong>${escapeHTML(user.address || '-')}</strong></div>
          </div>
        </div>
      `}
    </div>
  `;

  qs('#editProfileBtn')?.addEventListener('click', () => {
    state.profileMode = 'edit';
    renderProfile();
  });

  qs('#cancelEditProfile')?.addEventListener('click', () => {
    state.profileMode = 'view';
    renderProfile();
  });

  qs('#profileForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (!payload.password) delete payload.password;
    const submit = event.submitter;
    submit.disabled = true;
    try {
      const data = await api('/auth/me', { method: 'PUT', body: JSON.stringify(payload) });
      state.user = data.user;
      state.profileMode = 'view';
      localStorage.setItem('user', JSON.stringify(data.user));
      updateUserUI();
      toast('Profile berhasil diperbarui.');
      renderProfile();
    } catch (error) {
      const detailText = error.details?.map((d) => `${d.field}: ${d.message}`).join(', ');
      toast(detailText || error.message, 'error');
    } finally {
      submit.disabled = false;
    }
  });
}

function openModal(html) {
  qs('#modalRoot').innerHTML = `<div class="modal-backdrop">${html}</div>`;
  qsa('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeModal));
  qs('#modalRoot .modal-backdrop')?.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal-backdrop')) closeModal();
  });
}

function closeModal() {
  qs('#modalRoot').innerHTML = '';
}

function openConfirm(message, onYes) {
  openModal(`
    <div class="modal">
      <div class="modal-head">
        <h2>Konfirmasi</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body">
        <p style="margin:0;color:#475569;line-height:1.6">${message}</p>
        <div class="confirm-actions">
          <button class="btn btn-light" data-no> Tidak </button>
          <button class="btn btn-danger" data-yes> Ya </button>
        </div>
      </div>
    </div>
  `);
  qs('[data-no]').addEventListener('click', closeModal);
  qs('[data-yes]').addEventListener('click', async () => {
    closeModal();
    await onYes();
  });
}

function logoutConfirm() {
  openModal(`
    <div class="modal">
      <div class="modal-head">
        <h2>Logout</h2>
        <button class="icon-btn" data-close-modal><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body">
        <p style="margin:0;color:#475569;line-height:1.6">Apakah anda yakin ingin keluar?</p>
        <div class="confirm-actions">
          <button class="btn btn-light" data-cancel-logout>Tidak</button>
          <button class="btn btn-danger" data-confirm-logout>Ya</button>
        </div>
      </div>
    </div>
  `);

  qs('[data-cancel-logout]').addEventListener('click', closeModal);
  qs('[data-confirm-logout]').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();

    window.location.replace('/');
  });
}

async function renderPage() {
  try {
    renderNav();
    const content = qs('#content');
    if (content) content.className = `content content-${state.currentPage}`;
    if (state.currentPage === 'dashboard') {
      await loadDashboard();
      renderDashboard();
    } else if (state.currentPage === 'programs') {
      await renderPrograms();
    } else if (state.currentPage === 'donations') {
      await renderDonations(true);
    } else if (state.currentPage === 'history') {
      await renderDonations(false);
    } else if (state.currentPage === 'reports') {
      await renderReports();
    } else if (state.currentPage === 'financials') {
      await renderFinancials();
    } else if (state.currentPage === 'users') {
      await renderUsers();
    } else if (state.currentPage === 'profile') {
      renderProfile();
    }
  } catch (error) {
    qs('#content').innerHTML = `<div class="empty-state">${escapeHTML(error.message)}</div>`;
    toast(error.message, 'error');
  }
}

async function verifyCurrentUser() {
  const data = await api('/auth/me');
  state.user = data.user;
  localStorage.setItem('user', JSON.stringify(data.user));
}

async function init() {
  if (!initAuth()) return;
  try {
    await verifyCurrentUser();
    updateUserUI();
    renderNav();
    await renderPage();
  } catch (error) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  }
}

qs('#logoutBtn').addEventListener('click', logoutConfirm);
qs('#profileShortcut').addEventListener('click', () => {
  state.currentPage = 'profile';
  state.profileMode = 'view';
  renderPage();
});
qs('#mobileMenu').addEventListener('click', () => qs('#sidebar').classList.toggle('open'));

init();
