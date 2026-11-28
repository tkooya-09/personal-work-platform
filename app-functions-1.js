// Shared function declarations; loaded before app-state.js.
function _wsTeamKey(){ try{ const c=localStorage.getItem("ws:current")||"bigdata"; return c==="bigdata"?"bigdata:team":c+":team"; }catch{ return "bigdata:team"; } }
function loadTeam(){
  try{ const v=localStorage.getItem(_wsTeamKey()); if(v){ let t=JSON.parse(v); return t.map(x=>{ if(x.short) return x; const d=DEFAULT_TEAM.find(y=>y.id===x.id||y.name===x.name); return d?{...x,short:d.short}:x; }); } }catch{}
  // 빈 부서면 빅데이터팀만 기본팀, 그 외 부서는 빈 배열
  try{ const c=localStorage.getItem("ws:current")||"bigdata"; if(c!=="bigdata") return []; }catch{}
  return JSON.parse(JSON.stringify(DEFAULT_TEAM));
}
function saveTeam(){ storageWrite(_wsTeamKey(), JSON.stringify(TEAM)); if(typeof tmbLivePublish==="function")tmbLivePublish("roster"); }
function dirNormGroup(g){ g=(g||"").trim(); if(!g) return "시장"; if(g.includes("부시장"))return "부시장"; if(g.includes("부서장")||g.includes("실장")||g.includes("국장")||g.includes("과장")||g.includes("단장"))return "부서장"; if(g.includes("시장"))return "시장"; return DIRECTIVE_GROUPS.includes(g)?g:"부서장"; }
function E(taskId, date, content, owners, status){ return { id:"a_"+Math.random().toString(36).slice(2,8), createdAt:Date.now(), source:"daily", taskKind: taskId.startsWith("c")?"core":"sub", taskId, date, content, owners, status: status||"진행중" }; }
function pushAll(taskId, arr){ arr.forEach(r=>APRIL_SEED.entries.push(E(taskId, r[0], r[1], r[2], r[3]))); }
function initialOf(id){
  const t=TEAM.find(x=>x.id===id); if(!t||!t.name) return "";
  if(t.short) return t.short; // 사용자 지정 우선
  const surname=t.name[0];
  const dupCount=TEAM.filter(x=>x.name&&x.name[0]===surname).length;
  if(dupCount<=1) return surname;
  return t.name[1]||surname; // 성이 겹치면 이름 첫 자
}
function ownerPrefix(ids=[]){
  if(!ids||!ids.length) return "";
  const inits=ids.map(id=>initialOf(id)).filter(Boolean);
  if(!inits.length) return "";
  const shown = inits.length<=3 ? inits.join(",") : inits.slice(0,2).join(",")+"…";
  return `[${shown}] `;
}
function isMineSched(s){ return s.createdBy===state.me || (s.owners||[]).includes(state.me); }
function visibleSchedules(list){
  list = list||[];
  if(state.scheduleView==="mine") return list.filter(isMineSched);
  return list.filter(s=> !s.private || isMineSched(s) );
}
function evtSwatches(targetId,cur,withLbl){ cur=(cur||"").toLowerCase(); const _lb=withLbl?(loadGlobal("bigdata:evtColorLabels",{})||{}):null;
  return `<input type="hidden" id="${targetId}" value="${esc(cur)}"><div style="display:flex;gap:${withLbl?"7px":"6px"};flex-wrap:wrap;align-items:${withLbl?"flex-start":"center"};margin-top:3px">`+EVT_PALETTE.map(c=>{
    const btn=`<button type="button" class="cpick" data-cptarget="${targetId}" data-cpval="${c}" title="${c}" style="width:24px;height:24px;border-radius:50%;cursor:pointer;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.2);background:${c};${cur===c.toLowerCase()?"outline:2px solid #111;outline-offset:1px":""}"></button>`;
    if(!withLbl) return btn;
    const t=(_lb[c]||"").trim();
    return `<span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;width:34px">${btn}<span data-cplbl="${c}" title="클릭해 이 색의 라벨 입력 (예: 회의, 출장)" style="font-size:9.5px;line-height:1.15;color:${t?"#3a4450":"#b7bfc9"};font-weight:${t?"700":"400"};max-width:34px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;min-height:12px;text-align:center">${esc(t)||"＋"}</span></span>`;
  }).join("")+`</div>`; }
function evtColorPicker(cur){
  cur=cur||"";
  const sw=(c,label,isDef)=>`<button type="button" class="evt-sw" data-evtcolor="${c}" title="${esc(label)}" style="width:28px;height:28px;border-radius:50%;cursor:pointer;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25);${isDef?'background:#fff;font-size:10px;color:#555':'background:'+c};${cur===c?'outline:2px solid #111;outline-offset:1px':''}">${isDef?'기본':''}</button>`;
  return `<div class="field"><label class="field-label">색상 </label>`
    +`<input type="hidden" id="mEvtColor" value="${esc(cur)}">`
    +`<div id="mColorSeg" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:2px">`
    + sw("","기본(작성자색)",true) + EVT_COLORS.map(c=>sw(c,c,false)).join("")
    +`</div></div>`;
}
function evtColorBind(){
  document.querySelectorAll("#mColorSeg [data-evtcolor]").forEach(b=>b.onclick=()=>{ const mc=document.getElementById("mEvtColor"); if(mc) mc.value=b.dataset.evtcolor; document.querySelectorAll("#mColorSeg .evt-sw").forEach(x=>x.style.outline="none"); b.style.outline="2px solid #111"; b.style.outlineOffset="1px"; });
}
function applyTypeColor(t){
  const c=TYPE_COLORS[t]; if(!c) return;
  const mc=document.getElementById("mEvtColor"); if(mc) mc.value=c;
  document.querySelectorAll("#mColorSeg .evt-sw").forEach(x=>{
    if(x.dataset.evtcolor===c){ x.style.outline="2px solid #111"; x.style.outlineOffset="1px"; }
    else x.style.outline="none";
  });
}
function colorOf(id){ const i=TEAM.findIndex(t=>t.id===id); return MEMBER_COLORS[(i<0?0:i)%MEMBER_COLORS.length]; }
function ownerTags(ids=[]){ return ids.map(id=>`<span class="own-tag" style="background:${colorOf(id)}1a;color:${colorOf(id)};border:1px solid ${colorOf(id)}55">${nameOf(id)}</span>`).join(""); }
function gasCalColor(name){ if(!name) return "#5b3f8a"; const list=gasCalListGet(); let i=list.indexOf(name); if(i<0){ let h=0; for(const ch of String(name)) h=(h*31+ch.charCodeAt(0))>>>0; i=h; } return GCAL_COLORS[i%GCAL_COLORS.length]; }
function prefixColorOf(title){
  const m=/^\s*\[([^\]]{1,12})\]/.exec(String(title||"")); if(!m) return "";
  const tag=(m[1].split(/[,·\s]+/)[0]||"").trim(); if(!tag) return "";
  const t=TEAM.find(x=>{ const n=(x.name||"").replace(/\s/g,""); return n&&n.startsWith(tag); })
        ||TEAM.find(x=>{ const n=(x.name||"").replace(/\s/g,""); return n&&n.includes(tag); });
  if(t) return colorOf(t.id);
  let h=0; for(const ch of tag) h=(h*131+ch.charCodeAt(0))>>>0;
  return MEMBER_COLORS[(h%251)%MEMBER_COLORS.length];
}
function fmtDocDate(ds){ if(!ds) return "-"; const p=ds.split("-"); return p.length===3?`${p[0]}. ${Number(p[1])}. ${Number(p[2])}.`:ds; }
function defaultWhen(ds){ if(!ds) return "14:00~16:00"; const dt=new Date(ds+"T00:00:00"); const dw=["일","월","화","수","목","금","토"][dt.getDay()]; return `${dt.getMonth()+1}. ${dt.getDate()}.(${dw}) 14:00~16:00`; }
function downloadCSV(rows, filename){
  const csv=rows.map(r=>r.map(cell=>{const s=String(cell==null?"":cell).replace(/"/g,'""');return /[",\n]/.test(s)?`"${s}"`:s;}).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function downloadTXT(text, filename){
  const blob=new Blob(["\uFEFF"+text],{type:"text/plain;charset=utf-8"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function downloadDOC(bodyHTML, filename){
  const head = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>${esc(filename)}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>
@page{size:A4;margin:1.8cm 2cm}
body{font-family:'맑은 고딕','Malgun Gothic',sans-serif;font-size:11pt;color:#000;line-height:1.6}
h1{font-size:18pt;text-align:center;margin:0 0 8pt;font-weight:800}
h2{font-size:14pt;margin:18pt 0 8pt;border-bottom:1.5pt solid #1c3d5e;padding-bottom:4pt;color:#1c3d5e}
h3{font-size:12pt;margin:12pt 0 6pt;color:#1c3d5e;font-weight:700}
table{border-collapse:collapse;width:100%;margin:8pt 0;font-size:10.5pt}
th,td{border:0.5pt solid #444;padding:5pt 7pt;text-align:center;vertical-align:middle}
th{background:#dfe7ef;font-weight:700}
.left{text-align:left}
.muted{color:#666;font-size:10pt}
.sec{margin-bottom:10pt;font-size:11pt}
.bullet{margin:2pt 0 2pt 8pt;font-size:10.5pt}
.note{color:#666;font-size:9.5pt;margin-top:2pt}
hr{border:none;border-top:1pt solid #999;margin:14pt 0}
.foot{text-align:center;font-weight:800;font-size:13pt;letter-spacing:8pt;margin-top:20pt}
</style></head><body>`;
  const tail = `</body></html>`;
  const full = head + bodyHTML + tail;
  const blob = new Blob(["\uFEFF"+full], {type:"application/msword"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function downloadWeekDoc(wk){
  const d=state.data;
  const fmt=(ds)=>{ if(!ds) return ""; const dt=new Date(ds+"T00:00:00"); const dw=["일","월","화","수","목","금","토"][dt.getDay()]; return `${dt.getFullYear()}. ${dt.getMonth()+1}. ${dt.getDate()}.(${dw})`; };
  const inWeek=(ds)=>weekKeyOf(ds).key===wk;
  const dls=(d.dailies||[]).filter(x=>inWeek(x.date)).sort((a,b)=>(a.date<b.date?-1:1));
  const scs=visibleSchedules(d.schedules).filter(x=>inWeek(x.date)).sort((a,b)=>((a.date+(a.time||""))<(b.date+(b.time||""))?-1:1));
  const ens=(d.entries||[]).filter(x=>!x._fromDaily && inWeek(x.date)).sort((a,b)=>(a.date<b.date?-1:1));
  const wkObj=(d.weeklies||[]).find(w=>w.week===wk);
  const label=wk?weekKeyOf(wk).label:wk;
  let html=`<h1>화성시 빅데이터팀 주간업무</h1><p style="text-align:center;font-size:11pt;color:#444">(${esc(label)} · ${esc(fmt(wk))} 주)</p><hr>`;
  let n=0;
  const itemHTML=(no, title, rows)=>{ let s=`<div class="sec"><h3>${no}. ${esc(title)} <span class="muted">【빅데이터팀】</span></h3>`; rows.forEach(([k,v])=>{ if(v) s+=`<div class="bullet">○ <b>${esc(k)}</b> : ${esc(v)}</div>`; }); s+=`</div>`; return s; };
  if(dls.length){ html+=`<h2>Ⅰ. 일일동향보고 (${dls.length}건)</h2>`; dls.forEach(x=>{ n++; const tk=[...d.core,...d.sub].find(c=>c.id===x.linkTask)||{}; html+=itemHTML(n, x.biz||x.title||"업무", [["일 자",fmt(x.date)],["일시/장소",[x.when,x.place].filter(Boolean).join(" / ")],["구 분",x.type||""],["주요내용",(x.content||"").replace(/\n/g," ")],["참 석",namesOf(x.owners)],["연 계 과 제", tk.no?`[${tk.no}] ${tk.name||""}`:""]]); }); }
  if(ens.length){ html+=`<h2>Ⅱ. 추진현황(과제실적) (${ens.length}건)</h2>`; ens.forEach(x=>{ n++; const tk=[...d.core,...d.sub].find(c=>c.id===x.taskId)||{}; html+=itemHTML(n, (x.content||"").replace(/\n/g," "), [["일 자",fmt(x.date)],["과 제", tk.no?`[${tk.no}] ${tk.name||""}`:""],["상 태",x.status||"진행중"],["담 당",namesOf(x.owners)]]); }); }
  if(wkObj&&wkObj.rows){ const filled=wkObj.rows.filter(r=>r.content||r.when||r.plan); if(filled.length){ html+=`<h2>Ⅲ. 주간업무 (${filled.length}건)</h2>`; filled.forEach(r=>{ n++; const c=state.data.core.find(x=>x.id===r.taskId)||{}; html+=itemHTML(n, c.name||"핵심과제", [["일시/장소",[r.when,r.place].filter(Boolean).join(" / ")],["주요내용",(r.content||"").replace(/\n/g," ")],["향후계획",(r.plan||"").replace(/\n/g," ")]]); }); } }
  if(n===0 && scs.length===0){ alert("이 주에 등록된 활동이 없습니다."); return; }
  if(scs.length){ html+=`<h2>[참고] 이 주 일정 <span class="muted">※ 주간업무 카운트 제외</span></h2><table><thead><tr><th style="width:120px">일자</th><th style="width:60px">시간</th><th style="width:70px">구분</th><th>일정</th><th>메모</th></tr></thead><tbody>`; scs.forEach(s=>{ html+=`<tr><td>${esc(fmt(s.date))}</td><td>${esc(s.time||"-")}</td><td>${esc(s.type||"")}</td><td class="left">${esc(s.title)}</td><td class="left">${esc(s.note||"").replace(/\n/g,"<br>")}</td></tr>`; }); html+=`</tbody></table>`; }
  html+=`<hr><p class="foot">화 성 시</p>`;
  downloadDOC(html, `주간업무_${label}.doc`);
}
function downloadDailyDoc(x){
  if(!x) return;
  const d=state.data;
  const fmt=(ds)=>{ if(!ds) return ""; const dt=new Date(ds+"T00:00:00"); const dw=["일","월","화","수","목","금","토"][dt.getDay()]; return `${dt.getFullYear()}. ${dt.getMonth()+1}. ${dt.getDate()}.(${dw})`; };
  const tk=[...d.core,...d.sub].find(c=>c.id===x.linkTask)||{};
  const bizName = x.biz || x.title || "";
  // 표 없이 평문 형식: 제목 + ○ 항목 나열 + 주요내용 단락
  let html = `<h1 style="text-align:center;margin:0 0 24pt">일일동향보고</h1>`;
  if(bizName){
    html += `<p style="font-size:13pt;font-weight:bold;text-align:center;margin:0 0 24pt">&lt; ${esc(bizName)} &gt;</p>`;
  }
  // 한 줄짜리 항목 ("○ 일 자 : 2026. 6. 17.(수)")
  const line = (label, value)=>{
    if(!value) return "";
    // 라벨 글자를 공백으로 늘려 정렬감 표현 (2글자→"일 자", 3글자→"참여인원" 그대로)
    const padLabel = label.length===2 ? label[0]+" "+label[1] : label;
    return `<p style="margin:0 0 8pt 0;line-height:1.8;font-size:11.5pt">○ <b>${esc(padLabel)}</b> : ${esc(value)}</p>`;
  };
  html += line("일자", fmt(x.date));
  html += line("구분", x.type||"");
  html += line("일시", x.when||"");
  html += line("장소", x.place||"");
  const participants = namesOf(x.owners);
  if(participants) html += line("참여인원", participants);
  if(tk.no) html += line("연계과제", `[${tk.no}] ${tk.name||""}`);
  // 주요내용은 별도 단락 (○ 헤더 + 들여쓰기 - 항목)
  if(x.content){
    html += `<p style="margin:14pt 0 6pt 0;line-height:1.8;font-size:11.5pt">○ <b>주 요 내 용</b></p>`;
    const lines = x.content.split("\n").map(s=>s.trim()).filter(Boolean);
    lines.forEach(ln=>{
      // 이미 - · • ※ 로 시작하면 그대로, 아니면 - 붙임
      const bullet = /^[-·•※]/.test(ln) ? ln : `- ${ln}`;
      html += `<p style="margin:0 0 5pt 22pt;line-height:1.75;font-size:11pt">${esc(bullet)}</p>`;
    });
  }
  html += `<p style="margin-top:36pt;text-align:right;color:#666;font-size:10pt">화성시 빅데이터팀 · ${esc(fmt(localDateISO(new Date())))} 작성</p>`;
  const safe=(bizName||"일일동향").replace(/[\\/:*?"<>|]/g,"_").slice(0,30);
  downloadDOC(html, `일일동향_${x.date}_${safe}.doc`);
}
function wsList(){
  try{ const v=localStorage.getItem(WS_LIST_KEY); if(v) return JSON.parse(v); }catch{}
  // 최초: 빅데이터팀이 곧 기존 데이터(bigdata: 접두)
  return [{id:"bigdata", label:"빅데이터팀"}];
}
function wsSaveList(list){ try{ localStorage.setItem(WS_LIST_KEY, JSON.stringify(list)); }catch{} }
function wsCurrent(){
  try{ const v=localStorage.getItem(WS_CUR_KEY); if(v) return v; }catch{}
  return "bigdata"; // 기본 = 기존 빅데이터팀
}
function wsSetCurrent(id){
  storageWrite(WS_CUR_KEY,id);
  state.np2EditId=null; state.np2Title=""; state.np2Body=""; state.np2Q="";
  state.np2Month=null; state.np2HistoryTop=0; state.np2PinsTop=0;
  state.np2Size=15; state.np2Color="#15212e";
  state.me=loadGlobal("bigdata:me","")||"";
}
function wsLabel(id){ const w=wsList().find(x=>x.id===id); return w?w.label:"빅데이터팀"; }
function wsKey(key){
  if(WS_GLOBAL_KEEP.includes(key)) return key;
  if(!key.startsWith("bigdata:")) return key;
  const cur = wsCurrent();
  if(cur==="bigdata") return key; // 기존 빅데이터팀 데이터 그대로
  return cur + ":" + key.substring("bigdata:".length);
}
function localDateISO(d=new Date()){
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function storageWrite(key,text){
  try{ localStorage.setItem(key,text); }
  catch(e){
    alert("저장하지 못했습니다. 입력한 내용은 화면에 남아 있습니다.\n저장 공간 또는 브라우저 저장 권한을 확인하고 다시 저장하세요.");
    throw e;
  }
}
function np2HasUnsavedDraft(){
  const n=state.np2EditId?loadNotes().find(x=>x.id===state.np2EditId):null;
  return (state.np2Title||"")!==(n?n.title||"":"") || (state.np2Body||"")!==(n?n.body||"":"") ||
    (!!n&&((state.np2Size||15)!==(Number(n.size)||15)||(state.np2Color||"#15212e")!==(n.tcolor||"#15212e")));
}
function np2CanLeaveDraft(){ return !np2HasUnsavedDraft()||confirm("저장하지 않은 메모 변경사항이 있습니다. 변경사항을 버리고 이동할까요?"); }
function validateMemoRestore(notes){
  if(!Array.isArray(notes)) throw new Error("메모 배열 형식이 아닙니다.");
  const ids=new Set();
  notes.forEach(n=>{
    if(!n||typeof n!=="object"||Array.isArray(n)||typeof n.id!=="string"||!n.id||ids.has(n.id)) throw new Error("메모 식별자가 잘못되었거나 중복되었습니다.");
    ids.add(n.id);
    for(const k of ["title","body","category"]) if(n[k]!=null&&typeof n[k]!=="string") throw new Error("메모의 "+k+" 형식이 잘못되었습니다.");
  });
  return notes;
}
function addHour(hm){ if(!hm) return "23:59"; let [h,m]=hm.split(":").map(Number); h=(h+1)%24; return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0"); }
function loadMonth(mk){
  state.months = store.get("bigdata:months", []);
  const saved = store.get("bigdata:report:"+mk, null);
  if(saved){
    state.data = saved;
  } else {
    // 새 달: 직전 달의 과제구조·지시사항·추진현황(실적)을 승계하여 누적, 달력성 데이터(일일동향·일정·주간업무)는 새로 시작
    const prevKey = (state.months||[]).filter(m=>m<mk).sort().pop();
    const prev = prevKey ? store.get("bigdata:report:"+prevKey, null) : null;
    state.data = {
      core: prev?clone(prev.core||[]):clone(DEFAULT_CORE),
      sub: prev?clone(prev.sub||[]):clone(DEFAULT_SUB),
      directives: prev?clone(prev.directives||[]):[], // 지시사항 전체 이월(누적)
      reportExtras: prev?clone(prev.reportExtras||[]):[],
      entries: prev?clone(prev.entries||[]):[], // ★ 추진현황 실적 누적 승계
      dailies:[], weeklies:[], schedules:[], memos:[], bizTasks:[], dayNotes:{}, // 달력·메모·주요업무는 월별 새로 시작
    };
  }
  for(const key of ["core","sub","entries","directives"]) if(!Array.isArray(state.data[key])) state.data[key]=[];
  if(!state.data.schedules) state.data.schedules=[];
  if(!state.data.weeklies) state.data.weeklies=[];
  if(!state.data.dailies) state.data.dailies=[];
  if(!state.data.reportExtras) state.data.reportExtras=[];
  if(!state.data.memos) state.data.memos=[];
  if(!state.data.bizTasks) state.data.bizTasks=[];
}
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function persist(){
  if(!state.data) return;
  store.set("bigdata:report:"+state.month, state.data);
  let idx=store.get("bigdata:months",[]);
  if(!idx.includes(state.month)){
    idx=[...idx,state.month].sort().reverse();
    store.set("bigdata:months",idx); state.months=idx;
  }
}
function entriesByTask(asc=false){
  const map={};
  (state.data.entries||[]).forEach(e=>{ (map[e.taskId]=map[e.taskId]||[]).push(e); });
  // asc=true → 오래된 순(월간보고), asc=false → 최신순(대시보드·핵심과제)
  Object.values(map).forEach(a=>a.sort((x,y)=> asc ? (x.date<y.date?-1:1) : (x.date<y.date?1:-1) ));
  return map;
}
function render(){
  document.title = "⭐ "+getAppTitle();
  loadMonth(state.month);
  const app = $("app");
  app.innerHTML = headerHTML() + `<main id="main">${viewHTML()}</main>` + footerHTML() + modalHTML() + (state.wsModal?wsModalHTML():"");
  bindHeader();
  bindView();
  bindModal();
  bindWsModal();
}
function rerender(){
  const app=$("app");
  app.innerHTML = headerHTML() + `<main id="main">${viewHTML()}</main>` + footerHTML() + modalHTML() + (state.wsModal?wsModalHTML():"");
  bindHeader(); bindView(); bindModal(); bindWsModal();
}
function openModal(m){ state.modal=m; rerender(); }
function closeModal(){ state.modal=null; rerender(); }
function dailyTemplate(){
  const lines = state.data.core.map(c=>`○ ${c.name.replace(/\(.*?\)/g,"").trim()}: `);
  return lines.join("\n");
}
function weeklyTemplate(){
  return ["○ 일시/장소: ", "○ 주요내용:", "  - ", "○ 향후계획: "].join("\n");
}
function autoDailyTitle(date){
  const dt=new Date(date+"T00:00:00");
  const dow=["일","월","화","수","목","금","토"][dt.getDay()];
  return `${wsLabel(wsCurrent())} 일일 주요동향 [${dt.getFullYear()}. ${dt.getMonth()+1}. ${dt.getDate()}.(${dow})]`;
}
function autoLinkFromDaily(daily){
  const created=[];
  (daily.content||"").split("\n").forEach(line=>{
    const mt=line.match(/^\s*[○•\-]\s*(.+?)\s*[:：]\s*(.+)$/);
    if(!mt) return;
    const label=mt[1].trim(), body=mt[2].trim();
    if(!body) return; // 내용 비어있으면 연동 안함
    // 라벨과 가장 잘 맞는 핵심/후순위 과제 찾기
    const all=[...state.data.core,...state.data.sub];
    let task=all.find(c=>c.name.replace(/\(.*?\)/g,"").includes(label)||label.includes(c.name.replace(/\(.*?\)/g,"").slice(0,4)));
    if(!task) task=all.find(c=>c.name.includes(label.slice(0,3)));
    if(!task) return;
    created.push({ id:uid(), createdAt:Date.now(), source:"daily", taskKind:task.id.startsWith("c")?"core":"sub", taskId:task.id, date:daily.date, content:body, owners:daily.owners&&daily.owners.length?[...daily.owners]:[state.me], status:"진행중", _fromDaily:daily.id });
  });
  return created;
}
function downloadCSV(filename, rows){
  const csv=rows.map(r=>r.map(c=>`"${String(c==null?"":c).replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function importPanelHTML(key){
  const imp=IMPORTERS[key]; if(!imp) return "";
  return `<div class="import-panel">
    <div class="import-head">📥 엑셀/CSV 가져오기 — <span style="color:#1c5d99">${imp.title}</span>
      <button class="ghost-btn" data-tpl="${key}" style="font-size:11px;padding:3px 9px;color:var(--blue)">⬇ 양식 다운로드</button>
    </div>
    <div class="drop-zone" id="dz_${key}">
      <input type="file" id="dz_${key}_f" accept=".xlsx,.xls,.csv,.tsv" hidden>
      <span class="dz-ico">⬆️</span>
      <span class="dz-txt">엑셀/CSV 파일을 여기로 <b>드래그</b>하거나 <b>클릭</b>하여 업로드</span>
    </div>
    <p class="import-hint">권장 열(첫 행): ${imp.headers.join(" · ")}${imp.hint?`<br>※ ${imp.hint}`:""}</p>
  </div>`;
}
function bindDropZone(id, onFile){
  const dz=$(id), inp=$(id+"_f"); if(!dz||!inp) return;
  dz.onclick=()=>inp.click();
  inp.onchange=e=>{ const f=e.target.files[0]; if(f) onFile(f); inp.value=""; };
  ["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{ e.preventDefault(); e.stopPropagation(); dz.classList.add("dz-over"); }));
  ["dragleave","dragend"].forEach(ev=>dz.addEventListener(ev,e=>{ e.preventDefault(); e.stopPropagation(); dz.classList.remove("dz-over"); }));
  dz.addEventListener("drop",e=>{ e.preventDefault(); e.stopPropagation(); dz.classList.remove("dz-over"); const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) onFile(f); });
}
function bindImportPanel(key){
  const imp=IMPORTERS[key]; if(!imp) return;
  const tpl=document.querySelector(`[data-tpl="${key}"]`);
  if(tpl) tpl.onclick=()=>downloadCSV(`${imp.title}_업로드양식.csv`, [imp.headers, ...(imp.sample||[])]);
  bindDropZone("dz_"+key, async(file)=>{
    const matrix=await XLImport.readFile(file); if(!matrix) return;
    const objs=XLImport.toObjects(matrix);
    if(!objs.length){ alert("데이터가 없습니다. 첫 행은 머리글(열 이름)이어야 합니다."); return; }
    const ok=imp.apply(objs);
    if(ok!==false){ alert(`「${imp.title}」 ${objs.length}행을 반영했습니다.`); rerender(); }
  });
}
function getAppTitle(){ return loadGlobal("bigdata:appTitle", null) || "별별 개인 업무 플랫폼"; }
function getAppSub(){ return loadGlobal("bigdata:appSub", null) || "전국 공무원 업무관리 플랫폼"; }
function editAppTitle(){
  const t=prompt("플랫폼 제목을 입력하세요.", getAppTitle()); if(t===null) return;
  const s=prompt("부제(소속·설명)를 입력하세요.", getAppSub()); if(s===null) return;
  saveGlobal("bigdata:appTitle", t.trim()); saveGlobal("bigdata:appSub", s.trim());
  document.title = "⭐ "+(t.trim()||"별별 개인 업무 플랫폼"); render();
}
function fmFolders(){ return loadGlobal("bigdata:fileFolders", ["기본"]); }
function fmSaveFolders(list){ saveGlobal("bigdata:fileFolders", list); }
function fileIcon(name){ const e=(String(name).split(".").pop()||"").toLowerCase();
  if(["png","jpg","jpeg","gif","webp","bmp","svg"].includes(e)) return "🖼️";
  if(e==="pdf") return "📕"; if(["doc","docx"].includes(e)) return "📘";
  if(["xls","xlsx","csv","tsv"].includes(e)) return "📊"; if(["ppt","pptx"].includes(e)) return "📙";
  if(["txt","md","json","log"].includes(e)) return "📄"; if(["zip","7z","rar"].includes(e)) return "🗜️";
  if(["hwp","hwpx"].includes(e)) return "📑"; return "📎"; }
function isTextExtractable(name){ const e=(String(name).split(".").pop()||"").toLowerCase(); return ["txt","md","json","log","csv","tsv","pdf","docx","xls","xlsx"].includes(e); }
function fmtBytes(n){ if(n==null) return "-"; if(n<1024) return n+"B"; if(n<1048576) return (n/1024).toFixed(0)+"KB"; return (n/1048576).toFixed(1)+"MB"; }
async function recToFile(rec){ const r=await fetch(rec.dataUrl); const blob=await r.blob(); return new File([blob], rec.name, {type:rec.type||blob.type||""}); }
async function extractFileText(rec){
  const e=(String(rec.name).split(".").pop()||"").toLowerCase();
  const file=await recToFile(rec);
  if(["xls","xlsx"].includes(e)){ const m=await XLImport.readFile(file); return (m||[]).map(r=>r.join("\t")).join("\n"); }
  if(["csv","tsv","txt","md","json","log"].includes(e)) return await file.text();
  if(["pdf","docx"].includes(e)) return await readDocFile(file);
  throw new Error("이 형식은 텍스트 추출을 지원하지 않습니다.");
}
function buildFilePrompt(rec, text, question){
  const q=(question&&question.trim())||"이 문서의 핵심을 5줄 이내로 요약하고, 담당자가 챙겨야 할 후속 조치사항이 있으면 항목으로 정리해줘.";
  return `다음은 공무 문서 「${rec.name}」의 내용입니다.\n\n"""\n${String(text).slice(0,12000)}\n"""\n\n[요청] ${q}`;
}
async function askClaude(promptText){
  const key=(loadGlobal("bigdata:claudeKey","")||"").trim();
  if(!key) throw new Error("먼저 Anthropic API 키를 입력하고 저장하세요.");
  const model=(loadGlobal("bigdata:claudeModel","")||"claude-sonnet-4-6").trim();
  const resp=await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{ "content-type":"application/json", "x-api-key":key, "anthropic-version":"2023-06-01", "anthropic-dangerous-direct-browser-access":"true" },
    body:JSON.stringify({ model, max_tokens:4000, messages:[{role:"user",content:promptText}] })
  });
  if(!resp.ok){ const t=await resp.text(); throw new Error("API 오류("+resp.status+"): "+t.slice(0,300)); }
  const data=await resp.json();
  return (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n") || "(빈 응답)";
}
async function geminiAutoModel(key){
  try{
    const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200",{headers:{"x-goog-api-key":key}});
    if(!r.ok) return "";
    const j=await r.json();
    const list=(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes("generateContent")).map(x=>String(x.name||"").replace(/^models\//,""));
    const bad=/image|tts|live|audio|embed|gemma|vision|thinking/i;
    const c1=list.filter(n=>/flash/i.test(n)&&!bad.test(n)&&!/preview|exp|lite|8b/i.test(n)).sort().reverse();
    const c2=list.filter(n=>/flash/i.test(n)&&!bad.test(n)).sort().reverse();
    const c3=list.filter(n=>!bad.test(n));
    return c1[0]||c2[0]||c3[0]||"";
  }catch(_){ return ""; }
}
async function askGemini(promptText){
  const key=(loadGlobal("bigdata:geminiKey","")||"").trim();
  if(!key) throw new Error("먼저 Gemini API 키를 입력하세요.");
  const call=(mdl)=>fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(mdl)+":generateContent",{
    method:"POST", headers:{"content-type":"application/json","x-goog-api-key":key},
    body:JSON.stringify({contents:[{parts:[{text:promptText}]}]})
  });
  let model=(loadGlobal("bigdata:geminiModel","")||"gemini-flash-latest").trim();
  let resp=await call(model);
  if(resp.status===404){ // 모델 단종·이름 변경 → 사용 가능한 모델 자동 탐색 후 재시도
    const picked=await geminiAutoModel(key);
    if(picked&&picked!==model){ saveGlobal("bigdata:geminiModel",picked); model=picked; resp=await call(model); }
  }
  if(!resp.ok){ const t=await resp.text(); throw new Error("Gemini API 오류("+resp.status+"): "+t.slice(0,300)); }
  const data=await resp.json();
  const parts=(((data.candidates||[])[0]||{}).content||{}).parts||[];
  return parts.map(p=>p.text||"").join("\n").trim() || "(빈 응답)";
}
async function askOpenAI(promptText){
  const key=(loadGlobal("bigdata:openaiKey","")||"").trim();
  if(!key) throw new Error("먼저 OpenAI API 키를 입력하고 저장하세요.");
  const model=(loadGlobal("bigdata:openaiModel","")||"gpt-4o-mini").trim();
  const resp=await fetch("https://api.openai.com/v1/chat/completions",{ method:"POST", headers:{ "content-type":"application/json", "authorization":"Bearer "+key },
    body:JSON.stringify({ model, messages:[{role:"user",content:promptText}], temperature:0.3 }) });
  if(!resp.ok){ const t=await resp.text(); throw new Error("OpenAI API 오류("+resp.status+"): "+t.slice(0,300)); }
  const data=await resp.json();
  return (((data.choices||[])[0]||{}).message||{}).content||"(빈 응답)";
}
async function askAI(promptText){
  const pref=loadGlobal("bigdata:aiProvider","auto"); const has=p=>!!(loadGlobal("bigdata:"+p+"Key","")||"").trim();
  if(pref==="openai"&&has("openai")) return askOpenAI(promptText);
  if(pref==="claude"&&has("claude")) return askClaude(promptText);
  if(pref==="gemini"&&has("gemini")) return askGemini(promptText);
  if(has("gemini")) return askGemini(promptText);
  if(has("claude")) return askClaude(promptText);
  if(has("openai")) return askOpenAI(promptText);
  throw new Error("NOKEY");
}
function aiEnsureKey(){
  const has=(loadGlobal("bigdata:geminiKey","")||"").trim()||(loadGlobal("bigdata:claudeKey","")||"").trim()||(loadGlobal("bigdata:openaiKey","")||"").trim();
  if(has) return true;
  const k=((typeof prompt==="function"?prompt("AI 키를 입력하세요. (현재 탭에서만 사용)\n\n■ 무료 발급 (1분 · 카드 불필요)\n1) aistudio.google.com 접속 (구글 로그인)\n2) 「Get API key」 → 「API 키 만들기」\n3) 키(AIza로 시작)를 복사해 붙여넣기\n\n※ Claude 키(sk-ant-…)·ChatGPT 키(sk-…)도 사용 가능"):"")||"").trim();
  if(!k) return false;
  if(/^sk-ant/.test(k)) saveGlobal("bigdata:claudeKey",k); else if(/^sk-/.test(k)) saveGlobal("bigdata:openaiKey",k); else saveGlobal("bigdata:geminiKey",k);
  return true;
}
function aiGather(){
  const d=state.data||{};
  const core=(d.core||[]).map(c=>`${c.no}. ${c.name}`);
  const sub=(d.sub||[]).map(c=>`${c.no}. ${c.name}`);
  const dailies=(d.dailies||[]).slice().sort((a,b)=>(a.date<b.date?1:-1));
  const dirs=(d.directives||[]).map(x=>`${x.group||""}: ${x.content||x.title||""}`.trim());
  return {d,core,sub,dailies,dirs};
}
function buildDailyDraftPrompt(){
  const g=aiGather(); const t=new Date();
  const ds=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
  const recent=g.dailies.slice(0,8).map(x=>`- [${x.date}] (${x.type||""}) ${x.biz||x.title||""} : ${(x.content||"").replace(/\n/g," ").slice(0,200)} ${x.when||""} ${x.place||""}`.trim()).join("\n")||"(최근 작성된 일일동향 없음)";
  return `당신은 화성시 빅데이터팀의 행정 보고 담당자입니다. 아래 자료를 바탕으로 오늘(${ds}) 기준 「주요 시정 일일동향 보고」 초안을 작성하세요.

[작성 지침]
- 한국 공문·보고서체(개조식, ○·- 글머리)로 간결하게.
- 항목: 사업/회의/행사명, 일시·장소, 구분, 주요내용, 향후계획.
- 자료에 없는 사실·수치는 지어내지 말고 [ ]로 보완 표시. 핵심과제와 연계되면 과제명을 함께 표기.

[핵심과제]
${g.core.join("\n")||"(없음)"}

[후순위 과제]
${g.sub.join("\n")||"(없음)"}

[오늘 일정]
${(((g.d&&g.d.schedules)||[]).filter(s=>s.date===ds).map(s=>`- ${s.time?s.time+" ":""}${s.title||""}${s.note?" ("+String(s.note).replace(/\s+/g," ").slice(0,60)+")":""}`).join("\n"))||"(오늘 등록된 일정 없음)"}

[최근 일일동향(참고)]
${recent}

[지시사항(참고)]
${g.dirs.slice(0,10).join("\n")||"(없음)"}

오늘 작성된 일일동향과 오늘 일정을 최우선 근거로 삼고, 새로운 동향이 부족하면 핵심과제 추진을 점검하는 형태로 작성하세요. 초안만 출력하세요.`;
}
function buildMonthlyDraftPrompt(){
  const g=aiGather(); const mk=state.month; const ebt=entriesByTask(true);
  let prog="";
  (g.d.core||[]).forEach(c=>{ const es=(ebt[c.id]||[]); prog+=`\n[핵심 ${c.no}. ${c.name}] 목적:${c.purpose||""}\n`+(es.length?es.map(e=>` - (${e.date}) ${(e.content||"").replace(/\n/g," ")} [${e.status||"진행중"}]`).join("\n"):" - (실적 없음)")+"\n"; });
  (g.d.sub||[]).forEach(c=>{ const es=(ebt[c.id]||[]); prog+=`\n[후순위 ${c.no}. ${c.name}]\n`+(es.length?es.map(e=>` - (${e.date}) ${(e.content||"").replace(/\n/g," ")}`).join("\n"):" - (실적 없음)")+"\n"; });
  const dailies=g.dailies.slice(0,30).map(x=>`- [${x.date}] ${x.biz||x.title||""}: ${(x.content||"").replace(/\n/g," ").slice(0,160)}`).join("\n")||"(없음)";
  return `당신은 화성시 빅데이터팀의 행정 보고 담당자입니다. 아래 ${mk} 자료를 바탕으로 「빅데이터팀 업무현황 월간보고」 요약 초안을 작성하세요.

[작성 지침]
- 한국 공문·보고서체(개조식)로, 과제별 추진실적·향후계획을 정리.
- 구성: ① 총괄 요약(3~5줄) ② 핵심과제별 추진실적 ③ 후순위 과제 ④ 다음 달 중점계획.
- 자료에 없는 수치·성과는 지어내지 말고 [ ]로 표시. 간결하게.

[과제별 실적]
${prog||"(없음)"}

[일일동향(참고)]
${dailies}

[지시사항(참고)]
${g.dirs.slice(0,15).join("\n")||"(없음)"}

초안만 출력하세요.`;
}
function aiDraftRun(title, prompt, adoptFn){
  if(!aiEnsureKey()) return;
  const old=document.getElementById("ai-draft-ov"); if(old) old.remove();
  const ov=document.createElement("div"); ov.id="ai-draft-ov"; ov.className="ai-ov";
  ov.innerHTML=`<div class="ai-modal">
    <div class="ai-mh"><b>🤖 ${esc(title)}</b><button class="tt-ic" id="aiClose" style="margin-left:auto">✕</button></div>
    <div class="ai-mbody">
      <div id="aiStatus" class="ai-status">초안을 생성하는 중입니다… (10~20초 정도 걸릴 수 있습니다)</div>
      <textarea id="aiOut" class="ai-out" placeholder="생성된 초안이 여기에 표시됩니다." style="display:none"></textarea>
      <p class="hint-sm" id="aiNote" style="display:none;margin:6px 2px 0">※ AI가 생성한 초안입니다. 사실·수치는 반드시 확인 후 보고에 사용하세요. [ ] 표시는 보완이 필요한 부분입니다.</p>
    </div>
    <div class="ai-mfoot">
      <button class="ghost-btn" id="aiRegen" style="display:none">↻ 다시 생성</button>
      <button class="ghost-btn" id="aiCopy" style="display:none">📋 복사</button>
      ${adoptFn?`<button class="cta" id="aiAdopt" style="display:none;background:#2b8a3e">📥 일일동향보고로 등록</button>`:""}
      <button class="cta" id="aiCloseBtn" style="margin-left:auto">닫기</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.querySelector("#aiClose").onclick=close;
  ov.querySelector("#aiCloseBtn").onclick=close;
  ov.addEventListener("click",e=>{ if(e.target===ov) close(); });
  const run=async()=>{
    const st=ov.querySelector("#aiStatus"), out=ov.querySelector("#aiOut"), note=ov.querySelector("#aiNote"), copy=ov.querySelector("#aiCopy"), regen=ov.querySelector("#aiRegen"), adopt=ov.querySelector("#aiAdopt");
    st.style.display="block"; st.textContent="초안을 생성하는 중입니다… (10~20초 정도 걸릴 수 있습니다)"; out.style.display="none"; note.style.display="none"; copy.style.display="none"; regen.style.display="none"; if(adopt) adopt.style.display="none";
    try{ const res=await askAI(prompt); out.value=res; out.style.display="block"; note.style.display="block"; st.style.display="none"; copy.style.display="inline-block"; regen.style.display="inline-block"; if(adopt) adopt.style.display="inline-block"; }
    catch(err){ st.textContent="⚠ 생성 실패: "+((err&&err.message)||err); regen.style.display="inline-block"; }
  };
  ov.querySelector("#aiCopy").onclick=()=>{ const out=ov.querySelector("#aiOut"); try{ out.select(); }catch(e){} try{ navigator.clipboard.writeText(out.value); }catch(e){} const b=ov.querySelector("#aiCopy"); b.textContent="✓ 복사됨"; setTimeout(()=>{b.textContent="📋 복사";},1200); };
  const adoptBtn=ov.querySelector("#aiAdopt"); if(adoptBtn&&adoptFn) adoptBtn.onclick=()=>{ const out=ov.querySelector("#aiOut"); const t=(out&&out.value||"").trim(); if(!t){ alert("등록할 내용이 없습니다."); return; } adoptFn(t); close(); };
  ov.querySelector("#aiRegen").onclick=run;
  run();
}
function filesHTML(){
  const folders=fmFolders();
  const cur=state.fileFolder||folders[0]||"기본";
  const ai=state.fileAI||{};
  const keySet=!!(loadGlobal("bigdata:claudeKey","")||"").trim();
  const model=(loadGlobal("bigdata:claudeModel","")||"claude-sonnet-4-6");
  return `<div class="view">
    ${sectionTitle("파일관리","폴더·파일 보관 + Claude 분석")}
    <div class="fm-wrap">
      <div class="fm-folders">
        <div style="font-size:11.5px;font-weight:700;color:#5b6472;margin-bottom:6px">📂 폴더</div>
        ${folders.map(f=>`<div class="fm-folder ${f===cur?'active':''}" data-folder="${esc(f)}">📁 ${esc(f)}</div>`).join("")}
        <button class="ghost-btn" id="fmAddFolder" style="width:100%;margin-top:8px;font-size:11.5px;padding:6px;color:var(--green)">＋ 폴더 추가</button>
        ${folders.length>1?`<button class="ghost-btn" id="fmDelFolder" style="width:100%;margin-top:4px;font-size:11px;padding:5px;color:#c0392b">현재 폴더 삭제</button>`:""}
      </div>
      <div>
        <div class="import-panel" style="margin-top:0">
          <div class="import-head">⬆️ 「${esc(cur)}」 폴더에 업로드</div>
          <div class="drop-zone" id="dz_files">
            <input type="file" id="dz_files_f" multiple hidden>
            <span class="dz-ico">⬆️</span>
            <span class="dz-txt">파일을 여기로 <b>드래그</b>하거나 <b>클릭</b>하여 업로드 (여러 개 가능)</span>
          </div>
          <p class="import-hint">모든 형식 가능 · 파일당 권장 25MB 이하 · 저장 위치: 이 브라우저(부서별 분리)</p>
        </div>
        <div id="fm-files" class="fm-files"><p class="empty" style="grid-column:1/-1">불러오는 중…</p></div>
      </div>
    </div>

    <div class="ai-panel">
      <div class="import-head" style="color:#5a3fa0">🤖 Claude 연동 — 문서 요약·분석<span class="ai-star" title="AI 기능">★</span></div>
      <div class="ai-warn">⚠️ <b>보안 안내</b> — 이 기능은 입력한 API 키를 <b>이 브라우저에만</b> 저장하고, 분석 시 <b>파일 내용을 외부(Anthropic) 서버로 전송</b>합니다. 개인정보·비공개 공무 자료는 기관 보안지침을 따르고, 망분리·민감자료는 아래 <b>‘프롬프트 복사’</b> 방식(키 불필요)을 사용하세요.</div>
      <div class="row2">
        <div class="field"><label class="field-label">Anthropic API 키 ${keySet?'<span style="color:#2b8a3e">● 저장됨</span>':'<span style="color:#c0392b">미설정</span>'}</label>
          <div style="display:flex;gap:6px"><input class="inp" id="aiKey" type="password" placeholder="sk-ant-..." style="flex:1"><button class="ghost-btn" id="aiKeySave" style="padding:6px 12px;color:var(--green)">저장</button>${keySet?'<button class="ghost-btn" id="aiKeyClear" style="padding:6px 10px;color:#c0392b">삭제</button>':''}</div></div>
        <div class="field"><label class="field-label">모델</label><input class="inp" id="aiModel" value="${esc(model)}" placeholder="claude-sonnet-4-6"></div>
      </div>
      ${ai.targetId?`<div class="field" style="margin-top:8px"><label class="field-label">분석 대상: <b>${esc(ai.targetName||"")}</b></label>
        <textarea class="txt" id="aiQuestion" rows="2" placeholder="요청 내용(비우면 자동 요약).">${esc(ai.question||"")}</textarea>
        <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
          <button class="cta" id="aiRun" style="padding:7px 14px;font-size:12.5px" ${ai.busy?"disabled":""}>${ai.busy?"분석 중…":"🤖 Claude에 분석 요청"}</button>
          <button class="ghost-btn" id="aiCopy" style="padding:7px 12px;font-size:12.5px;color:var(--blue)">📋 프롬프트만 복사(키 불필요)</button>
        </div>`:`<p class="import-hint" style="margin-top:8px">파일 카드의 <b>🤖</b> 버튼을 누르면 분석 대상이 선택됩니다.</p>`}
      ${ai.result?`<div class="ai-result">${esc(ai.result)}</div><button class="ghost-btn" id="aiCopyResult" style="margin-top:6px;font-size:11px;padding:4px 10px">결과 복사</button>`:""}
    </div>
  </div>`;
}
async function loadAndRenderFiles(){
  const box=$("fm-files"); if(!box) return;
  const cur=state.fileFolder||fmFolders()[0]||"기본";
  let list;
  try{ list=await FileDB.all(); }
  catch(e){ box.innerHTML=`<p class="empty" style="grid-column:1/-1;color:#c0392b">${esc(e.message)}</p>`; return; }
  const ws=wsCurrent();
  const files=list.filter(r=>r.ws===ws && r.folder===cur).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
  if(!files.length){ box.innerHTML='<p class="empty" style="grid-column:1/-1">이 폴더에 파일이 없습니다. 위에서 업로드하세요.</p>'; return; }
  box.innerHTML=files.map(r=>`<div class="fm-card">
    <div class="fm-ico">${fileIcon(r.name)}</div>
    <div class="fm-name" title="${esc(r.name)}">${esc(r.name)}</div>
    <div class="fm-meta">${fmtBytes(r.size)} · ${(r.addedAt?new Date(r.addedAt):new Date()).toLocaleDateString("ko-KR")}</div>
    <div class="fm-actions">
      <button data-fdl="${r.id}">⬇ 받기</button>
      <button data-fren="${r.id}">✎</button>
      <button data-fdel="${r.id}">🗑</button>
      ${isTextExtractable(r.name)?`<button data-fai="${r.id}" style="color:#5a3fa0;border-color:#d8cdf0">🤖</button>`:""}
    </div>
  </div>`).join("");
  // 바인딩
  files.forEach(r=>{
    const dl=box.querySelector(`[data-fdl="${r.id}"]`); if(dl) dl.onclick=()=>{ const a=document.createElement("a"); a.href=r.dataUrl; a.download=r.name; a.click(); };
    const del=box.querySelector(`[data-fdel="${r.id}"]`); if(del) del.onclick=async()=>{ if(!confirm(`「${r.name}」을(를) 삭제할까요?`))return; await FileDB.del(r.id); loadAndRenderFiles(); };
    const ren=box.querySelector(`[data-fren="${r.id}"]`); if(ren) ren.onclick=async()=>{ const nm=prompt("새 파일명", r.name); if(!nm)return; r.name=nm.trim(); await FileDB.put(r); loadAndRenderFiles(); };
    const ai=box.querySelector(`[data-fai="${r.id}"]`); if(ai) ai.onclick=()=>{ state.fileAI={targetId:r.id, targetName:r.name, question:"", result:null, busy:false}; rerender(); const p=document.querySelector(".ai-panel"); if(p) p.scrollIntoView({behavior:"smooth",block:"center"}); };
  });
}
function bindFiles(){
  // 멀티파일 업로드 바인딩
  const dz=$("dz_files"), inp=$("dz_files_f");
  const cur=state.fileFolder||fmFolders()[0]||"기본";
  const handleFiles=async(fileList)=>{
    const arr=[...fileList]; if(!arr.length) return;
    for(const file of arr){
      if(file.size>30*1048576){ alert(`「${file.name}」은(는) 30MB를 초과하여 건너뜁니다.`); continue; }
      const dataUrl=await new Promise((res,rej)=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.onerror=()=>rej(rd.error); rd.readAsDataURL(file); });
      try{ await FileDB.put({ id:uid()+"_"+Date.now(), ws:wsCurrent(), folder:cur, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now() }); }
      catch(e){ alert("저장 실패: "+e.message+"\n(브라우저 저장공간 한도일 수 있습니다.)"); }
    }
    loadAndRenderFiles();
  };
  if(dz&&inp){
    dz.onclick=()=>inp.click();
    inp.onchange=e=>{ handleFiles(e.target.files); inp.value=""; };
    ["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();dz.classList.add("dz-over");}));
    ["dragleave","dragend"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();dz.classList.remove("dz-over");}));
    dz.addEventListener("drop",e=>{e.preventDefault();e.stopPropagation();dz.classList.remove("dz-over");handleFiles(e.dataTransfer.files);});
  }
  // 폴더
  document.querySelectorAll("[data-folder]").forEach(b=>b.onclick=()=>{ state.fileFolder=b.dataset.folder; rerender(); });
  const af=$("fmAddFolder"); if(af) af.onclick=()=>{ const nm=prompt("새 폴더명"); if(!nm)return; const fs=fmFolders(); if(fs.includes(nm.trim())){alert("이미 있는 폴더입니다.");return;} fmSaveFolders([...fs,nm.trim()]); state.fileFolder=nm.trim(); rerender(); };
  const df=$("fmDelFolder"); if(df) df.onclick=async()=>{
    if(!confirm(`「${cur}」 폴더와 그 안의 파일을 모두 삭제할까요?`)) return;
    try{ const all=await FileDB.all(); for(const r of all){ if(r.ws===wsCurrent()&&r.folder===cur) await FileDB.del(r.id); } }catch(e){}
    fmSaveFolders(fmFolders().filter(f=>f!==cur)); state.fileFolder=null; rerender();
  };
  // Claude 키/모델
  const ks=$("aiKeySave"); if(ks) ks.onclick=()=>{ saveGlobal("bigdata:claudeKey",($("aiKey").value||"").trim()); saveGlobal("bigdata:claudeModel",($("aiModel").value||"claude-sonnet-4-6").trim()); alert("저장되었습니다."); rerender(); };
  const kc=$("aiKeyClear"); if(kc) kc.onclick=()=>{ if(confirm("저장된 API 키를 삭제할까요?")){ saveGlobal("bigdata:claudeKey",""); rerender(); } };
  const aq=$("aiQuestion"); if(aq) aq.oninput=e=>{ if(!state.fileAI)state.fileAI={}; state.fileAI.question=e.target.value; };
  const run=$("aiRun"); if(run) run.onclick=async()=>{
    const ai=state.fileAI||{}; if(!ai.targetId)return;
    state.fileAI.busy=true; rerender();
    try{
      const rec=await FileDB.get(ai.targetId);
      const text=await extractFileText(rec);
      const out=await askClaude(buildFilePrompt(rec, text, state.fileAI.question));
      state.fileAI.result=out;
    }catch(e){ state.fileAI.result="⚠️ "+e.message; }
    state.fileAI.busy=false; rerender();
  };
  const cp=$("aiCopy"); if(cp) cp.onclick=async()=>{
    const ai=state.fileAI||{}; if(!ai.targetId)return;
    try{ const rec=await FileDB.get(ai.targetId); const text=await extractFileText(rec); await navigator.clipboard.writeText(buildFilePrompt(rec,text,state.fileAI.question)); alert("프롬프트를 복사했습니다. Claude 대화창에 붙여넣으세요."); }
    catch(e){ alert("복사 실패: "+e.message); }
  };
  const cr=$("aiCopyResult"); if(cr) cr.onclick=async()=>{ try{ await navigator.clipboard.writeText(state.fileAI.result||""); alert("결과를 복사했습니다."); }catch(e){} };
  loadAndRenderFiles();
}
function mkDocPage(title,icon,parentId){ return {id:"pg_"+uid(),parentId:parentId||null,type:"doc",title:title||"제목 없음",icon:icon||"📄",order:Date.now(),blocks:[{id:"b_"+uid(),type:"text",text:""}]}; }
function mkDbPage(title,parentId){
  const a="pr_"+uid(),b="pr_"+uid(),c="pr_"+uid(),d="pr_"+uid();
  return {id:"pg_"+uid(),parentId:parentId||null,type:"db",title:title||"새 데이터베이스",icon:"🗂️",order:Date.now(),
    db:{ props:[{id:a,name:"이름",type:"text"},{id:b,name:"상태",type:"select",options:["할 일","진행중","완료"]},{id:c,name:"날짜",type:"date"},{id:d,name:"담당",type:"text"}],
         rows:[], view:"table", groupBy:b, dateProp:c, titleProp:a } };
}
function loadNotion(){
  let d=loadGlobal("bigdata:notion", null);
  if(!d || !d.pages || !d.pages.length){ d={pages:[ mkDocPage("시작하기","📄",null) ]}; }
  return d;
}
function saveNotion(){ try{ saveGlobal("bigdata:notion", state.nt.data); }catch(e){} }
function ntSaveSoon(){ clearTimeout(_ntSaveT); _ntSaveT=setTimeout(saveNotion,400); }
function ntInit(){ if(!state.nt){ state.nt={data:loadNotion(), pageId:null, treeOpen:new Set(), calMonth:null}; } if(!state.nt.pageId && state.nt.data.pages[0]) state.nt.pageId=state.nt.data.pages[0].id; }
function ntPage(){ return state.nt.data.pages.find(x=>x.id===state.nt.pageId); }
function ntChildren(pid){ return state.nt.data.pages.filter(p=>(p.parentId||null)===(pid||null)).sort((a,b)=>(a.order||0)-(b.order||0)); }
function ntDeletePage(id){
  const ids=new Set([id]); let grow=true;
  while(grow){ grow=false; state.nt.data.pages.forEach(p=>{ if(ids.has(p.parentId)&&!ids.has(p.id)){ids.add(p.id);grow=true;} }); }
  state.nt.data.pages=state.nt.data.pages.filter(p=>!ids.has(p.id));
  if(ids.has(state.nt.pageId)) state.nt.pageId=(state.nt.data.pages[0]||{}).id||null;
  saveNotion();
}
function notionHTML(){
  ntInit();
  return `<div class="view">
    ${sectionTitle("노션","페이지 · 블록 · 데이터베이스 워크스페이스")}
    <div class="nt-wrap">
      <div class="nt-side">
        <div class="nt-side-h">워크스페이스</div>
        <div id="nt-tree">${ntRenderTree(null,0)}</div>
        <button class="ghost-btn nt-add-root" id="ntAddPage">＋ 새 페이지</button>
        <button class="ghost-btn nt-add-root" id="ntAddDb" style="color:var(--blue)">＋ 새 데이터베이스</button>
      </div>
      <div class="nt-main" id="nt-editor"></div>
    </div>
  </div>`;
}
function ntRenderTree(parentId, depth){
  const kids=ntChildren(parentId);
  return kids.map(p=>{
    const hasKids=ntChildren(p.id).length>0;
    const open=state.nt.treeOpen.has(p.id);
    const active=p.id===state.nt.pageId;
    return `<div class="nt-page-item ${active?'active':''}" data-pg="${p.id}" style="padding-left:${6+depth*14}px">
      <span class="nt-page-twist" data-pgtwist="${p.id}">${hasKids?(open?'▾':'▸'):''}</span>
      <span class="nt-page-emoji">${p.icon||(p.type==='db'?'🗂️':'📄')}</span>
      <span class="nt-page-title">${esc(p.title||'제목 없음')}</span>
      <span class="nt-page-add" data-pgadd="${p.id}" title="하위 페이지 추가">＋</span>
    </div>${hasKids&&open?ntRenderTree(p.id,depth+1):''}`;
  }).join("");
}
function bindNotion(){
  ntInit();
  document.querySelectorAll("[data-pg]").forEach(el=>el.onclick=(e)=>{ if(e.target.matches("[data-pgtwist],[data-pgadd]"))return; state.nt.pageId=el.dataset.pg; rerender(); });
  document.querySelectorAll("[data-pgtwist]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); const id=el.dataset.pgtwist; if(state.nt.treeOpen.has(id))state.nt.treeOpen.delete(id);else state.nt.treeOpen.add(id); rerender(); });
  document.querySelectorAll("[data-pgadd]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); const np=mkDocPage("제목 없음","📄",el.dataset.pgadd); state.nt.data.pages.push(np); state.nt.treeOpen.add(el.dataset.pgadd); state.nt.pageId=np.id; saveNotion(); rerender(); });
  const ap=$("ntAddPage"); if(ap) ap.onclick=()=>{ const np=mkDocPage("제목 없음","📄",null); state.nt.data.pages.push(np); state.nt.pageId=np.id; saveNotion(); rerender(); };
  const ad=$("ntAddDb"); if(ad) ad.onclick=()=>{ const np=mkDbPage("새 데이터베이스",null); state.nt.data.pages.push(np); state.nt.pageId=np.id; saveNotion(); rerender(); };
  ntRenderEditor();
}
function ntCaretEnd(el){ try{ const r=document.createRange(); r.selectNodeContents(el); r.collapse(false); const s=window.getSelection(); s.removeAllRanges(); s.addRange(r); }catch(e){} }
function ntRenderEditor(){
  const ed=$("nt-editor"); if(!ed) return;
  const p=ntPage();
  if(!p){ ed.innerHTML='<p class="empty">왼쪽에서 페이지를 선택하거나 새로 만드세요.</p>'; return; }
  let html=`<div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div style="flex:1"><button class="nt-emoji-btn" id="ntEmoji" title="아이콘 변경">${p.icon||(p.type==='db'?'🗂️':'📄')}</button>
      <input class="nt-title-input" id="ntTitle" value="${esc(p.title||'')}" placeholder="제목 없음"></div>
      <button class="ghost-btn" id="ntDelPage" style="font-size:11.5px;padding:5px 10px;color:#c0392b">페이지 삭제</button>
    </div>`;
  if(p.type==="db") html+=ntRenderDb(p);
  else{
    let num=0;
    html+=`<div id="nt-blocks">${p.blocks.map(b=>{ if(b.type==="number"){num++;}else{num=0;} return ntBlockHTML(b,num); }).join("")}</div>
      <button class="ghost-btn" id="ntAddBlock" style="margin-top:10px;font-size:12.5px;color:#8a93a0">＋ 블록 추가</button>`;
  }
  ed.innerHTML=html;
  ntBindEditor(p);
  if(state.nt.focusId){ const el=ed.querySelector(`[data-blk="${state.nt.focusId}"] .nt-blk-content`); if(el){ el.focus(); ntCaretEnd(el); } state.nt.focusId=null; }
}
function ntBlockHTML(b,num){
  const tools=`<div class="nt-blk-tools"><button class="nt-blk-tool" data-blkadd="${b.id}" title="아래 블록 추가">＋</button><button class="nt-blk-tool" data-blkmenu="${b.id}" title="블록 메뉴">⋮</button></div>`;
  if(b.type==="divider") return `<div class="nt-block" data-blk="${b.id}">${tools}<hr class="nt-divider" style="flex:1">`+`</div>`;
  let cls="nt-blk-content";
  if(b.type==="h1")cls+=" nt-h1"; else if(b.type==="h2")cls+=" nt-h2"; else if(b.type==="h3")cls+=" nt-h3";
  const ce=`<div class="${cls}" contenteditable="true" data-blkc="${b.id}" data-ph="${b.type==='text'?'내용 입력 (⋮ 메뉴로 블록 전환)':'내용'}">${esc(b.text||"")}</div>`;
  if(b.type==="quote") return `<div class="nt-block" data-blk="${b.id}">${tools}<div class="nt-quote" style="flex:1">${ce}</div></div>`;
  if(b.type==="callout") return `<div class="nt-block" data-blk="${b.id}">${tools}<div class="nt-callout" style="flex:1"><span>💡</span>${ce}</div></div>`;
  if(b.type==="todo") return `<div class="nt-block nt-todo ${b.checked?'done':''}" data-blk="${b.id}">${tools}<input type="checkbox" data-blkchk="${b.id}" ${b.checked?'checked':''} style="margin-top:7px">${ce}</div>`;
  if(b.type==="bullet") return `<div class="nt-block" data-blk="${b.id}">${tools}<span style="padding-top:3px;width:14px;text-align:center">•</span>${ce}</div>`;
  if(b.type==="number") return `<div class="nt-block" data-blk="${b.id}">${tools}<span style="padding-top:3px;min-width:18px">${num}.</span>${ce}</div>`;
  return `<div class="nt-block" data-blk="${b.id}">${tools}${ce}</div>`;
}
function ntSyncBlocks(p){ if(p.type!=="doc")return; document.querySelectorAll("[data-blkc]").forEach(el=>{ const b=p.blocks.find(x=>x.id===el.dataset.blkc); if(b) b.text=el.innerText.replace(/\u00a0/g," "); }); }
function ntInsertAfter(p, afterId, type){ const i=p.blocks.findIndex(x=>x.id===afterId); const nb={id:"b_"+uid(),type:type||"text",text:""}; p.blocks.splice(i<0?p.blocks.length:i+1,0,nb); return nb; }
function ntCloseMenu(){ document.querySelectorAll(".nt-menu").forEach(m=>m.remove()); }
function ntBindEditor(p){
  // 제목 / 아이콘 / 삭제
  const ti=$("ntTitle"); if(ti){ ti.oninput=()=>{ p.title=ti.value; ntSaveSoon(); }; ti.onblur=()=>{ saveNotion(); const tr=$("nt-tree"); if(tr) tr.innerHTML=ntRenderTree(null,0), ntBindTreeOnly(); }; ti.onkeydown=(e)=>{ if(e.key==="Enter"){ e.preventDefault(); if(p.type==="doc"){ const el=document.querySelector('[data-blkc]'); if(el){el.focus();ntCaretEnd(el);} } } }; }
  const em=$("ntEmoji"); if(em) em.onclick=()=>{ const v=prompt("아이콘(이모지)을 입력하세요.", p.icon||"📄"); if(v===null)return; p.icon=v.trim()||p.icon; saveNotion(); rerender(); };
  const dp=$("ntDelPage"); if(dp) dp.onclick=()=>{ if(confirm(`「${p.title||'제목 없음'}」 페이지${ntChildren(p.id).length?'와 하위 페이지':''}를 삭제할까요?`)){ ntDeletePage(p.id); rerender(); } };

  if(p.type==="db"){ ntBindDb(p); return; }

  // 블록 편집
  document.querySelectorAll("[data-blkc]").forEach(el=>{
    el.oninput=()=>{ const b=p.blocks.find(x=>x.id===el.dataset.blkc); if(b){ b.text=el.innerText.replace(/\u00a0/g," "); ntSaveSoon(); } };
    el.onkeydown=(e)=>{
      const id=el.dataset.blkc;
      if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); ntSyncBlocks(p); const nb=ntInsertAfter(p,id,"text"); saveNotion(); state.nt.focusId=nb.id; ntRenderEditor(); }
      else if(e.key==="Backspace" && el.innerText.trim()===""){ const i=p.blocks.findIndex(x=>x.id===id); if(i>0){ e.preventDefault(); ntSyncBlocks(p); const prev=p.blocks[i-1]; p.blocks.splice(i,1); saveNotion(); state.nt.focusId=prev.id; ntRenderEditor(); } }
    };
  });
  document.querySelectorAll("[data-blkchk]").forEach(c=>c.onchange=()=>{ ntSyncBlocks(p); const b=p.blocks.find(x=>x.id===c.dataset.blkchk); if(b){ b.checked=c.checked; saveNotion(); ntRenderEditor(); } });
  document.querySelectorAll("[data-blkadd]").forEach(btn=>btn.onclick=()=>{ ntSyncBlocks(p); const nb=ntInsertAfter(p,btn.dataset.blkadd,"text"); saveNotion(); state.nt.focusId=nb.id; ntRenderEditor(); });
  document.querySelectorAll("[data-blkmenu]").forEach(btn=>btn.onclick=(e)=>{ e.stopPropagation(); ntOpenBlockMenu(p, btn.dataset.blkmenu, btn); });
  const ab=$("ntAddBlock"); if(ab) ab.onclick=()=>{ ntSyncBlocks(p); const last=p.blocks[p.blocks.length-1]; const nb=ntInsertAfter(p,last?last.id:null,"text"); saveNotion(); state.nt.focusId=nb.id; ntRenderEditor(); };
}
function ntBindTreeOnly(){
  document.querySelectorAll("[data-pg]").forEach(el=>el.onclick=(e)=>{ if(e.target.matches("[data-pgtwist],[data-pgadd]"))return; state.nt.pageId=el.dataset.pg; rerender(); });
  document.querySelectorAll("[data-pgtwist]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); const id=el.dataset.pgtwist; if(state.nt.treeOpen.has(id))state.nt.treeOpen.delete(id);else state.nt.treeOpen.add(id); rerender(); });
  document.querySelectorAll("[data-pgadd]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); const np=mkDocPage("제목 없음","📄",el.dataset.pgadd); state.nt.data.pages.push(np); state.nt.treeOpen.add(el.dataset.pgadd); state.nt.pageId=np.id; saveNotion(); rerender(); });
}
function ntOpenBlockMenu(p, blkId, btn){
  ntCloseMenu();
  const m=document.createElement("div"); m.className="nt-menu";
  m.innerHTML=`<div style="font-size:10.5px;color:#8a93a0;padding:4px 9px">블록 전환</div>`+
    NT_TYPES.map(([t,l])=>`<button data-tt="${t}">${l}</button>`).join("")+
    `<div style="border-top:1px solid #eef1f5;margin:4px 0"></div>`+
    `<button data-act="dup">⧉ 복제</button><button data-act="up">▲ 위로</button><button data-act="down">▼ 아래로</button><button data-act="del" style="color:#c0392b">🗑 삭제</button>`;
  document.body.appendChild(m);
  const r=btn.getBoundingClientRect(); m.style.left=Math.min(r.left,window.innerWidth-200)+"px"; m.style.top=(r.bottom+4)+"px";
  m.querySelectorAll("[data-tt]").forEach(b=>b.onclick=()=>{ ntSyncBlocks(p); const blk=p.blocks.find(x=>x.id===blkId); if(blk){ blk.type=b.dataset.tt; if(blk.type==="divider")blk.text=""; } saveNotion(); ntCloseMenu(); state.nt.focusId=blkId; ntRenderEditor(); });
  m.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{ ntSyncBlocks(p); const i=p.blocks.findIndex(x=>x.id===blkId); const a=b.dataset.act;
    if(a==="del"){ if(p.blocks.length>1) p.blocks.splice(i,1); else { p.blocks[0]={id:p.blocks[0].id,type:"text",text:""}; } }
    else if(a==="dup"){ const c=JSON.parse(JSON.stringify(p.blocks[i])); c.id="b_"+uid(); p.blocks.splice(i+1,0,c); }
    else if(a==="up"&&i>0){ const t=p.blocks[i-1]; p.blocks[i-1]=p.blocks[i]; p.blocks[i]=t; }
    else if(a==="down"&&i<p.blocks.length-1){ const t=p.blocks[i+1]; p.blocks[i+1]=p.blocks[i]; p.blocks[i]=t; }
    saveNotion(); ntCloseMenu(); ntRenderEditor(); });
  setTimeout(()=>document.addEventListener("click",ntCloseMenu,{once:true}),0);
}
function ntCellVal(row,pid){ return (row.cells&&row.cells[pid]!=null)?row.cells[pid]:""; }
function ntRenderDb(p){
  const db=p.db; const view=db.view||"table";
  const selProps=db.props.filter(x=>x.type==="select");
  const dateProps=db.props.filter(x=>x.type==="date");
  let body="";
  if(view==="table") body=ntRenderDbTable(p);
  else if(view==="board") body=ntRenderDbBoard(p);
  else body=ntRenderDbCalendar(p);
  return `<div class="nt-db-views">
      ${[["table","표"],["board","보드"],["calendar","캘린더"]].map(([v,l])=>`<button class="nt-db-view ${view===v?'active':''}" data-dbview="${v}">${l}</button>`).join("")}
      <div style="margin-left:auto;display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        ${view==="board"?`<label style="font-size:11.5px;color:#5b6472">그룹 <select class="inp inp-xs" id="dbGroupBy">${selProps.map(s=>`<option value="${s.id}" ${db.groupBy===s.id?'selected':''}>${esc(s.name)}</option>`).join("")||'<option>선택속성 없음</option>'}</select></label>`:""}
        ${view==="calendar"?`<label style="font-size:11.5px;color:#5b6472">날짜 <select class="inp inp-xs" id="dbDateProp">${dateProps.map(s=>`<option value="${s.id}" ${db.dateProp===s.id?'selected':''}>${esc(s.name)}</option>`).join("")||'<option>날짜속성 없음</option>'}</select></label>`:""}
        <button class="ghost-btn" id="dbAddRow" style="font-size:11.5px;padding:5px 10px;color:var(--green)">＋ 행</button>
        <button class="ghost-btn" id="dbAddProp" style="font-size:11.5px;padding:5px 10px;color:var(--blue)">＋ 속성</button>
      </div>
    </div>
    <div style="overflow-x:auto">${body}</div>`;
}
function ntRenderDbTable(p){
  const db=p.db;
  return `<table class="nt-db-table"><thead><tr>
    ${db.props.map(pr=>`<th>${esc(pr.name)} <button class="nt-blk-tool" data-propmenu="${pr.id}" style="font-size:11px">⋮</button></th>`).join("")}
    <th style="width:36px"></th></tr></thead>
    <tbody>${db.rows.map(row=>`<tr data-row="${row.id}">
      ${db.props.map(pr=>`<td>${ntCellInput(pr,row)}</td>`).join("")}
      <td><button class="nt-blk-tool" data-rowdel="${row.id}" style="color:#c0392b">×</button></td>
    </tr>`).join("")}</tbody></table>
    ${db.rows.length===0?'<p class="empty" style="padding:12px">행이 없습니다. 「＋ 행」으로 추가하세요.</p>':''}`;
}
function ntCellInput(pr,row){
  const v=ntCellVal(row,pr.id);
  if(pr.type==="checkbox") return `<input type="checkbox" data-cell="${pr.id}" data-row="${row.id}" ${v?'checked':''} style="margin:6px 8px">`;
  if(pr.type==="date") return `<input type="date" data-cell="${pr.id}" data-row="${row.id}" value="${esc(v)}">`;
  if(pr.type==="number") return `<input type="number" data-cell="${pr.id}" data-row="${row.id}" value="${esc(v)}">`;
  if(pr.type==="select"){ const opts=pr.options||[]; return `<select data-cell="${pr.id}" data-row="${row.id}"><option value=""></option>${opts.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join("")}</select>`; }
  return `<input type="text" data-cell="${pr.id}" data-row="${row.id}" value="${esc(v)}">`;
}
function ntRenderDbBoard(p){
  const db=p.db; const gp=db.props.find(x=>x.id===db.groupBy && x.type==="select");
  if(!gp) return '<p class="empty" style="padding:14px">보드로 보려면 ‘선택(select)’ 속성이 필요합니다. 「＋ 속성」으로 추가하세요.</p>';
  const cols=[...(gp.options||[]),"(미지정)"];
  const titleP=db.props.find(x=>x.id===db.titleProp)||db.props[0];
  return `<div class="nt-board">${cols.map(opt=>{
    const val=opt==="(미지정)"?"":opt;
    const rows=db.rows.filter(r=>(ntCellVal(r,gp.id)||"")===val);
    return `<div class="nt-board-col" data-col="${esc(val)}">
      <div class="nt-board-col-h"><span>${esc(opt)}</span><span style="color:#8a93a0">${rows.length}</span></div>
      ${rows.map(r=>`<div class="nt-board-card" draggable="true" data-card="${r.id}">${esc(ntCellVal(r,titleP.id)||"(제목 없음)")}</div>`).join("")}
      <button class="ghost-btn" data-boardadd="${esc(val)}" style="width:100%;font-size:11.5px;padding:5px;color:#8a93a0">＋ 카드</button>
    </div>`;
  }).join("")}</div>`;
}
function ntRenderDbCalendar(p){
  const db=p.db; const dp=db.props.find(x=>x.id===db.dateProp && x.type==="date");
  if(!dp) return '<p class="empty" style="padding:14px">캘린더로 보려면 ‘날짜(date)’ 속성이 필요합니다.</p>';
  const titleP=db.props.find(x=>x.id===db.titleProp)||db.props[0];
  const cm=state.nt.calMonth||(new Date().toISOString().slice(0,7));
  const [y,m]=cm.split("-").map(Number);
  const first=new Date(y,m-1,1); const start=first.getDay(); const days=new Date(y,m,0).getDate();
  const dow=["일","월","화","수","목","금","토"];
  let cells="";
  for(let i=0;i<start;i++) cells+=`<div class="nt-cal-cell" style="background:#fafbfc"></div>`;
  for(let dnum=1;dnum<=days;dnum++){
    const ds=`${y}-${String(m).padStart(2,"0")}-${String(dnum).padStart(2,"0")}`;
    const rows=db.rows.filter(r=>ntCellVal(r,dp.id)===ds);
    cells+=`<div class="nt-cal-cell" data-calday="${ds}"><div class="nt-cal-day">${dnum}</div>${rows.map(r=>`<div class="nt-cal-item" data-calrow="${r.id}">${esc(ntCellVal(r,titleP.id)||"(제목 없음)")}</div>`).join("")}</div>`;
  }
  return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
      <button class="ghost-btn" id="calPrev" style="padding:4px 10px">‹</button>
      <b style="font-size:14px">${y}년 ${m}월</b>
      <button class="ghost-btn" id="calNext" style="padding:4px 10px">›</button>
      <span class="hint-sm">날짜 칸을 클릭하면 그 날짜로 행이 추가됩니다.</span>
    </div>
    <div class="nt-cal-grid">${dow.map(d=>`<div class="nt-cal-dow">${d}</div>`).join("")}${cells}</div>`;
}
function ntBindDb(p){
  const db=p.db;
  document.querySelectorAll("[data-dbview]").forEach(b=>b.onclick=()=>{ db.view=b.dataset.dbview; saveNotion(); ntRenderEditor(); });
  const gb=$("dbGroupBy"); if(gb) gb.onchange=()=>{ db.groupBy=gb.value; saveNotion(); ntRenderEditor(); };
  const dpz=$("dbDateProp"); if(dpz) dpz.onchange=()=>{ db.dateProp=dpz.value; saveNotion(); ntRenderEditor(); };
  const ar=$("dbAddRow"); if(ar) ar.onclick=()=>{ db.rows.push({id:"row_"+uid(),cells:{}}); saveNotion(); ntRenderEditor(); };
  const apr=$("dbAddProp"); if(apr) apr.onclick=()=>{
    const name=prompt("새 속성(열) 이름"); if(!name)return;
    const type=(prompt("유형: text / number / select / date / checkbox / person","text")||"text").trim();
    const allow=["text","number","select","date","checkbox","person"]; const tp=allow.includes(type)?type:"text";
    const np={id:"pr_"+uid(),name:name.trim(),type:tp}; if(tp==="select") np.options=[];
    db.props.push(np); saveNotion(); ntRenderEditor();
  };
  // 셀 입력
  document.querySelectorAll("[data-cell]").forEach(el=>{
    const upd=()=>{ const row=db.rows.find(r=>r.id===el.dataset.row); if(!row)return; if(!row.cells)row.cells={}; row.cells[el.dataset.cell]= el.type==="checkbox"?el.checked:el.value; ntSaveSoon(); };
    if(el.type==="checkbox"||el.tagName==="SELECT"||el.type==="date") el.onchange=()=>{ upd(); if(el.tagName==="SELECT"&&db.view==="board"){} };
    else el.oninput=upd;
  });
  document.querySelectorAll("[data-rowdel]").forEach(b=>b.onclick=()=>{ db.rows=db.rows.filter(r=>r.id!==b.dataset.rowdel); saveNotion(); ntRenderEditor(); });
  document.querySelectorAll("[data-propmenu]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); ntOpenPropMenu(p,b.dataset.propmenu,b); });
  // 보드 카드 추가/드래그
  document.querySelectorAll("[data-boardadd]").forEach(b=>b.onclick=()=>{ const gp=db.props.find(x=>x.id===db.groupBy); const row={id:"row_"+uid(),cells:{}}; if(gp)row.cells[gp.id]=b.dataset.boardadd; db.rows.push(row); saveNotion(); ntRenderEditor(); });
  let dragId=null;
  document.querySelectorAll("[data-card]").forEach(c=>{ c.ondragstart=()=>{ dragId=c.dataset.card; }; });
  document.querySelectorAll("[data-col]").forEach(col=>{
    col.ondragover=(e)=>e.preventDefault();
    col.ondrop=(e)=>{ e.preventDefault(); if(!dragId)return; const gp=db.props.find(x=>x.id===db.groupBy); const row=db.rows.find(r=>r.id===dragId); if(gp&&row){ if(!row.cells)row.cells={}; row.cells[gp.id]=col.dataset.col; saveNotion(); ntRenderEditor(); } dragId=null; };
  });
  // 캘린더
  const cp=$("calPrev"); if(cp) cp.onclick=()=>{ ntCalShift(-1); };
  const cn=$("calNext"); if(cn) cn.onclick=()=>{ ntCalShift(1); };
  document.querySelectorAll("[data-calday]").forEach(cell=>cell.onclick=(e)=>{ if(e.target.matches("[data-calrow]"))return; const dp=db.props.find(x=>x.id===db.dateProp); const row={id:"row_"+uid(),cells:{}}; if(dp)row.cells[dp.id]=cell.dataset.calday; db.rows.push(row); saveNotion(); db.view="table"; ntRenderEditor(); });
}
function ntCalShift(delta){
  const cm=state.nt.calMonth||(new Date().toISOString().slice(0,7));
  let [y,m]=cm.split("-").map(Number); m+=delta; if(m<1){m=12;y--;} if(m>12){m=1;y++;}
  state.nt.calMonth=`${y}-${String(m).padStart(2,"0")}`; ntRenderEditor();
}
function ntOpenPropMenu(p,pid,btn){
  ntCloseMenu(); const db=p.db; const pr=db.props.find(x=>x.id===pid); if(!pr)return;
  const m=document.createElement("div"); m.className="nt-menu";
  m.innerHTML=`<button data-pa="rename">✎ 이름 변경</button>${pr.type==="select"?'<button data-pa="opt">＋ 선택지 추가</button>':''}<button data-pa="del" style="color:#c0392b">🗑 속성 삭제</button>`;
  document.body.appendChild(m); const r=btn.getBoundingClientRect(); m.style.left=Math.min(r.left,window.innerWidth-200)+"px"; m.style.top=(r.bottom+4)+"px";
  m.querySelectorAll("[data-pa]").forEach(b=>b.onclick=()=>{ const a=b.dataset.pa;
    if(a==="rename"){ const nn=prompt("속성 이름",pr.name); if(nn)pr.name=nn.trim(); }
    else if(a==="opt"){ const o=prompt("추가할 선택지"); if(o){ pr.options=pr.options||[]; if(!pr.options.includes(o.trim()))pr.options.push(o.trim()); } }
    else if(a==="del"){ if(db.props.length>1){ db.props=db.props.filter(x=>x.id!==pid); if(db.groupBy===pid)db.groupBy=(db.props.find(x=>x.type==="select")||{}).id; if(db.titleProp===pid)db.titleProp=db.props[0].id; } else alert("최소 1개 속성은 필요합니다."); }
    saveNotion(); ntCloseMenu(); ntRenderEditor(); });
  setTimeout(()=>document.addEventListener("click",ntCloseMenu,{once:true}),0);
}
function classifyDeptGroup(n){ n=n||"";
  if(/^(만세구|효행구|병점구|동탄구)$/.test(n)||/(읍|면)$/.test(n)||/[가-힣]\d?동$/.test(n)||/현장민원실/.test(n)) return "field";
  if(/AI|데이터|정보통신|정보화|스마트|디지털/.test(n)) return "ai";
  if(/보건|건강증진|위생|감염|의료/.test(n)) return "health";
  if(/환경|자원순환|기후|에너지|물환경|하수|맑은물|공원|녹지|산림|수질|대기|보타닉|동물보호/.test(n)) return "env";
  if(/교통|철도|대중교통|주차|물류|차량|트램|도로/.test(n)) return "traffic";
  if(/안전|재난|방재|민방위|비상|건설/.test(n)) return "safety";
  if(/도시|개발|건축|주택|토지|신도시|공동주택/.test(n)) return "city";
  if(/복지|돌봄|장애인|노인|중장년|아동|영유아|보육|저출생|성평등|가족|이주민|청년|청소년|기본사회/.test(n)) return "welfare";
  if(/경제|기업|투자|일자리|소상공인|산업|첨단|노사|농업|농정|농식품|축산|해양수산|유통|과학농업|기술보급|기술기획/.test(n)) return "econ";
  if(/문화|예술|관광|체육|교육|평생학습|도서관|문화유산|독립기념관|전국체전/.test(n)) return "culture";
  return "admin";
}
function loadDepts(){ let l=loadGlobal("bigdata:deptList",null); if(Array.isArray(l)&&l.length) return l; l=DEPT_SEED.map((name,i)=>({id:"dp_"+i,name,group:classifyDeptGroup(name)})); saveGlobal("bigdata:deptList",l); return l; }
function loadDeptVisited(){ const v=loadGlobal("bigdata:deptVisited",{}); return (v&&typeof v==="object"&&!Array.isArray(v))?v:{}; }
function saveDeptVisited(v){ try{ saveGlobal("bigdata:deptVisited",v); }catch(e){} }
function loadDeptMeta(){ const v=loadGlobal("bigdata:deptMeta",{}); return (v&&typeof v==="object"&&!Array.isArray(v))?v:{}; }
function saveDeptMeta(v){ try{ saveGlobal("bigdata:deptMeta",v); }catch(e){} }
function deptGroup(k){ return DEPT_GROUPS.find(g=>g.k===k)||DEPT_GROUPS[DEPT_GROUPS.length-1]; }
function deptStartYear(p){ const m=String(p||"").match(/\d{4}/); return m?parseInt(m[0]):9999; }
function deptVisitOrder(v){ return Object.keys(v).sort((a,b)=>{ const ya=deptStartYear(v[a].period),yb=deptStartYear(v[b].period); if(ya!==yb) return ya-yb; return (v[a].ts||0)-(v[b].ts||0); }); }
function deptRadius(n){ return Math.min(120,42+n*2.0); }
function deptPositions(depts){ const byG={}; DEPT_GROUPS.forEach(g=>byG[g.k]=[]); depts.forEach(d=>{ (byG[d.group]||byG.admin).push(d); }); const pos={}; DEPT_GROUPS.forEach(g=>{ const arr=byG[g.k]||[]; const n=arr.length; const R=deptRadius(n); arr.forEach((d,i)=>{ const ang=i*2.399963267; const r=n<=1?0:R*Math.sqrt((i+0.6)/n); pos[d.id]={x:g.cx+r*Math.cos(ang),y:g.cy+r*Math.sin(ang)}; }); }); return {pos,byG}; }
function deptListField(label, key, items, placeholder){
  const MAX=10;
  return `<div class="dept-f">${esc(label)} <span class="dept-fcount">${items.length}/${MAX}</span>
    <div class="dept-list">${items.map((v,i)=>`<div class="dept-litem"><input class="dept-in" data-dlist="${key}" data-di="${i}" value="${esc(v)}" placeholder="${esc(placeholder)}"><button class="dept-lidel" data-dldel="${key}::${i}" title="삭제">×</button></div>`).join("")}</div>
    ${items.length<MAX?`<button class="dept-ladd" data-dladd="${key}">＋ 항목 추가</button>`:'<span class="dept-fcount" style="display:block;margin-top:4px">최대 10개</span>'}</div>`;
}
function deptHTML(){
  const depts=loadDepts(),visited=loadDeptVisited(),meta=loadDeptMeta();
  const q=(state.deptQuery||"").trim(),focus=state.deptFocus||"",traceOn=!!state.deptTrace,sel=state.deptSel;
  const {pos,byG}=deptPositions(depts);
  const order=deptVisitOrder(visited);
  let bg=""; for(let i=0;i<90;i++){ const x=((i*137.5)%1000),y=((i*89.3)%640),r=(i%5===0)?1.4:0.7; bg+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" opacity="${(i%7===0)?0.45:0.16}"/>`; }
  const labels=DEPT_GROUPS.map(g=>{ const dim=(focus&&focus!==g.k)?0.28:1; const cnt=(byG[g.k]||[]).length; const R=deptRadius(cnt); return `<g opacity="${dim}" style="cursor:pointer" data-deptgrp="${g.k}"><text x="${g.cx}" y="${(g.cy-R-13).toFixed(1)}" text-anchor="middle" fill="${g.color}" font-size="15" font-weight="800" style="filter:drop-shadow(0 0 6px ${g.color})">${g.label}</text><text x="${g.cx}" y="${(g.cy-R-1).toFixed(1)}" text-anchor="middle" fill="#cdd8ea" font-size="10">${cnt}개</text></g>`; }).join("");
  const stars=depts.map(d=>{ const p=pos[d.id]; if(!p) return ""; const g=deptGroup(d.group); const isV=!!visited[d.id],isSel=sel===d.id;
    const match=!q||d.name.indexOf(q)>=0||g.label.indexOf(q)>=0; const focused=!focus||focus===d.group;
    let op=(match&&focused)?1:0.12; if(traceOn&&!isV) op=Math.min(op,0.1);
    const big=/(국|실|단|센터|소|관)$/.test(d.name); let r=big?4.2:2.8; if(isV) r=6;
    const fill=isV?"#ffd86b":g.color, glow=isV?"#ffcf4d":g.color; const X=p.x.toFixed(1),Y=p.y.toFixed(1);
    return `<g class="dept-star" data-deptstar="${d.id}" style="cursor:pointer" opacity="${op}"><circle cx="${X}" cy="${Y}" r="${r}" fill="${fill}" style="filter:drop-shadow(0 0 ${isV?7:4}px ${glow})"/>${isSel?`<circle cx="${X}" cy="${Y}" r="${r+4}" fill="none" stroke="#fff" stroke-width="1.5"/>`:""}${isV?`<circle cx="${X}" cy="${Y}" r="${r+3}" fill="none" stroke="#ffd86b" stroke-width="1" opacity="0.55"/>`:""}</g>`; }).join("");
  let trace=""; if(traceOn&&order.length>1){ const pts=order.map(id=>pos[id]).filter(Boolean); trace=`<polyline points="${pts.map(p=>p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ")}" fill="none" stroke="#ffd86b" stroke-width="1.6" stroke-dasharray="2 4" opacity="0.85"/>`; pts.forEach((p,i)=>{ trace+=`<g><circle cx="${p.x.toFixed(1)}" cy="${(p.y-11).toFixed(1)}" r="7" fill="#1a1740" stroke="#ffd86b"/><text x="${p.x.toFixed(1)}" y="${(p.y-8).toFixed(1)}" text-anchor="middle" fill="#ffd86b" font-size="8" font-weight="700">${i+1}</text></g>`; }); }
  const svg=`<svg viewBox="0 0 1000 640" class="dept-sky" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="galaxy" cx="50%" cy="38%" r="78%"><stop offset="0%" stop-color="#272150"/><stop offset="45%" stop-color="#171436"/><stop offset="100%" stop-color="#0b0a1f"/></radialGradient><filter id="gxsoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="34"/></filter></defs><rect width="1000" height="640" fill="url(#galaxy)"/>${bg}${trace}${labels}${stars}</svg>`;
  let detail=""; const dsel=sel?depts.find(d=>d.id===sel):null;
  if(dsel){ const g=deptGroup(dsel.group),m=meta[dsel.id]||{},v=visited[dsel.id];
    let duties=Array.isArray(m.duties)?m.duties:(m.duty?String(m.duty).split(/\n/).map(s=>s.trim()).filter(Boolean):[]); if(!duties.length) duties=[""];
    let collabs=Array.isArray(m.collabs)?m.collabs:(m.collab?String(m.collab).split(/[,/·、]/).map(s=>s.trim()).filter(Boolean):[]); if(!collabs.length) collabs=[""];
    detail=`<div class="dept-detail">
      <div class="dept-detail-h"><span class="dept-dot" style="background:${g.color}"></span><b>${esc(dsel.name)}</b><span class="dept-gbadge" style="color:${g.color};border-color:${g.color}">${g.label}</span>${v?'<span class="dept-vbadge">★ 다녀온 부서</span>':""}<button class="tt-ic" id="deptClose" style="margin-left:auto">✕</button></div>
      ${deptListField("주요 업무","duties",duties,"예) 농식품 유통 활성화")}
      ${deptListField("협업 부서","collabs",collabs,"예) 농업정책과")}
      <label class="dept-f">연락처<input class="dept-in" data-dm="contact" value="${esc(m.contact||"")}" placeholder="대표 전화·내선"></label>
      <div class="dept-visit"><button class="cta" id="deptVisitToggle">${v?'★ 다녀온 부서 해제':'☆ 다녀온 부서로 표시'}</button>
        ${v?`<input class="dept-in" id="deptPeriod" value="${esc(v.period||"")}" placeholder="재직기간" style="margin-top:8px"><input class="dept-in" id="deptVnote" value="${esc(v.note||"")}" placeholder="이 부서에서의 메모(담당 업무·성과 등)" style="margin-top:6px">`:""}</div>
    </div>`;
  }
  let traceList=""; if(traceOn){ traceList=`<div class="dept-tracebox"><div class="dept-traceh">★ 나의 흔적 — 다녀온 부서 ${order.length}곳</div>${order.length?`<ol class="dept-tracelist">${order.map(id=>{const d=depts.find(x=>x.id===id); if(!d) return ""; const g=deptGroup(d.group),v=visited[id]; return `<li data-depttrace="${id}"><span class="dept-dot" style="background:${g.color}"></span><b>${esc(d.name)}</b> <span style="color:#b9b6d6">${esc(v.period||"")}</span>${v.note?`<div class="dept-tnote">${esc(v.note)}</div>`:""}</li>`;}).join("")}</ol>`:'<p style="color:#b9b6d6;font-size:12px;margin:0">아직 표시한 부서가 없습니다. 별을 클릭해 「다녀온 부서로 표시」하세요.</p>'}</div>`; }
  const chips=`<button class="dept-chip${!focus?' on':''}" data-deptgrp="">전체</button>`+DEPT_GROUPS.map(g=>`<button class="dept-chip${focus===g.k?' on':''}" data-deptgrp="${g.k}" style="${focus===g.k?`background:${g.color};border-color:${g.color};color:#10122a`:`color:${g.color}`}">${g.label}</button>`).join("");
  return `<div class="view dept-view">
    <div class="dept-head"><h2 class="dept-title">✨ 부서 별 — 나의 흔적</h2>
      <p class="dept-sub">화성시를 이루는 ${depts.length}개의 별. 기능별 별자리로 연결된 행정 생태계를 한눈에 탐색하세요. 별을 클릭해 ‘다녀온 부서’로 표시하면 나만의 흔적이 별자리로 이어집니다.</p>
      <div class="dept-controls"><input id="deptSearch" class="dept-search" placeholder="🔍 부서명·기능군 검색" value="${esc(q)}"><button class="dept-trace-btn${traceOn?' on':''}" id="deptTraceBtn">★ 나의 흔적${traceOn?' (켜짐)':''}</button></div>
      <div class="dept-chips">${chips}</div></div>
    <div class="dept-skywrap">${svg}</div>
    ${detail}${traceList}
  </div>`;
}
function bindDept(){
  document.querySelectorAll("[data-deptstar]").forEach(s=>s.onclick=()=>{ state.deptSel=s.dataset.deptstar; rerender(); });
  document.querySelectorAll("[data-deptgrp]").forEach(b=>b.onclick=()=>{ const k=b.dataset.deptgrp; state.deptFocus=(state.deptFocus===k)?"":k; rerender(); });
  const s=$("deptSearch"); if(s){ s.oninput=e=>{ state.deptQuery=e.target.value; rerender(); const n=$("deptSearch"); if(n){ n.focus(); n.setSelectionRange(n.value.length,n.value.length);} }; if(state.deptQuery){ s.focus(); s.setSelectionRange(s.value.length,s.value.length);} }
  const tb=$("deptTraceBtn"); if(tb) tb.onclick=()=>{ state.deptTrace=!state.deptTrace; rerender(); };
  const cl=$("deptClose"); if(cl) cl.onclick=()=>{ state.deptSel=null; rerender(); };
  document.querySelectorAll("[data-depttrace]").forEach(li=>li.onclick=()=>{ state.deptSel=li.dataset.depttrace; rerender(); });
  const sel=state.deptSel;
  document.querySelectorAll("[data-dm]").forEach(el=>{ el.onblur=()=>{ const m=loadDeptMeta(); m[sel]=m[sel]||{}; m[sel][el.dataset.dm]=el.value; saveDeptMeta(m); }; });
  const syncList=(key)=>{ const m=loadDeptMeta(); m[sel]=m[sel]||{}; m[sel][key]=[...document.querySelectorAll(`[data-dlist="${key}"]`)].map(e=>e.value); saveDeptMeta(m); return m; };
  document.querySelectorAll("[data-dlist]").forEach(el=>{ el.onblur=()=>{ syncList(el.dataset.dlist); }; });
  document.querySelectorAll("[data-dladd]").forEach(b=>b.onclick=()=>{ const key=b.dataset.dladd; const m=syncList(key); if((m[sel][key]||[]).length<10){ m[sel][key].push(""); saveDeptMeta(m); rerender(); } });
  document.querySelectorAll("[data-dldel]").forEach(b=>b.onclick=()=>{ const p=b.dataset.dldel.split("::"); const key=p[0], i=+p[1]; const m=syncList(key); (m[sel][key]||[]).splice(i,1); saveDeptMeta(m); rerender(); });
  const vt=$("deptVisitToggle"); if(vt) vt.onclick=()=>{ const v=loadDeptVisited(); if(v[sel]) delete v[sel]; else v[sel]={ts:Date.now(),period:"",note:""}; saveDeptVisited(v); rerender(); };
  const pp=$("deptPeriod"); if(pp) pp.onblur=()=>{ const v=loadDeptVisited(); if(v[sel]){ v[sel].period=pp.value; saveDeptVisited(v); rerender(); } };
  const vn=$("deptVnote"); if(vn) vn.onblur=()=>{ const v=loadDeptVisited(); if(v[sel]){ v[sel].note=vn.value; saveDeptVisited(v); } };
}
function gxStarPts(cx,cy,R,rot){ const ir=R*0.4; let p=""; for(let i=0;i<10;i++){ const a=(Math.PI/5)*i-Math.PI/2+(rot||0); const rad=(i%2===0)?R:ir; p+=(cx+rad*Math.cos(a)).toFixed(1)+","+(cy+rad*Math.sin(a)).toFixed(1)+" "; } return p.trim(); }
function gxLinks(stars,color){ if(!stars||stars.length<2) return ""; const seen={}; let out=""; for(let i=0;i<stars.length;i++){ let best=-1,bd=1e18; for(let j=0;j<stars.length;j++){ if(i===j)continue; const dx=stars[i].x-stars[j].x, dy=stars[i].y-stars[j].y; const d=dx*dx+dy*dy; if(d<bd){bd=d;best=j;} } if(best<0)continue; const key=i<best?i+"_"+best:best+"_"+i; if(seen[key])continue; seen[key]=1; out+=`<line x1="${stars[i].x.toFixed(1)}" y1="${stars[i].y.toFixed(1)}" x2="${stars[best].x.toFixed(1)}" y2="${stars[best].y.toFixed(1)}" stroke="${color}" stroke-width="0.6" opacity="0.32"/>`; } return `<g style="pointer-events:none">${out}</g>`; }
function gxPerimeterPoints(outline,n){ const segs=[]; let total=0; for(let i=0;i<outline.length;i++){ const A=outline[i], B=outline[(i+1)%outline.length]; const len=Math.hypot(B[0]-A[0],B[1]-A[1]); segs.push({A,B,len,acc:total}); total+=len; } const pts=[]; for(let i=0;i<n;i++){ const d=((i+0.5)/n)*total; let s=segs[segs.length-1]; for(const sg of segs){ if(d>=sg.acc && d<sg.acc+sg.len){ s=sg; break; } } const f=s.len?(d-s.acc)/s.len:0; pts.push([s.A[0]+(s.B[0]-s.A[0])*f, s.A[1]+(s.B[1]-s.A[1])*f]); } return pts; }
function loadGxBoost(){ const v=loadGlobal("bigdata:gxBoost",[]); return Array.isArray(v)?v:[]; }
function saveGxBoost(v){ try{ saveGlobal("bigdata:gxBoost",v); }catch(e){} }
function loadGxWorked(){ const v=loadGlobal("bigdata:gxWorked",[]); return Array.isArray(v)?v:[]; }
function saveGxWorked(v){ try{ saveGlobal("bigdata:gxWorked",v); }catch(e){} }
function loadGxWish(){ const v=loadGlobal("bigdata:gxWish",[]); return Array.isArray(v)?v:[]; }
function saveGxWish(v){ try{ saveGlobal("bigdata:gxWish",v); }catch(e){} }
function gxConstStory(c, wk){
  const st = c.st ? ("밤하늘에서 약 "+c.st+"개의 별로 빛나는 ") : "";
  return "「"+c.ko+"자리("+c.la+")」 — "+(c.or||"고대")+" 기원의, "+st+"별자리입니다. 당신이 거쳐온 "+wk.length+"개 부서("+wk.join("·")+")의 발자취가 이 별자리처럼 하나의 이야기로 이어집니다.";
}
function loadGxConst(){ const v=loadGlobal("bigdata:gxConst",null); return (v&&typeof v==="object")?v:null; }
function saveGxConst(v){ try{ saveGlobal("bigdata:gxConst",v); }catch(e){} }
function loadGxRoadmap(){ const v=loadGlobal("bigdata:gxRoadmap",null); return (v&&typeof v==="object")?v:null; }
function saveGxRoadmap(v){ try{ saveGlobal("bigdata:gxRoadmap",v); }catch(e){} }
function loadGxCollapsed(){ const v=loadGlobal("bigdata:gxCollapsed",{}); return (v&&typeof v==="object"&&!Array.isArray(v))?v:{}; }
function saveGxCollapsed(v){ try{ saveGlobal("bigdata:gxCollapsed",v); }catch(e){} }
function gxSmoothPath(pts){ if(!pts||pts.length<2) return ""; if(pts.length===2) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`; let d=`M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`; for(let i=0;i<pts.length-1;i++){ const p0=pts[i-1]||pts[i], p1=pts[i], p2=pts[i+1], p3=pts[i+2]||p2; const c1x=p1.x+(p2.x-p0.x)/6, c1y=p1.y+(p2.y-p0.y)/6; const c2x=p2.x-(p3.x-p1.x)/6, c2y=p2.y-(p3.y-p1.y)/6; d+=` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`; } return d; }
function gxGroupR(n){ return Math.min(104,30+Math.sqrt(n||1)*12); }
function galaxyBuildList(){
  return GALAXY_DATA.map(d=>{ const gx=GX_GROUPS.find(z=>z.k===d.group)||GX_GROUPS[0]; return {name:d.dept, group:d.group, gu:d.gu, glabel:gx.label, color:(d.group==='field'?(d.color||gx.color):gx.color), tasks:d.tasks||[], descs:d.descs||[]}; });
}
function noteType(k){ return NOTE_TYPES.find(t=>t.k===k)||NOTE_TYPES[6]; }
function docForm(k){ return DOC_FORMS.find(f=>f.k===k)||DOC_FORMS[DOC_FORMS.length-1]; }
function noteLoad(){
  let v=loadGlobal("bigdata:noteBook", null);
  if(v && Array.isArray(v.books)) return v;
  // 구버전(단일 공책) 마이그레이션
  if(v && Array.isArray(v.pages) && v.pages.length){
    const pages=v.pages.map(p=>({id:p.id||("pg_"+uid()), name:p.name, bg:p.bg||"grid", ops:(p.strokes||[]).map(s=>({kind:"stroke",...s})) }));
    return {books:[{id:"bk_"+uid(), title:"노트", type:"general", color:noteType("general").color, createdAt:Date.now(), updatedAt:Date.now(), cur:0, pages}]};
  }
  return {books:[]};
}
function noteSave(nb){ saveGlobal("bigdata:noteBook", nb); }
function noteNewPage(bg){ return {id:"pg_"+uid(), name:"", bg:bg||"grid", ops:[]}; }
function noteHTML(){
  const nb=noteLoad();
  if(state.noteView==="edit" && state.noteBook){ return noteEditHTML(nb); }
  // 표지 기본 아이콘(주제별) · 꾸미기 팔레트
  const FORM_ICON={plan:"📈",operate:"⚙️",event:"🎪",review:"🔎",brief:"📌",contest:"🏆",official:"✉️",meeting:"🗣️",report:"📊",law:"⚖️",civil:"🤝",memo:"🗒️",blank:"📄"};
  const NOTE_ICONS=["📄","📈","📊","📋","📌","🗂️","⚖️","🏆","🎪","🗣️","🤝","✉️","🔎","⚙️","💡","⭐","🚀","🏛️","📅","🔔"];
  const NOTE_COLORS=["#2d5a3d","#1c6e5a","#0e7c86","#1c5d99","#2d3e70","#5b3f8a","#8a5a00","#b0532b","#c0392b","#a03050","#5b6472","#2a3340"];
  const bookIcon=(b)=>b.icon||FORM_ICON[b.docForm]||"📄";
  // 고급 표지 카드
  const coverCard=(b)=>{ const t=noteType(b.type); const upd=b.updatedAt?new Date(b.updatedAt):null; const badge=b.docForm?docForm(b.docForm).label:(b.mode==="doc"?"공문·HWPX형":t.label); const cc=b.color||docForm(b.docForm||"blank").color;
    return `<div class="note-cover ${b.fav?'is-fav':''}" data-openbook="${b.id}" draggable="true" style="--cc:${cc}">
      <span class="note-cover-emblem" aria-hidden="true">${bookIcon(b)}</span>
      <div class="note-cover-top"><span class="note-cover-type">${esc(badge)}</span></div>
      <div class="note-cover-body">
        <span class="note-cover-ico">${bookIcon(b)}</span>
        <div class="note-cover-title">${esc(b.title||badge)}</div>
      </div>
      <div class="note-cover-foot"><span>${b.mode==="doc"?((b.docPages&&b.docPages.length?b.docPages.length:1)+"장"):((b.pages||[]).length+"p")}</span>${upd?`<span>${upd.getMonth()+1}.${upd.getDate()} 수정</span>`:""}</div>
      <div class="note-cover-acts">
        <button class="nc-act" data-favbook="${b.id}" title="${b.fav?'즐겨찾기 해제':'즐겨찾기'}">${b.fav?'★':'☆'}</button>
        <button class="nc-act" data-coveredit="${b.id}" title="표지 꾸미기(색상·아이콘·제목)">🎨</button>
        <button class="nc-act" data-dupbook="${b.id}" title="복제(같은 내용으로 새로 만들기)">⧉</button>
        <button class="nc-act danger" data-delbook="${b.id}" title="삭제">×</button>
      </div>
    </div>`; };
  // 검색·필터·정렬 적용
  const q=(state.noteQ||"").trim().toLowerCase();
  const flt=state.noteFilter||"";
  const sort=state.noteSort||"manual";
  let list=nb.books.slice();
  if(q) list=list.filter(b=>((b.title||"")+" "+docForm(b.docForm||"blank").label).toLowerCase().includes(q));
  if(flt==="__fav") list=list.filter(b=>b.fav);
  else if(flt) list=list.filter(b=>(b.docForm||"blank")===flt);
  if(sort==="name") list.sort((a,b)=>((b.fav?1:0)-(a.fav?1:0))||(a.title||"").localeCompare(b.title||"","ko"));
  else if(sort==="updated") list.sort((a,b)=>((b.fav?1:0)-(a.fav?1:0))||((b.updatedAt||0)-(a.updatedAt||0)));
  else list.sort((a,b)=>((b.fav?1:0)-(a.fav?1:0))||((a.fav&&b.fav)?((a.favOrd||0)-(b.favOrd||0)):((a.ord||0)-(b.ord||0))));
  const ordered=list;
  // 주제별 개수(필터 칩)
  const cnt={}; nb.books.forEach(b=>{ const k=b.docForm||"blank"; cnt[k]=(cnt[k]||0)+1; });
  const favN=nb.books.filter(b=>b.fav).length;
  const blockHTML=`<div class="note-shelf" data-flatshelf="1">${ordered.map(coverCard).join("")}<div class="note-cover-add" id="noteAddCard" title="새 노트북 만들기"><div class="note-add-plus">＋</div><div class="note-add-label">새 노트북</div><div class="note-add-sub">주제 선택 후 작성</div></div></div>`;
  return `<div class="view">
    ${sectionTitle("노트(서식)","노트(서식) — 공문·보고 서식 모음")}
    <div class="card" style="margin:0 0 12px;padding:12px 14px">
      <div style="font-size:13px;font-weight:800;color:#2d5a3d;margin:0 2px 9px">📄 새 서식 만들기</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">
        ${DOC_FORMS.map(f=>`<button data-newdoc="${f.k}" style="display:flex;align-items:center;gap:9px;border:1px solid var(--line);border-radius:12px;background:#fff;padding:9px 11px;cursor:pointer;text-align:left;box-shadow:0 1px 2px rgba(20,40,70,.04)">
          <span style="width:34px;height:34px;border-radius:10px;background:${f.color}14;color:${f.color};display:flex;align-items:center;justify-content:center;font-size:16px;flex:0 0 auto">${({plan:"📋",operate:"🗓",event:"🎪",review:"🔍",brief:"📝",contest:"🏆",official:"📮",meeting:"🗣",report:"📊",law:"⚖️",civil:"📞",memo:"📃",blank:"➕"})[f.k]||"📄"}</span>
          <b style="font-size:12.5px;color:#20262d;line-height:1.3">${f.label}</b>
        </button>`).join("")}
      </div>
    </div>
    ${nb.books.length?`<div class="note-tools">
      <div class="note-search"><span>🔎</span><input id="noteSearch" placeholder="제목·서식 검색" value="${esc(state.noteQ||"")}">${state.noteQ?`<button id="noteSearchClr" title="지움">×</button>`:""}</div>
      <div class="note-filters">
        <button class="note-fchip ${!state.noteFilter?'on':''}" data-nfilter="">전체 <b>${nb.books.length}</b></button>
        ${favN?`<button class="note-fchip fav ${state.noteFilter==='__fav'?'on':''}" data-nfilter="__fav">★ 즐겨찾기 <b>${favN}</b></button>`:""}
        ${DOC_FORMS.filter(f=>cnt[f.k]).map(f=>`<button class="note-fchip ${state.noteFilter===f.k?'on':''}" data-nfilter="${f.k}" style="--fc:${f.color}">${esc(f.label)} <b>${cnt[f.k]}</b></button>`).join("")}
      </div>
      <select class="note-sortsel" id="noteSort">
        <option value="manual" ${(state.noteSort||"manual")==="manual"?"selected":""}>직접 배치</option>
        <option value="updated" ${state.noteSort==="updated"?"selected":""}>최근 수정순</option>
        <option value="name" ${state.noteSort==="name"?"selected":""}>이름순</option>
      </select>
    </div>`:""}
    ${nb.books.length? blockHTML
      : `<div class="note-empty-hero"><div class="note-empty-ico">🗂️</div><div class="note-empty-t">아직 저장된 서식이 없습니다</div><div class="note-empty-s">위에서 <b>서식 주제</b>를 고르면 화성시 표준 개조식 골격이 자동으로 만들어집니다.<br>추진계획·개최계획·검토보고·공모제안 등 자주 쓰는 서식을 축적해 보세요.</div></div>`}
    ${state.noteCoverEdit?(function(){ const bk=nb.books.find(x=>x.id===state.noteCoverEdit); if(!bk) return ""; const cc=bk.color||docForm(bk.docForm||"blank").color; return `<div class="modal-overlay" id="noteCoverOv"><div class="modal" style="max-width:440px">
      <h3 class="modal-h">🎨 표지 꾸미기</h3>
      <div class="field"><label class="field-label">제목</label><input class="inp" id="ncTitle" value="${esc(bk.title||"")}" placeholder="서식 제목"></div>
      <div class="field"><label class="field-label">표지 색상</label><div class="nc-palette">${NOTE_COLORS.map(c=>`<button class="nc-swatch ${cc===c?'on':''}" data-nccolor="${c}" style="background:${c}"></button>`).join("")}</div></div>
      <div class="field"><label class="field-label">아이콘</label><div class="nc-icons">${NOTE_ICONS.map(ic=>`<button class="nc-icon ${bookIcon(bk)===ic?'on':''}" data-ncicon="${ic}">${ic}</button>`).join("")}</div></div>
      <div class="nc-preview" style="--cc:${cc}"><span class="note-cover-ico">${bookIcon(bk)}</span><b>${esc(bk.title||docForm(bk.docForm||"blank").label)}</b></div>
      <div class="modal-foot"><button class="ghost-btn" id="ncDone">완료</button></div>
    </div></div>`;})():""}
    ${state.notePick?`<div class="modal-overlay" id="notePickOverlay"><div class="modal" style="max-width:520px">
      <h3 class="modal-h">📓 새 노트북 만들기</h3>
      <div class="note-pick-sec"><div class="note-pick-t">📄 문서(공문·HWPX형) — 주제 선택</div>
        <div class="note-pick-grid">${DOC_FORMS.map(f=>`<button class="note-pick-btn" data-pickdoc="${f.k}" style="--pc:${f.color}">${esc(f.label)}</button>`).join("")}</div></div>
      <div class="modal-foot"><button class="ghost-btn" id="notePickCancel">취소</button></div>
    </div></div>`:""}
    <div style="margin-top:22px">
      <h3 class="card-h" style="margin:0 0 4px">📎 서식 자료함 </h3>
      <p class="hint-sm" style="margin:0 0 10px">자주 참고하는 표준 서식·양식 원본(PDF·HWPX)을 등록해 두고 필요할 때 열람·내려받습니다. <b style="color:#1c5d99">파일을 이 영역에 끌어다 놓으면 바로 등록</b>됩니다. (부서별 저장 · 2026년 기준)</p>
      <div class="note-shelf" id="notePdfShelf"></div>
      <input type="file" id="notePdfFile" accept="application/pdf,.pdf,.hwpx,.hwp" multiple style="display:none">
    </div>
  </div>`;
}
function noteEditHTML(nb){
  const book=nb.books.find(b=>b.id===state.noteBook); if(!book){ state.noteView="shelf"; return noteHTML(); }
  // 손글씨 노트 폐지 → 기존 필기 공책은 문서(HWPX형)로 자동 전환
  if(book.mode!=="doc"){ const t=noteType(book.type); const fk=DOC_FORMS.find(f=>f.k===book.type)?book.type:"memo"; book.mode="doc"; book.docForm=fk; if(book.doc==null) book.doc=noteDocStarterFor(fk); if(!book.color) book.color=docForm(fk).color; delete book.pages; delete book.cur; book.updatedAt=Date.now(); noteSave(nb); }
  // 단일 문서 → 여러 장(docPages) 구조로 1회 전환
  if(!Array.isArray(book.docPages)||!book.docPages.length){
    book.docPages=[{id:"pg_"+uid(), date:localDateISO(new Date()), mood:"", html:(book.doc!=null?book.doc:noteDocStarterFor(book.docForm||"memo"))}];
    delete book.doc; book.curPage=book.docPages[0].id; noteSave(nb);
  }
  if(!book.curPage || !book.docPages.some(p=>p.id===book.curPage)) book.curPage=book.docPages[book.docPages.length-1].id;
  if(book.mode==="doc") return noteDocHTML(book);
  const cur=Math.min(book.cur||0, book.pages.length-1); const page=book.pages[cur]||book.pages[0];
  const t=noteType(book.type);
  const bgOpts=[["plain","무지"],["grid","모눈"],["line","줄"],["dot","점"],["meeting","회의록 양식"],["checklist","체크리스트"]];
  return `<div class="view">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap">
      <button class="ghost-btn" id="noteBack" style="font-size:12px;padding:6px 12px">← 책장</button>
      <b style="font-size:15px;color:${book.color||t.color}">📓 ${esc(book.title||t.label)}</b>
      <span class="chip" style="background:${(book.color||t.color)}1a;color:${book.color||t.color};font-size:10.5px">${t.label}</span>
      <button class="ghost-btn" id="noteTitleEdit" style="font-size:11px;padding:4px 10px">✎ 제목</button>
    </div>
    <div class="note-wrap">
      <div class="note-toolbar">
        <div class="note-tools">
          <button class="note-tbtn ${(state.noteTool||'pen')==='pen'?'on':''}" data-notetool="pen" title="펜">✏️</button>
          <button class="note-tbtn ${state.noteTool==='hl'?'on':''}" data-notetool="hl" title="형광펜">🖍️</button>
          <button class="note-tbtn ${state.noteTool==='eraser'?'on':''}" data-notetool="eraser" title="지우개">🧽</button>
          <button class="note-tbtn ${state.noteTool==='text'?'on':''}" data-notetool="text" title="텍스트 삽입(키보드)">🔤</button>
          <button class="note-tbtn" id="noteImg" title="이미지 삽입(공문·자료 위 필기)">🖼️</button>
        </div>
        <div class="note-colors" id="noteColors">
          ${["#1c2530","#1c5d99","#c0392b","#2b8a3e","#8458e6","#e0a72b"].map(c=>`<button class="note-color ${(state.noteColor||'#1c2530')===c?'on':''}" data-notecolor="${c}" style="background:${c}"></button>`).join("")}
        </div>
        <div class="note-sizes">
          ${[2,4,7,12].map(w=>`<button class="note-tbtn sz ${(state.noteSize||4)===w?'on':''}" data-notesize="${w}" title="${w}px"><span style="display:inline-block;width:${Math.min(w+6,18)}px;height:${Math.min(w+2,14)}px;background:currentColor;border-radius:50%"></span></button>`).join("")}
        </div>
        <span class="note-sp"></span>
        <select class="note-bg" id="noteBg" title="속지">${bgOpts.map(([v,l])=>`<option value="${v}" ${page.bg===v?'selected':''}>${l}</option>`).join("")}</select>
        <button class="note-tbtn" id="noteUndo" title="실행취소">↩</button>
        <button class="note-tbtn" id="noteClear" title="페이지 지우기">🗑</button>
        <button class="note-tbtn" id="noteExport" title="이미지 저장(PNG)">⬇</button>
      </div>
      <div class="note-canvas-box">
        <canvas id="noteCanvas" width="1200" height="1650"></canvas>
        <input type="file" id="noteImgFile" accept="image/*" style="display:none">
      </div>
      <div class="note-pages">
        ${book.pages.map((p,i)=>`<button class="note-page-chip ${i===cur?'on':''}" data-notepage="${i}">${esc(p.name||('p.'+(i+1)))}</button>`).join("")}
        <button class="note-tbtn" id="notePageAdd" title="새 페이지">＋ 페이지</button>
        ${book.pages.length>1?`<button class="note-tbtn" id="notePageDel" title="현재 페이지 삭제" style="color:#c0392b">🗑 페이지</button>`:""}
        <button class="note-tbtn" id="notePageRename" title="페이지 이름">✎ 이름</button>
      </div>
    </div>
  </div>`;
}
function noteMeetingTemplate(){
  // 회의록 5페이지 기본 구성(속지=회의록 양식)
  const P=(name,bg)=>({id:"pg_"+uid(), name, bg:bg||"meeting", ops:[]});
  return [P("회의개요"),P("참석자·안건"),P("주요 논의사항","line"),P("결정사항","line"),P("향후 조치사항","checklist")];
}
function noteWorkTemplate(){
  const P=(name,bg)=>({id:"pg_"+uid(), name, bg:bg||"line", ops:[]});
  return [P("월간 일정","grid"),P("주간 할 일","checklist"),P("업무별 진행상황","line"),P("지시·보고사항","line"),P("완료 업무","checklist")];
}
function noteDiaryTemplate(){
  const P=(name,bg)=>({id:"pg_"+uid(), name, bg:bg||"dot", ops:[]});
  return [P("월간 계획","grid"),P("주간 계획","line"),P("하루 기록","line"),P("아이디어","dot")];
}
function noteCreateDoc(formKey){
  const nb=noteLoad(); const f=docForm(formKey);
  const book={id:"bk_"+uid(), title:f.label, type:"doc", mode:"doc", docForm:formKey, color:f.color, createdAt:Date.now(), updatedAt:Date.now(), doc:noteDocStarterFor(formKey)};
  nb.books.unshift(book); noteSave(nb); state.noteBook=book.id; state.noteView="edit"; rerender();
}
function noteCreateBook(typeKey){
  const nb=noteLoad(); const t=noteType(typeKey);
  if(typeKey==="doc"){
    const book={id:"bk_"+uid(), title:"새 문서", type:"doc", mode:"doc", color:t.color, createdAt:Date.now(), updatedAt:Date.now(), doc:noteDocStarter()};
    nb.books.unshift(book); noteSave(nb); state.noteBook=book.id; state.noteView="edit"; rerender(); return;
  }
  let pages;
  if(typeKey==="meeting") pages=noteMeetingTemplate();
  else if(typeKey==="report"||typeKey==="law"||typeKey==="civil") pages=[noteNewPage(t.bg)];
  else if(typeKey==="diary") pages=noteDiaryTemplate();
  else pages=[noteNewPage(t.bg)];
  const book={id:"bk_"+uid(), title:t.label, type:typeKey, color:t.color, createdAt:Date.now(), updatedAt:Date.now(), cur:0, pages};
  nb.books.unshift(book); noteSave(nb);
  state.noteBook=book.id; state.noteView="edit"; rerender();
}
function bindNote(){
  if(state.noteView!=="edit"){
    // 책장 뷰
    document.querySelectorAll("[data-newbook]").forEach(b=>b.onclick=()=>noteCreateBook(b.dataset.newbook));
    document.querySelectorAll("[data-newdoc]").forEach(b=>b.onclick=()=>noteCreateDoc(b.dataset.newdoc));
    // ＋ 새 노트북 카드 → 유형 선택 모달
    const addCard=$("noteAddCard"); if(addCard) addCard.onclick=()=>{ state.notePick=true; rerender(); };
    const pkCancel=$("notePickCancel"); if(pkCancel) pkCancel.onclick=()=>{ state.notePick=false; rerender(); };
    const pkOv=$("notePickOverlay"); if(pkOv) pkOv.onclick=(e)=>{ if(e.target===pkOv){ state.notePick=false; rerender(); } };
    document.querySelectorAll("[data-pickdoc]").forEach(b=>b.onclick=()=>{ state.notePick=false; noteCreateDoc(b.dataset.pickdoc); });
    document.querySelectorAll("[data-pickbook]").forEach(b=>b.onclick=()=>{ state.notePick=false; noteCreateBook(b.dataset.pickbook); });
    // ── PDF 서식 자료함 ──
    const PDF_FOLDER="[서식자료]";
    const pdfFile=$("notePdfFile");
    const renderPdfShelf=async()=>{ const shelf=$("notePdfShelf"); if(!shelf) return; let all=[];
      try{ all=await FileDB.all(); }catch(e){ shelf.innerHTML='<p class="hint-sm" style="color:#c0392b">이 브라우저는 파일 저장(IndexedDB)을 지원하지 않습니다.</p>'; return; }
      const list=all.filter(r=>r.ws===wsCurrent()&&r.folder===PDF_FOLDER).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
      shelf.innerHTML=list.map(r=>{ const isHwp=/\.hwpx?$/i.test(r.name||""); const ext=isHwp?(/\.hwpx$/i.test(r.name)?"HWPX":"HWP"):"PDF"; const ico=isHwp?"📝":"📄"; const col=isHwp?"#1c5d99":"#c0392b";
        return `<div class="note-pdf-card" data-pdfopen="${r.id}" title="${esc(r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기">
          <div class="note-pdf-ico">${ico}</div>
          <div class="note-pdf-name">${esc((r.name||"").replace(/\.(pdf|hwpx?|)$/i,""))}</div>
          <div class="note-pdf-foot" style="color:${col}"><span>${ext}</span><span>${fmtBytes(r.size)}</span></div>
          <button class="note-cover-del" data-pdfdel="${r.id}" title="삭제">×</button>
        </div>`; }).join("")+
        `<div class="note-cover-add note-pdf-add" id="notePdfAdd" title="서식 추가 (PDF·HWPX)"><div class="note-add-plus">＋</div><div class="note-add-label">서식 추가</div><div class="hint-sm" style="font-size:9.5px;color:#aeb6c1;margin-top:2px">PDF·HWPX 가능</div></div>`;
      const add=$("notePdfAdd"); if(add&&pdfFile) add.onclick=()=>pdfFile.click();
      shelf.querySelectorAll("[data-pdfopen]").forEach(c=>c.onclick=async(e)=>{ if(e.target.closest("[data-pdfdel]")) return; try{ const r=await FileDB.get(c.dataset.pdfopen); if(r) downloadDataURL(r.dataUrl, r.name); }catch(err){ alert("열기 실패"); } });
      shelf.querySelectorAll("[data-pdfdel]").forEach(x=>x.onclick=async(e)=>{ e.stopPropagation(); const r=await FileDB.get(x.dataset.pdfdel); if(!r) return; if(!confirm(`서식 「${r.name}」을(를) 삭제할까요?`)) return; await FileDB.del(r.id); renderPdfShelf(); });
    };
    const saveFmtFiles=async(fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
      for(const file of arr){ const okType=/\.(pdf|hwpx?)$/i.test(file.name)||file.type==="application/pdf"; if(!okType){ alert(`「${file.name}」은 PDF·HWPX가 아니어서 제외합니다.`); continue; } if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
        try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"sf_"+uid(), ws:wsCurrent(), folder:PDF_FOLDER, name:file.name, type:file.type||(/\.hwpx?$/i.test(file.name)?"application/x-hwp":"application/pdf"), size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
        catch(err){ alert("저장 실패: "+(err.message||err)); }
      }
      if(ok) renderPdfShelf();
    };
    if(pdfFile){ pdfFile.onchange=async()=>{ const arr=[...pdfFile.files]; pdfFile.value=""; await saveFmtFiles(arr); }; }
    // 자료함 영역에 파일을 끌어다 놓으면 자동 등록
    const shelfBox=$("notePdfShelf");
    if(shelfBox){
      ["dragenter","dragover"].forEach(ev=>shelfBox.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); shelfBox.classList.add("note-shelf-drop"); } }));
      shelfBox.addEventListener("dragleave",e=>{ if(!shelfBox.contains(e.relatedTarget)) shelfBox.classList.remove("note-shelf-drop"); });
      shelfBox.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); shelfBox.classList.remove("note-shelf-drop"); saveFmtFiles(e.dataTransfer.files); } });
    }
    renderPdfShelf();
    document.querySelectorAll("[data-openbook]").forEach(c=>c.onclick=(e)=>{ if(e.target.closest("[data-delbook],[data-favbook],[data-coveredit],[data-dupbook]")) return; if(c.dataset._dragging) return; state.noteBook=c.dataset.openbook; state.noteView="edit"; rerender(); });
    document.querySelectorAll("[data-delbook]").forEach(x=>x.onclick=(e)=>{ e.stopPropagation(); const nb=noteLoad(); const b=nb.books.find(k=>k.id===x.dataset.delbook); if(!b) return; if(!confirm(`「${b.title}」을(를) 삭제할까요?`)) return; nb.books=nb.books.filter(k=>k.id!==x.dataset.delbook); noteSave(nb); rerender(); });
    // 복제
    document.querySelectorAll("[data-dupbook]").forEach(x=>x.onclick=(e)=>{ e.stopPropagation(); const nb=noteLoad(); const b=nb.books.find(k=>k.id===x.dataset.dupbook); if(!b) return; const copy=JSON.parse(JSON.stringify(b)); copy.id="bk_"+uid(); copy.title=(b.title||"서식")+" 사본"; copy.fav=false; delete copy.favOrd; copy.createdAt=Date.now(); copy.updatedAt=Date.now(); const idx=nb.books.findIndex(k=>k.id===b.id); nb.books.splice(idx+1,0,copy); nb.books.forEach((k,i)=>k.ord=i); noteSave(nb); rerender(); });
    // 표지 꾸미기 열기
    document.querySelectorAll("[data-coveredit]").forEach(x=>x.onclick=(e)=>{ e.stopPropagation(); state.noteCoverEdit=x.dataset.coveredit; rerender(); });
    // 검색·필터·정렬
    const nS=$("noteSearch"); if(nS){ nS.oninput=()=>{ state.noteQ=nS.value; clearTimeout(state._noteQT); state._noteQT=setTimeout(()=>rerender(),200); }; nS.onkeydown=(e)=>e.stopPropagation(); }
    const nSc=$("noteSearchClr"); if(nSc) nSc.onclick=()=>{ state.noteQ=""; rerender(); };
    document.querySelectorAll("[data-nfilter]").forEach(b=>b.onclick=()=>{ state.noteFilter=b.dataset.nfilter; rerender(); });
    const nSort=$("noteSort"); if(nSort) nSort.onchange=()=>{ state.noteSort=nSort.value; rerender(); };
    // 표지 꾸미기 모달
    if(state.noteCoverEdit){
      const closeCov=()=>{ state.noteCoverEdit=null; rerender(); };
      const ov=$("noteCoverOv"); if(ov) ov.onclick=(e)=>{ if(e.target===ov) closeCov(); };
      const done=$("ncDone"); if(done) done.onclick=closeCov;
      const applyCover=(patch)=>{ const nb=noteLoad(); const b=nb.books.find(k=>k.id===state.noteCoverEdit); if(!b) return; Object.assign(b,patch); b.updatedAt=Date.now(); noteSave(nb); rerender(); };
      const ncT=$("ncTitle"); if(ncT){ ncT.oninput=()=>{ const nb=noteLoad(); const b=nb.books.find(k=>k.id===state.noteCoverEdit); if(b){ b.title=ncT.value; b.updatedAt=Date.now(); noteSave(nb); } }; ncT.onkeydown=(e)=>e.stopPropagation(); }
      document.querySelectorAll("[data-nccolor]").forEach(s=>s.onclick=()=>applyCover({color:s.dataset.nccolor}));
      document.querySelectorAll("[data-ncicon]").forEach(s=>s.onclick=()=>applyCover({icon:s.dataset.ncicon}));
    }
    document.querySelectorAll("[data-favbook]").forEach(x=>x.onclick=(e)=>{ e.stopPropagation(); const nb=noteLoad(); const b=nb.books.find(k=>k.id===x.dataset.favbook); if(!b) return; b.fav=!b.fav; if(b.fav){ b.favOrd=Date.now(); } noteSave(nb); rerender(); });
    // 즐겨찾기 토글 (맨 위 고정)
    document.querySelectorAll("[data-favbook]").forEach(x=>x.onclick=(e)=>{ e.stopPropagation(); const nb=noteLoad(); const b=nb.books.find(k=>k.id===x.dataset.favbook); if(!b) return; b.fav=!b.fav; if(b.fav){ b.favOrd=Date.now(); } noteSave(nb); rerender(); });
    // 드래그 순서 이동 (같은 묶음 내에서 카드 앞/뒤로 재배치)
    let dragId=null;
    document.querySelectorAll(".note-cover[data-openbook]").forEach(card=>{
      card.addEventListener("dragstart",e=>{ dragId=card.dataset.openbook; card.dataset._dragging="1"; card.style.opacity="0.45"; try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",dragId); }catch(_){}});
      card.addEventListener("dragend",()=>{ setTimeout(()=>{ delete card.dataset._dragging; },50); card.style.opacity=""; document.querySelectorAll(".note-cover").forEach(c=>c.classList.remove("note-dragover")); dragId=null; });
      card.addEventListener("dragover",e=>{ if(dragId&&dragId!==card.dataset.openbook){ e.preventDefault(); card.classList.add("note-dragover"); } });
      card.addEventListener("dragleave",()=>card.classList.remove("note-dragover"));
      card.addEventListener("drop",e=>{ e.preventDefault(); card.classList.remove("note-dragover"); const targetId=card.dataset.openbook; if(!dragId||dragId===targetId) return;
        const nb=noteLoad(); const from=nb.books.findIndex(b=>b.id===dragId); const target=nb.books.find(b=>b.id===targetId); if(from<0||!target) return;
        const moved=nb.books[from];
        // 즐겨찾기 카드 위로 놓으면 즐겨찾기로 승격, 아니면 즐겨찾기 해제
        if(target.fav){ moved.fav=true; moved.favOrd=(target.favOrd||0)-1; }
        else if(moved.fav){ moved.fav=false; }
        // 순서 재배치
        const [m]=nb.books.splice(from,1); const to2=nb.books.findIndex(b=>b.id===targetId); nb.books.splice(to2,0,m);
        nb.books.forEach((b,i)=>b.ord=i);
        noteSave(nb); rerender();
      });
    });
    return;
  }
  bindNoteEdit();
}
function bindNoteEdit(){
  const nb=noteLoad(); const book=nb.books.find(b=>b.id===state.noteBook);
  if(!book){ state.noteView="shelf"; rerender(); return; }
  if(book.mode==="doc"){ bindNoteDoc(book, nb); return; }
  const cur=Math.min(book.cur||0, book.pages.length-1); book.cur=cur; const page=book.pages[cur];
  page.ops=page.ops||[];
  state.noteTool=state.noteTool||"pen"; state.noteColor=state.noteColor||"#1c2530"; state.noteSize=state.noteSize||4;
  const cv=$("noteCanvas"); if(!cv) return; const ctx=cv.getContext("2d");
  const touch=()=>{ book.updatedAt=Date.now(); };
  const drawBg=()=>{ ctx.save(); ctx.fillStyle="#fff"; ctx.fillRect(0,0,cv.width,cv.height);
    const bg=page.bg||"grid"; ctx.strokeStyle="#e6ebf1"; ctx.fillStyle="#dfe6ee"; ctx.lineWidth=1;
    if(bg==="grid"){ for(let x=0;x<=cv.width;x+=40){ ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,cv.height);ctx.stroke(); } for(let y=0;y<=cv.height;y+=40){ ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cv.width,y);ctx.stroke(); } }
    else if(bg==="line"){ for(let y=60;y<=cv.height;y+=48){ ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(cv.width,y);ctx.stroke(); } }
    else if(bg==="dot"){ for(let x=40;x<cv.width;x+=40){ for(let y=40;y<cv.height;y+=40){ ctx.beginPath();ctx.arc(x,y,1.6,0,7);ctx.fill(); } } }
    else if(bg==="meeting"){ noteBgMeeting(ctx,cv); }
    else if(bg==="checklist"){ noteBgChecklist(ctx,cv); }
    ctx.restore();
  };
  const drawOp=(op)=>{ if(op.kind==="stroke"){ drawStroke(op); } else if(op.kind==="text"){ drawText(op); } else if(op.kind==="image"&&op._img){ ctx.drawImage(op._img, op.x, op.y, op.w, op.h); } };
  const drawStroke=(s)=>{ if(!s.pts||!s.pts.length) return; ctx.save();
    if(s.tool==="hl"){ ctx.globalAlpha=0.32; ctx.globalCompositeOperation="multiply"; }
    if(s.tool==="eraser"){ ctx.globalCompositeOperation="destination-out"; }
    ctx.strokeStyle=s.color||"#1c2530"; ctx.lineWidth=s.w||4; ctx.lineCap="round"; ctx.lineJoin="round";
    ctx.beginPath(); ctx.moveTo(s.pts[0].x,s.pts[0].y);
    for(let i=1;i<s.pts.length;i++) ctx.lineTo(s.pts[i].x,s.pts[i].y);
    if(s.pts.length===1){ ctx.lineTo(s.pts[0].x+0.1,s.pts[0].y+0.1); }
    ctx.stroke(); ctx.restore();
  };
  const drawText=(o)=>{ ctx.save(); ctx.fillStyle=o.color||"#1c2530"; ctx.font=`${o.size||30}px 'Malgun Gothic',sans-serif`; ctx.textBaseline="top";
    (o.text||"").split("\n").forEach((ln,i)=>ctx.fillText(ln, o.x, o.y+i*(o.size||30)*1.35)); ctx.restore(); };
  // 이미지 op 프리로드 후 렌더
  const redraw=()=>{ drawBg();
    const imgs=page.ops.filter(o=>o.kind==="image"&&!o._img&&o.data);
    if(imgs.length){ let left=imgs.length; imgs.forEach(o=>{ const im=new Image(); im.onload=()=>{ o._img=im; if(--left===0) paint(); }; im.onerror=()=>{ if(--left===0) paint(); }; im.src=o.data; }); }
    else paint();
  };
  const paint=()=>{ drawBg(); page.ops.forEach(drawOp); };
  redraw();
  const pt=(e)=>{ const r=cv.getBoundingClientRect(); const cx=(e.touches?e.touches[0].clientX:e.clientX), cy=(e.touches?e.touches[0].clientY:e.clientY); return { x:(cx-r.left)*(cv.width/r.width), y:(cy-r.top)*(cv.height/r.height) }; };
  let drawing=false, curStroke=null;
  const start=(e)=>{
    if(state.noteTool==="text"){ const p=pt(e); const txt=prompt("삽입할 텍스트를 입력하세요. (줄바꿈 가능)"); if(txt===null||!txt.trim()) return; page.ops.push({kind:"text", x:p.x, y:p.y, text:txt, size:Math.max(22,(state.noteSize||4)*6), color:state.noteColor}); touch(); noteSave(nb); paint(); return; }
    e.preventDefault(); drawing=true; const tool=state.noteTool; const w=(tool==="hl"?state.noteSize*3+6:(tool==="eraser"?state.noteSize*4+8:state.noteSize)); curStroke={kind:"stroke", tool, color:state.noteColor, w, pts:[pt(e)]};
  };
  const move=(e)=>{ if(!drawing||!curStroke) return; e.preventDefault(); curStroke.pts.push(pt(e)); const p=curStroke.pts, n=p.length; if(n>=2){ ctx.save();
      if(curStroke.tool==="hl"){ ctx.globalAlpha=0.32; ctx.globalCompositeOperation="multiply"; }
      if(curStroke.tool==="eraser"){ ctx.globalCompositeOperation="destination-out"; }
      ctx.strokeStyle=curStroke.color; ctx.lineWidth=curStroke.w; ctx.lineCap="round"; ctx.lineJoin="round";
      ctx.beginPath(); ctx.moveTo(p[n-2].x,p[n-2].y); ctx.lineTo(p[n-1].x,p[n-1].y); ctx.stroke(); ctx.restore(); }
  };
  const end=()=>{ if(!drawing) return; drawing=false; if(curStroke&&curStroke.pts.length){ page.ops.push(curStroke); touch(); noteSave(nb); } curStroke=null; if(page.ops.some(o=>o.kind==="stroke"&&(o.tool==="hl"||o.tool==="eraser"))) paint(); };
  cv.addEventListener("mousedown",start); cv.addEventListener("mousemove",move); window.addEventListener("mouseup",end);
  cv.addEventListener("touchstart",start,{passive:false}); cv.addEventListener("touchmove",move,{passive:false}); cv.addEventListener("touchend",end);
  document.querySelectorAll("[data-notetool]").forEach(b=>b.onclick=()=>{ state.noteTool=b.dataset.notetool; rerender(); });
  document.querySelectorAll("[data-notecolor]").forEach(b=>b.onclick=()=>{ state.noteColor=b.dataset.notecolor; if(state.noteTool==="eraser") state.noteTool="pen"; rerender(); });
  document.querySelectorAll("[data-notesize]").forEach(b=>b.onclick=()=>{ state.noteSize=+b.dataset.notesize; rerender(); });
  const bgSel=$("noteBg"); if(bgSel) bgSel.onchange=()=>{ page.bg=bgSel.value; touch(); noteSave(nb); paint(); };
  const undo=$("noteUndo"); if(undo) undo.onclick=()=>{ if(page.ops.length){ page.ops.pop(); touch(); noteSave(nb); redraw(); } };
  const clr=$("noteClear"); if(clr) clr.onclick=()=>{ if(!confirm("현재 페이지 내용을 모두 지울까요?")) return; page.ops=[]; touch(); noteSave(nb); paint(); };
  const exp=$("noteExport"); if(exp) exp.onclick=()=>{ const a=document.createElement("a"); a.href=cv.toDataURL("image/png"); a.download=(book.title||"노트")+"_"+(page.name||("p"+(cur+1)))+".png"; a.click(); };
  const imgBtn=$("noteImg"), imgFile=$("noteImgFile");
  if(imgBtn&&imgFile){ imgBtn.onclick=()=>imgFile.click(); imgFile.onchange=(e)=>{ const f=e.target.files&&e.target.files[0]; imgFile.value=""; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const scale=Math.min((cv.width-80)/im.width, 1); const w=im.width*scale, h=im.height*scale; page.ops.push({kind:"image", x:40, y:40, w, h, data:rd.result}); touch(); noteSave(nb); redraw(); }; im.src=rd.result; }; rd.readAsDataURL(f); }; }
  const back=$("noteBack"); if(back) back.onclick=()=>{ state.noteView="shelf"; rerender(); };
  const tEdit=$("noteTitleEdit"); if(tEdit) tEdit.onclick=()=>{ const nm=prompt("공책 제목", book.title); if(nm===null) return; book.title=(nm||"").trim()||book.title; touch(); noteSave(nb); rerender(); };
  document.querySelectorAll("[data-notepage]").forEach(b=>b.onclick=()=>{ book.cur=+b.dataset.notepage; noteSave(nb); rerender(); });
  const pAdd=$("notePageAdd"); if(pAdd) pAdd.onclick=()=>{ book.pages.push(noteNewPage(page.bg||"grid")); book.cur=book.pages.length-1; touch(); noteSave(nb); rerender(); };
  const pDel=$("notePageDel"); if(pDel) pDel.onclick=()=>{ if(book.pages.length<=1) return; if(!confirm("현재 페이지를 삭제할까요?")) return; book.pages.splice(cur,1); book.cur=Math.max(0,cur-1); touch(); noteSave(nb); rerender(); };
  const pRen=$("notePageRename"); if(pRen) pRen.onclick=()=>{ const nm=prompt("페이지 이름", page.name||("p"+(cur+1))); if(nm===null) return; page.name=(nm||"").trim(); touch(); noteSave(nb); rerender(); };
}
function noteDocStarterFor(formKey){
  const T=(s)=>`<p class="doc-title">${s}</p>`;
  const L1=(s)=>`<p class="doc-l1">□ ${s}</p>`;
  const L2=(s)=>`<p class="doc-l2">○ ${s||""}</p>`;
  const L3=(s)=>`<p class="doc-l3">- ${s||""}</p>`;
  const P=(s)=>`<p class="doc-l2" style="margin-left:0">${s||""}</p>`;
  switch(formKey){
    case "plan": // 추진계획(안)
      return T("2026년 ○○○ 추진계획(안)")+
        P("AI·데이터 기반 행정 실현을 위해 ○○○ 사업을 다음과 같이 추진하고자 함")+
        L1("추진배경")+L2("")+
        L1("추진개요")+L2("사업기간: 2026. O. ~ O.")+L2("소요예산: 000백만원(시비)")+L2("추진주체: AI스마트전략실 빅데이터팀")+
        L1("추진내용")+L2("")+L3("")+
        L1("추진일정")+L2("")+
        L1("소요예산")+L2("")+
        L1("기대효과")+L2("")+
        L1("행정사항")+L2("");
    case "operate": // 운영계획(안)
      return T("2026년 ○○○ 운영계획(안)")+
        L1("운영목적")+L2("")+
        L1("운영개요")+L2("운영기간 / 대상 / 장소")+
        L1("세부 운영내용")+L2("")+L3("")+
        L1("운영일정")+L2("")+
        L1("역할분담")+L2("")+
        L1("소요예산")+L2("")+
        L1("행정사항")+L2("");
    case "event": // 개최계획(안)
      return T("○○○ 개최계획(안)")+
        L1("개최목적")+L2("")+
        L1("행사개요")+L2("일시: 2026. O. O.(요일) 00:00")+L2("장소:")+L2("참석대상: 000명")+L2("주최/주관:")+
        L1("세부 추진계획")+L2("")+L3("")+
        L1("식순(프로그램)")+L2("")+
        L1("소요예산")+L2("")+
        L1("홍보계획")+L2("")+
        L1("행정사항")+L2("");
    case "review": // 검토보고(안)
      return T("○○○ 검토보고")+
        L1("검토배경")+L2("")+
        L1("현황 및 문제점")+L2("")+L3("")+
        L1("검토의견")+L2("")+
        L1("대안 비교")+L2("(대안1) ")+L2("(대안2) ")+
        L1("결론(건의)")+L2("")+
        L1("향후계획")+L2("");
    case "brief": // 쪽지·요지보고
      return T("○○○ 요지보고")+
        L1("보고요지")+L2("")+
        L1("주요내용")+L2("")+L3("")+
        L1("조치사항")+L2("");
    case "contest": // 공모사업 제안
      return T("○○○ 공모사업 제안서")+
        L1("사업개요")+L2("사업명 / 공모기관 / 신청기간")+
        L1("추진배경 및 필요성")+L2("")+L3("")+
        L1("사업목표")+L2("")+
        L1("추진전략 및 내용")+L2("")+L3("")+
        L1("추진체계")+L2("")+
        L1("소요예산 및 재원조달")+L2("")+
        L1("추진일정")+L2("")+
        L1("기대효과 및 활용방안")+L2("");
    case "meeting": // 회의록
      return T("○○○ 회의록")+
        L1("회의개요")+L2("일시: 2026. O. O.(요일) 00:00~00:00")+L2("장소:")+L2("참석자:")+L2("작성자:")+
        L1("안건")+L2("")+
        L1("주요 논의사항")+L2("")+L3("")+
        L1("결정사항")+L2("")+
        L1("향후 조치사항")+L2("- (조치) / (담당) / (기한)");
    case "report": // 보고서 초안
      return T("○○○ 보고")+
        L1("보고배경")+L2("")+
        L1("현황")+L2("")+L3("")+
        L1("주요내용")+L2("")+L3("")+
        L1("문제점 및 개선방안")+L2("")+
        L1("향후계획")+L2("")+
        L1("행정사항")+L2("");
    case "law": // 법령검토
      return T("○○○ 법령검토")+
        L1("검토배경")+L2("")+
        L1("관련 법령·규정")+L2("- ")+
        L1("쟁점")+L2("")+L3("")+
        L1("검토의견")+L2("")+
        L1("결론")+L2("");
      return T("민원상담 기록")+
        L1("상담개요")+L2("일시: 2026. O. O. / 방식: (방문·전화·온라인)")+L2("민원인:")+L2("담당자:")+
        L1("민원내용")+L2("")+L3("")+
        L1("처리내용·답변")+L2("")+
        L1("조치·이송사항")+L2("")+
        L1("처리결과")+L2("(완료 / 진행 / 이송)");
    case "memo": // 일반 문서
      return T("제목을 입력하세요")+L1("")+L2("")+L3("");
    case "official": // 대외 공문
      return T("○○○ 협조 요청")+
        P("1. 귀 기관의 무궁한 발전을 기원합니다.")+
        P("2. ○○○와 관련하여 다음과 같이 협조를 요청하오니 협조하여 주시기 바랍니다.")+
        L1("협조내용")+L2("")+L3("")+
        P("붙임  1. ○○○ 1부.  끝.");
    default: // blank
      return T("제목을 입력하세요")+L1("")+L2("");
  }
}
function noteDocStarter(){ return noteDocStarterFor("blank"); }
function noteDocHTML(book){
  const t=noteType(book.type);
  const cc=book.color||t.color||"#2d5a3d";
  const pages=book.docPages||[];
  const curIdx=Math.max(0,pages.findIndex(p=>p.id===book.curPage));
  const cur=pages[curIdx]||pages[0];
  const _books=noteLoad().books.slice().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  const DOWK=["일","월","화","수","목","금","토"];
  const dLabel=(iso)=>{ const d=new Date((iso||"")+"T00:00:00"); return isNaN(d)?"" : `${d.getMonth()+1}.${d.getDate()}(${DOWK[d.getDay()]})`; };
  const dFull=(iso)=>{ const d=new Date((iso||"")+"T00:00:00"); return isNaN(d)?"" : `${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 ${DOWK[d.getDay()]}요일`; };
  const MOODS=["😊","🙂","😐","😔","💪","☕","🌧️","☀️"];
  return `<div class="view">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap">
      <button class="ghost-btn" id="noteBack" style="font-size:12px;padding:6px 12px">← 책장</button>
      <b style="font-size:15px;color:${cc}">📔 ${esc(book.title||"새 문서")}</b>
      <span class="chip" style="background:${cc}1a;color:${cc};font-size:10.5px">${book.docForm?esc(docForm(book.docForm).label):"공문·HWPX형"}</span>
      <button class="ghost-btn" id="noteTitleEdit" style="font-size:11px;padding:4px 10px">✎ 제목</button>
      <span class="hint-sm" id="docSaveStat" style="margin-left:auto;color:#22a565"></span>
    </div>

    <div class="card" style="padding:6px 8px;margin-bottom:8px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
      <button class="ghost-btn" id="noteBack2" style="font-size:11px;padding:4px 9px" title="전체 책장 보기">▦ 책장</button>
      <input id="noteJumpQ" class="inp" placeholder="🔎 노트 찾기(제목·날짜)" onkeydown="event.stopPropagation()" style="width:150px;flex:0 0 auto;padding:4px 8px;font-size:12px">
      <div id="noteJumpList" style="display:flex;gap:5px;flex:1;min-width:0;overflow-x:auto;padding:2px 0">${_books.map(b=>{ const dd=b.updatedAt?new Date(b.updatedAt):null; const ds=dd?`${dd.getMonth()+1}/${dd.getDate()}`:""; const on=b.id===book.id; const lab=(b.title||docForm(b.docForm||"blank").label); return `<button class="hist-chip ${on?"active":""}" data-jumpbook="${b.id}" title="${esc(b.title||"")}" style="white-space:nowrap;flex:0 0 auto">${(b.icon||"📄")} ${esc(lab.slice(0,12))}${ds?` <span style="opacity:.55">${ds}</span>`:""}</button>`; }).join("")}</div>
      <div style="display:flex;gap:4px;flex:0 0 auto;border-left:1px solid var(--line);padding-left:6px">
        <button class="ghost-btn" data-newdoc="event" style="font-size:11px;padding:4px 8px;color:#8a5a00">＋개최계획</button>
        <button class="ghost-btn" data-newdoc="official" style="font-size:11px;padding:4px 8px;color:#333a45">＋공문</button>
        <button class="ghost-btn" data-newdoc="report" style="font-size:11px;padding:4px 8px;color:#0e7c86">＋보고서</button>
        <button class="ghost-btn" data-newdoc="blank" style="font-size:11px;padding:4px 8px;color:#5b6472">＋빈문서</button>
      </div>
    </div>

    <!-- 장(페이지) 넘김 바 -->
    <div class="doc-pager" style="--cc:${cc}">
      <button class="dp-nav" id="dpPrev" title="이전 장" ${curIdx<=0?"disabled":""}>‹</button>
      <div class="dp-chips">
        ${pages.map((p,i)=>`<button class="dp-chip ${p.id===cur.id?'on':''}" data-dppage="${p.id}" title="${dFull(p.date)}">${p.mood?`<span class="dp-chip-m">${p.mood}</span>`:""}${dLabel(p.date)||("장 "+(i+1))}</button>`).join("")}
      </div>
      <button class="dp-nav" id="dpNext" title="다음 장" ${curIdx>=pages.length-1?"disabled":""}>›</button>
      <button class="dp-add" id="dpAdd" title="새 장 추가 — 오늘 날짜의 새 페이지">＋ 새 장</button>
      ${pages.length>1?`<button class="dp-del" id="dpDel" title="현재 장 삭제">🗑</button>`:""}
      <span class="dp-count">${curIdx+1} / ${pages.length}쪽</span>
    </div>

    <div class="note-wrap">
      <div class="note-toolbar doc-toolbar">
        <button class="note-tbtn" data-docmark="□" title="1수준 □">□</button>
        <button class="note-tbtn" data-docmark="○" title="2수준 ○">○</button>
        <button class="note-tbtn" data-docmark="-" title="3수준 -">-</button>
        <button class="note-tbtn" data-docmark="ㆍ" title="4수준 ㆍ">ㆍ</button>
        <span style="width:1px;height:20px;background:var(--line);margin:0 3px"></span>
        <button class="note-tbtn" data-docnum="1." title="1.">1.</button>
        <button class="note-tbtn" data-docnum="가." title="가.">가.</button>
        <button class="note-tbtn" data-docnum="1)" title="1)">1)</button>
        <button class="note-tbtn" data-docnum="가)" title="가)">가)</button>
        <button class="note-tbtn" data-docnum="(1)" title="(1)">(1)</button>
        <button class="note-tbtn" data-docnum="①" title="①">①</button>
        <span style="width:1px;height:20px;background:var(--line);margin:0 3px"></span>
        <button class="note-tbtn" id="docTitleBtn" title="제목행(가운데·굵게)">제목</button>
        <button class="note-tbtn" id="docBold" title="굵게"><b>B</b></button>
        <button class="note-tbtn" id="docDate" title="오늘 날짜 삽입">📅</button>
        <button class="note-tbtn" id="docTable" title="표 삽입">▦ 표</button>
        <span class="note-sp"></span>
        <button class="note-tbtn" id="docCopy" title="이 장 복사(한글에 붙여넣기)">⧉ 복사</button>
        <button class="note-tbtn" id="docDlHwp" title="이 장을 한글에서 열기(.doc)">⬇ 한글</button>
        <button class="note-tbtn" id="docDlTxt" title="이 장 개조식 텍스트(.txt)">⬇ txt</button>
      </div>
      <div class="doc-page-box">
        <div class="doc-paper" style="--cc:${cc}">
          <div class="doc-paper-ribbon"></div>
          <div class="doc-page-head">
            <div class="dp-head-date">
              <span class="dp-head-d">${dFull(cur.date)}</span>
              <input type="date" class="dp-head-pick" id="dpDatePick" value="${esc(cur.date||"")}" title="이 장의 날짜 변경">
            </div>
            <div class="dp-moods" title="오늘의 기분·날씨">
              ${MOODS.map(m=>`<button class="dp-mood ${cur.mood===m?'on':''}" data-dpmood="${m}">${m}</button>`).join("")}
            </div>
          </div>
          <div class="doc-page diary-lines" id="docPage" contenteditable="true" spellcheck="false">${cur.html||'<p class="doc-l2">○ </p>'}</div>
          <div class="doc-paper-foot"><span>${esc(book.title||"")}</span><span>- ${curIdx+1} -</span></div>
        </div>
      </div>
    </div>
    <p class="hint-sm" style="margin-top:8px">💡 <b>「＋ 새 장」</b>으로 날짜별 페이지를 계속 이어 쓸 수 있습니다(다이어리·회의록·민원일지 등). 장마다 자동 저장되고, 상단 날짜칩으로 언제든 이전 기록을 펼쳐볼 수 있습니다. 완성 후 <b>「⧉ 복사」→ 한글 붙여넣기</b> 또는 <b>「⬇ 한글(.doc)」</b>. (2026년 기준)</p>
  </div>`;
}
function bindNoteDoc(book, nb){
  const page=$("docPage"); if(!page) return;
  const pages=book.docPages||[];
  const curIdx=Math.max(0,pages.findIndex(p=>p.id===book.curPage));
  const cur=pages[curIdx]||pages[0];
  let saveT=null;
  const save=()=>{ if(cur) cur.html=page.innerHTML; book.updatedAt=Date.now(); noteSave(nb); const st=$("docSaveStat"); if(st){ st.textContent="자동 저장됨 · "+new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}); } };
  page.addEventListener("input",()=>{ clearTimeout(saveT); saveT=setTimeout(save,500); });
  page.addEventListener("blur",save);
  // ── 장(페이지) 관리 ──
  const goPage=(pid)=>{ save(); book.curPage=pid; noteSave(nb); rerender(); };
  document.querySelectorAll("[data-dppage]").forEach(b=>b.onclick=()=>goPage(b.dataset.dppage));
  const pv=$("dpPrev"); if(pv) pv.onclick=()=>{ if(curIdx>0) goPage(pages[curIdx-1].id); };
  const nx=$("dpNext"); if(nx) nx.onclick=()=>{ if(curIdx<pages.length-1) goPage(pages[curIdx+1].id); };
  const ad=$("dpAdd"); if(ad) ad.onclick=()=>{ save(); const np={id:"pg_"+uid(), date:localDateISO(new Date()), mood:"", html:'<p class="doc-l2">○ </p>'}; pages.push(np); book.curPage=np.id; book.updatedAt=Date.now(); noteSave(nb); rerender(); };
  const dl=$("dpDel"); if(dl) dl.onclick=()=>{ if(pages.length<=1) return; if(!confirm("현재 장을 삭제할까요? 이 장의 내용이 사라집니다.")) return; const i=pages.findIndex(p=>p.id===cur.id); pages.splice(i,1); book.curPage=(pages[Math.min(i,pages.length-1)]||pages[0]).id; noteSave(nb); rerender(); };
  const dp=$("dpDatePick"); if(dp) dp.onchange=()=>{ if(cur){ cur.date=dp.value; noteSave(nb); rerender(); } };
  document.querySelectorAll("[data-dpmood]").forEach(b=>b.onclick=()=>{ if(cur){ cur.mood=(cur.mood===b.dataset.dpmood)?"":b.dataset.dpmood; noteSave(nb); rerender(); } });
  // 현재 커서가 위치한 블록(문단) 찾기
  const curBlock=()=>{ const sel=window.getSelection(); if(!sel.rangeCount) return null; let n=sel.getRangeAt(0).startContainer; if(n.nodeType===3) n=n.parentNode; while(n&&n!==page&&!(n.parentNode===page)) n=n.parentNode; return (n&&n.parentNode===page)?n:null; };
  const setLineClass=(cls, marker)=>{ page.focus(); let b=curBlock(); if(!b){ document.execCommand("formatBlock",false,"p"); b=curBlock(); } if(!b) return; b.className=cls; // 기존 서두 기호 제거 후 삽입
    const txt=b.textContent.replace(/^\s*[□○\-ㆍ]\s?/, "").replace(/^\s*(?:\d+\.|[가-힣]\.|\d+\)|[가-힣]\)|\(\d+\)|[①-⑳])\s?/, "");
    b.textContent=(marker?marker+" ":"")+txt; save();
    // 커서를 줄 끝으로
    const r=document.createRange(); r.selectNodeContents(b); r.collapse(false); const s=window.getSelection(); s.removeAllRanges(); s.addRange(r);
  };
  const markCls={"□":"doc-l1","○":"doc-l2","-":"doc-l3","ㆍ":"doc-l4"};
  document.querySelectorAll("[data-docmark]").forEach(b=>b.onclick=()=>{ const m=b.dataset.docmark; setLineClass(markCls[m]||"doc-l1", m); });
  document.querySelectorAll("[data-docnum]").forEach(b=>b.onclick=()=>{ const m=b.dataset.docnum; const cls={"1.":"doc-l1","가.":"doc-l2","1)":"doc-l3","가)":"doc-l3","(1)":"doc-l4","①":"doc-l4"}[m]||"doc-l2"; setLineClass(cls, m); });
  const tBtn=$("docTitleBtn"); if(tBtn) tBtn.onclick=()=>{ page.focus(); let b=curBlock(); if(b){ b.className="doc-title"; b.textContent=b.textContent.replace(/^\s*[□○\-ㆍ]\s?/,""); save(); } };
  const bold=$("docBold"); if(bold) bold.onclick=()=>{ page.focus(); document.execCommand("bold"); save(); };
  const dateBtn=$("docDate"); if(dateBtn) dateBtn.onclick=()=>{ page.focus(); const d=new Date(); document.execCommand("insertText",false,`${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.`); save(); };
  const tbl=$("docTable"); if(tbl) tbl.onclick=()=>{ const c=parseInt(prompt("열 수",3)||"0",10), r=parseInt(prompt("행 수",3)||"0",10); if(!c||!r) return; let h='<table class="doc-tbl"><tbody>'; for(let i=0;i<r;i++){ h+='<tr>'; for(let j=0;j<c;j++) h+='<td>&nbsp;</td>'; h+='</tr>'; } h+='</tbody></table><p class="doc-l2">○ </p>'; page.focus(); document.execCommand("insertHTML",false,h); save(); };
  const copy=$("docCopy"); if(copy) copy.onclick=async()=>{ const txt=noteDocToText(page); try{ await navigator.clipboard.writeText(txt); copy.textContent="✓ 복사됨"; setTimeout(()=>copy.textContent="⧉ 복사",1500); }catch(e){ // 폴백
      const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); copy.textContent="✓ 복사됨"; setTimeout(()=>copy.textContent="⧉ 복사",1500); } };
  const dlTxt=$("docDlTxt"); if(dlTxt) dlTxt.onclick=()=>{ const blob=new Blob(["\ufeff"+noteDocToText(page)],{type:"text/plain;charset=utf-8"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=(book.title||"문서")+".txt"; a.click(); };
  const dlHwp=$("docDlHwp"); if(dlHwp) dlHwp.onclick=()=>{ const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>@page{size:A4;margin:2cm}body{font-family:'맑은 고딕','Malgun Gothic';font-size:15px;line-height:1.7}.doc-title{font-size:19px;font-weight:800;text-align:center;margin:0 0 18px}.doc-l1{margin:8px 0 2px}.doc-l2{margin-left:16px}.doc-l3{margin-left:32px}.doc-l4{margin-left:48px}table{border-collapse:collapse}td{border:1px solid #000;padding:5px 8px}</style></head><body>${page.innerHTML}</body></html>`; const blob=new Blob(["\ufeff"+html],{type:"application/msword;charset=utf-8"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=(book.title||"문서")+".doc"; a.click(); };
  const back=$("noteBack"); if(back) back.onclick=()=>{ save(); state.noteView="shelf"; rerender(); };
    const bk2=$("noteBack2"); if(bk2) bk2.onclick=()=>{ save(); state.noteView="shelf"; rerender(); };
    document.querySelectorAll("[data-jumpbook]").forEach(b=>b.onclick=()=>{ save(); state.noteBook=b.dataset.jumpbook; state.noteView="edit"; rerender(); });
    document.querySelectorAll("[data-newdoc]").forEach(b=>b.onclick=()=>{ save(); noteCreateDoc(b.dataset.newdoc); });
    const jq=$("noteJumpQ"); if(jq) jq.oninput=()=>{ const q=(jq.value||"").toLowerCase().trim(); document.querySelectorAll("#noteJumpList [data-jumpbook]").forEach(el=>{ el.style.display=(!q||(el.textContent||"").toLowerCase().includes(q))?"":"none"; }); };
  const tEdit=$("noteTitleEdit"); if(tEdit) tEdit.onclick=()=>{ const nm=prompt("문서 제목", book.title); if(nm===null) return; book.title=(nm||"").trim()||book.title; save(); rerender(); };
}
function noteDocToText(page){
  let out=[];
  page.querySelectorAll(":scope > *").forEach(el=>{
    if(el.tagName==="TABLE"){ el.querySelectorAll("tr").forEach(tr=>{ out.push([...tr.querySelectorAll("td,th")].map(td=>td.textContent.trim()).join("\t")); }); out.push(""); return; }
    const cls=el.className||""; let indent=""; if(cls.includes("doc-l2"))indent="  "; else if(cls.includes("doc-l3"))indent="    "; else if(cls.includes("doc-l4"))indent="      ";
    const line=el.textContent.replace(/\u00a0/g," ").replace(/\s+$/,"");
    out.push(cls.includes("doc-title")?line:indent+line);
  });
  return out.join("\n").replace(/\n{3,}/g,"\n\n").trim();
}
function noteBgMeeting(ctx,cv){
  const secs=["회 의 개 요","참 석 자","안 건","주요 논의사항","결정사항","향후 조치사항"];
  ctx.save(); ctx.strokeStyle="#d7e0ea"; ctx.fillStyle="#8a97a8"; ctx.lineWidth=1.5;
  let y=70; const x=50, w=cv.width-100;
  secs.forEach((s,i)=>{ const h=(i<3?120:340); ctx.strokeRect(x,y,w,h); ctx.fillStyle="#f0f4f9"; ctx.fillRect(x,y,w,34); ctx.fillStyle="#5b6472"; ctx.font="bold 20px 'Malgun Gothic',sans-serif"; ctx.textBaseline="middle"; ctx.fillText("▨ "+s, x+14, y+18); y+=h+18; });
  ctx.restore();
}
function noteBgChecklist(ctx,cv){
  ctx.save(); ctx.strokeStyle="#cfd8e2"; ctx.lineWidth=1.5;
  let y=70; const x=54;
  for(let i=0;i<26;i++){ ctx.strokeRect(x,y,26,26); ctx.beginPath(); ctx.moveTo(x+42,y+26); ctx.lineTo(cv.width-50,y+26); ctx.strokeStyle="#e6ebf1"; ctx.stroke(); ctx.strokeStyle="#cfd8e2"; y+=52; }
  ctx.restore();
}
function ontoLoad(){ const v=loadGlobal("bigdata:onto",null); if(v&&v.depts&&v.depts.length) return v; return ONTO_SEED; }
function ontoSave(v){ try{ saveGlobal("bigdata:onto",v); }catch(e){} }
function ontoAreaColor(a){ return ONTO_AREA_COLOR[(a||"").trim()]||"#8a7fb5"; }
function ontoTag(s){ const t=String(s||"").trim(); const own=t.indexOf("★")>=0; const c=t.replace(/★/g,"").trim();
  const m=c.match(/^([A-H]\d*-\d+)\s*(.*)$/); return m?{own,code:m[1],label:m[2]||""}:{own,code:"",label:c}; }
function ontoPhaseKey(p){ const m=String(p||"").match(/P(\d)/); return m?("P"+m[1]):"-"; }
function ontoKeys(k){ return String(k||"").split(/[+·,\/]/).map(x=>x.trim()).filter(x=>x&&x.length>1); }
function ontoLayerOf(code){ const c=String(code||""); if(/^F\d-/.test(c)) return "기반"; if(/^D\d+-/.test(c)) return "기능"; return "지식"; }
function ontoHTML(){
  const O=ontoLoad(); const depts=O.depts||[]; const masters=O.masters||[];
  const view=state.ontoView||"dept";
  const fArea=state.ontoArea||""; const fPhase=state.ontoPhase||""; const fOrg=state.ontoOrg||""; const q=(state.ontoQ||"").trim().toLowerCase();
  const areas=[]; depts.forEach(d=>{ if(areas.indexOf(d.area)<0) areas.push(d.area); });
  const orgs=[]; depts.forEach(d=>{ if(d.org && orgs.indexOf(d.org)<0) orgs.push(d.org); });
  let list=depts.slice();
  if(fArea) list=list.filter(d=>d.area===fArea);
  if(fOrg) list=list.filter(d=>d.org===fOrg);
  if(fPhase) list=list.filter(d=>ontoPhaseKey(d.phase)===fPhase);
  if(q) list=list.filter(d=>((d.name||"")+(d.duty||"")+(d.data||"")+(d.onto||"")+(d.key||"")).toLowerCase().includes(q));

  const kpi=(()=>{ const p1=depts.filter(d=>ontoPhaseKey(d.phase)==="P1").length;
    const pr1=depts.filter(d=>String(d.prio||"").trim()==="1").length;
    const own=depts.reduce((s,d)=>s+[...(d.f||[]),...(d.d||[]),...(d.k||[])].filter(x=>String(x).indexOf("★")>=0).length,0);
    return `<div class="onto-kpis">
      <div class="onto-kpi"><b>${depts.length}</b><span>대상 부서</span></div>
      <div class="onto-kpi"><b>${masters.length}</b><span>데이터셋(3계층)</span></div>
      <div class="onto-kpi p1"><b>${p1}</b><span>P1 우선구축</span></div>
      <div class="onto-kpi pr"><b>${pr1}</b><span>조사 1순위</span></div>
      <div class="onto-kpi own"><b>${own}</b><span>부서 보유(★) 매핑</span></div>
    </div>`; })();

  const tabs=`<div class="onto-tabs">
    ${[["dept","🏛 부서 매핑"],["ds","🧬 데이터셋 인덱스"],["key","🔗 결합키 네트워크"],["gap","📊 갭 진단"]]
      .map(([k,l])=>`<button class="onto-tab ${view===k?"on":""}" data-ontoview="${k}">${l}</button>`).join("")}
    <span style="flex:1"></span>
    <input type="file" id="ontoFile" accept=".xlsx,.xls" style="display:none">
    <button class="onto-mini" id="ontoImport" title="총괄표 엑셀을 다시 올려 갱신">⬆ 표 갱신</button>
    <button class="onto-mini" id="ontoExport" title="현재 매핑을 JSON으로 저장">⬇ JSON</button>
  </div>`;

  // ── 필터 바 (부서 매핑 전용) ──
  const filterBar=`<div class="onto-filter">
    <input class="onto-search" id="ontoQ" placeholder="🔎 부서·사무·데이터·결합키 검색" value="${esc(state.ontoQ||"")}">
    <div class="onto-chips">
      <button class="onto-chip ${!fArea?"on":""}" data-ontoarea="">전체 <b>${depts.length}</b></button>
      ${areas.map(a=>{ const n=depts.filter(d=>d.area===a).length;
        return `<button class="onto-chip ${fArea===a?"on":""}" data-ontoarea="${esc(a)}" style="--ac:${ontoAreaColor(a)}">${esc(a)} <b>${n}</b></button>`; }).join("")}
    </div>
    <select class="onto-sel" id="ontoOrg"><option value="">소속 전체</option>${orgs.map(o=>`<option value="${esc(o)}" ${fOrg===o?"selected":""}>${esc(o)}</option>`).join("")}</select>
    <select class="onto-sel" id="ontoPhase"><option value="">Phase 전체</option>${["P1","P2","P3"].map(p=>`<option value="${p}" ${fPhase===p?"selected":""}>${p}</option>`).join("")}</select>
  </div>`;

  // ── View A: 부서 매핑 ──
  const tagChips=(arr,cls)=>(arr||[]).map(t=>{ const o=ontoTag(t);
    return `<span class="onto-tag ${cls} ${o.own?"own":""}" title="${esc(t)}">${o.own?"★":""}${esc(o.code||o.label).slice(0,14)}</span>`; }).join("");
  const deptCards=list.length? `<div class="onto-grid">${list.map(d=>{
    const col=ontoAreaColor(d.area); const ph=ontoPhaseKey(d.phase);
    const open=state.ontoSel===d.name+"|"+d.no;
    const own=[...(d.f||[]),...(d.d||[]),...(d.k||[])].filter(x=>String(x).indexOf("★")>=0).length;
    return `<div class="onto-card ${open?"open":""}" data-ontodept="${esc(d.name+"|"+d.no)}" style="--ac:${col}">
      <div class="onto-card-h"><span class="onto-area">${esc(d.area)}</span><span class="onto-org">${esc(d.org)}</span>
        <span class="onto-ph ph-${ph}">${esc(ph)}</span>${String(d.prio||"")==="1"?'<span class="onto-prio">1순위</span>':""}</div>
      <div class="onto-name">${esc(d.name)}</div>
      <div class="onto-meta"><span>보유 ★${own}</span><span>F${(d.f||[]).length}·D${(d.d||[]).length}·지식${(d.k||[]).length}</span></div>
      ${open?`<div class="onto-detail">
        ${d.duty?`<div class="od-row"><b>세부분장사무</b><p>${esc(d.duty)}</p></div>`:""}
        ${(d.sys||[]).length?`<div class="od-row"><b>현행 정보시스템</b><p>${(d.sys||[]).map(x=>esc(x)).join("<br>")}</p></div>`:""}
        ${d.data?`<div class="od-row"><b>생산 데이터</b><p>${esc(d.data)}</p></div>`:""}
        ${d.key?`<div class="od-row"><b>결합키</b><p class="od-key">${ontoKeys(d.key).map(k=>`<span class="onto-keychip" data-ontokeygo="${esc(k)}">${esc(k)}</span>`).join("")}</p></div>`:""}
        ${d.onto?`<div class="od-row"><b>온톨로지 매핑</b><p>${esc(d.onto)}</p></div>`:""}
        ${(d.f||[]).length?`<div class="od-row"><b>기반데이터(F)</b><p>${tagChips(d.f,"f")}</p></div>`:""}
        ${(d.d||[]).length?`<div class="od-row"><b>기능데이터(D)</b><p>${tagChips(d.d,"d")}</p></div>`:""}
        ${(d.k||[]).length?`<div class="od-row"><b>행정지식(A~H)</b><p>${tagChips(d.k,"k")}</p></div>`:""}
        <div class="od-foot">${d.src?`<span>원천 ${esc(d.src)}</span>`:""}${d.link?`<span>연계 ${esc(d.link)}</span>`:""}${d.phase?`<span>${esc(d.phase)}</span>`:""}${d.note?`<span>${esc(d.note)}</span>`:""}</div>
      </div>`:""}
    </div>`; }).join("")}</div>`
    : `<div class="onto-empty">조건에 맞는 부서가 없습니다.</div>`;

  // ── View B: 데이터셋 인덱스 ──
  const layerSel=state.ontoLayer||"기반";
  const mlist=masters.filter(m=>String(m.layer||"").indexOf(layerSel)>=0 || (layerSel==="지식" && /^[A-H]-/.test(m.id)));
  const byDom={}; mlist.forEach(m=>{ (byDom[m.dom+" "+m.domName]=byDom[m.dom+" "+m.domName]||[]).push(m); });
  const usedBy=(code)=>depts.filter(d=>[...(d.f||[]),...(d.d||[]),...(d.k||[])].some(t=>ontoTag(t).code===code));
  const dsView=`<div class="onto-layertabs">
      ${["기반","기능","지식"].map(l=>`<button class="onto-ltab ${layerSel===l?"on":""}" data-ontolayer="${l}">${l==="기반"?"◆ 기반데이터 F1~F5":l==="기능"?"◆ 기능데이터 D1~D12":"◆ 행정지식 A~H"}</button>`).join("")}
    </div>
    ${Object.keys(byDom).map(dk=>`<div class="onto-dom">
      <div class="onto-dom-h"><b>${esc(dk)}</b><span>${byDom[dk].length}</span></div>
      <div class="onto-ds-grid">${byDom[dk].map(m=>{ const u=usedBy(m.id); const open=state.ontoDs===m.id;
        return `<div class="onto-ds ${open?"open":""}" data-ontods="${esc(m.id)}">
          <div class="onto-ds-h"><code>${esc(m.id)}</code><b>${esc(m.field)}</b><span class="onto-ds-n">${u.length}</span></div>
          <div class="onto-ds-items">${esc(m.items).slice(0,70)}${String(m.items).length>70?"…":""}</div>
          ${open?`<div class="onto-ds-detail"><div class="od-row"><b>대표 항목</b><p>${esc(m.items)}</p></div>
            <div class="od-row"><b>원천</b><p>${esc(m.src)}</p></div>
            <div class="od-row"><b>관련 부서 ${u.length}개</b><p>${u.length?u.map(x=>`<span class="onto-keychip" data-ontodeptgo="${esc(x.name+"|"+x.no)}" style="--ac:${ontoAreaColor(x.area)}">${esc(x.name)}</span>`).join(""):"<i>매핑된 부서 없음 — 조사 대상</i>"}</p></div></div>`:""}
        </div>`; }).join("")}</div>
    </div>`).join("")}`;

  // ── View C: 결합키 네트워크 ──
  const keyMap={}; depts.forEach(d=>ontoKeys(d.key).forEach(k=>{ (keyMap[k]=keyMap[k]||[]).push(d); }));
  const keyList=Object.keys(keyMap).sort((a,b)=>keyMap[b].length-keyMap[a].length);
  const selKey=state.ontoKey||keyList[0]||"";
  const linked=keyMap[selKey]||[];
  const keyView=`<p class="onto-lead">같은 <b>결합키</b>를 가진 부서끼리는 데이터를 실제로 이어 붙일 수 있습니다. 키를 선택하면 연결 가능한 부서(은하수 길)가 나타납니다.</p>
    <div class="onto-keys">${keyList.map(k=>`<button class="onto-keybtn ${selKey===k?"on":""}" data-ontokey="${esc(k)}">${esc(k)} <b>${keyMap[k].length}</b></button>`).join("")}</div>
    <div class="onto-net">
      <div class="onto-net-h"><b>🔗 ${esc(selKey||"-")}</b><span>연결 가능 부서 ${linked.length}개</span></div>
      <div class="onto-grid sm">${linked.map(d=>`<div class="onto-card mini" data-ontodeptgo="${esc(d.name+"|"+d.no)}" style="--ac:${ontoAreaColor(d.area)}">
        <div class="onto-card-h"><span class="onto-area">${esc(d.area)}</span><span class="onto-ph ph-${ontoPhaseKey(d.phase)}">${ontoPhaseKey(d.phase)}</span></div>
        <div class="onto-name">${esc(d.name)}</div>
        <div class="onto-meta"><span>${esc(String(d.data||"").slice(0,34))}</span></div>
      </div>`).join("")}</div>
    </div>`;

  // ── View D: 갭 진단 ──
  const phaseCnt={P1:0,P2:0,P3:0,"-":0}; depts.forEach(d=>{ phaseCnt[ontoPhaseKey(d.phase)]=(phaseCnt[ontoPhaseKey(d.phase)]||0)+1; });
  const areaCnt={}; depts.forEach(d=>areaCnt[d.area]=(areaCnt[d.area]||0)+1);
  const noMap=masters.filter(m=>!depts.some(d=>[...(d.f||[]),...(d.d||[]),...(d.k||[])].some(t=>ontoTag(t).code===m.id)));
  const prio1=depts.filter(d=>String(d.prio||"").trim()==="1");
  const maxA=Math.max(1,...Object.values(areaCnt));
  const gapView=`<div class="onto-gapgrid">
      <div class="rp-box"><div class="rp-box-h"><b>📐 구축 Phase 분포</b></div>
        <div class="onto-bars">${["P1","P2","P3","-"].map(p=>`<div class="onto-bar"><span class="ob-l">${p}</span><div class="ob-t"><i style="width:${Math.round((phaseCnt[p]||0)/depts.length*100)}%" class="ph-${p}"></i></div><b>${phaseCnt[p]||0}</b></div>`).join("")}</div></div>
      <div class="rp-box"><div class="rp-box-h"><b>🗂 영역별 부서</b></div>
        <div class="onto-bars">${Object.keys(areaCnt).map(a=>`<div class="onto-bar"><span class="ob-l">${esc(a)}</span><div class="ob-t"><i style="width:${Math.round(areaCnt[a]/maxA*100)}%;background:${ontoAreaColor(a)}"></i></div><b>${areaCnt[a]}</b></div>`).join("")}</div></div>
      <div class="rp-box"><div class="rp-box-h"><b>🚩 조사 1순위 부서</b><span>${prio1.length}</span></div>
        <div class="onto-flow">${prio1.map(d=>`<span class="onto-keychip" data-ontodeptgo="${esc(d.name+"|"+d.no)}" style="--ac:${ontoAreaColor(d.area)}">${esc(d.name)}</span>`).join("")||"<i>없음</i>"}</div></div>
      <div class="rp-box"><div class="rp-box-h"><b>⚠ 미매핑 데이터셋(갭)</b><span>${noMap.length}</span></div>
        <p class="hint-sm" style="margin:0 0 6px">어느 부서에도 연결되지 않은 데이터셋 — 소관부서 확인·조사 필요</p>
        <div class="onto-flow">${noMap.map(m=>`<span class="onto-keychip gap" title="${esc(m.items)}">${esc(m.id)} ${esc(m.field)}</span>`).join("")||"<i>없음</i>"}</div></div>
    </div>`;

  const body = view==="dept" ? (filterBar+deptCards) : view==="ds" ? dsView : view==="key" ? keyView : gapView;
  return `<div class="onto-wrap">${kpi}${tabs}${body}</div>`;
}
function bindOnto(){
  document.querySelectorAll("[data-ontoview]").forEach(b=>b.onclick=()=>{ state.ontoView=b.dataset.ontoview; rerender(); });
  document.querySelectorAll("[data-ontoarea]").forEach(b=>b.onclick=()=>{ state.ontoArea=b.dataset.ontoarea; state.ontoSel=null; rerender(); });
  document.querySelectorAll("[data-ontolayer]").forEach(b=>b.onclick=()=>{ state.ontoLayer=b.dataset.ontolayer; state.ontoDs=null; rerender(); });
  document.querySelectorAll("[data-ontokey]").forEach(b=>b.onclick=()=>{ state.ontoKey=b.dataset.ontokey; rerender(); });
  const og=$("ontoOrg"); if(og) og.onchange=()=>{ state.ontoOrg=og.value; rerender(); };
  const op=$("ontoPhase"); if(op) op.onchange=()=>{ state.ontoPhase=op.value; rerender(); };
  const oq=$("ontoQ"); if(oq){ oq.onkeydown=(e)=>e.stopPropagation(); oq.oninput=()=>{ state.ontoQ=oq.value; clearTimeout(state._ontoT); state._ontoT=setTimeout(()=>rerender(),250); }; }
  document.querySelectorAll("[data-ontodept]").forEach(c=>c.onclick=(e)=>{ if(e.target.closest("[data-ontokeygo]")) return;
    const k=c.dataset.ontodept; state.ontoSel=(state.ontoSel===k)?null:k; rerender(); });
  document.querySelectorAll("[data-ontods]").forEach(c=>c.onclick=(e)=>{ if(e.target.closest("[data-ontodeptgo]")) return;
    const k=c.dataset.ontods; state.ontoDs=(state.ontoDs===k)?null:k; rerender(); });
  document.querySelectorAll("[data-ontokeygo]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); state.ontoKey=b.dataset.ontokeygo; state.ontoView="key"; rerender(); });
  document.querySelectorAll("[data-ontodeptgo]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); state.ontoSel=b.dataset.ontodeptgo; state.ontoView="dept"; state.ontoArea=""; state.ontoQ=""; rerender(); });
  // 엑셀 재업로드(총괄표 갱신)
  const ib=$("ontoImport"), fi=$("ontoFile");
  if(ib&&fi){ ib.onclick=()=>fi.click();
    fi.onchange=()=>{ const f=fi.files[0]; fi.value=""; if(!f) return;
      const rd=new FileReader();
      rd.onload=()=>{ try{
        const wb=XLSX.read(new Uint8Array(rd.result),{type:"array"});
        const parsed=ontoParseWorkbook(wb);
        if(!parsed.depts.length){ alert("총괄표 시트를 찾지 못했습니다. 원본 서식 그대로 올려주세요."); return; }
        ontoSave(parsed); alert(`갱신 완료 — 부서 ${parsed.depts.length}건 · 데이터셋 ${parsed.masters.length}건`); rerender();
      }catch(e){ alert("엑셀 읽기 실패: "+(e.message||e)); } };
      rd.readAsArrayBuffer(f); }; }
  const eb=$("ontoExport"); if(eb) eb.onclick=()=>{ const blob=new Blob([JSON.stringify(ontoLoad(),null,1)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="부서별_온톨로지_매핑.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800); };
}
function ontoParseWorkbook(wb){
  const sp=(v)=>String(v==null?"":v).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const shT=wb.SheetNames.find(n=>n.indexOf("총괄")>=0)||wb.SheetNames[0];
  const shL=wb.SheetNames.find(n=>n.indexOf("계층")>=0);
  const A=XLSX.utils.sheet_to_json(wb.Sheets[shT],{header:1,defval:""});
  const depts=[]; let cur="";
  for(let r=5;r<A.length;r++){ const row=A[r]||[]; const g=(i)=>String(row[i]==null?"":row[i]).trim();
    if(g(0)) cur=g(0).replace(/^[①②③④⑤\s]+/,"");
    if(!g(3)) continue;
    depts.push({area:cur,no:g(1),org:g(2),name:g(3).replace(/\n/g," "),duty:g(4),sys:sp(row[5]),data:g(6),key:g(7),onto:g(8),src:g(9),link:g(10),phase:g(11),f:sp(row[12]),d:sp(row[13]),k:sp(row[14]),prio:g(15),note:g(16)});
  }
  const masters=[];
  if(shL){ const B=XLSX.utils.sheet_to_json(wb.Sheets[shL],{header:1,defval:""}); let lay="";
    for(let r=5;r<B.length;r++){ const row=B[r]||[]; const g=(i)=>String(row[i]==null?"":row[i]).trim();
      if(g(0)) lay=g(0);
      if(!g(1)) continue;
      masters.push({id:g(1),layer:lay,dom:g(2),domName:g(3),field:g(4),items:g(5),src:g(6)});
    } }
  return {depts,masters};
}
function tripCalc(t){
  if(!t || !t.on) return 0;
  if(t.area==="out") return Math.max(0, Number(t.amt)||0);
  let base = (t.hours==="under4") ? 10000 : 20000;
  if(t.car) base -= 10000;
  return Math.max(0, base);
}
function tripSum(list){ return (list||[]).reduce((s,x)=>s+tripCalc(x&&x.trip),0); }
function tripMonthStat(mk){
  const arr=(state.data.schedules||[]).filter(x=>x&&x.trip&&x.trip.on&&String(x.date||"").slice(0,7)===mk);
  return { count: arr.length, sum: tripSum(arr), items: arr };
}
function ontoModeSwitch(){ const m=state.gxMode==="onto"?"onto":"map";
  return `<div class="gx-modesw">
    <button class="gx-mode ${m==="map"?"on":""}" data-gxmode="map">🌌 별자리 지도</button>
    <button class="gx-mode ${m==="onto"?"on":""}" data-gxmode="onto">🧬 부서 온톨로지</button>
  </div>`; }
function galaxyHTML(){
  if(state.gxMode==="onto"){
    return `<div class="view"><div class="onto-head">
      <h2 class="dept-title" style="color:#1c3d6e">🧬 은하수길 — 부서별 온톨로지</h2>
      <p class="dept-sub" style="color:#5b6472">화성특례시 <b>세부분장사무 × 5대 영역(민원·방범·교통·재난·안전)</b>을 데이터·정보시스템·온톨로지 <b>3계층</b>으로 매핑한 총괄표입니다. 부서(별)를 잇는 것은 <b>결합키</b>이며, 이것이 실제 데이터가 흐르는 은하수 길입니다. </p>
      ${ontoModeSwitch()}
    </div>${ontoHTML()}</div>`;
  }
  const W=1200,H=760; const boost=loadGxBoost(); const worked=loadGxWorked(); const wish=loadGxWish(); const constData=loadGxConst(); const list=galaxyBuildList();
  const withTasks=list.filter(x=>x.tasks.length>0).length;
  const maxC=Math.max(1,Math.max.apply(null,list.map(x=>x.tasks.length)));
  const counts={}; list.forEach(d=>counts[d.group]=(counts[d.group]||0)+1);
  const byG={}; GX_GROUPS.forEach(g=>byG[g.k]=[]); list.forEach(d=>{ (byG[d.group]||byG.admin).push(d); });
  const pos={};
  GX_GROUPS.forEach(g=>{ const arr=byG[g.k]||[]; const n=arr.length;
    if(g.edge){ const guc={}; arr.forEach(d=>{ const geo=GX_FIELD_GEO[d.name]; if(geo){ pos[d.name]={x:geo[0], y:geo[1]}; } else if(d.gu && GX_FIELD_GEO[d.gu]){ (guc[d.gu]=guc[d.gu]||[]).push(d); } else { pos[d.name]={x:600,y:732}; } }); Object.keys(guc).forEach(gu=>{ const c=GX_FIELD_GEO[gu]; const a2=guc[gu]; const RR=Math.min(62,20+Math.sqrt(a2.length)*11); const ph=(gu.charCodeAt(0)%6); a2.forEach((d,i)=>{ const ang=i*2.39996267+ph; const rr=RR*Math.sqrt((i+0.85)/a2.length); pos[d.name]={x:c[0]+rr*Math.cos(ang), y:c[1]+rr*Math.sin(ang)}; }); }); }
    else { const R=gxGroupR(n); arr.forEach((d,i)=>{ const ang=i*2.39996267; const rr=n<=1?0:R*Math.sqrt((i+0.6)/n); pos[d.name]={x:g.cx+rr*Math.cos(ang), y:g.cy+rr*Math.sin(ang)}; }); }
  });
  const sel=state.gxSelDept||null; const showLine=state.gxWorkLine!==false; const focus=state.gxFocus||""; const collapsed=loadGxCollapsed(); const hideLabels=loadGlobal("bigdata:gxHideLabels",false)===true;
  let dots=""; let nb="";
  const _neb=[[260,180,"#3b2a7a"],[640,150,"#23506b"],[860,300,"#5a2a6b"],[470,560,"#6b3a2a"],[760,560,"#2a5a4a"],[1050,470,"#2a3a7a"]];
  _neb.forEach(c=>{ nb+=`<ellipse cx="${c[0]}" cy="${c[1]}" rx="240" ry="170" fill="${c[2]}" opacity="0.45"/>`; });
  nb+=`<ellipse cx="600" cy="400" rx="780" ry="120" fill="#2b2f6b" opacity="0.26" transform="rotate(-18 600 400)"/>`;
  GX_GROUPS.filter(g=>!g.edge).forEach(g=>{ const n=counts[g.k]||0; const R=gxGroupR(n); nb+=`<ellipse cx="${g.cx}" cy="${g.cy}" rx="${(R*1.7).toFixed(0)}" ry="${(R*1.3).toFixed(0)}" fill="${g.color}" opacity="${(focus&&focus!==g.k)?0.05:0.13}"/>`; });
  [["만세구","#ef9a52"],["효행구","#2bc4a6"],["병점구","#a878e6"],["동탄구","#4f97f0"]].forEach(gg=>{ const c=GX_FIELD_GEO[gg[0]]; if(c){ nb+=`<ellipse cx="${c[0]}" cy="${c[1]}" rx="96" ry="82" fill="${gg[1]}" opacity="${(focus&&focus!=='field')?0.04:0.12}"/>`; } });
  const nebula=`<g filter="url(#gxblur)">${nb}</g>`;
  for(let i=0;i<210;i++){ const x=((i*131.7)%W), y=((i*78.13)%H); const rr=(i%17===0)?1.6:((i%5===0)?1.0:0.55); const cls=(i%3===0)?"gx2tw":((i%3===1)?"gx2tw2":"gx2tw3"); const dy=((i%13)*0.34).toFixed(2); dots+=`<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}" fill="#fff" style="animation-delay:${dy}s"/>`; }
  for(let i=0;i<10;i++){ const x=((i*373.3+60)%W), y=((i*191.7+40)%H); dots+=`<g class="gx2tw" style="animation-delay:${(i*0.5).toFixed(2)}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="url(#gxcore)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="#fff"/></g>`; }
  let conn=""; GX_GROUPS.filter(g=>!g.edge).forEach(g=>{ if(focus && g.k!==focus) return; if(collapsed[g.k]) return; const arr=(byG[g.k]||[]).map(d=>pos[d.name]).filter(Boolean); if(arr.length>=2) conn+=gxLinks(arr,g.color); });
  let glabels=GX_GROUPS.filter(g=>!g.edge).map(g=>{ const n=counts[g.k]||0; const cu=!!collapsed[g.k]; const R=gxGroupR(n); const ly=cu?(g.cy-Math.min(24,12+Math.sqrt(n)*1.7)-16):(g.cy-R-16); const op=(!focus||focus===g.k)?1:0.14; return `<g class="gx-glabel" data-gxcollapse="${g.k}" opacity="${op}" style="cursor:pointer"><text x="${g.cx}" y="${ly.toFixed(1)}" text-anchor="middle" fill="${g.color}" font-size="15.5" font-weight="900" letter-spacing="1.5" style="filter:drop-shadow(0 0 8px ${g.color})">${cu?'▸':'▾'} ${g.label}</text><g transform="translate(${g.cx},${(ly+14).toFixed(1)})"><rect x="-17" y="-8.5" width="34" height="15" rx="7.5" fill="${g.color}" opacity="0.16"/><text x="0" y="2.8" text-anchor="middle" fill="${g.color}" font-size="9.5" font-weight="800">${n}</text></g></g>`; }).join("");
  const fg=GX_GROUPS.find(g=>g.edge); if(fg){ glabels+=`<text opacity="${(!focus||focus==='field')?1:0.12}" x="20" y="744" fill="${fg.color}" font-size="11.5" font-weight="800" style="filter:drop-shadow(0 0 5px ${fg.color})">◦ ${fg.label} ${counts.field||0}개</text>`; }
  const wpts=worked.map(nm=>({nm,p:pos[nm]})).filter(o=>o.p);
  const wishPts=wish.map(nm=>({nm,p:pos[nm]})).filter(o=>o.p);
  let wline="";
  if(showLine && wishPts.length>1){ const _dw=gxSmoothPath(wishPts.map(o=>o.p)); wline+=`<path d="${_dw}" fill="none" stroke="#5ad0ff" stroke-width="1.6" stroke-dasharray="2 6" opacity="0.65" style="filter:drop-shadow(0 0 5px #5ad0ff);pointer-events:none"/>`; }
  if(showLine && wpts.length>1){ const _dd=gxSmoothPath(wpts.map(o=>o.p)); wline+=`<path d="${_dd}" fill="none" stroke="#ffd86b" stroke-width="2.4" opacity="0.5" style="filter:drop-shadow(0 0 7px #ffd86b);pointer-events:none"/><path d="${_dd}" fill="none" stroke="#fff7d6" stroke-width="1" stroke-dasharray="1 5" opacity="0.9" style="pointer-events:none"/>`; }
  if(constData&&constData.name&&wpts.length){ const _ccx=wpts.reduce((s,o)=>s+o.p.x,0)/wpts.length; const _ccy=Math.min.apply(null,wpts.map(o=>o.p.y))-22; wline+=`<text x="${_ccx.toFixed(1)}" y="${_ccy.toFixed(1)}" text-anchor="middle" fill="#ffe9a8" font-size="13.5" font-weight="800" style="filter:drop-shadow(0 0 8px #ffd86b);pointer-events:none">✦ ${esc(constData.name)}</text>`; }
  const wmarks=wpts.map((o,idx)=>`<g style="pointer-events:none"><circle cx="${o.p.x.toFixed(1)}" cy="${o.p.y.toFixed(1)}" r="9" fill="none" stroke="#ffd86b" stroke-width="1.3" opacity="0.85"/><circle cx="${o.p.x.toFixed(1)}" cy="${(o.p.y-15).toFixed(1)}" r="7.5" fill="#1a1740" stroke="#ffd86b" stroke-width="1"/><text x="${o.p.x.toFixed(1)}" y="${(o.p.y-12).toFixed(1)}" text-anchor="middle" fill="#ffd86b" font-size="8.5" font-weight="800">${idx+1}</text></g>`).join("") + wishPts.map(o=>`<circle cx="${o.p.x.toFixed(1)}" cy="${o.p.y.toFixed(1)}" r="8" fill="none" stroke="#5ad0ff" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.85" style="pointer-events:none"/>`).join("");
  let stars="",labels="",halos="";
  list.forEach((d)=>{ if(d.group!=='field' && collapsed[d.group]) return; const p=pos[d.name]; if(!p) return; const x=Math.max(18,Math.min(W-18,p.x)), y=Math.max(16,Math.min(H-16,p.y));
    const isB=boost.indexOf(d.name)>=0; const isW=worked.indexOf(d.name)>=0; const isWish=wish.indexOf(d.name)>=0; const has=d.tasks.length>0;
    let R= has ? (4.3 + (d.tasks.length/maxC)*5.4) : 3.3; if(isB) R*=1.4; if(isW) R=Math.max(R,5.6); if(isWish) R=Math.max(R,5.0); const isGu=/(만세|효행|병점|동탄)구$/.test(d.name); if(isGu) R=Math.max(R,9.5);
    const col=isB?"#ffe08a":d.color; const isSel=sel===d.name; const sample=d.tasks[0]||"";
    const delay=((Math.abs((d.name.charCodeAt(0)||0))%9)*0.42).toFixed(2);
    const inFocus = !focus || d.group===focus; const fop = inFocus?1:0.06;
    halos+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R*2.4).toFixed(1)}" fill="${col}" opacity="${(inFocus?(has?0.5:0.3):0.05).toFixed(2)}"/>`;
    stars+=`<g class="gx-dstar" data-gxdeptstar="${esc(d.name)}" data-gxcount="${d.tasks.length}" data-gxgroup="${esc(d.glabel)}" data-gxsample="${esc(sample)}" opacity="${fop}" style="animation-delay:${delay}s"><polygon points="${gxStarPts(x,y,R+(isSel?4:0),0)}" fill="${col}" stroke="${isSel?'#fff':'rgba(255,255,255,.55)'}" stroke-width="${isSel?1.6:0.7}" stroke-linejoin="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R*0.95).toFixed(1)}" fill="url(#gxcore)"/>${isSel?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R+6).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.1" opacity="0.85"><animate attributeName="r" values="${(R+5).toFixed(1)};${(R+12).toFixed(1)};${(R+5).toFixed(1)}" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.85;0.05;0.85" dur="2.2s" repeatCount="indefinite"/></circle>`:''}</g>`;
    if(hideLabels?isSel:(focus? inFocus : (has||isB||isW||isGu))){ labels+=`<g style="pointer-events:none"><text x="${x.toFixed(1)}" y="${(y+R+12).toFixed(1)}" text-anchor="middle" fill="${isW?'#ffd86b':(isB?'#ffe9a8':(d.group==='field'?'#cfe2ff':'#eef0fb'))}" font-size="9" font-weight="700" style="filter:drop-shadow(0 0 3px rgba(5,4,15,.9))">${esc(d.name)}${isGu?'청':''}</text></g>`; }
  });
  let gnodes=""; GX_GROUPS.forEach(g=>{ if(g.edge||!collapsed[g.k]) return; const n=counts[g.k]||0; const inF=!focus||focus===g.k; const Rc=Math.min(24,12+Math.sqrt(n)*1.7); halos+=`<circle cx="${g.cx}" cy="${g.cy}" r="${(Rc*2).toFixed(1)}" fill="${g.color}" opacity="${inF?0.5:0.05}"/>`; gnodes+=`<g class="gx-gnode" data-gxcollapse="${g.k}" opacity="${inF?1:0.1}" style="cursor:pointer"><polygon points="${gxStarPts(g.cx,g.cy,Rc,0)}" fill="${g.color}" stroke="rgba(255,255,255,.7)" stroke-width="1.3" stroke-linejoin="round"/><circle cx="${g.cx}" cy="${g.cy}" r="${(Rc*0.55).toFixed(1)}" fill="url(#gxcore)"/><text x="${g.cx}" y="${(g.cy+4).toFixed(1)}" text-anchor="middle" fill="#10122a" font-size="12" font-weight="900" style="pointer-events:none">${n}</text></g>`; });
  const haloG=`<g filter="url(#gxsoft)">${halos}</g>`;
  const CH={x:600,y:235}; let _rays=""; for(let a=0;a<12;a++){ const rad=a*Math.PI/6; _rays+=`<line x1="${(CH.x+Math.cos(rad)*16).toFixed(1)}" y1="${(CH.y+Math.sin(rad)*16).toFixed(1)}" x2="${(CH.x+Math.cos(rad)*30).toFixed(1)}" y2="${(CH.y+Math.sin(rad)*30).toFixed(1)}" stroke="#ffe08a" stroke-width="${a%2?0.7:1.3}" opacity="0.5"/>`; }
  const cityHall=`<g style="pointer-events:none"><circle cx="${CH.x}" cy="${CH.y}" r="46" fill="#ffd86b" opacity="0.12" style="filter:url(#gxblur)"/>${_rays}<polygon points="${gxStarPts(CH.x,CH.y,17,0)}" fill="#ffe08a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${CH.x}" cy="${CH.y}" r="7.5" fill="url(#gxcore)"/><circle cx="${CH.x}" cy="${CH.y}" r="20" fill="none" stroke="#ffe08a" stroke-width="0.8" opacity="0.6"><animate attributeName="r" values="18;32;18" dur="3.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.6;0;0.6" dur="3.6s" repeatCount="indefinite"/></circle><text x="${CH.x}" y="${(CH.y+36)}" text-anchor="middle" fill="#ffe9a8" font-size="12.5" font-weight="800" style="filter:drop-shadow(0 0 6px #ffd86b)">🏛 화성시청</text></g>`;
  const svg=`<svg viewBox="0 0 ${W} ${H}" class="gx-sky" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="gxbg" cx="50%" cy="32%" r="95%"><stop offset="0%" stop-color="#241d52"/><stop offset="42%" stop-color="#15122f"/><stop offset="100%" stop-color="#070615"/></radialGradient><radialGradient id="gxcore" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="0.95"/><stop offset="40%" stop-color="#fff" stop-opacity="0.4"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="gxvig" cx="50%" cy="46%" r="72%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#05040f" stop-opacity="0.6"/></radialGradient><filter id="gxsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.4"/></filter><filter id="gxblur" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="30"/></filter><filter id="gxglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4"/></filter><style>.gx2tw{animation:gx2tw 3.4s ease-in-out infinite}.gx2tw2{animation:gx2tw 5s ease-in-out infinite}.gx2tw3{animation:gx2tw 2.4s ease-in-out infinite}@keyframes gx2tw{0%,100%{opacity:.22}50%{opacity:.92}}</style></defs><rect width="${W}" height="${H}" fill="url(#gxbg)"/>${nebula}${dots}<g style="filter:url(#gxglow)">${conn}</g>${focus?"":wline}${haloG}${glabels}${labels}${stars}${gnodes}${cityHall}${focus?"":wmarks}<rect width="${W}" height="${H}" fill="url(#gxvig)" style="pointer-events:none"/></svg>`;
  let detail=""; if(sel){ const d=list.find(x=>x.name===sel); if(d){ const isB=boost.indexOf(d.name)>=0; const isW=worked.indexOf(d.name)>=0; detail=`<div class="gx-detail" style="border-color:${isW?'#ffd86b':(isB?'#ffd86b':d.color)}"><div class="gx-detail-h"><span class="dept-dot" style="background:${isB?'#ffd86b':d.color}"></span><b>${esc(d.name)}</b><span class="gx-cnt">${esc(d.glabel)}${d.tasks.length?(' · 중점과제 '+d.tasks.length+'건'):''}</span><button class="tt-ic" id="gxClose" style="margin-left:auto">✕</button></div>${d.tasks.length?`<ol class="gx-tasklist">${d.tasks.map((t,ti)=>{ const ds=(d.descs&&d.descs[ti])||""; return ds?`<li class="gx-task" data-gxtask="${ti}" style="cursor:pointer">${esc(t)} <span style="color:#ffd86b;font-size:13px;text-shadow:0 0 5px rgba(255,216,107,.9)">★</span><div class="gx-task-desc" style="display:none;margin:5px 0 2px;padding:7px 10px;background:rgba(255,255,255,.06);border-left:3px solid ${isW?'#ffd86b':d.color};border-radius:6px;font-size:12px;line-height:1.55;color:#d3d7e3">${esc(ds)}</div></li>`:`<li>${esc(t)}</li>`; }).join("")}</ol>`:`<p style="color:#8a93a0;font-size:12.5px;margin:2px 0 12px">등록된 향후 핵심 중점과제가 없습니다.</p>`}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="gx-boost${isW?' on':''}" id="gxWorkToggle">${isW?'★ 근무한 부서 해제':'☆ 근무한 부서로 추가'}</button><button class="gx-boost2${(wish.indexOf(d.name)>=0)?' on':''}" id="gxWishToggle">${(wish.indexOf(d.name)>=0)?'🌠 희망부서 해제':'🌠 희망부서로 추가'}</button></div></div>`; } }
  const legend=list.filter(x=>x.tasks.length>0).map(d=>{ const isB=boost.indexOf(d.name)>=0; return `<button class="gx-leg${sel===d.name?' on':''}" data-gxlegdept="${esc(d.name)}" style="color:${isB?'#b8902f':d.color}"><span class="dept-dot" style="background:${isB?'#ffd86b':d.color}"></span>${esc(d.name)} <em>${d.tasks.length}</em>${isB?' ★':''}</button>`; }).join("");
  const opts=Array.prototype.slice.call(new Set(list.map(d=>d.name))).map(nm=>`<option value="${esc(nm)}">`).join("");
  const _rm=loadGxRoadmap(); const _keyset=!!(loadGlobal("bigdata:claudeKey","")||"").trim();
  const _chipRow=(arr,pfx,cls)=> arr.length ? `<div class="gx-work-chips">${arr.map((nm,i)=>`<div class="gx-work-chip ${cls||''}"><span class="num">${i+1}</span><b>${esc(nm)}</b><button data-${pfx}left="${i}" title="앞으로">◀</button><button data-${pfx}right="${i}" title="뒤로">▶</button><button data-${pfx}del="${esc(nm)}" title="삭제">✕</button></div>`).join("")}</div>` : `<p class="gx-work-empty">아직 없습니다. 부서명을 입력해 추가하세요 (최대 10개).</p>`;
  const _keyBox = _keyset ? `<div class="gx-keyrow"><span style="color:#8ad36b;font-size:11.5px;font-weight:700">✓ AI 연동됨</span><button class="gx-mini" id="gxKeyEdit">키 변경</button></div>` : `<div class="gx-keyrow"><input id="gxKeyIn" class="gx-work-in" type="password" placeholder="Claude API 키(sk-ant-...)" style="min-width:240px"><button class="gx-work-btn" id="gxKeySave">키 저장</button></div>`;
  const workPanel=`<div class="gx-work">`
    +`<div class="gx-work-h">✦ 현재·근무 부서 <span class="gx-cap">${worked.length}/10</span><button class="gx-line-btn${showLine?' on':''}" id="gxWorkLineBtn">${showLine?'연결선 켜짐':'연결선 꺼짐'}</button></div>`
    +`<div class="gx-work-add"><input id="gxWorkAdd" class="gx-work-in" list="gxDeptOptions" placeholder="현재·근무 부서명 입력"><button class="gx-work-btn" id="gxWorkAddBtn">＋ 추가</button></div>`
    +_chipRow(worked,"gxwork","")
    +`<div class="gx-aiwrap"><button class="gx-ai-btn" id="gxConstBtn">✨ AI로 별자리 만들기</button>${(constData&&constData.name)?`<div class="gx-const"><div class="gx-const-name">✦ ${esc(constData.name)}</div><div class="gx-const-story">${esc(constData.story||'')}</div><button class="gx-mini" id="gxConstClear" style="margin-top:6px">지우기</button></div>`:`<span class="gx-aihint">근무 부서를 바탕으로 <b>실제 88개 별자리</b> 중 하나를 골라 이름·이야기를 붙이고 별들을 곡선으로 이어줍니다. (2개 이상 입력 · AI 키가 있으면 더 어울리는 별자리를 골라줍니다)</span>`}</div>`
    +_keyBox
    +`</div>`;
  const _allCol=GX_GROUPS.filter(g=>!g.edge).every(g=>collapsed[g.k]); const _colBtn=`<button class="gx-chip" id="gxCollapseAll" style="border-color:#ffffff55;color:#dfe4f0;font-weight:800">${_allCol?'\u25be \ubaa8\ub450 \ud3bc\uce58\uae30':'\u25b8 \ubaa8\ub450 \uc811\uae30'}</button>`;
  const chips=`<button class="gx-chip${!focus?' on':''}" data-gxfocus="">전체</button>`+GX_GROUPS.map(g=>`<button class="gx-chip${focus===g.k?' on':''}" data-gxfocus="${g.k}" style="${focus===g.k?`background:${g.color};border-color:${g.color};color:#0c1020`:`color:${g.color};border-color:${g.color}55`}">${g.label}</button>`).join("")+`<button class="gx-chip" id="gxToggleLabels" style="${hideLabels?'background:#8fd3ff;border-color:#8fd3ff;color:#08263a':'color:#8fd3ff;border-color:#8fd3ff55'}">${hideLabels?'🏷 부서명 표시':'🏷 부서명 숨기기'}</button>`;
  return `<div class="view gx-view"><div class="gx-head">${ontoModeSwitch()}<h2 class="dept-title">🌌 은하수 — 화성특례시 부서 별자리</h2><p class="dept-sub">전체 <b>${list.length}개 부서</b>를 4개 상임위원회 기준 <b>8개 별자리</b>(기획·행정 / 경제·환경 / 문화·복지 / 도시·건설)로 펼쳤습니다. 각 별은 부서이며, 별 크기는 핵심 추진과제 수입니다. 별에 마우스를 올리면 부서·대표과제가, <b>클릭하면 그 부서의 핵심 추진과제 목록</b>이 나옵니다. 아래에 <b>근무했던 부서</b>를 적으면 그 별들이 이어져 ‘나의 별자리’가 됩니다.</p><div class="gx-chips">${_colBtn}${chips}</div></div><div class="gx-skywrap">${svg}<div id="gx-tip" class="gx-tip"></div></div>${detail}${workPanel}<div class="gx-legend">${legend}</div></div>`;
}
function bindGalaxy(){
  document.querySelectorAll("[data-gxmode]").forEach(b=>b.onclick=()=>{ state.gxMode=b.dataset.gxmode; rerender(); });
  if(state.gxMode==="onto"){ bindOnto(); return; }
  const wrap=document.querySelector(".gx-skywrap"); const tip=document.getElementById("gx-tip");
  const move=e=>{ if(!tip||!wrap) return; const rect=wrap.getBoundingClientRect(); let x=e.clientX-rect.left+14, y=e.clientY-rect.top+14; if(x>rect.width-240) x=rect.width-240; tip.style.left=x+"px"; tip.style.top=y+"px"; };
  document.querySelectorAll("[data-gxdeptstar]").forEach(s=>{
    s.addEventListener("mouseenter",()=>{ if(!tip) return; const cnt=+s.dataset.gxcount; tip.innerHTML=`<div class="gx-tip-dept2">🏛 ${esc(s.dataset.gxdeptstar)}</div>`+(cnt>0?`<div class="gx-tip-cnt">향후 핵심 중점과제 ${cnt}건</div><div class="gx-tip-task">${esc(s.dataset.gxsample)}${cnt>1?' 외':''}</div>`:`<div class="gx-tip-cnt">기능군 · ${esc(s.dataset.gxgroup)}</div>`); tip.style.display="block"; });
    s.addEventListener("mousemove",move);
    s.addEventListener("mouseleave",()=>{ if(tip) tip.style.display="none"; });
    s.onclick=()=>{ state.gxSelDept=s.dataset.gxdeptstar; rerender(); };
  });
  document.querySelectorAll("[data-gxlegdept]").forEach(b=>b.onclick=()=>{ state.gxSelDept=b.dataset.gxlegdept; rerender(); });
  document.querySelectorAll("[data-gxfocus]").forEach(b=>b.onclick=()=>{ const k=b.dataset.gxfocus; state.gxFocus=(state.gxFocus===k)?"":k; rerender(); });
  document.querySelectorAll("[data-gxcollapse]").forEach(el=>el.addEventListener("click",(e)=>{ e.stopPropagation(); const k=el.dataset.gxcollapse; const c=loadGxCollapsed(); c[k]=!c[k]; saveGxCollapsed(c); rerender(); }));
  const _ca=document.getElementById("gxCollapseAll"); if(_ca) _ca.onclick=()=>{ const c=loadGxCollapsed(); const ks=GX_GROUPS.filter(g=>!g.edge).map(g=>g.k); const allc=ks.every(k=>c[k]); ks.forEach(k=>{ c[k]=!allc; }); saveGxCollapsed(c); rerender(); };
  const _tl=document.getElementById("gxToggleLabels"); if(_tl) _tl.onclick=()=>{ saveGlobal("bigdata:gxHideLabels", !(loadGlobal("bigdata:gxHideLabels",false)===true)); rerender(); };
  const cl=document.getElementById("gxClose"); if(cl) cl.onclick=()=>{ state.gxSelDept=null; rerender(); };
  document.querySelectorAll("[data-gxtask]").forEach(li=>li.addEventListener("click",(e)=>{ e.stopPropagation(); const dv=li.querySelector(".gx-task-desc"); if(dv) dv.style.display=(dv.style.display==="block")?"none":"block"; }));
  const bb=document.getElementById("gxBoostBtn"); if(bb) bb.onclick=()=>{ const dep=state.gxSelDept; if(!dep) return; let b=loadGxBoost(); if(b.indexOf(dep)>=0) b=b.filter(x=>x!==dep); else b=b.concat([dep]); saveGxBoost(b); rerender(); };
  const wt=document.getElementById("gxWorkToggle"); if(wt) wt.onclick=()=>{ const dep=state.gxSelDept; if(!dep) return; let wk=loadGxWorked(); if(wk.indexOf(dep)>=0) wk=wk.filter(x=>x!==dep); else wk=wk.concat([dep]); saveGxWorked(wk); rerender(); };
  const wsht=document.getElementById("gxWishToggle"); if(wsht) wsht.onclick=()=>{ const dep=state.gxSelDept; if(!dep) return; let a=loadGxWish(); if(a.indexOf(dep)>=0) a=a.filter(x=>x!==dep); else { if(a.length>=10){ alert("희망부서는 최대 10개까지 추가할 수 있습니다."); return; } a=a.concat([dep]); } saveGxWish(a); rerender(); };
  const _allNames=()=>galaxyBuildList().map(d=>d.name);
  const _addTo=(loader,saver,nm)=>{ nm=(nm||"").trim(); if(!nm) return; if(_allNames().indexOf(nm)<0){ alert("부서명을 정확히 입력하거나 자동완성 목록에서 선택하세요."); return; } let a=loader(); if(a.indexOf(nm)>=0){ rerender(); return; } if(a.length>=10){ alert("최대 10개까지 추가할 수 있습니다."); return; } a=a.concat([nm]); saver(a); rerender(); };
  const _reorder=(loader,saver,i,dir)=>{ let a=loader(); const j=i+dir; if(j<0||j>=a.length) return; const t=a[i]; a[i]=a[j]; a[j]=t; saver(a); rerender(); };
  const wa=document.getElementById("gxWorkAdd"), wab=document.getElementById("gxWorkAddBtn");
  if(wab) wab.onclick=()=>_addTo(loadGxWorked,saveGxWorked,wa&&wa.value);
  if(wa) wa.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); _addTo(loadGxWorked,saveGxWorked,wa.value);} });
  const wia=document.getElementById("gxWishAdd"), wib=document.getElementById("gxWishAddBtn");
  if(wib) wib.onclick=()=>_addTo(loadGxWish,saveGxWish,wia&&wia.value);
  if(wia) wia.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); _addTo(loadGxWish,saveGxWish,wia.value);} });
  document.querySelectorAll("[data-gxworkdel]").forEach(b=>b.onclick=()=>{ saveGxWorked(loadGxWorked().filter(x=>x!==b.dataset.gxworkdel)); rerender(); });
  document.querySelectorAll("[data-gxworkleft]").forEach(b=>b.onclick=()=>_reorder(loadGxWorked,saveGxWorked,+b.dataset.gxworkleft,-1));
  document.querySelectorAll("[data-gxworkright]").forEach(b=>b.onclick=()=>_reorder(loadGxWorked,saveGxWorked,+b.dataset.gxworkright,1));
  document.querySelectorAll("[data-gxwishdel]").forEach(b=>b.onclick=()=>{ saveGxWish(loadGxWish().filter(x=>x!==b.dataset.gxwishdel)); rerender(); });
  document.querySelectorAll("[data-gxwishleft]").forEach(b=>b.onclick=()=>_reorder(loadGxWish,saveGxWish,+b.dataset.gxwishleft,-1));
  document.querySelectorAll("[data-gxwishright]").forEach(b=>b.onclick=()=>_reorder(loadGxWish,saveGxWish,+b.dataset.gxwishright,1));
  const _hasKey=()=>!!(loadGlobal("bigdata:claudeKey","")||"").trim();
  const ks2=document.getElementById("gxKeySave"); if(ks2) ks2.onclick=()=>{ const v=(document.getElementById("gxKeyIn").value||"").trim(); if(!v){ alert("키를 입력하세요."); return; } saveGlobal("bigdata:claudeKey",v); rerender(); };
  const ke2=document.getElementById("gxKeyEdit"); if(ke2) ke2.onclick=()=>{ if(confirm("저장된 Claude 키를 지우고 새로 입력할까요?")){ saveGlobal("bigdata:claudeKey",""); rerender(); } };
  const cb2=document.getElementById("gxConstBtn"); if(cb2) cb2.onclick=async()=>{
    const wk=loadGxWorked(); if(wk.length<2){ alert("현재·근무 부서를 2개 이상 추가하세요."); return; }
    const C=GX_CONSTELLATIONS||[]; if(!C.length){ alert("별자리 데이터가 없습니다."); return; }
    const rnd=()=>C[Math.floor(Math.random()*C.length)];
    if(_hasKey()){
      cb2.disabled=true; const o=cb2.textContent; cb2.textContent="별자리 그리는 중...";
      try{
        const names=C.map(c=>c.ko).join(", ");
        const pr="당신은 사람의 경력을 별자리에 빗대는 작가입니다. 아래 [실제 별자리 목록] 중에서 한 화성특례시 공무원의 근무 여정에 가장 어울리는 별자리 하나만 고르고, 왜 어울리는지 2~3문장의 한국어 이야기를 지어주세요. 반드시 목록 안의 별자리만 고르세요.\n[근무 부서(순서대로)] "+wk.join(", ")+"\n[실제 별자리 목록] "+names+"\n\n다른 말 없이 JSON 한 줄로만 답하세요: {\"const\":\"목록의 별자리 한글명\",\"story\":\"...\"}";
        let out=await askClaude(pr); out=String(out||"").replace(/```json|```/g,"").trim();
        let obj=null; try{ obj=JSON.parse(out); }catch(_){ const m=out.match(/\{[\s\S]*\}/); if(m){ try{ obj=JSON.parse(m[0]); }catch(e){} } }
        let pick=null; if(obj&&obj.const){ const key=String(obj.const).replace(/자리$/,"").trim(); pick=C.find(c=>c.ko===key)||C.find(c=>key.indexOf(c.ko)>=0); }
        if(!pick) pick=rnd();
        const story=(obj&&obj.story)?String(obj.story).slice(0,400):gxConstStory(pick,wk);
        saveGxConst({name:pick.ko+"자리", la:pick.la, story:story});
      }catch(e){ const p=rnd(); saveGxConst({name:p.ko+"자리", la:p.la, story:gxConstStory(p,wk)}); }
      cb2.disabled=false; cb2.textContent=o;
    } else {
      const p=rnd(); saveGxConst({name:p.ko+"자리", la:p.la, story:gxConstStory(p,wk)});
    }
    rerender();
  };
  const cc2=document.getElementById("gxConstClear"); if(cc2) cc2.onclick=()=>{ saveGxConst(null); rerender(); };
  const rb2=document.getElementById("gxRoadmapBtn"); if(rb2) rb2.onclick=async()=>{ if(!_hasKey()){ alert("먼저 Claude API 키를 입력하세요."); return; } const gv=id=>{ const el=document.getElementById(id); return el?(el.value||"").trim():""; }; const interest=gv("gxRmInterest"),talent=gv("gxRmTalent"),target=gv("gxRmTarget"),etc=gv("gxRmEtc"); const wk=loadGxWorked(),ws=loadGxWish(); rb2.disabled=true; const o=rb2.textContent; rb2.textContent="추천 받는 중..."; try{ const pr="당신은 화성특례시 공무원의 경력개발(보직경로)을 설계하는 전문 컨설턴트입니다. 화성시 실제 부서 맥락에 맞춰 실무적으로 조언하세요.\n[현재·근무 부서] "+(wk.join(", ")||"미입력")+"\n[희망 부서] "+(ws.join(", ")||"미입력")+"\n[관심 분야] "+(interest||"미입력")+"\n[재능·강점] "+(talent||"미입력")+"\n[가고 싶은 부서/직무] "+(target||"미입력")+"\n[기타] "+(etc||"미입력")+"\n\n위를 바탕으로 단계별 커리어 로드맵을 한국어 개조식으로 간결히 작성하세요. 다음을 포함: 1) 추천 목표 부서 2~3곳과 이유, 2) 단기·중기·장기로 거쳐가면 좋을 부서/직무와 이유, 3) 키워야 할 역량·자격. 너무 길지 않게."; const out=await askClaude(pr); saveGxRoadmap({interest:interest,talent:talent,target:target,etc:etc,result:String(out||"").trim()}); }catch(e){ alert("AI 호출 실패: 키/네트워크를 확인하세요.\n"+((e&&e.message)||"")); } rb2.disabled=false; rb2.textContent=o; rerender(); };
  const rmc2=document.getElementById("gxRmClear"); if(rmc2) rmc2.onclick=()=>{ saveGxRoadmap(null); rerender(); };
  const lb=document.getElementById("gxWorkLineBtn"); if(lb) lb.onclick=()=>{ state.gxWorkLine=(state.gxWorkLine===false)?true:false; rerender(); };
}
function navTabs(){
  try{ const TV="2026-08-27-r7"; if(localStorage.getItem("navTabVer")!==TV){ localStorage.removeItem("navTabOrder"); localStorage.setItem("navTabVer",TV); } }catch(e){}
  let saved=null; try{ saved=JSON.parse(localStorage.getItem("navTabOrder")||"null"); }catch{}
  if(!Array.isArray(saved)) return DEFAULT_TABS.slice();
  const map=new Map(DEFAULT_TABS); const ordered=[];
  saved.forEach(k=>{ if(map.has(k)) ordered.push([k,map.get(k)]); });
  DEFAULT_TABS.forEach(([k,l])=>{ if(saved.includes(k)) return; if(k==="takeover"){ const hi=ordered.findIndex(t=>t[0]==="handover"); if(hi>-1){ ordered.splice(hi+1,0,[k,l]); return; } } ordered.push([k,l]); });
  return ordered;
}
function saveNavOrder(keys){ try{ localStorage.setItem("navTabOrder",JSON.stringify(keys)); }catch(e){} }
function ttNowHM(){ const d=new Date(); return d.getHours().toString().padStart(2,"0")+":"+d.getMinutes().toString().padStart(2,"0"); }
function ttDefault(){
  const blk=(o)=>Object.assign({id:"blk_"+uid(),color:"blue",display:"list",span:1,items:[],text:""},o);
  const it=(o)=>Object.assign({id:"it_"+uid()},o);
  const d={ page:"대시보드", updated:ttNowHM(), versions:[], pages:{} };
  TT_PAGES.forEach(([p])=>d.pages[p]={cols:4,blocks:[]});
  d.pages["대시보드"]={cols:4,blocks:[
    blk({type:"checklist",title:"오늘 할 일",color:"blue",items:[
      it({text:"제안서 검토 및 수정",status:"오늘 마감",done:false}),
      it({text:"예산안 검토 회의 준비",status:"진행 중",done:false}),
      it({text:"보도자료 초안 작성",status:"대기",done:false}),
      it({text:"내부 결재 상신",status:"대기",done:false}),
    ]}),
    blk({type:"progress",title:"진행 중 업무",color:"blue",items:[
      it({text:"스마트 행정 시스템 구축",pct:60}),
      it({text:"2025년 예산 편성",pct:40}),
      it({text:"민원 프로세스 개선",pct:20}),
    ]}),
    blk({type:"schedule",title:"이번 주 일정",color:"green",items:[
      it({date:"05.20(월)",text:"부서 주간회의",time:"10:00"}),
      it({date:"05.21(화)",text:"예산 심의 회의",time:"14:00"}),
      it({date:"05.22(수)",text:"보고자료 검토",time:"11:00"}),
      it({date:"05.23(목)",text:"사업 추진 점검",time:"16:00"}),
    ]}),
    blk({type:"list",title:"최근 문서",color:"gray",items:[
      it({text:"스마트행정_제안서_v2.pdf",sub:"05.19"}),
      it({text:"2025년_예산안_초안.xlsx",sub:"05.18"}),
      it({text:"업무보고_자료.pptx",sub:"05.17"}),
      it({text:"회의록_20250516.hwp",sub:"05.16"}),
    ]}),
    blk({type:"checklist",title:"반복업무 체크리스트",color:"green",items:[
      it({text:"주간 업무보고 작성 (매주 금)",status:"완료",done:true}),
      it({text:"민원 현황 검토 (매일)",status:"완료",done:true}),
      it({text:"데이터 백업 (매주 수)",status:"대기",done:false}),
      it({text:"자료 취합 (매월 말)",status:"대기",done:false}),
    ]}),
    blk({type:"memo",title:"쪽지보고 메모",color:"orange",text:"오늘 15시까지 보고자료\n최종 검토 부탁드립니다.\n- 기획팀\n\n05.20 09:15"}),
    blk({type:"list",title:"협업/회의",color:"purple",items:[
      it({text:"[회의] 예산 심의 사전 회의",sub:"05.21 14:00"}),
      it({text:"[협업] 시스템 구축 TF",sub:"진행 중"}),
      it({text:"[회의] 사업 추진 점검 회의",sub:"05.23 16:00"}),
    ]}),
    blk({type:"text",title:"AI 요약",color:"blue",text:"진행 중인 업무 3건, 오늘 할 일 4건이 예정되어 있습니다. 예산 검토와 보고자료 작성이 우선순위입니다."}),
    blk({type:"links",title:"빠른 링크",color:"gray",span:4,items:[
      it({label:"전자결재"}),it({label:"업무 포털"}),it({label:"지식공유"}),it({label:"법령정보"}),it({label:"통계시스템"}),
    ]}),
  ]};
  return d;
}
function ttLoad(){ let d=loadGlobal("bigdata:timetree",null); if(!d||!d.pages) d=ttDefault(); return d; }
function ttSave(){ try{ saveGlobal("bigdata:timetree", state.tt.data); }catch(e){} }
function ttTouch(){ if(state.tt&&state.tt.data){ state.tt.data.updated=ttNowHM(); } clearTimeout(_ttSaveT); _ttSaveT=setTimeout(ttSave,350); }
function ttInit(){ if(!state.tt) state.tt={data:ttLoad(), sel:null, showVer:false, addMenu:false}; }
function ttPage(){ return state.tt.data.pages[state.tt.data.page]; }
function ttBlock(id){ return ttPage().blocks.find(b=>b.id===id); }
function ttSetBlock(id,f,v){ const b=ttBlock(id); if(b){ b[f]=v; ttTouch(); } }
function ttSetItem(bid,iid,f,v){ const b=ttBlock(bid); if(!b)return; const i=(b.items||[]).find(x=>x.id===iid); if(i){ i[f]=v; ttTouch(); } }
function timetreeHTML(){
  ttInit();
  const d=state.tt.data;
  return `<div class="view tt-root">
    <div class="tt-topbar">
      <div class="tt-logo">🌳 업무 타임트리</div>
      <div class="tt-save"><span class="tt-dot">✔</span> 자동 저장 · <span style="color:#8a93a0">수정됨 ${esc(d.updated||"")}</span></div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="ghost-btn" id="ttVerBtn" style="font-size:12px;padding:6px 12px">🕘 버전 저장</button>
      </div>
    </div>
    <div class="tt-shell">
      <div class="tt-side">
        ${TT_PAGES.map(([p,ic])=>`<div class="tt-side-item ${d.page===p?'active':''}" data-ttpage="${esc(p)}">${ic} ${esc(p)}</div>`).join("")}
        <div class="tt-side-help">💡 <b>드래그 & 드롭 안내</b><br><span>블록의 ⠿ 손잡이를 끌어 위치를 바꾸고, 우측 패널에서 표시방식·색상·너비를 설정하세요.</span></div>
      </div>
      <div class="tt-mainwrap">
        <div class="tt-actionbar">
          <span class="tt-hint">블록을 드래그하여 원하는 위치로 이동하세요. 우측 ⚙ 설정에서 표시방식·색상·너비를 바꿀 수 있습니다.</span>
          <span style="margin-left:auto;display:flex;gap:6px;align-items:center">
            <span class="tt-cols">레이아웃
              ${[1,2,3,4].map(c=>`<button class="tt-col-btn ${ttPage().cols===c?'active':''}" data-ttcols="${c}">${c}열</button>`).join("")}
            </span>
            <span style="position:relative">
              <button class="cta" id="ttAddBlock" style="font-size:12.5px;padding:7px 14px">＋ 블록 추가</button>
              ${state.tt.addMenu?`<div class="tt-menu" style="right:0;left:auto;top:34px">
                ${[["checklist","☑ 체크리스트"],["progress","▥ 진행률"],["schedule","🗓 일정"],["list","📄 목록"],["memo","📝 메모"],["links","🔗 링크"],["text","✍ 텍스트"]].map(([t,l])=>`<button data-ttadd="${t}">${l}</button>`).join("")}
              </div>`:""}
            </span>
          </span>
        </div>
        ${state.tt.showVer?ttVersionsHTML():""}
        <div class="tt-board" id="tt-board" style="grid-template-columns:repeat(${ttPage().cols},1fr)">
          ${ttPage().blocks.map(b=>ttBlockHTML(b)).join("")}
          ${ttPage().blocks.length===0?'<p class="empty" style="grid-column:1/-1;padding:40px">블록이 없습니다. 우측 위 「＋ 블록 추가」로 추가하세요.</p>':''}
        </div>
        ${ttCoreValuesHTML()}
      </div>
      ${state.tt.sel?ttPanelHTML():""}
    </div>
  </div>`;
}
function ttBlockHTML(b){
  const c=TT_COLORS[b.color]||TT_COLORS.blue;
  const span=Math.min(b.span||1, ttPage().cols);
  return `<div class="tt-block" data-ttblk="${b.id}" style="grid-column:span ${span};--bc:${c}">
    <div class="tt-blk-head" data-tthead="${b.id}">
      <span class="tt-grip" title="드래그하여 이동">⠿</span>
      <span class="tt-blk-dot"></span>
      <span class="tt-blk-title">${esc(b.title||"제목 없음")}</span>
      <span style="margin-left:auto;display:flex;gap:2px">
        <button class="tt-ic" data-ttedit="${b.id}" title="설정">✎</button>
        <button class="tt-ic" data-ttmenu="${b.id}" title="설정">⋮</button>
      </span>
    </div>
    <div class="tt-blk-body">${ttBodyHTML(b)}</div>
  </div>`;
}
function ttBodyHTML(b){
  if(b.type==="memo") return `<div class="tt-memo">${esc(b.text||"").replace(/\n/g,"<br>")}</div>`;
  if(b.type==="text") return `<div class="tt-text">${esc(b.text||"").replace(/\n/g,"<br>")}</div>`;
  if(b.type==="links") return `<div class="tt-links">${(b.items||[]).map(i=>`<button class="tt-link" data-ttlink="${i.id}">🔗 ${esc(i.label||"링크")}</button>`).join("")}<button class="tt-link tt-link-add" data-ttadditem="${b.id}">＋ 링크 추가</button></div>`;
  if(b.type==="progress") return (b.items||[]).map(i=>`<div class="tt-prog"><div class="tt-prog-top"><span>${esc(i.text||"")}</span><span class="tt-prog-pct">${Number(i.pct)||0}%</span></div><div class="tt-prog-track"><div class="tt-prog-fill" style="width:${Math.max(0,Math.min(100,Number(i.pct)||0))}%"></div></div></div>`).join("")+`<button class="tt-additem" data-ttadditem="${b.id}">＋ 항목 추가</button>`;
  // checklist / list / schedule  → 표시방식 적용
  const items=b.items||[];
  if(b.display==="table"){
    const cols = b.type==="checklist"?["완료","내용","상태"] : b.type==="schedule"?["일자","내용","시간"] : ["내용","비고"];
    return `<table class="tt-tbl"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${items.map(i=>ttRowCells(b,i)).join("")}</tbody></table><button class="tt-additem" data-ttadditem="${b.id}">＋ 항목 추가</button>`;
  }
  const wrapCls = b.display==="card"?"tt-cards":"tt-list";
  return `<div class="${wrapCls}">${items.map(i=>ttItemHTML(b,i)).join("")}</div><button class="tt-additem" data-ttadditem="${b.id}">＋ 항목 추가</button>`;
}
function ttStatusBadge(s){ const map={"오늘 마감":"#e85f8a","진행 중":"#2f6fed","완료":"#2b9e5e","대기":"#9aa3b0"}; const c=map[s]||"#9aa3b0"; return `<span class="tt-badge" style="background:${c}1a;color:${c}">${esc(s||"대기")}</span>`; }
function ttItemHTML(b,i){
  if(b.type==="checklist") return `<div class="tt-it tt-it-check ${i.done?'done':''}"><input type="checkbox" data-ttchk="${b.id}|${i.id}" ${i.done?'checked':''}><span class="tt-it-text">${esc(i.text||"")}</span>${ttStatusBadge(i.status)}<button class="tt-it-x" data-ttdelitem="${b.id}|${i.id}">×</button></div>`;
  if(b.type==="schedule") return `<div class="tt-it tt-it-sch"><span class="tt-sch-date">${esc(i.date||"")}</span><span class="tt-it-text">${esc(i.text||"")}</span><span class="tt-sch-time">${esc(i.time||"")}</span><button class="tt-it-x" data-ttdelitem="${b.id}|${i.id}">×</button></div>`;
  return `<div class="tt-it"><span class="tt-it-text">${esc(i.text||"")}</span><span class="tt-it-sub">${esc(i.sub||"")}</span><button class="tt-it-x" data-ttdelitem="${b.id}|${i.id}">×</button></div>`;
}
function ttRowCells(b,i){
  if(b.type==="checklist") return `<tr><td style="text-align:center"><input type="checkbox" data-ttchk="${b.id}|${i.id}" ${i.done?'checked':''}></td><td>${esc(i.text||"")}</td><td>${ttStatusBadge(i.status)}</td></tr>`;
  if(b.type==="schedule") return `<tr><td>${esc(i.date||"")}</td><td>${esc(i.text||"")}</td><td>${esc(i.time||"")}</td></tr>`;
  return `<tr><td>${esc(i.text||"")}</td><td>${esc(i.sub||"")}</td></tr>`;
}
function ttPanelHTML(){
  const b=ttBlock(state.tt.sel); if(!b){ state.tt.sel=null; return ""; }
  const colorDots=Object.keys(TT_COLORS).map(k=>`<button class="tt-color ${b.color===k?'active':''}" data-ttcolor="${k}" style="background:${TT_COLORS[k]}"></button>`).join("");
  const disp=[["list","목록"],["card","카드"],["table","표"]];
  const showDisp=["checklist","list","schedule"].includes(b.type);
  const textBlock=["memo","text"].includes(b.type);
  return `<div class="tt-panel">
    <div class="tt-panel-h">블록 설정 <button class="tt-ic" id="ttPanelClose" style="margin-left:auto">✕</button></div>
    <label class="tt-pl">블록명</label>
    <input class="inp" id="ttBlkName" value="${esc(b.title||"")}">
    ${showDisp?`<label class="tt-pl">표시방식</label>
      <div class="tt-seg">${disp.map(([v,l])=>`<button class="${b.display===v?'active':''}" data-ttdisp="${v}">${l}</button>`).join("")}</div>`:""}
    ${textBlock?`<label class="tt-pl">내용</label><textarea class="txt" id="ttBlkText" rows="6">${esc(b.text||"")}</textarea>`:""}
    <label class="tt-pl">색상</label>
    <div class="tt-colors">${colorDots}</div>
    <label class="tt-pl">너비</label>
    <div class="tt-seg">${[1,2,3,4].map(n=>`<button class="${(b.span||1)===n?'active':''}" data-ttspan="${n}">${n===4?'전체':n+'칸'}</button>`).join("")}</div>
    <div class="tt-panel-btns">
      <button class="cta" id="ttDup" style="width:100%">복제</button>
      <button class="ghost-btn" id="ttDel" style="width:100%;color:#c0392b;border-color:#f0c4c4">삭제</button>
    </div>
  </div>`;
}
function ttVersionsHTML(){
  const vs=state.tt.data.versions||[];
  return `<div class="tt-ver">
    <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">🕘 저장된 버전 (${vs.length})</b><button class="tt-ic" id="ttVerClose">✕</button></div>
    ${vs.length===0?'<p class="hint-sm" style="margin:8px 0">아직 저장된 버전이 없습니다. 「버전 저장」을 누르면 현재 화면이 기록됩니다.</p>':
      `<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">${vs.slice().reverse().map(v=>`<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;background:#fff;border:1px solid var(--line);border-radius:7px;padding:6px 10px"><span>${esc(v.ts)} · ${esc(v.page)} (블록 ${v.count}개)</span><button class="ghost-btn" data-ttrestore="${esc(v.ts)}" style="font-size:11px;padding:3px 9px;color:var(--blue)">복원</button></div>`).join("")}</div>`}
  </div>`;
}
function ttCoreValuesHTML(){
  const vals=[["🧱","블록 단위 구성","필요한 기능만 블록으로 추가"],["✏️","상시 수정 가능","언제든 자유롭게 수정"],["💾","자동 저장","변경 즉시 자동 저장"],["🗄️","버전 관리","이전 상태로 복원 가능"],["👤","나만의 화면","내 업무 스타일대로 구성"]];
  return `<div class="tt-foot">
    <div class="tt-foot-title">업무 타임트리의 핵심 가치</div>
    <div class="tt-foot-grid">${vals.map(([i,t,s])=>`<div class="tt-foot-card"><div class="tt-foot-ic">${i}</div><b>${t}</b><span>${s}</span></div>`).join("")}</div>
  </div>`;
}
function bindTimetree(){
  ttInit();
  const board=$("tt-board");
  // 좌측 페이지 전환
  document.querySelectorAll("[data-ttpage]").forEach(el=>el.onclick=()=>{ state.tt.data.page=el.dataset.ttpage; state.tt.sel=null; ttSave(); rerender(); });
  // 레이아웃 열수
  document.querySelectorAll("[data-ttcols]").forEach(b=>b.onclick=()=>{ ttPage().cols=Number(b.dataset.ttcols); ttTouch(); rerender(); });
  // 블록 추가 메뉴
  const ab=$("ttAddBlock"); if(ab) ab.onclick=(e)=>{ e.stopPropagation(); state.tt.addMenu=!state.tt.addMenu; rerender(); };
  document.querySelectorAll("[data-ttadd]").forEach(b=>b.onclick=()=>{ ttAddBlock(b.dataset.ttadd); });
  if(state.tt.addMenu) setTimeout(()=>document.addEventListener("click",()=>{ if(state.tt.addMenu){state.tt.addMenu=false;rerender();} },{once:true}),0);
  // 버전
  const vb=$("ttVerBtn"); if(vb) vb.onclick=()=>{ const vs=state.tt.data.versions=state.tt.data.versions||[]; vs.push({ts:new Date().toLocaleString("ko-KR",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}), page:state.tt.data.page, count:ttPage().blocks.length, snap:JSON.stringify(state.tt.data.pages)}); if(vs.length>12)vs.shift(); ttSave(); state.tt.showVer=true; rerender(); };
  const vc=$("ttVerClose"); if(vc) vc.onclick=()=>{ state.tt.showVer=false; rerender(); };
  document.querySelectorAll("[data-ttrestore]").forEach(b=>b.onclick=()=>{ const v=(state.tt.data.versions||[]).find(x=>x.ts===b.dataset.ttrestore); if(v&&confirm("이 버전으로 복원할까요? 현재 내용은 덮어쓰여집니다.")){ try{ state.tt.data.pages=JSON.parse(v.snap); ttSave(); state.tt.showVer=false; rerender(); }catch(e){} } });

  if(board){
    // 위임: 입력/변경
    board.addEventListener("input", e=>{ const t=e.target; if(t.dataset.ttitext){ const [bid,iid]=t.dataset.ttitext.split("|"); ttSetItem(bid,iid,"text",t.value); } });
    board.addEventListener("change", e=>{ const t=e.target; if(t.dataset.ttchk){ const [bid,iid]=t.dataset.ttchk.split("|"); const i=ttBlock(bid).items.find(x=>x.id===iid); i.done=t.checked; i.status=t.checked?"완료":(i.status==="완료"?"대기":i.status); ttTouch(); ttRenderBoard(); } });
    // 위임: 클릭
    board.addEventListener("click", e=>{
      const el=e.target.closest("[data-ttedit],[data-ttmenu],[data-ttadditem],[data-ttdelitem],[data-ttlink]");
      if(!el)return;
      if(el.dataset.ttedit||el.dataset.ttmenu){ state.tt.sel=el.dataset.ttedit||el.dataset.ttmenu; rerender(); }
      else if(el.dataset.ttadditem){ ttAddItem(el.dataset.ttadditem); }
      else if(el.dataset.ttdelitem){ const [bid,iid]=el.dataset.ttdelitem.split("|"); const b=ttBlock(bid); b.items=b.items.filter(x=>x.id!==iid); ttTouch(); ttRenderBoard(); }
      else if(el.dataset.ttlink){ alert("링크 연결은 ‘설정’에서 추후 지정할 수 있습니다."); }
    });
    ttBindDrag(board);
  }
  ttBindPanel();
}
function ttRenderBoard(){ const board=$("tt-board"); if(!board)return; board.innerHTML=ttPage().blocks.map(b=>ttBlockHTML(b)).join("")+(ttPage().blocks.length===0?'<p class="empty" style="grid-column:1/-1;padding:40px">블록이 없습니다.</p>':''); ttBindDrag(board); }
function ttAddBlock(type){
  const titleMap={checklist:"새 체크리스트",progress:"새 진행률",schedule:"새 일정",list:"새 목록",memo:"새 메모",links:"새 링크",text:"새 텍스트"};
  const b={id:"blk_"+uid(),type,title:titleMap[type]||"새 블록",color:"blue",display:"list",span:1,items:[],text:""};
  if(type==="memo"||type==="text") b.text="내용을 입력하세요.";
  ttPage().blocks.push(b); state.tt.addMenu=false; state.tt.sel=b.id; ttTouch(); rerender();
}
function ttAddItem(bid){
  const b=ttBlock(bid); if(!b)return;
  if(b.type==="checklist") b.items.push({id:"it_"+uid(),text:"새 할 일",status:"대기",done:false});
  else if(b.type==="progress") b.items.push({id:"it_"+uid(),text:"새 업무",pct:0});
  else if(b.type==="schedule") b.items.push({id:"it_"+uid(),date:"",text:"새 일정",time:""});
  else if(b.type==="links") b.items.push({id:"it_"+uid(),label:"새 링크"});
  else b.items.push({id:"it_"+uid(),text:"새 항목",sub:""});
  ttTouch(); state.tt.sel=bid; rerender();
}
function ttBindPanel(){
  if(!state.tt.sel) return;
  const b=ttBlock(state.tt.sel); if(!b) return;
  const nm=$("ttBlkName"); if(nm) nm.oninput=()=>{ b.title=nm.value; ttTouch(); const t=document.querySelector(`[data-ttblk="${b.id}"] .tt-blk-title`); if(t)t.textContent=nm.value; };
  const tx=$("ttBlkText"); if(tx) tx.oninput=()=>{ b.text=tx.value; ttTouch(); const body=document.querySelector(`[data-ttblk="${b.id}"] .tt-blk-body`); if(body)body.innerHTML=ttBodyHTML(b); };
  document.querySelectorAll("[data-ttdisp]").forEach(x=>x.onclick=()=>{ b.display=x.dataset.ttdisp; ttTouch(); rerender(); });
  document.querySelectorAll("[data-ttcolor]").forEach(x=>x.onclick=()=>{ b.color=x.dataset.ttcolor; ttTouch(); rerender(); });
  document.querySelectorAll("[data-ttspan]").forEach(x=>x.onclick=()=>{ b.span=Number(x.dataset.ttspan); ttTouch(); rerender(); });
  const pc=$("ttPanelClose"); if(pc) pc.onclick=()=>{ state.tt.sel=null; rerender(); };
  const dup=$("ttDup"); if(dup) dup.onclick=()=>{ const c=JSON.parse(JSON.stringify(b)); c.id="blk_"+uid(); (c.items||[]).forEach(i=>i.id="it_"+uid()); c.title=b.title+" (복제)"; const i=ttPage().blocks.findIndex(x=>x.id===b.id); ttPage().blocks.splice(i+1,0,c); ttTouch(); state.tt.sel=c.id; rerender(); };
  const del=$("ttDel"); if(del) del.onclick=()=>{ if(confirm(`「${b.title}」 블록을 삭제할까요?`)){ ttPage().blocks=ttPage().blocks.filter(x=>x.id!==b.id); state.tt.sel=null; ttTouch(); rerender(); } };
}
function ttBindDrag(board){
  let drag=null;
  board.querySelectorAll(".tt-block").forEach(block=>{
    const head=block.querySelector("[data-tthead]");
    if(head) head.addEventListener("mousedown",(e)=>{ if(e.target.closest("button,input,textarea,select"))return; block.setAttribute("draggable","true"); });
    block.addEventListener("dragstart",e=>{ drag=block.dataset.ttblk; block.classList.add("tt-dragging"); try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",drag);}catch(_){}}); 
    block.addEventListener("dragend",()=>{ block.removeAttribute("draggable"); block.classList.remove("tt-dragging"); board.querySelectorAll(".tt-block").forEach(x=>x.classList.remove("tt-drop")); });
    block.addEventListener("dragover",e=>{ e.preventDefault(); if(drag&&drag!==block.dataset.ttblk) block.classList.add("tt-drop"); });
    block.addEventListener("dragleave",()=>block.classList.remove("tt-drop"));
    block.addEventListener("drop",e=>{ e.preventDefault(); block.classList.remove("tt-drop"); const target=block.dataset.ttblk; if(!drag||drag===target){drag=null;return;}
      const arr=ttPage().blocks; const from=arr.findIndex(x=>x.id===drag); const moved=arr.splice(from,1)[0]; const to=arr.findIndex(x=>x.id===target); arr.splice(to,0,moved); ttTouch(); drag=null; rerender();
    });
  });
}
function tlDefault(){ return tlSeed3(); }
function tlSeed3(){
  const cB="cat_"+uid(), cP="cat_"+uid(), cW="cat_"+uid();
  const t=(date,title,cat)=>({id:"t_"+uid(),date,title,catId:cat,links:[],note:"",subs:[]});
  return { scale:"month", year:(new Date()).getFullYear(), period:(new Date()).getMonth(),
    categories:[
      {id:cB,name:"예산",color:TL_PALETTE[6]},
      {id:cP,name:"주요업무계획",color:TL_PALETTE[0]},
      {id:cW,name:"업무",color:TL_PALETTE[1]}
    ],
    tasks:[
      t("2026-03-25","제1회 추가경정예산안 심의",cB),
      t("2026-09-08","2025회계연도 결산안 심의",cB),
      t("2026-09-15","제2회 추가경정예산안 심의",cB),
      t("2026-11-25","2027년도 예산안·기금안 심의",cB),
      t("2026-12-21","제3회 추가경정예산안 심의",cB),
      t("2026-03-16","2026년도 주요업무계획보고 청취",cP),
      t("2026-10-19","2027년 예산관련 주요업무 계획보고",cP)
    ]
  };
}
function tlLoad(){ let d=loadGlobal("bigdata:timeline",null); if(!d||!d.tasks) d=tlDefault(); return d; }
function tlSnapsLoad(){ const a=loadGlobal("bigdata:timelineSnaps",[]); return Array.isArray(a)?a:[]; }
function tlSnapsSave(a){ try{ saveGlobal("bigdata:timelineSnaps", a); }catch(e){} }
function tlNowLabel(){ const d=new Date(); const p=n=>String(n).padStart(2,"0"); return `${d.getFullYear()}. ${p(d.getMonth()+1)}. ${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
function tlSaveSnapshot(){
  const title=prompt("저장할 기록의 제목을 입력하세요.", tlNowLabel()+" 타임라인");
  if(title===null) return;
  const snaps=tlSnapsLoad();
  snaps.unshift({ id:"snap_"+uid(), title:(title||"").trim()||tlNowLabel(), savedAt:tlNowLabel(), data:clone(state.tl.data) });
  tlSnapsSave(snaps); rerender();
}
function tlClearAll(){ if(!confirm("타임라인의 모든 ★(업무)를 비울까요?\n줄(분류)은 그대로 두고 별만 모두 지웁니다.")) return; state.tl.data.tasks=[]; state.tl.sel=null; tlSave(); rerender(); }
function tlSave(){ try{ saveGlobal("bigdata:timeline", state.tl.data); }catch(e){} }
function tlTouch(){ clearTimeout(_tlSaveT); _tlSaveT=setTimeout(tlSave,300); }
function tlInit(){ if(!state.tl) state.tl={data:tlLoad(), sel:null};
  const d=state.tl.data;
  if(!d._defMonth){ d._defMonth=1; d.scale="month"; const t=new Date(); d.year=t.getFullYear(); d.period=t.getMonth(); try{ tlSave(); }catch(e){} }
}
function tlAddStarExternal(o){
  try{
    const live=(state.tl&&state.tl.data)?state.tl.data:null;
    const d=live||tlLoad();
    if(!d.tasks) d.tasks=[];
    const cats=d.categories||[];
    const catId=(o.catId&&cats.some(c=>c.id===o.catId))?o.catId:((cats[0]||{}).id||"");
    d.tasks.push({id:"t_"+uid(), date:o.date, title:String(o.title||"새 업무").slice(0,60), catId, links:[], subs:[], note:String(o.note||"").slice(0,120), color:o.color||""});
    if(live){ tlTouch(); } else { saveGlobal("bigdata:timeline", d); }
    try{ localStorage.setItem(wsKey("bigdata:lastTlCat"), catId); }catch(e){}
    return true;
  }catch(e){ return false; }
}
function tlCatOptions(selId){
  const d=(state.tl&&state.tl.data)?state.tl.data:tlLoad();
  let last=selId||"";
  if(!last){ try{ last=localStorage.getItem(wsKey("bigdata:lastTlCat"))||""; }catch(e){} }
  return (d.categories||[]).map(c=>`<option value="${c.id}" ${c.id===last?"selected":""}>${esc(c.name)}</option>`).join("");
}
function tlCat(id){ return state.tl.data.categories.find(c=>c.id===id); }
function tlColor(id){ const c=tlCat(id); return c?c.color:"#7a8699"; }
function tlDate(s){ const [y,m,d]=String(s||"").split("-").map(Number); return new Date(y||2026,(m||1)-1,d||1); }
function tlWindow(){
  const d=state.tl.data; const y=d.year;
  if(d.scale==="year") return [new Date(y,0,1), new Date(y,11,31), "month", `${y}년`];
  if(d.scale==="half"){ const h=d.period?6:0; return [new Date(y,h,1), new Date(y,h+5,h===0?30:31), "month", `${y}년 ${d.period?'하반기':'상반기'}`]; }
  if(d.scale==="quarter"){ const q=d.period; const sm=q*3; return [new Date(y,sm,1), new Date(y,sm+2,[31,30,30,31][q]), "month", `${y}년 ${q+1}분기`]; }
  // month
  const m=d.period; return [new Date(y,m,1), new Date(y,m+1,0), "week", `${y}년 ${m+1}월`];
}
function tlTicks(start,end,kind){
  const ticks=[]; 
  if(kind==="month"){ let dt=new Date(start.getFullYear(),start.getMonth(),1); while(dt<=end){ ticks.push({date:new Date(dt),label:(dt.getMonth()+1)+"월"}); dt=new Date(dt.getFullYear(),dt.getMonth()+1,1); } }
  else { let day=1; const y=start.getFullYear(),m=start.getMonth(); const last=end.getDate(); for(day=1;day<=last;day+=7){ ticks.push({date:new Date(y,m,day),label:day+"일"}); } }
  return ticks;
}
function tlStar(cx,cy,r){ let p=[]; for(let i=0;i<10;i++){ const rad=Math.PI/180*(-90+i*36); const rr=i%2?r*0.42:r; p.push((cx+rr*Math.cos(rad)).toFixed(1)+","+(cy+rr*Math.sin(rad)).toFixed(1)); } return p.join(" "); }
function timelineHTML(){
  tlInit();
  const d=state.tl.data;
  const scales=[["month","월"],["quarter","분기"],["half","반기"],["year","연"]];
  const [,,,label]=tlWindow();
  return `<div class="view">
    ${sectionTitle("업무 타임라인","시간선 위의 ★ 업무 · 연속 일정 연결")}
    <div class="tl-bar">
      <div class="tl-seg">${scales.map(([v,l])=>`<button class="${d.scale===v?'active':''}" data-tlscale="${v}">${l}</button>`).join("")}</div>
      <div class="tl-nav"><button data-tlnav="-1">‹</button><b>${label}</b><button data-tlnav="1">›</button></div>
      <label class="tl-year">연도 <input type="number" id="tlYear" value="${d.year}" style="width:80px"></label>
      <button class="ghost-btn" id="tlSnapSaveTop" style="font-size:11.5px;padding:6px 11px;color:#1c5d99;margin-left:auto" title="현재 상태를 기록으로 저장">💾 저장</button>
      <button class="ghost-btn" id="tlClear" style="font-size:11.5px;padding:6px 11px;color:#c0392b" title="모든 별 비우기(줄은 유지)">🗑 비우기</button>
      <button class="ghost-btn" id="tlReset3" style="font-size:11.5px;padding:6px 11px;color:#8a5a00" title="예산·주요업무계획 기본일정으로 초기화">↺ 기본일정</button>
      <button class="ghost-btn${(state.tl&&state.tl.data&&(state.tl.data.categories||[]).some(x=>(x.spans||[]).some(s=>s.council||/^제\s?\d+\s?회/.test(s.label||""))))?' tlcouncil-on':''}" id="tlCouncil" style="font-size:11.5px;padding:6px 11px;color:#6741a3" title="‘의회’ 줄에 의회운영 기본일정(안)을 넣고/빼기 — 누르면 추가, 다시 누르면 제거">🏛 의회일정</button>
      <button class="ghost-btn" id="tlAddSpan" style="font-size:11.5px;padding:6px 11px;color:#6741a3" title="모든 줄에 기간 막대(구간)를 한 번에 추가 (개별 추가는 각 줄의 ＋구간 버튼)">▭ 구간(전체)</button>
      <button class="cta" id="tlAdd" style="font-size:12.5px;padding:7px 14px">＋ 업무 추가</button>
    </div>
    <div class="tl-legend">
      ${d.categories.map(c=>`<span class="tl-leg" data-tlcat="${c.id}" title="더블클릭: 이름 변경"><span class="tl-leg-dot" data-tlcatcolor="${c.id}" style="background:${c.color}" title="클릭: 색상 변경"></span>${esc(c.name)}<button class="tl-leg-del" data-tlcatdel="${c.id}" title="분류 삭제">×</button></span>`).join("")}
      <button class="ghost-btn" id="tlAddCat" style="font-size:11px;padding:3px 9px;color:var(--green)">＋ 분류</button>
    </div>
    <div class="tl-stage" style="position:relative">
      <div class="tl-canvas" id="tl-canvas"></div>
      <div id="tl-pop-layer"></div>
    </div>
    <div class="card" style="margin-top:14px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span style="font-weight:800;color:#15212e;font-size:13.5px">📌 저장된 타임라인 기록</span>
        <span class="hint-sm">현재 화면을 기록으로 저장하면 아래에 쌓입니다.</span>
        <button class="cta" id="tlSnapSave" style="font-size:12px;padding:6px 13px;margin-left:auto">💾 현재 상태 저장</button>
      </div>
      <div id="tl-snap-list">${tlSnapListHTML()}</div>
    </div>
  </div>`;
}
function tlSnapListHTML(){
  const snaps=tlSnapsLoad();
  if(!snaps.length) return `<div class="hint-sm" style="padding:8px 2px">아직 저장된 기록이 없습니다. 「💾 현재 상태 저장」을 누르면 여기에 쌓입니다.</div>`;
  return `<div class="tl-snap-wrap">${snaps.map(s=>{
    const cats=(s.data&&s.data.categories||[]).map(c=>c.name).join(" · ");
    const cnt=(s.data&&s.data.tasks||[]).length;
    return `<div class="tl-snap-row" data-tlsnap="${esc(s.id)}">
      <div class="tl-snap-main">
        <div class="tl-snap-title">${esc(s.title||"(제목없음)")}</div>
        <div class="tl-snap-meta">${esc(s.savedAt||"")} · 줄 ${(s.data&&s.data.categories||[]).length}개 · 업무 ${cnt}건${cats?` · <span style="color:#8a93a0">${esc(cats.slice(0,40))}</span>`:""}</div>
      </div>
      <div class="tl-snap-btns">
        <button class="ghost-btn" data-tlsnapload="${esc(s.id)}" style="font-size:11px;padding:4px 9px;color:#1c5d99">↥ 불러오기</button>
        <button class="ghost-btn" data-tlsnaprename="${esc(s.id)}" style="font-size:11px;padding:4px 9px">✎ 이름</button>
        <button class="ghost-btn" data-tlsnapupdate="${esc(s.id)}" style="font-size:11px;padding:4px 9px;color:var(--green)" title="현재 화면으로 이 기록 덮어쓰기">⤓ 갱신</button>
        <button class="ghost-btn" data-tlsnapdel="${esc(s.id)}" style="font-size:11px;padding:4px 9px;color:#c0392b">× 삭제</button>
      </div>
    </div>`;
  }).join("")}</div>`;
}
function tlRenderSVG(){
  const wrap=$("tl-canvas"); if(!wrap) return;
  const d=state.tl.data;
  const [start,end,tickKind,] = tlWindow();
  const W=1000, padL=120, padR=40;
  const span=end-start || 1;
  const xOf=(dt)=> padL + ((dt-start)/span)*(W-padL-padR);
  const ticks=tlTicks(start,end,tickKind);
  const lanes=(d.categories&&d.categories.length)?d.categories:[{id:"_",name:"분류",color:"#7a8699"}];
  const laneTop=58, laneGap=176, extraBottom=120;
  const laneH=(i)=> ((lanes[i]&&lanes[i].collapsed)?52:laneGap);
  const laneYs=(()=>{ const arr=[]; let acc=laneTop; for(let i=0;i<lanes.length;i++){ arr.push(acc); acc+=laneH(i); } arr.push(acc); return arr; })();
  const laneY=(i)=> laneYs[Math.max(0,Math.min(i,lanes.length-1))];
  const lastIdx=lanes.length-1;
  const H = laneYs[lanes.length]+extraBottom+10;
  const laneIndex=(catId)=>{ const i=lanes.findIndex(c=>c.id===catId); return i<0?0:i; };
  const maxVoff=(li)=> (li===lastIdx ? (laneH(li)+extraBottom-18) : (laneH(li)-18));
  // 보이는 업무
  const _inPeriod=d.tasks.filter(t=>{ const dt=tlDate(t.date); return dt>=start && dt<=end; });
  const hidden=d.tasks.length-_inPeriod.length;
  const vis=_inPeriod.filter(t=>!((lanes[laneIndex(t.catId)]||{}).collapsed)).sort((a,b)=>tlDate(a.date)-tlDate(b.date));
  // 배치: 줄 위(voff=0) 또는 줄 아래(voff>0=하위/형제). 라벨은 위/아래 교차로 겹침 완화.
  const pos={}; const laneLast={};
  vis.forEach(t=>{ const li=laneIndex(t.catId); const x=xOf(tlDate(t.date));
    const v=Math.max(-30,Math.min(maxVoff(li), t.voff||0));
    let below = v>4;
    if(!below){ const ll=laneLast[li]; if(ll!=null && x-ll.x<95) below=!ll.below; laneLast[li]={x, below}; }
    pos[t.id]={x, y:laneY(li)+v, li, below, baseY:laneY(li)};
  });
  state.tl._pos=pos; state.tl._vb={W,H};
  // 연결선
  let links="";
  vis.forEach(t=>{ (t.links||[]).forEach(lid=>{ if(pos[lid]){ const a=pos[t.id],b=pos[lid]; const my=Math.min(a.y,b.y)-26; const mx=(a.x+b.x)/2; links+=`<path d="M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="#b9c4d4" stroke-width="1.6" stroke-dasharray="4 4"/>`; } }); });
  vis.forEach(t=>{ if(t.linkTo && pos[t.linkTo] && pos[t.id]){ const a=pos[t.id], b=pos[t.linkTo]; const mx=(a.x+b.x)/2; links+=`<path d="M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}" fill="none" stroke="#9fb0c4" stroke-width="1.5" stroke-dasharray="5 4"/>`; } });
  // 레인(가로줄) + 라벨 + 클릭영역
  let laneEls=lanes.map((c,i)=>{ const y=laneY(i); const cu=!!c.collapsed; const _cnt=d.tasks.filter(t=>t.catId===c.id).length; const _spn=(c.spans||[]).length; return `
    <line x1="${padL}" y1="${y}" x2="${W-padR}" y2="${y}" stroke="${c.color}" stroke-width="${cu?2:4.5}" stroke-linecap="round" opacity="${cu?0.35:0.9}"/>
    ${cu?"":`<rect x="${padL}" y="${y-9}" width="${W-padL-padR}" height="18" fill="transparent" data-tlline-lane="${i}" style="cursor:copy"><title>이 줄(${esc(c.name)})을 클릭하면 그 위치에 별이 추가됩니다</title></rect>`}
    <g data-tllane="${i}" style="cursor:grab"><title>끌어서 위아래 순서 변경 · 클릭하여 제목 수정</title>
      <rect x="8" y="${y-15}" width="104" height="30" rx="7" fill="${c.color}" opacity=".12"/>
      <text x="54" y="${y+4}" text-anchor="middle" class="tl-lane-label" style="fill:${c.color}">${esc((c.name||"").slice(0,7))}</text>
    </g>
    <g data-tlfold="${i}" style="cursor:pointer"><title>${cu?"펼치기":"이 줄 접기"}</title>
      <circle cx="101" cy="${y}" r="8" fill="#fff" stroke="${c.color}" stroke-width="1.2"/>
      <text x="101" y="${y+3.5}" text-anchor="middle" style="font-size:9px;font-weight:900;fill:${c.color}">${cu?"▸":"▾"}</text>
    </g>
    ${cu?`<text x="${padL+14}" y="${y-8}" class="tl-tick" style="fill:${c.color};font-weight:700">접힘 · ★ ${_cnt} · 구간 ${_spn}</text>`:`<g data-tlspanadd="${esc(c.id)}" style="cursor:pointer"><title>${esc(c.name||"")} 줄에 구간(기간 막대) 추가</title>
      <rect x="22" y="${y+19}" width="76" height="17" rx="8.5" fill="#fff" stroke="${c.color}" stroke-width="1" opacity=".95"/>
      <text x="60" y="${y+31}" text-anchor="middle" style="font-size:10px;font-weight:700;fill:${c.color}">＋ 구간</text>
    </g>`}`; }).join("");
  // 구간(마디) 막대
  const spanPos={};
  let spanEls=lanes.map((c,i)=>{ if(c.collapsed) return ""; const y=laneY(i); return (c.spans||[]).map(sp=>{
    const s1=+tlDate(sp.start), s2=+tlDate(sp.end); const lo=Math.min(s1,s2), hi=Math.max(s1,s2);
    if(hi<(+start) || lo>(+end)) return "";
    let x1=xOf(new Date(Math.max(lo,+start))), x2=xOf(new Date(Math.min(hi,+end)));
    x1=Math.max(padL,x1); x2=Math.min(W-padR,x2);
    const w=Math.max(10, x2-x1); const mid=x1+w/2; const seld=state.tl.spanSel===sp.id;
    const scol=sp.color||c.color;
    spanPos[sp.id]={x:mid, y};
    const maxc=Math.max(4, Math.floor(w/9));
    return `<g data-tlspan="${sp.id}" style="cursor:grab"><title>${esc(sp.label||"구간")} (${esc(sp.start)} ~ ${esc(sp.end)}) — 클릭하여 편집 · 끌어서 이동</title>
      <rect x="${x1}" y="${y-13}" width="${w}" height="26" rx="13" fill="${scol}" opacity="${seld?'.36':'.20'}" stroke="${scol}" stroke-width="${seld?2:1.5}"/>
      <text x="${mid}" y="${y-19}" text-anchor="middle" class="tl-span-range" style="fill:${scol}">${esc(sp.start)} ~ ${esc(sp.end)}</text>
      <text x="${mid}" y="${y+4}" text-anchor="middle" class="tl-span-label">${esc((sp.label||"구간").slice(0,maxc))}</text>
    </g>`;
  }).join(""); }).join("");
  state.tl._spanPos=spanPos;
  // 구간 ↔ 하위 별 연결선
  let spanLinks="";
  vis.forEach(t=>{ if(t.linkToSpan && spanPos[t.linkToSpan] && pos[t.id]){ const a=pos[t.id], b=spanPos[t.linkToSpan]; const mx=(a.x+b.x)/2; spanLinks+=`<path d="M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}" fill="none" stroke="#b39ddb" stroke-width="1.6" stroke-dasharray="5 4"/>`; } });
  // 눈금(세로 격자 + 하단 라벨)
  const gridTop=laneY(0)-34, gridBot=laneY(lanes.length-1)+34;
  let tickEls=ticks.map(tk=>{ const x=xOf(tk.date); return `<line x1="${x}" y1="${gridTop}" x2="${x}" y2="${gridBot}" stroke="#e5ebf2" stroke-width="1"/><text x="${x}" y="${gridBot+18}" class="tl-tick">${tk.label}</text>`; }).join("");
  // 오늘 표시선
  const today=new Date(); today.setHours(0,0,0,0); let todayEl="";
  if(today>=start && today<=end){ const tx=xOf(today); todayEl=`<line x1="${tx}" y1="${laneY(0)-30}" x2="${tx}" y2="${laneYs[lanes.length]+extraBottom-30}" stroke="#e85f8a" stroke-width="1.4" stroke-dasharray="3 4" opacity=".75"/><rect x="${tx-26}" y="${laneY(0)-52}" width="52" height="18" rx="9" fill="#e85f8a" opacity=".14" data-tltoday="1" style="cursor:pointer"><title>오늘 날짜에 별(업무) 추가</title></rect><text x="${tx}" y="${laneY(0)-38}" text-anchor="middle" class="tl-tick" data-tltoday="1" style="fill:#e85f8a;font-weight:800;cursor:pointer">오늘 ＋</text>`; }
  // 별 + 라벨
  let stars=vis.map(t=>{ const p=pos[t.id]; const col=t.color||tlColor(t.catId); const seld=state.tl.sel===t.id;
    const titleY = p.below ? p.y+22 : p.y-22;
    const dateY  = p.below ? p.y+34 : p.y-10;
    const subs=(t.subs||[]).slice(0,4);
    const subEls=subs.map((s,si)=>{ const yy = p.below ? (p.y+44+12*(si+1)) : (p.y-32-12*(si+1)); return `<text x="${p.x}" y="${yy}" class="tl-sub" text-anchor="middle">· ${esc((s.text||"(하위)").slice(0,16))}</text>`; }).join("");
    return `<g class="tl-node" data-tltask="${t.id}" style="cursor:grab">
      <circle cx="${p.x}" cy="${p.y}" r="15" fill="transparent"/>
      <polygon points="${tlStar(p.x,p.y,seld?13:11)}" fill="${col}" stroke="#fff" stroke-width="1.5" ${seld?'filter="url(#tlGlow)"':''}/>
      <text x="${p.x}" y="${titleY}" class="tl-label" text-anchor="middle">${esc((t.title||"").slice(0,18))}</text>
      <text x="${p.x}" y="${dateY}" class="tl-date" text-anchor="middle">${esc(t.date)}</text>
      ${subEls}
    </g>`; }).join("");
  // 파일 마커(▲): 레인 위 특정 날짜에 첨부파일을 세모로 표시
  const fmarks=(d.fileMarks||[]).filter(m=>{ const md=tlDate(m.date); return md>=start&&md<=end; });
  const markEls=fmarks.map(m=>{ let li=lanes.findIndex(c=>c.id===m.catId); if(li<0) li=0; const mx=xOf(tlDate(m.date)); const my=laneY(li);
    const seld=state.tl.selMark===m.id;
    return `<g class="tl-fmark" data-tlfmark="${m.id}" style="cursor:grab">
      <polygon points="${mx.toFixed(1)},${(my-11).toFixed(1)} ${(mx-9).toFixed(1)},${(my+6).toFixed(1)} ${(mx+9).toFixed(1)},${(my+6).toFixed(1)}" fill="#e0a72b" stroke="#fff" stroke-width="1.5" ${seld?'filter="url(#tlGlow)"':''}/>
      <text x="${mx}" y="${(my-16).toFixed(1)}" class="tl-label" text-anchor="middle">📎 ${esc((m.name||"파일").replace(/\.[^.]+$/,"").slice(0,14))}</text>
      <text x="${mx}" y="${(my+20).toFixed(1)}" class="tl-date" text-anchor="middle">${esc(m.date)}</text>
    </g>`; }).join("");
  wrap.innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="tl-svg" preserveAspectRatio="xMidYMid meet">
    <defs><filter id="tlGlow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#1c5d99" flood-opacity=".5"/></filter></defs>
    ${tickEls}${laneEls}${spanEls}${spanLinks}${todayEl}${links}${stars}${markEls}
    ${vis.length===0?`<text x="${W/2}" y="${laneY(0)-14}" text-anchor="middle" class="tl-tick">이 기간에 등록된 업무가 없습니다. 줄을 클릭하거나 「＋ 업무 추가」로 추가하세요.</text>`:""}
  </svg>${hidden>0?`<div class="tl-hidden">이 기간 외 업무 ${hidden}건은 다른 연/분기/월에서 볼 수 있습니다.</div>`:""}`;
  (async()=>{ try{ const all=await FileDB.all(); const has={}; all.forEach(r=>{ if(r.ws===wsCurrent()&&r.folder==="[타임라인자료]") has[r.taskId]=1; }); wrap.querySelectorAll("[data-tltask]").forEach(g=>{ if(has[g.dataset.tltask]){ const lb=g.querySelector(".tl-label"); if(lb&&lb.textContent.indexOf("📎")<0) lb.textContent="📎 "+lb.textContent; } }); }catch(e){} })();
  const svgX=(clientX)=>{ const svg=wrap.querySelector("svg"); const rect=svg.getBoundingClientRect(); const sc=rect.width? (W/rect.width):1; let x=(clientX-rect.left)*sc; return Math.max(padL, Math.min(W-padR, x)); };
  const xToDate=(clientX)=>{ const x=svgX(clientX); const ms=(+start)+((x-padL)/(W-padL-padR))*span; return localDateISO(new Date(ms)); };
  const svgY=(clientY)=>{ const svg=wrap.querySelector("svg"); const rect=svg.getBoundingClientRect(); const sc=rect.height? (H/rect.height):1; return (clientY-rect.top)*sc; };
  const nearestLane=(yy)=>{ let best=0,bd=1e9; lanes.forEach((c,i)=>{ const dd=Math.abs(yy-laneY(i)); if(dd<bd){bd=dd;best=i;} }); return best; };
  wrap.querySelectorAll("[data-tlline-lane]").forEach(r=>r.addEventListener("click",(e)=>{ const li=+r.dataset.tllineLane; const ds=xToDate(e.clientX); const nt={id:"t_"+uid(),date:ds,title:"새 업무",catId:(lanes[li]||lanes[0]).id,links:[],subs:[]}; d.tasks.push(nt); state.tl.sel=nt.id; tlTouch(); rerender(); }));
  // 레인 위에 파일을 끌어다 놓으면 그 날짜·레인에 파일 마커(▲) 생성·저장
  const svgEl=wrap.querySelector("svg");
  const tlSaveDropFile=async(clientX, clientY, fileList)=>{ const arr=[...fileList]; if(!arr.length) return;
    const ds=xToDate(clientX); const li=nearestLane(svgY(clientY)); const cat=lanes[li]||lanes[0]; let ok=0;
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const mid="fm_"+uid(); const dataUrl=await fileToBase64(file);
        await FileDB.put({id:mid, ws:wsCurrent(), folder:"[타임라인자료]", markId:mid, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()});
        d.fileMarks=d.fileMarks||[]; d.fileMarks.push({id:mid, date:ds, catId:cat.id, name:file.name}); ok++;
      }catch(err){ alert("저장 실패: "+(err.message||err)); }
    }
    if(ok){ tlSave(); rerender(); }
  };
  if(svgEl){
    ["dragenter","dragover"].forEach(ev=>svgEl.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); svgEl.classList.add("tl-drop"); } }));
    svgEl.addEventListener("dragleave",e=>{ if(!svgEl.contains(e.relatedTarget)) svgEl.classList.remove("tl-drop"); });
    svgEl.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); svgEl.classList.remove("tl-drop"); tlSaveDropFile(e.clientX, e.clientY, e.dataTransfer.files); } });
  }
  // 파일 마커(▲): 드래그로 날짜·레인 이동, 클릭 시 열기/삭제 메뉴
  wrap.querySelectorAll("[data-tlfmark]").forEach(g=>g.addEventListener("mousedown",(e)=>{ if(e.button!==0) return; e.preventDefault(); e.stopPropagation();
    const mid=g.dataset.tlfmark; const mk=(d.fileMarks||[]).find(x=>x.id===mid); if(!mk) return;
    let moved=false; const x0=e.clientX, y0=e.clientY;
    const move=(ev)=>{ if(!moved && (Math.abs(ev.clientX-x0)+Math.abs(ev.clientY-y0))>3) moved=true;
      if(moved){ mk.date=xToDate(ev.clientX); const near=nearestLane(svgY(ev.clientY)); if(lanes[near]) mk.catId=lanes[near].id; state.tl.selMark=mid; tlTouch(); tlRenderSVG(); } };
    const up=async()=>{ document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up);
      if(moved){ tlSave(); tlRenderSVG(); return; }
      // 이동이 아니면 열기/삭제 메뉴
      state.tl.selMark=mid;
      const act=confirm(`「${mk.name}」\n\n[확인] 파일 열기/다운로드\n[취소] 이 마커 메뉴`);
      if(act){ try{ const rec=await FileDB.get(mid); if(rec) downloadDataURL(rec.dataUrl, rec.name); }catch(err){ alert("열기 실패"); } }
      else { if(confirm(`「${mk.name}」 파일 마커를 삭제할까요?`)){ try{ await FileDB.del(mid); }catch(_){} d.fileMarks=(d.fileMarks||[]).filter(x=>x.id!==mid); tlSave(); rerender(); } }
    };
    document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
  }));
  wrap.querySelectorAll("[data-tltoday]").forEach(el=>el.addEventListener("click",(e)=>{ e.preventDefault(); e.stopPropagation(); const _t=new Date(); const ds=`${_t.getFullYear()}-${String(_t.getMonth()+1).padStart(2,"0")}-${String(_t.getDate()).padStart(2,"0")}`; const lane=lanes[0]||{id:""}; const nt={id:"t_"+uid(),date:ds,title:"새 업무",catId:lane.id,links:[],subs:[]}; d.tasks.push(nt); state.tl.sel=nt.id; tlTouch(); rerender(); if(typeof tlOpenPopup==="function") tlOpenPopup(nt.id); }));
  wrap.querySelectorAll("[data-tllane]").forEach(g=>{
    g.addEventListener("mousedown",(e)=>{ if(e.button!==0) return; e.preventDefault(); e.stopPropagation();
      const i=+g.dataset.tllane; let moved=false; const x0=e.clientX, y0=e.clientY;
      const move=(ev)=>{ if(!moved && (Math.abs(ev.clientX-x0)+Math.abs(ev.clientY-y0))>4) moved=true; if(moved) g.setAttribute("opacity",".45"); };
      const up=(ev)=>{ document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up);
        if(moved){ const j=nearestLane(svgY(ev.clientY)); if(j!==i && j>=0 && j<lanes.length){ const [m]=lanes.splice(i,1); lanes.splice(j,0,m); d.categories=lanes; tlTouch(); rerender(); } else { tlRenderSVG(); } }
        else { const c=lanes[i]; if(!c) return; const nv=prompt("줄(분류) 제목 수정", c.name||""); if(nv!=null && nv.trim()){ c.name=nv.trim(); tlTouch(); rerender(); } }
      };
      document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
    });
  });
  wrap.querySelectorAll("[data-tlspanadd]").forEach(g=>{
    g.addEventListener("mousedown",(e)=>{ if(e.button!==0) return; e.preventDefault(); e.stopPropagation(); });
    g.addEventListener("click",(e)=>{ e.preventDefault(); e.stopPropagation(); tlAddSpanTo(g.dataset.tlspanadd); });
  });
  wrap.querySelectorAll("[data-tlfold]").forEach(g=>{
    g.addEventListener("mousedown",(e)=>{ if(e.button!==0) return; e.preventDefault(); e.stopPropagation(); });
    g.addEventListener("click",(e)=>{ e.preventDefault(); e.stopPropagation(); const i=+g.dataset.tlfold; const c=lanes[i]; if(c){ c.collapsed=!c.collapsed; tlTouch(); tlRenderSVG(); } });
  });
  wrap.querySelectorAll("[data-tltask]").forEach(g=>{
    g.addEventListener("mousedown",(e)=>{ if(e.button!==0) return; e.preventDefault();
      const id=g.dataset.tltask; const t=d.tasks.find(x=>x.id===id); if(!t) return;
      let moved=false; const x0=e.clientX, y0=e.clientY;
      const move=(ev)=>{ if(!moved && (Math.abs(ev.clientX-x0)+Math.abs(ev.clientY-y0))>3) moved=true;
        if(moved){ t.date=xToDate(ev.clientX);
          let rawY=svgY(ev.clientY);
          rawY=Math.max(laneY(0)-22, Math.min(laneYs[lanes.length]+extraBottom-18, rawY));
          let near=0,nd=1e9; lanes.forEach((c,i)=>{ const dd=Math.abs(rawY-laneY(i)); if(dd<nd){nd=dd;near=i;} });
          if(nd<=24){ t.catId=lanes[near].id; t.voff=0; }
          else { let band=0; for(let i=0;i<lanes.length;i++){ if(rawY>=laneY(i)) band=i; } t.catId=lanes[band].id; t.voff=Math.round(rawY-laneY(band)); }
          tlTouch(); tlRenderSVG(); } };
      const up=()=>{ document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up);
        if(moved){ tlSave(); state.tl.sel=id; tlRenderSVG(); }
        else { state.tl.sel=id; tlRenderSVG(); tlOpenPopup(id); } };
      document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
    });
  });
  wrap.querySelectorAll("[data-tlspan]").forEach(g=>{
    g.addEventListener("mousedown",(e)=>{ if(e.button!==0) return; e.preventDefault(); e.stopPropagation();
      const sid=g.dataset.tlspan; let cat=null,sp=null; for(const c of d.categories){ const x=(c.spans||[]).find(s=>s.id===sid); if(x){cat=c;sp=x;break;} } if(!sp) return;
      let moved=false; const x0=e.clientX; const sStart=+tlDate(sp.start), sEnd=+tlDate(sp.end);
      const move=(ev)=>{ if(!moved && Math.abs(ev.clientX-x0)>3) moved=true;
        if(moved){ const deltaMs=(+tlDate(xToDate(ev.clientX)))-(+tlDate(xToDate(x0))); sp.start=localDateISO(new Date(sStart+deltaMs)); sp.end=localDateISO(new Date(sEnd+deltaMs)); tlTouch(); tlRenderSVG(); } };
      const up=()=>{ document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up);
        if(moved){ tlSave(); } else { tlSpanPopup(cat.id, sp.id); } };
      document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
    });
  });
}
function tlSpanPopup(catId, spanId){
  const stage=document.querySelector(".tl-stage"); const layer=$("tl-pop-layer"); const canvas=$("tl-canvas"); if(!stage||!layer||!canvas) return;
  const d=state.tl.data; const VB=state.tl._vb||{W:1000,H:400};
  let cat=null, sp=null; for(const c of d.categories){ const x=(c.spans||[]).find(s=>s.id===spanId); if(x){cat=c;sp=x;break;} }
  if(!sp){ layer.innerHTML=""; return; }
  state.tl.spanSel=spanId; state.tl.sel=null;
  const p=(state.tl._spanPos&&state.tl._spanPos[spanId])||{x:500,y:200};
  let left=p.x*0.6, top=p.y*0.6;
  const svg=canvas.querySelector("svg");
  if(svg){ const r=svg.getBoundingClientRect(); const sr=stage.getBoundingClientRect(); if(r.width){ const sx=r.width/VB.W, sy=r.height/VB.H; left=(r.left-sr.left)+p.x*sx; top=(r.top-sr.top)+p.y*sy; } }
  const sw=stage.clientWidth||900; const sh=stage.clientHeight||600;
  left=Math.max(8, Math.min(left-150, sw-312)); top=Math.max(4, Math.min(top+18, Math.max(4, sh-300)));
  layer.innerHTML=`<div class="tl-pop" style="left:${left}px;top:${top}px">
    <div class="tl-pop-h"><b>구간(기간) 편집</b><button class="tt-ic" id="tlspClose" style="margin-left:auto">✕</button></div>
    <div class="tl-pop-b">
      <input class="inp" id="tlspLabel" value="${esc(sp.label||'')}" placeholder="구간명">
      <div style="display:flex;gap:6px;margin-top:6px">
        <input type="date" class="inp" id="tlspStart" value="${esc(sp.start||'')}" style="flex:1">
        <input type="date" class="inp" id="tlspEnd" value="${esc(sp.end||'')}" style="flex:1">
      </div>
      <select class="inp" id="tlspCat" style="margin-top:6px">${d.categories.map(cc=>`<option value="${cc.id}" ${cc.id===cat.id?'selected':''}>${esc(cc.name)} 줄</option>`).join("")}</select>
      <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:8px">
        <span class="hint-sm" style="margin-right:2px">색상</span>
        ${TL_PALETTE.map(col=>`<span class="tl-sp-sw" data-tlspcolor="${col}" style="background:${col};${(sp.color===col)?'box-shadow:0 0 0 2px #15212e':''}"></span>`).join("")}
        <span class="tl-sp-sw tl-sp-sw-reset" data-tlspcolor="" title="줄 색으로">줄</span>
      </div>
      <textarea class="txt" id="tlspNote" rows="4" placeholder="이 기간에 적을 내용(안건·일정·메모 등)" style="margin-top:6px">${esc(sp.note||'')}</textarea>
      <button class="ghost-btn" id="tlspAddStar" style="font-size:11.5px;padding:6px 12px;margin-top:8px;width:100%;color:#1c5d99">⭐ 하위 별 추가 (이 구간에 연결)</button>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="ghost-btn" id="tlspDel" style="color:#c0392b;border-color:#f0c4c4;padding:5px 12px">삭제</button>
        <button class="cta" id="tlspSave" style="margin-left:auto;padding:5px 14px;font-size:12px">💾 저장</button>
      </div>
    </div>
  </div>`;
  const reSave=()=>{ tlTouch(); tlRenderSVG(); };
  const La=$("tlspLabel"); La.oninput=()=>{ sp.label=La.value; reSave(); };
  const S=$("tlspStart"); S.onchange=()=>{ if(S.value){ sp.start=S.value; reSave(); } };
  const E=$("tlspEnd"); E.onchange=()=>{ if(E.value){ sp.end=E.value; reSave(); } };
  const N=$("tlspNote"); N.oninput=()=>{ sp.note=N.value; tlTouch(); };
  const C=$("tlspCat"); C.onchange=()=>{ const target=d.categories.find(cc=>cc.id===C.value); if(!target||target.id===cat.id) return; cat.spans=(cat.spans||[]).filter(x=>x.id!==sp.id); target.spans=target.spans||[]; target.spans.push(sp); tlTouch(); tlSave(); rerender(); tlSpanPopup(target.id, sp.id); };
  layer.querySelectorAll("[data-tlspcolor]").forEach(s=>s.onclick=()=>{ const col=s.dataset.tlspcolor; if(col) sp.color=col; else delete sp.color; tlTouch(); tlSave(); rerender(); });
  const close=()=>{ state.tl.spanSel=null; layer.innerHTML=""; tlRenderSVG(); };
  $("tlspClose").onclick=close;
  $("tlspSave").onclick=()=>{ tlSave(); close(); };
  $("tlspDel").onclick=()=>{ cat.spans=(cat.spans||[]).filter(x=>x.id!==sp.id); state.tl.spanSel=null; tlTouch(); tlSave(); rerender(); };
  $("tlspAddStar").onclick=()=>{ const nt={id:"t_"+uid(), date:sp.start, title:"하위 업무", catId:cat.id, voff:70, linkToSpan:sp.id}; d.tasks.push(nt); state.tl.spanSel=null; state.tl.sel=nt.id; tlTouch(); tlSave(); rerender(); tlOpenPopup(nt.id); };
}
function tlAddSpanTo(catId){
  const d=state.tl.data; const c=(d.categories||[]).find(x=>x.id===catId); if(!c) return;
  const win=tlWindow(); const s=+win[0], e=+win[1]; const n=(c.spans||[]).length;
  const a=new Date(s+(e-s)*0.02+n*9*86400000); const b=new Date(+a+14*86400000);
  const sp={id:"sp_"+uid(), start:localDateISO(a), end:localDateISO(b), label:"구간", note:""};
  c.spans=c.spans||[]; c.spans.push(sp); state.tl.spanSel=sp.id; tlTouch(); rerender(); tlSpanPopup(c.id, sp.id);
}
function tlAddCouncilSchedule(){
  const d=state.tl.data; const Y=String(d.year || new Date().getFullYear());
  let c=(d.categories||[]).find(x=>/의회/.test(x.name||""));
  const isCouncilSpan=(s)=> s.council===true || /^제\s?\d+\s?회/.test(s.label||"");
  // 이미 들어가 있으면 토글 OFF — 추가했던 의회 구간·연결 별 제거(원상태)
  const on = !!c && (c.spans||[]).some(isCouncilSpan);
  if(on){
    const rm=new Set((c.spans||[]).filter(isCouncilSpan).map(s=>s.id));
    c.spans=(c.spans||[]).filter(s=>!isCouncilSpan(s));
    d.tasks=(d.tasks||[]).filter(t=> !(t.council===true || (t.linkToSpan && rm.has(t.linkToSpan))) );
    const laneHasTasks=(d.tasks||[]).some(t=>t.catId===c.id);
    if((c.spans||[]).length===0 && !laneHasTasks){ d.categories=d.categories.filter(x=>x.id!==c.id); }
    state.tl.sel=null; state.tl.spanSel=null; tlTouch(); tlSave(); rerender(); return;
  }
  // 토글 ON — 추가
  if(!c){ c={id:"cat_"+uid(), name:"의회", color:(typeof TL_PALETTE!=="undefined"&&TL_PALETTE[5])||"#e85f8a", spans:[], _councilLane:true}; d.categories.unshift(c); }
  c.spans=c.spans||[];
  const REG="#6741a3", TMP="#8a93a0"; const spanId={};
  const ses=[
    {l:"제248회 임시회", s:"02-10", e:"02-13", n:"조례안 등 일반안건 심의 · 2025회계연도 결산검사위원 선임", color:TMP},
    {l:"제249회 임시회", s:"03-16", e:"04-01", n:"조례안 심의 · 2026년도 주요업무계획보고 청취 · 제1회 추가경정예산안 심의", color:TMP},
    {l:"제250회 임시회", s:"06-19", e:"06-26", n:"조례안 심의 · 2025년도 행정사무감사 시정·건의사항 처리결과 보고", color:TMP},
    {l:"제251회 임시회", s:"07-01", e:"07-02", n:"제10대 의회 전반기 원구성 · 의장·부의장 선거 · 상임위원 선임·위원장 선거 · 윤리특위 위원 선임", color:TMP},
    {l:"제252회 임시회", s:"07-20", e:"07-28", n:"조례안 심의 · 2026년도 주요업무계획보고 청취 · 2026년도 행정사무감사 계획서 승인", color:TMP},
    {l:"제253회 1차 정례회", s:"09-02", e:"09-18", n:"2025회계연도 결산 심의 · 예비비 지출 승인 · 제2회 추가경정예산안 심의 · 시정질문", color:REG},
    {l:"제254회 임시회", s:"10-19", e:"10-23", n:"조례안 심의 · 2027년 예산관련 주요업무 계획보고 청취", color:TMP},
    {l:"제255회 2차 정례회", s:"11-16", e:"12-18", n:"2026년도 행정사무감사 · 2027년도 예산안·기금안 심의 · 시정질문", color:REG},
    {l:"제256회 임시회", s:"12-21", e:"12-24", n:"조례안 심의 · 2026년도 제3회 추가경정예산안 심의", color:TMP}
  ];
  ses.forEach(o=>{ const sp={id:"sp_"+uid(), start:`${Y}-${o.s}`, end:`${Y}-${o.e}`, label:o.l, note:o.n, color:o.color, council:true}; c.spans.push(sp); spanId[o.l]=sp.id; });
  const findLane=(re)=> d.categories.find(x=>re.test(x.name||"") && x.id!==c.id);
  const planLane=findLane(/주요업무/); const budgetLane=findLane(/예산/);
  d.tasks=d.tasks||[];
  const addStar=(lane, date, title, label)=>{ if(!lane||!spanId[label]) return; d.tasks.push({id:"t_"+uid(), date:`${Y}-${date}`, title, catId:lane.id, voff:0, linkToSpan:spanId[label], council:true}); };
  if(planLane){
    addStar(planLane, "03-18", "2026년도 주요업무계획보고", "제249회 임시회");
    addStar(planLane, "10-20", "2027년 예산관련 주요업무 계획보고", "제254회 임시회");
  }
  if(budgetLane){
    addStar(budgetLane, "03-25", "제1회 추가경정예산안", "제249회 임시회");
    addStar(budgetLane, "09-10", "2025결산·제2회 추가경정예산안", "제253회 1차 정례회");
    addStar(budgetLane, "11-25", "2027년도 예산안·기금안", "제255회 2차 정례회");
    addStar(budgetLane, "12-22", "제3회 추가경정예산안", "제256회 임시회");
  }
  state.tl.sel=null; state.tl.spanSel=null; tlTouch(); tlSave(); rerender();
}
function tlAddSpan(){
  const d=state.tl.data; if(!(d.categories||[]).length){ alert("먼저 줄(분류)을 추가하세요."); return; }
  const win=tlWindow(); const s=+win[0], e=+win[1];
  let firstId=null, firstCat=null;
  d.categories.forEach(c=>{ const n=(c.spans||[]).length; const a=new Date(s+(e-s)*0.02+n*9*86400000); const b=new Date(+a+14*86400000); const sp={id:"sp_"+uid(), start:localDateISO(a), end:localDateISO(b), label:"구간", note:""}; c.spans=c.spans||[]; c.spans.push(sp); if(!firstId){ firstId=sp.id; firstCat=c; } });
  state.tl.spanSel=firstId; tlTouch(); rerender(); if(firstCat) tlSpanPopup(firstCat.id, firstId);
}
function tlOpenPopup(id){
  const t=state.tl.data.tasks.find(x=>x.id===id); if(!t) return;
  const stage=document.querySelector(".tl-stage"); const layer=$("tl-pop-layer"); const canvas=$("tl-canvas"); if(!stage||!layer||!canvas) return;
  const d=state.tl.data; const VB=state.tl._vb||{W:1000,H:400}; const W=VB.W;
  const p=(state.tl._pos&&state.tl._pos[id])||{x:500,y:200};
  let left=p.x*0.6, top=p.y*0.6;
  const svg=canvas.querySelector("svg");
  if(svg){ const r=svg.getBoundingClientRect(); const sr=stage.getBoundingClientRect(); if(r.width){ const sx=r.width/VB.W, sy=r.height/VB.H; left=(r.left-sr.left)+p.x*sx; top=(r.top-sr.top)+p.y*sy; } }
  const sw=stage.clientWidth||900; const sh=stage.clientHeight||600;
  left=Math.max(8, Math.min(left-150, sw-312));
  top=Math.max(4, Math.min(top+16, Math.max(4, sh-300)));
  const pop=document.createElement("div"); pop.className="tl-pop"; pop.style.left=left+"px"; pop.style.top=top+"px";
  pop.innerHTML=`
    <div class="tl-pop-h"><b>업무 편집</b><button class="tt-ic" id="tlpClose" style="margin-left:auto">✕</button></div>
    <input class="inp" id="tlpTitle" value="${esc(t.title||"")}" placeholder="제목">
    <div class="row2" style="margin-top:6px">
      <input type="date" class="inp" id="tlpDate" value="${esc(t.date||"")}">
      <select class="inp" id="tlpCat">${d.categories.map(c=>`<option value="${c.id}" ${t.catId===c.id?'selected':''}>${esc(c.name)}</option>`).join("")}</select>
    </div>
    <input class="inp" id="tlpNote" value="${esc(t.note||"")}" placeholder="메모" style="margin-top:6px">
    <div style="display:flex;align-items:center;gap:5px;margin-top:8px;flex-wrap:wrap"><span class="hint-sm" style="flex:0 0 auto;font-weight:700">★ 별 색</span><button type="button" data-tlpcolor="" style="height:20px;padding:0 8px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;font-size:10px;cursor:pointer;${!t.color?'outline:2px solid #111;outline-offset:1px':''}">기본</button>${TL_PALETTE.concat(["#f5c518","#d6489b"]).map(cc=>`<button type="button" data-tlpcolor="${cc}" style="width:20px;height:20px;border-radius:50%;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25);background:${cc};cursor:pointer;${t.color===cc?'outline:2px solid #111;outline-offset:1px':''}"></button>`).join("")}</div>
    <div class="tl-pop-subs">
      <div class="tl-pop-subh">연결 별 추가 (점선 연결)</div>
      <div style="display:flex;gap:6px">
        <button class="ghost-btn" id="tlpAddChild" style="flex:1;font-size:11.5px;padding:5px 8px;color:#1c5d99">⭐ 하위 별</button>
        <button class="ghost-btn" id="tlpAddSibling" style="flex:1;font-size:11.5px;padding:5px 8px;color:var(--green)">⭐ 형제 별</button>
      </div>
    </div>
    <div class="tl-pop-subs">
      <div class="tl-pop-subh">메모 하위 항목</div>
      ${(t.subs||[]).map(s=>`<div class="tl-pop-sub"><input class="inp" data-tlsub="${esc(s.id)}" value="${esc(s.text||"")}" placeholder="하위 내용"><button class="del-btn" data-tlsubdel="${esc(s.id)}">×</button></div>`).join("")||'<div class="hint-sm" style="padding:2px 0">하위 항목이 없습니다.</div>'}
      <button class="ghost-btn" id="tlpAddSub" style="font-size:11px;padding:4px 10px;color:#5b6472;margin-top:4px">＋ 텍스트 하위</button>
    </div>
    <div class="tl-pop-subs">
      <div class="tl-pop-subh" style="display:flex;align-items:center;gap:6px">📎 첨부파일 <button class="ghost-btn" id="tlpFAdd" style="margin-left:auto;font-size:10.5px;padding:2px 8px;color:var(--green);font-weight:700">＋ 파일</button><input type="file" id="tlpFile" multiple style="display:none"></div>
      <div id="tlpFiles" style="display:flex;flex-direction:column;gap:3px"><span class="hint-sm">불러오는 중…</span></div>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px;align-items:center">
      <button class="ghost-btn" id="tlpDel" style="color:#c0392b;border-color:#f0c4c4;padding:5px 12px">삭제</button>
      <button class="cta" id="tlpClose2" style="margin-left:auto;padding:5px 14px;font-size:12px">💾 저장</button>
    </div>`;
  layer.innerHTML=""; layer.appendChild(pop);
  const close=()=>{ state.tl.sel=null; layer.innerHTML=""; tlRenderSVG(); };
  const ti=pop.querySelector("#tlpTitle"); ti.oninput=()=>{ t.title=ti.value; tlTouch(); tlRenderSVG(); };
  const td=pop.querySelector("#tlpDate"); td.onchange=()=>{ t.date=td.value; tlTouch(); tlRenderSVG(); };
  pop.querySelectorAll("[data-tlpcolor]").forEach(sw=>sw.onclick=()=>{ t.color=sw.dataset.tlpcolor||""; tlTouch(); tlRenderSVG(); pop.querySelectorAll("[data-tlpcolor]").forEach(x=>{x.style.outline="none";}); sw.style.outline="2px solid #111"; sw.style.outlineOffset="1px"; });
  const _fr=async()=>{ const box=pop.querySelector("#tlpFiles"); if(!box) return; let all=[]; try{ all=await FileDB.all(); }catch(e){ box.innerHTML='<span class="hint-sm">이 브라우저는 파일 저장을 지원하지 않습니다.</span>'; return; }
    const list=all.filter(r=>r.ws===wsCurrent()&&r.folder==="[타임라인자료]"&&r.taskId===id).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
    box.innerHTML=list.length?list.map(r=>`<div style="display:flex;align-items:center;gap:4px;font-size:11px;background:#f7f9fc;border:1px solid var(--line2);border-radius:7px;padding:3px 6px"><span>${fileIcon(r.name)}</span><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;color:#1c3d6e" data-tlfdl="${r.id}" title="${esc(r.title||r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기/다운로드">${esc(r.title||r.name)}</b><span data-tlfdel="${r.id}" style="cursor:pointer;color:#c0392b;font-weight:800" title="삭제">×</span></div>`).join(""):'<span class="hint-sm">첨부 없음 — 「＋ 파일」로 한글·엑셀 등을 붙이세요 (30MB)</span>';
    box.querySelectorAll("[data-tlfdl]").forEach(x=>x.onclick=async()=>{ try{ const r=await FileDB.get(x.dataset.tlfdl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(e){} });
    box.querySelectorAll("[data-tlfdel]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.tlfdel); if(!r) return; if(!confirm(`「${r.title||r.name}」 삭제할까요?`)) return; await FileDB.del(r.id); _fr(); tlRenderSVG(); });
  };
  const _fa=pop.querySelector("#tlpFAdd"), _ff=pop.querySelector("#tlpFile");
  if(_fa&&_ff){ _fa.onclick=(e)=>{ e.preventDefault(); _ff.click(); }; _ff.onchange=async()=>{ const arr=[..._ff.files]; _ff.value=""; for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; } try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"tlf_"+uid(), ws:wsCurrent(), folder:"[타임라인자료]", taskId:id, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); }catch(err){ alert("저장 실패: "+(err.message||err)); } } _fr(); }; }
  _fr();
  const tc=pop.querySelector("#tlpCat"); tc.onchange=()=>{ t.catId=tc.value; tlTouch(); tlRenderSVG(); };
  const tn=pop.querySelector("#tlpNote"); tn.oninput=()=>{ t.note=tn.value; tlTouch(); };
  pop.querySelectorAll("[data-tlsub]").forEach(el=>el.oninput=()=>{ const s=(t.subs||[]).find(x=>x.id===el.dataset.tlsub); if(s){ s.text=el.value; tlTouch(); tlRenderSVG(); } });
  pop.querySelectorAll("[data-tlsubdel]").forEach(b=>b.onclick=()=>{ t.subs=(t.subs||[]).filter(x=>x.id!==b.dataset.tlsubdel); tlTouch(); tlRenderSVG(); tlOpenPopup(id); });
  pop.querySelector("#tlpAddSub").onclick=()=>{ t.subs=t.subs||[]; t.subs.push({id:"s_"+uid(),text:""}); tlTouch(); tlRenderSVG(); tlOpenPopup(id); const ni=$("tl-pop-layer").querySelector(".tl-pop-sub:last-of-type input"); if(ni) ni.focus(); };
  const addRelated=(mode)=>{
    const baseV=(t.voff||0);
    if(mode==="child"){
      const cc=d.tasks.filter(x=>x.linkTo===id).length;
      const voff=baseV+56+cc*46;
      const nt={id:"t_"+uid(), date:t.date||(d.year+"-06-15"), title:"하위 업무", catId:t.catId||(d.categories[0]||{}).id, links:[], subs:[], voff, linkTo:id};
      d.tasks.push(nt); state.tl.sel=nt.id;
    } else {
      const win=tlWindow(); const e=win[1];
      let nd=new Date(new Date(t.date||(d.year+"-06-15")).getTime()+10*86400000); if(nd>e) nd=new Date(e.getTime()-2*86400000);
      const nt={id:"t_"+uid(), date:localDateISO(nd), title:"형제 업무", catId:t.catId||(d.categories[0]||{}).id, links:[], subs:[], voff:baseV, linkTo:(t.linkTo||id)};
      d.tasks.push(nt); state.tl.sel=nt.id;
    }
    tlTouch(); rerender();
  };
  pop.querySelector("#tlpAddChild").onclick=()=>addRelated("child");
  pop.querySelector("#tlpAddSibling").onclick=()=>addRelated("sibling");
  pop.querySelector("#tlpDel").onclick=()=>{ if(confirm("이 업무를 삭제할까요?")){ try{ FileDB.all().then(all=>all.forEach(r=>{ if(r.folder==="[타임라인자료]"&&r.taskId===id) FileDB.del(r.id); })); }catch(e){} state.tl.data.tasks=state.tl.data.tasks.filter(x=>x.id!==id); state.tl.data.tasks.forEach(x=>{ x.links=(x.links||[]).filter(l=>l!==id); if(x.linkTo===id) delete x.linkTo; }); tlTouch(); close(); } };
  pop.querySelector("#tlpClose").onclick=close; pop.querySelector("#tlpClose2").onclick=()=>{ tlSave(); close(); };
}
function tlKeyHandler(e){
  if(!state.tl || state.tab!=="tline") return;
  const ae=document.activeElement; if(ae && (ae.tagName==="INPUT"||ae.tagName==="TEXTAREA"||ae.tagName==="SELECT"||ae.isContentEditable)) return;
  if(e.key!=="Delete") return;
  if(state.tl.spanSel){ e.preventDefault(); for(const c of (state.tl.data.categories||[])){ const i=(c.spans||[]).findIndex(s=>s.id===state.tl.spanSel); if(i>=0){ c.spans.splice(i,1); break; } } state.tl.spanSel=null; const l=$("tl-pop-layer"); if(l) l.innerHTML=""; tlSave(); rerender(); }
  else if(state.tl.sel){ e.preventDefault(); state.tl.data.tasks=(state.tl.data.tasks||[]).filter(t=>t.id!==state.tl.sel); state.tl.sel=null; const l=$("tl-pop-layer"); if(l) l.innerHTML=""; tlSave(); rerender(); }
}
function bindTimeline(){
  tlInit();
  tlRenderSVG();
  if(!window._tlKeyBound){ document.addEventListener("keydown", tlKeyHandler); window._tlKeyBound=true; }
  const d=state.tl.data;
  document.querySelectorAll("[data-tlscale]").forEach(b=>b.onclick=()=>{ d.scale=b.dataset.tlscale; if(d.scale==="year")d.period=0; if(d.scale==="half"&&d.period>1)d.period=0; if(d.scale==="quarter"&&d.period>3)d.period=0; tlTouch(); rerender(); });
  document.querySelectorAll("[data-tlnav]").forEach(b=>b.onclick=()=>{ const dir=Number(b.dataset.tlnav);
    if(d.scale==="year"){ d.year+=dir; }
    else if(d.scale==="half"){ d.period+=dir; if(d.period<0){d.period=1;d.year--;} if(d.period>1){d.period=0;d.year++;} }
    else if(d.scale==="quarter"){ d.period+=dir; if(d.period<0){d.period=3;d.year--;} if(d.period>3){d.period=0;d.year++;} }
    else { d.period+=dir; if(d.period<0){d.period=11;d.year--;} if(d.period>11){d.period=0;d.year++;} }
    tlTouch(); rerender();
  });
  const yr=$("tlYear"); if(yr) yr.onchange=()=>{ d.year=Number(yr.value)||d.year; tlTouch(); rerender(); };
  const add=$("tlAdd"); if(add) add.onclick=()=>{ const [s,e]=tlWindow(); const mid=new Date((s.getTime()+e.getTime())/2); const ds=localDateISO(mid); const nt={id:"t_"+uid(),date:ds,title:"새 업무",catId:(d.categories[0]||{}).id,links:[],note:""}; d.tasks.push(nt); state.tl.sel=nt.id; tlTouch(); rerender(); };
  const ac=$("tlAddCat"); if(ac) ac.onclick=()=>{ const nm=prompt("새 분류명"); if(!nm)return; const color=TL_PALETTE[d.categories.length%TL_PALETTE.length]; d.categories.push({id:"cat_"+uid(),name:nm.trim(),color}); tlTouch(); rerender(); };
  const r3=$("tlReset3"); if(r3) r3.onclick=()=>{ if(!confirm("타임라인을 ‘예산·주요업무계획·업무’ 3개 줄 기본일정으로 초기화할까요?\n현재 별·분류는 사라집니다.")) return; state.tl.data=tlSeed3(); state.tl.sel=null; tlSave(); rerender(); };
  const sTop=$("tlSnapSaveTop"); if(sTop) sTop.onclick=tlSaveSnapshot;
  const clr=$("tlClear"); if(clr) clr.onclick=tlClearAll;
  document.querySelectorAll("[data-tlcat]").forEach(el=>el.ondblclick=()=>{ const c=tlCat(el.dataset.tlcat); const nm=prompt("분류명 변경",c.name); if(nm){c.name=nm.trim();tlTouch();rerender();} });
  document.querySelectorAll("[data-tlcatcolor]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); const c=tlCat(el.dataset.tlcatcolor); if(!c)return; const i=TL_PALETTE.indexOf(c.color); c.color=TL_PALETTE[(i+1)%TL_PALETTE.length]; tlTouch(); rerender(); });
  document.querySelectorAll("[data-tlcatdel]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); const id=el.dataset.tlcatdel; if(d.categories.length<=1){ alert("분류는 최소 1개는 있어야 합니다."); return; } const c=tlCat(id); if(!confirm(`분류 「${c?c.name:""}」을(를) 삭제할까요? 이 분류의 업무는 첫 번째 분류로 이동합니다.`)) return; d.categories=d.categories.filter(x=>x.id!==id); const fb=(d.categories[0]||{}).id; d.tasks.forEach(t=>{ if(t.catId===id) t.catId=fb; }); tlTouch(); rerender(); });
  // 타임라인 기록(저장/불러오기/수정/삭제)
  const snapSave=$("tlSnapSave"); if(snapSave) snapSave.onclick=tlSaveSnapshot;
  document.querySelectorAll("[data-tlsnapload]").forEach(b=>b.onclick=()=>{ const s=tlSnapsLoad().find(x=>x.id===b.dataset.tlsnapload); if(!s)return; if(!confirm(`「${s.title}」 기록을 현재 타임라인으로 불러올까요?\n현재 화면 내용은 사라집니다(저장된 기록은 그대로 남습니다).`)) return; state.tl.data=clone(s.data); state.tl.sel=null; tlSave(); rerender(); });
  document.querySelectorAll("[data-tlsnaprename]").forEach(b=>b.onclick=()=>{ const snaps=tlSnapsLoad(); const s=snaps.find(x=>x.id===b.dataset.tlsnaprename); if(!s)return; const nv=prompt("기록 제목 수정", s.title||""); if(nv===null)return; s.title=(nv||"").trim()||s.title; tlSnapsSave(snaps); rerender(); });
  document.querySelectorAll("[data-tlsnapupdate]").forEach(b=>b.onclick=()=>{ const snaps=tlSnapsLoad(); const s=snaps.find(x=>x.id===b.dataset.tlsnapupdate); if(!s)return; if(!confirm(`「${s.title}」 기록을 현재 화면 내용으로 덮어쓸까요?`)) return; s.data=clone(state.tl.data); s.savedAt=tlNowLabel(); tlSnapsSave(snaps); rerender(); });
  document.querySelectorAll("[data-tlsnapdel]").forEach(b=>b.onclick=()=>{ const snaps=tlSnapsLoad(); const s=snaps.find(x=>x.id===b.dataset.tlsnapdel); if(!s)return; if(!confirm(`「${s.title}」 기록을 삭제할까요?`)) return; tlSnapsSave(snaps.filter(x=>x.id!==s.id)); rerender(); });
  const asp=$("tlAddSpan"); if(asp) asp.onclick=tlAddSpan;
  const cnl=$("tlCouncil"); if(cnl) cnl.onclick=tlAddCouncilSchedule;
  // 선택된 업무가 있으면 팝업 다시 열기(렌더 후)
  if(state.tl.sel && d.tasks.some(x=>x.id===state.tl.sel)) tlOpenPopup(state.tl.sel);
  if(state.tl.spanSel){ for(const c of d.categories){ const sp=(c.spans||[]).find(x=>x.id===state.tl.spanSel); if(sp){ tlSpanPopup(c.id, sp.id); break; } } }
}
function mmNode(text,color){ return {id:"m_"+uid(), text:text||"새 항목", color:color||null, collapsed:false, children:[]}; }
function mmBuiltinRoots(){
  const r=mmNode("📋 업무 로드맵 (예시)"); r.id="m_root";
  const g1=mmNode("① 사용법", MM_PALETTE[1]);
  g1.children=[ mmNode("노드 클릭 → 이름 편집(Enter 저장)"), mmNode("노드 드래그 → 위치 이동"), mmNode("다른 노드 위에 끌어놓기 → 하위로"), mmNode("DEL 키 → 선택 노드 삭제") ];
  const g2=mmNode("② 프로젝트 예시", MM_PALETTE[3]);
  const a=mmNode("기획"); a.children=[ mmNode("목표 설정"), mmNode("일정 수립") ];
  const b=mmNode("실행"); b.children=[ mmNode("업무 분담"), mmNode("진행 점검") ];
  const c=mmNode("마무리"); c.children=[ mmNode("결과 보고"), mmNode("성과 정리") ];
  g2.children=[a,b,c];
  const g3=mmNode("③ 회의 예시", MM_PALETTE[5]);
  g3.children=[ mmNode("참석자"), mmNode("안건"), mmNode("결정사항"), mmNode("후속조치") ];
  r.children=[g1,g2,g3];
  return [r];
}
function mmNewRoadmapNode(idx){
  const r=mmNode("업무 로드맵 "+idx);
  r.children=[ mmNode("새 가지 1", MM_PALETTE[idx%MM_PALETTE.length]), mmNode("새 가지 2", MM_PALETTE[(idx+2)%MM_PALETTE.length]) ];
  return r;
}
function mmCleanRoots(){
  try{ const tpl=loadGlobal("bigdata:mmDefaultTpl",null); if(Array.isArray(tpl)&&tpl.length) return JSON.parse(JSON.stringify(tpl)); if(tpl&&tpl.text) return [JSON.parse(JSON.stringify(tpl))]; }catch(e){}
  return mmBuiltinRoots();
}
function mmDefault(){ return {roots: mmCleanRoots(), saves:[]}; }
function mmLoad(){
  let d=loadGlobal("bigdata:mindmap",null);
  if(!d){ return mmDefault(); }
  if(d.root && !d.roots){ d.roots=[d.root]; delete d.root; }
  if(!Array.isArray(d.roots) || !d.roots.length){ d.roots=mmCleanRoots(); }
  return d;
}
function mmSave(){ try{ saveGlobal("bigdata:mindmap", state.mm.data); }catch(e){} }
function mmTouch(){ clearTimeout(_mmSaveT); _mmSaveT=setTimeout(mmSave,300); }
function mmInit(){ if(!state.mm) state.mm={data:mmLoad(), sel:null, multi:new Set()}; if(!state.mm.multi) state.mm.multi=new Set(); }
function mmFind(id){ let res=null; function walk(n,parent){ if(res)return; if(n.id===id){ res={node:n,parent}; return; } (n.children||[]).forEach(c=>walk(c,n)); } (state.mm.data.roots||[]).forEach(r=>walk(r,null)); return res; }
function mmEstW(text,depth){ const len=[...String(text||"")].length; const cw= depth===0?9.5:8.2; return Math.max(depth===0?90:46, len*cw + (depth===0?28:16)); }
function mindmapHTML(){
  mmInit();
  return `<div class="view">
    ${sectionTitle("마인드맵","뿌리에서 가지로 — 업무 구조·월별 구성")}
    <div class="mm-bar">
      <button class="cta" id="mmAddRoadmap" style="font-size:12.5px;padding:7px 14px">＋ 새 업무 로드맵</button>
      <button class="ghost-btn" id="mmExpandAll" style="font-size:12px;padding:7px 12px;color:#1c5d99" title="모든 가지 펼치기">⊞ 모두 펼치기</button>
      <button class="ghost-btn" id="mmCollapseAll" style="font-size:12px;padding:7px 12px;color:#8a5a00" title="1단계만 남기고 접기">⊟ 모두 접기</button>
      <span style="display:inline-flex;gap:2px;align-items:center;margin-left:2px">
        <button class="ghost-btn" id="mmZoomOut" style="font-size:12px;padding:7px 10px" title="축소 (Ctrl+휠 아래)">🔍−</button>
        <button class="ghost-btn" id="mmZoomReset" style="font-size:11px;padding:7px 8px;min-width:46px" title="100%로">100%</button>
        <button class="ghost-btn" id="mmZoomIn" style="font-size:12px;padding:7px 10px" title="확대 (Ctrl+휠 위)">🔍＋</button>
      </span>
      <button class="ghost-btn" id="mmSaveDefault" style="font-size:12px;padding:7px 12px;color:var(--green)">⭐ 기본으로 저장</button>
      <button class="ghost-btn" id="mmNewRoadmap" style="font-size:12px;padding:7px 12px;color:#c0392b">🆕 기본으로 초기화</button>
      <button class="ghost-btn" id="mmTline" style="font-size:12px;padding:7px 12px;color:${state.mm&&state.mm.data&&state.mm.data.timeline===false?'#8a93a0':'var(--green)'}">📏 타임라인 ${state.mm&&state.mm.data&&state.mm.data.timeline===false?'표시':'숨김'}</button>
      ${(state.mm&&state.mm.data&&state.mm.data.timeline!==false)?`<span class="mm-tlctl">타임라인 너비 <button class="mm-step" id="mmTlWMinus">−</button><button class="mm-step" id="mmTlWPlus">＋</button> 높이 <button class="mm-step" id="mmTlHMinus">−</button><button class="mm-step" id="mmTlHPlus">＋</button> <button class="mm-step" id="mmTlReset" title="기본 크기">↺</button></span>`:""}
      <button class="ghost-btn" id="mmResetPos" style="font-size:12px;padding:7px 12px;color:#8a93a0">↺ 배치 초기화</button>
      <button class="ghost-btn" id="mmExport" style="font-size:12px;padding:7px 12px;color:#1c5d99" title="마인드맵을 JSON 파일로 저장">⬇ 파일저장</button>
      <button class="ghost-btn" id="mmImport" style="font-size:12px;padding:7px 12px;color:#6741a3" title="저장한 JSON 파일 불러오기">⬆ 불러오기</button>
      <button class="ghost-btn" id="mmPng" style="font-size:12px;padding:7px 12px;color:#2b8a3e" title="현재 마인드맵을 PNG 이미지로 저장">🖼 이미지</button>
      <input type="file" id="mmImportFile" accept="application/json,.json" style="display:none">
      <button class="save-btn" id="mmSaveVer" style="font-size:12px;padding:7px 14px;margin-left:auto">💾 저장</button>
    </div>
    <div class="mm-canvas" id="mm-canvas"></div>
    <div class="hint-sm" id="mm-editor" style="margin-top:10px">💡 노드를 <b>한 번 클릭 = 선택</b>, <b>더블클릭·Enter = 이름 편집</b>(편집 중 Enter로 저장). <b>끌면 이동</b>하며 <b style="color:#e05297">다른 노드의 줄·열에 가까워지면 분홍 점선에 자동 정렬(스냅)</b>됩니다(Alt 누른 채 끌면 자유 이동). <b style="color:#1c5d99">방향키로 1px씩 미세 이동(Shift+방향키=10px)</b>, 빈 배경 드래그로 범위 다중 선택 후 함께 이동·미세 이동이 가능합니다. <b>🔍−/＋ 또는 Ctrl+휠로 확대·축소(40~200%)</b>. 루트(로드맵 박스)를 끌면 로드맵 전체가 이동합니다. 「↺ 배치 초기화」로 자동 정렬로 되돌립니다. <b style="color:#c0392b">Del=삭제</b> · Tab=하위 가지 · Enter/F2=이름 편집 · Esc=선택 해제 · Ctrl+클릭=다중 선택. 🎨로 노드마다 색 지정(하위에도 적용), 「💾 저장」으로 버전 보관, 「⬇ 파일저장 / ⬆ 불러오기 / 🖼 이미지」로 파일 보관·공유가 됩니다.</div>
    ${mmSavesHTML()}
  </div>`;
}
function mmRulerSVG(W, rulerH){
  const x0=10, x1=W-16, w=x1-x0, top=8, rh=Math.max(12,((rulerH||80)-8)/4);
  const rows=[ {lab:["연간"],n:1},{lab:["상반기","하반기"],n:2},{lab:["1분기","2분기","3분기","4분기"],n:4},{lab:Array.from({length:12},(_,i)=>(i+1)+"월"),n:12} ];
  let s="", y=top;
  rows.forEach(row=>{ const cw=w/row.n;
    for(let i=0;i<row.n;i++){ const cx=x0+i*cw;
      s+=`<rect x="${cx.toFixed(1)}" y="${y}" width="${cw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${i%2?'#f4f8fc':'#e9f0f7'}" stroke="#d7e1ec" stroke-width="0.7"/>`;
      s+=`<text x="${(cx+cw/2).toFixed(1)}" y="${(y+rh/2+3.4).toFixed(1)}" text-anchor="middle" class="mm-ruler-t">${esc(row.lab[i]||"")}</text>`;
    }
    y+=rh;
  });
  return s;
}
function mmRenderSVG(){
  const wrap=$("mm-canvas"); if(!wrap) return;
  const roots=state.mm.data.roots||[];
  // 깊이1 가지의 좌/우 사이드 기본값(균형 배분)
  roots.forEach(root=>{ let cr=0,cl=0; (root.children||[]).forEach(c=>{ if(c.side!=="L"&&c.side!=="R") c.side=(cr<=cl?"R":"L"); if(c.side==="R")cr++; else cl++; }); });
  const showTL = state.mm.data.timeline!==false;
  const rulerH = showTL? (state.mm.data.tlH||80) : 0;
  const GAP=32, rowH=23, pos={};
  const maxWR={}, maxWL={}; let maxRootW=90;
  roots.forEach(root=>{ maxRootW=Math.max(maxRootW, mmEstW(root.text,0));
    (function scan(n,depth,side){ if(depth>0){ const m=(side==="L")?maxWL:maxWR; m[depth]=Math.max(m[depth]||0, mmEstW(n.text,depth)); } if(!n.collapsed)(n.children||[]).forEach(c=>scan(c,depth+1, depth===0?c.side:side)); })(root,0,null);
  });
  const maxDL=Object.keys(maxWL).map(Number).reduce((a,b)=>Math.max(a,b),0);
  const maxDR=Object.keys(maxWR).map(Number).reduce((a,b)=>Math.max(a,b),0);
  let leftSpan=0; for(let d=1;d<=maxDL;d++) leftSpan+=(maxWL[d]||60)+GAP;
  const rootX=20+leftSpan;
  const colXR={}; { let acc=rootX+maxRootW+GAP; for(let d=1;d<=maxDR;d++){ colXR[d]=acc; acc+=(maxWR[d]||60)+GAP; } }
  const edgeL={}; { let acc=rootX-GAP; for(let d=1;d<=maxDL;d++){ edgeL[d]=acc; acc-=(maxWL[d]||60)+GAP; } }
  const xFor=(depth,side,w)=> side==="L" ? ((edgeL[depth]||rootX-GAP)-w) : (colXR[depth]||rootX+maxRootW+GAP);
  let startY=(showTL?rulerH+18:22);
  roots.forEach((root,ri)=>{
    const ctx={yR:startY,yL:startY};
    (function lay(n,depth,side,bc){
      n._bc = depth===0?null:(n.color||(depth===1?(bc||MM_PALETTE[0]):bc));
      const kids=n.collapsed?[]:(n.children||[]);
      if(depth===0){
        kids.forEach((c,i)=>lay(c,1,c.side, c.color||MM_PALETTE[i%MM_PALETTE.length]));
        const ys=kids.filter(c=>pos[c.id]).map(c=>pos[c.id].y);
        const ry= ys.length? (Math.min(...ys)+Math.max(...ys))/2 : startY;
        pos[n.id]={x:rootX,y:ry,depth:0,side:null};
      } else {
        if(kids.length===0){ const yc=(side==="L")?ctx.yL:ctx.yR; pos[n.id]={x:xFor(depth,side,mmEstW(n.text,depth)),y:yc,depth,side}; if(side==="L")ctx.yL+=rowH; else ctx.yR+=rowH; }
        else { kids.forEach(c=>lay(c,depth+1,side,n._bc)); pos[n.id]={x:xFor(depth,side,mmEstW(n.text,depth)),y:(pos[kids[0].id].y+pos[kids[kids.length-1].id].y)/2,depth,side}; }
      }
    })(root,0,null,null);
    startY=Math.max(ctx.yR,ctx.yL)+14;
  });
  // 루트(로드맵) 수동 이동: 루트에 rmx/rmy가 있으면 그 하위 전체를 함께 이동
  roots.forEach(root=>{ if(root.rmx!=null && root.rmy!=null && pos[root.id]){ const ap=pos[root.id]; const dx=root.rmx-ap.x, dy=root.rmy-ap.y; (function sh(n){ if(pos[n.id]){ pos[n.id].x+=dx; pos[n.id].y+=dy; } (n.children||[]).forEach(sh); })(root); } });
  roots.forEach(root=>(function applyManual(n){ if(pos[n.id] && n.mx!=null && n.my!=null){ pos[n.id].x=n.mx; pos[n.id].y=n.my; } if(!n.collapsed)(n.children||[]).forEach(applyManual); })(root));
  state.mm._pos=pos;
  let minX=1e9,maxX=0,maxY=0; Object.keys(pos).forEach(id=>{ const f=mmFind(id); const w=f?mmEstW(f.node.text,pos[id].depth):60; minX=Math.min(minX,pos[id].x); maxX=Math.max(maxX,pos[id].x+w); maxY=Math.max(maxY,pos[id].y); });
  let shift=0; if(minX<10) shift=10-minX; if(shift){ Object.keys(pos).forEach(id=>pos[id].x+=shift); }
  const baseW=Math.max(maxX+shift+30, 640); state.mm._baseW=baseW;
  const W=Math.max(baseW, state.mm.data.tlW||0); let H=Math.max(maxY+34, 140+rulerH);
  let edges="";
  roots.forEach(root=>(function drawEdges(n){ if(n.collapsed) return; (n.children||[]).forEach(c=>{
      const p=pos[n.id], q=pos[c.id]; if(!p||!q) return;
      const cs=q.side; const wp=mmEstW(n.text,p.depth), wq=mmEstW(c.text,q.depth);
      let px,cx; const py=p.y, cy=q.y;
      if(cs==="L"){ px=p.x-(p.depth===0?6:2); cx=q.x+wq; }
      else { px=p.x+wp+(p.depth===0?6:2); cx=q.x; }
      const col = c._bc||n._bc||"#8a93a0";
      const wd = p.depth===0?3.2:1.8; const dir=(cx>=px)?1:-1; const dx=Math.abs(cx-px); const k=Math.min(Math.max(dx*0.55,22),90);
      edges+=`<path d="M${px} ${py} C ${(px+dir*k).toFixed(1)} ${py}, ${(cx-dir*k).toFixed(1)} ${cy}, ${cx} ${cy}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>`;
      drawEdges(c);
  }); })(root));
  let nodes="";
  roots.forEach(root=>(function draw(n,depth){
    const p=pos[n.id]; if(p){
      const w=mmEstW(n.text,depth); const seld=state.mm.sel===n.id||(state.mm.multi&&state.mm.multi.has(n.id));
      const col= depth===0?"#15212e":(n._bc||"#3a4654");
      const kids=(n.children||[]).length; const side=p.side;
      const togX = side==="L" ? (p.x-13) : (p.x+w+5);
      const tog = kids? `<text data-mmtog="${n.id}" x="${togX}" y="${p.y+4}" class="mm-tog">${n.collapsed?(side==="L"?'◂':'▸'):'▾'}</text>`:"";
      if(depth===0){
        nodes+=`${tog}<g data-mmnode="${n.id}" class="mm-g" style="cursor:grab"><rect x="${p.x}" y="${p.y-12}" width="${w}" height="24" rx="8" fill="${n.color||'#15212e'}" ${seld?'stroke="#ffd166" stroke-width="2"':''}/><text x="${p.x+w/2}" y="${p.y+4}" text-anchor="middle" class="mm-root-t">${esc(n.text)}</text></g>`;
      } else {
        const txtX = side==="L"? p.x+w : p.x; const anchor = side==="L"?"end":"start";
        nodes+=`${tog}<g data-mmnode="${n.id}" class="mm-g" style="cursor:grab">
          <rect x="${p.x-4}" y="${p.y-12}" width="${w+8}" height="21" rx="5" fill="${seld?'#eaf2fb':'transparent'}" ${seld?'stroke="#1c5d99" stroke-dasharray="3 3"':''}/>
          <text x="${txtX}" y="${p.y-1}" text-anchor="${anchor}" class="mm-t ${seld?'sel':''}" style="fill:${col};font-weight:${depth===1?700:500}">${esc(n.text)}</text>
          <line x1="${p.x}" y1="${p.y+3}" x2="${p.x+w}" y2="${p.y+3}" stroke="${col}" stroke-width="${depth===1?2.4:1.6}" opacity=".85"/>
        </g>`;
      }
    }
    if(!n.collapsed)(n.children||[]).forEach(c=>draw(c,depth+1));
  })(root,0));
  const ruler = showTL? mmRulerSVG(W, rulerH) : "";
  const zm = state.mm.zoom || 1;
  wrap.innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="mm-svg" style="width:${Math.round(W*zm)}px;max-width:none">${ruler}${edges}${nodes}</svg>`;
  mmBindNodes();
  mmRenderTools();
}
function mmVB(svg){ const a=(svg.getAttribute("viewBox")||"0 0 600 400").split(/\s+/).map(Number); return {w:a[2]||600,h:a[3]||400}; }
function mmDrawGuides(gx,gy){
  const svg=document.querySelector("#mm-canvas .mm-svg"); if(!svg) return;
  svg.querySelectorAll(".mm-guide").forEach(x=>x.remove());
  if(gx===null&&gy===null) return;
  const vb=mmVB(svg); const NS="http://www.w3.org/2000/svg";
  const mk=(x1,y1,x2,y2)=>{ const l=document.createElementNS(NS,"line"); l.setAttribute("class","mm-guide"); l.setAttribute("x1",x1); l.setAttribute("y1",y1); l.setAttribute("x2",x2); l.setAttribute("y2",y2); l.setAttribute("stroke","#e05297"); l.setAttribute("stroke-width","1"); l.setAttribute("stroke-dasharray","5 4"); l.setAttribute("opacity","0.85"); svg.appendChild(l); };
  if(gy!==null) mk(0,gy,vb.w,gy);
  if(gx!==null) mk(gx,0,gx,vb.h);
}
function mmPointer(e){ const svg=$("mm-canvas").querySelector(".mm-svg"); if(!svg) return {x:0,y:0}; const r=svg.getBoundingClientRect(); const vb=mmVB(svg); const sx=r.width?vb.w/r.width:1, sy=r.height?vb.h/r.height:1; return { x:(e.clientX-r.left)*sx, y:(e.clientY-r.top)*sy }; }
function mmBindNodes(){
  const wrap=$("mm-canvas"); if(!wrap) return;
  wrap.querySelectorAll("[data-mmtog]").forEach(g=>g.addEventListener("click",(e)=>{ e.stopPropagation(); const f=mmFind(g.dataset.mmtog); if(f){ f.node.collapsed=!f.node.collapsed; mmTouch(); mmRenderSVG(); } }));
  wrap.querySelectorAll("[data-mmnode]").forEach(g=>{
    const id=g.dataset.mmnode;
    g.addEventListener("dblclick",(e)=>{ e.stopPropagation(); mmInlineEdit(id); });
    g.addEventListener("mousedown",(e)=>{
      if(e.button!==0) return;
      const addMode = e.ctrlKey||e.metaKey||e.shiftKey;
      const f0=mmFind(id); if(!f0) return;
      const isRoot = !f0.parent;
      const start=mmPointer(e); let moved=false; let drop=null; let ghost=null; let lastPt=start;
      const label=f0.node.text||"";
      const p0=state.mm._pos[id]||{x:start.x,y:start.y};
      const grab={x:start.x-p0.x, y:start.y-p0.y};
      // 다중 선택 상태에서 선택된 노드를 잡으면 → 선택 노드 전체를 함께 이동
      const groupMove = !isRoot && state.mm.multi && state.mm.multi.size>1 && state.mm.multi.has(id);
      let gStart=null;
      if(groupMove){ gStart=[]; state.mm.multi.forEach(nid=>{ const f=mmFind(nid); const pp=state.mm._pos[nid]; if(f&&f.parent&&pp){ gStart.push({node:f.node, x0:pp.x, y0:pp.y}); } }); }
      const move=(ev)=>{ const pt=mmPointer(ev); lastPt=pt;
        if(!moved && (Math.abs(pt.x-start.x)+Math.abs(pt.y-start.y))>4) moved=true;
        if(moved){
          if(groupMove){
            const dx=pt.x-start.x, dy=pt.y-start.y; const minY=(state.mm.data.timeline!==false?96:24);
            gStart.forEach(it=>{ it.node.mx=Math.max(8,it.x0+dx); it.node.my=Math.max(minY,it.y0+dy); });
            mmRenderSVG();
          }
          else if(isRoot){ f0.node.rmx=Math.max(8,pt.x-grab.x); f0.node.rmy=Math.max((state.mm.data.timeline!==false?96:24), pt.y-grab.y); mmRenderSVG(); }
          else {
            // 정렬 스냅: 다른 노드의 가로줄(y)·세로열(x)에 근접하면 자동 정렬 (Alt 누르면 해제)
            let nx=Math.max(8,pt.x-grab.x), ny=Math.max((state.mm.data.timeline!==false?96:24), pt.y-grab.y);
            let gx=null, gy=null;
            if(!ev.altKey){ const SNAP=6; const posAll=state.mm._pos||{};
              for(const oid in posAll){ if(oid===id||mmIsDesc(id,oid)) continue; const op=posAll[oid];
                if(gy===null && Math.abs(op.y-ny)<SNAP){ ny=op.y; gy=op.y; }
                if(gx===null && Math.abs(op.x-nx)<SNAP){ nx=op.x; gx=op.x; }
                if(gx!==null&&gy!==null) break;
              }
            }
            f0.node.mx=nx; f0.node.my=ny;
            mmRenderSVG(); mmDrawGuides(gx,gy);
            const hit=mmHitTest(pt,id);
            if(hit){ drop={id:hit, asChild:true}; mmHighlightDrop(hit, true); }
            else { drop=mmNearest(pt,id); if(drop) drop.asChild=false; mmHighlightDrop(drop&&drop.id, false); }
          }
        }
      };
      const up=()=>{ document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up); mmHighlightDrop(null); mmDrawGuides(null,null);
        if(moved){
          if(groupMove){ mmSave(); mmRenderSVG(); }                 // 선택 노드 함께 이동 확정
          else if(isRoot){ mmSave(); }                             // 로드맵 전체 이동 확정(즉시 저장)
          else if(drop){ if(drop.asChild) mmAttachChild(id, drop.id); else mmReorderTo(id, drop.id, drop.before); }   // 노드 위=하위, 근처=형제
          else { mmSave(); mmRenderSVG(); }                         // 빈 곳 → 그 자리에 유지(즉시 저장)
        }
        else {
          if(addMode){ if(state.mm.multi.has(id)) state.mm.multi.delete(id); else state.mm.multi.add(id); state.mm.sel=id; state.mm.colorOpen=false; mmRenderSVG(); }
          else { state.mm.multi=new Set([id]); state.mm.sel=id; state.mm.colorOpen=false; mmRenderSVG(); }   // 클릭=선택만 (편집: 더블클릭·Enter·F2)
        }
      };
      document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
    });
  });
}
function mmIsDesc(ancestorId, id){ const f=mmFind(ancestorId); if(!f) return false; let found=false; (function walk(n){ if(found)return; if(n.id===id){found=true;return;} (n.children||[]).forEach(walk); })(f.node); return found; }
function mmContains(n,id){ if(n.id===id)return true; return (n.children||[]).some(c=>mmContains(c,id)); }
function mmSideOf(id){ for(const root of (state.mm.data.roots||[])){ for(const c of (root.children||[])){ if(mmContains(c,id)) return c.side||"R"; } } return "R"; }
function mmIsTop(node){ return (state.mm.data.roots||[]).some(r=>(r.children||[]).some(c=>c.id===node.id)); }
function mmHitTest(pt, dragId){
  const pos=state.mm._pos||{};
  for(const id in pos){ if(id===dragId) continue; if(mmIsDesc(dragId,id)) continue; const p=pos[id]; const f=mmFind(id); if(!f) continue; const w=mmEstW(f.node.text,p.depth); if(pt.x>=p.x-8 && pt.x<=p.x+w+8 && pt.y>=p.y-13 && pt.y<=p.y+12) return id; }
  return null;
}
function mmNearest(pt, dragId){
  const pos=state.mm._pos||{}; let best=null, bestD=1e9;
  for(const id in pos){ if(id===dragId||mmIsDesc(dragId,id)) continue; const p=pos[id]; const f=mmFind(id); if(!f) continue; const w=mmEstW(f.node.text,p.depth); const cx=p.x+w/2, cy=p.y; const d=Math.hypot((pt.x-cx)*0.8, (pt.y-cy)*1.5); if(d<bestD){ bestD=d; best={id, before: pt.y<cy-1}; } }
  if(!best || bestD>100) return null;
  return best;
}
function mmAttachChild(dragId, parentId){
  if(!parentId || dragId===parentId || mmIsDesc(dragId,parentId)) return;
  const pfPre=mmFind(parentId);
  const manualZone = !!(pfPre && (pfPre.node.mx!=null || pfPre.node.rmx!=null || (pfPre.node.children||[]).some(c=>c.mx!=null)));
  const node=mmDetach(dragId); if(!node) return;
  (function clr(n){ delete n.mx; delete n.my; (n.children||[]).forEach(clr); })(node);
  const tf=mmFind(parentId);
  if(!tf){ (state.mm.data.roots||[]).push(node); }
  else { tf.node.children=tf.node.children||[]; tf.node.collapsed=false; if(manualZone) mmSpawnPos(node, tf.node, null); tf.node.children.push(node); if(mmIsTop(node)) node.side=(tf.node.side)||mmSideOf(parentId)||"R"; else delete node.side; }
  state.mm.sel=dragId; state.mm.multi=new Set([dragId]); mmTouch(); mmRenderSVG();
}
function mmHighlightDrop(id, child){ const wrap=$("mm-canvas"); if(!wrap) return; wrap.querySelectorAll(".mm-droptgt,.mm-droptgt-child").forEach(x=>x.classList.remove("mm-droptgt","mm-droptgt-child")); if(id){ const g=wrap.querySelector(`[data-mmnode="${id}"]`); if(g) g.classList.add(child?"mm-droptgt-child":"mm-droptgt"); } }
function mmDetach(id){
  let removed=null;
  (function walk(n){ if(removed)return; const arr=n.children||[]; const i=arr.findIndex(x=>x.id===id); if(i>=0){ removed=arr.splice(i,1)[0]; return; } arr.forEach(walk); })({children:state.mm.data.roots});
  if(!removed){ const i=(state.mm.data.roots||[]).findIndex(r=>r.id===id); if(i>=0){ if((state.mm.data.roots||[]).length>1) removed=state.mm.data.roots.splice(i,1)[0]; } }
  return removed;
}
function mmReorderTo(dragId, targetId, before){
  if(!targetId || dragId===targetId) return;
  if(mmIsDesc(dragId,targetId)) return;            // 자기 자손으로는 이동 불가
  // 대상 주변이 수동 배치(mx/my) 상태인지 판정 — 수동이면 떨어뜨린 자리를 그대로 유지
  const tfPre=mmFind(targetId);
  const sibsPre = tfPre ? (tfPre.parent ? (tfPre.parent.children||[]) : (tfPre.node.children||[])) : [];
  const manualZone = !!(tfPre && (tfPre.node.mx!=null || sibsPre.some(c=>c.mx!=null)));
  const node=mmDetach(dragId); if(!node) return;    // 트리에서 분리
  if(!manualZone){ (function clr(n){ delete n.mx; delete n.my; (n.children||[]).forEach(clr); })(node); } // 자동배치 구역에서만 좌표 초기화(슬롯에 끼워넣기)
  const tf=mmFind(targetId);
  if(!tf){ (state.mm.data.roots||[]).push(node); }                                     // 대상이 사라졌으면 루트로
  else if(tf.parent){ const arr=tf.parent.children; let idx=arr.indexOf(tf.node); if(!before) idx+=1; arr.splice(idx,0,node); }  // 형제(위/아래)
  else { tf.node.children=tf.node.children||[]; tf.node.collapsed=false; if(before) tf.node.children.unshift(node); else tf.node.children.push(node); }  // 루트에 떨구면 하위로
  // 사이드 정리: 깊이1이 되면 사이드 부여, 아니면 상속(자체 사이드 제거)
  if(mmIsTop(node)) node.side = (tf.node && tf.node.side) || mmSideOf(targetId) || "R";
  else delete node.side;
  state.mm.sel=dragId; state.mm.multi=new Set([dragId]); mmTouch(); mmRenderSVG();
}
function mmInlineEdit(id){
  const p=state.mm._pos[id]; const f=mmFind(id); if(!p||!f) return;
  state.mm.sel=id; state.mm.editing=id;
  const canvas=$("mm-canvas"); canvas.querySelectorAll(".mm-inline").forEach(x=>x.remove());
  const inp=document.createElement("textarea"); inp.className="mm-inline"; inp.value=f.node.text||""; inp.rows=2;
  inp.style.position="absolute"; const _zi=state.mm.zoom||1; inp.style.left=(p.x*_zi+10)+"px"; inp.style.top=(p.y*_zi+10-15)+"px"; inp.style.zIndex=40;
  canvas.appendChild(inp); inp.focus(); inp.select();
  const commit=(save)=>{ if(state.mm.editing!==id) return; if(save){ f.node.text=inp.value.replace(/\s*\n\s*/g," ").trim()||f.node.text; } state.mm.editing=null; if(canvas.contains(inp)) inp.remove(); mmTouch(); mmRenderSVG(); };
  inp.onkeydown=e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); commit(true);} else if(e.key==="Escape"){ e.preventDefault(); commit(false);} };
  inp.onblur=()=>commit(true);
  mmRenderTools();
}
function mmCommitInline(){ const canvas=$("mm-canvas"); if(!canvas) return; const inp=canvas.querySelector(".mm-inline"); const id=state.mm.editing; if(inp && id){ const f=mmFind(id); if(f) f.node.text=inp.value.replace(/\s*\n\s*/g," ").trim()||f.node.text; } state.mm.editing=null; if(inp) inp.remove(); }
function mmSaveNamed(){
  mmCommitInline();
  const cnt=(state.mm.data.roots||[]).reduce((s,r)=>s+(function c(n){ let k=1; (n.children||[]).forEach(x=>k+=c(x)); return k; })(r),0);
  const def="마인드맵 "+(((state.mm.data.saves)||[]).length+1);
  const nm=prompt("저장 이름을 입력하세요.", def); if(nm===null) return;
  state.mm.data.saves=state.mm.data.saves||[];
  state.mm.data.saves.push({id:"sv_"+uid(), name:(nm.trim()||def), ts:new Date().toLocaleString("ko-KR",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}), count:cnt, snap:JSON.stringify(state.mm.data.roots)});
  if(state.mm.data.saves.length>30) state.mm.data.saves.shift();
  mmSave(); rerender();
}
function mmRenderTools(){
  const canvas=$("mm-canvas"); if(!canvas) return;
  canvas.querySelectorAll(".mm-tools").forEach(x=>x.remove());
  if(!state.mm.sel) return;
  const p=state.mm._pos[state.mm.sel]; const f=mmFind(state.mm.sel); if(!p||!f) return;
  const isRoot=!f.parent;
  const isTop=mmIsTop(f.node);
  const editing = state.mm.editing===state.mm.sel;
  const multiN=(state.mm.multi&&state.mm.multi.size)||0;
  const bar=document.createElement("div"); bar.className="mm-tools";
  bar.style.position="absolute"; const _zb=state.mm.zoom||1; bar.style.left=(p.x*_zb+10)+"px"; bar.style.top=(p.y*_zb+10+(editing?46:12))+"px"; bar.style.zIndex=45;
  bar.innerHTML=`${editing?'':'<button data-mm="edit" title="이름 편집">✎</button>'}
    <button data-mm="child">＋하위</button>
    ${!isRoot?`<button data-mm="sib">＋형제</button>`:""}
    ${isTop?`<button data-mm="flip" title="좌/우 반대쪽으로">↔</button>`:""}
    <button data-mm="color" title="색상">🎨</button>
    ${!isRoot?`<button data-mm="del" title="삭제" style="color:#c0392b">🗑</button>`:""}
    <button data-mmsave="1" title="마인드맵 저장(버전 기록)" style="color:#2b8a3e;font-weight:700">💾 저장</button>
    ${multiN>1?`<button data-mm="delmulti" style="color:#c0392b;font-weight:700">🗑 ${multiN}개 삭제</button>`:""}
    ${state.mm.colorOpen?`<div class="mm-pal"><button class="mm-pal-c" data-mmcolor="" style="background:#fff;border:1.5px solid #cbd5e1" title="기본색으로"></button>${MM_PALETTE.concat(["#f5c518","#d6489b","#0a8754","#5b6472"]).map(c=>`<button class="mm-pal-c" data-mmcolor="${c}" style="background:${c}"></button>`).join("")}</div>`:""}`;
  canvas.appendChild(bar);
  bar.querySelectorAll("[data-mm]").forEach(b=>{ b.addEventListener("mousedown",e=>e.preventDefault()); b.onclick=(e)=>{ e.stopPropagation(); mmCommitInline(); mmAction(b.dataset.mm); }; });
  bar.querySelectorAll("[data-mmsave]").forEach(b=>{ b.addEventListener("mousedown",e=>e.preventDefault()); b.onclick=(e)=>{ e.stopPropagation(); mmSaveNamed(); }; });
  bar.querySelectorAll("[data-mmcolor]").forEach(b=>{ b.addEventListener("mousedown",e=>e.preventDefault()); b.onclick=(e)=>{ e.stopPropagation(); f.node.color=b.dataset.mmcolor||null; state.mm.colorOpen=false; mmCommitInline(); mmTouch(); mmRenderSVG(); }; });
}
function mmSpawnPos(nn, parentNode, refNode){
  // 새 노드를 '작성 방향(부모 기준 좌/우)'과 '기존 형제 아래'로 이어서 배치(흐름 유지)
  const pos=state.mm._pos||{}; const pp=pos[parentNode.id]; if(!pp) return;
  const minY=(state.mm.data.timeline!==false?96:24);
  const side = pp.side==="L" ? "L" : "R";           // 부모 가지의 방향
  const depth = (pp.depth||0)+1;
  const pw = mmEstW(parentNode.text, pp.depth);
  const cw = mmEstW(nn.text, depth);
  const GAP = 54, ROW = 34;
  const sibs=(parentNode.children||[]).map(c=>pos[c.id]).filter(Boolean);
  if(sibs.length){
    // 기존 형제와 같은 열, 가장 아래 형제 밑으로 이어서(겹침 방지)
    const colX = side==="L" ? Math.min(...sibs.map(s=>s.x)) : Math.max(...sibs.map(s=>s.x));
    const botY = Math.max(...sibs.map(s=>s.y));
    nn.mx = Math.max(8, colX);
    nn.my = Math.max(minY, botY + ROW);
  } else {
    // 첫 자식: 부모 오른쪽(L이면 왼쪽)에 이어서
    nn.mx = side==="L" ? Math.max(8, pp.x - GAP - cw) : (pp.x + pw + GAP);
    nn.my = Math.max(minY, pp.y);
  }
  if(mmIsTop(parentNode)) nn.side = side;            // 최상위 자식이면 방향 지정
}
function mmAction(act){
  const f=mmFind(state.mm.sel); if(!f) return; const n=f.node;
  if(act==="edit"){ mmInlineEdit(n.id); }
  else if(act==="child"){ n.children=n.children||[]; n.collapsed=false; const nn=mmNode("새 항목"); mmSpawnPos(nn, n, null); n.children.push(nn); state.mm.sel=nn.id; state.mm.colorOpen=false; mmTouch(); mmRenderSVG(); setTimeout(()=>mmInlineEdit(nn.id),0); }
  else if(act==="sib"){ const par=f.parent; if(!par){ n.children=n.children||[]; n.collapsed=false; const nn=mmNode("새 항목"); mmSpawnPos(nn, n, null); n.children.push(nn); state.mm.sel=nn.id; state.mm.colorOpen=false; mmTouch(); mmRenderSVG(); setTimeout(()=>mmInlineEdit(nn.id),0); return; } const nn=mmNode("새 항목"); if(mmIsTop(n)) nn.side=n.side; mmSpawnPos(nn, par, n); par.children.push(nn); state.mm.sel=nn.id; state.mm.colorOpen=false; mmTouch(); mmRenderSVG(); setTimeout(()=>mmInlineEdit(nn.id),0); }
  else if(act==="flip"){ if(mmIsTop(n)){ n.side = (n.side==="L")?"R":"L"; delete n.mx; delete n.my; mmTouch(); mmRenderSVG(); } }
  else if(act==="color"){ state.mm.colorOpen=!state.mm.colorOpen; mmRenderTools(); }
  else if(act==="del"){ const par=f.parent; if(!par){ if((state.mm.data.roots||[]).length<=1){ alert("로드맵이 하나뿐이라 삭제할 수 없습니다. 「기본으로 초기화」를 쓰세요."); return; } if(confirm(`업무 로드맵 「${n.text}」 전체를 삭제할까요?`)){ state.mm.data.roots=state.mm.data.roots.filter(r=>r.id!==n.id); state.mm.sel=null; mmTouch(); mmRenderSVG(); } return; } if(confirm(`「${n.text}」${(n.children||[]).length?'와 하위 가지':''}를 삭제할까요?`)){ par.children=par.children.filter(x=>x.id!==n.id); state.mm.sel=null; state.mm.multi.delete(n.id); mmTouch(); mmRenderSVG(); } }
  else if(act==="delmulti"){ mmDeleteSelected(true); }
}
function mmDeleteSelected(ask){
  const all=[...(state.mm.multi||new Set())];
  const childIds=all.filter(id=>{ const f=mmFind(id); return f&&f.parent; });
  const rootIds=all.filter(id=>{ const f=mmFind(id); return f&&!f.parent; });
  if(childIds.length===0 && rootIds.length===0) return;
  const total=childIds.length+rootIds.length;
  if(ask && !confirm(`선택한 ${total}개(하위/로드맵 포함)를 삭제할까요?`)) return;
  childIds.forEach(id=>{ const f=mmFind(id); if(f&&f.parent){ f.parent.children=f.parent.children.filter(x=>x.id!==id); } });
  rootIds.forEach(id=>{ if((state.mm.data.roots||[]).length>1){ state.mm.data.roots=state.mm.data.roots.filter(r=>r.id!==id); } });
  state.mm.multi=new Set(); state.mm.sel=null; mmTouch(); rerender();
}
function mmKeyHandler(e){
  if(!state.mm || state.tab!=="mindmap") return;
  const ae=document.activeElement; if(ae && (ae.tagName==="INPUT"||ae.tagName==="TEXTAREA"||ae.isContentEditable)) return;
  if(e.key==="Delete"){ e.preventDefault(); if(state.mm.multi && state.mm.multi.size>1){ mmDeleteSelected(true); } else if(state.mm.sel){ mmAction("del"); } return; }
  if(e.key==="Escape"){ state.mm.sel=null; state.mm.multi=new Set(); state.mm.colorOpen=false; mmRenderSVG(); return; }
  if(!state.mm.sel) return;
  // 방향키 = 선택 노드 미세 이동 (1px · Shift=10px · 다중 선택 시 함께 이동)
  if(e.key==="ArrowUp"||e.key==="ArrowDown"||e.key==="ArrowLeft"||e.key==="ArrowRight"){
    e.preventDefault();
    const step=e.shiftKey?10:1;
    const dx=(e.key==="ArrowLeft"?-step:e.key==="ArrowRight"?step:0);
    const dy=(e.key==="ArrowUp"?-step:e.key==="ArrowDown"?step:0);
    const minY=(state.mm.data.timeline!==false?96:24);
    const ids=(state.mm.multi&&state.mm.multi.size>1)?[...state.mm.multi]:[state.mm.sel];
    ids.forEach(nid=>{ const f=mmFind(nid); const p=state.mm._pos[nid]; if(!f||!p) return;
      if(!f.parent){ f.node.rmx=Math.max(8,(f.node.rmx!=null?f.node.rmx:p.x)+dx); f.node.rmy=Math.max(minY,(f.node.rmy!=null?f.node.rmy:p.y)+dy); }
      else { f.node.mx=Math.max(8,(f.node.mx!=null?f.node.mx:p.x)+dx); f.node.my=Math.max(minY,(f.node.my!=null?f.node.my:p.y)+dy); }
    });
    mmTouch(); mmRenderSVG(); return;
  }
  if(e.key==="Tab"){ e.preventDefault(); mmAction("child"); return; }         // Tab = 하위 가지 추가
  if(e.key==="Enter"){ e.preventDefault(); mmInlineEdit(state.mm.sel); return; } // Enter = 이름 편집 (형제 자동생성 안 함)
  if(e.key==="F2"){ e.preventDefault(); mmInlineEdit(state.mm.sel); return; }
}
function mmEditorHTML(){ return ""; }
function mmSavesHTML(){
  const saves=(state.mm.data.saves)||[];
  return `<div class="mm-saves">
    <div class="mm-saves-h">🗂️ 저장한 마인드맵 <span class="hint-sm">(${saves.length}건)</span></div>
    ${saves.length===0?'<p class="hint-sm" style="margin:6px 0">상단 「💾 저장」을 누르면 현재 마인드맵이 이름과 함께 여기에 기록됩니다.</p>':
      `<div class="mm-saves-list">${saves.slice().reverse().map(s=>`<div class="mm-save-item">
        <span class="mm-save-name">📄 ${esc(s.name)}</span>
        <span class="mm-save-ts">${esc(s.ts)} · 노드 ${s.count}개</span>
        <span style="margin-left:auto;display:flex;gap:5px">
          <button class="ghost-btn" data-mmload="${s.id}" style="font-size:11px;padding:3px 10px;color:var(--blue)">불러오기</button>
          <button class="ghost-btn" data-mmsavedel="${s.id}" style="font-size:11px;padding:3px 9px;color:#c0392b">삭제</button>
        </span>
      </div>`).join("")}</div>`}
  </div>`;
}
function mmEditorHTML(){
  if(!state.mm.sel) return `<div class="tl-edit-empty">노드를 클릭하면 여기서 이름 변경·가지 추가·삭제를 할 수 있습니다.</div>`;
  const f=mmFind(state.mm.sel); if(!f){ state.mm.sel=null; return ""; }
  const n=f.node, isRoot=!f.parent;
  const colorRow = `<div class="tl-links" style="flex-direction:row;flex-wrap:wrap;max-height:none;gap:7px">${MM_PALETTE.map(c=>`<button class="tt-color ${n.color===c?'active':''}" data-mmcolor="${c}" style="background:${c}"></button>`).join("")}</div>`;
  return `<div class="tl-edit">
    <div class="tl-edit-h"><b>${isRoot?'중심 주제':'노드 편집'}</b><button class="tt-ic" id="mmClose" style="margin-left:auto">✕</button></div>
    <div class="field"><label class="field-label">이름</label><input class="inp" id="mmText" value="${esc(n.text||"")}"></div>
    ${!isRoot?`<label class="field-label" style="margin-top:8px">가지 색상(분류)</label>${colorRow}`:""}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="cta" id="mmAddChild" style="font-size:12px;padding:6px 14px">＋ 하위 가지</button>
      ${!isRoot?`<button class="ghost-btn" id="mmAddSib" style="font-size:12px;padding:6px 14px;color:var(--green)">＋ 형제 가지</button>`:""}
      ${!isRoot?`<button class="ghost-btn" id="mmDel" style="font-size:12px;padding:6px 14px;color:#c0392b;border-color:#f0c4c4">삭제</button>`:""}
    </div>
  </div>`;
}
function bindMindmap(){
  mmInit();
  mmRenderSVG();
  const ar=$("mmAddRoadmap"); if(ar) ar.onclick=()=>{
    const roots=(state.mm.data.roots||[]);
    const hasContent = roots.length>1 || (roots[0] && ((roots[0].children||[]).length>0 || (roots[0].text&&roots[0].text!=="업무 로드맵 1")));
    if(hasContent && !confirm("새 업무 로드맵을 시작할까요?\n현재 화면은 새 기본 틀로 바뀝니다.\n(필요하면 먼저 「💾 저장」으로 백업하세요. 저장 기록은 유지됩니다.)")) return;
    const nr=mmNewRoadmapNode(1);
    state.mm.data.roots=[nr];        // 새 화면: 기본 틀 하나만
    state.mm.sel=nr.id; state.mm.multi=new Set([nr.id]);
    state.mm.zoom=1;   // 확대 100%로
    const zr=$("mmZoomReset"); if(zr) zr.textContent="100%";
    mmTouch(); mmRenderSVG(); setTimeout(()=>mmInlineEdit(nr.id),0);
  };
  const exAll=$("mmExpandAll"); if(exAll) exAll.onclick=()=>{ (state.mm.data.roots||[]).forEach(r=>(function w(n){ delete n.collapsed; (n.children||[]).forEach(w); })(r)); mmTouch(); mmRenderSVG(); };
  const colAll=$("mmCollapseAll"); if(colAll) colAll.onclick=()=>{ (state.mm.data.roots||[]).forEach(r=>{ (r.children||[]).forEach(top=>(function w(n){ if((n.children||[]).length) n.collapsed=true; (n.children||[]).forEach(w); })(top)); }); mmTouch(); mmRenderSVG(); };
  // 확대/축소 (0.4~2.0배)
  const setZoom=(z)=>{ state.mm.zoom=Math.min(2,Math.max(0.4,Math.round(z*20)/20)); const zr=$("mmZoomReset"); if(zr) zr.textContent=Math.round(state.mm.zoom*100)+"%"; mmRenderSVG(); };
  const zi=$("mmZoomIn"); if(zi) zi.onclick=()=>setZoom((state.mm.zoom||1)+0.1);
  const zo=$("mmZoomOut"); if(zo) zo.onclick=()=>setZoom((state.mm.zoom||1)-0.1);
  const zr0=$("mmZoomReset"); if(zr0){ zr0.textContent=Math.round((state.mm.zoom||1)*100)+"%"; zr0.onclick=()=>setZoom(1); }
  const cvz=$("mm-canvas"); if(cvz && !cvz._zoomBound){ cvz.addEventListener("wheel",(e)=>{ if(!e.ctrlKey) return; e.preventDefault(); setZoom((state.mm.zoom||1)+(e.deltaY<0?0.1:-0.1)); },{passive:false}); cvz._zoomBound=true; }
  const sd=$("mmSaveDefault"); if(sd) sd.onclick=()=>{ try{ saveGlobal("bigdata:mmDefaultTpl", JSON.parse(JSON.stringify(state.mm.data.roots))); alert("현재 마인드맵 구성을 ‘기본값’으로 저장했습니다.\n이후 「기본으로 초기화」를 누르면 이 구성으로 시작합니다."); }catch(e){ alert("저장 실패: "+e.message); } };
  const nw=$("mmNewRoadmap"); if(nw) nw.onclick=()=>{ const hasTpl=(function(){ try{ const t=loadGlobal("bigdata:mmDefaultTpl",null); return !!(t&&(Array.isArray(t)?t.length:t.text)); }catch(e){return false;} })(); if(confirm(`현재 마인드맵을 ${hasTpl?'저장해 둔 기본값':'기본 구성(업무 로드맵 + 가지 2)'}(으)로 정리할까요?\n(필요하면 먼저 「💾 저장」으로 백업하세요. 저장 기록은 유지됩니다.)`)){ state.mm.data.roots=mmCleanRoots(); state.mm.sel=null; state.mm.multi=new Set(); mmSave(); rerender(); } };
  const tl=$("mmTline"); if(tl) tl.onclick=()=>{ state.mm.data.timeline = state.mm.data.timeline===false ? true : false; mmTouch(); rerender(); };
  const baseW=()=>state.mm._baseW||1000;
  const wPlus=$("mmTlWPlus"); if(wPlus) wPlus.onclick=()=>{ state.mm.data.tlW=Math.min(5000,(state.mm.data.tlW||baseW())+180); mmTouch(); mmRenderSVG(); };
  const wMinus=$("mmTlWMinus"); if(wMinus) wMinus.onclick=()=>{ state.mm.data.tlW=Math.max(baseW(),(state.mm.data.tlW||baseW())-180); mmTouch(); mmRenderSVG(); };
  const hPlus=$("mmTlHPlus"); if(hPlus) hPlus.onclick=()=>{ state.mm.data.tlH=Math.min(180,(state.mm.data.tlH||80)+16); mmTouch(); mmRenderSVG(); };
  const hMinus=$("mmTlHMinus"); if(hMinus) hMinus.onclick=()=>{ state.mm.data.tlH=Math.max(48,(state.mm.data.tlH||80)-16); mmTouch(); mmRenderSVG(); };
  const tlReset=$("mmTlReset"); if(tlReset) tlReset.onclick=()=>{ delete state.mm.data.tlW; delete state.mm.data.tlH; mmTouch(); mmRenderSVG(); };
  const rp=$("mmResetPos"); if(rp) rp.onclick=()=>{ (state.mm.data.roots||[]).forEach(r=>(function clr(n){ delete n.mx; delete n.my; delete n.rmx; delete n.rmy; (n.children||[]).forEach(clr); })(r)); mmTouch(); mmRenderSVG(); };
  const ex=$("mmExport"); if(ex) ex.onclick=()=>{ const payload={_type:"byeolbyeol-mindmap",version:1,exportedAt:new Date().toISOString(),roots:state.mm.data.roots}; const blob=new Blob([JSON.stringify(payload,null,1)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`마인드맵_${localDateISO(new Date())}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800); };
  const imf=$("mmImportFile"), im=$("mmImport");
  if(im&&imf){ im.onclick=()=>imf.click(); imf.onchange=()=>{ const f=imf.files&&imf.files[0]; imf.value=""; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ try{ const o=JSON.parse(rd.result); const roots=(o&&o.roots)||(Array.isArray(o)?o:null); if(!roots||!roots.length) throw 0; if(!confirm("현재 마인드맵을 불러온 파일 내용으로 바꿀까요?\n(필요하면 먼저 「⬇ 파일저장」으로 백업하세요)")) return; state.mm.data.roots=roots; state.mm.sel=null; state.mm.multi=new Set(); mmSave(); rerender(); }catch(e){ alert("올바른 마인드맵 파일이 아닙니다."); } }; rd.readAsText(f); }; }
  const png=$("mmPng"); if(png) png.onclick=()=>{ try{
    const svg=document.querySelector("#mm-canvas .mm-svg"); if(!svg){ alert("마인드맵이 없습니다."); return; }
    const vb=(svg.getAttribute("viewBox")||"0 0 800 600").split(/\s+/).map(Number);
    let css=""; for(const ss of document.styleSheets){ let rules; try{ rules=ss.cssRules; }catch(e){ continue; } if(!rules) continue; for(const r of rules){ try{ if(r.selectorText&&r.selectorText.indexOf(".mm")>=0) css+=r.cssText+"\n"; }catch(e){} } }
    const clone=svg.cloneNode(true); clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
    const st=document.createElementNS("http://www.w3.org/2000/svg","style"); st.textContent=css; clone.insertBefore(st, clone.firstChild);
    const xml=new XMLSerializer().serializeToString(clone);
    const img=new Image();
    img.onload=()=>{ const sc=2; const cv=document.createElement("canvas"); cv.width=vb[2]*sc; cv.height=vb[3]*sc; const cx=cv.getContext("2d"); cx.fillStyle="#ffffff"; cx.fillRect(0,0,cv.width,cv.height); cx.drawImage(img,0,0,cv.width,cv.height); cv.toBlob(b=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=`마인드맵_${localDateISO(new Date())}.png`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800); },"image/png"); };
    img.onerror=()=>alert("이미지 변환에 실패했습니다.");
    img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml);
  }catch(e){ alert("이미지 저장 실패: "+(e.message||e)); } };
  const sv=$("mmSaveVer"); if(sv) sv.onclick=()=>mmSaveNamed();
  document.querySelectorAll("[data-mmload]").forEach(b=>b.onclick=()=>{ const s=(state.mm.data.saves||[]).find(x=>x.id===b.dataset.mmload); if(s&&confirm(`「${s.name}」(으)로 현재 마인드맵을 바꿀까요? 지금 화면은 덮어쓰여집니다.`)){ try{ const parsed=JSON.parse(s.snap); state.mm.data.roots=Array.isArray(parsed)?parsed:[parsed]; state.mm.sel=null; mmSave(); rerender(); }catch(e){} } });
  document.querySelectorAll("[data-mmsavedel]").forEach(b=>b.onclick=()=>{ if(confirm("이 저장 기록을 삭제할까요?")){ state.mm.data.saves=(state.mm.data.saves||[]).filter(x=>x.id!==b.dataset.mmsavedel); mmSave(); rerender(); } });
  // 배경: 클릭=선택 해제 · 드래그=사각형 범위 다중 선택(러버밴드)
  const cv=$("mm-canvas");
  if(cv) cv.addEventListener("mousedown",(e)=>{
    if(e.button!==0) return;
    if(e.target.closest("[data-mmnode],[data-mmtog],.mm-tools,.mm-inline,.mm-bar")) return;
    const svg=cv.querySelector(".mm-svg");
    const start=mmPointer(e);                       // viewBox 좌표
    const rect=cv.getBoundingClientRect();
    const sx0=e.clientX-rect.left, sy0=e.clientY-rect.top; // 화면(px) 좌표
    let box=null, moved=false;
    const addMode=e.ctrlKey||e.metaKey||e.shiftKey;
    const move=(ev)=>{
      const cx=ev.clientX-rect.left, cy=ev.clientY-rect.top;
      if(!moved && (Math.abs(cx-sx0)+Math.abs(cy-sy0))>5){ moved=true;
        box=document.createElement("div"); box.className="mm-rubber";
        box.style.cssText="position:absolute;border:1.5px solid #1c5d99;background:rgba(28,93,153,.10);z-index:38;pointer-events:none;border-radius:2px";
        cv.appendChild(box);
      }
      if(moved && box){
        const x=Math.min(sx0,cx), y=Math.min(sy0,cy), w=Math.abs(cx-sx0), h=Math.abs(cy-sy0);
        box.style.left=x+"px"; box.style.top=y+"px"; box.style.width=w+"px"; box.style.height=h+"px";
      }
    };
    const up=(ev)=>{
      document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up);
      if(box) box.remove();
      if(!moved){ state.mm.sel=null; state.mm.multi=new Set(); state.mm.colorOpen=false; mmRenderSVG(); return; }
      const end=mmPointer(ev);
      const x1=Math.min(start.x,end.x), x2=Math.max(start.x,end.x), y1=Math.min(start.y,end.y), y2=Math.max(start.y,end.y);
      const hits=[];
      const pos=state.mm._pos||{};
      for(const nid in pos){ const p=pos[nid]; const f=mmFind(nid); if(!f||!f.parent) continue; // 루트 제외
        const w=mmEstW(f.node.text,p.depth); const cxp=p.x+w/2, cyp=p.y;
        if(cxp>=x1&&cxp<=x2&&cyp>=y1&&cyp<=y2) hits.push(nid);
      }
      if(!addMode) state.mm.multi=new Set();
      hits.forEach(nid=>state.mm.multi.add(nid));
      state.mm.sel=hits.length?hits[hits.length-1]:state.mm.sel;
      state.mm.colorOpen=false; mmRenderSVG();
    };
    document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
  });
  if(!window._mmKeyBound){ document.addEventListener("keydown", mmKeyHandler); window._mmKeyBound=true; }
}
function headerHTML(){
  const tabs=navTabs();
  return `<header>
    <div class="header-inner">
      <div class="brand-row">
        <div>
          <div class="brand-title-row">
            <div class="brand-title">⭐ ${esc(getAppTitle())}</div>
            <button class="title-edit-btn" id="titleEdit" title="제목 편집">✎ 제목</button><button class="title-edit-btn" id="introBtn" title="플랫폼 소개·사용 안내">ℹ 소개</button>
          </div>
          <div class="brand-sub" id="verBadge" title="클릭 → 변경 이력 보기" style="cursor:pointer">v${APP_VERSION} · ${APP_BUILD} <span style="opacity:.7">📋</span></div>
        </div>
        <div class="ws-switch">
          <button class="ws-btn" id="wsBtn" title="부서(워크스페이스) 전환 — 클릭">🏢 ${esc(wsLabel(wsCurrent()))} ▾</button><span class="ws-star" id="wsStar" title="여기서 부서를 변경할 수 있어요 ⭐  부서별로 데이터(달력·일일동향·예산·과제·메모 등)가 따로 저장되고, ＋ 새 부서 추가도 가능합니다." style="margin-left:6px;font-size:16px;cursor:help;vertical-align:middle">⭐<span class="ws-star-txt">부서변경 가능</span></span><button class="app-ver" id="exitBtnHdr" title="자동 저장 후 종료 — 이메일 백업 선택 가능" style="cursor:pointer;background:rgba(255,255,255,.14)">⏻ 종료</button>        </div>
      </div>
      <div class="month-picker">
        <button class="share-btn" id="mailBtnHdr" title="간단 메일 보내기 — 내용을 적으면 Gmail 작성창이 완성된 상태로 열립니다" style="background:#b23b6b;color:#fff">✉ 메일</button>
        <button class="share-btn" id="saveBtn" title="현재 내용 저장 (Ctrl+S)" style="background:#2b8a3e;color:#fff">💾 저장</button>
        <div style="position:relative;display:inline-block">
          <button class="share-btn" id="dataMenuBtn" title="다운로드 · 공유 · 백업/이동 · 구글연동을 한곳에서" style="background:#1c5d99;color:#fff">☁ 데이터·공유 ▾</button>
          <div class="hdr-menu" id="dataMenu">
            <button id="dlBtn" title="이 달 데이터 다운로드">⬇ 이 달 다운로드<span class="hdr-menu-sub">월간보고 JSON 파일 저장</span></button>
            <button id="shareBtn" title="휴대폰·동료와 공유">📲 공유<span class="hdr-menu-sub">휴대폰·동료에게 전달</span></button>
            <button id="syncBtn" title="폰과 데이터 동기화 (내보내기/가져오기)">📱 전체 백업·이동<span class="hdr-menu-sub">다른 PC·폰으로 옮기기(복원 포함)</span></button>
            <button id="gsyncBtnHdr" title="구글 캘린더 연동 — 자동 전송·이메일 백업">☁ 구글 캘린더 연동<span class="hdr-menu-sub">일정 자동 전송 · 이메일 백업 설정</span></button>
          </div>
        </div>
      </div>
    </div>
    <nav>${tabs.map(([k,l])=>`<button class="nav-btn ${state.tab===k?"active":""}" data-tab="${k}" draggable="true" title="드래그하여 순서 변경">${l}</button>`).join("")}</nav>
  </header>`;
}
function footerHTML(){
  return `<footer>본 플랫폼은 부서별 업무현황 월간보고를 위해 설계되었습니다 · 데이터는 브라우저에 부서별로 자동 저장됩니다<br><span title="플랫폼 버전 · 최종 갱신일" style="display:inline-block;margin-top:4px;font-weight:700;opacity:.75">⭐ 별별 개인 업무 플랫폼 v${APP_VERSION} · ${APP_BUILD}</span></footer>`;
}
function wsModalHTML(){
  const list = wsList();
  const cur = wsCurrent();
  return `<div class="modal-overlay" id="wsOverlay">
    <div class="modal-box" style="max-width:440px">
      <div class="modal-head"><h3>🏢 부서 전환 / 관리</h3><button class="modal-x" id="wsClose">×</button></div>
      <div>
        <p class="hint-sm" style="margin-bottom:10px">부서별로 데이터(달력·일일동향·예산·주요업무·메모 등)가 완전히 분리되어 각각 누적됩니다.</p>
        <div class="ws-list">
          ${list.map(w=>`<div class="ws-item ${w.id===cur?'current':''}">
            <button class="ws-item-select" data-wssel="${w.id}">
              <span class="ws-item-name">${esc(w.label)}</span>
              ${w.id===cur?'<span class="ws-item-badge">현재</span>':''}
            </button>
            ${w.id!=="bigdata"?`<button class="ws-item-del" data-wsdel="${w.id}" title="이 부서 삭제">🗑</button>`:''}
          </div>`).join("")}
        </div>
        <div class="ws-add">
          <input type="text" class="inp" id="wsNewName" placeholder="새 부서명">
          <button class="cta" id="wsAdd">＋ 새 부서 추가</button>
        </div>
        <p class="hint-sm" style="margin-top:8px;color:#8a93a0">새 부서는 빈 상태(팀원·예산·과제 없음)로 시작합니다. 빅데이터팀 자료는 그대로 보존됩니다.</p>
        <div style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px">
          <div class="hint-sm" style="margin-bottom:8px;font-weight:700;color:#5b6472">💾 전체 데이터 백업 / 복원</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ghost-btn" id="wsBackup" style="padding:7px 14px">전체 백업(JSON 저장)</button>
            <button class="ghost-btn" id="wsRestore" style="padding:7px 14px">백업 파일 복원</button>
            <input type="file" id="wsRestoreFile" accept="application/json,.json" style="display:none">
          </div>
          <p class="hint-sm" style="margin-top:6px;color:#8a93a0">모든 부서의 업무·예산·핵심과제·지시사항·타임라인·마인드맵 등 저장 데이터를 한 파일로 백업·복원합니다. (파일관리 첨부파일은 제외)</p>
        </div>
      </div>
    </div>
  </div>`;
}
function bindHeader(){
  const _sy=$("syncBtn"); if(_sy) _sy.onclick=showSyncModal;
  // ── ② ICS 내보내기/가져오기 ──
  const _mkEvents=()=>{ const mp=state.month; const evs=[];
    (state.data.schedules||[]).forEach(x=>{ if(String(x.date||"").slice(0,7)===mp) evs.push({id:x.id, title:x.title, date:x.date, time:x.time||"", note:x.note||""}); });
    (state.data.dailies||[]).forEach(x=>{ if(String(x.date||"").slice(0,7)===mp) evs.push({id:x.id, title:"[동향] "+(x.biz||x.title||""), date:x.date, time:"", note:(x.when?("일시: "+x.when+"\n"):"")+(x.content||"")}); });
    return evs; };
  const icsEx=$("icsExport"); if(icsEx) icsEx.onclick=()=>{ const evs=_mkEvents();
    if(!evs.length){ alert("이 달에 내보낼 일정·일일동향이 없습니다."); return; }
    const blob=new Blob([icsBuild(evs)],{type:"text/calendar;charset=utf-8"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`화성업무_${state.month}.ics`; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),800);
    alert(`.ics 파일이 저장되었습니다. (${evs.length}건)\n구글 캘린더 > 설정 > 가져오기에서 이 파일을 업로드하세요.`); };
  const icsBtn=$("icsImport"), icsIn=$("icsFile");
  if(icsBtn&&icsIn){ icsBtn.onclick=()=>icsIn.click();
    icsIn.onchange=()=>{ const f=icsIn.files[0]; icsIn.value=""; if(!f) return;
      const rd=new FileReader(); rd.onload=()=>{ const evs=icsParse(rd.result); if(!evs.length){ alert("가져올 일정을 찾지 못했습니다."); return; }
        if(!state.data.schedules) state.data.schedules=[];
        let ok=0; evs.forEach(ev=>{ if(ev.uid && state.data.schedules.some(x=>x.gsUid===ev.uid)) return;
          state.data.schedules.push({id:uid(), gsUid:ev.uid||"", seriesId:"", date:ev.date, time:ev.time, title:ev.title||"(제목 없음)", type:"회의", note:ev.note||"", private:false, owners:[state.me]}); ok++; });
        persist(); rerender(); alert(`구글 캘린더 일정 ${ok}건을 달력에 추가했습니다.`); };
      rd.readAsText(f,"utf-8"); }; }
  // ── ③ Apps Script 자동 연동 ──
  const gsB=$("gsyncBtn"); if(gsB) gsB.onclick=()=>openModal({kind:"gsync"});
  const gsB2=$("gsyncBtnHdr"); if(gsB2) gsB2.onclick=()=>openModal({kind:"gsync"});
  // ── ☁ 보낼 캘린더 칩 (달력 화면에서 바로 선택) ──
  document.querySelectorAll("[data-gascal]").forEach(ch=>ch.onclick=()=>{ const v=ch.dataset.gascal||"";
    gasCalSet(v); gasNotify(v?("📅 "+v+" — 이 캘린더의 일정만 표시되고, 새 일정도 여기로 전송됩니다"):"📅 전체 — 모든 일정 표시 (새 일정은 내 기본 캘린더로 전송)",true); rerender(); });
  const gcr=$("gasCalRefresh"); if(gcr) gcr.onclick=async()=>{ const u=gasUrlGet();
    if(!u){ gasNotify("먼저 ☁ 구글연동에서 URL을 저장하세요",false); return; }
    try{ const r=await fetch(u+"?action=cals"); const j=await r.json(); const names=(j&&j.calendars)||[];
      if(!names.length){ gasNotify("캘린더 목록이 비어 있음 — 연동 상태 확인",false); return; }
      gasCalListSet(names); gasNotify(`✓ 캘린더 ${names.length}개 불러옴`,true); rerender();
    }catch(e){ gasNotify("목록 불러오기 실패 — 연동 상태(🔍 테스트) 확인",false); } };
  const exB=$("exitBtnHdr"); if(exB) exB.onclick=showExitModal;
  const mlB=$("mailBtnHdr"); if(mlB) mlB.onclick=showMailModal;
  let _navDrag=null;
  document.querySelectorAll(".nav-btn").forEach(b=>{
    b.addEventListener("pointerdown",e=>{ b._sx=e.clientX; b._sy=e.clientY; b._moved=false; });
    b.addEventListener("pointermove",e=>{ if(b._sx!=null&&(Math.abs(e.clientX-b._sx)>6||Math.abs(e.clientY-b._sy)>6)) b._moved=true; });
    b.addEventListener("click",()=>{ if(b._moved){ b._moved=false; return; } if(state.tab==="note"&&b.dataset.tab!=="note"&&!diaryCanLeaveDraft())return; state.tab=b.dataset.tab; rerender(); });
    b.addEventListener("dragstart",e=>{ _navDrag=b.dataset.tab; b.classList.add("nav-dragging"); try{e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",b.dataset.tab);}catch(_){}}); 
    b.addEventListener("dragend",()=>{ b.classList.remove("nav-dragging"); document.querySelectorAll(".nav-btn").forEach(x=>x.classList.remove("nav-drop")); });
    b.addEventListener("dragover",e=>{ e.preventDefault(); if(_navDrag&&_navDrag!==b.dataset.tab) b.classList.add("nav-drop"); });
    b.addEventListener("dragleave",()=>b.classList.remove("nav-drop"));
    b.addEventListener("drop",e=>{ e.preventDefault(); b.classList.remove("nav-drop");
      const target=b.dataset.tab; if(!_navDrag||_navDrag===target){ _navDrag=null; return; }
      const keys=navTabs().map(t=>t[0]);
      keys.splice(keys.indexOf(_navDrag),1);
      keys.splice(keys.indexOf(target),0,_navDrag);
      saveNavOrder(keys); _navDrag=null; rerender();
    });
  });
  $("shareBtn").onclick=openShare;
  $("saveBtn").onclick=()=>{ if(state.tab==="work"&&document.getElementById("tdsInstructionForm")){document.getElementById("tdsInstructionForm").requestSubmit();return;} if(state.tab==="note"){diarySaveCurrent();return;} if(state.tab==="work"&&document.getElementById("tmbTaskForm")){document.getElementById("tmbTaskForm").requestSubmit();return;} if(state.tab==="notepad"&&np2HasUnsavedDraft()){ $("np2Save").click(); return; } persist(); saveTeam(); const b=$("saveBtn"); const o=b.textContent; b.textContent="✓ 저장됨"; setTimeout(()=>{b.textContent=o;},1500); };
  $("dlBtn").onclick=()=>{
    const payload={ month:state.month, data:state.data, team:TEAM, exportedAt:new Date().toISOString() };
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
    a.download=`${wsLabel(wsCurrent())}_월간보고_${state.month}.json`; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  // ── ☁ 데이터·공유 통합 메뉴 열기/닫기 ──
  const dmB=$("dataMenuBtn"), dm=$("dataMenu");
  if(dmB&&dm){
    dmB.onclick=(e)=>{ e.stopPropagation(); dm.style.display=(dm.style.display==="block")?"none":"block"; };
    dm.addEventListener("click",()=>{ dm.style.display="none"; }); // 항목 클릭 시 메뉴 닫기
    if(!window.__dataMenuDocBound){ window.__dataMenuDocBound=true;
      document.addEventListener("click",(e)=>{ const m=document.getElementById("dataMenu"), b=document.getElementById("dataMenuBtn");
        if(m&&m.style.display==="block"&&!(b&&b.contains(e.target))&&!m.contains(e.target)) m.style.display="none"; });
    }
  }
  // 부서 전환 버튼
  const wb=$("wsBtn"); if(wb) wb.onclick=()=>{ state.wsModal=true; rerender(); };
  const te=$("titleEdit"); if(te) te.onclick=editAppTitle;
  const vb=$("verBadge"); if(vb) vb.onclick=showChangelog;
  const ib=$("introBtn"); if(ib) ib.onclick=showIntro;
  try{ if(!localStorage.getItem("byeol:introSeen")){ localStorage.setItem("byeol:introSeen","1"); setTimeout(showIntro,400); } }catch(_){}
}
function showIntro(){
  const I=APP_INTRO, ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(15,25,40,.5);display:flex;align-items:center;justify-content:center;padding:20px";
  const h=(t)=>`<h4 style="margin:16px 0 6px;font-size:13.5px;color:#1c5d99;border-left:3px solid #1c5d99;padding-left:8px">${t}</h4>`;
  const box=document.createElement("div");
  box.style.cssText="background:#fff;border-radius:14px;max-width:680px;width:100%;max-height:85vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.25);padding:18px 22px;font-size:13px;color:#2a3542;line-height:1.7";
  box.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px">
      <h3 style="margin:0;font-size:17px;color:#15212e">⭐ ${esc(I.title)} <span style="font-size:11.5px;color:#8a93a0;font-weight:600">v${esc(APP_VERSION)}</span></h3>
      <button id="inClose" style="border:none;background:#f1f4f8;border-radius:8px;width:30px;height:30px;cursor:pointer;font-size:16px;flex:none">✕</button></div>
    <p style="margin:0 0 4px;color:#5b6472;font-size:12.5px">${esc(I.tagline)}</p>
    ${h("1. 왜 만들었나")}<ul style="margin:0;padding-left:18px">${I.why.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    ${h("2. 어떻게 동작하나")}<table style="border-collapse:collapse;width:100%;font-size:12.5px">${I.how.map(([k,v])=>`<tr><td style="padding:4px 8px 4px 0;white-space:nowrap;font-weight:700;color:#2c6289;vertical-align:top;border-bottom:1px solid #eef2f6">${esc(k)}</td><td style="padding:4px 0;border-bottom:1px solid #eef2f6">${esc(v)}</td></tr>`).join("")}</table>
    ${h("3. 화면(탭) 안내")}<table style="border-collapse:collapse;width:100%;font-size:12.5px">${I.tabs.map(([k,v])=>`<tr><td style="padding:3px 8px 3px 0;white-space:nowrap;font-weight:700;vertical-align:top;border-bottom:1px solid #eef2f6">${esc(k)}</td><td style="padding:3px 0;border-bottom:1px solid #eef2f6">${esc(v)}</td></tr>`).join("")}</table>
    ${h("4. 처음 사용 순서")}<ol style="margin:0;padding-left:20px">${I.start.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
    <p style="margin:12px 0 0;padding:8px 10px;background:#f6fafd;border:1px solid #c7d9ed;border-radius:8px;font-size:12px;color:#4a5d70">${esc(I.note)}</p>
    <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:12px"><button id="inLog" class="ghost-btn" style="font-size:12px">📋 변경 이력</button><button id="inOk" class="cta" style="font-size:12.5px;padding:6px 16px">시작하기</button></div>`;
  ov.appendChild(box); document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.addEventListener("click",e=>{ if(e.target===ov) close(); });
  box.querySelector("#inClose").onclick=close; box.querySelector("#inOk").onclick=close;
  box.querySelector("#inLog").onclick=()=>{ close(); showChangelog(); };
}
function showChangelog(){
  const ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(15,25,40,.5);display:flex;align-items:center;justify-content:center;padding:20px";
  const rows=(APP_CHANGELOG||[]).map((e,i)=>`
    <div style="padding:12px 4px;border-top:${i?'1px solid #eceff1':'none'}">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <span style="background:${i===0?'#1c5d99':'#8a93a0'};color:#fff;border-radius:8px;padding:2px 10px;font-weight:800;font-size:12.5px">v${esc(e.v)}</span>
        <span style="color:#5b6472;font-size:12px">${esc(e.d)}</span>${i===0?'<span style="color:#2b8a3e;font-size:11px;font-weight:700">최신</span>':''}
      </div>
      <ul style="margin:0;padding-left:18px;color:#2a3542;font-size:13px;line-height:1.7">${(e.c||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    </div>`).join("");
  const box=document.createElement("div");
  box.style.cssText="background:#fff;border-radius:14px;max-width:520px;width:100%;max-height:80vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.25);padding:18px 20px";
  box.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
      <h3 style="margin:0;font-size:16px;color:#15212e">📋 변경 이력 <span style="font-size:12px;color:#8a93a0;font-weight:600">현재 v${esc(APP_VERSION)} · ${esc(APP_BUILD)}</span></h3>
      <button id="clClose" style="border:none;background:#f1f4f8;border-radius:8px;width:30px;height:30px;cursor:pointer;font-size:16px">✕</button>
    </div>${rows}`;
  ov.appendChild(box); document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.addEventListener("click",e=>{ if(e.target===ov) close(); });
  box.querySelector("#clClose").onclick=close;
}
function bindWsModal(){
  if(!state.wsModal) return;
  const close=()=>{ state.wsModal=false; rerender(); };
  const x=$("wsClose"); if(x) x.onclick=close;
  const ov=$("wsOverlay"); if(ov) ov.onclick=(e)=>{ if(e.target===ov) close(); };
  // 전체 백업/복원
  const bk=$("wsBackup"); if(bk) bk.onclick=wsBackupRun;
  const rs=$("wsRestore"), rf=$("wsRestoreFile");
  if(rs&&rf){ rs.onclick=()=>rf.click();
    rf.onchange=()=>{ const f=rf.files&&rf.files[0]; if(!f) return; wsRestoreFromFile(f); rf.value=""; };
  }
  // 부서 선택(전환)
  document.querySelectorAll("[data-wssel]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.wssel;
    if(id===wsCurrent()){ close(); return; }
    if(!np2CanLeaveDraft()) return; if(state.tab==="note"&&!diaryCanLeaveDraft())return;
    persist(); // 현재 부서 저장
    wsSetCurrent(id);
    TEAM = loadTeam();              // 부서 팀 재로드
    state.budgetData=null; state.majorPlan=null; // 캐시 초기화
    state.budgetYear=null; state.majorYear=null;
    state.month=monthKey();
    state.wsModal=false;
    render(); // 전체 재로드
  });
  // 부서 삭제
  document.querySelectorAll("[data-wsdel]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.wsdel;
    const label=wsLabel(id);
    if(!confirm(`"${label}" 부서의 모든 데이터를 삭제할까요?\n(이 작업은 되돌릴 수 없습니다)`)) return;
    // 해당 부서 키 전부 제거
    const toRemove=[];
    for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith(id+":")) toRemove.push(k); }
    toRemove.forEach(k=>localStorage.removeItem(k));
    let list=wsList().filter(w=>w.id!==id); wsSaveList(list);
    if(wsCurrent()===id){ wsSetCurrent("bigdata"); TEAM=loadTeam(); state.budgetData=null; state.majorPlan=null; state.month=monthKey(); loadMonth(state.month); }
    rerender();
  });
  // 새 부서 추가
  const add=$("wsAdd"); if(add) add.onclick=()=>{
    const name=($("wsNewName")||{}).value?.trim();
    if(!name){ alert("부서명을 입력하세요."); return; }
    if(!np2CanLeaveDraft()) return; if(state.tab==="note"&&!diaryCanLeaveDraft())return;
    // id 생성: 기존과 안 겹치게
    let base="ws"+Date.now().toString(36);
    const list=wsList();
    if(list.some(w=>w.label===name)){ alert("같은 이름의 부서가 이미 있습니다."); return; }
    list.push({id:base, label:name}); wsSaveList(list);
    // 즉시 전환 (빈 상태로 시작)
    persist();
    wsSetCurrent(base);
    TEAM = loadTeam();
    state.budgetData=null; state.majorPlan=null; state.budgetYear=null; state.majorYear=null;
    state.month=monthKey();
    state.wsModal=false;
    render();
  };
}
function openShare(){
  const payload={ month:state.month, data:state.data, exportedAt:new Date().toISOString() };
  const json=JSON.stringify(payload);
  state.modal={kind:"share", json};
  rerender();
}
function shareModalHTML(json){
  const sizeKb=(new Blob([json]).size/1024).toFixed(1);
  return `<div class="modal-overlay" id="modalOverlay"><div class="modal-box">
    <h3 class="modal-h">📲 휴대폰·동료와 공유</h3>
    <p class="lead" style="margin-bottom:12px">현재 보고월(${state.month})의 모든 데이터를 파일로 내보내거나, 다른 기기에서 받은 파일을 가져옵니다. 휴대폰에서는 파일을 카카오톡·메일로 전송해 열 수 있습니다.</p>
    <div class="share-grid">
      <button class="cta" id="shDownload">⬇ 파일 내보내기 (.json · ${sizeKb}KB)</button>
      <label class="cta dark" style="text-align:center;cursor:pointer">⬆ 파일 가져오기<input type="file" id="shFile" accept=".json,application/json" style="display:none"></label>
      <button class="ghost-btn" id="shCopy">📋 데이터 텍스트 복사</button>
      <button class="ghost-btn" id="shNative">🔗 휴대폰 공유시트 열기</button>
    </div>
    <p class="share-note">※ 같은 PC·브라우저에서는 자동 저장됩니다. 기기 간 이동·백업 시에만 사용하세요.</p>
    <div class="modal-foot"><button class="ghost-btn" id="mCancel">닫기</button></div>
  </div></div>`;
}
function bindShare(json){
  const ov=$("modalOverlay"); if(!ov) return;
  ov.onclick=(e)=>{ if(e.target===ov) closeModal(); };
  $("mCancel").onclick=closeModal;
  const fname=`빅데이터팀_월간보고_${state.month}.json`;
  $("shDownload").onclick=()=>{
    const blob=new Blob([json],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=fname; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $("shCopy").onclick=async()=>{ try{ await navigator.clipboard.writeText(json); alert("데이터가 복사되었습니다."); }catch{ alert("복사 실패"); } };
  $("shNative").onclick=async()=>{
    if(navigator.share){
      try{
        const file=new File([json],fname,{type:"application/json"});
        if(navigator.canShare&&navigator.canShare({files:[file]})) await navigator.share({files:[file],title:"빅데이터팀 월간보고"});
        else await navigator.share({title:"빅데이터팀 월간보고",text:json});
      }catch(e){}
    } else alert("이 브라우저는 공유시트를 지원하지 않습니다. ‘파일 내보내기’를 사용하세요.");
  };
  $("shFile").onchange=(e)=>{
    const f=e.target.files[0]; if(!f) return;
    const rd=new FileReader();
    rd.onload=()=>{
      try{
        const p=JSON.parse(rd.result);
        if(!p.data||!p.month) throw 0;
        if(!confirm(`${p.month} 데이터를 가져옵니다. 현재 ${p.month} 데이터를 덮어쓸 수 있습니다. 계속할까요?`)) return;
        store.set("bigdata:report:"+p.month, p.data);
        let idx=store.get("bigdata:months",[]); if(!idx.includes(p.month)){ idx=[...idx,p.month].sort().reverse(); store.set("bigdata:months",idx); }
        state.month=p.month; state.modal=null; render();
        alert("가져오기 완료!");
      }catch{ alert("올바른 백업 파일이 아닙니다."); }
    };
    rd.readAsText(f);
  };
}
function viewHTML(){
  if(!navTabs().some(t=>t[0]===state.tab)) state.tab="dashboard";
  switch(state.tab){
    case "dashboard": return dashboardHTML();
    case "daily": return dailyListHTML();
    case "weekly": return weeklyHistoryHTML();
    case "major": return majorPlanHTML();
    case "core": return coreHTML();
    case "directives": return directivesHTML();
    case "report": return reportHTML();
    case "community": return communityHTML();
    case "work": return teamSimpleDashboardHTML();
    case "team": return teamHTML();
    case "gcal": return gcalHTML();
    case "doc": return docImportHTML();
    case "budget": return bizHTML();
    case "files": return filesHTML();
    case "dept": return deptHTML();
    case "notepad": return notepadHTML();
    case "handover": return workRecordBoardHTML();
    case "takeover": return hoHTML();
    case "galaxy": return galaxyHTML();
    case "note": return diaryHTML();
    case "notion": return notionHTML();
    case "timetree": return timetreeHTML();
    case "tline": return timelineHTML();
    case "mindmap": return mindmapHTML();
  }
}
function bindView(){
  document.body.classList.toggle("tmb-notion-mode",false);
  switch(state.tab){
    case "dashboard": bindDashboard(); break;
    case "daily": bindDailyList(); break;
    case "weekly": bindWeeklyHistory(); break;
    case "major": bindMajorPlan(); break;
    case "core": bindCore(); break;
    case "directives": bindDirectives(); break;
    case "report": bindReport(); break;
    case "community": bindCommunity(); break;
    case "work": bindTeamSimpleDashboard(); break;
    case "team": bindTeam(); break;
    case "gcal": bindGcal(); break;
    case "doc": bindDocImport(); break;
    case "budget": bindBiz(); break;
    case "files": bindFiles(); break;
    case "dept": bindDept(); break;
    case "notepad": bindNotepadTab(); break;
    case "handover": bindWorkRecordBoard(); break;
    case "takeover": bindHandoverTab(); break;
    case "galaxy": bindGalaxy(); break;
    case "note": bindDiary(); break;
    case "notion": bindNotion(); break;
    case "timetree": bindTimetree(); break;
    case "tline": bindTimeline(); break;
    case "mindmap": bindMindmap(); break;
  }
}
function sectionTitle(k,t,inline){ return ""; }
function loadNotes(){ const v=loadGlobal("bigdata:notepad",[]); return Array.isArray(v)?v:[]; }
function saveNotes(arr){ saveGlobal("bigdata:notepad",arr); }
function npCatsLoad(){ const v=loadGlobal("bigdata:npCats",null); return Array.isArray(v)?v:[]; }
function npCatsSave(a){ saveGlobal("bigdata:npCats",a); }
function npNew(){ return {id:"n_"+uid(), title:"", body:"", done:false, pinned:false, w:1, h:1, category:"", tags:[], schedule:"", todos:[], created:Date.now(), updated:Date.now()}; }
function npAIModalHTML(n,d){ if(!n) return ""; const tags=(d.tags||[]).map(t=>`#${esc(t)}`).join(" "); const todos=(d.todos||[]).map(t=>`• ${esc(t)}`).join("<br>"); return `<div class="np-modal-bg" data-npaiclose="${n.id}"><div class="np-modal"><div class="np-ai-h">✨ AI 추천 <span>확인 후 적용</span></div><div class="np-ai-grid">${d.title?`<div><b>제목</b>${esc(d.title)}</div>`:""}${d.category?`<div><b>분류</b>${esc(d.category)}</div>`:""}${tags?`<div><b>태그</b>${tags}</div>`:""}${d.schedule?`<div><b>일정</b>${esc(d.schedule)}</div>`:""}${todos?`<div><b>할 일</b>${todos}</div>`:""}</div><div class="np-ai-bar"><button class="np-btn ok" data-npaiapply="${n.id}">적용</button><button class="np-btn" data-npaiclose="${n.id}">닫기</button></div></div></div>`; }
function np2PinNote(id,beforeId){
  const notes=loadNotes(), note=notes.find(n=>n.id===id); if(!note||id===beforeId) return;
  const pinned=notes.filter(n=>n.pinned&&n.id!==id).sort((a,b)=>(a.np2PinOrder||0)-(b.np2PinOrder||0));
  note.pinned=true;
  const at=beforeId?pinned.findIndex(n=>n.id===beforeId):-1;
  pinned.splice(at<0?pinned.length:at,0,note);
  pinned.forEach((n,i)=>{ n.np2PinOrder=i; }); saveNotes(notes);
}
function np2SearchMode(){ return NP2_SEARCH_MODES.find(m=>m.value===state.np2SearchMode)||NP2_SEARCH_MODES[0]; }
function np2MatchesQuery(note,query,mode){
  const normalize=value=>String(value==null?"":value).normalize("NFC").toLowerCase();
  const q=normalize(query).trim();
  if(!q) return true;
  const title=normalize(note.title), body=normalize(note.body);
  return mode==="title"?title.includes(q):mode==="body"?body.includes(q):(title+" "+body).includes(q);
}
function notepadHTML(){
  const notes=loadNotes();
  const searchMode=np2SearchMode();
  const monthOf=n=>{ const t=n.created||n.updated||0; if(!t) return "기타"; const d=new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; };
  const counts={}; notes.forEach(n=>{ const mk=monthOf(n); counts[mk]=(counts[mk]||0)+1; });
  const now=new Date(); const curMk=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
  const sel=(state.np2Month==="기타"||(state.np2Month&&/^\d{4}-\d{2}$/.test(state.np2Month)))?state.np2Month:curMk;
  let months=Object.keys(counts).filter(x=>x!=="기타");
  if(sel!=="기타"&&!months.includes(sel)) months.push(sel);
  months.sort((a,b)=>a<b?1:-1);
  const arr=notes;
  const selLab=sel==="기타"?"날짜 미상":`${sel.split("-")[0]}. ${Number(sel.split("-")[1])}월`;
  const editing=state.np2EditId?notes.find(n=>n.id===state.np2EditId):null;
  const size=state.np2Size||15, tcol=state.np2Color||"#15212e";
  const chip=(n)=>{ const t=n.created||n.updated||0; const d=t?new Date(t):null; const dl=d?`${d.getMonth()+1}/${d.getDate()}`:""; const label=((n.title||"").trim())||((n.body||"").split("\n")[0]||"(내용 없음)"); const on=state.np2EditId===n.id; const st=((n.title||"")+" "+(n.body||"")).toLowerCase();
    return `<div class="rp-chip" data-np2blk="${esc(n.id)}" data-np2s="${esc(st)}" style="cursor:default;${on?"background:#dcecfb;border-color:#9ec9ec;":""}">
      <span data-np2drag="${esc(n.id)}" draggable="true" title="드래그해 이동" style="cursor:grab;color:#b7c3d0;flex:0 0 auto">⠿</span>
      <span data-np2open="${esc(n.id)}" title="클릭해 위 큰 메모장에서 보기·수정" style="display:flex;align-items:center;gap:5px;flex:1;min-width:0;cursor:pointer">
        <span class="rp-chip-ico">📝</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${esc(n.tcolor||"#1c5d99")}">${esc(label.slice(0,40))}</b>${on?`<span style="color:#1c5d99;font-size:10px;flex:0 0 auto">✎</span>`:""}
        <span class="rp-chip-d" style="margin-left:auto">${dl}</span>
      </span>
      <button type="button" class="np2-pin-add" data-np2pinadd="${esc(n.id)}" title="${n.pinned?"주요 메모에서 빼기":"주요 메모에 모으기"}" aria-pressed="${!!n.pinned}">${n.pinned?"★":"☆"}</button>
      <b data-np2towork="${esc(n.id)}" title="${n.mywork?"나의업무에서 빼기":"나의업무에 담기"}" style="cursor:pointer;flex:0 0 auto;${n.mywork?"":"opacity:.4"}">🗂</b>
      <b data-np2del="${esc(n.id)}" title="삭제" style="cursor:pointer;color:#c0392b;flex:0 0 auto">×</b>
    </div>`; };
  const _catOf=n=>((n.category||"").trim())||"미분류";
  const _userCats=npCatsLoad();
  const _usedCats=[...new Set(notes.map(n=>(n.category||"").trim()).filter(Boolean))];
  const _allCats=[...new Set([..._userCats,..._usedCats])];
  const _catGroups=Object.create(null); _catGroups["미분류"]=[]; _allCats.forEach(c=>{ _catGroups[c]=[]; });
  notes.forEach(n=>{ const g=_catOf(n); (_catGroups[g]=_catGroups[g]||[]).push(n); });
  const _catOrder=[..._allCats.filter(c=>c!=="미분류"),"미분류"];
  const _catTitleChip=(n)=>{ const label=((n.title||"").trim())||((n.body||"").split("\n")[0]||"(내용 없음)"); const on=state.np2EditId===n.id;
    return `<div class="rp-chip" data-np2blk="${esc(n.id)}" style="cursor:default;${on?"background:#dcecfb;border-color:#9ec9ec;":""}">
      <span data-np2drag="${esc(n.id)}" draggable="true" title="드래그해 이동" style="cursor:grab;color:#b7c3d0;flex:0 0 auto">⠿</span>
      <span data-np2open="${esc(n.id)}" title="클릭해 위 큰 메모장에서 수정" style="display:flex;align-items:center;gap:5px;flex:1;min-width:0;cursor:pointer"><span class="rp-chip-ico">📝</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${esc(n.tcolor||"#1c5d99")}">${esc(label.slice(0,40))}</b></span>
      <button type="button" class="np2-pin-add" data-np2pinadd="${esc(n.id)}" title="${n.pinned?"주요 메모에서 빼기":"주요 메모에 모으기"}" aria-pressed="${!!n.pinned}">${n.pinned?"★":"☆"}</button>
      <b data-np2towork="${esc(n.id)}" title="${n.mywork?"나의업무에서 빼기":"나의업무에 담기"}" style="cursor:pointer;flex:0 0 auto;${n.mywork?"":"opacity:.4"}">🗂</b>
      <b data-np2uncat="${esc(n.id)}" title="미분류로 되돌리기" style="cursor:pointer;color:#c0392b;flex:0 0 auto">×</b>
    </div>`; };
  const _catBoxes=_catOrder.filter(c=>c!=="미분류");
  const catSec=`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:start">${_catBoxes.map(cat=>{ const arrC=_catGroups[cat]||[];
    return `<div class="rp-box" data-np2catdrop="${esc(cat)}" style="margin:0;min-height:80px">
      <div class="rp-box-h" style="display:flex;align-items:center;gap:6px">
        <b style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">🏷 ${esc(cat)} <span style="color:#8a93a0;font-weight:400">${arrC.length}</span></b>
        <b data-np2catren="${esc(cat)}" title="이름변경" style="cursor:pointer;color:#1c5d99;font-size:12px">✎</b><b data-np2catdel="${esc(cat)}" title="삭제" style="cursor:pointer;color:#c0392b;font-size:13px">×</b>
      </div>
      ${arrC.length?`<div class="rp-chips" style="flex-direction:column">${arrC.map(_catTitleChip).join("")}</div>`:`<div class="rp-empty" style="padding:12px 8px;font-size:11.5px">여기로 메모를 끌어다 놓기</div>`}
    </div>`; }).join("")||'<div class="rp-empty" style="grid-column:1/-1">아래 「＋ 관리 추가」로 주제 상자를 만드세요.</div>'}</div>`;

  const groupedMonths=[...new Set(notes.map(monthOf))].sort((a,b)=>a==="기타"?1:b==="기타"?-1:b.localeCompare(a));
  const scrollList=groupedMonths.map(m=>{ const group=arr.filter(n=>monthOf(n)===m); return `<section class="np2-month-section" data-np2monthgroup="${esc(m)}"><div class="np2-month-heading">${m==="기타"?"날짜 미상":`${m.slice(0,4)}년 ${Number(m.slice(5))}월`} <span data-np2groupcount>${group.length}</span></div><div class="rp-chips np2-scroll-chips">${group.map(chip).join("")}</div></section>`; }).join("");
  const pinned=notes.filter(n=>n.pinned).sort((a,b)=>(a.np2PinOrder||0)-(b.np2PinOrder||0));
  const pinPanel=`<aside class="card np2-pin-panel" id="np2PinPanel" aria-label="주요 메모 모음">
    <div class="np2-pin-heading"><b>주요 메모 <span>${pinned.length}</span></b><span class="hint-sm">항상 가까이</span></div>
    <p class="np2-pin-guide">⠿를 끌어 모으고, 원하는 순서로 정리하세요.</p>
    <div class="np2-pin-scroll" id="np2PinScroll" tabindex="0" aria-label="주요 메모 스크롤 목록">
      ${pinned.map(n=>{ const title=(n.title||"").trim()||(n.body||"").split("\n")[0]||"(내용 없음)"; const d=new Date(n.created||n.updated||0); const date=(n.created||n.updated)?`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`:"날짜 미상";
        return `<article class="np2-pin-item" data-np2pinned="${esc(n.id)}"><div class="np2-pin-item-head"><span data-np2drag="${esc(n.id)}" draggable="true" title="끌어서 순서 변경" class="np2-pin-grip">⠿</span><button type="button" class="np2-pin-title" data-np2open="${esc(n.id)}">${esc(title)}</button><button type="button" class="np2-pin-remove" data-np2pinremove="${esc(n.id)}" title="주요 메모에서만 빼기" aria-label="${esc(title)} 주요 메모에서 빼기">×</button></div><button type="button" class="np2-pin-body" data-np2open="${esc(n.id)}">${esc((n.body||"").slice(0,160)||"내용 없음")}</button><div class="np2-pin-meta">${esc(date)} · ${esc(n.category||"미분류")}</div></article>`;
      }).join("")||'<div class="np2-pin-empty">여기에 주요 메모를 끌어다 놓으세요.<br>메모의 ☆ 버튼으로도 추가할 수 있습니다.</div>'}
    </div><div class="hint-sm np2-pin-bottom">× 모음에서 해제 · 원본 유지</div>
  </aside>`;
  return `<div class="view np-view">
    ${sectionTitle("NOTEPAD","📝 메모장")}
    <div class="np2-edit-split">
    <div class="card np2-editor" id="np2Card">
      <div class="np2-editor-head">
        <div class="np2-editor-caption"><b>메모장</b><span class="np2-editor-state">${editing?"수정 중":"새 메모"}</span></div>
        <details class="np2-format" id="np2Format">
          <summary title="글자 크기와 색상 설정" aria-label="글자 크기와 색상 서식"><span class="np2-format-aa">Aa</span><span>서식</span><span class="np2-format-caret">⌄</span></summary>
          <div class="np2-format-pop">
            <span class="np2-format-label">글자 크기</span>
            <div class="seg-wrap np2-size-options">${WM_SIZES.map(o=>`<button type="button" class="seg ${size===o.v?"active":""}" data-np2size="${o.v}" aria-pressed="${size===o.v}">${o.l}</button>`).join("")}</div>
            <span class="np2-format-label">글씨 색상</span>
            <div class="np2-color-options">${EVT_PALETTE.map(c=>`<button type="button" data-np2color="${c}" title="글씨색 ${c}" aria-label="글씨색 ${c}" aria-pressed="${tcol.toLowerCase()===c}" style="background:${c};${tcol.toLowerCase()===c?"outline:2px solid #284d6c;outline-offset:2px":""}"></button>`).join("")}</div>
          </div>
        </details>
      </div>
      <input id="np2Title" class="inp np2-editor-title" placeholder="제목을 입력하세요" aria-label="메모 제목" value="${esc(state.np2Title||"")}" onkeydown="event.stopPropagation()">
      <textarea id="np2Body" class="txt np2-editor-body" placeholder="기억할 내용이나 업무 메모를 적어보세요." aria-label="메모 내용" onkeydown="event.stopPropagation()" style="font-size:${size}px;color:${esc(tcol)}">${esc(state.np2Body||"")}</textarea>
      <div class="np2-editor-actions">
        <button type="button" class="np2-text-action" id="np2New" title="새 메모 작성">＋ 새 메모</button>
        ${editing?'<button type="button" class="np2-text-action" id="np2Cancel" title="수정 취소">취소</button>':""}
        <span class="np2-save-shortcut">Ctrl+S</span>
        <button type="button" class="np2-action np2-action-secondary" id="np2SaveWork" title="메모를 저장하고 나의업무 메모함에도 담기">업무 저장</button>
        <button type="button" class="np2-action np2-action-primary" id="np2Save" title="${editing?"수정한 메모 저장":"메모 저장"} (Ctrl+S)">저장</button>
      </div>
    </div>
    ${pinPanel}
    </div>
    <div class="card np2-searchbar" role="search" aria-label="메모 검색">
      <div class="np2-search-head">
        <label for="np2Q" class="np2-search-label"><span class="np2-search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg></span>메모 검색</label>
        <span class="np2-search-status" id="np2SearchStatus" role="status" aria-live="polite" aria-atomic="true">전체 ${notes.length}건</span>
      </div>
      <div class="np2-search-modes" role="group" aria-label="검색 범위">
        ${NP2_SEARCH_MODES.map(m=>`<button type="button" class="np2-search-mode" data-np2searchmode="${m.value}" aria-pressed="${searchMode.value===m.value}" aria-controls="np2HistoryScroll">${m.label}</button>`).join("")}
      </div>
      <div class="np2-search-entry">
        <input id="np2Q" class="inp" type="search" placeholder="${esc(searchMode.placeholder)}" aria-label="${esc(searchMode.label)}어" aria-describedby="np2SearchHelp" value="${esc(state.np2Q||"")}" onkeydown="event.stopPropagation()" autocomplete="off">
        <button type="button" class="ghost-btn" id="np2QClear" aria-label="검색어 지우기">지우기</button>
      </div>
      <p class="np2-search-help" id="np2SearchHelp">전체 기간 · 모든 분류의 저장된 메모에서 검색합니다.</p>
    </div>
    <div class="rp-box np2-history-panel" data-np2catdrop="">
      <div class="rp-box-h"><b>📁 메모목록 <span class="hint-sm" style="font-weight:400">전체 기간 · 모든 분류</span></b><span id="np2MatchCount">${arr.length}</span></div>
      <div class="np2-history-scroll" id="np2HistoryScroll" tabindex="0" aria-label="전체 기간 메모 스크롤 목록">
        ${scrollList}
        <div class="rp-empty" id="np2NoResults"${arr.length?' hidden':''}>표시할 메모가 없습니다.</div>
      </div>
    </div>

    <div style="display:flex;align-items:center;gap:8px;margin:14px 0 8px">
      <b style="font-size:14px;color:#15212e">🏷 관리(주제) 상자</b>
      <button class="cta" id="np2CatAdd" style="font-size:12px;padding:5px 12px">＋ 관리 추가</button>
      <span class="hint-sm" style="color:#8a93a0">메모를 상자로 끌어다 놓으면 분류됩니다(전체 목록에도 표시)</span>
    </div>
    ${catSec}

    ${sel!=="기타"?`<div class="rp-box" style="margin-top:12px">
      <div class="rp-box-h"><b>📌 주간 완료 업무 </b><span>${(rpMonth(sel).scheds||[]).length}</span></div>
      ${rpWeeksHTML(sel)}
    </div>`:""}
    <div class="card np2-backup-bar" style="margin:0 0 12px;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <b style="font-size:13px;color:#15212e">📅 전체 기간</b>
      <span class="hint-sm" style="flex:1">메모 목록에 마우스를 올리고 휠을 위아래로 움직여 이전 기록을 확인하세요.</span>
      <button class="ghost-btn" id="np2Backup" style="font-size:11.5px;padding:5px 12px;color:#1c5d99">⬇ 백업</button>
      <button class="ghost-btn" id="np2Restore" style="font-size:11.5px;padding:5px 12px;color:#2b8a3e">⬆ 복원</button>
      <input type="file" id="np2RestoreInp" accept=".json" style="display:none">
    </div>

  </div>`;
}
function bindNotepadTab(){
  const format=$("np2Format");
  if(format) format.addEventListener("keydown",e=>{ if(e.key==="Escape"){ format.open=false; format.querySelector("summary").focus(); e.stopPropagation(); } });

  const np2Refresh=()=>{
    const history=$("np2HistoryScroll"), pins=$("np2PinScroll");
    if(history) state.np2HistoryTop=history.scrollTop;
    if(pins) state.np2PinsTop=pins.scrollTop;
    rerender();
  };
  if($("np2HistoryScroll")) $("np2HistoryScroll").scrollTop=state.np2HistoryTop||0;
  if($("np2PinScroll")) $("np2PinScroll").scrollTop=state.np2PinsTop||0;

  const ti=$("np2Title"); if(ti) ti.addEventListener("input",()=>{ state.np2Title=ti.value; });
  const bd=$("np2Body"); if(bd) bd.addEventListener("input",()=>{ state.np2Body=bd.value; });
  document.querySelectorAll("[data-np2size]").forEach(b=>b.onclick=()=>{ state.np2Size=Number(b.dataset.np2size)||15; const e2=$("np2Body"); if(e2) e2.style.fontSize=state.np2Size+"px"; document.querySelectorAll("[data-np2size]").forEach(x=>{ x.classList.toggle("active",x===b); x.setAttribute("aria-pressed",String(x===b)); }); });
  document.querySelectorAll("[data-np2color]").forEach(b=>b.onclick=()=>{ state.np2Color=b.dataset.np2color; const e2=$("np2Body"); if(e2) e2.style.color=state.np2Color; document.querySelectorAll("[data-np2color]").forEach(x=>{x.style.outline="none";x.setAttribute("aria-pressed",String(x===b));}); b.style.outline="2px solid #111"; b.style.outlineOffset="1px"; });
  const clearDraft=()=>{ state.np2EditId=null; state.np2Title=""; state.np2Body=""; };
  const nw=$("np2New"); if(nw) nw.onclick=()=>{ if(!np2CanLeaveDraft()) return; if(state.tab==="note"&&!diaryCanLeaveDraft())return; clearDraft(); np2Refresh(); };
  const cc=$("np2Cancel"); if(cc) cc.onclick=()=>{ if(!np2CanLeaveDraft()) return; if(state.tab==="note"&&!diaryCanLeaveDraft())return; clearDraft(); np2Refresh(); };
  const _np2Do=(toWork)=>{
    const t=(state.np2Title||"").trim(), b=(state.np2Body||"").trim();
    if(!t&&!b){ alert("제목이나 내용을 입력하세요."); return; }
    const notes=loadNotes();
    if(state.np2EditId){ const n=notes.find(x=>x.id===state.np2EditId); if(n){ n.title=t; n.body=b; n.size=state.np2Size||15; n.tcolor=state.np2Color||"#15212e"; n.updated=Date.now(); if(toWork) n.mywork=true; } }
    else { const n=npNew(); n.title=t; n.body=b; n.size=state.np2Size||15; n.tcolor=state.np2Color||"#15212e"; if(toWork) n.mywork=true; notes.unshift(n); state.np2Month=null; }
    saveNotes(notes); clearDraft(); np2Refresh();
  };
  const sv=$("np2Save"); if(sv) sv.onclick=()=>_np2Do(false);
  const svw=$("np2SaveWork"); if(svw) svw.onclick=()=>_np2Do(true);
  document.querySelectorAll("[data-np2mstep]").forEach(b=>b.onclick=()=>{ const now=new Date(); const cur=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`; let sel=(state.np2Month&&/^\d{4}-\d{2}$/.test(state.np2Month))?state.np2Month:(state.np2Month==="기타"?cur:cur); const [y,mo]=sel.split("-").map(Number); const d=new Date(y,(mo-1)+Number(b.dataset.np2mstep),1); state.np2Month=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; np2Refresh(); });
  document.querySelectorAll("[data-np2m]").forEach(b=>b.onclick=()=>{ state.np2Month=b.dataset.np2m; np2Refresh(); });
  document.querySelectorAll("[data-np2open]").forEach(sp=>sp.onclick=()=>{ const id=sp.dataset.np2open; if(id===state.np2EditId) return; if(id!==state.np2EditId&&!np2CanLeaveDraft()) return; const n=loadNotes().find(x=>x.id===id); if(!n) return; state.np2EditId=id; state.np2Title=n.title||""; state.np2Body=n.body||""; state.np2Size=Number(n.size)||15; state.np2Color=n.tcolor||"#15212e"; np2Refresh(); try{ window.scrollTo({top:0,behavior:"smooth"}); }catch(e){ window.scrollTo(0,0); } });
  document.querySelectorAll("[data-np2del]").forEach(b=>b.onclick=()=>{ const id=b.dataset.np2del; if(!confirm("이 메모를 삭제할까요?")) return; saveNotes(loadNotes().filter(x=>x.id!==id)); if(state.np2EditId===id){ clearDraft(); } np2Refresh(); });
  document.querySelectorAll("[data-rpdel]").forEach(x=>x.onclick=()=>{ const [kind,id]=x.dataset.rpdel.split("::"); if(!confirm("이 기록을 이 달에서 삭제할까요?")) return; const now=new Date(); const mk2=(state.np2Month&&/^\d{4}-\d{2}$/.test(state.np2Month))?state.np2Month:`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`; rpUnarchive(kind,id,mk2); np2Refresh(); });
  const _npMonthOf=n=>{ const t=n.created||n.updated||0; if(!t) return "기타"; const d=new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; };
  const _npCatOf=n=>((n.category||"").trim())||"미분류";
  const _npGroupOf=n=> _npMonthOf(n);
  document.querySelectorAll("[data-np2towork]").forEach(b=>b.onclick=()=>{ const a=loadNotes(); const it=a.find(x=>x.id===b.dataset.np2towork); if(it){ it.mywork=!it.mywork; saveNotes(a); np2Refresh(); } });
  document.querySelectorAll("[data-np2uncat]").forEach(b=>b.onclick=()=>{ const a=loadNotes(); const it=a.find(x=>x.id===b.dataset.np2uncat); if(it){ it.category=""; saveNotes(a); np2Refresh(); } });
  const ca=$("np2CatAdd"); if(ca) ca.onclick=()=>{ const name=(prompt("새 카테고리 이름")||"").trim(); if(!name) return; if(name==="미분류"){ alert("미분류는 기본 분류 이름입니다. 다른 이름을 입력하세요."); return; } const cats=npCatsLoad(); if(!cats.includes(name)) cats.push(name); npCatsSave(cats); np2Refresh(); };
  document.querySelectorAll("[data-np2catren]").forEach(b=>b.onclick=()=>{ const old=b.dataset.np2catren; const nn=(prompt("카테고리 이름 변경", old)||"").trim(); if(!nn||nn===old) return; if(nn==="미분류"){ alert("미분류는 기본 분류 이름입니다. 다른 이름을 입력하세요."); return; } const cats=npCatsLoad().map(c=>c===old?nn:c); npCatsSave([...new Set(cats)]); const a=loadNotes(); a.forEach(n=>{ if((n.category||"")===old) n.category=nn; }); saveNotes(a); np2Refresh(); });
  document.querySelectorAll("[data-np2catdel]").forEach(b=>b.onclick=()=>{ const nm=b.dataset.np2catdel; if(!confirm("카테고리 「"+nm+"」를 삭제할까요? (메모는 삭제되지 않고 미분류로 이동)")) return; npCatsSave(npCatsLoad().filter(c=>c!==nm)); const a=loadNotes(); a.forEach(n=>{ if((n.category||"")===nm) n.category=""; }); saveNotes(a); np2Refresh(); });
  document.querySelectorAll("[data-np2move]").forEach(b=>b.onclick=()=>{ const [id,dir]=b.dataset.np2move.split("|"); const a=loadNotes(); const it=a.find(x=>x.id===id); if(!it) return; const mk=_npGroupOf(it); const same=a.filter(x=>_npGroupOf(x)===mk); const pos=same.findIndex(x=>x.id===id); const np=pos+Number(dir); if(np<0||np>=same.length) return; const other=same[np]; const gi=a.indexOf(it), gj=a.indexOf(other); a[gi]=other; a[gj]=it; saveNotes(a); np2Refresh(); });

  document.querySelectorAll("[data-np2pinadd],[data-np2pinremove]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.np2pinadd||b.dataset.np2pinremove, a=loadNotes(), n=a.find(x=>x.id===id); if(!n) return;
    if(b.dataset.np2pinremove||n.pinned){ n.pinned=false; delete n.np2PinOrder; saveNotes(a); }
    else np2PinNote(id);
    np2Refresh();
  });
  let _npDrag=null;
  const pinDrop=$("np2PinPanel");
  if(pinDrop){
    pinDrop.addEventListener("dragover",e=>{ if(!_npDrag) return; e.preventDefault(); e.stopPropagation(); pinDrop.classList.add("np2-drop-active"); e.dataTransfer.dropEffect="copy"; });
    pinDrop.addEventListener("dragleave",e=>{ if(!pinDrop.contains(e.relatedTarget)) pinDrop.classList.remove("np2-drop-active"); });
    pinDrop.addEventListener("drop",e=>{ if(!_npDrag) return; e.preventDefault(); e.stopPropagation(); const target=e.target.closest("[data-np2pinned]"); np2PinNote(_npDrag,target?target.dataset.np2pinned:null); _npDrag=null; pinDrop.classList.remove("np2-drop-active"); np2Refresh(); });
  }

  document.querySelectorAll("[data-np2catdrop]").forEach(box=>{ box.addEventListener("dragover",e=>{ if(_npDrag){ e.preventDefault(); box.style.outline="2px dashed #2b8a3e"; }}); box.addEventListener("dragleave",()=>{ box.style.outline=""; }); box.addEventListener("drop",e=>{ if(_npDrag){ e.preventDefault(); const cat=box.dataset.np2catdrop||""; const a=loadNotes(); const it=a.find(x=>x.id===_npDrag); if(it){ it.category=cat; saveNotes(a); } _npDrag=null; box.style.outline=""; np2Refresh(); } }); });
  document.querySelectorAll("[data-np2drag]").forEach(h=>{ h.addEventListener("dragstart",e=>{ _npDrag=h.dataset.np2drag; e.dataTransfer.effectAllowed="copyMove"; try{e.dataTransfer.setData("text/plain",_npDrag);}catch(_){}}); h.addEventListener("dragend",()=>{_npDrag=null; if(pinDrop) pinDrop.classList.remove("np2-drop-active");}); });
  document.querySelectorAll("[data-np2blk]").forEach(card=>{ card.addEventListener("dragover",e=>{ if(_npDrag){ e.preventDefault(); card.style.outline="2px dashed #1c5d99"; }}); card.addEventListener("dragleave",()=>{ if(_npDrag) card.style.outline=""; }); card.addEventListener("drop",e=>{ if(_npDrag){ e.preventDefault(); e.stopPropagation(); const tid=card.dataset.np2blk; if(tid&&tid!==_npDrag){ const a=loadNotes(); const f=a.findIndex(x=>x.id===_npDrag); const tgt=a.find(x=>x.id===tid); if(f>-1&&tgt){ const tgtCat=(tgt.category||""); const [mv]=a.splice(f,1); const to2=a.findIndex(x=>x.id===tid); a.splice(to2,0,mv); mv.category=tgtCat; saveNotes(a); } } _npDrag=null; card.style.outline=""; np2Refresh(); }}); });

  const q=$("np2Q");
  const runQ=()=>{
    state.np2Q=q?q.value:"";
    const v=state.np2Q.trim(), mode=np2SearchMode();
    const matches=new Set(loadNotes().filter(n=>np2MatchesQuery(n,v,mode.value)).map(n=>String(n.id)));
    document.querySelectorAll("[data-np2searchmode]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.np2searchmode===mode.value)));
    if(q){ q.placeholder=mode.placeholder; q.setAttribute("aria-label",mode.label+"어"); }
    const status=$("np2SearchStatus"); if(status) status.textContent=v?mode.label+" · "+matches.size+"건":"전체 "+matches.size+"건";
    document.querySelectorAll("[data-np2blk]").forEach(el=>{ el.style.display=matches.has(el.dataset.np2blk)?"":"none"; });
    document.querySelectorAll("[data-np2monthgroup]").forEach(group=>{
      const count=[...group.querySelectorAll("[data-np2blk]")].filter(el=>matches.has(el.dataset.np2blk)).length;
      group.hidden=!count; const label=group.querySelector("[data-np2groupcount]"); if(label) label.textContent=count;
    });
    if($("np2MatchCount")) $("np2MatchCount").textContent=matches.size;
    if($("np2NoResults")){ $("np2NoResults").hidden=!!matches.size; $("np2NoResults").textContent=v?"검색 결과가 없습니다.":"저장된 메모가 없습니다."; }
  };
  const refreshSearch=()=>{ runQ(); if($("np2HistoryScroll")) $("np2HistoryScroll").scrollTop=0; };
  if(q) q.oninput=refreshSearch;
  document.querySelectorAll("[data-np2searchmode]").forEach(button=>button.onclick=()=>{
    state.np2SearchMode=button.dataset.np2searchmode;
    refreshSearch();
  });
  const qc=$("np2QClear"); if(qc) qc.onclick=()=>{ if(q){q.value="";refreshSearch();q.focus();} };
  runQ();
  const bk=$("np2Backup"); if(bk) bk.onclick=()=>{ try{ const blob=new Blob([JSON.stringify(loadNotes(),null,2)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); const d=new Date(); a.download=`메모장백업_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}.json`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),3000); }catch(e){ alert("백업 실패: "+(e.message||e)); } };
  const rs=$("np2Restore"), ri=$("np2RestoreInp"); if(rs&&ri){ rs.onclick=()=>ri.click(); ri.onchange=()=>{ const f=ri.files&&ri.files[0]; ri.value=""; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ try{ const inc=JSON.parse(rd.result); validateMemoRestore(inc); if(!confirm(`백업 ${inc.length}건을 현재 메모에 병합할까요? (같은 메모는 백업 내용으로 갱신)`)) return; const cur=loadNotes(); const map=new Map(cur.map(n=>[n.id,n])); inc.forEach(n=>{ if(n&&n.id) map.set(n.id,n); }); saveNotes([...map.values()]); np2Refresh(); }catch(e){ alert("복원 실패: "+(e.message||e)); } }; rd.readAsText(f); }; }
}
function npBinsLoad(){ const v=loadGlobal("bigdata:npBins", null); if(Array.isArray(v)&&v.length) return v; return [{id:"contact", name:"📞 연락처", icon:"📞"}]; }
function npBinsSave(v){ saveGlobal("bigdata:npBins", v); }
function notepadBoardHTML(opts){
  opts=opts||{};
  const hideSize=!!opts.hideSize;
  const notes=loadNotes();
  const sort=state.npSort||"updated_desc";
  const cols=opts.fixedCols||state.npCols||5;
  const sorter=(a,b)=>{ if(a.pinned!==b.pinned) return a.pinned?-1:1; if(sort==="created_desc") return b.created-a.created; if(sort==="created_asc") return a.created-b.created; return b.updated-a.updated; };
  let active=notes.filter(n=>!n.done); if(sort!=="manual") active=active.sort(sorter);
  const bins=npBinsLoad();
  const doneAll=notes.filter(n=>n.done).sort((a,b)=>(a.binOrd||0)-(b.binOrd||0)||b.updated-a.updated);
  const done=doneAll.filter(n=>!n.bin);              // 완료된 메모(미분류)
  const binOf=(bid)=>doneAll.filter(n=>n.bin===bid); // 각 보관함
  const sel=state.npSel||new Set();
  const tile=(n)=>{
    const w=hideSize?1:Math.min(n.w||1,cols), h=hideSize?1:(n.h||1); const seld=sel.has(n.id);
    const tagsHtml=(n.tags&&n.tags.length)?`<div class="np-tags">${n.tags.slice(0,4).map(t=>`<span class="np-tag">#${esc(t)}</span>`).join("")}</div>`:"";
    const meta=(n.category||n.schedule)?`<div class="np-meta">${n.category?`<span class="np-cat">${esc(n.category)}</span>`:""}${n.schedule?`<span class="np-sch">📅${esc(n.schedule)}</span>`:""}</div>`:"";
    const todos=(n.todos&&n.todos.length)?`<div class="np-todos">${n.todos.map((t,i)=>`<label class="np-todo"><input type="checkbox" data-nptodo="${n.id}" data-npti="${i}" ${t.done?"checked":""}><span class="${t.done?'done':''}">${esc(t.text)}</span></label>`).join("")}</div>`:"";
    const filesHtml=(n.files&&n.files.length)?`<div class="np-files">${n.files.map(f=>`<span class="np-file" data-npfdl="${f.id}" title="${esc(f.name)} — 클릭하여 열기/다운로드">${fileIcon(f.name)} ${esc((f.name||"").length>18?(f.name.slice(0,16)+"…"):f.name)}<b data-npfdel="${f.id}" data-npfnote="${n.id}" title="첨부 삭제">×</b></span>`).join("")}</div>`:"";
    const sizeBtns=hideSize?"":`<button class="np-fb" data-npw="${n.id}" title="너비 변경">↔${w}</button><button class="np-fb" data-nph="${n.id}" title="높이 변경">↕${h}</button>`;
    return `<div class="np-tile${n.pinned?' pinned':''}${seld?' sel':''}" data-nptile="${n.id}" draggable="true" style="grid-column:span ${w};grid-row:span ${h}${n.color?`;background:${n.color}`:''}"><div class="np-tile-top"><span class="np-grip" title="드래그하여 이동">⠿</span><input type="checkbox" class="np-selbox" data-npsel="${n.id}" ${seld?'checked':''} title="선택"><input class="np-title" data-nptitle="${n.id}" value="${esc(n.title)}" placeholder="제목"><button class="np-x" data-nppin="${n.id}" title="중요 고정">${n.pinned?'📌':'☆'}</button></div><textarea class="np-body" data-npbody="${n.id}" placeholder="내용...">${esc(n.body)}</textarea>${meta}${tagsHtml}${todos}${filesHtml}<div class="np-foot">${sizeBtns}<button class="np-fb" data-npai="${n.id}" title="AI 분석">✨</button><button class="np-fb" data-npattach="${n.id}" title="파일 첨부 (엑셀·한글·PDF 등)">📎</button><span class="np-foot-sp"></span><button class="np-fb ok" data-npdone="${n.id}" title="완료">✔</button><button class="np-fb del" data-npdel="${n.id}" title="삭제">🗑</button></div></div>`;
  };
  const selArr=[...sel];
  const selBar=selArr.length?`<div class="np-selbar">선택 ${selArr.length}개${selArr.length>=2?` <button class="np-btn" id="npMerge">🔗 합치기</button>`:''} <button class="np-btn ok" id="npDoneSel">✔ 완료</button> <button class="np-btn del" id="npDelSel">🗑 삭제</button> <button class="np-btn" id="npSelClear">선택 해제</button></div>`:"";
  const doneChip=(n)=>{ const open=state.npChipOpen===n.id; return `<div class="np-chipwrap ${open?'open':''}">
    <div class="np-done-chip ${open?'on':''}" data-npdonechip="${n.id}" draggable="true" title="클릭하면 내용이 펼쳐집니다"><span class="np-chip-grip">⠿</span><b>${esc(n.title||"제목 없음")}</b><button class="np-fb" data-npundone="${n.id}" title="완료 취소">↩</button><button class="np-fb del" data-npdel="${n.id}" title="삭제">🗑</button></div>
    ${open?`<div class="np-chip-pop"${n.color?` style="--pc:${n.color}"`:""}>
      <input class="np-chip-title" data-npchiptitle="${n.id}" value="${esc(n.title||"")}" placeholder="제목">
      <textarea class="np-chip-body" data-npchipbody="${n.id}" rows="5" placeholder="내용을 입력하세요">${esc(n.body||"")}</textarea>
      <div class="np-chip-pop-foot"><span class="hint-sm">자동 저장 · 다시 칩을 누르면 접힙니다</span><button class="np-chip-close" data-npchipclose="${n.id}">접기 ▲</button></div>
    </div>`:""}
  </div>`; };
  const colSel=opts.fixedCols?"":`<select class="np-sort" id="npCols"><option value="4"${cols==4?" selected":""}>4열</option><option value="5"${cols==5?" selected":""}>5열</option><option value="6"${cols==6?" selected":""}>6열</option></select>`;
  return `<div class="np-toolbar"><button class="np-add" id="npAdd">＋ 새 메모</button><input class="np-search" id="npSearch" placeholder="🔎 검색" value="${esc(state.npQ||"")}"><select class="np-sort" id="npSort"><option value="manual"${sort==="manual"?" selected":""}>직접 배치</option><option value="updated_desc"${sort==="updated_desc"?" selected":""}>수정순</option><option value="created_desc"${sort==="created_desc"?" selected":""}>작성순</option><option value="created_asc"${sort==="created_asc"?" selected":""}>오래된순</option></select>${colSel}<span class="np-tb-sp"></span><button class="np-mini" id="npBackup">⬇ 백업</button><button class="np-mini" id="npRestore">⬆ 복원</button><input type="file" id="npRestoreFile" accept="application/json" style="display:none"><input type="file" id="npAttachInput" multiple style="display:none"></div>${selBar}<div class="np-grid" id="npGrid" style="grid-template-columns:repeat(${cols},1fr)">${active.length?active.map(tile).join(""):`<div class="np-empty">메모가 없습니다. <b>＋ 새 메모</b>로 시작하세요.</div>`}</div><div class="np-done-wrap"><div class="np-done-title">✅ 완료된 메모 <span>${done.length}</span> <span class="np-bin-hint">⠿ 칩을 끌어 아래 보관함으로 이동</span></div><div class="np-done-list np-bin-drop" id="npDoneList" data-npbindrop="">${done.length?done.map(doneChip).join(""):`<div class="np-empty sm">완료된 메모가 여기에 모입니다.</div>`}</div></div>
    ${bins.map(b=>{ const arr=binOf(b.id); return `<div class="np-done-wrap np-bin-wrap"><div class="np-done-title">${esc(b.name)} <span>${arr.length}</span><button class="np-bin-x" data-npbindel="${b.id}" title="보관함 삭제">×</button></div><div class="np-done-list np-bin-drop" data-npbindrop="${b.id}">${arr.length?arr.map(doneChip).join(""):`<div class="np-empty sm">여기로 칩을 끌어다 놓으세요.</div>`}</div></div>`; }).join("")}
    <button class="np-bin-add" id="npBinAdd">＋ 보관함 추가</button>${(state.npAI&&state.npAI.data)?npAIModalHTML(notes.find(x=>x.id===state.npAI.id),state.npAI.data):""}`;
}
function bindNotepad(){
  const find=id=>loadNotes().find(n=>n.id===id);
  const upd=(id,fn)=>{ const a=loadNotes(); const n=a.find(x=>x.id===id); if(!n) return; fn(n); n.updated=Date.now(); saveNotes(a); };
  if(!state.npSel) state.npSel=new Set();
  const add=$("npAdd"); if(add) add.onclick=()=>{ const a=loadNotes(); a.unshift(npNew()); saveNotes(a); rerender(); setTimeout(()=>{ const t=document.querySelector(".np-title"); if(t) t.focus(); },30); };
  document.querySelectorAll("[data-nptitle]").forEach(el=>el.addEventListener("input",()=>{ const a=loadNotes(); const n=a.find(x=>x.id===el.dataset.nptitle); if(n){ n.title=el.value; n.updated=Date.now(); saveNotes(a); } }));
  document.querySelectorAll("[data-npbody]").forEach(el=>el.addEventListener("input",()=>{ const a=loadNotes(); const n=a.find(x=>x.id===el.dataset.npbody); if(n){ n.body=el.value; n.updated=Date.now(); saveNotes(a); } }));
  document.querySelectorAll("[data-npsel]").forEach(c=>c.onchange=()=>{ if(c.checked) state.npSel.add(c.dataset.npsel); else state.npSel.delete(c.dataset.npsel); rerender(); });
  document.querySelectorAll("[data-npw]").forEach(b=>b.onclick=()=>{ upd(b.dataset.npw,n=>{ n.w=((n.w||1)%3)+1; }); rerender(); });
  document.querySelectorAll("[data-nph]").forEach(b=>b.onclick=()=>{ upd(b.dataset.nph,n=>{ n.h=((n.h||1)%3)+1; }); rerender(); });
  document.querySelectorAll("[data-nppin]").forEach(b=>b.onclick=()=>{ upd(b.dataset.nppin,n=>n.pinned=!n.pinned); rerender(); });
  document.querySelectorAll("[data-npdone]").forEach(b=>b.onclick=()=>{ upd(b.dataset.npdone,n=>n.done=true); state.npSel.delete(b.dataset.npdone); rerender(); });
  document.querySelectorAll("[data-npundone]").forEach(b=>b.onclick=()=>{ upd(b.dataset.npundone,n=>{n.done=false; delete n.bin;}); rerender(); });
  // ── 완료 칩 드래그 → 보관함 이동 ──
  let _npChipDrag=null; let _npChipMoved=false;
  document.querySelectorAll("[data-npdonechip]").forEach(ch=>{
    ch.addEventListener("dragstart",e=>{ e.stopPropagation(); _npChipDrag=ch.dataset.npdonechip; _npChipMoved=true; ch.classList.add("dragging"); try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain","npchip"); }catch(_){}} );
    ch.addEventListener("dragend",e=>{ e.stopPropagation(); ch.classList.remove("dragging"); document.querySelectorAll(".np-bin-drop").forEach(z=>z.classList.remove("np-bin-over")); _npChipDrag=null; setTimeout(()=>{_npChipMoved=false;},60); });
    // 클릭 → 그 자리에서 내용 펼침/접힘 (버튼·드래그 제외)
    ch.addEventListener("click",e=>{ if(_npChipMoved) return; if(e.target.closest("[data-npundone],[data-npdel],.np-chip-grip")) return; e.stopPropagation();
      const id=ch.dataset.npdonechip; state.npChipOpen=(state.npChipOpen===id)?null:id; rerender(); });
  });
  // 인라인 편집(자동 저장)
  document.querySelectorAll("[data-npchiptitle]").forEach(inp=>{ inp.onkeydown=(e)=>e.stopPropagation(); inp.oninput=()=>{ upd(inp.dataset.npchiptitle,n=>n.title=inp.value); }; });
  document.querySelectorAll("[data-npchipbody]").forEach(ta=>{ ta.onkeydown=(e)=>e.stopPropagation(); let t=null; ta.oninput=()=>{ clearTimeout(t); t=setTimeout(()=>upd(ta.dataset.npchipbody,n=>n.body=ta.value),350); }; ta.onblur=()=>upd(ta.dataset.npchipbody,n=>n.body=ta.value); });
  document.querySelectorAll("[data-npchipclose]").forEach(b=>b.onclick=()=>{ state.npChipOpen=null; rerender(); });
  document.querySelectorAll("[data-npbindrop]").forEach(zone=>{
    zone.addEventListener("dragover",e=>{ if(!_npChipDrag) return; e.preventDefault(); e.stopPropagation(); zone.classList.add("np-bin-over"); });
    zone.addEventListener("dragleave",e=>{ if(!zone.contains(e.relatedTarget)) zone.classList.remove("np-bin-over"); });
    zone.addEventListener("drop",e=>{ if(!_npChipDrag) return; e.preventDefault(); e.stopPropagation(); zone.classList.remove("np-bin-over");
      const bid=zone.dataset.npbindrop||""; const id=_npChipDrag; _npChipDrag=null;
      upd(id,n=>{ if(bid) n.bin=bid; else delete n.bin; n.binOrd=Date.now(); }); rerender(); });
  });
  // 보관함 추가·삭제
  const binAdd=$("npBinAdd"); if(binAdd) binAdd.onclick=()=>{ const nm=prompt("보관함 이름을 입력하세요. (예: 📞 연락처, 📎 참고자료, 🗂 인수인계)"); if(nm===null) return; const name=(nm||"").trim(); if(!name) return;
    const bins=npBinsLoad(); bins.push({id:"bin_"+uid(), name}); npBinsSave(bins); rerender(); };
  document.querySelectorAll("[data-npbindel]").forEach(x=>x.onclick=()=>{ const bid=x.dataset.npbindel; const bins=npBinsLoad(); const b=bins.find(k=>k.id===bid); if(!b) return;
    if(!confirm(`보관함 「${b.name}」을(를) 삭제할까요?\n안에 있던 메모는 '완료된 메모'로 되돌아갑니다.`)) return;
    const notes=loadNotes(); notes.forEach(n=>{ if(n.bin===bid) delete n.bin; }); saveNotes(notes);
    npBinsSave(bins.filter(k=>k.id!==bid)); rerender(); });
  document.querySelectorAll("[data-npdel]").forEach(b=>b.onclick=()=>{ if(!confirm("이 메모를 삭제할까요?")) return; const _dn=loadNotes().find(n=>n.id===b.dataset.npdel); if(_dn&&_dn.files) _dn.files.forEach(f=>{ try{ FileDB.del(f.id); }catch(_){} }); saveNotes(loadNotes().filter(n=>n.id!==b.dataset.npdel)); state.npSel.delete(b.dataset.npdel); if(state.npAI&&state.npAI.id===b.dataset.npdel) state.npAI=null; rerender(); });
  document.querySelectorAll("[data-nptodo]").forEach(c=>c.onchange=()=>{ const id=c.dataset.nptodo,i=+c.dataset.npti; upd(id,n=>{ if(n.todos&&n.todos[i]) n.todos[i].done=c.checked; }); });
  const _npAtt=$("npAttachInput");
  document.querySelectorAll("[data-npattach]").forEach(b=>b.onclick=()=>{ state._npAttachTo=b.dataset.npattach; if(_npAtt) _npAtt.click(); });
  if(_npAtt) _npAtt.onchange=async()=>{ const nid=state._npAttachTo; const files=[..._npAtt.files]; _npAtt.value=""; if(!nid||!files.length) return;
    for(const file of files){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const dataUrl=await fileToBase64(file); const fid="npf_"+uid();
        await FileDB.put({id:fid, ws:wsCurrent(), folder:"[메모첨부]", noteId:nid, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()});
        upd(nid,n=>{ (n.files=n.files||[]).push({id:fid,name:file.name}); });
      }catch(e){ alert("첨부 실패: "+(e.message||e)+"\n(브라우저 저장공간 한도일 수 있습니다.)"); }
    }
    rerender();
  };
  document.querySelectorAll("[data-npfdl]").forEach(ch=>ch.addEventListener("click",async(e)=>{ if(e.target&&e.target.dataset&&e.target.dataset.npfdel) return; e.stopPropagation(); try{ const r=await FileDB.get(ch.dataset.npfdl); if(r) downloadDataURL(r.dataUrl,r.name); else alert("파일을 찾을 수 없습니다."); }catch(err){ alert("파일 열기에 실패했습니다."); } }));
  document.querySelectorAll("[data-npfdel]").forEach(x=>x.addEventListener("click",async(e)=>{ e.stopPropagation(); const fid=x.dataset.npfdel, nid=x.dataset.npfnote; if(!confirm("이 첨부파일을 삭제할까요?")) return; try{ await FileDB.del(fid); }catch(_){} upd(nid,n=>{ n.files=(n.files||[]).filter(f=>f.id!==fid); }); rerender(); }));
  const so=$("npSort"); if(so) so.onchange=()=>{ state.npSort=so.value; rerender(); };
  const cc=$("npCols"); if(cc) cc.onchange=()=>{ state.npCols=+cc.value; rerender(); };
  document.querySelectorAll("#npGrid .np-tile").forEach(tile=>{
    tile.addEventListener("dragstart",e=>{ if(e.target&&e.target.closest&&e.target.closest("input,textarea,button,select,label")){ try{e.preventDefault();}catch(_){ } return; } state.npDrag=tile.dataset.nptile; tile.classList.add("np-dragging"); try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",tile.dataset.nptile); }catch(_){ } });
    tile.addEventListener("dragend",()=>{ tile.classList.remove("np-dragging"); document.querySelectorAll(".np-dragover").forEach(x=>x.classList.remove("np-dragover")); state.npDrag=null; });
    tile.addEventListener("dragover",e=>{ if(!state.npDrag||state.npDrag===tile.dataset.nptile) return; try{e.preventDefault();}catch(_){ } tile.classList.add("np-dragover"); });
    tile.addEventListener("dragleave",()=>tile.classList.remove("np-dragover"));
    tile.addEventListener("drop",e=>{ try{e.preventDefault();}catch(_){ } tile.classList.remove("np-dragover"); const dragId=state.npDrag, targetId=tile.dataset.nptile; state.npDrag=null; if(!dragId||dragId===targetId) return; const a=loadNotes(); const di=a.findIndex(n=>n.id===dragId); if(di<0) return; const moved=a.splice(di,1)[0]; const ti=a.findIndex(n=>n.id===targetId); a.splice(ti<0?a.length:ti,0,moved); saveNotes(a); state.npSort="manual"; rerender(); });
  });
  const _npText=c=>{ let t=c.textContent||""; c.querySelectorAll("input,textarea").forEach(el=>{ t+=" "+(el.value||""); }); return t.toLowerCase(); };
  const sq=$("npSearch"); if(sq){ sq.oninput=()=>{ state.npQ=sq.value; const q=sq.value.trim().toLowerCase(); document.querySelectorAll("#npGrid .np-tile").forEach(c=>{ c.style.display=(!q||_npText(c).indexOf(q)>=0)?"":"none"; }); document.querySelectorAll("#npDoneList .np-done-chip").forEach(c=>{ c.style.display=(!q||_npText(c).indexOf(q)>=0)?"":"none"; }); }; if(state.npQ) sq.dispatchEvent(new Event("input")); }
  const mg=$("npMerge"); if(mg) mg.onclick=()=>{ const ids=[...state.npSel]; if(ids.length<2) return; const a=loadNotes(); const selN=a.filter(n=>ids.indexOf(n.id)>=0); selN.sort((x,y)=>x.created-y.created); const first=selN[0]; first.body=selN.map(n=>(n.title?("【"+n.title+"】\n"):"")+(n.body||"")).join("\n\n────────\n\n"); selN.slice(1).forEach(n=>{ if(n.tags&&n.tags.length) first.tags=(first.tags||[]).concat(n.tags); if(n.todos&&n.todos.length) first.todos=(first.todos||[]).concat(n.todos); }); first.w=Math.max(first.w||1,2); first.h=Math.max(first.h||1,2); first.updated=Date.now(); const rm=new Set(ids.filter(id=>id!==first.id)); saveNotes(a.filter(n=>!rm.has(n.id))); state.npSel=new Set(); rerender(); };
  const dsel=$("npDoneSel"); if(dsel) dsel.onclick=()=>{ const ids=new Set(state.npSel); const a=loadNotes(); a.forEach(n=>{ if(ids.has(n.id)){ n.done=true; n.updated=Date.now(); } }); saveNotes(a); state.npSel=new Set(); rerender(); };
  const dls=$("npDelSel"); if(dls) dls.onclick=()=>{ const ids=new Set(state.npSel); if(!ids.size) return; if(!confirm(ids.size+"개 메모를 삭제할까요?")) return; saveNotes(loadNotes().filter(n=>!ids.has(n.id))); state.npSel=new Set(); rerender(); };
  const scl=$("npSelClear"); if(scl) scl.onclick=()=>{ state.npSel=new Set(); rerender(); };
  const bk=$("npBackup"); if(bk) bk.onclick=()=>{ try{ const blob=new Blob([JSON.stringify(loadNotes(),null,2)],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); const d=new Date(); a.download=`메모장_백업_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}.json`; a.click(); }catch(e){ alert("백업 실패: "+e.message); } };
  const rs=$("npRestore"), rf=$("npRestoreFile"); if(rs&&rf) rs.onclick=()=>rf.click();
  if(rf) rf.onchange=()=>{ const f=rf.files&&rf.files[0]; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ try{ const arr=JSON.parse(rd.result); if(!Array.isArray(arr)) throw new Error("형식 오류(JSON 배열 아님)"); if(confirm("복원하면 현재 메모를 모두 덮어씁니다. 진행할까요?")){ saveNotes(arr); rerender(); } }catch(e){ alert("복원 실패: "+e.message); } }; rd.readAsText(f); };
  document.querySelectorAll("[data-npai]").forEach(b=>b.onclick=async()=>{ const id=b.dataset.npai; const n=find(id); if(!n||!((n.body||"").trim()||(n.title||"").trim())){ alert("분석할 내용을 먼저 작성하세요."); return; } let key=(loadGlobal("bigdata:claudeKey","")||"").trim(); if(!key){ key=((typeof prompt==="function"?prompt("Claude API 키(sk-ant-...)를 입력하세요:"):"")||"").trim(); if(!key) return; saveGlobal("bigdata:claudeKey",key); } b.disabled=true; b.textContent="..."; try{ const pr="다음 메모를 분석해 업무 비서처럼 메타데이터를 추천하세요.\n[제목] "+(n.title||"(없음)")+"\n[내용] "+(n.body||"(없음)")+"\n\n아래 JSON 한 줄로만, 다른 말 없이 답하세요. 값이 없으면 빈 문자열/빈 배열로. tags는 키워드 최대 5개, schedule은 기한이 보이면 YYYY-MM-DD 또는 자연어, todos는 실행 항목 문자열 배열.\n{\"title\":\"추천 제목\",\"category\":\"업무 분류\",\"tags\":[\"태그\"],\"schedule\":\"\",\"todos\":[\"할 일\"]}"; let out=await askClaude(pr); out=String(out||"").replace(/```json|```/g,"").trim(); let obj=null; try{ obj=JSON.parse(out); }catch(_){ const m=out.match(/\{[\s\S]*\}/); if(m){ try{ obj=JSON.parse(m[0]); }catch(e){} } } if(!obj) throw new Error("응답 해석 실패"); state.npAI={id:id,data:{ title:obj.title||"", category:obj.category||"", tags:Array.isArray(obj.tags)?obj.tags:[], schedule:obj.schedule||"", todos:Array.isArray(obj.todos)?obj.todos:[] }}; }catch(e){ alert("AI 분석 실패: 키/네트워크를 확인하세요.\n"+((e&&e.message)||"")); } rerender(); });
  const md=document.querySelector(".np-modal"); if(md) md.onclick=e=>e.stopPropagation();
  document.querySelectorAll("[data-npaiapply]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); const id=b.dataset.npaiapply; const d=(state.npAI&&state.npAI.data)||null; if(!d) return; upd(id,n=>{ if(d.title) n.title=d.title; if(d.category) n.category=d.category; if(d.tags&&d.tags.length) n.tags=d.tags.slice(); if(d.schedule) n.schedule=d.schedule; if(d.todos&&d.todos.length) n.todos=(n.todos||[]).concat(d.todos.map(t=>({text:String(t),done:false}))); }); state.npAI=null; rerender(); });
  document.querySelectorAll("[data-npaiclose]").forEach(b=>b.onclick=()=>{ state.npAI=null; rerender(); });
}
function workRecordCollect(){
  const records=[], seen=new Map();
  const arr=v=>Array.isArray(v)?v:[];
  const str=v=>v==null?"":String(v);
  const first=v=>str(v).split(/\r?\n/).find(l=>l.trim())||"";
  const text=v=>{ if(v==null)return ""; if(typeof v!=="object")return str(v); if(Array.isArray(v))return v.map(text).filter(Boolean).join("\n"); return Object.entries(v).filter(([k])=>!/(?:dataurl|base64|attachment|files|color|^id$)/i.test(k)).map(([k,x])=>{ const t=text(x); return t?k+": "+t:""; }).filter(Boolean).join("\n"); };
  const iso=v=>{ if(!v)return ""; if(typeof v==="string"){ const s=v.trim(), m=s.match(/^(\d{4})[-./]\s*(\d{1,2})[-./]\s*(\d{1,2})/); if(m){ const d=m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0"); const dt=new Date(d+"T00:00:00"); return !isNaN(dt)&&dt.getFullYear()===Number(m[1])&&dt.getMonth()+1===Number(m[2])&&dt.getDate()===Number(m[3])?d:""; } if(!/^\d{10,13}$/.test(s))return ""; } const n=Number(v); if(!Number.isFinite(n)||n<=0)return ""; const dt=new Date(n<1e12?n*1000:n); return isNaN(dt)?"":localDateISO(dt); };
  const dateOf=x=>iso(x&&x.date)||iso(x&&x.created)||iso(x&&x.createdAt)||iso(x&&x.updated)||iso(x&&x.updatedAt)||iso(x&&x.at)||iso(x&&x.ts);
  const statusOf=x=>str(x.status||(x.done===true?"완료":""));
  const add=(kind,label,icon,id,x,p={})=>{ x=x||{}; const key=kind+":"+str(id), date=iso(p.date)||dateOf(x), month=date?date.slice(0,7):(p.month||"undated");
    const record={key,kind,label,icon,title:str(p.title!=null?p.title:(x.title||x.name||x.biz||first(x.body||x.content||x.text)||label)),body:str(p.body!=null?p.body:(x.body||x.content||x.text||"")),date,month,time:str(p.time!=null?p.time:(x.time||x.when||"")),status:str(p.status!=null?p.status:statusOf(x)),owners:Array.isArray(p.owners)?p.owners:(Array.isArray(x.owners)?x.owners:(x.owner?[x.owner]:[])),files:Array.isArray(p.files)?p.files:arr(x.files),ref:p.ref||{type:kind,id:x.id||id,object:x},sourceMonth:p.sourceMonth||""};
    if(!record.title.trim()&&!record.body.trim()&&!record.files.length)return;
    if(seen.has(key)){ const prev=seen.get(key); if(prev.month==="undated"&&record.date){prev.date=record.date;prev.month=record.month;} if(!prev.files.length&&record.files.length)prev.files=record.files; return; }
    seen.set(key,record);records.push(record);
  };
  const allMonths=new Set(arr(store.get("bigdata:months",[]))); if(state.month)allMonths.add(state.month);
  // Index may be absent in a legacy restore: discover only this workspace's report keys.
  try{ const prefix=wsKey("bigdata:report:"); for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(prefix)){const mk=k.slice(prefix.length);if(/^\d{4}-\d{2}$/.test(mk))allMonths.add(mk);}} }catch(_){}
  const months=[state.month,...[...allMonths].filter(m=>m!==state.month).sort().reverse()].filter(Boolean);
  months.forEach(mk=>{ const d=(mk===state.month?state.data:store.get("bigdata:report:"+mk,null))||{}; const common={month:mk,sourceMonth:mk};
    const tasks=[...arr(d.core),...arr(d.sub)], taskName=id=>{const t=tasks.find(t=>t&&t.id===id);return t?(t.name||t.title||""):"";};
    arr(d.schedules).forEach((x,i)=>{if(!x)return;add("schedule","일정","📅",x.id||mk+":"+i,x,{...common,body:[x.note||x.content||"",x.place?"장소: "+x.place:"",x.gsCal?"캘린더: "+x.gsCal:""].filter(Boolean).join("\n"),ref:{type:"schedule",id:x.id,object:x,sourceMonth:mk}});});
    arr(d.dailies).forEach((x,i)=>{if(!x)return;add("daily","일일동향","📋",x.id||mk+":"+i,x,{...common,title:x.biz||x.title||first(x.content)||"일일동향",body:[x.bodyText||x.content||x.text||"",!x.bodyText&&x.place?"장소: "+x.place:"",x.linkTask&&taskName(x.linkTask)?"연동과제: "+taskName(x.linkTask):""].filter(Boolean).join("\n"),files:x.attachment?[x.attachment]:arr(x.files),ref:{type:"daily",id:x.id,object:x,sourceMonth:mk}});});
    arr(d.entries).forEach((x,i)=>{if(!x)return;add("entry","추진현황","🗂",x.id||mk+":"+i,x,{...common,title:taskName(x.taskId)||first(x.content)||"추진현황",body:x.content||x.text||"",ref:{type:"entry",id:x.id,object:x,sourceMonth:mk}});});
    arr(d.weeklies).forEach((x,i)=>{if(!x)return;add("weekly","주간업무","🗓",x.id||mk+":"+i,x,{...common,date:iso(x.week),body:x.content||x.plan||x.summary||x.text||text(x.rows),ref:{type:"weekly",id:x.id,object:x,sourceMonth:mk}});});
    arr(d.directives).forEach((x,i)=>{if(!x)return;add("directive","지시사항","📌",x.id||mk+":"+i,x,{...common,title:(x.group?x.group+" 지시사항 · ":"")+first(x.content||x.title),body:[x.content||"",x.response?"대응 내용\n"+x.response:""].filter(Boolean).join("\n\n"),ref:{type:"directive",id:x.id,object:x,sourceMonth:mk}});});
    ["core","sub"].forEach(k=>arr(d[k]).forEach((x,i)=>{if(!x)return;add(k,k==="core"?"핵심과제":"후순위과제",k==="core"?"⭐":"◽",x.id||mk+":"+i,x,{...common,title:[x.no,x.name||x.title].filter(Boolean).join(". "),body:[["목적",x.purpose],["주요내용",x.detail||x.content],["추진근거",x.basis],["예산",x.budget],["지표",x.indicator]].filter(([,v])=>v!=null&&str(v).trim()).map(([l,v])=>l+": "+v).join("\n"),ref:{type:k,id:x.id,object:x,sourceMonth:mk}});}));
    arr(d.bizTasks).forEach((x,i)=>{if(!x)return;const blocks=arr(x.blocks);add("biztask","주요업무","📁",x.id||mk+":"+i,x,{...common,date:dateOf(x)||blocks.map(b=>iso(b.date)).filter(Boolean).sort()[0]||"",body:blocks.map(b=>[b.text||b.content||"",b.date?"일시: "+b.date+(b.time?" "+b.time:""):""].filter(Boolean).join("\n")).join("\n\n")||x.content||x.body||"",ref:{type:"biztask",id:x.id,index:i,object:x,sourceMonth:mk}});});
    arr(d.memos).forEach((x,i)=>{if(x==null)return;const o=typeof x==="object"?x:{body:x};add("legacyMemo","이전 메모","📝",o.id||mk+":"+i,o,{...common,body:o.body||o.text||o.content||text(o),ref:{type:"legacyMemo",id:o.id,index:i,object:o,sourceMonth:mk}});});
    Object.entries(d.dayNotes&&typeof d.dayNotes==="object"?d.dayNotes:{}).forEach(([day,v])=>{const o=typeof v==="object"&&v?v:{body:v};add("daynote","달력 메모","📝",day,o,{...common,date:iso(day),body:o.body||o.text||o.content||text(o),ref:{type:"daynote",date:day,object:o,sourceMonth:mk}});});
    arr(d.reportExtras).forEach((x,i)=>{if(x==null)return;const o=typeof x==="object"?x:{body:x};add("extra","추가 업무기록","📄",o.id||mk+":"+i,o,{...common,body:o.body||o.content||o.text||text(o),ref:{type:"extra",id:o.id,index:i,object:o,sourceMonth:mk}});});
  });
  arr(loadNotes()).filter(Boolean).forEach((x,i)=>add("memo","메모","📝",x.id||i,x,{body:[x.body||"",x.category?"분류: "+x.category:"",arr(x.tags).length?"태그: "+arr(x.tags).map(t=>"#"+t).join(" "):"",x.schedule?"관련 일정: "+x.schedule:"",arr(x.todos).length?"할 일\n"+x.todos.map(t=>typeof t==="string"?"☐ "+t:(t.done?"☑ ":"☐ ")+(t.text||"")).join("\n"):""].filter(Boolean).join("\n\n"),ref:{type:"memo",id:x.id,object:x}}));
  const todos=loadGlobal("bigdata:taskTodos",{})||{}; const my=Array.isArray(todos._my)?todos._my:Object.keys(todos).filter(k=>k!=="_my").flatMap(k=>arr(todos[k]));
  my.forEach((x,i)=>{if(x)add("todo","단기 리스트","⚡",x.id||"legacy:"+i,x,{title:x.text||x.title||"단기 업무",body:x.text||x.body||"",ref:{type:"todo",id:x.id,index:i,object:x}});});
  arr(loadLongTodos()).filter(Boolean).forEach((x,i)=>add("longtodo","장기 리스트","📆",x.id||i,x,{title:first(x.text)||x.title||"장기 과제",body:[x.text||x.body||"",x.due?"마감일: "+x.due:""].filter(Boolean).join("\n"),ref:{type:"longtodo",id:x.id,index:i,object:x}}));
  arr(loadNoticeBoard()).filter(Boolean).forEach((x,i)=>add("notice","주요 공지","📢",x.id||i,x,{title:first(x.text)||x.title||"주요 공지",body:[x.text||x.body||"","우선순위: "+(i+1),x.owner?"담당자: "+x.owner:"",x.due?"마감일: "+x.due:""].filter(Boolean).join("\n"),ref:{type:"notice",id:x.id,index:i,object:x}}));
  const board=wbLoad(); Object.entries(board).forEach(([mon,w])=>{if(!w)return;const dayText=arr(w.dayText),tasks=arr(w.tasks);for(let i=0;i<Math.max(5,dayText.length);i++){const bs=dayText[i]||tasks.filter(t=>Number(t.day)===i).map(t=>(t.status==="완료"?"✓ ":"○ ")+(t.name||t.text||"")).join("\n");if(!bs.trim())continue;const dt=new Date(mon+"T00:00:00");dt.setDate(dt.getDate()+i);const date=!isNaN(dt)?localDateISO(dt):"";add("weekmemo","주간 업무 메모","🗓",mon+":"+i,{},{title:(date?date+" ":"")+["월","화","수","목","금","토","일"][i%7]+"요일 업무",body:bs,date,ref:{type:"weekmemo",week:mon,day:i,object:w}});}if(w.memo)add("weeksummary","주간 메모","🗓",mon,{},{title:mon+" 주간 메모",body:w.memo,date:iso(mon),ref:{type:"weeksummary",week:mon,object:w}});});
  arr(loadWeekly()).filter(Boolean).forEach((x,i)=>add("weeklylog","주별 업무 기록","🗓",x.id||i,x,{date:iso(x.monday),title:x.title||(x.monday?x.monday+" 주별 업무 기록":"주별 업무 기록"),ref:{type:"weeklylog",id:x.id,object:x}}));
  arr(loadGlobal("bigdata:noteBoard",[])).filter(Boolean).forEach((x,i)=>add("noteboard","기억할 사항","📌",x.id||i,x,{body:x.text||x.body||"",ref:{type:"noteboard",id:x.id,object:x}}));
  const sched=loadGlobal("bigdata:todoSched",{})||{};Object.entries(sched).forEach(([day,v])=>{if(v&&typeof v==="object"){Object.entries(v).forEach(([hour,t])=>{if(!str(t).trim())return;add("hourtodo","시간별 업무","🕘",day+":"+hour,{},{title:first(t),body:str(t),date:iso(day),time:hour+":00",ref:{type:"hourtodo",date:day,hour}});});}else if(str(v).trim()){add("hourtodo","이전 시간별 업무","🕘","legacy:"+day,{},{title:first(v),body:str(v),time:day+":00",ref:{type:"hourtodo",hour:day}});}});
  const logs=rpLoad();Object.entries(logs).forEach(([mk,m])=>{if(!m)return;["todos","dailies","scheds","works"].forEach(k=>arr(m[k]).forEach((x,i)=>{if(!x)return;const kind=k==="todos"?(str(x.id).startsWith("lt_")?"longtodo":"todo"):"archive_"+k;add(kind,k==="todos"?"완료한 업무":k==="scheds"?"완료 일정":k==="dailies"?"완료 일일동향":"완료 업무","✅",x.id||mk+":"+i,x,{month:mk,status:"완료",title:x.text||x.title||first(x.content)||"완료 업무",body:x.body||x.content||x.text||"",ref:{type:"archive",archiveKind:k,id:x.id,index:i,month:mk,object:x}});}));if(m.memo)add("monthlysummary","월간 총평","📄",mk,{},{month:mk,title:mk+" 월간 총평",body:m.memo,ref:{type:"monthlysummary",month:mk,object:m}});});
  arr(state.gcal&&state.gcal.events).filter(Boolean).forEach(x=>add("gcal","구글 일정","☁",x.id,x,{ref:{type:"gcal",id:x.id,object:x}}));
  if(typeof tmbLoad==="function"){
    const team=tmbLoad();
    arr(team.notices).filter(Boolean).forEach(x=>add("teamnotice","팀 공지","📢",x.id,x,{body:[x.body||x.title||"",x.authorName?"작성: "+x.authorName+" "+(x.authorRole||""):"",x.scope?"공유 범위: "+x.scope:""].filter(Boolean).join("\n\n"),owners:x.authorName?[x.authorName]:[],ref:{type:"teamnotice",id:x.id,object:x}}));
    arr(team.tasks).filter(Boolean).forEach(x=>add("teamtask","팀 담당업무","👤",x.id,x,{date:iso(x.date)||dateOf(x),body:[x.body||x.title||"",x.authorName?"요청: "+x.authorName+" "+(x.authorRole||""):"",x.assigneeName?"담당: "+x.assigneeName:"",x.due?"기한: "+x.due:"",x.confirmedAt?"확인: "+new Date(x.confirmedAt).toLocaleString("ko-KR"):"",x.completedAt?"완료: "+new Date(x.completedAt).toLocaleString("ko-KR"):"",arr(x.comments).length?"회신\n"+x.comments.map(c=>[c.authorName||c.name||"",c.body||c.text||""].filter(Boolean).join(": ")).join("\n"):""].filter(Boolean).join("\n\n"),owners:x.assigneeName?[x.assigneeName]:[],ref:{type:"teamtask",id:x.id,object:x}}));
  }
  if(typeof diaryCollectRecords==='function'){
    diaryCollectRecords().forEach(x=>add('diary','일기장','📔',x.recordId,{id:x.recordId,date:x.date,title:x.title,body:x.body,createdAt:x.createdAt,updatedAt:x.updatedAt},{files:x.photos||[],ref:{type:'diary',id:x.recordId}}));
  }
  return records;
}
async function workRecordFiles(){
  let rows=[];try{rows=await FileDB.all();}catch(_){return [];}
  return rows.filter(f=>f&&f.ws===wsCurrent()&&(f.folder==="[달력파일]"||f.folder==="[주간자료]")).map(f=>{
    let date=f.day||"";if(!date&&f.wbKey){const d=new Date(f.wbKey+"T00:00:00");d.setDate(d.getDate()+Number(f.wbDay||0));if(!isNaN(d))date=localDateISO(d);}
    const isWeekly=f.folder==="[주간자료]";const file={id:f.id,name:f.name,type:f.type,size:f.size};return {key:"file:"+f.id,kind:"file",label:isWeekly?"주간 첨부자료":"달력 첨부자료",icon:"📎",title:f.name||"첨부파일",body:((isWeekly?"주간 업무 메모":"달력")+" 첨부자료"),date,month:date?date.slice(0,7):"undated",time:"",status:"",owners:[],files:[file],ref:{type:"file",id:f.id,folder:f.folder,week:f.wbKey,day:f.wbDay},sourceMonth:""};
  });
}
function hoState(){
  if(!state.ho||state.ho.ws!==wsCurrent()) state.ho={ws:wsCurrent(),gran:"month",period:"",group:"all",openGroups:new Set(),dutyFold:true,aiOpen:false,busy:false,includeDocs:false,editSum:false,files:null};
  return state.ho;
}
function hoSummaries(){ const o=loadGlobal(HO_SUM_KEY,{}); return (o&&typeof o==="object")?o:{}; }
function hoSaveSummaries(o){ saveGlobal(HO_SUM_KEY,o); }
function hoProfile(){ const o=loadGlobal(HO_PROFILE_KEY,{}); return (o&&typeof o==="object")?o:{}; }
function hoPeriodKey(date,gran){ if(!date) return ""; const y=date.slice(0,4), m=Number(date.slice(5,7)); if(gran==="year") return y; if(gran==="quarter") return y+"-Q"+(Math.floor((m-1)/3)+1); return date.slice(0,7); }
function hoPeriodLabel(key){ if(!key) return "날짜 미지정"; if(/^\d{4}$/.test(key)) return key+"년"; const q=key.match(/^(\d{4})-Q(\d)$/); if(q) return `${q[1]}년 ${q[2]}분기`; return `${key.slice(0,4)}년 ${Number(key.slice(5,7))}월`; }
function hoGroupTokens(g){ const base=String(g.name||"").replace(/[()\[\]「」·,.\/]/g," ").split(/\s+/).map(s=>s.trim()).filter(s=>s.length>=2); const kw=Array.isArray(g.kw)?g.kw:[]; return [...new Set([...base,...kw.map(s=>String(s).trim()).filter(Boolean)])]; }
function hoMatchGroup(text,groups){ const hay=String(text||"").toLocaleLowerCase(); let best=null,bs=0;
  groups.forEach(g=>{ let sc=0; hoGroupTokens(g).forEach(t=>{ if(t&&hay.includes(t.toLocaleLowerCase())) sc+=t.length>=4?2:1; }); if(sc>bs){bs=sc;best=g.id;} });
  return best||"_etc"; }
function hoItems(){
  const s=hoState(), groups=mjGroups();
  const items=workRecordCollect().map(r=>({key:r.key,kind:r.kind,label:r.label,icon:r.icon||"📝",title:r.title,body:r.body||"",date:r.date||"",month:r.date?r.date.slice(0,7):"",status:r.status||"",done:workRecordIsDone(r),gid:hoMatchGroup(r.title+" "+r.body,groups),isDoc:false}));
  (s.files||[]).forEach(f=>{ const d=f.addedAt?localDateISO(new Date(f.addedAt)):""; items.push({key:"mjd:"+f.id,kind:"mjdoc",label:"업무 문서",icon:fileIcon(f.name),title:f.title||f.name,body:"",date:d,month:d.slice(0,7),status:"",done:false,gid:(f.groupId&&groups.some(g=>g.id===f.groupId))?f.groupId:hoMatchGroup(f.title||f.name,groups),isDoc:true,fileId:f.id,size:f.size}); });
  return items;
}
function hoPeriods(items,gran){ const m=new Map(); items.forEach(it=>{ const k=it.date?hoPeriodKey(it.date,gran):""; if(!k) return; m.set(k,(m.get(k)||0)+1); }); return [...m.keys()].sort().reverse().map(k=>({key:k,count:m.get(k)})); }
function hoGroupName(gid){ if(gid==="_etc") return "기타(미분류)"; const g=mjGroups().find(x=>x.id===gid); return g?g.name:"기타(미분류)"; }
function hoGroupColorOf(gid){ return gid==="_etc"?"#8a93a0":mjGroupColor(gid); }
function hoAutoSummary(items,periodKey){
  const groups=[...mjGroups().map(g=>g.id),"_etc"], out=[];
  groups.forEach(gid=>{ const rows=items.filter(it=>it.gid===gid); if(!rows.length) return;
    const kinds={}; rows.forEach(r=>{ kinds[r.label]=(kinds[r.label]||0)+1; });
    const docs=rows.filter(r=>r.isDoc), done=rows.filter(r=>r.done).length;
    out.push(`■ ${hoGroupName(gid)} — ${rows.length}건${done?` (완료 ${done})`:""}${docs.length?` · 문서 ${docs.length}건`:""}`);
    out.push("  분류: "+Object.entries(kinds).map(([k,v])=>`${k} ${v}`).join(", "));
    rows.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,20).forEach(r=>out.push(`  - ${r.date?r.date.slice(5).replace("-","/"):"--"} ${r.isDoc?"📎":""}${r.title.slice(0,60)}${r.status?" ["+r.status+"]":""}`));
    if(rows.length>20) out.push(`  … 외 ${rows.length-20}건`);
  });
  return out.length?out.join("\n"):"이 기간에 정리할 기록이 없습니다.";
}
async function hoDocExcerpts(items,limit){ let total=0; const out=[];
  for(const it of items.filter(x=>x.isDoc)){ if(total>=limit) break; let r=null; try{ r=await FileDB.get(it.fileId); }catch(_){}
    if(!r||!isTextExtractable(r.name)) continue; try{ const t=(await extractFileText(r)).replace(/\s+/g," ").slice(0,1500); out.push(`《${r.title||r.name}》 ${t}`); total+=t.length; }catch(_){}
  }
  return out.join("\n");
}
function hoBuildPrompt(periodKey,items,excerpts){
  const p=hoProfile(), groups=mjGroups();
  const duty=groups.map((g,i)=>`${i+1}. ${g.name}${(g.kw||[]).length?" (키워드: "+g.kw.join(", ")+")":""}${g.desc?" — "+g.desc:""}`).join("\n")||"(등록된 사무분장 없음)";
  const byG={}; items.forEach(it=>{ (byG[it.gid]=byG[it.gid]||[]).push(it); });
  const body=Object.entries(byG).map(([gid,rows])=>`[${hoGroupName(gid)}] ${rows.length}건\n`+rows.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(0,60).map(r=>`- ${r.date||"날짜없음"} (${r.label}) ${r.title}${r.status?" ["+r.status+"]":""}${r.body?" : "+r.body.replace(/\s+/g," ").slice(0,160):""}`).join("\n")).join("\n\n");
  return `당신은 지방자치단체 공무원의 인수인계서 작성을 돕는 행정 보조원입니다. 아래 자료는 ${p.dept||"담당 부서"} ${p.name||"담당자"}의 ${hoPeriodLabel(periodKey)} 업무 기록입니다.

[작성 지침]
- 한국 공문서체(개조식, ○·- 글머리)로 간결하게 정리합니다. 영어식 표현·외래어는 피합니다.
- 구성: ① 기간 총괄(3줄 이내) ② 담당업무별 추진 내용(사무분장 순서대로, 업무별 2~5줄) ③ 주요 성과·결정사항 ④ 미완료·계속 추진 사항(후임자가 이어서 할 일) ⑤ 유의사항·관계기관 협업 포인트
- 자료에 없는 사실·수치는 지어내지 말고, 보완이 필요하면 [확인 필요]로 표시합니다.
- 같은 사안이 여러 번 기록되면 하나로 묶고 진행 흐름(착수→진행→완료)이 보이게 씁니다.

[사무분장 — 담당업무]
${duty}

[${hoPeriodLabel(periodKey)} 업무 기록 — 총 ${items.length}건]
${body||"(기록 없음)"}
${excerpts?`\n[관련 문서 발췌]\n${excerpts}`:""}`;
}
function hoAIProviderLabel(){ const pref=loadGlobal("bigdata:aiProvider","auto"); const has=p=>!!(loadGlobal("bigdata:"+p+"Key","")||"").trim();
  const cur=pref!=="auto"&&has(pref)?pref:(has("gemini")?"gemini":has("claude")?"claude":has("openai")?"openai":""); return {gemini:"Gemini",claude:"Claude",openai:"ChatGPT(OpenAI)"}[cur]||"미설정"; }
function hoMatrixHTML(items){
  const s=hoState(), periods=hoPeriods(items,s.gran).slice(0,s.gran==="month"?12:s.gran==="quarter"?8:6).reverse();
  if(!periods.length) return "";
  const gids=[...mjGroups().map(g=>g.id),"_etc"].filter(gid=>items.some(it=>it.gid===gid));
  const cell=(gid,pk)=>items.filter(it=>it.gid===gid&&it.date&&hoPeriodKey(it.date,s.gran)===pk).length;
  return `<div class="ho-matrix-wrap"><table class="ho-matrix"><thead><tr><th>담당업무 ＼ ${s.gran==="month"?"월":s.gran==="quarter"?"분기":"연도"}</th>${periods.map(p=>`<th class="${p.key===s.period?"on":""}">${esc(hoPeriodLabel(p.key).replace(/^\d{4}년 /,s.gran==="year"?"":""))}</th>`).join("")}<th>계</th></tr></thead><tbody>
    ${gids.map(gid=>{ const tot=items.filter(it=>it.gid===gid).length; return `<tr><td class="ho-mg"><i style="background:${hoGroupColorOf(gid)}"></i>${esc(hoGroupName(gid))}</td>${periods.map(p=>{ const n=cell(gid,p.key); const on=p.key===s.period&&(s.group===gid||s.group==="all"); return `<td class="${n?"has":""} ${on?"on":""}"><button type="button" data-hocell="${esc(gid)}|${esc(p.key)}" ${n?"":"disabled"}>${n||"·"}</button></td>`; }).join("")}<td class="ho-tot">${tot}</td></tr>`; }).join("")}
  </tbody></table></div>`;
}
function hoDutyHTML(){
  const s=hoState(), groups=mjGroups(), src=loadGlobal(HO_SRC_KEY,"");
  return `<div class="rp-box ho-duty"><div class="rp-box-h" id="hoDutyHead" style="cursor:pointer;user-select:none"><b>📋 사무분장표 (담당업무 ${groups.length}개)</b><span class="hint-sm">나의업무 문서함의 업무 카드와 같은 목록 · 키워드로 기록을 업무별로 자동 분류</span><span style="margin-left:auto;font-weight:800;color:#6741a3">${s.dutyFold?"▾ 펼치기":"▴ 접기"}</span></div>
  ${s.dutyFold?"":`<div class="ho-duty-list">${groups.map((g,i)=>`<div class="ho-duty-row" style="border-left-color:${g.color}"><span class="ho-duty-no">${i+1}</span><div class="ho-duty-main"><b>${esc(g.name)}</b>${g.desc?`<div class="ho-duty-desc">${esc(g.desc)}</div>`:""}<div class="ho-duty-kw">키워드: ${(g.kw||[]).length?(g.kw||[]).map(k=>`<span>${esc(k)}</span>`).join(""):'<span class="dim">없음 — 업무명 단어로만 분류</span>'}</div></div><div class="ho-duty-act"><button type="button" class="ghost-btn" data-hokw="${g.id}" title="분류 키워드 입력(쉼표 구분)">키워드</button><button type="button" class="ghost-btn" data-hodesc="${g.id}" title="사무분장 내용(한 줄)">내용</button></div></div>`).join("")||'<div class="rp-empty">등록된 담당업무가 없습니다. 아래에 사무분장표를 붙여넣고 「줄 단위로 업무 등록」을 누르세요.</div>'}</div>
    <div class="ho-src"><div class="ho-src-h"><b>사무분장표 붙여넣기</b><span class="hint-sm">한 줄에 업무 하나 · 「업무명 | 키워드1, 키워드2」 형식이면 키워드까지 함께 등록</span><input type="file" id="hoSrcFile" accept=".txt,.md,.csv,.xlsx,.xls,.docx,.pdf" style="display:none"><button type="button" class="ghost-btn" id="hoSrcLoad">📂 파일에서 불러오기</button><button type="button" class="cta" id="hoSrcApply" style="font-size:11.5px;padding:5px 12px">줄 단위로 업무 등록</button></div>
    <textarea class="txt" id="hoSrcText" rows="5" placeholder="예)\nAI 화성 챌린지 공모전 기획·운영 | 챌린지, 공모전\nH-AIDA 산학연관 협력체계 운영 | H-AIDA, 정례회의">${esc(src)}</textarea></div>`}
  </div>`;
}
function hoAIBoxHTML(){
  const pref=loadGlobal("bigdata:aiProvider","auto"); const has=p=>!!(loadGlobal("bigdata:"+p+"Key","")||"").trim();
  const opt=(v,l)=>`<option value="${v}"${pref===v?" selected":""}>${l}</option>`;
  return `<div class="rp-box ho-ai"><div class="rp-box-h"><b>⚙ AI 요약 설정</b><span class="hint-sm">키는 현재 탭 메모리에만 보관하며 새로고침 시 삭제 · 요약 요청 시 기록 내용이 해당 회사 서버로 전송되므로 개인정보·비공개 자료는 제외하세요</span></div>
    <div class="ho-ai-grid">
      <label>사용할 AI<select class="sel" id="hoAiProv">${opt("auto","자동(저장된 키 순)")}${opt("gemini","Gemini (무료 키)")}${opt("claude","Claude (Anthropic)")}${opt("openai","ChatGPT (OpenAI)")}</select></label>
      <label>키 입력<input class="inp" id="hoAiKey" type="password" placeholder="AIza… / sk-ant-… / sk-… (접두어로 자동 구분)"></label>
      <label>모델(선택)<input class="inp" id="hoAiModel" placeholder="비우면 기본값 (gemini-flash-latest · claude-sonnet-4-6 · gpt-4o-mini)"></label>
      <div class="ho-ai-btns"><button type="button" class="cta" id="hoAiSave" style="font-size:11.5px;padding:6px 12px">저장</button><button type="button" class="ghost-btn" id="hoAiClear">키 모두 삭제</button></div>
    </div>
    <div class="hint-sm">저장된 키: Gemini ${has("gemini")?"✅":"—"} · Claude ${has("claude")?"✅":"—"} · ChatGPT ${has("openai")?"✅":"—"} &nbsp;|&nbsp; Gemini 무료 키: aistudio.google.com → Get API key</div>
  </div>`;
}
function hoHTML(){
  const s=hoState(), items=hoItems(), periods=hoPeriods(items,s.gran);
  if(!s.period||!periods.some(p=>p.key===s.period)) s.period=periods.length?periods[0].key:"";
  const cur=items.filter(it=>it.date&&hoPeriodKey(it.date,s.gran)===s.period), shown=s.group==="all"?cur:cur.filter(it=>it.gid===s.group);
  const undated=items.filter(it=>!it.date).length, sums=hoSummaries(), sum=sums[s.period];
  const gids=[...mjGroups().map(g=>g.id),"_etc"].filter(gid=>cur.some(it=>it.gid===gid));
  const docs=cur.filter(it=>it.isDoc).length, done=cur.filter(it=>it.done).length;
  const gbtn=(v,l)=>`<button type="button" class="ho-gran ${s.gran===v?"on":""}" data-hogran="${v}">${l}</button>`;
  return `<div class="view wrb-view ho-view">
    <div class="wrb-top"><div><h2>🤝 인수인계 <span>${items.length}</span></h2><p>사무분장표(담당업무) 기준으로 업무기록보드의 기록과 나의업무 문서함의 문서를 월별·분기별·연도별로 정리하고, 「요약정리」로 인수인계용 요약을 만듭니다.</p></div>
      <div class="wrb-actions"><button type="button" class="ghost-btn" id="hoAiToggle">${s.aiOpen?"⚙ 설정 닫기":"⚙ AI 설정 ("+hoAIProviderLabel()+")"}</button><button type="button" class="ghost-btn" id="hoProfileBtn">👤 담당자</button><button type="button" class="ghost-btn" id="hoExportMd">⬇ 인수인계서(.md)</button><button type="button" class="ghost-btn" id="hoExportDoc">⬇ 인수인계서(워드)</button></div></div>
    ${s.aiOpen?hoAIBoxHTML():""}
    ${hoDutyHTML()}
    <div class="wrb-toolbar ho-toolbar"><div class="ho-grans">${gbtn("month","월별")}${gbtn("quarter","분기별")}${gbtn("year","연도별")}</div>
      <select class="sel" id="hoPeriod" aria-label="기간">${periods.map(p=>`<option value="${esc(p.key)}"${p.key===s.period?" selected":""}>${esc(hoPeriodLabel(p.key))} (${p.count})</option>`).join("")||'<option value="">기록 없음</option>'}</select>
      <select class="sel" id="hoGroup" aria-label="담당업무"><option value="all">모든 담당업무</option>${gids.map(gid=>`<option value="${esc(gid)}"${s.group===gid?" selected":""}>${esc(hoGroupName(gid))} (${cur.filter(it=>it.gid===gid).length})</option>`).join("")}</select>
      <label class="ho-chk"><input type="checkbox" id="hoIncDocs" ${s.includeDocs?"checked":""}> 문서 내용 발췌 포함</label>
      <button type="button" class="cta" id="hoSummarize" ${s.busy||!s.period?"disabled":""} style="font-size:12px;padding:6px 14px;margin-left:auto">${s.busy?"⏳ 요약 중…":"✨ 요약정리"}</button>
    </div>
    <div class="ho-kpis"><div><b>${cur.length}</b><span>${esc(hoPeriodLabel(s.period))} 기록</span></div><div><b>${gids.length}</b><span>활동한 담당업무</span></div><div><b>${done}</b><span>완료 표시</span></div><div><b>${docs}</b><span>등록 문서</span></div><div><b>${Object.keys(sums).length}</b><span>저장된 요약</span></div>${undated?`<div class="dim"><b>${undated}</b><span>날짜 미지정(제외)</span></div>`:""}</div>
    ${hoMatrixHTML(items)}
    <div class="ho-cols">
      <div class="rp-box ho-list"><div class="rp-box-h"><b>🗂 ${esc(hoPeriodLabel(s.period))} 업무별 정리</b><span class="hint-sm">${shown.length}건 · 업무명을 누르면 기록이 펼쳐집니다</span><button type="button" class="wrb-inline" id="hoCopyAuto">자동 정리 복사</button></div>
        ${gids.filter(gid=>s.group==="all"||s.group===gid).map(gid=>{ const rows=shown.filter(it=>it.gid===gid).sort((a,b)=>String(b.date).localeCompare(String(a.date))); const open=s.openGroups.has(gid)||s.group===gid; const kinds={}; rows.forEach(r=>{kinds[r.label]=(kinds[r.label]||0)+1;});
          return `<div class="ho-g ${open?"open":""}"><button type="button" class="ho-g-head" data-hog="${esc(gid)}"><i style="background:${hoGroupColorOf(gid)}"></i><b>${esc(hoGroupName(gid))}</b><span class="ho-g-kinds">${Object.entries(kinds).map(([k,v])=>`${k} ${v}`).join(" · ")}</span><span class="ho-g-cnt">${rows.length}건</span><span>${open?"▴":"▾"}</span></button>
            ${open?`<div class="ho-g-rows">${rows.map(r=>`<div class="ho-r ${r.done?"done":""}"><span class="ho-r-d">${r.date?r.date.slice(5).replace("-","/"):"—"}</span><span class="ho-r-i">${r.icon}</span><span class="ho-r-t" title="${esc(r.body.slice(0,300))}">${esc(r.title)}</span><span class="ho-r-k">${esc(r.label)}${r.status?" · "+esc(r.status):""}</span>${r.isDoc?`<button type="button" class="ghost-btn" data-hodl="${esc(r.fileId)}" style="font-size:10px;padding:1px 6px">열기</button>`:""}</div>`).join("")||'<div class="rp-empty">기록 없음</div>'}</div>`:""}</div>`; }).join("")||'<div class="rp-empty">이 기간에는 기록이 없습니다. 대시보드·메모장·문서함에 쌓인 내용이 여기에 모입니다.</div>'}
      </div>
      <div class="rp-box ho-sum"><div class="rp-box-h"><b>✨ ${esc(hoPeriodLabel(s.period))} 요약정리</b>${sum?`<span class="hint-sm">${esc(sum.provider||"")}${sum.model?" · "+esc(sum.model):""} · ${new Date(sum.at||0).toLocaleDateString("ko-KR")}${sum.edited?" · 수정됨":""}</span>`:'<span class="hint-sm">아직 요약이 없습니다 — 「요약정리」를 누르세요</span>'}
          <span style="margin-left:auto;display:flex;gap:4px">${sum?`<button type="button" class="wrb-inline" id="hoSumEdit">${s.editSum?"저장":"수정"}</button><button type="button" class="wrb-inline" id="hoSumCopy">복사</button><button type="button" class="wrb-inline" id="hoSumDel">삭제</button>`:""}</span></div>
        ${s.editSum&&sum?`<textarea class="txt ho-sum-edit" id="hoSumText" rows="18">${esc(sum.text)}</textarea>`:sum?`<div class="ho-sum-body">${esc(sum.text)}</div>`:`<div class="ho-sum-body dim">${esc(hoAutoSummary(cur,s.period))}</div><div class="hint-sm" style="margin-top:8px">↑ AI 없이 만든 자동 정리입니다. AI 키를 저장하고 「요약정리」를 누르면 인수인계 형식(총괄·업무별 추진내용·성과·미완료·유의사항)으로 요약됩니다.</div>`}
      </div>
    </div>
    <div class="wrb-bottom">정리 기준: 담당업무 키워드가 기록 제목·내용에 포함되면 해당 업무로 분류, 없으면 「기타(미분류)」 · 요약은 기간별로 저장되어 인수인계서 내려받기에 그대로 들어갑니다.</div>
  </div>`;
}
async function hoRunSummary(){
  const s=hoState(); if(s.busy) return;
  if(!aiEnsureKey()){ s.aiOpen=true; rerender(); return; }
  const items=hoItems().filter(it=>it.date&&hoPeriodKey(it.date,s.gran)===s.period);
  if(!items.length){ alert("이 기간에는 요약할 기록이 없습니다."); return; }
  if(!confirm(`${hoPeriodLabel(s.period)} 기록 ${items.length}건을 ${hoAIProviderLabel()}(으)로 보내 요약합니다.\n개인정보·비공개 내용이 포함돼 있지 않은지 확인했으면 「확인」을 누르세요.`)) return;
  s.busy=true; rerender();
  try{
    const ex=s.includeDocs?await hoDocExcerpts(items,12000):"";
    const text=await askAI(hoBuildPrompt(s.period,items,ex));
    const all=hoSummaries(); all[s.period]={text,at:Date.now(),provider:hoAIProviderLabel(),model:"",edited:false}; hoSaveSummaries(all);
  }catch(e){ alert(e&&e.message==="NOKEY"?"AI 키가 없습니다. 「AI 설정」에서 키를 저장하세요.":"요약 실패: "+(e&&e.message||e)); }
  s.busy=false; s.editSum=false; rerender();
}
function hoExportText(){
  const p=hoProfile(), items=hoItems(), sums=hoSummaries(), groups=mjGroups(), today=localDateISO();
  const L=[]; L.push(`# 업무 인수인계서`); L.push(`- 작성일: ${today}`); L.push(`- 소속/직급/성명: ${[p.dept,p.title,p.name].filter(Boolean).join(" / ")||"[입력]"}`); if(p.phone) L.push(`- 연락처: ${p.phone}`); if(p.note) L.push(`- 비고: ${p.note}`);
  L.push("","## 1. 담당업무(사무분장)"); groups.forEach((g,i)=>L.push(`${i+1}. ${g.name}${g.desc?" — "+g.desc:""}`)); if(!groups.length) L.push("(등록된 담당업무 없음)");
  const sec=(gran,title)=>{ const ps=hoPeriods(items,gran); if(!ps.length) return; L.push("",`## ${title}`); ps.forEach(pk=>{ const rows=items.filter(it=>it.date&&hoPeriodKey(it.date,gran)===pk.key); L.push("",`### ${hoPeriodLabel(pk.key)} (${rows.length}건)`); const sm=sums[pk.key]; L.push(sm?sm.text:hoAutoSummary(rows,pk.key)); }); };
  sec("year","2. 연도별 추진 내용"); sec("quarter","3. 분기별 추진 내용"); sec("month","4. 월별 추진 내용");
  const docs=items.filter(it=>it.isDoc); if(docs.length){ L.push("","## 5. 관련 문서 목록 (나의업무 문서함)"); [...groups.map(g=>g.id),"_etc"].forEach(gid=>{ const ds=docs.filter(d=>d.gid===gid); if(!ds.length) return; L.push(`- ${hoGroupName(gid)}`); ds.sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(d=>L.push(`  - ${d.date||"—"} ${d.title}${d.size?" ("+fmtBytes(d.size)+")":""}`)); }); }
  return L.join("\n");
}
function hoDownload(kind){
  const txt=hoExportText(), p=hoProfile(), name=`인수인계서_${p.name||"담당자"}_${localDateISO()}`;
  if(kind==="md"){ const url=URL.createObjectURL(new Blob(["﻿"+txt],{type:"text/markdown;charset=utf-8"})); const a=document.createElement("a"); a.href=url; a.download=name+".md"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000); return; }
  const html=txt.split("\n").map(l=>{ if(/^# /.test(l)) return `<h1>${esc(l.slice(2))}</h1>`; if(/^## /.test(l)) return `<h2>${esc(l.slice(3))}</h2>`; if(/^### /.test(l)) return `<h3>${esc(l.slice(4))}</h3>`; return `<p style="margin:0 0 2pt;white-space:pre-wrap">${esc(l)||"&nbsp;"}</p>`; }).join("");
  const doc=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>body{font-family:'맑은 고딕',sans-serif;font-size:11pt;line-height:1.5}h1{font-size:18pt;text-align:center}h2{font-size:14pt;margin-top:14pt}h3{font-size:12pt;margin-top:10pt}</style></head><body>${html}</body></html>`;
  const url=URL.createObjectURL(new Blob(["﻿"+doc],{type:"application/msword;charset=utf-8"})); const a=document.createElement("a"); a.href=url; a.download=name+".doc"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function bindHandoverTab(){
  const s=hoState();
  if(s.files===null){ s.files=[]; FileDB.all().then(all=>{ const mine=all.filter(r=>r.ws===wsCurrent()&&r.folder===MJ_FOLDER).map(r=>({id:r.id,name:r.name,title:r.title,size:r.size,addedAt:r.addedAt,groupId:r.groupId})); if(state.ho===s){ s.files=mine; if(state.tab==="takeover") rerender(); } }).catch(()=>{}); }
  document.querySelectorAll("[data-hogran]").forEach(b=>b.onclick=()=>{ s.gran=b.dataset.hogran; s.period=""; s.group="all"; rerender(); });
  const per=$("hoPeriod"); if(per) per.onchange=()=>{ s.period=per.value; s.group="all"; s.editSum=false; rerender(); };
  const grp=$("hoGroup"); if(grp) grp.onchange=()=>{ s.group=grp.value; rerender(); };
  const inc=$("hoIncDocs"); if(inc) inc.onchange=()=>{ s.includeDocs=inc.checked; };
  document.querySelectorAll("[data-hog]").forEach(b=>b.onclick=()=>{ const g=b.dataset.hog; if(s.openGroups.has(g)) s.openGroups.delete(g); else s.openGroups.add(g); rerender(); });
  document.querySelectorAll("[data-hocell]").forEach(b=>b.onclick=()=>{ const [gid,pk]=b.dataset.hocell.split("|"); s.period=pk; s.group=gid; s.editSum=false; rerender(); });
  document.querySelectorAll("[data-hodl]").forEach(b=>b.onclick=async()=>{ try{ const r=await FileDB.get(b.dataset.hodl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(_){ alert("문서를 열지 못했습니다."); } });
  const sm=$("hoSummarize"); if(sm) sm.onclick=hoRunSummary;
  const ca=$("hoCopyAuto"); if(ca) ca.onclick=async()=>{ const items=hoItems().filter(it=>it.date&&hoPeriodKey(it.date,s.gran)===s.period); const t=`【${hoPeriodLabel(s.period)} 업무 정리】\n`+hoAutoSummary(items,s.period); try{ await navigator.clipboard.writeText(t); }catch(_){ fallbackCopy(t); } ca.textContent="✓ 복사됨"; };
  const se=$("hoSumEdit"); if(se) se.onclick=()=>{ if(s.editSum){ const ta=$("hoSumText"); const all=hoSummaries(); if(ta&&all[s.period]){ all[s.period].text=ta.value; all[s.period].edited=true; all[s.period].at=Date.now(); hoSaveSummaries(all); } s.editSum=false; } else s.editSum=true; rerender(); };
  const sc=$("hoSumCopy"); if(sc) sc.onclick=async()=>{ const t=(hoSummaries()[s.period]||{}).text||""; try{ await navigator.clipboard.writeText(t); }catch(_){ fallbackCopy(t); } sc.textContent="✓ 복사됨"; };
  const sd=$("hoSumDel"); if(sd) sd.onclick=()=>{ if(!confirm("저장된 요약을 삭제할까요?")) return; const all=hoSummaries(); delete all[s.period]; hoSaveSummaries(all); s.editSum=false; rerender(); };
  const ta=$("hoSumText"); if(ta) ta.onkeydown=e=>e.stopPropagation();
  // 사무분장
  const dh=$("hoDutyHead"); if(dh) dh.onclick=()=>{ s.dutyFold=!s.dutyFold; rerender(); };
  document.querySelectorAll("[data-hokw]").forEach(b=>b.onclick=()=>{ const gs=mjGroups(); const g=gs.find(x=>x.id===b.dataset.hokw); if(!g) return; const v=prompt(`「${g.name}」 분류 키워드 (쉼표로 구분)\n기록 제목·내용에 이 단어가 있으면 이 업무로 분류됩니다.`,(g.kw||[]).join(", ")); if(v===null) return; g.kw=v.split(/[,，]/).map(x=>x.trim()).filter(Boolean); mjSaveGroups(gs); rerender(); });
  document.querySelectorAll("[data-hodesc]").forEach(b=>b.onclick=()=>{ const gs=mjGroups(); const g=gs.find(x=>x.id===b.dataset.hodesc); if(!g) return; const v=prompt(`「${g.name}」 사무분장 내용(한 줄)`,g.desc||""); if(v===null) return; g.desc=v.trim(); mjSaveGroups(gs); rerender(); });
  const st=$("hoSrcText"); if(st){ st.onkeydown=e=>e.stopPropagation(); st.onblur=()=>saveGlobal(HO_SRC_KEY,st.value); }
  const sl=$("hoSrcLoad"), sf=$("hoSrcFile"); if(sl&&sf){ sl.onclick=()=>sf.click(); sf.onchange=async e=>{ const f=e.target.files[0]; sf.value=""; if(!f) return; try{ const ext=(f.name.split(".").pop()||"").toLowerCase(); let t=""; if(["xls","xlsx"].includes(ext)){ const m=await XLImport.readFile(f); t=(m||[]).map(r=>r.filter(x=>x!=null&&String(x).trim()).join(" ")).join("\n"); } else if(["pdf","docx"].includes(ext)) t=await readDocFile(f); else t=await f.text(); if(st){ st.value=t; saveGlobal(HO_SRC_KEY,t); } }catch(err){ alert("파일을 읽지 못했습니다: "+(err&&err.message||err)); } }; }
  const sa=$("hoSrcApply"); if(sa) sa.onclick=()=>{ const lines=((st&&st.value)||"").split(/\r?\n/).map(l=>l.replace(/^[\s\d]*[.)\-·○□■▪]\s*/,"").trim()).filter(l=>l.length>=2); if(!lines.length){ alert("등록할 줄이 없습니다."); return; }
    const gs=mjGroups(); let added=0; lines.forEach(l=>{ const [nm,kw]=l.split("|").map(x=>(x||"").trim()); if(!nm) return; const ex=gs.find(g=>g.name===nm); if(ex){ if(kw) ex.kw=[...new Set([...(ex.kw||[]),...kw.split(/[,，]/).map(x=>x.trim()).filter(Boolean)])]; return; } gs.push({id:"g_"+uid(),name:nm,color:MEMBER_COLORS[gs.length%MEMBER_COLORS.length],kw:kw?kw.split(/[,，]/).map(x=>x.trim()).filter(Boolean):[]}); added++; });
    if(!confirm(`담당업무 ${added}개를 새로 등록합니다. (이미 있는 이름은 키워드만 보강)\n나의업무 문서함의 업무 카드에도 함께 나타납니다.`)) return; mjSaveGroups(gs); rerender(); };
  // AI 설정·담당자·내보내기
  const at=$("hoAiToggle"); if(at) at.onclick=()=>{ s.aiOpen=!s.aiOpen; rerender(); };
  const ak=$("hoAiSave"); if(ak) ak.onclick=()=>{ const prov=$("hoAiProv").value, key=($("hoAiKey").value||"").trim(), model=($("hoAiModel").value||"").trim(); saveGlobal("bigdata:aiProvider",prov);
    if(key){ const p=/^sk-ant/.test(key)?"claude":/^sk-/.test(key)?"openai":/^AIza/.test(key)?"gemini":(prov==="auto"?"":prov); if(!p){ alert("키 종류를 알 수 없습니다. 「사용할 AI」를 지정한 뒤 저장하세요."); return; } saveGlobal("bigdata:"+p+"Key",key); if(model) saveGlobal("bigdata:"+p+"Model",model); }
    else if(model&&prov!=="auto") saveGlobal("bigdata:"+prov+"Model",model);
    rerender(); };
  const ac=$("hoAiClear"); if(ac) ac.onclick=()=>{ if(!confirm("저장된 AI 키(Gemini·Claude·ChatGPT)를 모두 삭제할까요?")) return; ["gemini","claude","openai"].forEach(p=>saveGlobal("bigdata:"+p+"Key","")); rerender(); };
  const pb=$("hoProfileBtn"); if(pb) pb.onclick=()=>{ const p=hoProfile(); const dept=prompt("소속 (예: AI스마트전략실 AI전략팀)",p.dept||""); if(dept===null) return; const title=prompt("직급",p.title||""); if(title===null) return; const name=prompt("성명",p.name||""); if(name===null) return; const phone=prompt("연락처",p.phone||""); if(phone===null) return; saveGlobal(HO_PROFILE_KEY,{...p,dept:dept.trim(),title:title.trim(),name:name.trim(),phone:phone.trim()}); rerender(); };
  const em=$("hoExportMd"); if(em) em.onclick=()=>hoDownload("md");
  const ed=$("hoExportDoc"); if(ed) ed.onclick=()=>hoDownload("doc");
}
function workRecordBoardState(){
  if(!state.wrb||state.wrb.ws!==wsCurrent()) state.wrb={ws:wsCurrent(),q:"",mode:"all",kind:"all",month:"all",status:"all",sort:"newest",onlyStar:false,allOpen:false,open:new Set(),scroll:0};
  return state.wrb;
}
function workRecordStarred(){ const a=loadGlobal("bigdata:workRecordStars",[]); return new Set(Array.isArray(a)?a:[]); }
function workRecordIsDone(r){ return /완료|종료|처리완료|실행완료/.test(r.status||""); }
function workRecordFiltered(records){
  const s=workRecordBoardState(), stars=workRecordStarred();
  const q=s.q.trim().toLocaleLowerCase(), words=q.split(/\s+/).filter(Boolean);
  const list=records.filter(r=>{
    if(s.kind!=="all"&&r.kind!==s.kind) return false;
    if(s.month!=="all"&&r.month!==s.month) return false;
    if(s.onlyStar&&!stars.has(r.key)) return false;
    if(s.status==="done"&&!workRecordIsDone(r)) return false;
    if(s.status==="active"&&workRecordIsDone(r)) return false;
    const body=[r.body,(r.files||[]).map(f=>f.name||"").join(" ")].join(" ");
    const hay=(s.mode==="title"?r.title:s.mode==="body"?body:[r.title,body,r.label,r.status].join(" ")).toLocaleLowerCase();
    return words.every(w=>hay.includes(w));
  });
  list.sort((a,b)=>{
    if(s.sort==="title") return (a.title||"").localeCompare(b.title||"","ko");
    const cmp=String(a.date||a.month||"").localeCompare(String(b.date||b.month||""))||String(a.time||"").localeCompare(String(b.time||""));
    if(a.month==="undated"&&b.month!=="undated") return 1;
    if(b.month==="undated"&&a.month!=="undated") return -1;
    return s.sort==="oldest"?cmp:-cmp;
  });
  return list;
}
function workRecordDetailHTML(r){
  const s=workRecordBoardState(), idx=s.records.findIndex(x=>x.key===r.key);
  const owners=Array.isArray(r.owners)?r.owners.map(x=>typeof x==="string"?(TEAM.find(t=>t.id===x)||{name:x}).name:String(x.name||x)).filter(Boolean).join(", "):String(r.owners||"");
  const files=Array.isArray(r.files)?r.files:[];
  return `<section class="wrb-detail" id="wrb-detail-${idx}" aria-label="${esc(r.title)} 상세">
    <div class="wrb-detail-head"><span class="wrb-kind">${esc(r.label)}</span><b>${esc(r.title)}</b><span class="wrb-detail-date">${esc(r.date|| (r.month!=="undated"?r.month:"날짜 미지정"))}${r.time?" · "+esc(r.time):""}</span></div>
    ${owners?`<div class="wrb-meta">담당 · ${esc(owners)}</div>`:""}
    ${r.status?`<div class="wrb-meta">상태 · ${esc(r.status)}</div>`:""}
    <div class="wrb-body">${esc(r.body||"등록된 상세 내용이 없습니다.")}</div>
    ${files.length?`<div class="wrb-files">${files.map((f,i)=>`<button type="button" class="ghost-btn" data-wrbfile="${idx}|${i}">📎 ${esc(f.name||"첨부파일")}</button>`).join("")}</div>`:""}
    <div class="wrb-detail-foot">${workRecordCanOpenSource(r)?`<button type="button" class="ghost-btn" data-wrbsource="${idx}">↗ 원본에서 보기·수정</button>`:""}<button type="button" class="ghost-btn" data-wrbcopy="${idx}">내용 복사</button><button type="button" class="ghost-btn" data-wrbclose="${idx}">접기 ▲</button></div>
  </section>`;
}
function workRecordCanOpenSource(r){return ["schedule","daily","entry","weekly","memo","todo","longtodo","notice","weekmemo","hourtodo","teamnotice","teamtask","diary"].includes((r.ref||{}).type||r.kind);}
function workRecordListHTML(records){
  const s=workRecordBoardState(), list=workRecordFiltered(records), stars=workRecordStarred();
  s.filtered=list;
  const groups=new Map();
  list.forEach(r=>{ const key=r.month||"undated"; if(!groups.has(key)) groups.set(key,[]); groups.get(key).push(r); });
  return list.length?[...groups].map(([mk,rs])=>{
    const label=mk==="undated"?"날짜 미지정":`${mk.slice(0,4)}년 ${Number(mk.slice(5,7))}월`;
    return `<section class="wrb-month"><div class="wrb-month-head">${label}<span>${rs.length}건</span></div><div class="wrb-grid">${rs.map(r=>{
      const idx=s.records.findIndex(x=>x.key===r.key), open=s.allOpen||s.open.has(r.key), starred=stars.has(r.key);
      const d=r.date?`${Number(r.date.slice(5,7))}/${Number(r.date.slice(8,10))}`:"—";
      return `<div class="wrb-item ${open?"is-open":""} ${workRecordIsDone(r)?"is-done":""}">
        <button type="button" class="wrb-record" data-wrbopen="${idx}" aria-expanded="${open}" aria-controls="wrb-detail-${idx}" title="${esc(r.label+" · "+r.title)}"><span class="wrb-icon" aria-hidden="true">${r.icon||"📝"}</span><span class="wrb-record-title">${esc(r.title)}</span><span class="wrb-date">${d}</span></button>
        <button type="button" class="wrb-star ${starred?"on":""}" data-wrbstar="${idx}" aria-label="${esc(r.title)} 중요 표시" aria-pressed="${starred}" title="중요 표시">${starred?"★":"☆"}</button>
      </div>${open?workRecordDetailHTML(r):""}`;
    }).join("")}</div></section>`;
  }).join(""):`<div class="wrb-empty">${records.length?"조건에 맞는 기록이 없습니다. 검색어 또는 필터를 바꿔 보세요.":"아직 기록이 없습니다. 대시보드에서 일정·업무·메모를 작성하면 여기에 모입니다."}</div>`;
}
function workRecordBoardHTML(){
  const s=workRecordBoardState();
  const records=workRecordCollect();
  // 달력 첨부파일은 IndexedDB에서 비동기로 조회합니다.
  if(s.fileRecords&&s.fileWs===wsCurrent()) records.push(...s.fileRecords);
  s.records=records;
  const list=workRecordFiltered(records), kinds=new Map(), months=new Set();
  records.forEach(r=>{ if(!kinds.has(r.kind)) kinds.set(r.kind,{label:r.label,icon:r.icon,count:0}); kinds.get(r.kind).count++; months.add(r.month||"undated"); });
  const opt=(v,l,cur)=>`<option value="${esc(v)}"${cur===v?" selected":""}>${esc(l)}</option>`;
  return `<div class="view wrb-view">
    <div class="wrb-top"><div><h2>🗂️ 업무기록보드 <span>${records.length}</span></h2><p>대시보드에 쌓인 모든 기록 · 항목을 누르면 전체 내용이 펼쳐집니다.</p></div><div class="wrb-actions"><button type="button" class="ghost-btn" id="wrbRefresh">↻ 새로고침</button><button type="button" class="ghost-btn" id="wrbExport">⬇ 기록 내려받기</button></div></div>
    <div class="wrb-toolbar">
      <div class="wrb-search"><select id="wrbMode" class="sel" aria-label="검색 범위">${opt("all","제목+내용",s.mode)}${opt("title","제목 검색",s.mode)}${opt("body","내용 검색",s.mode)}</select><input id="wrbQ" class="inp" aria-label="업무기록 검색" placeholder="모든 업무기록 검색" value="${esc(s.q)}"><button type="button" id="wrbClear" class="ghost-btn" title="검색 초기화" aria-label="검색 초기화">×</button></div>
      <select id="wrbMonth" class="sel" aria-label="기록 기간">${opt("all","전체 기간",s.month)}${[...months].filter(m=>m!=="undated").sort().reverse().map(m=>opt(m,`${m.slice(0,4)}년 ${Number(m.slice(5,7))}월`,s.month)).join("")}${months.has("undated")?opt("undated","날짜 미지정",s.month):""}</select>
      <select id="wrbKind" class="sel" aria-label="기록 분류">${opt("all","모든 분류",s.kind)}${[...kinds].map(([k,v])=>opt(k,`${v.icon||""} ${v.label} (${v.count})`,s.kind)).join("")}</select>
      <select id="wrbStatus" class="sel" aria-label="완료 상태">${opt("all","전체 상태",s.status)}${opt("active","미완료",s.status)}${opt("done","완료",s.status)}</select>
      <select id="wrbSort" class="sel" aria-label="정렬">${opt("newest","최신순",s.sort)}${opt("oldest","오래된순",s.sort)}${opt("title","제목순",s.sort)}</select>
    </div>
    <div class="rp-box wrb-panel"><div class="rp-box-h"><b>📁 업무기록 목록</b><span id="wrbCount">${list.length} / ${records.length}</span><button type="button" id="wrbStarOnly" class="wrb-inline ${s.onlyStar?"on":""}" aria-pressed="${s.onlyStar}">☆ 중요 기록</button><button type="button" id="wrbExpandAll" class="wrb-inline">${s.allOpen?"모두 접기 ▲":"모두 펼치기 ▾"}</button><button type="button" id="wrbReset" class="wrb-inline">필터 초기화</button></div>
      <div class="wrb-scroll" id="wrbScroll" tabindex="0" aria-label="월별 업무기록 목록">${workRecordListHTML(records)}</div>
      <div class="wrb-bottom">일정·일일동향·추진현황·단기/장기 리스트·주간업무·공지·메모·첨부파일을 자동으로 모아 보여 줍니다.</div>
    </div>
  </div>`;
}
function workRecordRebuildList(){
  const s=workRecordBoardState(), box=$("wrbScroll"); if(!box) return;
  box.innerHTML=workRecordListHTML(s.records); box.scrollTop=s.scroll||0;
  const count=$("wrbCount"); if(count) count.textContent=s.filtered.length+" / "+s.records.length;
  bindWorkRecordItems();
}
function bindWorkRecordItems(){
  const s=workRecordBoardState(), byIndex=i=>s.records[Number(i)], box=$("wrbScroll");
  if(box) box.onscroll=()=>s.scroll=box.scrollTop;
  document.querySelectorAll("[data-wrbopen]").forEach(b=>b.onclick=()=>{ const r=byIndex(b.dataset.wrbopen); if(!r) return; if(s.allOpen){s.allOpen=false; s.open=new Set(s.filtered.map(x=>x.key));} if(s.open.has(r.key)) s.open.delete(r.key); else s.open.add(r.key); workRecordRebuildList(); const all=$("wrbExpandAll"); if(all) all.textContent="모두 펼치기 ▾"; });
  document.querySelectorAll("[data-wrbclose]").forEach(b=>b.onclick=()=>{ const r=byIndex(b.dataset.wrbclose); if(s.allOpen){s.allOpen=false;s.open=new Set(s.filtered.map(x=>x.key));} s.open.delete(r.key); workRecordRebuildList(); const all=$("wrbExpandAll"); if(all) all.textContent="모두 펼치기 ▾"; });
  document.querySelectorAll("[data-wrbstar]").forEach(b=>b.onclick=()=>{ const r=byIndex(b.dataset.wrbstar), stars=workRecordStarred(); if(stars.has(r.key)) stars.delete(r.key); else stars.add(r.key); saveGlobal("bigdata:workRecordStars",[...stars]); workRecordRebuildList(); });
  document.querySelectorAll("[data-wrbcopy]").forEach(b=>b.onclick=async()=>{ const r=byIndex(b.dataset.wrbcopy), txt=[r.title,r.date,r.body].filter(Boolean).join("\n"); try{await navigator.clipboard.writeText(txt);}catch(_){fallbackCopy(txt);} b.textContent="✓ 복사됨"; });
  document.querySelectorAll("[data-wrbfile]").forEach(b=>b.onclick=async()=>{ const [ri,fi]=b.dataset.wrbfile.split("|"), r=byIndex(ri), f=(r.files||[])[Number(fi)]; try{ const full=f.dataUrl?f:await FileDB.get(f.id); if(full&&full.dataUrl) downloadDataURL(full.dataUrl,full.name||f.name); else alert("첨부파일을 찾을 수 없습니다."); }catch(_){alert("첨부파일을 열지 못했습니다.");} });
  document.querySelectorAll("[data-wrbsource]").forEach(b=>b.onclick=()=>workRecordOpenSource(byIndex(b.dataset.wrbsource)));
}
function bindWorkRecordBoard(){
  const s=workRecordBoardState(); bindWorkRecordItems();
  const query=$("wrbQ"); if(query) query.oninput=()=>{ s.q=query.value; s.scroll=0; workRecordRebuildList(); };
  [["wrbMode","mode"],["wrbMonth","month"],["wrbKind","kind"],["wrbStatus","status"],["wrbSort","sort"]].forEach(([id,key])=>{const el=$(id);if(el) el.onchange=()=>{s[key]=el.value;s.scroll=0;workRecordRebuildList();};});
  const clear=$("wrbClear"); if(clear) clear.onclick=()=>{s.q="";query.value="";s.scroll=0;workRecordRebuildList();query.focus();};
  const reset=$("wrbReset"); if(reset) reset.onclick=()=>{state.wrb=null;rerender();};
  const star=$("wrbStarOnly"); if(star) star.onclick=()=>{s.onlyStar=!s.onlyStar;star.classList.toggle("on",s.onlyStar);star.setAttribute("aria-pressed",String(s.onlyStar));s.scroll=0;workRecordRebuildList();};
  const expand=$("wrbExpandAll"); if(expand) expand.onclick=()=>{s.allOpen=!s.allOpen;if(!s.allOpen)s.open.clear();expand.textContent=s.allOpen?"모두 접기 ▲":"모두 펼치기 ▾";workRecordRebuildList();};
  const refresh=$("wrbRefresh"); if(refresh) refresh.onclick=()=>{delete s.fileRecords;rerender();};
  const dl=$("wrbExport"); if(dl) dl.onclick=()=>{ const rows=workRecordFiltered(s.records);const txt=rows.map(r=>["【"+r.label+"】 "+r.title,r.date|| (r.month==="undated"?"날짜 미지정":r.month),r.status?"상태: "+r.status:"",r.body,(r.files||[]).length?"첨부: "+r.files.map(f=>f.name).join(", "):""].filter(Boolean).join("\n")).join("\n\n━━━━━━━━━━━━━━━━━━━━\n\n"); const url=URL.createObjectURL(new Blob(["\ufeff"+txt],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="업무기록보드_"+localDateISO(new Date())+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); };
  if(!s.loadingFiles&&typeof workRecordFiles==="function"){
    s.loadingFiles=true; const ws=wsCurrent();
    workRecordFiles().then(rows=>{s.loadingFiles=false;if(state.wrb===s&&wsCurrent()===ws){const changed=JSON.stringify(rows)!==JSON.stringify(s.fileRecords||[]);s.fileRecords=rows;s.fileWs=ws;if(changed&&state.tab==="handover")rerender();}}).catch(()=>{s.loadingFiles=false;});
  }
  const sc=$("wrbScroll");if(sc)sc.scrollTop=s.scroll||0;
}
function workRecordOpenSource(r){
  if(!r) return;
  const ref=r.ref||{}, type=ref.type||r.kind; if(type==="diary"&&typeof diaryOpenRecord==="function"){diaryOpenRecord(ref.id);return;}
  if((type==="teamnotice"||type==="teamtask")&&typeof tmbOpenRecord==="function"){tmbOpenRecord(type,ref.id);return;}
  const mk=r.sourceMonth||ref.sourceMonth;
  if(mk&&/^\d{4}-\d{2}$/.test(mk)&&mk!==state.month){persist();state.month=mk;loadMonth(mk);}
  state.tab="dashboard"; state.modal=null;
  let target="#dash-blocks";
  if(type==="schedule"||type==="schedules"){
    const x=(state.data.schedules||[]).find(x=>x.id===ref.id);
    if(x&&x.teamTaskId&&typeof tmbOpenRecord==="function"){tmbOpenRecord("teamtask",x.teamTaskId);return;}
    if(x)state.modal={...x,kind:"schedule",editId:x.id,srcMonth:state.month};
  }else if(type==="daily"||type==="dailies"){
    const x=(state.data.dailies||[]).find(x=>x.id===ref.id);
    if(x)state.modal={...x,kind:"daily",editId:x.id,srcMonth:state.month};
  }else if(type==="entry"||type==="entries"){
    const x=(state.data.entries||[]).find(x=>x.id===ref.id);
    if(x)state.modal={...x,kind:"entry",editId:x.id,srcMonth:state.month};
  }else if(type==="weekly"){const x=(state.data.weeklies||[]).find(x=>x.id===ref.id);if(x)state.modal={...x,kind:"weekly",editId:x.id,srcMonth:state.month};
  }else if(type==="notice"){state.noticeOpenId=ref.id;target=".notice-side";
  }else if(type==="memo"||type==="note"||type==="notepad"){state.tab="notepad";const n=loadNotes().find(x=>x.id===ref.id);if(n){state.np2EditId=n.id;state.np2Title=n.title||"";state.np2Body=n.body||"";state.np2Size=Number(n.size)||15;state.np2Color=n.tcolor||"#15212e";}target="#np2Card";
  }else if(type==="short"||type==="todo"||type==="mytodo"){target="#dbTodoBox";
  }else if(type==="long"||type==="longtodo"){target="#dbLongBox";
  }else if(type==="weekboard"||type==="weekmemo"||type==="weektask"){state.wbMonday=ref.week||ref.key;target='.wb-wrap';
  }else if(type==="daynote"||type==="datefile"){state.modal={kind:"datenote",date:r.date};
  }else if(type==="hourtodo"||type==="todosched"){state.todoDate=r.date||null;target=".side-card";}
  rerender();
  if(!state.modal)setTimeout(()=>{const el=document.querySelector(target)||document.querySelector("#main");if(el)el.scrollIntoView({behavior:"smooth",block:"start"});},30);
}
function tmbNormalizeTask(t){
  if(!t||typeof t!=='object'||Array.isArray(t))return null;
  const priorities=['긴급','높음','보통','낮음'];
  return {...t,title:String(t.title||''),body:String(t.body||''),status:TMB_STATES.includes(t.status)?t.status:'요청',priority:priorities.includes(t.priority)?t.priority:'보통',project:String(t.project||''),tags:Array.isArray(t.tags)?t.tags.map(String):[],checklist:Array.isArray(t.checklist)?t.checklist.filter(x=>x&&typeof x==='object').map((x,i)=>({...x,id:x.id||'check_'+t.id+'_'+i,text:String(x.text||''),done:!!x.done})):[],links:Array.isArray(t.links)?t.links.filter(x=>x&&typeof x==='object').map((x,i)=>({...x,id:x.id||'link_'+t.id+'_'+i,title:String(x.title||''),url:String(x.url||'')})):[],comments:Array.isArray(t.comments)?t.comments:[],activity:Array.isArray(t.activity)?t.activity:[]};
}
function tmbLoad(){ const d=loadGlobal(TMB_KEY,null)||{}; return {...d,version:2,notices:Array.isArray(d.notices)?d.notices.filter(x=>x&&typeof x==='object'):[],tasks:Array.isArray(d.tasks)?d.tasks.map(tmbNormalizeTask).filter(Boolean):[],roles:d.roles&&typeof d.roles==='object'&&!Array.isArray(d.roles)?d.roles:{}}; }
function tmbSave(d, sync=false){ const next={...d,version:2,tasks:(Array.isArray(d.tasks)?d.tasks:[]).map(tmbNormalizeTask).filter(Boolean)}; saveGlobal(TMB_KEY,next); if(sync) tmbSyncCalendar(next.tasks); if(typeof tmbLivePublish==='function')tmbLivePublish('team'); if(typeof roomSchedulePush==='function')roomSchedulePush(); }
function tmbSafeReferenceUrl(raw){try{const u=new URL(String(raw||'').trim());return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}}
function tmbStatusLabel(status){return status==='완료'?'처리완료':status;}
function tmbRole(member,d=tmbLoad()){ return d.roles[member?.id] || ((member?.title||'').includes('과장')?'과장':(member?.title||'').includes('팀장')?'팀장':'주무관'); }
function tmbUser(){ const member=TEAM.find(x=>x.id===state.me); return member?{id:member.id,name:member.name,role:tmbRole(member)}:null; }
function tmbResetView(){ if(_tmbView.workspace!==wsCurrent()) _tmbView={workspace:wsCurrent(),q:'',owner:'',status:'',composer:null,detail:null,noticeEdit:null,noticeDraft:null,memberForm:false}; }
function tmbStamp(ts){ if(!ts)return '—'; const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }
function tmbDate(ds){ return ds?String(ds).replace(/-/g,'.'):'미정'; }
function tmbLate(t){ return t.status!=='완료'&&!!t.due&&t.due<localDateISO(new Date()); }
function tmbStateClass(s){ return s==='불가'?'blocked':s==='완료'?'done':s==='진행중'?'progress':s==='확인'?'seen':'request'; }
function tmbAuthor(u){ return {authorId:u.id,authorName:u.name,authorRole:u.role,workspaceId:wsCurrent(),workspaceName:wsLabel(wsCurrent())}; }
function tmbCanManage(t,u=tmbUser()){return !!u&&(u.role==='팀장'||u.id===t.authorId);}
function tmbOptions(selected){return TEAM.map(x=>`<option value="${esc(x.id)}" ${x.id===selected?'selected':''}>${esc(x.name)} · ${esc(x.title||'주무관')}</option>`).join('');}
function tmbSyncCalendar(tasks){
  // 전월/다음 달 변경도 같은 팀 업무 식별자로 정리하여 중복 등록을 막는다.
  const months=new Set([...(store.get('bigdata:months',[])||[]),state.month]);
  tasks.forEach(t=>{if(t.calendarLinked&&t.date)months.add(t.date.slice(0,7));});
  const idx=new Set(store.get('bigdata:months',[])||[]);
  try{const prefix=wsKey('bigdata:report:');for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(prefix)&&/^\d{4}-\d{2}$/.test(k.slice(prefix.length))){months.add(k.slice(prefix.length));idx.add(k.slice(prefix.length));}}}catch(_){}
  for(const mk of [...months].filter(m=>/^\d{4}-\d{2}$/.test(m)).sort()){
    const existing=mk===state.month?state.data:store.get('bigdata:report:'+mk,null);
    const relevant=tasks.filter(t=>t.calendarLinked&&t.date&&t.date.slice(0,7)===mk);
    if(!existing&&!relevant.length)continue;
    const prevKey=[...idx].filter(m=>m<mk).sort().pop();
    const prev=prevKey?(prevKey===state.month?state.data:store.get('bigdata:report:'+prevKey,null)):null;
    const inherited=k=>JSON.parse(JSON.stringify(prev?.[k]||[]));
    const md=existing||{core:inherited('core'),sub:inherited('sub'),entries:inherited('entries'),directives:inherited('directives'),reportExtras:inherited('reportExtras'),dailies:[],weeklies:[],schedules:[],memos:[],bizTasks:[],dayNotes:{}};
    md.schedules=(md.schedules||[]).filter(s=>!s.teamTaskId);
    relevant.forEach(t=>md.schedules.push({id:'tmb_sched_'+t.id,teamTaskId:t.id,date:t.date,time:t.time||'',title:t.title,type:'팀업무',note:`[팀업무관리] 담당: ${t.assigneeName||nameOf(t.assignee)} · 상태: ${t.status}\n${t.body||''}${t.due?'\n기한: '+t.due:''}`,owners:[t.assignee],createdBy:t.authorId,private:false,seriesId:''}));
    store.set('bigdata:report:'+mk,md);idx.add(mk);if(mk===state.month)state.data=md;
  }
  state.months=[...idx].sort().reverse();store.set('bigdata:months',state.months);
}
function tmbLegacyFilesHTML(m){return (Array.isArray(m.files)?m.files:[]).filter(f=>f&&f.id).map(f=>`<button type="button" class="tmb-legacy-file" data-tmb-legacy-file="${esc(f.id)}">📎 ${esc(f.name||'첨부파일')}</button>`).join('');}
function tmbBindLegacyFiles(root){root.querySelectorAll('[data-tmb-legacy-file]').forEach(b=>b.onclick=async()=>{try{const f=await FileDB.get(b.dataset.tmbLegacyFile);if(f&&f.dataUrl)downloadDataURL(f.dataUrl,f.name||'첨부파일');else alert('첨부파일을 찾을 수 없습니다.');}catch(_){alert('첨부파일을 열지 못했습니다.');}});}
function tmbLegacyHTML(){
  const cards=typeof workbLoad==='function'?workbLoad():[],mem=typeof wmLoad==='function'?wmLoad():[];
  if(!cards.length&&!mem.length)return '';
  return `<details class="tmb-legacy"><summary>기존 업무관리 자료 · 업무 카드 ${cards.length}개 / 메모 ${mem.length}개</summary>${cards.map(c=>`<article><b>${esc(c.title||'제목 없는 카드')}</b><p>${esc(c.content||'')}</p>${mem.filter(m=>m.cardId===c.id).map(m=>`<p>${esc(m.date||'')} · ${esc(m.content||'')}${m.files?.length?' · 첨부 '+m.files.length+'개':''}${tmbLegacyFilesHTML(m)}</p>`).join('')}</article>`).join('')}${mem.filter(m=>!m.cardId).map(m=>`<article>${esc(m.date||'')} · ${esc(m.content||'')}${m.files?.length?' · 첨부 '+m.files.length+'개':''}${tmbLegacyFilesHTML(m)}</article>`).join('')}</details>`;
}
function tnvIcon(name){
 const paths={file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<path d="m5 12 4 4L19 6"/>',grip:'<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>'};
 return `<svg class="tnv-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.file}</svg>`;
}
function tnvOwn(t,u){return !!u&&t.assignee===u.id;}
function tnvManage(t,u){return !!u&&tmbCanManage(t,u);}
function tnvCreator(u){return !!u&&u.role==='팀장';}
function tnvStatus(t){return TMB_STATES.includes(t.status)?t.status:'요청';}
function tnvStatusClass(s){return ({'요청':'request','확인':'seen','진행중':'progress','완료':'done','불가':'blocked'})[s]||'request';}
function tnvLabel(s){return typeof tmbStatusLabel==='function'?tmbStatusLabel(s):(s==='완료'?'처리완료':s);}
function tnvPersonHTML(t,u){const content=`<i>${esc(tnvName(t).slice(0,1))}</i>${esc(tnvName(t))}`;return tnvCreator(u)&&TEAM.some(m=>m.id===t.assignee)?`<button class="tnv-person tnv-person-button" data-tnv-create-for="${esc(t.assignee)}" aria-label="${esc(tnvName(t))}에게 업무 요청">${content}</button>`:`<span class="tnv-person">${content}</span>`;}
function tnvPriority(t){return ['긴급','높음','보통','낮음'].includes(t.priority)?t.priority:'보통';}
function tnvPriorityClass(p){return ({'긴급':'urgent','높음':'high','보통':'normal','낮음':'low'})[p]||'normal';}
function tnvName(t){return t.assigneeName||nameOf(t.assignee)||'담당자 미지정';}
function tnvProgress(t){const list=Array.isArray(t.checklist)?t.checklist:[],done=list.filter(x=>x?.done).length;return {total:list.length,done,percent:list.length?Math.round(done/list.length*100):0};}
function tnvDate(d){return esc(tmbDate(d));}
function tnvDayKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function tnvEmpty(title,body){return `<div class="tnv-empty">${tnvIcon('file')}<strong>${esc(title)}</strong><span>${esc(body||'새 업무를 등록하면 이곳에서 함께 관리할 수 있습니다.')}</span></div>`;}
function tnvStatusSelect(t,u,compact=false){const s=tnvStatus(t),own=tnvOwn(t,u);return `<select class="tnv-property-select tnv-status-${tnvStatusClass(s)} ${compact?'tnv-compact':''}" data-tnv-status="${esc(t.id)}" aria-label="${esc(t.title||'업무')} 처리 상태" ${own?'':'disabled'} title="${own?'처리 상태 변경':'담당자가 처리 상태를 변경합니다'}">${TMB_STATES.map(v=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(tnvLabel(v))}</option>`).join('')}</select>`;}
function tnvPrioritySelect(t,u){const p=tnvPriority(t);return `<select class="tnv-property-select tnv-priority-${tnvPriorityClass(p)}" data-tnv-priority="${esc(t.id)}" aria-label="${esc(t.title||'업무')} 우선순위" ${tnvManage(t,u)?'':'disabled'} title="${tnvManage(t,u)?'우선순위 변경':'업무 요청자가 우선순위를 관리합니다'}">${['긴급','높음','보통','낮음'].map(v=>`<option value="${v}" ${v===p?'selected':''}>${v}</option>`).join('')}</select>`;}
function tnvProgressHTML(t){const p=tnvProgress(t);return p.total?`<span class="tnv-progress-label">${p.done}/${p.total}</span><span class="tnv-mini-meter" aria-label="체크리스트 ${p.percent}%"><i style="width:${p.percent}%"></i></span>`:'<span class="tnv-muted">—</span>';}
function tnvTaskTitle(t,cls=''){return `<button class="tnv-title ${cls}" data-tnv-open="${esc(t.id)}">${tnvIcon('file')}<span>${esc(t.title||'제목 없는 업무')}</span></button>`;}
