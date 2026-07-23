(() => {
  'use strict';
  const AUTH_KEY = 'lifeManagerAuthV3';
  const SESSION_KEY = 'lifeManagerSessionV3';
  const $ = (s) => document.querySelector(s);

  function profile(){
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); }
    catch { return null; }
  }
  function saveProfile(value){ localStorage.setItem(AUTH_KEY, JSON.stringify(value)); }
  function validMobile(v){ return /^\d{10}$/.test(String(v || '').replace(/\D/g, '')); }
  function validPin(v){ return /^(\d{4}|\d{6})$/.test(String(v || '')); }
  function show(view){
    ['loginForm','registrationForm','resetPinForm'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== view);
    });
  }
  function fillProfile(){
    const p = profile();
    if (!p) return;
    if ($('#loginMobile')) $('#loginMobile').value = p.mobile || '';
    if ($('#profileName')) $('#profileName').value = p.name || '';
    if ($('#profileMobile')) $('#profileMobile').value = p.mobile || '';
    if ($('#profileEmail')) $('#profileEmail').value = p.email || '';
    if ($('#welcomeUser')) $('#welcomeUser').textContent = `Welcome, ${p.name || 'User'}`;
  }
  function enterApp(){
    sessionStorage.setItem(SESSION_KEY, '1');
    $('#loginScreen')?.classList.add('hidden');
    document.body.classList.remove('auth-locked');
    fillProfile();
  }
  function leaveApp(){
    sessionStorage.removeItem(SESSION_KEY);
    $('#loginScreen')?.classList.remove('hidden');
    document.body.classList.add('auth-locked');
    show(profile() ? 'loginForm' : 'registrationForm');
    fillProfile();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const setupBtn = $('#showRegistrationBtn');
    const backBtn = $('#backToLoginBtn');
    const forgotBtn = $('#forgotPinBtn');
    const cancelResetBtn = $('#cancelResetBtn');

    setupBtn?.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); show('registrationForm'); }, true);
    backBtn?.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); show('loginForm'); }, true);
    forgotBtn?.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); show('resetPinForm'); }, true);
    cancelResetBtn?.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); show('loginForm'); }, true);

    $('#registrationForm')?.addEventListener('submit', (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      const name = $('#registerName').value.trim();
      const mobile = $('#registerMobile').value.replace(/\D/g, '');
      const email = $('#registerEmail').value.trim();
      const pin = $('#registerPin').value;
      const pin2 = $('#confirmPin').value;
      if (!name) return alert('Please enter your name.');
      if (!validMobile(mobile)) return alert('Please enter a valid 10-digit mobile number.');
      if (!validPin(pin)) return alert('PIN must be 4 or 6 digits.');
      if (pin !== pin2) return alert('PIN and confirmation do not match.');
      saveProfile({name, mobile, email, pin, createdAt: new Date().toISOString()});
      enterApp();
      alert('Profile created successfully.');
    }, true);

    $('#loginForm')?.addEventListener('submit', (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      const p = profile();
      if (!p) return show('registrationForm');
      const mobile = $('#loginMobile').value.replace(/\D/g, '');
      const pin = $('#loginPin').value;
      if (mobile !== p.mobile || pin !== p.pin) return alert('Invalid mobile number or PIN.');
      $('#loginPin').value = '';
      enterApp();
    }, true);

    $('#resetPinForm')?.addEventListener('submit', (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      const p = profile();
      if (!p) return alert('No profile is registered yet.');
      const mobile = $('#resetMobile').value.replace(/\D/g, '');
      const pin = $('#resetPin').value;
      const pin2 = $('#resetPinConfirm').value;
      if (mobile !== p.mobile) return alert('Registered mobile number does not match.');
      if (!validPin(pin)) return alert('PIN must be 4 or 6 digits.');
      if (pin !== pin2) return alert('PIN and confirmation do not match.');
      saveProfile({...p, pin});
      alert('PIN reset successfully.');
      show('loginForm');
    }, true);

    $('#logoutBtn')?.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); leaveApp(); }, true);

    if (profile() && sessionStorage.getItem(SESSION_KEY) === '1') enterApp();
    else leaveApp();
  });
})();
