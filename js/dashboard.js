/* ===== MEDICARE — Patient dashboard ===== */
const DASH_APPT_KEY = 'medicare_appointments';

function dashGetAppointments() {
  try { return JSON.parse(localStorage.getItem(DASH_APPT_KEY)) || []; }
  catch (e) { return []; }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'dashboard') return;
  refreshIcons();

  const user = Auth.getCurrentUser();
  if (!user) {
    location.href = 'login.html?next=' + encodeURIComponent('dashboard.html');
    return;
  }

  const nameEl = document.getElementById('dashName');
  if (nameEl) nameEl.textContent = user.name.split(' ')[0];

  document.getElementById('dashLogout')?.addEventListener('click', () => {
    Auth.logout();
    toast('Signed out successfully.', 'success');
    setTimeout(() => { location.href = 'index.html'; }, 400);
  });

  renderProfileCard(user);
  renderAppointments(user);
});

function renderProfileCard(user) {
  const el = document.getElementById('profileCard');
  if (!el) return;
  const since = user.createdAt ? formatDate(user.createdAt) : 'Demo Account';

  el.innerHTML = `
    <div class="avatar-lg">${initials(user.name)}</div>
    <h2>${escapeHtml(user.name)}</h2>
    <p class="pc-email">${escapeHtml(user.email)}</p>
    <ul class="pc-list">
      <li><i data-lucide="phone"></i><span>${escapeHtml(user.phone || 'Not provided')}</span></li>
      <li><i data-lucide="calendar"></i><span>Member since ${since}</span></li>
      <li><i data-lucide="shield-check"></i><span>Frontend demo authentication (localStorage)</span></li>
    </ul>
    <a href="appointment.html" class="btn btn-primary btn-block"><i data-lucide="calendar-plus"></i> Book Appointment</a>
    <a href="index.html#doctors" class="btn btn-ghost btn-block" style="margin-top:8px"><i data-lucide="stethoscope"></i> Browse Doctors</a>`;
  refreshIcons();
}

function renderAppointments(user) {
  const all = dashGetAppointments().filter(a => a.patientId === user.id);
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const upcoming = all
    .filter(a => a.status === 'confirmed' && new Date(a.date + 'T00:00:00') >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const history = all
    .filter(a => a.status !== 'confirmed' || new Date(a.date + 'T00:00:00') < today)
    .sort((a, b) => b.date.localeCompare(a.date));

  const upCount = document.getElementById('upcomingCount');
  const hiCount = document.getElementById('historyCount');
  if (upCount) upCount.textContent = upcoming.length;
  if (hiCount) hiCount.textContent = history.length;

  const upEl = document.getElementById('upcomingList');
  const hiEl = document.getElementById('historyList');
  if (!upEl || !hiEl) return;

  upEl.innerHTML = upcoming.length
    ? upcoming.map(a => apptItem(a, true)).join('')
    : emptyBox('calendar-x', 'No upcoming appointments', 'Book a visit with one of our specialists.', 'appointment.html', 'Book Appointment');

  hiEl.innerHTML = history.length
    ? history.map(a => apptItem(a, false)).join('')
    : emptyBox('history', 'No past appointments', 'Your appointment history will appear here.');

  refreshIcons();

  document.querySelectorAll('.cancel-btn').forEach(btn => {
    btn.addEventListener('click', () => cancelAppointment(btn.dataset.id));
  });
}

function apptItem(a, isUpcoming) {
  const doc = Doctors.getDoctorById(a.doctorId);
  return `<div class="appt-item">
    <img src="${doc ? doc.photo : ''}" alt="${escapeHtml(a.doctorName)}">
    <div class="appt-info">
      <h3>${escapeHtml(a.doctorName)}</h3>
      <div class="ai-meta">${escapeHtml(a.departmentName)} · $${a.consultationFee}</div>
      <span class="ai-dept">${escapeHtml(a.departmentName)}</span>
      <div style="font-size:.78rem;color:var(--muted);margin-top:6px">Booking: ${escapeHtml(a.id)}</div>
    </div>
    <div class="appt-date">
      <strong>${formatDate(a.date + 'T00:00:00')}</strong>
      <small>${escapeHtml(a.time)}</small>
      <span class="status ${a.status}">${escapeHtml(a.status)}</span>
    </div>
    <div class="appt-actions">
      ${isUpcoming ? `<button class="btn btn-ghost btn-sm cancel-btn" data-id="${a.id}"><i data-lucide="x"></i> Cancel</button>` : ''}
      <a href="doctor-profile.html?id=${a.doctorId}" class="btn btn-ghost btn-sm">Doctor</a>
    </div>
  </div>`;
}   

function emptyBox(icon, title, text, href, cta) {
  return `<div class="empty-box">
    <div class="eb-icon"><i data-lucide="${icon}"></i></div>
    <h3>${title}</h3>
    <p>${text}</p>
    ${href ? `<a href="${href}" class="btn btn-primary btn-sm">${cta}</a>` : ''}
  </div>`;
}

function cancelAppointment(id) {
  if (!confirm('Cancel this appointment? The slot will be released for other patients.')) return;

  const list = dashGetAppointments();
  const i = list.findIndex(a => a.id === id);
  if (i < 0) return;

  list[i].status = 'cancelled';
  list[i].cancelledAt = new Date().toISOString();
  localStorage.setItem(DASH_APPT_KEY, JSON.stringify(list));

  toast('Appointment cancelled.', 'success');
  renderAppointments(Auth.getCurrentUser());
}