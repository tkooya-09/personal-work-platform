function bindBudget(){
  // ── 🤖 예산 AI 질문 (올려둔 예산서 자료만 근거로 답변) ──
  const bga=$("bgAiAsk"); if(bga) bga.onclick=async()=>{
    const q=(($("bgAiQ")||{}).value||"").trim();
    if(!q){ alert("질문을 입력하세요. 예) 담당 사업의 예산 금액은?"); return; }
    const digest=budgetAiDigest();
    if(!digest||digest.split("\n").length<2){ alert("예산 데이터가 없습니다.\n먼저 「📥 예산서 올리기」로 예산서를 불러오세요."); return; }
    if(!aiEnsureKey()) return;
    bga.disabled=true; const o=bga.textContent; bga.textContent="답변 중…";
    try{
      const pr="당신은 예산 자료 전용 조회 도우미입니다. 아래 [예산 자료]에 적힌 내용만 근거로 한국어로 간결하게 답하세요.\n규칙:\n1) 자료에 없는 내용은 절대 추측하지 말고 \"자료에서 확인되지 않습니다\"라고 답할 것\n2) 금액을 답할 때는 단위(천원)를 붙이고, 근거가 된 사업명을 함께 표시할 것\n3) 여러 건이면 목록으로 정리하고 합계를 표시할 것\n\n[예산 자료]\n"+digest.slice(0,180000)+"\n\n[질문]\n"+q;
      const out=await askAI(pr);
      saveGlobal("bigdata:bgAi:"+budgetYear(),{q,a:String(out||"").trim(),at:Date.now()});
      rerender();
    }catch(e){ alert("답변 실패: "+((e&&e.message)||"")+"\nAI 키 상태를 확인하세요."); bga.disabled=false; bga.textContent=o; }
  };
  const bgq=$("bgAiQ"); if(bgq) bgq.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); const b=$("bgAiAsk"); if(b) b.click(); } });
  const bgc=$("bgAiClear"); if(bgc) bgc.onclick=()=>{ saveGlobal("bigdata:bgAi:"+budgetYear(),null); rerender(); };
  if(!state.budgetOpen) state.budgetOpen=new Set();
  if(!state.budgetPolOpen) state.budgetPolOpen=new Set([0]);
  // 연도 선택·추가
  document.querySelectorAll("[data-byear]").forEach(b=>b.onclick=()=>{ state.budgetYear=b.dataset.byear; state.budgetOpen=new Set(); state.budgetPolOpen=new Set([0]); rerender(); });
  const yAdd=$("bgYearAdd"); if(yAdd) yAdd.onclick=()=>{ const cur=new Date().getFullYear(); const y=prompt("추가할 연도를 입력하세요. (예: "+(cur+1)+")", String(cur+1)); if(y===null) return; const yy=(y||"").trim(); if(!/^\d{4}$/.test(yy)){ alert("4자리 연도를 입력하세요."); return; } state.budgetYear=yy; state.budgetOpen=new Set(); state.budgetPolOpen=new Set([0]); rerender(); };
  // ── 예산 자료함 (연도·부서별 파일 저장) ──
  const BG_FOLDER="[예산자료]";
  const bgYr=budgetYear();
  const bgRenderFiles=async()=>{ const box=$("bgFileList"); if(!box) return; let all=[];
    try{ all=await FileDB.all(); }catch(e){ box.innerHTML='<p class="hint-sm" style="color:#c0392b">이 브라우저는 파일 저장(IndexedDB)을 지원하지 않습니다.</p>'; return; }
    const listF=all.filter(r=>r.ws===wsCurrent()&&r.folder===BG_FOLDER&&r.year===bgYr).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
    box.innerHTML=listF.length?listF.map(r=>`<div class="bg-file" data-bgfopen="${r.id}" title="${esc(r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기">
        <span class="bg-file-ico">${fileIcon(r.name)}</span>
        <span class="bg-file-nm">${esc(r.name)}</span>
        <button class="bg-file-del" data-bgfdel="${r.id}" title="삭제">×</button>
      </div>`).join(""):`<div class="bg-file-example"><div class="hint-sm" style="color:#98a1ad;margin-bottom:6px">📌 예시 — 이렇게 예산 문서를 모아두면 편리해요 (실제 파일을 올리면 대체됩니다)</div>
        <div class="bg-file-example-grid">
          <div class="bg-file ex"><span class="bg-file-ico">📊</span><span class="bg-file-nm">2026년 합본예산서.xlsx</span></div>
          <div class="bg-file ex"><span class="bg-file-ico">📄</span><span class="bg-file-nm">AI혁신학교 집행계획.hwp</span></div>
          <div class="bg-file ex"><span class="bg-file-ico">📄</span><span class="bg-file-nm">공모사업 정산보고서.pdf</span></div>
        </div>
      </div>`;
    const cnt=$("bgFileCount"); if(cnt) cnt.textContent=listF.length?`(${listF.length}건)`:"";
    box.querySelectorAll("[data-bgfopen]").forEach(c=>c.onclick=async(e)=>{ if(e.target.closest("[data-bgfdel]")) return; try{ const r=await FileDB.get(c.dataset.bgfopen); if(r) downloadDataURL(r.dataUrl,r.name); }catch(err){ alert("열기 실패"); } });
    box.querySelectorAll("[data-bgfdel]").forEach(x=>x.onclick=async(e)=>{ e.stopPropagation(); const r=await FileDB.get(x.dataset.bgfdel); if(!r) return; if(!confirm(`「${r.name}」을(를) 삭제할까요?`)) return; await FileDB.del(r.id); bgRenderFiles(); });
  };
  const bgSaveFiles=async(fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"bgf_"+uid(), ws:wsCurrent(), folder:BG_FOLDER, year:bgYr, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
      catch(err){ alert("저장 실패: "+(err.message||err)); }
    }
    if(ok) bgRenderFiles();
  };
  const bgFBtn=$("bgFileBtn"), bgFIn=$("bgFileInput");
  if(bgFBtn&&bgFIn){ bgFBtn.onclick=()=>bgFIn.click(); bgFIn.onchange=()=>{ const arr=[...bgFIn.files]; bgFIn.value=""; bgSaveFiles(arr); }; }
  const bgDrop=$("bgFileDrop");
  if(bgDrop){
    ["dragenter","dragover"].forEach(ev=>bgDrop.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); bgDrop.classList.add("bg-filedrop-on"); } }));
    bgDrop.addEventListener("dragleave",e=>{ if(!bgDrop.contains(e.relatedTarget)) bgDrop.classList.remove("bg-filedrop-on"); });
    bgDrop.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); bgDrop.classList.remove("bg-filedrop-on"); bgSaveFiles(e.dataTransfer.files); } });
  }
  bgRenderFiles();
  // 예산서 불러오기
  const impBtn=$("bgImportBtn"), impFile=$("bgImportFile");
  if(impBtn&&impFile){ impBtn.onclick=()=>impFile.click();
    impFile.onchange=(e)=>{ const f=e.target.files&&e.target.files[0]; impFile.value=""; if(!f) return;
      const nm=f.name.toLowerCase();
      if(nm.endsWith(".csv")){ const rd=new FileReader(); rd.onload=()=>{ try{ const rows=budgetParseCSV(String(rd.result||"")); budgetApplyImport(budgetParseRows(rows), f.name); }catch(err){ alert("CSV 분석 실패: "+(err.message||err)); } }; rd.readAsText(f,"utf-8"); return; }
      // .xlsx / .xls → SheetJS 필요
      budgetLoadSheetJS((lerr)=>{ if(lerr||!window.XLSX){ alert("엑셀 해석 모듈을 불러오지 못했습니다.\n엑셀을 「다른 이름으로 저장 → CSV UTF-8」로 저장한 뒤 그 CSV 파일을 올려주세요."); return; }
        const rd=new FileReader(); rd.onload=()=>{ try{ const wb=XLSX.read(new Uint8Array(rd.result),{type:"array"}); const ws=wb.Sheets[wb.SheetNames[0]]; const rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:""}); budgetApplyImport(budgetParseRows(rows), f.name); }catch(err){ alert("엑셀 분석 실패: "+(err.message||err)); } }; rd.readAsArrayBuffer(f);
      });
    };
  }
  const impReset=$("bgImportReset"); if(impReset) impReset.onclick=()=>{ if(!confirm("불러온 예산서를 지우고 내장 기본값(2026 합본예산서)으로 되돌릴까요?\n(사업별 메모·담당자·태그 기록은 사업명이 같으면 유지됩니다)")) return; budgetImportClear(); rerender(); };
  document.querySelectorAll("[data-bgview]").forEach(b=>b.onclick=()=>{ state.budgetView=b.dataset.bgview; rerender(); });
  document.querySelectorAll("[data-bgpol]").forEach(h=>h.onclick=()=>{ const i=+h.dataset.bgpol; if(state.budgetPolOpen.has(i)) state.budgetPolOpen.delete(i); else state.budgetPolOpen.add(i); rerender(); });
  document.querySelectorAll("[data-bgtoggle]").forEach(h=>h.onclick=(e)=>{ if(e.target.closest("input,textarea,button,label")) return; const id=h.dataset.bgtoggle; if(state.budgetOpen.has(id)) state.budgetOpen.delete(id); else state.budgetOpen.add(id); rerender(); });
  document.querySelectorAll("[data-bgteam]").forEach(c=>c.onchange=()=>{ budgetSetAnno(c.dataset.bgteam,{team:c.checked}); rerender(); });
  document.querySelectorAll("[data-bgmine]").forEach(c=>c.onchange=()=>{ budgetSetAnno(c.dataset.bgmine,{mine:c.checked}); rerender(); });
  document.querySelectorAll("[data-bgsave]").forEach(b=>b.onclick=()=>{ const id=b.dataset.bgsave; const ta=document.querySelector(`[data-bgnote="${id}"]`); if(ta) budgetSetAnno(id,{note:ta.value}); const st=document.querySelector(`[data-bgstat="${id}"]`); if(st){ st.textContent="저장됨 · "+new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}); } });
  document.querySelectorAll("[data-bgnote]").forEach(ta=>{ ta.addEventListener("keydown",e=>e.stopPropagation()); });
  // 집행 항목별 메모 — 접기 토글
  document.querySelectorAll("[data-bgitmemotoggle]").forEach(b=>b.onclick=()=>{ const key=b.dataset.bgitmemotoggle; if(!state.bgItemMemoOpen) state.bgItemMemoOpen=new Set(); if(state.bgItemMemoOpen.has(key)) state.bgItemMemoOpen.delete(key); else state.bgItemMemoOpen.add(key); rerender(); });
  // 집행 항목별 메모 (blur 자동저장)
  document.querySelectorAll("[data-bgitmemo]").forEach(inp=>{ inp.addEventListener("keydown",e=>e.stopPropagation()); inp.onblur=()=>{ const [id,ii]=inp.dataset.bgitmemo.split("::"); const a=budgetAnno(id); const itemNotes=Object.assign({}, a.itemNotes||{}); if(inp.value.trim()) itemNotes[ii]=inp.value; else delete itemNotes[ii]; budgetSetAnno(id,{itemNotes}); }; });
  // 집행 항목별 담당자·비고 (blur 자동저장)
  document.querySelectorAll("[data-bgitmeta]").forEach(inp=>{ inp.addEventListener("keydown",e=>e.stopPropagation()); inp.onblur=()=>{ const [id,ii,field]=inp.dataset.bgitmeta.split("::"); const a=budgetAnno(id); const itemMeta=Object.assign({}, a.itemMeta||{}); const cur=Object.assign({}, itemMeta[ii]||{}); if(inp.value.trim()) cur[field]=inp.value.trim(); else delete cur[field]; if(Object.keys(cur).length) itemMeta[ii]=cur; else delete itemMeta[ii]; budgetSetAnno(id,{itemMeta}); }; });
  // 담당자 추가
  document.querySelectorAll("[data-bgownadd]").forEach(b=>b.onclick=()=>{ const id=b.dataset.bgownadd; const a=budgetAnno(id); const owners=Array.isArray(a.owners)?a.owners.slice():[]; owners.push({name:"",task:""}); budgetSetAnno(id,{owners}); if(!state.budgetOpen) state.budgetOpen=new Set(); state.budgetOpen.add(id); rerender(); });
  // 담당자 이름/업무 (blur 자동저장)
  const saveOwnerField=(key, field, val)=>{ const [id,oi]=key.split("::"); const a=budgetAnno(id); const owners=Array.isArray(a.owners)?a.owners.map(o=>Object.assign({},o)):[]; if(!owners[oi]) owners[oi]={name:"",task:""}; owners[oi][field]=val; budgetSetAnno(id,{owners}); };
  document.querySelectorAll("[data-bgownnm]").forEach(inp=>{ inp.addEventListener("keydown",e=>e.stopPropagation()); inp.onblur=()=>saveOwnerField(inp.dataset.bgownnm,"name",inp.value); });
  document.querySelectorAll("[data-bgowntask]").forEach(inp=>{ inp.addEventListener("keydown",e=>e.stopPropagation()); inp.onblur=()=>saveOwnerField(inp.dataset.bgowntask,"task",inp.value); });
  document.querySelectorAll("[data-bgowndel]").forEach(x=>x.onclick=()=>{ const [id,oi]=x.dataset.bgowndel.split("::"); const a=budgetAnno(id); const owners=Array.isArray(a.owners)?a.owners.slice():[]; owners.splice(+oi,1); budgetSetAnno(id,{owners}); rerender(); });
}
function bindBudgetLegacy(){
  const bgfRender=async()=>{ const box=$("bgfList"); if(!box) return;
    let all=[]; try{ all=await FileDB.all(); }catch(e){ box.innerHTML='<p class="empty">이 브라우저는 파일 저장을 지원하지 않습니다.</p>'; return; }
    const list=all.filter(r=>r.ws===wsCurrent()&&r.folder==="[예산자료]").sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
    box.innerHTML=list.length? list.map(r=>`<div style="display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px dashed var(--line2)">
      <span style="font-size:17px">${fileIcon(r.name)}</span>
      <b style="font-size:13px;cursor:pointer;color:#1c3d6e" data-bgfdl="${r.id}" title="클릭하여 열기/다운로드">${esc(r.title||r.name)}</b>
      <span class="hint-sm" style="color:#98a1ad">${esc(r.name)} · ${fmtBytes(r.size)}</span>
      <span style="margin-left:auto;display:flex;gap:4px;flex:0 0 auto">
        <button class="ghost-btn" data-bgfdl="${r.id}" style="padding:3px 10px;font-size:11.5px;color:#1c5d99">⬇ 열기</button>
        <button class="ghost-btn" data-bgfrn="${r.id}" style="padding:3px 8px;font-size:11.5px" title="제목 수정">✏</button>
        <button class="ghost-btn" data-bgfdel="${r.id}" style="padding:3px 8px;font-size:11.5px;color:#c0392b" title="삭제">×</button>
      </span></div>`).join("") : '<p class="empty" style="padding:8px 0">아직 파일이 없습니다. 「＋ 파일 추가」로 2026년 합본예산서·세입세출설명서 등을 올려두세요.</p>';
    box.querySelectorAll("[data-bgfdl]").forEach(b=>b.onclick=async()=>{ try{ const r=await FileDB.get(b.dataset.bgfdl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(e){ alert("파일 열기에 실패했습니다."); } });
    box.querySelectorAll("[data-bgfrn]").forEach(b=>b.onclick=async()=>{ const r=await FileDB.get(b.dataset.bgfrn); if(!r) return; const t=prompt("제목 수정 (예: 2026년 합본예산서)", r.title||r.name); if(t===null) return; r.title=(t||"").trim()||r.name; await FileDB.put(r); bgfRender(); });
    box.querySelectorAll("[data-bgfdel]").forEach(b=>b.onclick=async()=>{ const r=await FileDB.get(b.dataset.bgfdel); if(!r) return; if(!confirm(`「${r.title||r.name}」 파일을 삭제할까요?`)) return; await FileDB.del(r.id); bgfRender(); });
  };
  const bgfA=$("bgfAdd"), bgfF=$("bgfFile");
  if(bgfA&&bgfF){ bgfA.onclick=()=>bgfF.click();
    bgfF.onchange=async(e)=>{ const arr=[...e.target.files]; bgfF.value="";
      for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB를 초과하여 건너뜁니다.`); continue; }
        const t=prompt(`「${file.name}」\n목록에 표시할 제목을 입력하세요`, file.name.replace(/\.[^.]+$/,""));
        try{ const dataUrl=await fileToBase64(file);
          await FileDB.put({id:"bgf_"+uid(), ws:wsCurrent(), folder:"[예산자료]", title:(t||"").trim()||file.name, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()});
        }catch(err){ alert("저장 실패: "+(err.message||err)); }
      }
      bgfRender();
    };
  }
  bgfRender();
  const year = state.budgetYear || "2026";
  state.budgetYear = year;
  if(!state.budgetData) state.budgetData = loadBudget(year);
  if(!state.budgetExpanded) state.budgetExpanded = new Set();
  const data = state.budgetData;
  const save = ()=>saveBudget(year, data);
  bindImportPanel("budget");
  
  // 연도 전환
  document.querySelectorAll("[data-byear]").forEach(btn=>btn.onclick=()=>{
    state.budgetYear=btn.dataset.byear;
    state.budgetData=loadBudget(state.budgetYear);
    state.budgetExpanded=new Set();
    rerender();
  });
  // 빈 연도 추가
  const ay=$("byAddYear"); if(ay) ay.onclick=()=>{
    const v=($("byNew")||{}).value?.trim()||""; const y=String(Number(v)||Number(year)+1);
    if(loadBudgetRaw(y)){ if(!confirm(y+"년이 이미 있습니다. 빈 시드로 덮어쓸까요?")) return; }
    state.budgetYear=y; state.budgetData={year:y, projects:[]};
    saveBudget(y, state.budgetData); state.budgetExpanded=new Set(); rerender();
  };
  // 현재 연도 복사 → 새 연도
  const cy=$("byCopyYear"); if(cy) cy.onclick=()=>{
    const v=($("byNew")||{}).value?.trim()||""; const y=String(Number(v)||Number(year)+1);
    if(y===year){ alert("복사 대상 연도를 다르게 입력하세요. (빈 칸이면 다음 해로 만듭니다)"); return; }
    if(loadBudgetRaw(y)){ if(!confirm(y+"년이 이미 있습니다. "+year+"년 내용으로 덮어쓸까요?")) return; }
    // 깊은 복사 + 올해 본예산을 새해 전년도로 이동
    const copy = JSON.parse(JSON.stringify(data));
    copy.year = y;
    copy.projects.forEach(p=>p.items.forEach(it=>{ it.prev = it.budget; }));
    state.budgetYear=y; state.budgetData=copy;
    saveBudget(y, copy); state.budgetExpanded=new Set();
    alert(year+"년 예산을 복사해 "+y+"년을 만들었습니다.\n(올해 본예산이 "+y+"년 '전년도'로 자동 이동했습니다. 금액만 조정하세요.)");
    rerender();
  };
  // 편집 토글
  const et=$("byEditToggle"); if(et) et.onclick=()=>{ state.budgetEdit=!state.budgetEdit; rerender(); };
  
  // 사업 블록 펼침/접기
  document.querySelectorAll("[data-bptoggle]").forEach(el=>el.onclick=()=>{
    const id=el.dataset.bptoggle;
    if(state.budgetExpanded.has(id)) state.budgetExpanded.delete(id); else state.budgetExpanded.add(id);
    rerender();
  });
  // 이 사업 수정 → 편집모드 진입
  document.querySelectorAll("[data-bpedit]").forEach(btn=>btn.onclick=(e)=>{
    e.stopPropagation();
    state.budgetEdit=true; rerender();
  });
  
  // 사업 필드 수정
  document.querySelectorAll("[data-bpfield]").forEach(el=>{
    const h=()=>{ const p=data.projects.find(x=>x.id===el.dataset.bp); if(p){ p[el.dataset.bpfield]=el.value; save(); } };
    el.onchange=h; el.onblur=h;
  });
  // 통계목 필드 수정
  document.querySelectorAll("[data-bifield]").forEach(el=>{
    const h=()=>{
      const p=data.projects.find(x=>x.id===el.dataset.bp); if(!p) return;
      const it=p.items.find(x=>x.id===el.dataset.bi); if(!it) return;
      const f=el.dataset.bifield;
      if(f==="budget"||f==="prev") it[f]=Number(el.value)||0; else it[f]=el.value;
      save();
      if(f==="budget"||f==="prev"||f==="src") rerender();
    };
    el.onchange=h;
    if(!["budget","prev","src"].includes(el.dataset.bifield)) el.onblur=h;
  });
  // 사업 삭제
  document.querySelectorAll("[data-bpdel]").forEach(btn=>btn.onclick=()=>{
    if(!confirm("이 사업을 삭제할까요?")) return;
    data.projects=data.projects.filter(p=>p.id!==btn.dataset.bpdel); save(); rerender();
  });
  // 통계목 삭제
  document.querySelectorAll("[data-bidel]").forEach(btn=>btn.onclick=()=>{
    const p=data.projects.find(x=>x.id===btn.dataset.bp); if(!p) return;
    p.items=p.items.filter(it=>it.id!==btn.dataset.bidel); save(); rerender();
  });
  // 통계목 추가
  document.querySelectorAll("[data-biadd]").forEach(btn=>btn.onclick=()=>{
    const p=data.projects.find(x=>x.id===btn.dataset.biadd); if(!p) return;
    p.items.push({id:p.id+"-"+Date.now(), cat:"201 일반운영비", sub:"사무관리비", note:"", budget:0, prev:0, src:"시비"});
    save(); rerender();
  });
  // 사업 추가
  const ap=$("byAddProject"); if(ap) ap.onclick=()=>{
    const nid="b"+Date.now();
    data.projects.push({id:nid, name:"새 사업", owner:"", core:"", items:[{id:nid+"-1", cat:"201 일반운영비", sub:"사무관리비", note:"", budget:0, prev:0, src:"시비"}]});
    save(); rerender();
  };
}
function ownerChips(selected, attr){
  return TEAM.map(t=>{ const on=selected.includes(t.id); const c=colorOf(t.id);
    return `<button type="button" class="chip" data-${attr}="${t.id}" style="${on?`background:${c};border-color:${c};color:#fff`:`color:${c};border-color:${c}66`}">${t.name}</button>`;
  }).join("");
}
function modalHTML(){
  const m=state.modal; if(!m) return "";
  if(m.kind==="share") return shareModalHTML(m.json);
  let inner="";
  if(m.kind==="picker"){
    const ds=m.date||"";
    const dt=ds?new Date(ds+"T00:00:00"):null;
    const dw=dt?["일","월","화","수","목","금","토"][dt.getDay()]:"";
    const dateLabel=dt?`${dt.getFullYear()}. ${dt.getMonth()+1}. ${dt.getDate()}.(${dw})`:"";
    inner=`<h3 class="modal-h">📅 ${esc(dateLabel)} 등록</h3>
      <div class="pick-grid">
        <button class="pick-card pick-daily" id="pickDaily">
          <div class="pick-ico">📰</div>
          <div class="pick-tit">일일동향보고</div>
          <div class="pick-sub">주기적으로 관리해야 할 <b>업무</b><br>(회의·교육·정책추진 등)<br><span style="color:#2b8a3e">✓ 월간보고 반영</span></div>
        </button>
        <button class="pick-card pick-sched" id="pickSched">
          <div class="pick-ico">📌</div>
          <div class="pick-tit">일정</div>
          <div class="pick-sub">단순 <b>알림용</b><br>(해커톤 마감·행사 D-day 등)<br><span style="color:#8a5a00">참고용 · 카운트 제외</span></div>
        </button>
        <button class="pick-card pick-note" id="pickFile">
          <div class="pick-ico">📎</div>
          <div class="pick-tit">파일 첨부</div>
          <div class="pick-sub">이 날짜에 <b>파일 저장</b><br>(회의자료·보고서·증빙 등)<br><span style="color:#1c5d99">달력 칸에 끌어놓아도 저장</span></div>
        </button>
      </div>
      <div class="modal-foot"><button class="ghost-btn" id="mCancel">취소</button></div>`;
  } else if(m.kind==="tripview"){
    const mk=state.month; const [yy,mm]=mk.split("-");
    const st=tripMonthStat(mk);
    const rows=st.items.slice().sort((a,b)=>String(a.date||"").localeCompare(String(b.date||"")));
    inner=`<h3 class="modal-h">🚌 ${yy}년 ${Number(mm)}월 출장 내역</h3>
      <div class="trip-sum"><span>출장 <b>${st.count}</b>회</span><span class="trip-sum-amt">여비 합계 <b>${st.sum.toLocaleString()}</b>원</span></div>
      ${rows.length?`<div class="trip-list">${rows.map(x=>{ const t=x.trip||{};
        const tag = t.area==="out" ? "관외(실비)" : (t.hours==="under4"?"관내 4h미만":"관내 4h이상")+(t.car?" · 관용차":"");
        return `<div class="trip-item"><span class="trip-d">${esc(String(x.date||"").slice(5))}</span><b class="trip-t">${esc(x.title||"(제목 없음)")}</b><span class="trip-tag">${tag}</span><span class="trip-amt2">${tripCalc(t).toLocaleString()}원</span></div>`;
      }).join("")}</div>`:`<div class="rp-empty">이 달 출장 기록이 없습니다.<br>일정 등록창에서 <b>「🚌 출장」</b>을 체크하면 여비가 자동 계산되어 이곳에 쌓입니다.</div>`}
      <p class="hint-sm" style="margin:8px 0 0">기준 — 관내: 4시간 이상 20,000원 / 4시간 미만 10,000원, 관용차 이용 시 10,000원 차감 · 관외: 실비 (2026년 기준)</p>
      <div class="modal-foot"><button class="ghost-btn" id="tripCopy" style="margin-right:auto;color:#1c5d99">⧉ 복사</button><button class="ghost-btn" id="mCancel">닫기</button></div>`;
  } else if(m.kind==="gsync"){
    inner=`<h3 class="modal-h">구글 연동 안내</h3><p>기존 URL 방식의 캘린더·공유방·자동 메일 연동은 보안 점검으로 중지되었습니다.</p><p>구글 로그인 또는 일정 파일 내보내기를 이용하세요. 이전에 배포한 Apps Script 웹 앱은 배포 관리에서 보관 처리해야 외부 접근이 종료됩니다.</p><div class="modal-foot"><button class="ghost-btn" id="mCancel">닫기</button></div>`;
  } else if(m.kind==="datenote"){
    const ds=m.date||"";
    const dt=ds?new Date(ds+"T00:00:00"):null;
    const dw=dt?["일","월","화","수","목","금","토"][dt.getDay()]:"";
    const dateLabel=dt?`${dt.getFullYear()}. ${dt.getMonth()+1}. ${dt.getDate()}.(${dw})`:"";
    inner=`<h3 class="modal-h">📎 ${esc(dateLabel)} 파일 첨부</h3>
      <div class="field" id="mDateDrop" style="border:2px dashed #c3ccd6;border-radius:10px;padding:16px;text-align:center;background:#fbfcfd">
        <input type="file" id="mDateFile" multiple style="display:none">
        <button type="button" class="cta" id="mDateFileBtn" style="font-size:12.5px;padding:7px 16px">＋ 파일 추가</button>
        <div class="hint-sm" style="margin-top:6px">또는 파일을 이 영역에 끌어다 놓기</div>
        <div id="mDateFileList" style="display:flex;flex-direction:column;gap:4px;margin-top:12px;text-align:left"></div>
      </div>
      <div class="modal-foot">
        <span style="flex:1"></span>
        <button class="ghost-btn" id="mCancel">닫기</button>
      </div>`;
  } else if(m.kind==="daily"){
    const sel = m.linkTask || localStorage.getItem(wsKey("bigdata:lastLinkTask")) || (state.data.core[0]||{}).id;
    const editId = m.editId || "";
    const whenVal = m.when || (editId?"":defaultWhen(m.date));
    // 첨부파일: 신규는 m.attachment(자동입력에서 전달), 수정은 저장된 dailies에서 조회
    const existDaily = editId ? (state.data.dailies||[]).find(x=>x.id===editId) : null;
    const attach = m.attachment || (existDaily && existDaily.attachment) || null;
    inner=`<h3 class="modal-h">📰 일일동향보고 ${editId?"수정":"작성"}</h3>
      <input type="hidden" id="mEditId" value="${editId}">
      <input type="hidden" id="mSeriesId" value="${m.seriesId||""}">
      <div class="row2">
        <div class="field"><label class="field-label">유형</label>
          <div class="seg-wrap" id="mTypeSeg">${["회의","행사","교육","간담회","업무추진","출장","기타"].map(t=>`<button type="button" class="seg ${(m.type||"회의")===t?"active":""}" data-type="${t}" style="${TYPE_COLORS[t]?`border-bottom:3px solid ${TYPE_COLORS[t]}`:""}">${t}</button>`).join("")}</div></div>
        <div class="field"><label class="field-label">일자</label><input type="date" class="inp" id="mDate" value="${m.date||""}"></div>
      </div>
      <div class="field"><label class="field-label">사업명 (회의명·행사명)</label><input class="inp" id="mBiz" placeholder="" value="${esc(m.biz||"")}"></div>
      <div class="row2">
        <div class="field"><label class="field-label">일시</label><input class="inp" id="mWhen" placeholder="" value="${esc(whenVal)}"></div>
        <div class="field"><label class="field-label">장소</label><input class="inp" id="mPlace" list="placeList" placeholder="" value="${esc(m.place||"")}">
          <datalist id="placeList"><option>시청 대강당</option><option>영상회의실</option><option>상황실</option><option>3층 회의실</option><option>AI혁신센터</option><option>동탄출장소</option></datalist></div>
      </div>
      <div class="field"><label class="field-label">참여인원 (복수선택)</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px" id="mOwners">${ownerChips(m.owners||[state.me],"mowner")}</div></div>
      <div class="field"><label class="field-label">주요내용 </label>
        <textarea class="txt" id="mContent" rows="3" maxlength="150" placeholder="- 「AI화성 챌린지」 2부 세부 운영방안 확정&#10;- 경진대회 운영 공간 현장 확인" oninput="document.getElementById('byteCnt').textContent=this.value.length+' / 150자'">${esc(m.content||"")}</textarea>
        <div class="byte-cnt" id="byteCnt">${(m.content||"").length} / 150자</div></div>
      <details class="daily-adv" style="margin:4px 0 6px;border:1px solid var(--line);border-radius:10px;background:#fafbfd" ${m.dateEnd&&m.dateEnd!==m.date?"open":""}>
        <summary style="cursor:pointer;padding:9px 12px;font-size:12.5px;font-weight:700;color:#5b6472;user-select:none">⚙ 상세 옵션 </summary>
        <div style="padding:4px 12px 12px">
          <div class="field"><label class="field-label">종료일 </label><input type="date" class="inp" id="mDateEnd" value="${m.dateEnd||m.date||""}"></div>
          
          <div class="field" style="background:#f4f8ff;border:1px solid #d7e4f5;border-radius:10px;padding:10px 12px">
            <label class="check-row" style="margin:0;font-weight:800;color:#2b8a3e"><input type="checkbox" id="mRpReg" ${editId?"":"checked"}> 📋 월간업무에 기록(월별 축적)</label>
          </div>
          ${myTodoFieldHTML()}
          <div class="field"><label class="field-label">📎 첨부파일 </label>
            <input type="hidden" id="mAttachData" value='${attach?esc(JSON.stringify(attach)):""}'>
            <div id="mAttachBox" style="background:#f7f9fc;border:1px dashed var(--line);border-radius:8px;padding:10px">
              ${attach?`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="flex:1;min-width:0"><b style="color:#1c5d99">📄 ${esc(attach.name)}</b><div style="font-size:11px;color:#5b6472">${Math.round((attach.size||0)/1024)} KB · ${esc(attach.type||"")}</div></div><div style="display:flex;gap:4px"><button type="button" class="ghost-btn" id="mAttachDl" style="padding:4px 10px;font-size:12px">⬇ 다운</button><button type="button" class="ghost-btn" id="mAttachRemove" style="padding:4px 10px;font-size:12px;color:#c0392b">×</button></div></div>`
                :`<div style="display:flex;align-items:center;gap:8px"><input type="file" id="mAttachFile" accept=".pdf,.docx,.txt,.hwp,.hwpx,.xlsx,.png,.jpg,.jpeg" style="font-size:12px;flex:1"><span class="hint-sm">파일 크기 5MB 이하 권장</span></div>`}
            </div>
          </div>
        </div>
      </details>
      <div class="modal-foot">${editId?`<button class="ghost-btn" id="mDelete" style="color:#c0392b">삭제</button><button class="ghost-btn" id="mDocDl" style="color:#1c5d99">⬇ 워드로 받기</button><button class="ghost-btn" id="mDoneArc" style="color:#2b8a3e" title="완료 처리 → 월간업무에 기록">✔ 완료(월간기록)</button>`:""}<button class="ghost-btn" id="mGcal" style="color:#c26b1a;margin-right:auto" title="구글 캘린더 등록창 열기(입력값 자동 채움)">📅 구글에 등록</button><button class="ghost-btn" id="mCancel">취소</button><button class="cta" id="mSave">저장</button></div>`;
  } else if(m.kind==="weekly"){
    // 같은 주에 이미 저장된 주간업무가 있으면 불러와 수정
    const existing = m.editId ? (state.data.weeklies||[]).find(w=>w.id===m.editId)
                  : (state.data.weeklies||[]).find(w=>w.week===m.week);
    const baseRows = m.rows || (existing&&existing.rows) || state.data.core.map(c=>({taskId:c.id, when:"", place:"", content:"", plan:""}));
    const wrows = state.data.core.map(c=>{ const found=baseRows.find(r=>r.taskId===c.id); return found||{taskId:c.id, when:"", place:"", content:"", plan:""}; });
    const editId = m.editId || (existing&&existing.id) || "";
    const ownersInit = m.owners || (existing&&existing.owners) || [state.me];
    inner=`<h3 class="modal-h">🗂 주간업무 ${editId?"수정":"작성"} <span class="week-tag">${m.week||""}</span></h3>
      <button class="cta dark" id="wkDownload" style="width:100%;margin-bottom:12px">⬇ 이 주(${m.week||""}) 활동 전체 다운로드 (주간업무 양식)</button>
      <input type="hidden" id="mEditId" value="${editId}">
      <input type="hidden" id="mWeekKey" value="${m.week||""}">
      <div class="field"><label class="field-label">주차</label><input class="inp" id="mWeek" value="${esc(m.week||"")}" placeholder="2026-W18"></div>
      <div class="field"><label class="field-label">과제별 주간 추진내용</label>
        <div class="drows">
        ${wrows.map((r,i)=>{
          const c=state.data.core.find(x=>x.id===r.taskId)||{};
          return `<div class="drow" data-ri="${i}">
            <div class="drow-task"><span class="task-no">${c.no||""}</span> ${esc(c.name||"")}</div>
            <div class="drow-line">
              <input class="inp wi-when" data-ri="${i}" placeholder="일시 14:00)" value="${esc(r.when||"")}">
              <input class="inp wi-place" data-ri="${i}" placeholder="장소" value="${esc(r.place||"")}">
            </div>
            <textarea class="txt wi-content" data-ri="${i}" rows="2" placeholder="주요내용">${esc(r.content||"")}</textarea>
            <input class="inp wi-plan" data-ri="${i}" placeholder="향후계획" value="${esc(r.plan||"")}">
          </div>`;
        }).join("")}
        </div>
      </div>
      <div class="field"><label class="field-label">담당</label><div style="display:flex;flex-wrap:wrap;gap:6px" id="mOwners">${ownerChips(ownersInit,"mowner")}</div></div>
      <div class="modal-foot">${editId?`<button class="ghost-btn" id="mDelete" style="color:#c0392b">삭제</button><button class="ghost-btn" id="mDoneArc" style="color:#2b8a3e" title="완료 처리 → 월간업무에 기록">✔ 완료(월간기록)</button>`:""}<button class="ghost-btn" id="mGcal" style="color:#c26b1a;margin-right:auto" title="구글 캘린더 등록창 열기(입력값 자동 채움)">📅 구글에 등록</button><button class="ghost-btn" id="mCancel">취소</button><button class="cta" id="mSave">저장</button></div>`;
  } else if(m.kind==="schedule"){
    const editId=m.editId||"";
    inner=`<h3 class="modal-h">📌 일정 ${editId?"수정":"추가"}</h3>
      <input type="hidden" id="mEditId" value="${editId}">
      <input type="hidden" id="mSeriesId" value="${m.seriesId||""}">
      <div class="field"><label class="field-label">제목</label>
        <input class="inp" id="mTitle" placeholder="" value="${esc(m.title||"")}" onkeydown="event.stopPropagation()" style="color:${esc(m.titleColor||"#15212e")}">
        </div>
      <div class="field" style="background:#fff7ed;border:1px solid #f4d9b0;border-radius:10px;padding:8px 12px">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <label class="check-row" style="margin:0;font-weight:800;color:#b5730a"><input type="checkbox" id="mTrip" ${m.trip?"checked":""}> ✈ 출장</label>
          <span style="display:flex;align-items:center;gap:5px"><span class="hint-sm" style="font-weight:700;color:#b5730a">출장비</span><input class="inp" id="mTripPay" type="number" inputmode="numeric" value="${m.tripPay!=null?esc(m.tripPay):""}" placeholder="예: 20000" style="width:120px" onkeydown="event.stopPropagation()"><span class="hint-sm">원</span></span>
        </div>
        <div class="hint-sm" style="margin-top:4px;color:#b5730a">비워두면 설정의 기본 출장단가로 집계됩니다</div>
      </div>
      <div class="field"><label class="field-label">색상 <span class="hint-sm">(제목·달력 공통)</span></label>${evtSwatches("mEvtColor", m.color||m.titleColor||"#2b6cb0", true)}</div>
      <input type="hidden" id="mDate" value="${m.date||""}">
      <input type="hidden" id="mTime" value="${esc(m.time||"")}">
      <input type="hidden" id="mPlace2" value="${esc(m.place||"")}">
      <div class="field"><label class="field-label">주요내용</label>
        <textarea class="txt" id="mNote" rows="12" placeholder="주요내용·준비사항·링크·참고 등" onkeydown="event.stopPropagation()" style="min-height:260px;color:${esc(m.color||m.titleColor||"#15212e")};line-height:1.6">${esc(m.note||"")}</textarea>
        <div class="hint-sm" id="mNoteBytes" style="text-align:right;margin-top:2px;color:#8a93a0"></div>
      </div>
      <details class="daily-adv" style="margin:6px 0;border:1px solid var(--line);border-radius:10px;background:#fafbfd">
        <summary style="cursor:pointer;padding:9px 12px;font-size:12.5px;font-weight:700;color:#5b6472;user-select:none">📎 첨부파일 </summary>
        <div style="padding:4px 12px 12px">
          <div id="mDateDrop" style="border:2px dashed #c3ccd6;border-radius:10px;padding:14px;text-align:center;background:#fbfcfd">
            <input type="file" id="mDateFile" multiple style="display:none">
            <button type="button" class="cta" id="mDateFileBtn" style="font-size:12.5px;padding:7px 16px">＋ 파일 추가</button>
            <div class="hint-sm" style="margin-top:6px">또는 파일을 이 영역에 끌어다 놓기</div>
            <div id="mDateFileList" style="display:flex;flex-direction:column;gap:4px;margin-top:12px;text-align:left"></div>
          </div>
        </div>
      </details>
      <div class="field" style="background:#f4f8ff;border:1px solid #d7e4f5;border-radius:10px;padding:10px 12px">
        <label class="check-row" style="margin:0;font-weight:800;color:#2b8a3e"><input type="checkbox" id="mRpReg" ${editId?"":"checked"}> 📋 업무기록에 반영(월별 축적)</label>
      </div>
      <div class="modal-foot">${editId?`<button class="ghost-btn" id="mDelete" style="color:#c0392b;margin-right:auto">삭제</button>`:""}<button class="ghost-btn" id="mCancel">취소</button><button class="cta" id="mSave">저장</button></div>`;
  } else if(m.kind==="dayview"){
    const d=state.data, ds=m.date;
    const dls=(d.dailies||[]).filter(x=>x.date===ds);
    const scs=visibleSchedules(d.schedules).filter(x=>x.date===ds).sort((a,b)=>(a.time||"")<(b.time||"")?-1:1);
    const ens=(d.entries||[]).filter(x=>x.date===ds);
    const [yy,mm,dd]=ds.split("-");
    inner=`<h3 class="modal-h">📅 ${Number(mm)}월 ${Number(dd)}일 상세</h3>
      <div class="dv-actions">
        <button class="cal-act a-daily" id="dvDaily">＋ 일일동향</button>
        <button class="cal-act a-sched" id="dvSched">＋ 일정</button>
      </div>
      <div class="dv-sec"><div class="dv-label bg-sched-t">일정</div>
        ${scs.length?scs.map(s=>`<div class="dv-row"><span class="dv-time">${s.time||"-"}</span><span class="dv-title" style="color:${esc(s.titleColor||s.color||'')}">${s.trip?"✈ ":""}${esc(s.title)}</span><span class="dv-own">${namesOf(s.owners)}</span><button class="del-btn" data-delsched="${s.id}">×</button></div>${(s.place||s.note)?`<div style="margin:-3px 0 8px 46px;font-size:12px;line-height:1.5">${s.place?`<span style="color:#8a93a0">📍 ${esc(s.place)}</span>${s.note?" · ":""}`:""}${s.note?`<span style="color:${esc(s.memoColor||'#5b6472')}">${esc(s.note).replace(/\n/g,"<br>")}</span>`:""}</div>`:""}`).join(""):'<p class="empty">등록된 일정 없음</p>'}</div>
      <div class="dv-sec"><div class="dv-label bg-daily-t">일일동향보고</div>
        ${dls.length?dls.map(x=>`<div class="dv-card"><div class="dv-cardh"><b>${esc(x.title)||"일일동향"}</b><button class="del-btn" data-deldaily="${x.id}">×</button></div><div class="dv-body">${esc(x.bodyText||x.content||"").replace(/\n/g,"<br>")}</div></div>`).join(""):'<p class="empty">작성된 일일동향보고 없음</p>'}</div>
      <div class="dv-sec"><div class="dv-label bg-entry-t">업무(과제연동)</div>
        ${ens.length?ens.map(e=>{const t=[...d.core,...d.sub].find(x=>x.id===e.taskId)||{};return `<div class="dv-row"><span class="dv-type">[${t.no||"-"}]</span><span class="dv-title">${esc(e.content)}</span><span class="status-tag ${statusClass(e.status)}">${e.status}</span></div>`;}).join(""):'<p class="empty">연동 업무 없음</p>'}</div>
      <div class="modal-foot"><button class="cta" id="mCancel">닫기</button></div>`;
  } else if(m.kind==="weekview"){
    const d=state.data, wk=m.week;
    const inWeek=(ds)=>weekKeyOf(ds).key===wk;
    const wkLabel=wk?weekKeyOf(wk).label:wk;
    const dls=(d.dailies||[]).filter(x=>inWeek(x.date)).sort((a,b)=>(a.date<b.date?-1:1));
    const scs=visibleSchedules(d.schedules).filter(x=>inWeek(x.date)).sort((a,b)=>((a.date+(a.time||""))<(b.date+(b.time||""))?-1:1));
    const ens=(d.entries||[]).filter(x=>!x._fromDaily && inWeek(x.date)).sort((a,b)=>(a.date<b.date?-1:1));
    const totalN=dls.length+ens.length;
    const fmt=(ds)=>{const dt=new Date(ds+"T00:00:00");const dw=["일","월","화","수","목","금","토"][dt.getDay()];return `${dt.getMonth()+1}.${dt.getDate()}.(${dw})`;};
    inner=`<h3 class="modal-h">🗂 ${esc(wkLabel)} 주간업무 모아보기</h3>
      <button class="cta dark" id="wkDownload" style="width:100%;margin-bottom:12px">⬇ 이 주(${esc(wkLabel)}) 활동 전체 다운로드 (주간업무 양식)</button>
      <div class="dv-sec"><div class="dv-label bg-daily-t">일일동향보고 (${dls.length})</div>
        ${dls.length?dls.map(x=>{const t=[...d.core,...d.sub].find(c=>c.id===x.linkTask)||{};return `<div class="dv-card"><div class="dv-cardh"><b>${fmt(x.date)} · ${esc(x.biz||x.title||"")}</b><button class="del-btn" data-deldaily="${x.id}">×</button></div><div class="dv-body">${esc(x.content||"").replace(/\n/g,"<br>")}</div><div class="dv-own">${namesOf(x.owners)}${t.no?` · 연동 [${t.no}] ${esc(t.name||"")}`:""}</div></div>`;}).join(""):'<p class="empty">없음</p>'}</div>
      <div class="dv-sec"><div class="dv-label bg-entry-t">추진현황 (${ens.length})</div>
        ${ens.length?ens.map(x=>{const t=[...d.core,...d.sub].find(c=>c.id===x.taskId)||{};return `<div class="dv-row"><span class="dv-time">${fmt(x.date)}</span><span class="dv-type">[${t.no||""}]</span><span class="dv-title">${esc(x.content)}</span><span class="status-tag ${statusClass(x.status)}">${x.status||"진행중"}</span><button class="del-btn" data-delentry="${x.id}">×</button></div>`;}).join(""):'<p class="empty">없음</p>'}</div>
      <div class="dv-sec"><div class="dv-label bg-sched-t">📌 일정 (참고용 · ${scs.length})</div>
        ${scs.length?scs.map(s=>`<div class="dv-card"><div class="dv-cardh"><b>${fmt(s.date)}${s.time?" "+s.time:""} · ${esc(s.title)}</b>${s.type?`<span class="dv-type" style="margin-left:6px">${esc(s.type)}</span>`:""}<button class="del-btn" data-delsched="${s.id}">×</button></div>${s.note?`<div class="dv-body">${esc(s.note).replace(/\n/g,"<br>")}</div>`:""}${s.owners&&s.owners.length?`<div class="dv-own">${namesOf(s.owners)}</div>`:""}</div>`).join(""):'<p class="empty">없음</p>'}</div>
      <div class="modal-foot"><button class="cta" id="mCancel">닫기</button></div>`;
  } else if(m.kind==="entry"){
    const sel=m.taskId||(state.data.core[0]||{}).id;
    inner=`<h3 class="modal-h">📋 추진현황 수정</h3>
      <input type="hidden" id="mEditId" value="${m.editId||""}">
      <div class="row2">
        <div class="field"><label class="field-label">일자</label><input type="date" class="inp" id="mDate" value="${m.date||""}"></div>
        <div class="field"><label class="field-label">상태</label>
          <div class="seg-wrap" id="mStatusSeg">${["진행중","완료","추진예정"].map(s=>`<button type="button" class="seg ${(m.status||"진행중")===s?"active":""}" data-status="${s}" style="font-size:12.5px">${s}</button>`).join("")}</div></div>
      </div>
      <div class="field"><label class="field-label">★ 연동 과제</label>
        <select class="sel" id="mLinkTask">
          <optgroup label="── 핵심과제 ──">${state.data.core.map(c=>`<option value="${c.id}" ${sel===c.id?"selected":""}>${c.no}. ${esc(c.name)}</option>`).join("")}</optgroup>
          <optgroup label="── 후순위 과제 ──">${state.data.sub.map(c=>`<option value="${c.id}" ${sel===c.id?"selected":""}>${c.no}. ${esc(c.name)}</option>`).join("")}</optgroup>
        </select></div>
      <div class="field"><label class="field-label">세부 내용</label><textarea class="txt" id="mContent" rows="3">${esc(m.content||"")}</textarea></div>
      <div class="field"><label class="field-label">투입인력</label><div style="display:flex;flex-wrap:wrap;gap:6px" id="mOwners">${ownerChips(m.owners||[state.me],"mowner")}</div></div>
      <div class="modal-foot"><button class="ghost-btn" id="mDelete" style="color:#c0392b;margin-right:auto">삭제</button><button class="ghost-btn" id="mCancel">취소</button><button class="cta" id="mSave">저장</button></div>`;
  }
  return `<div class="modal-overlay" id="modalOverlay"><div class="modal-box">${inner}</div></div>`;
}
function bindModal(){
  const m=state.modal; if(!m) return;
  if(m.kind==="share"){ bindShare(m.json); return; }
  const ov=$("modalOverlay");
  ov.onclick=(e)=>{ if(e.target===ov) closeModal(); };
  const cancel=$("mCancel"); if(cancel) cancel.onclick=closeModal;

  // owner toggles (저장 시점에 DOM에서 수집)
  const collectOwners=()=>Array.from(document.querySelectorAll("#mOwners .chip.active")).map(b=>b.dataset.mowner);
  document.querySelectorAll("[data-mowner]").forEach(b=>b.onclick=()=>b.classList.toggle("active"));

  if(m.kind==="picker"){
    const pd=$("pickDaily"); if(pd) pd.onclick=()=>openModal({kind:"daily", date:m.date, owners:[state.me]});
    const ps=$("pickSched"); if(ps) ps.onclick=()=>openModal({kind:"schedule", date:m.date, owners:[state.me]});
    const pn=$("pickFile"); if(pn) pn.onclick=()=>openModal({kind:"datenote", date:m.date});
    return;
  }

  if(m.kind==="tripview"){
    const cp=$("tripCopy"); if(cp) cp.onclick=async()=>{
      const mk=state.month; const [yy,mm]=mk.split("-"); const st=tripMonthStat(mk);
      const L=[`□ ${yy}년 ${Number(mm)}월 출장 내역 (총 ${st.count}회 · ${st.sum.toLocaleString()}원)`,""];
      st.items.slice().sort((a,b)=>String(a.date||"").localeCompare(String(b.date||""))).forEach(x=>{ const t=x.trip||{};
        const tag=t.area==="out"?"관외(실비)":(t.hours==="under4"?"관내 4h미만":"관내 4h이상")+(t.car?"·관용차":"");
        L.push(`  ○ ${String(x.date||"").slice(5)} ${x.title||""} (${tag}) ${tripCalc(t).toLocaleString()}원`); });
      const txt=L.join("\n");
      try{ await navigator.clipboard.writeText(txt); cp.textContent="✓ 복사됨"; setTimeout(()=>cp.textContent="⧉ 복사",1400); }
      catch(e){ const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    };
    return;
  }
  if(m.kind==="gsync"){
    const st=(t,ok)=>{ const el=$("gsStat"); if(el){ el.textContent=t; el.style.color=ok?"#2b8a3e":"#c0392b"; } };
    const dlText=(txt,name,type)=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob(["\ufeff"+txt],{type})); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),800); };
    const c1=$("gsDlCode"); if(c1) c1.onclick=()=>dlText(GAS_CODE,"구글연동_AppsScript.gs","text/plain;charset=utf-8");
    const c2=$("gsDlGuide"); if(c2) c2.onclick=()=>dlText(GAS_GUIDE,"구글연동_설정절차서.md","text/markdown;charset=utf-8");
    const sv=$("gsUrlSave"); if(sv) sv.onclick=()=>{ const u=($("gsUrl")||{}).value||""; if(u && !/^https:\/\/script\.google\.com\//.test(u)){ if(!confirm("주소가 script.google.com 형식이 아닙니다. 그래도 저장할까요?")) return; } gasUrlSet(u); rerender(); };
    const ga=$("gsAuto"); if(ga) ga.onchange=()=>{ gasAutoSet(ga.checked); gasNotify(ga.checked?"⚡ 자동 전송 켜짐 — 일정 등록 시 구글 캘린더로 보냅니다":"자동 전송을 껐습니다",true); };
    const csel=$("gsCalSel"); if(csel) csel.onchange=()=>{ gasCalSet(csel.value); gasNotify(csel.value?"📅 보낼 캘린더: "+csel.value+" — 이제 일정이 이 캘린더로 전송됩니다":"보낼 캘린더: 기본 캘린더(내 개인)",true); };
    const cld=$("gsCalLoad"); if(cld) cld.onclick=async()=>{ const u=gasUrlGet(); if(!u){ st("먼저 URL을 저장하세요",false); return; }
      st("캘린더 목록 불러오는 중…",true);
      try{ const r=await fetch(u+"?action=cals"); const j=await r.json();
        const names=(j&&j.calendars)||[]; if(!names.length){ st("캘린더 목록이 비어 있음 — 스크립트를 최신 코드로 재배포했는지 확인",false); return; }
        gasCalListSet(names);
        const cur=gasCalGet(); const sel=$("gsCalSel");
        sel.innerHTML=`<option value="">기본 캘린더 (내 개인)</option>`+names.map(n=>`<option value="${esc(n)}" ${n===cur?"selected":""}>${esc(n)}</option>`).join("");
        st(`✓ 캘린더 ${names.length}개 불러옴 — 목록에서 선택하세요`,true);
      }catch(e){ st("목록 불러오기 실패 — 연결 상태(🔍 테스트) 확인",false); } };
    const mts=$("gsMailToSave"); if(mts) mts.onclick=()=>{ const v=($("gsMailTo")||{}).value||""; if(v && !/^[^@\s,]+@[^@\s,]+(\s*,\s*[^@\s,]+@[^@\s,]+)*$/.test(v.trim())){ alert("이메일 형식을 확인하세요. 여러 개는 쉼표(,)로 구분합니다."); return; } gasBackupToSet(v); gasNotify(v?"📧 백업 수신 이메일 저장됨: "+v:"백업 수신 이메일을 비웠습니다(본인 구글 계정으로 발송)",true); };
    const tb=$("gsTest"); if(tb) tb.onclick=async()=>{ const u=gasUrlGet(); if(!u){ st("먼저 URL을 입력·저장하세요",false); return; }
      st("연결 테스트 중…",true);
      try{ const r=await fetch(u+"?action=pull&from=2026-01-01&to=2026-01-02");
        const tx=await r.text(); let j=null; try{ j=JSON.parse(tx); }catch(_){}
        if(j&&j.ok) st("✓ 연결 정상 — 보내기·가져오기 사용 가능",true);
        else st("연결은 되지만 응답이 이상함 — 스크립트를 「새 배포」로 다시 배포하세요",false);
      }catch(e){ st("연결 실패 — ①배포 시 액세스 권한이 ‘모든 사용자’인지 ②URL이 /exec로 끝나는지 ③인터넷·업무망 차단 여부를 확인하세요",false); } };
    const mp=state.month;
    const push=$("gsPush"); if(push) push.onclick=async()=>{ const url=gasUrlGet(); if(!url){ st("먼저 URL을 저장하세요",false); return; }
      const evs=[]; (state.data.schedules||[]).forEach(x=>{ if(String(x.date||"").slice(0,7)===mp) evs.push({id:x.id, title:x.title, date:x.date, time:x.time||"", note:x.note||""}); });
      (state.data.dailies||[]).forEach(x=>{ if(String(x.date||"").slice(0,7)===mp) evs.push({id:x.id, title:"[동향] "+(x.biz||x.title||""), date:x.date, time:"", note:x.content||""}); });
      if(!evs.length){ st("보낼 일정이 없습니다",false); return; }
      st("전송 중…",true);
      try{ const r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({action:"push",calendar:gasCalGet(),events:evs})});
        const j=await r.json(); st(`✓ ${j.created||0}건 등록 완료 → ${j.calendar||"기본 캘린더"} (중복 제외)`,true);
      }catch(e){ st("전송 실패 — 「🔍 테스트」로 연결 상태를 확인하세요 (배포 액세스 ‘모든 사용자’·인터넷)",false); } };
    const pull=$("gsPull"); if(pull) pull.onclick=async()=>{ const url=gasUrlGet(); if(!url){ st("먼저 URL을 저장하세요",false); return; }
      const fmtD=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
      const from=mp+"-01"; const d2=new Date(from+"T00:00:00"); d2.setMonth(d2.getMonth()+1); d2.setDate(0);
      const to=fmtD(d2);
      st("가져오는 중…",true);
      try{ const r=await fetch(url+`?action=pull&from=${from}&to=${to}`); const j=await r.json();
        const evs=(j&&j.events)||[]; if(!state.data.schedules) state.data.schedules=[];
        let ok=0; evs.forEach(ev=>{
          // 여러 날에 걸친 일정(휴가·여행 등)은 날짜별로 펼쳐서 등록 (최대 31일)
          const dEnd=(ev.dateEnd&&ev.dateEnd>ev.date)?ev.dateEnd:ev.date;
          const days=[]; for(let d=new Date(ev.date+"T00:00:00"), e2=new Date(dEnd+"T00:00:00"); d<=e2&&days.length<31; d.setDate(d.getDate()+1)) days.push(fmtD(d));
          const sid=days.length>1?uid():"";
          days.forEach(dd=>{ const gid=(ev.uid||"")+(days.length>1?"_"+dd:"");
            if(gid && state.data.schedules.some(x=>x.gsUid===gid)) return;
            state.data.schedules.push({id:uid(), gsUid:gid, gsCal:ev.cal||"", seriesId:sid, date:dd, time:ev.time||"", title:ev.title||"(제목 없음)", type:"회의", note:(ev.cal?"["+ev.cal+"] ":"")+(ev.note||""), private:false, owners:[state.me], color:(prefixColorOf(ev.title)||gasCalColor(ev.cal||""))}); ok++; });
        });
        persist(); st(`✓ ${ok}건 가져옴 (중복 제외)`,true); setTimeout(()=>rerender(),600);
      }catch(e){ st("가져오기 실패 — 「🔍 테스트」로 연결 상태를 확인하세요 (배포 액세스 ‘모든 사용자’·인터넷)",false); } };
    return;
  }
  if(m.kind==="datenote"||m.kind==="schedule"){
    const ds=m.date||"";
    // ── 날짜별 파일 첨부 (IndexedDB · 부서별) ──
    const CAL_FOLDER="[달력파일]";
    const renderDateFiles=async()=>{ const box=$("mDateFileList"); if(!box) return; let all=[];
      try{ all=await FileDB.all(); }catch(e){ box.innerHTML='<p class="hint-sm" style="color:#c0392b">이 브라우저는 파일 저장(IndexedDB)을 지원하지 않습니다.</p>'; return; }
      const list=all.filter(r=>r.ws===wsCurrent()&&r.folder===CAL_FOLDER&&r.day===ds).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
      box.innerHTML=list.length?list.map(r=>`<div style="display:flex;align-items:center;gap:6px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:5px 9px;font-size:12px">
        <span style="flex:0 0 auto">${fileIcon(r.name)}</span>
        <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#1c3d6e;cursor:pointer" data-cfdl="${r.id}" title="${esc(r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기/다운로드">${esc(r.name)}</b>
        <span class="hint-sm" style="flex:0 0 auto;color:#98a1ad">${fmtBytes(r.size)}</span>
        <span data-cfdel="${r.id}" style="cursor:pointer;color:#c0392b;font-weight:800;flex:0 0 auto" title="삭제">×</span>
      </div>`).join(""):'<p class="hint-sm" style="color:#aeb6c1">첨부된 파일이 없습니다. 「＋ 파일 추가」로 올리세요.</p>';
      box.querySelectorAll("[data-cfdl]").forEach(x=>x.onclick=async()=>{ try{ const r=await FileDB.get(x.dataset.cfdl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(e){ alert("열기 실패"); } });
      box.querySelectorAll("[data-cfdel]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.cfdel); if(!r) return; if(!confirm(`「${r.name}」 파일을 삭제할까요?`)) return; await FileDB.del(r.id); renderDateFiles(); rerender(); });
    };
    const saveFiles=async(fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
      for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
        try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"cf_"+uid(), ws:wsCurrent(), folder:CAL_FOLDER, day:ds, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
        catch(err){ alert("저장 실패: "+(err.message||err)); }
      }
      if(ok){ renderDateFiles(); rerender(); }
    };
    const fBtn=$("mDateFileBtn"), fIn=$("mDateFile");
    if(fBtn&&fIn){ fBtn.onclick=()=>fIn.click(); fIn.onchange=(e)=>{ const arr=[...e.target.files]; fIn.value=""; saveFiles(arr); }; }
    const dropBox=$("mDateDrop");
    if(dropBox){
      ["dragenter","dragover"].forEach(ev=>dropBox.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); dropBox.style.background="#eef5fc"; dropBox.style.borderColor="#1c5d99"; } }));
      dropBox.addEventListener("dragleave",e=>{ if(!dropBox.contains(e.relatedTarget)){ dropBox.style.background="#fbfcfd"; dropBox.style.borderColor="#c3ccd6"; } });
      dropBox.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); dropBox.style.background="#fbfcfd"; dropBox.style.borderColor="#c3ccd6"; saveFiles(e.dataTransfer.files); } });
    }
    renderDateFiles();
    if(m.kind==="datenote") return;
  }

  if(m.kind==="daily"){
    let dtype=m.type||"회의";
    document.querySelectorAll("#mTypeSeg [data-type]").forEach(b=>b.onclick=()=>{ dtype=b.dataset.type; document.querySelectorAll("#mTypeSeg .seg").forEach(x=>x.classList.remove("active")); b.classList.add("active"); applyTypeColor(dtype); }); evtColorBind();
    const dlBtn=$("mDocDl"); if(dlBtn) dlBtn.onclick=()=>{
      const eid=$("mEditId").value;
      const x=(state.data.dailies||[]).find(d=>d.id===eid);
      if(!x){ alert("저장된 일일동향보고만 다운로드할 수 있습니다."); return; }
      downloadDailyDoc(x);
    };
    // 첨부파일 처리: 다운로드/삭제/신규 첨부
    const adBtn=$("mAttachDl"); if(adBtn) adBtn.onclick=()=>{
      try{ const a=JSON.parse($("mAttachData").value); if(a&&a.dataUrl) downloadDataURL(a.dataUrl, a.name); }catch(e){}
    };
    const arBtn=$("mAttachRemove"); if(arBtn) arBtn.onclick=()=>{
      if(confirm("첨부파일을 삭제할까요? (저장을 누르면 적용됩니다)")){
        $("mAttachData").value="";
        const box=$("mAttachBox"); if(box) box.innerHTML=`<div style="display:flex;align-items:center;gap:8px"><input type="file" id="mAttachFile" accept=".pdf,.docx,.txt,.hwp,.hwpx,.xlsx,.png,.jpg,.jpeg" style="font-size:12px;flex:1"><span class="hint-sm">파일 크기 5MB 이하 권장</span></div>`;
        bindAttachInput();
      }
    };
    function bindAttachInput(){
      const fi=$("mAttachFile"); if(!fi) return;
      fi.onchange=async()=>{
        const f=fi.files[0]; if(!f) return;
        const sizeMB=f.size/1024/1024;
        if(sizeMB>4 && !confirm(`파일이 ${sizeMB.toFixed(1)}MB로 큽니다. 저장소 한계로 실패할 수 있습니다. 계속하시겠어요?`)){ fi.value=""; return; }
        try{
          const dataUrl=await fileToBase64(f);
          const att={name:f.name,size:f.size,type:f.type||"application/octet-stream",dataUrl};
          $("mAttachData").value=JSON.stringify(att);
          const box=$("mAttachBox"); if(box) box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="flex:1;min-width:0"><b style="color:#1c5d99">📄 ${esc(att.name)}</b><div style="font-size:11px;color:#5b6472">${Math.round(att.size/1024)} KB · ${esc(att.type)}</div></div><div style="display:flex;gap:4px"><button type="button" class="ghost-btn" id="mAttachDl" style="padding:4px 10px;font-size:12px">⬇ 다운</button><button type="button" class="ghost-btn" id="mAttachRemove" style="padding:4px 10px;font-size:12px;color:#c0392b">×</button></div></div>`;
          // 다시 바인드
          $("mAttachDl").onclick=()=>downloadDataURL(att.dataUrl, att.name);
          $("mAttachRemove").onclick=()=>{ $("mAttachData").value=""; const b2=$("mAttachBox"); if(b2) b2.innerHTML=`<div style="display:flex;align-items:center;gap:8px"><input type="file" id="mAttachFile" accept=".pdf,.docx,.txt,.hwp,.hwpx,.xlsx,.png,.jpg,.jpeg" style="font-size:12px;flex:1"><span class="hint-sm">파일 크기 5MB 이하 권장</span></div>`; bindAttachInput(); };
        }catch(e){ alert("첨부 실패: "+(e.message||e)); }
      };
    }
    bindAttachInput();
    bindMyTodos();
    // 구글 캘린더 원클릭 등록 (현재 입력값 기준)
    const gcD=$("mGcal"); if(gcD) gcD.onclick=()=>{
      const date=($("mDate")||{}).value||localDateISO(new Date());
      const biz=($("mBiz")||{}).value||"일일동향";
      const place=($("mPlace")||{}).value||"";
      const note=(($("mWhen")||{}).value?("일시: "+$("mWhen").value+"\n"):"")+(($("mContent")||{}).value||"");
      window.open(gcalUrl(biz, date, "", note, place), "_blank");
    };
    // 완료 → 월간업무 기록
    const arcD=$("mDoneArc"); if(arcD) arcD.onclick=()=>{
      const eid=$("mEditId").value; if(!eid) return;
      const d=(state.data.dailies||[]).find(x=>x.id===eid); if(!d){ alert("항목을 찾을 수 없습니다."); return; }
      rpArchive("dailies",{id:d.id, text:(d.biz||d.title||"일일동향"), date:d.date||localDateISO(new Date())});
      alert("월간업무에 기록되었습니다."); closeModal(); rerender();
    };
    const delBtn=$("mDelete"); if(delBtn) delBtn.onclick=()=>{
      const eid=$("mEditId").value;
      const sid=($("mSeriesId")||{}).value||"";
      if(!eid) return;
      const sameSeries=sid?state.data.dailies.filter(x=>x.seriesId===sid):[];
      if(sameSeries.length>1){
        if(confirm(`이 일일동향보고는 연속 일정(총 ${sameSeries.length}일)의 일부입니다.\n[확인]을 누르면 전체 삭제, [취소]를 누르면 이 날짜만 삭제합니다.\n(연동된 추진현황도 함께 삭제됩니다)`)){
          const ids=sameSeries.map(x=>x.id);
          state.data.dailies=state.data.dailies.filter(x=>x.seriesId!==sid);
          state.data.entries=(state.data.entries||[]).filter(e=>!ids.includes(e._fromDaily));
        } else {
          state.data.dailies=state.data.dailies.filter(x=>x.id!==eid);
          state.data.entries=(state.data.entries||[]).filter(e=>e._fromDaily!==eid);
        }
        persist(); closeModal(); return;
      }
      if(confirm("이 일일동향보고를 삭제할까요? (연동된 추진현황도 함께 삭제됩니다)")){
        state.data.dailies=state.data.dailies.filter(x=>x.id!==eid);
        state.data.entries=(state.data.entries||[]).filter(e=>e._fromDaily!==eid);
        persist(); closeModal();
      }
    };
    $("mSave").onclick=()=>{
      const date=$("mDate").value, dateEnd=($("mDateEnd")||{}).value||date;
      const biz=$("mBiz").value.trim(), when=$("mWhen").value.trim(), place=$("mPlace").value.trim(), content=$("mContent").value.trim(), linkTask=(($("mLinkTask")||{}).value)||"";
      const editId=$("mEditId").value;
      const seriesId=($("mSeriesId")||{}).value||"";
      const owners=collectOwners();
      if(!biz){ alert("사업명(회의명·행사명)을 입력하세요."); return; }
      if(!content){ alert("주요내용을 입력하세요."); return; }
      if(!date){ alert("시작일을 선택하세요."); return; }
      const ds=new Date(date+"T00:00:00"); const de=new Date((dateEnd||date)+"T00:00:00");
      if(de<ds){ alert("종료일이 시작일보다 이전입니다."); return; }
      const dateList=[];
      for(let d=new Date(ds); d<=de; d.setDate(d.getDate()+1)){
        dateList.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`);
      }
      const body=(dd)=>[`○ 사업명: ${biz}`, when?`○ 일시: ${when}`:"", place?`○ 장소: ${place}`:"", owners.length?`○ 참여인원: ${namesOf(owners)}`:"", `○ 주요내용: ${content}`].filter(Boolean).join("\n");
      const meta=[when,place].filter(Boolean).join(" / ");
      const isCore=linkTask.startsWith("c");
      try{ localStorage.setItem(wsKey("bigdata:lastLinkTask"), linkTask); }catch(e){}
      const linkContent=`${biz}${meta?` (${meta})`:""} — ${content}`;
      // 첨부파일
      let attachment=null;
      try{ const av=($("mAttachData")||{}).value; if(av) attachment=JSON.parse(av); }catch(e){}
      // 연속 일정인 경우 첨부는 첫 날짜에만 저장(용량 절약)
      const color=UNIFIED_EVT_COLOR; const buildDaily=(id,dd,sid,idx)=>({id,seriesId:sid,date:dd,type:dtype,biz,when,place,content,linkTask,owners:[...owners],color,title:`[${dtype}] ${biz}`,bodyText:body(dd),attachment:(idx===0?attachment:null)});
      const buildEntry=(fromId,dd)=>({id:uid(),createdAt:Date.now(),source:"daily",taskKind:isCore?"core":"sub",taskId:linkTask,date:dd,content:linkContent,owners:owners.length?[...owners]:[state.me],status:"진행중",_fromDaily:fromId});
      const _rpReg=($("mRpReg")||{}).checked;
      if(_rpReg) rpArchive("dailies",{id:"dl_"+uid(), text:biz||"일일동향", date:dateList[0]});
      if(editId){
        // 같은 seriesId 그룹 전체를 재구성
        const sid = seriesId || (dateList.length>1?uid():"");
        const oldIds = seriesId ? state.data.dailies.filter(x=>x.seriesId===seriesId).map(x=>x.id) : [editId];
        state.data.dailies = state.data.dailies.filter(x=>!oldIds.includes(x.id));
        state.data.entries = (state.data.entries||[]).filter(e=>!oldIds.includes(e._fromDaily));
        dateList.forEach((dd,idx)=>{ const did=uid(); state.data.dailies.push(buildDaily(did,dd,sid,idx)); if(linkTask) state.data.entries.unshift(buildEntry(did,dd)); });
        persist(); closeModal();
        alert(`일일동향보고 수정 완료 (${dateList.length}일) · 추진현황도 함께 갱신`);
      } else {
        const sid = dateList.length>1?uid():"";
        dateList.forEach((dd,idx)=>{ const did=uid(); state.data.dailies.push(buildDaily(did,dd,sid,idx)); if(linkTask) state.data.entries.unshift(buildEntry(did,dd)); });
        persist(); closeModal();
        alert(`일일동향보고 저장 완료 (${dateList.length}일) · 추진현황 자동 연동`);
      }
    };
  } else if(m.kind==="weekly"){
    const dlBtn=$("wkDownload"); if(dlBtn) dlBtn.onclick=()=>downloadWeekDoc(m.week);
    const delBtn=$("mDelete"); if(delBtn) delBtn.onclick=()=>{
      const eid=$("mEditId").value;
      if(eid&&confirm("이 주간업무를 삭제할까요?")){ state.data.weeklies=state.data.weeklies.filter(w=>w.id!==eid); persist(); closeModal(); }
    };
    $("mSave").onclick=()=>{
      const week=$("mWeek").value.trim();
      const editId=$("mEditId").value;
      const owners=collectOwners();
      const rows=state.data.core.map((c,i)=>({
        taskId:c.id,
        when:(document.querySelector(`.wi-when[data-ri="${i}"]`)||{}).value||"",
        place:(document.querySelector(`.wi-place[data-ri="${i}"]`)||{}).value||"",
        content:((document.querySelector(`.wi-content[data-ri="${i}"]`)||{}).value||"").trim(),
        plan:(document.querySelector(`.wi-plan[data-ri="${i}"]`)||{}).value||"",
      }));
      const filled=rows.filter(r=>r.content||r.when||r.plan);
      if(!filled.length){ alert("주요내용을 하나 이상 입력하세요."); return; }
      const title=filled.map(r=>{const c=state.data.core.find(x=>x.id===r.taskId)||{};return c.name;}).slice(0,2).join(", ")+(filled.length>2?` 외 ${filled.length-2}건`:"");
      const content=filled.map(r=>{const c=state.data.core.find(x=>x.id===r.taskId)||{};
        const parts=[];if(r.when)parts.push(`일시/장소: ${r.when}${r.place?` / ${r.place}`:""}`);else if(r.place)parts.push(`장소: ${r.place}`);
        if(r.content)parts.push(`주요내용: ${r.content}`);if(r.plan)parts.push(`향후계획: ${r.plan}`);
        return `[${c.name}]\n  ○ `+parts.join("\n  ○ ");}).join("\n");
      if(editId){
        state.data.weeklies=state.data.weeklies.map(w=>w.id===editId?{...w,week,title,content,rows,owners}:w);
      } else {
        state.data.weeklies=[...(state.data.weeklies||[]),{id:uid(),week,title,content,rows,owners}];
      }
      persist(); closeModal();
      alert(`주간업무 ${editId?"수정":"저장"} 완료 · ${filled.length}개 과제 반영`);
    };
  } else if(m.kind==="schedule"){
    (function(){ const nt=$("mNote"), bx=$("mNoteBytes"); if(nt&&bx){ const upd=()=>{ let by=0; const v=nt.value||""; for(const ch of v){ const c=ch.codePointAt(0); by+= c<0x80?1:(c<0x800?2:(c<0x10000?3:4)); } bx.textContent=by+" / 1000 byte"; bx.style.color=by>1000?"#c0392b":"#8a93a0"; }; nt.addEventListener("input",upd); upd(); } })();
    document.querySelectorAll("[data-cplbl]").forEach(sp=>sp.onclick=(e)=>{ e.stopPropagation(); const c=sp.dataset.cplbl; const map=loadGlobal("bigdata:evtColorLabels",{})||{}; const v=prompt("이 색의 라벨 (예: 회의, 출장)", map[c]||""); if(v===null) return; const t=(v||"").trim(); if(t) map[c]=t; else delete map[c]; saveGlobal("bigdata:evtColorLabels", map); sp.textContent=t||"＋"; sp.style.color=t?"#3a4450":"#b7bfc9"; sp.style.fontWeight=t?"700":"400"; });
    // 색 스와치 선택
    document.querySelectorAll("[data-cptarget]").forEach(b=>b.onclick=()=>{
      const tgt=b.dataset.cptarget, v=b.dataset.cpval; const h=$(tgt); if(h) h.value=v;
      document.querySelectorAll(`[data-cptarget="${tgt}"]`).forEach(x=>{ x.style.outline="none"; });
      b.style.outline="2px solid #111"; b.style.outlineOffset="1px";
      
      if(tgt==="mEvtColor"||tgt==="mTitleColor"){ const ti=$("mTitle"); if(ti) ti.style.color=v; const nt=$("mNote"); if(nt) nt.style.color=v; }
    });
    const cB=$("mCancel"); if(cB) cB.onclick=()=>closeModal();
    const dB=$("mDelete"); if(dB) dB.onclick=()=>{ const eid=($("mEditId")||{}).value||""; if(eid&&confirm("이 일정을 삭제할까요?")){ state.data.schedules=(state.data.schedules||[]).filter(x=>x.id!==eid); persist(); closeModal(); } };
    const sv=$("mSave"); if(sv) sv.onclick=()=>{
      const date=($("mDate")||{}).value||"";
      const time=(($("mTime")||{}).value||"").trim();
      const title=(($("mTitle")||{}).value||"").trim();
      const place=(($("mPlace2")||{}).value||"").trim();
      const note=(($("mNote")||{}).value||"").trim();
      const color=(($("mEvtColor")||{}).value)||UNIFIED_EVT_COLOR;
      const titleColor=color; const memoColor=color;  // 색 통합
      const trip=!!(($("mTrip")||{}).checked);
      const tripPay=Number((($("mTripPay")||{}).value)||0)||0;
      const owners=[state.me];
      const editId=($("mEditId")||{}).value||"";
      if(!title){ alert("제목을 입력하세요."); return; }
      if(!date){ alert("날짜를 선택하세요."); return; }
      if(($("mRpReg")||{}).checked) rpArchive("scheds",{id:"sc_"+uid(), text:title, date});
      if(editId){
        state.data.schedules=(state.data.schedules||[]).map(x=>x.id===editId?{...x,date,time,title,place,note,owners,color,titleColor,memoColor,trip,tripPay}:x);
      } else {
        state.data.schedules=state.data.schedules||[];
        state.data.schedules.push({id:uid(), seriesId:"", date, time, title, place, note, owners, color, titleColor, memoColor, trip, tripPay, private:false, createdBy:state.me});
      }
      persist(); closeModal();
    };
  } else if(m.kind==="dayview"){
    const dvd=$("dvDaily"); if(dvd) dvd.onclick=()=>openModal({kind:"daily",date:m.date,owners:[state.me]});
    const dvs=$("dvSched"); if(dvs) dvs.onclick=()=>openModal({kind:"schedule",date:m.date});
    document.querySelectorAll("[data-delsched]").forEach(b=>b.onclick=()=>{ state.data.schedules=state.data.schedules.filter(x=>x.id!==b.dataset.delsched); persist(); rerender(); });
    document.querySelectorAll("[data-deldaily]").forEach(b=>b.onclick=()=>{ state.data.dailies=state.data.dailies.filter(x=>x.id!==b.dataset.deldaily); persist(); rerender(); });
  } else if(m.kind==="weekview"){
    const dlBtn=$("wkDownload"); if(dlBtn) dlBtn.onclick=()=>downloadWeekDoc(m.week);
    document.querySelectorAll("[data-delsched]").forEach(b=>b.onclick=()=>{ state.data.schedules=state.data.schedules.filter(x=>x.id!==b.dataset.delsched); persist(); rerender(); });
    document.querySelectorAll("[data-delentry]").forEach(b=>b.onclick=()=>{ if(confirm("이 추진현황을 삭제할까요?")){ state.data.entries=state.data.entries.filter(x=>x.id!==b.dataset.delentry); persist(); rerender(); } });
    document.querySelectorAll("[data-deldaily]").forEach(b=>b.onclick=()=>{
      const did=b.dataset.deldaily;
      state.data.dailies=state.data.dailies.filter(x=>x.id!==did);
      state.data.entries=(state.data.entries||[]).filter(e=>e._fromDaily!==did);
      persist(); rerender();
    });
  } else if(m.kind==="entry"){
    let st=m.status||"진행중";
    document.querySelectorAll("#mStatusSeg [data-status]").forEach(b=>b.onclick=()=>{ st=b.dataset.status; document.querySelectorAll("#mStatusSeg .seg").forEach(x=>x.classList.remove("active")); b.classList.add("active"); });
    const delBtn=$("mDelete"); if(delBtn) delBtn.onclick=()=>{
      const eid=$("mEditId").value;
      if(eid&&confirm("이 추진현황 항목을 삭제할까요?")){ state.data.entries=state.data.entries.filter(x=>x.id!==eid); persist(); closeModal(); }
    };
    $("mSave").onclick=()=>{
      const eid=$("mEditId").value, date=$("mDate").value, content=$("mContent").value.trim(), taskId=$("mLinkTask").value, owners=collectOwners();
      if(!content){ alert("세부 내용을 입력하세요."); return; }
      state.data.entries=state.data.entries.map(x=>x.id===eid?{...x,date,content,taskId,taskKind:taskId.startsWith("c")?"core":"sub",status:st,owners:owners.length?owners:[state.me]}:x);
      persist(); closeModal();
    };
  }
}
function seedWorkspaceIfEmpty(){ /* Public distribution starts without embedded work records. */ }
