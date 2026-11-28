
/* =========================================================================
   빅데이터팀 업무현황 월간보고 플랫폼  (정적 웹 / Vanilla JS)
   - 메인 틀: 월간보고(26년 4월 양식 기준)
   - 일일동향보고/업무일지 → 핵심·후순위 과제 추진현황 자동 연동
   - 팀원 8명 담당자별 입력 / 월별 출력 / 월별 이력
   - 저장: localStorage (브라우저 자동 저장)
   ========================================================================= */

// ---- 상수 ----------------------------------------------------------------
// =========================================================================
// 기존 저장 자료는 시작 시 초기화하지 않습니다.
// 자료 교체는 사용자가 선택한 복원 기능에서만 수행합니다.
// =========================================================================

const DEFAULT_TEAM = [];
// 부서 접두 계산 (wsKey와 동일 로직, TEAM이 먼저 로드되므로 인라인 정의)


let TEAM = loadTeam();


const DEFAULT_CORE = [];
const DEFAULT_SUB = [];
const DIRECTIVE_GROUPS = ["시장","부시장","부서장"];


// ===== 2026년 4월 완전판 시드 =====
// ===== 2026년 4월 빅데이터팀 업무현황 월간보고 완전판 시드 =====
// 실제 4월 PDF(39p) 내용을 빠짐없이 반영
const APRIL_SEED = {
  core: [], sub: [], directives: [],
  entries: [], dailies: [], weeklies: [], schedules: [], reportExtras: [],
};

// ===== 핵심과제별 추진현황(entries) =====


// --- 핵심과제 1 (도시데이터플랫폼) ---
const C1=[];

// --- 핵심과제 2 (데이터품질관리) ---
const C2=[];

// --- 핵심과제 3 (행안부 기관평가, 지표별) ---
const C3=[];

// --- 핵심과제 4 (통계조사) ---
const C4=[];

// --- 핵심과제 5 (AI데이터 리터러시) ---
const C5=[];

// --- 후순위 1 현업부서 지원 ---
const S1=[];
// --- 후순위 2 데이터거버넌스 운영 ---
const S2=[];
// --- 후순위 3 시급현안·공모사업 대응 ---
const S3=[];
// --- 후순위 4 행사운영·참석 ---
const S4=[];


// (클린 스타트) 시드 추진현황 미적재 — pushAll 생략



// ---- 유틸 ----------------------------------------------------------------
const $ = (id)=>document.getElementById(id);
const esc = (s)=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = ()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const monthKey = (d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
const nameOf = (id)=>{ const t=TEAM.find(x=>x.id===id); return t?t.name:""; };
const namesOf = (ids=[])=>ids.map(nameOf).filter(Boolean).join(", ");
// 첫 작성자 약칭: 홍길동 → [홍]
// 팀원별 1자 약칭: 성이 팀 내 유일하면 성, 중복이면 이름 첫 자

// 작성자 약칭: 1명 → [전] / 다수 → [전,동] / 4명 이상 → [전,동,…]

// 일정 가시성 필터: 전체보기에서는 남의 비공개 일정 숨김, 나만보기에서는 내 일정(작성자·담당자)만


// 팀원별 고유 색상 (8색 팔레트, 순환)
const MEMBER_COLORS=["#1c5d99","#2b8a3e","#8b5a2b","#6741a3","#c0392b","#0e7c86","#b5179e","#d98300"];
const EVT_COLORS=["#e23b3b","#f08c2e","#f5c518","#2b9e5e","#1c8fd6","#6741a3","#d6489b","#5b6472"];
// 구분(업무 유형)별 기본 색상 — '기타'는 빈 값(사용자가 직접 선택)
const TYPE_COLORS={ "회의":"#1c8fd6", "행사":"#d6489b", "교육":"#2b9e5e", "출장":"#7c4dbe", "간담회":"#3f7fb5", "업무추진":"#f5c518", "기타":"" }
const UNIFIED_EVT_COLOR="#2b6cb0"; /* 일정 색상 하나로 통일 */
const EVT_PALETTE=["#15212e","#2b6cb0","#1c8fd6","#0e7c86","#2b8a3e","#f5a623","#e67e22","#c0392b","#d6489b","#7c4dbe"];
;


// 구분 선택 시 해당 색상 자동 적용 ('기타'는 유지 — 직접 선택)



// 구글 캘린더별 고유 색 (칩·가져온 일정 배지에 사용)
const GCAL_COLORS=["#1c8fd6","#d6489b","#2b9e5e","#f08c2e","#6741a3","#0e7c86","#c0392b","#8b5a2b"];

// 일정 제목의 작성자 표식([전]·[환]·[지]·[명,지,우] 등) → 해당 팀원 색


// 일시 기본형식: "5. 29.(금) 14:00~16:00"

// CSV 다운로드 (엑셀 한글 호환 위해 BOM 포함)


// 워드(.doc)로 저장 — MS Word/한글이 인식하는 HTML+MSO 포맷

// 그 주 활동을 화성시 주간업무 양식(워드) 생성

// 개별 일일동향보고를 워드(.doc)로 다운로드

const statusClass = (s)=> s==="완료"?"st-done": s==="추진예정"?"st-plan":"st-prog";

// ============================================================================
// 워크스페이스(부서) — 부서별 데이터 격리. 'bigdata:' 접두를 현재 부서로 치환
// ============================================================================
// 전역 키(부서 공통, 치환하지 않음): 부서목록·현재부서·구글설정
const WS_LIST_KEY = "ws:list";          // [{id, label}]
const WS_CUR_KEY  = "ws:current";       // 현재 부서 id
const WS_GLOBAL_KEEP = ["bigdata:gcal:clientId"]; // 부서 무관 전역 유지 키





// 키 치환: "bigdata:report:2026-04" → "<부서id>:report:2026-04"
// 단, 빅데이터팀(id=bigdata)은 기존 키를 그대로 써서 데이터 보존









const store = {
  get(key, fb){ try{ const v=localStorage.getItem(wsKey(key)); return v?JSON.parse(v):fb; }catch{ return fb; } },
  set(key, val){ storageWrite(wsKey(key), JSON.stringify(val)); },
};

// ---- 상태 ----------------------------------------------------------------
const state = {
  tab:"dashboard",
  month: monthKey(),
  me:"",
  data:null,
  months:[],
  // 입력폼 임시상태
  form:{ source:"daily", taskKind:"core", taskId:"", date:localDateISO(new Date()), content:"", owners:[], status:"진행중" },
  dirForm:{ group:"시장", date:"", content:"", response:"", owners:[] },
  edit:{ id:null, draft:null },
  teamEdit:null,
  scheduleView:"all", // 'all' | 'mine'
  memoEdit:null, memoDraft:null,
  budgetYear:null, budgetData:null, budgetEdit:false, budgetExpanded:null,
  noteOpenId:null,
  wsModal:false,
  todoDate:null, todoCalMonth:null,
  bizOpen:null,
  majorYear:null, majorPlan:null, majorView:null, majorFilter:null, majorExpanded:null,
  toast:"",
  modal:null,        // {kind:'daily'|'weekly'|'schedule'|'dayview', ...}
  selectedDate:null, // 'YYYY-MM-DD'
  gcal:{ clientId: (localStorage.getItem("bigdata:gcal:clientId")||""), signedIn:false, events:[], status:"" },
};

// =========================================================================
//  구글 캘린더 연동 (OAuth 2.0 / Google Identity Services + gapi)
// =========================================================================
const GCAL = {
  SCOPES: "https://www.googleapis.com/auth/calendar.events",
  DISCOVERY: "https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest",
  tokenClient: null,
  gapiReady: false,
  gisReady: false,

  init(){
    // gapi 로드 대기
    const waitGapi=()=>{ if(window.gapi){ gapi.load("client", async()=>{ await gapi.client.init({discoveryDocs:[GCAL.DISCOVERY]}); GCAL.gapiReady=true; }); } else setTimeout(waitGapi,300); };
    const waitGis=()=>{ if(window.google&&google.accounts&&google.accounts.oauth2){ GCAL.gisReady=true; } else setTimeout(waitGis,300); };
    waitGapi(); waitGis();
  },
  _ensureToken(cb){
    if(!state.gcal.clientId){ alert("먼저 ‘구글 연동’ 탭에서 클라이언트 ID를 입력하세요."); return; }
    if(!window.google||!google.accounts||!google.accounts.oauth2){ alert("구글 라이브러리 로드 중입니다. 잠시 후 다시 시도하세요. (인터넷·방화벽 확인)"); return; }
    GCAL.tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: state.gcal.clientId,
      scope: GCAL.SCOPES,
      callback: (resp)=>{ if(resp.error){ state.gcal.status="인증 실패: "+resp.error; rerender(); return; } state.gcal.signedIn=true; cb&&cb(); },
    });
    GCAL.tokenClient.requestAccessToken({prompt: state.gcal.signedIn?"":"consent"});
  },
  signIn(){ GCAL._ensureToken(()=>{ state.gcal.status="구글 로그인 완료"; GCAL.fetchMonth(); }); },
  signOut(){
    const t=gapi.client.getToken();
    if(t){ google.accounts.oauth2.revoke(t.access_token,()=>{}); gapi.client.setToken(null); }
    state.gcal.signedIn=false; state.gcal.events=[]; state.gcal.status="로그아웃됨"; rerender();
  },
  async fetchMonth(){
    if(!GCAL.gapiReady||!state.gcal.signedIn) return;
    const [y,mo]=state.month.split("-").map(Number);
    const tMin=new Date(y,mo-1,1).toISOString();
    const tMax=new Date(y,mo,1).toISOString();
    try{
      const r=await gapi.client.calendar.events.list({calendarId:"primary",timeMin:tMin,timeMax:tMax,singleEvents:true,orderBy:"startTime",maxResults:250});
      state.gcal.events=(r.result.items||[]).map(ev=>({
        id:ev.id, title:ev.summary||"(제목없음)",
        date:(ev.start.date||ev.start.dateTime||"").slice(0,10),
        time:ev.start.dateTime?ev.start.dateTime.slice(11,16):"",
        gcal:true,
      }));
      state.gcal.status=`구글 일정 ${state.gcal.events.length}건 불러옴`;
      rerender();
    }catch(e){ state.gcal.status="조회 실패(권한·네트워크 확인)"; rerender(); }
  },
  // 플랫폼 일정 → 구글 캘린더 등록
  async pushSchedule(s){
    if(!state.gcal.signedIn){ GCAL._ensureToken(()=>GCAL.pushSchedule(s)); return; }
    const start = s.time?`${s.date}T${s.time}:00`:null;
    const ev = start ? {
      summary:`[${s.type||"일정"}] ${s.title}`,
      start:{dateTime:start, timeZone:"Asia/Seoul"},
      end:{dateTime:`${s.date}T${addHour(s.time)}:00`, timeZone:"Asia/Seoul"},
      description:`참석: ${namesOf(s.owners)} · 화성시 빅데이터팀 플랫폼`,
    } : {
      summary:`[${s.type||"일정"}] ${s.title}`,
      start:{date:s.date}, end:{date:s.date},
      description:`참석: ${namesOf(s.owners)} · 화성시 빅데이터팀 플랫폼`,
    };
    try{ await gapi.client.calendar.events.insert({calendarId:"primary",resource:ev}); alert("구글 캘린더에 등록되었습니다."); GCAL.fetchMonth(); }
    catch(e){ alert("구글 등록 실패(권한·네트워크 확인)"); }
  },
};







// =========================================================================
//  렌더링
// =========================================================================

// 재렌더(데이터 다시읽지 않고 현재 state.data 유지)




// ---- 양식 자동화 ---------------------------------------------------------
// 화성시 표준양식: 핵심과제별 '○ 과제명: ' 골격을 자동 생성



// 일일동향보고 본문을 파싱해 '○ 과제명: 내용' 줄을 과제 추진현황(entries)에 자동 기입


// =========================================================================
//  엑셀/CSV 가져오기 엔진 + 드래그 업로드 (전국 공무원 공용 정형화)
// =========================================================================
const XLImport = {
  async readFile(file){
    try{
      const nm=(file.name||"").toLowerCase();
      if(nm.endsWith(".csv")||nm.endsWith(".tsv")||nm.endsWith(".txt")){
        const text=await file.text();
        return XLImport.parseDelimited(text, nm.endsWith(".tsv")?"\t":",");
      }
      if(!window.XLSX){ alert("엑셀 라이브러리를 불러오지 못했습니다.\n인터넷 연결을 확인하거나, 파일을 CSV로 저장해 업로드하세요."); return null; }
      const buf=await file.arrayBuffer();
      const wb=XLSX.read(buf,{type:"array"});
      const ws=wb.Sheets[wb.SheetNames[0]];
      return XLSX.utils.sheet_to_json(ws,{header:1,defval:"",blankrows:false});
    }catch(e){ console.error(e); alert("파일을 읽지 못했습니다: "+e.message); return null; }
  },
  parseDelimited(text,delim){
    const rows=[]; let row=[], cur="", q=false;
    for(let i=0;i<text.length;i++){ const ch=text[i];
      if(q){ if(ch==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else q=false; } else cur+=ch; }
      else { if(ch==='"')q=true; else if(ch===delim){row.push(cur);cur="";} else if(ch==="\n"){row.push(cur);rows.push(row);row=[];cur="";} else if(ch==="\r"){} else cur+=ch; }
    }
    if(cur!==""||row.length){ row.push(cur); rows.push(row); }
    return rows;
  },
  toObjects(matrix){
    if(!matrix||!matrix.length) return [];
    const headers=(matrix[0]||[]).map(h=>String(h==null?"":h).trim());
    return matrix.slice(1).filter(r=>r&&r.some(c=>String(c==null?"":c).trim()!==""))
      .map(r=>{ const o={}; headers.forEach((h,i)=>{ if(h) o[h]=String(r[i]==null?"":r[i]).trim(); }); return o; });
  }
};

const _g=(o,ks)=>{ for(const k of ks){ const v=o[k]; if(v!=null && String(v).trim()!=="") return String(v).trim(); } return ""; };
const _num=v=>Number(String(v||"").replace(/[^0-9.\-]/g,""))||0;

const IMPORTERS = {
  budget:{ title:"예산(사업·통계목)",
    headers:["사업명","담당자","연계핵심과제","편성목","통계목","세부내역","재원","본예산","전년도"],
    hint:"같은 ‘사업명’ 행끼리 한 사업으로 묶이고, 각 행은 그 사업의 통계목 항목이 됩니다.",
    sample:[],
    apply(objs){
      const map=new Map();
      objs.forEach(o=>{ const nm=_g(o,["사업명","사업","프로젝트명","프로젝트"]); if(!nm) return;
        if(!map.has(nm)) map.set(nm,{id:"b"+uid(), name:nm, owner:_g(o,["담당자","담당"]), core:_g(o,["연계핵심과제","연계과제","핵심과제"]), items:[]});
        const p=map.get(nm);
        p.items.push({id:p.id+"-"+(p.items.length+1), cat:_g(o,["편성목"])||"201 일반운영비", sub:_g(o,["통계목"])||"사무관리비", note:_g(o,["세부내역","내역","비고"]), budget:_num(_g(o,["본예산","예산","금액"])), prev:_num(_g(o,["전년도","전년","전년도예산"])), src:_g(o,["재원"])||"시비"});
      });
      const projs=[...map.values()];
      if(!projs.length){ alert("인식된 사업이 없습니다. ‘사업명’ 열을 확인하세요."); return false; }
      const y=state.budgetYear||String(new Date().getFullYear());
      if(!state.budgetData) state.budgetData=loadBudget(y);
      const add=confirm(projs.length+"개 사업을 가져왔습니다.\n\n[확인] 기존 사업에 추가\n[취소] 기존을 모두 교체");
      state.budgetData.projects = add ? [...(state.budgetData.projects||[]), ...projs] : projs;
      state.budgetEdit=true; saveBudget(y, state.budgetData); return true;
    } },
  team:{ title:"팀원",
    headers:["이름","직급","내선","담당업무"],
    sample:[],
    apply(objs){ let n=0;
      objs.forEach(o=>{ const name=_g(o,["이름","성명","담당자","담당"]); if(!name) return;
        TEAM=[...TEAM,{id:"u"+uid(), name, short:name[0], title:_g(o,["직급","직위"]), tel:_g(o,["내선","전화","연락처"]), role:_g(o,["담당업무","업무","역할","담당"])}]; n++; });
      if(!n){ alert("인식된 팀원이 없습니다."); return false; }
      saveTeam(); return true;
    } },
  core:{ title:"핵심과제",
    headers:["과제명","평가지표","목적","주요내용","소요예산","추진근거"],
    sample:[],
    apply(objs){ const ROMAN=["Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ"]; let n=state.data.core.length, added=0;
      objs.forEach(o=>{ const nm=_g(o,["과제명","핵심과제","과제"]); if(!nm) return;
        const no=ROMAN[n]||String(n+1); n++;
        state.data.core=[...state.data.core,{id:"c"+uid(),no,name:nm,indicator:_g(o,["평가지표","지표"]),separate:false,purpose:_g(o,["목적"]),detail:_g(o,["주요내용","내용"]),owners:[],budget:_g(o,["소요예산","예산"]),basis:_g(o,["추진근거","근거"])}]; added++; });
      if(!added){ alert("인식된 과제가 없습니다. ‘과제명’ 열을 확인하세요."); return false; }
      persist(); return true;
    } },
  directives:{ title:"지시사항",
    headers:["지시주체","일자","지시내용","조치결과","상태"],
    sample:[],
    apply(objs){ let added=0;
      objs.forEach(o=>{ const content=_g(o,["지시내용","내용","지시사항"]); if(!content) return;
        let grp=dirNormGroup(_g(o,["지시주체","주체","지시자"]));
        state.data.directives=[...(state.data.directives||[]),{id:uid(),group:grp,date:_g(o,["일자","날짜"]),content,response:_g(o,["조치결과","결과","조치"]),owners:[],status:_g(o,["상태"])||"진행중"}]; added++; });
      if(!added){ alert("인식된 지시사항이 없습니다."); return false; }
      persist(); return true;
    } },
  major:{ title:"주요업무계획",
    headers:["전략목표","과제명","목표","기한","예산(백만원)","목적","주요내용"],
    sample:[],
    apply(objs){ if(!state.majorPlan) state.majorPlan=loadMajorPlan(state.majorYear||String(new Date().getFullYear()));
      const plan=state.majorPlan; let added=0;
      objs.forEach(o=>{ const tname=_g(o,["과제명","과제","사업명"]); if(!tname) return;
        const sname=_g(o,["전략목표","전략","분야"])||"전략목표";
        let s=plan.strategies.find(x=>x.name===sname);
        if(!s){ s={no:String(plan.strategies.length+1),name:sname,tasks:[]}; plan.strategies.push(s); }
        const no=s.no+"-"+(s.tasks.length+1);
        s.tasks.push({id:no+"_"+uid(),no,name:tname,team:wsLabel(wsCurrent()),budget:_num(_g(o,["예산(백만원)","예산"])),target:_g(o,["목표"])||"100%",deadline:_g(o,["기한","마감"]),tag:"",purpose:_g(o,["목적"]),period:"",content:_g(o,["주요내용","내용"]),status:"",plan:"",checked:true}); added++; });
      if(!added){ alert("인식된 과제가 없습니다. ‘과제명’ 열을 확인하세요."); return false; }
      state.majorView="edit"; saveMajorPlan(state.majorYear||plan.year, plan); return true;
    } },
};



// ---- 편집 가능한 플랫폼 제목/부제 ----




// =========================================================================
//  파일관리 (폴더·파일 저장: IndexedDB) + Claude 연동
// =========================================================================
const FileDB = {
  _db:null,
  open(){
    return new Promise((res,rej)=>{
      if(this._db) return res(this._db);
      if(!window.indexedDB) return rej(new Error("이 브라우저는 파일 저장(IndexedDB)을 지원하지 않습니다."));
      const r=indexedDB.open("hsdata_files",1);
      r.onupgradeneeded=()=>{ const db=r.result; if(!db.objectStoreNames.contains("files")) db.createObjectStore("files",{keyPath:"id"}); };
      r.onsuccess=()=>{ FileDB._db=r.result; res(FileDB._db); };
      r.onerror=()=>rej(r.error);
    });
  },
  async _store(mode){ const db=await FileDB.open(); return db.transaction("files",mode).objectStore("files"); },
  async put(rec){ const db=await FileDB.open(); return new Promise((res,rej)=>{ const tx=db.transaction("files","readwrite"); tx.oncomplete=()=>res(); tx.onabort=()=>rej(tx.error||new Error("첨부 저장 실패")); tx.onerror=()=>{}; tx.objectStore("files").put(rec); }); },
  async replaceAll(records){
    const db=await FileDB.open();
    return new Promise((res,rej)=>{
      const tx=db.transaction("files","readwrite");
      tx.oncomplete=()=>res(); tx.onabort=()=>rej(tx.error||new Error("첨부 복원 실패")); tx.onerror=()=>{};
      try{ const st=tx.objectStore("files"); st.clear(); records.forEach(r=>st.put(r)); }
      catch(e){ tx.abort(); rej(e); }
    });
  },
  async get(id){ const s=await FileDB._store("readonly"); return new Promise((res,rej)=>{ const r=s.get(id); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); },
  async del(id){ const s=await FileDB._store("readwrite"); return new Promise((res,rej)=>{ const r=s.delete(id); r.onsuccess=()=>res(); r.onerror=()=>rej(r.error); }); },
  async all(){ const s=await FileDB._store("readonly"); return new Promise((res,rej)=>{ const r=s.getAll(); r.onsuccess=()=>res(r.result||[]); r.onerror=()=>rej(r.error); }); },
};









// 무료 Gemini API (aistudio.google.com에서 무료 키 발급 · 카드 불필요)
// 사용 가능한 최신 flash 모델을 계정에서 자동 탐색 (모델 단종 대비)


// 저장된 키에 따라 자동 선택: Gemini(무료) 우선, 없으면 Claude
// ChatGPT(OpenAI) API — 키 "sk-…" (platform.openai.com)

// 선택한 AI 우선, 없으면 저장된 키 순(Gemini → Claude → ChatGPT)

// 키가 없으면 무료 발급 안내와 함께 입력받기 (인수인계·예산 등 공용)

// ===== AI 보고 초안 (일일동향·월간보고) =====









// =========================================================================
//  노션형 워크스페이스 (페이지 트리 · 블록 에디터 · 데이터베이스 뷰)
// =========================================================================



let _ntSaveT;


















const NT_TYPES=[["text","📝 텍스트"],["h1","H1 제목1"],["h2","H2 제목2"],["h3","H3 제목3"],["bullet","• 글머리 목록"],["number","1. 번호 목록"],["todo","☑ 할 일"],["quote","❝ 인용"],["callout","💡 콜아웃"],["divider","— 구분선"]];









// ----------------------- 데이터베이스 ------------------------------











const DEPT_SEED=["공보실", "언론담당관", "홍보담당관", "감사관", "트램건설추진단", "기획조정실", "정책기획관", "균형발전과", "의회법무과", "군공항대응과", "정보통신과", "안전건설실", "안전정책과", "재난대응과", "건설과", "도로과", "자치행정국", "행정지원과", "자치분권과", "시민협력과", "인사과", "민원여권과", "행정종합관할관", "재정국", "예산재정과", "세정과", "징수과", "회계과", "재산관리과", "돌봄복지국", "복지정책과", "통합돌봄과", "장애인복지과", "중장년노인과", "위생정책과", "성평등가족국", "저출생대응과", "영유아보육과", "아동친화과", "청년청소년과", "이주민지원과", "농정해양국", "농업정책과", "농식품유통과", "축산정책과", "동물보호과", "해양수산과", "교통국", "교통정책과", "철도전략과", "대중교통과", "주차물류과", "차량등록과", "만세구보건소", "보건정책과", "건강증진과", "효행구보건소", "보건행정과", "건강증진과", "병점구보건소", "보건행정과", "건강증진과", "동탄구보건소", "보건행정과", "건강증진과", "농업기술센터", "기술기획과", "기술보급과", "과학농업과", "의회사무국", "의정담당관", "의사담당관", "만세구", "자치행정과", "안전건설과", "민원토지과", "세무1과", "세무2과", "돌봄복지과", "경제교통과", "도시건축과", "허가민원1과", "허가민원2과", "환경관리과", "현장민원실", "우정읍", "향남읍", "남양읍", "마도면", "송산면", "서신면", "팔탄면", "장안면", "양감면", "새솔동", "효행구", "자치행정과", "안전건설과", "민원토지과", "세무과", "돌봄복지과", "도시건축과", "경제환경과", "봉담읍", "매송면", "비봉면", "정남면", "기배동", "병점구", "자치행정과", "안전건설과", "민원토지과", "세무과", "돌봄복지과", "도시건축과", "경제환경과", "진안동", "병점1동", "병점2동", "반월동", "화산동", "동탄구", "자치행정과", "안전건설과", "민원여권과", "세무과", "돌봄복지과", "가정보육과", "경제교통과", "도시건축과", "도시환경과", "동탄1동", "동탄2동", "동탄3동", "동탄4동", "동탄5동", "동탄6동", "동탄7동", "동탄8동", "동탄9동", "AI스마트전략실", "기본사회담당관", "도시정책실", "도시정책과", "도시계획상임기획단", "도시개발과", "신도시조성과", "토지정보과", "기업투자실", "첨단산업과", "기업지원과", "투자유치과", "지역경제과", "노사협력과", "문화관광국", "문화예술과", "문화유산과", "독립기념관", "관광진흥과", "교육체육국", "교육지원과", "평생학습과", "도서관정책과", "체육진흥과", "전국체전추진단", "주택국", "주택정책과", "공동주택과", "건축과", "공공건축과", "기후에너지환경국", "기후환경정책과", "신재생에너지과", "물환경생태과", "자원순환과", "환경지도과", "맑은물사업소", "맑은물운영과", "맑은물시설과", "하수과", "공원녹지사업소", "공원조성과", "서부공원관리과", "동부공원관리과", "산림휴양과", "보타닉가든추진단", "대외협력사무소"];

const DEPT_GROUPS=[
  {k:"env",label:"환경",color:"#36c2b4",cx:165,cy:122},
  {k:"welfare",label:"복지",color:"#c879e8",cx:388,cy:110},
  {k:"health",label:"보건",color:"#46e0c4",cx:626,cy:110},
  {k:"ai",label:"AI·데이터",color:"#6f9cff",cx:858,cy:124},
  {k:"traffic",label:"교통",color:"#6db8ff",cx:138,cy:302},
  {k:"city",label:"도시",color:"#9fb4cc",cx:364,cy:304},
  {k:"econ",label:"경제",color:"#f0c451",cx:650,cy:304},
  {k:"culture",label:"문화·교육",color:"#d77ad0",cx:878,cy:302},
  {k:"safety",label:"안전",color:"#f29b50",cx:188,cy:486},
  {k:"admin",label:"행정",color:"#cfd8e6",cx:474,cy:494},
  {k:"field",label:"구·읍·면·동",color:"#b6a6e8",cx:794,cy:488}
];















const GALAXY_DATA=[];










const GX_CONSTELLATIONS=[{"ko": "거문고", "la": "LYRA", "ab": "Lyr", "or": "고대", "st": 73}, {"ko": "게", "la": "CANCER", "ab": "Cnc", "or": "고대", "st": 104}, {"ko": "고래", "la": "CETUS", "ab": "Cet", "or": "고대", "st": 189}, {"ko": "고물", "la": "PUPPIS", "ab": "Pup", "or": "고대(라카유 분할)", "st": 237}, {"ko": "공기펌프", "la": "ANTLIA", "ab": "Ant", "or": "라카유", "st": 42}, {"ko": "공작", "la": "PAVO", "ab": "Pav", "or": "케이저와 후트만", "st": 87}, {"ko": "궁수", "la": "SAGITTARIUS", "ab": "Sgr", "or": "고대", "st": 194}, {"ko": "그물", "la": "RETICULUM", "ab": "Ret", "or": "라카유", "st": 23}, {"ko": "극락조", "la": "APUS", "ab": "Aps", "or": "케이저와 후트만", "st": 39}, {"ko": "기린", "la": "CAMELOPARDALIS", "ab": "Cam", "or": "프란키우스", "st": 152}, {"ko": "까마귀", "la": "CORVUS", "ab": "Crv", "or": "고대", "st": 29}, {"ko": "나침반", "la": "PYXIS", "ab": "Pyx", "or": "라카유", "st": 41}, {"ko": "날치", "la": "VOLANS", "ab": "Vol", "or": "케이저와 후트만", "st": 31}, {"ko": "남십자", "la": "CRUX", "ab": "Cru", "or": "프란키우스", "st": 49}, {"ko": "남쪽물고기", "la": "PISCIS AUSTRINUS", "ab": "PsA", "or": "고대", "st": 47}, {"ko": "남쪽삼각형", "la": "TRIANGULUM AUSTRALE", "ab": "TrA", "or": "케이저와 후트만", "st": 35}, {"ko": "남쪽왕관", "la": "CORONA AUSTRALIS", "ab": "CrA", "or": "고대", "st": 46}, {"ko": "도마뱀", "la": "LACERTA", "ab": "Lac", "or": "헤벨리우스", "st": 68}, {"ko": "독수리", "la": "AQUILA", "ab": "Aql", "or": "고대", "st": 124}, {"ko": "돌고래", "la": "DELPHINUS", "ab": "Del", "or": "고대", "st": 44}, {"ko": "돛", "la": "VELA", "ab": "Vel", "or": "고대(라카유 분할)", "st": 214}, {"ko": "두루미", "la": "GRUS", "ab": "Gru", "or": "케이저와 후트만", "st": 55}, {"ko": "땅꾼", "la": "OPHIUCHUS", "ab": "Oph", "or": "고대", "st": 174}, {"ko": "마차부", "la": "AURIGA", "ab": "Aur", "or": "고대", "st": 152}, {"ko": "망원경", "la": "TELESCOPIUM", "ab": "Tel", "or": "라카유", "st": 57}, {"ko": "머리털", "la": "COMA BERENICES", "ab": "Com", "or": "카스파 보펠", "st": 66}, {"ko": "목동", "la": "BOöTES", "ab": "Boo", "or": "고대", "st": 144}, {"ko": "물고기", "la": "PISCES", "ab": "Psc", "or": "고대", "st": 150}, {"ko": "물뱀", "la": "HYDRUS", "ab": "Hyi", "or": "케이저와 후트만", "st": 33}, {"ko": "물병", "la": "AQUARIUS", "ab": "Aqr", "or": "고대", "st": 172}, {"ko": "바다뱀", "la": "HYDRA", "ab": "Hya", "or": "고대", "st": 238}, {"ko": "방패", "la": "SCUTUM", "ab": "Sct", "or": "헤벨리우스", "st": 29}, {"ko": "백조", "la": "CYGNUS", "ab": "Cyg", "or": "고대", "st": 262}, {"ko": "뱀", "la": "SERPENS", "ab": "Ser", "or": "고대", "st": 108}, {"ko": "봉황", "la": "PHOENIX", "ab": "Phe", "or": "케이저와 후트만", "st": 71}, {"ko": "북쪽왕관", "la": "CORONA BOREALIS", "ab": "CrB", "or": "고대", "st": 37}, {"ko": "비둘기", "la": "COLUMBA", "ab": "Col", "or": "프란키우스", "st": 68}, {"ko": "사냥개", "la": "CANES VENATICI", "ab": "CVn", "or": "헤벨리우스", "st": 59}, {"ko": "사자", "la": "LEO", "ab": "Leo", "or": "고대", "st": 123}, {"ko": "살쾡이", "la": "LYNX", "ab": "Lyn", "or": "헤벨리우스", "st": 97}, {"ko": "삼각형", "la": "TRIANGULUM", "ab": "Tri", "or": "고대", "st": 25}, {"ko": "시계", "la": "HOROLOGIUM", "ab": "Hor", "or": "라카유", "st": 30}, {"ko": "쌍둥이", "la": "GEMINI", "ab": "Gem", "or": "고대", "st": 119}, {"ko": "안드로메다", "la": "ANDROMEDA", "ab": "And", "or": "고대", "st": 152}, {"ko": "양", "la": "ARIES", "ab": "Ari", "or": "고대", "st": 86}, {"ko": "에리다누스강", "la": "ERIDANUS", "ab": "Eri", "or": "고대", "st": 194}, {"ko": "여우", "la": "VULPECULA", "ab": "Vul", "or": "헤벨리우스", "st": 68}, {"ko": "염소", "la": "CAPRICORNUS", "ab": "Cap", "or": "고대", "st": 81}, {"ko": "오리온", "la": "ORION", "ab": "Ori", "or": "고대", "st": 204}, {"ko": "외뿔소", "la": "MONOCEROS", "ab": "Mon", "or": "프란키우스", "st": 138}, {"ko": "용", "la": "DRACO", "ab": "Dra", "or": "고대", "st": 211}, {"ko": "용골", "la": "CARINA", "ab": "Car", "or": "고대(라카유 분할)", "st": 225}, {"ko": "육분의", "la": "SEXTANS", "ab": "Sex", "or": "헤벨리우스", "st": 38}, {"ko": "이리", "la": "LUPUS", "ab": "Lup", "or": "고대", "st": 127}, {"ko": "인디언", "la": "INDUS", "ab": "Ind", "or": "케이저와 후트만", "st": 42}, {"ko": "작은개", "la": "CANIS MINOR", "ab": "Cmi", "or": "고대", "st": 47}, {"ko": "작은곰", "la": "URSA MINOR", "ab": "UMi", "or": "고대", "st": 39}, {"ko": "작은사자", "la": "LEO MINOR", "ab": "LMi", "or": "헤벨리우스", "st": 37}, {"ko": "전갈", "la": "SCORPIUS", "ab": "Sco", "or": "고대", "st": 167}, {"ko": "제단", "la": "ARA", "ab": "Ara", "or": "고대", "st": 71}, {"ko": "조각도", "la": "CAELUM", "ab": "Cae", "or": "라카유", "st": 20}, {"ko": "조각실", "la": "SCULPTOR", "ab": "Scl", "or": "라카유", "st": 52}, {"ko": "조랑말", "la": "EQUULEUS", "ab": "Equ", "or": "고대", "st": 16}, {"ko": "직각자", "la": "NORMA", "ab": "Nor", "or": "라카유", "st": 44}, {"ko": "처녀", "la": "VIRGO", "ab": "Vir", "or": "고대", "st": 169}, {"ko": "천칭", "la": "LIBRA", "ab": "Lib", "or": "고대", "st": 83}, {"ko": "카멜레온", "la": "CHAMAELEON", "ab": "Cha", "or": "케이저와 후트만", "st": 31}, {"ko": "카시오페이아", "la": "CASSIOPEIA", "ab": "Cas", "or": "고대", "st": 157}, {"ko": "컴퍼스", "la": "CIRCINUS", "ab": "Cir", "or": "라카유", "st": 39}, {"ko": "컵", "la": "CRATER", "ab": "Crt", "or": "고대", "st": 33}, {"ko": "케페우스", "la": "CEPHEUS", "ab": "Cep", "or": "고대", "st": 152}, {"ko": "켄타우루스", "la": "CENTAURUS", "ab": "Cen", "or": "고대", "st": 281}, {"ko": "큰개", "la": "CANIS MAJOR", "ab": "Cma", "or": "고대", "st": 147}, {"ko": "큰곰", "la": "URSA MAJOR", "ab": "UMa", "or": "고대", "st": 209}, {"ko": "큰부리새", "la": "TUCANA", "ab": "Tuc", "or": "케이저와 후트만", "st": 45}, {"ko": "테이블산", "la": "MENSA", "ab": "Men", "or": "라카유", "st": 22}, {"ko": "토끼", "la": "LEPUS", "ab": "Lep", "or": "고대", "st": 73}, {"ko": "파리", "la": "MUSCA", "ab": "Mus", "or": "케이저와 후트만", "st": 62}, {"ko": "팔분의", "la": "OCTANS", "ab": "Oct", "or": "라카유", "st": 60}, {"ko": "페가수스", "la": "PEGASUS", "ab": "Peg", "or": "고대", "st": 177}, {"ko": "페르세우스", "la": "PERSEUS", "ab": "Per", "or": "고대", "st": 158}, {"ko": "헤르쿨레스", "la": "HERCULES", "ab": "Her", "or": "고대", "st": 245}, {"ko": "현미경", "la": "MICROSCOPIUM", "ab": "Mic", "or": "라카유", "st": 43}, {"ko": "화가", "la": "PICTOR", "ab": "Pic", "or": "라카유", "st": 49}, {"ko": "화로", "la": "FORNAX", "ab": "For", "or": "라카유", "st": 59}, {"ko": "화살", "la": "SAGITTA", "ab": "Sge", "or": "고대", "st": 26}, {"ko": "황새치", "la": "DORADO", "ab": "Dor", "or": "케이저와 후트만", "st": 29}, {"ko": "황소", "la": "TAURUS", "ab": "Tau", "or": "고대", "st": 223}];








const GX_FIELDRING=[[36,52],[300,52],[600,48],[900,52],[1164,52],[1164,250],[1164,400],[1164,560],[1164,708],[900,708],[600,712],[300,708],[36,708],[36,560],[36,400],[36,250]];
const GX_GROUPS=[
  {k:"plan",label:"기획",color:"#6ea8ff",cx:250,cy:150},
  {k:"welfare",label:"복지",color:"#a78bfa",cx:500,cy:130},
  {k:"city",label:"도시",color:"#38d6e0",cx:850,cy:140},
  {k:"econ",label:"경제",color:"#ffc857",cx:735,cy:245},
  {k:"admin",label:"행정",color:"#b8c4dc",cx:360,cy:300},
  {k:"env",label:"환경",color:"#34d399",cx:285,cy:585},
  {k:"culture",label:"문화",color:"#e879c7",cx:480,cy:600},
  {k:"build",label:"건설",color:"#fb923c",cx:730,cy:645},
  {k:"field",label:"구·읍·면·동",color:"#8fd3ff",cx:600,cy:400,edge:true}
];
const GX_FIELD_GEO={
  "송산면":[205,150],"새솔동":[120,118],"서신면":[92,332],"마도면":[210,292],"남양읍":[258,222],
  "우정읍":[175,520],"장안면":[262,565],"양감면":[445,628],"팔탄면":[360,422],"향남읍":[432,520],
  "비봉면":[520,272],"매송면":[562,158],"정남면":[560,442],"봉담읍":[686,360],"기배동":[772,412],
  "화산동":[840,455],"진안동":[872,500],"병점1동":[902,430],"병점2동":[922,472],"반월동":[962,395],
  "동탄1동":[1000,440],"동탄2동":[1040,486],"동탄3동":[1076,420],"동탄4동":[1102,522],"동탄5동":[1056,560],
  "동탄6동":[1112,370],"동탄7동":[1086,300],"동탄8동":[1132,455],"동탄9동":[1120,560],
  "만세구":[210,365],"효행구":[618,312],"병점구":[912,470],"동탄구":[1076,468],"현장민원실":[470,612]
};


// ===== 노트 (갤럭시탭 스타일 필기 노트) — 오프라인·부서별 저장, 2026 기준 =====
// ===== 노트 (갤럭시탭/Samsung Notes 스타일 공책) — 오프라인·부서별 저장, 2026 기준 =====
const NOTE_TYPES=[
  {k:"doc",     label:"문서(공문·HWPX형)", color:"#2d5a3d", bg:"doc", mode:"doc"},
  {k:"meeting", label:"회의록", color:"#1c5d99", bg:"meeting"},
  {k:"report",  label:"보고서 초안", color:"#0e7c86", bg:"line"},
  {k:"law",     label:"법령검토", color:"#2d3e70", bg:"line"},
  {k:"civil",   label:"민원상담", color:"#c0392b", bg:"line"},
  {k:"diary",   label:"다이어리", color:"#e07a9a", bg:"dot"},
  {k:"idea",    label:"아이디어", color:"#e0a72b", bg:"grid"},
  {k:"general", label:"일반노트", color:"#5b6472", bg:"grid"},
];

// 문서(공문·HWPX형) 주제별 양식 — 화성시 표준 서식(2026 기준). 복사 후 한글 결재문서로 바로 사용.
const DOC_FORMS=[
  {k:"plan",     label:"추진계획(안)", color:"#2d5a3d"},
  {k:"operate",  label:"운영계획(안)", color:"#1c6e5a"},
  {k:"event",    label:"개최계획(안)", color:"#8a5a00"},
  {k:"review",   label:"검토보고(안)", color:"#2d3e70"},
  {k:"brief",    label:"쪽지·요지보고", color:"#5b6472"},
  {k:"contest",  label:"공모사업 제안", color:"#1c5d99"},
  {k:"official", label:"대외 공문", color:"#333a45"},
  {k:"meeting",  label:"회의록", color:"#1c5d99"},
  {k:"report",   label:"보고서 초안", color:"#0e7c86"},
  {k:"law",      label:"법령검토", color:"#2d3e70"},
  {k:"civil",    label:"민원상담", color:"#c0392b"},
  {k:"memo",     label:"일반 문서", color:"#5b6472"},
  {k:"blank",    label:"빈 문서", color:"#2d5a3d"},
];




















const ONTO_SEED={depts:[],masters:[]};

// ============================================================================
// 은하수길 — 부서별 온톨로지 (화성특례시 5대 영역 × 데이터·시스템 3계층 매핑)
//  · 원천: 「부서별 세부분장사무 × 5대 영역 데이터·정보시스템·온톨로지 3계층 매핑 총괄표」
//  · 4개 뷰: 부서매핑 / 데이터셋 인덱스 / 결합키 네트워크 / 갭 진단
// ============================================================================
const ONTO_AREA_COLOR={"민원":"#e8734a","방범":"#5b8def","교통":"#2bb3a3","재난":"#d94f6a","안전":"#c8860a","기 타":"#8a7fb5","기타":"#8a7fb5"};












// 총괄표 엑셀 → 구조 파싱 (원본 서식 기준)


// ── 출장비(여비) 계산 — 화성시 기준 2026 ──
//  관내: 4시간 이상 20,000원 / 4시간 미만 10,000원, 관용차 이용 시 10,000원 차감
//  관외: 실비(직접 입력)







// 변경 이력 (최신이 위) — 플랫폼 수정 시 여기에 한 줄씩 추가
const APP_CHANGELOG=[
  {v:"15.2", d:"2026.10.26", c:["팀대시보드 「☁ 공유방」 — 구글 Apps Script(드라이브 JSON) 중계로 팀원 간 팀대시보드(담당자·지시·처리상태·팀 공지) 공유","방 만들기(팀 이름·비밀번호·내 이름 → 코드 자동 발급) / 방 참여(코드·비밀번호) / 공유 끊기 / 방장 비밀번호 변경·방 삭제, 작업공간(부서)별로 연결 기억","저장 즉시 올리기 + 팀대시보드 열람 중 1분마다 가져오기(마지막 저장 우선), 변경자·시각·용량 표시","구글연동 스크립트(.gs)에 공유방 처리(roomHandle) 추가, 설정 절차서에 관리자·팀원 절차 추가 — 기존 배포자는 새 버전으로 재배포 필요","개인 일정·메모·문서함·인수인계는 공유 제외, 외부 저장 경고문"]},
  {v:"15.1", d:"2026.10.26", c:["대시보드 달력 위 「작성자」 배지 행(작성자 고정·안내문) 삭제 — 작성자 지정은 팀대시보드에서 유지","헤더에 「ℹ 소개」 추가 — 공모전 심사·처음 사용자를 위한 플랫폼 소개(제작 배경·동작 방식·탭 안내·처음 사용 순서)를 파일 안에 내장, 최초 1회 자동 표시"]},
  {v:"15.0", d:"2026.10.26", c:["업무기록보드 옆에 「인수인계」 탭 신설 — 사무분장표(나의업무 업무 카드) 기준으로 업무기록보드 기록과 문서함 문서를 월별·분기별·연도별로 자동 분류·정리","담당업무×기간 건수 표(셀 클릭으로 바로 조회), 업무별 기록 펼쳐보기, AI 없이도 동작하는 자동 정리","「요약정리」 — Gemini·Claude·ChatGPT(OpenAI) 중 선택해 인수인계 형식(총괄·업무별 추진내용·성과·미완료·유의사항)으로 요약, 기간별 저장·수정·복사","사무분장표 붙여넣기·파일(xlsx·docx·pdf·txt) 불러와 줄 단위로 담당업무 등록, 업무별 분류 키워드·내용 입력","인수인계서 내려받기(.md·워드) — 담당자 정보·사무분장·연도/분기/월별 요약·관련 문서 목록 자동 구성","나의업무 문서함에 「🤝 인수인계 정리」 바로가기, ChatGPT API 지원 추가·Claude 응답 길이 확대"]},
  {v:"14.1", d:"2026.10.22", c:["대시보드 「담당자별 입력 현황」 제거 → 같은 자리에 「금일 시간별 메모」(08~19시) 추가","입력 즉시 날짜별 자동 저장, ◀▶로 지난 날짜 메모 조회, 현재 시간 칸 강조, Enter·↑↓로 칸 이동"]},
  {v:"14.0", d:"2026.10.12", c:["팀업무관리를 팀대시보드로 변경하고 담당자가 없는 초기 화면 적용","＋로 담당자 이름 추가 → 이름 클릭 → 지시사항 즉시 입력","지시하기·담당자 확인을 한 화면으로 단순화하고 처리상태·처리내용·화면 갱신 유지","기존 담당자·업무·일기장·사진·메모 데이터 보존"]},
  {v:"13.1", d:"2026.10.12", c:["팀업무관리 노션형 워크스페이스 — 표·상태보드·담당자·캘린더 보기와 우측 업무 상세","팀원 이름으로 바로 업무 요청, 불가·진행중·처리완료 응답과 처리내용·회신·이력","같은 브라우저의 열린 화면 간 공지·업무·처리상태 즉시 반영","노트(서식)를 일기장으로 개편 — 제목·본문·날짜별 목록과 사진첩·사진 크게보기","기존 대시보드·업무기록보드·부서별 데이터·전체 백업 및 첨부파일 보존"]},
  {v:"12.1", d:"2026.10.12", c:["업무관리를 팀업무관리로 개편 — 과장·팀장·주무관 공지 공유와 담당자별 업무 요청","담당자 확인·진행중·완료, 간단 회신, 처리기한과 일정·대시보드 달력 연동","근무·수당 영역과 민원관리·AI뉴스·전체메뉴 탭 삭제","인수인계를 업무기록보드로 개편 — 대시보드·팀 공지·담당업무 통합 목록, 검색·필터·상세 열람·다운로드"]},
  {v:"11.1", d:"2026.09.06", c:["업무 메모함 메모를 ⠿드래그로 위 업무 카드(문서함)에 끌어넣어 배정 — 카드 안에 📝메모로 표시(클릭 펼침, ↩로 메모함 복귀)","메모함 안에서도 ⠿드래그로 순서 변경","원본은 항상 메모장에 그대로(담기 원칙 유지)"]},
  {v:"11.0", d:"2026.09.06", c:["대시보드 급한메모·메모장 큰 메모장에 「🗂 나의업무 저장」 버튼 추가 — 저장과 동시에 나의업무 「📥 업무 메모함」에 담김(원본은 메모장에 그대로)","일반 저장은 기존과 동일, 이미 담긴 메모의 수정 저장 시 담김 상태 유지"]},
  {v:"10.9", d:"2026.09.06", c:["메모 → 나의업무 「담기」 연계(재설계) — 메모장이 중심: 메모장·대시보드에서 쓴 메모는 메모장에 그대로 두고, 칩의 🗂 버튼으로 나의업무 「📥 업무 메모함」에 담아 모아보기","🗂 다시 누르거나 메모함의 ↩ 메모장으로 버튼으로 빼기(원본은 항상 메모장에 유지)","나의업무 ＋메모 직접작성은 업무 메모함으로 대체"]},
  {v:"10.8", d:"2026.08.27", c:["일정 폼 색상 점 아래 라벨 — 색마다 의미(회의·출장 등)를 직접 적어두고 항상 표시(라벨 클릭해 입력·수정)","메모장 이동 개선 — 메모를 다른 메모 위에 놓으면 그 자리·그 상자로 함께 이동, 메모목록 빈 곳에 놓으면 미분류 복귀(어디로든 자유 이동)"]},
  {v:"10.7", d:"2026.08.27", c:["노트(서식) 「새 서식 만들기」 고도화 — 흩어진 알약 버튼을 전체메뉴형 그리드(색상 아이콘 타일+이름, 균일 블럭)로 재구성, 모바일 2열 자동 정렬"]},
  {v:"10.6", d:"2026.08.27", c:["버전·작성날짜 자동화 — 표시되는 버전(v)·날짜가 변경 이력 최신 항목에서 자동 반영(날짜 갱신 누락 원천 차단)","APP_BUILD 날짜 누락(2026.08.23에 멈춤) 수정"]},
  {v:"10.5", d:"2026.08.27", c:["전체메뉴를 모바일 앱형 구조로 재구성 — 회색 그룹 제목 + 2열 목록 + 색상 아이콘 타일 + 이름만 표시, 그룹 사이 구분선"]},
  {v:"10.4", d:"2026.08.27", c:["「전체메뉴」 탭 신설 — 일정·기록/자료·업무/문서·도구 그룹으로 전 기능을 아이콘 카드로 정리, 클릭 시 해당 탭 이동"]},
  {v:"10.3", d:"2026.08.27", c:["「커뮤니티」 탭 신설 — 카테고리 칩(자유·질문·정보·아이디어·공지)·글쓰기·피드 카드·댓글·⠿드래그 정렬","현재는 개인 게시판(브라우저 저장)이며, 향후 내부 서버 연동 시 저장부만 교체해 공유형으로 확장 가능한 구조"]},
  {v:"10.2", d:"2026.08.26", c:["나의업무 성과 관리 카드 정리 — 월 그리드 아래 ①성과계획서·②주기적 성과기록·③성과면담을 하나의 접이식 상자로 묶음(기본 접힘, 클릭해 펼침)","펼침 상태는 내부 항목 편집(재렌더) 후에도 유지"]},
  {v:"10.1", d:"2026.08.26", c:["메모장 구조 변경 — 월/주제 토글 제거, 위=미분류 메모목록(⠿드래그로 순서·상자 이동) + 아래=주제 상자(4열 블럭)","「＋ 관리 추가」로 연락처·바이브코딩 등 상자 생성, 메모를 상자로 드래그하면 이동(위 목록에서 사라짐), 상자에선 제목만 표시","상자 메모의 ×로 미분류(위 목록) 복귀, 월목록 ◀▶ 제거하고 드래그만"]},
  {v:"10.0", d:"2026.08.26", c:["메모장에 「📅 월별 ↔ 🏷 주제별」 보기 토글 추가","주제별 보기 — 연락처·바이브코딩 등 카테고리를 자유롭게 추가·이름변경·삭제, 카테고리별 블럭 목록","메모 블럭을 카테고리 상자로 드래그하면 소속 이동, 같은 그룹 내 ◀▶ 순서변경(월/주제 공용)"]},
  {v:"9.9", d:"2026.08.26", c:["일정 폼 ✈출장 옆에 출장비 수동 입력칸 추가 — 일정별 출장비를 근무·수당 위젯의 이번달 출장비 합계에 반영(비우면 기본 출장단가 적용)","자료관리 「📁 자료」를 「＋ 파일」로 변경 — 별도 패널 없이 카드에서 바로 파일 첨부(드래그드롭도 유지)"]},
  {v:"9.8", d:"2026.08.26", c:["달력 일정 표시 안정화 — 내가 직접 추가한 로컬 일정은 캘린더칩(구글연동) 선택 여부와 무관하게 항상 표시"]},
  {v:"9.7", d:"2026.08.26", c:["일정 폼에 ✈ 출장 체크 추가 — 이번달 출장수당 집계에 자동 반영(일정 기반이라 중복 없음)+달력 상세 ✈ 표시","색상 선택기를 1개로 통합(제목·주요내용·달력 공통)","주요내용 입력창 확대(약 12줄)+1000byte 카운터"]},
  {v:"9.6", d:"2026.08.26", c:["메모장 검색을 맨 위로 이동(검색→큰 메모장→월 선택→메모목록→주간완료)","메모 칩에 ◀▶ 이동 버튼 추가 — 같은 달 안에서 자유롭게 순서 변경(⠿ 드래그도 유지)"]},
  {v:"9.5", d:"2026.08.26", c:["대시보드 달력 일정 추가 폼 단순화 — 제목+주요내용만 표시","일시(날짜·시간)·장소는 숨김으로 값 보존(클릭한 날짜 유지), 공유자 입력 제거","제목색·달력색·첨부·업무기록 체크 등 틀은 그대로 유지"]},
  {v:"9.4", d:"2026.08.26", c:["자료관리 카드 편집 폼을 「제목+내용」 2칸으로 단순화(약칭·직급·연락처·분장사무 입력칸 통합)","카드 틀·자료/메모 버튼·번호는 그대로 유지, 기존 약칭·직급·연락처 데이터는 보존"]},
  {v:"9.3", d:"2026.08.26", c:["「팀원(자료)」 탭을 「자료관리」로 이름 변경","카드 배치를 한 줄 5개→4개로 변경","「＋ 팀원 추가」 버튼을 「＋ 관리 카드 추가」로 변경(데이터 유지)"]},
  {v:"9.2", d:"2026.08.26", c:["나의업무 탭 하단의 「연도별 업무계획·성과기록 관리」 접이식 카드 제거(데이터·함수는 보존)"]},
  {v:"9.1", d:"2026.08.26", c:["모든 탭의 큰 제목 영역 제거 — 상단 공간 확보(내용부터 바로 시작)"]},
  {v:"9.0", d:"2026.08.26", c:["모든 탭 제목 위의 영문 라벨(NOTEPAD 등 kicker) 제거 — 큰 제목만 표시"]},
  {v:"8.9", d:"2026.08.26", c:["전 탭의 설명 문구 일괄 제거 — 제목 아래 안내문(lead)·모달 안내(auto-note) 삭제","헤더의 괄호형 부연설명 제거(건수 표시는 유지)","입력칸 안내문(placeholder)에서 예시·부연 제거로 간결화"]},
  {v:"8.8", d:"2026.08.26", c:["「업무기록」 탭 삭제(데이터·함수는 보존) — 메모장 탭이 월별 메모·주간 완료 업무를 이미 통합","업무기록으로 가던 진입점(월간보고 버튼·월 히스토리)을 메모장으로 연결"]},
  {v:"8.7", d:"2026.08.26", c:["메모장 탭 맨 아래에 「주간 완료 업무」 추가 — 업무기록과 동일 위젯, 메모장 월 선택(◀▶)에 연동","주간 정리 로직을 공용 함수(rpWeeksHTML)로 분리해 업무기록·메모장이 같은 코드 사용(중복 제거)","메모장에서도 완료 기록 × 삭제 가능"]},
  {v:"8.6", d:"2026.08.23", c:["메모장 목록을 업무기록형 구조로 통일 — 상단 🔎검색(지움) → 📅월 선택(◀▶+월칩·건수) → 선택한 달의 📁메모목록 한 박스","메모 칩을 업무기록과 동일한 콤팩트 칩 스타일로(클릭=큰 메모장에서 수정 · ⠿드래그 이동 · ×삭제)","새 메모 저장 시 이번 달로 자동 이동"]},
  {v:"8.5", d:"2026.08.23", c:["메모장 탭 전면 개편 — 맨 위 큰 메모장(제목·글자크기 4단계·글씨색 10색) + 아래 월별(YYYY년 M월) 날짜순 메모 블럭 목록","블럭 클릭 시 위 큰 메모장으로 불러와 바로 수정(✎수정중 표시·취소), ⠿드래그로 블럭 이동, × 삭제","🔎검색(제목·내용, 빈 월 자동 숨김)·⬇백업/⬆복원(JSON 병합) 유지 · 대시보드 급한메모도 같은 저장소라 월별로 자동 정리","나의업무 메모격자·업무기록 메모목록 연동은 기존 그대로 유지"]},
  {v:"8.4", d:"2026.08.23", c:["업무관리 파일 끌어놓기 지원 — 큰 메모장 카드에 파일을 놓으면 첨부 대기에 추가","저장된 메모 블럭에 파일을 놓으면 해당 블럭에 즉시 첨부(초록 점선 표시, 블럭 이동 드래그와 자동 구분)"]},
  {v:"8.3", d:"2026.08.23", c:["카드 속 메모 칩 강화 — ⠿드래그로 다른 카드나 아래 블럭 풀로 이동","칩 클릭 시 펼쳐서 내용 다시보기·바로 수정·📎파일 보기/추가(다시 클릭하면 접힘)"]},
  {v:"8.2", d:"2026.08.23", c:["메모 블럭 콤팩트화(최소 칩형: 헤더·본문·파일영역 축소, 170px 그리드)","메모 블럭을 ⠿드래그해 위 업무 카드(예산관리 등)에 넣기 — 카드 안에 📅날짜·내용·📎n 칩으로 소속 표시","카드 칩의 ×로 블럭 풀로 되돌리기 · 풀에는 미배정 블럭만 표시"]},
  {v:"8.1", d:"2026.08.23", c:["업무관리 하단에 「큰 메모장」 추가 — 글자크기 4단계·글씨색 10색, 파일 첨부 후 저장","저장 시 오늘 날짜 배지가 붙은 「메모 블럭」으로 축적(일자별) — 블럭에서 바로 수정","블럭 ⠿드래그/◀▶ 이동, 블럭별 파일 추가·내려받기·삭제(브라우저 파일저장소 사용, 부서별 분리)"]},
  {v:"8.0", d:"2026.08.23", c:["업무관리 탭 미작동(클릭 안 됨·입력 안 됨) 근본 원인 수정 — 대시보드 주간보드와 함수명(wbLoad/wbSave) 충돌로 렌더 오류(list.map) 발생하던 것을 고유 이름으로 분리","이제 업무관리 카드 추가·입력·◀▶ 이동·드래그 모두 정상 동작"]},
  {v:"7.9", d:"2026.08.23", c:["탭 클릭 오류 수정 — 드래그 가능한 탭에서 미세 움직임이 드래그로 오인돼 클릭이 무시되던 문제 해결(움직임 거리 기반 판정)","이제 업무관리 등 모든 탭이 확실히 전환됩니다(탭 순서 드래그도 유지)"]},
  {v:"7.8", d:"2026.08.23", c:["업무관리 탭 위치를 팀원(자료) 뒤로 이동(저장된 탭 순서 초기화 반영)","업무관리 bind 오류(break 누락) 수정","업무관리 카드에 ◀▶ 이동 버튼 추가 — 터치기기 포함 모든 환경에서 순서변경 가능(드래그도 유지)"]},
  {v:"7.7", d:"2026.08.23", c:["팀원(자료) 탭: 카드 ⠿ 드래그로 순서변경 추가(내용·파일·메모 데이터 그대로 유지)","새 「업무관리」 탭 신설 — 제목·내용·색상라벨 카드를 ⠿ 드래그로 정렬하는 카드 보드(부서별 로컬 저장)"]},
  {v:"7.6", d:"2026.08.23", c:["대시보드 근무·수당 위젯 최소화 — 한 줄 요약(출근·퇴근·오늘야근·이번달 초과/출장수당) + ⚙상세는 팝오버로 접기"]},
  {v:"7.5", d:"2026.08.23", c:["대시보드 안내(매뉴얼) 카드 삭제 → 「근무·수당 관리」 위젯으로 교체","출근·퇴근 버튼(오늘 1회, 시각 수정 가능) · 야근시간 자동계산(19:00~24:00 구간)","이번달 누적 야근·초과근무수당(직급별 정액단가 직접입력) · 출장 횟수·출장수당 합계","본봉은 참고 표시(규정상 초과수당은 직급별 정액단가 기준)"]},
  {v:"7.4", d:"2026.08.23", c:["노트 편집기 폭 100% 확장 — 화면 가로를 꽉 채우게(가운데 정렬·최대폭 제한 제거)","본문이 맨 왼쪽부터 시작하도록 좌우 여백 축소(48→18px)","작성 영역 세로 확대(72→78vh)·문서 배경 정리"]},
  {v:"7.3", d:"2026.08.23", c:["노트 편집기 개편(모던 에디터형) — 어긋나던 줄무늬 배경 제거로 칸 정렬 문제 해결","깨끗한 흰 문서 + 넉넉한 여백·편한 행간(1.85)으로 쓰기 편하게","상단 기분이모지 등 장식 정리"]},
  {v:"7.2", d:"2026.08.23", c:["「업무관리」 탭 삭제(데이터 보존)","노트(서식) 책 표지 크기 대폭 축소(약 1/4)","편집화면 상단에 「노트 바로가기 띠」 추가 — 책장으로 안 나가고 노트끼리 직행·제목/날짜 검색·서식(개최계획·공문 등) 즉시 생성"]},
  {v:"7.1", d:"2026.08.23", c:["업무기록 「메모」→「메모목록」 명칭 변경","메모목록 칩에 하늘색 계통 배경·테두리 적용(가독성)"]},
  {v:"7.0", d:"2026.08.23", c:["업무관리 탭을 표형 관리표로 개편 — 구분·사업명·사업내용·소요예산·담당자 열","진척률 막대(%) + 상태칩(미정·예정·완료) 동시 관리, 인라인 편집(한글 안전)","구분(의회계획·시장/부시장계획·예산) 필터 + 요약 KPI(총사업·평균진척·완료·구분별)","표 붙여넣기 취합 확장(사업명·내용·예산·담당)"]},
  {v:"6.9", d:"2026.08.23", c:["「예산관리」 탭을 「업무관리」로 개편 — 3대 핵심사업 통합관리(사업 1건에 의회계획·시장/부시장계획·예산·보고일)","상태 칩 클릭으로 미정→예정→완료 전환, 인라인 편집(한글 안전), 표 붙여넣기 취합","요약 KPI(총사업·의회완료·시장완료·다가오는 보고일) · 부서별 로컬 저장(외부 전송 없음)","기존 예산관리 상세 기능·데이터는 보존(비활성)"]},
  {v:"6.8", d:"2026.08.23", c:["일정 폼: 주요내용 색을 제목 글씨색과 통일(별도 색 선택 UI 삭제)","업무기록 재배치: 검색→월선택→메모→주간완료업무→월간총평 순","업무기록에서 완료 TO-DO·일일동향(완료) 박스 및 추진실적 박스 제거(데이터는 보존)","업무기록 월 이동 ◀▶ 버튼 추가 — 월단위로 보기 쉽게","대시보드·메모장·업무기록 연동 강화"]},
  {v:"6.7", d:"2026.08.23", c:["한글 입력 오류 수정 — 모달(일정 추가) 열린 중 배경 자동 새로고침이 한글 조합을 끊던 문제 해결","일정 색상 3종(달력·제목·주요내용)을 10색 프리셋 팔레트로 변경","「메모」→「주요내용」 명칭 변경","공유자 입력칸을 주요내용 아래로 이동"]},
  {v:"6.6", d:"2026.08.23", c:["일정 추가 폼 재구성 — 제목·일시(날짜+시간 자유입력)·장소·공유자·메모·첨부파일만 남김","제거: 종료일·시간드롭다운·구분·출장여비·TO-DO·나만보기·구글등록","색상 3종 추가 — 달력 일정 색·제목 글씨색·메모 글씨색(일별 상세에 반영)","업무기록 연동 유지(월간업무에 반영 체크)"]},
  {v:"6.5", d:"2026.08.23", c:["AI 뉴스 포털에 「다음뉴스」 추가 — 구글·네이버·다음 3종(교차확인용, 최신순)"]},
  {v:"6.4", d:"2026.08.23", c:["「AI 뉴스」 탭 추가 — 정부 AI 정책·AI 공모전·화성시 AI/데이터·지자체 디지털혁신 뉴스 바로가기","기본 포털(구글뉴스/네이버뉴스) 선택 + 키워드 직접 추가·삭제(부서별 로컬 저장)","무서버 유지 — 클릭 시에만 포털 새 탭으로 이동"]},
  {v:"6.3", d:"2026.08.23", c:["업무기록에 「메모」 연동 표시 — 대시보드 급한메모·메모장 내용이 이 달 기록에 함께 표시(메모 클릭 시 메모장 탭 이동)","업무기록 검색창 추가 — 내용·날짜로 즉시 찾기(완료업무·메모 포함)"]},
  {v:"6.2", d:"2026.08.23", c:["날짜 등록 방식 단순화 — 유형 선택창(일일동향/일정/파일첨부) 제거","날짜 클릭 시 일정 폼으로 바로 진입","파일 첨부를 일정 폼 안에 통합(＋파일 추가·끌어놓기, 이 날짜에 저장)"]},
  {v:"6.1", d:"2026.08.23", c:["일정 추가 화면 단순화 — 색상 선택 기능 제거, 모든 일정 색상 하나로 통일","안내문 정리(삭제된 일일동향보고 안내 제거) — 일정·할 일·메모를 한 곳에 기록"]},
  {v:"6.0", d:"2026.08.23", c:["실사용 정리 개편 — 일일동향보고·업무타임라인·은하수길 화면 제거","화면 순서 재배열: 대시보드·메모장·업무기록·나의업무·예산관리·팀원(자료)·인수인계·민원관리·노트(서식)","대시보드의 일일동향보고 작성 버튼 제거"]},
  {v:"5.4", d:"2026.08.14", c:["변경 이력(체인지로그) 화면 추가 — 헤더 버전 클릭"]},
  {v:"5.3", d:"2026.08.14", c:["주간 업무 메모 저장 버그 수정(타이핑 즉시 저장)","주간 메모 요일칸 글자색 변경 기능 추가"]},
  {v:"5.2", d:"2026.07.09", c:["이전 버전"]},
];
const APP_VERSION=(APP_CHANGELOG[0]&&APP_CHANGELOG[0].v)||"0";
const APP_BUILD=(APP_CHANGELOG[0]&&APP_CHANGELOG[0].d)||"";
const DEFAULT_TABS=[["dashboard","대시보드"],["notepad","메모장"],["major","나의업무"],["team","자료관리"],["work","팀대시보드"],["handover","업무기록보드"],["takeover","인수인계"],["note","일기장"],["mindmap","마인드맵"],["community","커뮤니티"],];



// =========================================================================
//  업무 타임트리 — 블록 단위 커스터마이즈 대시보드 (독립 모듈)
// =========================================================================
const TT_COLORS={blue:"#2f6fed",green:"#2b9e5e",purple:"#8458e6",orange:"#e8913a",pink:"#e85f8a",gray:"#7a8699"};
const TT_PAGES=[["대시보드","🟦"],["업무 타임라인","🗂️"],["프로젝트 보드","📋"],["문서 저장소","📁"],["반복업무","🔁"],["회의·보고","🗣️"],["인수인계","🤝"],["설정","⚙️"]];



let _ttSaveT;


























// =========================================================================
//  업무 타임라인 — 시간선 위 ★ 업무 / 연·반기·분기·월 보기 / 마인드맵 연결
// =========================================================================
const TL_PALETTE=["#2f6fed","#2b9e5e","#8458e6","#e8913a","#e85f8a","#15a0a8","#c0392b","#7a8699"];








let _tlSaveT; 








// 보기 범위 계산
















// =========================================================================
//  마인드맵 — 수평 트리(뿌리→가지→하위) / 노드 추가·편집 / 월별 구성
// =========================================================================
const MM_PALETTE=["#8458e6","#2f6fed","#e8913a","#2b9e5e","#e85f8a","#15a0a8","#c0392b","#6b7a8d","#b8860b","#0a8754","#9b59b6","#d35400"];






let _mmSaveT; 






































// 부서 전환 모달


// 변경 이력(체인지로그) 오버레이

// ===== 플랫폼 소개(공모전 출품·처음 사용자용) — 헤더 「ℹ 소개」 버튼, 최초 1회 자동 표시 =====
const APP_INTRO={
  title:"별별 개인 업무 플랫폼",
  tagline:"브라우저에서 쓰는 공무원 개인 업무 기록·정리·인수인계 도구",
  why:[
    "일정·메모·업무기록·문서가 수첩·메신저·탐색기에 흩어져 월간보고·성과기록·인수인계 때마다 다시 찾아 쓰는 반복 작업이 생김",
    "담당자가 바뀌면 \"무엇을 언제 어떻게 했는지\"가 함께 사라져 후임자가 처음부터 다시 파악해야 함",
    "별도 시스템을 구축하기에는 예산·보안심의·유지관리 부담이 커서, 개인이 바로 쓸 수 있는 가벼운 도구가 필요"
  ],
  how:[
    ["웹과 로컬에서 사용","웹 주소로 접속하거나 프로그램 파일 전체를 같은 폴더에 복사해 index.html을 엽니다. AI·구글 연동에는 인터넷 연결이 필요합니다."],
    ["브라우저 저장","기본 기록은 현재 브라우저(localStorage·IndexedDB)에 저장합니다. AI·구글 연동 또는 공유를 선택하면 관련 데이터가 해당 서비스로 전송됩니다. JSON 백업과 복원이 가능합니다."],
    ["기록은 한 번, 활용은 여러 번","대시보드에 적은 일정·메모·업무가 업무기록보드에 자동으로 모이고, 인수인계 탭에서 담당업무별·기간별로 다시 정리됨"],
    ["AI는 선택","AI 키가 없어도 모든 기능이 동작. 키(Gemini 무료·Claude·ChatGPT)를 넣으면 보고 초안·문서 분석·인수인계 요약을 추가로 지원"],
    ["바이브코딩으로 제작","담당 공무원이 생성형 AI와 대화하며 직접 만들고 고쳐 온 도구(변경 이력 📋 참고). 필요한 기능을 담당자가 스스로 붙일 수 있음"]
  ],
  tabs:[
    ["대시보드","달력 중심 화면. 일정·일일동향·추진현황 등록, 급한 메모, 단기·장기 할 일, 시간별 메모"],
    ["메모장","제목·색상·크기 있는 큰 메모장과 월별 메모 목록. 🗂로 나의업무 메모함에 담기"],
    ["나의업무","담당업무(사무분장) 카드별 문서함·메모, 성과관리(성과계획·성과기록·면담)"],
    ["자료관리","팀원·연락처·공용 자료 보관"],
    ["팀대시보드","담당자 이름을 추가하고 지시사항·처리상태를 한 화면에서 주고받는 팀 보드"],
    ["업무기록보드","대시보드·메모·공지·첨부 등 모든 기록을 월별로 모아 검색·펼쳐보기·내려받기"],
    ["인수인계","사무분장 기준으로 기록·문서를 월별·분기별·연도별로 자동 분류, AI 요약정리, 인수인계서 내려받기"],
    ["일기장","날짜별 업무 일기와 사진"],
    ["마인드맵","생각 정리·업무 구조도"],
    ["커뮤니티","자주 쓰는 사이트·참고 링크 모음"]
  ],
  start:[
    "대시보드 달력에서 날짜를 눌러 오늘 일정·업무를 한 건 등록해 본다",
    "나의업무에서 「＋ 업무 추가」로 내 사무분장(담당업무)을 등록하고 관련 파일을 카드에 끌어다 놓는다",
    "인수인계 탭에서 월별·분기별로 정리된 결과를 보고, 필요하면 AI 설정 후 「요약정리」를 눌러 본다"
  ],
  note:"※ 심사·시연용 안내: 화면의 자료는 사용자가 직접 입력한 내용만 표시됩니다. 처음 열면 비어 있는 것이 정상이며, 「데이터·공유 → 가져오기」로 예시 자료(JSON)를 불러와 둘러볼 수 있습니다."
};


// 부서 전환 모달 이벤트


// ---- 공유 (휴대폰·동료) : JSON 내보내기/가져오기 -------------------------









// ---- 대시보드 ------------------------------------------------------------


// ===== 메모장 + 인수인계 (병합 이식) =====








const NP2_SEARCH_MODES=[
  {value:"all",label:"전체 검색",placeholder:"메모 제목이나 내용에 포함된 검색어를 입력하세요"},
  {value:"title",label:"문서 제목 검색",placeholder:"찾을 문서 제목을 입력하세요"},
  {value:"body",label:"문서 내용 검색",placeholder:"문서 내용에 포함된 검색어를 입력하세요"}
];




// ── 메모 보관함(완료·연락처 등 사용자 정의 분류) ──




// All dashboard records. Reads current workspace stores without changing them.


// File metadata only; base64 stays in IndexedDB and is fetched only when opened.


// =========================================================================
//  인수인계 — 사무분장(업무 카드) × 업무기록보드 × 문서함을 월별·분기별·연도별로 정리하고 AI로 요약
// =========================================================================
const HO_SUM_KEY="bigdata:hoSummaries";   // {periodKey:{text,at,provider,model,edited}}
const HO_PROFILE_KEY="bigdata:hoProfile"; // {name,dept,title,phone,note}
const HO_SRC_KEY="bigdata:hoSrcText";     // 사무분장표 붙여넣기 원문








// 기록(업무기록보드) + 문서(나의업무 문서함)를 하나의 목록으로




// 규칙 기반 정리(AI 없이도 동작) — 업무별 건수·완료·제목 목록













// 업무기록보드: 원본 기록을 바로 조회하는 통합 목록.













/* 팀업무관리: 부서별 저장 경계는 tmbLoad / tmbSave에 모아 둔다. */
const TMB_KEY = 'bigdata:teamWorkBoard';
const TMB_STATES = ['요청','확인','진행중','완료','불가'];
const TMB_ROLES = ['과장','팀장','주무관'];
let _tmbView = {workspace:'', q:'', owner:'', status:'', composer:null, detail:null, noticeEdit:null, noticeDraft:null, memberForm:false};




















/* 같은 팀 업무 레코드를 표·보드·담당자·월간 일정으로 보여 주는 데이터베이스 뷰. */



























/* Notion-inspired team workspace: no sample records, original store preserved. */
const TMB_PRIORITIES=['긴급','높음','보통','낮음'];






















// 같은 브라우저에서 열려 있는 업무 화면의 변경사항을 즉시 갱신합니다.
let _teamLiveChannel=null,_teamLiveTimer=null;
const _teamLiveSource='screen_'+Math.random().toString(36).slice(2);




tmbInitLive();

/* Diary and photo album. Original notes and memo data are preserved independently. */
const DIARY_KEY = 'bigdata:diaryEntries';
const DIARY_DRAFT_KEY = 'bigdata:diaryDraft';
const DIARY_PHOTO_FOLDER = '[일기사진]';
const diaryUI = { byWorkspace: Object.create(null), lightbox: null, keyBound: false };



































/* Simple team dashboard: separate empty roster, existing team data stays intact. */
// =========================================================================
//  팀대시보드 공유방 — 구글 Apps Script(드라이브 JSON) 중계로 팀원 간 팀대시보드 공유
//  공유 대상: 팀대시보드(담당자·지시·처리상태·팀 공지)만 · 개인 일정·메모·문서함·인수인계는 내 PC에만
// =========================================================================
const ROOM_KEY="bigdata:shareRoom"; // 작업공간(부서)별 {code,pw,name,by,owner,rev,lastPull,lastPush}
let _roomPushTimer=null,_roomApplying=false,_roomBusy=false,_roomPollTimer=null;


















const TDM_KEY = 'bigdata:teamDashboardMembers';
const TDS_VERSION = 'simple-v1';
const _tdsWorkspaceViews = Object.create(null);
























// ---- 금일 시간별 메모 (대시보드) — 날짜별로 저장, 지난 날짜도 조회 가능 ----
const HM_HOURS=[8,9,10,11,12,13,14,15,16,17,18,19];










// ---- 대시보드 헤더 블록 (제목·공지·초기화 — 이동/너비조절) ----


















// ---- 달력 ----------------------------------------------------------------
const WEEK_LABELS=["일","월","화","수","목","금","토"];

// 달력(일요일 시작)과 일치하는 주키: 그 주 일요일 날짜 기준. 표시는 ISO 주차로.

// ---- 대시보드 메모 (월별, 8칸 = 2줄×4칸) ----------------------------------
// ---- 사이드 패널 (메모장, 글로벌 누적) -----------------------------


// 오늘 정보 위젯: 날짜·시간(1초 갱신)·날씨(화성시, 1회 로딩)
let _twTimer=null, _twWeatherLoaded=false;




// 미니 달력: 할 일이 있는 날에 점 표시, 클릭하면 그 날 할 일 표시


// 구버전 연락처 자료도 삭제하지 않고 보존합니다.



// 헬퍼: i번째 업무 보장


// 주요업무 블록과 연결된 달력 일정 제거

// 현재 펼쳐진 업무 칸 저장 (DOM 값 → state)






// ── 구글 캘린더 연동 헬퍼 (①원클릭 ②ICS ③Apps Script) ──
















// 일정 저장 직후 백그라운드 전송 (Apps Script 중계 · 실패해도 저장에는 영향 없음)

const GAS_CODE=`// Retired unauthenticated bridge: no calendar, mail or Drive access.
function doGet(){ return ContentService.createTextOutput(JSON.stringify({ok:false,error:'retired'})).setMimeType(ContentService.MimeType.JSON); }
function doPost(){ return doGet(); }
`;
const GAS_GUIDE="기존 URL 방식 캘린더·공유방·자동 메일 연동은 중지되었습니다. 이전에 배포한 Apps Script 웹 앱은 배포 관리에서 보관 처리해야 외부 접근이 종료됩니다. 플랫폼의 구글 로그인 및 일정 파일 내보내기를 이용하세요.";







// ── 프로그램 종료 확인 (자동 저장 + 이메일 백업 옵션) ─────────────────────


// ── ✉ 간단 메일 (받는사람·제목·내용 입력 → Gmail 작성창 완성 상태로 열기 · 발송은 Gmail에서) ──




// ── 장기 리스트 (마감일·D-day) ──











// ---- 일일동향보고 탭 ------------------------------------------------------
// ---- 주간업무 이력 (전체 주차 집계 + 워드 다운로드) ----------------------


// 주차 키(일요일 날짜)로 모든 월에서 활동을 모아 주간업무 워드 생성





// ---- 주간업무 탭 ----------------------------------------------------------



// ---- 핵심과제 ------------------------------------------------------------




// ---- 지시사항 ------------------------------------------------------------



// ---- 월간보고 출력 -------------------------------------------------------
// ============================================================================
// 월간업무 — 완료 항목 월별 축적 (2026 기준)
//  · 대시보드 TO-DO 완료 → 월별 축적
//  · 일일동향보고 · 일정 완료 → 월별 축적
//  · 월간업무 자체 기록(추진실적)도 월별 축적
// ============================================================================






// 완료 항목 자동 수집(중복 없이 누적)







// 팀 구성 요약 문자열 (직위 기반)


// ---- 월별 이력 -----------------------------------------------------------



// ---- 팀원 (블록 편집) ----------------------------------------------------





const WM_SIZES=[{v:13,l:"작게"},{v:15,l:"보통"},{v:18,l:"크게"},{v:22,l:"아주크게"}];
let _wmPendFiles=[]; let _wmFileTarget=null;



// ---- 커뮤니티 (개인 피드형 게시판 · 향후 내부서버 연동 시 공유형 확장 가능) ----


const CM_CATS=["자유","질문","정보","아이디어","공지"];
const CM_COLORS={"자유":"#2b6cb0","질문":"#e67e22","정보":"#0e7c86","아이디어":"#7c4dbe","공지":"#c0392b"};







// ---- 구글 캘린더 연동 화면 -----------------------------------------------



// ==== 문서 자동입력 (PDF/DOCX/TXT → 일일동향 자동 채움) ====================
// 한국어 행정 보고서의 키워드 패턴을 인식해 일자·사업명·일시·장소·참석자·주요내용을 추출
const DOC_PATTERNS = {
  // ○ 일시 : 2026. 4. 25.(금) 14:00 ~ 16:00 / 일시: ... / 일 시 :
  when: /(?:^|\n)[\s○●◦・\-▣□]*(?:일\s*시|개최\s*일시|회의\s*일시|행사\s*일시)[\s:：\.]*([^\n]{1,80})/,
  // ○ 장소 : 시청 대강당 / 장 소 :
  place: /(?:^|\n)[\s○●◦・\-▣□]*(?:장\s*소|개최\s*장소|회의\s*장소)[\s:：\.]*([^\n]{1,80})/,
  // ○ 참석 : / 참 석 자 : / 참여자
  attendees: /(?:^|\n)[\s○●◦・\-▣□]*(?:참\s*석(?:자)?|참여자|참여\s*인원|참\s*가\s*자)[\s:：\.]*([^\n]{1,200})/,
  // ○ 주요 내용 : / 회의 안건 / 안건 / 주요 토의사항
  content: /(?:^|\n)[\s○●◦・\-▣□]*(?:주요\s*내용|회의\s*안건|안\s*건|토의\s*사항|논의\s*사항|회의\s*결과|주요\s*결과|결과)[\s:：\.]*([^]{1,800}?)(?=\n[\s○●◦・\-▣□]*(?:[가-힣]{1,8}\s*[:：])|$)/,
  // 제목: ㅇㅇㅇ 회의 결과 보고 / [사업명] 또는 첫 줄 큰 제목
  title: /(?:^|\n)[\s]*(?:【\s*제목\s*】|■\s*제\s*목|◎\s*제\s*목|제\s*목)[\s:：\.]*([^\n]{1,100})/,
};
// 날짜 추출: 2026. 4. 25.(금) / 2026-04-25 / 2026년 4월 25일 / 2026.4.25

// 추출 결과 → 일일동향 모달 데이터로 매핑

// 파일 → base64 (첨부 보관용)

// data URL → 다운로드 트리거

// 파일에서 텍스트 뽑기 (PDF / DOCX / TXT)





// =========================================================================
// 예산서 / 예산설명서 / 보충설명서 파싱 — 화성시 실제 양식에 맞춤
// =========================================================================
// 화성시 예산서: 부서 → 정책 → 단위 → 세부사업 → 편성목(201/207/301/308...) → 통계목(01/02...) → 금액(천원)
// 화성시 예산설명서: 페이지 | 세부사업명 | 통계목 | 부기명 | 예산액(A) | 전년도(B) | 비교증감 | 산출기초
// 화성시 보충설명서: 자유 서술형(사업개요/추진현황/예산내역/예상질문 등)

// ============================================================================
// 나의 업무 — 내 담당 업무 (블록 단위 편집·체크 필터·시드 데이터)
// ============================================================================
// 데이터 구조: localStorage "bigdata:majorPlan:YYYY"
//   = { strategies: [ { no, name, tasks: [ { id, no, name, team, budget, target, deadline,
//         purpose, period, content, status, plan, checked } ] } ] }

const MAJOR_KEY_PREFIX = "bigdata:majorPlan:";



// 기존 주요업무계획은 팀 구성과 관계없이 그대로 보존합니다.

// 2026년 주요업무계획 — 빅데이터팀 시드 (PDF 4-1·4-2·4-3 기반)


























const PERF_EVENTS=[
  {m:2, tag:"계획", color:"#2f80c8", label:"성과계획서 제출(2월말까지)"},
  {m:1, tag:"기록", color:"#27ae60", label:"1분기 성과기록(11~1월)"},
  {m:4, tag:"기록", color:"#27ae60", label:"2분기 성과기록(2~4월)"},
  {m:7, tag:"기록", color:"#27ae60", label:"3분기 성과기록(5~7월)"},
  {m:10, tag:"기록", color:"#27ae60", label:"4분기 성과기록(8~10월)"},
  {m:4, tag:"면담", color:"#c0392b", label:"상반기 성과면담·근평(4.30 기준)"},
  {m:10, tag:"면담", color:"#c0392b", label:"하반기 성과면담·근평(10.31 기준)"}
];



const MJ_FOLDER="[나의업무자료]";
const MJ_GROUP_SEED=[];





// ── 업무별 메모 (카드 아래 누적 · 500바이트 이내) ──
const MJ_MEMO_MAX=500;










// 신규 과제 기본 서식(화성시 주요업무계획 양식)

// 편집 모드: 좌측 과제목록(드래그·▲▼ 순서변경) + 우측 상세입력







// ============================================================================
// 예산관리 — 빅데이터팀 전용 (사업별 카드 + 통계목 세부 + 수정·추가·저장)
// ============================================================================
const BUDGET_KEY = "bigdata:budget:v2";





// 2026년 빅데이터팀 예산 시드 (예산서·메모리 기준, 단위: 천원)


const BUDGET_2026=[];

// ===== 2026 예산관리 (부서 전체 → 빅데이터팀 → 나의 업무) =====












// 활성 예산 데이터 헬퍼는 상단(연도별 버전)에서 정의됨


// ── 예산서 파서: 화성시 세출예산 사업명세서(2026 기준) 표준 레이아웃 자동 구조화 ──


// rows: 2차원 배열(헤더 포함). 열 규약 c0=부서 c1=정책 c2=단위 c3=세부사업 c5=편성목 c6=세목/본예산/○ c7=○상세(원) c8=예산액 c9=전년 c10=증감










// 저장된 연도 데이터만 읽기 (없으면 null - 총괄표용)






const BIZ_STATUS=["미정","예정","완료"];
const BIZ_SCOLOR={"미정":"#9aa4b2","예정":"#e39a2b","완료":"#2b8a3e"};
const BIZ_CATS=["의회계획","시장·부시장계획","예산","공통"];






// 예산 AI 질문용 — 올려둔 예산서 데이터(사업·항목·담당·메모)를 텍스트 근거자료로 변환








// ---- 시작 ----------------------------------------------------------------
// 2026년 1~5월 시드: 4월 완전판(1년 실적취합)을 기반으로 각 월 말까지의 누적 보고서 생성
(function seedMonths(){
  /* 클린 스타트: 시드 데이터를 주입하지 않습니다. (빈 플랫폼으로 시작) */
})();
GCAL.init();
// 구글연동이 설정돼 있으면 시작 시 캘린더 목록 자동 로드 (달력의 ☁ 보낼 캘린더 칩용)
if(gasUrlGet() && !gasCalListGet().length){
  (async()=>{ try{ const r=await fetch(gasUrlGet()+"?action=cals"); const j=await r.json();
    const names=(j&&j.calendars)||[]; if(names.length){ gasCalListSet(names); rerender(); } }catch(_){} })();
}
// 전역 키보드 단축키: 입력창의 전파 차단보다 먼저 저장을 처리합니다.
document.addEventListener("keydown",(e)=>{
  if(e.key==="Escape"&&state.modal){ closeModal(); return; }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){
    e.preventDefault();
    const save=$("saveBtn"); if(save) save.click();
  }
},true);
window.addEventListener("beforeunload",e=>{
  if(state.restoringBackup) return;
  let failed=false; try{ persist(); }catch(_){ failed=true; }
  if(failed||np2HasUnsavedDraft()){ e.preventDefault(); e.returnValue=""; }
});
// 저장된 작성자 복원 (부서별)
(function(){ try{ const m=loadGlobal("bigdata:me",null); if(m) state.me=m; }catch(e){} })();
(function(){ try{ const t=loadGlobal("bigdata:appTitle",null); if(t && String(t).indexOf("업무현황 월간보고")>=0){ saveGlobal("bigdata:appTitle","별별 개인 업무 플랫폼"); } }catch(e){} })();
// ── 부서별 최초 진입 시 기본 예시(시드) — 비어 있을 때만, 1회 ──

// 홈 화면 아이콘·앱 모드용 매니페스트 (http/https로 열 때만 적용 · file://은 미지원)
(function(){
  try{
    if(location.protocol==="file:") return;
    if(document.querySelector('link[rel="manifest"]')) return;
    var ic=document.querySelector('link[rel="apple-touch-icon"]');
    var href=ic?ic.getAttribute("href"):"";
    var mf={ name:"별별 개인 업무 플랫폼", short_name:"별별업무",
      start_url: location.pathname+location.search, scope: location.pathname.replace(/[^\/]*$/,""),
      display:"standalone", background_color:"#14335e", theme_color:"#14335e", lang:"ko",
      icons: href?[{src:href,sizes:"192x192",type:"image/png",purpose:"any"},
                   {src:href,sizes:"512x512",type:"image/png",purpose:"any maskable"}]:[] };
    var b=new Blob([JSON.stringify(mf)],{type:"application/manifest+json"});
    var l=document.createElement("link"); l.rel="manifest"; l.href=URL.createObjectURL(b);
    document.head.appendChild(l);
  }catch(e){}
})();
seedWorkspaceIfEmpty();
// 드래그 종료 시 잔여 흐림·강조 상태 전역 정리 (화면이 흐려진 채 남는 현상 방지)
(function(){ const clear=()=>{ document.querySelectorAll(".dash-dragging,.todo-block.dragging,.todo-block.over,.dash-drop-before,.dhb-dragging,.dhb-drop").forEach(el=>el.classList.remove("dash-dragging","dragging","over","dash-drop-before","dhb-dragging","dhb-drop")); };
  document.addEventListener("dragend",clear,true); document.addEventListener("drop",clear,true); window.addEventListener("mouseup",clear); })();
render();
