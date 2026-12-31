"use strict";
const $=id=>document.getElementById(id);
let current=null,accounts=[],editing=null,busy=false;
function status(t,error=false){$("status").textContent=t;$("status").classList.toggle("error",error);}
function signOut(){Accounts.logout();location.replace("index.html");}
function node(tag,t,cls){const n=document.createElement(tag);n.textContent=t;if(cls)n.className=cls;return n;}
function btn(t,cls,fn){const b=node("button",t,cls);b.type="button";b.addEventListener("click",fn);return b;}
function lock(value){busy=value;document.querySelectorAll("main button,dialog button").forEach(b=>b.disabled=value);}
function render(){
  $("signed-in").textContent="Signed in as "+current.username+" (administrator)";
  const list=$("account-list");list.replaceChildren();
  for(const a of accounts){
    const r=node("div","","row"),head=node("div","","rowhead"),buttons=node("div","","buttons");
    head.append(node("h3",a.username+(a.id===current.id?" (you)":"")),node("span",(a.role==="admin"?"Administrator":"User")+" · "+(a.enabled?"Enabled":"Disabled"),"badge"));
    buttons.append(btn("Edit","secondary",()=>{if(busy)return;editing=a.id;$("edit-name").value=a.username;const min=a.role==="admin"?12:6;$("edit-pass").minLength=min;$("edit-requirement").textContent="(at least "+min+" characters; leave blank to keep current)";$("edit-pass").value="";$("edit-dialog").showModal();}));
    if(a.role!=="admin") buttons.append(btn(a.enabled?"Disable":"Enable","secondary",()=>{if(!busy&&confirm((a.enabled?"Disable":"Enable")+" "+a.username+" across all devices?")) mutate("set-enabled",{id:a.id,enabled:!a.enabled});}));
    if(a.role==="user") buttons.append(btn("Delete user","danger",()=>{
      if(!busy && confirm("Permanently delete "+a.username+"? This removes the account from all devices and cannot be undone."))
        mutate("delete",{id:a.id,confirmUsername:a.username});
    }));
    r.append(head,buttons);list.append(r);
  }
}
async function refresh(){const data=await Accounts.request("list");current=data.current;accounts=data.accounts;render();}
async function mutate(action,fields){
  if(busy)return false;lock(true);status("Saving…");
  try{const data=await Accounts.request(action,fields);if(data.signInAgain){alert("Your credentials changed. Sign in again.");signOut();return true;}await refresh();status(data.message||"Saved across all devices.");return true;}
  catch(e){if(e.status===401||e.status===403){signOut();return false;}status(e.message,true);return false;}
  finally{lock(false);}
}
$("create-form").addEventListener("submit",async e=>{e.preventDefault();const password=$("create-pass").value;$("create-pass").value="";if(await mutate("create",{username:$("create-name").value,password}))e.target.reset();});
$("edit-form").addEventListener("submit",async e=>{e.preventDefault();const password=$("edit-pass").value;$("edit-pass").value="";const saved=await mutate("edit",{id:editing,username:$("edit-name").value,password});if(saved)$("edit-dialog").close();else{$("edit-dialog").close();}});
$("edit-cancel").addEventListener("click",()=>{$("edit-pass").value="";$("edit-dialog").close();});
$("logout").addEventListener("click",signOut);
(async()=>{if(!Accounts.token())return signOut();try{await refresh();$("workspace").hidden=false;}catch(e){if(e.status===401||e.status===403)return signOut();$("load-error").hidden=false;}})();
