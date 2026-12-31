"use strict";
const form=document.getElementById("reset-form"),message=document.getElementById("message"),save=document.getElementById("save");
const hash=new URLSearchParams(location.hash.slice(1));
const token=hash.get("type")==="recovery"?hash.get("access_token"):null;
history.replaceState(null,"",location.pathname);
(async()=>{if(!token){message.textContent="Invalid or expired recovery link. Request a new link.";return;}
try{const data=await Accounts.request("profile",{},token);if(data.account.role!=="admin")throw new Error("Administrator account required.");form.hidden=false;message.textContent="";}catch{message.textContent="Invalid or expired recovery link. Request a new link.";}
})();
form.addEventListener("submit",async e=>{e.preventDefault();const a=document.getElementById("password"),b=document.getElementById("confirm");
if(a.value!==b.value){message.textContent="Passwords do not match.";return;}
const pw=a.value;a.value=b.value="";save.disabled=true;message.textContent="Saving…";
try{await Accounts.request("change-own-password",{password:pw},token);Accounts.logout();form.hidden=true;message.textContent="Password updated. You can sign in with the new password.";}catch(err){message.textContent=err.message;}finally{save.disabled=false;}
});
