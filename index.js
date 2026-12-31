"use strict";
const form=document.getElementById("login-form"),submit=document.getElementById("submit-btn"),message=document.getElementById("message");
submit.disabled=false;
form.addEventListener("submit",async e=>{
  e.preventDefault(); submit.disabled=true; message.textContent="Signing in…";
  const username=document.getElementById("username").value.trim();const input=document.getElementById("password");const password=input.value;input.value="";
  try {Accounts.logout();const a=await Accounts.login(username,password);location.assign(a.role==="admin"?"admin.html":"Main.html");}
  catch(err){message.textContent=err.message;input.focus();}
  finally{submit.disabled=false;}
});
