function tnvTableHTML(tasks,u){
 if(!tasks.length)return tnvEmpty('표시할 업무가 없습니다.','필터를 조정하거나 새 업무를 등록해 보세요.');
 return `<div class="tnv-table-scroll" role="region" aria-label="팀 업무 데이터베이스 표" tabindex="0"><table class="tnv-table"><thead><tr><th scope="col">업무명</th><th scope="col">상태</th><th scope="col">담당자</th><th scope="col">프로젝트</th><th scope="col">우선순위</th><th scope="col">처리 기한</th><th scope="col">체크리스트</th><th scope="col">일정</th></tr></thead><tbody>${tasks.map(t=>`<tr class="${tnvStatus(t)==='완료'?'tnv-complete-row':''}"><td class="tnv-name-cell">${tnvTaskTitle(t)}${Array.isArray(t.tags)&&t.tags.length?`<div class="tnv-tags">${t.tags.slice(0,4).map(tag=>`<span>${esc(tag)}</span>`).join('')}</div>`:''}</td><td>${tnvStatusSelect(t,u)}</td><td>${tnvPersonHTML(t,u)}</td><td><span class="tnv-project ${t.project?'':'tnv-muted'}">${esc(t.project||'—')}</span></td><td>${tnvPrioritySelect(t,u)}</td><td><span class="tnv-due ${tmbLate(t)?'tnv-overdue':''}">${tmbLate(t)?tnvIcon('clock'):''}${tnvDate(t.due)}</span></td><td><span class="tnv-progress-cell">${tnvProgressHTML(t)}</span></td><td><span class="tnv-date-cell">${t.date?`${tnvDate(t.date)}${t.time?` <small>${esc(t.time)}</small>`:''}`:'<span class="tnv-muted">미정</span>'}</span></td></tr>`).join('')}</tbody></table></div><div class="tnv-table-footer">${tasks.length}개 업무 · 담당자는 상태를, 요청자는 업무 속성을 관리합니다.</div>`;
}
function tnvCardHTML(t,u,mode='board'){
 const own=tnvOwn(t,u),p=tnvProgress(t),status=tnvStatus(t);
 return `<article class="tnv-card ${status==='완료'?'tnv-card-done':''} ${tmbLate(t)?'tnv-card-late':''}" ${mode==='board'&&own?`draggable="true" data-tnv-drag-task="${esc(t.id)}" data-tnv-drag-kind="status" aria-label="${esc(t.title)} · 상태를 다른 열로 이동 가능"`:''}><div class="tnv-card-top"><span class="tnv-priority-pill tnv-priority-${tnvPriorityClass(tnvPriority(t))}">${esc(tnvPriority(t))}</span>${t.project?`<span class="tnv-project-name">${esc(t.project)}</span>`:''}${mode==='board'&&own?`<span class="tnv-grip" title="다른 상태 열로 끌어 이동">${tnvIcon('grip')}</span>`:''}</div>${tnvTaskTitle(t)}${t.body?`<p class="tnv-card-summary">${esc(t.body)}</p>`:''}<div class="tnv-card-properties">${tnvPersonHTML(t,u)}${t.due?`<span class="tnv-due ${tmbLate(t)?'tnv-overdue':''}">${tnvIcon('calendar')}${tnvDate(t.due)}</span>`:''}</div>${p.total?`<div class="tnv-card-progress">${tnvProgressHTML(t)}<span class="tnv-muted">체크리스트</span></div>`:''}${mode==='people'?`<div class="tnv-card-bottom"><span class="tnv-status-pill tnv-status-${tnvStatusClass(status)}">${esc(tnvLabel(status))}</span>${own?tnvStatusSelect(t,u,true):''}</div>`:own?`<div class="tnv-card-bottom"><span class="tnv-muted">상태 변경</span>${tnvStatusSelect(t,u,true)}</div>`:''}</article>`;
}
function tnvBoardHTML(tasks,u){return `<div class="tnv-board-scroll"><div class="tnv-board">${TMB_STATES.map(s=>{const items=tasks.filter(t=>tnvStatus(t)===s);return `<section class="tnv-board-column" data-tnv-drop-status="${s}" aria-label="${esc(tnvLabel(s))} 업무"><header><span class="tnv-status-pill tnv-status-${tnvStatusClass(s)}">${esc(tnvLabel(s))}</span><span class="tnv-count">${items.length}</span></header><div class="tnv-board-stack">${items.map(t=>tnvCardHTML(t,u)).join('')||`<div class="tnv-column-empty">${esc(tnvLabel(s))} 상태의 업무가 없습니다.</div>`}</div></section>`;}).join('')}</div></div><div class="tnv-view-hint">담당 업무는 다른 상태 열로 끌거나 카드의 상태 메뉴로 변경할 수 있습니다.</div>`;}
function tnvPeopleHTML(tasks,u,db){
 const missing=[...new Set(tasks.filter(t=>!TEAM.some(m=>m.id===t.assignee)).map(t=>t.assignee))].map(id=>({id,name:tasks.find(t=>t.assignee===id)?.assigneeName||'미등록 담당자',title:'미등록'}));
 const members=[...TEAM,...missing];if(!members.length)return tnvEmpty('팀원을 먼저 등록해 주세요.','팀원 등록 후 담당자별로 업무와 처리 현황을 확인할 수 있습니다.');
 const max=Math.max(1,...members.map(m=>tasks.filter(t=>t.assignee===m.id&&tnvStatus(t)!=='완료').length));
 return `<div class="tnv-people-grid">${members.map(m=>{const mine=tasks.filter(t=>t.assignee===m.id),done=mine.filter(t=>tnvStatus(t)==='완료').length,open=mine.length-done,late=mine.filter(tmbLate).length,ratio=mine.length?Math.round(done/mine.length*100):0;return `<section class="tnv-member"><header class="tnv-member-header"><span class="tnv-avatar">${esc((m.name||'?').slice(0,1))}</span><div>${tnvCreator(u)&&TEAM.some(x=>x.id===m.id)?`<button class="tnv-member-name" data-tnv-create-for="${esc(m.id)}" aria-label="${esc(m.name)}에게 업무 요청">${esc(m.name)}</button>`:`<strong>${esc(m.name)}</strong>`}<small>${esc(typeof tmbRole==='function'?tmbRole(m,db):m.title||'주무관')}</small></div>${tnvCreator(u)&&TEAM.some(x=>x.id===m.id)?`<button class="tnv-add" data-tnv-create-for="${esc(m.id)}" aria-label="${esc(m.name)}에게 업무 요청">${tnvIcon('plus')}</button>`:''}</header><div class="tnv-member-stats"><span>진행 업무 <b>${open}</b></span><span>완료율 <b>${ratio}%</b></span>${late?`<span class="tnv-overdue">기한 경과 <b>${late}</b></span>`:''}</div><div class="tnv-workload"><span>업무 분포</span><span class="tnv-workload-meter"><i style="width:${Math.round(open/max*100)}%"></i></span><span>${open}건</span></div><div class="tnv-member-tasks">${mine.map(t=>tnvCardHTML(t,u,'people')).join('')||'<div class="tnv-column-empty">배정된 업무가 없습니다.</div>'}</div></section>`;}).join('')}</div><div class="tnv-view-hint">업무 분포는 현재 필터에서 담당자별 미완료 업무 수를 비교합니다.</div>`;
}
function tnvCalendarHTML(tasks,u){
 const today=new Date(),todayKey=tnvDayKey(today),raw=_tmbView.calendarMonth||todayKey.slice(0,7),valid=/^\d{4}-(0[1-9]|1[0-2])$/.test(raw)?raw:todayKey.slice(0,7),[year,month]=valid.split('-').map(Number),first=new Date(year,month-1,1),start=new Date(year,month-1,1-first.getDay()),dated=tasks.filter(t=>t.date||t.due),undated=tasks.filter(t=>!t.date&&!t.due);
 const days=Array.from({length:42},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d;});
 const create=tnvCreator(u);
 return `<div class="tnv-calendar-toolbar"><div><h3>${year}년 ${month}월</h3><span>일정 날짜 우선 · 일정이 없으면 처리 기한에 표시</span></div><div class="tnv-calendar-nav"><button data-tnv-month="prev" aria-label="이전 달">${tnvIcon('left')}</button><button data-tnv-month="today">오늘</button><button data-tnv-month="next" aria-label="다음 달">${tnvIcon('right')}</button></div></div><div class="tnv-calendar-scroll" role="region" aria-label="${year}년 ${month}월 팀 업무 달력" tabindex="0"><div class="tnv-calendar"><div class="tnv-calendar-weekdays">${['일','월','화','수','목','금','토'].map((s,i)=>`<span class="${i===0?'tnv-sunday':i===6?'tnv-saturday':''}">${s}</span>`).join('')}</div><div class="tnv-calendar-days">${days.map(day=>{const key=tnvDayKey(day),items=dated.filter(t=>(t.date||t.due)===key).sort((a,b)=>(a.time||'').localeCompare(b.time||'')||tnvStatus(a).localeCompare(tnvStatus(b)));return `<section class="tnv-calendar-day ${day.getMonth()!==month-1?'tnv-outside':''} ${key===todayKey?'tnv-today':''}" data-tnv-drop-date="${key}" aria-label="${day.getMonth()+1}월 ${day.getDate()}일 · 업무 ${items.length}건"><header><span class="tnv-day-number ${day.getDay()===0?'tnv-sunday':day.getDay()===6?'tnv-saturday':''}">${day.getDate()}</span>${create?`<button class="tnv-day-add" data-tnv-create-date="${key}" aria-label="${day.getMonth()+1}월 ${day.getDate()}일 업무 등록">${tnvIcon('plus')}</button>`:''}</header><div class="tnv-day-tasks">${items.map(t=>{const manage=tnvManage(t,u),status=tnvStatus(t);return `<div class="tnv-calendar-event tnv-status-${tnvStatusClass(status)} ${tmbLate(t)?'tnv-event-late':''}" ${manage?`draggable="true" data-tnv-drag-task="${esc(t.id)}" data-tnv-drag-kind="date"`:''}><button data-tnv-open="${esc(t.id)}" class="tnv-calendar-task-title" aria-label="${esc(t.title)} · ${t.date?'일정':'처리 기한'} ${key} · ${esc(tnvLabel(status))}">${t.date&&t.time?`<small>${esc(t.time)}</small>`:''}<span>${esc(t.title||'제목 없는 업무')}</span></button><div class="tnv-calendar-event-meta"><span>${esc(tnvName(t))}</span>${!t.date?'<b>기한</b>':t.due===key?'<b>기한일</b>':''}</div></div>`;}).join('')}</div></section>`;}).join('')}</div></div></div>${undated.length?`<section class="tnv-undated"><div><strong>날짜 미정</strong><span class="tnv-count">${undated.length}</span></div><div class="tnv-undated-tasks">${undated.map(t=>`<div>${tnvTaskTitle(t)}<span class="tnv-muted">${esc(tnvName(t))}</span></div>`).join('')}</div></section>`:''}<div class="tnv-view-hint">${create?'업무 요청자는 카드를 날짜로 끌어 일정을 조정할 수 있습니다. 기한만 있는 업무는 기한이 변경됩니다.':'업무의 일정과 처리 기한을 월별로 확인하세요.'}</div>`;
}
function tmbAdvancedViewHTML(tasks,options={}){
 const u=options.user??null,db=options.db||tmbLoad(),view=options.view||'table',list=Array.isArray(tasks)?tasks:[];
 return `<div class="tnv-root" data-tnv-view="${esc(view)}">${view==='board'?tnvBoardHTML(list,u):view==='people'?tnvPeopleHTML(list,u,db):view==='calendar'?tnvCalendarHTML(list,u):tnvTableHTML(list,u)}</div>`;
}
function bindTmbAdvancedViews(root){
 if(!root)return;const viewRoot=root.querySelector('.tnv-root');if(!viewRoot||viewRoot.dataset.tnvBound)return;viewRoot.dataset.tnvBound='1';let drag=null;
 const currentTask=id=>tmbLoad().tasks.find(t=>t.id===id);
 const clearDrag=()=>{drag=null;viewRoot.querySelectorAll('.tnv-dragging,.tnv-drop-active').forEach(n=>n.classList.remove('tnv-dragging','tnv-drop-active'));};
 viewRoot.addEventListener('click',e=>{const open=e.target.closest('[data-tnv-open]');if(open){tmbOpenTask(open.dataset.tnvOpen);return;}const member=e.target.closest('[data-tnv-create-for]');if(member){if(tnvCreator(tmbUser()))tmbComposeTaskFor(member.dataset.tnvCreateFor);return;}const add=e.target.closest('[data-tnv-create-date]');if(add){if(tnvCreator(tmbUser()))tmbComposeTaskFor('',add.dataset.tnvCreateDate);return;}const nav=e.target.closest('[data-tnv-month]');if(nav){const today=tnvDayKey(new Date()).slice(0,7),raw=_tmbView.calendarMonth||today,[y,m]=raw.split('-').map(Number),d=new Date(y,m-1,1);if(nav.dataset.tnvMonth==='today')_tmbView.calendarMonth=today;else{d.setMonth(d.getMonth()+(nav.dataset.tnvMonth==='prev'?-1:1));_tmbView.calendarMonth=tnvDayKey(d).slice(0,7);}rerender();}});
 viewRoot.addEventListener('change',e=>{const select=e.target.closest('[data-tnv-status],[data-tnv-priority]');if(!select)return;const id=select.dataset.tnvStatus||select.dataset.tnvPriority,t=currentTask(id),u=tmbUser();if(!t)return;if(select.dataset.tnvStatus){if(!tnvOwn(t,u)){select.value=tnvStatus(t);return;}if(tmbSetTaskStatus(id,select.value)===false)select.value=tnvStatus(t);}else{if(!tnvManage(t,u)){select.value=tnvPriority(t);return;}if(tmbSaveQuickTask(id,{priority:select.value})===false)select.value=tnvPriority(t);}});
 viewRoot.addEventListener('dragstart',e=>{const n=e.target.closest('[data-tnv-drag-task]');if(!n)return;const t=currentTask(n.dataset.tnvDragTask),u=tmbUser(),kind=n.dataset.tnvDragKind;if(!t||(kind==='status'?!tnvOwn(t,u):!tnvManage(t,u))||!e.dataTransfer){e.preventDefault();return;}drag={id:t.id,kind};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/x-tmb-task-id',t.id);e.dataTransfer.setData('text/x-tmb-drag-kind',kind);n.classList.add('tnv-dragging');});
 viewRoot.addEventListener('dragover',e=>{if(!drag)return;const target=e.target.closest(drag.kind==='status'?'[data-tnv-drop-status]':'[data-tnv-drop-date]');if(!target)return;const t=currentTask(drag.id),u=tmbUser();if(!t||(drag.kind==='status'?!tnvOwn(t,u):!tnvManage(t,u)))return;e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';viewRoot.querySelectorAll('.tnv-drop-active').forEach(n=>{if(n!==target)n.classList.remove('tnv-drop-active');});target.classList.add('tnv-drop-active');});
 viewRoot.addEventListener('dragleave',e=>{const n=e.target.closest('[data-tnv-drop-status],[data-tnv-drop-date]');if(n&&(!e.relatedTarget||!n.contains(e.relatedTarget)))n.classList.remove('tnv-drop-active');});
 viewRoot.addEventListener('drop',e=>{const active=drag;if(!active)return;const n=e.target.closest(active.kind==='status'?'[data-tnv-drop-status]':'[data-tnv-drop-date]');const t=currentTask(active.id),u=tmbUser();clearDrag();if(!n||!t)return;e.preventDefault();if(active.kind==='status'){const status=n.dataset.tnvDropStatus;if(tnvOwn(t,u)&&TMB_STATES.includes(status)&&status!==tnvStatus(t))tmbSetTaskStatus(t.id,status);}else{const date=n.dataset.tnvDropDate;if(tnvManage(t,u)&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&(t.date||t.due)!==date)tmbSaveQuickTask(t.id,t.date?{date}:{due:date});}});
 viewRoot.addEventListener('dragend',clearDrag);
 viewRoot.addEventListener('keydown',e=>{if(e.key==='Escape')clearDrag();});
}
function tmbAdvancedState(){tmbResetView();const defaults={section:'overview',view:'table',priority:'',project:'',sort:'due',noticeImportant:false,replyDraft:{},memberDraft:null};for(const[k,v]of Object.entries(defaults))if(_tmbView[k]===undefined)_tmbView[k]=v;return _tmbView;}
function tmbAdvancedTask(t){return {...t,status:TMB_STATES.includes(t.status)?t.status:'요청',priority:TMB_PRIORITIES.includes(t.priority)?t.priority:'보통',project:t.project||'',tags:Array.isArray(t.tags)?t.tags:[],checklist:Array.isArray(t.checklist)?t.checklist:[],links:Array.isArray(t.links)?t.links:[],activity:Array.isArray(t.activity)?t.activity:[],comments:Array.isArray(t.comments)?t.comments:[]};}
function tmbAdvancedToday(){return localDateISO(new Date());}
function tmbAdvancedWeekEnd(){const d=new Date();d.setDate(d.getDate()+((7-d.getDay())%7));return localDateISO(d);}
function tmbVisibleTasks(){tmbAdvancedState();const db=tmbLoad(),u=tmbUser(),q=(_tmbView.q||'').toLowerCase().trim();let list=db.tasks.map(tmbAdvancedTask).filter(t=>(!_tmbView.owner||t.assignee===_tmbView.owner)&&(!_tmbView.status||(_tmbView.status==='기한 경과'?tmbLate(t):_tmbView.status==='이번 주 마감'?t.status!=='완료'&&t.due&&t.due>=tmbAdvancedToday()&&t.due<=tmbAdvancedWeekEnd():_tmbView.status==='미완료'?t.status!=='완료':t.status===_tmbView.status))&&(!_tmbView.priority||t.priority===_tmbView.priority)&&(!_tmbView.project||t.project===_tmbView.project)&&(_tmbView.section!=='mine'||t.assignee===u?.id)&&(!q||[t.title,t.body,t.authorName,t.assigneeName,t.project,...t.tags,...t.checklist.map(c=>c.text)].join(' ').toLowerCase().includes(q)));const ranks={'긴급':0,'높음':1,'보통':2,'낮음':3};list.sort((a,b)=>_tmbView.sort==='recent'?(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0):_tmbView.sort==='priority'?ranks[a.priority]-ranks[b.priority]||(a.due||'9999').localeCompare(b.due||'9999'):_tmbView.sort==='title'?(a.title||'').localeCompare(b.title||'','ko'):(a.status==='완료')-(b.status==='완료')||(a.due||'9999').localeCompare(b.due||'9999')||(b.createdAt||0)-(a.createdAt||0));return list;}
function tmbAdvancedActivity(t,action,u=tmbUser()){if(!u)return;(t.activity=t.activity||[]).push({id:'tmb_a_'+uid(),action,...tmbAuthor(u),createdAt:Date.now()});}
function tmbSetTaskStatus(id,status){const u=tmbUser(),d=tmbLoad(),t=d.tasks.find(x=>x.id===id);if(!u||!t||t.assignee!==u.id||!TMB_STATES.includes(status)||t.status===status)return false;const prev=t.status;t.status=status;t.updatedAt=Date.now();if(status!=='요청'&&!t.confirmedAt)t.confirmedAt=t.updatedAt;t.completedAt=status==='완료'?t.updatedAt:null;tmbAdvancedActivity(t,`상태 변경 · ${prev||'요청'} → ${status}`,u);tmbSave(d,true);if(status==='불가')_tmbView.detail=id;rerender();if(status==='불가')document.getElementById('tmbReply')?.focus();return true;}
function tmbSaveQuickTask(id,patch){const u=tmbUser(),d=tmbLoad(),t=d.tasks.find(x=>x.id===id);if(!u||!t||!tmbCanManage(t,u))return false;const allowed={};for(const k of['priority','project','due','date','time','title'])if(k in patch)allowed[k]=patch[k];if(allowed.priority&&!TMB_PRIORITIES.includes(allowed.priority))return false;Object.assign(t,allowed,{updatedAt:Date.now()});tmbAdvancedActivity(t,'업무 속성 수정',u);tmbSave(d,true);rerender();return true;}
function tmbOpenTask(id){tmbAdvancedState();_tmbView.detail=id;_tmbView.composer=null;rerender();}
function tmbAdvancedPriority(p){return `<span class="tmb-priority ${p==='긴급'?'urgent':p==='높음'?'high':''}">${p==='긴급'?'↑↑ ':p==='높음'?'↑ ':''}${esc(p||'보통')}</span>`;}
function tmbAdvancedAvatar(m){return `<span class="tmb-avatar">${esc((m?.name||'?').slice(0,1))}</span>`;}
function tmbAdvancedNoticeHTML(n,u){const seen=Object.keys(n.seenBy||{}).filter(id=>TEAM.some(m=>m.id===id)).length;return `<article data-tmb-notice-id="${esc(n.id)}" class="tmb-notice ${n.important?'important':''}"><div class="tmb-line between"><span class="tmb-notice-type">${n.important?'📌 중요 · ':''}${n.authorRole==='과장'?'부서 공지':n.authorRole==='팀장'?'팀 공지':'팀 공유'}</span><span class="tmb-hint">${tmbStamp(n.createdAt)}</span></div><p>${esc(n.body)}</p><div class="tmb-line between"><span class="tmb-hint">${esc(n.authorName||'')} · ${esc(n.authorRole||'')} <span class="tmb-seen-count" title="${esc(TEAM.filter(m=>n.seenBy?.[m.id]).map(m=>m.name).join(', ')||'아직 확인한 팀원이 없습니다.')}" >확인 ${seen}/${TEAM.length}명</span></span><div class="tmb-line">${u?`<button type="button" class="tmb-btn small ${n.seenBy?.[u.id]?'quiet':''}" data-tmb-seen="${esc(n.id)}" ${n.seenBy?.[u.id]?'disabled':''}>${n.seenBy?.[u.id]?'✓ 확인함':'확인하기'}</button>`:''}${u&&n.authorId===u.id?`<button class="tmb-icon-btn" data-tmb-notice-edit="${esc(n.id)}" title="공지 수정" aria-label="공지 수정">✎</button><button class="tmb-icon-btn" data-tmb-notice-delete="${esc(n.id)}" title="공지 삭제" aria-label="공지 삭제">×</button>`:''}</div></div></article>`;}
function tmbAdvancedNotices(db,u,all=false){const notices=[...db.notices].sort((a,b)=>(!!b.important)-(!!a.important)||(b.createdAt||0)-(a.createdAt||0)),edit=db.notices.find(n=>n.id===_tmbView.noticeEdit);return `<section class="tmb-notice-panel"><div class="tmb-section-heading"><div><h3>${all?'공지사항':'부서·팀 공지'}</h3><span class="tmb-hint">과장은 방향을 공유하고, 팀장은 세부 사항을 챙깁니다.</span></div>${!all?'<button type="button" class="tmb-btn quiet" data-tmb-section="notices">전체 보기 →</button>':''}</div><form id="tmbNoticeForm" class="tmb-notice-form"><div class="tmb-notice-compose"><textarea id="tmbNoticeBody" rows="1" maxlength="3000" required placeholder="팀에 공유할 내용을 한 줄로 적어 주세요." ${!u?'disabled':''}>${esc(_tmbView.noticeDraft??edit?.body??'')}</textarea><label class="tmb-check"><input type="checkbox" id="tmbNoticeImportant" ${(_tmbView.noticeDraft!==null?_tmbView.noticeImportant:edit?.important)?'checked':''} ${!u?'disabled':''}>중요</label><button class="tmb-btn primary" type="submit" ${!u?'disabled':''}>${edit?'변경 저장':'등록'}</button>${edit?'<button type="button" class="tmb-btn" id="tmbNoticeCancel">취소</button>':''}</div></form><div class="tmb-notices ${all?'all':''}">${(all?notices:notices.slice(0,3)).map(n=>tmbAdvancedNoticeHTML(n,u)).join('')||'<div class="tmb-empty compact">공지로 부서의 방향과 팀의 챙길 사항을 공유하세요.</div>'}</div>${!all&&notices.length>3?`<button class="tmb-more" data-tmb-section="notices">공지 ${notices.length}건 모두 보기</button>`:''}</section>`;}
function tmbAdvancedKPIs(db,u){const all=db.tasks.map(tmbAdvancedTask),active=all.filter(t=>t.status!=='완료'),done=all.length?Math.round((all.length-active.length)/all.length*100):0,counts=[['완료율',done+'%','완료','', '전체 '+all.length+'건 중 '+(all.length-active.length)+'건 완료'],['미확인',all.filter(t=>t.status==='요청').length,'요청','','담당자 확인 대기'],['진행중',all.filter(t=>t.status==='진행중').length,'진행중','','현재 처리하는 업무'],['기한 경과',active.filter(tmbLate).length,'기한 경과','','기한을 지난 미완료 업무'],['내 업무',active.filter(t=>t.assignee===u?.id).length,'미완료',u?.id||'','현재 사용자의 미완료 업무'],['이번 주 마감',active.filter(t=>t.due&&t.due>=tmbAdvancedToday()&&t.due<=tmbAdvancedWeekEnd()).length,'이번 주 마감','','오늘부터 일요일까지']];return `<div class="tmb-kpis">${counts.map(([label,num,status,owner,hint],i)=>`<button type="button" class="tmb-kpi ${i===3&&num?'warning':''}" data-tmb-kpi="${esc(status)}" data-owner="${esc(owner)}" data-kpi-kind="${i===4?'mine':''}" title="${esc(hint)}"><span>${label} <i>↗</i></span><b>${num}</b><small>${hint}</small></button>`).join('')}</div>`;}
function tmbAdvancedTaskForm(t){const edit=!!t?.id,raw=_tmbView.composer?.draft||t||{title:'',body:'',assignee:_tmbView.composer?.assignee||TEAM.find(x=>tmbRole(x)==='주무관')?.id||TEAM[0]?.id||''},d=tmbAdvancedTask(raw),quick=!!_tmbView.composer?.quick;return `<div class="tmb-overlay" id="tmbComposeOverlay"><section class="tmb-dialog tmb-composer" role="dialog" aria-modal="true" aria-labelledby="tmbComposeTitle" tabindex="-1"><form id="tmbTaskForm"><div class="tmb-drawer-top"><span>${edit?'업무 수정':'새 업무 요청'}</span><button type="button" class="tmb-icon-btn" id="tmbTaskCancel" aria-label="업무 작성 닫기">×</button></div><h3 id="tmbComposeTitle">${edit?'업무를 업데이트하세요':'담당자에게 업무를 요청하세요'}</h3><label class="tmb-form-title">업무 제목<input id="tmbTitle" maxlength="180" required placeholder="어떤 업무를 챙겨야 하나요?" value="${esc(d.title||'')}"></label>${quick?`<div class="tmb-quick-summary">담당자 <b>${esc(TEAM.find(m=>m.id===d.assignee)?.name||"선택 필요")}</b></div><label class="tmb-quick-body">처리 내용 · 챙길 사항<textarea id="tmbBody" maxlength="10000" rows="3" placeholder="짧은 요청은 제목만으로도 등록할 수 있습니다.">${esc(d.body||"")}</textarea></label><details class="tmb-quick-more"><summary>기한·우선순위·체크리스트 등 상세 설정</summary>`:""}<div class="tmb-form-grid"><label>담당자<select id="tmbAssignee" required>${tmbOptions(d.assignee)}</select></label><label>우선순위<select id="tmbPriority">${TMB_PRIORITIES.map(p=>`<option ${p===d.priority?'selected':''}>${p}</option>`).join('')}</select></label><label>처리 기한<input id="tmbDue" type="date" value="${esc(d.due||'')}"></label><label>프로젝트<input id="tmbProject" maxlength="80" placeholder="예: AI자문단 회의" value="${esc(d.project)}"></label><label>일정 날짜<input id="tmbDate" type="date" value="${esc(d.date||'')}"></label><label>일정 시간<input id="tmbTime" type="time" value="${esc(d.time||'')}"></label><label class="wide tmb-check"><input type="checkbox" id="tmbCalendar" ${d.calendarLinked?'checked':''}>대시보드 달력에 이 일정 표시</label>${quick?"":`<label class="wide">세부 내용<textarea id="tmbBody" maxlength="10000" rows="4" placeholder="챙길 사항, 진행 방법, 회신할 내용을 적어 주세요.">${esc(d.body||'')}</textarea></label>`}<label class="wide">태그<input id="tmbTags" maxlength="300" placeholder="쉼표로 구분 · 회의, 자료취합" value="${esc(d.tags.join(', '))}"></label><label class="wide">체크리스트<textarea id="tmbChecklistDraft" maxlength="5000" rows="3" placeholder="한 줄에 한 가지씩 입력하세요.">${esc(d.checklist.map(c=>c.text).join('\n'))}</textarea></label><label class="wide">참고 링크<textarea id="tmbLinksDraft" maxlength="5000" rows="2" placeholder="한 줄에 https://로 시작하는 주소를 입력하세요.">${esc(d.links.map(l=>l.url).join('\n'))}</textarea><small class="tmb-hint">http 또는 https 주소만 저장합니다.</small></label></div>${quick?"</details>":""}<div class="tmb-form-actions"><span class="tmb-hint">업무는 담당자에게 요청 상태로 등록됩니다.</span><button type="button" class="tmb-btn" id="tmbTaskCancelBottom">취소</button><button class="tmb-btn primary" type="submit">${edit?'변경 저장':'업무 요청 등록'}</button></div></form></section></div>`;}
function tmbAdvancedDetailHTML(raw,u){if(!raw)return '';const t=tmbAdvancedTask(raw),own=u?.id===t.assignee,manage=tmbCanManage(t,u),done=t.checklist.filter(c=>c.done).length;return `<div class="tmb-overlay" id="tmbOverlay"><section class="tmb-dialog tmb-drawer" role="dialog" aria-modal="true" aria-labelledby="tmbDialogTitle" tabindex="-1"><div class="tmb-drawer-top"><span>업무 상세</span><div class="tmb-line">${manage?`<button class="tmb-btn small quiet" data-tmb-edit="${esc(t.id)}">수정</button>`:''}<button class="tmb-icon-btn" id="tmbDetailClose" aria-label="업무 상세 닫기">×</button></div></div><div class="tmb-drawer-content"><span class="tmb-project-label">${esc(t.project||'팀 업무')}</span><h3 id="tmbDialogTitle">${esc(t.title)}</h3><div class="tmb-property-list"><div><span>상태</span><span class="tmb-state ${tmbStateClass(t.status)}">${esc(typeof tmbStatusLabel==='function'?tmbStatusLabel(t.status):t.status)}</span></div><div><span>담당자</span><b>${esc(t.assigneeName||nameOf(t.assignee)||'미등록 담당자')}</b></div><div><span>우선순위</span>${tmbAdvancedPriority(t.priority)}</div><div><span>처리 기한</span><b class="${tmbLate(t)?'tmb-overdue':''}">${tmbDate(t.due)} ${tmbLate(t)?'· 기한 경과':''}</b></div><div><span>프로젝트</span><b>${esc(t.project||'지정 없음')}</b></div><div><span>일정</span><b>${t.date?tmbDate(t.date)+(t.time?' '+esc(t.time):''):'지정 없음'}${t.calendarLinked?' · 달력 표시':''}</b></div><div><span>요청자</span><b>${esc(t.authorName||'')} · ${esc(t.authorRole||'')}</b></div><div><span>담당 부서</span><b>${esc(t.workspaceName||wsLabel(wsCurrent()))}</b></div><div><span>태그</span><div class="tmb-line">${t.tags.map(tag=>`<span class="tmb-tag">${esc(tag)}</span>`).join('')||'<span class="tmb-hint">없음</span>'}</div></div></div>${own?`<div class="tmb-status-actions"><span>내 처리 상태</span><div class="tmb-actions">${['확인','진행중','완료','불가'].map(s=>`<button data-tmb-state="${esc(t.id)}" data-status="${s}" class="${t.status===s?'active':''}">${t.status===s?'✓ ':''}${typeof tmbStatusLabel==='function'?tmbStatusLabel(s):s}</button>`).join('')}</div></div>`:'<p class="tmb-hint tmb-permission-note">처리 상태는 담당자가 변경합니다.</p>'}<section class="tmb-detail-section"><h4>세부 내용</h4><div class="tmb-body">${esc(t.body||'등록된 세부 내용이 없습니다.')}</div></section><section class="tmb-detail-section"><h4>체크리스트 <small>${done}/${t.checklist.length}</small></h4>${t.checklist.length?`<div class="tmb-check-progress"><i style="width:${done/t.checklist.length*100}%"></i></div><div class="tmb-checklist">${t.checklist.map(c=>`<label class="${c.done?'checked':''}"><input type="checkbox" data-tmb-check="${esc(c.id)}" data-task="${esc(t.id)}" ${c.done?'checked':''} ${!own&&!manage?'disabled':''}><span>${esc(c.text)}</span></label>`).join('')}</div>`:'<p class="tmb-hint">업무 수정에서 챙길 항목을 추가할 수 있습니다.</p>'}</section>${t.links.length?`<section class="tmb-detail-section"><h4>참고 링크</h4>${t.links.filter(l=>typeof tmbSafeReferenceUrl==='function'?tmbSafeReferenceUrl(l.url):/^https?:\/\//i.test(l.url)).map(l=>`<a class="tmb-reference-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">↗ ${esc(l.title||l.url)}</a>`).join('')}</section>`:''}<section class="tmb-detail-section"><h4>처리 내용 · 회신 <small>${t.comments.length}</small></h4><div class="tmb-comments">${t.comments.map(c=>`<article class="tmb-comment"><div class="tmb-line"><span class="tmb-avatar small">${esc((c.authorName||'?').slice(0,1))}</span><b>${esc(c.authorName||'')}</b><span class="tmb-hint">${esc(c.authorRole||'')} · ${tmbStamp(c.createdAt)}</span></div><p>${esc(c.body)}</p></article>`).join('')||'<p class="tmb-hint">진행 상황을 짧게 공유해 주세요.</p>'}</div>${u?`<form id="tmbReplyForm" class="tmb-reply"><textarea id="tmbReply" rows="2" maxlength="5000" required placeholder="처리 내용, 불가 사유, 기타 공유할 내용을 남기세요.">${esc(_tmbView.replyDraft?.[t.id]||'')}</textarea><button class="tmb-btn primary" type="submit">회신 등록</button></form>`:''}</section><details class="tmb-activity"><summary>활동 기록 · ${t.activity.length+1}건</summary><ol><li><b>업무 등록</b><small>${esc(t.authorName||'')} · ${tmbStamp(t.createdAt)}</small></li>${t.activity.map(a=>`<li><b>${esc(a.action)}</b><small>${esc(a.authorName||'')} · ${tmbStamp(a.createdAt)}</small></li>`).join('')}</ol></details>${manage?`<button class="tmb-btn danger quiet" data-tmb-delete="${esc(t.id)}" style="margin-top:20px">업무 삭제</button>`:''}</div></section></div>`;}
function tmbAdvancedToolbar(db){const projects=[...new Set(db.tasks.map(t=>t.project).filter(Boolean))];return `<div class="tmb-db-toolbar"><div class="tmb-view-switch" role="tablist" aria-label="업무 보기">${[['table','☷','표'],['board','▥','보드'],['people','♙','담당자'],['calendar','▦','캘린더']].map(([id,icon,label])=>`<button type="button" role="tab" aria-selected="${_tmbView.view===id}" data-tmb-view="${id}" class="${_tmbView.view===id?'active':''}"><span>${icon}</span>${label}</button>`).join('')}</div><div class="tmb-db-controls"><input type="search" id="tmbSearch" aria-label="업무 검색" placeholder="검색" value="${esc(_tmbView.q||'')}"><select id="tmbOwnerFilter" aria-label="담당자 필터"><option value="">담당자</option>${tmbOptions(_tmbView.owner)}</select><select id="tmbStatusFilter" aria-label="상태 필터"><option value="">상태</option>${[...TMB_STATES,'기한 경과','이번 주 마감','미완료'].map(s=>`<option value="${esc(s)}" ${s===_tmbView.status?'selected':''}>${typeof tmbStatusLabel==='function'?tmbStatusLabel(s):s}</option>`).join('')}</select><select id="tmbPriorityFilter" aria-label="우선순위 필터"><option value="">우선순위</option>${TMB_PRIORITIES.map(p=>`<option ${p===_tmbView.priority?'selected':''}>${p}</option>`).join('')}</select><select id="tmbProjectFilter" aria-label="프로젝트 필터"><option value="">프로젝트</option>${projects.map(p=>`<option ${p===_tmbView.project?'selected':''}>${esc(p)}</option>`).join('')}</select><select id="tmbSort" aria-label="정렬">${[['due','기한순'],['recent','최근 수정순'],['priority','우선순위순'],['title','제목순']].map(([v,l])=>`<option value="${v}" ${v===_tmbView.sort?'selected':''}>${l}</option>`).join('')}</select>${_tmbView.q||_tmbView.owner||_tmbView.status||_tmbView.priority||_tmbView.project?'<button class="tmb-icon-btn" id="tmbClearFilters" title="필터 초기화" aria-label="필터 초기화">×</button>':''}</div></div>`;}
function teamWorkBoardHTML(){tmbAdvancedState();const db=tmbLoad(),u=tmbUser(),tasks=tmbVisibleTasks(),section=_tmbView.section,title={overview:'팀 대시보드',tasks:'전체 업무',mine:'내 업무',notices:'공지사항',calendar:'업무 캘린더'}[section]||'팀 대시보드',labels=[['overview','◈','팀 대시보드'],['tasks','☷','전체 업무'],['mine','☑','내 업무'],['notices','⌑','공지사항'],['calendar','▦','업무 캘린더']],active=db.tasks.filter(t=>t.status!=='완료').length;return `<div class="view tmb tmb-notion" id="tmbRoot"><aside class="tmb-sidebar"><div class="tmb-workspace-brand"><span>✦</span><div><b>${esc(wsLabel(wsCurrent()))}</b><small>팀 워크스페이스</small></div></div><div class="tmb-sidebar-label">워크스페이스</div><nav>${labels.map(([id,icon,label])=>`<button class="${section===id?'active':''}" data-tmb-section="${id}"><span>${icon}</span>${label}${id==='tasks'?`<small>${active}</small>`:id==='mine'&&u?`<small>${db.tasks.filter(t=>t.assignee===u.id&&t.status!=='완료').length}</small>`:''}</button>`).join('')}</nav><div class="tmb-sidebar-label">팀 구성원 <button id="tmbMemberToggle" class="tmb-icon-btn" title="팀원 등록" aria-label="팀원 등록">＋</button></div><div class="tmb-side-members">${TEAM.map(m=>`<button data-tmb-member-filter="${esc(m.id)}">${tmbAdvancedAvatar(m)}<span>${esc(m.name)}</span><small>${esc(tmbRole(m,db))}</small></button>`).join('')||'<p>팀원을 등록해 시작하세요.</p>'}</div><div class="tmb-sidebar-footer"><span class="tmb-storage-dot"></span>HTML 체험 · 이 브라우저 저장<small>사용자 선택은 역할 체험입니다.</small></div></aside><main class="tmb-main"><header class="tmb-breadcrumb"><span>${esc(wsLabel(wsCurrent()))}</span><span>／</span><b>${title}</b><div class="tmb-current"><button id="tmbMemberMobileToggle" class="tmb-icon-btn tmb-mobile-member" title="팀원 등록" aria-label="팀원 등록">＋</button><label for="tmbUser">현재 사용자</label><select id="tmbUser" aria-label="현재 사용자"><option value="">사용자 선택</option>${tmbOptions(state.me)}</select><select id="tmbRole" aria-label="현재 사용자 직위" ${!u?'disabled':''}>${TMB_ROLES.map(r=>`<option ${r===u?.role?'selected':''}>${r}</option>`).join('')}</select></div></header><div class="tmb-page"><div class="tmb-page-heading"><div><span class="tmb-page-eyebrow">TEAM WORKSPACE</span><h2>${title}</h2><p>${section==='overview'?'함께 챙기고, 확인하고, 마무리하는 팀의 업무 공간.':section==='mine'?'내가 맡은 업무와 처리 기한을 한곳에서 확인하세요.':section==='notices'?'부서의 방향과 팀의 챙길 사항을 짧게 공유하세요.':section==='calendar'?'담당 업무와 일정을 날짜별로 함께 확인하세요.':'요청부터 완료까지, 팀 업무의 흐름을 한눈에 확인하세요.'}</p></div>${u?.role==='팀장'&&section!=='notices'?'<button class="tmb-btn primary" id="tmbNewTask">＋ 새 업무</button>':''}</div>${_tmbView.memberForm?`<form id="tmbMemberForm" class="tmb-member-form"><b>팀원 등록</b><input id="tmbMemberName" maxlength="40" required placeholder="이름" aria-label="팀원 이름" value="${esc(_tmbView.memberDraft?.name||'')}"><select id="tmbMemberRole" aria-label="팀원 직위">${TMB_ROLES.map(r=>`<option ${r===(_tmbView.memberDraft?.role||'주무관')?'selected':''}>${r}</option>`).join('')}</select><button type="submit" class="tmb-btn primary">등록</button><button type="button" class="tmb-btn" id="tmbMemberCancel">취소</button></form>`:''}${!TEAM.length?`<section class="tmb-onboarding"><span>✦</span><div><h3>팀의 업무를 한곳에서 시작하세요</h3><p>과장·팀장·주무관을 등록하고 현재 사용자를 선택하면 공지와 담당 업무를 함께 관리할 수 있습니다.</p><div class="tmb-line"><button class="tmb-btn primary" id="tmbOnboardMembers">＋ 팀원 등록</button><small>1 팀 등록　2 공지 공유　3 업무 요청　4 진행 확인</small></div></div></section>`:!u?'<div class="tmb-select-hint">상단에서 현재 사용자를 선택하면 공지 확인과 업무 처리를 시작할 수 있습니다.</div>':''}${section==='overview'?tmbAdvancedKPIs(db,u)+tmbAdvancedNotices(db,u):section==='notices'?tmbAdvancedNotices(db,u,true):''}${section!=='notices'?`<section class="tmb-database"><div class="tmb-section-heading"><div class="tmb-line"><h3>${section==='overview'?'팀 업무':title}</h3><span class="tmb-record-count">${tasks.length}건</span></div>${section==='overview'?'<button class="tmb-btn quiet" data-tmb-section="tasks">전체 업무 →</button>':''}</div>${tmbAdvancedToolbar(db)}${typeof tmbAdvancedViewHTML==='function'?tmbAdvancedViewHTML(tasks,{view:section==='calendar'?'calendar':_tmbView.view,user:u,db}):`<div class="tmb-empty">${tasks.length?'업무 보기 준비 중입니다.':'등록된 업무가 없습니다. 팀장으로 새 업무를 요청해 보세요.'}</div>`}</section>`:''}${typeof tmbLegacyHTML==='function'?tmbLegacyHTML():''}</div></main>${_tmbView.composer?tmbAdvancedTaskForm(db.tasks.find(t=>t.id===_tmbView.composer.id)):''}${tmbAdvancedDetailHTML(db.tasks.find(t=>t.id===_tmbView.detail),u)}</div>`;}
function tmbComposeTaskFor(assignee,date){const u=tmbUser();if(u?.role!=='팀장')return false;tmbAdvancedState();if(_tmbView.composer?.draft||_tmbView.savedDraft?.draft){if(!confirm('작성 중인 업무가 있습니다. 새 담당자의 업무를 작성할까요? 기존 임시 작성 내용은 교체됩니다.'))return false;}_tmbView.savedDraft=null;_tmbView.composer={quick:!date,assignee:assignee||'',draft:date?{assignee:assignee||TEAM.find(m=>tmbRole(m)==='주무관')?.id||TEAM[0]?.id||'',date}:undefined};_tmbView.detail=null;rerender();document.getElementById('tmbTitle')?.focus();return true;}
function bindTeamWorkBoard(){const root=document.getElementById('tmbRoot');if(!root)return;const el=id=>root.querySelector('#'+id),on=(id,ev,fn)=>el(id)?.addEventListener(ev,fn),redraw=()=>rerender();
 const draft=()=>{if(!_tmbView.composer||!el('tmbTitle'))return;const previous=_tmbView.composer.draft||tmbLoad().tasks.find(t=>t.id===_tmbView.composer.id)||{};_tmbView.composer.draft={...previous,title:el('tmbTitle').value,body:el('tmbBody').value,assignee:el('tmbAssignee').value,due:el('tmbDue').value,date:el('tmbDate').value,time:el('tmbTime').value,calendarLinked:el('tmbCalendar').checked,priority:el('tmbPriority').value,project:el('tmbProject').value,tags:el('tmbTags').value.split(',').map(s=>s.trim()).filter(Boolean),checklist:el('tmbChecklistDraft').value.split('\n').map(s=>s.trim()).filter(Boolean).map((text,index)=>{const old=(previous.checklist||[]).find(c=>c.text===text);return old||{id:'draft_'+index+'_'+text,text,done:false};}),links:el('tmbLinksDraft').value.split('\n').map(s=>s.trim()).filter(Boolean).map(url=>({url,title:url}))};};
 const dirty=()=>!!_tmbView.savedDraft?.draft||!!(_tmbView.composer?.draft&&Object.values(_tmbView.composer.draft).some(v=>typeof v==='string'&&v.trim()))||!!_tmbView.noticeDraft||Object.values(_tmbView.replyDraft||{}).some(Boolean)||!!_tmbView.memberDraft?.name;
 const actorChange=()=>!dirty()||confirm('현재 작성 중인 내용이 있습니다. 사용자 또는 직위를 바꾸면 작성 내용이 초기화됩니다. 계속할까요?');
 const clearActorDrafts=()=>{_tmbView.composer=null;_tmbView.detail=null;_tmbView.noticeEdit=null;_tmbView.noticeDraft=null;_tmbView.noticeImportant=false;_tmbView.replyDraft={};_tmbView.memberDraft=null;};
 const closeComposer=()=>{draft();if(_tmbView.composer?.draft&&!confirm('업무 작성을 닫을까요? 작성 내용은 다음 업무 작성 시까지 임시 보관됩니다.'))return;_tmbView.savedDraft=_tmbView.composer;_tmbView.composer=null;redraw();};
 on('tmbUser','change',e=>{if(!actorChange()){e.target.value=state.me;return;}state.me=e.target.value;saveGlobal('bigdata:me',state.me);clearActorDrafts();_tmbView.savedDraft=null;redraw();});
 on('tmbRole','change',e=>{if(!state.me)return;if(!actorChange()){e.target.value=tmbUser()?.role||'주무관';return;}const d=tmbLoad();d.roles[state.me]=e.target.value;tmbSave(d);clearActorDrafts();_tmbView.savedDraft=null;redraw();});
 root.querySelectorAll('input,textarea,select').forEach(n=>n.addEventListener('keydown',e=>{if(!n.closest('.tmb-dialog'))e.stopPropagation();}));
 root.querySelectorAll('[data-tmb-section]').forEach(b=>b.onclick=()=>{draft();_tmbView.section=b.dataset.tmbSection;if(_tmbView.section==='mine'){_tmbView.owner='';_tmbView.status='미완료';}if(_tmbView.section==='calendar')_tmbView.view='calendar';redraw();});
 root.querySelectorAll('[data-tmb-member-filter]').forEach(b=>b.onclick=()=>{draft();if(tmbUser()?.role==='팀장')tmbComposeTaskFor(b.dataset.tmbMemberFilter);else{_tmbView.section='tasks';_tmbView.owner=b.dataset.tmbMemberFilter;redraw();}});
 root.querySelectorAll('[data-tmb-view]').forEach(b=>b.onclick=()=>{draft();_tmbView.view=b.dataset.tmbView;if(_tmbView.section==='calendar')_tmbView.section='tasks';redraw();});
 root.querySelectorAll('[data-tmb-kpi]').forEach(b=>b.onclick=()=>{draft();_tmbView.section=b.dataset.kpiKind==='mine'?'mine':'tasks';_tmbView.owner=b.dataset.owner||'';_tmbView.status=b.dataset.tmbKpi;_tmbView.q='';_tmbView.priority='';_tmbView.project='';redraw();});
 on('tmbSearch','input',e=>{draft();_tmbView.q=e.target.value;const pos=e.target.selectionStart;redraw();const i=document.getElementById('tmbSearch');i?.focus();try{i?.setSelectionRange(pos,pos);}catch{}});
 [['tmbOwnerFilter','owner'],['tmbStatusFilter','status'],['tmbPriorityFilter','priority'],['tmbProjectFilter','project'],['tmbSort','sort']].forEach(([id,key])=>on(id,'change',e=>{draft();_tmbView[key]=e.target.value;redraw();}));
 on('tmbClearFilters','click',()=>{draft();Object.assign(_tmbView,{q:'',owner:'',status:'',priority:'',project:''});redraw();});
 const openMembers=()=>{draft();_tmbView.memberForm=!_tmbView.memberForm;redraw();el('tmbMemberName')?.focus();};on('tmbMemberToggle','click',openMembers);on('tmbMemberMobileToggle','click',openMembers);on('tmbOnboardMembers','click',openMembers);on('tmbMemberCancel','click',()=>{_tmbView.memberForm=false;redraw();});
 const memberDraft=()=>{_tmbView.memberDraft={name:el('tmbMemberName')?.value||'',role:el('tmbMemberRole')?.value||'주무관'};};on('tmbMemberName','input',memberDraft);on('tmbMemberRole','change',memberDraft);
 on('tmbMemberForm','submit',e=>{e.preventDefault();const name=el('tmbMemberName').value.trim(),role=el('tmbMemberRole').value;if(!name)return;const id='u'+uid();TEAM.push({id,name,short:name.slice(0,1),title:role,tel:'',role:''});saveTeam();const d=tmbLoad();d.roles[id]=role;tmbSave(d);if(!state.me){state.me=id;saveGlobal('bigdata:me',id);}_tmbView.memberForm=false;_tmbView.memberDraft=null;redraw();});
 on('tmbNoticeBody','input',e=>{_tmbView.noticeDraft=e.target.value;});on('tmbNoticeImportant','change',e=>{_tmbView.noticeImportant=e.target.checked;_tmbView.noticeDraft=el('tmbNoticeBody')?.value||'';});
 on('tmbNoticeForm','submit',e=>{e.preventDefault();const u=tmbUser();if(!u)return;const body=el('tmbNoticeBody').value.trim();if(!body)return;const d=tmbLoad(),old=d.notices.find(n=>n.id===_tmbView.noticeEdit),important=!!el('tmbNoticeImportant')?.checked;if(old){if(old.authorId!==u.id)return;old.body=body;old.title=body.split('\n')[0];old.important=important;old.updatedAt=Date.now();old.seenBy={};}else d.notices.unshift({id:'tmb_n_'+uid(),title:body.split('\n')[0],body,important,...tmbAuthor(u),createdAt:Date.now(),updatedAt:Date.now(),seenBy:{}});tmbSave(d);_tmbView.noticeEdit=null;_tmbView.noticeDraft=null;_tmbView.noticeImportant=false;redraw();});
 on('tmbNoticeCancel','click',()=>{_tmbView.noticeEdit=null;_tmbView.noticeDraft=null;_tmbView.noticeImportant=false;redraw();});
 root.querySelectorAll('[data-tmb-seen]').forEach(b=>b.onclick=()=>{const u=tmbUser(),d=tmbLoad(),n=d.notices.find(x=>x.id===b.dataset.tmbSeen);if(!u||!n)return;(n.seenBy=n.seenBy||{})[u.id]=Date.now();tmbSave(d);redraw();});
 root.querySelectorAll('[data-tmb-notice-edit]').forEach(b=>b.onclick=()=>{_tmbView.noticeEdit=b.dataset.tmbNoticeEdit;_tmbView.noticeDraft=null;_tmbView.noticeImportant=!!tmbLoad().notices.find(n=>n.id===b.dataset.tmbNoticeEdit)?.important;_tmbView.section='notices';redraw();el('tmbNoticeBody')?.focus();});
 root.querySelectorAll('[data-tmb-notice-delete]').forEach(b=>b.onclick=()=>{const d=tmbLoad(),n=d.notices.find(x=>x.id===b.dataset.tmbNoticeDelete);if(!n||n.authorId!==tmbUser()?.id||!confirm('이 공지를 삭제할까요?'))return;d.notices=d.notices.filter(x=>x.id!==n.id);tmbSave(d);if(_tmbView.noticeEdit===n.id){_tmbView.noticeEdit=null;_tmbView.noticeDraft=null;}redraw();});
 on('tmbNewTask','click',()=>{if(tmbUser()?.role!=='팀장')return;_tmbView.composer=_tmbView.savedDraft||{};_tmbView.savedDraft=null;_tmbView.detail=null;redraw();el('tmbTitle')?.focus();});on('tmbTaskCancel','click',closeComposer);on('tmbTaskCancelBottom','click',closeComposer);
 ['tmbTitle','tmbBody','tmbAssignee','tmbDue','tmbDate','tmbTime','tmbCalendar','tmbPriority','tmbProject','tmbTags','tmbChecklistDraft','tmbLinksDraft'].forEach(id=>on(id,'input',draft));
 on('tmbTaskForm','submit',e=>{e.preventDefault();draft();const u=tmbUser(),d=tmbLoad(),old=d.tasks.find(t=>t.id===_tmbView.composer?.id),v=_tmbView.composer?.draft;if(!u||!v||(!old&&u.role!=='팀장')||(old&&!tmbCanManage(old,u)))return;const title=v.title.trim(),member=TEAM.find(x=>x.id===v.assignee);if(!title||!member){alert('업무 제목과 담당자를 입력하세요.');return;}if(v.calendarLinked&&!v.date){alert('달력에 표시할 일정 날짜를 입력하세요.');if(el('tmbDate').closest('details'))el('tmbDate').closest('details').open=true;el('tmbDate').focus();return;}if(v.links.some(l=>typeof tmbSafeReferenceUrl==='function'?!tmbSafeReferenceUrl(l.url):!/^https?:\/\//i.test(l.url))){alert('참고 링크는 http:// 또는 https://로 시작하는 주소만 입력하세요.');if(el('tmbLinksDraft').closest('details'))el('tmbLinksDraft').closest('details').open=true;el('tmbLinksDraft').focus();return;}const patch={title,body:v.body.trim(),assignee:v.assignee,due:v.due,date:v.date,time:v.time,calendarLinked:v.calendarLinked,priority:v.priority,project:v.project.trim(),tags:v.tags,assigneeName:member.name,updatedAt:Date.now(),checklist:v.checklist.map(c=>({...c,id:c.id?.startsWith('draft_')?'tmb_k_'+uid():c.id||'tmb_k_'+uid()})),links:v.links.map(l=>({...l,id:l.id||'tmb_l_'+uid()}))};delete patch.id;if(old){if(old.assignee!==v.assignee){old.status='요청';old.confirmedAt=null;old.completedAt=null;}Object.assign(old,patch);tmbAdvancedActivity(old,'업무 내용 수정',u);}else d.tasks.unshift({id:'tmb_t_'+uid(),...tmbAuthor(u),...patch,status:'요청',createdAt:Date.now(),confirmedAt:null,completedAt:null,comments:[],activity:[]});tmbSave(d,true);_tmbView.composer=null;_tmbView.savedDraft=null;redraw();});
 root.querySelectorAll('[data-tmb-state]').forEach(b=>b.onclick=()=>{draft();tmbSetTaskStatus(b.dataset.tmbState,b.dataset.status);});root.querySelectorAll('[data-tmb-detail]').forEach(b=>b.onclick=()=>tmbOpenTask(b.dataset.tmbDetail));
 const closeDetail=()=>{_tmbView.detail=null;redraw();};on('tmbDetailClose','click',closeDetail);on('tmbOverlay','click',e=>{if(e.target.id==='tmbOverlay')closeDetail();});on('tmbComposeOverlay','click',e=>{if(e.target.id==='tmbComposeOverlay')closeComposer();});
 root.querySelectorAll('[data-tmb-edit]').forEach(b=>b.onclick=()=>{const t=tmbLoad().tasks.find(x=>x.id===b.dataset.tmbEdit);if(!t||!tmbCanManage(t))return;_tmbView.composer={id:t.id};_tmbView.detail=null;redraw();el('tmbTitle')?.focus();});
 root.querySelectorAll('[data-tmb-delete]').forEach(b=>b.onclick=()=>{const d=tmbLoad(),t=d.tasks.find(x=>x.id===b.dataset.tmbDelete);if(!t||!tmbCanManage(t)||!confirm('이 업무를 삭제할까요? 연결된 달력 일정도 함께 삭제됩니다.'))return;d.tasks=d.tasks.filter(x=>x.id!==t.id);tmbSave(d,true);_tmbView.detail=null;redraw();});
 root.querySelectorAll('[data-tmb-check]').forEach(b=>b.onchange=()=>{const u=tmbUser(),d=tmbLoad(),t=d.tasks.find(t=>t.id===b.dataset.task),c=t?.checklist?.find(c=>c.id===b.dataset.tmbCheck);if(!u||!t||!c||(t.assignee!==u.id&&!tmbCanManage(t,u)))return;c.done=b.checked;t.updatedAt=Date.now();tmbAdvancedActivity(t,`체크리스트 ${c.done?'완료':'해제'} · ${c.text}`,u);tmbSave(d);const checkId=c.id;redraw();document.querySelector('[data-tmb-check=\"'+checkId+'\"]')?.focus();});
 on('tmbReply','input',e=>{(_tmbView.replyDraft=_tmbView.replyDraft||{})[_tmbView.detail]=e.target.value;});on('tmbReplyForm','submit',e=>{e.preventDefault();const u=tmbUser(),d=tmbLoad(),t=d.tasks.find(t=>t.id===_tmbView.detail),body=el('tmbReply').value.trim();if(!u||!t||!body)return;(t.comments=t.comments||[]).push({id:'tmb_c_'+uid(),body,...tmbAuthor(u),createdAt:Date.now()});t.updatedAt=Date.now();tmbAdvancedActivity(t,'진행 사항 회신',u);tmbSave(d);delete _tmbView.replyDraft[t.id];redraw();});
 const dialog=root.querySelector('.tmb-dialog');if(dialog){dialog.focus();dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(_tmbView.composer)closeComposer();else closeDetail();}if(e.key==='Tab'){const nodes=[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(n=>!n.disabled&&n.getClientRects().length),first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===dialog)){e.preventDefault();first?.focus();}}});}
 if(typeof bindTmbAdvancedViews==='function')bindTmbAdvancedViews(root);if(typeof tmbBindLegacyFiles==='function')tmbBindLegacyFiles(root);
}
function tmbLegacyOpenRecord(type,id){tmbAdvancedState();state.tab='work';_tmbView.composer=null;_tmbView.detail=type==='teamtask'?id:null;if(type==='teamnotice')_tmbView.section='notices';rerender();if(type==='teamnotice')requestAnimationFrame(()=>{const article=[...document.querySelectorAll('[data-tmb-notice-id]')].find(n=>n.dataset.tmbNoticeId===id);if(article){article.scrollIntoView({behavior:'smooth',block:'center'});article.style.outline='3px solid #cbb99c';setTimeout(()=>article.style.outline='',1800);}});}
function tmbLivePublish(topic='team'){
  try{if(_teamLiveChannel)_teamLiveChannel.postMessage({source:_teamLiveSource,workspace:wsCurrent(),topic,at:Date.now()});}catch(_){}
}
function tmbLiveApply(topic){
  if(!state.data)return;
  if(topic==='roster')TEAM=loadTeam();
  // 입력 중인 폼은 state에 보관되며, 갱신 후 현재 입력 위치도 복원합니다.
  const active=document.activeElement,focusId=active&&active.id;
  const start=active&&typeof active.selectionStart==='number'?active.selectionStart:null;
  const end=active&&typeof active.selectionEnd==='number'?active.selectionEnd:null;
  const top=window.scrollY;
  if(state.tab==='work'||state.tab==='handover'||state.tab==='takeover'){
    if(state.tab==='work'&&typeof teamSimplePreserveDrafts==='function')teamSimplePreserveDrafts();
    rerender();
    requestAnimationFrame(()=>{const el=focusId&&document.getElementById(focusId);if(el){el.focus({preventScroll:true});if(start!==null&&typeof el.setSelectionRange==='function'){try{el.setSelectionRange(start,end);}catch(_){}}}window.scrollTo(0,top);});
  }else if(state.tab==='dashboard'&&!state.modal&&!state.wsModal){loadMonth(state.month);rerender();}
  else if(topic==='diary'&&state.tab==='note'&&typeof diaryLiveRefresh==='function')diaryLiveRefresh();
}
function tmbLiveQueue(topic){
  if(_teamLiveTimer)clearTimeout(_teamLiveTimer);
  _teamLiveTimer=setTimeout(()=>{_teamLiveTimer=null;tmbLiveApply(topic);},40);
}
function tmbInitLive(){
  try{if(typeof BroadcastChannel==='function'){
    _teamLiveChannel=new BroadcastChannel('starstar_team_workspace_v2');
    _teamLiveChannel.onmessage=e=>{const m=e.data;if(m&&m.source!==_teamLiveSource&&m.workspace===wsCurrent())tmbLiveQueue(m.topic);};
  }}catch(_){}
  window.addEventListener('storage',e=>{
    if(e.key===wsKey(TMB_KEY))tmbLiveQueue('team');
    else if(e.key===_wsTeamKey())tmbLiveQueue('roster');
    else if(e.key===wsKey('bigdata:teamDashboardMembers'))tmbLiveQueue('roster-simple');
    else if(e.key===wsKey('bigdata:diaryEntries'))tmbLiveQueue('diary');
  });
  window.addEventListener('pagehide',()=>{try{_teamLiveChannel&&_teamLiveChannel.close();}catch(_){}});
}
function dyEscape(value){ return String(value == null ? '' : value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function dyRead(key, ws, fallback){ try{ const s=localStorage.getItem(ws+':'+key.replace(/^bigdata:/,'')); return s ? JSON.parse(s) : fallback; }catch(e){ return fallback; } }
function dyWrite(key, ws, value){ storageWrite(ws+':'+key.replace(/^bigdata:/,''),JSON.stringify(value)); if(key===DIARY_KEY&&typeof tmbLivePublish==='function')tmbLivePublish('diary'); }
function diaryEntries(ws=wsCurrent()){ const list=dyRead(DIARY_KEY,ws,[]); return Array.isArray(list)?list.filter(x=>x&&typeof x.id==='string'):[]; }
function dyFresh(){ return {id:'dy_'+uid(),date:localDateISO(new Date()),title:'',body:'',photos:[],createdAt:Date.now(),updatedAt:Date.now(),isNew:true}; }
function dyState(ws=wsCurrent()){
  if(!diaryUI.byWorkspace[ws]){
    let draft=dyRead(DIARY_DRAFT_KEY,ws,null);
    if(!draft||typeof draft.id!=='string') draft=dyFresh();
    draft.title=String(draft.title||'');draft.body=String(draft.body||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(draft.date||''))draft.date=localDateISO(new Date());
    draft.photos=Array.isArray(draft.photos)?draft.photos:[];
    diaryUI.byWorkspace[ws]={draft,q:'',mode:'all',sort:'newest',month:'',album:'all',photoRecords:[],photoGeneration:0,uploading:0,listScroll:0};
  }
  return diaryUI.byWorkspace[ws];
}
function dyPersistDraft(ws=wsCurrent()){ const s=dyState(ws); dyWrite(DIARY_DRAFT_KEY,ws,s.draft); }
function dyIsDirty(ws=wsCurrent()){
  const d=dyState(ws).draft, saved=diaryEntries(ws).find(x=>x.id===d.id);
  if(!saved) return !!(d.title.trim()||d.body.trim()||d.photos.length);
  return d.title!==saved.title||d.body!==saved.body||d.date!==saved.date;
}
function diaryCanLeaveDraft(){ if(dyState().uploading){alert('사진을 저장하고 있습니다. 저장이 끝난 뒤 이동하세요.');return false;}return !dyIsDirty()||confirm('저장하지 않은 일기 변경사항이 있습니다. 이동하시겠습니까? 입력 내용은 임시 보관됩니다.'); }
function dySnapshot(){ const s=dyState(),root=document.getElementById('dyRoot'); if(!root)return; s.draft.title=root.querySelector('#dyTitle').value; s.draft.date=root.querySelector('#dyDate').value; s.draft.body=root.querySelector('#dyBody').value; }
function dyDateLabel(date){ const m=String(date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m?`${m[1]}.${Number(m[2])}.${Number(m[3])}.`:date||'날짜 없음'; }
function dyMatchedEntries(){
  const s=dyState(),q=s.q.trim().toLocaleLowerCase();
  return diaryEntries().filter(x=>!s.month||String(x.date).startsWith(s.month)).filter(x=>!q||String(s.mode==='title'?x.title||'':s.mode==='body'?x.body||'':(x.title||'')+'\n'+(x.body||'')).toLocaleLowerCase().includes(q)).sort((a,b)=>{
    const v=String(b.date||'').localeCompare(String(a.date||''))||(b.createdAt||0)-(a.createdAt||0); return s.sort==='oldest'?-v:v;
  });
}
function dyListHTML(){
  const entries=dyMatchedEntries(),s=dyState();
  if(!entries.length) return `<div class="dy-empty">${s.q||s.month?'조건에 맞는 일기가 없습니다.':'첫 번째 일기를 써보세요. 날짜별로 차곡차곡 쌓입니다.'}</div>`;
  let html='',month='';
  entries.forEach(x=>{
    const m=String(x.date||'').slice(0,7);
    if(m!==month){if(month)html+='</div>';month=m;html+=`<div class="dy-month-label">${dyEscape(m?m.replace('-','년 ')+'월':'날짜 없음')}</div><div class="dy-entry-grid">`;}
    html+=`<button type="button" class="dy-entry ${x.id===s.draft.id?'is-active':''}" data-dy-open="${dyEscape(x.id)}" title="${dyEscape((x.title||'제목 없는 일기')+'\n'+(x.body||'').slice(0,400))}"><span class="dy-entry-icon" aria-hidden="true">✎</span><span class="dy-entry-title">${dyEscape(x.title||'제목 없는 일기')}</span><span class="dy-entry-meta">${dyEscape(String(x.date||'').slice(5).replace('-','/'))}${(x.photos||[]).length?' · 📷 '+x.photos.length:''}</span></button>`;
  });
  return html+'</div>';
}
function diaryHTML(){
  const s=dyState(),d=s.draft,entries=diaryEntries(),months=[...new Set(entries.map(x=>String(x.date||'').slice(0,7)).filter(Boolean))].sort().reverse();
  return `<section class="dy-root" id="dyRoot" aria-label="일기장">
    <div class="dy-page-heading"><div><span class="dy-eyebrow">PERSONAL JOURNAL</span><h2>일기장</h2><p>오늘의 생각과 기억을 기록하고, 사진으로 간직하세요.</p></div><span class="dy-total">일기 ${entries.length}편</span></div>
    <div class="dy-composer-grid">
      <section class="dy-card dy-composer"><div class="dy-card-heading"><strong>오늘의 기록</strong><span id="dyEditTag" class="dy-tag">${d.isNew?'새 일기':'일기 수정'}</span><button type="button" class="dy-text-btn" id="dyNew">＋ 새 일기</button></div>
        <div class="dy-title-row"><label class="dy-sr" for="dyTitle">일기 제목</label><input id="dyTitle" value="${dyEscape(d.title)}" placeholder="제목을 입력하세요" autocomplete="off"><label class="dy-sr" for="dyDate">일기 날짜</label><input type="date" id="dyDate" value="${dyEscape(d.date)}"></div>
        <label class="dy-sr" for="dyBody">일기 내용</label><textarea id="dyBody" placeholder="오늘 있었던 일, 기억하고 싶은 생각을 적어보세요.">${dyEscape(d.body)}</textarea>
        <div class="dy-editor-footer"><span id="dySaveStatus" class="dy-save-status" aria-live="polite">${dyIsDirty()?'임시 보관 중':'Ctrl+S로 저장'}</span><span class="dy-word-count" id="dyWordCount">${d.body.length.toLocaleString()}자</span>${d.isNew?'':`<button type="button" class="dy-delete-btn" id="dyDelete">일기 삭제</button>`}<button type="button" class="dy-primary" id="dySave">${d.isNew?'일기 저장':'수정 저장'}</button></div>
      </section>
      <section class="dy-card dy-album"><div class="dy-card-heading"><strong>사진첩 <span class="dy-count" id="dyPhotoCount">0</span></strong><button type="button" class="dy-text-btn" id="dyAddPhoto">＋ 사진 추가</button><input id="dyPhotoInput" class="dy-sr" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple></div>
        <div class="dy-album-tabs" role="group" aria-label="사진 보기"><button type="button" data-dy-album="all" class="${s.album==='all'?'is-active':''}">모든 사진</button><button type="button" data-dy-album="current" class="${s.album==='current'?'is-active':''}">현재 일기</button><span id="dyUploadStatus" aria-live="polite">${s.uploading?'사진 저장 중…':''}</span></div>
        <div id="dyPhotoDrop" class="dy-photo-drop" tabindex="0" aria-label="사진첩, 사진 파일을 끌어 놓으세요"><div id="dyPhotoGrid" class="dy-photo-grid"><div class="dy-photo-empty"><span aria-hidden="true">▧</span><strong>기억을 사진으로 남겨보세요</strong><p>사진 추가 또는 파일을 끌어 놓으세요.<br>사진은 현재 일기에 연결됩니다.</p></div></div></div>
        <div class="dy-album-footer">사진을 누르면 크게 볼 수 있습니다.</div>
      </section>
    </div>
    <section class="dy-search" aria-label="일기 검색"><span class="dy-search-label">⌕ 일기 검색</span><label class="dy-sr" for="dySearchMode">검색 범위</label><select id="dySearchMode"><option value="all" ${s.mode==='all'?'selected':''}>전체 검색</option><option value="title" ${s.mode==='title'?'selected':''}>제목 검색</option><option value="body" ${s.mode==='body'?'selected':''}>내용 검색</option></select><label class="dy-sr" for="dySearch">검색어</label><input type="search" id="dySearch" value="${dyEscape(s.q)}" placeholder="제목이나 내용으로 찾아보세요"><button type="button" id="dyClearSearch" class="dy-small-btn">지우기</button></section>
    <section class="dy-card dy-list"><div class="dy-card-heading"><strong>일기 목록 <span class="dy-count" id="dyResultCount">${dyMatchedEntries().length}</span></strong><div class="dy-list-controls"><label class="dy-sr" for="dyMonth">일기 월</label><select id="dyMonth"><option value="">모든 날짜</option>${months.map(m=>`<option value="${dyEscape(m)}" ${s.month===m?'selected':''}>${dyEscape(m.replace('-','년 ')+'월')}</option>`).join('')}</select><label class="dy-sr" for="dySort">정렬</label><select id="dySort"><option value="newest" ${s.sort==='newest'?'selected':''}>최신순</option><option value="oldest" ${s.sort==='oldest'?'selected':''}>오래된순</option></select></div></div><div class="dy-list-scroll" id="dyListItems">${dyListHTML()}</div></section>
  </section>`;
}
function dyBindList(){ const box=document.getElementById('dyListItems');if(!box)return;box.querySelectorAll('[data-dy-open]').forEach(b=>b.onclick=()=>diaryOpenRecord(b.dataset.dyOpen)); }
function dyRefreshList(){ const b=document.getElementById('dyListItems');if(!b)return;const top=b.scrollTop;b.innerHTML=dyListHTML();b.scrollTop=top;document.getElementById('dyResultCount').textContent=dyMatchedEntries().length;dyBindList(); }
function dySetStatus(msg){const b=document.getElementById('dySaveStatus');if(b)b.textContent=msg;}
function dySave(){
  dySnapshot();const ws=wsCurrent(),s=dyState(ws),d=s.draft;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)){alert('일기 날짜를 선택하세요.');document.getElementById('dyDate')?.focus();return false;}
  if(!d.title.trim()&&!d.body.trim()&&!d.photos.length){alert('제목이나 내용을 입력하거나 사진을 추가하세요.');document.getElementById('dyTitle')?.focus();return false;}
  const list=diaryEntries(ws),index=list.findIndex(x=>x.id===d.id),now=Date.now();
  const entry={id:d.id,date:d.date,title:d.title,body:d.body,photos:d.photos.map(p=>({...p})),createdAt:index>=0?list[index].createdAt||d.createdAt:d.createdAt||now,updatedAt:now};
  if(index>=0)list[index]=entry;else list.push(entry);
  try{dyWrite(DIARY_KEY,ws,list);s.draft={...entry,photos:entry.photos.map(p=>({...p})),isNew:false};dyPersistDraft(ws);}catch(e){dySetStatus('저장 실패 · 입력 내용 유지');return false;}
  dySetStatus('✓ 저장됨');rerender();dySetStatus('✓ 저장됨');
  FileDB.all().then(all=>Promise.all(all.filter(r=>r.ws===ws&&r.folder===DIARY_PHOTO_FOLDER&&r.diaryId===entry.id).map(r=>FileDB.put({...r,diaryDate:entry.date})))).catch(()=>{});
  return true;
}
function diaryOpenRecord(id){
  id=String(id||'').replace(/^diary:/,'');dySnapshot();const s=dyState(),entry=diaryEntries().find(x=>x.id===id);if(!entry)return false;
  if(s.uploading){alert('사진을 저장하고 있습니다. 저장이 끝난 뒤 일기를 선택하세요.');return false;}
  if(s.draft.id===id){state.tab='note';rerender();return true;}
  if(s.draft.id!==id&&dyIsDirty()&&!confirm('저장하지 않은 일기가 있습니다. 먼저 저장한 뒤 다른 일기를 여시겠습니까?'))return false;
  if(s.draft.id!==id&&dyIsDirty()&&!dySave())return false;
  s.draft={...entry,photos:(entry.photos||[]).map(p=>({...p})),isNew:false};dyPersistDraft();state.tab='note';rerender();return true;
}
async function dyNew(){
  dySnapshot();const s=dyState();if(s.uploading){alert('사진을 저장하고 있습니다. 저장이 끝난 뒤 새 일기를 여세요.');return;}if(dyIsDirty()){
    if(!confirm('작성 중인 일기를 저장하고 새 일기를 여시겠습니까?'))return;
    if(!dySave())return;
  }
  s.draft=dyFresh();dyPersistDraft();rerender();document.getElementById('dyTitle')?.focus();
}
async function dyDelete(){
  const ws=wsCurrent(),s=dyState(ws),d=s.draft;if(s.uploading){alert('사진을 저장하고 있습니다. 저장이 끝난 뒤 삭제하세요.');return;}if(!confirm('이 일기와 연결된 사진을 삭제할까요?'))return;
  const remaining=diaryEntries(ws).filter(x=>x.id!==d.id);
  try{dyWrite(DIARY_KEY,ws,remaining);const all=await FileDB.all();await Promise.all(all.filter(r=>r.ws===ws&&r.folder===DIARY_PHOTO_FOLDER&&r.diaryId===d.id).map(r=>FileDB.del(r.id)));s.draft=dyFresh();dyPersistDraft(ws);if(ws===wsCurrent())rerender();}catch(e){alert('삭제를 마치지 못했습니다. 다시 시도하세요.');}
}
function dyPhotoMetadata(rec){return {id:rec.id,name:rec.name,type:rec.type,size:rec.size,addedAt:rec.addedAt};}
async function dyUpload(files){
  dySnapshot();const ws=wsCurrent(),s=dyState(ws),targetId=s.draft.id,targetDate=s.draft.date,allowed=new Set(['image/png','image/jpeg','image/webp','image/gif']);s.uploading++;
  const status=document.getElementById('dyUploadStatus');if(status)status.textContent='사진 저장 중…';
  const failures=[];
  for(const file of files){
    if(!allowed.has(file.type)){failures.push(file.name+' · PNG/JPEG/WebP/GIF 이미지를 선택하세요.');continue;}
    if(file.size>30*1048576){failures.push(file.name+' · 사진 한 장은 30MB 이내로 추가하세요.');continue;}
    const id='dyp_'+uid();
    try{
      const dataUrl=await fileToBase64(file),rec={id,ws,folder:DIARY_PHOTO_FOLDER,diaryId:targetId,diaryDate:targetDate,name:file.name,type:file.type,size:file.size,dataUrl,addedAt:Date.now()};await FileDB.put(rec);
      const meta=dyPhotoMetadata(rec),list=diaryEntries(ws),existing=list.find(x=>x.id===targetId);
      if(existing){existing.photos=[...(existing.photos||[]).filter(p=>p.id!==id),meta];existing.updatedAt=Date.now();dyWrite(DIARY_KEY,ws,list);}
      if(s.draft.id===targetId){s.draft.photos=[...s.draft.photos.filter(p=>p.id!==id),meta];dyPersistDraft(ws);}
    }catch(e){failures.push(file.name+' · 저장하지 못했습니다.');}
  }
  s.uploading=Math.max(0,s.uploading-1);
  if(ws===wsCurrent()&&document.getElementById('dyRoot')){dyRenderPhotos();dyRefreshList();dySetStatus(s.draft.isNew?'사진 저장됨 · 일기 저장을 눌러주세요':'사진 저장됨');document.getElementById('dyUploadStatus').textContent=s.uploading?'사진 저장 중…':'';}
  if(failures.length)alert(failures.join('\n'));
}
async function dyRenderPhotos(){
  const ws=wsCurrent(),s=dyState(ws),generation=++s.photoGeneration,box=document.getElementById('dyPhotoGrid');if(!box)return;
  let all=[];try{all=await FileDB.all();}catch(e){if(box.isConnected)box.innerHTML='<div class="dy-empty">사진 저장소를 열지 못했습니다. 브라우저 저장 권한을 확인하세요.</div>';return;}
  if(ws!==wsCurrent()||generation!==s.photoGeneration||!box.isConnected)return;
  s.photoRecords=all.filter(r=>r.ws===ws&&r.folder===DIARY_PHOTO_FOLDER).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
  const photos=s.photoRecords.filter(r=>s.album==='all'||r.diaryId===s.draft.id),entries=diaryEntries(ws);document.getElementById('dyPhotoCount').textContent=photos.length;
  if(!photos.length){box.innerHTML='<div class="dy-photo-empty"><span aria-hidden="true">▧</span><strong>기억을 사진으로 남겨보세요</strong><p>사진 추가 또는 파일을 끌어 놓으세요.<br>사진은 현재 일기에 연결됩니다.</p></div>';return;}
  box.innerHTML=photos.map(r=>{const entry=entries.find(x=>x.id===r.diaryId),date=entry?entry.date:r.diaryDate;return `<div class="dy-photo-tile"><button type="button" class="dy-photo-open" data-dy-photo="${dyEscape(r.id)}" aria-label="사진 크게 보기: ${dyEscape(r.name)}"><img src="${dyEscape(r.dataUrl||'')}" alt="${dyEscape(r.name)}" loading="lazy"><span class="dy-photo-caption">${dyEscape(dyDateLabel(date))}</span></button><button type="button" class="dy-photo-remove" data-dy-photo-del="${dyEscape(r.id)}" aria-label="사진 삭제: ${dyEscape(r.name)}">×</button></div>`;}).join('');
  box.querySelectorAll('[data-dy-photo]').forEach(b=>b.onclick=()=>dyOpenLightbox(b.dataset.dyPhoto));box.querySelectorAll('[data-dy-photo-del]').forEach(b=>b.onclick=()=>dyDeletePhoto(b.dataset.dyPhotoDel));
}
async function dyDeletePhoto(id){
  const ws=wsCurrent(),s=dyState(ws),rec=await FileDB.get(id);if(!rec||rec.ws!==ws||rec.folder!==DIARY_PHOTO_FOLDER)return;if(!confirm('이 사진만 삭제할까요? 일기 내용은 유지됩니다.'))return;
  try{await FileDB.del(id);const list=diaryEntries(ws);list.forEach(e=>e.photos=(e.photos||[]).filter(p=>p.id!==id));dyWrite(DIARY_KEY,ws,list);s.draft.photos=s.draft.photos.filter(p=>p.id!==id);dyPersistDraft(ws);dyCloseLightbox();dyRenderPhotos();dyRefreshList();}catch(e){alert('사진을 삭제하지 못했습니다. 다시 시도하세요.');}
}
function dyOpenLightbox(id){
  const s=dyState(),photos=s.photoRecords.filter(r=>s.album==='all'||r.diaryId===s.draft.id),index=photos.findIndex(r=>r.id===id);if(index<0)return;
  dyCloseLightbox();diaryUI.lightbox={ws:wsCurrent(),photos,index,previousFocus:document.activeElement};
  const wrap=document.createElement('div');wrap.id='dyLightbox';wrap.className='dy-lightbox';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-label','사진 크게 보기');
  wrap.innerHTML='<div class="dy-lightbox-panel"><header><div id="dyLightboxTitle"></div><button type="button" id="dyLightboxClose" aria-label="사진 닫기">×</button></header><div class="dy-lightbox-image"><button type="button" id="dyPhotoPrevious" aria-label="이전 사진">‹</button><img id="dyLargePhoto" alt=""><button type="button" id="dyPhotoNext" aria-label="다음 사진">›</button></div><footer><span id="dyPhotoPosition"></span><button type="button" id="dyPhotoDiary">연결된 일기</button><button type="button" id="dyPhotoDownload">원본 다운로드</button><button type="button" id="dyPhotoDelete">사진 삭제</button></footer></div>';
  document.body.appendChild(wrap);wrap.onclick=e=>{if(e.target===wrap)dyCloseLightbox();};wrap.querySelector('#dyLightboxClose').onclick=dyCloseLightbox;
  wrap.querySelector('#dyPhotoPrevious').onclick=()=>dyMovePhoto(-1);wrap.querySelector('#dyPhotoNext').onclick=()=>dyMovePhoto(1);
  wrap.querySelector('#dyPhotoDownload').onclick=()=>{const l=diaryUI.lightbox,r=l.photos[l.index];downloadDataURL(r.dataUrl,r.name);};wrap.querySelector('#dyPhotoDelete').onclick=()=>{const l=diaryUI.lightbox;dyDeletePhoto(l.photos[l.index].id);};
  wrap.querySelector('#dyPhotoDiary').onclick=()=>{const l=diaryUI.lightbox,r=l.photos[l.index];dyCloseLightbox();if(!diaryOpenRecord(r.diaryId))alert('현재 작성 중인 일기에 연결된 사진입니다. 일기 저장 후 목록에서 확인할 수 있습니다.');};
  wrap.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();dyCloseLightbox();}else if(e.key==='ArrowLeft'){e.preventDefault();dyMovePhoto(-1);}else if(e.key==='ArrowRight'){e.preventDefault();dyMovePhoto(1);}else if(e.key==='Tab'){
      const a=[...wrap.querySelectorAll('button:not([disabled])')].filter(x=>x.offsetParent!==null),first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });dyUpdateLightbox();wrap.querySelector('#dyLightboxClose').focus();
}
function dyMovePhoto(offset){const l=diaryUI.lightbox;if(!l)return;l.index=(l.index+offset+l.photos.length)%l.photos.length;dyUpdateLightbox();}
function dyUpdateLightbox(){const l=diaryUI.lightbox,wrap=document.getElementById('dyLightbox');if(!l||!wrap)return;const r=l.photos[l.index],e=diaryEntries(l.ws).find(x=>x.id===r.diaryId);wrap.querySelector('#dyLightboxTitle').textContent=(e?e.title||'제목 없는 일기':'작성 중인 일기')+' · '+dyDateLabel(e?e.date:r.diaryDate);wrap.querySelector('#dyLargePhoto').src=r.dataUrl;wrap.querySelector('#dyLargePhoto').alt=r.name;wrap.querySelector('#dyPhotoPosition').textContent=(l.index+1)+' / '+l.photos.length;wrap.querySelector('#dyPhotoPrevious').disabled=l.photos.length<2;wrap.querySelector('#dyPhotoNext').disabled=l.photos.length<2;wrap.querySelector('#dyPhotoDiary').disabled=!e;}
function dyCloseLightbox(){const l=diaryUI.lightbox;document.getElementById('dyLightbox')?.remove();diaryUI.lightbox=null;if(l?.previousFocus?.isConnected)l.previousFocus.focus();}
function bindDiary(){
  const root=document.getElementById('dyRoot');if(!root)return;const s=dyState();
  ['dyTitle','dyDate','dyBody'].forEach(id=>root.querySelector('#'+id).oninput=()=>{dySnapshot();try{dyPersistDraft();dySetStatus('임시 보관 중');}catch(e){dySetStatus('임시 저장 실패 · 입력 내용 유지');}root.querySelector('#dyWordCount').textContent=s.draft.body.length.toLocaleString()+'자';});
  root.querySelector('#dySave').onclick=dySave;root.querySelector('#dyNew').onclick=dyNew;root.querySelector('#dyDelete')?.addEventListener('click',dyDelete);
  root.querySelector('#dySearch').oninput=e=>{s.q=e.target.value;dyRefreshList();};root.querySelector('#dySearchMode').onchange=e=>{s.mode=e.target.value;dyRefreshList();};root.querySelector('#dyClearSearch').onclick=()=>{s.q='';root.querySelector('#dySearch').value='';dyRefreshList();root.querySelector('#dySearch').focus();};
  root.querySelector('#dyMonth').onchange=e=>{s.month=e.target.value;dyRefreshList();};root.querySelector('#dySort').onchange=e=>{s.sort=e.target.value;dyRefreshList();};
  root.querySelectorAll('[data-dy-album]').forEach(b=>b.onclick=()=>{s.album=b.dataset.dyAlbum;root.querySelectorAll('[data-dy-album]').forEach(x=>x.classList.toggle('is-active',x===b));dyRenderPhotos();});
  const input=root.querySelector('#dyPhotoInput'),drop=root.querySelector('#dyPhotoDrop');root.querySelector('#dyAddPhoto').onclick=()=>input.click();input.onchange=e=>{const files=[...e.target.files];input.value='';dyUpload(files);};drop.ondragover=e=>{e.preventDefault();drop.classList.add('is-dragover');};drop.ondragleave=()=>drop.classList.remove('is-dragover');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('is-dragover');dyUpload([...e.dataTransfer.files]);};drop.onkeydown=e=>{if(e.target===drop&&(e.key==='Enter'||e.key===' ')){e.preventDefault();input.click();}};
  dyBindList();dyRenderPhotos();
  if(!diaryUI.keyBound){diaryUI.keyBound=true;document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&state.tab==='note'&&document.getElementById('dyRoot')){e.preventDefault();e.stopImmediatePropagation();dySave();}},true);}
}
function diaryCollectRecords(){return diaryEntries().map(e=>({id:'diary:'+e.id,recordId:e.id,source:'일기장',sourceTab:'note',date:e.date,title:e.title||'제목 없는 일기',body:e.body||'',text:e.body||'',photos:(e.photos||[]).map(p=>({...p})),createdAt:e.createdAt,updatedAt:e.updatedAt}));}
function diaryHasUnsavedDraft(){dySnapshot();return dyIsDirty();}
function diarySaveCurrent(){return dySave();}
function diaryLiveRefresh(){if(document.getElementById('dyRoot')){dyRefreshList();dyRenderPhotos();}}
function roomCfg(){ const o=loadGlobal(ROOM_KEY,null); return (o&&typeof o==="object"&&o.code)?o:null; }
function roomSaveCfg(o){ saveGlobal(ROOM_KEY,o||{}); }
function roomSnapshot(){ return {board:tmbLoad(),members:tdmRead(),v:1}; }
function roomMyName(){ const c=roomCfg(); if(c&&c.by) return c.by; const u=(typeof tmbUser==="function"&&tmbUser())||null; return u?u.name:""; }
async function roomCall(body){
  const url=gasUrlGet(); if(!url) throw new Error("NOURL");
  const r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({action:"room",...body})});
  const j=await r.json(); if(!j.ok) throw new Error(j.error||"공유방 오류"); return j;
}
function roomStamp(ts){ if(!ts) return "—"; const d=new Date(ts); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function roomSetStatus(msg,ok){ const el=document.getElementById("roomStatus"); if(el){ el.textContent=msg; el.style.color=ok===false?"#c0392b":"#2b8a3e"; } }
function roomApplyRemote(data,meta){
  if(!data||typeof data!=="object") return;
  _roomApplying=true;
  try{ if(data.board&&typeof data.board==="object") saveGlobal(TMB_KEY,{...data.board,version:2}); if(Array.isArray(data.members)) saveGlobal(TDM_KEY,data.members); }
  finally{ _roomApplying=false; }
  const c=roomCfg(); if(c){ c.rev=meta.rev; c.lastPull=Date.now(); c.remoteAt=meta.updatedAt; c.remoteBy=meta.updatedBy; c.size=meta.size; roomSaveCfg(c); }
  if(state.tab==="work"){ if(typeof teamSimplePreserveDrafts==="function") teamSimplePreserveDrafts(); rerender(); }
}
async function roomPull(silent){
  const c=roomCfg(); if(!c||_roomBusy) return; _roomBusy=true;
  try{ const j=await roomCall({op:"get",code:c.code,pw:c.pw});
    if(j.rev!==c.rev) roomApplyRemote(j.data,j); else { c.lastPull=Date.now(); c.size=j.size; roomSaveCfg(c); }
    if(!silent) roomSetStatus("✓ 최신 상태 ("+roomStamp(Date.now())+")",true); roomBadgeRefresh();
  }catch(e){ if(!silent) roomSetStatus("가져오기 실패: "+(e.message==="NOURL"?"구글연동 URL 없음":e.message),false); }
  finally{ _roomBusy=false; }
}
async function roomPush(){
  const c=roomCfg(); if(!c) return;
  try{ const j=await roomCall({op:"put",code:c.code,pw:c.pw,by:roomMyName(),data:roomSnapshot()}); c.rev=j.rev; c.lastPush=Date.now(); c.size=j.size; roomSaveCfg(c); roomBadgeRefresh(); }
  catch(e){ roomSetStatus("공유 저장 실패: "+e.message,false); }
}
function roomSchedulePush(){ if(_roomApplying||!roomCfg()) return; if(_roomPushTimer) clearTimeout(_roomPushTimer); _roomPushTimer=setTimeout(()=>{ _roomPushTimer=null; roomPush(); },1500); }
function roomBadgeRefresh(){ const b=document.getElementById("roomBtn"); if(b) b.innerHTML=roomBadgeLabel(); }
function roomBadgeLabel(){ const c=roomCfg(); return c?`☁ ${esc(c.name)} <small>${esc(c.code)} · ${c.lastPull||c.lastPush?roomStamp(Math.max(c.lastPull||0,c.lastPush||0)):"미동기화"}</small>`:"☁ 공유 안 함"; }
function roomStartPolling(){ if(_roomPollTimer) return; _roomPollTimer=setInterval(()=>{ if(roomCfg()&&document.visibilityState==="visible"&&state.tab==="work") roomPull(true); },60000); }
function roomEnsureUrl(){ if(gasUrlGet()) return true; alert("먼저 달력의 「☁ 구글연동」에서 Apps Script 주소를 저장하세요.\n(공유방 기능이 포함된 최신 스크립트로 배포해야 합니다 — 설정 절차서 참고)"); return false; }
function showRoomModal(){
  const c=roomCfg(), ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;z-index:100000;background:rgba(15,25,40,.5);display:flex;align-items:center;justify-content:center;padding:20px";
  const box=document.createElement("div");
  box.style.cssText="background:#fff;border-radius:14px;max-width:520px;width:100%;max-height:85vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.25);padding:18px 20px;font-size:13px;color:#2a3542;line-height:1.6";
  const f=(l,id,ph,v)=>`<label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:#5f7a92">${l}<input class="inp" id="${id}" placeholder="${ph}" value="${esc(v||"")}"></label>`;
  box.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px"><h3 style="margin:0;font-size:16px;color:#15212e">☁ 팀대시보드 공유방</h3><button id="rmClose" style="border:none;background:#f1f4f8;border-radius:8px;width:30px;height:30px;cursor:pointer;font-size:16px">✕</button></div>
    <p style="margin:0 0 10px;font-size:12px;color:#5b6472">현재 작업공간 <b>${esc(wsCurrent()||"기본")}</b>의 팀대시보드(담당자·지시·처리상태·팀 공지)만 공유됩니다. 개인 일정·메모·문서함·인수인계는 내 PC에만 남습니다.<br><span style="color:#b5541a">※ 내용이 구글 드라이브(스크립트 소유자 계정)에 저장되므로 개인정보·비공개 자료는 쓰지 마세요.</span></p>
    ${c?`<div style="background:#f6fafd;border:1px solid #c7d9ed;border-radius:10px;padding:10px 12px;margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:14px;color:#2c6289">${esc(c.name)}</b><span style="font-family:monospace;font-weight:800;background:#fff;border:1px solid #c7d9ed;border-radius:6px;padding:1px 8px">${esc(c.code)}</span></div>
        <div style="font-size:11.5px;color:#5f7a92;margin-top:4px">내 이름: ${esc(c.by||"(미입력)")} · 역할: ${c.owner===c.by&&c.owner?"방장":"참여자"} · 서버 판 ${c.rev||"-"} · 마지막 변경 ${esc(c.remoteBy||"")} ${roomStamp(c.remoteAt)} · 용량 ${c.size?fmtBytes(c.size):"-"}</div>
        <div style="font-size:11px;color:#8a93a0;margin-top:2px">팀원에게 알려줄 것: 스크립트 주소 + 방 코드 <b>${esc(c.code)}</b> + 비밀번호</div>
        <div id="roomStatus" style="font-size:11.5px;margin-top:6px;min-height:16px"></div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px"><button class="cta" id="rmPull" style="font-size:12px;padding:5px 12px">↻ 지금 동기화</button><button class="ghost-btn" id="rmPush">⬆ 내 화면을 서버에 저장</button><button class="ghost-btn" id="rmName">내 이름 변경</button>${c.owner&&c.owner===c.by?`<button class="ghost-btn" id="rmPw">비밀번호 변경</button><button class="ghost-btn" id="rmDel" style="color:#c0392b">방 삭제</button>`:""}<button class="ghost-btn" id="rmLeave" style="color:#c0392b;margin-left:auto">공유 끊기</button></div>
      </div>`
    :`<div style="display:grid;gap:10px">
        <div style="border:1px solid #dfe8f0;border-radius:10px;padding:10px 12px"><b>① 공유방 만들기</b> <span class="hint-sm">— 팀장·관리자 1명이 만들고 코드를 팀원에게 알려줍니다</span>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:6px">${f("팀(방) 이름","rmNewName","예: AI전략팀",wsCurrent())}${f("비밀번호","rmNewPw","예: 1234","1234")}${f("내 이름","rmNewBy","예: 담당자",roomMyName())}</div>
          <label style="display:flex;align-items:center;gap:5px;font-size:11.5px;margin-top:6px"><input type="checkbox" id="rmNewSeed" checked> 지금 내 팀대시보드 내용을 첫 자료로 올리기</label>
          <button class="cta" id="rmCreate" style="font-size:12px;padding:6px 14px;margin-top:6px">방 만들기</button></div>
        <div style="border:1px solid #dfe8f0;border-radius:10px;padding:10px 12px"><b>② 공유방 참여</b> <span class="hint-sm">— 팀원은 코드·비밀번호만 입력</span>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:6px">${f("방 코드","rmJoinCode","HS-XXXXXX","")}${f("비밀번호","rmJoinPw","","")}${f("내 이름","rmJoinBy","예: 홍길동",roomMyName())}</div>
          <div class="hint-sm" style="margin-top:4px">참여하면 내 팀대시보드가 공유방 내용으로 바뀝니다(기존 내용은 덮어쓰기 전 확인).</div>
          <button class="cta" id="rmJoin" style="font-size:12px;padding:6px 14px;margin-top:6px">참여하기</button></div>
        <div id="roomStatus" style="font-size:11.5px;min-height:16px"></div>
        <div class="hint-sm">스크립트 주소: ${gasUrlGet()?"✅ 저장됨":"❌ 없음 — 달력 「☁ 구글연동」에서 먼저 설정"} · 동작: 저장하면 바로 올리고, 팀대시보드를 보고 있는 동안 1분마다 가져옵니다(마지막 저장 우선).</div>
      </div>`}`;
  ov.appendChild(box); document.body.appendChild(ov);
  const close=()=>ov.remove(); ov.addEventListener("click",e=>{ if(e.target===ov) close(); }); box.querySelector("#rmClose").onclick=close;
  const q=id=>box.querySelector("#"+id), val=id=>((q(id)||{}).value||"").trim();
  const on=(id,fn)=>{ const el=q(id); if(el) el.onclick=fn; };
  on("rmCreate",async()=>{ if(!roomEnsureUrl()) return; const name=val("rmNewName")||"공유방", pw=val("rmNewPw"), by=val("rmNewBy"); if(!by){ alert("내 이름을 입력하세요."); return; }
    roomSetStatus("방을 만드는 중…"); try{ const j=await roomCall({op:"create",name,pw,by,data:q("rmNewSeed").checked?roomSnapshot():{board:{},members:[]}}); roomSaveCfg({code:j.code,pw,name:j.name,by,owner:by,rev:j.rev,lastPush:Date.now()}); close(); rerender(); alert(`공유방이 만들어졌습니다.\n\n방 코드: ${j.code}\n비밀번호: ${pw||"(없음)"}\n\n팀원에게 스크립트 주소·코드·비밀번호를 알려주세요.`); }
    catch(e){ roomSetStatus("실패: "+(e.message==="NOURL"?"구글연동 URL 없음":e.message)+(/알 수 없는|Unexpected|JSON/.test(e.message)?" — 스크립트가 공유방 기능이 없는 옛 버전일 수 있습니다. 최신 .gs로 다시 배포하세요.":""),false); } });
  on("rmJoin",async()=>{ if(!roomEnsureUrl()) return; const code=val("rmJoinCode").toUpperCase(), pw=val("rmJoinPw"), by=val("rmJoinBy"); if(!code||!by){ alert("방 코드와 내 이름을 입력하세요."); return; }
    roomSetStatus("확인 중…"); try{ const j=await roomCall({op:"get",code,pw}); const mine=roomSnapshot(); const has=(mine.board.tasks||[]).length||(mine.members||[]).length;
      if(has&&!confirm(`「${j.name}」에 참여하면 현재 팀대시보드(담당자 ${(mine.members||[]).length}명·지시 ${(mine.board.tasks||[]).length}건)가 공유방 내용으로 바뀝니다. 계속할까요?\n(취소 후 「데이터·공유」로 먼저 내보내 둘 수 있습니다)`)) { roomSetStatus("취소됨"); return; }
      roomSaveCfg({code,pw,name:j.name,by,owner:j.owner||"",rev:-1}); roomApplyRemote(j.data,j); close(); rerender(); }
    catch(e){ roomSetStatus("실패: "+(e.message==="NOURL"?"구글연동 URL 없음":e.message),false); } });
  on("rmPull",()=>roomPull(false));
  on("rmPush",async()=>{ roomSetStatus("저장 중…"); await roomPush(); roomSetStatus("✓ 서버에 저장됨 ("+roomStamp(Date.now())+")",true); });
  on("rmName",()=>{ const c2=roomCfg(); const v=prompt("내 이름",c2.by||""); if(v===null) return; c2.by=v.trim(); roomSaveCfg(c2); close(); showRoomModal(); });
  on("rmPw",async()=>{ const c2=roomCfg(); const v=prompt("새 비밀번호",c2.pw||""); if(v===null) return; try{ await roomCall({op:"setpw",code:c2.code,pw:c2.pw,by:c2.by,newpw:v.trim()}); c2.pw=v.trim(); roomSaveCfg(c2); alert("비밀번호를 바꿨습니다. 팀원에게 새 비밀번호를 알려주세요(각자 공유 끊기 → 다시 참여)."); }catch(e){ alert("실패: "+e.message); } });
  on("rmDel",async()=>{ const c2=roomCfg(); if(!confirm(`공유방 「${c2.name}」(${c2.code})을 삭제할까요? 팀원 모두 공유가 끊깁니다. 내 PC의 팀대시보드는 그대로 남습니다.`)) return; try{ await roomCall({op:"delete",code:c2.code,pw:c2.pw,by:c2.by}); roomSaveCfg({}); close(); rerender(); }catch(e){ alert("실패: "+e.message); } });
  on("rmLeave",()=>{ if(!confirm("이 PC의 공유 연결만 끊습니다. 팀대시보드 내용은 그대로 남고, 이후 변경은 공유되지 않습니다.")) return; roomSaveCfg({}); close(); rerender(); });
}
function bindRoomUI(){ const b=document.getElementById("roomBtn"); if(b) b.onclick=showRoomModal; roomStartPolling(); const c=roomCfg(); if(c&&Date.now()-(c.lastPull||0)>20000) roomPull(true); }
function tdmRead(){
  const raw=loadGlobal(TDM_KEY,[]);
  return (Array.isArray(raw)?raw:[]).filter(m=>m&&typeof m==='object'&&typeof m.id==='string'&&m.id.startsWith('tdm_')&&typeof m.name==='string'&&m.name.trim()).map(m=>({...m,name:m.name.trim()}));
}
function tdmSave(members){ saveGlobal(TDM_KEY,members); if(typeof tmbLivePublish==='function')tmbLivePublish('roster-simple'); if(typeof roomSchedulePush==='function')roomSchedulePush(); }
function tdsView(){
  const key=wsCurrent();
  if(!_tdsWorkspaceViews[key])_tdsWorkspaceViews[key]={memberId:'',mode:'manager',addOpen:false,addName:'',instruction:'',date:'',due:'',time:'',details:false,replies:{},memberDrafts:{},legacyTaskId:'',noticeText:'',noticesOpen:false,focus:null,highlight:'',notice:''};
  return _tdsWorkspaceViews[key];
}
function tdsIcon(name){
  const paths={plus:'<path d="M12 5v14M5 12h14"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',arrow:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',send:'<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',check:'<path d="m5 12 4 4L19 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',note:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>'};
  return `<svg class="tds-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.note}</svg>`;
}
function tdsTasks(memberId=''){return tmbLoad().tasks.filter(t=>t.dashboard===TDS_VERSION&&(!memberId||t.assignee===memberId)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));}
function tdsStatusLabel(s){return s==='완료'?'처리완료':s;}
function tdsStatusClass(s){return ({'요청':'request','확인':'seen','진행중':'progress','완료':'done','불가':'blocked'})[s]||'request';}
function tdsStamp(ts){if(!ts)return '';return new Intl.DateTimeFormat('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ts));}
function tdsDate(ds){return String(ds||'').replace(/-/g,'.');}
function tdsStoreMemberDraft(){const v=tdsView();if(v.memberId&&!v.legacyTaskId)v.memberDrafts[v.memberId]={instruction:v.instruction,date:v.date,due:v.due,time:v.time,details:v.details};}
function tdsSelectMember(id){const v=tdsView();tdsStoreMemberDraft();v.memberId=id;v.legacyTaskId='';Object.assign(v,v.memberDrafts[id]||{instruction:'',date:'',due:'',time:'',details:false});}
function tdsNoticesHTML(){
  const v=tdsView(),notices=tmbLoad().notices.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  return `<details class="tds-team-notices" id="tdsTeamNotices"${v.noticesOpen?' open':''}><summary>${tdsIcon('note')} 팀 공지${notices.length?` <span>${notices.length}</span>`:''}<small>펼쳐보기</small></summary><div class="tds-notices-content"><form class="tds-notice-form" id="tdsNoticeForm"><label for="tdsNoticeText">팀원들에게 전할 한마디</label><div><textarea id="tdsNoticeText" rows="2" maxlength="3000" placeholder="예: 민원 처리기간 준수 철저">${esc(v.noticeText)}</textarea><button type="submit" class="tds-btn tds-soft">공지 등록</button></div></form>${notices.length?notices.map(n=>`<article class="tds-announcement" id="tdsNotice_${esc(n.id)}"><div><b>${esc(n.authorName||'팀장')}</b><time>${esc(tdsStamp(n.createdAt))}</time>${n.important?'<span>중요</span>':''}</div><p>${esc(n.body||n.title||'')}</p></article>`).join(''):'<p class="tds-no-notices">아직 등록한 팀 공지가 없어요.</p>'}</div></details>`;
}
function tdsAddHTML(){const v=tdsView();return `<form class="tds-add-form" id="tdsAddForm"><label for="tdsAddName">담당자 이름</label><div class="tds-add-fields"><input id="tdsAddName" type="text" maxlength="30" autocomplete="off" placeholder="이름을 입력하세요" value="${esc(v.addName)}" required><button class="tds-btn tds-primary" type="submit">추가</button><button class="tds-btn tds-soft" id="tdsAddCancel" type="button">취소</button></div><p>이름을 추가하면 바로 지시사항을 적을 수 있어요.</p></form>`;}
function tdsMemberCard(m){
  const tasks=tdsTasks(m.id),pending=tasks.filter(t=>t.status!=='완료').length,latest=tasks[0];
  return `<button type="button" class="tds-member-card" data-tds-member="${esc(m.id)}"><span class="tds-avatar">${esc(m.name.slice(-2))}</span><span class="tds-member-name">${esc(m.name)}</span><span class="tds-member-hint">${tasks.length?(pending?'처리 중 '+pending+'건':'모두 처리완료'):'지시사항을 적어주세요'}</span><span class="tds-member-latest">${latest?esc((latest.body||latest.title||'').split('\n')[0]):'이름을 눌러 바로 시작'}</span><span class="tds-card-arrow">${tdsIcon('arrow')}</span></button>`;
}
function tdsTaskHTML(t){
  const v=tdsView(),reply=v.replies[t.id]||'',comments=Array.isArray(t.comments)?t.comments:[],isReply=v.mode==='member'&&!v.legacyTaskId;
  return `<article class="tds-task${v.highlight===t.id?' tds-highlight':''}" id="tdsTask_${esc(t.id)}" data-tds-task="${esc(t.id)}"><div class="tds-task-top"><span class="tds-status tds-${tdsStatusClass(t.status)}">${esc(tdsStatusLabel(t.status))}</span><time>${esc(tdsStamp(t.createdAt))}</time></div><p class="tds-task-body">${esc(t.body||t.title||'')}</p>${t.due||t.date?`<div class="tds-task-dates">${t.due?`<span${t.status!=='완료'&&t.due<localDateISO(new Date())?' class="tds-overdue"':''}>${tdsIcon('clock')} 처리기한 ${esc(tdsDate(t.due))}</span>`:''}${t.date?`<span>${tdsIcon('calendar')} 일정 ${esc(tdsDate(t.date))}${t.time?' '+esc(t.time):''}</span>`:''}</div>`:''}${isReply?`<div class="tds-response"><div class="tds-response-label">처리상태</div><div class="tds-state-buttons">${['확인','불가','진행중','완료'].map(s=>`<button type="button" class="tds-state-button${s===t.status?' is-selected tds-'+tdsStatusClass(s):''}" data-tds-status="${esc(s)}" data-task="${esc(t.id)}" aria-pressed="${s===t.status}">${s==='완료'?tdsIcon('check'):''}${esc(tdsStatusLabel(s))}</button>`).join('')}</div></div>`:''}${comments.length?`<div class="tds-comments">${comments.map(c=>`<div class="tds-comment"><div><b>${esc(c.authorName||t.assigneeName||'담당자')}</b><time>${esc(tdsStamp(c.createdAt))}</time></div><p>${esc(c.body||'')}</p></div>`).join('')}</div>`:''}${isReply?`<form class="tds-reply-form" data-tds-reply-form="${esc(t.id)}"><label class="tds-sr-only" for="tdsReply_${esc(t.id)}">처리내용</label><textarea id="tdsReply_${esc(t.id)}" data-tds-reply="${esc(t.id)}" rows="2" placeholder="처리내용이나 불가 사유를 남겨주세요" maxlength="10000">${esc(reply)}</textarea><button class="tds-btn tds-soft" type="submit">처리내용 남기기</button></form>`:''}</article>`;
}
function teamSimpleDashboardHTML(){
  const members=tdmRead(),v=tdsView(),legacy=v.legacyTaskId?tmbLoad().tasks.find(t=>t.id===v.legacyTaskId):null,member=legacy?{id:legacy.assignee,name:legacy.assigneeName||'이전 담당자'}:members.find(m=>m.id===v.memberId);
  if(v.memberId&&!member){v.memberId='';v.legacyTaskId='';}
  const subtitle=member?'지시사항과 처리내용을 한곳에서 확인하세요.':'담당자 추가 → 이름 선택 → 지시사항 입력';
  let body='';
  if(member){
    const tasks=legacy?[legacy]:tdsTasks(member.id),done=tasks.filter(t=>t.status==='완료').length;
    body=`<button class="tds-back" type="button" id="tdsBack">${tdsIcon('back')} 담당자 목록</button><div class="tds-person-heading"><span class="tds-avatar tds-avatar-large">${esc(member.name.slice(-2))}</span><div><h3>${esc(member.name)}</h3><p>${tasks.length?`지시사항 ${tasks.length}건 · 처리완료 ${done}건`:'첫 지시사항을 적어주세요.'}</p></div>${legacy?'':`<div class="tds-mode" role="group" aria-label="역할 체험"><button type="button" data-tds-mode="manager" class="${v.mode==='manager'?'is-active':''}" aria-pressed="${v.mode==='manager'}">지시하기</button><button type="button" data-tds-mode="member" class="${v.mode==='member'?'is-active':''}" aria-pressed="${v.mode==='member'}">담당자 확인</button></div>`}</div>${legacy?`<div class="tds-member-guide">${tdsIcon('note')} 이전 업무기록 · 저장된 지시사항과 처리내용을 확인합니다.</div>`:v.mode==='manager'?`<form class="tds-composer" id="tdsInstructionForm"><label for="tdsInstruction">${esc(member.name)}님에게 전달할 지시사항</label><textarea id="tdsInstruction" rows="3" maxlength="10000" placeholder="예: 이번 주 민원 처리기한을 확인하고, 지연 건은 처리계획을 알려주세요." required>${esc(v.instruction)}</textarea><details id="tdsScheduleDetails"${v.details?' open':''}><summary>${tdsIcon('calendar')} 기한·일정 추가 <span>선택</span></summary><div class="tds-schedule"><label>처리기한<input id="tdsDue" type="date" value="${esc(v.due)}"></label><label>일정 날짜<input id="tdsDate" type="date" value="${esc(v.date)}"></label><label>일정 시간<input id="tdsTime" type="time" value="${esc(v.time)}"></label></div></details><div class="tds-composer-bottom"><span>내용만 적으면 바로 등록됩니다.</span><button class="tds-btn tds-primary" type="submit">${tdsIcon('send')} 지시사항 등록</button></div></form>`:`<div class="tds-member-guide">${tdsIcon('check')} 지시사항을 확인하고 아래에서 상태와 처리내용을 남기세요.</div>`}<div class="tds-history-heading"><h4>지시사항 기록</h4><span>최근 등록순</span></div><div class="tds-history">${tasks.length?tasks.map(tdsTaskHTML).join(''):`<div class="tds-history-empty">${tdsIcon('note')}<p>아직 등록한 지시사항이 없어요.</p></div>`}</div>`;
  }else{
    body=`${v.addOpen?tdsAddHTML():''}${!members.length?`<div class="tds-empty"><div class="tds-empty-icon">${tdsIcon('person')}</div><h3>담당자부터 추가해볼까요?</h3><p>이름을 추가하고 누르면 바로<br>지시사항을 적을 수 있어요.</p></div>`:`<div class="tds-list-label">담당자 <span>${members.length}명</span><small>이름을 눌러 지시사항 작성</small></div>`}<div class="tds-members">${members.map(tdsMemberCard).join('')}<button type="button" class="tds-add-card" data-tds-add>${tdsIcon('plus')}<b>담당자 추가</b><span>이름 하나로 간단하게</span></button></div>`;
  }
  return `<section class="tds-dashboard" aria-label="팀대시보드"><header class="tds-header"><div><h2>${tdsIcon('person')} 팀대시보드</h2><p>${subtitle}</p></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><button class="tds-btn tds-soft" type="button" id="roomBtn" title="팀원과 팀대시보드 공유(구글 Apps Script 공유방)">${roomBadgeLabel()}</button>${!member&&members.length?`<button class="tds-btn tds-primary" type="button" data-tds-add>${tdsIcon('plus')} 담당자 추가</button>`:''}</div></header>${v.notice?`<div class="tds-notice" role="status">${esc(v.notice)}</div>`:''}${body}${tdsNoticesHTML()}<footer class="tds-footer">${roomCfg()?`공유방 「${esc(roomCfg().name)}」과 동기화 중 · 저장 즉시 올리고 1분마다 가져옴`:"현재 브라우저에 저장 · ☁ 버튼으로 팀원과 공유 가능"}</footer></section>`;
}
function teamSimpleOpenRecord(id){
  const task=tmbLoad().tasks.find(t=>t.id===id);
  if(!task)return false;
  const registered=tdmRead().some(m=>m.id===task.assignee)&&task.dashboard===TDS_VERSION;
  const v=tdsView();if(registered)tdsSelectMember(task.assignee);else{tdsStoreMemberDraft();v.memberId=task.assignee;v.legacyTaskId=task.id;}v.mode='manager';v.highlight=id;v.focus={type:'record',id};v.restoreFocus=null;state.tab='work';rerender();return true;
}
function teamSimpleHasDraft(){const v=tdsView();return !!(v.instruction.trim()||v.addName.trim()||v.noticeText.trim()||Object.values(v.replies).some(x=>String(x).trim())||Object.values(v.memberDrafts).some(x=>String(x.instruction||'').trim()));}
function teamSimplePreserveDrafts(){
  const v=tdsView(),root=document.querySelector('.tds-dashboard');if(!root)return;
  const notice=root.querySelector('#tdsNoticeText');if(notice)v.noticeText=notice.value;const noticeDetails=root.querySelector('#tdsTeamNotices');if(noticeDetails)v.noticesOpen=noticeDetails.open;
  const field=root.querySelector('#tdsInstruction');if(field)v.instruction=field.value;
  const name=root.querySelector('#tdsAddName');if(name)v.addName=name.value;
  for(const [id,key] of [['tdsDate','date'],['tdsDue','due'],['tdsTime','time']]){const f=root.querySelector('#'+id);if(f)v[key]=f.value;}
  const details=root.querySelector('#tdsScheduleDetails');if(details)v.details=details.open;
  root.querySelectorAll('[data-tds-reply]').forEach(el=>v.replies[el.dataset.tdsReply]=el.value);
  const active=document.activeElement;if(active&&root.contains(active)&&['TEXTAREA','INPUT'].includes(active.tagName))v.restoreFocus={id:active.id,start:active.selectionStart,end:active.selectionEnd};
}
function bindTeamSimpleDashboard(){
  const root=document.querySelector('.tds-dashboard');if(!root)return;
  if(typeof bindRoomUI==='function')bindRoomUI();
  const v=tdsView(),el=id=>root.querySelector('#'+id),redraw=()=>rerender();
  const bind=(id,event,cb)=>{const n=el(id);if(n)n.addEventListener(event,cb);};
  bind('tdsTeamNotices','toggle',e=>v.noticesOpen=e.target.open);
  bind('tdsNoticeText','input',e=>v.noticeText=e.target.value);
  bind('tdsNoticeForm','submit',e=>{e.preventDefault();teamSimplePreserveDrafts();const body=v.noticeText.trim();if(!body)return;const d=tmbLoad(),now=Date.now();d.notices.unshift({id:'tmb_n_'+uid(),title:body.split('\n')[0].slice(0,100),body,important:false,authorId:'team-dashboard-manager',authorName:'팀장',authorRole:'팀장',workspaceId:wsCurrent(),workspaceName:wsLabel(wsCurrent()),createdAt:now,updatedAt:now,seenBy:{}});tmbSave(d);v.noticeText='';v.noticesOpen=true;v.notice='팀 공지를 등록했어요.';v.restoreFocus=null;redraw();});
  root.querySelectorAll('[data-tds-add]').forEach(b=>b.onclick=()=>{teamSimplePreserveDrafts();v.addOpen=true;v.notice='';v.focus={type:'name'};redraw();});
  bind('tdsAddName','input',e=>v.addName=e.target.value);
  bind('tdsAddCancel','click',()=>{v.addOpen=false;v.addName='';v.focus=null;v.restoreFocus=null;redraw();});
  bind('tdsAddForm','submit',e=>{e.preventDefault();const name=el('tdsAddName').value.trim().replace(/\s+/g,' ');if(!name){el('tdsAddName').focus();return;}const members=tdmRead();if(members.some(m=>m.name.toLocaleLowerCase()===name.toLocaleLowerCase())){alert('이미 추가한 이름입니다. 담당자 이름을 눌러주세요.');el('tdsAddName').focus();return;}const m={id:'tdm_'+uid(),name,createdAt:Date.now()};members.push(m);tdmSave(members);tdsSelectMember(m.id);v.mode='manager';v.addOpen=false;v.addName='';v.notice='';v.focus={type:'instruction'};v.restoreFocus=null;redraw();});
  root.querySelectorAll('[data-tds-member]').forEach(b=>b.onclick=()=>{teamSimplePreserveDrafts();tdsSelectMember(b.dataset.tdsMember);v.mode='manager';v.notice='';v.highlight='';v.focus={type:'instruction'};v.restoreFocus=null;redraw();});
  bind('tdsBack','click',()=>{teamSimplePreserveDrafts();tdsStoreMemberDraft();v.memberId='';v.legacyTaskId='';v.notice='';v.highlight='';v.focus=null;v.restoreFocus=null;redraw();});
  root.querySelectorAll('[data-tds-mode]').forEach(b=>b.onclick=()=>{teamSimplePreserveDrafts();v.mode=b.dataset.tdsMode;v.notice='';v.focus=v.mode==='manager'?{type:'instruction'}:null;v.restoreFocus=null;redraw();});
  bind('tdsInstruction','input',e=>v.instruction=e.target.value);
  for(const [id,key] of [['tdsDate','date'],['tdsDue','due'],['tdsTime','time']])bind(id,'input',e=>v[key]=e.target.value);
  bind('tdsScheduleDetails','toggle',e=>v.details=e.target.open);
  bind('tdsInstructionForm','submit',e=>{
    e.preventDefault();teamSimplePreserveDrafts();const member=tdmRead().find(m=>m.id===v.memberId),body=v.instruction.trim();if(!member||!body)return;
    if(v.time&&!v.date){v.details=true;alert('일정 시간을 넣으려면 일정 날짜도 선택하세요.');el('tdsScheduleDetails').open=true;el('tdsDate').focus();return;}
    const d=tmbLoad(),now=Date.now(),task={id:'tmb_t_'+uid(),dashboard:TDS_VERSION,title:body.split('\n')[0].slice(0,100),body,assignee:member.id,assigneeName:member.name,authorId:'team-dashboard-manager',authorName:'팀장',authorRole:'팀장',workspaceId:wsCurrent(),workspaceName:wsLabel(wsCurrent()),createdAt:now,updatedAt:now,status:'요청',priority:'보통',due:v.due,date:v.date,time:v.time,calendarLinked:!!v.date,comments:[],activity:[],confirmedAt:null,completedAt:null};
    d.tasks.unshift(task);tmbSave(d,!!v.date);v.instruction='';v.date='';v.due='';v.time='';v.details=false;delete v.memberDrafts[member.id];v.notice=member.name+'님에게 지시사항을 등록했어요.';v.focus={type:'instruction'};v.restoreFocus=null;redraw();
  });
  root.querySelectorAll('[data-tds-status]').forEach(b=>b.onclick=()=>{
    teamSimplePreserveDrafts();if(v.mode!=='member')return;const d=tmbLoad(),task=d.tasks.find(t=>t.id===b.dataset.task&&t.dashboard===TDS_VERSION&&t.assignee===v.memberId);if(!task||!['확인','불가','진행중','완료'].includes(b.dataset.tdsStatus))return;
    const s=b.dataset.tdsStatus,now=Date.now();task.status=s;task.updatedAt=now;if(s==='확인'&&!task.confirmedAt)task.confirmedAt=now;task.completedAt=s==='완료'?now:null;task.activity=(task.activity||[]);task.activity.push({id:'tds_a_'+uid(),body:'처리상태 '+tdsStatusLabel(s),action:'처리상태 '+tdsStatusLabel(s),authorId:task.assignee,authorName:task.assigneeName,authorRole:'주무관',createdAt:now});tmbSave(d,!!task.calendarLinked);v.notice='처리상태를 '+tdsStatusLabel(s)+'(으)로 변경했어요.';v.restoreFocus=null;redraw();
  });
  root.querySelectorAll('[data-tds-reply]').forEach(f=>f.oninput=()=>v.replies[f.dataset.tdsReply]=f.value);
  root.querySelectorAll('[data-tds-reply-form]').forEach(f=>f.onsubmit=e=>{
    e.preventDefault();teamSimplePreserveDrafts();if(v.mode!=='member')return;const id=f.dataset.tdsReplyForm,body=String(v.replies[id]||'').trim(),d=tmbLoad(),task=d.tasks.find(t=>t.id===id&&t.dashboard===TDS_VERSION&&t.assignee===v.memberId);if(!task||!body)return;
    const now=Date.now();task.comments=(task.comments||[]);task.comments.push({id:'tmb_c_'+uid(),body,authorId:task.assignee,authorName:task.assigneeName,authorRole:'주무관',workspaceId:wsCurrent(),workspaceName:wsLabel(wsCurrent()),createdAt:now});task.updatedAt=now;tmbSave(d);delete v.replies[id];v.notice='처리내용을 남겼어요.';v.focus={type:'reply',id};v.restoreFocus=null;redraw();
  });
  const pending=v.focus;v.focus=null;
  if(pending){requestAnimationFrame(()=>{if(pending.type==='record'){const node=document.getElementById('tdsTask_'+pending.id);if(node)node.scrollIntoView({behavior:'smooth',block:'center'});}else{const target=pending.type==='name'?'tdsAddName':pending.type==='reply'?'tdsReply_'+pending.id:'tdsInstruction';document.getElementById(target)?.focus({preventScroll:true});}});}
  else if(v.restoreFocus){const remembered=v.restoreFocus;v.restoreFocus=null;requestAnimationFrame(()=>{const target=document.getElementById(remembered.id);if(target){target.focus({preventScroll:true});try{target.setSelectionRange(remembered.start,remembered.end);}catch(_){}}});}
}
function tmbOpenRecord(type,id){
  if(type==='teamtask'&&typeof teamSimpleOpenRecord==='function')return teamSimpleOpenRecord(id);
  state.tab='work';
  const v=tdsView();v.memberId='';v.legacyTaskId='';v.noticesOpen=true;rerender();
  requestAnimationFrame(()=>{const el=document.getElementById('tdsNotice_'+id);if(el)el.scrollIntoView({behavior:'smooth',block:'center'});});
}
function hmLoad(){ const v=loadGlobal("bigdata:hourMemo",{}); return (v&&typeof v==="object")?v:{}; }
function hmShift(iso,delta){ const [a,b,c]=iso.split("-").map(Number); return localDateISO(new Date(a,b-1,c+delta)); }
function hourMemoHTML(){
  const today=localDateISO();
  const day=state.hmDate||today;
  const memo=hmLoad()[day]||{};
  const nowH=new Date().getHours();
  const [yy,mm,dd]=day.split("-").map(Number);
  const wd="일월화수목금토"[new Date(yy,mm-1,dd).getDay()];
  const isToday=day===today;
  const filled=HM_HOURS.filter(h=>(memo[h]||"").trim()).length;
  return `<div class="card">
    <div class="hm-head">
      <h3 class="card-h">🕘 ${isToday?"금일":""} 시간별 메모 <span style="font-size:11.5px;color:#8a93a0;font-weight:600">${filled}/${HM_HOURS.length}칸 작성</span> <span class="hm-saved" id="hmSaved">저장됨 ✓</span></h3>
      <div class="hm-nav">
        <button type="button" data-hmnav="-1" title="이전 날">◀</button>
        <span>${mm}.${dd}.(${wd})</span>
        <button type="button" data-hmnav="1" title="다음 날">▶</button>
        ${isToday?"":`<button type="button" data-hmnav="0">오늘</button>`}
      </div>
    </div>
    <div class="hm-grid">
      ${HM_HOURS.map(h=>{ const v=memo[h]||""; return `<label class="hm-row${isToday&&h===nowH?" now":""}${v.trim()?" filled":""}">
        <span class="hm-time">${String(h).padStart(2,"0")}:00</span>
        <input class="hm-input" data-hm="${h}" value="${esc(v)}" placeholder="${isToday&&h===nowH?"지금 시간 — 메모 입력":""}" maxlength="300">
      </label>`; }).join("")}
    </div>
  </div>`;
}
function bindHourMemo(){
  const today=localDateISO();
  let t=null;
  document.querySelectorAll("[data-hm]").forEach(inp=>{
    inp.addEventListener("input",()=>{
      const day=state.hmDate||today, all=hmLoad(), m=all[day]||{}, h=inp.dataset.hm, v=inp.value;
      if(v.trim()) m[h]=v; else delete m[h];
      if(Object.keys(m).length) all[day]=m; else delete all[day];
      saveGlobal("bigdata:hourMemo",all);
      inp.closest(".hm-row")?.classList.toggle("filled",!!v.trim());
      const sv=$("hmSaved"); if(sv){ sv.classList.add("on"); clearTimeout(t); t=setTimeout(()=>sv.classList.remove("on"),1200); }
    });
    inp.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key==="ArrowDown"||e.key==="ArrowUp"){ const list=[...document.querySelectorAll("[data-hm]")], i=list.indexOf(inp), n=list[i+(e.key==="ArrowUp"?-1:1)]; if(n){ e.preventDefault(); n.focus(); } } });
  });
  document.querySelectorAll("[data-hmnav]").forEach(b=>b.onclick=()=>{ const d=+b.dataset.hmnav; state.hmDate = d===0 ? null : hmShift(state.hmDate||today,d); if(state.hmDate===today) state.hmDate=null; rerender(); });
}
function dashboardHTML(){
  const d=state.data, ebt=entriesByTask();
  const [y,m]=state.month.split("-");
  const ymPrefix=`${y}-${m}`; // 이번 달 날짜 접두
  const all=(d.entries||[]);
  const totalCum=all.length;                                  // 누적 전체
  const thisMonth=all.filter(e=>(e.date||"").startsWith(ymPrefix)).length; // 이번 달
  const dailyCnt=(d.dailies||[]).length;                      // 이번 달 일일동향(달력)
  const planCnt=all.filter(e=>e.status==="추진예정").length;  // 추진예정(누적)
  const byOwner=TEAM.map(t=>({...t,count:all.filter(e=>(e.owners||[]).includes(t.id)).length}));
  const maxOwner=Math.max(1,...byOwner.map(o=>o.count));
  const maxCore=Math.max(1,...d.core.map(c=>(ebt[c.id]||[]).length));
  const sections=[
    {key:"calendar", html:`<div class="cal-row cal-row-full">${calendarHTML()}</div>`},
    {key:"worklist", html:`<div class="worklist-row">${sideHTML()}</div>`},
    {key:"weekboard", html: weeklyBoardHTML()},
    {key:"owners", html: hourMemoHTML()},
  ];
  let saved=loadGlobal("bigdata:dashOrder", null);
  if(Array.isArray(saved) && !saved.includes("weekboard")){
    const ci=saved.indexOf("calendar");
    if(ci>=0) saved.splice(ci+1,0,"weekboard"); else saved.unshift("weekboard");
    saveGlobal("bigdata:dashOrder", saved);
  }
  // 제거된 섹션(memos·notes) 정리 + worklist(할일·TO-DO) 삽입 마이그레이션
  if(Array.isArray(saved)){
    let changed=false;
    if(saved.includes("memos")||saved.includes("notes")){ saved=saved.filter(k=>k!=="memos"&&k!=="notes"); changed=true; }
    if(!saved.includes("worklist")){ const ci=saved.indexOf("calendar"); if(ci>=0) saved.splice(ci+1,0,"worklist"); else saved.unshift("worklist"); changed=true; }
    if(changed) saveGlobal("bigdata:dashOrder", saved);
  }
  const ordered = Array.isArray(saved)
    ? [...saved.map(k=>sections.find(s=>s.key===k)).filter(Boolean), ...sections.filter(s=>!saved.includes(s.key))]
    : sections;
  return `<div class="view">
    ${dashHeadHTML(y,m)}
    
    ${state.noticeOpenId? noticeModalHTML() : ""}
    <div id="dash-blocks">
      ${ordered.map(s=>`<div class="dash-block" data-dash="${s.key}"><span class="dash-grip" data-dashgrip="${s.key}" title="드래그하여 이동">⠿</span>${s.html}</div>`).join("")}
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px">
      
      <button class="cta dark" id="goReport">📝 메모장(월간)</button>
    </div>
  </div>`;
}
function fallbackCopy(txt){ try{ const ta=document.createElement("textarea"); ta.value=txt; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.focus(); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); }catch(_){} }
function statGridHTML(cards){
  const ord=loadGlobal("bigdata:statOrder",null);
  const arr=Array.isArray(ord)?[...ord.map(k=>cards.find(c=>c.key===k)).filter(Boolean),...cards.filter(c=>!ord.includes(c.key))]:cards;
  return `<div class="stat-grid" id="stat-grid">${arr.map(c=>`<div class="stat-wrap" data-statcard="${c.key}" draggable="true"><span class="stat-grip" title="드래그하여 이동">⠿</span>${c.html}</div>`).join("")}</div>`;
}
function bindStatCards(){
  let sDrag=null;
  document.querySelectorAll("[data-statcard]").forEach(card=>{
    card.addEventListener("dragstart",e=>{ e.stopPropagation(); sDrag=card.dataset.statcard; card.classList.add("stat-dragging"); try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",sDrag);}catch(_){}});
    card.addEventListener("dragend",e=>{ e.stopPropagation(); card.classList.remove("stat-dragging"); document.querySelectorAll("[data-statcard]").forEach(c=>c.classList.remove("stat-drop")); });
    card.addEventListener("dragover",e=>{ if(!sDrag)return; e.preventDefault(); e.stopPropagation(); if(sDrag!==card.dataset.statcard) card.classList.add("stat-drop"); });
    card.addEventListener("dragleave",e=>{ e.stopPropagation(); card.classList.remove("stat-drop"); });
    card.addEventListener("drop",e=>{ if(!sDrag)return; e.preventDefault(); e.stopPropagation(); card.classList.remove("stat-drop"); const target=card.dataset.statcard; if(sDrag===target){sDrag=null;return;}
      const keys=[...document.querySelectorAll("[data-statcard]")].map(c=>c.dataset.statcard);
      keys.splice(keys.indexOf(sDrag),1); keys.splice(keys.indexOf(target),0,sDrag); saveGlobal("bigdata:statOrder",keys); sDrag=null; rerender();
    });
  });
}
function guidePanelHTML(){
  const dismissed=loadGlobal("bigdata:guideDismissed", false);
  const open = state.guideOpen!=null ? state.guideOpen : !dismissed;
  const steps=[
    {ic:"📅",t:"대시보드 달력",d:"날짜의 <b>＋</b>를 눌러 일정·일일동향을 등록하고, 파일을 날짜 칸에 <b>끌어다 놓으면</b> 그 날짜에 첨부됩니다."},
    {ic:"⚡",t:"급한 메모",d:"달력 아래에서 색상·파일과 함께 급히 적고 <b>「메모장에 저장」</b> → 메모장 탭에 쌓입니다."},
    {ic:"📢",t:"주요 공지",d:"「＋ 신규」로 최대 6건 등록. 마감일을 넣으면 <b>D-1</b>처럼 잔여일이 자동 표시됩니다."},
    {ic:"📄",t:"노트(서식)",d:"추진계획·개최계획 등 <b>주제를 고르면</b> 개조식 골격이 자동 생성. ★즐겨찾기·🎨꾸미기·⧉복제로 관리합니다."},
    {ic:"💰",t:"예산관리",d:"연도별로 예산서를 불러오고, <b>예산 자료함</b>에 집행계획·정산 파일을 끌어다 저장합니다."},
    {ic:"🗺️",t:"업무타임라인",d:"줄(레인)에 업무를 ★로 배치하고, 파일을 끌어 놓으면 <b>▲ 마커</b>로 저장됩니다."},
  ];
  if(!open){
    return `<div class="guide-reopen"><button id="guideOpenBtn">❓ 사용 가이드 보기</button><button class="quick-app" id="qaHwp" title="빈 문서를 내려받아 클릭하면 한글·워드가 열립니다">📄 워드문서</button><button class="quick-app" id="qaTxt" title="빈 문서를 내려받아 클릭하면 메모장이 열립니다">🗒️ 메모장</button>${(function(){ const st=tripMonthStat(state.month); return `<button class="quick-app trip-chip" id="qaTrip" title="이 달 출장 ${st.count}회 · 여비 합계 — 클릭하면 내역 표시">출장비: ${st.sum.toLocaleString()}원</button>`; })()}</div>`;
  }
  return `<div class="guide-panel">
    <div class="guide-head">
      <b>👋 처음 오셨나요? — 이렇게 사용하세요</b><button class="quick-app" id="qaHwp" title="빈 문서를 내려받아 클릭하면 한글·워드가 열립니다">📄 워드문서</button><button class="quick-app" id="qaTxt" title="빈 문서를 내려받아 클릭하면 메모장이 열립니다">🗒️ 메모장</button>${(function(){ const st=tripMonthStat(state.month); return `<button class="quick-app trip-chip" id="qaTrip" title="이 달 출장 ${st.count}회 · 여비 합계 — 클릭하면 내역 표시">출장비: ${st.sum.toLocaleString()}원</button>`; })()}
      <div style="margin-left:auto;display:flex;gap:6px">
        <button class="guide-btn" id="guideCollapse" title="접기">▲ 접기</button>
        <button class="guide-btn" id="guideDismiss" title="다시 보지 않기">✓ 안 볼래요</button>
      </div>
    </div>
    <div class="guide-grid">
      ${steps.map((s,i)=>`<div class="guide-card"><span class="guide-no">${i+1}</span><div class="guide-ic">${s.ic}</div><div><div class="guide-t">${s.t}</div><div class="guide-d">${s.d}</div></div></div>`).join("")}
    </div>
    <div class="guide-foot">모든 데이터는 <b>이 브라우저(오프라인)</b>에 <b>부서별로 분리 저장</b>됩니다. 상단 🏢에서 부서를 전환할 수 있어요. · 2026년 기준</div>
  </div>`;
}
function dashHeadHTML(y,m){
  const dashTitle=loadGlobal("bigdata:dashTitle","")||`${y}년 ${Number(m)}월 추진현황 대시보드`;
  return `<div class="dash-head-fixed">
    <div class="today-widget" id="todayWidget" style="flex:0 0 235px;align-self:stretch;display:flex;flex-direction:column;justify-content:center">
      <div class="today-date" id="twDate"></div>
      <div class="today-time" id="twTime"></div>
      <div class="today-weather" id="twWeather"><span class="tw-loading">날씨 불러오는 중…</span></div>
    </div>
    <div class="notice-side">
      <div class="notice-side-head">
        <span style="font-weight:800;color:var(--orange);font-size:12px;white-space:nowrap">📢 주요 공지</span>
        <button class="ghost-btn" id="noticeAdd" style="font-size:11px;padding:3px 9px;color:var(--green)">＋ 신규</button>
        <button class="ghost-btn" id="noticeCopy" style="font-size:11px;padding:3px 9px" title="카톡 등에 붙여넣기용 복사">📋 복사</button>
      </div>
      ${noticeListHTML(loadNoticeBoard())}
    </div>
  </div>`;
}
function bindDashHead(){
  let hDrag=null;
  document.querySelectorAll("[data-dhbgrip]").forEach(g=>{
    g.addEventListener("dragstart",e=>{ hDrag=g.dataset.dhbgrip; const blk=g.closest(".dhb"); if(blk) blk.classList.add("dhb-dragging"); try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",hDrag);}catch(_){}});
    g.addEventListener("dragend",()=>{ document.querySelectorAll(".dhb").forEach(x=>x.classList.remove("dhb-dragging","dhb-drop")); });
  });
  document.querySelectorAll("[data-dhb]").forEach(blk=>{
    blk.addEventListener("dragover",e=>{ if(!hDrag) return; e.preventDefault(); if(hDrag!==blk.dataset.dhb) blk.classList.add("dhb-drop"); });
    blk.addEventListener("dragleave",()=>blk.classList.remove("dhb-drop"));
    blk.addEventListener("drop",e=>{ if(!hDrag){ return; } e.preventDefault(); blk.classList.remove("dhb-drop"); const target=blk.dataset.dhb; if(hDrag===target){hDrag=null;return;}
      let order=loadGlobal("bigdata:dashHeadOrder",null); if(!Array.isArray(order)) order=["title","notice"];
      order=order.filter(k=>["title","notice"].includes(k)); ["title","notice"].forEach(k=>{if(!order.includes(k))order.push(k);});
      const from=order.indexOf(hDrag), to=order.indexOf(target); if(from<0||to<0){hDrag=null;return;}
      order.splice(from,1); order.splice(to,0,hDrag); saveGlobal("bigdata:dashHeadOrder",order); hDrag=null; rerender();
    });
  });
  document.querySelectorAll("[data-dhbresize]").forEach(h=>{
    h.addEventListener("mousedown",e=>{ e.preventDefault(); e.stopPropagation(); const k=h.dataset.dhbresize; const blk=h.closest(".dhb"); if(!blk) return;
      const startX=e.clientX; const startW=blk.getBoundingClientRect().width||blk.offsetWidth||220; let curW=startW;
      const move=(ev)=>{ curW=Math.max(130, Math.min(900, startW+(ev.clientX-startX))); blk.style.flex="0 0 "+curW+"px"; blk.style.width=curW+"px"; };
      const up=()=>{ document.removeEventListener("mousemove",move); document.removeEventListener("mouseup",up); const W=loadGlobal("bigdata:dashHeadW",{})||{}; W[k]=Math.round(curW); saveGlobal("bigdata:dashHeadW",W); };
      document.addEventListener("mousemove",move); document.addEventListener("mouseup",up);
    });
  });
}
function loadNoticeBoard(){
  let b=loadGlobal("bigdata:noticeBoard",null);
  if(!Array.isArray(b)){ const o=loadGlobal("bigdata:dashNotice",""); b=o?[{id:uid(),text:o,owner:"",pri:1}]:[]; }
  return b;
}
function saveNoticeBoard(b){ saveGlobal("bigdata:noticeBoard", b); }
function noticeDday(due){
  if(!due) return null;
  const t=new Date(due+"T00:00:00"); if(isNaN(t)) return null;
  const now=new Date(); now.setHours(0,0,0,0);
  const diff=Math.round((t-now)/86400000);
  let label, cls;
  if(diff>0){ label="D-"+diff; cls=diff<=3?"dday-soon":"dday-normal"; }
  else if(diff===0){ label="D-DAY"; cls="dday-today"; }
  else { label="D+"+(-diff); cls="dday-over"; }
  return {label, cls, diff};
}
function noticeListHTML(board){
  const pc={1:"#c0392b",2:"#e67e22",3:"#e0a72b",4:"#2f80c8",5:"#2d8659",6:"#8a93a0"};
  if(!board.length) return `<div class="notice-side-list" id="notice-board"><div class="notice-side-empty">「＋ 신규」로 공지를 추가하세요.</div></div>`;
  return `<div class="notice-side-list" id="notice-board">
    ${board.map((it,idx)=>{ const dd=noticeDday(it.due); const rank=idx+1; return `
      <div class="notice-mini" data-nid="${esc(it.id)}" draggable="true">
        <span class="notice-grip" title="드래그하여 순서 이동">⠿</span>
        <span class="notice-pri" style="background:${pc[rank]||pc[6]}" title="${rank}순위 (순서 자동)">${rank}</span>
        <button class="notice-mini-text" data-nopen="${esc(it.id)}" title="클릭하여 세부 내용 보기">${esc(it.text||"(내용 없음)")}${dd?`<span class="notice-dday ${dd.cls}">${dd.label}</span>`:""}${it.owner?`<span class="notice-mini-owner">· ${esc(it.owner)}</span>`:""}</button>
        <button class="notice-del" data-ndel="${esc(it.id)}" title="삭제">×</button>
      </div>`;}).join("")}
  </div>`;
}
function noticeModalHTML(){
  const b=loadNoticeBoard(); const it=b.find(x=>x.id===state.noticeOpenId); if(!it) return "";
  const pc={1:"#c0392b",2:"#e67e22",3:"#e0a72b",4:"#2f80c8",5:"#2d8659",6:"#8a93a0"};
  return `<div class="modal-overlay" id="noticeOverlay">
    <div class="modal-box" style="max-width:520px">
      <div class="modal-head"><h3>📢 공지 상세</h3><button class="modal-x" id="noticeMClose">×</button></div>
      <div style="display:grid;gap:10px">
        <div class="field"><label class="field-label">순위 <span class="hint-sm">— 목록 순서대로 자동 부여(위에서부터 1순위). 순서는 목록에서 드래그로 변경</span></label>
          <div style="font-size:12.5px;color:#5b6472;background:#f4f7fb;border:1px solid var(--line);border-radius:8px;padding:8px 11px">현재 <b style="color:#c0392b">${(function(){const b=loadNoticeBoard();const i=b.findIndex(x=>x.id===state.noticeOpenId);return i<0?1:i+1;})()}순위</b> · 순위는 자동으로 매겨집니다.</div>
        </div>
        <div class="field"><label class="field-label">담당자</label><input class="inp" id="nmOwner" value="${esc(it.owner||"")}" placeholder="담당자 이름"></div>
        <div class="field"><label class="field-label">마감일 (D-day) <span class="hint-sm">— 설정 시 공지에 D-1 등 자동 표시</span></label>
          <div style="display:flex;gap:6px;align-items:center">
            <input class="inp" type="date" id="nmDue" value="${esc(it.due||"")}" style="flex:1">
            ${it.due?`<button class="ghost-btn" id="nmDueClear" style="padding:7px 12px;color:#8a5a00">해제</button>`:""}
            ${(function(){const dd=noticeDday(it.due); return dd?`<span class="notice-dday ${dd.cls}" style="font-size:12px">${dd.label}</span>`:"";})()}
          </div>
        </div>
        <div class="field"><label class="field-label">공지 내용 (세부)</label><textarea class="inp" id="nmText" placeholder="세부 내용을 입력하세요" style="resize:vertical;min-height:140px;line-height:1.6">${esc(it.text||"")}</textarea></div>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;align-items:center">
        <button class="ghost-btn" id="nmDel" style="color:#c0392b;border-color:#f0c4c4;padding:7px 14px">삭제</button>
        <button class="cta" id="nmClose2" style="margin-left:auto">완료</button>
      </div>
    </div>
  </div>`;
}
function noticeCopyText(){
  const b=loadNoticeBoard();
  return "📢 주요 공지\n"+b.map((it,i)=>{ const dd=noticeDday(it.due); return `${i+1}. [${i+1}순위] ${it.text||""}${dd?` [${dd.label}]`:""}${it.owner?` (담당: ${it.owner})`:""}`;}).join("\n");
}
function notesBoardHTML(){
  const notes = loadGlobal("bigdata:noteBoard", []);
  const open = state.noteOpenId;
  return `<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
      <h3 class="card-h" style="margin:0">📌 기억해야 될 사항 <span class="hint-sm" style="font-weight:400">(${notes.length}건)</span></h3>
      <button class="ghost-btn" id="nbAdd" style="font-size:12px;padding:5px 12px;color:var(--green)">＋ 새 메모</button>
    </div>
    ${notes.length===0?'<p class="empty" style="padding:14px">아직 메모가 없습니다. 「＋ 새 메모」로 기억할 내용을 추가하세요.</p>':`
    <div class="nb-grid">
      ${notes.map(n=>{
        const isOpen = open===n.id;
        const title = n.title || (n.text||"").split("\n")[0].slice(0,40) || "(빈 메모)";
        return `<div class="nb-block ${isOpen?'open':''}" data-nb="${n.id}">
          ${isOpen?`
            <div class="nb-edit">
              <input type="text" class="inp nb-title-input" data-nbtitle="${n.id}" value="${esc(n.title||"")}" placeholder="제목">
              <textarea class="nb-textarea" data-nbtext="${n.id}" rows="12" placeholder="기억할 내용을 자유롭게 입력하세요...&#10;여러 줄, 긴 내용도 가능합니다.">${esc(n.text||"")}</textarea>
              <div class="nb-edit-actions">
                <span class="nb-date">${n.updated?"수정: "+n.updated:""}</span>
                <button class="ghost-btn nb-del" data-nbdel="${n.id}" style="color:#c0392b;padding:4px 10px;font-size:11.5px">삭제</button>
                <button class="ghost-btn nb-word" data-nbword="${n.id}" style="color:#1c5d99;padding:4px 10px;font-size:11.5px">⬇ 워드</button>
                <button class="save-btn nb-save" data-nbsave="${n.id}" style="padding:4px 12px;font-size:11.5px">💾 저장</button>
                <button class="cta nb-close" data-nbclose="${n.id}" style="padding:4px 12px;font-size:11.5px">접기</button>
              </div>
            </div>`:`
            <div class="nb-mini" data-nbopen="${n.id}" draggable="true" data-nbdrag="${n.id}" title="클릭하면 펼쳐서 보기·수정 · 드래그해서 순서 변경">
              <span class="drag-handle nb-handle">⠿</span>
              <span class="nb-mini-text">${esc(title)}</span>
            </div>`}
        </div>`;
      }).join("")}
    </div>`}
  </div>`;
}
function bindNotesBoard(){
  const add=$("nbAdd"); if(add) add.onclick=()=>{
    const notes=loadGlobal("bigdata:noteBoard",[]);
    if(notes.length>=100){ alert("메모는 최대 100개까지 저장됩니다. 오래된 메모를 정리해주세요."); return; }
    const id=uid();
    notes.unshift({id, text:"", updated:nbNow()});
    saveGlobal("bigdata:noteBoard",notes);
    state.noteOpenId=id; rerender();
  };
  document.querySelectorAll("[data-nbopen]").forEach(el=>el.onclick=()=>{ state.noteOpenId=el.dataset.nbopen; rerender(); });
  document.querySelectorAll("[data-nbclose]").forEach(b=>b.onclick=()=>{ state.noteOpenId=null; rerender(); });
  document.querySelectorAll("[data-nbtext]").forEach(ta=>{
    const save=()=>{
      const id=ta.dataset.nbtext;
      const notes=loadGlobal("bigdata:noteBoard",[]).map(n=>n.id===id?{...n,text:ta.value,updated:nbNow()}:n);
      saveGlobal("bigdata:noteBoard",notes);
    };
    ta.oninput=save; ta.onblur=save;
  });
  // 제목 입력 저장
  document.querySelectorAll("[data-nbtitle]").forEach(ti=>{
    const save=()=>{
      const id=ti.dataset.nbtitle;
      const notes=loadGlobal("bigdata:noteBoard",[]).map(n=>n.id===id?{...n,title:ti.value,updated:nbNow()}:n);
      saveGlobal("bigdata:noteBoard",notes);
    };
    ti.oninput=save; ti.onblur=save;
  });
  // 명시적 저장 버튼 (저장 확인 표시)
  document.querySelectorAll("[data-nbsave]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.nbsave;
    const ta=document.querySelector(`[data-nbtext="${id}"]`);
    const ti=document.querySelector(`[data-nbtitle="${id}"]`);
    const notes=loadGlobal("bigdata:noteBoard",[]).map(n=>n.id===id?{...n,text:ta?ta.value:n.text,title:ti?ti.value:n.title,updated:nbNow()}:n);
    saveGlobal("bigdata:noteBoard",notes);
    const orig=b.textContent; b.textContent="✓ 저장됨"; b.disabled=true;
    setTimeout(()=>{ b.textContent=orig; b.disabled=false; },1200);
  });
  // 워드(.doc) 출력
  document.querySelectorAll("[data-nbword]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.nbword;
    const n=loadGlobal("bigdata:noteBoard",[]).find(x=>x.id===id);
    if(!n) return;
    const title = n.title || (n.text||"").split("\n")[0].slice(0,40) || "메모";
    const bodyLines=(n.text||"").split("\n").map(l=>`<p style="margin:0 0 6pt 0;line-height:1.7;font-size:11pt">${esc(l)||"&nbsp;"}</p>`).join("");
    const html=`<h1 style="text-align:center;margin:0 0 18pt;font-size:17pt">${esc(title)}</h1>
      ${bodyLines}
      <p style="margin-top:30pt;text-align:right;color:#666;font-size:10pt">화성시 빅데이터팀 · ${n.updated||nbNow()} 기준</p>`;
    const safe=title.replace(/[\\/:*?"<>|]/g,"_").slice(0,30);
    downloadDOC(html, `메모_${safe}.doc`);
  });
  document.querySelectorAll("[data-nbdel]").forEach(b=>b.onclick=()=>{
    if(!confirm("이 메모를 삭제할까요?")) return;
    const id=b.dataset.nbdel;
    const notes=loadGlobal("bigdata:noteBoard",[]).filter(n=>n.id!==id);
    saveGlobal("bigdata:noteBoard",notes);
    if(state.noteOpenId===id) state.noteOpenId=null;
    rerender();
  });
  // 드래그로 순서 변경
  let nbDragFrom=null, nbDragged=false;
  document.querySelectorAll("[data-nbdrag]").forEach(el=>{
    el.addEventListener("dragstart",e=>{ nbDragFrom=el.dataset.nbdrag; nbDragged=true; el.classList.add("dragging"); e.dataTransfer.effectAllowed="move"; });
    el.addEventListener("dragend",()=>{ el.classList.remove("dragging"); document.querySelectorAll(".nb-mini.drop-to").forEach(x=>x.classList.remove("drop-to")); setTimeout(()=>{nbDragged=false;},50); });
    el.addEventListener("dragover",e=>{ e.preventDefault(); el.classList.add("drop-to"); });
    el.addEventListener("dragleave",()=>el.classList.remove("drop-to"));
    el.addEventListener("drop",e=>{
      e.preventDefault(); el.classList.remove("drop-to");
      const to=el.dataset.nbdrag;
      if(!nbDragFrom||nbDragFrom===to) return;
      const notes=loadGlobal("bigdata:noteBoard",[]);
      const fi=notes.findIndex(n=>n.id===nbDragFrom), ti=notes.findIndex(n=>n.id===to);
      if(fi<0||ti<0) return;
      const moved=notes.splice(fi,1)[0];
      notes.splice(ti,0,moved);
      saveGlobal("bigdata:noteBoard",notes);
      nbDragFrom=null; rerender();
    });
  });
  // 드래그 직후 클릭(펼치기)이 발동하지 않도록 보정
  document.querySelectorAll("[data-nbopen]").forEach(el=>{
    el.addEventListener("click",e=>{ if(nbDragged){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  });
}
function nbNow(){ const d=new Date(); return `${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function statCard(lbl,val,accent,sub){
  return `<div class="stat-card" style="border-top:3px solid ${accent}">
    <span class="lbl">${lbl}</span><span class="val" style="color:${accent}">${val}</span><span class="sub">${sub}</span></div>`;
}
function isoWeek(dateStr){ // 'YYYY-Www'
  const dt=new Date(dateStr+"T00:00:00"); const day=(dt.getDay()+6)%7;
  dt.setDate(dt.getDate()-day+3); const firstThu=new Date(dt.getFullYear(),0,4);
  const week=1+Math.round(((dt-firstThu)/86400000-3+((firstThu.getDay()+6)%7))/7);
  return `${dt.getFullYear()}-W${String(week).padStart(2,"0")}`;
}
function weekKeyOf(dateStr){
  const dt=new Date(dateStr+"T00:00:00");
  dt.setDate(dt.getDate()-dt.getDay()); // 그 주 일요일로 이동
  const sun=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
  // 라벨은 그 주 수요일(주중) 기준 ISO 주차로 표기
  const wed=new Date(dt); wed.setDate(wed.getDate()+3);
  const wedStr=`${wed.getFullYear()}-${String(wed.getMonth()+1).padStart(2,"0")}-${String(wed.getDate()).padStart(2,"0")}`;
  return {key:sun, label:isoWeek(wedStr)};
}
function loadGlobal(key, defVal){ const k=wsKey(key); if(WorkSecurity.isCredential(k)) return WorkSecurity.read(k,defVal); try{ const v=localStorage.getItem(k); return v?JSON.parse(v):defVal; }catch{ return defVal; } }
function saveGlobal(key, val){ const k=wsKey(key); if(WorkSecurity.isCredential(k)){WorkSecurity.write(k,val);return;} storageWrite(k, JSON.stringify(val)); }
function initTodayWidget(){
  const days=["일","월","화","수","목","금","토"];
  const tick=()=>{
    const now=new Date();
    const dEl=$("twDate"), tEl=$("twTime");
    if(!dEl||!tEl){ if(_twTimer){clearInterval(_twTimer);_twTimer=null;} return; }
    dEl.textContent=`${now.getFullYear()}. ${now.getMonth()+1}. ${now.getDate()}. (${days[now.getDay()]})`;
    const hh=now.getHours(), mm=String(now.getMinutes()).padStart(2,"0"), ss=String(now.getSeconds()).padStart(2,"0");
    const ap=hh<12?"오전":"오후"; const h12=hh%12||12;
    tEl.textContent=`${ap} ${h12}:${mm}:${ss}`;
  };
  tick();
  if(_twTimer) clearInterval(_twTimer);
  _twTimer=setInterval(tick,1000);
  // 날씨: 화성시청 좌표 (open-meteo, 무료·키 불필요). 1회만 로딩
  if(!_twWeatherLoaded) loadWeather();
}
function loadWeather(){
  const wEl=$("twWeather"); if(!wEl) return;
  const LAT=37.1996, LON=126.8314; // 화성시청
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,relative_humidity_2m&timezone=Asia%2FSeoul`;
  fetch(url).then(r=>r.json()).then(d=>{
    _twWeatherLoaded=true;
    const c=d.current; if(!c){ wEl.innerHTML='<span class="tw-loading">날씨 정보 없음</span>'; return; }
    const wc=weatherCodeKR(c.weather_code);
    const el=$("twWeather"); if(!el) return;
    el.innerHTML=`<span class="tw-ico">${wc.icon}</span><span class="tw-temp">${Math.round(c.temperature_2m)}°C</span><span class="tw-desc">${wc.desc}</span><span class="tw-hum">습도 ${c.relative_humidity_2m}%</span>`;
  }).catch(()=>{
    const el=$("twWeather"); if(el) el.innerHTML='<span class="tw-loading">날씨 불러오기 실패</span>';
  });
}
function weatherCodeKR(code){
  // WMO weather code → 한글·아이콘
  if(code===0) return {icon:"☀️",desc:"맑음"};
  if([1,2].includes(code)) return {icon:"🌤️",desc:"대체로 맑음"};
  if(code===3) return {icon:"☁️",desc:"흐림"};
  if([45,48].includes(code)) return {icon:"🌫️",desc:"안개"};
  if([51,53,55,56,57].includes(code)) return {icon:"🌦️",desc:"이슬비"};
  if([61,63,65,66,67,80,81,82].includes(code)) return {icon:"🌧️",desc:"비"};
  if([71,73,75,77,85,86].includes(code)) return {icon:"🌨️",desc:"눈"};
  if([95,96,99].includes(code)) return {icon:"⛈️",desc:"뇌우"};
  return {icon:"🌡️",desc:"-"};
}
function sideHTML(){
  const today = localDateISO(new Date());
  // 선택된 날짜 (기본 오늘)
  const selDate = state.todoDate || today;
  const allSched = loadGlobal("bigdata:todoSched", {});
  // 구버전(날짜 없는 평면 구조) 호환: {9:"..",10:".."} 형태면 오늘 날짜로 이관
  let daySched = allSched[selDate];
  if(!daySched && (allSched["9"]||allSched["10"]||allSched["13"])){
    // 평면 구조를 오늘 것으로 간주
    daySched = (selDate===today) ? allSched : {};
  }
  daySched = daySched || {};
  const dt=new Date(selDate+"T00:00:00");
  const selLabel=`${dt.getMonth()+1}.${dt.getDate()}.(${["일","월","화","수","목","금","토"][dt.getDay()]})`;
  const isToday = selDate===today;
  return `<div class="side-card">
    <!-- 오늘 정보 (날짜·시간·날씨) -->
    <!-- ☑ TO-DO 리스트 -->
    <div class="side-section">
      <div class="side-h" style="display:flex;align-items:center;gap:6px">⚡ 단기 리스트${(function(){const n=loadMyTodos().filter(t=>!t.done).length;return n?`<span style="background:#c0392b;color:#fff;border-radius:9px;padding:1px 8px;font-size:10.5px;font-weight:800">${n}</span>`:"";})()}<span class="hint-sm" style="font-weight:400;color:#aeb6c1;font-size:10px">⠿ 끌어서 순서 변경</span><button type="button" class="ghost-btn" id="dbTodoClear" style="margin-left:auto;padding:2px 9px;font-size:10.5px;color:#8a5a00" title="완료된 항목 지우기">완료 정리</button></div>
      <div id="dbTodoBox" style="background:#fff;border:1px solid var(--line2);border-radius:10px;padding:6px 8px;min-height:300px;max-height:340px;overflow:auto"></div>
      <div style="display:flex;gap:6px;margin-top:6px"><input class="inp" id="dbTodoNew" placeholder="단기 업무 추가 후 Enter" style="flex:1;font-size:12px;padding:6px 8px"><button type="button" class="ghost-btn" id="dbTodoAdd" style="padding:5px 12px">＋</button></div>
    </div>
    <!-- 📅 장기 리스트 (마감일·D-day) -->
    <div class="side-section">
      <div class="side-h" style="display:flex;align-items:center;gap:6px">📅 장기 리스트${(function(){const n=loadLongTodos().filter(t=>!t.done).length;return n?`<span style="background:#1c5d99;color:#fff;border-radius:9px;padding:1px 8px;font-size:10.5px;font-weight:800">${n}</span>`:"";})()}<span class="hint-sm" style="font-weight:400;color:#aeb6c1;font-size:10px">마감일 D-day 자동 표시</span><button type="button" class="ghost-btn" id="ltClear" style="margin-left:auto;padding:2px 9px;font-size:10.5px;color:#8a5a00" title="완료된 항목 지우기">완료 정리</button></div>
      <div id="dbLongBox" style="background:#fff;border:1px solid var(--line2);border-radius:10px;padding:6px 8px;min-height:300px;max-height:340px;overflow:auto"></div>
      <div style="display:flex;flex-direction:column;gap:5px;margin-top:6px">
        <textarea id="ltNew" rows="2" placeholder="장기 과제 입력 (Enter 저장 · Shift+Enter 줄바꿈)" style="width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;padding:7px 9px;font-size:12px;line-height:1.6;font-family:inherit;resize:vertical;outline:none"></textarea>
        <div style="display:flex;gap:5px">
          <input type="date" class="inp" id="ltDue" title="마감일(선택)" style="flex:1;font-size:11.5px;padding:6px 8px;min-width:0">
          <button type="button" class="ghost-btn" id="ltAdd" style="padding:5px 16px;font-weight:700;color:#1c5d99;flex:0 0 auto">＋ 추가</button>
        </div>
      </div>
    </div>
    <!-- 급한 메모 (작성창 1개 · 저장 시 아래 메모장 맨 아래로 누적) -->
    <div class="side-section side-quickmemo">
      <div class="side-h">⚡ 급한 메모 </div>
      <div class="qm-colors" id="qmColors">
        ${["#ffd76b","#ffb3b3","#b8e6c1","#bcd6f5","#e3c6f5","#ffffff"].map((c,i)=>`<button class="qm-color ${i===0?'on':''}" data-qmcolor="${c}" style="background:${c}" title="색상"></button>`).join("")}
      </div>
      <input class="qm-title" id="qmTitle" placeholder="제목(선택)">
      <textarea class="qm-body" id="qmBody" rows="10" placeholder="급하게 남길 메모를 적으세요&#10;"></textarea>
      <div id="qmFileList" class="qm-files"></div>
      <input type="file" id="qmFile" multiple style="display:none">
      <div class="qm-actions">
        <button class="ghost-btn" id="qmFileBtn" style="font-size:11px;padding:5px 10px;color:#1c5d99">📎 파일</button>
        <span style="flex:1"></span>
        <button class="save-btn" id="qmSave" style="font-size:11.5px;padding:6px 14px">메모장에 저장 ↓</button>
        <button class="save-btn" id="qmSaveWork" style="font-size:11.5px;padding:6px 14px;background:#2d5a3d" title="메모장에 저장되고 나의업무 메모함에도 담깁니다">🗂 나의업무 저장</button>
      </div>
    </div>
  </div>`;
}
function miniCalHTML(selDate, allSched){
  const today=localDateISO(new Date());
  const base = state.todoCalMonth || selDate.slice(0,7); // YYYY-MM
  const [y,m]=base.split("-").map(Number);
  const first=new Date(y,m-1,1); const startDow=first.getDay();
  const daysInMonth=new Date(y,m,0).getDate();
  const pad=n=>String(n).padStart(2,"0");
  // 할 일이 하나라도 있는 날짜 집합
  const hasTodo=(ds)=>{ const s=allSched[ds]; return s && Object.values(s).some(v=>String(v).trim()); };
  let cells="";
  for(let i=0;i<startDow;i++) cells+=`<span class="mc-cell mc-empty"></span>`;
  for(let day=1;day<=daysInMonth;day++){
    const ds=`${y}-${pad(m)}-${pad(day)}`;
    const dow=(startDow+day-1)%7;
    cells+=`<button class="mc-cell ${ds===selDate?'sel':''} ${ds===today?'today':''} ${dow===0?'sun':''} ${dow===6?'sat':''}" data-mc-day="${ds}">${day}${hasTodo(ds)?'<span class="mc-dot"></span>':''}</button>`;
  }
  return `<div class="mini-cal">
    <div class="mc-head">
      <button class="mc-nav" data-mc-nav="prev">◀</button>
      <span class="mc-title">${y}.${m}</span>
      <button class="mc-nav" data-mc-nav="next">▶</button>
    </div>
    <div class="mc-grid mc-dow">
      ${["일","월","화","수","목","금","토"].map((d,i)=>`<span class="mc-dowlabel ${i===0?'sun':''} ${i===6?'sat':''}">${d}</span>`).join("")}
    </div>
    <div class="mc-grid">${cells}</div>
  </div>`;
}
function bindSide(){
  // 오늘 정보 위젯
  initTodayWidget();
  // ── 급한 메모 (퀵 메모) → 메모장(bigdata:notepad) 맨 아래로 누적 ──
  if(!state.qmColor) state.qmColor="#ffd76b";
  if(!state.qmFiles) state.qmFiles=[];
  const qmSync=()=>{ const list=$("qmFileList"); if(!list) return;
    list.innerHTML=(state.qmFiles||[]).map((f,i)=>`<span class="qm-file">${fileIcon(f.name)} ${esc(f.name.length>16?f.name.slice(0,14)+"…":f.name)}<b data-qmfdel="${i}" title="제거">×</b></span>`).join("");
    list.querySelectorAll("[data-qmfdel]").forEach(x=>x.onclick=()=>{ state.qmFiles.splice(+x.dataset.qmfdel,1); qmSync(); });
  };
  document.querySelectorAll("[data-qmcolor]").forEach(b=>b.onclick=()=>{ state.qmColor=b.dataset.qmcolor; document.querySelectorAll("[data-qmcolor]").forEach(x=>x.classList.toggle("on",x===b)); });
  const qmFileBtn=$("qmFileBtn"), qmFileIn=$("qmFile");
  if(qmFileBtn&&qmFileIn){ qmFileBtn.onclick=()=>qmFileIn.click(); qmFileIn.onchange=async(e)=>{ const arr=[...e.target.files]; qmFileIn.value="";
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 제외합니다.`); continue; } try{ const dataUrl=await fileToBase64(file); const fid="mf_"+uid(); await FileDB.put({id:fid, ws:wsCurrent(), folder:"[메모첨부]", name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); state.qmFiles.push({id:fid, name:file.name}); }catch(err){ alert("파일 저장 실패: "+(err.message||err)); } }
    qmSync();
  }; }
  qmSync();
  const qmSave=$("qmSave"), qmSaveWork=$("qmSaveWork");
  const _qmDo=(toWork)=>{
    const title=($("qmTitle")||{}).value||""; const body=($("qmBody")||{}).value||"";
    if(!title.trim() && !body.trim() && !(state.qmFiles||[]).length){ alert("내용을 입력하거나 파일을 첨부하세요."); return; }
    const notes=loadNotes();
    const n=npNew(); n.title=title.trim(); n.body=body.trim(); n.color=state.qmColor||""; n.files=(state.qmFiles||[]).slice(); n.created=Date.now(); n.updated=Date.now();
    if(toWork) n.mywork=true; // 나의업무 메모함에도 담기(원본은 메모장 유지)
    notes.push(n); // 맨 아래로 누적
    saveNotes(notes);
    // 작성창 초기화(재사용)
    state.qmFiles=[]; state.qmColor="#ffd76b";
    if($("qmTitle")) $("qmTitle").value=""; if($("qmBody")) $("qmBody").value=""; qmSync();
    document.querySelectorAll("[data-qmcolor]").forEach((x,i)=>x.classList.toggle("on",i===0));
    const bt=toWork&&qmSaveWork?qmSaveWork:qmSave;
    if(bt){ bt.textContent="✓ 저장됨"; setTimeout(()=>{ if(qmSave) qmSave.textContent="메모장에 저장 ↓"; if(qmSaveWork) qmSaveWork.textContent="🗂 나의업무 저장"; },1200); }
  };
  if(qmSave) qmSave.onclick=()=>_qmDo(false);
  if(qmSaveWork) qmSaveWork.onclick=()=>_qmDo(true);
  const today=localDateISO(new Date());
  const selDate = state.todoDate || today;
  // 할 일 입력 저장 (선택된 날짜 기준, 날짜별 누적)
  document.querySelectorAll("[data-ts-hour]").forEach(inp=>{
    const saveTs=()=>{
      const h=inp.dataset.tsHour;
      const all=loadGlobal("bigdata:todoSched",{});
      // 구버전 평면 구조를 날짜 구조로 1회 이관
      if((all["9"]||all["10"]||all["13"]) && !all[today]){
        const flat={}; [9,10,11,12,13,14,15,16,17,18].forEach(k=>{ if(all[k]!=null){flat[k]=all[k]; delete all[k];} });
        all[today]=flat;
      }
      if(!all[selDate]) all[selDate]={};
      all[selDate][h]=inp.value;
      saveGlobal("bigdata:todoSched",all);
    };
    inp.oninput=saveTs; inp.onblur=saveTs;
  });
  // 미니 달력 날짜 클릭
  document.querySelectorAll("[data-mc-day]").forEach(b=>b.onclick=()=>{ state.todoDate=b.dataset.mcDay; rerender(); });
  // 미니 달력 월 이동
  document.querySelectorAll("[data-mc-nav]").forEach(b=>b.onclick=()=>{
    const cur = state.todoCalMonth || selDate.slice(0,7);
    let [yy,mm]=cur.split("-").map(Number);
    if(b.dataset.mcNav==="prev"){ mm--; if(mm<1){mm=12;yy--;} } else { mm++; if(mm>12){mm=1;yy++;} }
    state.todoCalMonth=`${yy}-${String(mm).padStart(2,"0")}`;
    rerender();
  });
}
function memosHTML(){
  // 대시보드 주요 업무 (월별 4칸, 클릭하면 펼쳐서 블록 단위로 작성·일정 등록)
  const tasks = state.data.bizTasks || [];
  const cells = Array.from({length:4}, (_,i)=>tasks[i]||null);
  const openIdx = state.bizOpen;
  return `<div class="card memo-card">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
      <h3 class="card-h" style="margin:0">📋 주요 업무 </h3>
    </div>
    <div class="biz-grid">
      ${cells.map((t,i)=>{
        const isOpen = openIdx===i;
        const blocks = (t&&t.blocks)||[];
        if(isOpen){
          return `<div class="biz-item open" data-bizcard="${i}">
            <input type="text" class="inp biz-title-input" data-biztitle="${i}" placeholder="업무명" value="${esc((t&&t.title)||"")}">
            <div class="biz-blocks">
              ${blocks.length===0?'<p class="empty-li" style="padding:8px">아래 「＋ 블록 추가」로 세부 항목을 추가하세요.</p>':
                blocks.map(bl=>`<div class="biz-block" data-bk="${bl.id}">
                  <textarea class="txt biz-block-text" data-bktext="${i}|${bl.id}" rows="5" placeholder="세부 추진 내용 (여러 줄 작성 가능)">${esc(bl.text||"")}</textarea>
                  <div class="biz-block-sched">
                    <input type="date" class="inp inp-xs biz-bk-date" data-bkdate="${i}|${bl.id}" value="${esc(bl.date||"")}">
                    <input type="text" class="inp inp-xs biz-bk-time" data-bktime="${i}|${bl.id}" value="${esc(bl.time||"")}" placeholder="14:00">
                    ${bl.registered
                      ? `<span class="biz-bk-reg">✅ 등록됨</span><button class="ghost-btn" data-bkunreg="${i}|${bl.id}" style="font-size:10.5px;padding:2px 7px;color:#c0392b">해제</button>`
                      : `<button class="ghost-btn biz-bk-add" data-bkreg="${i}|${bl.id}" style="font-size:10.5px;padding:2px 9px;color:#2b8a3e" title="이 블록을 달력 일정으로 등록">📅 일정 등록</button>`}
                    <button class="del-btn" data-bkdel="${i}|${bl.id}" title="블록 삭제" style="margin-left:auto">×</button>
                  </div>
                </div>`).join("")}
            </div>
            <button class="ghost-btn biz-addblock" data-bizaddblock="${i}" style="font-size:11.5px;padding:5px 12px;color:var(--green);margin-top:4px">＋ 블록 추가</button>
            <div class="biz-actions">
              <button class="ghost-btn biz-del" data-bizdel="${i}" style="color:#c0392b;padding:4px 10px;font-size:11.5px">업무 삭제</button>
              <button class="ghost-btn biz-word" data-bizword="${i}" style="color:#1c5d99;padding:4px 10px;font-size:11.5px">⬇ 워드</button>
              <button class="save-btn biz-save" data-bizsave="${i}" style="padding:4px 12px;font-size:11.5px">💾 저장</button>
              <button class="cta biz-close" data-bizclose="${i}" style="padding:4px 12px;font-size:11.5px">접기</button>
            </div>
          </div>`;
        }
        if(!t || (!t.title && blocks.length===0)){
          return `<button class="biz-item biz-empty" data-bizopen="${i}"><span>＋</span><small>업무 작성</small></button>`;
        }
        const regCount = blocks.filter(b=>b.registered).length;
        return `<div class="biz-item filled" data-bizopen="${i}" title="클릭하면 펼쳐서 보기·수정">
          <div class="biz-tit">${esc(t.title||"(제목 없음)")}</div>
          <div class="biz-body">${blocks.slice(0,4).map(b=>`• ${esc((b.text||"").split("\n")[0]).slice(0,28)}${b.date?` <span style="color:#2b8a3e">(${b.date.slice(5)})</span>`:""}`).join("<br>")||"(내용 없음)"}</div>
          <span class="biz-more">블록 ${blocks.length}개${regCount?` · 📅${regCount}`:""} · 클릭 ▾</span>
        </div>`;
      }).join("")}
    </div>
  </div>`;
}
function bindMemos(){
  document.querySelectorAll("[data-bizopen]").forEach(el=>el.onclick=()=>{ state.bizOpen=Number(el.dataset.bizopen); rerender(); });
  document.querySelectorAll("[data-bizclose]").forEach(b=>b.onclick=()=>{ saveBizCurrent(); state.bizOpen=null; rerender(); });
  // 업무명 자동 저장
  document.querySelectorAll("[data-biztitle]").forEach(inp=>{
    const h=()=>{ const i=Number(inp.dataset.biztitle); ensureBiz(i).title=inp.value; persist(); };
    inp.oninput=h; inp.onblur=h;
  });
  // 블록 텍스트 자동 저장
  document.querySelectorAll("[data-bktext]").forEach(ta=>{
    const h=()=>{ const [i,bid]=ta.dataset.bktext.split("|"); const bl=findBlock(Number(i),bid); if(bl){ bl.text=ta.value; persist(); } };
    ta.oninput=h; ta.onblur=h;
  });
  // 블록 날짜·시간 저장
  document.querySelectorAll("[data-bkdate]").forEach(inp=>inp.onchange=()=>{ const [i,bid]=inp.dataset.bkdate.split("|"); const bl=findBlock(Number(i),bid); if(bl){ bl.date=inp.value; persist(); } });
  document.querySelectorAll("[data-bktime]").forEach(inp=>{ const h=()=>{ const [i,bid]=inp.dataset.bktime.split("|"); const bl=findBlock(Number(i),bid); if(bl){ bl.time=inp.value; persist(); } }; inp.oninput=h; inp.onblur=h; });
  // 블록 추가
  document.querySelectorAll("[data-bizaddblock]").forEach(b=>b.onclick=()=>{
    saveBizCurrent();
    const i=Number(b.dataset.bizaddblock);
    const t=ensureBiz(i); if(!t.blocks) t.blocks=[];
    t.blocks.push({id:uid(), text:"", date:"", time:"", registered:false});
    persist(); rerender();
  });
  // 블록 삭제
  document.querySelectorAll("[data-bkdel]").forEach(b=>b.onclick=()=>{
    const [i,bid]=b.dataset.bkdel.split("|");
    const t=ensureBiz(Number(i)); t.blocks=(t.blocks||[]).filter(x=>x.id!==bid);
    // 연결된 달력 일정도 제거
    removeBizSchedule(bid);
    persist(); rerender();
  });
  // 일정 등록 (달력 반영)
  document.querySelectorAll("[data-bkreg]").forEach(b=>b.onclick=()=>{
    const [i,bid]=b.dataset.bkreg.split("|");
    const bl=findBlock(Number(i),bid);
    if(!bl){ return; }
    if(!bl.date){ alert("일시(날짜)를 먼저 설정하세요."); return; }
    const t=ensureBiz(Number(i));
    const title=(bl.text||"").split("\n")[0].slice(0,40) || t.title || "주요업무";
    // 달력 schedules에 추가 (bizBlockId로 연결)
    const sched={ id:uid(), date:bl.date, time:bl.time||"", title, owners:[state.me], createdBy:state.me, private:false, note:"[주요업무] "+(t.title||""), bizBlockId:bid };
    if(!state.data.schedules) state.data.schedules=[];
    state.data.schedules.push(sched);
    bl.registered=true; bl.schedId=sched.id;
    persist(); rerender();
  });
  // 일정 등록 해제
  document.querySelectorAll("[data-bkunreg]").forEach(b=>b.onclick=()=>{
    const [i,bid]=b.dataset.bkunreg.split("|");
    const bl=findBlock(Number(i),bid);
    removeBizSchedule(bid);
    if(bl){ bl.registered=false; bl.schedId=null; }
    persist(); rerender();
  });
  // 저장 버튼
  document.querySelectorAll("[data-bizsave]").forEach(b=>b.onclick=()=>{
    saveBizCurrent();
    const orig=b.textContent; b.textContent="✓ 저장됨"; b.disabled=true;
    setTimeout(()=>{ b.textContent=orig; b.disabled=false; },1200);
  });
  // 업무 삭제
  document.querySelectorAll("[data-bizdel]").forEach(b=>b.onclick=()=>{
    if(!confirm("이 업무 전체를 삭제할까요? (등록된 일정도 함께 삭제)")) return;
    const i=Number(b.dataset.bizdel);
    const t=(state.data.bizTasks||[])[i];
    if(t&&t.blocks) t.blocks.forEach(bl=>removeBizSchedule(bl.id));
    const arr=(state.data.bizTasks||[]).slice(); arr[i]=null;
    state.data.bizTasks=arr; state.bizOpen=null; persist(); rerender();
  });
  // 워드 출력
  document.querySelectorAll("[data-bizword]").forEach(b=>b.onclick=()=>{
    saveBizCurrent();
    const i=Number(b.dataset.bizword);
    const t=(state.data.bizTasks||[])[i]; if(!t) return;
    const title=t.title||"주요업무";
    const blocksHtml=(t.blocks||[]).map(bl=>{
      const when=bl.date?` <span style="color:#555">(${bl.date}${bl.time?" "+bl.time:""})</span>`:"";
      const lines=(bl.text||"").split("\n").map(l=>`<p style="margin:0 0 3pt 14pt;line-height:1.6;font-size:11pt">- ${esc(l)||"&nbsp;"}</p>`).join("");
      return `<div style="margin-bottom:8pt"><p style="margin:0 0 3pt 0;font-weight:bold;font-size:11pt">○${when}</p>${lines}</div>`;
    }).join("");
    const html=`<h1 style="text-align:center;margin:0 0 18pt;font-size:17pt">${esc(title)}</h1>
      ${blocksHtml}
      <p style="margin-top:30pt;text-align:right;color:#666;font-size:10pt">${esc(wsLabel(wsCurrent()))} · ${state.month} 주요업무</p>`;
    const safe=title.replace(/[\\/:*?"<>|]/g,"_").slice(0,30);
    downloadDOC(html, `주요업무_${state.month}_${safe}.doc`);
  });
}
function ensureBiz(i){
  const arr=(state.data.bizTasks||[]).slice();
  while(arr.length<4) arr.push(null);
  if(!arr[i]) arr[i]={title:"", blocks:[]};
  if(!arr[i].blocks) arr[i].blocks=[];
  state.data.bizTasks=arr;
  return arr[i];
}
function findBlock(i,bid){ const t=(state.data.bizTasks||[])[i]; return t&&t.blocks?t.blocks.find(b=>b.id===bid):null; }
function removeBizSchedule(bid){
  if(!state.data.schedules) return;
  state.data.schedules=state.data.schedules.filter(s=>s.bizBlockId!==bid);
}
function saveBizCurrent(){
  if(state.bizOpen==null) return;
  const i=state.bizOpen;
  const t=ensureBiz(i);
  const titleEl=document.querySelector(`[data-biztitle="${i}"]`);
  if(titleEl) t.title=titleEl.value;
  (t.blocks||[]).forEach(bl=>{
    const te=document.querySelector(`[data-bktext="${i}|${bl.id}"]`); if(te) bl.text=te.value;
    const de=document.querySelector(`[data-bkdate="${i}|${bl.id}"]`); if(de) bl.date=de.value;
    const me=document.querySelector(`[data-bktime="${i}|${bl.id}"]`); if(me) bl.time=me.value;
  });
  persist();
}
function calendarHTML(){
  const d=state.data; const [y,m]=state.month.split("-").map(Number);
  const first=new Date(y,m-1,1); const startDow=first.getDay();
  const daysInMonth=new Date(y,m,0).getDate();
  // 날짜별 항목 집계 (월경계 연속일정 누수 방지: 다른 달 버킷의 이 달 날짜도 함께 수집)
  const _mp=`${y}-${String(m).padStart(2,"0")}`;
  const mDailies=[], mSched=[], mEntries=[]; const _sd=new Set(),_ss=new Set(),_se=new Set();
  const _pick=(arr,dst,seen)=>{ (arr||[]).forEach(x=>{ if(x&&x.date&&String(x.date).slice(0,7)===_mp&&!seen.has(x.id)){ seen.add(x.id); dst.push(x); } }); };
  _pick(d.dailies,mDailies,_sd); _pick(d.schedules,mSched,_ss); _pick(d.entries,mEntries,_se);
  try{ (store.get("bigdata:months",[])||[]).forEach(mk=>{ if(mk===state.month) return; const md=store.get("bigdata:report:"+mk,null); if(!md) return; _pick(md.dailies,mDailies,_sd); _pick(md.schedules,mSched,_ss); _pick(md.entries,mEntries,_se); }); }catch(e){}
  const dailyByDate={}, schedByDate={};
  mDailies.forEach(x=>{ (dailyByDate[x.date]=dailyByDate[x.date]||[]).push(x); });
  // ☁ 캘린더 칩 필터: 특정 캘린더 선택 시 그 캘린더에서 온(또는 그리로 보낸) 일정만 표시
  const _calSel=gasCalGet();
  const _calMatch=(x)=>!_calSel || !x.gsCal || x.gsCal===_calSel || String(x.note||"").indexOf("["+_calSel+"] ")===0;
  visibleSchedules(mSched).filter(_calMatch).forEach(x=>{ (schedByDate[x.date]=schedByDate[x.date]||[]).push(x); });
  const entryByDate={};
  mEntries.forEach(x=>{ (entryByDate[x.date]=entryByDate[x.date]||[]).push(x); });
  const gcalByDate={};
  (state.gcal.events||[]).forEach(x=>{ (gcalByDate[x.date]=gcalByDate[x.date]||[]).push(x); });

  // 셀 빌드
  let cells=[];
  for(let i=0;i<startDow;i++) cells.push(null);
  for(let day=1;day<=daysInMonth;day++) cells.push(day);
  while(cells.length%7!==0) cells.push(null);

  const today=new Date(); const todayStr=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
  const pad=(n)=>String(n).padStart(2,"0");

  // 주차별 활동 집계 — 일일동향 + 추진현황만(일정은 단순 알림이라 카운트 제외)
  const weekHas={};
  mDailies.forEach(x=>{ const w=weekKeyOf(x.date).key; weekHas[w]=(weekHas[w]||0)+1; });
  mEntries.filter(x=>!x._fromDaily).forEach(x=>{ const w=weekKeyOf(x.date).key; weekHas[w]=(weekHas[w]||0)+1; });

  let rowsHTML="";
  for(let r=0;r<cells.length/7;r++){
    const rowCells=cells.slice(r*7,r*7+7);
    const validDay=rowCells.find(c=>c);
    const weekKey=validDay?weekKeyOf(`${y}-${pad(m)}-${pad(validDay)}`).key:"";
    const wCount=weekHas[weekKey]||0;
    let tds="";
    rowCells.forEach((day,ci)=>{
      if(!day){ tds+=`<td class="cal-cell empty"></td>`; return; }
      const ds=`${y}-${pad(m)}-${pad(day)}`;
      const isToday=ds===todayStr;
      const hasDaily=(dailyByDate[ds]||[]).length>0; // 일일동향 작성 여부
      const dots=[];
      (dailyByDate[ds]||[]).forEach(x=>{const oc=x.color||((x.owners&&x.owners.length)?colorOf(x.owners[0]):"#2b8a3e");const seriesMark=x.seriesId?"↔ ":"";dots.push(`<span class="cal-badge cal-daily-badge" draggable="true" data-daily-id="${x.id}" style="background:${oc}" title="${x.seriesId?'(연속 일정) ':''}${esc(x.biz||'')} · ${namesOf(x.owners)} (클릭=수정 · 드래그=날짜 이동)">⭐${seriesMark}${esc(ownerPrefix(x.owners)+(x.biz||x.title||'일정')).slice(0,12)}</span>`);});
      (schedByDate[ds]||[]).forEach(s=>{const oc=s.color||UNIFIED_EVT_COLOR;const lock=s.private?"🔒 ":"";const seriesMark=s.seriesId?"↔ ":"";dots.push(`<span class="cal-badge cal-sched-badge" draggable="true" data-sched-id="${s.id}" style="background:${oc}" title="${s.private?'🔒 나만 보기 — ':''}${s.seriesId?'(연속 일정) ':''}${esc(s.title)}${s.note?'\n— '+esc(s.note):''} · ${namesOf(s.owners)} (클릭=수정 · 드래그=날짜 이동)">${lock}${seriesMark}${(s.time?s.time+" ":"")}${esc(ownerPrefix(s.owners)+s.title).slice(0,11)}</span>`);});
      // 추진현황(과제실적) — 일일동향과 중복되지 않는 항목만(직접 입력된 실적·시드)
      (entryByDate[ds]||[]).filter(x=>!x._fromDaily).forEach(x=>{const oc=(x.owners&&x.owners.length)?colorOf(x.owners[0]):"#1c5d99";const tk=[...d.core,...d.sub].find(c=>c.id===x.taskId)||{};dots.push(`<span class="cal-badge cal-entry-badge" draggable="true" data-entry-id="${x.id}" style="background:${oc};opacity:.92" title="[${tk.no||""}.${esc(tk.name||"")}] ${esc(x.content)} · ${namesOf(x.owners)} (클릭=수정 · 드래그=날짜 이동)">${esc(ownerPrefix(x.owners)+x.content).slice(0,15)}</span>`);});
      (gcalByDate[ds]||[]).slice(0,2).forEach(g=>dots.push(`<span class="cal-badge bg-gcal" title="구글 일정">G ${g.time?g.time+" ":""}${esc(g.title).slice(0,7)}</span>`));
      const _dn="";  // 날짜메모 기능 제거됨(파일 첨부로 대체)
      if(state._calFileDays && state._calFileDays[ds]) dots.unshift(`<span class="cal-badge cal-file-badge" data-file-day="${ds}" title="첨부파일 ${state._calFileDays[ds]}건 (클릭=열기)">📎 ${state._calFileDays[ds]}</span>`);
      const MAXV=4; let shown=dots;
      if(dots.length>MAXV){ shown=dots.slice(0,MAXV).concat([`<span class="cal-more" title="이 날의 전체 일정·동향 보기 (클릭)">+${dots.length-MAXV}개 더보기</span>`]); }
      tds+=`<td class="cal-cell ${ci===0?'sun':''} ${ci===6?'sat':''} ${isToday?'today':''} ${hasDaily?'has-daily':''}" data-day="${ds}">
        <div class="cal-daynum">${day}${hasDaily?'<span class="cal-daily-star" title="일일동향보고 작성됨">⭐</span>':''}<button class="cal-add" data-caladd="${ds}" title="이 날짜에 등록(일일동향·일정·파일)">＋</button></div>
        <div class="cal-items">${shown.join("")}</div>
      </td>`;
    });
    rowsHTML+=`<tr>${tds}<td class="cal-week" data-week="${weekKey}" title="이 주 활동 모아보기·다운로드">
      <div class="cal-wbtn">주간<br>보기${wCount?`<span class="wdot">${wCount}</span>`:""}</div></td></tr>`;
  }

  return `<div class="card cal-card">
    <div class="cal-head">
      <div style="display:flex;align-items:center;gap:8px">
        <button class="cal-nav" id="calPrev">◀</button>
        <h3 class="card-h" style="margin:0;min-width:150px;text-align:center">📅 ${y}년 ${m}월</h3>
        <button class="cal-nav" id="calNext">▶</button>
        <button class="cal-today" id="calToday">오늘</button>
      </div>
      <div class="cal-actions">
        <button class="cal-dl" id="icsExport" title="이 달 일정·일일동향을 구글 캘린더용 .ics로 내보내기" style="color:#c26b1a;border-color:#e8c39a">📅 .ics</button>
        <button class="cal-dl" id="icsImport" title="구글 캘린더에서 내보낸 .ics 파일 가져오기" style="color:#c26b1a;border-color:#e8c39a">⬆ .ics</button>
        <button class="cal-dl" id="gsyncBtn" title="구글 캘린더 자동 연동(Apps Script) 설정·전송" style="color:#5b3f8a;border-color:#cbb8ec">☁ 구글연동</button>
        <input type="file" id="icsFile" accept=".ics" style="display:none">
      </div>
    </div>
    ${gasUrlGet()?`<div class="cal-legend" style="margin-top:4px">
      <span style="font-weight:700;color:#5b3f8a">☁ 구글 캘린더:</span>
      <button class="writer-chip ${!gasCalGet()?'active':''}" data-gascal="" style="${!gasCalGet()?'background:#5b3f8a;border-color:#5b3f8a;color:#fff':'color:#5b3f8a;border-color:#cbb8ec'}">전체</button>
      ${gasCalListGet().map(n=>{ const cc=gasCalColor(n); return `<button class="writer-chip ${gasCalGet()===n?'active':''}" data-gascal="${esc(n)}" style="${gasCalGet()===n?`background:${cc};border-color:${cc};color:#fff`:`color:${cc};border-color:${cc}66`}"><i class="lg" style="background:${cc}"></i>${esc(n)}</button>`; }).join("")}
      <button class="writer-chip" id="gasCalRefresh" title="구글 캘린더 목록 새로고침" style="color:#8a93a0;border-color:#d6dce4">🔄</button>
      <span class="cal-hint">캘린더 클릭 → <b>그 캘린더 일정만 표시</b>되고 새 일정도 그리로 전송 · 전체 → 모든 일정 표시(전송은 내 기본 캘린더)</span>
    </div>`:""}
    <table class="cal-tbl">
      <thead><tr>${WEEK_LABELS.map((w,i)=>`<th class="${i===0?'sun':''} ${i===6?'sat':''}">${w}</th>`).join("")}<th class="cal-wh">주</th></tr></thead>
      <tbody>${rowsHTML}</tbody>
    </table>
  </div>`;
}
function bindDashDrag(){
  let drag=null;
  document.querySelectorAll("[data-dashgrip]").forEach(g=>{
    const block=g.closest(".dash-block");
    g.addEventListener("mousedown",()=>{ if(block) block.setAttribute("draggable","true"); });
    g.addEventListener("touchstart",()=>{ if(block) block.setAttribute("draggable","true"); },{passive:true});
  });
  document.querySelectorAll(".dash-block").forEach(block=>{
    block.addEventListener("dragstart",e=>{ if(e.target!==block){ return; } drag=block.dataset.dash; block.classList.add("dash-dragging"); try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",block.dataset.dash);}catch(_){}}); 
    block.addEventListener("dragend",()=>{ block.removeAttribute("draggable"); block.classList.remove("dash-dragging"); document.querySelectorAll(".dash-block").forEach(x=>x.classList.remove("dash-drop-before","dash-dragging")); });
    block.addEventListener("dragover",e=>{ e.preventDefault(); if(drag&&drag!==block.dataset.dash) block.classList.add("dash-drop-before"); });
    block.addEventListener("dragleave",()=>block.classList.remove("dash-drop-before"));
    block.addEventListener("drop",e=>{ e.preventDefault(); block.classList.remove("dash-drop-before");
      const target=block.dataset.dash; if(!drag||drag===target){ drag=null; return; }
      const keys=[...document.querySelectorAll(".dash-block")].map(b=>b.dataset.dash);
      keys.splice(keys.indexOf(drag),1); keys.splice(keys.indexOf(target),0,drag);
      saveGlobal("bigdata:dashOrder", keys); drag=null; rerender();
    });
  });
  const rs=$("dashReset"); if(rs) rs.onclick=()=>{ saveGlobal("bigdata:dashOrder", null); saveGlobal("bigdata:dashHeadOrder", null); saveGlobal("bigdata:dashHeadW", {}); rerender(); };
}
function gcalPad(n){ return String(n).padStart(2,"0"); }
function gcalUrl(title, dateISO, timeHHMM, note, place){
  const d=(dateISO||"").replace(/-/g,"");
  let dates;
  if(timeHHMM){ const t=timeHHMM.replace(":",""); const st=new Date(dateISO+"T"+timeHHMM+":00"); const en=new Date(st.getTime()+3600000);
    dates=`${d}T${t}00/${en.getFullYear()}${gcalPad(en.getMonth()+1)}${gcalPad(en.getDate())}T${gcalPad(en.getHours())}${gcalPad(en.getMinutes())}00`; }
  else { const nd=new Date(dateISO+"T00:00:00"); nd.setDate(nd.getDate()+1);
    dates=`${d}/${nd.getFullYear()}${gcalPad(nd.getMonth()+1)}${gcalPad(nd.getDate())}`; }
  const q=new URLSearchParams({action:"TEMPLATE", text:title||"일정", dates, details:note||"", location:place||""});
  return "https://calendar.google.com/calendar/render?"+q.toString();
}
function icsEsc(t){ return String(t||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n"); }
function icsBuild(events){
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Hwaseong Platform//KR","CALSCALE:GREGORIAN"];
  events.forEach(ev=>{ const d=(ev.date||"").replace(/-/g,""); if(!d) return;
    L.push("BEGIN:VEVENT","UID:hsp-"+(ev.id||uid())+"@hwaseong");
    if(ev.time){ const t=ev.time.replace(":","")+"00"; const st=new Date(ev.date+"T"+ev.time+":00"); const en=new Date(st.getTime()+3600000);
      L.push(`DTSTART:${d}T${t}`,`DTEND:${en.getFullYear()}${gcalPad(en.getMonth()+1)}${gcalPad(en.getDate())}T${gcalPad(en.getHours())}${gcalPad(en.getMinutes())}00`); }
    else { const nd=new Date(ev.date+"T00:00:00"); nd.setDate(nd.getDate()+1);
      L.push(`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${nd.getFullYear()}${gcalPad(nd.getMonth()+1)}${gcalPad(nd.getDate())}`); }
    L.push("SUMMARY:"+icsEsc(ev.title),"DESCRIPTION:"+icsEsc(ev.note||""),"END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n");
}
function icsParse(text){
  const out=[]; const blocks=String(text).split(/BEGIN:VEVENT/).slice(1);
  blocks.forEach(b=>{ b=b.split(/END:VEVENT/)[0];
    const un=b.replace(/\r?\n[ \t]/g,"");
    const g=(re)=>{ const m=un.match(re); return m?m[1].trim():""; };
    const dt=g(/DTSTART[^:]*:(\d{8}(T\d{6})?)/);
    if(!dt) return;
    const date=`${dt.slice(0,4)}-${dt.slice(4,6)}-${dt.slice(6,8)}`;
    const time=dt.length>8?`${dt.slice(9,11)}:${dt.slice(11,13)}`:"";
    const title=g(/SUMMARY:([^\r\n]*)/).replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\n/g," ");
    const note=g(/DESCRIPTION:([^\r\n]*)/).replace(/\\,/g,",").replace(/\\;/g,";").replace(/\\n/g,"\n");
    const uidv=g(/UID:([^\r\n]*)/);
    out.push({date,time,title,note,uid:uidv});
  });
  return out;
}
function gasUrlGet(){ return ""; }
function gasUrlSet(u){ alert("기존 URL 방식 연동은 보안 점검으로 중지되었습니다. 구글 로그인 또는 일정 파일을 이용하세요."); }
function gasAutoGet(){ return false; }
function gasAutoSet(on){ saveGlobal("bigdata:gasAuto",!!on); }
function gasBackupToGet(){ return loadGlobal("bigdata:gasBackupTo",""); }
function gasBackupToSet(v){ saveGlobal("bigdata:gasBackupTo",(v||"").trim()); }
function gasCalGet(){ return loadGlobal("bigdata:gasCal",""); }
function gasCalSet(v){ saveGlobal("bigdata:gasCal",(v||"").trim()); }
function gasCalListGet(){ try{ const v=loadGlobal("bigdata:gasCalList",[]); return Array.isArray(v)?v:[]; }catch(_){ return []; } }
function gasCalListSet(a){ saveGlobal("bigdata:gasCalList",Array.isArray(a)?a:[]); }
function gasNotify(msg,ok){
  const t=document.createElement("div");
  t.textContent=msg;
  t.style.cssText="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;padding:10px 18px;border-radius:10px;font-size:13px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.18);"+(ok?"background:#e6f4ea;color:#1e6b32;border:1px solid #b9e3c5":"background:#fdecea;color:#b03a2e;border:1px solid #f5c6c0");
  document.body.appendChild(t);
  setTimeout(()=>{ t.style.transition="opacity .4s"; t.style.opacity="0"; setTimeout(()=>t.remove(),450); },2600);
}
async function gasPushEvents(evs){
  const url=gasUrlGet(); if(!url||!evs.length) return;
  try{
    const r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({action:"push",calendar:gasCalGet(),events:evs})});
    const j=await r.json();
    gasNotify(`☁ 구글 전송 완료 → ${j.calendar||"기본 캘린더"} — ${j.created||0}건 등록(중복 제외)`,true);
  }catch(e){ gasNotify("☁ 구글 캘린더 전송 실패 — 인터넷·연동 URL 확인",false); }
}
function validateFullBackup(obj){
  if(!obj||obj._type!=="hwaseong-platform-backup"||!obj.store||typeof obj.store!=="object"||Array.isArray(obj.store)||!Array.isArray(obj.files)) throw new Error("전체 백업 파일 형식이 올바르지 않습니다.");
  for(const [k,v] of Object.entries(obj.store)){
    if(typeof v!=="string") throw new Error("저장 데이터 형식이 잘못되었습니다: "+k);
    if(k.endsWith(":notepad")) validateMemoRestore(JSON.parse(v));
  }
  const ids=new Set();
  obj.files.forEach(f=>{ if(!f||typeof f.id!=="string"||!f.id||ids.has(f.id)||typeof f.dataUrl!=="string") throw new Error("첨부파일 정보가 잘못되었거나 중복되었습니다."); ids.add(f.id); });
  return obj;
}
function storageSnapshot(){ return WorkSecurity.snapshot(); }
function replaceStorage(snapshot){ WorkSecurity.replace(snapshot); }
async function restoreFullBackup(obj){
  validateFullBackup(obj);
  const previous=storageSnapshot();
  try{ replaceStorage(obj.store); await FileDB.replaceAll(obj.files); }
  catch(e){
    try{ replaceStorage(previous); }
    catch(rollback){ throw new Error("복원과 기존 자료 되돌리기에 실패했습니다. 페이지를 닫지 말고 기존 전체 백업 파일을 보관하세요. "+rollback.message); }
    throw new Error("복원하지 못해 기존 자료를 유지했습니다. "+e.message);
  }
}
async function wsBackupRun(){
  try{
    persist();
    const store=storageSnapshot(), files=await FileDB.all();
    const payload={_type:"hwaseong-platform-backup",version:2,exportedAt:new Date().toISOString(),store,files};
    const blob=new Blob([JSON.stringify(payload)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`업무플랫폼_전체백업_${localDateISO()}.json`; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    alert(`전체 백업 다운로드를 시작했습니다.\n· 업무 데이터: 전체\n· 첨부파일: ${files.length}건 포함\n다운로드된 파일을 확인하세요.`);
  }catch(e){ alert("전체 백업을 완료하지 못했습니다. 첨부파일 저장소와 저장 권한을 확인하세요.\n"+e.message); }
}
function wsRestoreFromFile(f){
  const reader=new FileReader();
  reader.onerror=()=>alert("백업 파일을 읽지 못했습니다.");
  reader.onload=async()=>{
    let obj; try{obj=validateFullBackup(JSON.parse(reader.result));}catch(e){alert(e.message);return;}
    if(!confirm(`현재 자료를 백업 내용으로 교체합니다. (첨부파일 ${obj.files.length}건)\n계속할까요?`))return;
    try{await restoreFullBackup(obj);state.restoringBackup=true;alert(`복원이 완료되었습니다. (첨부파일 ${obj.files.length}건)\n페이지를 새로고침합니다.`);location.reload();}
    catch(e){alert(e.message);}
  };
  reader.readAsText(f);
}
function showSyncModal(){
  const old=document.getElementById("syncOverlay"); if(old){ old.remove(); return; }
  const ov=document.createElement("div"); ov.id="syncOverlay";
  ov.style.cssText="position:fixed;inset:0;background:rgba(10,12,30,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
  ov.innerHTML=`<div style="background:#fff;border-radius:14px;max-width:470px;width:100%;padding:20px 22px;max-height:90vh;overflow:auto;box-shadow:0 18px 60px rgba(0,0,0,.35)">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><b style="font-size:16px">📱 동기화·이동</b><span style="font-size:11.5px;color:#8a93a0">다른 PC·휴대폰으로 그대로 옮기기</span><button id="syncClose" style="margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:#8a93a0">✕</button></div>
    <div style="display:flex;gap:8px;margin-bottom:12px">
      <button id="syncExport" style="flex:1;padding:12px 8px;border-radius:10px;border:0;background:#2b8a3e;color:#fff;font-weight:800;cursor:pointer;font-size:13px">⬆ 전체 내보내기<br><span style="font-weight:400;font-size:10.5px;opacity:.9">JSON 파일 저장</span></button>
      <button id="syncImport" style="flex:1;padding:12px 8px;border-radius:10px;border:0;background:#1c5d99;color:#fff;font-weight:800;cursor:pointer;font-size:13px">⬇ 가져오기<br><span style="font-weight:400;font-size:10.5px;opacity:.9">JSON 파일 복원</span></button>
      <input type="file" id="syncFile" accept="application/json,.json" style="display:none">
    </div>
    <div style="background:#f7f9fc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;font-size:12.5px;line-height:1.8;color:#3a4354">
      <b>💻 다른 컴퓨터에서 그대로 쓰는 법</b><br>① <b style="color:#2b8a3e">⬆ 전체 내보내기</b>로 JSON 백업(첨부파일 포함)<br>② <b>index.html + 백업 JSON</b> 두 파일을 USB·메일로 새 PC에 복사<br>③ 새 PC에서 index.html을 브라우저로 열고 <b>📱 동기화 → <span style="color:#1c5d99">⬇ 가져오기</span></b>로 JSON 선택 → 완전히 동일하게 복원<br><br><b>📲 폰에서 처음 쓰는 법</b><br>
      ① 이 HTML 파일을 <b>카톡(나에게 보내기)·메일·드라이브</b>로 폰에 보냅니다<br>
      ② 폰에서 파일을 눌러 <b>브라우저(크롬/사파리)로 열기</b><br>
      ③ PC에서 <b style="color:#2b8a3e">⬆ 전체 내보내기</b>한 JSON 파일도 폰으로 보낸 뒤, 폰에서 <b>📱 동기화 → <span style="color:#1c5d99">⬇ 가져오기</span></b>로 선택하면 PC와 똑같이 복제됩니다<br>
      <b style="color:#6741a3">🏠 홈 화면에 앱처럼 추가</b> — 크롬: ⋮ 메뉴 → 홈 화면에 추가 · 아이폰 사파리: 공유 → 홈 화면에 추가 (별 두 개 ⭐⭐ 아이콘이 생깁니다)<br>
      <span style="color:#8a93a0">※ 실시간 자동 동기화는 아닙니다. 최신 데이터가 필요할 때마다 내보내기→가져오기로 맞춰 주세요.</span>
    </div>
  </div>`;
  document.body.appendChild(ov);
  ov.addEventListener("click",(e)=>{ if(e.target===ov) ov.remove(); });
  ov.querySelector("#syncClose").onclick=()=>ov.remove();
  ov.querySelector("#syncExport").onclick=wsBackupRun;
  const sf=ov.querySelector("#syncFile");
  ov.querySelector("#syncImport").onclick=()=>sf.click();
  sf.onchange=()=>{ const f=sf.files&&sf.files[0]; if(f) wsRestoreFromFile(f); sf.value=""; };
}
async function exitBackupPayload(){
  persist();
  const store=storageSnapshot();
  const files=await FileDB.all();
  let payload={ _type:"hwaseong-platform-backup", version:2, exportedAt:new Date().toISOString(), store, files };
  let big=false;
  // 메일 첨부 한도 보호: 20MB 초과 시 첨부파일 제외(업무 데이터는 전체 포함)
  if(JSON.stringify(payload).length>20*1024*1024){ payload={ _type:"hwaseong-platform-backup", version:2, exportedAt:new Date().toISOString(), store, files:[] }; big=true; }
  return {payload,big};
}
function exitCloseWindow(){
  window.close();
  setTimeout(()=>{ gasNotify("✓ 자동 저장 완료 — 창이 닫히지 않으면 브라우저 탭을 직접 닫아주세요",true); },400);
}
function showMailModal(){
  const old=document.getElementById("mailOverlay"); if(old){ old.remove(); return; }
  const lastTo=loadGlobal("bigdata:mailTo","")||gasBackupToGet()||"";
  const ov=document.createElement("div"); ov.id="mailOverlay";
  ov.style.cssText="position:fixed;inset:0;background:rgba(10,12,30,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
  ov.innerHTML=`<div style="background:#fff;border-radius:14px;max-width:480px;width:100%;padding:20px 22px;box-shadow:0 18px 60px rgba(0,0,0,.35)">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="font-size:15px">✉ 간단 메일</b><span class="hint-sm">작성 후 Gmail 창에서 「보내기」만 누르면 됩니다</span><button id="mailX" style="margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:#8a93a0">✕</button></div>
    <div class="field"><label class="field-label">받는 사람 </label><input class="inp" id="mailTo" placeholder="" value="${esc(lastTo)}"></div>
    <div class="field"><label class="field-label">제목</label><input class="inp" id="mailSu" placeholder=""></div>
    <div class="field"><label class="field-label">내용</label><textarea class="txt" id="mailBd" rows="6" placeholder="내용을 입력하세요. 첨부파일은 열린 Gmail 창에서 끌어다 놓으면 됩니다."></textarea></div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button id="mailCancel" style="padding:9px 16px;border-radius:9px;border:1px solid #d6dce4;background:#fff;color:#3a4354;font-weight:700;cursor:pointer;font-size:13px">취소</button>
      <button id="mailOpen" style="padding:9px 20px;border-radius:9px;border:0;background:#b23b6b;color:#fff;font-weight:800;cursor:pointer;font-size:13px">📨 Gmail로 열기</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  ov.addEventListener("click",e=>{ if(e.target===ov) ov.remove(); });
  ov.querySelector("#mailX").onclick=()=>ov.remove();
  ov.querySelector("#mailCancel").onclick=()=>ov.remove();
  ov.querySelector("#mailOpen").onclick=()=>{
    const to=(ov.querySelector("#mailTo").value||"").trim();
    const su=(ov.querySelector("#mailSu").value||"").trim();
    const bd=(ov.querySelector("#mailBd").value||"");
    if(to) saveGlobal("bigdata:mailTo",to);
    window.open("https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(to)+"&su="+encodeURIComponent(su)+"&body="+encodeURIComponent(bd),"_blank");
    ov.remove();
    gasNotify("📨 Gmail 작성창을 열었습니다 — 확인 후 「보내기」를 누르세요",true);
  };
}
function showExitModal(){
  const old=document.getElementById("exitOverlay"); if(old){ old.remove(); return; }
  try{ persist(); }catch(_){}
  const ov=document.createElement("div"); ov.id="exitOverlay";
  ov.style.cssText="position:fixed;inset:0;background:rgba(10,12,30,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
  ov.innerHTML=`<div style="background:#fff;border-radius:14px;max-width:440px;width:100%;padding:22px 24px;box-shadow:0 18px 60px rgba(0,0,0,.35)">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span style="font-size:19px">⎋</span><b style="font-size:16px">프로그램 종료</b><button id="exitX" style="margin-left:auto;border:0;background:none;font-size:18px;cursor:pointer;color:#8a93a0">✕</button></div>
    <div style="font-size:13.5px;font-weight:700;color:#2c3345;margin-bottom:4px">정말 종료하시겠습니까?</div>
    <div style="font-size:12px;color:#8a93a0;line-height:1.7;margin-bottom:16px">저장된 자료는 이 브라우저에 보관됩니다.<br>별도 백업은 아래 이메일 백업 기능을 이용하세요.</div>
    <div id="exitStat" style="display:none;font-size:12px;font-weight:700;line-height:1.6;margin-bottom:10px"></div>
    <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
      <button id="exitCancel" style="padding:10px 18px;border-radius:9px;border:1px solid #d6dce4;background:#fff;color:#3a4354;font-weight:700;cursor:pointer;font-size:13px">취소</button>
      <button id="exitMail" style="padding:10px 16px;border-radius:9px;border:1px solid #d6dce4;background:#fff;color:#3a4354;font-weight:700;cursor:pointer;font-size:13px">이메일 백업 후 종료</button>
      <button id="exitNow" style="padding:10px 26px;border-radius:9px;border:0;background:#2f6bff;color:#fff;font-weight:800;cursor:pointer;font-size:13px">종료</button>
    </div>
  </div>`;
  document.body.appendChild(ov);
  const stat=(t,ok)=>{ const el=ov.querySelector("#exitStat"); el.style.display="block"; el.style.color=ok?"#2b8a3e":"#c0392b"; el.textContent=t; };
  ov.addEventListener("click",e=>{ if(e.target===ov) ov.remove(); });
  ov.querySelector("#exitX").onclick=()=>ov.remove();
  ov.querySelector("#exitCancel").onclick=()=>ov.remove();
  ov.querySelector("#exitNow").onclick=()=>{ if(!np2CanLeaveDraft()) return; if(state.tab==="note"&&!diaryCanLeaveDraft())return; try{ persist(); }catch(e){ stat("저장하지 못해 종료를 중단했습니다.",false); return; } ov.remove(); exitCloseWindow(); };
  ov.querySelector("#exitMail").onclick=async()=>{
    const btn=ov.querySelector("#exitMail"); btn.disabled=true;
    let payload,big;
    try{ ({payload,big}=await exitBackupPayload()); }catch(e){ stat("백업 생성 실패: "+e.message,false); btn.disabled=false; return; }
    const url=gasUrlGet();
    if(url){
      stat("☁ 백업 메일 발송 중…",true);
      try{
        const r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({action:"backup",to:gasBackupToGet(),data:payload})});
        const j=await r.json();
        if(j&&j.ok&&j.mailed){ stat(`✓ 백업 발송 완료 → ${j.mailed}${big?" (용량 초과로 첨부파일 제외)":""} — 곧 종료됩니다`,true); setTimeout(()=>{ ov.remove(); exitCloseWindow(); },1500); return; }
        stat("메일 발송 실패 — 스크립트를 최신 코드로 재배포했는지 확인하세요. 대신 백업 파일을 내려받습니다.",false);
      }catch(e){ stat("메일 발송 실패(연동 미설정·차단) — 대신 백업 파일을 내려받습니다.",false); }
    }
    // 폴백: JSON 다운로드 + Gmail 작성창 열기
    try{
      const blob=new Blob([JSON.stringify(payload)],{type:"application/json"});
      const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
      a.download=`업무플랫폼_전체백업_${localDateISO(new Date())}.json`; a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      window.open("https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent(gasBackupToGet())+"&su="+encodeURIComponent("[업무플랫폼] 데이터 백업 "+localDateISO(new Date()))+"&body="+encodeURIComponent("방금 내려받은 업무플랫폼 백업 JSON 파일을 이 메일에 첨부해 주세요."),"_blank");
      stat("✓ 백업 파일 다운로드 완료 — 열린 메일 창에 파일을 첨부해 보낸 뒤, 이 탭을 닫아주세요.",true);
      btn.disabled=false;
    }catch(e){ stat("백업 파일 생성 실패",false); btn.disabled=false; }
  };
}
function loadMyTodos(){ const a=loadTaskTodos(); if(!Array.isArray(a._my)){ let merged=[]; Object.keys(a).forEach(k=>{ if(k!=="_my"&&Array.isArray(a[k])) merged=merged.concat(a[k]); }); a._my=merged; saveTaskTodos(a); } return a._my; }
function saveMyTodos(list){ const a=loadTaskTodos(); a._my=list; saveTaskTodos(a); }
function loadLongTodos(){ const a=loadGlobal("bigdata:longTodos",[]); return Array.isArray(a)?a:[]; }
function saveLongTodos(list){ try{ saveGlobal("bigdata:longTodos", list); }catch(e){} }
function bindLongTodos(){
  const box=$("dbLongBox"); if(!box) return;
  const sorter=(a,b)=>((a.done?1:0)-(b.done?1:0)) || ((a.due?0:1)-(b.due?0:1)) || String(a.due||"").localeCompare(String(b.due||"")) || 0;
  const ren=()=>{ const list=loadLongTodos().slice().sort(sorter);
    box.innerHTML=list.length? list.map(t=>{ const dd=noticeDday(t.due);
      return `<div class="lt-block ${t.done?'done':''}">
        <input type="checkbox" data-ltchk="${t.id}" ${t.done?"checked":""}>
        <span class="lt-txt">${esc(t.text)}</span>
        ${dd?`<span class="notice-dday ${dd.cls}">${dd.label}</span>`:""}
        <input type="date" class="lt-dueinp" data-ltdue="${t.id}" value="${esc(t.due||"")}" title="마감일 설정·변경">
        <button type="button" class="todo-del" data-ltdel="${t.id}" title="삭제">×</button>
      </div>`; }).join("")
      : `<p class="hint-sm" style="margin:2px 0">장기 과제가 없습니다. 아래에 내용과 마감일을 입력하면 <b>D-3</b>처럼 남은 일수가 표시됩니다.</p>`;
    box.querySelectorAll("[data-ltchk]").forEach(cb=>cb.onchange=()=>{ const l=loadLongTodos(); const t=l.find(x=>x.id===cb.dataset.ltchk); if(!t) return; t.done=cb.checked; saveLongTodos(l);
      if(cb.checked){ try{ rpArchive("todos",{id:t.id, text:t.text, date:localDateISO(new Date())}); }catch(e){} }
      rerender(); });
    box.querySelectorAll("[data-ltdel]").forEach(b=>b.onclick=(e)=>{ e.preventDefault(); e.stopPropagation(); const l=loadLongTodos().filter(x=>x.id!==b.dataset.ltdel); saveLongTodos(l); rerender(); });
    box.querySelectorAll("[data-ltdue]").forEach(inp=>inp.onchange=()=>{ const l=loadLongTodos(); const t=l.find(x=>x.id===inp.dataset.ltdue); if(!t) return; t.due=inp.value; saveLongTodos(l); rerender(); });
  };
  const add=()=>{ const ti=$("ltNew"), di=$("ltDue"); if(!ti) return; const text=(ti.value||"").trim(); if(!text) return;
    const l=loadLongTodos(); l.push({id:"lt_"+uid(), text, due:(di&&di.value)||"", done:false, created:Date.now()}); saveLongTodos(l);
    ti.value=""; if(di) di.value=""; rerender(); };
  const ab=$("ltAdd"); if(ab) ab.onclick=add;
  const ni=$("ltNew"); if(ni){ ni.onkeydown=(e)=>{ e.stopPropagation(); if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); add(); } }; }
  const di2=$("ltDue"); if(di2) di2.onkeydown=(e)=>e.stopPropagation();
  const cl=$("ltClear"); if(cl) cl.onclick=()=>{ const l=loadLongTodos(); const n=l.filter(t=>t.done).length; if(!n){ alert("완료된 장기 과제가 없습니다."); return; }
    if(!confirm(`완료된 장기 과제 ${n}건을 지울까요?`)) return; saveLongTodos(l.filter(t=>!t.done)); rerender(); };
  ren();
}
function myTodoFieldHTML(){ const n=loadMyTodos().filter(t=>!t.done).length; return `<div class="field"><label class="field-label">☑ TO-DO 리스트 ${n?` <span style="background:#c0392b;color:#fff;border-radius:9px;padding:1px 8px;font-size:10.5px;font-weight:800">${n}</span>`:""} <button type="button" class="ghost-btn" id="mTodoClear" style="padding:2px 10px;font-size:11px;margin-left:6px;color:#8a5a00" title="완료된 항목 지우기">완료 정리</button></label>
  <div id="mTaskTodos" style="background:#f7f9fc;border:1px solid var(--line2);border-radius:8px;padding:6px 8px;max-height:170px;overflow:auto"></div>
  <div style="display:flex;gap:6px;margin-top:6px"><input class="inp" id="mTodoNew" placeholder="할 일 추가 후 Enter" style="flex:1"><button type="button" class="ghost-btn" id="mTodoAdd" style="padding:6px 14px">＋</button></div>
</div>`; }
function bindMyTodos(){
  const box=$("mTaskTodos"); if(!box) return;
  const ren=()=>{ const list=loadMyTodos();
    box.innerHTML=list.length? list.map((t,i)=>`<label style="display:flex;align-items:center;gap:6px;padding:3px 2px;font-size:12.5px;cursor:pointer"><input type="checkbox" data-mtodo="${i}" ${t.done?"checked":""}><span style="flex:1;${t.done?"text-decoration:line-through;color:#98a1ad":""}">${esc(t.text)}</span><button type="button" class="del-btn" data-mtododel="${i}" title="삭제">×</button></label>`).join("") : `<p class="hint-sm" style="margin:2px 0">할 일이 없습니다. 아래에 추가하세요.</p>`;
    box.querySelectorAll("[data-mtodo]").forEach(cb=>cb.onchange=()=>{ const l=loadMyTodos(); if(l[+cb.dataset.mtodo]){ l[+cb.dataset.mtodo].done=cb.checked; saveMyTodos(l); ren(); } });
    box.querySelectorAll("[data-mtododel]").forEach(bt=>bt.onclick=(e)=>{ e.preventDefault(); const l=loadMyTodos(); l.splice(+bt.dataset.mtododel,1); saveMyTodos(l); ren(); });
  };
  const addT=()=>{ const inp=$("mTodoNew"); if(!inp) return; const v=(inp.value||"").trim(); if(!v) return; const l=loadMyTodos(); l.push({id:uid(),text:v,done:false}); saveMyTodos(l); inp.value=""; ren(); };
  const ta=$("mTodoAdd"); if(ta) ta.onclick=addT;
  const tn=$("mTodoNew"); if(tn) tn.addEventListener("keydown",(e)=>{ if(e.key==="Enter"){ e.preventDefault(); addT(); } });
  const tc=$("mTodoClear"); if(tc) tc.onclick=()=>{ saveMyTodos(loadMyTodos().filter(t=>!t.done)); ren(); };
  ren();
}
function bindDbTodos(){
  const box=$("dbTodoBox"); if(!box) return;
  let dragIdx=null;
  // 드래그 잔여 상태(반투명·강조) 완전 제거
  const cleanupDrag=()=>{ dragIdx=null; if(!box) return; box.querySelectorAll(".todo-block").forEach(x=>x.classList.remove("dragging","over")); };
  document.addEventListener("dragend",cleanupDrag);
  document.addEventListener("drop",cleanupDrag);
  const ren=()=>{ const list=loadMyTodos();
    box.innerHTML=list.length? list.map((t,i)=>`<div class="todo-block ${t.done?'done':''}" data-todoblk="${i}" draggable="true">
        <span class="todo-grip" title="드래그하여 순서 변경">⠿</span>
        <input type="checkbox" data-dbtodo="${i}" ${t.done?"checked":""}>
        <span class="todo-txt">${esc(t.text)}</span>
        <button type="button" class="todo-del" data-dbtododel="${i}" title="삭제">×</button>
      </div>`).join("") : `<p class="hint-sm" style="margin:2px 0">할 일이 없습니다. 아래에 추가하거나, 일정·일일동향 창에서도 관리할 수 있습니다.</p>`;
    box.querySelectorAll("[data-dbtodo]").forEach(cb=>cb.onchange=()=>{ const l=loadMyTodos(); const t=l[+cb.dataset.dbtodo]; if(t){ t.done=cb.checked; saveMyTodos(l);
      if(cb.checked){ if(!t.id) t.id="td_"+uid(); saveMyTodos(l); rpArchive("todos",{id:t.id, text:t.text, date:localDateISO(new Date())}); }
      ren(); } });
    box.querySelectorAll("[data-dbtododel]").forEach(bt=>bt.onclick=(e)=>{ e.preventDefault(); e.stopPropagation(); const l=loadMyTodos(); l.splice(+bt.dataset.dbtododel,1); saveMyTodos(l); ren(); });
    // 드래그 순서 변경 (상위 드래그 핸들러로 전파 차단)
    box.querySelectorAll("[data-todoblk]").forEach(el=>{
      el.addEventListener("dragstart",e=>{ e.stopPropagation(); dragIdx=+el.dataset.todoblk; el.classList.add("dragging"); try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain","todo:"+dragIdx); }catch(_){}} );
      el.addEventListener("dragend",e=>{ e.stopPropagation(); cleanupDrag(); });
      el.addEventListener("dragover",e=>{ if(dragIdx===null||dragIdx===+el.dataset.todoblk) return; e.preventDefault(); e.stopPropagation(); el.classList.add("over"); });
      el.addEventListener("dragleave",e=>{ e.stopPropagation(); el.classList.remove("over"); });
      el.addEventListener("drop",e=>{ e.preventDefault(); e.stopPropagation(); const to=+el.dataset.todoblk; const from=dragIdx; cleanupDrag();
        if(from===null||from===to) return;
        const l=loadMyTodos(); const [m]=l.splice(from,1); l.splice(to,0,m); saveMyTodos(l); ren(); });
    });
  };
  const addT=()=>{ const inp=$("dbTodoNew"); if(!inp) return; const v=(inp.value||"").trim(); if(!v) return; const l=loadMyTodos(); l.push({id:uid(),text:v,done:false}); saveMyTodos(l); inp.value=""; ren(); };
  const ta=$("dbTodoAdd"); if(ta) ta.onclick=addT;
  const tn=$("dbTodoNew"); if(tn) tn.addEventListener("keydown",(e)=>{ if(e.key==="Enter"){ e.preventDefault(); addT(); } });
  const tc=$("dbTodoClear"); if(tc) tc.onclick=()=>{ saveMyTodos(loadMyTodos().filter(t=>!t.done)); ren(); };
  ren();
}
function loadTaskTodos(){ const v=loadGlobal("bigdata:taskTodos",{}); return (v&&typeof v==="object"&&!Array.isArray(v))?v:{}; }
function saveTaskTodos(v){ try{ saveGlobal("bigdata:taskTodos",v); }catch(e){} }
function calKeyHandler(e){
  if(state.tab!=="dashboard" || !state.calSel || state.modal) return;
  const ae=document.activeElement; if(ae && (ae.tagName==="INPUT"||ae.tagName==="TEXTAREA"||ae.tagName==="SELECT"||ae.isContentEditable)) return;
  if(e.key!=="Delete") return;
  const s=state.calSel; let label="", x=null;
  if(s.t==="daily"){ x=(state.data.dailies||[]).find(d=>d.id===s.id); label=x?(x.biz||x.content||"일일동향"):""; }
  else if(s.t==="sched"){ x=(state.data.schedules||[]).find(d=>d.id===s.id); label=x?(x.title||"일정"):""; }
  else { x=(state.data.entries||[]).find(d=>d.id===s.id); label=x?(x.content||"추진현황"):""; }
  if(!x){ state.calSel=null; return; }
  e.preventDefault();
  if(!confirm("선택한 항목을 삭제할까요?\n\n「"+String(label).slice(0,40)+"」")) return;
  if(s.t==="daily"){ state.data.dailies=(state.data.dailies||[]).filter(d=>d.id!==s.id); state.data.entries=(state.data.entries||[]).filter(en=>en._fromDaily!==s.id); }
  else if(s.t==="sched"){ state.data.schedules=(state.data.schedules||[]).filter(d=>d.id!==s.id); }
  else { state.data.entries=(state.data.entries||[]).filter(d=>d.id!==s.id); }
  state.calSel=null; persist(); rerender();
}
function bindDashboard(){
  bindDbTodos();
  bindLongTodos();
  bindWeeklyBoard();
  bindMemos();
  // 사용 가이드 패널
  const gOpen=$("guideOpenBtn"); if(gOpen) gOpen.onclick=()=>{ state.guideOpen=true; rerender(); };
  const gCol=$("guideCollapse"); if(gCol) gCol.onclick=()=>{ state.guideOpen=false; rerender(); };
  const gDis=$("guideDismiss"); if(gDis) gDis.onclick=()=>{ saveGlobal("bigdata:guideDismissed", true); state.guideOpen=false; rerender(); };
  // 한글·메모장 빠른 열기 (빈 문서 내려받기 → 클릭 시 프로그램 실행)
  const _qaDl=(blob,name)=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); };
  document.querySelectorAll("#qaHwp").forEach(b=>b.onclick=()=>{
    const html=`<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>body{font-family:'맑은 고딕';font-size:12pt;line-height:1.6}</style></head><body><p></p></body></html>`;
    _qaDl(new Blob(["\ufeff"+html],{type:"application/msword"}), `새문서_${localDateISO(new Date())}.doc`);
  });
  document.querySelectorAll("#qaTrip").forEach(b=>b.onclick=()=>openModal({kind:"tripview"}));
  document.querySelectorAll("#qaTxt").forEach(b=>b.onclick=()=>{
    _qaDl(new Blob(["\ufeff"],{type:"text/plain;charset=utf-8"}), `메모_${localDateISO(new Date())}.txt`);
  });
  // 달력 날짜별 첨부파일 보유 현황 로드(비동기) → 배지 표시용 캐시
  (async()=>{ try{ const all=await FileDB.all(); const map={}; all.forEach(r=>{ if(r.ws===wsCurrent()&&r.folder==="[달력파일]"&&r.day){ map[r.day]=(map[r.day]||0)+1; } });
    const prev=JSON.stringify(state._calFileDays||{}); if(prev!==JSON.stringify(map)){ state._calFileDays=map; if(state.tab==="dashboard" && !state.modal) rerender(); } }catch(e){} })();
  // 달력 셀: 파일을 끌어다 놓으면 해당 날짜에 자동 첨부
  const calSaveDropFiles=async(ds, fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"cf_"+uid(), ws:wsCurrent(), folder:"[달력파일]", day:ds, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
      catch(err){ alert("저장 실패: "+(err.message||err)); }
    }
    if(ok){ try{ const all=await FileDB.all(); const map={}; all.forEach(r=>{ if(r.ws===wsCurrent()&&r.folder==="[달력파일]"&&r.day) map[r.day]=(map[r.day]||0)+1; }); state._calFileDays=map; }catch(e){} rerender(); }
  };
  document.querySelectorAll(".cal-cell[data-day]").forEach(cell=>{ const ds=cell.dataset.day;
    ["dragenter","dragover"].forEach(ev=>cell.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); cell.classList.add("cal-drop"); } }));
    ["dragleave","dragend"].forEach(ev=>cell.addEventListener(ev,e=>{ if(!cell.contains(e.relatedTarget)) cell.classList.remove("cal-drop"); }));
    cell.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); cell.classList.remove("cal-drop"); calSaveDropFiles(ds, e.dataTransfer.files); } });
  });
  bindSide();
  bindNotesBoard();
  bindDashDrag();
  bindStatCards();
  const editDashTitle=()=>{
    const cur=loadGlobal("bigdata:dashTitle","")||"";
    const nv=prompt("대시보드 제목을 입력하세요. (비우면 기본 '○○년 ○월 추진현황 대시보드'로 복귀)", cur);
    if(nv===null) return; saveGlobal("bigdata:dashTitle",(nv||"").trim()); rerender();
  };
  const dte=$("dashTitleEdit"); if(dte) dte.onclick=editDashTitle;
  const dtc=$("dashTitleClick"); if(dtc) dtc.onclick=editDashTitle;
  // 주요 공지 보드 (사이드 리스트 + 상세 모달)
  const nAdd=$("noticeAdd"); if(nAdd) nAdd.onclick=()=>{ const b=loadNoticeBoard(); if(b.length>=6){ alert("주요 공지는 최대 6개까지 등록됩니다.\n기존 공지를 삭제한 뒤 추가하세요."); return; } const nid=uid(); b.push({id:nid,text:"",owner:"",pri:1,due:""}); saveNoticeBoard(b); state.noticeOpenId=nid; rerender(); const tx=$("nmText"); if(tx) tx.focus(); };
  const nCopy=$("noticeCopy"); if(nCopy) nCopy.onclick=()=>{
    const b=loadNoticeBoard(); if(!b.length){ alert("복사할 공지가 없습니다. 「＋ 신규」로 먼저 추가하세요."); return; }
    const txt=noticeCopyText(); const done=()=>{ const o=nCopy.textContent; nCopy.textContent="✓ 복사됨"; setTimeout(()=>{nCopy.textContent=o;},1500); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(done).catch(()=>{fallbackCopy(txt);done();}); }
    else { fallbackCopy(txt); done(); }
  };
  document.querySelectorAll("[data-nopen]").forEach(el=>el.onclick=()=>{ state.noticeOpenId=el.dataset.nopen; rerender(); });
  document.querySelectorAll("[data-ndel]").forEach(el=>el.onclick=(e)=>{ e.stopPropagation(); let b=loadNoticeBoard(); b=b.filter(x=>x.id!==el.dataset.ndel); saveNoticeBoard(b); rerender(); });
  let _nDrag=null;
  document.querySelectorAll(".notice-mini").forEach(row=>{
    row.addEventListener("dragstart",e=>{ _nDrag=row.dataset.nid; row.classList.add("ndragging"); try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",_nDrag);}catch(_){}});
    row.addEventListener("dragend",()=>{ row.classList.remove("ndragging"); document.querySelectorAll(".notice-mini").forEach(r=>r.classList.remove("ndrop")); });
    row.addEventListener("dragover",e=>{ e.preventDefault(); if(_nDrag&&_nDrag!==row.dataset.nid) row.classList.add("ndrop"); });
    row.addEventListener("dragleave",()=>row.classList.remove("ndrop"));
    row.addEventListener("drop",e=>{ e.preventDefault(); row.classList.remove("ndrop"); const target=row.dataset.nid; if(!_nDrag||_nDrag===target){_nDrag=null;return;}
      const b=loadNoticeBoard(); const from=b.findIndex(x=>x.id===_nDrag), to=b.findIndex(x=>x.id===target); if(from<0||to<0){_nDrag=null;return;}
      const [m]=b.splice(from,1); b.splice(to,0,m); saveNoticeBoard(b); _nDrag=null; rerender();
    });
  });
  // 공지 상세 모달
  if(state.noticeOpenId){
    const closeN=()=>{ state.noticeOpenId=null; rerender(); };
    const ov=$("noticeOverlay"); if(ov) ov.onclick=(e)=>{ if(e.target===ov) closeN(); };
    const xc=$("noticeMClose"); if(xc) xc.onclick=closeN;
    const c2=$("nmClose2"); if(c2) c2.onclick=closeN;
    const tx=$("nmText"); if(tx) tx.oninput=()=>{ const b=loadNoticeBoard(); const it=b.find(x=>x.id===state.noticeOpenId); if(it){ it.text=tx.value; saveNoticeBoard(b); } };
    const ow=$("nmOwner"); if(ow) ow.oninput=()=>{ const b=loadNoticeBoard(); const it=b.find(x=>x.id===state.noticeOpenId); if(it){ it.owner=ow.value; saveNoticeBoard(b); } };
    const due=$("nmDue"); if(due) due.onchange=()=>{ const b=loadNoticeBoard(); const it=b.find(x=>x.id===state.noticeOpenId); if(it){ it.due=due.value; saveNoticeBoard(b); rerender(); } };
    const dueC=$("nmDueClear"); if(dueC) dueC.onclick=()=>{ const b=loadNoticeBoard(); const it=b.find(x=>x.id===state.noticeOpenId); if(it){ it.due=""; saveNoticeBoard(b); rerender(); } };
    // 순위는 목록 순서로 자동 부여 (수동 선택 제거)
    const del=$("nmDel"); if(del) del.onclick=()=>{ if(confirm("이 공지를 삭제할까요?")){ let b=loadNoticeBoard(); b=b.filter(x=>x.id!==state.noticeOpenId); saveNoticeBoard(b); state.noticeOpenId=null; rerender(); } };
  }
  // 작성자 고정 선택
  document.querySelectorAll("[data-setme]").forEach(b=>b.onclick=()=>{
    state.me=b.dataset.setme;
    saveGlobal("bigdata:me", state.me); // 부서별로 작성자 기억
    rerender();
  });
  const gi=$("goInput"); if(gi) gi.onclick=()=>{ state.tab="daily"; rerender(); };
  const gr=$("goReport"); if(gr) gr.onclick=()=>{ state.tab="notepad"; rerender(); };
  bindHourMemo();
  // 달력 월 이동
  const shiftMonth=(delta)=>{ let [yy,mm]=state.month.split("-").map(Number); mm+=delta; if(mm<1){mm=12;yy--;} if(mm>12){mm=1;yy++;} state.month=`${yy}-${String(mm).padStart(2,"0")}`; render(); if(state.gcal.signedIn) GCAL.fetchMonth(); };
  const cp=$("calPrev"); if(cp) cp.onclick=()=>shiftMonth(-1);
  const cn=$("calNext"); if(cn) cn.onclick=()=>shiftMonth(1);
  const ct=$("calToday"); if(ct) ct.onclick=()=>{ state.month=monthKey(); render(); if(state.gcal.signedIn) GCAL.fetchMonth(); };
  // 일정 보기 필터 (전체/나만)
  document.querySelectorAll("[data-sview]").forEach(b=>b.onclick=()=>{ state.scheduleView=b.dataset.sview; render(); });
  // 달력 액션
  const todayStr=localDateISO(new Date());
  const _nD=$("newDaily"); if(_nD) _nD.onclick=()=>openModal({kind:"daily", date:todayStr, owners:[state.me]});
  const _nS=$("newSched"); if(_nS) _nS.onclick=()=>openModal({kind:"schedule", date:todayStr});
  // 일일동향보고 다운로드 (CSV)
  const dd=$("dlDaily"); if(dd) dd.onclick=()=>{
    const list=[...(state.data.dailies||[])].sort((a,b)=>(a.date<b.date?-1:1));
    if(!list.length){ alert("이 달 작성된 일일동향보고가 없습니다."); return; }
    const rows=[["일자","유형","사업명","일시","장소","참여인원","주요내용","연동과제"]];
    list.forEach(x=>{const t=[...state.data.core,...state.data.sub].find(c=>c.id===x.linkTask)||{};
      rows.push([x.date,x.type||"",x.biz||x.title||"",x.when||"",x.place||"",namesOf(x.owners),x.content||"",(t.no?t.no+". "+(t.name||""):"")]);});
    downloadCSV(rows, `일일동향보고_${state.month}.csv`);
  };
  // 주간업무 다운로드 (CSV)
  const dw=$("dlWeekly"); if(dw) dw.onclick=()=>{
    const list=[...(state.data.weeklies||[])].sort((a,b)=>(a.week<b.week?-1:1));
    if(!list.length){ alert("이 달 작성된 주간업무가 없습니다."); return; }
    const rows=[["주차","업무 제목","주요 내용","담당"]];
    list.forEach(w=>rows.push([w.week,w.title||"",(w.content||"").replace(/\n/g," / "),namesOf(w.owners)]));
    downloadCSV(rows, `주간업무_${state.month}.csv`);
  };
  // 달력 클릭: 배지(수정) 우선, 빈 공간(신규)·주간칸 처리를 위임으로 일원화
  let _dragSuppress=false;
  // 달력 배지는 다른 월 데이터도 함께 표시되므로, 클릭 시 전 월 저장소에서 조회
  const _findAcrossMonths=(field, id)=>{
    const cur=(state.data[field]||[]).find(x=>x.id===id);
    if(cur) return {item:cur, mk:state.month, arr:state.data[field]};
    try{
      const months=store.get("bigdata:months",[])||[];
      for(const mk of months){
        if(mk===state.month) continue;
        const md=store.get("bigdata:report:"+mk,null); if(!md) continue;
        const hit=(md[field]||[]).find(x=>x.id===id);
        if(hit) return {item:hit, mk, arr:md[field]};
      }
    }catch(e){}
    return null;
  };
  document.querySelectorAll(".cal-cell[data-day]").forEach(c=>c.onclick=(e)=>{
    if(_dragSuppress){ _dragSuppress=false; return; }
    const _add=e.target.closest(".cal-add"); if(_add){ e.stopPropagation(); state.calSel=null; openModal({kind:"schedule", date:_add.dataset.caladd, owners:[state.me]}); return; }
    const _more=e.target.closest(".cal-more"); if(_more){ e.stopPropagation(); state.calSel=null; openModal({kind:"dayview", date:c.dataset.day}); return; }
    const _noteB=e.target.closest(".cal-note-badge"); if(_noteB){ e.stopPropagation(); openModal({kind:"datenote", date:_noteB.dataset.noteDay}); return; }
    const _fileB=e.target.closest(".cal-file-badge"); if(_fileB){ e.stopPropagation(); openModal({kind:"datenote", date:_fileB.dataset.fileDay}); return; }
    const badge=e.target.closest(".cal-daily-badge, .cal-sched-badge, .cal-entry-badge");
    if(badge){
      e.stopPropagation();
      state.calSel = badge.classList.contains("cal-daily-badge")?{t:"daily",id:badge.dataset.dailyId}:badge.classList.contains("cal-sched-badge")?{t:"sched",id:badge.dataset.schedId}:{t:"entry",id:badge.dataset.entryId};
      if(badge.classList.contains("cal-daily-badge")){
        const hit=_findAcrossMonths("dailies", badge.dataset.dailyId);
        if(hit){ const x=hit.item, arr=hit.arr;
          const dseries=x.seriesId?arr.filter(d=>d.seriesId===x.seriesId).map(d=>d.date).sort():[x.date];
          const dateEnd=dseries[dseries.length-1]||x.date;
          openModal({kind:"daily", editId:x.id, srcMonth:hit.mk, color:x.color, seriesId:x.seriesId, date:dseries[0]||x.date, dateEnd, type:x.type, biz:x.biz, when:x.when, place:x.place, content:x.content, linkTask:x.linkTask, owners:x.owners||[state.me]});
          return;
        }
      } else if(badge.classList.contains("cal-sched-badge")){
        const hit=_findAcrossMonths("schedules", badge.dataset.schedId);
        if(hit){ const s=hit.item, arr=hit.arr; if(s.teamTaskId&&typeof tmbOpenRecord==="function"){tmbOpenRecord("teamtask",s.teamTaskId);return;}
          const series=s.seriesId?arr.filter(x=>x.seriesId===s.seriesId).map(x=>x.date).sort():[s.date];
          const dateEnd=series[series.length-1]||s.date;
          openModal({kind:"schedule", editId:s.id, srcMonth:hit.mk, color:s.color, seriesId:s.seriesId, date:series[0]||s.date, dateEnd, time:s.time, title:s.title, type:s.type, note:s.note, private:s.private, owners:s.owners||[state.me]});
          return;
        }
      } else {
        const hit=_findAcrossMonths("entries", badge.dataset.entryId);
        if(hit){ const en=hit.item;
          openModal({kind:"entry", editId:en.id, srcMonth:hit.mk, date:en.date, content:en.content, taskId:en.taskId, status:en.status, owners:en.owners||[state.me]}); return; }
      }
      // 못 찾으면 신규창 대신 안내 (오작동 방지)
      alert("이 항목의 원본 데이터를 찾지 못했습니다.\n해당 월로 이동한 뒤 다시 시도해 주세요.");
      return;
    }
    state.calSel=null; openModal({kind:"schedule", date:c.dataset.day, owners:[state.me]});
  });
  document.querySelectorAll(".cal-week[data-week]").forEach(c=>c.onclick=()=>openModal({kind:"weekview", week:c.dataset.week}));
  if(!window._calKeyBound){ document.addEventListener("keydown", calKeyHandler); window._calKeyBound=true; }
  if(state.calSel){ const cs=state.calSel; const q=cs.t==="daily"?'.cal-daily-badge[data-daily-id="'+cs.id+'"]':cs.t==="sched"?'.cal-sched-badge[data-sched-id="'+cs.id+'"]':'.cal-entry-badge[data-entry-id="'+cs.id+'"]'; const el=document.querySelector(q); if(el){ el.style.outline="2px solid #c0392b"; el.style.outlineOffset="1px"; } }

  // ===== 드래그 앤 드롭: 배지를 다른 날짜로 이동 =====
  let dragData=null; // {kind:'daily|sched|entry', id, fromDate, isSeries}
  document.querySelectorAll(".cal-daily-badge, .cal-sched-badge, .cal-entry-badge").forEach(b=>{
    b.addEventListener("dragstart",(e)=>{
      let kind=null, id=null, fromDate=null, isSeries=false;
      if(b.classList.contains("cal-daily-badge")){
        kind="daily"; id=b.dataset.dailyId;
        const x=(state.data.dailies||[]).find(d=>d.id===id); if(x){ fromDate=x.date; isSeries=!!x.seriesId; }
      } else if(b.classList.contains("cal-sched-badge")){
        kind="sched"; id=b.dataset.schedId;
        const s=(state.data.schedules||[]).find(x=>x.id===id); if(s){ fromDate=s.date; isSeries=!!s.seriesId; }
      } else {
        kind="entry"; id=b.dataset.entryId;
        const en=(state.data.entries||[]).find(x=>x.id===id); if(en){ fromDate=en.date; }
      }
      if(!id||!fromDate){ e.preventDefault(); return; }
      dragData={kind,id,fromDate,isSeries};
      try{ e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed="move"; }catch(_){}
      b.style.opacity="0.45";
    });
    b.addEventListener("dragend",()=>{ b.style.opacity=""; _dragSuppress=true; setTimeout(()=>{_dragSuppress=false;},50); });
  });
  document.querySelectorAll(".cal-cell[data-day]").forEach(c=>{
    c.addEventListener("dragover",(e)=>{ if(dragData){ e.preventDefault(); e.dataTransfer.dropEffect="move"; c.classList.add("drop-target"); } });
    c.addEventListener("dragleave",()=>{ c.classList.remove("drop-target"); });
    c.addEventListener("drop",(e)=>{
      c.classList.remove("drop-target");
      if(!dragData) return;
      e.preventDefault();
      const toDate=c.dataset.day;
      const {kind,id,fromDate,isSeries}=dragData;
      dragData=null;
      if(toDate===fromDate) return;
      // 연속 일정이면 그룹 전체를 같은 일수만큼 시프트
      const shiftDays=Math.round((new Date(toDate)-new Date(fromDate))/86400000);
      const shift=(ds)=>{ const dt=new Date(ds+"T00:00:00"); dt.setDate(dt.getDate()+shiftDays); return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`; };
      if(kind==="daily"){
        const x=(state.data.dailies||[]).find(d=>d.id===id); if(!x) return;
        if(isSeries){
          if(!confirm(`연속 일정 그룹 전체를 ${shiftDays>=0?"+":""}${shiftDays}일 이동할까요?`)){ return; }
          state.data.dailies=state.data.dailies.map(d=>d.seriesId===x.seriesId?{...d,date:shift(d.date)}:d);
          state.data.entries=(state.data.entries||[]).map(en=>en._fromDaily&&state.data.dailies.find(d=>d.id===en._fromDaily&&d.seriesId===x.seriesId)?{...en,date:shift(en.date)}:en);
        } else {
          state.data.dailies=state.data.dailies.map(d=>d.id===id?{...d,date:toDate}:d);
          state.data.entries=(state.data.entries||[]).map(en=>en._fromDaily===id?{...en,date:toDate}:en);
        }
      } else if(kind==="sched"){
        const s=(state.data.schedules||[]).find(x=>x.id===id); if(!s) return;
        if(isSeries){
          if(!confirm(`연속 일정 그룹 전체를 ${shiftDays>=0?"+":""}${shiftDays}일 이동할까요?`)){ return; }
          state.data.schedules=state.data.schedules.map(x=>x.seriesId===s.seriesId?{...x,date:shift(x.date)}:x);
        } else {
          state.data.schedules=state.data.schedules.map(x=>x.id===id?{...x,date:toDate}:x);
        }
      } else if(kind==="entry"){
        state.data.entries=state.data.entries.map(en=>en.id===id?{...en,date:toDate}:en);
      }
      persist(); rerender();
    });
  });
}
function weeklyHistoryHTML(){
  // 모든 월 데이터에서 일일동향·일정·추진현황을 수집해 주차별로 묶음
  // ※ entries는 월 간 누적 승계되므로 id로 dedup 필수 (그렇지 않으면 같은 건이 월 수만큼 중복 표시됨)
  const months = state.months||[];
  const dailyMap={}, entryMap={}, schedMap={};
  months.forEach(mk=>{
    const data = mk===state.month ? state.data : (store.get("bigdata:report:"+mk, null)||{});
    (data.dailies||[]).forEach(x=>{ if(x.id) dailyMap[x.id]=x; });
    (data.entries||[]).filter(x=>!x._fromDaily).forEach(x=>{ if(x.id) entryMap[x.id]=x; });
    (data.schedules||[]).forEach(x=>{ if(x.id) schedMap[x.id]=x; });
  });
  const allDailies=Object.values(dailyMap);
  const allEntries=Object.values(entryMap);
  const allScheds=Object.values(schedMap);
  // 주차별로 그룹화
  const weeks={};
  const addToWeek=(item, kind)=>{ const wk=weekKeyOf(item.date).key; if(!weeks[wk]) weeks[wk]={key:wk, label:weekKeyOf(item.date).label, dailies:[], entries:[], scheds:[]}; weeks[wk][kind].push(item); };
  allDailies.forEach(x=>addToWeek(x,"dailies"));
  allEntries.forEach(x=>addToWeek(x,"entries"));
  allScheds.forEach(x=>addToWeek(x,"scheds"));
  const weekList=Object.values(weeks).sort((a,b)=>(a.key<b.key?1:-1));
  const fmt=(ds)=>{ if(!ds) return ""; const dt=new Date(ds+"T00:00:00"); const dw=["일","월","화","수","목","금","토"][dt.getDay()]; return `${dt.getMonth()+1}.${dt.getDate()}.(${dw})`; };
  const rangeFmt=(wk)=>{ const dt=new Date(wk+"T00:00:00"); const end=new Date(dt); end.setDate(end.getDate()+6); return `${dt.getMonth()+1}.${dt.getDate()} ~ ${end.getMonth()+1}.${end.getDate()}`; };
  return `<div class="view">
    ${sectionTitle("주간업무","주간업무 이력 (전체 누적)")}
    ${weekList.length===0?'<p class="empty">등록된 활동이 없습니다.</p>':
      weekList.map(w=>{const realDls=w.dailies, realEns=w.entries, realScs=visibleSchedules(w.scheds); const n=realDls.length+realEns.length;
        return `<div class="card" style="margin-bottom:14px;border-left:4px solid var(--blue)">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
          <div>
            <h3 class="card-h" style="margin:0">📅 ${esc(w.label)} <span style="font-weight:400;font-size:12px;color:#5b6472">(${rangeFmt(w.key)})</span></h3>
            <p style="margin:4px 0 0;font-size:12px;color:#5b6472">일일동향 ${realDls.length} · 추진현황 ${realEns.length} · 일정 ${realScs.length}</p>
          </div>
          <button class="cta dark" data-wkDl="${w.key}">⬇ 워드 다운로드</button>
        </div>
        ${realDls.length?`<div style="margin-bottom:6px"><b style="font-size:12px;color:#2b8a3e">일일동향보고</b><div style="display:grid;gap:4px;margin-top:4px">${realDls.sort((a,b)=>(a.date<b.date?-1:1)).map(x=>`<div class="wk-row"><span class="wk-date">${fmt(x.date)}</span><span class="wk-bd">${esc(x.biz||x.title||"")}</span><span class="wk-meta">${namesOf(x.owners)}</span></div>`).join("")}</div></div>`:""}
        ${realEns.length?`<div style="margin-bottom:6px"><b style="font-size:12px;color:#1c5d99">추진현황</b><div style="display:grid;gap:4px;margin-top:4px">${realEns.sort((a,b)=>(a.date<b.date?-1:1)).map(x=>{const tk=[...state.data.core,...state.data.sub].find(c=>c.id===x.taskId)||{};return `<div class="wk-row"><span class="wk-date">${fmt(x.date)}</span><span class="wk-bd">${esc(x.content||"").slice(0,80)}</span><span class="wk-meta">${tk.no||""}</span></div>`;}).join("")}</div></div>`:""}
        ${realScs.length?`<div><b style="font-size:12px;color:#8a5a00">일정(참고)</b><div style="display:grid;gap:4px;margin-top:4px">${realScs.sort((a,b)=>(a.date<b.date?-1:1)).map(s=>`<div class="wk-row"><span class="wk-date">${fmt(s.date)}${s.time?" "+s.time:""}</span><span class="wk-bd">${esc(s.title)}</span><span class="wk-meta">${s.type||""}</span></div>`).join("")}</div></div>`:""}
        </div>`;}).join("")}
  </div>`;
}
function bindWeeklyHistory(){
  document.querySelectorAll("[data-wkDl]").forEach(b=>b.onclick=()=>downloadWeekDocByKey(b.dataset.wkDl));
}
function downloadWeekDocByKey(wk){
  const months=state.months||[];
  // entries는 월 간 누적 승계로 중복되므로 id로 dedup
  const dMap={}, eMap={}, sMap={}; let foundWeekly=null;
  months.forEach(mk=>{
    const data = mk===state.month ? state.data : (store.get("bigdata:report:"+mk,null)||{});
    (data.dailies||[]).forEach(x=>{ if(weekKeyOf(x.date).key===wk && x.id) dMap[x.id]=x; });
    (data.entries||[]).filter(x=>!x._fromDaily).forEach(x=>{ if(weekKeyOf(x.date).key===wk && x.id) eMap[x.id]=x; });
    (data.schedules||[]).forEach(x=>{ if(weekKeyOf(x.date).key===wk && x.id) sMap[x.id]=x; });
    (data.weeklies||[]).forEach(w=>{ if(w.week===wk) foundWeekly=w; });
  });
  const allD=Object.values(dMap), allE=Object.values(eMap), allS=Object.values(sMap);
  // downloadWeekDoc은 state.data 기준이라, 임시로 합본을 만들어 직접 생성
  const fmt=(ds)=>{ if(!ds) return ""; const dt=new Date(ds+"T00:00:00"); const dw=["일","월","화","수","목","금","토"][dt.getDay()]; return `${dt.getFullYear()}. ${dt.getMonth()+1}. ${dt.getDate()}.(${dw})`; };
  const scs=visibleSchedules(allS).sort((a,b)=>((a.date+(a.time||""))<(b.date+(b.time||""))?-1:1));
  const dls=allD.sort((a,b)=>(a.date<b.date?-1:1));
  const ens=allE.sort((a,b)=>(a.date<b.date?-1:1));
  const label=wk?weekKeyOf(wk).label:wk;
  let html=`<h1>화성시 빅데이터팀 주간업무</h1><p style="text-align:center;font-size:11pt;color:#444">(${esc(label)} · ${esc(fmt(wk))} 주)</p><hr>`;
  let n=0;
  const itemHTML=(no, title, rows)=>{ let s=`<div class="sec"><h3>${no}. ${esc(title)} <span class="muted">【빅데이터팀】</span></h3>`; rows.forEach(([k,v])=>{ if(v) s+=`<div class="bullet">○ <b>${esc(k)}</b> : ${esc(v)}</div>`; }); s+=`</div>`; return s; };
  if(dls.length){ html+=`<h2>Ⅰ. 일일동향보고 (${dls.length}건)</h2>`; dls.forEach(x=>{ n++; const tk=[...state.data.core,...state.data.sub].find(c=>c.id===x.linkTask)||{}; html+=itemHTML(n, x.biz||x.title||"업무", [["일 자",fmt(x.date)],["일시/장소",[x.when,x.place].filter(Boolean).join(" / ")],["구 분",x.type||""],["주요내용",(x.content||"").replace(/\n/g," ")],["참 석",namesOf(x.owners)],["연 계 과 제", tk.no?`[${tk.no}] ${tk.name||""}`:""]]); }); }
  if(ens.length){ html+=`<h2>Ⅱ. 추진현황(과제실적) (${ens.length}건)</h2>`; ens.forEach(x=>{ n++; const tk=[...state.data.core,...state.data.sub].find(c=>c.id===x.taskId)||{}; html+=itemHTML(n, (x.content||"").replace(/\n/g," "), [["일 자",fmt(x.date)],["과 제", tk.no?`[${tk.no}] ${tk.name||""}`:""],["상 태",x.status||"진행중"],["담 당",namesOf(x.owners)]]); }); }
  if(foundWeekly&&foundWeekly.rows){ const filled=foundWeekly.rows.filter(r=>r.content||r.when||r.plan); if(filled.length){ html+=`<h2>Ⅲ. 주간업무 (${filled.length}건)</h2>`; filled.forEach(r=>{ n++; const c=state.data.core.find(x=>x.id===r.taskId)||{}; html+=itemHTML(n, c.name||"핵심과제", [["일시/장소",[r.when,r.place].filter(Boolean).join(" / ")],["주요내용",(r.content||"").replace(/\n/g," ")],["향후계획",(r.plan||"").replace(/\n/g," ")]]); }); } }
  if(n===0 && scs.length===0){ alert("이 주에 등록된 활동이 없습니다."); return; }
  if(scs.length){ html+=`<h2>[참고] 이 주 일정 <span class="muted">※ 주간업무 카운트 제외</span></h2><table><thead><tr><th style="width:120px">일자</th><th style="width:60px">시간</th><th style="width:70px">구분</th><th>일정</th><th>메모</th></tr></thead><tbody>`; scs.forEach(s=>{ html+=`<tr><td>${esc(fmt(s.date))}</td><td>${esc(s.time||"-")}</td><td>${esc(s.type||"")}</td><td class="left">${esc(s.title)}</td><td class="left">${esc(s.note||"").replace(/\n/g,"<br>")}</td></tr>`; }); html+=`</tbody></table>`; }
  html+=`<hr><p class="foot">화 성 시</p>`;
  downloadDOC(html, `주간업무_${label}.doc`);
}
function dailyListHTML(){
  const d=state.data;
  const q=(state.dailyQuery||"").toLowerCase();
  const ft=state.dailyFilter||"all";
  let list=[...(d.dailies||[])].sort((a,b)=>(a.date<b.date?1:-1));
  if(ft!=="all") list=list.filter(x=>x.linkTask===ft);
  if(q) list=list.filter(x=>((x.biz||"")+" "+(x.content||"")+" "+(x.when||"")+" "+(x.place||"")+" "+namesOf(x.owners)).toLowerCase().includes(q));
  const allList=(d.dailies||[]);
  return `<div class="view">
    ${sectionTitle("일일동향","일일동향보고 작성·관리")}
    <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;align-items:center">
      <button class="cta" id="dlNew">＋ 일일동향보고 작성</button>
      <button class="ghost-btn" id="aiDailyDraft" style="color:#6741a3;border-color:#d8c9ee" title="오늘 자료로 일일동향보고 초안을 AI가 작성">🤖 AI 초안<span class="ai-star" title="AI 기능">★</span></button>
      <input class="inp" id="dlSearch" placeholder="🔍 사업명·내용·참여자 검색" value="${esc(state.dailyQuery||"")}" style="flex:1;min-width:200px;max-width:340px">
      <select class="sel" id="dlFilter" style="max-width:240px">
        <option value="all" ${ft==="all"?"selected":""}>전체 과제 (${allList.length})</option>
        <optgroup label="── 핵심과제 ──">${d.core.map(c=>{const n=allList.filter(x=>x.linkTask===c.id).length;return `<option value="${c.id}" ${ft===c.id?"selected":""}>${c.no}. ${esc(c.name)} (${n})</option>`;}).join("")}</optgroup>
        <optgroup label="── 후순위 과제 ──">${d.sub.map(c=>{const n=allList.filter(x=>x.linkTask===c.id).length;return `<option value="${c.id}" ${ft===c.id?"selected":""}>${c.no}. ${esc(c.name)} (${n})</option>`;}).join("")}</optgroup>
      </select>
    </div>
    <div class="card">
      <h3 class="card-h">등록 내역 <span class="cnt-badge">${list.length}${allList.length!==list.length?` / 전체 ${allList.length}`:""}</span></h3>
      ${list.length===0?`<p class="empty">${q||ft!=="all"?"검색 결과가 없습니다.":"아직 작성된 일일동향보고가 없습니다. <b>＋ 작성</b> 버튼을 누르세요."}</p>`:
        `<table class="tbl"><thead><tr><th>일자</th><th>유형</th><th>사업명</th><th>일시·장소</th><th>참여인원</th><th>연동과제</th><th></th></tr></thead><tbody>
        ${list.map(x=>{const t=[...d.core,...d.sub].find(c=>c.id===x.linkTask)||{}; const open=(state.dailyOpen||new Set()).has(x.id); return `<tr class="dl-row${open?' dl-open':''}" data-dlEdit="${x.id}" style="cursor:pointer">
          <td>${x.date}${x.seriesId?' <span title="연속 일정">↔</span>':""}${x.attachment?' <span title="첨부파일 있음" style="color:#1c5d99">📎</span>':""}</td><td>${x.type||""}</td>
          <td style="text-align:left" class="dl-bizcell" data-dlview="${x.id}" title="클릭하면 내용을 펼쳐 봅니다"><b>${esc(x.biz||x.title||"")}</b> <span class="dl-vbtn">${open?'▲':'▼'}</span>${open?'':`<div style="color:#5b6472;font-size:11.5px">${esc(x.content||"").slice(0,60)}</div>`}</td>
          <td style="font-size:11.5px">${[esc(x.when||""),esc(x.place||"")].filter(Boolean).join("<br>")||"-"}</td>
          <td style="font-size:11.5px">${namesOf(x.owners)}</td>
          <td style="font-size:11.5px;color:#1c5d99">${t.no?`${t.no}.${esc(t.name||"")}`:"-"}</td>
          <td><button class="del-btn" data-deldaily2="${x.id}" onclick="event.stopPropagation()">×</button></td></tr>${open?`<tr class="dl-detail"><td colspan="2"></td><td colspan="5" style="text-align:left">
            <div class="dl-detail-box"><div class="dl-detail-c">${esc(x.content||"").replace(/\n/g,"<br>")||"(내용 없음)"}</div>
            <div class="dl-detail-m">일시·장소: ${[esc(x.when||""),esc(x.place||"")].filter(Boolean).join(" / ")||"-"} · 참여: ${namesOf(x.owners)||"-"} · 연동과제: ${t.no?`${t.no}.${esc(t.name||"")}`:"-"}</div>
            <button class="ghost-btn" data-dlview2="${x.id}" style="font-size:11px;padding:3px 9px;margin-top:6px;color:#1c5d99">✎ 수정</button></div>
          </td></tr>`:""}`;}).join("")}
        </tbody></table>`}
    </div>
  </div>`;
}
function bindDailyList(){
  const n=$("dlNew"); if(n) n.onclick=()=>openModal({kind:"daily", date:localDateISO(new Date()), owners:[state.me]});
  const ad=$("aiDailyDraft"); if(ad) ad.onclick=()=>aiDraftRun("일일동향보고 AI 초안", buildDailyDraftPrompt(), (text)=>{
    const t=new Date(); const ds=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
    if(!state.data.dailies) state.data.dailies=[];
    state.data.dailies.push({id:uid(), seriesId:"", date:ds, type:"업무추진", biz:"주요 시정 일일동향 보고", when:"", place:"", content:String(text||"").trim(), linkTask:"", owners:[state.me], color:"", title:"[업무추진] 주요 시정 일일동향 보고", bodyText:""});
    persist(); rerender();
    gasNotify("📥 오늘("+ds+") 일일동향보고로 등록되었습니다 — 목록에서 클릭해 수정할 수 있어요",true);
  });
  state.dailyOpen=state.dailyOpen||new Set();
  document.querySelectorAll("[data-dlview]").forEach(c=>c.onclick=(e)=>{ e.stopPropagation(); const id=c.dataset.dlview; if(state.dailyOpen.has(id)) state.dailyOpen.delete(id); else state.dailyOpen.add(id); rerender(); });
  document.querySelectorAll("[data-dlview2]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); const x=(state.data.dailies||[]).find(d=>d.id===b.dataset.dlview2); if(!x)return; const ds=x.seriesId?(state.data.dailies||[]).filter(d=>d.seriesId===x.seriesId).map(d=>d.date).sort():[x.date]; openModal({kind:"daily", editId:x.id, seriesId:x.seriesId, date:ds[0]||x.date, dateEnd:ds[ds.length-1]||x.date, type:x.type, biz:x.biz, when:x.when, place:x.place, content:x.content, linkTask:x.linkTask, owners:x.owners||[state.me]}); });
  const s=$("dlSearch"); if(s){ s.oninput=(e)=>{ state.dailyQuery=e.target.value; rerender(); const ns=$("dlSearch"); if(ns){ns.focus(); ns.setSelectionRange(ns.value.length,ns.value.length);} }; if(state.dailyQuery){ s.focus(); s.setSelectionRange(s.value.length,s.value.length); } }
  const f=$("dlFilter"); if(f) f.onchange=()=>{ state.dailyFilter=f.value; rerender(); };
  document.querySelectorAll("[data-dlEdit]").forEach(r=>r.onclick=()=>{
    const x=(state.data.dailies||[]).find(d=>d.id===r.dataset.dlEdit); if(!x) return;
    const dseries=x.seriesId?(state.data.dailies||[]).filter(d=>d.seriesId===x.seriesId).map(d=>d.date).sort():[x.date];
    openModal({kind:"daily", editId:x.id, seriesId:x.seriesId, date:dseries[0]||x.date, dateEnd:dseries[dseries.length-1]||x.date, type:x.type, biz:x.biz, when:x.when, place:x.place, content:x.content, linkTask:x.linkTask, owners:x.owners||[state.me]});
  });
  document.querySelectorAll("[data-deldaily2]").forEach(b=>b.onclick=()=>{
    if(!confirm("삭제할까요? (연동된 추진현황도 함께 삭제됩니다)")) return;
    const did=b.dataset.deldaily2;
    state.data.dailies=state.data.dailies.filter(x=>x.id!==did);
    state.data.entries=(state.data.entries||[]).filter(e=>e._fromDaily!==did);
    persist(); rerender();
  });
}
function weeklyListHTML(){
  const d=state.data;
  const list=[...(d.weeklies||[])].sort((a,b)=>(a.week<b.week?1:-1));
  return `<div class="view">
    ${sectionTitle("주간업무","주간업무 작성·관리")}
    <button class="cta" id="wkNew" style="margin-bottom:16px">＋ 주간업무 작성</button>
    <div class="card">
      <h3 class="card-h">등록 내역 <span class="cnt-badge">${list.length}</span></h3>
      ${list.length===0?'<p class="empty">아직 작성된 주간업무가 없습니다.</p>':
        `<div style="display:grid;gap:10px">${list.map(w=>`<div class="wk-item">
          <div class="wk-head"><span class="week-tag">${esc(w.week)}</span><b>${esc(w.title||"")}</b><span style="margin-left:auto;font-size:11.5px;color:#8a93a0">${namesOf(w.owners)}</span><button class="del-btn" data-delwk="${w.id}">×</button></div>
          <div class="wk-body">${esc(w.content||"").replace(/\n/g,"<br>")}</div>
        </div>`).join("")}</div>`}
    </div>
  </div>`;
}
function bindWeeklyList(){
  const n=$("wkNew"); if(n) n.onclick=()=>openModal({kind:"weekly", week:isoWeek(localDateISO(new Date())), owners:[state.me]});
  document.querySelectorAll("[data-delwk]").forEach(b=>b.onclick=()=>{ if(confirm("삭제할까요?")){ state.data.weeklies=state.data.weeklies.filter(x=>x.id!==b.dataset.delwk); persist(); rerender(); } });
}
function coreHTML(){
  const d=state.data, ebt=entriesByTask(), ed=state.edit;
  const CROMAN=["Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ","Ⅺ","Ⅻ"];
  return `<div class="view">
    ${sectionTitle("핵심과제","핵심과제 추진현황 (블록 편집)")}
    ${d.core.map((c,i)=>{
      const linked=ebt[c.id]||[]; const editing=ed.id===c.id; const dr=editing?ed.draft:c;
      const open = editing || (state.coreExpanded||new Set()).has(c.id);
      const rno=CROMAN[i]||String(i+1);
      return `<div class="core-block ${c.separate?"sep":""} ${open?"open":""}" data-cblock="${c.id}">
        <div class="core-head" data-ctoggle="${c.id}">
          <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:0">
            <span class="task-grip" draggable="true" data-cgrip="${c.id}" title="드래그하여 순서 변경">⠿</span>
            <span class="core-arrow">${open?"▼":"▶"}</span>
            <span class="task-no-lg">${rno}</span>
            ${editing
              ? `<input class="inp" id="eName" value="${esc(dr.name)}" placeholder="과제명(제목)" style="flex:1;min-width:200px;font-size:15px;font-weight:700">`
              : `<div>
              <h3>${esc(c.name)} ${c.separate?'<span class="sep-badge">★ 행안부 데이터 평가 — 별도 운영</span>':""}</h3>
              ${c.indicator?`<span class="indicator">평가지표: ${esc(c.indicator)}</span>`:""}
            </div>`}
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="cnt-badge">${linked.length}건</span>
            ${!editing?`<button class="edit-btn" data-edit="${c.id}">✎ 블록 수정</button>`:
              `<div style="display:flex;gap:6px"><button class="save-btn" id="saveCore">저장</button><button class="ghost-btn" id="cancelCore">취소</button></div>`}
          </div>
        </div>
        ${open?`
        ${!editing?`
          <div class="core-meta">
            ${meta("목적",c.purpose)}${meta("투입인력",namesOf(c.owners)||"-")}${meta("소요예산",c.budget)}${meta("추진근거",c.basis)}
          </div>`:`
          <div style="display:grid;gap:8px;margin-top:10px">
            <div class="field"><label class="field-label">평가지표 (선택)</label><input class="inp" id="eInd" value="${esc(dr.indicator)}"></div>
            <div class="field"><label class="field-label">목적</label><textarea class="txt" id="ePurpose" rows="2">${esc(dr.purpose)}</textarea></div>
            <div class="field"><label class="field-label">주요내용</label><textarea class="txt" id="eDetail" rows="2" placeholder="과제의 주요 추진내용">${esc(dr.detail||"")}</textarea></div>
            <div class="row2">
              <div class="field"><label class="field-label">소요예산</label><input class="inp" id="eBudget" value="${esc(dr.budget)}"></div>
              <div class="field"><label class="field-label">추진근거</label><input class="inp" id="eBasis" value="${esc(dr.basis)}"></div>
            </div>
            <div class="field"><label class="field-label">투입인력</label>
              <div style="display:flex;flex-wrap:wrap;gap:6px" id="eOwners">${TEAM.map(t=>`<button class="chip ${dr.owners.includes(t.id)?"active":""}" data-eowner="${t.id}">${t.name}</button>`).join("")}</div></div>
            <label class="check-row"><input type="checkbox" id="eSep" ${dr.separate?"checked":""}> 행안부 데이터 평가 별도 운영 표시</label>
          </div>`}
        <div class="linked-wrap">
          <div class="linked-head"><span>추진현황 <em>(일일동향·업무일지 자동 연동)</em></span><span class="cnt-badge">${linked.length}건</span></div>
          ${linked.length===0?'<p class="empty">연동된 항목이 없습니다. ‘업무 입력’ 탭에서 등록하세요.</p>':
            `<table class="tbl"><thead><tr><th>일자</th><th>세부 내용</th><th>상태</th><th>투입인력</th><th></th></tr></thead><tbody>
              ${linked.map(e=>`<tr>
                <td>${e.date}</td><td style="text-align:left">${esc(e.content)}</td>
                <td><span class="status-tag ${statusClass(e.status)}">${e.status}</span></td>
                <td>${namesOf(e.owners)}</td><td><button class="del-btn" data-del="${e.id}">×</button></td></tr>`).join("")}
            </tbody></table>`}
        </div>`:""}
      </div>`;
    }).join("")}
    ${d.core.length===0?'<p class="empty" style="padding:14px">등록된 핵심과제가 없습니다. 아래 버튼으로 추가하세요.</p>':""}
    <button class="ghost-btn" id="addCore" style="font-size:12px;padding:6px 14px;color:var(--green)">＋ 핵심과제 추가</button>

    ${sectionTitle("후순위","후순위 과제 (별도 탭 · 연동)")}
    ${d.sub.map((c,i)=>{
      const linked=ebt[c.id]||[];
      return `<div class="sub-block" data-sblock="${c.id}">
        <div class="linked-head"><span style="font-weight:700;color:#2a3340"><span class="task-grip" draggable="true" data-sgrip="${c.id}" title="드래그하여 순서 변경">⠿</span> ${i+1}. ${esc(c.name)} <em style="font-weight:400;color:#8a93a0;font-style:normal">· ${namesOf(c.owners)}</em></span><span class="cnt-badge">${linked.length}건</span></div>
        ${linked.length>0?`<table class="tbl"><tbody>${linked.map(e=>`<tr>
            <td style="width:90px">${e.date}</td><td style="text-align:left">${esc(e.content)}</td>
            <td style="width:70px"><span class="status-tag ${statusClass(e.status)}">${e.status}</span></td>
            <td style="width:40px"><button class="del-btn" data-del="${e.id}">×</button></td></tr>`).join("")}</tbody></table>`:""}
      </div>`;
    }).join("")}
    ${d.sub.length===0?'<p class="empty" style="padding:10px">등록된 후순위 과제가 없습니다.</p>':""}
    <button class="ghost-btn" id="addSub" style="font-size:12px;padding:6px 14px;color:var(--green)">＋ 후순위 과제 추가</button>
    ${importPanelHTML("core")}
  </div>`;
}
function meta(label,v){ return `<div class="meta-item"><span class="meta-label">${label}</span><span class="meta-val">${esc(v)}</span></div>`; }
function bindCore(){
  bindImportPanel("core");
  if(!state.coreExpanded) state.coreExpanded=new Set();
  // 번호 자동 정리(순서대로 Ⅰ·Ⅱ… / 1·2…)
  const CROMAN=["Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ","Ⅺ","Ⅻ"];
  const renumber=()=>{ let ch=false; (state.data.core||[]).forEach((c,i)=>{ const n=CROMAN[i]||String(i+1); if(c.no!==n){c.no=n;ch=true;} }); (state.data.sub||[]).forEach((c,i)=>{ const n=String(i+1); if(c.no!==n){c.no=n;ch=true;} }); if(ch) persist(); };
  renumber();
  // 드래그 순서 변경
  let cdrag=null;
  document.querySelectorAll("[data-cgrip]").forEach(g=>g.addEventListener("dragstart",e=>{ cdrag={kind:"core",id:g.dataset.cgrip}; if(e.dataTransfer){ e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",g.dataset.cgrip);}catch(_){} } }));
  document.querySelectorAll("[data-sgrip]").forEach(g=>g.addEventListener("dragstart",e=>{ cdrag={kind:"sub",id:g.dataset.sgrip}; if(e.dataTransfer){ e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",g.dataset.sgrip);}catch(_){} } }));
  const wire=(sel, arrName, kind, dskey)=>{ document.querySelectorAll(sel).forEach(bl=>{ const tid=bl.dataset[dskey];
    bl.addEventListener("dragover",e=>{ if(cdrag&&cdrag.kind===kind){ e.preventDefault(); bl.classList.add("blk-dragover"); } });
    bl.addEventListener("dragleave",()=>bl.classList.remove("blk-dragover"));
    bl.addEventListener("drop",e=>{ bl.classList.remove("blk-dragover"); if(!cdrag||cdrag.kind!==kind) return; e.preventDefault(); const arr=state.data[arrName]; const from=arr.findIndex(c=>c.id===cdrag.id); const to=arr.findIndex(c=>c.id===tid); cdrag=null; if(from<0||to<0||from===to) return; const [m]=arr.splice(from,1); arr.splice(to,0,m); renumber(); persist(); rerender(); }); }); };
  wire("[data-cblock]","core","core","cblock");
  wire("[data-sblock]","sub","sub","sblock");
  // 블록 제목 클릭 → 펼침/접힘
  document.querySelectorAll("[data-ctoggle]").forEach(el=>el.onclick=(e)=>{
    if(e.target.closest("button,input,textarea,select,label")) return;
    const id=el.dataset.ctoggle;
    if(state.coreExpanded.has(id)) state.coreExpanded.delete(id); else state.coreExpanded.add(id);
    rerender();
  });
  document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{
    const c=state.data.core.find(x=>x.id===b.dataset.edit);
    state.coreExpanded.add(c.id);
    state.edit={ id:c.id, draft:clone(c) }; rerender();
  });
  if(state.edit.id){
    const dr=state.edit.draft;
    const sync=()=>{ dr.name=$("eName").value; dr.indicator=$("eInd").value; dr.purpose=$("ePurpose").value; dr.detail=($("eDetail")||{}).value||""; dr.budget=$("eBudget").value; dr.basis=$("eBasis").value; dr.separate=$("eSep").checked; };
    document.querySelectorAll("[data-eowner]").forEach(b=>b.onclick=()=>{ sync(); const id=b.dataset.eowner; dr.owners=dr.owners.includes(id)?dr.owners.filter(x=>x!==id):[...dr.owners,id]; rerender(); });
    const sv=$("saveCore"); if(sv) sv.onclick=()=>{ sync(); state.data.core=state.data.core.map(c=>c.id===state.edit.id?dr:c); persist(); state.edit={id:null,draft:null}; rerender(); };
    const cn=$("cancelCore"); if(cn) cn.onclick=()=>{ state.edit={id:null,draft:null}; rerender(); };
  }
  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{ state.data.entries=state.data.entries.filter(e=>e.id!==b.dataset.del); persist(); rerender(); });
  const ROMAN=["Ⅰ","Ⅱ","Ⅲ","Ⅳ","Ⅴ","Ⅵ","Ⅶ","Ⅷ","Ⅸ","Ⅹ"];
  const ac=$("addCore"); if(ac) ac.onclick=()=>{
    const nid="c"+Date.now().toString(36);
    const no=ROMAN[state.data.core.length]||String(state.data.core.length+1);
    state.data.core=[...state.data.core,{id:nid,no,name:"새 핵심과제",indicator:"",separate:false,purpose:"",detail:"",owners:[],budget:"",basis:""}];
    persist(); state.edit={id:nid,draft:clone(state.data.core[state.data.core.length-1])}; rerender();
  };
  const as=$("addSub"); if(as) as.onclick=()=>{
    const nid="s"+Date.now().toString(36);
    const name=prompt("후순위 과제명을 입력하세요."); if(!name) return;
    state.data.sub=[...state.data.sub,{id:nid,no:String(state.data.sub.length+1),name:name.trim(),owners:[]}];
    persist(); rerender();
  };
}
function directivesHTML(){
  const d=state.data;
  const block=(x)=>`<div class="dir-block" data-did="${esc(x.id)}">
    <div class="dir-block-top">
      <input type="date" class="inp" data-df="date" data-did="${esc(x.id)}" value="${esc(x.date||"")}" style="width:170px">
      <button class="del-btn" data-ddel="${esc(x.id)}" title="삭제">×</button>
    </div>
    <div class="field"><label class="field-label">지시 내용</label><textarea class="txt" data-df="content" data-did="${esc(x.id)}" rows="2" placeholder="">${esc(x.content||"")}</textarea></div>
    <div class="field"><label class="field-label">대응 내용</label><textarea class="txt" data-df="response" data-did="${esc(x.id)}" rows="2" placeholder="">${esc(x.response||"")}</textarea></div>
    <div class="field"><label class="field-label">투입인력</label><div style="display:flex;flex-wrap:wrap;gap:6px">${TEAM.map(t=>`<button class="chip ${(x.owners||[]).includes(t.id)?"active":""}" data-downer2="${esc(x.id)}|${t.id}">${esc(t.name)}</button>`).join("")}</div></div>
  </div>`;
  return `<div class="view">
    ${sectionTitle("지시사항","시장·부시장·부서장 지시사항 관리 — 항목별 블록")}
    ${DIRECTIVE_GROUPS.map(g=>{ const items=(d.directives||[]).filter(x=>dirNormGroup(x.group)===g);
      return `<div class="card" style="margin-bottom:14px">
        <h3 class="card-h">${g} <span class="cnt-badge">${items.length}</span></h3>
        ${items.length===0?'<p class="empty">등록된 지시사항이 없습니다. 아래 버튼으로 추가하세요.</p>':items.map(block).join("")}
        <button class="ghost-btn" data-dadd="${g}" style="font-size:12px;padding:6px 14px;color:var(--green);margin-top:6px">＋ ${g} 지시사항 추가</button>
      </div>`; }).join("")}
    ${importPanelHTML("directives")}
  </div>`;
}
function bindDirectives(){
  bindImportPanel("directives");
  const find=(id)=>(state.data.directives||[]).find(x=>x.id===id);
  document.querySelectorAll("[data-df]").forEach(el=>{ const save=()=>{ const x=find(el.dataset.did); if(!x)return; x[el.dataset.df]=el.value; persist(); }; el.onchange=save; el.onblur=save; });
  document.querySelectorAll("[data-downer2]").forEach(b=>b.onclick=()=>{ const i=b.dataset.downer2.indexOf("|"); const id=b.dataset.downer2.slice(0,i), oid=b.dataset.downer2.slice(i+1); const x=find(id); if(!x)return; x.owners=x.owners||[]; x.owners=x.owners.includes(oid)?x.owners.filter(o=>o!==oid):[...x.owners,oid]; persist(); rerender(); });
  document.querySelectorAll("[data-ddel]").forEach(b=>b.onclick=()=>{ if(confirm("이 지시사항을 삭제할까요?")){ state.data.directives=(state.data.directives||[]).filter(x=>x.id!==b.dataset.ddel); persist(); rerender(); } });
  document.querySelectorAll("[data-dadd]").forEach(b=>b.onclick=()=>{ const g=b.dataset.dadd; const today=localDateISO(new Date()); state.data.directives=[...(state.data.directives||[]), {id:uid(), group:g, date:today, content:"", response:"", owners:[]}]; persist(); rerender(); });
}
function rpKey(){ return state.rpMonth || new Date().toISOString().slice(0,7); }
function rpLoad(){ const v=loadGlobal("bigdata:monthlyLog", {}); return (v&&typeof v==="object"&&!Array.isArray(v))?v:{}; }
function rpSave(o){ saveGlobal("bigdata:monthlyLog", o); }
function rpMonth(mk){ const all=rpLoad(); const m=all[mk]||{}; return { todos:m.todos||[], dailies:m.dailies||[], scheds:m.scheds||[], works:m.works||[], memo:m.memo||"" }; }
function rpSetMonth(mk, data){ const all=rpLoad(); all[mk]=data; rpSave(all); }
function rpMonths(){ const all=rpLoad(); const s=new Set(Object.keys(all)); s.add(new Date().toISOString().slice(0,7)); return [...s].sort().reverse(); }
function rpArchive(kind, item){
  const mk=(item.date||localDateISO(new Date())).slice(0,7);
  const all=rpLoad(); const m=all[mk]||{todos:[],dailies:[],scheds:[],works:[],memo:""};
  m[kind]=m[kind]||[];
  if(!m[kind].some(x=>x.id===item.id)) m[kind].push(item);
  all[mk]=m; rpSave(all);
}
function rpUnarchive(kind, id, mk){ const all=rpLoad(); const m=all[mk]; if(!m||!m[kind]) return; m[kind]=m[kind].filter(x=>x.id!==id); rpSave(all); }
function rpWeeksHTML(mk){
  const M=rpMonth(mk);
  // 완료 일정을 주(월~금) 단위로 묶어 표시
  const DOWK=["월","화","수","목","금"];
  const wkMap={};
  (M.scheds||[]).forEach(it=>{ const d=it.date||mk+"-01"; const mon=weekMondayOf(d); const key=localDateISO(mon);
    (wkMap[key]=wkMap[key]||[]).push(it); });
  const wkKeys=Object.keys(wkMap).sort().reverse();
  const weeksHTML = wkKeys.length ? wkKeys.map(key=>{
    const mon=new Date(key+"T00:00:00");
    const fri=new Date(mon); fri.setDate(mon.getDate()+4);
    const sun=new Date(mon); sun.setDate(mon.getDate()+6);
    const wom=Math.ceil(mon.getDate()/7);
    const items=wkMap[key];
    const isThis = key===localDateISO(weekMondayOf());
    const byDay=[[],[],[],[],[]]; const weekend=[];
    items.forEach(it=>{ const d=new Date((it.date||key)+"T00:00:00"); const di=(d.getDay()+6)%7;
      if(di<5) byDay[di].push(it); else weekend.push(it); });
    const cell=(it)=>`<div class="rp-wchip" title="${esc(it.text||"")} · ${esc(it.date||"")}"><b>${esc(it.text||"(제목 없음)")}</b><button class="rp-wchip-x" data-rpdel="scheds::${it.id}" title="이 기록 삭제">×</button></div>`;
    return `<div class="rp-week">
      <div class="rp-week-h"><span class="rp-week-badge${isThis?" now":""}">${isThis?"이번 주":(mon.getMonth()+1)+"월 "+wom+"주"}</span><span class="rp-week-range">${mon.getFullYear()}. ${mon.getMonth()+1}. ${mon.getDate()} ~ ${fri.getMonth()+1}. ${fri.getDate()}</span><span class="rp-week-cnt">${items.length}건</span></div>
      <div class="rp-wgrid">
        ${DOWK.map((dl,di)=>{ const dd=new Date(mon); dd.setDate(mon.getDate()+di);
          return `<div class="rp-wcol${byDay[di].length?" has":""}">
            <div class="rp-wcol-h"><b>${dl}</b><span>${dd.getMonth()+1}/${dd.getDate()}</span>${byDay[di].length?`<em>${byDay[di].length}</em>`:""}</div>
            <div class="rp-wcol-list">${byDay[di].length?byDay[di].map(cell).join(""):`<div class="rp-wempty">-</div>`}</div>
          </div>`; }).join("")}
      </div>
      ${weekend.length?`<div class="rp-weekend"><b>토·일</b><div class="rp-wcol-list wknd">${weekend.map(cell).join("")}</div></div>`:""}
    </div>`;
  }).join("") : `<div class="rp-empty">일정을 완료 처리하면 주별로 정리되어 쌓입니다.<br>일정 수정창의 「✔ 완료(월간기록)」 또는 등록 시 「📋 월간업무에 기록」 체크</div>`;

  return weeksHTML;
}
function reportHTML(){
  const mk=rpKey(); const [yy,mm]=mk.split("-");
  const M=rpMonth(mk);
  const months=rpMonths();
  const cnt=M.todos.length+M.dailies.length+M.scheds.length+M.works.length;
  const rpNotes=(loadNotes()||[]).filter(n=>{ const t=n.created||n.updated||0; if(!t) return false; const d=new Date(t); const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); return k===mk; }).sort((a,b)=>(b.created||b.updated||0)-(a.created||a.updated||0));
  const chip=(items, kind, ico, empty)=> items.length
    ? `<div class="rp-chips">${items.map(it=>`<div class="rp-chip" title="${esc(it.text||it.title||"")}${it.date?` · ${it.date}`:""}">
        <span class="rp-chip-ico">${ico}</span>
        <b>${esc((it.text||it.title||"(제목 없음)"))}</b>
        ${it.date?`<span class="rp-chip-d">${esc(it.date.slice(5))}</span>`:""}
        <button class="rp-chip-x" data-rpdel="${kind}::${it.id}" title="이 기록 삭제">×</button>
      </div>`).join("")}</div>`
    : `<div class="rp-empty">${empty}</div>`;

  const weeksHTML=rpWeeksHTML(mk);

  return `<div class="view">
    ${sectionTitle("업무기록",`업무기록 — ${yy}년 ${Number(mm)}월`)}

    <div class="card" style="margin:0 0 12px;padding:8px 14px;display:flex;align-items:center;gap:8px">
      <span class="hint-sm" style="font-weight:700;color:#5b6472;flex:0 0 auto">🔎 검색</span>
      <input id="rpSearch" class="inp" placeholder="업무기록·메모 내용/날짜로 찾기" style="flex:1">
      <button class="ghost-btn" id="rpSearchClear" style="font-size:11.5px;padding:5px 10px;color:#8a93a0">지움</button>
    </div>

    <div class="card" style="margin:0 0 12px;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <span class="hint-sm" style="font-weight:700;color:#5b6472;flex:0 0 auto">📅 월 선택</span>
      <button class="ghost-btn" data-rpstep="-1" style="padding:4px 10px;font-size:13px" title="이전 달">◀</button>
      <b style="font-size:14px;color:#15212e;min-width:76px;text-align:center">${yy}. ${Number(mm)}월</b>
      <button class="ghost-btn" data-rpstep="1" style="padding:4px 10px;font-size:13px" title="다음 달">▶</button>
      <div style="display:flex;gap:5px;flex-wrap:wrap;flex:1">
        ${months.map(k=>{ const [y2,m2]=k.split("-"); const c=rpMonth(k); const n=c.todos.length+c.dailies.length+c.scheds.length+c.works.length;
          return `<button class="hist-chip ${k===mk?"active":""}" data-rpmonth="${k}">${y2}.${Number(m2)}월${n?` <b>${n}</b>`:""}</button>`;}).join("")}
      </div>
      <button class="ghost-btn" id="rpExport" style="font-size:11.5px;padding:5px 12px;color:#1c5d99">⧉ 복사</button>
      <button class="ghost-btn" id="rpMd" style="font-size:11.5px;padding:5px 12px;color:#2b8a3e">⬇ 보고서(.md)</button>
    </div>

    <div class="rp-box">
      <div class="rp-box-h"><b>📝 메모목록 </b><span>${rpNotes.length}</span></div>
      ${rpNotes.length ? `<div class="rp-chips">${rpNotes.map(n=>{ const dd=new Date(n.created||n.updated||Date.now()); const ds=(dd.getMonth()+1)+"/"+dd.getDate(); const label=(n.title&&n.title.trim())?n.title:(n.body||"(내용 없음)"); return `<div class="rp-chip rp-note-item" data-gonote="${esc(n.id)}" title="${esc((n.title||"")+" "+(n.body||""))}" style="cursor:pointer;background:#eaf4fd;border-color:#bcdcf5;color:#1c5d99"><span class="rp-chip-ico">📝</span><b>${esc(label.slice(0,40))}</b><span class="rp-chip-d">${ds}</span></div>`; }).join("")}</div>` : `<div class="rp-empty">대시보드 「급한 메모」나 메모장에 적으면 이 달 기록에 함께 표시됩니다.</div>`}
    </div>

    <div class="rp-box" style="margin-top:12px">
      <div class="rp-box-h"><b>📌 주간 완료 업무</b><span>${M.scheds.length}</span>
        <span class="hint-sm" style="margin-left:6px;font-weight:400">완료 처리한 일정이 <b>주(週)별 월~금</b>으로 정리됩니다</span>
      </div>
      ${weeksHTML}
    </div>

    <div class="rp-box" style="margin-top:12px">
      <div class="rp-box-h"><b>📝 월간 총평·특이사항</b></div>
      <textarea class="rp-memo" id="rpMemo" rows="3" placeholder="이 달의 성과·문제점·다음 달 계획을 개조식으로 기록하세요.">${esc(M.memo||"")}</textarea>
    </div>

    <div class="rp-summary">이 달 메모 <b>${rpNotes.length}</b> · 완료 일정 <b>${M.scheds.length}</b>건 · 대시보드·메모장과 자동 연동됩니다.</div>
  </div>`;
}
function bindReport(){
  document.querySelectorAll("[data-rpmonth]").forEach(b=>b.onclick=()=>{ state.rpMonth=b.dataset.rpmonth; rerender(); });
  document.querySelectorAll("[data-rpstep]").forEach(b=>b.onclick=()=>{ const [y,mo]=rpKey().split("-").map(Number); const d=new Date(y,(mo-1)+Number(b.dataset.rpstep),1); state.rpMonth=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); rerender(); });
  // 메모 칩 클릭 → 메모장 탭으로 이동
  document.querySelectorAll("[data-gonote]").forEach(x=>x.onclick=()=>{ state.tab="notepad"; rerender(); });
  // 업무기록 검색 (현재 화면 즉시 필터 · 재렌더 없이 포커스 유지)
  (function(){ const si=$("rpSearch"); if(!si) return;
    const run=()=>{ const q=(si.value||"").toLowerCase().trim();
      document.querySelectorAll(".rp-box .rp-chip, .rp-box .rp-wchip").forEach(el=>{ el.style.display=(!q||(el.textContent||"").toLowerCase().includes(q))?"":"none"; });
      document.querySelectorAll(".rp-week").forEach(wk=>{ const any=[...wk.querySelectorAll(".rp-wchip")].some(c=>c.style.display!=="none"); wk.style.display=(!q||any)?"":"none"; });
    };
    si.oninput=run; si.onkeydown=(e)=>e.stopPropagation();
    const cl=$("rpSearchClear"); if(cl) cl.onclick=()=>{ si.value=""; run(); si.focus(); };
  })();
  const mk=rpKey();
  // 기록 삭제
  document.querySelectorAll("[data-rpdel]").forEach(x=>x.onclick=()=>{ const [kind,id]=x.dataset.rpdel.split("::");
    if(!confirm("이 기록을 이 달에서 삭제할까요?")) return; rpUnarchive(kind,id,mk); rerender(); });
  // 추진실적 추가
  const wa=$("rpWorkAdd"); if(wa) wa.onclick=()=>{ const t=prompt("추진실적을 입력하세요. (예: AI혁신학교 2기 운영계획 수립·보고)"); if(t===null) return; const text=(t||"").trim(); if(!text) return;
    const M=rpMonth(mk); M.works.push({id:"w_"+uid(), text, date:localDateISO(new Date())}); rpSetMonth(mk,M); rerender(); };
  // 총평 저장
  const memo=$("rpMemo"); if(memo){ memo.onblur=()=>{ const M=rpMonth(mk); M.memo=memo.value; rpSetMonth(mk,M); }; memo.onkeydown=(e)=>e.stopPropagation(); }
  // 복사·내보내기
  const txt=()=>{ const M=rpMonth(mk); const [y,m]=mk.split("-");
    const L=[`□ ${y}년 ${Number(m)}월 업무기록`,""];
    if(M.works.length){ L.push("○ 추진실적"); M.works.forEach(w=>L.push(`  - ${w.text}`)); L.push(""); }
    if(M.todos.length){ L.push("○ 완료한 TO-DO"); M.todos.forEach(t=>L.push(`  - ${t.text}${t.date?` (${t.date})`:""}`)); L.push(""); }
    if(M.dailies.length){ L.push("○ 일일동향 (완료)"); M.dailies.forEach(d=>L.push(`  - ${d.text}${d.date?` (${d.date})`:""}`)); L.push(""); }
    if(M.scheds.length){ L.push("○ 주간 완료 업무");
      const wm={}; M.scheds.forEach(x=>{ const key=localDateISO(weekMondayOf(x.date||(mk+"-01"))); (wm[key]=wm[key]||[]).push(x); });
      Object.keys(wm).sort().forEach(key=>{ const mo=new Date(key+"T00:00:00"); const fr=new Date(mo); fr.setDate(mo.getDate()+4);
        L.push(`  · ${mo.getMonth()+1}월 ${Math.ceil(mo.getDate()/7)}주 (${mo.getMonth()+1}.${mo.getDate()}~${fr.getMonth()+1}.${fr.getDate()})`);
        wm[key].sort((a,b)=>String(a.date||"").localeCompare(String(b.date||""))).forEach(x=>L.push(`    - ${x.text}${x.date?` (${x.date.slice(5)})`:""}`)); });
      L.push(""); }
    if(M.memo) { L.push("○ 총평·특이사항"); String(M.memo).split("\n").forEach(x=>L.push(`  - ${x}`)); }
    return L.join("\n");
  };
  const cp=$("rpExport"); if(cp) cp.onclick=async()=>{ try{ await navigator.clipboard.writeText(txt()); cp.textContent="✓ 복사됨"; setTimeout(()=>cp.textContent="⧉ 복사",1400); }catch(e){ const ta=document.createElement("textarea"); ta.value=txt(); document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } };
  const md=$("rpMd"); if(md) md.onclick=()=>{ const blob=new Blob(["\ufeff"+txt()],{type:"text/markdown;charset=utf-8"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`${mk}_월간업무기록.md`; a.click(); };
}
function teamSummary(){
  let lead=0,expert=0,staff=0;
  TEAM.forEach(t=>{ const tt=t.title||""; if(tt.includes("팀장"))lead++; else if(tt.includes("전문관"))expert++; else staff++; });
  const parts=[]; if(lead)parts.push(`팀장 ${lead}명`); if(expert)parts.push(`전문관 ${expert}명`); if(staff)parts.push(`주무관 ${staff}명`);
  return parts.join(", ");
}
function historyHTML(){
  const months=state.months;
  return `<div class="view">
    ${sectionTitle("이력","월별 보고 이력 조회")}
    ${months.length===0?'<div class="card"><p class="empty">저장된 월간보고가 없습니다. 업무를 입력하면 자동 저장됩니다.</p></div>':
      `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
        ${months.map(mk=>{const [y,mo]=mk.split("-");return `<button class="hist-card ${mk===state.month?"active":""}" data-month="${mk}">
          <span style="font-size:26px;font-weight:800;color:#1c5d99">${Number(mo)}월</span>
          <span style="font-size:13px;color:#5b6472">${y}년</span>
          <span style="font-size:11.5px;color:#1c5d99;margin-top:6px">열람 / 출력 →</span></button>`;}).join("")}
      </div>`}
  </div>`;
}
function bindHistory(){
  document.querySelectorAll("[data-month]").forEach(b=>b.onclick=()=>{ state.np2Month=b.dataset.month; state.tab="notepad"; render(); });
}
function teamDocsPanelHTML(id){
  const t=TEAM.find(x=>x.id===id); if(!t) return "";
  const memo=(loadGlobal("bigdata:teamMemo",{})||{})[id]||"";
  return `<div class="card" data-tdrop="${id}" style="margin-top:14px;border-top:3px solid ${colorOf(id)}">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <b style="font-size:14px">📁 ${esc(t.name)} — 주요 자료</b>
      <span class="hint-sm">메모는 칸을 벗어나면 자동 저장 · 파일(한글·엑셀 등)은 이 브라우저(부서별)에 저장</span>
      <button class="ghost-btn" id="tmdAdd" style="margin-left:auto;padding:5px 12px;color:var(--green);font-weight:700">＋ 파일 추가</button>
      <input type="file" id="tmdFile" multiple style="display:none">
      <button class="tt-ic" id="tmdClose" title="닫기">✕</button>
    </div>
    <textarea class="txt" id="tmdMemo" rows="3" placeholder="이 팀원 관련 주요 메모 (담당업무 특이사항·인수인계 참고 등)" style="margin-top:10px">${esc(memo)}</textarea>
    <div id="tmdList" style="margin-top:8px"><p class="empty">불러오는 중…</p></div>
  </div>`;
}
function workbLoad(){ const v=loadGlobal("bigdata:workBoard",null); return Array.isArray(v)?v:[]; }
function workbSave(a){ saveGlobal("bigdata:workBoard",a); }
function wmLoad(){ const v=loadGlobal("bigdata:workMemos",null); return Array.isArray(v)?v:[]; }
function wmSave(a){ saveGlobal("bigdata:workMemos",a); }
function _wmReadFile(f){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(new Error("파일 읽기 실패")); r.readAsDataURL(f); }); }
function workBoardHTML(){
  const list=workbLoad();
  const cards=list.map(c=>{ const col=c.color||"#2b6cb0"; const id=esc(c.id);
    return `<div class="card wb-card" data-wbid="${id}" style="padding:0;border-top:4px solid ${col};display:flex;flex-direction:column">
      <div style="display:flex;align-items:center;gap:6px;padding:8px 10px 4px">
        <span class="wbdrag" data-wbdrag="${id}" draggable="true" title="드래그해 순서 이동" style="cursor:grab;color:#c3ccd6;font-size:14px;flex:0 0 auto">⠿</span>
        <button class="ghost-btn" data-wbmove="${id}|-1" title="앞으로 이동" style="padding:1px 5px;font-size:11px;flex:0 0 auto">◀</button>
        <button class="ghost-btn" data-wbmove="${id}|1" title="뒤로 이동" style="padding:1px 5px;font-size:11px;flex:0 0 auto">▶</button>
        <input class="inp" data-wbedit="${id}|title" value="${esc(c.title||"")}" placeholder="제목" onkeydown="event.stopPropagation()" style="flex:1;font-weight:800;border:none;border-bottom:1px solid var(--line);border-radius:0;padding:3px 2px;font-size:13.5px">
        <button class="wbcolor" data-wbcolor="${id}" title="색상 라벨(클릭해 변경)" style="width:18px;height:18px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.15);background:${col};cursor:pointer;flex:0 0 auto"></button>
        <button class="ghost-btn" data-wbdel="${id}" title="삭제" style="color:#c0392b;padding:2px 6px;flex:0 0 auto">×</button>
      </div>
      <textarea class="txt" data-wbedit="${id}|content" placeholder="내용/메모" onkeydown="event.stopPropagation()" style="border:none;border-radius:0;margin:0;min-height:82px;resize:vertical;font-size:12.5px;color:#3a4450">${esc(c.content||"")}</textarea>
      ${(()=>{ const ams=wmLoad().filter(m=>m.cardId===c.id); if(!ams.length) return ""; return `<div style="display:flex;flex-direction:column;gap:3px;padding:5px 8px 8px;border-top:1px dashed var(--line)">`+ams.map(m=>{ const p=(m.date||"").split("-"); const dl=p.length===3?`${Number(p[1])}/${Number(p[2])}`:""; const t=((m.content||"").split("\n")[0]||"(내용 없음)"); const fn=(m.files||[]).length; const open=state.wmOpenChip===m.id; return `<div style="display:flex;align-items:center;gap:5px;font-size:11.5px;background:${open?"#eef6ff":"#f7fafd"};border:1px solid ${open?"#bcdcf5":"#e3ecf5"};border-radius:6px;padding:3px 7px"><span data-wmdragchip="${esc(m.id)}" draggable="true" title="드래그해 다른 카드/아래 풀로 이동" style="cursor:grab;color:#c3ccd6;flex:0 0 auto">⠿</span><span data-wmopen="${esc(m.id)}" title="${open?"클릭해 접기":"클릭해 펼쳐보기"}" style="display:flex;align-items:center;gap:5px;flex:1;min-width:0;cursor:pointer"><span style="color:#1c5d99;font-weight:700;flex:0 0 auto">📅${dl}</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${esc(m.color||"#3a4450")}">${esc(t)}</span>${fn?`<span style="color:#8a93a0;flex:0 0 auto">📎${fn}</span>`:""}<span style="color:#b7bfc9;flex:0 0 auto">${open?"▴":"▾"}</span></span><b data-wmdetach="${esc(m.id)}" title="아래 블럭 풀로 되돌리기" style="cursor:pointer;color:#c0392b;flex:0 0 auto">×</b></div>${open?`<div style="border:1px solid #dbe7f3;border-radius:8px;overflow:hidden;background:#fff"><textarea class="txt" data-wmedit="${esc(m.id)}" onkeydown="event.stopPropagation()" style="border:none;border-radius:0;margin:0;width:100%;min-height:90px;resize:vertical;font-size:${Number(m.size)||15}px;color:${esc(m.color||"#15212e")};line-height:1.6">${esc(m.content||"")}</textarea><div style="display:flex;align-items:flex-start;gap:6px;padding:3px 8px 6px;border-top:1px dashed var(--line)"><button class="ghost-btn" data-wmaddfile="${esc(m.id)}" title="파일 추가" style="font-size:11px;padding:1px 6px;color:#1c5d99;flex:0 0 auto">📎</button><div data-wmfiles="${esc(m.id)}" style="display:flex;flex-direction:column;gap:2px;flex:1;font-size:10.5px"></div></div></div>`:""}`; }).join("")+`</div>`; })()}
    </div>`; }).join("");
  return `<div class="view">
    ${sectionTitle("업무관리","업무관리 — 업무 카드 보드")}
    <div class="card" style="margin-bottom:12px;padding:10px 12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <input id="wbNewTitle" class="inp" placeholder="새 업무 카드 제목" onkeydown="event.stopPropagation()" style="flex:1;min-width:180px">
      <button class="cta" id="wbAdd">＋ 카드 추가</button>
    </div>
    <div id="wbGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;align-items:start">${cards||'<div class="rp-empty">카드가 없습니다. 위에서 추가하세요.</div>'}</div>

    <div class="card" id="wmEditorCard" style="margin-top:16px;padding:12px 14px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
        <b style="font-size:14px;color:#15212e">✍ 큰 메모장</b>
        <span class="hint-sm" style="color:#8a93a0">저장하면 아래에 <b>오늘 날짜 블럭</b>으로 쌓입니다</span>
        <span style="margin-left:auto"></span>
        <span class="hint-sm" style="font-weight:700;color:#5b6472">글자크기</span>
        <div class="seg-wrap">${WM_SIZES.map(o=>`<button type="button" class="seg ${(state.wmSize||15)===o.v?"active":""}" data-wmsize="${o.v}">${o.l}</button>`).join("")}</div>
        <span class="hint-sm" style="font-weight:700;color:#5b6472">글씨색</span>
        <div style="display:flex;gap:5px">${EVT_PALETTE.map(c=>`<button type="button" data-wmcolor="${c}" title="${c}" style="width:20px;height:20px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.18);background:${c};cursor:pointer;${(state.wmColor||"#15212e").toLowerCase()===c?"outline:2px solid #111;outline-offset:1px":""}"></button>`).join("")}</div>
      </div>
      <textarea id="wmEditor" class="txt" placeholder="여기에 크게 메모하세요. 저장을 누르면 오늘 날짜 블럭으로 아래에 저장됩니다." onkeydown="event.stopPropagation()" style="width:100%;min-height:240px;resize:vertical;font-size:${state.wmSize||15}px;color:${esc(state.wmColor||"#15212e")};line-height:1.7">${esc(state.wmDraft||"")}</textarea>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px">
        <input type="file" id="wmFileInp" multiple style="display:none">
        <button class="ghost-btn" id="wmFileBtn" style="font-size:12px;padding:5px 11px;color:#1c5d99">📎 파일 선택</button>
        <div id="wmPendList" style="display:flex;gap:6px;flex-wrap:wrap;flex:1;font-size:11.5px;color:#5b6472"></div>
        <button class="cta" id="wmSaveBtn">💾 저장 (오늘 블럭)</button>
      </div>
    </div>

    <div style="margin-top:14px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <b style="font-size:14px;color:#15212e">📚 저장된 메모 블럭</b>
        <span class="hint-sm" style="color:#8a93a0">일자별 · <b>⠿드래그로 위 업무 카드에 넣기</b> · 블럭에서 바로 수정</span>
      </div>
      <div id="wmPool" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;align-items:start;min-height:60px">
        ${(()=>{ const ms=wmLoad().filter(m=>!m.cardId); if(!ms.length) return '<div class="rp-empty" style="grid-column:1/-1">저장된 메모가 없습니다. 위 메모장에 쓰고 저장을 누르세요.</div>'; return ms.map(mo=>{ const id=esc(mo.id); const p=(mo.date||"").split("-"); const dl=(p.length===3)?`${Number(p[1])}/${Number(p[2])}`:esc(mo.date||""); return `<div class="card" data-wmblock="${id}" style="padding:0;border-left:3px solid ${esc(mo.color||"#15212e")};display:flex;flex-direction:column">
          <div style="display:flex;align-items:center;gap:4px;padding:3px 6px 1px">
            <span data-wmdrag="${id}" draggable="true" title="드래그해 이동" style="cursor:grab;color:#c3ccd6;font-size:14px;flex:0 0 auto">⠿</span>
            <span style="background:#eaf4fd;border:1px solid #bcdcf5;color:#1c5d99;border-radius:999px;padding:1px 9px;font-size:11px;font-weight:700;flex:0 0 auto">📅 ${dl}</span>
            <span style="flex:1"></span>
            <button class="ghost-btn" data-wmaddfile="${id}" title="이 블럭에 파일 추가" style="font-size:11px;padding:2px 7px;color:#1c5d99;flex:0 0 auto">📎</button>
            <button class="ghost-btn" data-wmdel="${id}" title="블럭 삭제" style="color:#c0392b;padding:2px 6px;flex:0 0 auto">×</button>
          </div>
          <textarea class="txt" data-wmedit="${id}" onkeydown="event.stopPropagation()" style="border:none;border-radius:0;margin:0;min-height:32px;padding:4px 8px;resize:vertical;font-size:12px;color:${esc(mo.color||"#15212e")};line-height:1.5">${esc(mo.content||"")}</textarea>
          <div data-wmfiles="${id}" style="display:flex;flex-direction:column;gap:3px;padding:2px 8px 5px;font-size:10.5px"></div>
        </div>`; }).join(""); })()}
      </div>
    </div>
    <input type="file" id="wmBlockFileInp" multiple style="display:none">
  </div>`;
}
function bindWorkBoard(){
  const debounce=(fn,ms)=>{ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; };
  let cache=workbLoad();
  const saveDeb=debounce(()=>workbSave(cache),400);
  document.querySelectorAll("[data-wbedit]").forEach(el=>{
    el.addEventListener("input",()=>{ const [id,f]=el.dataset.wbedit.split("|"); const it=cache.find(x=>x.id===id); if(it){ it[f]=el.value; saveDeb(); } });
    el.addEventListener("change",()=>workbSave(cache));
  });
  document.querySelectorAll("[data-wbcolor]").forEach(b=>b.onclick=()=>{ const id=b.dataset.wbcolor; const a=workbLoad(); const it=a.find(x=>x.id===id); if(it){ const i=EVT_PALETTE.indexOf(it.color); it.color=EVT_PALETTE[(i+1)%EVT_PALETTE.length]; workbSave(a); b.style.background=it.color; const card=document.querySelector(`[data-wbid="${id}"]`); if(card) card.style.borderTopColor=it.color; const c2=cache.find(x=>x.id===id); if(c2) c2.color=it.color; } });
  document.querySelectorAll("[data-wbdel]").forEach(b=>b.onclick=()=>{ const id=b.dataset.wbdel; if(!confirm("이 카드를 삭제할까요?")) return; workbSave(workbLoad().filter(x=>x.id!==id)); rerender(); });
  const add=$("wbAdd"); if(add) add.onclick=()=>{ const t=($("wbNewTitle")||{}).value||""; const a=workbLoad(); a.push({id:"wb_"+uid(), title:t.trim(), content:"", color:EVT_PALETTE[1]||"#2b6cb0"}); workbSave(a); rerender(); };
  const nt=$("wbNewTitle"); if(nt) nt.onkeydown=(e)=>{ e.stopPropagation(); if(e.key==="Enter"){ const a=$("wbAdd"); if(a) a.click(); } };
  // ◀▶ 버튼으로 순서 이동(터치·모든 기기)
  document.querySelectorAll("[data-wbmove]").forEach(b=>b.onclick=()=>{ const [id,dir]=b.dataset.wbmove.split("|"); const a=workbLoad(); const i=a.findIndex(x=>x.id===id); const ni=i+Number(dir); if(i>-1&&ni>=0&&ni<a.length){ const [mv]=a.splice(i,1); a.splice(ni,0,mv); workbSave(a); rerender(); } });
  // 카드 순서 드래그(마우스)
  let _wbDrag=null;
  document.querySelectorAll("[data-wbdrag]").forEach(h=>{ h.addEventListener("dragstart",e=>{ _wbDrag=h.dataset.wbdrag; e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",_wbDrag);}catch(_){}}); h.addEventListener("dragend",()=>{_wbDrag=null;}); });
  document.querySelectorAll("[data-wbid]").forEach(card=>{ card.addEventListener("dragover",e=>{ if(_wbDrag||_wmDrag){ e.preventDefault(); card.style.outline=_wmDrag?"2px dashed #2b8a3e":"2px dashed #1c5d99"; }}); card.addEventListener("dragleave",()=>{ if(_wbDrag) card.style.outline=""; }); card.addEventListener("drop",e=>{ if(_wmDrag){ e.preventDefault(); const a=wmLoad(); const it=a.find(x=>x.id===_wmDrag); if(it){ it.cardId=card.dataset.wbid; wmSave(a); } _wmDrag=null; card.style.outline=""; rerender(); return; } if(_wbDrag){ e.preventDefault(); const tid=card.dataset.wbid; if(tid&&tid!==_wbDrag){ const a=workbLoad(); const f=a.findIndex(x=>x.id===_wbDrag), to=a.findIndex(x=>x.id===tid); if(f>-1&&to>-1){ const [mv]=a.splice(f,1); a.splice(to,0,mv); workbSave(a); } } _wbDrag=null; card.style.outline=""; rerender(); }}); });

  // ===== 큰 메모장 · 일자별 메모 블럭 =====
  if(state.wmSize==null) state.wmSize=15;
  if(!state.wmColor) state.wmColor="#15212e";
  const ed=$("wmEditor"); if(ed){ ed.addEventListener("input",()=>{ state.wmDraft=ed.value; }); }
  document.querySelectorAll("[data-wmsize]").forEach(b=>b.onclick=()=>{ state.wmSize=Number(b.dataset.wmsize)||15; const e2=$("wmEditor"); if(e2) e2.style.fontSize=state.wmSize+"px"; document.querySelectorAll("[data-wmsize]").forEach(x=>x.classList.toggle("active",x===b)); });
  document.querySelectorAll("[data-wmcolor]").forEach(b=>b.onclick=()=>{ state.wmColor=b.dataset.wmcolor; const e2=$("wmEditor"); if(e2) e2.style.color=state.wmColor; document.querySelectorAll("[data-wmcolor]").forEach(x=>{x.style.outline="none";}); b.style.outline="2px solid #111"; b.style.outlineOffset="1px"; });
  const wmPendRender=()=>{ const box=$("wmPendList"); if(!box) return; box.innerHTML=_wmPendFiles.length?_wmPendFiles.map((f,i)=>`<span style="background:#f4f7fb;border:1px solid var(--line);border-radius:6px;padding:2px 8px">📄 ${esc(f.name)} <b data-wmpendx="${i}" style="cursor:pointer;color:#c0392b">×</b></span>`).join(""):'<span style="color:#b7bfc9">파일을 이 카드에 끌어다 놓거나 「📎 파일 선택」</span>';
    box.querySelectorAll("[data-wmpendx]").forEach(x=>x.onclick=()=>{ _wmPendFiles.splice(Number(x.dataset.wmpendx),1); wmPendRender(); }); };
  const wfb=$("wmFileBtn"), wfi=$("wmFileInp"); if(wfb&&wfi){ wfb.onclick=()=>wfi.click(); wfi.onchange=()=>{ Array.from(wfi.files||[]).forEach(f=>_wmPendFiles.push(f)); wfi.value=""; wmPendRender(); };
  const edc=$("wmEditorCard"); if(edc){
    ["dragenter","dragover"].forEach(ev=>edc.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); edc.style.outline="2px dashed #1c5d99"; } }));
    edc.addEventListener("dragleave",()=>{ edc.style.outline=""; });
    edc.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); edc.style.outline=""; Array.from(e.dataTransfer.files).forEach(f=>_wmPendFiles.push(f)); wmPendRender(); } });
  } }
  wmPendRender();
  const wmsv=$("wmSaveBtn"); if(wmsv) wmsv.onclick=async()=>{
    const content=((($("wmEditor")||{}).value)||"").trim();
    if(!content && !_wmPendFiles.length){ alert("메모 내용을 입력하거나 파일을 선택하세요."); return; }
    const blk={id:"wm_"+uid(), date:localDateISO(new Date()), content, color:state.wmColor||"#15212e", size:state.wmSize||15, files:[], created:Date.now()};
    for(const f of _wmPendFiles){ if(f.size>30*1024*1024){ alert(esc(f.name)+" — 30MB 초과로 제외했습니다."); continue; }
      try{ const dataUrl=await _wmReadFile(f); const fid="wmf_"+uid(); await FileDB.put({id:fid, ws:wsCurrent(), folder:"[업무카드메모]", memoId:blk.id, name:f.name, type:f.type, size:f.size, dataUrl, addedAt:Date.now()}); blk.files.push({id:fid,name:f.name}); }
      catch(e){ alert("파일 저장 실패: "+(e.message||e)); } }
    const a=wmLoad(); a.unshift(blk); wmSave(a); state.wmDraft=""; _wmPendFiles=[]; rerender();
  };
  let wmCache=wmLoad();
  const wmSaveDeb=debounce(()=>wmSave(wmCache),400);
  document.querySelectorAll("[data-wmedit]").forEach(el=>{ el.addEventListener("input",()=>{ const it=wmCache.find(x=>x.id===el.dataset.wmedit); if(it){ it.content=el.value; wmSaveDeb(); } }); el.addEventListener("change",()=>wmSave(wmCache)); });
  document.querySelectorAll("[data-wmdetach]").forEach(b=>b.onclick=()=>{ const a=wmLoad(); const it=a.find(x=>x.id===b.dataset.wmdetach); if(it){ it.cardId=""; wmSave(a); rerender(); } });
  document.querySelectorAll("[data-wmmove]").forEach(b=>b.onclick=()=>{ const [id,dir]=b.dataset.wmmove.split("|"); const a=wmLoad(); const i=a.findIndex(x=>x.id===id); const ni=i+Number(dir); if(i>-1&&ni>=0&&ni<a.length){ const [mv]=a.splice(i,1); a.splice(ni,0,mv); wmSave(a); rerender(); } });
  document.querySelectorAll("[data-wmdel]").forEach(b=>b.onclick=()=>{ const id=b.dataset.wmdel; if(!confirm("이 메모 블럭을 삭제할까요? (첨부파일 포함)")) return; const a=wmLoad(); const it=a.find(x=>x.id===id); if(it&&it.files){ it.files.forEach(f=>{ try{ FileDB.del(f.id); }catch(e){} }); } wmSave(a.filter(x=>x.id!==id)); rerender(); });
  document.querySelectorAll("[data-wmaddfile]").forEach(b=>b.onclick=()=>{ _wmFileTarget=b.dataset.wmaddfile; const inp=$("wmBlockFileInp"); if(inp) inp.click(); });
  const wmAddFilesTo=async(mid,files)=>{ if(!mid||!files||!files.length) return; const a=wmLoad(); const it=a.find(m=>m.id===mid); if(!it) return;
    for(const f of files){ if(f.size>30*1024*1024){ alert(esc(f.name)+" — 30MB 초과 제외"); continue; }
      try{ const dataUrl=await _wmReadFile(f); const fid="wmf_"+uid(); await FileDB.put({id:fid, ws:wsCurrent(), folder:"[업무카드메모]", memoId:mid, name:f.name, type:f.type, size:f.size, dataUrl, addedAt:Date.now()}); (it.files=it.files||[]).push({id:fid,name:f.name}); }
      catch(e){ alert("파일 저장 실패: "+(e.message||e)); } }
    wmSave(a); rerender(); };
  const wbfi=$("wmBlockFileInp"); if(wbfi) wbfi.onchange=async()=>{ const files=Array.from(wbfi.files||[]); wbfi.value=""; const mid=_wmFileTarget; _wmFileTarget=null; await wmAddFilesTo(mid,files); };
  let _wmDrag=null;
  document.querySelectorAll("[data-wmdragchip]").forEach(h=>{ h.addEventListener("dragstart",e=>{ _wmDrag=h.dataset.wmdragchip; e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",_wmDrag);}catch(_){}}); h.addEventListener("dragend",()=>{_wmDrag=null;}); });
  const pool=$("wmPool"); if(pool){ pool.addEventListener("dragover",e=>{ if(_wmDrag){ e.preventDefault(); } }); pool.addEventListener("drop",e=>{ if(_wmDrag){ e.preventDefault(); const a=wmLoad(); const it=a.find(x=>x.id===_wmDrag); if(it&&it.cardId){ it.cardId=""; wmSave(a); } _wmDrag=null; rerender(); } }); }
  document.querySelectorAll("[data-wmopen]").forEach(sp=>sp.onclick=()=>{ const id=sp.dataset.wmopen; state.wmOpenChip=(state.wmOpenChip===id)?null:id; rerender(); });
  document.querySelectorAll("[data-wmdrag]").forEach(h=>{ h.addEventListener("dragstart",e=>{ _wmDrag=h.dataset.wmdrag; e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",_wmDrag);}catch(_){}}); h.addEventListener("dragend",()=>{_wmDrag=null;}); });
  document.querySelectorAll("[data-wmblock]").forEach(card=>{ card.addEventListener("dragover",e=>{ const hasF=e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files"); if(_wmDrag||hasF){ e.preventDefault(); card.style.outline="2px dashed "+(hasF?"#2b8a3e":"#1c5d99"); }}); card.addEventListener("dragleave",()=>{ if(_wmDrag) card.style.outline=""; }); card.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); card.style.outline=""; wmAddFilesTo(card.dataset.wmblock, Array.from(e.dataTransfer.files)); return; } if(_wmDrag){ e.preventDefault(); const tid=card.dataset.wmblock; if(tid&&tid!==_wmDrag){ const a=wmLoad(); const f=a.findIndex(x=>x.id===_wmDrag), to=a.findIndex(x=>x.id===tid); if(f>-1&&to>-1){ const [mv]=a.splice(f,1); a.splice(to,0,mv); mv.cardId=""; wmSave(a); } } _wmDrag=null; card.style.outline=""; rerender(); }}); });
  // 블럭별 첨부파일 목록(비동기 렌더)
  (async()=>{ try{ const all=await FileDB.all(); const ws=wsCurrent();
    document.querySelectorAll("[data-wmfiles]").forEach(box=>{ const id=box.dataset.wmfiles; const rows=all.filter(r=>r&&r.folder==="[업무카드메모]"&&r.memoId===id&&r.ws===ws);
      box.innerHTML=rows.length?rows.map(r=>`<div style="display:flex;align-items:center;gap:6px"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.name)}">📄 ${esc(r.name)}</span><b data-wmfdl="${r.id}" title="내려받기" style="cursor:pointer;color:#1c5d99">⬇</b><b data-wmfdel="${r.id}|${id}" title="삭제" style="cursor:pointer;color:#c0392b">×</b></div>`).join(""):""; });
    document.querySelectorAll("[data-wmfdl]").forEach(x=>x.onclick=async()=>{ try{ const r=await FileDB.get(x.dataset.wmfdl); if(!r) return; const a=document.createElement("a"); a.href=r.dataUrl; a.download=r.name; a.click(); }catch(e){} });
    document.querySelectorAll("[data-wmfdel]").forEach(x=>x.onclick=async()=>{ const [fid,mid]=x.dataset.wmfdel.split("|"); if(!confirm("이 파일을 삭제할까요?")) return; try{ await FileDB.del(fid); }catch(e){} const a=wmLoad(); const it=a.find(m=>m.id===mid); if(it){ it.files=(it.files||[]).filter(f=>f.id!==fid); wmSave(a); } rerender(); });
  }catch(e){} })();
}
function cmLoad(){ const v=loadGlobal("bigdata:community",null); return Array.isArray(v)?v:[]; }
function cmSave(a){ saveGlobal("bigdata:community",a); }
function cmFmtD(t){ const d=new Date(t||Date.now()); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function communityHTML(){
  const posts=cmLoad();
  const flt=state.cmCat||"전체";
  const list=flt==="전체"?posts:posts.filter(p=>p.cat===flt);
  const wcat=state.cmWCat||CM_CATS[0];
  const card=(p)=>{ const open=state.cmOpen===p.id; const col=CM_COLORS[p.cat]||"#2b6cb0"; const cms=p.comments||[];
    return `<div class="card" data-cmblk="${esc(p.id)}" style="padding:10px 12px;border-left:3px solid ${col}">
      <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
        <span data-cmdrag="${esc(p.id)}" draggable="true" title="드래그해 이동" style="cursor:grab;color:#c3ccd6;flex:0 0 auto">⠿</span>
        <span style="background:${col}18;color:${col};border-radius:999px;padding:1px 9px;font-size:11px;font-weight:800;flex:0 0 auto">${esc(p.cat||"자유")}</span>
        <b data-cmopen="${esc(p.id)}" style="cursor:pointer;font-size:13.5px;color:#15212e;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.title||"(제목 없음)")}</b>
        <span class="hint-sm" style="color:#8a93a0;flex:0 0 auto">${esc(p.by||"")} · ${cmFmtD(p.created)}</span>
        <span class="hint-sm" data-cmopen="${esc(p.id)}" style="cursor:pointer;color:#1c5d99;flex:0 0 auto">💬 ${cms.length}</span>
        <b data-cmdel="${esc(p.id)}" title="삭제" style="cursor:pointer;color:#c0392b;flex:0 0 auto">×</b>
      </div>
      ${open?`
      <div style="margin-top:8px;font-size:13px;color:#2c3440;line-height:1.7;white-space:pre-wrap">${esc(p.body||"")}</div>
      <div style="margin-top:10px;border-top:1px dashed var(--line);padding-top:8px">
        ${cms.map(c=>`<div style="display:flex;gap:6px;align-items:flex-start;margin-bottom:5px;font-size:12.5px"><span style="color:#8a93a0;flex:0 0 auto">↳</span><span style="flex:1;white-space:pre-wrap;line-height:1.6">${esc(c.text)}</span><span class="hint-sm" style="color:#b7bfc9;flex:0 0 auto">${cmFmtD(c.created)}</span><b data-cmcdel="${esc(p.id)}|${esc(c.id)}" style="cursor:pointer;color:#c0392b;flex:0 0 auto">×</b></div>`).join("")}
        <div style="display:flex;gap:6px;margin-top:6px">
          <input class="inp" data-cmcinp="${esc(p.id)}" placeholder="댓글" onkeydown="event.stopPropagation()" style="flex:1;font-size:12.5px">
          <button class="ghost-btn" data-cmcadd="${esc(p.id)}" style="font-size:12px;padding:5px 12px;color:#1c5d99">등록</button>
        </div>
      </div>`:( (p.body||"").trim()?`<div data-cmopen="${esc(p.id)}" style="margin-top:5px;font-size:12.5px;color:#5b6472;line-height:1.55;cursor:pointer;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(p.body)}</div>`:"" )}
    </div>`; };
  return `<div class="view">
    ${sectionTitle("COMMUNITY","💬 커뮤니티")}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
      ${["전체",...CM_CATS].map(c=>{ const n=c==="전체"?posts.length:posts.filter(p=>p.cat===c).length; return `<button class="hist-chip ${flt===c?"active":""}" data-cmcat="${c}">${c}${n?` <b>${n}</b>`:""}</button>`; }).join("")}
    </div>
    <div class="card" style="padding:12px 14px;margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px">
        <b style="font-size:13.5px;color:#15212e">✍ 글쓰기</b>
        <div class="seg-wrap">${CM_CATS.map(c=>`<button type="button" class="seg ${wcat===c?"active":""}" data-cmwcat="${c}">${c}</button>`).join("")}</div>
      </div>
      <input class="inp" id="cmTitle" placeholder="제목" value="${esc(state.cmTitle||"")}" onkeydown="event.stopPropagation()" style="width:100%;margin-bottom:6px;font-weight:700">
      <textarea class="txt" id="cmBody" placeholder="내용" onkeydown="event.stopPropagation()" style="width:100%;min-height:90px;resize:vertical;line-height:1.6">${esc(state.cmBody||"")}</textarea>
      <div style="display:flex;margin-top:7px"><span style="flex:1"></span><button class="cta" id="cmPost">등록</button></div>
    </div>
    <div style="display:grid;gap:8px">
      ${list.length?list.map(card).join(""):'<div class="rp-empty">아직 글이 없습니다. 위에서 첫 글을 등록하세요.</div>'}
    </div>
  </div>`;
}
function bindCommunity(){
  document.querySelectorAll("[data-cmcat]").forEach(b=>b.onclick=()=>{ state.cmCat=b.dataset.cmcat; rerender(); });
  document.querySelectorAll("[data-cmwcat]").forEach(b=>b.onclick=()=>{ state.cmWCat=b.dataset.cmwcat; document.querySelectorAll("[data-cmwcat]").forEach(x=>x.classList.toggle("active",x===b)); });
  const ti=$("cmTitle"); if(ti) ti.addEventListener("input",()=>{ state.cmTitle=ti.value; });
  const bd=$("cmBody"); if(bd) bd.addEventListener("input",()=>{ state.cmBody=bd.value; });
  const ps=$("cmPost"); if(ps) ps.onclick=()=>{ const t=(state.cmTitle||"").trim(), b=(state.cmBody||"").trim();
    if(!t&&!b){ alert("제목이나 내용을 입력하세요."); return; }
    const a=cmLoad(); a.unshift({id:"cm_"+uid(), cat:state.cmWCat||CM_CATS[0], title:t, body:b, by:state.me||"", comments:[], created:Date.now()});
    cmSave(a); state.cmTitle=""; state.cmBody=""; rerender(); };
  document.querySelectorAll("[data-cmopen]").forEach(el=>el.onclick=()=>{ const id=el.dataset.cmopen; state.cmOpen=(state.cmOpen===id)?null:id; rerender(); });
  document.querySelectorAll("[data-cmdel]").forEach(b=>b.onclick=()=>{ if(!confirm("이 글을 삭제할까요? (댓글 포함)")) return; cmSave(cmLoad().filter(p=>p.id!==b.dataset.cmdel)); rerender(); });
  document.querySelectorAll("[data-cmcadd]").forEach(b=>b.onclick=()=>{ const id=b.dataset.cmcadd; const inp=document.querySelector('[data-cmcinp="'+id+'"]'); const v=((inp&&inp.value)||"").trim(); if(!v) return;
    const a=cmLoad(); const p=a.find(x=>x.id===id); if(p){ (p.comments=p.comments||[]).push({id:"cmc_"+uid(), text:v, created:Date.now()}); cmSave(a); rerender(); } });
  document.querySelectorAll("[data-cmcinp]").forEach(inp=>inp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const b=document.querySelector('[data-cmcadd="'+inp.dataset.cmcinp+'"]'); if(b) b.click(); } }));
  document.querySelectorAll("[data-cmcdel]").forEach(b=>b.onclick=()=>{ const [pid,cid]=b.dataset.cmcdel.split("|"); const a=cmLoad(); const p=a.find(x=>x.id===pid); if(p){ p.comments=(p.comments||[]).filter(c=>c.id!==cid); cmSave(a); rerender(); } });
  let _cmDrag=null;
  document.querySelectorAll("[data-cmdrag]").forEach(h=>{ h.addEventListener("dragstart",e=>{ _cmDrag=h.dataset.cmdrag; e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",_cmDrag);}catch(_){}}); h.addEventListener("dragend",()=>{_cmDrag=null;}); });
  document.querySelectorAll("[data-cmblk]").forEach(cd=>{ cd.addEventListener("dragover",e=>{ if(_cmDrag){ e.preventDefault(); cd.style.outline="2px dashed #1c5d99"; }}); cd.addEventListener("dragleave",()=>{ if(_cmDrag) cd.style.outline=""; }); cd.addEventListener("drop",e=>{ if(_cmDrag){ e.preventDefault(); const tid=cd.dataset.cmblk; if(tid&&tid!==_cmDrag){ const a=cmLoad(); const f=a.findIndex(x=>x.id===_cmDrag), to=a.findIndex(x=>x.id===tid); if(f>-1&&to>-1){ const [mv]=a.splice(f,1); a.splice(to,0,mv); cmSave(a); } } _cmDrag=null; cd.style.outline=""; rerender(); }}); });
}
function teamHTML(){
  const ed=state.teamEdit||{};
  return `<div class="view">
    ${sectionTitle("팀원(자료)","자료목록")}
    <div style="display:flex;justify-content:flex-end;margin-bottom:10px">
      <button class="cta" id="tAdd" style="font-size:12.5px;padding:7px 16px">＋ 관리 카드 추가</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;align-items:stretch">
      ${TEAM.map((t,i)=>{
        const editing=ed.id===t.id; const dr=editing?ed.draft:t;
        return `<div style="display:flex;flex-direction:column;gap:6px;min-width:0${editing?';grid-column:span 2':''}"><div class="team-card" data-tdrop="${t.id}" style="border-left:4px solid ${colorOf(t.id)};padding:${editing?'12px 13px':'11px 12px'}" title="파일을 이 카드 위로 드래그하면 ${esc(t.name)} 자료로 저장됩니다">
        ${!editing?`
          <div style="display:flex;align-items:center;gap:6px">
            <span class="tdrag" data-tdragid="${t.id}" draggable="true" title="드래그해 순서 이동" style="cursor:grab;color:#c3ccd6;flex:0 0 auto;font-size:13px">⠿</span>
            <h3 style="margin:0;font-size:15px;font-weight:800;color:${colorOf(t.id)};flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.name)}</h3>
            <span class="team-no" style="flex:0 0 auto">${String(i+1).padStart(2,"0")}</span>
          </div>
          <div style="display:flex;gap:3px;margin-top:6px;flex-wrap:wrap">
            <button class="ghost-btn" data-tfileadd="${t.id}" style="color:#1c5d99;font-weight:700;padding:3px 9px;font-size:11.5px" title="이 카드에 파일 첨부">＋ 파일</button><input type="file" multiple data-tfileinp="${t.id}" style="display:none">
            <button class="ghost-btn" data-tmemoadd="${t.id}" style="color:#6741a3;font-weight:700;padding:3px 9px;font-size:11.5px" title="메모 추가">📝 메모</button>
            <button class="edit-btn" data-tedit="${t.id}" style="padding:3px 8px;font-size:11.5px" title="수정">✎</button>
            <button class="ghost-btn" data-tdel="${t.id}" style="color:#c0392b;padding:3px 8px;font-size:11.5px" title="삭제">🗑</button>
          </div>`:`
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <span class="team-avatar" style="background:${colorOf(t.id)};width:28px;height:28px;font-size:13px;border-radius:8px">${(dr.name||"·")[0]}</span>
            <span class="team-no">${String(i+1).padStart(2,"0")}</span>
          </div>
          <div style="display:grid;gap:7px;margin-top:8px">
            <input class="inp" id="tName" placeholder="제목" value="${esc(dr.name)}">
            <textarea class="txt" id="tRole" rows="5" placeholder="내용">${esc(dr.role)}</textarea>
            <div style="display:flex;gap:6px">
              <button class="save-btn" id="tSave">저장</button>
              <button class="ghost-btn" id="tCancel">취소</button>
            </div>
          </div>`}
      </div>
        <div class="tmf-list" data-tmflist="${t.id}" style="display:flex;flex-direction:column;gap:4px"></div>
        <div class="tm-memolist" data-tmemolist="${t.id}" style="display:flex;flex-direction:column;gap:4px"></div>
        <div class="tm-memoeditor" data-tmemoeditor="${t.id}" data-editing="" style="display:none;margin-top:4px">
          <textarea class="txt" data-tmemoinput="${t.id}" rows="6" maxlength="2000" placeholder="이 팀원 관련 메모(담당업무·협의사항·특이사항 등)를 자유롭게 작성하세요. (최대 2000자)" style="width:100%;font-size:11px;line-height:1.6"></textarea>
          <div style="display:flex;align-items:center;gap:6px;margin-top:4px">
            <span class="hint-sm" data-tmemocnt="${t.id}" style="flex:1;font-size:9.5px;color:#98a1ad">0 / 2000자</span>
            <button class="ghost-btn" data-tmemocancel="${t.id}" style="padding:3px 10px;font-size:10.5px">취소</button>
            <button class="save-btn" data-tmemosave="${t.id}" style="padding:3px 12px;font-size:11px">저장</button>
          </div>
        </div>
      </div>`;}).join("")}
    </div>
    <div class="team-summary">총 <b>${TEAM.length}</b>명 · 카드에 파일을 끌어놓아 자료를 저장하고, 「📝 메모」로 협의사항을 누적 관리합니다. </div>
    ${state.teamDocs?teamDocsPanelHTML(state.teamDocs):""}
  </div>`;
}
function bindTeam(){
    const saveTeamFilesTo=async(mid,fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"tmd_"+uid(), ws:wsCurrent(), folder:"[팀원자료]", memberId:mid, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
      catch(err){ alert("저장 실패: "+(err.message||err)); }
    }
    if(ok){ if(state.teamDocs) rerender(); else renderAllMemberFiles(); }
  };
  let _tReorder=null;
    document.querySelectorAll("[data-tdragid]").forEach(h=>{ h.addEventListener("dragstart",e=>{ _tReorder=h.dataset.tdragid; e.dataTransfer.effectAllowed="move"; try{e.dataTransfer.setData("text/plain",_tReorder);}catch(_){}}); h.addEventListener("dragend",()=>{_tReorder=null;}); });
    document.querySelectorAll("[data-tdrop]").forEach(card=>{ card.addEventListener("dragover",e=>{ if(_tReorder){ e.preventDefault(); card.style.outline="2px dashed #1c5d99"; }}); card.addEventListener("dragleave",()=>{ if(_tReorder) card.style.outline=""; }); card.addEventListener("drop",e=>{ if(_tReorder){ e.preventDefault(); const tid=card.dataset.tdrop; if(tid&&tid!==_tReorder){ const f=TEAM.findIndex(x=>x.id===_tReorder), to=TEAM.findIndex(x=>x.id===tid); if(f>-1&&to>-1){ const [mv]=TEAM.splice(f,1); TEAM.splice(to,0,mv); saveTeam(); } } _tReorder=null; card.style.outline=""; rerender(); }}); });
    document.querySelectorAll("[data-tdrop]").forEach(card=>{
    ["dragenter","dragover"].forEach(ev=>card.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); card.style.outline="2.5px dashed #1c5d99"; card.style.outlineOffset="2px"; } }));
    ["dragleave","dragend"].forEach(ev=>card.addEventListener(ev,()=>{ card.style.outline=""; }));
    card.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); card.style.outline=""; saveTeamFilesTo(card.dataset.tdrop, e.dataTransfer.files); } });
  });
  document.querySelectorAll("[data-tfileadd]").forEach(b=>b.onclick=()=>{ const inp=document.querySelector('[data-tfileinp="'+b.dataset.tfileadd+'"]'); if(inp) inp.click(); });
  document.querySelectorAll("[data-tfileinp]").forEach(inp=>inp.onchange=()=>{ const id=inp.dataset.tfileinp; const files=inp.files; inp.value=""; if(files&&files.length) saveTeamFilesTo(id, files); });
  // ===== 팀원 메모 (파일처럼 카드 아래 누적) =====
  const tmemoLoad=()=>loadGlobal("bigdata:teamMemoList",{})||{};
  const tmemoSave=(o)=>saveGlobal("bigdata:teamMemoList",o);
  const bindMemoRowActions=()=>{
    document.querySelectorAll("[data-tmemodel]").forEach(x=>x.onclick=()=>{ const [mid,id]=x.dataset.tmemodel.split("::"); const o=tmemoLoad(); o[mid]=(o[mid]||[]).filter(m=>m.id!==id); tmemoSave(o); renderMemberMemos(); });
    document.querySelectorAll("[data-tmemoedit]").forEach(x=>x.onclick=()=>{ const [mid,id]=x.dataset.tmemoedit.split("::"); const o=tmemoLoad(); const mm=(o[mid]||[]).find(m=>m.id===id); if(!mm) return; openMemoEditor(mid, id, mm.text||""); });
  };
  const cntUpd=(mid)=>{ const ta=document.querySelector(`[data-tmemoinput="${mid}"]`); const c=document.querySelector(`[data-tmemocnt="${mid}"]`); if(ta&&c) c.textContent=(ta.value.length)+" / 2000자"; };
  function openMemoEditor(mid, editId, text){
    // 다른 편집기 닫기
    document.querySelectorAll("[data-tmemoeditor]").forEach(ed=>{ if(ed.dataset.tmemoeditor!==mid){ ed.style.display="none"; ed.dataset.editing=""; } });
    const ed=document.querySelector(`[data-tmemoeditor="${mid}"]`); if(!ed) return;
    const ta=ed.querySelector(`[data-tmemoinput="${mid}"]`);
    ed.dataset.editing=editId||"";
    if(ta){ ta.value=text||""; }
    ed.style.display="block"; cntUpd(mid);
    if(ta){ ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
  }
  function renderMemberMemos(){ const o=tmemoLoad();
    document.querySelectorAll("[data-tmemolist]").forEach(box=>{ const mid=box.dataset.tmemolist; const list=(o[mid]||[]).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));
      box.innerHTML=list.map(mm=>`<div style="display:flex;align-items:flex-start;gap:5px;background:#faf7ff;border:1px solid #e6dcf5;border-radius:8px;padding:5px 7px;font-size:10.5px;box-shadow:0 1px 2px rgba(20,40,70,.04)">
        <span style="flex:0 0 auto;color:#8458e6">📝</span>
        <div style="flex:1;min-width:0">
          <div data-tmemoedit="${mid}::${mm.id}" style="color:#3a3320;line-height:1.5;white-space:pre-wrap;word-break:break-word;cursor:text" title="클릭하여 수정">${esc(mm.text||"")}</div>
          <div class="hint-sm" style="font-size:9px;color:#b0a6c8;margin-top:2px">${mm.ts?new Date(mm.ts).toLocaleString("ko-KR",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):""}</div>
        </div>
        <span data-tmemodel="${mid}::${mm.id}" style="cursor:pointer;color:#c0392b;font-weight:800;flex:0 0 auto" title="메모 삭제">×</span>
      </div>`).join("");
    });
    bindMemoRowActions();
  }
  // 📝 메모 버튼 = 편집기 토글(새 메모)
  document.querySelectorAll("[data-tmemoadd]").forEach(b=>b.onclick=()=>{ const mid=b.dataset.tmemoadd; const ed=document.querySelector(`[data-tmemoeditor="${mid}"]`); if(!ed) return; if(ed.style.display!=="none" && !ed.dataset.editing){ ed.style.display="none"; } else { openMemoEditor(mid, "", ""); } });
  // 입력 글자수
  document.querySelectorAll("[data-tmemoinput]").forEach(ta=>{ ta.addEventListener("keydown",e=>e.stopPropagation()); ta.addEventListener("input",()=>cntUpd(ta.dataset.tmemoinput)); });
  // 취소
  document.querySelectorAll("[data-tmemocancel]").forEach(b=>b.onclick=()=>{ const mid=b.dataset.tmemocancel; const ed=document.querySelector(`[data-tmemoeditor="${mid}"]`); if(ed){ ed.style.display="none"; ed.dataset.editing=""; } });
  // 저장(신규/수정)
  document.querySelectorAll("[data-tmemosave]").forEach(b=>b.onclick=()=>{ const mid=b.dataset.tmemosave; const ed=document.querySelector(`[data-tmemoeditor="${mid}"]`); const ta=document.querySelector(`[data-tmemoinput="${mid}"]`); if(!ed||!ta) return; const v=(ta.value||"").trim(); if(!v){ alert("메모 내용을 입력하세요."); return; } const o=tmemoLoad(); o[mid]=o[mid]||[]; const editId=ed.dataset.editing; if(editId){ const mm=o[mid].find(m=>m.id===editId); if(mm){ mm.text=v; mm.ts=Date.now(); } } else { o[mid].push({id:"tm_"+uid(), text:v, ts:Date.now()}); } tmemoSave(o); ed.style.display="none"; ed.dataset.editing=""; ta.value=""; renderMemberMemos(); });
  renderMemberMemos();
  const renderAllMemberFiles=async()=>{ let all=[]; try{ all=await FileDB.all(); }catch(e){ return; }
    const byM={}; all.forEach(r=>{ if(r.ws===wsCurrent()&&r.folder==="[팀원자료]") (byM[r.memberId]=byM[r.memberId]||[]).push(r); });
    document.querySelectorAll("[data-tmflist]").forEach(box=>{ const mid=box.dataset.tmflist; const list=(byM[mid]||[]).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
      box.innerHTML=list.map(r=>`<div style="display:flex;align-items:center;gap:4px;background:#fff;border:1px solid var(--line2);border-radius:8px;padding:4px 6px;font-size:10.5px;box-shadow:0 1px 2px rgba(20,40,70,.05)"><span>${fileIcon(r.name)}</span><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;color:#1c3d6e" data-tmfdl="${r.id}" title="${esc(r.title||r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기/다운로드">${esc(r.title||r.name)}</b><span data-tmfrn="${r.id}" style="cursor:pointer;color:#8a93a0;flex:0 0 auto" title="제목 수정">✏</span><span data-tmfdel="${r.id}" style="cursor:pointer;color:#c0392b;font-weight:800;flex:0 0 auto" title="삭제">×</span></div>`).join("");
    });
    document.querySelectorAll("[data-tdocs]").forEach(b=>{ const n=(byM[b.dataset.tdocs]||[]).length; b.innerHTML = n?`📁 자료 <b style="color:#c0392b">${n}</b>`:"📁 자료"; });
    document.querySelectorAll("[data-tmfdl]").forEach(x=>x.onclick=async()=>{ try{ const r=await FileDB.get(x.dataset.tmfdl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(e){} });
    document.querySelectorAll("[data-tmfrn]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.tmfrn); if(!r) return; const t2=prompt("제목 수정 (예: 2026 상반기 실적)", r.title||r.name); if(t2===null) return; r.title=(t2||"").trim()||r.name; await FileDB.put(r); renderAllMemberFiles(); });
    document.querySelectorAll("[data-tmfdel]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.tmfdel); if(!r) return; if(!confirm(`「${r.title||r.name}」 파일을 삭제할까요?`)) return; await FileDB.del(r.id); renderAllMemberFiles(); });
  };
  renderAllMemberFiles();
  if(state.teamDocs){
    const mid=state.teamDocs;
    const tcl=$("tmdClose"); if(tcl) tcl.onclick=()=>{ state.teamDocs=null; rerender(); };
    const tmm=$("tmdMemo"); if(tmm) tmm.onblur=()=>{ const m=loadGlobal("bigdata:teamMemo",{})||{}; m[mid]=tmm.value; saveGlobal("bigdata:teamMemo",m); };
    const renD=async()=>{ const box=$("tmdList"); if(!box) return; let all=[]; try{ all=await FileDB.all(); }catch(e){ box.innerHTML='<p class="empty">이 브라우저는 파일 저장을 지원하지 않습니다.</p>'; return; }
      const list=all.filter(r=>r.ws===wsCurrent()&&r.folder==="[팀원자료]"&&r.memberId===mid).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
      box.innerHTML=list.length?list.map(r=>`<div style="display:flex;align-items:center;gap:8px;padding:6px 4px;border-bottom:1px dashed var(--line2)"><span style="font-size:16px">${fileIcon(r.name)}</span><b style="font-size:12.5px;cursor:pointer;color:#1c3d6e" data-tmddl="${r.id}" title="클릭하여 열기/다운로드">${esc(r.title||r.name)}</b><span class="hint-sm" style="color:#98a1ad">${fmtBytes(r.size)}</span><span style="margin-left:auto;display:flex;gap:4px"><button class="ghost-btn" data-tmddl="${r.id}" style="padding:2px 9px;font-size:11px;color:#1c5d99">⬇ 열기</button><button class="ghost-btn" data-tmdrn="${r.id}" style="padding:2px 7px;font-size:11px" title="제목 수정">✏</button><button class="ghost-btn" data-tmddel="${r.id}" style="padding:2px 7px;font-size:11px;color:#c0392b">×</button></span></div>`).join(""):'<p class="empty" style="padding:6px 0">등록된 자료가 없습니다. 「＋ 파일 추가」로 담당업무 자료·참고문서를 보관하세요.</p>';
      box.querySelectorAll("[data-tmddl]").forEach(x=>x.onclick=async()=>{ try{ const r=await FileDB.get(x.dataset.tmddl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(e){ alert("열기 실패"); } });
      box.querySelectorAll("[data-tmddel]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.tmddel); if(!r) return; if(!confirm(`「${r.title||r.name}」 파일을 삭제할까요?`)) return; await FileDB.del(r.id); renD(); });
      box.querySelectorAll("[data-tmdrn]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.tmdrn); if(!r) return; const t2=prompt("제목 수정 (예: 2026 상반기 실적자료)", r.title||r.name); if(t2===null) return; r.title=(t2||"").trim()||r.name; await FileDB.put(r); renD(); });
    };
    const tad=$("tmdAdd"), tfi=$("tmdFile");
    if(tad&&tfi){ tad.onclick=()=>tfi.click(); tfi.onchange=async(e)=>{ const arr=[...e.target.files]; tfi.value=""; for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; } try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"tmd_"+uid(), ws:wsCurrent(), folder:"[팀원자료]", memberId:mid, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); }catch(err){ alert("저장 실패: "+(err.message||err)); } } renD(); }; }
    renD();
  }
  const ed=state.teamEdit||{};
  document.querySelectorAll("[data-tedit]").forEach(b=>b.onclick=()=>{ const t=TEAM.find(x=>x.id===b.dataset.tedit); state.teamEdit={id:t.id,draft:{...t}}; rerender(); });
  document.querySelectorAll("[data-tdel]").forEach(b=>b.onclick=()=>{ if(TEAM.length<=1){alert("최소 1명은 필요합니다.");return;} if(confirm("이 팀원을 삭제할까요?")){ TEAM=TEAM.filter(x=>x.id!==b.dataset.tdel); saveTeam(); state.teamEdit=null; rerender(); } });
  const add=$("tAdd"); if(add) add.onclick=()=>{ const nid="u"+Date.now().toString(36); TEAM=[...TEAM,{id:nid,name:"새 팀원",title:"직급",tel:"",role:""}]; saveTeam(); state.teamEdit={id:nid,draft:{...TEAM[TEAM.length-1]}}; rerender(); };
  if(ed.id){
    const sv=$("tSave"); if(sv) sv.onclick=()=>{
      const d={...ed.draft, name:$("tName").value.trim()||"무명", role:$("tRole").value.trim()};
      TEAM=TEAM.map(x=>x.id===ed.id?d:x); saveTeam(); state.teamEdit=null; rerender();
    };
    const cn=$("tCancel"); if(cn) cn.onclick=()=>{ state.teamEdit=null; rerender(); };
  }
}
function gcalHTML(){
  const g=state.gcal;
  const origin=location.origin||"file://";
  const isFile=location.protocol==="file:";
  return `<div class="view">
    ${sectionTitle("연동","구글 캘린더 연동 (실시간 OAuth)")}
    ${isFile?`<div class="warn-box">⚠️ 현재 파일을 <b>로컬(file://)</b>로 열어 구글 로그인이 작동하지 않습니다. <code>http://localhost</code> 또는 실제 <code>https</code> 주소에서 열어야 합니다. (간단실행: 폴더에서 <code>python -m http.server</code> 실행 후 <code>http://localhost:8000</code> 접속)</div>`:""}
    <div class="card">
      <h3 class="card-h">① 사전 준비 (최초 1회)</h3>
      <ol class="setup-list">
        <li><a href="https://console.cloud.google.com/" target="_blank">구글 클라우드 콘솔</a> 접속 → 프로젝트 생성</li>
        <li>‘API 및 서비스’ → <b>Google Calendar API</b> 사용 설정</li>
        <li>‘OAuth 동의 화면’ 구성(내부/외부) → 테스트 사용자에 본인 계정 추가</li>
        <li>‘사용자 인증 정보’ → <b>OAuth 클라이언트 ID</b>(웹 애플리케이션) 생성</li>
        <li><b>승인된 자바스크립트 원본</b>에 현재 접속 주소 등록: <code>${origin}</code></li>
        <li>발급된 <b>클라이언트 ID</b>를 아래에 붙여넣기</li>
      </ol>
    </div>
    <div class="card">
      <h3 class="card-h">② 클라이언트 ID</h3>
      <div class="field"><label class="field-label">OAuth 클라이언트 ID</label>
        <input class="inp" id="gcId" placeholder="xxxxxxxx.apps.googleusercontent.com" value="${esc(g.clientId)}"></div>
      <button class="cta" id="gcSaveId">저장</button>
      <p class="share-note">클라이언트 ID는 이 브라우저에만 저장됩니다(외부 전송 없음).</p>
    </div>
    <div class="card">
      <h3 class="card-h">③ 로그인 및 동기화</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        ${g.signedIn
          ? `<span class="gc-on">● 로그인됨</span><button class="cta" id="gcFetch">🔄 이번 달 일정 불러오기</button><button class="ghost-btn" id="gcOut">로그아웃</button>`
          : `<button class="cta" id="gcIn" ${g.clientId?"":"disabled"}>🔐 구글 로그인</button>${g.clientId?"":'<span class="share-note">먼저 클라이언트 ID를 저장하세요.</span>'}`}
      </div>
      ${g.status?`<p class="gc-status">상태: ${esc(g.status)}</p>`:""}
      ${g.signedIn&&g.events.length?`<div class="gc-list">
        <h4 style="font-size:13px;margin:12px 0 6px;color:#15212e">구글 캘린더 일정 (${state.month})</h4>
        ${g.events.map(e=>`<div class="gc-ev"><span class="gc-date">${e.date}${e.time?" "+e.time:""}</span><span>${esc(e.title)}</span></div>`).join("")}
      </div>`:""}
    </div>
    <div class="card">
      <h3 class="card-h">④ 사용법</h3>
      <p class="lead" style="margin:0">로그인하면 대시보드 <b>달력에 구글 일정이 함께 표시</b>됩니다. 또한 ‘일정 추가’ 창에서 <b>‘구글 캘린더에도 등록’</b>을 누르면 플랫폼 일정이 구글 캘린더로 전송됩니다.</p>
    </div>
  </div>`;
}
function bindGcal(){
  const g=state.gcal;
  const sid=$("gcSaveId"); if(sid) sid.onclick=()=>{ const v=$("gcId").value.trim(); state.gcal.clientId=v; localStorage.setItem("bigdata:gcal:clientId",v); state.gcal.status="클라이언트 ID 저장됨"; rerender(); };
  const ein=$("gcIn"); if(ein) ein.onclick=()=>GCAL.signIn();
  const eout=$("gcOut"); if(eout) eout.onclick=()=>GCAL.signOut();
  const ef=$("gcFetch"); if(ef) ef.onclick=()=>GCAL.fetchMonth();
}
function parseAnyDate(text){
  if(!text) return null;
  // 1) YYYY. M. D. 또는 YYYY.MM.DD
  let m = text.match(/(\d{4})[.\-\s/년]\s*(\d{1,2})[.\-\s/월]\s*(\d{1,2})/);
  if(m){ const y=Number(m[1]),mo=Number(m[2]),d=Number(m[3]); if(mo>=1&&mo<=12&&d>=1&&d<=31) return `${y}-${String(mo).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }
  return null;
}
function extractDailyFromText(text){
  if(!text) return {};
  const norm = text.replace(/\r\n/g,"\n").replace(/[ \t]+/g," ");
  const out = {};
  // 일시
  const wMatch = norm.match(DOC_PATTERNS.when);
  if(wMatch){
    const raw = wMatch[1].trim();
    out.when = raw;
    // 날짜도 같이 추출
    const d = parseAnyDate(raw); if(d) out.date = d;
  }
  // 날짜를 못 잡았으면 본문 첫 부분에서 한 번 더 시도
  if(!out.date){
    const d2 = parseAnyDate(norm.slice(0, 500));
    if(d2) out.date = d2;
  }
  // 장소
  const pMatch = norm.match(DOC_PATTERNS.place);
  if(pMatch) out.place = pMatch[1].trim();
  // 제목/사업명
  const tMatch = norm.match(DOC_PATTERNS.title);
  if(tMatch) out.biz = tMatch[1].trim();
  else {
    // 첫 비어있지 않은 굵직한 줄을 제목 후보로
    const firstLine = norm.split("\n").map(s=>s.trim()).find(s=>s && s.length<=80 && !/^[○●◦・\-▣□]/.test(s));
    if(firstLine) out.biz = firstLine;
  }
  // 참석자 → 팀원 매칭
  const aMatch = norm.match(DOC_PATTERNS.attendees);
  if(aMatch){
    const att = aMatch[1];
    out.attendeesRaw = att.trim();
    const owners = [];
    TEAM.forEach(t=>{ if(att.includes(t.name)) owners.push(t.id); });
    if(owners.length) out.owners = owners;
  }
  // 주요내용
  const cMatch = norm.match(DOC_PATTERNS.content);
  if(cMatch) out.content = cMatch[1].trim().replace(/\n+/g,"\n").slice(0, 1000);
  // 유형 추론(키워드 기반)
  if(/회\s*의|간담|협의/.test(norm)) out.type="회의";
  else if(/교\s*육|연수|워크숍/.test(norm)) out.type="교육";
  else if(/행\s*사|개\s*막|개\s*최|박람회/.test(norm)) out.type="행사";
  else if(/출\s*장/.test(norm)) out.type="출장";
  return out;
}
function fileToBase64(file){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>res(r.result); // "data:application/pdf;base64,...."
    r.onerror=rej;
    r.readAsDataURL(file);
  });
}
function downloadDataURL(dataUrl, filename){
  const a=document.createElement("a"); a.href=dataUrl; a.download=filename; a.click();
}
async function readDocFile(file){
  const name = (file.name||"").toLowerCase();
  if(name.endsWith(".txt")){
    return await file.text();
  }
  if(name.endsWith(".docx")){
    if(!window.mammoth) throw new Error("워드 파서가 아직 로드되지 않았습니다. 잠시 후 다시 시도해주세요.");
    const ab = await file.arrayBuffer();
    const r = await window.mammoth.extractRawText({arrayBuffer:ab});
    return r.value || "";
  }
  if(name.endsWith(".pdf")){
    if(!window.pdfjsLib){
      // pdf.min.js가 노출하는 변수명이 버전마다 다름 — 대안 확인
      if(window["pdfjs-dist/build/pdf"]) window.pdfjsLib = window["pdfjs-dist/build/pdf"];
    }
    if(!window.pdfjsLib) throw new Error("PDF 파서가 아직 로드되지 않았습니다. 잠시 후 다시 시도해주세요.");
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const ab = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({data:ab}).promise;
    let text = "";
    for(let i=1;i<=pdf.numPages;i++){
      const page = await pdf.getPage(i);
      const c = await page.getTextContent();
      text += c.items.map(it=>it.str).join(" ") + "\n";
    }
    return text;
  }
  throw new Error("지원하지 않는 형식입니다. (PDF / DOCX / TXT만 가능)");
}
function docImportHTML(){
  const r = state.docImport || {};
  return `<div class="view">
    ${sectionTitle("문서 자동입력","PDF·워드·텍스트 → 일일동향보고 자동 추출")}

    <div class="card" style="background:#f0f8ff;border-left:4px solid var(--blue)">
      <h3 class="card-h" style="color:var(--blue)">📂 1. 파일 업로드</h3>
      <p class="hint-sm" style="margin-bottom:8px">지원 형식: PDF · 워드(.docx) · 텍스트(.txt) · <b>모든 처리는 이 브라우저 안에서만 수행되며 외부로 전송되지 않습니다.</b></p>
      <input type="file" id="docFile" accept=".pdf,.docx,.txt" style="margin-bottom:8px">
      <button class="cta" id="docExtract" ${r.busy?"disabled":""}>🔍 텍스트 추출 및 자동 인식</button>
      ${r.fileName?`<p style="margin-top:8px;font-size:12px;color:#5b6472">선택됨: <b>${esc(r.fileName)}</b> (${r.fileSize||""})</p>`:""}
      ${r.busy?'<p style="margin-top:8px;color:var(--blue)">⏳ 처리 중…</p>':""}
      ${r.error?`<p style="margin-top:8px;color:#c0392b">❗ ${esc(r.error)}</p>`:""}
    </div>

    ${r.result ? `
    <div class="card" style="background:#f3fbf5;border-left:4px solid var(--green);margin-top:14px">
      <h3 class="card-h" style="color:var(--green)">✨ 2. 인식 결과</h3>
      <p class="hint-sm" style="margin-bottom:10px">아래 항목이 자동 인식되었습니다. 「일일동향에 적용」을 누르면 작성 모달이 열립니다.</p>
      <table class="tbl" style="margin-bottom:12px"><tbody>
        <tr><th style="width:120px;background:#e6f4ea">일자</th><td>${r.result.date?esc(r.result.date):'<span style="color:#c0392b">⚠ 자동 인식 실패 (수동 입력 필요)</span>'}</td></tr>
        <tr><th style="background:#e6f4ea">유형</th><td>${r.result.type||"회의"}</td></tr>
        <tr><th style="background:#e6f4ea">사업명/제목</th><td>${esc(r.result.biz||"-")}</td></tr>
        <tr><th style="background:#e6f4ea">일시</th><td>${esc(r.result.when||"-")}</td></tr>
        <tr><th style="background:#e6f4ea">장소</th><td>${esc(r.result.place||"-")}</td></tr>
        <tr><th style="background:#e6f4ea">참석자(매칭)</th><td>${r.result.owners&&r.result.owners.length?namesOf(r.result.owners):'<span style="color:#8a93a0">팀원 자동매칭 없음</span>'} ${r.result.attendeesRaw?`<div class="hint-sm" style="margin-top:4px">원문: ${esc(r.result.attendeesRaw)}</div>`:""}</td></tr>
        <tr><th style="background:#e6f4ea">주요내용</th><td style="text-align:left;white-space:pre-wrap;line-height:1.6">${esc((r.result.content||"-").slice(0,500))}${(r.result.content||"").length>500?"…":""}</td></tr>
      </tbody></table>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button class="cta" id="docApply">📰 일일동향 작성 모달에 적용</button>
        <button class="ghost-btn" id="docReset">↻ 다시 분석</button>
        <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;color:#5b6472;margin-left:auto"><input type="checkbox" id="docAttach" ${r.attachOn===false?"":"checked"}> 📎 원본 파일도 함께 첨부</label>
      </div>
      ${r.attachWarn?`<p style="margin-top:8px;color:#c0392b;font-size:11.5px">⚠ ${esc(r.attachWarn)}</p>`:""}
    </div>

    <div class="card" style="margin-top:14px">
      <h3 class="card-h">📄 추출된 원문 텍스트 </h3>
      <pre style="max-height:300px;overflow:auto;background:#f7f9fc;border:1px solid var(--line);border-radius:8px;padding:10px;font-size:11.5px;line-height:1.6;white-space:pre-wrap;color:#2a3340">${esc((r.rawText||"").slice(0,3000))}${(r.rawText||"").length>3000?"\n\n…(이하 생략)":""}</pre>
    </div>` : ""}

    <div class="card" style="margin-top:14px;background:#fffaf0;border-left:4px solid #d98300">
      <h3 class="card-h" style="color:#8a5a00">💡 인식 정확도를 높이려면</h3>
      <ul style="margin:8px 0 0 18px;font-size:12.5px;color:#3a4452;line-height:1.8">
        <li>화성시 표준양식(○ 일시 / ○ 장소 / ○ 참석 / ○ 주요내용)으로 작성된 보고서가 가장 정확합니다.</li>
        <li>스캔 PDF(이미지 PDF)는 텍스트가 추출되지 않습니다. <b>텍스트 기반 PDF</b>를 사용하세요.</li>
        <li>한글(.hwp)은 직접 지원하지 않습니다. PDF나 워드로 저장 후 올리시면 됩니다.</li>
        <li>참석자 매칭은 팀원 이름이 본문에 그대로 적혀 있을 때만 자동 인식됩니다.</li>
        <li>일부 항목이 비어도 됩니다. 작성 모달에서 직접 수정할 수 있습니다.</li>
      </ul>
    </div>
  </div>`;
}
function bindDocImport(){
  const fileInput=$("docFile"), extractBtn=$("docExtract"), applyBtn=$("docApply"), resetBtn=$("docReset");
  if(fileInput) fileInput.onchange=()=>{ const f=fileInput.files[0]; if(f){ state.docImport={...(state.docImport||{}), fileName:f.name, fileSize:Math.round(f.size/1024)+" KB", _file:f, error:null, result:null, rawText:null}; rerender(); } };
  if(extractBtn) extractBtn.onclick=async()=>{
    const r=state.docImport||{}; const f=r._file;
    if(!f){ alert("파일을 먼저 선택하세요."); return; }
    state.docImport={...r, busy:true, error:null}; rerender();
    try{
      const text = await readDocFile(f);
      const result = extractDailyFromText(text);
      state.docImport={...state.docImport, busy:false, rawText:text, result, _file:f};
      rerender();
    }catch(err){
      state.docImport={...state.docImport, busy:false, error:err.message||String(err)};
      rerender();
    }
  };
  if(applyBtn) applyBtn.onclick=async()=>{
    const r=state.docImport||{}; const ext=r.result||{};
    const attachOn = ($("docAttach")||{}).checked;
    let attachment=null;
    if(attachOn && r._file){
      // 5MB 이상은 localStorage에 무리이므로 경고
      const sizeMB = r._file.size/1024/1024;
      if(sizeMB > 4){
        if(!confirm(`파일이 ${sizeMB.toFixed(1)}MB로 큽니다.\n브라우저 저장소(localStorage) 제한(보통 5~10MB)에 가까울 수 있어 저장 실패할 수 있습니다.\n그래도 첨부하시겠습니까? (취소하면 텍스트만 적용됩니다)`)){
          attachment=null;
        }
      }
      if(attachment!==null){
        try{
          const dataUrl = await fileToBase64(r._file);
          attachment = {name:r._file.name, size:r._file.size, type:r._file.type||"application/octet-stream", dataUrl};
        }catch(e){
          alert("파일 첨부에 실패했습니다: "+(e.message||e));
          attachment=null;
        }
      }
    }
    openModal({
      kind:"daily",
      date: ext.date || localDateISO(new Date()),
      type: ext.type || "회의",
      biz: ext.biz || "",
      when: ext.when || "",
      place: ext.place || "",
      content: ext.content || "",
      owners: (ext.owners&&ext.owners.length)?ext.owners:[state.me],
      attachment,
    });
    // 모달 전달 후 상태 초기화(같은 파일이 두번 첨부되는 것 방지)
    state.docImport={};
  };
  if(resetBtn) resetBtn.onclick=()=>{ state.docImport={...(state.docImport||{}), result:null, rawText:null, error:null}; rerender(); };
}
function loadMajorPlan(year){
  try{ const v=localStorage.getItem(wsKey(MAJOR_KEY_PREFIX+year)); if(v) return JSON.parse(v); }catch{}
  return getDefaultMajorPlan(year);
}
function saveMajorPlan(year, plan){ storageWrite(wsKey(MAJOR_KEY_PREFIX+year), JSON.stringify(plan)); }
function majorPlanYears(){
  const out=[];
  const prefix = wsKey(MAJOR_KEY_PREFIX);
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k&&k.startsWith(prefix)){ const yr=k.substring(prefix.length); if(yr && yr!=="migrated_v2" && yr!=="migrated") out.push(yr); }
  }
  return out.sort().reverse();
}
function getDefaultMajorPlan(year){
  // 클린 스타트: 모든 부서 빈 계획으로 시작
  return {year, strategies:[]};
  return {
    year,
    strategies: [
      {no:"4", name:"문제해결형 AI데이터시스템 구축", tasks:[
        {id:"4-1", no:"4-1", name:"도시데이터 전략에 따른 AI 데이터 기반 행정 혁신", team:"빅데이터팀", budget:156, target:"100%", deadline:"2026. 12.", tag:"반복·신규",
          purpose:"「화성시 도시데이터 전략」과 연계된 데이터 기반 행정 추진으로 AI시대 화성특례시 선진 행정 동력 확보",
          period:"2026. 1. ~ 2026. 12.",
          content:"[데이터수집] 데이터 수집 및 정밀화\n  - 국가기초구역단위(436개)를 기준으로 행정·교통·민간 데이터 통합 수집 및 구조화\n  - 월·분기·연 단위 시계열 자료 구조화\n\n[데이터공유] 공공행정 데이터맵 고도화 및 표준화\n  - (부서컨설팅) 부서별 데이터현황 조사, 팀별 데이터담당제 운영, 데이터관리 컨설팅\n  - (품질관리) 『2026년 데이터품질관리 용역』을 통한 지속적인 데이터 품질관리\n  - (데이터맵 발간) 매년 화성시 부서별 데이터목록 발간\n\n[데이터활용] 도시데이터 연구플랫폼기반 활용체계 구축\n  - (데이터 공유) 공공데이터 품질관리 수준평가 제고 및 데이터 공유 활성화 추진\n  - (민간데이터) 민간데이터 경기도 공동구매로 연계 분석을 통한 활용 확대\n  - (거버넌스) NIA·화성시연구원·산업진흥원 등과 협업하여 현안연구 및 정책지원\n  - 포럼·교육 등을 통한 데이터 기반 문화 확산\n\n[향후계획] 경기도 광역데이터허브 연계\n  - 2027.~ 경기도 광역데이터허브와 연계 추진\n  - 스마트도시 거점형 공모사업과 연계하여 데이터 공유 및 활용기반 확대",
          status:"",
          plan:"",
          checked:true},
        {id:"4-2", no:"4-2", name:"문제해결형 도시데이터플랫폼 구축 및 활용", team:"빅데이터팀", budget:1006, target:"100%", deadline:"2026. 12.", tag:"반복·신규",
          purpose:"AI 검색 기반 사용자 친화적 빅데이터 플랫폼 구축으로 내부 직원 및 시정연구원·시민들의 데이터 검색·공유·활용 등 사용자 중심 데이터 활용 내실화와 도시데이터 민·관·학 연구생태계 활성화",
          period:"2026. 1. ~ 2026. 12.",
          content:"[데이터활용] 화성시 문제해결형 도시데이터플랫폼 구축 및 활용\n  - (플랫폼 고도화) 서버 노후화 개선, 데이터 최신화 및 사용자 편의 제고를 위한 UX/UI 개편\n    · 도시데이터 수집·공유, 정보시스템DB연계, GIS시각화, AI검색, 도시데이터 서비스\n  - (데이터공유) 공공데이터 품질관리 수준평가 제고 및 데이터 공유 활성화 추진\n  - (민간데이터) 민간데이터 경기도 공동구매로 연계 분석을 통한 활용 확대\n  - (거버넌스) NIA·화성시연구원·산업진흥원 등과 협업하여 현안연구 및 정책지원\n  - (문화확산) 화성 데이터포럼·데이터교육 등을 통한 데이터 기반 문화 확산\n\n[소요예산 세부] 1,006백만원\n  - 플랫폼 구축: 900백만원\n  - 민간데이터 구매: 106백만원",
          status:"2025. 1.~9. 화성시연구원 월별 정례회의 (매월 1회, 총 9회 완료)\n2025. 4.~7. 전 직원 데이터 역량강화 교육 (1,830명 완료)\n2025. 7.~ 현업부서 데이터 분석 지원 4건 (외부 협업 2건, 자체 분석 2건)\n  - 재난대응과: 효율적인 제설계획 수립을 위한 데이터분석 (외부 협업)\n  - 지역경제과: 지역경제활성화 사업(민생회복지원금·지역화폐) 효과분석 (외부 협업)\n  - 도시기획단: 지역별 생활SOC(공공시설) 생활권 분석 (자체 분석)\n  - 안전정책과: 화재데이터 GIS분석 및 시각화 (자체 분석)\n2025. 8.~9. 문제해결형 AI기반 도시데이터플랫폼 구축계획 수립\n2025. 10.~12. 민간데이터(통신사·카드) 활용 현업부서 지원 (2건)",
          plan:"2026. 1.~2. 정보화사업 사전 발주 절차 이행 (계약심사, 정보화사전협의 등)\n2026. 3.~11. 도시데이터 연구플랫폼 구축 (조달계약 의뢰)",
          checked:true},
        {id:"4-3", no:"4-3", name:"통계자료 체계적 구축 및 활용", team:"빅데이터팀", budget:504, target:"100%", deadline:"2026. 10.", tag:"반복",
          purpose:"각 분야의 기초통계자료를 수집·정리하여 체계적인 통계자료 구축",
          period:"2026. 3. ~ 2026. 10.",
          content:"[주요사업]\n  ① 통계조사 운영·자료구축\n  ② 통계연보 제작·발간\n  ③ 통계자료 재생산\n\n[2025년 통계조사 현황]\n  - 사업체조사 (매년·국가승인): 1인 이상 사업체 / 국비+시비 / 제조·서비스·숙박·금융 등\n  - 광업·제조업조사 (매년·국가승인): 10인 이상 광·제조업 / 전액국비 / 업체 수 전국 1위\n  - 사회조사 (매년): 표본가구 15세 이상 가구원 / 도비+시비 / 1,200가구, 정성조사\n  ※ 사업체조사·광업제조업조사: 5년 주기로 ‘경제총조사’로 통합 조사 (‘26. 6.~7.)\n\n[통계연보 및 시정주요 통계책자 발간] 19.9백만원\n  - 수록항목: 토지 및 기후, 인구, 사업체 총괄, 농림수산업, 보건 및 사회보장, 주택, 건설, 교통, 관광 등 총 16분야 223종\n\n[통계상황실 운영] 권역별 3개소 / 19백만원\n\n[소요예산 세부] 504백만원\n  - 도비: 20백만원\n  - 시비: 484백만원",
          status:"2025. 1.~3. 사업체조사\n2025. 6.~7. 광업제조업조사\n2025. 8.~12. 사회조사, 인구주택총조사 및 농림어업총조사",
          plan:"2026. 3.~6. 2025년 제65회 통계연보 발간·공표 및 시정주요 통계책자 제작\n2026. 4.~7. 2025년 기준 경제총조사\n2026. 6.~10. 2026년 제13회 화성시 사회조사",
          checked:true},
      ]},
    ]
  };
}
function weekMondayOf(dateStr){ const d=dateStr?new Date(dateStr+"T00:00:00"):new Date(); const day=(d.getDay()+6)%7; const mon=new Date(d); mon.setDate(d.getDate()-day); mon.setHours(0,0,0,0); return mon; }
function weekLabelOf(mon){ const sun=new Date(mon); sun.setDate(mon.getDate()+6); const wom=Math.ceil(mon.getDate()/7); return `${mon.getFullYear()}. ${mon.getMonth()+1}월 ${wom}주 (${mon.getMonth()+1}/${mon.getDate()} ~ ${sun.getMonth()+1}/${sun.getDate()})`; }
function loadWeekly(){ const a=loadGlobal("bigdata:weeklyLog",[]); return Array.isArray(a)?a:[]; }
function saveWeekly(a){ try{ saveGlobal("bigdata:weeklyLog",a); }catch(e){} }
function weeklyLogHTML(){
  const open=loadGlobal("bigdata:weeklyOpen",true);
  const logs=loadWeekly().slice().sort((a,b)=> (a.monday<b.monday?1:-1));
  return `<div class="card" style="margin-bottom:14px">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <h3 class="card-h" style="margin:0">🗓 주별 업무 기록</h3>
      <span class="hint-sm">한 주 단위로 내가 한 업무를 기록·누적합니다.</span>
      <button class="ghost-btn" id="wkToggle" style="font-size:11.5px;padding:4px 10px;margin-left:auto">${open?"▲ 접기":"▼ 펼치기 ("+logs.length+")"}</button>
      <button class="cta" id="wkAddThis" style="font-size:11.5px;padding:6px 12px">＋ 이번 주 기록</button>
    </div>
    ${open?`<div style="margin-top:10px;display:flex;flex-direction:column;gap:10px">
      ${logs.length===0?`<p class="empty" style="margin:6px 0">아직 주별 기록이 없습니다. 「＋ 이번 주 기록」을 눌러 시작하세요.</p>`:logs.map(w=>`
        <div class="wk-row" data-wk="${esc(w.id)}">
          <div class="wk-head"><span class="wk-label">${esc(weekLabelOf(new Date(w.monday+"T00:00:00")))}</span><button class="ghost-btn" data-wkdel="${esc(w.id)}" style="font-size:11px;padding:3px 8px;color:#c0392b;margin-left:auto">× 삭제</button></div>
          <textarea class="txt" data-wkcontent="${esc(w.id)}" rows="4" placeholder="이번 주 한 일 / 진행 / 다음 주 계획을 적으세요.&#10; ○ &#10; ○">${esc(w.content||"")}</textarea>
        </div>`).join("")}
    </div>`:""}
  </div>`;
}
function wbLoad(){ const o=loadGlobal("bigdata:weekBoard",{}); return (o&&typeof o==="object"&&!Array.isArray(o))?o:{}; }
function wbSave(o){ try{ saveGlobal("bigdata:weekBoard",o); }catch(e){} }
function wbWeek(key){ const all=wbLoad(); return all[key]||{tasks:[],memo:""}; }
function wbSetWeek(key,wk){ const all=wbLoad(); all[key]=wk; wbSave(all); }
function wbWeekBlockHTML(mon, label){
  const monKey = localDateISO(mon);
  const wk = wbWeek(monKey);
  if(!wk.dayText && Array.isArray(wk.tasks) && wk.tasks.length){
    wk.dayText=["","","","",""];
    wk.tasks.forEach(t=>{ if(t.day>=0&&t.day<5){ const mk=t.status==="완료"?"✓ ":"○ "; wk.dayText[t.day]+=(wk.dayText[t.day]?"\n":"")+mk+(t.name||""); } });
    wbSetWeek(monKey, wk);
  }
  const dayText = wk.dayText || ["","","","",""];
  const dayColor = wk.dayColor || ["","","","",""];
  const dayTextColor = wk.dayTextColor || ["","","","",""];
  const WB_COLORS=[["","기본"],["#fff8e1","노랑"],["#ffebee","빨강"],["#e8f5e9","초록"],["#e3f2fd","파랑"],["#f3e5f5","보라"],["#eceff1","회색"]];
  const WB_TCOLORS=[["","기본"],["#c0392b","빨강"],["#1c5d99","파랑"],["#2b8a3e","초록"],["#c26b1a","주황"],["#6741a3","보라"],["#111827","검정"]];
  const fri=new Date(mon); fri.setDate(mon.getDate()+4);
  const range = `${mon.getFullYear()}. ${mon.getMonth()+1}. ${mon.getDate()} ~ ${fri.getMonth()+1}. ${fri.getDate()}`;
  const DOW=["월","화","수","목","금"];
  const cols = DOW.map((dl,di)=>{
    const dd=new Date(mon); dd.setDate(mon.getDate()+di);
    const md=`${dd.getMonth()+1}/${dd.getDate()}`;
    const isToday = dd.toDateString()===new Date().toDateString();
    return `<div class="wb-col${isToday?' wb-today':''}"${dayColor[di]?` style="background:${dayColor[di]}"`:""}>
        <div class="wb-col-h"><b>${dl}</b><span>${md}</span>${isToday?'<span class="wb-todaytag">오늘</span>':''}<button class="wb-add" data-wbcolorbtn="${di}" data-wbkey="${monKey}" title="칸 배경색">🎨</button><button class="wb-add" data-wbtcolorbtn="${di}" data-wbkey="${monKey}" title="글자 색" style="font-weight:800;color:${dayTextColor[di]||"#5b6472"}">가</button><button class="wb-add" data-wbfilebtn="${monKey}::${di}" title="파일 첨부">📎</button><button class="wb-add" data-wbadd="${di}" data-wbkey="${monKey}" title="○ 항목 줄 추가">＋</button></div>
        <div class="wb-palette" data-wbpal="${monKey}::${di}" style="display:none">${WB_COLORS.map(([c,nm])=>`<button class="wb-sw ${dayColor[di]===c?'on':''}" data-wbcolor="${monKey}::${di}::${c}" title="${nm}" style="background:${c||"#fff"};${c?"":"background-image:linear-gradient(45deg,transparent 45%,#c0392b 45%,#c0392b 55%,transparent 55%)"}"></button>`).join("")}</div>
        <div class="wb-palette" data-wbtpal="${monKey}::${di}" style="display:none">${WB_TCOLORS.map(([c,nm])=>`<button class="wb-sw ${dayTextColor[di]===c?'on':''}" data-wbtcolor="${monKey}::${di}::${c}" title="글자 ${nm}" style="background:#fff;color:${c||"#111827"};font-weight:900;font-size:12px;line-height:1;display:flex;align-items:center;justify-content:center;${c?"":"background-image:linear-gradient(45deg,transparent 45%,#c0392b 45%,#c0392b 55%,transparent 55%)"}">${c?"가":""}</button>`).join("")}</div>
        <textarea class="wb-note" data-wbday="${di}" data-wbkey="${monKey}"${dayTextColor[di]?` style="color:${dayTextColor[di]}"`:""} placeholder="이 날 한 일·메모를 자유롭게 적으세요.&#10;">${esc(dayText[di]||"")}</textarea>
        <div class="wb-files" data-wbfiles="${monKey}::${di}"></div>
      </div>`;
  }).join("");
  return `<div class="wb-block">
    <div class="wb-block-h"><span class="wb-badge ${label==="이번 주"?"now":"next"}">${label}</span><span class="wb-range">${range}</span></div>
    <div class="wb-grid-wrap"><div class="wb-grid5">${cols}</div></div>
  </div>`;
}
function weeklyBoardHTML(){
  const mon = state.wbMonday ? new Date(state.wbMonday+"T00:00:00") : weekMondayOf();
  const monKey = localDateISO(mon);
  const isThis = monKey===localDateISO(weekMondayOf());
  const next=new Date(mon); next.setDate(mon.getDate()+7);
  return `<div class="card wb-wrap">
    <div class="wb-head">
      <h3 class="card-h" style="margin:0">🗓 주간 업무 메모</h3>
      <div class="wb-weeknav"><button id="wbPrev" title="이전 주">‹</button><span class="wb-range">기준: ${mon.getFullYear()}. ${mon.getMonth()+1}. ${mon.getDate()}(월)</span><button id="wbNext" title="다음 주">›</button></div>
      <button class="ghost-btn" id="wbThis" style="font-size:11px;padding:5px 10px;${isThis?'color:#b9c0c9':'color:#1c5d99'}">이번 주</button>
      <span class="hint-sm" style="margin-left:auto">이번 주·다음 주를 함께 관리합니다. 🎨 색상 · 📎 파일 첨부(끌어놓기 가능) · ＋ 항목 줄 추가</span>
    </div>
    ${wbWeekBlockHTML(mon, "이번 주")}
    ${wbWeekBlockHTML(next, "다음 주")}
    <input type="file" id="wbFileInput" multiple style="display:none">
  </div>`;
}
function bindWeeklyBoard(){
  const cur=()=> state.wbMonday? new Date(state.wbMonday+"T00:00:00"): weekMondayOf();
  const setMon=(m)=>{ state.wbMonday=localDateISO(m); rerender(); };
  const p=$("wbPrev"); if(p) p.onclick=()=>{ const m=cur(); m.setDate(m.getDate()-7); setMon(m); };
  const n=$("wbNext"); if(n) n.onclick=()=>{ const m=cur(); m.setDate(m.getDate()+7); setMon(m); };
  const th=$("wbThis"); if(th) th.onclick=()=>setMon(weekMondayOf());
  // 각 textarea는 자신의 주(wbkey)에 저장 — 이번 주·다음 주 독립 관리
  document.querySelectorAll("[data-wbday]").forEach(ta=>{ const _wbStore=()=>{ const key=ta.dataset.wbkey; const wk=wbWeek(key); wk.dayText=wk.dayText||["","","","",""]; wk.dayText[+ta.dataset.wbday]=ta.value; wbSetWeek(key,wk); }; ta.oninput=_wbStore; ta.onblur=_wbStore; });
  document.querySelectorAll("[data-wbadd]").forEach(b=>b.onclick=()=>{ const di=+b.dataset.wbadd; const key=b.dataset.wbkey; const ta=document.querySelector(`[data-wbday="${di}"][data-wbkey="${key}"]`); if(!ta)return; const cu=ta.value; ta.value=cu+((cu && !cu.endsWith("\n"))?"\n":"")+"○ "; ta.focus(); try{ ta.setSelectionRange(ta.value.length, ta.value.length); }catch(e){} const wk=wbWeek(key); wk.dayText=wk.dayText||["","","","",""]; wk.dayText[di]=ta.value; wbSetWeek(key,wk); });
  // 요일 칸 색상 선택
  document.querySelectorAll("[data-wbcolorbtn]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); const key=b.dataset.wbkey, di=b.dataset.wbcolorbtn;
    const pal=document.querySelector(`[data-wbpal="${key}::${di}"]`); if(!pal) return;
    const opening = pal.style.display==="none";
    document.querySelectorAll("[data-wbpal]").forEach(p=>p.style.display="none");
    pal.style.display = opening ? "flex" : "none";
  });
  document.querySelectorAll("[data-wbcolor]").forEach(s=>s.onclick=(e)=>{ e.stopPropagation(); const [key,di,color]=s.dataset.wbcolor.split("::");
    const wk=wbWeek(key); wk.dayColor=wk.dayColor||["","","","",""]; wk.dayColor[+di]=color||""; wbSetWeek(key,wk); rerender(); });
  // 글자 색 선택
  document.querySelectorAll("[data-wbtcolorbtn]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); const key=b.dataset.wbkey, di=b.dataset.wbtcolorbtn;
    const pal=document.querySelector(`[data-wbtpal="${key}::${di}"]`); if(!pal) return;
    const opening = pal.style.display==="none";
    document.querySelectorAll("[data-wbpal],[data-wbtpal]").forEach(p=>p.style.display="none");
    pal.style.display = opening ? "flex" : "none";
  });
  document.querySelectorAll("[data-wbtcolor]").forEach(s=>s.onclick=(e)=>{ e.stopPropagation(); const [key,di,color]=s.dataset.wbtcolor.split("::");
    const wk=wbWeek(key); wk.dayTextColor=wk.dayTextColor||["","","","",""]; wk.dayTextColor[+di]=color||""; wbSetWeek(key,wk); rerender(); });
  if(!window._wbPalClose){ window._wbPalClose=true; document.addEventListener("click",()=>{ document.querySelectorAll("[data-wbpal],[data-wbtpal]").forEach(p=>p.style.display="none"); }); }
  // ── 요일 칸 파일 첨부 (IndexedDB · 부서별 · 주/요일 키) ──
  const WB_FOLDER="[주간자료]";
  const wbRenderFiles=async()=>{ let all=[]; try{ all=await FileDB.all(); }catch(e){ return; }
    document.querySelectorAll("[data-wbfiles]").forEach(box=>{
      const [key,di]=box.dataset.wbfiles.split("::");
      const listF=all.filter(r=>r.ws===wsCurrent()&&r.folder===WB_FOLDER&&r.wbKey===key&&String(r.wbDay)===di).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
      box.innerHTML=listF.map(r=>`<div class="wb-file" data-wbfopen="${r.id}" title="${esc(r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기"><span>${fileIcon(r.name)}</span><b>${esc(r.name)}</b><span class="wb-file-x" data-wbfdel="${r.id}" title="삭제">×</span></div>`).join("");
      box.querySelectorAll("[data-wbfopen]").forEach(c=>c.onclick=async(e)=>{ if(e.target.closest("[data-wbfdel]")) return; try{ const r=await FileDB.get(c.dataset.wbfopen); if(r) downloadDataURL(r.dataUrl,r.name); }catch(err){ alert("열기 실패"); } });
      box.querySelectorAll("[data-wbfdel]").forEach(x=>x.onclick=async(e)=>{ e.stopPropagation(); const r=await FileDB.get(x.dataset.wbfdel); if(!r) return; if(!confirm(`「${r.name}」을(를) 삭제할까요?`)) return; await FileDB.del(r.id); wbRenderFiles(); });
    });
  };
  const wbSaveFiles=async(key, di, fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"wbf_"+uid(), ws:wsCurrent(), folder:WB_FOLDER, wbKey:key, wbDay:String(di), name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
      catch(err){ alert("저장 실패: "+(err.message||err)); }
    }
    if(ok) wbRenderFiles();
  };
  const wbIn=$("wbFileInput");
  document.querySelectorAll("[data-wbfilebtn]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); if(!wbIn) return; const [key,di]=b.dataset.wbfilebtn.split("::");
    wbIn.onchange=()=>{ const arr=[...wbIn.files]; wbIn.value=""; wbSaveFiles(key, di, arr); }; wbIn.click(); });
  // 요일 칸 드래그 앤 드롭
  document.querySelectorAll(".wb-col").forEach(col=>{
    const ta=col.querySelector("[data-wbday]"); if(!ta) return; const key=ta.dataset.wbkey, di=ta.dataset.wbday;
    ["dragenter","dragover"].forEach(ev=>col.addEventListener(ev,e=>{ if(e.dataTransfer&&[...(e.dataTransfer.types||[])].includes("Files")){ e.preventDefault(); e.stopPropagation(); col.classList.add("wb-drop"); } }));
    col.addEventListener("dragleave",e=>{ if(!col.contains(e.relatedTarget)) col.classList.remove("wb-drop"); });
    col.addEventListener("drop",e=>{ if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); col.classList.remove("wb-drop"); wbSaveFiles(key, di, e.dataTransfer.files); } });
  });
  wbRenderFiles();
}
function dutyEmptyRow(){ return {id:"duty_"+uid(), dept:"", rank:"", name:"", contact:"", duties:"", assignDate:"", backup:""}; }
function loadDutyTable(){ let a=loadGlobal("bigdata:dutyTable", null); if(!Array.isArray(a)||!a.length){ a=[dutyEmptyRow()]; saveDutyTable(a); } return a; }
function saveDutyTable(a){ try{ saveGlobal("bigdata:dutyTable", a); }catch(e){} }
function dutyTableHTML(){
  const rows=loadDutyTable();
  const open=loadGlobal("bigdata:dutyOpen", true);
  return `<div class="card" style="margin-bottom:14px">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;${open?'margin-bottom:10px':''}">
      <h3 class="card-h" style="margin:0">📎 붙임 — 분장사무</h3>
      <span class="hint-sm">소속·직위·담당 업무를 표로 관리합니다. 칸을 클릭해 바로 수정하면 저장됩니다.</span>
      <button class="ghost-btn" id="dutyToggle" style="font-size:11px;padding:4px 10px;margin-left:auto">${open?'▲ 접기':'▼ 펼치기'}</button>
      <button class="cta" id="dutyAdd" style="font-size:11px;padding:6px 12px">＋ 행 추가</button>
    </div>
    ${open?`<div style="overflow-x:auto"><table class="duty-tbl">
      <colgroup><col style="width:10%"><col style="width:8%"><col style="width:11%"><col style="width:44%"><col style="width:11%"><col style="width:10%"><col style="width:32px"></colgroup>
      <thead><tr><th>소  속</th><th>직위<br>(직급)</th><th>이름<br>(연락처)</th><th>분 장 사 무</th><th>現 보직일</th><th>대직자</th><th></th></tr></thead>
      <tbody>
        ${rows.map(r=>`<tr data-dutyrow="${r.id}">
          <td><input class="duty-in duty-b" data-df="dept" value="${esc(r.dept)}" placeholder=""></td>
          <td><input class="duty-in" data-df="rank" value="${esc(r.rank)}" placeholder=""></td>
          <td><input class="duty-in duty-b" data-df="name" value="${esc(r.name)}" placeholder="이름"><input class="duty-in duty-sub" data-df="contact" value="${esc(r.contact)}" placeholder="(연락처)"></td>
          <td><textarea class="duty-ta" data-df="duties" rows="6" placeholder="담당 업무를 한 줄에 하나씩 적으세요.&#10;">${esc(r.duties)}</textarea></td>
          <td><input class="duty-in" data-df="assignDate" value="${esc(r.assignDate)}" placeholder="2025. 9. 22."></td>
          <td><input class="duty-in" data-df="backup" value="${esc(r.backup)}" placeholder="대직자"></td>
          <td style="text-align:center;vertical-align:middle"><button class="duty-del" data-dutydel="${r.id}" title="행 삭제">×</button></td>
        </tr>`).join("")}
      </tbody>
    </table></div>`:""}
  </div>`;
}
function bindDutyTable(){
  const tg=$("dutyToggle"); if(tg) tg.onclick=()=>{ saveGlobal("bigdata:dutyOpen", !loadGlobal("bigdata:dutyOpen",true)); rerender(); };
  const ad=$("dutyAdd"); if(ad) ad.onclick=()=>{ const rows=loadDutyTable(); rows.push(dutyEmptyRow()); saveDutyTable(rows); saveGlobal("bigdata:dutyOpen",true); rerender(); };
  document.querySelectorAll("[data-dutyrow]").forEach(tr=>{
    const id=tr.dataset.dutyrow;
    tr.querySelectorAll("[data-df]").forEach(el=>{ el.onblur=()=>{ const rows=loadDutyTable(); const r=rows.find(x=>x.id===id); if(r){ r[el.dataset.df]=el.value; saveDutyTable(rows); } }; });
    const del=tr.querySelector("[data-dutydel]"); if(del) del.onclick=()=>{ if(!confirm("이 행을 삭제할까요?"))return; let rows=loadDutyTable().filter(x=>x.id!==id); if(rows.length===0) rows=[dutyEmptyRow()]; saveDutyTable(rows); rerender(); };
  });
}
function loadPerf(){ const o=loadGlobal("bigdata:perfMgmt",{}); return (o&&typeof o==="object"&&!Array.isArray(o))?o:{}; }
function savePerf(o){ try{ saveGlobal("bigdata:perfMgmt",o); }catch(e){} }
function perfVal(y,key){ const yr=loadPerf()[y]||{}; return yr[key]||""; }
function perfSet(y,key,val){ const all=loadPerf(); all[y]=all[y]||{}; all[y][key]=val; savePerf(all); }
function perfRecRows(y,q){
  const all=loadPerf(); const yr=all[y]||{};
  if(Array.isArray(yr["recT_"+q])) return yr["recT_"+q];
  let rows=[]; const old=yr["rec_"+q];
  if(old && typeof old==="string" && old.trim()) rows=[{id:"rr_"+uid(), task:"", progress:old, opinion:"", level:""}];
  all[y]=all[y]||{}; all[y]["recT_"+q]=rows; savePerf(all);
  return rows;
}
function perfSetRecRows(y,q,rows){ const all=loadPerf(); all[y]=all[y]||{}; all[y]["recT_"+q]=rows; savePerf(all); }
function perfTpl(key){
  if(key==="plan") return "□ 평정대상기간 : 20○○. 11. 1. ~ 20○○. 10. 31.\n□ 성명 :          소속 :          직위·직급 :          현보직일 :\n\n1. 담당업무\n ○ \n ○ \n\n2. 성과계획\n [1] 성과목표(단위과제) : \n   - 일정·계획 : \n   - 주요성과·산출물 : \n   - 담당역할 : \n [2] 성과목표(단위과제) : \n   - 일정·계획 : \n   - 주요성과·산출물 : \n   - 담당역할 : ";
  if(key.indexOf("rec_")===0){ const lbl={rec_q1:"1분기 · 11월~1월",rec_q2:"2분기 · 2월~4월",rec_q3:"3분기 · 5월~7월",rec_q4:"4분기 · 8월~10월"}[key]||""; return "1. 담당업무\n ○ \n\n2. 성과목표 진척상황 점검 ("+lbl+")\n ○ 단위과제 : \n   - 중간추진 실적 : \n   - 평정자 의견 : \n   - 질적 수준 : (①불량 ②미흡 ③보통 ④우수 ⑤탁월)\n ○ 단위과제 : \n   - 중간추진 실적 : \n   - 평정자 의견 : \n   - 질적 수준 : "; }
  if(key.indexOf("itv_")===0){ const lbl={itv_apr:"상반기(4월말 기준)",itv_oct:"하반기(10월말 기준)"}[key]||""; return "□ 소속 :          직급 :          성명 :          평정기간 : "+lbl+"\n\n○ 우수한 점\n  - \n\n○ 부족한 점\n  - \n\n○ 협업 추진사항\n  - "; }
  return "";
}
function perfScheduleHTML(){
  const now=new Date(); const cm=now.getMonth()+1;
  const cell=(m)=>{ const evs=PERF_EVENTS.filter(e=>e.m===m); const cur=m===cm; const clk=evs.length>0;
    return `<div class="psch-cell${cur?' cur':''}${clk?' psch-clk':''}"${clk?` data-pschmonth="${m}"`:''}>
      <div class="psch-m">${m}월${cur?' <span class="psch-now">이달</span>':''}</div>
      <div class="psch-tags">${evs.length?evs.map(e=>`<span class="psch-tag" style="background:${e.color}22;color:${e.color}">${e.tag}</span>`).join(""):'<span class="psch-empty">·</span>'}</div>
      ${clk?'<div class="psch-go">작성 ＋</div>':''}
    </div>`; };
  const thisMonth=PERF_EVENTS.filter(e=>e.m===cm);
  let up=PERF_EVENTS.filter(e=>e.m>cm).sort((a,b)=>a.m-b.m); let wrap=false;
  if(!up.length){ up=PERF_EVENTS.slice().sort((a,b)=>a.m-b.m); wrap=true; }
  const nextM=up.length?up[0].m:null; const nextEvs=up.filter(e=>e.m===nextM);
  return `<div class="psch">
    <div class="psch-grid">${[1,2,3,4,5,6,7,8,9,10,11,12].map(cell).join("")}</div>
    <div class="psch-now-box">
      <div><b>이번 달(${cm}월) 할 일</b> — ${thisMonth.length? thisMonth.map(e=>esc(e.label)).join(" · ") : "정기 일정 없음 · 평상시 업무 기록을 권장합니다"}</div>
      <div style="margin-top:4px;color:#5b6472"><b>다가오는 일정</b> — ${nextEvs.length? `${wrap?'내년 ':''}${nextM}월: ${nextEvs.map(e=>esc(e.label)).join(" · ")}` : "-"}</div>
    </div>
    <div class="psch-legend"><span style="color:#2f80c8">■ 계획(연초)</span><span style="color:#27ae60">■ 기록(분기 1·4·7·10월)</span><span style="color:#c0392b">■ 면담·근평(4·10월말)</span></div>
  </div>`;
}
function perfMgmtHTML(){
  const y = state.perfYear || state.majorYear || "2026";
  const open = state.perfOpen || {};
  const item=(key, icon, title, hint)=>{
    const saved = perfVal(y,key); const has = !!(saved && saved.trim()); const isOpen = !!open[key];
    return `<div class="perf-item${isOpen?' open':''}">
      <div class="perf-head" data-perfopen="${key}">
        <span class="perf-ico">${icon}</span>
        <span class="perf-title">${title}</span>
        <span class="perf-hint hint-sm">${hint}</span>
        <span class="perf-badge${has?'':' empty'}">${has?'작성됨':'미작성'}</span>
        <span class="perf-arrow">${isOpen?'▲':'▼'}</span>
      </div>
      ${isOpen?`<div class="perf-body">
        ${!has?`<button class="ghost-btn" data-perftpl="${key}" style="font-size:11px;padding:4px 10px;margin-bottom:6px">＋ 서식 넣기</button>`:''}
        <textarea class="perf-ta" data-perfkey="${key}" placeholder="내용을 입력하세요. 빈 칸이면 「＋ 서식 넣기」로 항목 틀을 넣을 수 있습니다.">${esc(saved)}</textarea>
      </div>`:''}
    </div>`;
  };
  const QLBL={q1:"11월 ~ 1월", q2:"2월 ~ 4월", q3:"5월 ~ 7월", q4:"8월 ~ 10월"};
  const QNAME={q1:"1분기", q2:"2분기", q3:"3분기", q4:"4분기"};
  const LVLS=["","①불량","②미흡","③보통","④우수","⑤탁월"];
  const recItem=(q)=>{
    const key="rec_"+q; const isOpen=!!open[key]; const rows=perfRecRows(y,q);
    const has=rows.some(r=>(r.task||r.progress||r.opinion||r.level));
    const period=QLBL[q];
    return `<div class="perf-item${isOpen?' open':''}">
      <div class="perf-head" data-perfopen="${key}">
        <span class="perf-ico">📊</span>
        <span class="perf-title">${QNAME[q]}</span>
        <span class="perf-hint hint-sm">${period}</span>
        <span class="perf-badge${has?'':' empty'}">${has?'작성됨':'미작성'}</span>
        <span class="perf-arrow">${isOpen?'▲':'▼'}</span>
      </div>
      ${isOpen?`<div class="perf-body">
        <div class="rec-period">기간 <b>${period}</b> · 단위과제별 <b>중간 추진 실적 · 평정자 의견 · 질적 수준</b>을 적습니다.</div>
        <div style="overflow-x:auto"><table class="rec-tbl">
          <colgroup><col style="width:19%"><col style="width:40%"><col style="width:26%"><col style="width:13%"><col style="width:28px"></colgroup>
          <thead><tr><th>단위과제</th><th>중간 추진 실적</th><th>평정자 의견</th><th>질적 수준</th><th></th></tr></thead>
          <tbody>
            ${rows.length===0?`<tr><td colspan="5" class="rec-empty">아래 「＋ 단위과제 추가」로 행을 추가하세요.</td></tr>`:rows.map(r=>`<tr data-recrow="${q}::${r.id}">
              <td><textarea class="rec-in rec-b" data-rf="task" placeholder="">${esc(r.task||"")}</textarea></td>
              <td><textarea class="rec-in" data-rf="progress" placeholder="○ 추진 실적을 한 줄에 하나씩">${esc(r.progress||"")}</textarea></td>
              <td><textarea class="rec-in" data-rf="opinion" placeholder="평정자 의견(분기별)">${esc(r.opinion||"")}</textarea></td>
              <td><select class="rec-lvl" data-rf="level">${LVLS.map(o=>`<option value="${o}" ${r.level===o?'selected':''}>${o||"- 선택 -"}</option>`).join("")}</select></td>
              <td class="rec-delc"><button class="duty-del" data-recdel="${q}::${r.id}" title="행 삭제">×</button></td>
            </tr>`).join("")}
          </tbody>
        </table></div>
        <button class="ghost-btn" data-recadd="${q}" style="font-size:11px;padding:5px 11px;margin-top:8px">＋ 단위과제 추가</button>
      </div>`:''}
    </div>`;
  };
  return `<div class="card" style="margin-bottom:14px">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <h3 class="card-h" style="margin:0">📈 성과 관리</h3>
      <span class="hint-sm">성과계획서·주기적 성과기록·성과면담을 연도·분기별로 모아 둡니다. 항목을 클릭하면 펼쳐서 바로 작성·수정됩니다.</span>
      <div class="wb-weeknav" style="margin-left:auto"><button id="perfPrev" title="이전 연도">‹</button><span class="wb-range">${y}년</span><button id="perfNext" title="다음 연도">›</button></div>
    </div>
    <p class="hint-sm" style="margin:0 0 10px;color:#6b7480">보직은 보통 <b>6개월·1년·2년</b> 주기로 바뀝니다. 성과 문서는 <b>연도별</b>로 보관되니, 보직이 바뀌면 위 분장사무 표를 갱신하고 해당 연도에 이어서 작성하세요. 평정대상기간은 <b>전년 11월 ~ 당년 10월</b> 기준입니다.</p>
    ${perfScheduleHTML()}
    <details id="perfWrap" class="perf-wrap"${state.perfWrapOpen?" open":""} style="margin-top:12px;border:1px solid var(--line);border-radius:10px;background:#fbfcfd">
      <summary style="cursor:pointer;padding:10px 12px;font-weight:800;color:#5b6472;user-select:none;list-style:none">📋 성과계획서 · 주기적 성과기록 · 성과면담 <span class="hint-sm" style="font-weight:400">(클릭해 펼치기 / 접기)</span></summary>
      <div style="padding:2px 12px 12px">
        <div class="perf-group-t">📄 ① 성과계획서 </div>
        ${item("plan","📄","성과계획서","담당업무 · 성과목표 · 일정 · 산출물 · 담당역할")}
        <div class="perf-group-t" style="margin-top:12px">📊 ② 주기적 성과기록 관리 </div>
        ${recItem("q1")}
        ${recItem("q2")}
        ${recItem("q3")}
        ${recItem("q4")}
        <div class="perf-group-t" style="margin-top:12px">💬 ③ 성과면담 결과 </div>
        ${item("itv_apr","💬","상반기 면담","4월말 기준 · 우수한 점 / 부족한 점 / 협업")}
        ${item("itv_oct","💬","하반기 면담","10월말 기준 · 우수한 점 / 부족한 점 / 협업")}
      </div>
    </details>
  </div>`;
}
function bindPerfMgmt(){
  { const pw=$("perfWrap"); if(pw) pw.addEventListener("toggle",()=>{ state.perfWrapOpen=pw.open; }); }
  const cy=()=> state.perfYear || state.majorYear || "2026";
  const MONTH_KEYS={1:["rec_q1"],2:["plan"],4:["rec_q2","itv_apr"],7:["rec_q3"],10:["rec_q4","itv_oct"]};
  document.querySelectorAll("[data-pschmonth]").forEach(c=>c.onclick=()=>{ const m=+c.dataset.pschmonth; const keys=MONTH_KEYS[m]||[]; if(!keys.length)return; state.perfOpen=state.perfOpen||{}; keys.forEach(k=>state.perfOpen[k]=true); state._perfScrollTo=keys[0]; rerender(); });
  if(state._perfScrollTo){ const k=state._perfScrollTo; state._perfScrollTo=null; setTimeout(()=>{ const h=document.querySelector(`[data-perfopen="${k}"]`); if(h&&h.scrollIntoView) h.scrollIntoView({behavior:"smooth",block:"center"}); },70); }
  document.querySelectorAll("[data-perfopen]").forEach(h=>h.onclick=()=>{ const k=h.dataset.perfopen; state.perfOpen=state.perfOpen||{}; state.perfOpen[k]=!state.perfOpen[k]; rerender(); });
  document.querySelectorAll("[data-perfkey]").forEach(ta=>{ ta.onblur=()=>{ perfSet(cy(), ta.dataset.perfkey, ta.value); }; });
  document.querySelectorAll("[data-perftpl]").forEach(b=>b.onclick=()=>{ const k=b.dataset.perftpl; const ta=document.querySelector(`[data-perfkey="${k}"]`); if(!ta)return; ta.value=perfTpl(k); perfSet(cy(),k,ta.value); b.style.display="none"; ta.focus(); try{ ta.setSelectionRange(0,0); }catch(e){} });
  document.querySelectorAll("[data-recadd]").forEach(b=>b.onclick=()=>{ const q=b.dataset.recadd; const rows=perfRecRows(cy(),q); rows.push({id:"rr_"+uid(),task:"",progress:"",opinion:"",level:""}); perfSetRecRows(cy(),q,rows); rerender(); });
  document.querySelectorAll("[data-recrow]").forEach(tr=>{ const parts=tr.dataset.recrow.split("::"); const q=parts[0], id=parts[1];
    tr.querySelectorAll("[data-rf]").forEach(el=>{ const isSel=el.tagName==="SELECT"; el[isSel?"onchange":"onblur"]=()=>{ const rows=perfRecRows(cy(),q); const r=rows.find(x=>x.id===id); if(r){ r[el.dataset.rf]=el.value; perfSetRecRows(cy(),q,rows); } }; }); });
  document.querySelectorAll("[data-recdel]").forEach(b=>b.onclick=()=>{ if(!confirm("이 과제 행을 삭제할까요?"))return; const parts=b.dataset.recdel.split("::"); const q=parts[0], id=parts[1]; perfSetRecRows(cy(),q,perfRecRows(cy(),q).filter(x=>x.id!==id)); rerender(); });
  const pv=$("perfPrev"); if(pv) pv.onclick=()=>{ state.perfYear=String((+cy())-1); rerender(); };
  const nx=$("perfNext"); if(nx) nx.onclick=()=>{ state.perfYear=String((+cy())+1); rerender(); };
}
function mjGroups(){
  let g=loadGlobal("bigdata:mjGroups", null);
  if(!Array.isArray(g)){ g=MJ_GROUP_SEED.map((x,i)=>({...x, color:MEMBER_COLORS[i%MEMBER_COLORS.length]})); saveGlobal("bigdata:mjGroups", g); }
  return g;
}
function mjSaveGroups(list){ saveGlobal("bigdata:mjGroups", list); }
function mjGroupColor(gid){ const g=mjGroups().find(x=>x.id===gid); return g?g.color:"#8a93a0"; }
function majorMemoHTML(){
  const folded = state.mjMemoFold!==false; // 기본 접힘
  const notes=loadNotes();
  const mws=notes.filter(n=>n.mywork && !n.workCard);
  const row=(n)=>{ const t=n.created||n.updated||0; const d=t?new Date(t):null; const dl=d?`${d.getMonth()+1}/${d.getDate()}`:""; const label=((n.title||"").trim())||((n.body||"").split("\n")[0]||"(내용 없음)"); const open=state.mjMemoOpen===n.id;
    return `<div class="rp-chip" data-mjmw="${esc(n.id)}" style="cursor:default;flex-direction:column;align-items:stretch;${open?"background:#eef6ff;border-color:#bcdcf5;":""}">
      <div style="display:flex;align-items:center;gap:6px;width:100%">
        <span data-mjdrag="${esc(n.id)}" draggable="true" title="끌어서 위 업무 카드에 넣기 · 메모함 순서 이동" style="cursor:grab;color:#b7c3d0;flex:0 0 auto">⠿</span>
        <span data-mjopen="${esc(n.id)}" style="display:flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer">
          <span style="color:#1c5d99;font-weight:700;font-size:11px;flex:0 0 auto">📅${dl}</span>
          <b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;color:${esc(n.tcolor||"#1c5d99")}">${esc(label.slice(0,50))}</b>
          <span style="color:#b7bfc9;flex:0 0 auto">${open?"▴":"▾"}</span>
        </span>
        <button class="ghost-btn" data-mjback="${esc(n.id)}" title="메모함에서 빼기 (메모장에는 그대로 있음)" style="font-size:11px;padding:2px 8px;color:#1c5d99;flex:0 0 auto">↩ 메모장으로</button>
      </div>
      ${open?`<div style="margin-top:6px;padding:8px 10px;background:#fff;border:1px solid #e3ecf5;border-radius:8px;font-size:${Number(n.size)||13.5}px;color:${esc(n.tcolor||"#2c3440")};white-space:pre-wrap;line-height:1.65">${esc((n.body||"").trim()||"(내용 없음)")}</div>`:""}
    </div>`; };
  return `<div class="card" style="margin-bottom:14px;padding:0;overflow:hidden">
    <div id="mmFoldHead2" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;cursor:pointer;user-select:none;${folded?'':'border-bottom:1px solid var(--line)'}">
      <div style="min-width:0">
        <h3 class="card-h" style="margin:0">📥 업무 메모함</h3>
        <span class="hint-sm">🗂로 담은 메모 모음 · ⠿로 끌어 위 업무 카드에 배정 · 원본은 메모장에 그대로</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex:0 0 auto">
        <span class="hint-sm" style="white-space:nowrap">${mws.length}건</span>
        <span style="font-size:13px;font-weight:800;color:#6741a3;white-space:nowrap">${folded?'▾ 펼치기':'▴ 접기'}</span>
      </div>
    </div>
    ${folded?"":`<div style="padding:12px 16px 16px">
      ${mws.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:7px;align-items:start">${mws.map(row).join("")}</div>`:`<div class="rp-empty">메모장에서 메모 칩의 🗂 버튼을 누르면 여기에 담깁니다. (메모장 원본은 그대로 유지)</div>`}
    </div>`}
  </div>`;
}
function bindMajorMemo(){
  const fh=$("mmFoldHead2"); if(fh) fh.onclick=()=>{ state.mjMemoFold = !(state.mjMemoFold!==false); rerender(); };
  if(state.mjMemoFold!==false) return;
  document.querySelectorAll("[data-mjopen]").forEach(sp=>sp.onclick=()=>{ const id=sp.dataset.mjopen; state.mjMemoOpen=(state.mjMemoOpen===id)?null:id; rerender(); });
  document.querySelectorAll("[data-mjback]").forEach(bt=>bt.onclick=()=>{ const a=loadNotes(); const it=a.find(x=>x.id===bt.dataset.mjback); if(it){ it.mywork=false; saveNotes(a); rerender(); } });
  document.querySelectorAll("[data-mjdrag]").forEach(h=>{ h.addEventListener("dragstart",e=>{ state._mjMemoDrag=h.dataset.mjdrag; try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",state._mjMemoDrag); }catch(_){ } }); h.addEventListener("dragend",()=>{ setTimeout(()=>{ state._mjMemoDrag=null; },80); }); });
  document.querySelectorAll("[data-mjmw]").forEach(row=>{
    row.addEventListener("dragover",e=>{ if(state._mjMemoDrag&&state._mjMemoDrag!==row.dataset.mjmw){ e.preventDefault(); row.style.outline="2px dashed #1c5d99"; }});
    row.addEventListener("dragleave",()=>{ row.style.outline=""; });
    row.addEventListener("drop",e=>{ if(state._mjMemoDrag&&state._mjMemoDrag!==row.dataset.mjmw){ e.preventDefault(); e.stopPropagation(); const a=loadNotes(); const f=a.findIndex(x=>x.id===state._mjMemoDrag); const tid=row.dataset.mjmw; if(f>-1){ const [mv]=a.splice(f,1); const to=a.findIndex(x=>x.id===tid); a.splice(Math.max(to,0),0,mv); saveNotes(a); } state._mjMemoDrag=null; row.style.outline=""; rerender(); }});
  });
}
function mjByteLen(t){ try{ return new TextEncoder().encode(String(t||"")).length; }catch(e){ return String(t||"").length*3; } }
function mjMemosLoad(){ const o=loadGlobal("bigdata:mjMemos",{}); return (o&&typeof o==="object"&&!Array.isArray(o))?o:{}; }
function mjMemosSave(o){ try{ saveGlobal("bigdata:mjMemos",o); }catch(e){} }
function mjMemosOf(gid){ const a=mjMemosLoad()[gid]; return Array.isArray(a)?a:[]; }
function majorDocsHTML(){
  const groups=mjGroups();
  return `<div class="card" style="margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <h3 class="card-h" style="margin:0">📁 나의 업무 문서함 <span class="hint-sm" id="mjTotalCnt"></span></h3>
      <div style="display:flex;gap:5px"><button class="ghost-btn" id="mjGoHandover" style="font-size:12px;padding:6px 12px;color:#2c6289;font-weight:700" title="업무 카드(사무분장) 기준으로 월별·분기별·연도별 정리와 AI 요약">🤝 인수인계 정리</button><button class="cta" id="mjGroupAdd" style="font-size:12px;padding:6px 14px">＋ 업무 추가</button></div>
    </div>
    <p class="hint-sm" style="margin:6px 0 12px">업무 단위로 계획서·제안서·공문·참고자료를 정리합니다. <b style="color:#1c5d99">파일을 업무 카드 위로 끌어다 놓으면</b> 해당 업무 자료로 저장되고, 카드 아래에 목록으로 쌓입니다. <b style="color:#2b8a3e">카드를 좌우로 끌면(⠿) 순서를 바꿀 수 있습니다.</b> (파일당 30MB 이내 · 부서별 분리 저장 · 2026년 기준)</p>
    <input type="file" id="mjGroupFile" multiple style="display:none">
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;align-items:start">
      ${groups.map((g,i)=>`
        <div class="mjg-wrap" data-mjgwrap="${g.id}" style="display:flex;flex-direction:column;gap:6px;min-width:0">
          <div class="team-card mjg-card" data-mjdrop="${g.id}" data-mjidx="${i}" draggable="true" style="border-left:4px solid ${g.color};padding:9px 11px;cursor:grab" title="파일을 이 카드 위로 드래그하면 「${esc(g.name)}」 자료로 저장 · 카드를 좌우로 끌면 순서 이동">
            <div style="display:flex;align-items:center;gap:6px">
              <span class="mjg-grip" style="color:#c2cad6;font-size:12px;cursor:grab;flex:0 0 auto" title="끌어서 순서 이동">⠿</span>
              <h3 style="margin:0;font-size:13px;font-weight:800;color:${g.color};flex:1;min-width:0;word-break:keep-all;line-height:1.35">${esc(g.name)}</h3>
              <span class="team-no" style="flex:0 0 auto">${String(i+1).padStart(2,"0")}</span>
            </div>
            <div style="display:flex;gap:3px;margin-top:7px;flex-wrap:wrap">
              <button class="ghost-btn" data-mjgadd="${g.id}" style="color:#1c5d99;font-weight:700;padding:2px 8px;font-size:10.5px">＋ 파일</button>
              <button class="ghost-btn" data-mjgmemo="${g.id}" style="color:#8a5a00;font-weight:700;padding:2px 8px;font-size:10.5px" title="이 업무에 대한 메모 작성(500바이트 이내)">＋ 메모</button>
              <button class="edit-btn" data-mjgedit="${g.id}" style="padding:2px 6px;font-size:10.5px" title="업무명 수정">✎</button>
              <button class="ghost-btn" data-mjgdel="${g.id}" style="color:#c0392b;padding:2px 6px;font-size:10.5px" title="업무 삭제">🗑</button>
            </div>
          </div>
          <div class="tmf-list" data-mjglist="${g.id}" style="display:flex;flex-direction:column;gap:4px"></div>
          ${state.mjMemoOpen===g.id?`<div class="mjm-box">
            <textarea class="mjm-input" data-mjminput="${g.id}" rows="3" placeholder="이 업무에 대한 메모를 적으세요. (협의사항·진행상황·유의점 등)"></textarea>
            <div class="mjm-foot"><span class="mjm-bytes" data-mjmbytes="${g.id}">0 / ${MJ_MEMO_MAX} byte</span><button class="ghost-btn mjm-cancel" data-mjmcancel="${g.id}">취소</button><button class="cta mjm-save" data-mjmsave="${g.id}">저장</button></div>
          </div>`:""}
          ${(function(){ const ms=mjMemosOf(g.id); if(!ms.length) return "";
            return `<div class="mjm-list">${ms.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(m=>{ const dt=m.at?new Date(m.at):null; const ds=dt?`${dt.getMonth()+1}.${dt.getDate()}`:"";
              return `<div class="mjm-item" style="border-left-color:${g.color}"><div class="mjm-txt">${esc(m.text)}</div><div class="mjm-meta"><span>${ds}</span><button data-mjmedit="${g.id}::${m.id}" title="수정">✎</button><button data-mjmdel="${g.id}::${m.id}" title="삭제">×</button></div></div>`; }).join("")}</div>`;
          })()}
          ${(function(){ const wms=loadNotes().filter(n=>n.mywork&&n.workCard===g.id); if(!wms.length) return "";
            return `<div style="display:flex;flex-direction:column;gap:4px;margin-top:6px">${wms.map(n=>{ const open=state.mjcOpen===n.id; const t=n.created?new Date(n.created):null; const dl=t?`${t.getMonth()+1}/${t.getDate()}`:""; const label=((n.title||"").trim())||((n.body||"").split("\n")[0]||"(내용 없음)");
              return `<div class="rp-chip" style="cursor:default;flex-direction:column;align-items:stretch;padding:4px 8px;${open?"background:#eef6ff;border-color:#bcdcf5;":""}">
                <div style="display:flex;align-items:center;gap:5px;width:100%">
                  <span data-mjcopen="${esc(n.id)}" style="display:flex;align-items:center;gap:5px;flex:1;min-width:0;cursor:pointer"><span style="font-size:10.5px;color:#8a5a00;font-weight:700;flex:0 0 auto">📝${dl}</span><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:${esc(n.tcolor||"#1c5d99")}">${esc(label.slice(0,40))}</b><span style="color:#b7bfc9;flex:0 0 auto;font-size:10px">${open?"▴":"▾"}</span></span>
                  <b data-mjcback="${esc(n.id)}" title="업무 메모함으로 되돌리기" style="cursor:pointer;color:#1c5d99;font-size:11px;flex:0 0 auto">↩</b>
                </div>
                ${open?`<div style="margin-top:4px;padding:6px 8px;background:#fff;border:1px solid #e3ecf5;border-radius:7px;font-size:12px;white-space:pre-wrap;line-height:1.6;color:#2c3440">${esc((n.body||"").trim()||"(내용 없음)")}</div>`:""}
              </div>`; }).join("")}</div>`; })()}
        </div>`).join("")}
    </div>
    <div id="mjUnfiledWrap" style="display:none"></div>
  </div>`;
}
function bindMajorDocs(){
  let curTargetGroup=null;
  // ── 업무별 메모 ──
  document.querySelectorAll("[data-mjgmemo]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); const gid=b.dataset.mjgmemo;
    state.mjMemoOpen=(state.mjMemoOpen===gid)?null:gid; rerender(); });
  document.querySelectorAll("[data-mjminput]").forEach(ta=>{
    const gid=ta.dataset.mjminput; const cnt=document.querySelector(`[data-mjmbytes="${gid}"]`);
    if(state.mjMemoEdit && state.mjMemoEdit.gid===gid){ ta.value=state.mjMemoEdit.text||""; }
    const upd=()=>{ let v=ta.value;
      while(mjByteLen(v)>MJ_MEMO_MAX){ v=v.slice(0,-1); }
      if(v!==ta.value) ta.value=v;
      if(cnt){ const n=mjByteLen(ta.value); cnt.textContent=`${n} / ${MJ_MEMO_MAX} byte`; cnt.style.color = n>MJ_MEMO_MAX*0.9 ? "#c0392b" : "#98a1ad"; } };
    ta.oninput=upd; ta.onkeydown=(e)=>e.stopPropagation(); upd(); setTimeout(()=>ta.focus(),0);
  });
  document.querySelectorAll("[data-mjmcancel]").forEach(b=>b.onclick=()=>{ state.mjMemoOpen=null; state.mjMemoEdit=null; rerender(); });
  document.querySelectorAll("[data-mjmsave]").forEach(b=>b.onclick=()=>{ const gid=b.dataset.mjmsave;
    const ta=document.querySelector(`[data-mjminput="${gid}"]`); if(!ta) return;
    const text=(ta.value||"").trim(); if(!text){ alert("메모 내용을 입력하세요."); return; }
    const all=mjMemosLoad(); const list=Array.isArray(all[gid])?all[gid]:[];
    if(state.mjMemoEdit && state.mjMemoEdit.gid===gid && state.mjMemoEdit.id){
      const t=list.find(x=>x.id===state.mjMemoEdit.id); if(t){ t.text=text; t.at=Date.now(); }
    } else { list.push({id:"mjm_"+uid(), text, at:Date.now()}); }
    all[gid]=list; mjMemosSave(all); state.mjMemoOpen=null; state.mjMemoEdit=null; rerender(); });
  document.querySelectorAll("[data-mjmedit]").forEach(b=>b.onclick=()=>{ const [gid,mid]=b.dataset.mjmedit.split("::");
    const m=mjMemosOf(gid).find(x=>x.id===mid); if(!m) return;
    state.mjMemoEdit={gid, id:mid, text:m.text}; state.mjMemoOpen=gid; rerender(); });
  document.querySelectorAll("[data-mjmdel]").forEach(b=>b.onclick=()=>{ const [gid,mid]=b.dataset.mjmdel.split("::");
    if(!confirm("이 메모를 삭제할까요?")) return;
    const all=mjMemosLoad(); all[gid]=(Array.isArray(all[gid])?all[gid]:[]).filter(x=>x.id!==mid); mjMemosSave(all); rerender(); });
  const saveFiles=async(gid, fileList)=>{ const arr=[...fileList]; if(!arr.length) return; let ok=0;
    for(const file of arr){ if(file.size>30*1048576){ alert(`「${file.name}」은 30MB 초과로 건너뜁니다.`); continue; }
      try{ const dataUrl=await fileToBase64(file); await FileDB.put({id:"mjd_"+uid(), ws:wsCurrent(), folder:MJ_FOLDER, groupId:gid, name:file.name, type:file.type, size:file.size, dataUrl, addedAt:Date.now()}); ok++; }
      catch(err){ alert("저장 실패: "+(err.message||err)); }
    }
    if(ok) renderMjDocs();
  };
  const fileRow=(r)=>{ const dt=r.addedAt?new Date(r.addedAt):null; const dstr=dt?`${String(dt.getMonth()+1).padStart(2,"0")}.${String(dt.getDate()).padStart(2,"0")}`:"";
    return `<div style="display:flex;align-items:center;gap:5px;background:#fff;border:1px solid var(--line2);border-radius:8px;padding:4px 7px;font-size:10.5px;box-shadow:0 1px 2px rgba(20,40,70,.05)">
      <span style="flex:0 0 auto">${fileIcon(r.name)}</span>
      <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;color:#1c3d6e" data-mjdl="${r.id}" title="${esc(r.title||r.name)} · ${fmtBytes(r.size)} — 클릭하여 열기/다운로드">${esc(r.title||r.name)}</b>
      <span class="hint-sm" style="color:#aab2bd;flex:0 0 auto;font-size:9.5px">${dstr}</span>
      <span data-mjmove="${r.id}" style="cursor:pointer;color:#8a93a0;flex:0 0 auto" title="다른 업무로 이동">⇄</span>
      <span data-mjrn="${r.id}" style="cursor:pointer;color:#8a93a0;flex:0 0 auto" title="제목 수정">✏</span>
      <span data-mjdel="${r.id}" style="cursor:pointer;color:#c0392b;font-weight:800;flex:0 0 auto" title="삭제">×</span>
    </div>`;
  };
  const renderMjDocs=async()=>{ let all=[];
    try{ all=await FileDB.all(); }catch(e){ document.querySelectorAll("[data-mjglist]").forEach(b=>b.innerHTML='<p class="empty sm">파일 저장 미지원 브라우저</p>'); return; }
    const mine=all.filter(r=>r.ws===wsCurrent()&&r.folder===MJ_FOLDER);
    const groups=mjGroups(); const validIds=new Set(groups.map(g=>g.id));
    const byG={}; const unfiled=[];
    mine.forEach(r=>{ if(r.groupId && validIds.has(r.groupId)) (byG[r.groupId]=byG[r.groupId]||[]).push(r); else unfiled.push(r); });
    const tc=$("mjTotalCnt"); if(tc) tc.textContent=mine.length?`(총 ${mine.length}건)`:"(0건)";
    document.querySelectorAll("[data-mjglist]").forEach(box=>{ const gid=box.dataset.mjglist; const list=(byG[gid]||[]).sort((a,b)=>(b.addedAt||0)-(a.addedAt||0));
      box.innerHTML=list.length?list.map(fileRow).join(""):'<p class="empty sm" style="font-size:10px;color:#aeb6c1;padding:2px 4px">파일을 끌어다 놓거나 「＋ 파일」</p>';
    });
    // 카드 버튼의 건수 갱신
    document.querySelectorAll("[data-mjgadd]").forEach(()=>{});
    // 미분류 영역 미표시 — 그룹 미배정 파일은 화면에 노출하지 않음(데이터는 보존)
    const uw=$("mjUnfiledWrap"); if(uw) uw.innerHTML="";
    // 파일 액션 바인딩(그룹 리스트 공통)
    document.querySelectorAll("[data-mjdl]").forEach(x=>x.onclick=async()=>{ try{ const r=await FileDB.get(x.dataset.mjdl); if(r) downloadDataURL(r.dataUrl,r.name); }catch(e){ alert("열기 실패"); } });
    document.querySelectorAll("[data-mjrn]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.mjrn); if(!r) return; const t2=prompt("제목 수정 (예: 2026 AI혁신학교 추진계획(안))", r.title||r.name); if(t2===null) return; r.title=(t2||"").trim()||r.name; await FileDB.put(r); renderMjDocs(); });
    document.querySelectorAll("[data-mjdel]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.mjdel); if(!r) return; if(!confirm(`「${r.title||r.name}」 문서를 삭제할까요?`)) return; await FileDB.del(r.id); renderMjDocs(); });
    document.querySelectorAll("[data-mjmove]").forEach(x=>x.onclick=async()=>{ const r=await FileDB.get(x.dataset.mjmove); if(!r) return; const gs=mjGroups(); const idx=prompt("이동할 업무 번호를 입력하세요.\n"+gs.map((g,i)=>`${i+1}. ${g.name}`).join("\n"), ""); if(idx===null) return; const n=Number(idx); if(!n||n<1||n>gs.length){ alert("올바른 번호를 입력하세요."); return; } r.groupId=gs[n-1].id; await FileDB.put(r); renderMjDocs(); });
  };
  // ＋파일: 그룹 지정 후 파일선택
  const fi=$("mjGroupFile");
  document.querySelectorAll("[data-mjgadd]").forEach(b=>b.onclick=()=>{ curTargetGroup=b.dataset.mjgadd; if(fi) fi.click(); });
  if(fi) fi.onchange=(e)=>{ const arr=[...e.target.files]; fi.value=""; if(curTargetGroup) saveFiles(curTargetGroup, arr); };
  const gh=$("mjGoHandover"); if(gh) gh.onclick=()=>{ state.tab="takeover"; rerender(); };
  // 업무 추가
  const ga=$("mjGroupAdd"); if(ga) ga.onclick=()=>{ const nm=prompt("추가할 업무명을 입력하세요. (예: 데이터기반행정 활성화 평가)"); if(nm===null) return; const name=(nm||"").trim(); if(!name) return; const gs=mjGroups(); gs.push({id:"g_"+uid(), name, color:MEMBER_COLORS[gs.length%MEMBER_COLORS.length]}); mjSaveGroups(gs); rerender(); };
  // 업무명 수정
  document.querySelectorAll("[data-mjgedit]").forEach(b=>b.onclick=()=>{ const gs=mjGroups(); const g=gs.find(x=>x.id===b.dataset.mjgedit); if(!g) return; const nm=prompt("업무명 수정", g.name); if(nm===null) return; g.name=(nm||"").trim()||g.name; mjSaveGroups(gs); rerender(); });
  // 업무 삭제(파일은 미분류로 이동, 유실 방지)
  document.querySelectorAll("[data-mjgdel]").forEach(b=>b.onclick=async()=>{ const gid=b.dataset.mjgdel; const gs=mjGroups(); const g=gs.find(x=>x.id===gid); if(!g) return;
    let cnt=0; try{ const all=await FileDB.all(); cnt=all.filter(r=>r.ws===wsCurrent()&&r.folder===MJ_FOLDER&&r.groupId===gid).length; }catch(e){}
    if(!confirm(`업무 「${g.name}」을(를) 삭제할까요?${cnt?`\n보관된 ${cnt}건은 '미분류'로 이동되어 유지됩니다.`:""}`)) return;
    mjSaveGroups(gs.filter(x=>x.id!==gid)); rerender();
  });
  // 카드 드래그: (1) 외부 파일 드롭 저장  (2) 카드 좌우 순서 재배치
  let mjDragId=null;
  document.querySelectorAll("[data-mjdrop]").forEach(card=>{ const gid=card.dataset.mjdrop;
    // (2) 카드 순서 이동 — dragstart
    card.addEventListener("dragstart",e=>{ mjDragId=gid; card.style.opacity="0.45"; try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("application/x-mjgroup", gid); }catch(_){}});
    card.addEventListener("dragend",()=>{ mjDragId=null; card.style.opacity=""; document.querySelectorAll(".mjg-card").forEach(c=>c.style.boxShadow=""); });
    // dragenter/over — 파일이면 저장 강조, 카드이동이면 삽입 위치 강조
    ["dragenter","dragover"].forEach(ev=>card.addEventListener(ev,e=>{
      const types=[...(e.dataTransfer&&e.dataTransfer.types||[])];
      if(types.includes("Files")){ e.preventDefault(); e.stopPropagation(); card.style.outline="2.5px dashed "+mjGroupColor(gid); card.style.outlineOffset="2px"; }
      else if(state._mjMemoDrag){ e.preventDefault(); card.style.boxShadow="inset 0 0 0 2px "+mjGroupColor(gid); }
      else if(mjDragId && mjDragId!==gid){ e.preventDefault(); card.style.boxShadow="inset 0 0 0 2px "+mjGroupColor(gid); }
    }));
    ["dragleave"].forEach(ev=>card.addEventListener(ev,()=>{ card.style.outline=""; card.style.boxShadow=""; }));
    card.addEventListener("drop",e=>{
      const types=[...(e.dataTransfer&&e.dataTransfer.types||[])];
      card.style.outline=""; card.style.boxShadow="";
      if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length){ e.preventDefault(); e.stopPropagation(); saveFiles(gid, e.dataTransfer.files); return; }
      if(state._mjMemoDrag){ e.preventDefault(); e.stopPropagation(); const a=loadNotes(); const it=a.find(x=>x.id===state._mjMemoDrag); if(it){ it.workCard=gid; saveNotes(a); } state._mjMemoDrag=null; rerender(); return; }
      if(mjDragId && mjDragId!==gid){ e.preventDefault(); e.stopPropagation();
        const gs=mjGroups(); const from=gs.findIndex(x=>x.id===mjDragId); const to=gs.findIndex(x=>x.id===gid);
        if(from>-1&&to>-1){ const [moved]=gs.splice(from,1); gs.splice(to,0,moved); mjSaveGroups(gs); rerender(); }
      }
    });
  });
  document.querySelectorAll("[data-mjcopen]").forEach(sp=>sp.onclick=()=>{ const id=sp.dataset.mjcopen; state.mjcOpen=(state.mjcOpen===id)?null:id; rerender(); });
  document.querySelectorAll("[data-mjcback]").forEach(bt=>bt.onclick=()=>{ const a=loadNotes(); const it=a.find(x=>x.id===bt.dataset.mjcback); if(it){ it.workCard=""; saveNotes(a); rerender(); } });
  renderMjDocs();
}
function majorPlanHTML(){
  const year = state.majorYear || "2026";
  if(!state.majorPlan) state.majorPlan = loadMajorPlan(year);
  const plan = state.majorPlan;
  const years = [...new Set([year, ...majorPlanYears()])].sort().reverse();
  const view = state.majorView || "checked"; // checked | all | edit
  const filter = state.majorFilter || {}; // {strategy, team, tag}
  const folded = state.majorFold!==false; // 기본 접힘(안으로 정리)
  
  // 전체 task 수집
  const allTasks = [];
  plan.strategies.forEach(s=>{ s.tasks.forEach(t=>allTasks.push({...t, strategyNo:s.no, strategyName:s.name})); });
  
  // 필터 적용
  let tasks = view==="checked" ? allTasks.filter(t=>t.checked) : allTasks;
  if(filter.strategy) tasks = tasks.filter(t=>t.strategyNo===filter.strategy);
  if(filter.team) tasks = tasks.filter(t=>t.team===filter.team);
  if(filter.tag) tasks = tasks.filter(t=>(t.tag||"").includes(filter.tag));
  
  const totalBudget = tasks.reduce((s,t)=>s+(Number(t.budget)||0), 0);
  const checkedCount = allTasks.filter(t=>t.checked).length;
  
  // 필터용 고유값
  const teams = [...new Set(allTasks.map(t=>t.team).filter(Boolean))];
  const tags = [...new Set(allTasks.map(t=>t.tag).filter(Boolean))];
  
  return `<div class="view">
    ${sectionTitle("나의 업무","나의 업무 — 내 담당 업무 관리")}

    ${majorDocsHTML()}

    ${majorMemoHTML()}

    ${perfMgmtHTML()}
    
    
  </div>`;
}
function renderMajorTask(t, editMode){
  const id = "mt-"+t.id;
  const expandedSet = state.majorExpanded || new Set();
  const isExpanded = editMode || expandedSet.has(t.id);
  const tagBadge = t.tag ? `<span class="major-tag">${esc(t.tag)}</span>` : "";
  const checkBox = `<input type="checkbox" class="major-check" data-mcheck="${esc(t.id)}" ${t.checked?"checked":""}>`;
  
  if(editMode){
    return `<div class="major-task major-edit" data-mtask="${esc(t.id)}">
      <div class="major-task-head">
        ${checkBox}
        <span class="major-task-no">${esc(t.no)}</span>
        <input type="text" class="inp major-edit-name" data-mfield="name" data-mid="${esc(t.id)}" value="${esc(t.name)}" placeholder="업무명">
        <button class="ghost-btn major-del" data-mdel="${esc(t.id)}" style="color:#c0392b;padding:4px 8px">×</button>
      </div>
      <div class="major-edit-fields">
        <label>○ 성과기록 관리 (소속·담당업무·성과목표 진척상황 점검)<textarea class="txt mono" data-mfield="content" data-mid="${esc(t.id)}" rows="16">${esc(t.content||'')}</textarea></label>
      </div>
    </div>`;
  }
  
  return `<div class="major-task ${t.checked?'checked':''} ${isExpanded?'expanded':''}" data-mtask="${esc(t.id)}">
    <div class="major-task-head" data-mtoggle="${esc(t.id)}">
      ${checkBox}
      <span class="major-task-no">${esc(t.no)}</span>
      <span class="major-task-name">${esc(t.name)}</span>
      ${tagBadge}
      ${t.budget?`<span class="major-task-budget">${fmtKRW(t.budget)+'백만원'}</span>`:""}
      ${t.deadline?`<span class="major-task-deadline">${esc(t.deadline)}</span>`:""}
      ${t.team?`<span class="major-task-team">${esc(t.team)}</span>`:""}
      <button class="major-row-del" data-mdel="${esc(t.id)}" title="이 업무 삭제">×</button>
      <span class="major-task-expand">${isExpanded?'▲':'▼'}</span>
    </div>
    ${isExpanded?`<div class="major-task-body">
      ${t.purpose?`<div class="major-section"><div class="major-section-h">○ 추진배경·목적</div><div class="major-section-c">${esc(t.purpose).replace(/\n/g,"<br>")}</div></div>`:""}
      <div class="major-section">
        <div class="major-section-h">○ 성과기록 관리 <span class="hint-sm" style="font-weight:400">(소속 · 담당업무 · 성과목표 진척상황 점검(분기별))</span></div>
        <textarea class="txt major-inline-content" data-mfield="content" data-mid="${esc(t.id)}" rows="16" placeholder="□ 소속 : &#10;1. 담당업무&#10;2. 성과목표 진척상황 점검(분기별)&#10; ○ 기간 / 단위과제 / 중간 추진실적&#10; ○ 평정자 의견 ㉮ / 질적 수준 ㉯(①~⑤)">${esc(t.content||"")}</textarea>
      </div>
      ${t.status?`<div class="major-section"><div class="major-section-h">○ 추진현황</div><div class="major-section-c">${esc(t.status).replace(/\n/g,"<br>")}</div></div>`:""}
      ${t.plan?`<div class="major-section"><div class="major-section-h">○ 추진계획</div><div class="major-section-c">${esc(t.plan).replace(/\n/g,"<br>")}</div></div>`:""}
      <div class="major-section"><button class="ghost-btn" data-medit="${esc(t.id)}" style="font-size:11.5px;padding:5px 12px;color:#1c5d99">✎ 크게 보기·편집</button></div>
    </div>`:""}
  </div>`;
}
function getMajorTemplate(year){
  const y=Number(year)||new Date().getFullYear();
  return {
    team:"", tag:"", target:"", deadline:`${y}. 12.`, period:`${y}. 1. ~ ${y}. 12.`,
    purpose:``,
    content:`□ 소속 :              □ 성명 :              □ 직위 : \n\n1. 담당업무\n ○ \n\n2. 성과목표 진척상황 점검 (분기별 기록)\n ○ 기간 : \n ○ 단위과제 : \n ○ 중간 추진실적\n   - \n ○ 평정자 의견 ㉮ : \n ○ 질적 수준 ㉯ : ①불량 ②미흡 ③보통 ④우수 ⑤탁월`,
    status:``,
    plan:``
  };
}
function renderMajorMD(tasks){
  let sel = state.majorSel && tasks.some(t=>t.id===state.majorSel) ? state.majorSel : (tasks[0]&&tasks[0].id)||null;
  state.majorSel = sel;
  const selTask = tasks.find(t=>t.id===sel);
  const list = tasks.map(t=>`
    <div class="major-li ${t.id===sel?'active':''}" data-msel="${esc(t.id)}" draggable="true" data-mdrag="${esc(t.id)}">
      <span class="major-li-grip" title="드래그하여 순서 변경">⠿</span>
      <span class="major-li-no">${esc(t.no)}</span>
      <span class="major-li-name">${esc(t.name||'새 과제')}</span>
      <span class="major-li-mv">
        <button class="mv-btn" data-mup="${esc(t.id)}" title="위로">▲</button>
        <button class="mv-btn" data-mdown="${esc(t.id)}" title="아래로">▼</button>
      </span>
    </div>`).join("");
  return `<div class="major-md">
    <div class="major-md-list">
      <div class="major-md-listhead">과제 목록 (⠿ 끌어 순서변경 · 클릭하여 편집)</div>
      ${list||'<p class="empty" style="padding:14px">「＋ 새 업무 추가」로 업무를 만들어 보세요.</p>'}
    </div>
    <div class="major-md-detail">
      ${selTask?renderMajorDetail(selTask):'<div class="major-detail"><p class="empty" style="padding:24px">왼쪽에서 업무를 선택하거나 「＋ 새 업무 추가」로 만들면, 여기에서 상세 내용을 입력할 수 있습니다.</p></div>'}
    </div>
  </div>`;
}
function renderMajorDetail(t){
  return `<div class="major-detail" data-mtask="${esc(t.id)}">
    <div class="major-detail-head">
      <span class="major-task-no">${esc(t.no)}</span>
      <input type="text" class="inp major-detail-name" data-mfield="name" data-mid="${esc(t.id)}" value="${esc(t.name||'')}" placeholder="사업명 / 과제명">
      <button class="ghost-btn" data-mdel="${esc(t.id)}" style="color:#c0392b;padding:5px 12px">🗑 삭제</button>
    </div>
    <label class="major-detail-f">○ 성과기록 관리 (소속·담당업무·성과목표 진척상황 점검)<textarea class="txt mono" data-mfield="content" data-mid="${esc(t.id)}" rows="20">${esc(t.content||'')}</textarea></label>
    <p class="hint-sm" style="margin-top:2px">입력란을 벗어나면 자동 저장됩니다.</p>
  </div>`;
}
function majorMove(id,dir){
  for(const s of state.majorPlan.strategies){
    const i=s.tasks.findIndex(t=>t.id===id);
    if(i>=0){ const j=i+dir; if(j<0||j>=s.tasks.length) return; const [it]=s.tasks.splice(i,1); s.tasks.splice(j,0,it); saveMajorPlan(state.majorYear,state.majorPlan); rerender(); return; }
  }
}
function majorDropReorder(srcId,tgtId){
  if(!srcId||srcId===tgtId) return;
  for(const s of state.majorPlan.strategies){
    const si=s.tasks.findIndex(t=>t.id===srcId), ti=s.tasks.findIndex(t=>t.id===tgtId);
    if(si>=0 && ti>=0){ const [it]=s.tasks.splice(si,1); const ni=s.tasks.findIndex(t=>t.id===tgtId); s.tasks.splice(ni,0,it); saveMajorPlan(state.majorYear,state.majorPlan); rerender(); return; }
  }
}
function bindMajorPlan(){
  bindMajorDocs();
  bindMajorMemo();
  bindPerfMgmt();
  const fh=$("mpFoldHead"); if(fh) fh.onclick=()=>{ state.majorFold = !(state.majorFold!==false); rerender(); };
  const year = state.majorYear || "2026";
  state.majorYear = year;
  if(!state.majorPlan) state.majorPlan = loadMajorPlan(year);
  if(!state.majorExpanded) state.majorExpanded = new Set();
  
  // 연도 전환
  document.querySelectorAll("[data-myear]").forEach(btn=>btn.onclick=()=>{
    state.majorYear = btn.dataset.myear;
    state.majorPlan = loadMajorPlan(state.majorYear);
    state.majorExpanded = new Set();
    rerender();
  });
  // 새 연도
  const an=$("myAddYear"); if(an) an.onclick=()=>{
    const v=($("myNew")||{}).value?.trim()||""; const y=String(Number(v)||new Date().getFullYear()+1);
    state.majorYear = y;
    state.majorPlan = getDefaultMajorPlan(y);
    saveMajorPlan(y, state.majorPlan);
    state.majorExpanded = new Set();
    rerender();
  };
  // 보기 모드
  document.querySelectorAll("[data-mview]").forEach(btn=>btn.onclick=()=>{ state.majorView = btn.dataset.mview; rerender(); });
  // 필터
  document.querySelectorAll("[data-mfilt]").forEach(btn=>btn.onclick=()=>{
    const k=btn.dataset.mfilt, v=btn.dataset.mval;
    const f = {...(state.majorFilter||{})};
    if(f[k]===v) delete f[k]; else f[k]=v;
    state.majorFilter = f; rerender();
  });
  const cf=$("myClearFilter"); if(cf) cf.onclick=()=>{ state.majorFilter={}; rerender(); };
  // 펼침/접힘
  document.querySelectorAll("[data-mtoggle]").forEach(el=>el.onclick=(e)=>{
    if(e.target.matches('input,button')) return; // 체크박스·버튼 클릭은 제외
    const id = el.dataset.mtoggle;
    if(state.majorExpanded.has(id)) state.majorExpanded.delete(id); else state.majorExpanded.add(id);
    rerender();
  });
  // 체크
  document.querySelectorAll("[data-mcheck]").forEach(cb=>cb.onchange=()=>{
    const id = cb.dataset.mcheck;
    state.majorPlan.strategies.forEach(s=>s.tasks.forEach(t=>{ if(t.id===id) t.checked = cb.checked; }));
    saveMajorPlan(state.majorYear, state.majorPlan); rerender();
  });
  // 편집 필드
  document.querySelectorAll("[data-mfield]").forEach(el=>{
    const handler=()=>{
      const id=el.dataset.mid, field=el.dataset.mfield;
      state.majorPlan.strategies.forEach(s=>s.tasks.forEach(t=>{
        if(t.id===id){
          if(field==="budget") t[field]=Number(el.value)||0;
          else t[field]=el.value;
        }
      }));
      saveMajorPlan(state.majorYear, state.majorPlan);
    };
    el.onchange = handler; el.onblur = handler;
  });
  // 삭제
  document.querySelectorAll("[data-mdel]").forEach(btn=>btn.onclick=()=>{
    if(!confirm("이 과제를 삭제할까요?")) return;
    const id=btn.dataset.mdel;
    state.majorPlan.strategies.forEach(s=>{ s.tasks = s.tasks.filter(t=>t.id!==id); });
    saveMajorPlan(state.majorYear, state.majorPlan); rerender();
  });
  // 새 업무 추가 — 업무명을 입력받아 과제 목록에 바로 추가
  const at=$("myAddTask"); if(at) at.onclick=()=>{
    const nm=prompt("업무명을 입력하세요.\n예) AI화성 챌린지 업무","");
    if(nm===null) return;
    let strategy = state.majorPlan.strategies[0];
    if(!strategy){ strategy={no:"1", name:"나의 업무", tasks:[]}; state.majorPlan.strategies.push(strategy); }
    const newNo = strategy.no+"-"+(strategy.tasks.length+1);
    const newId = newNo+"_"+Date.now();
    strategy.tasks.push(Object.assign(
      { id:newId, no:newNo, name:(nm||"새 업무").trim(), budget:0, checked:true },
      getMajorTemplate(state.majorYear)
    ));
    state.majorView = "edit";
    state.majorSel = newId;
    saveMajorPlan(state.majorYear, state.majorPlan); rerender();
  };
  // 시드 초기화
  const re=$("myReset"); if(re) re.onclick=()=>{
    if(!confirm(state.majorYear+"년 주요업무계획을 시드 데이터로 초기화할까요?\n현재 편집 내용은 모두 사라집니다.")) return;
    state.majorPlan = getDefaultMajorPlan(state.majorYear);
    state.majorSel = null;
    saveMajorPlan(state.majorYear, state.majorPlan); rerender();
  };
  // 내 업무 불러오기 — 성과기록 관리 담당업무를 새 양식틀로 채워서 불러옴
  const lm=$("myLoadMine"); if(lm) lm.onclick=()=>{
    const MINE=[
      "AI 혁신학교 운영(AI시민리더·공무원 AI챔피언)",
      "데이터기반행정 실태평가 및 공공데이터 품질관리",
      "데이터 거버넌스 구성 및 운영",
      "신규 데이터 정부사업 및 공공 마이데이터 정책대응"
    ];
    const hasTasks=state.majorPlan.strategies.some(s=>(s.tasks||[]).length);
    if(hasTasks && !confirm("기존 업무를 비우고 ‘성과기록 관리’ 양식틀(소속·담당업무·성과 관리·나의 추진실적·단위과제)로 다시 불러올까요?\n현재 내용은 사라집니다.")) return;
    const strat={no:"1", name:"내 업무", tasks:[]};
    MINE.forEach((nm,i)=>{
      const no="1-"+(i+1);
      const tpl=getMajorTemplate(state.majorYear);
      tpl.content=tpl.content.replace("1. 담당업무\n ○ ", "1. 담당업무\n ○ "+nm);
      strat.tasks.push(Object.assign({ id:no+"_"+Date.now()+"_"+i, no, name:nm, budget:0, checked:true }, tpl));
    });
    state.majorPlan.strategies=[strat];
    state.majorView="checked";
    state.majorSel=null;
    saveMajorPlan(state.majorYear, state.majorPlan); rerender();
    alert(MINE.length+"개 담당업무를 성과기록 관리 양식으로 불러왔습니다.\n업무 제목을 클릭하면 양식틀이 펼쳐집니다.");
  };
  // 연도 변경(수정)
  const ry=$("myRenameYear"); if(ry) ry.onclick=()=>{
    const ny=prompt("계획연도를 변경합니다. 새 연도(예: 2027)를 입력하세요.", state.majorYear);
    if(ny===null) return;
    const nyr=String(parseInt(ny,10)); if(!nyr||nyr==="NaN"){ alert("올바른 연도를 입력하세요."); return; }
    if(nyr===String(state.majorYear)) return;
    if(majorPlanYears().includes(nyr) && !confirm(nyr+"년 계획이 이미 있습니다. 덮어쓸까요?")) return;
    const plan=state.majorPlan; plan.year=nyr; saveMajorPlan(nyr, plan);
    try{ localStorage.removeItem(wsKey(MAJOR_KEY_PREFIX+state.majorYear)); }catch{}
    state.majorYear=nyr; rerender();
  };
  // 연도 삭제
  const dy=$("myDelYear"); if(dy) dy.onclick=()=>{
    if(!confirm(state.majorYear+"년 계획연도를 삭제할까요?\n해당 연도의 모든 과제가 사라집니다.")) return;
    try{ localStorage.removeItem(wsKey(MAJOR_KEY_PREFIX+state.majorYear)); }catch{}
    const rest=majorPlanYears(); const next=rest[0]||String(new Date().getFullYear());
    state.majorYear=next; state.majorPlan=loadMajorPlan(next); state.majorSel=null; state.majorExpanded=new Set();
    rerender();
  };
  // 과제 선택(좌측 목록)
  document.querySelectorAll("[data-msel]").forEach(el=>el.onclick=(e)=>{
    if(e.target.closest("button")) return;
    state.majorSel = el.dataset.msel; rerender();
  });
  // 순서변경 ▲▼
  document.querySelectorAll("[data-mup]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); majorMove(b.dataset.mup,-1); });
  document.querySelectorAll("[data-mdown]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); majorMove(b.dataset.mdown,1); });
  // 드래그 순서변경
  let _mdrag=null;
  document.querySelectorAll("[data-mdrag]").forEach(el=>{
    el.addEventListener("dragstart",e=>{ _mdrag=el.dataset.mdrag; try{e.dataTransfer.effectAllowed="move";}catch{} });
    el.addEventListener("dragover",e=>{ e.preventDefault(); el.classList.add("mdragover"); });
    el.addEventListener("dragleave",()=>el.classList.remove("mdragover"));
    el.addEventListener("drop",e=>{ e.preventDefault(); el.classList.remove("mdragover"); majorDropReorder(_mdrag, el.dataset.mdrag); _mdrag=null; });
  });
  // 읽기 블록 → 상세 편집 진입
  document.querySelectorAll("[data-medit]").forEach(b=>b.onclick=(e)=>{ e.stopPropagation(); state.majorView="edit"; state.majorSel=b.dataset.medit; rerender(); });
  // 상세 과제명 입력 시 좌측 목록 라벨 라이브 반영
  const dn=document.querySelector(".major-detail-name");
  if(dn) dn.addEventListener("input",()=>{ const li=document.querySelector(".major-li.active .major-li-name"); if(li) li.textContent=dn.value||"새 과제"; });
}
function loadBudget(year){
  try{ const v=localStorage.getItem(wsKey(BUDGET_KEY+":"+year)); if(v) return JSON.parse(v); }catch{}
  return getDefaultBudget(year);
}
function saveBudget(year, data){ storageWrite(wsKey(BUDGET_KEY+":"+year), JSON.stringify(data)); }
function budgetYears(){
  const out=[];
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    const _bp=wsKey(BUDGET_KEY+":");
    if(k&&k.startsWith(_bp)) out.push(k.substring(_bp.length));
  }
  return out.sort().reverse();
}
function fmtKRW(n){ if(n==null||isNaN(n)) return "-"; return Number(n).toLocaleString("ko-KR"); }
function getDefaultBudget(year){ return {year,projects:[]}; }
function bgId(s){ s=String(s||""); let h=5381; for(let i=0;i<s.length;i++){ h=((h<<5)+h+s.charCodeAt(i))>>>0; } return "b"+h.toString(36); }
function budgetYear(){ return state.budgetYear || "2026"; }
function budgetImportLoad(year){ year=year||budgetYear(); const v=loadGlobal("bigdata:budgetImport:"+year, null); return (v&&Array.isArray(v.data))?v:null; }
function budgetImportSave(obj, year){ year=year||budgetYear(); saveGlobal("bigdata:budgetImport:"+year, obj); }
function budgetImportClear(year){ year=year||budgetYear(); saveGlobal("bigdata:budgetImport:"+year, null); }
function budgetData(year){ year=year||budgetYear(); const imp=budgetImportLoad(year); const src=imp?imp.data:(year==="2026"?BUDGET_2026:[]);
  return src.map(p=>({name:p.name,amt:p.amt,prev:p.prev,diff:p.diff,units:(p.units||[]).map(u=>({name:u.name,amt:u.amt,prev:u.prev,diff:u.diff,projs:(u.projs||[]).map(pr=>Object.assign({},pr,{id:bgId(year+"|"+p.name+"|"+u.name+"|"+pr.name)}))}))})); }
function budgetMeta(year){ year=year||budgetYear(); const imp=budgetImportLoad(year); if(imp) return {label:imp.label||"불러온 예산서", ts:imp.ts, imported:true}; return {label:(year==="2026"?"미등록 — 예산서를 불러오세요":"미등록 — 예산서를 불러오세요"), ts:null, imported:false}; }
function budgetYears(){ const cur=budgetYear(); const set=new Set([cur,"2026"]);
  try{ const pfxI=wsKey("bigdata:budgetImport:").replace(/:$/,""); const pfxA=wsKey("bigdata:budgetAnno:").replace(/:$/,"");
    for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); let mm=k&&k.match(/budget(?:Import|Anno):(\d{4})$/); if(mm){ // 현재 부서 스코프만
      const ok = k.startsWith(pfxI)||k.startsWith(pfxA)||k.startsWith("bigdata:budgetImport:")||k.startsWith("bigdata:budgetAnno:"); if(ok) set.add(mm[1]); } }
  }catch(e){}
  return [...set].sort().reverse();
}
function budgetNotesLoad(year){ year=year||budgetYear();
  let o=loadGlobal("bigdata:budgetAnno:"+year, null);
  if(o===null && year==="2026"){ const legacy=loadGlobal("bigdata:budgetAnno2026", null); if(legacy){ saveGlobal("bigdata:budgetAnno:2026", legacy); return legacy; } }
  return o||{};
}
function budgetNotesSave(o, year){ year=year||budgetYear(); saveGlobal("bigdata:budgetAnno:"+year, o); }
function budgetAnno(id){ const o=budgetNotesLoad(); return o[id]||{}; }
function budgetSetAnno(id, patch){ const o=budgetNotesLoad(); o[id]=Object.assign({}, o[id]||{}, patch); budgetNotesSave(o); }
function bgNum(v){ if(typeof v==="number") return Math.round(v); let s=String(v==null?"":v).replace(/,/g,"").replace(/△/g,"-").replace(/[()]/g,"").trim(); return /^-?[0-9]+$/.test(s)?parseInt(s,10):0; }
function bgCell(row,c){ const v=row[c]; return (v==null?"":String(v)).trim(); }
function budgetParseRows(rows){
  const pols=[]; let pol=null, unit=null, proj=null; const seen={};
  const uniqId=(name)=>{ let base=name||"사업"; let k=base, n=2; while(seen[k]){ k=base+" ("+(n++)+")"; } seen[k]=1; return k; };
  for(let r=0;r<rows.length;r++){
    const row=rows[r]||[];
    const c0=bgCell(row,0);
    if(c0.startsWith("- ")&&c0.endsWith(" -")) continue;             // 페이지 표시
    const c1=bgCell(row,1), c2=bgCell(row,2), c3=bgCell(row,3), c6=bgCell(row,6);
    const a=bgNum(bgCell(row,8)), ap=bgNum(bgCell(row,9)), ad=bgNum(bgCell(row,10));
    if(c1 && !c1.startsWith("○")){ pol={name:c1,amt:a,prev:ap,diff:ad,units:[]}; pols.push(pol); unit=proj=null; }
    else if(c2 && !c2.startsWith("○")){ unit={name:c2,amt:a,prev:ap,diff:ad,projs:[]}; if(pol) pol.units.push(unit); proj=null; }
    else if(c3 && !c3.startsWith("○")){ const nm=uniqId(c3); proj={name:nm,amt:a,prev:ap,diff:ad,team:false,mine:false,items:[]}; if(unit) unit.projs.push(proj); }
    else if(c6.startsWith("○") && proj){ proj.items.push({n:c6.replace(/^○\s*/,"").trim(), w:bgCell(row,7)}); }
  }
  // 부서 합계 라인(c0에 부서명 + 금액) 제거 후, 정책만 반환
  return pols.filter(p=>p.units.length);
}
function budgetLoadSheetJS(cb){ if(window.XLSX) return cb(null); cb(new Error("no-xlsx")); }
function budgetParseCSV(text){ const rows=[]; let row=[], cur="", q=false; for(let i=0;i<text.length;i++){ const ch=text[i]; if(q){ if(ch==='"'){ if(text[i+1]==='"'){ cur+='"'; i++; } else q=false; } else cur+=ch; } else { if(ch==='"') q=true; else if(ch===","){ row.push(cur); cur=""; } else if(ch==="\n"){ row.push(cur); rows.push(row); row=[]; cur=""; } else if(ch==="\r"){} else cur+=ch; } } if(cur.length||row.length){ row.push(cur); rows.push(row); } return rows; }
function budgetApplyImport(pols, label){
  if(!pols||!pols.length){ alert("예산서에서 사업 구조를 찾지 못했습니다.\n화성시 세출예산 사업명세서(부서·정책·단위·세부사업·편성목) 형식인지 확인해주세요."); return; }
  const n=pols.reduce((s,p)=>s+p.units.reduce((x,u)=>x+u.projs.length,0),0);
  const tot=pols.reduce((s,p)=>s+(p.amt||0),0);
  budgetImportSave({label:label||"불러온 예산서", ts:Date.now(), data:pols});
  rerender();
  alert(`✅ 예산서 구조화 완료\n\n· 정책 ${pols.length}개\n· 세부사업 ${n}개\n· 총액 ${tot.toLocaleString("ko-KR")}천원\n\n각 사업을 펼쳐 담당 태그·담당자·메모를 기록하세요. (사업명이 같으면 기존 메모가 그대로 유지됩니다)`);
}
function bgFlatProjs(){ const r=[]; budgetData().forEach((p,pi)=>p.units.forEach((u,ui)=>u.projs.forEach(pr=>{ const a=budgetAnno(pr.id); r.push(Object.assign({}, pr, {policy:p.name, unit:u.name, _team:(a.team!==undefined?a.team:pr.team), _mine:(a.mine!==undefined?a.mine:pr.mine), _note:a.note||""})); }))); return r; }
function bgFmt(n){ n=Number(n)||0; return n.toLocaleString("ko-KR"); }
function bgDiff(d){ d=Number(d)||0; if(d>0) return `<span style="color:#c0392b">▲${bgFmt(d)}</span>`; if(d<0) return `<span style="color:#1c7a44">▼${bgFmt(Math.abs(d))}</span>`; return `<span style="color:#8a93a0">-</span>`; }
function budgetHTMLLegacy(){

  const year = state.budgetYear || "2026";
  if(!state.budgetData) state.budgetData = loadBudget(year);
  const data = state.budgetData;
  const years = [...new Set([year, ...budgetYears()])].sort().reverse();
  const editMode = state.budgetEdit || false;
  const expanded = state.budgetExpanded || new Set();
  
  // 합계
  const allItems = data.projects.flatMap(p=>p.items);
  const total = allItems.reduce((s,x)=>s+(Number(x.budget)||0),0);
  const totalPrev = allItems.reduce((s,x)=>s+(Number(x.prev)||0),0);
  const bySource = {};
  allItems.forEach(x=>{ const s=x.src||"시비"; bySource[s]=(bySource[s]||0)+(Number(x.budget)||0); });
  const srcColor = {"시비":"#1c5d99","도비":"#2b8a3e","국비":"#c0392b"};
  
  // 5개년 총괄 (현재연도 기준 -2 ~ +2)
  const baseY = Number(year);
  const fiveYears = [baseY-2, baseY-1, baseY, baseY+1, baseY+2];
  const yearTotals = {}; // {year: {project_name: total}}
  fiveYears.forEach(y=>{
    const yd = (String(y)===year) ? data : loadBudgetRaw(String(y));
    yearTotals[y] = {};
    if(yd){ yd.projects.forEach(p=>{ yearTotals[y][p.name]=p.items.reduce((s,x)=>s+(Number(x.budget)||0),0); }); }
  });
  // 사업명 통합 목록 (현재연도 우선)
  const allProjNames = [];
  fiveYears.forEach(y=>{ Object.keys(yearTotals[y]||{}).forEach(nm=>{ if(!allProjNames.includes(nm)) allProjNames.push(nm); }); });
  
  return `<div class="view">
    ${sectionTitle("예산관리","빅데이터팀 5개년 예산 총괄 + 사업별 세부 관리")}
    <div class="card" style="margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <b style="font-size:14px">📂 예산 자료실</b>
        <span class="hint-sm">합본예산서·세입세출 설명서·현황 엑셀 등을 제목으로 정리해 바로 꺼내봅니다 (파일당 30MB)</span>
        <button class="ghost-btn" id="bgfAdd" style="margin-left:auto;padding:6px 14px;color:var(--green);font-weight:700">＋ 파일 추가</button>
        <input type="file" id="bgfFile" multiple style="display:none">
      </div>
      <div id="bgfList" style="margin-top:8px"><p class="empty">불러오는 중…</p></div>
    </div>
    
    <!-- 연도 + 편집 -->
    <div class="card" style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <span style="font-weight:800;color:#1c3d5e;font-size:13px">📅 회계연도</span>
          ${years.map(y=>`<button class="hist-chip ${y===year?"active":""}" data-byear="${y}">${y}년</button>`).join("")}
          <input type="number" class="inp" id="byNew" placeholder="${baseY+1}" style="width:80px;margin-left:6px" min="2000" max="2100">
          <button class="ghost-btn" id="byAddYear" style="font-size:12px;padding:5px 10px">＋ 빈 연도</button>
          <button class="ghost-btn" id="byCopyYear" style="font-size:12px;padding:5px 10px;color:var(--green)">📋 ${year}년 복사 → 새 연도</button>
        </div>
        <button class="cta ${editMode?'':'ghost-btn'}" id="byEditToggle" style="font-size:12.5px;padding:6px 14px">${editMode?"✓ 편집 완료":"✏️ 편집 모드"}</button>
      </div>
    </div>

    <!-- 5개년 총괄표 -->
    <div class="card" style="margin-bottom:14px">
      <h3 class="card-h">📊 5개년 예산 총괄표 </h3>
      <div style="overflow-x:auto">
      <table class="tbl bud-overview-tbl">
        <thead><tr>
          <th style="text-align:left;min-width:180px">사업명</th>
          ${fiveYears.map(y=>`<th class="${String(y)===year?'col-current':''}">${y}년${String(y)===year?' ★':''}</th>`).join("")}
        </tr></thead>
        <tbody>
          ${allProjNames.map(nm=>`<tr>
            <td style="text-align:left;font-weight:600">${esc(nm)}</td>
            ${fiveYears.map(y=>{const v=yearTotals[y]?.[nm];return `<td class="${String(y)===year?'col-current':''}" style="text-align:right">${v!=null?fmtKRW(v):'<span style=color:#ccc>-</span>'}</td>`;}).join("")}
          </tr>`).join("")}
        </tbody>
        <tfoot>
          <tr style="font-weight:800;background:#1c3d5e;color:#fff">
            <td style="text-align:left">합계</td>
            ${fiveYears.map(y=>{const sum=Object.values(yearTotals[y]||{}).reduce((s,v)=>s+v,0);return `<td style="text-align:right" class="${String(y)===year?'col-current-foot':''}">${sum>0?fmtKRW(sum):'-'}</td>`;}).join("")}
          </tr>
        </tfoot>
      </table>
      </div>
      <p class="hint-sm" style="margin-top:8px">★ 표시가 현재 보고 있는 연도입니다. 다른 연도 데이터는 해당 연도를 만들어 두면 자동으로 채워집니다.</p>
    </div>

    <!-- 재원 요약 -->
    <div class="bud-summary-grid">
      <div class="bud-sum-card" style="border-top:3px solid #1c3d5e">
        <div class="bud-sum-label">${year}년 총예산</div>
        <div class="bud-sum-value">${fmtKRW(total)}<span class="bud-sum-unit">천원</span></div>
        <div class="bud-sum-sub">전년 ${fmtKRW(totalPrev)} · 사업 ${data.projects.length}개</div>
      </div>
      ${Object.entries(bySource).map(([src,amt])=>`
        <div class="bud-sum-card" style="border-top:3px solid ${srcColor[src]||'#888'}">
          <div class="bud-sum-label">${src}</div>
          <div class="bud-sum-value" style="color:${srcColor[src]||'#888'}">${fmtKRW(amt)}<span class="bud-sum-unit">천원</span></div>
          <div class="bud-sum-sub">${(amt/total*100).toFixed(1)}%</div>
        </div>
      `).join("")}
    </div>
    
    <!-- 사업 블록 (클릭하면 펼침) -->
    <div class="bud-proj-list" style="margin-top:14px">
      ${data.projects.map((p,pi)=>renderBudgetProject(p, pi, editMode, expanded.has(p.id))).join("")}
    </div>
    
    ${editMode?importPanelHTML("budget"):""}
    ${editMode?`<button class="cta" id="byAddProject" style="width:100%;margin-top:12px;padding:12px;font-size:13px">＋ 새 사업 추가</button>`:""}
  </div>`;
}
function loadBudgetRaw(year){
  try{ const v=localStorage.getItem(wsKey(BUDGET_KEY+":"+year)); if(v) return JSON.parse(v); }catch{}
  return null;
}
function renderBudgetProject(p, pi, editMode, isOpen){
  const total = p.items.reduce((s,x)=>s+(Number(x.budget)||0),0);
  const prevTotal = p.items.reduce((s,x)=>s+(Number(x.prev)||0),0);
  const diff = total - prevTotal;
  const srcColor = {"시비":"#1c5d99","도비":"#2b8a3e","국비":"#c0392b"};
  
  // 편집 모드 = 항상 펼침
  const open = editMode || isOpen;
  
  if(editMode){
    return `<div class="bud-proj-card editing" data-bp="${p.id}">
      <div class="bud-proj-head">
        <input type="text" class="inp bud-edit-name" data-bpfield="name" data-bp="${p.id}" value="${esc(p.name)}" placeholder="사업명">
        <button class="ghost-btn bud-proj-del" data-bpdel="${p.id}" style="color:#c0392b;padding:4px 10px">사업 삭제</button>
      </div>
      <div class="bud-proj-meta-edit">
        <label>담당자<input type="text" class="inp" data-bpfield="owner" data-bp="${p.id}" value="${esc(p.owner||'')}" placeholder="이름(내선)"></label>
        <label>연계 핵심과제<input type="text" class="inp" data-bpfield="core" data-bp="${p.id}" value="${esc(p.core||'')}" placeholder="예: Ⅰ 도시데이터플랫폼"></label>
      </div>
      <table class="tbl bud-item-tbl">
        <thead><tr><th>편성목</th><th>통계목</th><th>세부내역</th><th>재원</th><th>본예산</th><th>전년도</th><th></th></tr></thead>
        <tbody>${p.items.map(it=>`<tr data-bi="${it.id}">
          <td><input type="text" class="inp inp-xs" data-bifield="cat" data-bp="${p.id}" data-bi="${it.id}" value="${esc(it.cat||'')}"></td>
          <td><input type="text" class="inp inp-xs" data-bifield="sub" data-bp="${p.id}" data-bi="${it.id}" value="${esc(it.sub||'')}"></td>
          <td><input type="text" class="inp inp-sm" data-bifield="note" data-bp="${p.id}" data-bi="${it.id}" value="${esc(it.note||'')}"></td>
          <td><select class="inp inp-xs" data-bifield="src" data-bp="${p.id}" data-bi="${it.id}">
            ${["시비","도비","국비"].map(s=>`<option value="${s}" ${it.src===s?"selected":""}>${s}</option>`).join("")}
          </select></td>
          <td><input type="number" class="inp inp-xs num" data-bifield="budget" data-bp="${p.id}" data-bi="${it.id}" value="${it.budget||0}"></td>
          <td><input type="number" class="inp inp-xs num" data-bifield="prev" data-bp="${p.id}" data-bi="${it.id}" value="${it.prev||0}"></td>
          <td><button class="ghost-btn bud-item-del" data-bidel="${it.id}" data-bp="${p.id}" style="color:#c0392b;padding:2px 6px">×</button></td>
        </tr>`).join("")}</tbody>
      </table>
      <button class="ghost-btn bud-item-add" data-biadd="${p.id}" style="font-size:11.5px;padding:4px 10px;color:var(--green);margin-top:6px">＋ 통계목 추가</button>
    </div>`;
  }
  
  // 보기 모드 - 헤더 클릭하면 펼침
  return `<div class="bud-proj-card ${open?'open':''}" data-bp="${p.id}">
    <div class="bud-proj-head bud-proj-toggle" data-bptoggle="${p.id}">
      <div style="display:flex;align-items:center;gap:8px">
        <span class="bud-toggle-icon">${open?'▼':'▶'}</span>
        <div>
          <div class="bud-proj-name">${esc(p.name)}</div>
          <div class="bud-proj-sub">${p.owner?`👤 ${esc(p.owner)}`:""} ${p.core?`· ${esc(p.core)}`:""} · 통계목 ${p.items.length}건</div>
        </div>
      </div>
      <div class="bud-proj-amt">
        <div class="bud-proj-amt-cur">${fmtKRW(total)}<span class="bud-sum-unit">천원</span></div>
        ${prevTotal>0?`<div class="bud-proj-amt-prev">전년 ${fmtKRW(prevTotal)} <span class="${diff>0?'amt-up':diff<0?'amt-dn':''}">${diff!==0?(diff>0?'▲':'▼')+fmtKRW(Math.abs(diff)):'='}</span></div>`:'<div class="bud-proj-amt-prev">신규</div>'}
      </div>
    </div>
    ${open?`<div class="bud-proj-body">
      <table class="tbl bud-item-tbl">
        <thead><tr><th>편성목</th><th>통계목</th><th>세부내역</th><th>재원</th><th>본예산(천원)</th><th>전년도</th></tr></thead>
        <tbody>${p.items.map(it=>`<tr>
          <td>${esc(it.cat||'-')}</td>
          <td><b>${esc(it.sub||'-')}</b></td>
          <td style="text-align:left">${esc(it.note||'')}</td>
          <td><span class="bud-src-pill" style="background:${srcColor[it.src]||'#888'}">${esc(it.src||'시비')}</span></td>
          <td style="text-align:right;font-weight:700;color:#1c5d99">${fmtKRW(it.budget)}</td>
          <td style="text-align:right;color:#8a93a0">${it.prev?fmtKRW(it.prev):'-'}</td>
        </tr>`).join("")}</tbody>
        <tfoot><tr style="background:#eef5fa;font-weight:800">
          <td colspan="4" style="text-align:right">사업 합계</td>
          <td style="text-align:right;color:#1c5d99">${fmtKRW(total)}</td>
          <td style="text-align:right;color:#8a93a0">${prevTotal?fmtKRW(prevTotal):'-'}</td>
        </tr></tfoot>
      </table>
      <div class="bud-body-actions">
        <button class="ghost-btn" data-bpedit="${p.id}" style="font-size:11.5px;padding:5px 12px;color:#d98300">✏️ 이 사업 수정</button>
      </div>
    </div>`:''}
  </div>`;
}
function bizLoad(){ const v=loadGlobal("bigdata:bizmgmt",null); return (Array.isArray(v)?v:[]).map(bizNorm); }
function bizSave(a){ saveGlobal("bigdata:bizmgmt",a); }
function bizNorm(x){ x=x||{}; return { id:x.id||("biz_"+uid()), cat:x.cat||"", name:x.name||"", content:(x.content!=null?x.content:(x.memo||"")), budget:x.budget||"", owner:x.owner||"", progress:(typeof x.progress==="number"?x.progress:0), status:(BIZ_STATUS.includes(x.status)?x.status:((x.council==="완료"||x.exec==="완료")?"완료":(x.council==="예정"||x.exec==="예정")?"예정":"미정")), date:x.date||"", updated:x.updated||Date.now() }; }
function bizProgColor(v){ v=Number(v)||0; return v>=100?"#2b8a3e":(v>=50?"#2b8fd6":"#e39a2b"); }
function bizStatusChip(id,val){ const v=BIZ_STATUS.includes(val)?val:"미정"; const c=BIZ_SCOLOR[v]; return `<button type="button" class="biz-chip" data-bizstatus="${id}" style="border:1px solid ${c};color:${c};background:${c}18;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:700;cursor:pointer;white-space:nowrap">${v}</button>`; }
function bizHTML(){
  const all=bizLoad();
  const flt=state.bizFilter||"전체";
  const list=(flt==="전체")?all:all.filter(x=>x.cat===flt);
  const total=all.length;
  const done=all.filter(x=>x.status==="완료").length;
  const avg=all.length?Math.round(all.reduce((s,x)=>s+(Number(x.progress)||0),0)/all.length):0;
  const catCount=c=>all.filter(x=>x.cat===c).length;
  const kpi=(lab,val,sub,col)=>`<div class="card" style="padding:12px 14px"><div class="hint-sm" style="color:#8a93a0;font-weight:700">${lab}</div><div style="font-size:22px;font-weight:800;color:${col||"#15212e"};margin-top:2px">${val}</div>${sub?`<div class="hint-sm" style="color:#8a93a0;margin-top:1px">${sub}</div>`:""}</div>`;
  const catSel=(id,cur)=>`<select class="inp" data-bizcat="${id}" style="padding:3px 6px;font-size:12px;min-width:118px">${["",...BIZ_CATS].map(c=>`<option value="${c}" ${c===cur?"selected":""}>${c||"(구분)"}</option>`).join("")}</select>`;
  const cell=(id,f,v,ph,w)=>`<input class="inp" data-bizedit="${id}|${f}" value="${esc(v||"")}" placeholder="${ph||""}" onkeydown="event.stopPropagation()" style="width:100%;min-width:${w||90}px;padding:3px 6px;font-size:12px">`;
  const th=(t,w)=>`<th style="padding:8px 8px;border-bottom:2px solid #dbe3ec;font-weight:700;white-space:nowrap;${w?`min-width:${w}px`:""}">${t}</th>`;
  const rows=list.map(x=>{ const id=esc(x.id); const p=Math.max(0,Math.min(100,Number(x.progress)||0));
    return `<tr style="border-bottom:1px solid var(--line)">
      <td style="padding:5px 8px">${catSel(id,x.cat)}</td>
      <td style="padding:5px 8px">${cell(id,"name",x.name,"사업명",120)}</td>
      <td style="padding:5px 8px">${cell(id,"content",x.content,"사업내용",160)}</td>
      <td style="padding:5px 8px">${cell(id,"budget",x.budget,"예: 1,200백만",90)}</td>
      <td style="padding:5px 8px">${cell(id,"owner",x.owner,"담당자",70)}</td>
      <td style="padding:5px 8px"><div style="display:flex;align-items:center;gap:6px">
        <div style="flex:1;height:8px;background:#eef1f5;border-radius:6px;overflow:hidden;min-width:56px"><div data-bizbar="${id}" style="height:100%;width:${p}%;background:${bizProgColor(p)}"></div></div>
        <input type="number" min="0" max="100" data-bizprog="${id}" value="${p}" onkeydown="event.stopPropagation()" style="width:48px;padding:2px 3px;font-size:12px"><span style="font-size:11px;color:#8a93a0">%</span>
      </div></td>
      <td style="padding:5px 8px;text-align:center">${bizStatusChip(id,x.status)}</td>
      <td style="padding:5px 8px;text-align:center"><button class="ghost-btn" data-bizdel="${id}" title="삭제" style="color:#c0392b;padding:2px 7px">×</button></td>
    </tr>`; }).join("");
  const fchip=(c)=>`<button class="hist-chip ${flt===c?"active":""}" data-bizfilter="${c}">${c}${c!=="전체"?` <b>${catCount(c)}</b>`:` <b>${total}</b>`}</button>`;
  return `<div class="view">
    ${sectionTitle("업무관리","업무관리 — 3대 핵심사업 통합관리표")}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-bottom:12px">
      ${kpi("총 사업",total,"관리 중","#1c5d99")}
      ${kpi("평균 진척률",avg+"%","전체 사업 평균","#2b8fd6")}
      ${kpi("완료",`${done}<span style='font-size:14px;color:#8a93a0'>/${total}</span>`,"상태=완료","#2b8a3e")}
      ${kpi("구분",`${catCount("의회계획")}·${catCount("시장·부시장계획")}·${catCount("예산")}`,"의회·시장·예산","#e39a2b")}
    </div>
    <div class="card" style="margin-bottom:12px;padding:12px 14px">
      <div class="hint-sm" style="font-weight:700;color:#5b6472;margin-bottom:6px">＋ 사업 추가</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <select id="bizNewCat" class="inp" style="min-width:130px">${["",...BIZ_CATS].map(c=>`<option value="${c}">${c||"(구분 선택)"}</option>`).join("")}</select>
        <input id="bizNewName" class="inp" placeholder="사업명" onkeydown="event.stopPropagation()" style="flex:2;min-width:170px">
        <input id="bizNewOwner" class="inp" placeholder="담당자" onkeydown="event.stopPropagation()" style="flex:1;min-width:90px">
        <button class="cta" id="bizAdd">추가</button>
      </div>
      <details style="margin-top:8px">
        <summary style="cursor:pointer;font-size:12px;color:#8a93a0">📋 표 붙여넣기로 한꺼번에 추가 (엑셀/한글에서 복사)</summary>
        <div style="margin-top:6px">
          <textarea id="bizPaste" class="txt" rows="3" placeholder="한 줄에 하나씩. 형식: 사업명 [탭/쉼표] 사업내용 [탭/쉼표] 소요예산 [탭/쉼표] 담당자" onkeydown="event.stopPropagation()" style="width:100%"></textarea>
          <button class="ghost-btn" id="bizPasteBtn" style="margin-top:6px;font-size:12px;padding:5px 12px;color:#1c5d99">붙여넣은 내용 취합</button>
        </div>
      </details>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">${["전체",...BIZ_CATS].map(fchip).join("")}</div>
    ${list.length?`<div class="card" style="padding:4px 6px;overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12.5px;min-width:860px">
      <thead><tr style="background:#f4f7fb;color:#5b6472;text-align:left">
        ${th("구분",120)}${th("사업명",120)}${th("사업내용",160)}${th("소요예산",90)}${th("담당",70)}${th("진척률",150)}${th("상태",64)}${th("",30)}
      </tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`:'<div class="rp-empty">해당 구분에 등록된 사업이 없습니다. 위에서 사업을 추가하세요.</div>'}
  </div>`;
}
function bindBiz(){
  const debounce=(fn,ms)=>{ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; };
  let cache=bizLoad();
  const saveDeb=debounce(()=>bizSave(cache),400);
  // 인라인 텍스트 편집(재렌더 없이 → 한글 안전)
  document.querySelectorAll("[data-bizedit]").forEach(el=>{
    el.addEventListener("input",()=>{ const [id,f]=el.dataset.bizedit.split("|"); const it=cache.find(x=>x.id===id); if(it){ it[f]=el.value; it.updated=Date.now(); saveDeb(); } });
    el.addEventListener("change",()=>bizSave(cache));
  });
  // 진척률 입력 → 막대 실시간 갱신(재렌더 없음)
  document.querySelectorAll("[data-bizprog]").forEach(el=>{
    el.addEventListener("input",()=>{ let v=Math.max(0,Math.min(100,Number(el.value)||0)); const id=el.dataset.bizprog; const it=cache.find(x=>x.id===id); if(it){ it.progress=v; it.updated=Date.now(); saveDeb(); const bar=document.querySelector(`[data-bizbar="${id}"]`); if(bar){ bar.style.width=v+"%"; bar.style.background=bizProgColor(v); } } });
    el.addEventListener("change",()=>bizSave(cache));
  });
  // 구분 변경
  document.querySelectorAll("[data-bizcat]").forEach(sel=>sel.onchange=()=>{ const id=sel.dataset.bizcat; const a=bizLoad(); const it=a.find(x=>x.id===id); if(it){ it.cat=sel.value; it.updated=Date.now(); bizSave(a); rerender(); } });
  // 상태 순환
  document.querySelectorAll("[data-bizstatus]").forEach(b=>b.onclick=()=>{ const id=b.dataset.bizstatus; const a=bizLoad(); const it=a.find(x=>x.id===id); if(it){ const i=BIZ_STATUS.indexOf(BIZ_STATUS.includes(it.status)?it.status:"미정"); it.status=BIZ_STATUS[(i+1)%BIZ_STATUS.length]; it.updated=Date.now(); bizSave(a); rerender(); } });
  // 삭제
  document.querySelectorAll("[data-bizdel]").forEach(b=>b.onclick=()=>{ const id=b.dataset.bizdel; if(!confirm("이 사업을 삭제할까요?")) return; bizSave(bizLoad().filter(x=>x.id!==id)); rerender(); });
  // 필터
  document.querySelectorAll("[data-bizfilter]").forEach(b=>b.onclick=()=>{ state.bizFilter=b.dataset.bizfilter; rerender(); });
  // 추가
  const add=$("bizAdd"); if(add) add.onclick=()=>{ const nm=($("bizNewName")||{}).value||""; if(!nm.trim()){ alert("사업명을 입력하세요."); return; } const a=bizLoad(); a.push(bizNorm({id:"biz_"+uid(), cat:($("bizNewCat")||{}).value||"", name:nm.trim(), owner:(($("bizNewOwner")||{}).value||"").trim(), status:"미정", progress:0})); bizSave(a); rerender(); };
  // 붙여넣기 취합
  const pb=$("bizPasteBtn"); if(pb) pb.onclick=()=>{ const raw=($("bizPaste")||{}).value||""; const lines=raw.split(/\n/).map(l=>l.trim()).filter(Boolean); if(!lines.length){ alert("붙여넣은 내용이 없습니다."); return; } const a=bizLoad(); let cnt=0; const cat=($("bizNewCat")||{}).value||""; lines.forEach(l=>{ const p=l.split(/\t|,/).map(x=>x.trim()); if(!p[0]) return; a.push(bizNorm({id:"biz_"+uid(), cat, name:p[0], content:p[1]||"", budget:p[2]||"", owner:p[3]||"", status:"미정", progress:0})); cnt++; }); bizSave(a); alert(cnt+"건을 취합했습니다."+(cat?"":" (구분은 각 행에서 지정하세요)")); rerender(); };
}
function budgetHTML(){
  const view = state.budgetView || "dept";   // dept | team | mine
  const BDATA = budgetData();
  const projs = bgFlatProjs();
  const deptTotal = BDATA.reduce((s,p)=>s+(p.amt||0),0);
  const deptPrev = BDATA.reduce((s,p)=>s+(p.prev||0),0);
  const teamProjs = projs.filter(p=>p._team);
  const mineProjs = projs.filter(p=>p._mine);
  const teamTotal = teamProjs.reduce((s,p)=>s+(p.amt||0),0);
  const mineTotal = mineProjs.reduce((s,p)=>s+(p.amt||0),0);
  const seg = (k,label,cnt,sum)=>`<button class="seg ${view===k?"active":""}" data-bgview="${k}">${label} <span style="opacity:.7">(${cnt})</span></button>`;

  // 사업 카드(공통) — 태그·메모 편집
  const projCard=(pr, showTags)=>{
    const a=budgetAnno(pr.id);
    const team=(a.team!==undefined?a.team:pr.team), mine=(a.mine!==undefined?a.mine:pr.mine), note=a.note||"";
    const itemNotes=a.itemNotes||{}; const owners=Array.isArray(a.owners)?a.owners:[];
    const open=(state.budgetOpen||new Set()).has(pr.id);
    return `<div class="bg-proj" data-bgproj="${pr.id}">
      <div class="bg-proj-head" data-bgtoggle="${pr.id}">
        <div style="flex:1;min-width:0">
          <b style="font-size:12.5px;color:#1c2530">${esc(pr.name)}</b>
          <span class="bg-tags">${team?'<span class="bg-tag team">빅팀</span>':""}${mine?'<span class="bg-tag mine">나</span>':""}${(note||owners.length||Object.keys(itemNotes).length||(a.itemMeta&&Object.keys(a.itemMeta).length))?'<span class="bg-tag note">📝</span>':""}</span>
          <div class="hint-sm" style="font-size:10px;color:#98a1ad">${esc(pr.policy)} › ${esc(pr.unit)}</div>
        </div>
        <div style="text-align:right;flex:0 0 auto">
          <div style="font-size:13px;font-weight:800;color:#1c5d99">${bgFmt(pr.amt)}<span style="font-size:9.5px;font-weight:600;color:#8a93a0"> 천원</span></div>
          <div class="hint-sm" style="font-size:9.5px">전년 ${bgFmt(pr.prev)} · ${bgDiff(pr.diff)}</div>
        </div>
        <span class="bg-caret">${open?'▲':'▼'}</span>
      </div>
      ${open?`<div class="bg-proj-body">
        ${pr.items&&pr.items.length?`<div class="bg-items"><div class="bg-items-t">집행 항목 (${pr.items.length}건) <span style="font-weight:400;color:#b0b8c2">— 담당자·비고 기록, 「📝」로 상세 메모</span></div>${pr.items.map((it,ii)=>{ const memo=itemNotes[ii]||""; const meta=(a.itemMeta&&a.itemMeta[ii])||{}; const mopen=state.bgItemMemoOpen&&state.bgItemMemoOpen.has(pr.id+"::"+ii); return `<div class="bg-item-wrap"><div class="bg-item"><span class="bg-item-nm" title="${esc(it.n)}">○ ${esc(it.n)}</span><span class="bg-item-amt">${esc(it.w||"")}</span><input class="bg-item-owner" data-bgitmeta="${pr.id}::${ii}::owner" value="${esc(meta.owner||"")}" placeholder="담당자"><input class="bg-item-remark" data-bgitmeta="${pr.id}::${ii}::remark" value="${esc(meta.remark||"")}" placeholder="비고"><button class="bg-item-memobtn ${memo?'has':''} ${mopen?'on':''}" data-bgitmemotoggle="${pr.id}::${ii}" title="${memo?'메모 있음 · 클릭하여 펼치기/접기':'상세 메모 추가'}">📝${memo?' •':''}</button></div>${mopen?`<div class="bg-item-memobox"><textarea class="bg-item-memo" data-bgitmemo="${pr.id}::${ii}" placeholder="이 집행 항목에 대한 상세 메모를 입력하세요" rows="2">${esc(memo)}</textarea></div>`:""}</div>`;}).join("")}</div>`:""}
        <div class="bg-owners">
          <div class="bg-owners-t"><span>👤 담당자별 업무</span><button class="ghost-btn" data-bgownadd="${pr.id}" style="padding:1px 8px;font-size:10.5px;color:#1c5d99">＋ 담당자</button></div>
          <div data-bgownlist="${pr.id}">
            ${owners.length?owners.map((o,oi)=>`<div class="bg-own-row"><input class="bg-own-nm" data-bgownnm="${pr.id}::${oi}" value="${esc(o.name||"")}" placeholder="담당자"><input class="bg-own-task" data-bgowntask="${pr.id}::${oi}" value="${esc(o.task||"")}" placeholder="담당 업무"><span class="bg-own-del" data-bgowndel="${pr.id}::${oi}" title="삭제">×</span></div>`).join(""):`<div class="hint-sm" style="font-size:10.5px;color:#aeb6c1">「＋ 담당자」로 담당자별 분장 업무를 기록하세요.</div>`}
          </div>
        </div>
        <div class="bg-anno">
          <div class="bg-anno-tags">
            <label class="bg-chk"><input type="checkbox" data-bgteam="${pr.id}" ${team?"checked":""}> 빅데이터팀 담당</label>
            <label class="bg-chk"><input type="checkbox" data-bgmine="${pr.id}" ${mine?"checked":""}> 나의 업무</label>
          </div>
          <textarea class="txt bg-note" data-bgnote="${pr.id}" rows="3" placeholder="사업 추진내용·목적·주요 집행계획·협의사항 등을 개조식으로 기록 (2026년 기준)">${esc(note)}</textarea>
          <div class="bg-anno-foot"><span class="hint-sm" data-bgstat="${pr.id}"></span><button class="save-btn" data-bgsave="${pr.id}">저장</button></div>
        </div>
      </div>`:""}
    </div>`;
  };

  let body="";
  if(view==="dept"){
    body = BDATA.map((p,pi)=>{
      const popen=(state.budgetPolOpen||new Set([0])).has(pi);
      return `<div class="bg-policy">
        <div class="bg-policy-head" data-bgpol="${pi}">
          <span class="bg-caret">${popen?'▾':'▸'}</span>
          <b style="flex:1">${esc(p.name)}</b>
          <span style="font-weight:800;color:#1c5d99">${bgFmt(p.amt)} <span class="hint-sm">천원</span></span>
          <span class="hint-sm" style="margin-left:8px">${bgDiff(p.diff)}</span>
        </div>
        ${popen?p.units.map(u=>`<div class="bg-unit">
          <div class="bg-unit-head"><span style="flex:1">└ ${esc(u.name)}</span><b style="color:#3a4350">${bgFmt(u.amt)} 천원</b></div>
          ${u.projs.map(pr=>projCard(Object.assign({policy:p.name,unit:u.name},pr), true)).join("")}
        </div>`).join(""):""}
      </div>`;
    }).join("");
  } else if(view==="team"){
    body = teamProjs.length? teamProjs.map(pr=>projCard(pr,true)).join("") : `<div class="empty">빅데이터팀 담당으로 지정된 사업이 없습니다. 「부서 전체」에서 사업을 열고 <b>빅데이터팀 담당</b>을 체크하세요.</div>`;
  } else {
    body = mineProjs.length? mineProjs.map(pr=>projCard(pr,true)).join("") : `<div class="empty">나의 업무로 지정된 사업이 없습니다. 사업을 열고 <b>나의 업무</b>를 체크하세요.</div>`;
  }

  return `<div class="view">
    ${sectionTitle("예산관리",`예산관리 — ${esc(wsLabel(wsCurrent()))} 세출예산 (${budgetYear()}년)`)}
    <div class="card" style="margin:0 0 12px;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <span class="hint-sm" style="font-weight:700;color:#5b6472;flex:0 0 auto">📅 연도</span>
      <div style="display:flex;gap:5px;flex-wrap:wrap;flex:1">
        ${budgetYears().map(y=>`<button class="hist-chip ${y===budgetYear()?"active":""}" data-byear="${y}">${y}년</button>`).join("")}
        <button class="ghost-btn" id="bgYearAdd" style="font-size:11.5px;padding:5px 10px">＋ 연도 추가</button>
      </div>
      <span class="hint-sm" style="flex:0 0 auto">🏢 부서: <b style="color:#1c5d99">${esc(wsLabel(wsCurrent()))}</b> <span style="color:#b0b8c2">(상단 🏢에서 전환)</span></span>
    </div>
    <div class="card" style="margin:0 0 14px;padding:11px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#f7f9fc">
      <div style="flex:1;min-width:200px">
        <b style="font-size:12.5px;color:#1c3d6e">📥 ${budgetYear()}년 예산서 불러오기</b>
        <div class="hint-sm" style="font-size:10.5px">화성시 세출예산 <b>사업명세서(.xlsx/.xls/.csv)</b>를 올리면 부서→정책→단위→세부사업 구조로 <b>자동 구조화</b>됩니다. <b style="color:#2b8a3e">오프라인(인트라넷)에서도 직접 업로드 가능</b>. 현재: <b>${esc(budgetMeta().label)}</b>${budgetMeta().ts?` · ${new Date(budgetMeta().ts).toLocaleDateString("ko-KR")}`:""}</div>
      </div>
      <input type="file" id="bgImportFile" accept=".xlsx,.xls,.csv" style="display:none">
      <button class="cta" id="bgImportBtn" style="font-size:12px;padding:7px 14px">📥 예산서 올리기</button>
      ${budgetImportLoad()?`<button class="ghost-btn" id="bgImportReset" style="font-size:11.5px;padding:7px 12px;color:#c0392b">↺ 기본값 복원</button>`:""}
    </div>

    <div class="card" style="margin:0 0 14px;padding:11px 14px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <b style="font-size:12.5px;color:#1c3d6e">📁 ${budgetYear()}년 예산 자료함</b><span id="bgFileCount" class="hint-sm" style="color:#1c5d99;font-weight:700"></span>
        <span class="hint-sm" style="flex:1">예산서·집행계획·정산·교부·내시 등 예산 관련 문서를 이 연도에 보관합니다. <b style="color:#1c5d99">파일을 끌어다 놓거나</b> 「＋ 파일」로 등록. (부서·연도별 저장)</span>
        <input type="file" id="bgFileInput" multiple style="display:none">
        <button class="ghost-btn" id="bgFileBtn" style="font-size:11.5px;padding:5px 12px;color:#1c5d99">＋ 파일</button>
      </div>
      <div id="bgFileDrop" class="bg-filedrop"><div id="bgFileList" class="bg-filelist"></div><div class="bg-filedrop-hint">여기에 예산 파일을 끌어다 놓으세요 (xlsx·hwp·pdf 등, 개당 30MB 이내)</div></div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px">
      <div class="card" style="margin:0;padding:14px 16px"><div class="hint-sm">부서 전체 (AI스마트전략실)</div><div style="font-size:20px;font-weight:800;color:#1c2530">${bgFmt(deptTotal)}<span style="font-size:11px;color:#8a93a0"> 천원</span></div><div class="hint-sm">전년 ${bgFmt(deptPrev)} · ${bgDiff(deptTotal-deptPrev)}</div></div>
      <div class="card" style="margin:0;padding:14px 16px;border-left:3px solid #1c5d99"><div class="hint-sm">빅데이터팀 담당</div><div style="font-size:20px;font-weight:800;color:#1c5d99">${bgFmt(teamTotal)}<span style="font-size:11px;color:#8a93a0"> 천원</span></div><div class="hint-sm">${teamProjs.length}개 사업 · 부서의 ${deptTotal?Math.round(teamTotal/deptTotal*100):0}%</div></div>
      <div class="card" style="margin:0;padding:14px 16px;border-left:3px solid #6741a3"><div class="hint-sm">나의 업무</div><div style="font-size:20px;font-weight:800;color:#6741a3">${bgFmt(mineTotal)}<span style="font-size:11px;color:#8a93a0"> 천원</span></div><div class="hint-sm">${mineProjs.length}개 사업</div></div>
    </div>

    <div class="seg-wrap" style="margin-bottom:14px">
      ${seg("dept","🏛 부서 전체 업무",projs.length)}
      ${seg("team","📊 빅데이터팀 업무",teamProjs.length)}
      ${seg("mine","👤 나의 업무",mineProjs.length)}
    </div>

    ${(()=>{ const sv=loadGlobal("bigdata:bgAi:"+budgetYear(),null); return `<div class="card" style="margin:0 0 12px;border-left:4px solid #6741a3">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap"><b style="font-size:13px;color:#4a2f80">🤖 예산 AI 질문</b><span class="hint-sm">올려둔 ${budgetYear()}년 예산서 자료<b>만</b> 근거로 답합니다 (자료에 없으면 "확인되지 않음"으로 답변 · 무료 Gemini 키 공용)</span></div>
      <div style="display:flex;gap:6px">
        <input class="inp" id="bgAiQ" placeholder="" style="flex:1">
        <button class="cta" id="bgAiAsk" style="font-size:12px;padding:8px 18px">💬 질문</button>
      </div>
      ${sv&&sv.a?`<div style="margin-top:8px;background:#f7f5fc;border:1px solid #e2d9f3;border-radius:8px;padding:10px 12px;font-size:12.5px;line-height:1.7;white-space:pre-wrap"><div style="color:#6741a3;font-weight:800;font-size:11.5px;margin-bottom:4px">Q. ${esc(sv.q||"")}</div>${esc(sv.a)}</div><div style="text-align:right;margin-top:4px"><button class="np-mini" id="bgAiClear">답변 지우기</button></div>`:""}
    </div>`; })()}
    <div class="card" style="margin:0">${BDATA.length?body:`<div class="empty" style="padding:28px 0;text-align:center;color:#8a93a0">${budgetYear()}년 예산 데이터가 없습니다.<br>위 <b>「📥 예산서 올리기」</b>로 ${budgetYear()}년 세출예산 사업명세서(.xlsx/.xls/.csv)를 불러오면 자동 구조화됩니다.</div>`}</div>
  </div>`;
}
function budgetAiDigest(){
  try{
    const projs=bgFlatProjs(); const L=[];
    L.push("["+budgetYear()+"년 세출예산 자료 · 단위: 천원]");
    projs.forEach(p=>{
      const a=budgetAnno(p.id)||{};
      const owners=(Array.isArray(a.owners)?a.owners:[]).map(o=>(o.name||"")+(o.task?"("+o.task+")":"")).filter(Boolean).join(", ");
      L.push("■ 사업: "+(p.name||"")+" | 분류: "+(p.policy||"")+" › "+(p.unit||"")+" | 예산액 "+(p.amt!=null?fmtKRW(p.amt):"-")+"천원 | 전년 "+(p.prev!=null?fmtKRW(p.prev):"-")+"천원"+(p._team?" | 빅데이터팀 담당":"")+(p._mine?" | 나의 업무":"")+(owners?" | 담당자: "+owners:""));
      (p.items||[]).forEach((it,ii)=>{
        const meta=(a.itemMeta&&a.itemMeta[ii])||{}; const memo=(a.itemNotes&&a.itemNotes[ii])||"";
        L.push("  - 항목: "+(it.n||"")+(it.w?" | 금액 "+it.w:"")+(meta.owner?" | 담당 "+meta.owner:"")+(meta.remark?" | 비고 "+meta.remark:"")+(memo?" | 메모 "+String(memo).replace(/\s+/g," ").slice(0,100):""));
      });
      if(a.note) L.push("  · 사업메모: "+String(a.note).replace(/\s+/g," ").slice(0,300));
    });
    return L.join("\n");
  }catch(e){ return ""; }
}
