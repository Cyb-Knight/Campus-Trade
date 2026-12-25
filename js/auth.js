document.addEventListener('DOMContentLoaded', () => {
  // Tab switching
  const tabs = document.querySelectorAll('.auth-tab');
  const forms = document.querySelectorAll('.auth-form');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      forms.forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });

  // Handle ?tab=register URL param
  const params = new URLSearchParams(window.location.search);
  if (params.get('tab') === 'register') {
    const regBtn = document.getElementById('tab-register');
    if (regBtn) regBtn.click();
  }

  // If already logged in, redirect
  auth.onAuthStateChanged(user => {
    if (user && !window._isRegistering) window.location.href = 'marketplace.html';
  });

  /* ===== LOGIN ===== */
  const loginForm = document.getElementById('form-login');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(loginForm);
      const email    = loginForm.querySelector('#login-email').value.trim();
      const password = loginForm.querySelector('#login-password').value;
      if (!email)    { setError(loginForm, 'login-email',    'Email is required'); return; }
      if (!password) { setError(loginForm, 'login-password', 'Password is required'); return; }

      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Signing in...';
      try {
        await auth.signInWithEmailAndPassword(email, password);
        showToast('Welcome back!', 'success');
        setTimeout(() => { window.location.href = 'marketplace.html'; }, 500);
      } catch(err) {
        btn.disabled = false; btn.textContent = 'Sign In';
        setError(loginForm, 'login-password', getFirebaseError(err.code));
      }
    });
  }

  /* ===== REGISTER ===== */
  const registerForm = document.getElementById('form-register');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(registerForm);
      const firstName = registerForm.querySelector('#reg-firstname').value.trim();
      const lastName  = registerForm.querySelector('#reg-lastname').value.trim();
      const email     = registerForm.querySelector('#reg-email').value.trim();
      const phone     = registerForm.querySelector('#reg-phone').value.trim();
      const password  = registerForm.querySelector('#reg-password').value;

      if (!firstName) { setError(registerForm, 'reg-firstname', 'First name is required'); return; }
      if (!lastName)  { setError(registerForm, 'reg-lastname',  'Last name is required'); return; }
      if (!email)     { setError(registerForm, 'reg-email',     'Email is required'); return; }
      if (!phone)     { setError(registerForm, 'reg-phone',     'Phone number is required'); return; }
      if (!password || password.length < 6) { setError(registerForm, 'reg-password', 'Password must be at least 6 characters'); return; }

      const btn = registerForm.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Creating account...';
      window._isRegistering = true;
      try {
        const cred = await auth.createUserWithEmailAndPassword(email, password);
        const profile = {
          uid: cred.user.uid,
          firstName, lastName, email, phone,
          joined: new Date().toISOString().split('T')[0]
        };
        await DB.setUserProfile(cred.user.uid, profile);
        showToast('Account created! Welcome, ' + firstName + '!', 'success');
        setTimeout(() => { window.location.href = 'marketplace.html'; }, 500);
      } catch(err) {
        window._isRegistering = false;
        btn.disabled = false; btn.textContent = 'Create Account';
        setError(registerForm, 'reg-email', getFirebaseError(err.code));
      }
    });
  }
});

function getFirebaseError(code) {
  const errors = {
    'auth/user-not-found':       'No account found with this email.',
    'auth/wrong-password':       'Incorrect password.',
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/invalid-email':        'Please enter a valid email address.',
    'auth/weak-password':        'Password must be at least 6 characters.',
    'auth/too-many-requests':    'Too many attempts. Please try again later.',
    'auth/invalid-credential':   'Invalid email or password.',
  };
  return errors[code] || 'An error occurred. Please try again.';
}

function setError(form, inputId, message) {
  const group = form.querySelector(`#${inputId}`).closest('.form-group');
  group.classList.add('error');
  const errEl = group.querySelector('.error-msg');
  if (errEl) { errEl.textContent = message; errEl.style.display = 'block'; }
}

function clearErrors(form) {
  form.querySelectorAll('.form-group').forEach(g => {
    g.classList.remove('error');
    const errEl = g.querySelector('.error-msg');
    if (errEl) errEl.style.display = 'none';
  });
}
