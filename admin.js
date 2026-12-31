"use strict";
const $ = id => document.getElementById(id);
let accounts = [], editingId = null;
const normalize = s => s.trim().toLowerCase();
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
function admin() { const a = DemoAccounts.current(accounts); return a?.role === "admin" ? a : null; }
function status(text, error = false) {
  const s = $("status"); s.textContent = text; s.classList.toggle("error", error);
}
function signOut() { DemoAccounts.logout(); location.replace("index.html"); }
function commit(next, message) {
  if (!admin()) { signOut(); return false; }
  try {
    DemoAccounts.save(next);
    accounts = next;
    if (!admin()) { signOut(); return false; }
    render();
    status(message);
    return true;
  } catch (error) { status(error.message || "Unable to save in this browser.", true); return false; }
}
function button(text, cls, callback) {
  const b = el("button", text, cls); b.type = "button"; b.addEventListener("click", callback); return b;
}
function render() {
  const current = admin();
  if (!current) { location.replace("index.html?next=admin"); return; }
  $("signed-in").textContent = "Signed in as " + current.username + " (demo administrator)";
  const list = $("account-list"); list.replaceChildren();
  for (const a of accounts) {
    const row = el("div", "", "row");
    const head= el("div", "", "rowhead");
    const title = el("h3", a.username + (a.id === current.id ? " (you)" : ""));
    const badge = el("span", (a.role === "admin" ? "Administrator" : "User") + " · " + (a.enabled ? "Enabled" : "Disabled"), "badge");
    head.append(title,badge); row.append(head);
    const buttons = el("div", "", "buttons");
    buttons.append(button("Edit", "secondary", () => {
      editingId = a.id;
      $("edit-name").value = a.username; $("edit-pass").value = ""; $("edit-role").value = a.role;
      $("edit-dialog").showModal();
    }));
    buttons.append(button(a.enabled ? "Disable" : "Enable", "secondary", () => {
      commit(accounts.map(x => x.id === a.id ? {...x,enabled:!x.enabled} : x), "Account updated.");
    }));
    buttons.append(button("Delete", "danger", () => {
      if (confirm("Delete the demo account " + a.username + "?")) commit(accounts.filter(x => x.id !== a.id), "Account deleted.");
    }));
    row.append(buttons); list.append(row);
  }
}
$("create-form").addEventListener("submit", e => {
  e.preventDefault();
  const newAccount = {id:crypto.randomUUID(),username:normalize($("create-name").value),
    password:$("create-pass").value,role:$("create-role").value,enabled:true};
  if (commit([...accounts,newAccount],"Demo account created.")) e.target.reset();
});
$("edit-form").addEventListener("submit", e => {
  e.preventDefault();
  const next = accounts.map(a => a.id === editingId ? {...a,username:normalize($("edit-name").value),
    password:$("edit-pass").value || a.password,role:$("edit-role").value} : a);
  if (commit(next,"Demo account updated.")) { $("edit-pass").value = ""; $("edit-dialog").close(); }
  else { $("edit-dialog").close(); }
});
$("edit-cancel").addEventListener("click", () => { $("edit-pass").value = ""; $("edit-dialog").close(); });
$("logout").addEventListener("click", signOut);
$("export").addEventListener("click", () => {
  if (!admin()) return signOut();
  const blob = new Blob([JSON.stringify(accounts, null, 2) + "\n"],{type:"application/json"});
  const url = URL.createObjectURL(blob); const link = document.createElement("a");
  link.href = url; link.download = "accounts.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
  status("Exported demo accounts for GitHub.");
});
$("reset").addEventListener("click", async () => {
  if (!admin() || !confirm("Discard local demo changes and use shared GitHub defaults?")) return;
  try { DemoAccounts.reset(); accounts = await DemoAccounts.load(); render(); status("Shared defaults restored."); }
  catch (_) { status("Unable to reload shared defaults.", true); }
});
(async () => {
  try {
    accounts = await DemoAccounts.load();
    if (!admin()) { location.replace("index.html?next=admin"); return; }
    $("workspace").hidden = false;
    render();
  } catch (_) { $("load-error").hidden = false; }
})();
