const form=document.querySelector("#composer"), input=document.querySelector("#message"), chat=document.querySelector("#chat"), welcome=document.querySelector("#welcome"), send=document.querySelector("#send");
let messages=[];
function addBubble(role,text){const el=document.createElement("div");el.className=`bubble ${role}`;el.textContent=text;chat.appendChild(el);el.scrollIntoView({behavior:"smooth",block:"end"});return el}
async function submit(text){text=(text||input.value).trim();if(!text||send.disabled)return;welcome.hidden=true;input.value="";messages.push({role:"user",content:text});addBubble("user",text);send.disabled=true;const wait=addBubble("assistant","Andri AI sedang berpikir…");wait.classList.add("typing");
try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Permintaan gagal.");wait.classList.remove("typing");wait.textContent=data.answer;messages.push({role:"assistant",content:data.answer})}
catch(e){wait.textContent="Belum bisa terhubung: "+e.message;wait.classList.remove("typing")}
finally{send.disabled=false;input.focus()}}
form.addEventListener("submit",e=>{e.preventDefault();submit()});
input.addEventListener("input",()=>{input.style.height="auto";input.style.height=Math.min(input.scrollHeight,130)+"px"});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>submit(b.dataset.prompt)));
document.querySelector("#newChat").addEventListener("click",()=>{messages=[];chat.replaceChildren();welcome.hidden=false;input.focus()});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
