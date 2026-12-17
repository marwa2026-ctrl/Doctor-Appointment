/* ===== MEDICARE — Appointment booking (strict conflict prevention) ===== */
const APPT_KEY = 'medicare_appointments';

const booking = {
  step: 1,
  departmentId: null,
  doctorId: null,
  date: null,
  time: null,
  patient: { name: '', email: '', phone: '', age: '', gender: '', reason: '', notes: '' },
  confirmed: null
};

let calYear, calMonth;

function getAppointments() {
  try { return JSON.parse(localStorage.getItem(APPT_KEY)) || []; }
  catch (e) { return []; }
}
function saveAppointments(list) {
  localStorage.setItem(APPT_KEY, JSON.stringify(list));
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'appointment') return;
  refreshIcons();

  if (!Auth.isLoggedIn()) {
    renderGate();
    const stepper = document.getElementById('stepper');
    const summary = document.getElementById('apptSummary');
    if (stepper) stepper.style.display = 'none';
    if (summary) summary.style.display = 'none';
    return;
  }

  prefillPatient();

  const params = new URLSearchParams(location.search);
  const docParam = params.get('doctor');
  const deptParam = params.get('dept');

  if (docParam) {
    const d = Doctors.getDoctorById(docParam);
    if (d) {
      booking.departmentId = d.departmentId;
      booking.doctorId = d.id;
      booking.step = 3;
    }
  } else if (deptParam) {
    if (Doctors.getDepartmentById(deptParam)) {
      booking.departmentId = deptParam;
      booking.step = 2;
    }
  }

  renderStepper();
  renderStep();
});

function prefillPatient() {
  const user = Auth.getCurrentUser();
  if (!user) return;
  booking.patient.name = user.name || '';
  booking.patient.email = user.email || '';
  booking.patient.phone = user.phone || '';
}

function renderGate() {
  const panel = document.getElementById('apptPanel');
  if (!panel) return;
  const here = encodeURIComponent(location.pathname.split('/').pop() + location.search);
  panel.innerHTML = `
    <div class="gate-card">
      <div class="gate-icon"><i data-lucide="lock"></i></div>
      <h2>Sign in to Book</h2>
      <p style="color:var(--muted);max-width:42ch;margin:8px auto 20px">For your security, you need to be signed in before booking an appointment.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <a href="login.html?next=${here}" class="btn btn-primary"><i data-lucide="log-in"></i> Sign In</a>
        <a href="signup.html?next=${here}" class="btn btn-ghost">Create Account</a>
      </div>
      <p style="font-size:.8rem;color:var(--muted);margin-top:18px">Demo account: <strong>demo@medicare.com</strong> / <strong>demo1234</strong></p>
    </div>`;
  refreshIcons();
}

/* ---------- Stepper ---------- */
function renderStepper() {
  const el = document.getElementById('stepper');
  if (!el) return;
  const steps = ['Department', 'Doctor', 'Date & Time', 'Patient Details', 'Confirmation'];
  el.innerHTML = steps.map((s, i) => {
    const n = i + 1;
    const cls = n < booking.step ? 'done' : n === booking.step ? 'active' : '';
    return `<span class="step ${cls}"><span class="step-num">${n < booking.step ? '✓' : n}</span>${s}</span>`;
  }).join('');
}

/* ---------- Step renderers ---------- */
function stepDepartment() {
  return `
  <h2>Select a Department</h2>
  <p class="panel-sub">Which specialty does your visit relate to?</p>
  <div class="opt-grid">
    ${Doctors.DEPARTMENTS.map(d => {
      const count = Doctors.DOCTORS.filter(x => x.departmentId === d.id).length;
      return `<button class="opt-card ${booking.departmentId === d.id ? 'selected' : ''}" data-dept="${d.id}">
        <span class="opt-icon"><i data-lucide="${d.icon}"></i></span>
        <strong>${escapeHtml(d.name)}</strong>
        <small>${escapeHtml(d.desc)}<br>${count} doctor${count > 1 ? 's' : ''} available</small>
      </button>`;
    }).join('')}
  </div>`;
}

function stepDoctor() {
  const dept = Doctors.getDepartmentById(booking.departmentId);
  const docs = Doctors.DOCTORS.filter(d => d.departmentId === booking.departmentId);
  if (!docs.length) {
    return `<h2>No doctors available</h2>
      <p class="panel-sub">Please choose another department.</p>
      <button class="btn btn-ghost" data-back>← Back</button>`;
  }
  return `
  <h2>Select a Doctor</h2>
  <p class="panel-sub">${escapeHtml(dept ? dept.name : '')} specialists</p>
  <div style="display:flex;flex-direction:column;gap:10px">
    ${docs.map(d => {
      const rating = Reviews.getDoctorRating(d.id);
      return `<button class="doc-opt ${booking.doctorId === d.id ? 'selected' : ''}" data-doc="${d.id}">
        <img src="${d.photo}" alt="${escapeHtml(d.name)}">
        <div>
          <strong>${escapeHtml(d.name)}</strong>
          <small>${escapeHtml(d.title)} · ${d.experience} yrs</small>
        </div>
        <div class="opt-right">
          <span style="display:inline-flex;align-items:center;gap:4px"><i data-lucide="star" style="width:14px;height:14px;color:var(--warning);fill:var(--warning)"></i>${rating.average.toFixed(1)}</span><br>
          <strong style="color:var(--primary)">$${d.fee}</strong>
        </div>
      </button>`;
    }).join('')}
  </div>
  <div style="margin-top:18px"><button class="btn btn-ghost btn-sm" data-back>← Back to Department</button></div>`;
}

function stepDateTime() {
  if (!booking.doctorId) {
    return `<h2>Select a doctor first</h2><button class="btn btn-ghost" data-back>← Back</button>`;
  }
  const doc = Doctors.getDoctorById(booking.doctorId);
  const dept = Doctors.getDepartmentById(booking.departmentId);
  return `
  <h2>Choose Date & Time</h2>
  <p class="panel-sub">Booking with <strong>${escapeHtml(doc.name)}</strong> · ${escapeHtml(dept ? dept.name : '')}</p>
  <div class="dt-grid">
    <div class="calendar" id="calendar"></div>
    <div>
      <h3 class="slot-title">Available Time Slots</h3>
      <div class="slot-grid" id="slotGrid"></div>
      <p class="slot-note" id="slotNote"></p>
    </div>
  </div>
  <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
    <button class="btn btn-ghost btn-sm" data-back>← Back to Doctor</button>
    <button class="btn btn-primary btn-sm" id="toDetails">Continue to Patient Details →</button>
  </div>`;
}

function stepDetails() {
  const p = booking.patient;
  return `
  <h2>Patient Details</h2>
  <p class="panel-sub">Tell us a little about yourself so we can prepare for your visit.</p>
  <form id="patientForm" novalidate>
    <div class="pf-grid">
      <div class="field"><label for="pfName">Full Name *</label><input id="pfName" value="${escapeHtml(p.name)}"><small class="err" data-err="pfName"></small></div>
      <div class="field"><label for="pfEmail">Email *</label><input type="email" id="pfEmail" value="${escapeHtml(p.email)}"><small class="err" data-err="pfEmail"></small></div>
      <div class="field"><label for="pfPhone">Phone *</label><input id="pfPhone" value="${escapeHtml(p.phone)}"><small class="err" data-err="pfPhone"></small></div>
      <div class="field"><label for="pfAge">Age *</label><input type="number" id="pfAge" min="0" max="120" value="${escapeHtml(p.age)}"><small class="err" data-err="pfAge"></small></div>
      <div class="field"><label for="pfGender">Gender *</label>
        <select id="pfGender">
          <option value="">Select…</option>
          ${['Female','Male','Other','Prefer not to say'].map(g => `<option ${p.gender === g ? 'selected' : ''}>${g}</option>`).join('')}
        </select>
        <small class="err" data-err="pfGender"></small>
      </div>
      <div class="field"><label for="pfReason">Reason for Visit *</label><input id="pfReason" value="${escapeHtml(p.reason)}"><small class="err" data-err="pfReason"></small></div>
    </div>
    <div class="field"><label for="pfNotes">Additional Notes</label><textarea id="pfNotes" rows="3">${escapeHtml(p.notes)}</textarea></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">
      <button type="button" class="btn btn-ghost btn-sm" data-back>← Back</button>
      <button type="submit" class="btn btn-primary">Review Appointment →</button>
    </div>
  </form>`;
}

function stepConfirm() {
  const doc = Doctors.getDoctorById(booking.doctorId);
  const dept = Doctors.getDepartmentById(booking.departmentId);
  const p = booking.patient;
  return `
  <h2>Confirm Your Appointment</h2>
  <p class="panel-sub">Please review your details before confirming.</p>
  <div class="success-details" style="max-width:none">
    <div class="sum-row"><span>Patient</span><strong>${escapeHtml(p.name)}</strong></div>
    <div class="sum-row"><span>Department</span><strong>${escapeHtml(dept ? dept.name : '')}</strong></div>
    <div class="sum-row"><span>Doctor</span><strong>${escapeHtml(doc.name)}</strong></div>
    <div class="sum-row"><span>Date</span><strong>${formatDateLong(booking.date)}</strong></div>
    <div class="sum-row"><span>Time</span><strong>${escapeHtml(booking.time)}</strong></div>
    <div class="sum-row"><span>Reason</span><strong>${escapeHtml(p.reason)}</strong></div>
    <div class="sum-row"><span>Consultation Fee</span><strong>$${doc.fee}</strong></div>
  </div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
    <button class="btn btn-ghost btn-sm" data-back>← Edit Details</button>
    <button class="btn btn-primary" id="confirmBtn"><i data-lucide="check-circle"></i> Confirm Appointment</button>
  </div>`;
}

/* ---------- Master step renderer ---------- */
function renderStep() {
  const panel = document.getElementById('apptPanel');
  if (!panel) return;

  if (booking.step === 1) panel.innerHTML = stepDepartment();
  else if (booking.step === 2) panel.innerHTML = stepDoctor();
  else if (booking.step === 3) panel.innerHTML = stepDateTime();
  else if (booking.step === 4) panel.innerHTML = stepDetails();
  else if (booking.step === 5) panel.innerHTML = stepConfirm();

  refreshIcons();

  panel.querySelectorAll('[data-back]').forEach(b => {
    b.addEventListener('click', () => {
      booking.step = Math.max(1, booking.step - 1);
      renderStepper();
      renderStep();
    });
  });

  if (booking.step === 1) {
    panel.querySelectorAll('[data-dept]').forEach(b => {
      b.addEventListener('click', () => {
        if (booking.departmentId !== b.dataset.dept) {
          booking.doctorId = null;
          booking.time = null;
        }
        booking.departmentId = b.dataset.dept;
        booking.step = 2;
        renderStepper();
        renderStep();
      });
    });
  }

  if (booking.step === 2) {
    panel.querySelectorAll('[data-doc]').forEach(b => {
      b.addEventListener('click', () => {
        if (booking.doctorId !== b.dataset.doc) booking.time = null;
        booking.doctorId = b.dataset.doc;
        booking.step = 3;
        renderStepper();
        renderStep();
      });
    });
  }

  if (booking.step === 3) {
    if (calYear === undefined) {
      const now = new Date();
      calYear = now.getFullYear();
      calMonth = now.getMonth();
    }
    renderCalendar();
    renderSlots();
    document.getElementById('toDetails')?.addEventListener('click', () => {
      if (!booking.date || !booking.time) return;
      booking.step = 4;
      renderStepper();
      renderStep();
    });
  }

  if (booking.step === 4) {
    const form = document.getElementById('patientForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const validators = {
        pfName: v => v.trim().length >= 2,
        pfEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
        pfPhone: v => v.replace(/[^0-9]/g, '').length >= 7,
        pfAge: v => v !== '' && Number(v) >= 0 && Number(v) <= 120,
        pfGender: v => v !== '',
        pfReason: v => v.trim().length >= 3
      };
      let ok = true;
      Object.keys(validators).forEach(id => {
        const input = document.getElementById(id);
        const err = form.querySelector(`[data-err="${id}"]`);
        const wrap = input.closest('.field');
        if (!validators[id](input.value)) {
          ok = false;
          wrap.classList.add('invalid');
          err.textContent = 'Please fill this field correctly.';
        } else {
          wrap.classList.remove('invalid');
          err.textContent = '';
        }
      });
      if (!ok) { toast('Please complete all required patient details.', 'error'); return; }

      booking.patient = {
        name: document.getElementById('pfName').value.trim(),
        email: document.getElementById('pfEmail').value.trim(),
        phone: document.getElementById('pfPhone').value.trim(),
        age: document.getElementById('pfAge').value,
        gender: document.getElementById('pfGender').value,
        reason: document.getElementById('pfReason').value.trim(),
        notes: document.getElementById('pfNotes').value.trim()
      };
      booking.step = 5;
      renderStepper();
      renderStep();
    });
  }

  if (booking.step === 5) {
    document.getElementById('confirmBtn')?.addEventListener('click', confirmBooking);
  }

  renderSummary();
}

/* ---------- Calendar ---------- */
function renderCalendar() {
  const cal = document.getElementById('calendar');
  if (!cal) return;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const first = new Date(calYear, calMonth, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);

  let html = `<div class="cal-head"><strong>${monthNames[calMonth]} ${calYear}</strong>
    <div class="cal-nav">
      <button type="button" id="calPrev" aria-label="Previous month"><i data-lucide="chevron-left"></i></button>
      <button type="button" id="calNext" aria-label="Next month"><i data-lucide="chevron-right"></i></button>
    </div></div><div class="cal-grid">`;

  ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d => html += `<span class="cal-dow">${d}</span>`);
  for (let i = 0; i < startDow; i++) html += `<span class="cal-day empty"></span>`;

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(calYear, calMonth, d);
    const iso = toISO(date);
    const isPast = date < today;
    const isToday = date.getTime() === today.getTime();
    const selected = booking.date === iso;
    html += `<button type="button" class="cal-day ${isToday ? 'today' : ''} ${selected ? 'selected' : ''}" data-date="${iso}" ${isPast ? 'disabled' : ''}>${d}</button>`;
  }
  html += `</div>`;
  cal.innerHTML = html;
  refreshIcons();

  cal.querySelector('#calPrev').addEventListener('click', () => {
    calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; }
    renderCalendar();
  });
  cal.querySelector('#calNext').addEventListener('click', () => {
    calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; }
    renderCalendar();
  });

  cal.querySelectorAll('.cal-day[data-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      booking.date = btn.dataset.date;
      booking.time = null;
      renderCalendar();
      renderSlots();
      updateContinueBtn();
      renderSummary();
    });
  });
}

function updateContinueBtn() {
  const b = document.getElementById('toDetails');
  if (b) b.disabled = !(booking.date && booking.time);
}

/* ---------- Time slots ---------- */
function renderSlots() {
  const grid = document.getElementById('slotGrid');
  const note = document.getElementById('slotNote');
  if (!grid) return;

  if (!booking.date) {
    grid.innerHTML = '';
    if (note) note.textContent = 'Please select a date to see available time slots.';
    updateContinueBtn();
    return;
  }

  const doc = Doctors.getDoctorById(booking.doctorId);
  const times = (doc && doc.times && doc.times.length) ? doc.times : Doctors.SLOT_TIMES;
  const appointments = getAppointments();
  const user = Auth.getCurrentUser();

  grid.innerHTML = times.map(t => {
    const doctorBusy = appointments.some(a =>
      a.status === 'confirmed' && a.doctorId === doc.id && a.date === booking.date && a.time === t
    );
    const patientBusy = appointments.some(a =>
      a.status === 'confirmed' && a.patientId === user.id && a.date === booking.date && a.time === t
    );
    const disabled = doctorBusy || patientBusy;
    const title = doctorBusy ? 'Already booked with this doctor'
      : patientBusy ? 'You already have an appointment at this time' : '';
    return `<button type="button" class="slot ${booking.time === t ? 'selected' : ''}" data-time="${t}" ${disabled ? 'disabled' : ''} title="${escapeHtml(title)}">${t}</button>`;
  }).join('');

  if (note) note.textContent = 'Slots already booked by the doctor or by you at the same time are disabled.';

  grid.querySelectorAll('.slot').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      booking.time = btn.dataset.time;
      renderSlots();
      updateContinueBtn();
      renderSummary();
    });
  });

  updateContinueBtn();
}

/* ---------- Final validation ---------- */
function validateAppointment() {
  if (!booking.departmentId) return { ok: false, error: 'Please select a department.', goto: 1 };
  if (!booking.doctorId) return { ok: false, error: 'Please select a doctor.', goto: 2 };

  const doc = Doctors.getDoctorById(booking.doctorId);
  if (!doc || doc.departmentId !== booking.departmentId) {
    return { ok: false, error: 'Please select a doctor from the chosen department.', goto: 2 };
  }
  if (!booking.date) return { ok: false, error: 'Please select an appointment date.', goto: 3 };
  if (!booking.time) return { ok: false, error: 'Please select an appointment time.', goto: 3 };

  const user = Auth.getCurrentUser();
  if (!user) return { ok: false, error: 'You must be signed in to book an appointment.' };

  const list = getAppointments();

  const doctorConflict = list.some(a =>
    a.status === 'confirmed' && a.doctorId === doc.id && a.date === booking.date && a.time === booking.time
  );
  if (doctorConflict) {
    return { ok: false, error: 'This doctor is already booked at the selected time. Please choose another slot.', goto: 3 };
  }

  const patientConflict = list.some(a =>
    a.status === 'confirmed' && a.patientId === user.id && a.date === booking.date && a.time === booking.time
  );
  if (patientConflict) {
    return { ok: false, error: 'You already have an appointment scheduled at this time. Please choose another time.', goto: 3 };
  }

  const p = booking.patient;
  if (!p.name || !p.email || !p.phone || !p.age || !p.gender || !p.reason) {
    return { ok: false, error: 'Please complete all required patient details.', goto: 4 };
  }

  return { ok: true };
}

/* ---------- Confirm booking ---------- */
async function confirmBooking() {
  const btn = document.getElementById('confirmBtn');
  if (!btn || btn.disabled) return;
  btn.disabled = true;
  btn.textContent = 'Processing…';

  await new Promise(r => setTimeout(r, 600));

  const result = validateAppointment();
  if (!result.ok) {
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="check-circle"></i> Confirm Appointment';
    refreshIcons();
    toast(result.error, 'error');

    const panel = document.getElementById('apptPanel');
    panel?.classList.add('shake');
    setTimeout(() => panel?.classList.remove('shake'), 450);

    if (result.goto && result.goto !== booking.step) {
      booking.step = result.goto;
      renderStepper();
      renderStep();
    }
    return;
  }

  const doc = Doctors.getDoctorById(booking.doctorId);
  const dept = Doctors.getDepartmentById(booking.departmentId);
  const user = Auth.getCurrentUser();

  const appt = {
    id: 'APT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
    patientId: user.id,
    patientName: booking.patient.name,
    patientEmail: booking.patient.email,
    patientPhone: booking.patient.phone,
    patientAge: booking.patient.age,
    patientGender: booking.patient.gender,
    doctorId: doc.id,
    doctorName: doc.name,
    departmentId: booking.departmentId,
    departmentName: dept ? dept.name : doc.specialty,
    date: booking.date,
    time: booking.time,
    status: 'confirmed',
    consultationFee: doc.fee,
    reason: booking.patient.reason,
    notes: booking.patient.notes,
    createdAt: new Date().toISOString()
  };

  const list = getAppointments();
  list.push(appt);
  saveAppointments(list);

  booking.confirmed = appt;
  renderSuccess();
  toast('Appointment confirmed successfully!', 'success');
}

/* ---------- Success state ---------- */
function renderSuccess() {
  const a = booking.confirmed;
  const stepper = document.getElementById('stepper');
  if (stepper) stepper.style.display = 'none';
  const panel = document.getElementById('apptPanel');
  panel.innerHTML = `
    <div class="success-card">
      <div class="success-icon"><i data-lucide="check"></i></div>
      <h2>Appointment Confirmed!</h2>
      <p style="color:var(--muted)">Your appointment has been successfully booked.</p>
      <div class="booking-number">${a.id}</div>
      <div class="success-details">
        <div class="sum-row"><span>Patient</span><strong>${escapeHtml(a.patientName)}</strong></div>
        <div class="sum-row"><span>Department</span><strong>${escapeHtml(a.departmentName)}</strong></div>
        <div class="sum-row"><span>Doctor</span><strong>${escapeHtml(a.doctorName)}</strong></div>
        <div class="sum-row"><span>Date</span><strong>${formatDateLong(a.date)}</strong></div>
        <div class="sum-row"><span>Time</span><strong>${escapeHtml(a.time)}</strong></div>
        <div class="sum-row"><span>Consultation Fee</span><strong>$${a.consultationFee}</strong></div>
      </div>
      <div class="success-actions">
        <button class="btn btn-primary" id="printBtn"><i data-lucide="printer"></i> Print Confirmation</button>
        <a href="dashboard.html" class="btn btn-ghost"><i data-lucide="layout-dashboard"></i> My Appointments</a>
        <a href="index.html" class="btn btn-ghost"><i data-lucide="home"></i> Back to Home</a>
      </div>
    </div>`;
  refreshIcons();
  document.getElementById('printBtn')?.addEventListener('click', () => window.print());
  renderSummary();
}

/* ---------- Summary sidebar ---------- */
function renderSummary() {
  const el = document.getElementById('apptSummary');
  if (!el) return;

  if (booking.confirmed) {
    const a = booking.confirmed;
    el.innerHTML = `<h3>Booking Summary</h3>
      <div class="sum-row"><span>Booking No.</span><strong>${a.id}</strong></div>
      <div class="sum-row"><span>Doctor</span><strong>${escapeHtml(a.doctorName)}</strong></div>
      <div class="sum-row"><span>Date</span><strong>${formatDateLong(a.date)}</strong></div>
      <div class="sum-row"><span>Time</span><strong>${escapeHtml(a.time)}</strong></div>
      <div class="fee-row"><span>Pay at clinic</span><strong>$${a.consultationFee}</strong></div>
      <a href="dashboard.html" class="btn btn-primary">View My Appointments</a>`;
    return;
  }

  const doc = booking.doctorId ? Doctors.getDoctorById(booking.doctorId) : null;
  const dept = booking.departmentId ? Doctors.getDepartmentById(booking.departmentId) : null;

  el.innerHTML = `<h3>Appointment Summary</h3>
    ${doc ? `<div class="doc-mini"><img src="${doc.photo}" alt="${escapeHtml(doc.name)}"><div><strong style="font-family:var(--font);color:var(--primary)">${escapeHtml(doc.name)}</strong><br><small style="color:var(--muted)">${escapeHtml(doc.title)}</small></div></div>` : ''}
    <div class="sum-row"><span>Department</span><strong>${dept ? escapeHtml(dept.name) : '—'}</strong></div>
    <div class="sum-row"><span>Doctor</span><strong>${doc ? escapeHtml(doc.name) : '—'}</strong></div>
    <div class="sum-row"><span>Date</span><strong>${booking.date ? formatDateLong(booking.date) : '—'}</strong></div>
    <div class="sum-row"><span>Time</span><strong>${booking.time ? escapeHtml(booking.time) : '—'}</strong></div>
    <div class="fee-row"><span>Consultation Fee</span><strong>${doc ? '$' + doc.fee : '—'}</strong></div>
    <p style="font-size:.78rem;color:var(--muted);margin-top:10px">Payment is made at the hospital reception on the day of your visit.</p>`;
  refreshIcons();
}