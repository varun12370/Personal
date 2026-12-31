"use strict";

// DEMO ONLY: all values are published in the browser and are NOT secret.
// Repository owners/editors can change this list in GitHub.
// Never place real passwords, tokens, or other credentials here.
const demoAccounts = Object.freeze([
  Object.freeze({ username: "demo-admin", password: "demo-admin-only", role: "admin" }),
  Object.freeze({ username: "demo-user", password: "demo-user-only", role: "user" })
]);

const form = document.getElementById("login-form");
const submit = document.getElementById("submit-btn");
const message = document.getElementById("message");

if (form && submit && message) {
  submit.disabled = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim().toLowerCase();
    const passwordField = document.getElementById("password");
    const account = demoAccounts.find(
      (entry) => entry.username === username && entry.password === passwordField.value
    );
    passwordField.value = "";
    if (!account) {
      message.textContent = "Incorrect demo username or password.";
      passwordField.focus();
      return;
    }
    // The role is a cosmetic demo label, never proof of identity or authorization.
    try {
      sessionStorage.setItem("demoLogin", JSON.stringify({
        username: account.username,
        role: account.role
      }));
    } catch (_) {
      // Sign-in demonstration still redirects if browser storage is unavailable.
    }
    window.location.assign("Main.html");
  });
}
