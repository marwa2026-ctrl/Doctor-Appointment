/* ===== MEDICARE — Auth (frontend demo via localStorage) ===== */
const Auth = (function () {
  const USERS_KEY = 'medicare_users';
  const AUTH_KEY = 'medicare_auth';

  const DEMO = {
    id: 'user-demo',
    name: 'Alex Morgan',
    email: 'demo@medicare.com',
    phone: '+1 (555) 010-2233',
    password: 'demo1234',
    createdAt: new Date('2025-01-15T10:00:00Z').toISOString()
  };

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

  function ensureDemo() {
    const users = getUsers();
    if (!users.some(u => u.email.toLowerCase() === DEMO.email)) {
      users.push({ ...DEMO });
      saveUsers(users);
    }
  }

  function getCurrentUser() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY)); }
    catch (e) { return null; }
  }
  function isLoggedIn() { return !!getCurrentUser(); }

  function makeSession(user) {
    return {
      id: user.id, name: user.name, email: user.email,
      phone: user.phone || '', createdAt: user.createdAt || new Date().toISOString()
    };
  }

  function login(email, password) {
    ensureDemo();
    const user = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) return { ok: false, error: 'No account found with this email address.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
    const session = makeSession(user);
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return { ok: true, user: session };
  }

  function signup({ name, email, phone, password }) {
    ensureDemo();
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase().trim())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const user = {
      id: 'user-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.trim(), email: email.trim(), phone: (phone || '').trim(), password,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    saveUsers(users);
    const session = makeSession(user);
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return { ok: true, user: session };
  }

  function logout() { localStorage.removeItem(AUTH_KEY); }

  function getNextUrl() {
    const raw = new URLSearchParams(location.search).get('next');
    if (!raw) return null;
    let decoded = raw;
    try { decoded = decodeURIComponent(raw); } catch (e) { decoded = raw; }
    if (/^(https?:)?\/\//i.test(decoded) || decoded.startsWith('javascript:')) return null;
    return decoded;
  }

  return { getUsers, getCurrentUser, isLoggedIn, login, signup, logout, getNextUrl, ensureDemo };
})();

/* ===== Auth page initialisation ===== */
function setFieldError(id, msg) {
  const input = document.getElementById(id);
  if (!input) return;
  const field = input.closest('.field');
  field.classList.add('invalid');
  const err = field.querySelector('.err');
  if (err) err.textContent = msg;
}
function clearFieldError(id) {
  const input = document.getElementById(id);
  if (!input) return;
  const field = input.closest('.field');
  field.classList.remove('invalid');
  const err = field.querySelector('.err');
  if (err) err.textContent = '';
}
function initPwToggles() {
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.closest('.pw-wrap').querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}"></i>`;
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      refreshIcons();
    });
  });
}
function initNextLinks() {
  const next = Auth.getNextUrl();
  if (!next) return;
  const enc = encodeURIComponent(next);
  const sl = document.getElementById('signupLink');
  if (sl) sl.href = 'signup.html?next=' + enc;
  const ll = document.getElementById('loginLink');
  if (ll) ll.href = 'login.html?next=' + enc;
}

function initLogin() {
  const form = document.getElementById('loginForm');
  if (!form) return;
  const alertBox = document.getElementById('authAlert');
  const showAlert = (msg, type = 'error') => { alertBox.className = 'alert show ' + type; alertBox.textContent = msg; };
  const hideAlert = () => { alertBox.className = 'alert'; };

  initPwToggles();
  initNextLinks();

  document.getElementById('demoFill')?.addEventListener('click', () => {
    document.getElementById('loginEmail').value = 'demo@medicare.com';
    document.getElementById('loginPassword').value = 'demo1234';
  });

  document.getElementById('forgotLink')?.addEventListener('click', e => {
    e.preventDefault();
    toast('Password reset link sent to your email (demo only).', 'success');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    hideAlert();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    let ok = true;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('loginEmail', 'Please enter a valid email address.'); ok = false; }
    else clearFieldError('loginEmail');

    if (password.length < 6) { setFieldError('loginPassword', 'Password must be at least 6 characters.'); ok = false; }
    else clearFieldError('loginPassword');

    if (!ok) { showAlert('Please correct the highlighted fields.', 'error'); return; }

    const res = Auth.login(email, password);
    if (!res.ok) { showAlert(res.error, 'error'); return; }

    showAlert('Signed in successfully! Redirecting…', 'success');
    const next = Auth.getNextUrl() || 'dashboard.html';
    setTimeout(() => { location.href = next; }, 700);
  });

  form.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', () => { clearFieldError(inp.id); hideAlert(); });
  });
}

function initSignup() {
  const form = document.getElementById('signupForm');
  if (!form) return;
  const alertBox = document.getElementById('authAlert');
  const showAlert = (msg, type = 'error') => { alertBox.className = 'alert show ' + type; alertBox.textContent = msg; };
  const hideAlert = () => { alertBox.className = 'alert'; };

  initPwToggles();
  initNextLinks();

  form.addEventListener('submit', e => {
    e.preventDefault();
    hideAlert();
    const name = document.getElementById('suName').value.trim();
    const email = document.getElementById('suEmail').value.trim();
    const phone = document.getElementById('suPhone').value.trim();
    const password = document.getElementById('suPassword').value;
    const confirm = document.getElementById('suConfirm').value;
    const terms = document.getElementById('suTerms').checked;
    const termsErr = document.getElementById('suTermsErr');

    let ok = true;
    termsErr.textContent = '';

    if (name.length < 2) { setFieldError('suName', 'Please enter your full name.'); ok = false; } else clearFieldError('suName');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('suEmail', 'Please enter a valid email address.'); ok = false; } else clearFieldError('suEmail');
    if (phone.replace(/[^0-9]/g, '').length < 7) { setFieldError('suPhone', 'Please enter a valid phone number.'); ok = false; } else clearFieldError('suPhone');
    if (password.length < 6) { setFieldError('suPassword', 'Password must be at least 6 characters.'); ok = false; } else clearFieldError('suPassword');
    if (confirm !== password || !confirm) { setFieldError('suConfirm', 'Passwords do not match.'); ok = false; } else clearFieldError('suConfirm');
    if (!terms) { termsErr.textContent = 'Please accept the Terms & Conditions.'; ok = false; }

    if (!ok) { showAlert('Please correct the highlighted fields.', 'error'); return; }

    const res = Auth.signup({ name, email, phone, password });
    if (!res.ok) { showAlert(res.error, 'error'); return; }

    showAlert('Account created successfully! Redirecting…', 'success');
    const next = Auth.getNextUrl() || 'dashboard.html';
    setTimeout(() => { location.href = next; }, 800);
  });

  form.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', () => { clearFieldError(inp.id); hideAlert(); });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'login') initLogin();
  if (page === 'signup') initSignup();
});