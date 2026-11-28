const grid=document.querySelector("#leader-grid"), search=document.querySelector("#search");
let leaders=[];
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){const q=(search.value||"").toLowerCase();const rows=leaders.filter(x=>[x.name,x.position,x.region].join(" ").toLowerCase().includes(q));
grid.innerHTML=rows.length?rows.map(x=>`<a class="leader-card" href="/profile.html?id=${x.id}"><div class="portrait">${x.photo?`<img src="${esc(x.photo)}" alt="${esc(x.name)}">`:"<span>TP</span>"}</div><div class="cardbody"><small>${esc(x.category||"LEADERS PROFILE")}</small><h3>${esc(x.name)}</h3><p>${esc(x.position)}${x.region?" · "+esc(x.region):""}</p><span class="read">Soma wasifu ↗</span></div></a>`).join(""):`<p class="muted">Hakuna wasifu uliochapishwa kwa sasa. Wasifu utaonekana hapa baada ya msimamizi kuuchapisha.</p>`;}
fetch("/api/leaders").then(r=>r.json()).then(d=>{leaders=d;render()}).catch(()=>grid.textContent="Imeshindikana kupakia taarifa.");
search.addEventListener("input",render);document.querySelector("#year").textContent=new Date().getFullYear();
