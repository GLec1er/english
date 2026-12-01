/* Notes follow the source example across modes, shuffling and review. */
(function(root){
  'use strict';
  const Data=typeof module!=='undefined'&&module.exports?require('./notes-data.js'):root.EGIUNotesData;
  const kinds={gap:'g',err:'e',tr:'t',write:'w'};
  const canonical=s=>String(s||'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
  // Both spellings are standard: https://dictionary.cambridge.org/dictionary/english/organize
  const spellingKey=s=>String(s||'').replace(/\borganis(e|es|ed|ing)\b/gi,(_,suffix)=>'organiz'+suffix.toLowerCase());
  function spellingOnlyMatch(user,answers){const literal=s=>canonical(s).replace(/[.,!?;:]/g,'').replace(/\s+/g,' ').trim();return !answers.some(a=>literal(user)===literal(a))&&answers.some(a=>literal(spellingKey(user))===literal(spellingKey(a)));}
  function unpack(row,source){
    return row&&canonical(row[0])===canonical(source)?{translation:row[1],explanation:row[2]}:null;
  }
  function unitRow(item){
    const ref=item&&item.ref,d=item&&item.data;
    if(!ref||!d)return null;
    const unit=Data.units[ref.u],rows=unit&&unit[kinds[ref.k]],row=rows&&rows[ref.i];
    return row&&canonical(row[0])===canonical(d.full||(d.a&&d.a[0]))?row:null;
  }
  function accepted(item){
    if(!item||!(['mc','fill'].includes(item.t)||(item.t==='tr'&&item.ref&&item.ref.k==='tr')))return [];
    const row=unitRow(item);
    return row&&Array.isArray(row[3])?row[3].slice():[];
  }
  function answers(item){
    if(item.t==='lgap')return [item.data.correct];
    return (item.data.answers||item.data.a||[]).concat(accepted(item));
  }
  function orderAnswers(item){
    const d=item.data;
    const bag=s=>canonical(s).replace(/[.,!?;:]/g,'').split(' ').sort().join('|');
    const alternatives=accepted({...item,t:'fill'}).map(a=>((d.before||'')+a+(d.after||'')).replace(/\s+/g,' ').replace(/\s+([.,!?;:])/g,'$1').trim().replace(/^([^A-Za-z]*)([a-z])/,(_,p,c)=>p+c.toUpperCase()));
    return [d.full,...alternatives.filter(s=>bag(s)===bag(d.full))];
  }
  function forResult(item,result){
    if(!result||!item||!item.data)return null;
    const ref=item.ref,d=item.data;
    if(ref){
      const row=unitRow(item);
      return row?{translation:row[1],explanation:row[2]}:null;
    }
    if(!item.noteRef)return null;
    const lab=Data.lab[item.noteRef.lab];
    if(!lab)return null;
    const source=result.say||d.full||d.word;
    const note=unpack(lab[source],source);
    if(note&&item.t==='pair')note.alternatives=[d.a,d.b].map(en=>({en,translation:lab[en]&&lab[en][1]}));
    return note;
  }
  const escape=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(note){
    if(!note)return '';
    return `<section class="answer-notes" aria-label="Translation and explanation"><div class="note-translation"><h3>Translation</h3><p>${escape(note.translation)}</p></div><div class="note-reason"><h3>Why</h3><p>${escape(note.explanation)}</p></div>${note.alternatives?`<ul class="note-alternatives">${note.alternatives.map(a=>`<li><span lang="en">${escape(a.en)}</span><span>${escape(a.translation)}</span></li>`).join('')}</ul>`:''}</section>`;
  }
  const api={forResult,render,accepted,answers,orderAnswers,spellingKey,spellingOnlyMatch};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EGIUNotes=api;
})(typeof window==='undefined'?globalThis:window);
