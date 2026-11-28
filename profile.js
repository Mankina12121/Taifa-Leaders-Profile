const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const id=new URLSearchParams(location.search).get("id");const root=document.querySelector("#profile");
const labels={completed:"Umekamilika",ongoing:"Unaendelea",planned:"Umepangwa / ahadi"};
fetch("/api/leader/"+encodeURIComponent(id||"")).then(async r=>{if(!r.ok)throw Error("Wasifu haujapatikana.");return r.json()}).then(({leader:l,projects})=>{
document.title=l.name+" | TAIFA PLATFORM";
root.innerHTML=`<a class="back" href="/#leaders">← Rudi kwa viongozi</a><section class="profilehero">${l.photo?`<img src="${esc(l.photo)}" alt="${esc(l.name)}">`:""}<div><div class="eyebrow green">LEADERS PROFILE</div><h1>${esc(l.name)}</h1><h3>${esc(l.position)} ${l.region?"· "+esc(l.region):""}</h3><p>${esc(l.category)}</p></div></section>
${section("Historia ya maisha",l.biography)}${section("Elimu",l.education)}${section("Safari ya kazi",l.career)}${section("Safari ya uongozi",l.leadership_journey)}${section("Mafanikio yaliyothibitishwa",l.achievements)}${section("Changamoto",l.challenges)}${section("Mipango na ahadi",l.plans)}
<section class="contentsection"><h2>Miradi ya maendeleo</h2>${projects.length?projects.map(p=>`<article class="project"><span class="status">${labels[p.status]||esc(p.status)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><small>${esc(p.location)} ${esc(p.year)}</small>${p.evidence?`<p><a href="${esc(p.evidence)}" target="_blank" rel="noopener">Angalia ushahidi ↗</a></p>`:""}</article>`).join(""):"<p>Hakuna miradi iliyowekwa bado.</p>"}</section>${section("Vyanzo na marejeo",l.sources)}`;
}).catch(e=>root.textContent=e.message);
function section(title,body){return body?`<section class="contentsection"><h2>${title}</h2><p>${esc(body).replace(/\n/g,"<br>")}</p></section>`:"";}
