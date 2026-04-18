/* =============================================
   SMART BUS TERMINAL — MAIN SCRIPT
   ============================================= */

// ─── BUS DATA ────────────────────────────────
const BUS_DATA = [
  { id: 'BT-101', route: 'Ludhiana → Chandigarh', from: 'Ludhiana', to: 'Chandigarh', departure: '06:00', arrival: '08:30', platform: 'P-3', type: 'Express', seats: 40, price: 180, status: 'On Time', available: 22 },
  { id: 'BT-102', route: 'Ludhiana → Delhi', from: 'Ludhiana', to: 'Delhi', departure: '07:15', arrival: '13:00', platform: 'P-1', type: 'Volvo AC', seats: 36, price: 650, status: 'On Time', available: 8 },
  { id: 'BT-103', route: 'Ludhiana → Amritsar', from: 'Ludhiana', to: 'Amritsar', departure: '08:00', arrival: '10:15', platform: 'P-5', type: 'Express', seats: 40, price: 120, status: 'Delayed', delay: '25 min', available: 34 },
  { id: 'BT-104', route: 'Ludhiana → Shimla', from: 'Ludhiana', to: 'Shimla', departure: '09:00', arrival: '14:30', platform: 'P-2', type: 'Volvo AC', seats: 36, price: 480, status: 'On Time', available: 15 },
  { id: 'BT-105', route: 'Ludhiana → Jammu', from: 'Ludhiana', to: 'Jammu', departure: '10:30', arrival: '16:00', platform: 'P-4', type: 'Super Express', seats: 44, price: 380, status: 'Cancelled', available: 0 },
  { id: 'BT-106', route: 'Ludhiana → Pathankot', from: 'Ludhiana', to: 'Pathankot', departure: '11:00', arrival: '14:00', platform: 'P-6', type: 'Express', seats: 40, price: 220, status: 'On Time', available: 28 },
  { id: 'BT-107', route: 'Ludhiana → Patiala', from: 'Ludhiana', to: 'Patiala', departure: '12:00', arrival: '13:45', platform: 'P-3', type: 'Local', seats: 48, price: 85, status: 'On Time', available: 40 },
  { id: 'BT-108', route: 'Ludhiana → Chandigarh', from: 'Ludhiana', to: 'Chandigarh', departure: '13:30', arrival: '16:00', platform: 'P-1', type: 'Volvo AC', seats: 36, price: 250, status: 'Delayed', delay: '15 min', available: 12 },
  { id: 'BT-109', route: 'Ludhiana → Delhi', from: 'Ludhiana', to: 'Delhi', departure: '15:00', arrival: '21:30', platform: 'P-2', type: 'Super Express', seats: 44, price: 580, status: 'On Time', available: 6 },
  { id: 'BT-110', route: 'Ludhiana → Manali', from: 'Ludhiana', to: 'Manali', departure: '16:45', arrival: '23:30', platform: 'P-7', type: 'Volvo AC', seats: 36, price: 720, status: 'On Time', available: 18 },
  { id: 'BT-111', route: 'Ludhiana → Amritsar', from: 'Ludhiana', to: 'Amritsar', departure: '18:00', arrival: '20:30', platform: 'P-5', type: 'Express', seats: 40, price: 130, status: 'On Time', available: 30 },
  { id: 'BT-112', route: 'Ludhiana → Chandigarh', from: 'Ludhiana', to: 'Chandigarh', departure: '20:00', arrival: '22:15', platform: 'P-4', type: 'Night Express', seats: 40, price: 190, status: 'On Time', available: 25 },
];

// ─── STORAGE HELPERS ─────────────────────────
const DB = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } },
  set: (k, v) => { localStorage.setItem(k, JSON.stringify(v)); },
  remove: (k) => { localStorage.removeItem(k); },
};

// ─── AUTH ─────────────────────────────────────
const Auth = {
  currentUser: () => DB.get('btms_current_user'),
  isLoggedIn: () => !!DB.get('btms_current_user'),
  login: (email, password) => {
    const users = DB.get('btms_users') || [];
    const user = users.find(u => u.email === email && u.password === password);
    if (user) { DB.set('btms_current_user', user); return { ok: true, user }; }
    return { ok: false, msg: 'Invalid email or password.' };
  },
  signup: (name, email, password) => {
    const users = DB.get('btms_users') || [];
    if (users.find(u => u.email === email)) return { ok: false, msg: 'Email already registered.' };
    const user = { id: Date.now(), name, email, password, joinedAt: new Date().toISOString() };
    users.push(user);
    DB.set('btms_users', users);
    DB.set('btms_current_user', user);
    return { ok: true, user };
  },
  logout: () => {
    DB.remove('btms_current_user');
    window.location.href = 'index.html';
  },
};

// ─── BOOKINGS ─────────────────────────────────
const Bookings = {
  getAll: () => {
    const user = Auth.currentUser();
    if (!user) return [];
    const all = DB.get('btms_bookings') || [];
    return all.filter(b => b.userId === user.id);
  },
  add: (booking) => {
    const all = DB.get('btms_bookings') || [];
    const user = Auth.currentUser();
    const b = { ...booking, id: 'TKT-' + Date.now(), userId: user.id, bookedAt: new Date().toISOString() };
    all.push(b);
    DB.set('btms_bookings', all);
    return b;
  },
  cancel: (id) => {
    const all = DB.get('btms_bookings') || [];
    const idx = all.findIndex(b => b.id === id);
    if (idx !== -1) { all[idx].status = 'Cancelled'; DB.set('btms_bookings', all); return true; }
    return false;
  },
};

// ─── NOTIFICATIONS ────────────────────────────
const Notif = {
  container: null,
  init() {
    this.container = document.getElementById('notif-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'notif-container';
      this.container.className = 'notification-container';
      document.body.appendChild(this.container);
    }
  },
  show(type, title, message, duration = 4000) {
    if (!this.container) this.init();
    const icons = { success: 'fa-circle-check', warning: 'fa-triangle-exclamation', error: 'fa-circle-xmark', info: 'fa-circle-info' };
    const el = document.createElement('div');
    el.className = `notification ${type}`;
    el.innerHTML = `
      <i class="fas ${icons[type] || icons.info} notif-icon"></i>
      <div class="notif-content">
        <div class="notif-title">${title}</div>
        <div class="notif-message">${message}</div>
      </div>
      <i class="fas fa-xmark notif-close" onclick="Notif.dismiss(this.parentElement)"></i>
    `;
    this.container.appendChild(el);
    if (duration) setTimeout(() => this.dismiss(el), duration);
  },
  dismiss(el) {
    if (!el || el.classList.contains('removing')) return;
    el.classList.add('removing');
    setTimeout(() => el.remove(), 300);
  },
};

// ─── LOADER ───────────────────────────────────
const Loader = {
  show() {
    let el = document.getElementById('loader-overlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'loader-overlay';
      el.className = 'loader-overlay';
      el.innerHTML = '<div class="loader"></div>';
      document.body.appendChild(el);
    }
    el.style.display = 'flex';
  },
  hide() {
    const el = document.getElementById('loader-overlay');
    if (el) el.style.display = 'none';
  },
};

// ─── THEME ────────────────────────────────────
const Theme = {
  init() {
    const saved = DB.get('btms_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    this.updateIcon();
  },
  toggle() {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    DB.set('btms_theme', next);
    this.updateIcon();
  },
  updateIcon() {
    const theme = document.documentElement.getAttribute('data-theme');
    document.querySelectorAll('.theme-icon').forEach(el => {
      el.className = `fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} theme-icon`;
    });
  },
};

// ─── NAVBAR ───────────────────────────────────
function initNavbar() {
  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // Active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === currentPage) a.classList.add('active');
  });

  // Auth-aware nav
  const user = Auth.currentUser();
  const loginBtns = document.querySelectorAll('.nav-login-btn');
  const dashBtns = document.querySelectorAll('.nav-dash-btn');
  const logoutBtns = document.querySelectorAll('.nav-logout-btn');

  if (user) {
    loginBtns.forEach(el => el.style.display = 'none');
    dashBtns.forEach(el => el.style.display = '');
    logoutBtns.forEach(el => el.style.display = '');
  } else {
    dashBtns.forEach(el => el.style.display = 'none');
    logoutBtns.forEach(el => el.style.display = 'none');
  }

  logoutBtns.forEach(el => el.addEventListener('click', Auth.logout));
}

// ─── HOME PAGE ────────────────────────────────
function initHomePage() {
  // Mini schedule in hero
  const miniSchedule = document.getElementById('mini-schedule');
  if (miniSchedule) {
    const upcoming = BUS_DATA.slice(0, 4);
    miniSchedule.innerHTML = upcoming.map(b => `
      <div class="mini-row">
        <span class="dest"><i class="fas fa-location-dot" style="color:var(--accent);margin-right:6px;font-size:12px"></i>${b.to}</span>
        <span class="time">${b.departure}</span>
        <span class="badge badge-${b.status === 'On Time' ? 'success' : b.status === 'Delayed' ? 'warning' : 'danger'}" style="font-size:10px">${b.status}</span>
      </div>
    `).join('');
  }

  // Animate stats counter
  document.querySelectorAll('.count-up').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString() + (el.dataset.suffix || '');
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}

// ─── SCHEDULE PAGE ────────────────────────────
function initSchedulePage() {
  let currentData = [...BUS_DATA];
  let activeFilter = 'all';

  function renderTable(data) {
    const tbody = document.getElementById('schedule-tbody');
    if (!tbody) return;
    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><i class="fas fa-bus-simple"></i><h3>No buses found</h3><p>Try a different search or filter</p></div></td></tr>`;
      return;
    }
    tbody.innerHTML = data.map(b => `
      <tr class="slide-up">
        <td>
          <div class="route-name">${b.route}</div>
          <div class="route-sub">${b.type}</div>
        </td>
        <td>${b.departure}</td>
        <td>${b.arrival}</td>
        <td><span style="font-weight:700;color:var(--accent2)">${b.platform}</span></td>
        <td>
          <span class="badge badge-${b.status === 'On Time' ? 'success' : b.status === 'Delayed' ? 'warning' : 'danger'}">
            <i class="fas fa-${b.status === 'On Time' ? 'circle-check' : b.status === 'Delayed' ? 'clock' : 'circle-xmark'}"></i>
            ${b.status}${b.delay ? ' (+' + b.delay + ')' : ''}
          </span>
        </td>
        <td>${b.available > 0 ? `<span style="color:var(--accent3)">${b.available}</span>` : '<span style="color:var(--danger)">Full</span>'}</td>
        <td><strong>₹${b.price}</strong></td>
        <td>
          ${b.status !== 'Cancelled' && b.available > 0
            ? `<a href="booking.html?id=${b.id}" class="btn btn-primary btn-sm">Book</a>`
            : `<button class="btn btn-secondary btn-sm" disabled style="opacity:0.5;cursor:not-allowed">Unavailable</button>`}
        </td>
      </tr>
    `).join('');
  }

  // Search
  const searchInput = document.getElementById('schedule-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      const filtered = BUS_DATA.filter(b =>
        b.to.toLowerCase().includes(q) || b.from.toLowerCase().includes(q) ||
        b.route.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)
      );
      renderTable(filtered);
    });
    const searchBtn = document.getElementById('schedule-search-btn');
    if (searchBtn) searchBtn.addEventListener('click', () => searchInput.dispatchEvent(new Event('input')));
  }

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const f = tab.dataset.filter;
      const filtered = f === 'all' ? BUS_DATA : BUS_DATA.filter(b => b.status.toLowerCase().replace(' ', '-') === f || b.type.toLowerCase().includes(f));
      renderTable(filtered);
    });
  });

  renderTable(BUS_DATA);

  // Show delay notifications
  const delayed = BUS_DATA.filter(b => b.status === 'Delayed');
  if (delayed.length) {
    setTimeout(() => {
      delayed.forEach(b => Notif.show('warning', 'Bus Delayed', `${b.route} (${b.id}) is delayed by ${b.delay}.`, 6000));
    }, 800);
  }
  const cancelled = BUS_DATA.filter(b => b.status === 'Cancelled');
  if (cancelled.length) {
    setTimeout(() => {
      Notif.show('error', 'Bus Cancelled', `${cancelled[0].route} has been cancelled today.`, 7000);
    }, 1500);
  }
}

// ─── BOOKING PAGE ─────────────────────────────
let selectedSeats = [];
let selectedBus = null;

function initBookingPage() {
  // Parse bus id from URL
  const params = new URLSearchParams(window.location.search);
  const busId = params.get('id');

  // Populate bus dropdown
  const busSelect = document.getElementById('booking-bus');
  if (busSelect) {
    busSelect.innerHTML = '<option value="">-- Select a Bus --</option>' +
      BUS_DATA.filter(b => b.status !== 'Cancelled' && b.available > 0)
        .map(b => `<option value="${b.id}" ${b.id === busId ? 'selected' : ''}>${b.id} | ${b.route} | ${b.departure} | ₹${b.price}</option>`).join('');
    busSelect.addEventListener('change', () => onBusSelect(busSelect.value));
    if (busId) onBusSelect(busId);
  }

  // Book button
  const bookBtn = document.getElementById('confirm-book-btn');
  if (bookBtn) bookBtn.addEventListener('click', confirmBooking);
}

function onBusSelect(id) {
  selectedBus = BUS_DATA.find(b => b.id === id);
  selectedSeats = [];
  if (!selectedBus) return;

  document.getElementById('booking-details').classList.remove('hidden');
  renderSeatMap();
  updateSummary();
}

function renderSeatMap() {
  const grid = document.getElementById('seat-grid');
  if (!grid || !selectedBus) return;

  // Simulate some taken seats
  const taken = [];
  for (let i = 1; i <= selectedBus.seats; i++) {
    if (Math.random() > (selectedBus.available / selectedBus.seats)) taken.push(i);
  }

  let html = '';
  for (let i = 1; i <= selectedBus.seats; i++) {
    if (i % 4 === 3) html += '<div class="seat-aisle"></div>';
    const isTaken = taken.includes(i);
    html += `<div class="seat ${isTaken ? 'seat-taken' : ''}" 
      data-seat="${i}" onclick="${isTaken ? '' : 'toggleSeat(' + i + ')'}">
      ${isTaken ? '<i class="fas fa-xmark" style="font-size:10px"></i>' : i}
    </div>`;
  }
  grid.innerHTML = html;
}

function toggleSeat(num) {
  const idx = selectedSeats.indexOf(num);
  if (idx > -1) {
    selectedSeats.splice(idx, 1);
  } else {
    if (selectedSeats.length >= 5) { Notif.show('warning', 'Limit Reached', 'You can select up to 5 seats per booking.'); return; }
    selectedSeats.push(num);
  }
  document.querySelectorAll('.seat').forEach(el => {
    const n = parseInt(el.dataset.seat);
    if (selectedSeats.includes(n)) el.classList.add('seat-selected');
    else el.classList.remove('seat-selected');
  });
  updateSummary();
}

function updateSummary() {
  if (!selectedBus) return;
  const q = selectedSeats.length;
  const total = q * selectedBus.price;
  const gst = Math.round(total * 0.05);

  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('sum-route', selectedBus.route);
  set('sum-bus', `${selectedBus.id} (${selectedBus.type})`);
  set('sum-depart', `${selectedBus.departure} → ${selectedBus.arrival}`);
  set('sum-platform', selectedBus.platform);
  set('sum-seats', q > 0 ? selectedSeats.join(', ') : '--');
  set('sum-price', q > 0 ? `₹${selectedBus.price} × ${q}` : '--');
  set('sum-gst', q > 0 ? `₹${gst}` : '--');
  set('sum-total', q > 0 ? `₹${total + gst}` : '₹0');
  set('sum-status', selectedBus.status);
}

function confirmBooking() {
  if (!Auth.isLoggedIn()) { window.location.href = 'login.html'; return; }
  if (!selectedBus) { Notif.show('error', 'No Bus Selected', 'Please select a bus first.'); return; }
  if (!selectedSeats.length) { Notif.show('warning', 'No Seats', 'Please select at least one seat.'); return; }

  const passengerName = document.getElementById('passenger-name')?.value?.trim();
  const passengerPhone = document.getElementById('passenger-phone')?.value?.trim();
  if (!passengerName || !passengerPhone) { Notif.show('error', 'Missing Info', 'Please fill passenger details.'); return; }

  Loader.show();
  setTimeout(() => {
    const booking = Bookings.add({
      busId: selectedBus.id, route: selectedBus.route, type: selectedBus.type,
      departure: selectedBus.departure, arrival: selectedBus.arrival,
      platform: selectedBus.platform, seats: [...selectedSeats],
      price: selectedBus.price, total: selectedSeats.length * selectedBus.price * 1.05,
      passengerName, passengerPhone, status: 'Confirmed',
    });
    Loader.hide();
    Notif.show('success', 'Booking Confirmed!', `Ticket ${booking.id} booked for ${selectedBus.route}.`, 6000);
    selectedSeats = [];
    renderSeatMap();
    updateSummary();
    document.getElementById('passenger-name').value = '';
    document.getElementById('passenger-phone').value = '';
  }, 1500);
}

// ─── DASHBOARD ────────────────────────────────
function initDashboard() {
  if (!Auth.isLoggedIn()) { window.location.href = 'login.html'; return; }

  const user = Auth.currentUser();
  const bookings = Bookings.getAll();

  // Profile
  document.querySelectorAll('.dash-user-name').forEach(el => el.textContent = user.name);
  document.querySelectorAll('.dash-user-email').forEach(el => el.textContent = user.email);
  document.querySelectorAll('.dash-avatar').forEach(el => el.textContent = user.name.charAt(0).toUpperCase());

  // Stats
  const confirmed = bookings.filter(b => b.status === 'Confirmed').length;
  const cancelled = bookings.filter(b => b.status === 'Cancelled').length;
  const totalSpent = bookings.filter(b => b.status === 'Confirmed').reduce((s, b) => s + (b.total || 0), 0);
  const el = (id) => document.getElementById(id);
  if (el('stat-total')) el('stat-total').textContent = bookings.length;
  if (el('stat-confirmed')) el('stat-confirmed').textContent = confirmed;
  if (el('stat-cancelled')) el('stat-cancelled').textContent = cancelled;
  if (el('stat-spent')) el('stat-spent').textContent = '₹' + Math.round(totalSpent).toLocaleString();

  // Bookings list
  renderBookingsList(bookings);

  // Quick search
  const qs = document.getElementById('quick-search');
  if (qs) {
    qs.addEventListener('input', () => {
      const q = qs.value.toLowerCase();
      const filtered = bookings.filter(b =>
        b.route.toLowerCase().includes(q) || b.id.toLowerCase().includes(q) || b.passengerName?.toLowerCase().includes(q)
      );
      renderBookingsList(filtered);
    });
  }

  // Greet
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const greetEl = document.getElementById('dash-greet');
  if (greetEl) greetEl.textContent = `${greet}, ${user.name.split(' ')[0]}! 👋`;

  // Sidebar nav tabs
  document.querySelectorAll('[data-dash-tab]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = el.dataset.dashTab;
      document.querySelectorAll('[data-dash-tab]').forEach(t => t.classList.remove('active'));
      el.classList.add('active');
      document.querySelectorAll('.dash-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tab}`));
    });
  });

  // Delayed bus alerts
  setTimeout(() => {
    BUS_DATA.filter(b => b.status === 'Delayed').forEach(b => {
      Notif.show('warning', 'Delay Alert', `Bus ${b.id} (${b.route}) delayed by ${b.delay}.`, 8000);
    });
  }, 1200);
}

function renderBookingsList(bookings) {
  const container = document.getElementById('bookings-list');
  if (!container) return;
  if (!bookings.length) {
    container.innerHTML = `<div class="empty-state"><i class="fas fa-ticket"></i><h3>No bookings yet</h3><p>Book your first ticket to get started</p><a href="booking.html" class="btn btn-primary" style="margin-top:16px">Book Now</a></div>`;
    return;
  }
  container.innerHTML = bookings.reverse().map(b => `
    <div class="booking-card fade-in" id="bcard-${b.id}">
      <div style="background:rgba(245,158,11,0.1);border-radius:10px;padding:12px 14px;flex-shrink:0;text-align:center">
        <i class="fas fa-bus" style="color:var(--accent);font-size:22px"></i>
        <div style="font-size:10px;color:var(--text3);margin-top:4px">${b.type || 'Bus'}</div>
      </div>
      <div class="booking-route">
        <div class="route">${b.route} <i class="fas fa-arrow-right" style="font-size:11px;color:var(--text3)"></i></div>
        <div class="details">
          <span><i class="fas fa-clock" style="margin-right:4px"></i>${b.departure} → ${b.arrival}</span> &nbsp;|&nbsp;
          <span><i class="fas fa-location-dot" style="margin-right:4px"></i>${b.platform}</span> &nbsp;|&nbsp;
          <span>Seats: ${b.seats?.join(', ')}</span>
        </div>
        <div class="details" style="margin-top:4px">
          Passenger: <strong>${b.passengerName || 'N/A'}</strong> &nbsp;|&nbsp;
          Total: <strong style="color:var(--accent)">₹${Math.round(b.total || 0)}</strong>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0">
        <span class="badge badge-${b.status === 'Confirmed' ? 'success' : 'danger'}">${b.status}</span>
        <div class="ticket-num">${b.id}</div>
        ${b.status === 'Confirmed' ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking('${b.id}')">Cancel</button>` : ''}
      </div>
    </div>
  `).join('');
}

function cancelBooking(id) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  Loader.show();
  setTimeout(() => {
    Bookings.cancel(id);
    Loader.hide();
    Notif.show('info', 'Booking Cancelled', `Ticket ${id} has been cancelled.`);
    initDashboard();
  }, 800);
}

// ─── LOGIN PAGE ──────────────────────────────
function initLoginPage() {
  if (Auth.isLoggedIn()) { window.location.href = 'dashboard.html'; return; }
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    if (!email || !password) { Notif.show('error', 'Missing Fields', 'Please fill all fields.'); return; }
    Loader.show();
    setTimeout(() => {
      const result = Auth.login(email, password);
      Loader.hide();
      if (result.ok) {
        Notif.show('success', 'Welcome Back!', `Logged in as ${result.user.name}`);
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
      } else {
        Notif.show('error', 'Login Failed', result.msg);
      }
    }, 1000);
  });

  // Toggle password
  document.querySelectorAll('.pw-toggle').forEach(el => {
    el.addEventListener('click', () => {
      const input = el.previousElementSibling;
      if (input.type === 'password') { input.type = 'text'; el.className = 'fas fa-eye-slash pw-toggle'; }
      else { input.type = 'password'; el.className = 'fas fa-eye pw-toggle'; }
    });
  });
}

// ─── SIGNUP PAGE ─────────────────────────────
function initSignupPage() {
  if (Auth.isLoggedIn()) { window.location.href = 'dashboard.html'; return; }
  const form = document.getElementById('signup-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;
    if (!name || !email || !password) { Notif.show('error', 'Missing Fields', 'Please fill all fields.'); return; }
    if (password.length < 6) { Notif.show('error', 'Weak Password', 'Password must be at least 6 characters.'); return; }
    if (password !== confirm) { Notif.show('error', 'Password Mismatch', "Passwords don't match."); return; }
    Loader.show();
    setTimeout(() => {
      const result = Auth.signup(name, email, password);
      Loader.hide();
      if (result.ok) {
        Notif.show('success', 'Account Created!', `Welcome, ${name}!`);
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
      } else {
        Notif.show('error', 'Signup Failed', result.msg);
      }
    }, 1000);
  });

  document.querySelectorAll('.pw-toggle').forEach(el => {
    el.addEventListener('click', () => {
      const input = el.previousElementSibling;
      if (input.type === 'password') { input.type = 'text'; el.className = 'fas fa-eye-slash pw-toggle'; }
      else { input.type = 'password'; el.className = 'fas fa-eye pw-toggle'; }
    });
  });
}

// ─── CONTACT PAGE ─────────────────────────────
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    Loader.show();
    setTimeout(() => {
      Loader.hide();
      Notif.show('success', 'Message Sent!', 'We will get back to you within 24 hours.');
      form.reset();
    }, 1200);
  });
}

// ─── INIT ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Notif.init();
  initNavbar();

  document.querySelectorAll('.theme-toggle').forEach(el => {
    el.addEventListener('click', Theme.toggle.bind(Theme));
  });

  const page = document.body.dataset.page;
  if (page === 'home') initHomePage();
  if (page === 'schedule') initSchedulePage();
  if (page === 'booking') initBookingPage();
  if (page === 'dashboard') initDashboard();
  if (page === 'login') initLoginPage();
  if (page === 'signup') initSignupPage();
  if (page === 'contact') initContactPage();
});
