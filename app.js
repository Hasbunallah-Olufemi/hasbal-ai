const $ = (id) => document.getElementById(id);
const promptBox = $("prompt"), messagesEl = $("messages"), welcome = $("welcome");
let chats = JSON.parse(localStorage.getItem("hasbal_chats") || "[]");
let currentId = null, busy = false;

function save(){ localStorage.setItem("hasbal_chats", JSON.stringify(chats)); renderHistory(); }
function activeChat(){ return chats.find(c => c.id === currentId); }
function newChat(){ currentId = null; messagesEl.innerHTML = ""; welcome.hidden = false; promptBox.value = ""; renderHistory(); promptBox.focus(); }
function makeChat(){ const chat={id:crypto.randomUUID(),title:"New chat",messages:[],updated:Date.now()}; chats.unshift(chat); currentId=chat.id; return chat; }
function renderHistory(){
  $("history").innerHTML="";
  chats.slice(0,30).forEach(chat=>{
    const b=document.createElement("button"); b.className="history-item"+(chat.id===currentId?" active":"");
    b.textContent=chat.title; b.title=chat.title; b.onclick=()=>openChat(chat.id); $("history").appendChild(b);
  });
}
function openChat(id){ const c=chats.find(x=>x.id===id); if(!c)return; currentId=id; messagesEl.innerHTML=""; welcome.hidden=true; c.messages.forEach(m=>addMessage(m.role,m.content)); renderHistory(); }
function addMessage(role,content){
  const row=document.createElement("div"); row.className="message "+role;
  const avatar=document.createElement("div"); avatar.className="msg-avatar"; avatar.textContent=role==="assistant"?"H":"Y";
  const bubble=document.createElement("div"); bubble.className="bubble"; bubble.textContent=content;
  if(role==="user"){row.append(bubble,avatar)}else{row.append(avatar,bubble)}
  messagesEl.appendChild(row); $("chatArea").scrollTop=$("chatArea").scrollHeight;
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
async function sendMessage(text){
  if(busy || !text.trim())return;
  if(!currentId)makeChat();
  const chat=activeChat(); const userText=text.trim();
  if(chat.messages.length===0)chat.title=userText.slice(0,34)+(userText.length>34?"…":"");
  chat.messages.push({role:"user",content:userText}); chat.updated=Date.now();
  welcome.hidden=true; addMessage("user",userText); promptBox.value=""; promptBox.style.height="auto"; save();
  busy=true; $("sendBtn").disabled=true;
  const typing=document.createElement("div"); typing.className="message assistant"; typing.innerHTML='<div class="msg-avatar">H</div><div class="typing">HASBAL AI is thinking</div>'; messagesEl.appendChild(typing); $("chatArea").scrollTop=$("chatArea").scrollHeight;
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:chat.messages.slice(-20)})});
    const data=await response.json(); typing.remove();
    if(!response.ok)throw new Error(data.error||"Something went wrong.");
    chat.messages.push({role:"assistant",content:data.reply}); chat.updated=Date.now(); addMessage("assistant",data.reply); save();
  }catch(err){typing.remove();toast(err.message||"Could not connect. Please try again.");}
  finally{busy=false;$("sendBtn").disabled=false;promptBox.focus();}
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage(promptBox.value)});
promptBox.addEventListener("input",()=>{promptBox.style.height="auto";promptBox.style.height=Math.min(promptBox.scrollHeight,150)+"px"});
promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit()}});
$("newChat").onclick=newChat;
$("clearHistory").onclick=()=>{if(confirm("Clear all saved HASBAL AI chats on this device?")){chats=[];save();newChat();}};
$("themeToggle").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("hasbal_theme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("hasbal_theme")==="light")document.body.classList.add("light");
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>{promptBox.value=b.dataset.prompt;promptBox.focus();promptBox.dispatchEvent(new Event("input"))});
$("openSidebar").onclick=()=>$("sidebar").classList.add("open");
$("closeSidebar").onclick=()=>$("sidebar").classList.remove("open");
async function checkStatus(){try{const r=await fetch("/api/status");const d=await r.json();$("statusText").textContent=d.ready?"AI connected":"Setup required";$("statusText").previousElementSibling.classList.toggle("ready",d.ready);if(!d.ready)toast("AI connection needs server setup.");}catch{$("statusText").textContent="Server unavailable";}}
renderHistory();checkStatus();


// Installable app (PWA). On supported Android browsers, show the install prompt.
let installPrompt = null;
const installBtn = $("installBtn");
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!installPrompt) {
    toast("Use your browser menu and choose Add to Home screen.");
    return;
  }
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installBtn.hidden = true;
});
window.addEventListener("appinstalled", () => {
  installBtn.hidden = true;
  toast("HASBAL AI has been installed.");
});
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
