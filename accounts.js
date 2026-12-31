"use strict";
const Accounts = (() => {
  const endpoint = "https://zuvvodjjcakzikonjpcv.supabase.co/functions/v1/personal-auth";
  const key = "sb_publishable_FlEfpeBZPE7h88qIwFiFvg_rLuaMsAI";
  const sessionKey = "personal_auth_session_v2";
  function token() { try { const s=JSON.parse(sessionStorage.getItem(sessionKey)||"null"); return s?.expires_at>Date.now()/1000?s.access_token:null; } catch {return null;} }
  function save(data) {sessionStorage.setItem(sessionKey,JSON.stringify({access_token:data.access_token,expires_at:data.expires_at}));}
  function logout() {sessionStorage.removeItem(sessionKey);}
  async function request(action,fields={},explicitToken=undefined) {
    const access=explicitToken===undefined?token():explicitToken;
    const headers={"Content-Type":"application/json","apikey":key}; if(access) headers.Authorization="Bearer "+access;
    let response;
    try { response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({action,...fields}),cache:"no-store"}); }
    catch {throw new Error("Can't connect. Please try again.");}
    let data; try { data=await response.json(); } catch {throw new Error("Authentication service is unavailable.");}
    if(!response.ok) {if(response.status===401 && access && explicitToken===undefined) logout(); const err=new Error(data.error||"Request failed.");err.status=response.status;throw err;}
    return data;
  }
  async function login(username,password) {const data=await request("login",{username,password},null);save(data);return data.account;}
  return Object.freeze({request,login,logout,token});
})();
