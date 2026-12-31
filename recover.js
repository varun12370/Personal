"use strict";
const restore = document.getElementById("restore");
const status = document.getElementById("message");
if (restore && status) {
  restore.disabled = false;
  restore.addEventListener("click", async () => {
    if (!confirm("Restore the shared accounts? All account changes saved only in this browser will be discarded.")) return;
    restore.disabled = true;
    status.textContent = "Checking shared accounts…";
    try {
      const response = await fetch("accounts.json", {cache: "no-store"});
      if (!response.ok) throw new Error("Shared accounts unavailable");
      DemoAccounts.validate(await response.json());
      DemoAccounts.reset();
      DemoAccounts.logout();
      location.replace("index.html");
    } catch (_) {
      status.textContent = "Unable to restore shared accounts. Check the GitHub deployment and try again.";
      restore.disabled = false;
    }
  });
}
