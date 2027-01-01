"use strict";
const Accounts = (() => {
  const endpoint = "https://zuvvodjjcakzikonjpcv.supabase.co/functions/v1/personal-auth";
  const key = "sb_publishable_FlEfpeBZPE7h88qIwFiFvg_rLuaMsAI";
  const sessionKey = "personal_auth_session_v2";
  const sessionLimit = 10 * 60;
  const protectedPage = /\/(?:main|admin)\.html$/i.test(location.pathname);
  let expiryTimer;
  function session() { try { return JSON.parse(sessionStorage.getItem(sessionKey)||"null"); } catch {return null;} }
  function deadline(s) {
    if(!s || typeof s.access_token!=="string") return 0;
    try {
      const payload=JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
      const issued=Number(payload.iat),expires=Number(s.expires_at);
      if(!Number.isFinite(issued)||!Number.isFinite(expires)) return 0;
      return Math.min(expires,issued+sessionLimit)*1000;
    } catch {return 0;}
  }
  function token() { const s=session(); return deadline(s)>Date.now()?s.access_token:null; }
  function logout() {clearTimeout(expiryTimer);try{sessionStorage.removeItem(sessionKey);}catch{}}
  function expire() {
    logout();
    if(protectedPage){
      const content=document.getElementById('protected-content'); if(content){content.hidden=true;content.replaceChildren();}
      const workspace=document.getElementById('workspace'); if(workspace)workspace.hidden=true;
      const draft=document.getElementById('backup-code-text'); if(draft)draft.value='';
      location.replace('./index.html');
    }
  }
  function armExpiry() {
    clearTimeout(expiryTimer);
    const s=session();
    if(!s){if(protectedPage)expire();return;}
    const remaining=deadline(s)-Date.now();
    if(remaining<=0){expire();return;}
    expiryTimer=setTimeout(armExpiry,remaining);
  }
  function save(data) {sessionStorage.setItem(sessionKey,JSON.stringify({access_token:data.access_token,expires_at:data.expires_at}));armExpiry();}
  window.addEventListener('pageshow',armExpiry);
  window.addEventListener('focus',armExpiry);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)armExpiry();});
  armExpiry();
  async function request(action,fields={},explicitToken=undefined) {
    const access=explicitToken===undefined?token():explicitToken;
    const headers={"Content-Type":"application/json","apikey":key}; if(access) headers.Authorization="Bearer "+access;
    let response;
    try { response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({action,...fields}),cache:"no-store"}); }
    catch {throw new Error("Can't connect. Please try again.");}
    let data; try { data=await response.json(); } catch {throw new Error("Authentication service is unavailable.");}
    if(!response.ok) {if(response.status===401 && access && explicitToken===undefined) logout(); const err=new Error(data.error||"Request failed.");err.status=response.status;throw err;}
    if(access && explicitToken===undefined && !token()){expire();const err=new Error("Sign in again.");err.status=401;throw err;}
    return data;
  }
  async function login(username,password) {const data=await request("login",{username,password},null);save(data);return data.account;}
  return Object.freeze({request,login,logout,token});
})();
