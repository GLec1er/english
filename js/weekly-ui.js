/* Weekly review: explanation, original response and two related examples. */
(function(root){
 'use strict';
 root.EGIUWeeklyUI=function(host){
  const {W,P,app,$,esc,getState,setState,today,dateLabel,weekLabel,units,sourceItem,answerNote,R,Notes,go,record,correctActivity,originalAnswer,undoOriginal,appeal,setKeys}=host;
  const save=s=>setState(s),path=(week,k)=>'#/weekly/'+week+(k?'/'+encodeURIComponent(k):'');
  const source=row=>sourceItem(row),channel=g=>g.kind==='listening'?'Listening':'Grammar';
  function banner(day=today()){
   const st=W.status(getState(),day),info=st.blocked?st.debts[0]:st.current;
   if(!info.pending)return '';
   const deadline=host.shift(info.week,7);
   return `<section class="weekly-notice${st.blocked?' is-blocked':''}" aria-label="Required mistake review"><span class="eyebrow">Week’s mistakes</span><h2>${st.blocked?'First reinforce last week’s mistakes':'Get ready for next week'}</h2><p>${st.blocked?'New units open after the mistake review. Finished units and review are available.':`Before Monday, ${dateLabel(deadline)}, go through this week’s mistakes. New lessons open only after that.`}</p><div class="weekly-notice-footer"><span>${info.done} / ${info.total} topics reinforced</span><a class="btn ${st.blocked?'primary':''} small" href="${path(info.week)}">Review mistakes · ${info.pending}</a></div></section>`;
  }
  function blockedPage(){app.innerHTML=`<div class="page-narrow"><span class="eyebrow">The Study Club / Revision first</span><h1>Mistake review first</h1>${banner()}<a class="btn ghost" href="#/">To contents</a></div>`;}
  function page(week){
   const state=getState(),st=W.status(state,today());week=week||st.oldest||st.current.week;
   const info=W.weekStatus(state,week),groups=W.groups(state,week),pending=groups.filter(g=>!g.done),completed=groups.filter(g=>g.done);
   const cards=list=>list.map(g=>`<article class="card weekly-error${g.done?' is-complete':''}"><div class="weekly-error-heading"><b>Unit ${g.unit} · <span lang="en">${esc(units[g.unit].title)}</span></b><span>${g.steps} / 4</span></div><p class="revision-topic-meta">${channel(g)} · original mistakes: ${g.rows.length}</p><p>${g.done?'Topic review closed':g.steps?'Continue from the saved step.':'One explanation and three answers for the whole group.'}</p><a class="btn ${g.done?'ghost':'primary'} small" href="${path(week,g.id)}">${g.done?'See the explanation':'Review the topic'}</a></article>`).join('');
   app.innerHTML=`<div class="page-narrow weekly-page"><span class="eyebrow">The Study Club / Weekend revision</span><h1>Week’s mistakes</h1><p class="page-intro">${weekLabel(week)}<br>Similar mistakes are grouped by unit topic. For each topic: explanation → correction → two new examples. Listening is a separate group.</p>${st.blocked?banner():''}<section class="card weekly-overview" aria-label="Weekly mistake review progress"><h2>${info.pending?'Reinforce before the new week':info.total?'Weekly review complete':'No mistakes this week'}</h2><p class="revision-topic-meta">Original mistakes: ${groups.reduce((n,g)=>n+g.rows.length,0)} · topics to review: ${info.total}</p><div class="review-stats weekly-counts"><div><b>${info.pending}</b><span>topics left</span></div><div><b>${info.done}</b><span>topics reinforced</span></div><div><b>${info.total}</b><span>topics this week</span></div></div>${info.total?`<div class="club-meter" role="progressbar" aria-label="Weekly mistake review steps" aria-valuemin="0" aria-valuemax="${info.total*4}" aria-valuenow="${info.steps}"><i style="width:${info.steps/(info.total*4)*100}%"></i></div><p class="weekly-progress">${info.steps} / ${info.total*4} steps done</p>`:''}<p class="muted small">After the explanation and three correct answers, the whole group leaves the unfinished list. Original answers are kept. Spaced reviews a few days later are kept separately; future dates aren’t counted in the menu.</p>${!info.pending?'<a class="btn primary" href="#/calendar">To the calendar</a>':''}</section><div class="weekly-pending">${cards(pending)}</div>${completed.length?`<details class="weekly-completed"><summary>Reviewed this week · ${completed.length}</summary><p class="muted small">The weekly review of these mistakes is done and saved. Further reinforcement follows the spaced review schedule.</p>${cards(completed)}</details>`:''}${st.debts.filter(w=>w.week!==week).map(w=>`<a class="aside-link" href="${path(w.week)}">${weekLabel(w.week)} · left: ${w.pending}</a>`).join('')}<a class="btn ghost" href="#/mistakes">Spaced review →</a></div>`;
  }
  function run(week,k){
   let group=W.groups(getState(),week).find(g=>g.id===k||g.rows.some(r=>W.key(r.ref)===k));if(!group)return page(week);
   const id=group.id;let row=group.source;
   if(!group.done&&host.beforePractice&&!host.beforePractice(row.ref.u))return;
   const original=source(row);if(!original){app.innerHTML='<div class="page-narrow"><h1>Task unavailable</h1><p>Save your progress in Settings: the original example needs restoring before it can count.</p><a href="#/settings">Settings</a></div>';return;}
   const note=answerNote(original,{ok:false}),drills=P.drills(original);
   const other=group.rows.find(r=>W.key(r.ref)!==W.key(row.ref)&&!W.done(r));
   if(other){const item=source(other);if(item)drills[1]=P.drills(item)[1];}
   const refresh=()=>{group=W.groups(getState(),week).find(g=>g.id===id);row=group.source;};
   const examples=()=>`<details class="revision-examples"><summary>All original mistakes on this topic · ${group.rows.length}</summary>${group.rows.map(r=>{const it=source(r);return it?`<article class="revision-example"><p class="muted small">${W.done(r)?'Already reinforced':'In the topic review'}</p><p lang="en">${esc(it.data.q||it.data.full||'')}</p><p class="muted small">Your answer: <span lang="en">${esc(r.user||'∅')}</span></p><p class="small">Correct version: <span lang="en">${esc(it.data.full||it.data.a[0])}</span></p>${Notes.render(answerNote(it,{ok:false}))}</article>`:'';}).join('')}</details>`;
   const heading=()=>`<div class="crumbs"><a href="${path(week)}">Week’s mistakes</a> / Unit ${row.ref.u}</div><h1 class="weekly-run-title">${esc(units[row.ref.u].title)}</h1><p class="revision-topic-meta">${channel(group)} · original mistakes: ${group.rows.length} · one review</p><p class="weekly-progress">${group.steps} / 4 steps · saved right away</p>`;
   function saveAnswer(phase,result,event){
    const wasDone=group.done;save(W.answerGroup(getState(),week,id,phase,result,event));refresh();
    if(!wasDone&&group.done&&host.groupClosed)host.groupClosed(group.rows,event,{ref:original.ref,mode:original.t});
   }
   function explain(){
    const correct=original.data.full||original.data.a[0];
    app.innerHTML=`<div class="page-narrow weekly-run">${heading()}<div class="card"><span class="eyebrow">Your mistake explained</span><p class="muted small">Your answer</p><p lang="en">${esc(row.user||'∅')}</p><p class="muted small">Correct version</p><p class="sent" lang="en">${esc(correct)}</p>${Notes.render(note)}${examples()}<div class="actions"><button class="btn primary weekly-read" type="button">Read it — now test yourself</button><a class="btn ghost" href="${path(week)}">Continue later</a></div></div></div>`;
    $('.weekly-read').onclick=()=>{save(W.readGroup(getState(),week,id));refresh();show();};
   }
   function show(){
    refresh();
    if(group.done){
     setKeys(null);
     const next=host.nextReview&&host.nextReview(group.rows);
     app.innerHTML=`<div class="page-narrow weekly-run">${heading()}${host.dayCelebration?host.dayCelebration():''}<div class="card weekly-finished"><span class="eyebrow">Weekly review closed</span><h2>The whole group is reinforced</h2><p>Explanation read, original answer corrected and two extra tasks solved. Original mistakes (${group.rows.length}) are covered by the topic review.</p>${next?`<p class="weekly-next-review">${next>today()?`Next spaced check — <b>${dateLabel(next)}</b>. No review needed before then.`:'The spaced check is already available under Mistakes.'}</p>`:''}${examples()}<a class="btn primary" href="${path(week)}">To the other mistakes</a></div></div>`;return;
    }
    const phase=W.phases.find(p=>!row.answers[p]?.ok),index=W.phases.indexOf(phase),it=index===0?original:drills[index-1];
    app.innerHTML=`<div class="page-narrow weekly-run">${heading()}<p class="page-intro">${index===0?'Recall and correct the original task without a hint.':`Extra example on the topic · ${index} of 2.`}</p><div class="card ex"><div class="area"></div><div class="fb" role="status" aria-live="polite"></div><div class="actions"><button class="btn primary weekly-check" type="button">Check</button><a class="btn ghost" href="${path(week)}">Continue later</a></div></div></div>`;
    const area=$('.area'),fb=$('.fb'),button=$('.weekly-check');let checked=false,result=null,event=null;
    const ctl=R[it.t](area,{...it.data,review:true,...(it.t==='order'?{ru:it.data.meaning||(answerNote(it,{})||it.note||{}).translation||''}:{})},finish)||{};button.hidden=!ctl.check;button.textContent=ctl.label||'Check';button.onclick=()=>ctl.check&&ctl.check();
    if(index>0&&!['dict','lgap','order'].includes(it.t))area.insertAdjacentHTML('afterbegin',`<p class="muted small">Keep the meaning: ${esc(it.note.translation)}</p>`);
    setKeys(e=>{const tag=e.target.tagName;if(e.key==='Enter'&&!e.shiftKey){if(tag==='BUTTON'||tag==='A')return;if(!button.hidden){e.preventDefault();button.click();}}else if(!checked&&ctl.keys&&/^[1-9]$/.test(e.key)&&tag!=='INPUT'&&tag!=='TEXTAREA')ctl.keys(+e.key);});
    function finish(r){
     if(checked)return;checked=true;result=r;event=Date.now()+'-weekly-'+Math.random().toString(36).slice(2);
     saveAnswer(phase,r,event);
     r.activityId=record(row,it,r,event);
     if(index===0)originalAnswer(original,r,event);
     draw();
    }
    function draw(){
     const r=result;fb.className='fb '+(r.ok?'good':'bad');
     const finished=group.done;
     fb.innerHTML=`<div class="verdict">${finished?'Topic reinforced · result saved':r.ok?'Correct · step saved':'Needs fixing'}</div>${r.correct?`<div class="answer">${r.correct}</div>`:''}${Notes.render(it.note||note)}${!r.ok?'<div class="answer-dispute"></div>':''}`;
     button.hidden=false;button.textContent=finished?'Review complete →':r.ok?'Next step →':'Try again';button.onclick=show;
     if(!r.ok)appeal($('.answer-dispute'),it,r.user,()=>{
      if(result.ok)return false;result.ok=true;result.score=1;saveAnswer(phase,result,event);correctActivity(result.activityId);if(index===0)undoOriginal(original,event);draw();return true;
     });
     $('.weekly-progress').textContent=`${group.steps} / 4 steps · saved right away`;
     button.focus();
    }
   }
   if(!row.read)explain();else show();
  }
  return {banner,page,run,blockedPage};
 };
})(typeof window==='undefined'?globalThis:window);
