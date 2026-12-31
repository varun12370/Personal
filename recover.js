"use strict";
const form=document.getElementById("recovery-form"),send=document.getElementById("send"),message=document.getElementById("message");
send.disabled=false;
form.addEventListener("submit",async e=>{e.preventDefault();send.disabled=true;message.textContent="Sending…";try{const result=await Accounts.request("recover",{email:document.getElementById("email").value},null);message.textContent=result.message;form.reset();}catch(err){message.textContent=err.message;}finally{send.disabled=false;}});
