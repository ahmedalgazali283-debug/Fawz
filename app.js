/* ===== FAWZ 3.0 — app logic ===== */
const DATA = {};
const DAY_AR = ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const MON_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const $ = (s,r=document)=>r.querySelector(s);
const el = (t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const esc = s => String(s==null?"":s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

/* ---- load real data (cached by SW for offline) ---- */
async function loadAll(){
  const names = ["leagues","teams","matches","news"];
  const res = await Promise.all(names.map(async n=>{
    try{ const r = await fetch(`data/${n}.json`,{cache:"force-cache"}); return await r.json(); }
    catch(e){ return []; }
  }));
  names.forEach((n,i)=>DATA[n]=res[i]);
  DATA.teamsById = {}; (DATA.teams||[]).forEach(t=>DATA.teamsById[t.id]=t);
  DATA.leagueBySlug = {}; (DATA.leagues||[]).forEach(l=>DATA.leagueBySlug[l.slug]=l);
}

/* ---- helpers ---- */
function teamLogo(t){
  const obj = typeof t==="object"?t:(DATA.teamsById[t]||{});
  const local = obj.logo && obj.logo.startsWith("assets/") ? obj.logo : null;
  const url = local || obj.logo || "";
  const nm = esc(obj.short||obj.name||obj.abbr||"?");
  if(url) return `<img src="${esc(url)}" alt="${nm}" loading="lazy" onerror="this.outerHTML='<div class=ph>${esc((obj.abbr||'?').slice(0,3))}</div>'">`;
  return `<div class="ph">${esc((obj.abbr||obj.short||'?').slice(0,3))}</div>`;
}
function matchLeague(m){
  if(m.slug && DATA.leagueBySlug[m.slug]) return DATA.leagueBySlug[m.slug];
  const h=DATA.teamsById[m.home?.id], a=DATA.teamsById[m.away?.id];
  if(h&&a){ const c=h.leagues.filter(x=>a.leagues.includes(x)); if(c[0]) return DATA.leagueBySlug[c[0]]; }
  return m.league?{ar:m.league,en:m.league,slug:m.slug||""}:null;
}
function fmtDay(iso){ const d=new Date(iso); return `${DAY_AR[d.getDay()]} ${d.getDate()} ${MON_AR[d.getMonth()]}`; }
function fmtTime(iso){ const d=new Date(iso); return d.toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit",hour12:true}); }
function stateInfo(m){
  if(m.state==="in")  return ["live","مباشر 🔴"];
  if(m.state==="post")return ["post", m.detail||"انتهت"];
  return ["pre","لم تبدأ"];
}
function matchWatch(m){
  const lg = matchLeague(m); const slug = lg?.slug;
  const hit=[];
  for(const reg of Object.values(window.BROADCASTERS||{})){
    for(const b of reg.list){ if(slug && b.leagues.includes(slug)) hit.push(b.name); }
  }
  return [...new Set(hit)].slice(0,3);
}

/* ---- match card ---- */
function matchCard(m){
  const [cls,label]=stateInfo(m);
  const lg=matchLeague(m);
  const hs=m.home?.score, as=m.away?.score;
  const hw=m.home?.winner, aw=m.away?.winner;
  let score;
  if(m.state==="pre") score=`<div class="score"><div class="t">${fmtTime(m.date)}</div></div>`;
  else score=`<div class="score"><span class="${hw?'winner':''}">${esc(hs??'-')}</span> <span class="vs">:</span> <span class="${aw?'winner':''}">${esc(as??'-')}</span></div>`;
  const tv=(m.broadcasts&&m.broadcasts[0])?`<span class="tv">📺 ${esc(m.broadcasts[0])}</span>`:"";
  const watch=matchWatch(m);
  const watchTag = watch.length?`<span class="watch">أين أشاهد ›</span>`:"";
  const venue=m.venue?`<span>🏟️ ${esc(m.venue)}</span>`:"";
  return `
  <div class="match">
    <div class="top">
      <span class="lg">${esc(lg?lg.ar:(m.league||"مباراة"))}</span>
      <span class="state ${cls}">${esc(label)}</span>
    </div>
    <div class="teams">
      <div class="tm">${teamLogo(m.home?.id)}<span>${esc(m.home?.name||'')}</span></div>
      ${score}
      <div class="tm away">${teamLogo(m.away?.id)}<span>${esc(m.away?.name||'')}</span></div>
    </div>
    <div class="foot">${venue}${tv}${watchTag}</div>
  </div>`;
}

/* ================= VIEWS ================= */
function viewHome(){
  const now=new Date();
  const matches=(DATA.matches||[]);
  const live=matches.filter(m=>m.state==="in");
  const upcoming=matches.filter(m=>m.state==="pre").slice(0,6);
  const recent=matches.filter(m=>m.state==="post").slice(-6).reverse();
  const news=(DATA.news||[]).slice(0,6);
  const topLeagues=(DATA.leagues||[]).filter(l=>l.top).slice(0,8);

  let h=`
  <div class="hero">
    <h1>⚽ فوز — كرة القدم بين يديك</h1>
    <p>نتائج مباشرة، ترتيب، أخبار و"أين أشاهد" الرسمي لأقوى الدوريات.</p>
    <div class="chips">
      <span class="chip em">${DATA.leagues?.length||0} دوري</span>
      <span class="chip">${DATA.teams?.length||0} فريق</span>
      <span class="chip">${DATA.matches?.length||0} مباراة</span>
      <span class="chip">${DATA.news?.length||0} خبر</span>
    </div>
  </div>
  <span class="badge-data">💾 بيانات حقيقية محفوظة — تعمل بدون إنترنت</span>`;

  if(live.length){
    h+=`<div class="sec-title"><span class="bar"></span>مباريات مباشرة الآن</div><div class="grid">${live.map(matchCard).join("")}</div>`;
  }
  h+=`<div class="sec-title"><span class="bar"></span>مباريات قادمة <span class="more" data-nav="matches">الكل ›</span></div>
      <div class="grid g2">${upcoming.map(matchCard).join("")||'<div class="empty">لا مباريات قادمة</div>'}</div>`;
  h+=`<div class="sec-title"><span class="bar"></span>أحدث النتائج</div>
      <div class="grid g2">${recent.map(matchCard).join("")}</div>`;
  h+=`<div class="sec-title"><span class="bar"></span>أبرز الأخبار <span class="more" data-nav="news">الكل ›</span></div>
      <div class="grid g3">${news.map(newsCard).join("")}</div>`;
  h+=`<div class="sec-title"><span class="bar"></span>أقوى الدوريات <span class="more" data-nav="leagues">الكل ›</span></div>
      <div class="grid g2">${topLeagues.map(leagueCard).join("")}</div>`;
  h+=`<div class="foot-note">FAWZ 3.0 · البيانات من ESPN الرسمية · الشعارات محفوظة محلياً</div>`;
  return h;
}

function newsCard(n){
  const lg=DATA.leagueBySlug[n.league];
  const img=n.image?`<img class="im" src="${esc(n.image)}" loading="lazy" onerror="this.style.display='none'">`:"";
  return `<a class="news" href="${esc(n.url||'#')}" target="_blank" rel="noopener">
    ${img}
    <div class="bd">
      <h3>${esc(n.headline)}</h3>
      <p>${esc(n.desc)}</p>
      <div class="meta"><span class="lg-dot"></span>${esc(lg?lg.ar:n.league)} · ${n.published?fmtDay(n.published):""}</div>
    </div></a>`;
}

function leagueCard(l){
  const flags={eng:"🏴",esp:"🇪🇸",ita:"🇮🇹",ger:"🇩🇪",fra:"🇫🇷",ksa:"🇸🇦",uae:"🇦🇪",egy:"🇪🇬",usa:"🇺🇸",bra:"🇧🇷",arg:"🇦🇷",ned:"🇳🇱",por:"🇵🇹",tur:"🇹🇷",uefa:"🏆",mex:"🇲🇽",jpn:"🇯🇵",aus:"🇦🇺",mar:"🇲🇦",qat:"🇶🇦"};
  const key=l.slug.split(".")[0];
  const cnt=(DATA.teams||[]).filter(t=>t.leagues.includes(l.slug)).length;
  return `<div class="lg-card" data-league="${esc(l.slug)}">
    <div class="ic">${flags[key]||"⚽"}</div>
    <div><b>${esc(l.ar)}</b><small>${esc(l.countryAr||l.en)} · ${cnt} فريق</small></div>
    <span class="ar">‹</span>
  </div>`;
}

function viewMatches(){
  const matches=(DATA.matches||[]);
  const byDay={};
  matches.forEach(m=>{ const d=(m.date||"").slice(0,10); (byDay[d]=byDay[d]||[]).push(m); });
  const days=Object.keys(byDay).sort();
  let h=`<div class="sec-title"><span class="bar"></span>كل المباريات (${matches.length})</div>
    <div class="filterbar" id="dayfilter">
      <span class="fb active" data-d="all">الكل</span>
      ${days.map(d=>`<span class="fb" data-d="${d}">${fmtDay(d)}</span>`).join("")}
    </div><div id="matchlist">`;
  days.forEach(d=>{
    h+=`<div class="day-block" data-d="${d}"><div class="day-h">📅 ${fmtDay(d)}</div><div class="grid g2">${byDay[d].map(matchCard).join("")}</div></div>`;
  });
  h+=`</div>`;
  return h;
}

function viewLeagues(){
  const regions={mena:"🌍 الشرق الأوسط",europe:"🇪🇺 أوروبا",americas:"🌎 الأمريكتان",asia:"🌏 آسيا"};
  let h=`<div class="sec-title"><span class="bar"></span>الدوريات (${DATA.leagues?.length||0})</div>`;
  for(const [rk,rn] of Object.entries(regions)){
    const ls=(DATA.leagues||[]).filter(l=>l.region===rk);
    if(!ls.length)continue;
    h+=`<div class="region-h"><span>${rn}</span></div><div class="grid g2">${ls.map(leagueCard).join("")}</div>`;
  }
  return h;
}

function viewLeagueDetail(slug){
  const l=DATA.leagueBySlug[slug];
  if(!l) return `<div class="empty"><div class="big">🤷</div>الدوري غير موجود</div>`;
  const teams=(DATA.teams||[]).filter(t=>t.leagues.includes(slug));
  const matches=(DATA.matches||[]).filter(m=>matchLeague(m)?.slug===slug);
  let h=`<div class="hero"><h1>${esc(l.ar)}</h1><p>${esc(l.en)} · ${esc(l.countryAr||'')} · موسم ${l.season||''}</p>
    <div class="chips"><span class="chip em">${teams.length} فريق</span><span class="chip">${matches.length} مباراة</span></div></div>`;
  if(matches.length){
    h+=`<div class="sec-title"><span class="bar"></span>مباريات ${esc(l.ar)}</div><div class="grid g2">${matches.slice(0,10).map(matchCard).join("")}</div>`;
  }
  h+=`<div class="sec-title"><span class="bar"></span>الفرق</div><div class="grid g2">`;
  h+=teams.map(t=>`<div class="team-row">${teamLogo(t)}<div><b>${esc(t.name)}</b><small>${esc(t.abbr||'')}</small></div></div>`).join("")||'<div class="empty">—</div>';
  h+=`</div>`;
  return h;
}

function viewNews(){
  const news=(DATA.news||[]);
  return `<div class="sec-title"><span class="bar"></span>كل الأخبار (${news.length})</div>
    <div class="grid g3">${news.map(newsCard).join("")}</div>`;
}

/* ---- WATCH (أين أشاهد) ---- */
function viewWatch(){
  const B=window.BROADCASTERS||{};
  let h=`<div class="watch-head">
    <h1>📺 أين أشاهد</h1>
    <p>دليل المنصات الرسمية لمشاهدة المباريات حسب منطقتك — روابط حقيقية تعمل.</p>
    <div class="legal">🛡️ <div><b>منصات رسمية 100٪.</b> نعرض فقط القنوات والمنصات الحاصلة على حقوق البث الرسمية. لا نضيف أي روابط بث غير قانونية حفاظاً على حقوق البث وضماناً لقبول التطبيق في المتاجر.</div></div>
  </div>`;
  for(const reg of Object.values(B)){
    h+=`<div class="region-h"><span class="fl">${reg.fl}</span>${esc(reg.ar)}</div><div class="grid">`;
    h+=reg.list.map(b=>{
      const lgs=(b.leagues||[]).map(s=>DATA.leagueBySlug?.[s]?.ar).filter(Boolean).slice(0,3)
        .map(x=>`<span>${esc(x)}</span>`).join("");
      const txt=b.textDark?'color:#042014':'color:#fff';
      return `<a class="bc" href="${esc(b.url)}" target="_blank" rel="noopener">
        <div class="mark" style="background:${b.color};${txt}">${esc(b.name.slice(0,4))}</div>
        <div class="info"><b>${esc(b.ar)}</b><small>${esc(b.desc)}</small><div class="lgs">${lgs}</div></div>
        <span class="go">زيارة ›</span>
      </a>`;
    }).join("");
    h+=`</div>`;
  }
  h+=`<div class="foot-note">كل الروابط رسمية ومملوكة لأصحابها · قد تختلف الحقوق حسب بلدك</div>`;
  return h;
}

/* ================= ROUTER ================= */
const ROUTES={home:viewHome,matches:viewMatches,leagues:viewLeagues,news:viewNews,watch:viewWatch};
function render(){
  const hash=(location.hash||"#/home").replace(/^#\//,"");
  const [route,arg]=hash.split("/");
  const root=$("#app");
  let html;
  if(route==="league"&&arg) html=viewLeagueDetail(decodeURIComponent(arg));
  else html=(ROUTES[route]||viewHome)();
  root.innerHTML=html;
  window.scrollTo(0,0);
  // nav active
  document.querySelectorAll(".nav a").forEach(a=>a.classList.toggle("active",a.dataset.r===route));
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.r===(route==="league"?"leagues":route)));
  bindView();
}
function bindView(){
  document.querySelectorAll("[data-league]").forEach(e=>e.onclick=()=>location.hash=`#/league/${encodeURIComponent(e.dataset.league)}`);
  document.querySelectorAll("[data-nav]").forEach(e=>e.onclick=()=>location.hash=`#/${e.dataset.nav}`);
  const df=$("#dayfilter");
  if(df){
    df.querySelectorAll(".fb").forEach(fb=>fb.onclick=()=>{
      df.querySelectorAll(".fb").forEach(x=>x.classList.remove("active"));
      fb.classList.add("active");
      const d=fb.dataset.d;
      document.querySelectorAll(".day-block").forEach(b=>b.style.display=(d==="all"||b.dataset.d===d)?"":"none");
    });
  }
}

/* ---- offline indicator ---- */
function updateNet(){ $("#offline").classList.toggle("on",!navigator.onLine); }

/* ---- boot ---- */
async function boot(){
  await loadAll();
  render();
  window.addEventListener("hashchange",render);
  window.addEventListener("online",updateNet);
  window.addEventListener("offline",updateNet);
  updateNet();
  if("serviceWorker" in navigator){ try{ navigator.serviceWorker.register("sw.js"); }catch(e){} }
}
boot();
