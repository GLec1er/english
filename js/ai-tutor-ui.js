/* Optional API calls are initiated only by a labelled user button. Credentials never enter exports. */
(function(root){
 'use strict';
 root.EGIUAITutorUI=function(h){
  const {A,esc,$,getOptions,setOptions,getRows,setRows,today,getReview,saveReview}=h;
  let sessionStore=null,localStore=null;try{sessionStore=root.sessionStorage;}catch(e){}try{localStore=root.localStorage;}catch(e){}
  const keyVault=A.vault(sessionStore,localStore);
  const client=A.client({day:today,getRows,setRows,fetch:(...args)=>root.fetch(...args),onSpend:()=>{refreshBalance(true);if(h.onUsage)h.onUsage();}});
  const kfmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'k':String(n);
  const readBal=()=>{try{return JSON.parse(root.localStorage.getItem('english-ai-balance')||'null');}catch(e){return null;}};
  const writeBal=v=>{try{root.localStorage.setItem('english-ai-balance',JSON.stringify(v));}catch(e){}};
  let balBusy=false;
  // Balance is cached for 10 minutes; force=true after a paid request or the Refresh button.
  async function refreshBalance(force){
   const key=keyVault.get(),old=readBal();if(!key||balBusy)return old;
   if(!force&&old&&Date.now()-old.at<600000)return old;
   balBusy=true;try{const v=await A.balance((...a)=>root.fetch(...a),key);writeBal({value:v,at:Date.now()});}catch(e){writeBal({value:old?old.value:null,at:Date.now(),error:e.message});}finally{balBusy=false;}
   if(h.onUsage)h.onUsage();return readBal();
  }
  // The pill in the header: today's spend and tokens, plus the account balance when known.
  function meter(){
   const t=A.summary(getRows(),today()).today,b=readBal(),limit=getOptions().limit,on=!!keyVault.get();
   if(!on&&!t.count)return {html:`<span class="ai-dot is-off"></span>AI off`,title:'Add a ProxyAPI key in Settings to turn on AI reviews'};
   const bal=b&&Number.isFinite(b.value)?` · ${Math.round(b.value)} ₽ left`:'';
   return {html:`<span class="ai-dot${on?'':' is-off'}"></span>AI ${money(t.cost).replace(' ₽','')}/${limit} ₽ · ${kfmt(t.tokens)} tok${bal}`,title:`Today: ${t.count} AI ${t.count===1?'request':'requests'}, ${t.tokens} tokens, ${money(t.cost)} of the ${limit} ₽ daily limit.${b&&Number.isFinite(b.value)?` ProxyAPI balance: ${money(b.value)}.`:''} Open Settings for details.`};
  }
  const money=n=>n===null?'no exact data':new Intl.NumberFormat('en-GB',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n)+' ₽';
  function settings(container){
   const o=getOptions();container.insertAdjacentHTML('beforeend',`<section class="card api-settings"><h2>Review with an AI tutor · optional</h2><p>Only the selected text, the task and the unit’s rule are sent to ProxyAPI and the chosen model. Requests run only when you press the button; closing the day and the exam don’t depend on them.</p><form class="api-form"><label>Model<select name="model">${Object.entries(A.models).map(([id,m])=>`<option value="${id}"${o.model===id?' selected':''}>${esc(m.name)} · ${m.input}/${m.output} ₽ per 1M tokens${m.note?' · '+esc(m.note):''}</option>`).join('')}</select></label><label>ProxyAPI API key<input name="key" type="password" autocomplete="off" placeholder="Paste the key here, never in a chat"></label><label class="api-remember"><input name="remember" type="checkbox"${keyVault.remembered()?' checked':''}> Remember the key on this device</label><p class="muted small">Without this, the key is kept until you close the tab. If remembered, it’s stored in the browser, separate from the progress file.</p><label>App daily limit, ₽<input name="limit" type="number" min="0.1" max="200" step="0.1" value="${o.limit}"></label><div class="actions"><button class="btn primary small" type="submit">Save connection</button><button class="btn ghost small forget-key" type="button">Remove the key from the browser</button></div></form><p class="api-status" role="status">${keyVault.get()?'Key added. No paid request has been made yet.':'No key added. The local check works.'}</p>${usageBlock()}<p class="muted small">Prices saved as of ${A.PRICE_DATE}; the final charge is in ProxyAPI. To cap spending on the service side, create a separate key with a budget, e.g. 100 ₽ a month, and allow only the chosen model. <a href="https://proxyapi.ru/docs/api-keys" target="_blank" rel="noopener noreferrer">Key budget settings</a> · <a href="https://proxyapi.ru/models/browse" target="_blank" rel="noopener noreferrer">Current prices</a>.</p><p class="muted small">Per request: up to 4000 characters of text and 2000 output tokens, including reasoning. No automatic retries and no switching to a pricier model.</p></section>`);
   const wireUsage=()=>{const bb=$('.ai-balance-refresh',container);if(bb)bb.onclick=async()=>{bb.disabled=true;await refreshBalance(true);const box=$('.ai-usage',container);if(box)box.outerHTML=usageBlock();wireUsage();};};wireUsage();
   const form=$('.api-form',container);form.elements.key.value=keyVault.get();form.onsubmit=e=>{e.preventDefault();const limit=Number(form.elements.limit.value);if(!Number.isFinite(limit)||limit<.1||limit>200){$('.api-status',container).textContent='The limit must be between 0.1 and 200 ₽.';return;}try{if(form.elements.key.value.trim())keyVault.set(form.elements.key.value,form.elements.remember.checked);setOptions({model:form.elements.model.value,limit});$('.api-status',container).textContent='Settings saved. Requests run only from the button next to the text.';}catch(e){$('.api-status',container).textContent=e.message;}};$('.forget-key',container).onclick=()=>{keyVault.forget();form.elements.key.value='';$('.api-status',container).textContent='Key removed. The local check is available.';};
  }
  function usageBlock(){
   const u=A.summary(getRows(),today()),b=readBal(),bal=b&&Number.isFinite(b.value)?money(b.value):'—';
   const per=u.all.count?u.all.cost/u.all.count:null;
   return `<div class="ai-usage"><h3>Usage</h3><div class="ai-usage-stats"><div><b>${money(u.today.cost)}</b><span>today · ${kfmt(u.today.tokens)} tokens · ${u.today.count} req.</span></div><div><b>${money(u.month.cost)}</b><span>this month · ${kfmt(u.month.tokens)} tokens</span></div><div><b>${bal}</b><span>ProxyAPI balance${b&&b.error?' · couldn’t refresh':''}</span></div><div><b>${per===null?'—':money(per)}</b><span>average per review</span></div></div>
    <button class="btn small ghost ai-balance-refresh" type="button">Refresh balance</button>
    ${u.days.length?`<table class="ai-days"><thead><tr><th>Day</th><th>Requests</th><th>Tokens</th><th>Cost</th></tr></thead><tbody>${u.days.map(d=>`<tr><td>${d.day}</td><td>${d.count}</td><td>${kfmt(d.tokens)}</td><td>${money(d.cost)}</td></tr>`).join('')}</tbody></table>`:'<p class="muted small">No AI requests yet.</p>'}
    <p class="muted small">Cost is counted at the saved prices; after a network failure the upper estimate is counted. The balance is read from ProxyAPI with your key.</p></div>`;
  }
  const kindLabels={error:'Form or meaning error',style:'Style · optional',alternative:'Acceptable variant',uncertain:'Needs context'};
  function render(r,source){return `<div class="ai-review"><h3>Review ${esc(A.models[r.model].name)}</h3><p class="muted small">${r.day} · ${money(r.cost)} at the saved price. ${r.source!==source?'This is a review of an earlier version of the text.':'Saved review of this text.'}</p><p>${esc(r.review.summary)}</p>${r.review.corrections.map(c=>`<article class="ai-correction"><b>${kindLabels[c.kind]}</b><p lang="en">${esc(c.original)} ${c.suggestion?'→ '+esc(c.suggestion):''}</p><p>${esc(c.reason)}</p></article>`).join('')}<details><summary>Version with minimal corrections</summary><p class="story" lang="en">${esc(r.review.revised)}</p></details><p><b>Reinforcement:</b> ${esc(r.review.followUp)}</p><p class="muted small">The model’s hints can be wrong. Check the meaning and the rule; they don’t change your exam score or rank.</p></div>`;}
  function attach({container,n,kind,readText,task,rule,applyRevision,onBusy}){
   container.insertAdjacentHTML('beforeend',`<div class="optional-tutor"><div class="actions"><button class="btn small api-check" type="button">Review via ProxyAPI · paid</button><a class="small" href="#/settings">Settings and limit</a></div><p class="muted small">This text and the unit’s rule will be sent. Up to 4000 characters; no study history or voice recording.</p><div class="api-output" aria-live="polite"></div></div>`);
   const box=$('.optional-tutor',container),output=$('.api-output',box),button=$('.api-check',box);
   function show(r){output.innerHTML=render(r,readText());if(applyRevision){output.insertAdjacentHTML('beforeend','<button class="btn small apply-revision" type="button">Insert into the corrected version</button>');$('.apply-revision',output).onclick=()=>applyRevision(r.review.revised);}}
   const previous=getReview(n,kind);if(previous&&readText().trim())show(previous);
   button.onclick=async()=>{
    const options=getOptions(),text=readText(),tk=typeof task==='function'?task():task;const old=getReview(n,kind);if(old&&old.source===text&&old.task===tk&&old.model===options.model){show(old);return;}
    let price;try{price=A.estimate(A.payload({...options,text,task:tk,rule}));}catch(e){output.textContent=e.message;return;}
    if(!keyVault.get()){output.textContent='Add an API key in Settings. The local check stays available.';return;}
    button.disabled=true;output.textContent=`Reviewing — the step timer is paused. Upper estimate at the saved price: ${money(price)}.`;if(onBusy)onBusy(true);
    try{const result=await client.check({...options,key:keyVault.get(),text,task:tk,rule});const saved={...result,task:tk};saveReview(n,kind,saved);show(saved);}
    catch(e){output.textContent=e.message;}
    finally{button.disabled=false;if(onBusy)onBusy(false);}
   };
  }
  // A free question about the current step. Answers are short and saved per task, so they can be re-read later.
  function attachAsk({container,key,context,presets=[],onBusy,onKeep,listen}){
   container.insertAdjacentHTML('beforeend',`<div class="ai-ask"><div class="ai-ask-head"><b>Ask the AI coach</b><span class="muted small">Short answers about this step · counted in the daily limit</span></div>${presets.length?`<div class="ai-ask-presets">${presets.map((p,i)=>`<button class="btn small ghost" type="button" data-preset="${i}">${esc(p[0])}</button>`).join('')}</div>`:''}<form class="ai-ask-form"><input name="q" maxlength="1000" autocomplete="off" placeholder="Как сказать по-английски «мне надоело»? · Why “have been” here?">${listen?'<button class="btn small ghost ai-ask-mic" type="button" aria-label="Dictate the question">🎤 Say it</button>':''}<button class="btn small primary" type="submit">Ask</button></form><div class="ai-ask-out" aria-live="polite"></div><details class="ai-ask-old" hidden><summary></summary><div></div></details></div>`);
   const box=$('.ai-ask',container),form=$('.ai-ask-form',box),out=$('.ai-ask-out',box),btn=$('button[type=submit]',form);
   const one=a=>`<article class="ai-answer"><p class="ai-q">${esc(a.q)}</p><p>${esc(a.answer)}</p>${a.phrases.length?`<ul class="ai-phrases">${a.phrases.map(x=>`<li><button type="button" class="sp-line" data-say="${esc(x.en)}" lang="en">${esc(x.en)}</button><small>${esc(x.ru)}</small>${onKeep?`<button class="btn small ghost" type="button" data-keep="${esc(x.en)}" data-ru="${esc(x.ru)}" aria-label="Keep in the phrase bank">+ bank</button>`:''}</li>`).join('')}</ul>`:''}</article>`;
   const wireKeep=el=>{if(onKeep)el.querySelectorAll('[data-keep]').forEach(b=>{b.onclick=()=>{onKeep(b.dataset.keep,b.dataset.ru);b.disabled=true;b.textContent='✓ kept';};});};
   const drawOld=()=>{const all=(h.getAsks?h.getAsks():[]).filter(a=>a.key===key),d=$('.ai-ask-old',box);if(!all.length){d.hidden=true;return;}d.hidden=false;$('summary',d).textContent=`Earlier answers for this task · ${all.length}`;$('div',d).innerHTML=all.slice().reverse().map(one).join('');wireKeep(d);};
   drawOld();
   const send=async q=>{
    q=String(q||'').trim();if(!q){form.elements.q.focus();return;}
    const options=getOptions(),task=String(context()||'').slice(0,3000);
    let price;try{price=A.estimate(A.payload({...options,type:'ask',text:q,task}));}catch(e){out.textContent=e.message;return;}
    if(!keyVault.get()){out.innerHTML='Add a ProxyAPI key in <a href="#/settings">Settings</a> to ask the AI.';return;}
    btn.disabled=true;out.textContent=`Thinking — the step timer is paused. Up to ${money(price)}.`;if(onBusy)onBusy(true);
    try{const r=await client.check({...options,type:'ask',text:q,task,key:keyVault.get()});const a={key,q,answer:r.review.answer,phrases:r.review.phrases,day:r.day,cost:r.cost};if(h.saveAsk)h.saveAsk(a);if(!out.isConnected)return;out.innerHTML=one(a)+`<p class="muted small">${money(r.cost)} · saved on this task page, so you can re-read it tonight.</p>`;wireKeep(out);form.elements.q.value='';drawOld();}
    catch(e){if(out.isConnected)out.textContent=e.message;}
    finally{btn.disabled=false;if(onBusy)onBusy(false);}
   };
   form.onsubmit=e=>{e.preventDefault();send(form.elements.q.value);};
   const mic=$('.ai-ask-mic',box);
   // Dictation in Russian or English: the recognised text lands in the field, you check it and press Ask.
   if(mic)mic.onclick=()=>listen(alts=>{const q=form.elements.q;q.value=(q.value.trim()?q.value.trim()+' ':'')+alts[0];q.focus();},on=>{mic.classList.toggle('on',on);mic.textContent=on?'Listening…':'🎤 Say it';},'ru-RU');
   box.querySelectorAll('[data-preset]').forEach(b=>{b.onclick=()=>{const p=presets[+b.dataset.preset];if(p[2])send(p[1]);else{form.elements.q.value=p[1];form.elements.q.focus();}};});
  }
  function attachDispute({container,exercise,text,onAccept}){
   const D=h.Disputes;
   container.insertAdjacentHTML('beforeend','<div class="optional-tutor dispute-tutor"><div class="actions"><button class="btn small dispute-check" type="button">Check with AI · paid</button><a class="small" href="#/settings">Settings and limit</a></div><p class="muted small">The AI will compare the task, your answer and the trainer’s answer. The review is saved; you can accept your answer with a separate button.</p><div class="dispute-output" aria-live="polite"></div></div>');
   const box=$('.dispute-tutor',container),output=$('.dispute-output',box),button=$('.dispute-check',box);
   function show(r){
    if(!output.isConnected)return;
    const v=r.review,labels={acceptable:'Your answer is acceptable',incorrect:'The answer needs fixing',uncertain:'Not enough context'};
    output.innerHTML=`<div class="ai-adjudication" data-verdict="${v.verdict}"><h3>${labels[v.verdict]}</h3><p class="muted small">${esc(A.models[r.model].name)} · ${r.day} · ${money(r.cost)} at the saved price · saved review</p><p>${esc(v.explanation)}</p>${v.translation?`<p><b>Translation:</b> ${esc(v.translation)}</p>`:''}${v.suggestedAnswer?`<p><b>Suggested answer:</b> <span lang="en">${esc(v.suggestedAnswer)}</span></p>`:''}<p class="muted small">Check the explanation against the rule. The score changes only after you confirm.</p>${v.verdict==='acceptable'&&onAccept?'<button class="btn small primary accept-dispute" type="button">Accept my answer</button>':''}</div>`;
    const accept=$('.accept-dispute',output);if(accept)accept.onclick=()=>{if(!accept.isConnected)return;accept.disabled=true;if(onAccept()===false){accept.disabled=false;output.insertAdjacentHTML('beforeend','<p>This answer has changed. Open the current review.</p>');}};
   }
   const old=D.cached(h.getDisputes(),exercise,text,getOptions().model);if(old)show(old);
   button.onclick=async()=>{
    const options=getOptions(),previous=D.cached(h.getDisputes(),exercise,text,options.model);if(previous){show(previous);return;}
    let price;try{price=A.estimate(A.payload({...options,type:'dispute',exercise,text}));}catch(e){output.textContent=e.message;return;}
    if(!keyVault.get()){output.textContent='Add an API key in Settings. Manual checking stays available.';return;}
    button.disabled=true;output.textContent=`Checking. Upper estimate at the saved price: ${money(price)}.`;
    try{const result=await client.check({...options,type:'dispute',exercise,text,key:keyVault.get()});const saved={...result,exercise};h.setDisputes(D.remember(h.getDisputes(),saved));show(saved);}catch(e){if(output.isConnected)output.textContent=e.message;}finally{button.disabled=false;}
   };
  }
  return {settings,attach,attachAsk,attachDispute,forget:keyVault.forget,meter,refreshBalance};
 };
})(window);
