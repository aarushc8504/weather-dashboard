'use strict';

const form     = document.getElementById('loginForm');
const errorMsg = document.getElementById('errorMsg');
const loginBtn = document.getElementById('loginBtn');
const btnText  = loginBtn.querySelector('.btn-text');
const btnSpinner = loginBtn.querySelector('.btn-spinner');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.textContent = '';

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  if (!username || !password) {
    errorMsg.textContent = 'Please enter both username and password.';
    return;
  }

  // Loading state
  loginBtn.disabled = true;
  btnText.hidden = true;
  btnSpinner.hidden = false;

  try {
    const res = await fetch('users.json');
    if (!res.ok) throw new Error('Could not load user database.');

    const users = await res.json();

    const match = users.find(
      u => u.username === username && u.password === password
    );

    if (match) {
      // Store logged-in user (session only)
      sessionStorage.setItem('nimbus_user', match.username);
      window.location.href = 'dashboard.html';
    } else {
      errorMsg.textContent = 'Invalid username or password.';
      loginBtn.disabled = false;
      btnText.hidden = false;
      btnSpinner.hidden = true;
    }
  } catch (err) {
    errorMsg.textContent = err.message || 'Something went wrong. Try again.';
    loginBtn.disabled = false;
    btnText.hidden = false;
    btnSpinner.hidden = true;
  }
});