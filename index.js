"use strict";
const form = document.getElementById("login-form");
const submit = document.getElementById("submit-btn");
const message = document.getElementById("message");
const wantsAdmin = new URLSearchParams(location.search).get("next") === "admin";
if (wantsAdmin) document.querySelector("h1").textContent = "Administrator sign in";
if (form && submit && message) {
  submit.disabled = false;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;
    const username = document.getElementById("username").value.trim().toLowerCase();
    const password = document.getElementById("password");
    const entered = password.value;
    password.value = "";
    try {
      const entries = await DemoAccounts.load();
      const account = entries.find(a => a.enabled && a.username === username && a.password === entered);
      if (!account || (wantsAdmin && account.role !== "admin")) {
        message.textContent = wantsAdmin ? "An enabled demo administrator account is required." : "Incorrect demo username or password.";
        password.focus();
        return;
      }
      DemoAccounts.login(account);
      location.assign(wantsAdmin ? "admin.html" : "Main.html");
    } catch (error) {
      message.textContent = "Unable to sign in. Please reload and try again.";
    } finally {
      submit.disabled = false;
    }
  });
}
