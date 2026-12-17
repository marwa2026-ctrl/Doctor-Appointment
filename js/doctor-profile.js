/* ===== MEDICARE — Doctor profile page ===== */
document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.page !== 'doctor-profile') return;

  const params = new URLSearchParams(location.search);
  const id = params.get('id') || 'doctor1';
  const doc = Doctors.getDoctorById(id);
  const heroEl = document.getElementById('profileHero');
  const bodyEl = document.getElementById('profileBody');
  if (!heroEl || !bodyEl) return;

  if (!doc) {
    heroEl.innerHTML = '';
    heroEl.style.display = 'none';
    bodyEl.style.display = 'block';
    bodyEl.innerHTML = `
      <div class="panel" style="text-align:center;padding:60px 20px">
        <h2>Doctor not found</h2>
        <p>The profile you are looking for does not exist or has been moved.</p>
        <a href="index.html#doctors" class="btn btn-primary" style="margin-top:16px">Back to Doctors</a>
      </div>`;
    refreshIcons();
    return;
  }

  document.title = `${doc.name} — MEDICARE`;
  renderProfile(doc);
  initReviewForm(doc);
});

function starsFor(rating) {
  const full = Math.round(Number(rating) || 0);
  let html = '';
  for (let i = 1; i <= 5; i++) html += `<i data-lucide="star" style="${i <= full ? 'fill:var(--warning);color:var(--warning)' : 'color:rgba(113,133,138,.35)'}"></i>`;
  return html;
}

function renderProfile(doc) {
  const rating = Reviews.getDoctorRating(doc.id);
  const dept = Doctors.getDepartmentById(doc.departmentId);

  const hero = document.getElementById('profileHero');
  hero.innerHTML = `
    <div class="profile-photo">
      <img src="${doc.photo}" alt="${escapeHtml(doc.name)}, ${escapeHtml(doc.specialty)}">
    </div>
    <div class="profile-info">
      <h1>${escapeHtml(doc.name)}</h1>
      <div class="profile-title">${escapeHtml(doc.title)} · ${escapeHtml(doc.specialty)}</div>
      <div class="profile-meta">
        <span class="pm-pill rating"><i data-lucide="star"></i> ${rating.average.toFixed(1)} <small>(${rating.count} reviews)</small></span>
        <span class="pm-pill"><i data-lucide="briefcase"></i> ${doc.experience} years experience</span>
        <span class="pm-pill"><i data-lucide="wallet"></i> $${doc.fee} consultation</span>
        <span class="pm-pill"><i data-lucide="building-2"></i> ${escapeHtml(dept ? dept.name : doc.specialty)}</span>
      </div>
      <div class="profile-actions">
        <a href="appointment.html?doctor=${doc.id}" class="btn btn-primary"><i data-lucide="calendar-check"></i> Book Appointment</a>
        <a href="index.html#doctors" class="btn btn-ghost"><i data-lucide="arrow-left"></i> All Doctors</a>
      </div>
    </div>`;

  const body = document.getElementById('profileBody');
  body.innerHTML = `
    <div class="profile-left">
      <div class="panel">
        <h2>Biography</h2>
        <p>${escapeHtml(doc.bio)}</p>
        <h2 style="margin-top:22px">Education & Qualifications</h2>
        <ul class="info-list">
          ${doc.education.map(e => `<li><i data-lucide="graduation-cap"></i>${escapeHtml(e)}</li>`).join('')}
        </ul>
        <h2 style="margin-top:22px">Certifications</h2>
        <ul class="info-list">
          ${doc.certifications.map(c => `<li><i data-lucide="badge-check"></i>${escapeHtml(c)}</li>`).join('')}
        </ul>
      </div>
      <div class="panel">
        <h2>Areas of Expertise</h2>
        <div class="tag-list">${doc.expertise.map(x => `<span class="tag">${escapeHtml(x)}</span>`).join('')}</div>
        <h2 style="margin-top:22px">Languages Spoken</h2>
        <div class="tag-list">${doc.languages.map(x => `<span class="tag">${escapeHtml(x)}</span>`).join('')}</div>
      </div>
    </div>
    <div class="profile-right">
      <div class="panel">
        <h2>Professional Information</h2>
        <ul class="info-list">
          <li><i data-lucide="building-2"></i><div><strong>Department:</strong> ${escapeHtml(dept ? dept.name : doc.specialty)}</div></li>
          <li><i data-lucide="hospital"></i><div><strong>Hospital:</strong> MEDICARE Medical Center</div></li>
          <li><i data-lucide="wallet"></i><div><strong>Consultation Fee:</strong> $${doc.fee}</div></li>
          <li><i data-lucide="calendar-days"></i><div><strong>Available Days:</strong> ${doc.days.join(', ')}</div></li>
          <li><i data-lucide="clock"></i><div><strong>Appointment Times:</strong> ${doc.times.join(', ')}</div></li>
        </ul>
        <a href="appointment.html?doctor=${doc.id}" class="btn btn-primary btn-block" style="margin-top:16px"><i data-lucide="calendar-check"></i> Book Appointment</a>
      </div>

      <div class="panel" id="reviewsPanel">
        <h2>Patient Feedback</h2>
        <div class="review-summary">
          <div class="review-score">0.0</div>
          <div>
            <div class="stars"></div>
            <small>Based on 0 reviews</small>
          </div>
        </div>
        <div class="reviews-wrap" id="reviewsWrap"></div>

        <form class="review-form" id="reviewForm" novalidate>
          <h3>Share Your Feedback</h3>
          <div class="field">
            <label for="rvName">Patient Name</label>
            <input type="text" id="rvName" placeholder="Your name">
            <small class="err" id="rvNameErr"></small>
          </div>
          <div class="field">
            <label>Your Rating</label>
            <div class="star-select" id="starSelect" role="radiogroup" aria-label="Rating">
              ${[1,2,3,4,5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star"><i data-lucide="star"></i></button>`).join('')}
            </div>
            <small class="err" id="rvRatingErr"></small>
          </div>
          <div class="field">
            <label for="rvMessage">Feedback Message</label>
            <textarea id="rvMessage" rows="3" placeholder="Tell us about your experience…"></textarea>
            <small class="err" id="rvMsgErr"></small>
          </div>
          <button class="btn btn-primary btn-block" type="submit"><i data-lucide="send"></i> Submit Review</button>
        </form>
      </div>
    </div>`;

  refreshIcons();
  renderReviews(doc);
}

function renderReviews(doc) {
  const wrap = document.getElementById('reviewsWrap');
  if (!wrap) return;

  const list = Reviews.getDoctorReviews(doc.id);
  const rating = Reviews.getDoctorRating(doc.id);
  const currentId = Reviews.getCurrentPatientId();

  const scoreEl = document.querySelector('.review-score');
  const starsEl = document.querySelector('.review-summary .stars');
  const countEl = document.querySelector('.review-summary small');
  if (scoreEl) scoreEl.textContent = rating.average.toFixed(1);
  if (starsEl) starsEl.innerHTML = starsFor(rating.average);
  if (countEl) countEl.textContent = `Based on ${rating.count} reviews`;

  const pill = document.querySelector('.pm-pill.rating');
  if (pill) pill.innerHTML = `<i data-lucide="star"></i> ${rating.average.toFixed(1)} <small>(${rating.count} reviews)</small>`;

  if (!list.length) {
    wrap.innerHTML = `<div class="empty-box">
      <div class="eb-icon"><i data-lucide="message-square"></i></div>
      <h3>No reviews yet</h3>
      <p>Be the first to share your experience.</p>
    </div>`;
    refreshIcons();
    return;
  }

  wrap.innerHTML = list.map(r => {
    const own = r.patientId === currentId;
    return `
    <article class="review-card" data-id="${r.id}">
      <div class="review-top">
        <span class="review-avatar">${initials(r.patientName)}</span>
        <div>
          <div class="review-name">${escapeHtml(r.patientName)} ${own ? '<small style="color:var(--teal);font-weight:700">· You</small>' : ''}</div>
          <div class="review-date">${formatDate(r.createdAt)}${r.updatedAt !== r.createdAt ? ' · edited' : ''}</div>
        </div>
        <div class="review-stars">${starsFor(r.rating)}</div>
      </div>
      <div class="review-body"><p class="review-msg">${escapeHtml(r.message)}</p></div>
      ${own ? `<div class="review-actions">
        <button class="edit" type="button"><i data-lucide="pencil"></i> Edit</button>
        <button class="del" type="button"><i data-lucide="trash-2"></i> Delete</button>
      </div>` : ''}
    </article>`;
  }).join('');
  refreshIcons();

  wrap.querySelectorAll('.review-card').forEach(card => {
    const rid = card.dataset.id;
    card.querySelector('.edit')?.addEventListener('click', () => startEdit(card, rid, doc));
    card.querySelector('.del')?.addEventListener('click', () => doDelete(card, rid, doc));
  });
}

function startEdit(card, id, doc) {
  const rev = Reviews.getDoctorReviews(doc.id).find(r => r.id === id);
  if (!rev) return;

  const body = card.querySelector('.review-body');
  const actions = card.querySelector('.review-actions');
  body.classList.add('review-edit');
  body.innerHTML = `
    <div class="star-select" data-edit-stars>
      ${[1,2,3,4,5].map(n => `<button type="button" data-star="${n}" class="${n <= rev.rating ? 'on' : ''}"><i data-lucide="star"></i></button>`).join('')}
    </div>
    <textarea>${escapeHtml(rev.message)}</textarea>
    <div class="review-actions" style="margin-top:8px">
      <button type="button" class="save btn btn-primary btn-sm"><i data-lucide="check"></i> Save</button>
      <button type="button" class="cancel btn btn-ghost btn-sm">Cancel</button>
    </div>`;
  if (actions) actions.style.display = 'none';
  refreshIcons();

  let rating = rev.rating;
  body.querySelectorAll('[data-edit-stars] button').forEach(b => {
    b.addEventListener('click', () => {
      rating = Number(b.dataset.star);
      body.querySelectorAll('[data-edit-stars] button').forEach(x =>
        x.classList.toggle('on', Number(x.dataset.star) <= rating)
      );
    });
  });

  body.querySelector('.save').addEventListener('click', () => {
    const msg = body.querySelector('textarea').value.trim();
    if (msg.length < 5) { toast('Please write at least 5 characters.', 'error'); return; }
    Reviews.updateReview(id, { rating, message: msg });
    toast('Your review has been updated.', 'success');
    renderReviews(doc);
  });
  body.querySelector('.cancel').addEventListener('click', () => renderReviews(doc));
}

function doDelete(card, id, doc) {
  if (!confirm('Delete this review? This cannot be undone.')) return;
  card.style.transition = 'opacity .3s, transform .3s';
  card.style.opacity = '0';
  card.style.transform = 'translateX(20px)';
  setTimeout(() => {
    Reviews.deleteReview(id);
    toast('Review deleted.', 'success');
    renderReviews(doc);
  }, 300);
}

function initReviewForm(doc) {
  const form = document.getElementById('reviewForm');
  if (!form) return;
  const starSelect = document.getElementById('starSelect');
  const nameInput = document.getElementById('rvName');
  const user = Auth.getCurrentUser();
  let rating = 0;

  if (user) nameInput.value = user.name;

  starSelect.querySelectorAll('button').forEach(b => {
    b.addEventListener('click', () => {
      rating = Number(b.dataset.star);
      starSelect.querySelectorAll('button').forEach(x =>
        x.classList.toggle('on', Number(x.dataset.star) <= rating)
      );
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const msg = document.getElementById('rvMessage').value.trim();
    const nameErr = document.getElementById('rvNameErr');
    const ratingErr = document.getElementById('rvRatingErr');
    const msgErr = document.getElementById('rvMsgErr');
    nameErr.textContent = ''; ratingErr.textContent = ''; msgErr.textContent = '';

    let ok = true;
    if (name.length < 2) { nameErr.textContent = 'Please enter your name.'; ok = false; }
    if (!rating) { ratingErr.textContent = 'Please select a star rating.'; ok = false; }
    if (msg.length < 5) { msgErr.textContent = 'Please write at least 5 characters.'; ok = false; }
    if (!ok) { toast('Please complete the feedback form.', 'error'); return; }

    Reviews.addReview({
      doctorId: doc.id,
      patientId: Reviews.getCurrentPatientId(),
      patientName: name,
      rating,
      message: msg
    });

    toast('Thank you! Your feedback has been added.', 'success');
    form.reset();
    if (user) nameInput.value = user.name;
    rating = 0;
    starSelect.querySelectorAll('button').forEach(x => x.classList.remove('on'));
    renderReviews(doc);
  });
}