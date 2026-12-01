/* Optional API calls are initiated only by a labelled user button. Credentials never enter exports. */
(function(root){
 'use strict';
 root.EGIUAITutorUI=function(h){
  const {A,esc,$,getOptions,setOptions,getRows,setRows,today,getReview,saveReview}=h;
  let sessionStore=null,localStore=null;try{sessionStore=root.sessionStorage;}catch(e){}try{localStore=root.localStorage;}catch(e){}
  const keyVault=A.vault(sessionStore,localStore);
  const client=A.client({day:today,getRows,setRows,fetch:(...args)=>root.fetch(...args)});
  const money=n=>n===null?'no exact data':new Intl.NumberFormat('en-GB',{maximumFractionDigits:2,minimumFractionDigits:2}).format(n)+' ₽';
  function settings(container){
   const o=getOptions();container.insertAdjacentHTML('beforeend',`<section class="card api-settings"><h2>Review with an AI tutor · optional</h2><p>Only the selected text, the task and the unit’s rule are sent to ProxyAPI and the chosen model. Requests run only when you press the button; closing the day and the exam don’t depend on them.</p><form class="api-form"><label>Model<select name="model">${Object.entries(A.models).map(([id,m])=>`<option value="${id}"${o.model===id?' selected':''}>${esc(m.name)} · ${m.input}/${m.output} ₽ per 1M tokens</option>`).join('')}</select></label><label>ProxyAPI API key<input name="key" type="password" autocomplete="off" placeholder="Paste the key here, never in a chat"></label><label class="api-remember"><input name="remember" type="checkbox"${keyVault.remembered()?' checked':''}> Remember the key on this device</label><p class="muted small">Without this, the key is kept until you close the tab. If remembered, it’s stored in the browser, separate from the progress file.</p><label>App daily limit, ₽<input name="limit" type="number" min="0.1" max="50" step="0.1" value="${o.limit}"></label><div class="actions"><button class="btn primary small" type="submit">Save connection</button><button class="btn ghost small forget-key" type="button">Remove the key from the browser</button></div></form><p class="api-status" role="status">${keyVault.get()?'Key added. No paid request has been made yet.':'No key added. The local check works.'}</p><p>Counted today: ${money(A.spent(getRows(),today()))}. After a network failure, the upper estimate of a possible charge is counted.</p><p class="muted small">Prices saved as of ${A.PRICE_DATE}; the final charge is in ProxyAPI. To cap spending on the service side, create a separate key with a budget, e.g. 100 ₽ a month, and allow only the chosen model. <a href="https://proxyapi.ru/docs/api-keys" target="_blank" rel="noopener noreferrer">Key budget settings</a> · <a href="https://proxyapi.ru/models/browse" target="_blank" rel="noopener noreferrer">Current prices</a>.</p><p class="muted small">Per request: up to 4000 characters of text and 2000 output tokens, including reasoning. No automatic retries and no switching to a pricier model.</p></section>`);
   const form=$('.api-form',container);form.elements.key.value=keyVault.get();form.onsubmit=e=>{e.preventDefault();const limit=Number(form.elements.limit.value);if(!Number.isFinite(limit)||limit<.1||limit>50){$('.api-status',container).textContent='The limit must be between 0.1 and 50 ₽.';return;}try{if(form.elements.key.value.trim())keyVault.set(form.elements.key.value,form.elements.remember.checked);setOptions({model:form.elements.model.value,limit});$('.api-status',container).textContent='Settings saved. Requests run only from the button next to the text.';}catch(e){$('.api-status',container).textContent=e.message;}};$('.forget-key',container).onclick=()=>{keyVault.forget();form.elements.key.value='';$('.api-status',container).textContent='Key removed. The local check is available.';};
  }
  const kindLabels={error:'Form or meaning error',style:'Style · optional',alternative:'Acceptable variant',uncertain:'Needs context'};
  function render(r,source){return `<div class="ai-review"><h3>Review ${esc(A.models[r.model].name)}</h3><p class="muted small">${r.day} · ${money(r.cost)} at the saved price. ${r.source!==source?'This is a review of an earlier version of the text.':'Saved review of this text.'}</p><p>${esc(r.review.summary)}</p>${r.review.corrections.map(c=>`<article class="ai-correction"><b>${kindLabels[c.kind]}</b><p lang="en">${esc(c.original)} ${c.suggestion?'→ '+esc(c.suggestion):''}</p><p>${esc(c.reason)}</p></article>`).join('')}<details><summary>Version with minimal corrections</summary><p class="story" lang="en">${esc(r.review.revised)}</p></details><p><b>Reinforcement:</b> ${esc(r.review.followUp)}</p><p class="muted small">The model’s hints can be wrong. Check the meaning and the rule; they don’t change your exam score or rank.</p></div>`;}
  function attach({container,n,kind,readText,task,rule,applyRevision}){
   container.insertAdjacentHTML('beforeend',`<div class="optional-tutor"><div class="actions"><button class="btn small api-check" type="button">Review via ProxyAPI · paid</button><a class="small" href="#/settings">Settings and limit</a></div><p class="muted small">This text and the unit’s rule will be sent. Up to 4000 characters; no study history or voice recording.</p><div class="api-output" aria-live="polite"></div></div>`);
   const box=$('.optional-tutor',container),output=$('.api-output',box),button=$('.api-check',box);
   function show(r){output.innerHTML=render(r,readText());if(applyRevision){output.insertAdjacentHTML('beforeend','<button class="btn small apply-revision" type="button">Insert into the corrected version</button>');$('.apply-revision',output).onclick=()=>applyRevision(r.review.revised);}}
   const previous=getReview(n,kind);if(previous&&readText().trim())show(previous);
   button.onclick=async()=>{
    const options=getOptions(),text=readText();const old=getReview(n,kind);if(old&&old.source===text&&old.task===task&&old.model===options.model){show(old);return;}
    let price;try{price=A.estimate(A.payload({...options,text,task,rule}));}catch(e){output.textContent=e.message;return;}
    if(!keyVault.get()){output.textContent='Add an API key in Settings. The local check stays available.';return;}
    button.disabled=true;output.textContent=`Reviewing. Upper estimate at the saved price: ${money(price)}.`;
    try{const result=await client.check({...options,key:keyVault.get(),text,task,rule});const saved={...result,task};saveReview(n,kind,saved);show(saved);}
    catch(e){output.textContent=e.message;}
    finally{button.disabled=false;}
   };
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
  return {settings,attach,attachDispute,forget:keyVault.forget};
 };
})(window);
