/* ===== MEDICARE — Shared UI + Home page logic ===== */
const docState = { search: '', department: '', experience: '', sort: 'rating' };

const EXP_RANGES = [
  { id: '', label: 'Any Experience' },
  { id: '0-5', label: '0 – 5 years' },
  { id: '5-10', label: '5 – 10 years' },
  { id: '10-15', label: '10 – 15 years' },
  { id: '15+', label: '15+ years' }
];

const SORT_OPTIONS = [
  { id: 'rating', label: 'Top Rated' },
  { id: 'fee-asc', label: 'Lowest Fee' },
  { id: 'fee-desc', label: 'Highest Fee' },
  { id: 'exp-desc', label: 'Most Experience' }
];

const TESTIMONIALS = [
  { name: 'Rachel Simmons', date: 'March 2026', topic: 'Cardiology', rating: 5,
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
    text: 'From booking to follow-up, everything felt seamless. Dr. Carter explained my heart scan results in a way that finally made sense. I left feeling informed, not overwhelmed.' },
  { name: 'David Okonkwo', date: 'February 2026', topic: 'Orthopedics', rating: 5,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
    text: 'I had put off my knee pain for years. Dr. Brooks mapped out a clear rehabilitation plan and I’m back running again. The whole team was genuinely invested in my recovery.' },
  { name: 'Mei Lin Chen', date: 'January 2026', topic: 'Pediatrics', rating: 5,
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&q=80',
    text: 'Dr. Meyer was wonderful with my son. He took time to answer every question and made a potentially stressful visit feel calm and easy.' },
  { name: 'Thomas Gallagher', date: 'December 2025', topic: 'Neurology', rating: 4,
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
    text: 'Clear explanations, honest advice and no unnecessary tests. Dr. Nguyen’s migraine plan has genuinely changed how I manage my week.' },
  { name: 'Nadia Farouk', date: 'November 2025', topic: 'Gynecology', rating: 5,
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
    text: 'I felt heard from the very first appointment. Dr. Moreno is compassionate, thorough and never rushes. The online booking made the whole experience effortless.' }
];

/* ---------- Toast ---------- */
function toast(message, type = 'info') {
  const wrap = document.getElementById('toastWrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : type === 'warning' ? 'alert-triangle' : 'info';
  el.innerHTML = `<i data-lucide="${icon}"></i><span>${escapeHtml(message)}</span>`;
  wrap.appendChild(el);
  refreshIcons();
  setTimeout(() => {
    el.classList.add('hide');
    setTimeout(() => el.remove(), 350);
  }, 3600);
}
window.toast = toast;

/* ---------- Navbar + sidebar ---------- */
function initNav() {
  const nav = document.getElementById('nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
      const st = document.getElementById('scrollTop');
      if (st) st.classList.toggle('show', window.scrollY > 500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  const closeBtn = document.getElementById('sidebarClose');
  if (sidebar && hamburger) {
    const open = () => { sidebar.classList.add('open'); scrim?.classList.add('show'); document.body.style.overflow = 'hidden'; };
    const close = () => { sidebar.classList.remove('open'); scrim?.classList.remove('show'); document.body.style.overflow = ''; };
    hamburger.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    scrim?.addEventListener('click', close);
    sidebar.querySelectorAll('.sidebar-links a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  // Active nav link on scroll (home page)
  const sections = document.querySelectorAll('main section[id]');
  if (sections.length && document.querySelectorAll('.nav-links a').length) {
    const links = document.querySelectorAll('.nav-links a');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  document.getElementById('navSearch')?.addEventListener('click', () => {
    const target = document.getElementById('docSearch');
    const doctorsSection = document.getElementById('doctors');
    if (target && doctorsSection) {
      doctorsSection.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => target.focus(), 500);
    } else {
      location.href = 'index.html#doctors';
    }
  });
}

/* ---------- Auth area ---------- */
function initAuthUI() {
  const user = Auth.getCurrentUser();
  const area = document.getElementById('authArea');
  const side = document.getElementById('sidebarAuth');

  const build = () => {
    if (user) {
      const first = escapeHtml(user.name.split(' ')[0]);
      return `
        <a href="dashboard.html" class="user-chip" title="Open patient dashboard">
          <span class="avatar">${initials(user.name)}</span>
          <span>${first}</span>
        </a>
        <button class="icon-btn logout-btn" aria-label="Logout" title="Logout"><i data-lucide="log-out"></i></button>`;
    }
    return `<a href="login.html" class="auth-link">Login</a><a href="signup.html" class="auth-link">Sign Up</a>`;
  };

  if (area) area.innerHTML = build();
  if (side) side.innerHTML = build();
  refreshIcons();

  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Auth.logout();
      toast('You have been signed out.', 'success');
      setTimeout(() => { location.href = 'index.html'; }, 500);
    });
  });
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(e => io.observe(e));
}

/* ---------- Animated counters (run once) ---------- */
function initCounters() {
  const nums = document.querySelectorAll('[data-count]');
  if (!nums.length) return;

  const animate = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    const dur = 1600;
    const start = performance.now();
    const fmt = (v) => target >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.round(v);

    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else { el.textContent = fmt(target) + suffix; el.classList.add('done'); }
    };
    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) { nums.forEach(animate); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  nums.forEach(n => io.observe(n));
}

/* ---------- Hero parallax ---------- */
function initHeroParallax() {
  const visual = document.getElementById('heroVisual');
  const steth = document.getElementById('stethoscope');
  if (!visual || !steth) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let raf = null;
  visual.addEventListener('mousemove', (e) => {
    const r = visual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      steth.style.setProperty('--px', (x * 14).toFixed(2) + 'px');
      steth.style.setProperty('--py', (y * 10).toFixed(2) + 'px');
    });
  });
  visual.addEventListener('mouseleave', () => {
    steth.style.setProperty('--px', '0px');
    steth.style.setProperty('--py', '0px');
  });
}

/* ---------- Scroll to top ---------- */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- FAQ accordion ---------- */
function initFAQ() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;
  items.forEach(item => {
    const btn = item.querySelector('.faq-q');
    const ans = item.querySelector('.faq-a');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-a').style.maxHeight = null;
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        ans.style.maxHeight = ans.scrollHeight + 'px';
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---------- Contact form ---------- */
function initContact() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const validators = {
    cName: v => v.trim().length >= 2,
    cEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    cSubject: v => v.trim().length >= 3,
    cMessage: v => v.trim().length >= 10
  };
  const messages = {
    cName: 'Please enter your full name.',
    cEmail: 'Please enter a valid email address.',
    cSubject: 'Please enter a subject.',
    cMessage: 'Please write a message (at least 10 characters).'
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    Object.keys(validators).forEach(id => {
      const input = document.getElementById(id);
      const wrap = input.closest('.field');
      const err = wrap.querySelector('.err');
      if (!validators[id](input.value)) {
        valid = false;
        wrap.classList.add('invalid');
        err.textContent = messages[id];
      } else {
        wrap.classList.remove('invalid');
        err.textContent = '';
      }
    });
    if (!valid) { toast('Please fix the highlighted fields.', 'error'); return; }
    toast('Message sent! Our team will reply within one business day.', 'success');
    form.reset();
  });

  form.querySelectorAll('input,textarea').forEach(inp => {
    inp.addEventListener('input', () => {
      const wrap = inp.closest('.field');
      wrap.classList.remove('invalid');
      const err = wrap.querySelector('.err');
      if (err) err.textContent = '';
    });
  });
}

/* ---------- Newsletter ---------- */
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('nlEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('Please enter a valid email address.', 'error');
      return;
    }
    toast('You are subscribed! Health tips are on the way.', 'success');
    form.reset();
  });
}

/* ---------- Specialties (hanging cards) ---------- */
function initSpecialties() {
  const grid = document.getElementById('hangingGrid');
  if (!grid) return;

  const rots = [-5, 3, -2.5, 4.5, -3.5, 2, -4, 3.5];
  const delays = [0, 0.5, 1, 1.5, 0.3, 0.8, 1.3, 1.8];

  grid.innerHTML = Doctors.DEPARTMENTS.map((d, i) => {
    const count = Doctors.DOCTORS.filter(x => x.departmentId === d.id).length;
    const rot = rots[i % rots.length];
    const delay = delays[i % delays.length];
    return `
    <div class="hang-outer" style="--rot:${rot}deg;--delay:${delay}s">
      <div class="hang-swing" style="--rot:${rot}deg;--delay:${delay}s">
        <span class="hang-pin"></span>
        <span class="hang-rope"></span>
        <div class="hang-card">
          <span class="hang-icon"><i data-lucide="${d.icon}"></i></span>
          <h3>${d.name}</h3>
          <p>${d.desc}</p>
          <span class="hang-count">${count} doctor${count > 1 ? 's' : ''} available</span>
          <a href="#doctors" class="hang-link" data-dept="${d.id}">Explore Department <i data-lucide="arrow-right"></i></a>
        </div>
      </div>
    </div>`;
  }).join('');
  refreshIcons();

  const outers = grid.querySelectorAll('.hang-outer');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const idx = [...outers].indexOf(e.target);
          setTimeout(() => e.target.classList.add('in'), idx * 90);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    outers.forEach(o => io.observe(o));
  } else {
    outers.forEach(o => o.classList.add('in'));
  }

  grid.querySelectorAll('.hang-link').forEach(a => {
    a.addEventListener('click', () => {
      docState.department = a.dataset.dept;
      if (typeof buildDeptPopover === 'function') buildDeptPopover();
      renderDoctors();
    });
  });
}

/* ---------- Doctor directory ---------- */
function closeAllPops() {
  document.querySelectorAll('.tool.open').forEach(t => {
    t.classList.remove('open');
    const b = t.querySelector('.tool-btn');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
}

function buildDeptPopover() {
  const pop = document.getElementById('deptPop');
  if (!pop) return;
  pop.innerHTML = `<div class="pop-title">DEPARTMENT</div>
    <button class="pop-option ${docState.department === '' ? 'active' : ''}" data-val="">All Departments</button>` +
    Doctors.DEPARTMENTS.map(d =>
      `<button class="pop-option ${docState.department === d.id ? 'active' : ''}" data-val="${d.id}">${d.name}</button>`
    ).join('');
  pop.querySelectorAll('.pop-option').forEach(o => {
    o.addEventListener('click', () => {
      docState.department = o.dataset.val;
      buildDeptPopover();
      renderDoctors();
      closeAllPops();
    });
  });
}

function buildFilterPopover() {
  const pop = document.getElementById('filterPop');
  if (!pop) return;
  pop.innerHTML = `<div class="pop-title">EXPERIENCE</div>` +
    EXP_RANGES.map(e =>
      `<button class="pop-option ${docState.experience === e.id ? 'active' : ''}" data-val="${e.id}">${e.label}</button>`
    ).join('');
  pop.querySelectorAll('.pop-option').forEach(o => {
    o.addEventListener('click', () => {
      docState.experience = o.dataset.val;
      buildFilterPopover();
      renderDoctors();
      closeAllPops();
    });
  });
}

function buildSortPopover() {
  const pop = document.getElementById('sortPop');
  if (!pop) return;
  pop.innerHTML = `<div class="pop-title">SORT BY</div>` +
    SORT_OPTIONS.map(s =>
      `<button class="pop-option ${docState.sort === s.id ? 'active' : ''}" data-val="${s.id}">${s.label}</button>`
    ).join('');
  pop.querySelectorAll('.pop-option').forEach(o => {
    o.addEventListener('click', () => {
      docState.sort = o.dataset.val;
      buildSortPopover();
      renderDoctors();
      closeAllPops();
    });
  });
}

function renderActiveFilters() {
  const wrap = document.getElementById('activeFilters');
  if (!wrap) return;
  const chips = [];
  if (docState.search.trim()) chips.push({ label: `Search: “${docState.search.trim()}”`, key: 'search' });
  if (docState.department) {
    const d = Doctors.getDepartmentById(docState.department);
    chips.push({ label: `Department: ${d ? d.name : docState.department}`, key: 'department' });
  }
  if (docState.experience) {
    const e = EXP_RANGES.find(x => x.id === docState.experience);
    chips.push({ label: `Experience: ${e ? e.label : docState.experience}`, key: 'experience' });
  }
  wrap.innerHTML = chips.map(c =>
    `<span class="chip">${escapeHtml(c.label)}<button data-key="${c.key}" aria-label="Remove filter"><i data-lucide="x"></i></button></span>`
  ).join('');
  refreshIcons();

  wrap.querySelectorAll('button').forEach(b => {
    b.addEventListener('click', () => {
      const k = b.dataset.key;
      if (k === 'search') {
        docState.search = '';
        const s = document.getElementById('docSearch');
        if (s) s.value = '';
      } else {
        docState[k] = '';
      }
      buildDeptPopover();
      buildFilterPopover();
      renderDoctors();
    });
  });
}

function bindTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.doc-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = 'transform .08s linear, box-shadow .35s var(--ease)';
      card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform .35s var(--ease), box-shadow .35s var(--ease)';
      card.style.transform = '';
    });
  });
}

function renderDoctors() {
  const grid = document.getElementById('docGrid');
  if (!grid) return;
  const empty = document.getElementById('docEmpty');

  let list = Doctors.DOCTORS.slice();

  if (docState.search.trim()) {
    const q = docState.search.trim().toLowerCase();
    list = list.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q) ||
      d.title.toLowerCase().includes(q)
    );
  }
  if (docState.department) list = list.filter(d => d.departmentId === docState.department);
  if (docState.experience) {
    const e = docState.experience;
    list = list.filter(d => {
      if (e === '0-5') return d.experience < 5;
      if (e === '5-10') return d.experience >= 5 && d.experience < 10;
      if (e === '10-15') return d.experience >= 10 && d.experience < 15;
      if (e === '15+') return d.experience >= 15;
      return true;
    });
  }

  const sorters = {
    'rating': (a, b) => Reviews.getDoctorRating(b.id).average - Reviews.getDoctorRating(a.id).average,
    'fee-asc': (a, b) => a.fee - b.fee,
    'fee-desc': (a, b) => b.fee - a.fee,
    'exp-desc': (a, b) => b.experience - a.experience
  };
  list.sort(sorters[docState.sort] || sorters.rating);

  grid.innerHTML = list.map(d => {
    const rating = Reviews.getDoctorRating(d.id);
    return `
    <article class="doc-card" data-id="${d.id}">
      <div class="doc-media">
        <img src="${d.photo}" alt="${escapeHtml(d.name)}, ${escapeHtml(d.specialty)}" loading="lazy">
        <span class="doc-status ${d.available ? '' : 'off'}">${d.available ? 'Available Today' : 'Next: Tomorrow'}</span>
      </div>
      <div class="doc-body">
        <div class="doc-top"><h3>${escapeHtml(d.name)}</h3><span class="doc-dept">${escapeHtml(d.specialty)}</span></div>
        <p class="doc-specialty">${escapeHtml(d.title)}</p>
        <div class="doc-meta">
          <span><i data-lucide="star"></i> ${rating.average.toFixed(1)} <small>(${rating.count})</small></span>
          <span><i data-lucide="briefcase"></i> ${d.experience} yrs</span>
        </div>
        <div class="doc-fee"><span>Consultation Fee</span><strong>$${d.fee}</strong></div>
        <div class="doc-actions">
          <a href="doctor-profile.html?id=${d.id}" class="btn btn-ghost btn-sm">View Profile</a>
          <a href="appointment.html?doctor=${d.id}" class="btn btn-primary btn-sm">Book</a>
        </div>
      </div>
    </article>`;
  }).join('');

  if (empty) empty.hidden = list.length !== 0;
  refreshIcons();
  bindTilt();
  renderActiveFilters();
}

function initDoctors() {
  const grid = document.getElementById('docGrid');
  if (!grid) return;

  buildDeptPopover();
  buildFilterPopover();
  buildSortPopover();

  const searchInput = document.getElementById('docSearch');
  searchInput?.addEventListener('input', () => {
    docState.search = searchInput.value;
    renderDoctors();
  });

  document.getElementById('searchToggle')?.addEventListener('click', () => {
    document.getElementById('docSearch')?.focus();
  });

  document.getElementById('clearFilters')?.addEventListener('click', () => {
    docState.search = '';
    docState.department = '';
    docState.experience = '';
    docState.sort = 'rating';
    if (searchInput) searchInput.value = '';
    buildDeptPopover();
    buildFilterPopover();
    buildSortPopover();
    renderDoctors();
    closeAllPops();
  });

  document.querySelectorAll('[data-pop]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = document.getElementById(btn.dataset.pop);
      const tool = btn.closest('.tool');
      const isOpen = tool.classList.contains('open');
      closeAllPops();
      if (!isOpen) {
        tool.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', closeAllPops);
  document.querySelectorAll('.popover').forEach(p => {
    p.addEventListener('click', e => e.stopPropagation());
  });

  renderDoctors();
}

/* ---------- Testimonial slider ---------- */
function initSlider() {
  const track = document.getElementById('sliderTrack');
  if (!track) return;

  track.innerHTML = TESTIMONIALS.map(t => `
    <div class="slide">
      <div class="slide-card">
        <div class="slide-stars">${'<i data-lucide="star"></i>'.repeat(t.rating)}</div>
        <p class="slide-text">“${escapeHtml(t.text)}”</p>
        <div class="slide-person">
          <img src="${t.photo}" alt="${escapeHtml(t.name)}">
          <div><strong>${escapeHtml(t.name)}</strong><small>${escapeHtml(t.date)} · ${escapeHtml(t.topic)}</small></div>
        </div>
      </div>
    </div>`).join('');
  refreshIcons();

  const dotsWrap = document.getElementById('sliderDots');
  if (dotsWrap) {
    dotsWrap.innerHTML = TESTIMONIALS.map((_, i) =>
      `<button aria-label="Go to slide ${i + 1}" class="${i === 0 ? 'active' : ''}"></button>`
    ).join('');
  }
  const dots = dotsWrap ? [...dotsWrap.children] : [];
  let idx = 0;
  let timer = null;

  const go = (i) => {
    idx = (i + TESTIMONIALS.length) % TESTIMONIALS.length;
    track.style.transform = `translateX(-${idx * 100}%)`;
    dots.forEach((d, j) => d.classList.toggle('active', j === idx));
  };
  const start = () => { stop(); timer = setInterval(() => go(idx + 1), 5000); };
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

  document.getElementById('slidePrev')?.addEventListener('click', () => { go(idx - 1); start(); });
  document.getElementById('slideNext')?.addEventListener('click', () => { go(idx + 1); start(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); start(); }));

  const slider = document.getElementById('slider');
  slider?.addEventListener('mouseenter', stop);
  slider?.addEventListener('mouseleave', start);

  start();
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  refreshIcons();
  initNav();
  initAuthUI();
  initReveal();
  initCounters();
  initHeroParallax();
  initScrollTop();
  initFAQ();
  initContact();
  initNewsletter();

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (document.body.dataset.page === 'home') {
    initSpecialties();
    initDoctors();
    initSlider();
  }
});

/* ===== Specialties Slider Functionality ===== */

(() => {
  const grid = document.getElementById("hangingGrid");
  const viewport = document.getElementById("specialtiesViewport");
  const prev = document.getElementById("specialtyPrev");
  const next = document.getElementById("specialtyNext");
  const count = document.getElementById("specialtySlideCount");
  const progress = document.getElementById("specialtyProgress");

  if (!grid || !viewport || !prev || !next) return;

  let currentIndex = 0;

  function getVisibleCards() {
    if (window.innerWidth <= 450) return 1;
    if (window.innerWidth <= 700) return 2;
    if (window.innerWidth <= 1000) return 3;
    return 4;
  }

  function updateSlider() {
    const cards = [...grid.querySelectorAll(".hang-outer")];
    const visible = getVisibleCards();
    const maxIndex = Math.max(0, cards.length - visible);

    currentIndex = Math.min(currentIndex, maxIndex);

    if (!cards.length) return;

    const card = cards[0];
    const gap = parseFloat(getComputedStyle(grid).gap) || 0;
    const cardWidth = card.getBoundingClientRect().width;

    grid.style.transform =
      `translateX(-${currentIndex * (cardWidth + gap)}px)`;

    prev.disabled = currentIndex === 0;
    next.disabled = currentIndex >= maxIndex;

    count.textContent =
      `${String(currentIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;

    const percentage = cards.length > visible
      ? ((currentIndex + visible) / cards.length) * 100
      : 100;

    progress.style.width = `${percentage}%`;
  }

  prev.addEventListener("click", () => {
    currentIndex = Math.max(0, currentIndex - 1);
    updateSlider();
  });

  next.addEventListener("click", () => {
    currentIndex++;
    updateSlider();
  });

  window.addEventListener("resize", updateSlider);

  // Allow touch and trackpad horizontal movement.
  let startX = 0;
  let isDragging = false;

  viewport.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  viewport.addEventListener("touchend", (e) => {
    if (!isDragging) return;

    const difference = startX - e.changedTouches[0].clientX;

    if (Math.abs(difference) > 40) {
      const cards = grid.querySelectorAll(".hang-outer");
      const maxIndex = Math.max(0, cards.length - getVisibleCards());

      currentIndex = difference > 0
        ? Math.min(currentIndex + 1, maxIndex)
        : Math.max(currentIndex - 1, 0);

      updateSlider();
    }

    isDragging = false;
  }, { passive: true });

  // Supports cards generated dynamically.
  new MutationObserver(() => {
    currentIndex = 0;
    updateSlider();
  }).observe(grid, { childList: true });

  updateSlider();
})();
