"use strict";
// Demonstration ONLY. Browser storage and every deployed account are public.
// No production passwords or real administrator privileges belong here.
const DemoAccounts = (() => {
  const LOCAL_KEY = "personal_demo_accounts_v1";
  const SESSION_KEY = "demoLogin";
  const usernamePattern = /^[a-z0-9_.-]{3,40}$/;
  function validate(entries) {
    if (!Array.isArray(entries) || entries.length > 100) throw new Error("Invalid account list.");
    const names = new Set(), ids = new Set();
    for (const a of entries) {
      if (!a || typeof a.id !== "string" || !a.id || ids.has(a.id) ||
          typeof a.username !== "string" || !usernamePattern.test(a.username) ||
          names.has(a.username) || typeof a.password !== "string" ||
          a.password.length < 4 || a.password.length > 128 ||
          !["admin","user"].includes(a.role) || typeof a.enabled !== "boolean")
        throw new Error("Invalid or duplicate account.");
      names.add(a.username); ids.add(a.id);
    }
    if (!entries.some(a => a.role === "admin" && a.enabled))
      throw new Error("Keep at least one enabled administrator.");
    return entries;
  }
  async function load() {
    let local;
    try { local = localStorage.getItem(LOCAL_KEY); } catch (_) {}
    if (local) return validate(JSON.parse(local));
    const response = await fetch("accounts.json", {cache:"no-store"});
    if (!response.ok) throw new Error("Unable to load shared demo accounts.");
    return validate(await response.json());
  }
  function save(entries) {
    validate(entries);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(entries));
  }
  function reset() { localStorage.removeItem(LOCAL_KEY); }
  function login(account) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({id:account.id, username:account.username, role:account.role}));
  }
  function current(entries) {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      return entries.find(a => a.id === s?.id && a.enabled) || null;
    } catch (_) { return null; }
  }
  function logout() { sessionStorage.removeItem(SESSION_KEY); }
  return Object.freeze({load,save,reset,login,current,logout,validate});
})();
