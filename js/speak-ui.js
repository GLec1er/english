/* Speaking plan pages: today (single entry point), plan tabs, guided workouts and drills. */
(function (root) {
  'use strict';
  root.EGIUSpeakUI = function (h) {
    const { app, $, $$, esc, icon, plural, S, P, Study, today, dateLabel, toast, go } = h;
    let state = S.normalize(h.load());
    const save = () => h.save(state);
    const set = (fn) => { state = fn(state); save(); };
    const ctx = { grammarClosed: (d) => !!h.grammar.closed(d), grammarPostponed: (d) => !!h.grammar.postponed(d) };
    let cleanups = [];
    const cleanup = () => { cleanups.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } }); };
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- small helpers ----------
    const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const long = (d) => dateLabel(d, { weekday: 'long', day: 'numeric', month: 'long' });
    const short = (d) => dateLabel(d, { day: 'numeric', month: 'short' });
    const k = (t) => 'k-' + t.kind;
    const ext = (url, text) => `<a class="sp-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}<span aria-hidden="true"> ↗</span></a>`;
    const sayBtns = (text, label = 'Listen') => `<span class="sp-say"><button class="btn small" type="button" data-say="${esc(text)}">${icon('play')} ${label}</button><button class="btn small ghost" type="button" data-say-slow="${esc(text)}" aria-label="Slowly">${icon('slow')}</button></span>`;
    const note = (key) => state.notes[key] || '';
    const checked = (key, i) => (state.checks[key] || []).includes(i);
    const phrases = () => h.phrases.list().slice().sort((a, b) => (b.created || 0) - (a.created || 0));
    const PACKS = (root.EGIUSpeakPacks && root.EGIUSpeakPacks.PACKS) || {};
    const packOf = (w) => (w && PACKS[w.n]) || null;
    const inBank = (en) => phrases().some((x) => x.phrase.toLowerCase() === en.toLowerCase());
    // Model text of the week's video topic: every line with audio and a hidden translation.
    function modelCard(pk, steps, title = 'Model text · same topic, with audio') {
      const all = pk.speakers.map((sp) => sp.lines.map((l) => l[0]).join(' ')).join(' ');
      return `<section class="sp-card sp-model" data-step="${steps}"><span class="eyebrow">${esc(title)}</span><h2 lang="en">${esc(pk.topic)}</h2>
        <p class="muted small">Written for this app on the video’s topic — reliable text and audio to practise with. Tap a line to hear it; ▸ slow for long lines.</p>
        <div class="actions">${sayBtns(all, 'Play all')}<button class="btn small ghost sp-model-ru" type="button" aria-pressed="false">Show translation</button></div>
        ${pk.speakers.map((sp) => `<div class="sp-speaker"><h4><span lang="en">${esc(sp.name)}</span> <small>${esc(sp.who)}</small></h4><ol>${sp.lines.map(([en, ru]) => `<li><span class="sp-say-line"><button type="button" class="sp-line" data-say="${esc(en)}" lang="en">${esc(en)}</button><button type="button" class="btn small ghost" data-say-slow="${esc(en)}" aria-label="Slowly">${icon('slow')}</button></span><small class="sp-line-ru" hidden>${esc(ru)}</small></li>`).join('')}</ol></div>`).join('')}</section>`;
    }
    function phraseCard(pk, steps, title = 'Key phrases · say each aloud, keep the best') {
      return `<section class="sp-card sp-pack-phrases" data-step="${steps}"><span class="eyebrow">${esc(title)}</span>
        <ul class="sp-pack-list">${pk.phrases.map(([en, ru, ex], i) => `<li><div><b lang="en">${esc(en)}</b><span>${esc(ru)}</span>${ex ? `<small lang="en">${esc(ex)}</small>` : ''}</div><span class="sp-pack-act">${sayBtns(ex || en, '')}<button type="button" class="btn small ${inBank(en) ? 'ghost' : ''}" data-pack-add="${i}"${inBank(en) ? ' disabled' : ''}>${inBank(en) ? '✓ in bank' : '+ bank'}</button></span></li>`).join('')}</ul>
        ${pk.you ? `<h4>Now about you</h4><ul class="sp-you-q" lang="en">${pk.you.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}</section>`;
    }
    const MODELS = root.EGIUSpeakModels || { MONO_MODELS: [], TALK_KIT: [] };
    // Ready lines to say: tap a line to hear it, ▸ for slow; the translation sits under each line.
    const sayRows = (lines) => `<ol class="sp-say-rows">${lines.map(([en, ru]) => `<li><span class="sp-say-line"><button type="button" class="sp-line" data-say="${esc(en.replace(/…/g, ''))}" lang="en">${esc(en)}</button><button type="button" class="btn small ghost" data-say-slow="${esc(en.replace(/…/g, ''))}" aria-label="Slowly">${icon('slow')}</button></span><small>${esc(ru)}</small></li>`).join('')}</ol>`;
    function monoModelCard(ti, steps) {
      const lines = MODELS.MONO_MODELS[ti];
      if (!lines) return '';
      return `<section class="sp-card sp-model sp-model-answer" data-step="${steps}"><span class="eyebrow">How you could say it · model answer</span><h2>Listen, say it, then make it yours</h2>
        <ol class="sp-how"><li>Play it once and read along.</li><li>Say each line aloud after the voice.</li><li>Round 1 — you may glance at it. Change the details to your own life.</li><li>Rounds 2 and 3 — without looking.</li></ol>
        <div class="actions">${sayBtns(lines.map((l) => l[0]).join(' '), 'Play all')}</div>${sayRows(lines)}</section>`;
    }
    function talkKitCard(steps, title = 'What to say · ready phrases with audio') {
      return `<section class="sp-card sp-model sp-talk-kit" data-step="${steps}"><span class="eyebrow">${esc(title)}</span><h2>Say these aloud before the call</h2>
        <p class="muted small">Tap a phrase to hear it, repeat it twice. “…” means: put your own words here.</p>
        <div class="sp-kit">${MODELS.TALK_KIT.map((g) => `<div class="sp-kit-group"><h4>${esc(g.title)}</h4>${sayRows(g.lines)}</div>`).join('')}</div></section>`;
    }
    function wirePack(pk, body) {
      if (!pk) return;
      $$('[data-pack-add]', body).forEach((b) => { b.onclick = () => { const [en, ru] = pk.phrases[+b.dataset.packAdd]; if (!inBank(en)) h.phrases.add({ en, ru, src: 'week ' + pk.topic }); b.disabled = true; b.classList.add('ghost'); b.textContent = '✓ in bank'; toast('In the bank — it will come back for review'); }; });
      $$('.sp-model-ru', body).forEach((b) => { b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Hide translation' : 'Show translation'; $$('.sp-line-ru', b.closest('.sp-model')).forEach((x) => { x.hidden = !on; }); }; });
    }
    function ring(pct, label, sub, size = 132) {
      const r = 52, c = 2 * Math.PI * r;
      return `<div class="sp-ring" style="--size:${size}px" role="img" aria-label="${esc(label + ' ' + sub)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="${r}"/><circle class="fg" cx="60" cy="60" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}"/></svg><div><b>${esc(label)}</b><span>${esc(sub)}</span></div></div>`;
    }
    function weekLabelOf(d) { const w = S.weekOf(d); return w ? (!w.url ? 'results week' : `week ${w.n} of ${P.WEEKS.length}`) : ''; }

    // Delegated controls that work on every speaking page.
    app.addEventListener('click', (e) => {
      const say = e.target.closest('[data-say],[data-say-slow]');
      if (say && app.contains(say)) { h.speak(say.dataset.say || say.dataset.saySlow, say.dataset.saySlow ? 0.65 : undefined); return; }
      const tg = e.target.closest('[data-task-toggle]');
      if (tg && app.contains(tg)) {
        const id = tg.dataset.taskToggle, t = S.task(id);
        const wasComplete = S.dayProgress(state, t.date, ctx).complete;
        const on = !S.isDone(state, t, ctx);
        if (!on && (t.type === 'murphy' || t.type === 'sGrammar') && ctx.grammarClosed(t.date)) { toast('Murphy is counted from the closed unit in Grammar in Use'); return; }
        set((s) => S.setDone(s, id, on));
        if (!wasComplete && S.dayProgress(state, t.date, ctx).complete) { confetti(); toast('Plan day closed. Great work!'); }
        else if (on) toast('«' + t.name + '» — done');
        h.rerender();
      }
    });

    function confetti() {
      if (reduce) return;
      const cv = document.createElement('canvas'); cv.className = 'sp-confetti'; document.body.appendChild(cv);
      const ctx2 = cv.getContext && cv.getContext('2d'); if (!ctx2) { cv.remove(); return; }
      const W = cv.width = innerWidth, H = cv.height = innerHeight;
      const css = getComputedStyle(document.documentElement);
      const cols = ['--accent', '--k-shadow', '--k-translate', '--k-grammar', '--k-talk', '--brass'].map((v) => css.getPropertyValue(v).trim() || '#843a40');
      const parts = Array.from({ length: 120 }, () => ({ x: W / 2 + (Math.random() - .5) * 240, y: H * .3, vx: (Math.random() - .5) * 13, vy: -Math.random() * 11 - 4, r: Math.random() * 6 + 4, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6 }));
      let n = 0;
      (function step() {
        ctx2.clearRect(0, 0, W, H); n++;
        parts.forEach((p) => { p.vy += .33; p.x += p.vx; p.y += p.vy; p.a += .2; ctx2.save(); ctx2.translate(p.x, p.y); ctx2.rotate(p.a); ctx2.fillStyle = p.c; ctx2.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx2.restore(); });
        if (n < 110) requestAnimationFrame(step); else cv.remove();
      })();
    }

    // Timer for a task: counts down its planned minutes; one per page.
    function timer(el, minutes, phases, doneHint, onEnd, { from = 0, autoStart = false, onMinute = null } = {}) {
      if (!el) return () => {};
      const total = minutes * 60;
      let left = Math.max(0, total - from), run = null;
      el.innerHTML = `<div class="sp-timer"><div class="sp-timer-face"><b class="sp-time">${fmt(left)}</b><span>${minutes} min planned</span></div><div class="sp-timer-bar"><i></i></div>${phases ? `<ol class="sp-phases">${phases.map((p) => `<li style="flex:${p.min}"><b>${esc(p.title)}</b><span>${esc(p.t)} min</span></li>`).join('')}</ol>` : ''}<div class="sp-timer-ctrl"><button class="btn small primary sp-go" type="button">${icon('play')} Start</button><button class="btn small ghost sp-reset" type="button">Reset</button></div></div>`;
      const time = $('.sp-time', el), bar = $('.sp-timer-bar i', el), btn = $('.sp-go', el);
      function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
      function draw() {
        time.textContent = fmt(left); bar.style.width = ((total - left) / total * 100) + '%';
        if (phases) { let acc = 0; const pass = (total - left) / 60; $$('.sp-phases li', el).forEach((li, i) => { const from = acc; acc += phases[i].min; li.classList.toggle('is-now', run && pass >= from && pass < acc); li.classList.toggle('is-past', pass >= acc); }); }
      }
      function stop() { clearInterval(run); run = null; btn.innerHTML = `${icon('play')} ${left < total ? 'Next' : 'Start'}`; draw(); }
      btn.onclick = () => {
        if (run) return stop();
        run = setInterval(() => { left = Math.max(0, left - 1); draw(); if (onMinute && (total - left) % 60 === 0) onMinute((total - left) / 60); if (!left) { stop(); toast(doneHint || 'Time’s up — tap Done when you’re ready'); if (onEnd) onEnd(); } }, 1000);
        btn.innerHTML = 'Pause'; draw();
      };
      $('.sp-reset', el).onclick = () => { clearInterval(run); run = null; left = total; stop(); };
      cleanups.push(() => clearInterval(run));
      draw();
      // Paused while an AI request runs, so waiting for the answer doesn't eat the step's minutes.
      let held = false;
      const ctl = () => clearInterval(run);
      if (autoStart && left) btn.onclick();
      ctl.hold = (on) => {
        if (on && run) { held = true; stop(); el.classList.add('is-held'); }
        else if (!on && held) { held = false; el.classList.remove('is-held'); if (!run && left && el.isConnected) btn.onclick(); }
      };
      return ctl;
    }
    // One rule for AI corrections everywhere: a mistake becomes a card in Monday’s deck,
    // a better or more natural wording becomes a phrase in the bank for spaced recall.
    function aiImport(host, corrections, addErr, src) {
      if (!host) return;
      const old = $('.sp-ai-import', host); if (old) old.remove();
      const errs = corrections.filter((c) => c.kind === 'error' && c.suggestion).slice(0, 6);
      const better = corrections.filter((c) => (c.kind === 'style' || c.kind === 'alternative') && c.suggestion).slice(0, 6);
      if (!errs.length && !better.length) return;
      const box = document.createElement('div'); box.className = 'sp-ai-import';
      box.innerHTML = `${errs.length ? `<h4>Mistakes → Monday’s deck</h4><div class="actions">${errs.map((c, i) => `<button class="btn small" type="button" data-ai-err="${i}" lang="en">+ ${esc(c.suggestion)}</button>`).join('')}</div>` : ''}${better.length ? `<h4>Better wording → phrase bank</h4><div class="actions">${better.map((c, i) => `<button class="btn small ghost" type="button" data-ai-ph="${i}" lang="en">+ ${esc(c.suggestion)}</button>`).join('')}</div>` : ''}<p class="muted small">Mistakes come back as cards on Monday; better wordings come back in spaced recall.</p>`;
      host.appendChild(box);
      $$('[data-ai-err]', box).forEach((b) => { b.onclick = () => { const c = errs[+b.dataset.aiErr]; b.disabled = true; addErr({ said: c.original, fix: c.suggestion, note: c.reason, cat: 'other' }); }; });
      $$('[data-ai-ph]', box).forEach((b) => { b.onclick = () => { const c = better[+b.dataset.aiPh]; h.phrases.add({ en: c.suggestion, ru: c.reason.slice(0, 160), src }); b.disabled = true; toast('Added to the phrase bank'); }; });
    }
    // The step timer of the open task page; AI requests pause it.
    let curHold = () => {};
    const aiAttachHeld = (c, k, r, o, task) => h.aiAttach(c, k, r, o, task, (on) => curHold(on));

    function checklist(key, items, cls = '') {
      return `<ol class="sp-checklist ${cls}" data-check-key="${esc(key)}">${items.map((it, i) => {
        const [title, body] = Array.isArray(it) ? it : [it, ''];
        return `<li class="${checked(key, i) ? 'is-checked' : ''}"><label><input type="checkbox" data-check-i="${i}"${checked(key, i) ? ' checked' : ''}><span class="sp-num">${i + 1}</span><span><b>${esc(title)}</b>${body ? `<small>${esc(body)}</small>` : ''}</span></label></li>`;
      }).join('')}</ol>`;
    }
    function wireChecklists(root2 = app) {
      $$('[data-check-key]', root2).forEach((list) => {
        list.onchange = (e) => {
          const i = +e.target.dataset.checkI; if (!Number.isInteger(i)) return;
          set((s) => S.toggleCheck(s, list.dataset.checkKey, i));
          e.target.closest('li').classList.toggle('is-checked', e.target.checked);
        };
      });
    }
    function noteBox(key, label, { rows = 4, lang = '', placeholder = '' } = {}) {
      return `<label class="sp-note"><span>${esc(label)}</span><textarea rows="${rows}" data-note="${esc(key)}"${lang ? ` lang="${lang}"` : ''} placeholder="${esc(placeholder)}">${esc(note(key))}</textarea><small class="sp-saved" aria-live="polite"></small></label>`;
    }
    function wireNotes(root2 = app) {
      $$('[data-note]', root2).forEach((ta) => {
        let t = null;
        ta.oninput = () => { clearTimeout(t); t = setTimeout(() => { set((s) => S.setNote(s, ta.dataset.note, ta.value)); const m = ta.parentElement.querySelector('.sp-saved'); if (m) m.textContent = 'Saved'; }, 400); };
        cleanups.push(() => { if (t) { clearTimeout(t); set((s) => S.setNote(s, ta.dataset.note, ta.value)); } });
      });
    }
    function recorderBlock(label = 'Record yourself') {
      return `<div class="sp-rec"><button class="btn sp-rec-btn" type="button">${icon('speak')} ${esc(label)}</button><div class="sp-rec-out"></div><small class="muted">The recording lives only on this page. Need it for longer? Download the file.</small></div>`;
    }
    function wireRecorders(root2 = app) { $$('.sp-rec', root2).forEach((b) => h.wireRecorder($('.sp-rec-btn', b), $('.sp-rec-out', b))); }
    // Speech check: recognise what was said and show which words of the target were missed.
    function micBtn(target) { return h.SR ? `<button class="btn small sp-mic" type="button" data-target="${esc(target)}">${icon('speak')} Say it</button>` : ''; }
    function wireMics(root2 = app, onResult) {
      $$('.sp-mic', root2).forEach((btn) => {
        btn.onclick = () => {
          const target = btn.dataset.target;
          let out = btn.parentElement.querySelector('.sp-heard');
          if (!out) { out = document.createElement('div'); out.className = 'sp-heard'; btn.parentElement.appendChild(out); }
          h.listen((alts) => {
            const best = alts.map((a) => ({ a, d: h.wordDiff(target, a) })).sort((x, y) => y.d.ratio - x.d.ratio)[0];
            const pct = Math.round(best.d.ratio * 100);
            out.innerHTML = `<p class="sp-diff">${best.d.html}</p><p class="small ${pct >= 85 ? 'sp-good' : 'muted'}">Recognised: «${esc(best.a)}» · match ${pct}%${pct >= 85 ? ' — excellent' : ' — repeat more slowly, the highlighted words were missing'}</p>`;
            if (onResult) onResult(target, pct);
          }, (on) => { btn.classList.toggle('on', on); btn.innerHTML = on ? 'Listening…' : `${icon('speak')} Say it`; });
        };
      });
    }
    function wireAll() { wireChecklists(); wireNotes(); wireRecorders(); wireMics(); }

    // ---------- visuals ----------
    function tube(todayKey) {
      const pd = S.planDay(todayKey), f = Math.min(1, Math.max(0, (pd.n - 1) / (pd.total - 1)));
      const st = P.WEEKS.map((w) => ({ d: w.from < P.START ? P.START : w.from, t: !w.url ? 'Results' : w.n === 1 || w.from === (P.PHASES[1] || {}).from ? (w.from === P.START || w.n === 1 ? 'Start · B1' : 'Phase 2 · B1+') : 'W' + w.n })).concat([{ d: P.END, t: 'Finish' }]);
      const pos = (d) => (Study.date(d) - Study.date(P.START)) / ((Study.date(P.END) - Study.date(P.START)) || 1);
      return `<div class="sp-tube" role="img" aria-label="${pd.before ? 'The plan hasn’t started yet' : pd.after ? 'The plan is complete' : `Day ${pd.n} of ${pd.total}`}"><div class="sp-tube-line"><i style="width:${f * 100}%"></i></div>${st.map((x) => `<span class="sp-station${x.d <= todayKey ? ' is-past' : ''}" style="left:${pos(x.d) * 100}%"><b>${esc(x.t)}</b><small>${short(x.d)}</small></span>`).join('')}${!pd.before && !pd.after ? `<span class="sp-you" style="left:${f * 100}%"><b>you’re here</b><small>day ${pd.n} of ${pd.total}</small></span>` : ''}</div>`;
    }
    const DIAGRAMS = {
      fluency: () => `<figure class="sp-fig sp-432"><div><i style="--w:100%"></i><b>4 min</b><span>searching for words</span></div><div><i style="--w:75%"></i><b>3 min</b><span>the same, tighter</span></div><div><i style="--w:50%"></i><b>2 min</b><span>fast and fluent</span></div><figcaption>The same content three times, with less time each round: your brain stops searching for words and starts producing them.</figcaption></figure>`,
      cycle: () => `<figure class="sp-fig sp-cycle"><ol><li><b>EN</b><span>text</span></li><li><b>RU</b><span>your retelling</span></li><li><b>EN</b><span>aloud, no text</span></li><li><b>≠</b><span>compare: 3 differences</span></li></ol><figcaption>The back-translation loop: every difference from the original is a ready-made phrase you didn’t have.</figcaption></figure>`,
      lanes: () => `<figure class="sp-fig sp-lanes"><div class="lane"><b>Speaker</b><span class="bar s1">I've been learning</span><span class="gap"></span><span class="bar s2">English for a while</span></div><div class="lane"><b>1 · Echo</b><span class="gap"></span><span class="bar you s1">I've been learning</span><span class="gap"></span></div><div class="lane"><b>2 · With text</b><span class="bar you s1 sync">I've been learning</span><span class="gap"></span><span class="bar you s2 sync">English for a while</span></div><div class="lane"><b>3 · Shadow</b><span class="lag"></span><span class="bar you s1">I've been learning</span><span class="bar you s2">English for a while</span></div><figcaption>From repeating after a pause to shadowing half a word behind. The goal is rhythm, not perfect words.</figcaption></figure>`,
      murphy: () => `<figure class="sp-fig sp-flow"><ol><li>Book</li><li>Exercises</li><li>Exam 80%</li><li>Your own words</li></ol><figcaption>A unit every Mon, Wed, Fri. The last step turns the rule into your own sentence.</figcaption></figure>`,
      curve: () => {
        const pts = [[0, 100], [60, 40], [60, 100], [150, 62], [150, 100], [300, 78], [300, 100], [560, 88]];
        const path = 'M ' + pts.map(([x, y]) => `${x + 20} ${120 - y}`).join(' L ');
        return `<figure class="sp-fig sp-curve"><svg viewBox="0 0 600 140" role="img" aria-label="Forgetting curve with reviews"><path class="sp-curve-line" d="${path}"/>${[[20, 'Tue'], [80, 'Sat'], [170, 'Fri+1'], [320, 'Final']].map(([x, t]) => `<g><line x1="${x}" x2="${x}" y1="10" y2="125" class="sp-curve-tick"/><text x="${x + 4}" y="136">${t}</text></g>`).join('')}</svg><figcaption>Each review brings the text back into memory, and after each one it fades more slowly.</figcaption></figure>`;
      },
      chunks: () => `<figure class="sp-fig sp-chunks"><div><span class="bad">stubborn</span><span class="good">I'm a bit of a night owl.</span></div><figcaption>Take the whole phrase — you can say it tomorrow without building it word by word.</figcaption></figure>`,
      talk: () => `<figure class="sp-fig sp-phasebar">${P.TALK_PHASES.map((p) => `<span style="flex:${p.min}"><b>${esc(p.title)}</b><small>${p.t}′</small></span>`).join('')}<figcaption>An hour of conversation in phases: from small talk to opinions.</figcaption></figure>`
    };
    function rhythm(mark) {
      return mark.split(/(\s+|‿)/).filter((x) => x && !/^\s+$/.test(x)).map((w) => {
        if (w === '‿') return '<span class="sp-link-mark" aria-hidden="true">‿</span>';
        const syl = w.split('-');
        return `<span class="sp-word">${syl.map((s) => { const letters = s.replace(/[^A-Za-z]/g, ''); const stressed = !!letters && letters === letters.toUpperCase() && letters !== 'I'; return `<span class="sp-syl${stressed ? ' is-stress' : ''}"><i></i>${esc(stressed ? s.toLowerCase() : s)}</span>`; }).join('')}</span>`;
      }).join(' ');
    }

    // ---------- drills ----------
    function drillShadow(el, count = 6) {
      const lines = P.SHADOW_LINES.slice();
      const start = Math.abs(Math.round((Study.date(today()) - Study.date(P.START)) / 864e5) * 3) % lines.length;
      const set2 = Array.from({ length: Math.min(count, lines.length) }, (_, i) => lines[(start + i) % lines.length]);
      let pos = 0, mode = 'echo';
      el.innerHTML = `<div class="sp-drill sp-shadow-drill"><div class="sp-drill-head"><b>Shadowing trainer</b><div class="sp-seg" role="group" aria-label="Mode"><button type="button" data-mode="echo" aria-pressed="true">Echo</button><button type="button" data-mode="overlap" aria-pressed="false">Overlap</button></div><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        const l = set2[pos];
        $('.sp-count', el).textContent = `${pos + 1} / ${set2.length}`;
        body.innerHTML = `<p class="sp-rhythm" lang="en">${rhythm(l.mark)}</p><p class="sp-line-ru">${esc(l.ru)}</p><p class="sp-tip">${icon('volume')} ${esc(l.tip)}</p>
          <div class="actions"><button class="btn primary sp-play" type="button">${icon('play')} ${mode === 'echo' ? 'Listen and repeat' : 'Speak along'}</button>${micBtn(l.en)}<button class="btn ghost sp-next" type="button">${pos + 1 < set2.length ? 'Next →' : 'From the start'}</button></div><div class="sp-countdown" aria-live="polite"></div>`;
        $('.sp-play', body).onclick = () => {
          const cd = $('.sp-countdown', body);
          h.speak(l.en, mode === 'echo' ? undefined : 0.75);
          if (mode === 'echo') {
            const wait = Math.max(2, Math.round(l.en.split(' ').length * 0.45));
            let n = wait + 2; cd.textContent = '';
            const t = setInterval(() => { n--; cd.innerHTML = n > wait ? 'Listen…' : n > 0 ? `<b>Your turn</b> · ${n}` : 'Again or next'; if (n <= 0) clearInterval(t); }, 1000);
            cleanups.push(() => clearInterval(t));
          } else cd.innerHTML = '<b>Speak at the same time</b>, watching the big circles — they’re the stressed syllables.';
        };
        $('.sp-next', body).onclick = () => { pos = (pos + 1) % set2.length; show(); };
        wireMics(body);
      }
      $$('[data-mode]', el).forEach((b) => { b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]', el).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(); }; });
      show();
    }
    function drillStress(el) {
      const words = P.STRESS_WORDS.slice().sort(() => Math.random() - .5).slice(0, 8);
      let pos = 0, score = 0;
      el.innerHTML = `<div class="sp-drill"><div class="sp-drill-head"><b>Where’s the stress?</b><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        if (pos >= words.length) {
          body.innerHTML = `<p class="sp-score"><b>${score} / ${words.length}</b> on the first try.</p><h4>One word, two stresses</h4><p class="muted small">Noun — stress on the first syllable, verb — on the second.</p><div class="sp-pairs">${P.STRESS_PAIRS.map((p) => `<div class="sp-pair"><div><span class="sp-pos">n.</span><b lang="en">${esc(p.noun)}</b><small lang="en">${esc(p.n)}</small>${sayBtns(p.n, '')}</div><div><span class="sp-pos">v.</span><b lang="en">${esc(p.verb)}</b><small lang="en">${esc(p.v)}</small>${sayBtns(p.v, '')}</div></div>`).join('')}</div><button class="btn sp-again" type="button">Another round</button>`;
          $('.sp-again', body).onclick = () => drillStress(el);
          return;
        }
        const w = words[pos]; let first = true;
        $('.sp-count', el).textContent = `${pos + 1} / ${words.length}`;
        body.innerHTML = `<p class="muted small">Tap the stressed syllable, then listen.</p><div class="sp-syllables" lang="en">${w.s.map((s, i) => `<button type="button" class="sp-sylbtn" data-i="${i}">${esc(s)}</button>`).join('')}</div><div class="sp-res" aria-live="polite"></div>`;
        $$('.sp-sylbtn', body).forEach((b) => {
          b.onclick = () => {
            const ok = +b.dataset.i === w.i;
            if (ok && first) score++;
            first = false;
            b.classList.add(ok ? 'right' : 'wrong');
            if (!ok) return;
            h.speak(w.w, 0.8);
            $('.sp-res', body).innerHTML = `<p><b lang="en">${w.s.map((s, i) => i === w.i ? s.toUpperCase() : s).join('·')}</b></p><button class="btn small primary sp-n" type="button">Next →</button>`;
            $('.sp-n', body).onclick = () => { pos++; show(); };
          };
        });
      }
      show();
    }
    function drillTranslate(el, count = 6) {
      const items = P.TRANSLATE.slice().sort(() => Math.random() - .5).slice(0, count);
      let pos = 0, ok = 0;
      el.innerHTML = `<div class="sp-drill"><div class="sp-drill-head"><b>From a Russian thought to an English sentence</b><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        if (pos >= items.length) { body.innerHTML = `<p class="sp-score"><b>${ok} / ${items.length}</b> correct on the first try.</p><button class="btn sp-again" type="button">New phrases</button>`; $('.sp-again', body).onclick = () => drillTranslate(el, count); return; }
        const it = items[pos];
        $('.sp-count', el).textContent = `${pos + 1} / ${items.length}`;
        body.innerHTML = `<p class="sp-prompt">${esc(it.ru)}</p><p class="muted small">Say it aloud first, then type it.</p><div class="sp-answer-row"><input class="sp-answer" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Translation"><button class="btn primary sp-check-btn" type="button">Check</button></div><div class="sp-res" aria-live="polite"></div>`;
        const inp = $('.sp-answer', body); inp.focus({ preventScroll: true });
        const check = () => {
          const good = h.same(inp.value, it.a);
          if (good) ok++;
          const d = h.wordDiff(it.a[0], inp.value);
          $('.sp-res', body).innerHTML = `<div class="sp-verdict ${good ? 'is-ok' : 'is-bad'}"><b>${good ? 'Correct' : 'Compare'}</b><p lang="en" class="sp-diff">${d.html}</p>${it.a.length > 1 ? `<p class="small muted" lang="en">Also correct: ${it.a.slice(1).map(esc).join(' · ')}</p>` : ''}<p class="small"><b>Trap:</b> ${esc(it.trap)}${it.unit ? ` <a href="#/u/${it.unit}">Unit ${it.unit} →</a>` : ''}</p></div><div class="actions">${sayBtns(it.a[0])}${micBtn(it.a[0])}<button class="btn small primary sp-n" type="button">Next →</button></div>`;
          $('.sp-check-btn', body).disabled = true; inp.disabled = true;
          $('.sp-n', body).onclick = () => { pos++; show(); };
          wireMics(body);
        };
        $('.sp-check-btn', body).onclick = check;
        inp.onkeydown = (e) => { if (e.key === 'Enter' && !inp.disabled) check(); };
      }
      show();
    }
    function drillErrors(el, day) {
      const deck = S.deck(state, day);
      let pos = 0, ok = 0;
      el.innerHTML = `<div class="sp-drill"><div class="sp-drill-head"><b>${deck.some((d) => d.own) ? 'Your mistakes from conversations' : 'Typical mistakes of Russian speakers'}</b><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        if (!deck.length) { body.innerHTML = '<p>Everything is reviewed for today. The next cards come back on schedule: after 1, 3, 7 and 14 days.</p>'; return; }
        if (pos >= deck.length) { body.innerHTML = `<p class="sp-score"><b>${ok} / ${deck.length}</b> correct. Wrong ones come back tomorrow, correct ones later.</p>`; return; }
        const c = deck[pos];
        $('.sp-count', el).textContent = `${pos + 1} / ${deck.length}`;
        body.innerHTML = `<span class="sp-cat">${esc(P.ERROR_CATS[c.cat] || '')}${c.own ? ` · conversation ${short(c.day)}` : ''}</span>${c.ru ? `<p class="sp-prompt">${esc(c.ru)}</p><p class="muted small">Say it in English, then type it.${c.wrong ? ` In the conversation you said: <s lang="en">${esc(c.wrong)}</s>` : ''}</p>` : `<p class="sp-prompt" lang="en"><s>${esc(c.wrong)}</s></p><p class="muted small">Correct the sentence and say it aloud.</p>`}<div class="sp-answer-row"><input class="sp-answer" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Correct sentence"><button class="btn primary sp-check-btn" type="button">Check</button></div><div class="sp-res" aria-live="polite"></div>`;
        const inp = $('.sp-answer', body);
        const check = () => {
          const good = h.same(inp.value, [c.right]);
          if (good) ok++;
          set((s) => S.drill(s, c.key, good, today()));
          $('.sp-res', body).innerHTML = `<div class="sp-verdict ${good ? 'is-ok' : 'is-bad'}"><b>${good ? 'Correct' : 'The right way'}</b><p lang="en" class="sp-diff">${h.wordDiff(c.right, inp.value).html}</p>${c.why ? `<p class="small">${esc(c.why)}</p>` : ''}</div><div class="actions">${sayBtns(c.right)}${micBtn(c.right)}<button class="btn small primary sp-n" type="button">Next →</button></div>`;
          inp.disabled = true; $('.sp-check-btn', body).disabled = true;
          $('.sp-n', body).onclick = () => { pos++; show(); };
          wireMics(body);
        };
        $('.sp-check-btn', body).onclick = check;
        inp.onkeydown = (e) => { if (e.key === 'Enter' && !inp.disabled) check(); };
      }
      show();
    }

    // ---------- phrase of the day / bank ----------
    function phraseOfDay() {
      let i = S.phraseOfDay(today());
      const html = `<section class="sp-card sp-pod" aria-label="Phrase of the day"><span class="eyebrow">Phrase of the day</span><div class="sp-pod-body"></div><p class="muted small">Listen, repeat it aloud 3 times in the same rhythm, then say your own sentence with it.</p></section>`;
      function wire(el) {
        const body = $('.sp-pod-body', el);
        const show = () => {
          const [en, ru] = P.PHRASES[i], have = phrases().some((p) => p.phrase.toLowerCase() === en.toLowerCase());
          body.innerHTML = `<p class="sp-pod-en" lang="en">${esc(en)}</p><p class="sp-pod-ru">${esc(ru)}</p><div class="actions">${sayBtns(en)}${micBtn(en.replace(/[…,]+\s*$/, ''))}<button class="btn small ghost sp-pod-next" type="button">Next</button><button class="btn small sp-pod-save" type="button"${have ? ' disabled' : ''}>${have ? 'Already in the bank' : '+ To the phrase bank'}</button></div><small class="muted">${i + 1} of ${P.PHRASES.length}</small>`;
          $('.sp-pod-next', body).onclick = () => { i = (i + 1) % P.PHRASES.length; show(); };
          $('.sp-pod-save', body).onclick = () => { h.phrases.add({ en, ru, src: 'phrase of the day' }); toast('The phrase is in the bank and in review'); show(); };
          wireMics(body);
        };
        show();
      }
      return { html, wire };
    }
    function weekPhrases() {
      const from = new Date(Study.date(Study.weekStart(today()))).setHours(0, 0, 0, 0);
      return phrases().filter((p) => p.created && p.created >= from && p.src !== 'phrase of the day').length;
    }
    function bankForm(src = 'from a video') {
      return `<form class="sp-bank-form"><input name="en" lang="en" required maxlength="300" placeholder="The whole phrase, as people say it" aria-label="Phrase in English"><input name="ru" maxlength="500" placeholder="Translation or note" aria-label="In Russian"><select name="src" aria-label="Source">${['from a video', 'from a text', 'from a review', 'from a conversation'].map((x) => `<option${x === src ? ' selected' : ''}>${x}</option>`).join('')}</select><button class="btn primary small" type="submit">Add</button></form>`;
    }
    function wireBankForms(onAdd) {
      $$('.sp-bank-form', app).forEach((f) => {
        f.onsubmit = (e) => {
          e.preventDefault();
          const en = f.elements.en.value.trim(); if (!en) return;
          if (phrases().some((p) => p.phrase.toLowerCase() === en.toLowerCase())) { toast('This phrase is already in the bank'); return; }
          h.phrases.add({ en, ru: f.elements.ru.value.trim(), src: f.elements.src.value });
          f.reset(); f.elements.en.focus(); toast('Phrase added — it will come up for review');
          if (onAdd) onAdd();
        };
      });
    }
    // Panel injected at the top of Phrases.
    function aiFeed(slot) {
      const asks = (h.aiAsks ? h.aiAsks() : []).slice().reverse().slice(0, 40);
      if (!asks.length || !slot) return;
      const days = [...new Set(asks.map((a) => a.day))];
      slot.insertAdjacentHTML('beforeend', `<section class="sp-card sp-ai-feed"><span class="eyebrow">Asked the AI coach</span><h2>AI answers · last ${asks.length}</h2><p class="muted small">Everything you asked during tasks, newest first. Tap a phrase to hear it, + bank to keep it for spaced recall.</p>
        ${days.map((d) => `<h3>${esc(long(d))}</h3>${asks.filter((a) => a.day === d).map((a) => { const tk = S.task(a.key); return `<article class="ai-answer"><p class="ai-q">${tk ? `<a href="#/do/${tk.id}">${esc(P.SHORT[tk.type] || tk.name)}</a> · ` : ''}${esc(a.q)}</p><p>${esc(a.answer)}</p>${a.phrases.length ? `<ul class="ai-phrases">${a.phrases.map((x) => `<li><button type="button" class="sp-line" data-say="${esc(x.en)}" lang="en">${esc(x.en)}</button><small>${esc(x.ru)}</small>${inBank(x.en) ? '<span class="muted small">in the bank</span>' : `<button class="btn small ghost" type="button" data-feed-keep="${esc(x.en)}" data-ru="${esc(x.ru)}">+ bank</button>`}</li>`).join('')}</ul>` : ''}</article>`; }).join('')}`).join('')}</section>`);
      $$('[data-feed-keep]', slot).forEach((b) => { b.onclick = () => { h.phrases.add({ en: b.dataset.feedKeep, ru: b.dataset.ru, src: 'AI coach' }); b.outerHTML = '<span class="muted small">in the bank</span>'; toast('Added to the phrase bank'); }; });
    }
    function bankPanel() {
      const all = phrases(), used = all.filter((p) => p.used).length, wk = weekPhrases();
      const pod = phraseOfDay();
      const host = $('.phrases-page') || app;
      const slot = $('.ph-main', host) || host;
      slot.insertAdjacentHTML('afterbegin', `<div class="sp-bank">
        <div class="sp-bank-stats"><div><b>${wk}<small> / 10</small></b><span>new this week</span><i class="sp-meter"><i style="width:${Math.min(100, wk * 10)}%"></i></i></div><div><b>${all.length}</b><span>in the bank</span></div><div><b>${used}</b><span>used in conversation</span></div></div>
        ${pod.html}
        <section class="sp-card"><h2>Quick add</h2>${bankForm()}</section>
        <section class="sp-card"><div class="sp-bank-head"><h2>All phrases</h2><div class="sp-seg" role="group" aria-label="Filter"><button type="button" data-f="all" aria-pressed="true">All</button><button type="button" data-f="new" aria-pressed="false">Not used yet</button><button type="button" data-f="used" aria-pressed="false">Already used</button></div></div><ul class="sp-bank-list"></ul></section></div>`);
      pod.wire($('.sp-pod', host));
      aiFeed($('.ph-side', host));
      wireBankForms(() => h.rerender());
      let filter = 'all';
      const list = $('.sp-bank-list', host);
      const draw = () => {
        const rows = phrases().filter((p) => filter === 'all' || (filter === 'used' ? p.used : !p.used));
        list.innerHTML = rows.length ? rows.map((p) => `<li><div><b lang="en">${esc(p.phrase)}</b><span>${esc(p.meaning === '—' ? '' : p.meaning)}</span></div><small>${esc(p.src || (p.unit ? 'Unit ' + p.unit : 'lesson'))}</small><label class="sp-used"><input type="checkbox" data-used="${esc(p.id)}"${p.used ? ' checked' : ''}> used in conversation</label>${sayBtns(p.phrase, '')}</li>`).join('') : '<li class="muted">Empty for now.</li>';
        $$('[data-used]', list).forEach((c) => { c.onchange = () => h.phrases.setUsed(c.dataset.used, c.checked); });
      };
      $$('[data-f]', host).forEach((b) => { b.onclick = () => { filter = b.dataset.f; $$('[data-f]', host).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }; });
      draw();
    }

    // ---------- task cards ----------
    function murphyLine(t) {
      const closed = h.grammar.closed(t.date);
      if (closed) return `<a class="sp-unit" href="#/u/${closed}"><span>Unit <b>${String(closed).padStart(2, '0')}</b></span><em lang="en">${esc(h.grammar.title(closed))}</em><span class="sp-unit-state">${icon('check')} closed</span></a>`;
      const n = h.grammar.planned(t.date);
      if (h.grammar.postponed(t.date)) {
        const to = h.grammar.movedTo(t.date);
        return `<div class="sp-unit is-moved"><span>Unit <b>${n ? String(n).padStart(2, '0') : '—'}</b></span><em lang="en">${n ? esc(h.grammar.title(n)) : ''}</em><span class="sp-unit-state">→ moved${to ? ' to ' + esc(dateLabel(to, { weekday: 'short', day: 'numeric', month: 'short' })) : ''}</span></div>${t.date >= today() ? `<div class="sp-postpone">${h.grammar.postponeButton(t.date, false)}</div>` : ''}`;
      }
      if (!n) return '';
      const st = t.date === today() ? h.grammar.status(n) : null;
      return `<a class="sp-unit" href="#/u/${n}"><span>Unit <b>${String(n).padStart(2, '0')}</b></span><em lang="en">${esc(h.grammar.title(n))}</em>${st ? `<span class="sp-unit-state">${esc(st)}</span>` : t.date > today() ? '<span class="sp-unit-state">planned</span>' : ''}</a>${h.grammar.canPostpone(t.date) ? `<div class="sp-postpone"><span>Can’t make it${t.date === today() ? ' today' : ''}? The same unit moves to the next Murphy day.</span>${h.grammar.postponeButton(t.date, true)}</div>` : ''}`;
    }
    function taskCard(t, { compact = false } = {}) {
      const done = S.isDone(state, t, ctx), moved = S.isMoved(state, t, ctx), ts = S.taskState(state, t, ctx);
      const how = t.how || '';
      const label = done ? 'Open' : ts.started ? `Continue · ${ts.left} min` : 'Start';
      return `<article class="sp-task ${k(t)}${done ? ' is-done' : ''}${moved ? ' is-moved' : ''}${compact ? ' is-compact' : ''}">
        <span class="sp-tick sp-tick-steps${done ? ' is-on' : ''}" role="img" aria-label="${ts.count} of ${ts.steps.length} steps done">${done ? icon('check') : `<b>${ts.count}/${ts.steps.length}</b>`}</span>
        <div class="sp-task-main"><span class="sp-kind">${esc(P.KINDS[t.kind].label)} · ${t.min} min</span><h3><a href="#/do/${t.id}">${esc(t.name)}</a></h3>
          ${t.type === 'murphy' ? murphyLine(t) : ''}
          ${ts.steps.length ? `<ol class="sp-mini-steps" aria-hidden="true">${ts.steps.map((x, j) => `<li class="${ts.done[j] ? 'is-done' : ''}${x.core ? ' is-core' : ''}" style="flex:${Math.max(2, x.min)}" title="${esc(x.title)} · ${x.min} min"></li>`).join('')}</ol>` : ''}
          ${compact ? '' : `<p class="sp-step-line">${ts.steps.map((x, j) => `<span class="${ts.done[j] ? 'is-done' : ''}">${esc(x.title)} <small>${x.min}′</small></span>`).join(' → ')}</p>`}
          ${t.links ? `<div class="sp-links">${t.links.map(([u, n, l]) => `${ext(u, n)}${l ? `<small>${esc(l)}</small>` : ''}`).join('')}</div>` : ''}
          ${compact ? '' : `<p class="sp-gain"><b>Trains:</b> ${esc(t.gain)}</p>`}</div>
        <a class="btn small${done ? ' ghost' : ' primary'} sp-open" href="#/do/${t.id}">${label} ${icon('arrow')}</a></article>`;
    }

    // ---------- today: one entry point ----------
    function todayPage() {
      cleanup();
      const day = today(), dp = S.dayProgress(state, day, ctx), pd = S.planDay(day), talkNext = S.nextTalk(day), w = S.weekOf(day), tx = S.textFor(day);
      const pct = dp.minutes ? Math.round(dp.doneMin / dp.minutes * 100) : 0;
      const streakN = S.streak(state, day, ctx), aloudWeek = S.weekAloud(state, day, ctx), aloudSum = aloudWeek.reduce((n, x) => n + x.min, 0), maxA = Math.max(10, ...aloudWeek.map((x) => x.min));
      const hist = S.monoHistory(state), lastW = hist.length ? hist[hist.length - 1].wpm : null, firstW = hist.length > 1 ? hist[0].wpm : null;
      const ex = h.grammar.extras(), pod = phraseOfDay();
      const grammarCard = Study.isLessonDay(day) || Study.isWeekend(day) ? h.grammar.todayPlan() : '';
      const coach = dp.total ? dayCoach(dp, day) : null;
      const nextDay = pd.after ? null : [1, 2, 3, 4, 5, 6, 7].map((n) => Study.shift(day, n)).find((d) => S.tasksFor(d).length);
      app.innerHTML = `<div class="sp-page sp-today">
        <header class="sp-hero"><div class="sp-hero-text"><span class="eyebrow">${esc(long(day))}${w ? ' · ' + weekLabelOf(day) : ''}</span>
          <h1>${dp.total ? (dp.complete ? 'All <em>done today.</em>' : dp.kept ? 'Minimum done — <em>habit kept.</em>' : dp.started ? `Good start — <em>${dp.minutes - dp.doneMin} minutes</em> to go` : `Today — <em>${dp.minutes} minutes</em> of English`) : pd.after ? 'The speaking plan <em>is complete.</em>' : 'Today — <em>grammar</em>'}</h1>
          <p class="sp-lead">${dp.total ? `${dp.total} ${plural(dp.total, 'task', 'tasks', 'tasks')}: ${dp.tasks.map((t) => P.SHORT[t.type]).join(' · ')}.` : pd.after ? 'Fourteen weeks behind you. Keep the rhythm going with Murphy and a text a week.' : 'No speaking plan tasks today.'} ${Study.isLessonDay(day) ? 'Murphy on schedule: Mon, Wed, Fri.' : Study.isSpeakingDay(day) ? 'No Murphy today — it’s a speaking day.' : ''}</p>
          ${day >= P.NEW_FROM && packWeek(day) ? `<p class="sp-text-of-week">${icon('book')} <b>Topic of the week:</b> <span lang="en">${esc(PACKS[packWeek(day).n].topic)}</span> <span class="muted">· every session works on it</span></p>` : tx ? `<p class="sp-text-of-week">${icon('book')} <b>Text of the week:</b> ${ext(tx.week.url, tx.week.title)} <span class="muted">· ${esc(tx.label)}</span></p>` : ''}</div>
          ${dp.total ? ring(pct, `${dp.doneMin}′`, dp.complete ? 'day closed' : `of ${dp.minutes} min`) : ''}</header>
        <section class="sp-card sp-plancard"><span class="eyebrow">The plan · 24 Nov – 28 Feb · ${esc(phaseOf(day))}</span>${tube(day)}</section>
        <div class="sp-dash">${coach ? coach.next : ''}${coach ? coach.bars : ''}
          ${day >= P.NEW_FROM && packWeek(day) ? weekScoreCard(day, streakN) : `<section class="sp-card sp-weekcard"><span class="eyebrow">This week</span><div class="sp-stats sp-growth"><div><b>${streakN}</b><span>${plural(streakN, 'day', 'days', 'days')} in a row · ${S.fullDays(state, day, ctx)} full</span></div>
          <div><b>${aloudSum}<small> min</small></b><span>spoken aloud this week</span><span class="sp-spark" aria-hidden="true">${aloudWeek.map((x) => `<i class="${x.day === day ? 'is-today' : ''}" style="height:${Math.max(2, Math.round(x.min / maxA * 26))}px" title="${esc(short(x.day))}: ${x.min} min"></i>`).join('')}</span></div>
          <div><b>${weekPhrases()}<small> / 10</small></b><span>new phrases this week</span></div>
          <div><b>${lastW || '—'}${lastW ? '<small> wpm</small>' : ''}</b><span>${lastW ? (firstW ? `monologue pace · ${lastW - firstW >= 0 ? '+' : ''}${lastW - firstW} since the start` : 'monologue pace, last round') : 'monologue pace appears after a 4-3-2'}</span></div></div></section>`}</div>
        <div class="sp-today-grid"><section class="sp-tasks" aria-label="Today’s tasks">
          ${dp.complete ? `<div class="sp-done-banner">${icon('check')}<div><b>Today’s speaking plan is closed</b><p>${nextDay ? `Next — ${long(nextDay)}: ${S.tasksFor(nextDay).map((t) => P.SHORT[t.type]).join(', ')}.` : 'That was the last day of the plan.'}</p></div></div>` : ''}
          ${dp.tasks.map((t) => taskCard(t)).join('') || (pd.after ? `<div class="sp-card"><h2>The plan is complete</h2><p>Keep the rhythm: Murphy Mon/Wed/Fri, a text a week, a conversation on Sundays. Compare your recordings on the Outcome tab.</p><a class="btn primary" href="#/plan/results">Outcome ${icon('arrow')}</a></div>` : '')}
          <p class="sp-more"><a href="#/plan/${day}">The whole plan by day →</a> · <a href="#/plan/methods">How to do each block →</a></p></section>
          <aside class="sp-side">            ${h.backup && h.backup.due() ? `<section class="sp-card sp-backup"><span class="eyebrow">Your progress lives only in this browser</span><h2>Save a copy</h2><p class="small">${h.backup.last() ? 'Last saved ' + esc(long(h.backup.last())) + '.' : 'Never saved yet.'} Clearing browser data would wipe every tick, mistake and phrase. One click, once a week.</p><div class="actions"><button class="btn primary small sp-backup-go" type="button">${icon('save')} Save progress to a file</button><button class="btn ghost small sp-backup-later" type="button">Remind me tomorrow</button></div></section>` : ''}
            ${grammarCard}
            ${ex.length ? `<section class="sp-card sp-extras"><span class="eyebrow">Grammar · reinforce</span>${ex.map((x) => `<a href="${x.href}"><b>${x.n}</b><span>${esc(x.label)}</span>${icon('arrow')}</a>`).join('')}</section>` : ''}
            ${dp.total && (dp.started || dp.complete) ? topupCard(day) : ''}
            ${pod.html}
          </aside></div>
        <section class="sp-card sp-quick sp-quick-strip"><span class="eyebrow">Trainers</span><a href="#/drill/shadow">${icon('speak')}<span>Phrase shadowing</span></a><a href="#/drill/stress">${icon('volume')}<span>Word stress</span></a><a href="#/drill/translate">${icon('tr')}<span>Translation from Russian</span></a><a href="#/drill/errors">${icon('err')}<span>My mistakes from conversations</span></a><a href="#/phrases">${icon('book')}<span>Phrase bank · ${phrases().length}</span></a></section></div>`;
      pod.wire($('.sp-pod', app));
      const bg = $('.sp-backup-go', app), bl = $('.sp-backup-later', app);
      if (bg) bg.onclick = () => { h.backup.save(); $('.sp-backup', app).remove(); toast('Progress saved to a file'); };
      if (bl) bl.onclick = () => { h.backup.snooze(); $('.sp-backup', app).remove(); };
      wireAll();
      const tu = $('.sp-topup-done', app);
      if (tu) tu.onclick = () => { const on = !(state.topup || {})[day]; set((s) => S.setTopup(s, day, on)); if (on) toast('Top-up done. See you tomorrow.'); h.rerender(); };
    }
    // What to do next, and how far the minimum and the full day are.
    function dayCoach(dp, day) {
      const nx = dp.next, talkNext = S.nextTalk(day);
      const talkLine = talkNext && talkNext.days > 0 && talkNext.days <= 3 ? `<p class="small muted">${talkNext.days} ${plural(talkNext.days, 'day', 'days', 'days')} until the conversation — every step you say aloud now is rehearsal for it.</p>` : '';
      const coreTitle = dp.kept ? `${icon('check')} Minimum done — the streak is safe` : `Minimum: ${dp.coreLeft} min left`;
      const next = nx ? `<a class="sp-next-up ${k(nx.task)}" href="#/do/${nx.task.id}"><span class="eyebrow">${nx.state.started ? 'Pick up where you stopped' : dp.started ? 'Up next' : 'Start with'} · ${esc(P.SHORT[nx.task.type] || nx.task.name)}</span><b>${esc(nx.step.title)}</b><small>Step ${nx.state.next + 1} of ${nx.state.steps.length} · ${nx.step.min} min${nx.step.core ? ' · key step' : ''}</small><span class="btn primary">${nx.state.started ? 'Continue' : 'Start'} · ${nx.step.min} min ${icon('arrow')}</span></a>` : `<div class="sp-next-up is-done"><span class="eyebrow">${icon('check')} Day closed</span><b>Everything for today is done.</b><small>Come back tonight for the 5-minute top-up.</small></div>`;
      return { next, bars: `<section class="sp-card sp-daycard"><span class="eyebrow">Today’s progress</span><div class="sp-bars2"><div class="${dp.kept ? 'is-ok' : ''}"><span>${coreTitle}</span><i class="sp-meter"><i style="width:${dp.coreMin ? Math.round((dp.coreMin - dp.coreLeft) / dp.coreMin * 100) : 100}%"></i></i><small>${dp.kept ? 'Anything more is a bonus.' : `The key step of each task (${dp.coreMin} min) keeps your streak on a heavy day.`}</small></div>
          <div class="${dp.complete ? 'is-ok' : ''}"><span>${dp.complete ? icon('check') + ' Full day' : `Full day: ${dp.doneMin} of ${dp.minutes} min`}</span><i class="sp-meter"><i style="width:${dp.minutes ? Math.round(dp.doneMin / dp.minutes * 100) : 0}%"></i></i><small>${dp.complete ? 'Every step done.' : `${dp.minutes - dp.doneMin} min left · steps are 1–10 min, any of them is worth doing.`}</small></div></div>
        ${talkLine}</section>` };
    }
    // A short second visit in the evening: say the newest phrases aloud once more.
    function topupCard(day) {
      const done = !!(state.topup || {})[day], list = phrases().slice(0, 5);
      return `<section class="sp-card sp-topup${done ? ' is-done' : ''}"><span class="eyebrow">${done ? icon('check') + ' Top-up done' : 'Come back tonight · 5 minutes'}</span><h3>${done ? 'Phrases refreshed today' : 'Evening top-up'}</h3>
        <p class="small muted">${done ? 'Sleep does the rest. See you tomorrow.' : 'Say each phrase aloud in a sentence about your day. A second short visit is what turns phrases into habits.'}</p>
        ${list.length ? `<ul class="sp-topup-list">${list.map((p) => `<li><b lang="en">${esc(p.phrase)}</b>${sayBtns(p.phrase, '')}</li>`).join('')}</ul>` : '<p class="small">Your bank is empty yet — catch two phrases in today’s video first.</p>'}
        <button class="btn small ${done ? 'ghost' : 'primary'} sp-topup-done" type="button">${done ? 'Undo' : 'Done — I said them aloud'}</button></section>`;
    }

    // ---------- plan with tabs ----------
    const TABS = [['', 'Calendar'], ['methods', 'Methods'], ['texts', 'Texts'], ['talks', 'Reviews'], ['results', 'Outcome'], ['january', 'Jan–Feb']];
    const phaseOf = (d) => ((P.PHASES || []).find((x) => d >= x.from && d <= x.to) || { title: '' }).title;
    function planPage(tab, selected) {
      cleanup();
      const day = today(), pr = S.progress(state, ctx), talkNext = S.nextTalk(day), pd = S.planDay(day);
      const active = Study.date(tab) ? '' : tab || '';
      app.innerHTML = `<div class="sp-page sp-plan"><header class="sp-hero"><div class="sp-hero-text"><span class="eyebrow">Speak English · B1 → B1+ · 24 November — 28 February · ${esc(phaseOf(day))}</span><h1>Speaking <em>plan</em></h1><p class="sp-lead">Every day you say something aloud; on Sundays, an hour of real conversation with a recording and a mistake review. ~7 hours a week: Murphy 3 × 40 min, shadowing, a simple video every day, a conversation on Sundays.</p></div>${ring(pr.pct, pr.pct + '%', `${pr.done} of ${pr.total} tasks`)}</header>
        <div class="sp-stats"><div><b>${S.streak(state, day, ctx)}</b><span>days in a row (minimum kept)</span></div><div><b>${S.weekMinutes(state, day, ctx)}</b><span>minutes this week</span></div><div><b>${talkNext ? (talkNext.days === 0 ? 'today' : talkNext.days) : '—'}</b><span>${talkNext ? 'until the conversation' : 'no more conversations'}</span></div><div><b>${pd.left}</b><span>${plural(pd.left, 'day', 'days', 'days')} until 28 February</span></div></div>
        <section class="sp-card sp-plancard">${tube(day)}</section>
        <nav class="sp-tabs" aria-label="Plan sections">${TABS.map(([id, l]) => `<a href="#/plan${id ? '/' + id : ''}"${id === active ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
        <div class="sp-tab"></div></div>`;
      const box = $('.sp-tab', app);
      if (active === 'methods') box.innerHTML = methodsTab();
      else if (active === 'texts') box.innerHTML = textsTab();
      else if (active === 'talks') box.innerHTML = talksTab();
      else if (active === 'results') box.innerHTML = resultsTab();
      else if (active === 'january') box.innerHTML = januaryTab();
      else box.innerHTML = calendarTab(Study.date(selected || tab) ? selected || tab : S.inPlan(day) ? day : P.START);
      wireAll();
      if (!active) {
        $$('.sp-cell[data-date]', box).forEach((c) => { c.onclick = (e) => { e.preventDefault(); history.replaceState(null, '', '#/plan/' + c.dataset.date); const det = $('.sp-day-detail', box); det.outerHTML = dayDetail(c.dataset.date); $$('.sp-cell', box).forEach((x) => x.setAttribute('aria-pressed', String(x === c))); if (innerWidth < 1000) $('.sp-day-detail', box).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }; });
        importBox(box);
      }
    }
    function calendarTab(sel) {
      const day = today(), names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const legend = Object.entries(P.KINDS).map(([kk, v]) => `<span class="k-${kk}"><i></i>${v.label}</span>`).join('');
      const row = (w) => {
        const days = Study.weekDays(w.from), tasks = days.flatMap(S.tasksFor), done = tasks.filter((t) => S.isDone(state, t, ctx)).length;
        return `<div class="sp-wlabel"><b>${!w.url ? 'Results' : 'Week ' + w.n}</b><small>${short(days[0])}–${short(days[6])}</small>${w.url ? `<span lang="en">${esc(w.title)}</span>` : '<span>review and final recording</span>'}<em>${done} of ${tasks.length}</em></div>` + days.map((d) => {
          const ts = S.tasksFor(d), dp = S.dayProgress(state, d, ctx);
          if (!ts.length) return `<span class="sp-cell is-empty" aria-hidden="true"><b>${Study.date(d).getDate()}</b></span>`;
          return `<a class="sp-cell${dp.complete ? ' is-complete' : ''}${d === day ? ' is-today' : ''}${d < day && !dp.complete ? ' is-missed' : ''}" href="#/plan/${d}" data-date="${d}" aria-pressed="${d === sel}" aria-label="${esc(long(d))}: ${dp.done} of ${dp.total}"><span class="sp-cell-top"><b>${Study.date(d).getDate()}</b><small>${dp.minutes}′</small></span>${ts.map((t) => `<span class="sp-chip ${k(t)}${S.isDone(state, t, ctx) ? ' is-done' : ''}${S.isMoved(state, t, ctx) ? ' is-moved' : ''}"><span>${esc(P.SHORT[t.type])}</span><i>${t.min}</i></span>`).join('')}</a>`;
        }).join('');
      };
      // One block per month: a week belongs to the month of its Thursday; the lone November week joins December.
      const MONTH_NOTE = { '2026-12': 'Phase 1 · build the habit · B1', '2027-01': 'Phase 2 · consolidate · B1', '2027-02': 'Phase 2 · step up · B1+' };
      const months = [];
      P.WEEKS.forEach((w) => {
        let key = Study.weekDays(w.from)[3].slice(0, 7);
        if (key === '2026-11') key = '2026-12';
        let m = months.find((x) => x.key === key);
        if (!m) months.push(m = { key, weeks: [] });
        m.weeks.push(w);
      });
      const monthBlock = (m) => {
        const days = m.weeks.flatMap((w) => Study.weekDays(w.from)).filter((d) => S.tasksFor(d).length), tasks = days.flatMap(S.tasksFor);
        const done = tasks.filter((t) => S.isDone(state, t, ctx)).length, mins = tasks.reduce((n, t) => n + t.min, 0);
        const first = days[0], last = days[days.length - 1], now = day >= first && day <= last, past = day > last;
        const title = m.key === '2026-12' ? 'November – December' : dateLabel(m.key + '-01', { month: 'long' });
        const open = !past || (sel >= first && sel <= last);
        return `<details class="sp-card sp-month${now ? ' is-now' : ''}${past ? ' is-past' : ''}"${open ? ' open' : ''}><summary class="sp-month-head"><div><span class="eyebrow">${esc(MONTH_NOTE[m.key] || '')}${now ? ' · you’re here' : ''}</span><h2>${esc(title)}</h2><small>${short(first)} – ${short(last)} · ${m.weeks.length} ${plural(m.weeks.length, 'week', 'weeks', 'weeks')} · ${Math.round(mins / 60)} h planned</small></div><div class="sp-month-stat"><b>${done}<small> / ${tasks.length}</small></b><i class="sp-meter"><i style="width:${tasks.length ? done / tasks.length * 100 : 0}%"></i></i></div></summary>
          <div class="sp-cal"><span></span>${names.map((n) => `<span class="sp-dname">${n}</span>`).join('')}${m.weeks.map(row).join('')}</div></details>`;
      };
      return `<div class="sp-legend">${legend}</div><div class="sp-cal-layout"><div class="sp-months">${months.map(monthBlock).join('')}</div>${dayDetail(sel)}</div>
        <section class="sp-card sp-import"><h2>Import progress from the old tracker</h2><p>Download a CSV from the old plan file (Save progress → Download CSV) and load it here: ticks land on their days and phrases go into the bank. Existing ticks aren’t removed.</p><div class="actions"><label class="btn">${icon('upload')} Load CSV<input type="file" accept=".csv,text/csv" class="sp-csv" hidden></label><button class="btn ghost sp-csv-out" type="button">${icon('save')} Download CSV</button><button class="btn ghost sp-week1" type="button">Mark all of week 1</button></div><p class="sp-csv-msg muted small" role="status"></p></section>`;
    }
    function dayDetail(d) {
      const ts = S.tasksFor(d), dp = S.dayProgress(state, d, ctx);
      return `<aside class="sp-day-detail" aria-live="polite"><span class="eyebrow">${d === today() ? 'Today · ' : ''}${esc(weekLabelOf(d))}</span><h2>${esc(long(d))}</h2><p class="muted small">${dp.minutes} min · ${dp.done} of ${dp.total} done${Study.isLessonDay(d) ? ' · Murphy day' : ''}</p>${ts.map((t) => taskCard(t, { compact: true })).join('')}</aside>`;
    }
    function importBox(box) {
      const msg = $('.sp-csv-msg', box);
      $('.sp-csv', box).onchange = (e) => {
        const f = e.target.files[0]; if (!f) return;
        f.text().then((text) => {
          const r = S.importCsv(state, text);
          if (r.error) { msg.textContent = r.error; return; }
          state = r.state; save();
          let added = 0;
          r.phrases.forEach((p) => { if (!phrases().some((x) => x.phrase.toLowerCase() === p.en.toLowerCase())) { h.phrases.add(p); added++; } });
          toast(`Loaded: ticks ${r.tasks}, new phrases ${added}`);
          h.rerender();
        }).catch(() => { msg.textContent = 'Couldn’t read the file.'; });
      };
      $('.sp-csv-out', box).onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([S.buildCsv(state, phrases(), ctx)], { type: 'text/csv;charset=utf-8' }));
        a.download = 'speak-english-progress-' + today() + '.csv'; document.body.appendChild(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      };
      $('.sp-week1', box).onclick = () => {
        let n = 0;
        Study.weekDays('2026-11-23').flatMap(S.tasksFor).forEach((t) => { if (!S.isDone(state, t, ctx)) { state = S.setDone(state, t.id, true); n++; } });
        save(); toast(n ? `Week 1: marked ${n} ${plural(n, 'task', 'tasks', 'tasks')}` : 'Week 1 is already marked'); h.rerender();
      };
    }
    function methodCard(kk) {
      const m = P.METHODS[kk], drills = { shadow: [['shadow', 'Shadowing trainer'], ['stress', 'Word stress']], translate: [['translate', 'Translation from Russian']], talk: [['errors', 'My mistakes']], repeat: [['errors', 'Mistake deck']] }[kk] || [];
      const kind = P.KINDS[kk] ? kk : 'talk';
      return `<article class="sp-method k-${kind}"><header><span class="sp-kind">${esc(kk === 'monologue' ? 'Every day' : P.KINDS[kind].label)}</span><h2>${esc(m.title)}</h2><p>${esc(m.why)}</p></header>${DIAGRAMS[m.diagram]()}
        <ol class="sp-steps">${m.steps.map(([t, b]) => `<li><b>${esc(t)}</b><span>${esc(b)}</span></li>`).join('')}</ol>
        <div class="sp-method-foot"><div><h4>Common traps</h4><ul>${m.traps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Harder</h4><p>${esc(m.harder)}</p><h4>Easier, if you’re low on energy</h4><p>${esc(m.lighter)}</p></div></div>
        ${m.example ? exampleBlock(m.example) : ''}
        ${drills.length ? `<div class="actions">${drills.map(([d, l]) => `<a class="btn small" href="#/drill/${d}">${l} ${icon('arrow')}</a>`).join('')}</div>` : ''}${kk === 'talk' ? `<p class="small">Where to find a partner: ${P.PARTNERS.map(([n, u]) => ext(u, n)).join(', ')} or a speaking club. Pick one option and stick with it.</p>` : ''}</article>`;
    }
    function exampleBlock(ex) {
      let attempt = esc(ex.attempt);
      ex.notes.forEach(([bad]) => { attempt = attempt.replace(esc(bad), `<mark>${esc(bad)}</mark>`); });
      return `<details class="sp-example"><summary>Example: what one loop looks like</summary><div class="sp-ex-grid"><div><span>1 · Original</span><p lang="en">${esc(ex.original)}</p></div><div><span>2 · Your Russian retelling</span><p>${esc(ex.ru)}</p></div><div><span>3 · What you said aloud</span><p lang="en">${attempt}</p></div><div><span>4 · Comparison</span><ul>${ex.notes.map(([bad, good, why]) => `<li><s lang="en">${esc(bad)}</s> → <b lang="en">${esc(good)}</b><small>${esc(why)}</small></li>`).join('')}</ul></div></div></details>`;
    }
    const methodsTab = () => `<div class="sp-methods">${['monologue', 'translate', 'shadow', 'grammar', 'repeat', 'talk', 'watch'].map(methodCard).join('')}</div>`;
    function textsTab() {
      const typeFor = { first: 'translate', video: 'translateScript', memory: 'prep', repeat: 'repeatWeek', final: 'repeatAll' };
      return `<p class="sp-lead">The text of the week goes through four loops: a first pass on Tuesday, a retelling from memory on Saturday, a repeat on the following Friday and a final one in the results week (end of December, end of February). On Thursday — the same week’s video: real spoken English instead of bookish.</p>${DIAGRAMS.curve()}
        <div class="sp-texts">${P.WEEKS.filter((w) => w.url).map((w) => `<article class="sp-card sp-text"><header><span class="sp-wnum">${w.n}</span><div><h3>${ext(w.url, w.title)} <small>${esc(w.lvl)}</small></h3><p class="small">Video of the week: ${ext(w.video.url, w.video.title)}</p></div></header>
          <ol class="sp-passes">${S.textPasses(w).map(([pass, d, label]) => { const t = S.tasksFor(d).find((x) => x.type === typeFor[pass]); const done = t && S.isDone(state, t, ctx); return `<li class="${done ? 'is-done' : ''}${d === today() ? ' is-today' : ''}"><a href="${t ? '#/do/' + t.id : '#/plan/' + d}"><i></i><b>${esc(label)}</b><small>${short(d)}</small></a></li>`; }).join('')}</ol>
          ${note('retell:w' + w.n) ? `<details><summary>My Russian retelling</summary><p class="sp-retell">${esc(note('retell:w' + w.n))}</p></details>` : '<p class="muted small">Your Russian retelling will appear here after Tuesday.</p>'}
          ${note('weak:w' + w.n) ? `<p class="small"><b>Weak spots:</b> ${esc(note('weak:w' + w.n))}</p>` : ''}</article>`).join('')}</div>`;
    }
    function talksTab() {
      const stats = S.errorStats(state), max = Math.max(1, ...stats.map((r) => r.errors));
      const cats = Object.keys(P.ERROR_CATS);
      const totals = {}; stats.forEach((r) => Object.entries(r.cats).forEach(([c, n]) => { totals[c] = (totals[c] || 0) + n; }));
      const top = Object.entries(totals).sort((a, b) => b[1] - a[1]);
      return `<p class="sp-lead">Every Sunday — an hour of conversation with a recording. The recording becomes a personal mistake list, and the list becomes Monday’s exercises. You fix your own habitual slips, not general rules.</p>
        ${DIAGRAMS.talk()}
        <div class="sp-talks">${P.TALKS.map((d) => {
          const t = S.talk(state, d), talkTask = S.tasksFor(d).find((x) => x.type === 'talk' || x.type === 'sTalk'), deb = S.tasksFor(d).find((x) => x.type === 'debrief' || x.type === 'sTalk');
          const byCat = {}; t.errors.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + 1; });
          return `<article class="sp-card sp-talk-card${d === today() ? ' is-today' : ''}"><header><b>${esc(dateLabel(d, { weekday: 'short', day: 'numeric', month: 'short' }))}</b><span>${talkTask && S.isDone(state, talkTask, ctx) ? 'conversation held' : d < today() ? 'not marked' : 'ahead'}</span></header>
            ${t.errors.length ? `<div class="sp-stack" role="img" aria-label="Mistakes by category">${cats.filter((c) => byCat[c]).map((c) => `<i class="c-${c}" style="flex:${byCat[c]}" title="${esc(P.ERROR_CATS[c])}: ${byCat[c]}"></i>`).join('')}</div><p class="small">${t.errors.length} ${plural(t.errors.length, 'mistake', 'mistakes', 'mistakes')} · ${cats.filter((c) => byCat[c]).map((c) => `${esc(P.ERROR_CATS[c])} ${byCat[c]}`).join(', ')}</p>` : `<p class="muted small">${d <= today() ? 'No review entered yet.' : 'Waiting for the recording.'}</p>`}
            ${t.stumbles.filter(Boolean).length ? `<p class="small"><b>Stumbled on:</b> ${t.stumbles.filter(Boolean).map(esc).join(' · ')}</p>` : ''}
            <div class="actions">${talkTask ? `<a class="btn small" href="#/do/${talkTask.id}">Conversation</a>` : ''}${deb ? `<a class="btn small primary" href="#/do/${deb.id}">Review ${icon('arrow')}</a>` : ''}</div></article>`;
        }).join('')}</div>
        <section class="sp-card"><h2>Trend</h2>${stats.length ? `<div class="sp-bars" role="img" aria-label="Mistakes per conversation">${stats.map((r) => `<div><span class="sp-bar-v">${r.errors}</span><i style="height:${Math.max(4, r.errors / max * 120)}px"></i><small>${short(r.day)}</small></div>`).join('')}</div>${top.length ? `<h4>Most frequent</h4><ul class="sp-top">${top.map(([c, n]) => `<li><span class="sp-dot c-${c}"></span>${esc(P.ERROR_CATS[c])}<b>${n}</b></li>`).join('')}</ul>` : ''}` : '<p class="muted">After the first review a chart will appear here: how many mistakes of each type in each conversation. The goal is for the same categories to shrink.</p>'}</section>`;
    }
    function resultsTab() {
      const day = today();
      return `<p class="sp-lead">These are targets, not guarantees. They assume 6 busy days out of 7. Tick what’s already true for you.</p><div class="sp-results">${P.RESULTS.map((r) => `<article class="sp-card sp-result${r.date && r.date <= day ? ' is-reached' : ''}"><header><b>${esc(r.when)}</b>${r.date ? `<small>${r.date <= day ? 'checkpoint passed' : 'by ' + short(r.date)}</small>` : ''}</header>${checklist('result:' + r.id, r.items, 'is-simple')}</article>`).join('')}</div>`;
    }
    // Phase 2 at a glance: same week shape, new texts; February moves to B1+.
    const januaryTab = () => {
      const ws = P.WEEKS.filter((w) => w.n >= 7);
      return `<p class="sp-lead">January and February keep the same week shape you already know — Murphy Mon/Wed/Fri, a text on Tuesday, its video on Thursday, a 30-minute talk on Wednesday and an hour on Sunday. What changes: new texts every week, and from February the texts and videos are B1+.</p>
        <div class="sp-results">${[['January · B1, consolidate', 'Weeks 7–10: four weekly loops at B1. Goal: retell any B1 text from a Russian outline at a steady pace and use 3–5 new phrases in every conversation.'], ['February · B1+, step up', 'Weeks 11–13: longer, faster texts and videos. Retell only the first 3–4 paragraphs; the rest is for the gist. In conversations, practise giving an opinion with two reasons and an example.'], ['Results week · 22–28 February', 'Every text of the two months once more, then a final recording on 28 February to compare with 31 December.']].map(([h2, p2]) => `<article class="sp-card"><h3>${esc(h2)}</h3><p class="small">${esc(p2)}</p></article>`).join('')}</div>
        <div class="sp-texts">${ws.map((w) => `<article class="sp-card sp-text"><header><span class="sp-wnum">${w.n}</span><div><h3>${w.url ? ext(w.url, w.title) + ` <small>${esc(w.lvl)}</small>` : 'Results week'}</h3><p class="small">${short(w.from)}–${short(w.to)}${w.video ? ' · video: ' + ext(w.video.url, w.video.title) : ' · review of all texts, final recording'}</p></div></header></article>`).join('')}</div>
        <p class="muted small">Texts and videos: test-english.com (do the test first; the transcript opens after your answers). Grammar: Murphy, English Grammar in Use.</p>`;
    };

    // ---------- automatic checks ----------
    // Each entry lines up with the step's "In this order" list: a test ticks its item from what you actually did
    // (text written, recording made, audio played, minutes on the step clock). Items with null stay manual.
    // A step closes itself when every test that isn't {soft} passes. Soft tests tick the item but don't block.
    const soft = (f) => ({ f, soft: true });
    function autoTable(t, w, c) {
      const wk = w ? w.n : 0, video = t.type === 'translateScript', pw = weekOfFri(t.date), unit = h.grammar.closed(t.date) || h.grammar.planned(t.date);
      const st = () => (unit ? h.grammar.status(unit) : 'book first'), prep = Study.shift(t.date, -1);
      const retellKey = (video ? 'retellv:w' : 'retell:w') + wk, attempt = 'attempt:' + t.id;
      const tk = () => S.talk(state, t.date), drilled = () => Object.values(state.drill).filter((v) => v.last === today()).length;
      const said = (f) => (c) => c.has('rec') || c.words(attempt) >= 30;
      return {
        'translate.read': [soft((c) => c.has('opened')), (c) => c.enough(0.5), (c) => c.lines('words:w' + wk) >= 5],
        'translateScript.read': [soft((c) => c.has('opened')), (c) => c.cnt('play') >= 5, (c) => c.cnt('kept') >= 3],
        retell: [null, (c) => c.sentences(retellKey) >= 6, null],
        say: [null, soft((c) => c.has('rec')), said(), (c) => c.words(attempt) >= 30],
        compare: [(c) => c.words('orig:' + t.id) >= 20, (c) => c.has('compare'), soft((c) => c.has('ai')), (c) => c.lines('diff:' + t.id) >= 3],
        'shadow.listen': [soft((c) => c.has('opened')), (c) => c.enough(0.7), null],
        'shadowScript.listen': [soft((c) => c.has('opened')), (c) => c.has('playall') && c.enough(0.6)],
        'shadowRepeat.listen': [null, (c) => c.has('playall') && c.enough(0.6)],
        'shadow.echo': [null, (c) => c.enough(0.7), null],
        echo: [(c) => c.cnt('play') >= 1, (c) => c.cnt('play') >= 6, null],
        'shadow.overlap': [null, null, (c) => c.enough(0.7)],
        overlap: [(c) => c.has('playall'), (c) => c.enough(0.7), null],
        shadow: [null, (c) => c.has('rec'), null, (c) => c.lines('shadow:' + t.id) >= 1],
        watch: [soft((c) => c.has('opened')), null, (c) => c.enough(0.7)],
        catch: [(c) => c.cnt('reps') >= 1 || c.bank(/video/) >= 1, (c) => c.cnt('reps') >= 3, (c) => c.bank(/video/) >= 1, (c) => c.bank(/video/) >= 2],
        'murphy.unit': [soft(() => st() !== 'book first'), soft(() => /exam/.test(st()) || !!h.grammar.closed(t.date)), soft(() => !!h.grammar.closed(t.date))],
        'murphy.own': [null, null, (c) => c.sentences('own:' + t.date) >= 3, soft((c) => c.has('rec'))],
        'prep.memory': [null, (c) => c.has('rec') || c.enough(0.7), null],
        'prep.story': [(c) => P.STORY.parts.every((p) => c.words('story:' + t.date + ':' + p.id) >= 2), (c) => c.has('rehearse')],
        'prep.questions': [null, (c) => c.checks('q:' + t.date) >= 5],
        'prep.phrases': [null, (c) => c.cnt('kept') + c.bank(/./) >= 3],
        'talk.before': [(c) => c.checks('before:' + t.date) >= 1, soft((c) => c.checks('before:' + t.date) >= 2), (c) => c.cnt('play') >= 2],
        'talk.call': [null, (c) => c.enough(0.8), null],
        'talk.after': [() => $$('[data-used]:checked', app).length >= 1, soft(() => tk().errors.length >= 1)],
        'debrief.transcript': [() => (tk().transcript || '').trim().split(/\s+/).length >= 30, (c) => c.has('analyzed'), null],
        'debrief.stumbles': [() => tk().stumbles.filter((x) => x && x.trim()).length >= 3, null],
        'debrief.list': [() => tk().errors.length >= 3, null],
        'errors.deck': [null, null, () => drilled() >= 5 || !$('.sp-drill-host [data-say], .sp-drill-host input, .sp-drill-host textarea', app), null],
        'errors.bank': [(c) => c.cnt('play') >= 3, null, null],
        'monologue.topic': [null, (c) => c.has('playall') || c.cnt('play') >= 3],
        'midTalk.setup': [null, null, (c) => c.cnt('play') >= 2],
        'midTalk.call': [null, (c) => c.enough(0.8), null],
        'midTalk.after': [() => tk().errors.length >= 1, null],
        'repeatWeek.memory': [null, (c) => c.has('rec') || c.enough(0.7), soft((c) => c.has('rec'))],
        'repeatWeek.check': [null, (c) => pw ? c.lines('weak:w' + pw.n) >= 1 : c.enough(0.7)],
        'repeatWeek.video': [(c) => c.has('playall') || c.has('opened'), soft((c) => c.enough(0.7)), null],
        'repeatAll.texts': [0, 1, 2].map((i) => (c) => P.WEEKS.filter((x) => x.final === t.date).every((x) => checked('final:' + t.date + ':' + x.n, i))).concat([null]),
        'final.record': [null, (c) => c.has('rec'), null],
        'final.compare': [null, (c) => c.checks('compare') >= 1, (c) => c.lines('final:reflection') >= 1],
        // sessions: the warm-up and drills close when every card is answered; speaking closes on the goal or after a second take
        warm: [null, null, soft(() => recallOf('rc:' + t.id + ':warm').tried.length >= 1), () => recallOf('rc:' + t.id + ':warm').done],
        fix: [null, soft(() => recallOf('rc:' + t.id + ':fix').tried.length >= 1), () => recallOf('rc:' + t.id + ':fix').done],
        'sGrammar.own': [null, (c) => { const r = resOf('sp:' + t.id + ':own'); return !!r && (r.ok || takesOf('sp:' + t.id + ':own') >= 2); }, () => !!resOf('sp:' + t.id + ':own')],
        'sLearn.listen': [(c) => c.has('playall'), (c) => c.enough(0.6)],
        'sLearn.echo': [(c) => c.cnt('play') >= 3, (c) => c.cnt('play') >= 10, null],
        'sLearn.learn': [soft((c) => c.cnt('play') >= 12), null, () => recallOf('rc:' + t.id + ':learn').done],
        'sRetell.listen': [(c) => c.has('playall'), null],
        'sRetell.retell': [null, soft((c) => c.words('say:sp:' + t.id + ':retell') >= 20), () => !!resOf('sp:' + t.id + ':retell'), () => { const r = resOf('sp:' + t.id + ':retell'); return !!r && (r.ok || takesOf('sp:' + t.id + ':retell') >= 2); }],
        'sRehearse.speak': [null, soft((c) => c.words('say:sp:' + t.id + ':speak') >= 50), () => !!resOf('sp:' + t.id + ':speak'), () => { const r = resOf('sp:' + t.id + ':speak'); return !!r && (r.ok || takesOf('sp:' + t.id + ':speak') >= 2); }],
        'sReview.speak': [null, soft((c) => c.words('say:sp:' + t.id + ':speak') >= 30), () => { const r = resOf('sp:' + t.id + ':speak'); return !!r && (r.ok || takesOf('sp:' + t.id + ':speak') >= 2); }]
      };
    }

    // ---------- workout page for one task ----------
    // One task = a short walk through its steps: only the current step is on screen, each with its own clock.
    const stepView = {};
    function doPage(id) {
      cleanup();
      const t = S.task(id);
      if (!t) return go('#/today');
      const day = t.date, w = S.weekOf(day), list = S.tasksFor(day);
      const m = P.METHODS[t.type] || P.METHODS[t.kind];
      const f = S.flowOf(t);
      app.innerHTML = `<div class="sp-page sp-do ${k(t)}"><div class="crumbs"><a href="#/today">Today</a> / <a href="#/plan/${day}">${esc(short(day))}</a> / ${esc(t.name)}</div>
        <header class="sp-do-head"><div><span class="sp-kind">${esc(P.KINDS[t.kind].label)} · ${t.min} min · ${esc(long(day))}${w ? ' · ' + weekLabelOf(day) : ''}</span><h1>${esc(t.name)}</h1><p class="sp-gain"><b>Trains:</b> ${esc(t.gain)}</p>${t.links ? `<div class="sp-links">${t.links.map(([u, n, l]) => `${ext(u, n)}${l ? `<small>${esc(l)}</small>` : ''}`).join('')}</div>` : ''}</div></header>
        <ol class="sp-stepper" aria-label="Steps"></ol>
        <section class="sp-step-now" aria-live="polite"></section>
        <div class="sp-do-body"></div>
        <details class="sp-step-extra"><summary></summary><div class="sp-extra-body"></div></details>
        <details class="sp-about"><summary>Why this works</summary><div class="sp-about-body"></div></details></div>`;
      const body = $('.sp-do-body', app);
      const W = WORKOUTS[t.type];
      body.innerHTML = W ? W.html(t, w, m) : '';
      wireAll();
      if (W && W.wire) W.wire(t, w, body);
      // Sort the rendered cards: step cards stay in place, extras and the method note move below.
      const work = $('.sp-work', body) || body;
      const extras = $$('[data-step="extra"]', body), untagged = [...work.children].filter((el) => !el.dataset.step);
      extras.forEach((el) => $('.sp-extra-body', app).appendChild(el));
      untagged.forEach((el) => $('.sp-about-body', app).appendChild(el));
      if (!extras.length) $('.sp-step-extra', app).hidden = true;
      if (!untagged.length) $('.sp-about', app).hidden = true;
      let stopTimer = () => {};
      curHold = (on) => { if (stopTimer.hold) stopTimer.hold(on); };
      const askCtx = (x, i) => [
        `Task: ${t.name} (${t.min} min). Trains: ${t.gain}.`,
        `Current step ${i + 1} of ${f.length}: ${x.title} (${x.min} min). ${x.do}`,
        w ? `Week ${w.n}. Text of the week: "${w.title}".${w.video ? ` Video: "${w.video.title}".` : ''}${packOf(w) ? ` Topic: ${packOf(w).topic}.` : ''}` : '',
        W && W.askCtx ? W.askCtx(t, w, body) : ''
      ].filter(Boolean).join('\n');
      const askPresets = (x) => [
        ['How do I say…?', 'Как сказать по-английски: ', false],
        ['Check my sentence', 'Is this correct and natural spoken English: ', false],
        ['5 phrases for this step', 'Give me 5 short natural spoken phrases I can use right now in this step.', true]
      ].concat(W && W.askPresets ? W.askPresets(t, x) : []);
      const seqKey = (x) => 'seq:' + t.id + ':' + x.id;
      // What you did on this page, remembered per task: recordings, audio played, phrases kept, minutes per step.
      const SIGS = ['rec', 'playall', 'compare', 'analyzed', 'rehearse', 'opened', 'ai'], sigKey = 'sig:' + t.id;
      const has = (n) => checked(sigKey, SIGS.indexOf(n));
      const mark = (n) => { if (!has(n)) set((s) => S.toggleCheck(s, sigKey, SIGS.indexOf(n))); };
      const cnt = (n) => (state.checks['cnt:' + t.id + ':' + n] || []).length;
      const bump = (n) => { const c0 = cnt(n); if (c0 < 49) set((s) => S.toggleCheck(s, 'cnt:' + t.id + ':' + n, c0)); };
      const mins = (id) => (state.checks['time:' + t.id + ':' + id] || []).length;
      const text = (key) => { const ta = $$('[data-note]', app).find((el) => el.dataset.note === key); return ta ? ta.value : note(key); };
      const wordsOf = (v) => v.trim().split(/\s+/).filter(Boolean).length;
      const dayStart = Study.date(today()).getTime();
      let curStep = null;
      const c = {
        has, cnt, words: (k) => wordsOf(text(k)), lines: (k) => text(k).split('\n').filter((l) => l.trim()).length,
        sentences: (k) => text(k).split(/[.!?\n]+/).filter((x) => wordsOf(x) >= 2).length,
        checks: (k) => (state.checks[k] || []).length,
        bank: (re) => phrases().filter((p) => (p.created || 0) >= dayStart && re.test(p.src || '')).length,
        enough: (share) => curStep ? mins(curStep.id) >= Math.max(1, Math.ceil(curStep.min * share)) : false
      };
      const table = autoTable(t, w, c);
      ['before', 'call', 'after'].forEach((k) => { table['sTalk.' + k] = table['talk.' + k]; }); ['transcript', 'list'].forEach((k) => { table['sTalk.' + k] = table['debrief.' + k]; });
      table['sGrammar.unit'] = table['murphy.unit'];
      const testsOf = (x) => (x.seq && (table[t.type + '.' + x.id] || table[x.id])) || null;
      const blocking = (x) => (testsOf(x) || []).some((q) => typeof q === 'function');
      const onClick = (e) => {
        const b = e.target.closest('button, a'); if (!b) return;
        if (b.matches('[data-say], [data-say-slow]')) { bump('play'); if (/Play all/.test(b.textContent)) mark('playall'); }
        if (b.matches('.sp-link')) mark('opened');
        if (b.matches('.sp-analyze')) mark('analyzed');
        if (b.matches('.sp-rehearse-go')) mark('rehearse');
        if (b.matches('[data-pack-add]')) bump('kept');
        if (b.matches('.sp-rep')) bump('reps');
        kick();
      };
      let kickT = null;
      const kick = () => { clearTimeout(kickT); kickT = setTimeout(evaluate, 80); };
      app.addEventListener('click', onClick, true); app.addEventListener('input', kick, true); app.addEventListener('change', kick, true);
      const poll = setInterval(evaluate, 1000);
      cleanups.push(() => { app.removeEventListener('click', onClick, true); app.removeEventListener('input', kick, true); app.removeEventListener('change', kick, true); clearInterval(poll); clearTimeout(kickT); });
      let closeCur = null;
      // Tick every item whose test passes; when the blocking ones all pass, the step closes itself.
      function evaluate() {
        if ($('.sp-rec-out audio', app)) mark('rec');
        if ($('.sp-compare-out .sp-diff', app)) mark('compare');
        if ($('.sp-ai-host .ai-result, .sp-ai-host .ai-review, .sp-ai-host article', app)) mark('ai');
        const x = curStep; if (!x || !x.seq) return;
        const tests = testsOf(x); if (!tests) return;
        const now = $('.sp-step-now', app); if (!now) return;
        let all = true;
        tests.forEach((q, j) => {
          if (!q) return;
          const fn = typeof q === 'function' ? q : q.f;
          let pass = false; try { pass = !!fn(c); } catch (e) { pass = false; }
          if (pass && !checked(seqKey(x), j)) set((s) => S.toggleCheck(s, seqKey(x), j));
          const on = checked(seqKey(x), j);
          const b = $(`[data-seq="${j}"]`, now); if (b) b.setAttribute('aria-pressed', String(on));
          if (typeof q === 'function' && !on) all = false;
        });
        if (all && blocking(x) && closeCur) { const fnc = closeCur; closeCur = null; fnc(); }
      }
      const firstOpenAfter = (i) => f.findIndex((y, j) => j > i && !S.stepDone(state, t, y.id, ctx));
      function show(view) {
        stopTimer(); stopTimer = () => {};
        const ts = S.taskState(state, t, ctx);
        const i = view === 'done' || (ts.all && view == null) ? -1 : view == null ? ts.next : view;
        stepView[t.id] = i < 0 ? 'done' : i;
        $('.sp-stepper', app).innerHTML = f.map((x, j) => `<li class="${ts.done[j] ? 'is-done' : ''}${j === i ? ' is-now' : ''}${x.core ? ' is-core' : ''}" style="flex:${Math.max(2, x.min)}"><button type="button" data-step-go="${j}"><i>${ts.done[j] ? icon('check') : j + 1}</i><span><b>${esc(x.title)}</b><small>${x.min} min${x.core ? ' · key' : ''}</small></span></button></li>`).join('');
        $$('[data-step-go]', app).forEach((b) => { b.onclick = () => show(+b.dataset.stepGo); });
        $$('[data-step]', body).forEach((el) => { el.hidden = i < 0 || !el.dataset.step.split(' ').includes(f[i].id); });
        const ex = $('.sp-step-extra', app);
        if (!ex.hidden) { ex.open = i < 0; $('summary', ex).textContent = i < 0 ? 'Got 5 more minutes? Optional extras' : 'Optional extras · not part of the plan’s time'; }
        const now = $('.sp-step-now', app);
        if (i < 0) { curStep = null; closeCur = null; now.className = 'sp-step-now is-finished'; now.innerHTML = finishedHtml(ts); wireFinished(now); return; }
        const x = f[i], done = ts.done[i], auto = x.timer === false, left = f.reduce((n, y, j) => n + (ts.done[j] ? 0 : y.min), 0);
        now.className = 'sp-step-now' + (done ? ' is-done' : '');
        const okLabel = done ? `${icon('check')} Done — ${i + 1 < f.length ? 'next step' : 'finish'}` : i + 1 < f.length ? `Done → next step (${f[i + 1].min} min)` : 'Done → finish the task';
        now.innerHTML = `<div class="sp-step-text"><span class="eyebrow">Step ${i + 1} of ${f.length} · ${x.min} min${x.aloud ? ' · aloud' : ''}${x.core ? ' · key step: keeps your streak' : ''}</span><h2>${esc(x.title)}</h2>${x.seq ? `<p class="sp-seq-lead">In this order</p><ol class="sp-seq">${x.seq.map((q, j) => `<li><button type="button" data-seq="${j}" aria-pressed="${checked(seqKey(x), j)}"${(testsOf(x) || [])[j] ? ' class="is-auto"' : ''}><i>${j + 1}</i><span>${esc(q)}</span>${(testsOf(x) || [])[j] ? '<small>auto</small>' : ''}</button></li>`).join('')}</ol>${blocking(x) && !done ? '<p class="sp-seq-auto">The items marked auto tick themselves from what you do here. When they’re all ticked, the step closes and the next one opens.</p>' : ''}` : `<p>${esc(x.do)}</p>`}${x.tip || x.avoid ? `<ul class="sp-coach-tips">${x.tip ? `<li class="is-do"><b>Do</b>${esc(x.tip)}</li>` : ''}${x.avoid ? `<li class="is-avoid"><b>Avoid</b>${esc(x.avoid)}</li>` : ''}</ul>` : ''}
          <div class="actions">${auto ? `<span class="sp-auto${done ? '' : ' muted'}">${done ? icon('check') + ' Done' : 'Ticks itself ' + (x.id === 'unit' ? 'when the unit closes' : 'after round 3')}</span>${done && i + 1 < f.length ? `<button class="btn primary sp-step-ok" type="button">Next step (${f[i + 1].min} min)</button>` : ''}` : blocking(x) && !done ? `<span class="sp-auto muted">Closes itself when the auto items are ticked</span><button class="btn ghost small sp-step-ok" type="button">Mark done anyway</button>` : `<button class="btn primary sp-step-ok" type="button">${okLabel}</button>`}
          ${done && !auto ? '<button class="btn ghost small sp-step-undo" type="button">Not done yet</button>' : ''}${left ? `<button class="btn ghost sp-step-later" type="button">Stop here · ${left} min left for later</button>` : ''}</div>
          <p class="sp-over-note" hidden>${icon('check')} The step’s ${x.min} min are up. Finish the open items and move on — AI answers stay saved on this page, read them tonight.</p></div>
          ${auto ? '' : '<div class="sp-step-timer"></div>'}
          ${h.aiAsk ? `<details class="sp-ask-wrap"><summary>Stuck? Ask the AI coach</summary><div class="sp-ask-host"></div></details>` : ''}`;
        curStep = x;
        $$('[data-seq]', now).forEach((b) => { if (b.classList.contains('is-auto')) { b.onclick = null; b.tabIndex = -1; return; } b.onclick = () => { set((s) => S.toggleCheck(s, seqKey(x), +b.dataset.seq)); b.setAttribute('aria-pressed', String(checked(seqKey(x), +b.dataset.seq))); }; });
        const overtime = () => { now.classList.add('is-over'); const n2 = $('.sp-over-note', now); if (n2) n2.hidden = false; };
        if (!auto) stopTimer = timer($('.sp-step-timer', now), x.min, x.id === 'call' ? (t.type === 'talk' ? P.TALK_PHASES : P.MID_PHASES) : null, 'Time’s up — tap Done when you’re ready', overtime,
          { from: mins(x.id) * 60, autoStart: !done, onMinute: (m) => { const k0 = 'time:' + t.id + ':' + x.id; if (m > mins(x.id) && m < 50) set((s) => S.toggleCheck(s, k0, m - 1)); kick(); } });
        if (h.aiAsk) h.aiAsk({ listen: h.SR ? h.listen : null, container: $('.sp-ask-host', now), key: t.id, context: () => askCtx(x, i), presets: askPresets(x), onBusy: (on) => curHold(on), onKeep: (en, ru) => { h.phrases.add({ en, ru, src: 'AI coach' }); toast('Added to the phrase bank'); } });
        const ok = $('.sp-step-ok', now);
        const close = (byItself) => {
          const before = S.dayProgress(state, day, ctx);
          if (!done && !auto) set((s) => S.setStep(s, t.id, x.id, true));
          const after = S.dayProgress(state, day, ctx), n = S.taskState(state, t, ctx).next, later = firstOpenAfter(i);
          if (!before.complete && after.complete) { confetti(); toast('Whole day done. That’s the habit growing.'); }
          else if (!before.kept && after.kept) toast('Minimum done — today counts for your streak ✓');
          else if (!done && n >= 0) toast(`${byItself ? '✓ Step closed by itself' : `Step ${i + 1} done`} · the next one is ${f[later >= 0 ? later : n].min} min`);
          else if (byItself) toast('✓ Step closed by itself');
          show(n < 0 ? 'done' : later >= 0 ? later : n);
          window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        };
        if (ok) ok.onclick = () => close(false);
        // Close by itself — but not while you're typing: wait until you leave the field.
        closeCur = done || auto || !blocking(x) ? null : () => {
          const typing = () => document.activeElement && /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox';
          if (!typing()) return setTimeout(() => { if (curStep === x) close(true); }, 900);
          now.classList.add('is-ready');
          const go2 = () => { document.removeEventListener('focusout', go2, true); setTimeout(() => { if (curStep === x && !typing()) close(true); else if (curStep === x) document.addEventListener('focusout', go2, true); }, 300); };
          document.addEventListener('focusout', go2, true);
          cleanups.push(() => document.removeEventListener('focusout', go2, true));
        };
        evaluate();
        const undo = $('.sp-step-undo', now);
        if (undo) undo.onclick = () => { if (state.done[t.id]) set((s) => S.reopen(s, t.id)); set((s) => S.setStep(s, t.id, x.id, false)); show(i); };
        const later = $('.sp-step-later', now);
        if (later) later.onclick = () => { toast(`Saved at step ${i + 1}. ${left} min left — pick it up any time today.`); go('#/today'); };
      }
      function finishedHtml(ts) {
        const dp = S.dayProgress(state, day, ctx), nx = list.find((x) => x !== t && !S.isMoved(state, x, ctx) && !S.isDone(state, x, ctx));
        const nst = nx ? S.taskState(state, nx, ctx) : null;
        return `<div class="sp-step-text"><span class="eyebrow">${icon('check')} Task done · ${t.min} min${ts.aloud ? ` · ${ts.aloud} min aloud` : ''}</span><h2>${nx ? 'Nice. Keep going while you’re warm?' : dp.complete ? 'That’s the whole day.' : 'Done.'}</h2>
          <p>${nx ? `Next: <b>${esc(nx.name)}</b> — ${nst.started ? `${nst.left} min left, you’ve already started` : `its first step is only ${nst.steps[0].min} min`}.` : dp.complete ? 'Every task is closed. Come back tonight for the 5-minute top-up on the Today page — that’s what makes phrases stick.' : 'Back to today’s plan for the rest.'}</p>
          <div class="actions">${nx ? `<a class="btn primary" href="#/do/${nx.id}">${nst.started ? 'Continue' : 'Start'}: ${esc(P.SHORT[nx.type] || nx.name)} ${icon('arrow')}</a>` : ''}<a class="btn ${nx ? 'ghost' : 'primary'}" href="#/today">To today</a>${state.done[t.id] && !(state.steps[t.id] || []).length ? '<button class="btn ghost small sp-reopen" type="button">Reopen the steps</button>' : ''}</div></div>`;
      }
      function wireFinished(now) {
        const r = $('.sp-reopen', now);
        if (r) r.onclick = () => { set((s) => S.reopen(s, t.id)); show(0); };
      }
      const saved = stepView[t.id];
      const autoClosed = Number.isInteger(saved) && f[saved] && f[saved].timer === false && S.isDone(state, t, ctx);
      show(saved === 'done' || autoClosed ? (S.isDone(state, t, ctx) ? 'done' : null) : Number.isInteger(saved) ? saved : null);
    }
    const methodAside = (m) => m ? `<section class="sp-card sp-why"><span class="eyebrow">Why</span><p>${esc(m.why)}</p>${DIAGRAMS[m.diagram]()}<details><summary>Traps and variations</summary><ul>${m.traps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p><b>Harder:</b> ${esc(m.harder)}</p><p><b>Easier:</b> ${esc(m.lighter)}</p></details></section>` : '';
    const weekOfFri = (d) => P.WEEKS.find((w) => w.fri === d) || null;

    const translateWork = (video) => ({
      html: (t, w, m) => {
        const key = (video ? 'retellv:w' : 'retell:w') + w.n;
        return `<div class="sp-work">
          <section class="sp-card" data-step="read"><span class="eyebrow">Material</span><h2>${video ? 'Video of the week' : 'Text of the week'}</h2><p>${video ? ext(w.video.url, w.video.title) + ' — do the test first; the transcript opens after your answers. Take one speaker’s lines, 3–4 minutes.' : ext(w.url, w.title) + ' · ' + esc(w.lvl)}</p>${noteBox('words:w' + w.n + (video ? 'v' : ''), 'Unknown words — together with the words around them', { rows: 3, lang: 'en', placeholder: 'hire a new manager, take part in…' })}</section>
          ${video && packOf(w) ? phraseCard(packOf(w), 'read say') + modelCard(packOf(w), 'read compare') : ''}
          <section class="sp-card" data-step="retell say"><span class="eyebrow">Russian retelling</span><h2>Speaking prompt</h2><p class="muted small">6–8 sentences in your own words${video ? ', in the first person' : ''}. It’s saved: you’ll need this retelling on Saturday and on next week’s Friday.</p>${noteBox(key, 'My retelling', { rows: 7, placeholder: 'The text is about…' })}${video && packOf(w) ? `<details class="sp-sample"><summary>Stuck? See a sample retelling</summary><p>${esc(packOf(w).retell)}</p></details>` : ''}</section>
          <section class="sp-card" data-step="say"><span class="eyebrow">Aloud</span><h2>Say it in English without looking at the original</h2><p class="muted small">Look only at the Russian retelling. Don’t know a word? Describe it.</p>${recorderBlock('Record the retelling')}${h.SR ? `<button class="btn small sp-dictate" type="button">${icon('speak')} Dictate as text</button>` : ''}${noteBox('attempt:' + t.id, 'What you said (dictate or type)', { rows: 5, lang: 'en' })}</section>
          <section class="sp-card" data-step="compare"><span class="eyebrow">Comparison</span><h2>Find the difference</h2><p class="muted small">Paste a paragraph of the original — words missing from your version get highlighted. Those are the ready-made phrases you lacked.</p>${noteBox('orig:' + t.id, 'Original paragraph', { rows: 4, lang: 'en' })}${video && packOf(w) ? '<button class="btn small ghost sp-use-model" type="button">Use the model text</button> ' : ''}<button class="btn small sp-compare" type="button">Compare</button><div class="sp-compare-out" aria-live="polite"></div><div class="sp-ai-host"><h4>AI check of your English version</h4><p class="muted small">Compares what you said with the original: fixes for your mistakes and phrases worth borrowing. Takes about a minute of this step (the timer pauses while it thinks), usually well under 1 ₽.</p></div>${noteBox('diff:' + t.id, '3 places where the native speaker said it differently', { rows: 3, lang: 'en', placeholder: 'I said … → they say …' })}</section>
          <div data-step="extra">${exampleBlock(P.METHODS.translate.example)}</div>
          <section class="sp-card" data-step="extra"><span class="eyebrow">Warm-up · translation from Russian</span><div class="sp-drill-host"></div></section>
          ${methodAside(m)}</div>`;
      },
      wire: (t, w, body) => {
        drillTranslate($('.sp-drill-host', body), 5);
        const pk = video ? packOf(w) : null; wirePack(pk, body);
        const um = $('.sp-use-model', body);
        if (um) um.onclick = () => { const ta = $('[data-note="orig:' + t.id + '"]', body); ta.value = pk.speakers.map((sp) => sp.lines.map((l) => l[0]).join(' ')).join('\n'); ta.dispatchEvent(new Event('input')); };
        const ah = $('.sp-ai-host', body);
        const refText = () => $('[data-note="orig:' + t.id + '"]', body).value.trim() || (pk ? pk.speakers.map((sp) => sp.lines.map((l) => l[0]).join(' ')).join('\n') : '');
        if (ah && h.aiAttach) aiAttachHeld(ah, 'retell:' + t.id, () => $('[data-note="attempt:' + t.id + '"]', body).value.slice(0, 4000), (corrections) => aiImport(ah, corrections, (e) => { set((st0) => S.addMonoError(st0, t.date, e)); toast('Mistake added to Monday’s deck'); }, 'retelling'),
        () => 'My spoken English retelling, from memory, of a text (speech-to-text or typed; ignore punctuation and fillers). ' + (refText() ? 'Reference text: «' + refText().slice(0, 2200) + '».' : 'No reference text was pasted, so judge my English on its own.') + ' Find the 3-5 places where my English is wrong or clearly less natural than the reference; quote my fragment and give the better version, preferably the wording from the reference. Mark real mistakes as error and better wordings from the reference as style. Do not punish me for skipping content. In "revised", give my retelling improved with phrases from the reference, still B1. In "followUp", list 3 phrases from the reference worth borrowing, each with a Russian translation.');
        $('.sp-compare', body).onclick = () => {
          const o = $('[data-note="orig:' + t.id + '"]', body).value, a = $('[data-note="attempt:' + t.id + '"]', body).value;
          if (!o.trim() || !a.trim()) { toast('Both texts are needed: the original and your version'); return; }
          const d = h.wordDiff(o, a);
          $('.sp-compare-out', body).innerHTML = `<p class="sp-diff" lang="en">${d.html}</p><p class="small muted">Word match ${Math.round(d.ratio * 100)}%. Highlighted is what you said differently or missed. Not necessarily a mistake: look for 3 good phrases to borrow.</p>`;
        };
        const dict = $('.sp-dictate', body);
        if (dict) dict.onclick = () => {
          const ta = $('[data-note="attempt:' + t.id + '"]', body);
          h.listen((alts) => { ta.value = (ta.value ? ta.value.trim() + ' ' : '') + alts[0]; ta.dispatchEvent(new Event('input')); }, (on) => { dict.classList.toggle('on', on); dict.innerHTML = on ? 'Listening… say one or two sentences' : `${icon('speak')} Dictate more`; });
        };
      }
    });
    const shadowWork = {
      html: (t, w, m) => {
        const stressDay = /ударени|stress/i.test(t.gain + ' ' + (t.links || []).map((l) => l[1]).join(' '));
        return `<div class="sp-work">
          ${t.type === 'shadowScript' ? `<section class="sp-card" data-step="listen echo overlap"><span class="eyebrow">Video of the week</span><p>${ext(w.video.url, w.video.title)} — watch it once for the gist. ${packOf(w) ? 'You practise with the model text below, so missing words in the video is fine.' : 'Do the test first; the transcript opens after your answers.'}</p></section>` : ''}
          ${t.type === 'shadowScript' && packOf(w) ? modelCard(packOf(w), 'listen echo overlap shadow') + phraseCard(packOf(w), 'listen', 'Phrases to listen for · and keep') : ''}
          <section class="sp-card" data-step="extra"><span class="eyebrow">In-app warm-up</span><p class="muted small">A big circle is a stressed syllable, ‿ means the words link. Echo first, then Overlap.</p><div class="sp-drill-host sp-shadow-host"></div></section>
          <section class="sp-card" data-step="extra"><details${stressDay ? ' open' : ''}><summary><b>Word stress</b>${stressDay ? ' — today’s video topic' : ' — a short game'}</summary><div class="sp-drill-host sp-stress-host"></div></details></section>
          <section class="sp-card" data-step="shadow"><span class="eyebrow">Check</span><h2>Record the third pass</h2><p class="muted small">Play the video and record yourself shadowing. Listen back: where did you fall behind, where did you swallow the stress?</p>${recorderBlock()}${noteBox('shadow:' + t.id, 'What you noticed: where the rhythm broke, which words you missed', { rows: 3 })}</section>
          ${methodAside(m)}</div>`;
      },
      wire: (t, w, body) => { drillShadow($('.sp-shadow-host', body)); drillStress($('.sp-stress-host', body)); if (t.type === 'shadowScript') wirePack(packOf(w), body); }
    };
    // ---------- the week loop: one topic pack a week, recall by voice, speak-and-check ----------
    // The pack of a day: the current week's, or the latest earlier one (results weeks have none of their own).
    const packWeek = (d) => { const ws = P.WEEKS.filter((x) => PACKS[x.n] && x.from <= d); return ws.length ? ws[ws.length - 1] : null; };
    const EXPAND = { "i'm": 'i am', "you're": 'you are', "it's": 'it is', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "won't": 'will not', "i'd": 'i would', "i've": 'i have', "i'll": 'i will', "that's": 'that is', "there's": 'there is', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "haven't": 'have not', "we're": 'we are', "they're": 'they are', "let's": 'let us', "what's": 'what is', "he's": 'he is', "she's": 'she is', "couldn't": 'could not', "wouldn't": 'would not', "shouldn't": 'should not' };
    const wordsN = (s) => String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/…|\.\.\./g, ' ').replace(/\bcan not\b/g, 'cannot').replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean).flatMap((x) => (EXPAND[x] || x).split(' ')).map(stem);
    // Rough stem, so “keeps / kept track” and “spends” still match the phrase.
    const stem = (x) => x.length > 4 ? x.replace(/(ing|ed|es|s)$/, '') : x.length > 3 ? x.replace(/s$/, '') : x;
    const VAGUE = new Set(['someone', 'something', 'sb', 'sth', 'smb', 'smth']);
    const PRON = new Set(['i', 'me', 'my', 'you', 'your', 'he', 'his', 'him', 'she', 'her', 'we', 'our', 'us', 'they', 'their', 'them']);
    const overlap = (have, need) => { const pool = have.slice(); let hit = 0; need.forEach((x) => { const k = pool.indexOf(x); if (k >= 0) { hit++; pool.splice(k, 1); } }); return need.length ? hit / need.length : 0; };
    // Said the same thing: 80% of the target's words, not padded with a lot of extra.
    const sameSay = (said, target) => { const a = wordsN(said), b = wordsN(target).filter((x) => !VAGUE.has(x)); return !!b.length && overlap(a, b) >= 0.8 && a.length <= b.length * 1.7 + 2; };
    // The phrase appears in a longer speech: 75% of its words close together.
    function usesPhrase(text, phrase) {
      const tw = wordsN(text), p = wordsN(String(phrase).replace(/\(.*?\)/g, '')).filter((x) => !VAGUE.has(x) && !PRON.has(x));
      if (!p.length) return false;
      const win = Math.ceil(p.length * 1.6) + 1;
      for (let i = 0; i < tw.length; i++) if (p.includes(tw[i]) && overlap(tw.slice(i, i + win), p) >= 0.75) return true;
      return false;
    }
    const jsonNote = (k, fb) => { try { return JSON.parse(note(k)) || fb; } catch (e) { return fb; } };
    const resOf = (sk) => jsonNote('res:' + sk, null);
    const takesOf = (sk) => (state.checks['tk:' + sk] || []).length;
    const recallOf = (rk) => { const pool = jsonNote('pool:' + rk, null); return { pool, tried: state.checks['rt:' + rk] || [], ok: state.checks['ro:' + rk] || [], done: !!pool && (state.checks['rt:' + rk] || []).length >= pool.length }; };
    const mastered = (n) => state.checks['pm:w' + n] || [];
    const phraseItem = (n) => (ph, i) => ({ en: ph[0].replace(/\s*…\s*$/, ''), ru: ph[1], ex: ph[2] || '', k: 'p', n, i });
    // Warm-up: your own mistakes that are due, this week's phrases once learned, then older phrases you haven't nailed.
    function warmPool(d, size = 8, all = false) {
      const cw = packWeek(d), out = [];
      S.deck(state, d, { limit: 3 }).filter((r) => r.right).forEach((r) => out.push({ en: r.right, ru: r.ru || 'Correct it: ' + r.wrong, k: 'e', key: r.key }));
      const weeks = P.WEEKS.filter((x) => PACKS[x.n] && x.from <= d && (x !== cw || (cw.tue && cw.tue < d))).reverse();
      weeks.forEach((x) => PACKS[x.n].phrases.map(phraseItem(x.n)).filter((it) => !mastered(x.n).includes(it.i)).forEach((it) => out.push(it)));
      if (out.length < 4 && cw) PACKS[cw.n].phrases.map(phraseItem(cw.n)).slice(0, 4 - out.length).forEach((it) => out.push(it));
      return out.slice(0, all ? 12 : size);
    }
    // One recall card: Russian on screen, you say or type the English, each answer is checked and remembered.
    function recallCard(rk, steps, title, lead, makePool) {
      let r = recallOf(rk);
      if (!r.pool && makePool) { const pool = makePool(); if (pool) { set((s) => S.setNote(s, 'pool:' + rk, JSON.stringify(pool))); r = recallOf(rk); } }
      const pool = r.pool;
      const body = !pool ? '<p class="muted small">Appears after the step before it.</p>' : !pool.length ? `<p class="sp-goal is-ok">${icon('check')} Nothing to drill — you used them all.</p>` : `<ol class="sp-recall-list">${pool.map((it, i) => `<li class="sp-rc" data-rc="${i}"><p class="sp-rc-ru">${esc(it.ru)}</p><form class="sp-rc-row"><input lang="en" autocomplete="off" spellcheck="false" placeholder="In English…" aria-label="In English">${h.SR ? `<button class="btn small ghost sp-rc-mic" type="button" aria-label="Say it">🎤</button>` : ''}<button class="btn small" type="submit">Check</button><button class="btn small ghost sp-rc-skip" type="button">Don’t know</button></form><div class="sp-rc-out" aria-live="polite"></div></li>`).join('')}</ol>`;
      return `<section class="sp-card sp-recall" data-step="${steps}" data-rk="${esc(rk)}"><span class="eyebrow">${esc(title)}</span><h2>Say it in English</h2><p class="muted small">${esc(lead)}</p><p class="sp-rc-score"></p>${body}</section>`;
    }
    function wireRecall(root2, day) {
      $$('.sp-recall', root2).forEach((card) => {
        const rk = card.dataset.rk, pool = recallOf(rk).pool || [];
        const score = () => { const r = recallOf(rk); $('.sp-rc-score', card).innerHTML = pool.length ? `<b>${r.ok.length} / ${pool.length}</b> right · ${r.tried.length} of ${pool.length} done` : ''; };
        const showOut = (li, it, ok, said) => {
          li.classList.add(ok ? 'is-ok' : 'is-no'); $$('input, button', li).forEach((x) => { if (!x.closest('.sp-rc-out')) x.disabled = true; });
          if (said != null) $('input', li).value = said;
          $('.sp-rc-out', li).innerHTML = `${ok ? icon('check') + ' Right' : 'Say it like this'}: <b lang="en">${esc(it.en)}</b> ${sayBtns(it.en, '')}${!ok && it.ex ? `<small lang="en">${esc(it.ex)}</small>` : ''}${!ok ? '<small>It comes back in the next warm-up.</small>' : ''}`;
        };
        $$('.sp-rc', card).forEach((li) => {
          const i = +li.dataset.rc, it = pool[i], r = recallOf(rk);
          if (r.tried.includes(i)) showOut(li, it, r.ok.includes(i), null);
          const judge = (said, skip) => {
            if (recallOf(rk).tried.includes(i)) return;
            const ok = !skip && sameSay(said, it.en);
            set((s) => { let n = S.toggleCheck(s, 'rt:' + rk, i); if (ok) n = S.toggleCheck(n, 'ro:' + rk, i);
              if (it.k === 'p' && ok && !(n.checks['pm:w' + it.n] || []).includes(it.i)) n = S.toggleCheck(n, 'pm:w' + it.n, it.i);
              if (it.k === 'e') n = S.drill(n, it.key, ok, day);
              return n; });
            showOut(li, it, ok, skip ? null : said); score();
            const next = $$('.sp-rc:not(.is-ok):not(.is-no) input', card)[0]; if (next && !skip) next.focus();
          };
          const f = $('form', li); f.onsubmit = (e) => { e.preventDefault(); const v = $('input', li).value.trim(); if (!v) { $('input', li).focus(); return; } judge(v); };
          $('.sp-rc-skip', li).onclick = () => judge('', true);
          const mic = $('.sp-rc-mic', li);
          if (mic) mic.onclick = () => h.listen((alts) => { const best = alts.find((a) => sameSay(a, it.en)) || alts[0]; $('input', li).value = best; judge(best); }, (on) => { mic.classList.toggle('on', on); mic.textContent = on ? '…' : '🎤'; });
        });
        score();
      });
    }
    // Speak and check: live speech-to-text into a box, then a check against the goals and the week's phrases.
    function speakCard(sk, steps, { title, lead, prompt = '', targets = [], goals = {} }) {
      const r = resOf(sk);
      return `<section class="sp-card sp-speak" data-step="${steps}" data-sk="${esc(sk)}"><span class="eyebrow">${esc(title)}</span>${prompt}<p class="muted small">${esc(lead)}</p>
        <div class="actions">${h.SR ? `<button class="btn primary sp-sc-go" type="button">${icon('speak')} Start speaking</button>` : '<span class="muted small">This browser can’t turn speech into text — type what you said.</span>'}<span class="sp-sc-clock muted small"></span></div>
        ${noteBox('say:' + sk, 'What you said — fills itself as you speak; you can fix or type', { rows: 6, lang: 'en' })}
        <div class="actions"><button class="btn sp-sc-check" type="button">Check my speech</button><span class="muted small">${esc(goalText(goals))}</span></div>
        <div class="sp-sc-out" aria-live="polite">${r ? '' : ''}</div><div class="sp-sc-ai"></div></section>`;
    }
    const goalText = (g) => 'Goal: ' + [g.words ? g.words + '+ words' : '', g.sentences ? g.sentences + '+ sentences' : '', g.phrases ? g.phrases + ' phrases of the week' : ''].filter(Boolean).join(' · ');
    function wireSpeak(root2, { sk, targets, goals, addErr, onResult, aiTask }) {
      const card = $$('.sp-speak', root2).find((x) => x.dataset.sk === sk); if (!card) return;
      const ta = $('[data-note="say:' + sk + '"]', card), out = $('.sp-sc-out', card), go2 = $('.sp-sc-go', card), clock = $('.sp-sc-clock', card);
      let secs = 0, live = null;
      const Rec = root.SpeechRecognition || root.webkitSpeechRecognition;
      const stop = () => { if (!live) return; live.on = false; clearInterval(live.tick); secs += Math.round((Date.now() - live.start) / 1000); try { live.rec && live.rec.stop(); } catch (e) { /* ignore */ } live = null; if (go2) { go2.innerHTML = `${icon('speak')} Speak more`; go2.classList.remove('on'); } };
      cleanups.push(stop);
      if (go2) go2.onclick = () => {
        if (live) { stop(); check(); return; }
        const base = ta.value.trim(); let finals = '';
        live = { on: true, start: Date.now(), rec: null };
        const startRec = () => {
          if (!live || !live.on) return;
          const rec = new Rec(); live.rec = rec; rec.lang = h.lang ? h.lang() : 'en-US'; rec.continuous = true; rec.interimResults = true;
          rec.onresult = (e) => { let interim = ''; for (let j = e.resultIndex; j < e.results.length; j++) { if (e.results[j].isFinal) finals += ' ' + e.results[j][0].transcript.trim(); else interim += ' ' + e.results[j][0].transcript; } ta.value = (base + ' ' + finals + interim).trim(); ta.dispatchEvent(new Event('input')); };
          rec.onerror = (e) => { if (e.error === 'not-allowed') { toast('No microphone access — type what you said'); stop(); } };
          rec.onend = () => { if (live && live.on && live.rec === rec) { try { startRec(); } catch (err) { /* ignore */ } } };
          try { rec.start(); } catch (err) { /* ignore */ }
        };
        startRec();
        go2.innerHTML = 'Stop and check'; go2.classList.add('on');
        live.tick = setInterval(() => { const s = secs + Math.round((Date.now() - live.start) / 1000); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · listening`; }, 500);
      };
      function draw(r) {
        if (!r) { out.innerHTML = ''; return; }
        out.innerHTML = `<div class="sp-stats sp-mini"><div><b>${r.w}</b><span>words</span></div><div><b>${r.s}</b><span>sentences</span></div><div><b>${r.wpm || '—'}</b><span>words / min</span></div>${targets.length ? `<div><b>${r.used.length} / ${targets.length}</b><span>phrases of the week</span></div>` : ''}</div>
          <p class="sp-goal ${r.ok ? 'is-ok' : 'is-no'}">${r.ok ? icon('check') + ' Goal reached.' : `Not yet: ${esc(r.miss.join(' · '))}. ${takesOf(sk) >= 2 ? 'Fine — the missed phrases go to the drill below.' : 'Look at the ✗ phrases and do a second take.'}`}</p>
          ${targets.length ? `<ul class="sp-sc-phr">${targets.map((p, i) => `<li class="${r.used.includes(i) ? 'is-used' : ''}"><i>${r.used.includes(i) ? '✓' : '✗'}</i><b lang="en">${esc(p[0])}</b><small>${esc(p[1])}</small></li>`).join('')}</ul>` : ''}
          ${r.flags && r.flags.length ? `<h4>Typical mistakes found</h4><ul class="sp-flags">${r.flags.map((f, i) => `<li><p><s lang="en">${esc(f.wrong)}</s> → <b lang="en">${esc(f.right)}</b> <small>${esc(f.why)}</small></p><button class="btn small" type="button" data-sc-flag="${i}">To the warm-up deck</button></li>`).join('')}</ul>` : ''}`;
        $$('[data-sc-flag]', out).forEach((b) => { b.onclick = () => { const f = r.flags[+b.dataset.scFlag]; addErr({ said: f.sentence, fix: f.right, ru: P.COMMON_ERRORS[f.i].ru, cat: f.cat, note: f.why }); b.disabled = true; b.textContent = '✓ in the deck'; }; });
      }
      function check() {
        const text = ta.value.trim();
        if (!text) { toast('Say something first — or type it'); return; }
        set((s) => S.setNote(s, 'say:' + sk, text));
        const a = S.analyze(text), used = targets.map((p, i) => (usesPhrase(text, p[0]) ? i : -1)).filter((i) => i >= 0);
        const miss = [];
        if (goals.words && a.words < goals.words) miss.push(`${a.words} of ${goals.words} words`);
        if (goals.sentences && a.sentences < goals.sentences) miss.push(`${a.sentences} of ${goals.sentences} sentences`);
        if (goals.phrases && used.length < Math.min(goals.phrases, targets.length)) miss.push(`${used.length} of ${goals.phrases} phrases`);
        const r = { w: a.words, s: a.sentences, wpm: secs >= 20 ? Math.round(a.words / (secs / 60)) : null, used, ok: !miss.length, miss, flags: a.flags.slice(0, 6), day: today() };
        set((s) => S.toggleCheck(S.setNote(s, 'res:' + sk, JSON.stringify(r)), 'tk:' + sk, takesOf(sk)));
        draw(r); if (onResult) onResult(r);
        toast(r.ok ? 'Goal reached ✓' : 'Checked — see what’s missing');
      }
      $('.sp-sc-check', card).onclick = () => { stop(); check(); };
      draw(resOf(sk));
      if (aiTask && h.aiAttach) aiAttachHeld($('.sp-sc-ai', card), 'speak:' + sk, () => ta.value.slice(0, 4000), (corrections) => aiImport($('.sp-sc-ai', card), corrections, addErr, 'speech'), aiTask);
    }
    // The pieces each session is made of.
    const topicHead = (pk, w) => `<p class="sp-topic"><span class="eyebrow">Week ${w.n} · topic</span><b lang="en">${esc(pk.topic)}</b></p>`;
    const questionsBlock = (pk) => pk.you ? `<ul class="sp-you-q" lang="en">${pk.you.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : '';
    const planBlock = (pk) => `<ol class="sp-ru-plan">${pk.retell.split(/(?<=[.!?])\s+/).filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
    const warmCard = (t, size, all) => recallCard('rc:' + t.id + ':warm', 'warm', 'Warm-up · 5 minutes', 'Phrases from the last days and your own mistakes. Say each one aloud (🎤) or type it, then Check.', () => warmPool(t.date, size, all));
    const fixCard = (t, sk, targets) => {
      const r = resOf(sk);
      return recallCard('rc:' + t.id + ':fix', 'fix', 'The phrases you missed', 'Russian → English, aloud. These come back in tomorrow’s warm-up until you get them.', r ? () => targets.map((p, i) => ({ ...p, i })).filter((p) => !r.used.includes(p.i)).map((p) => ({ en: p[0].replace(/\s*…\s*$/, ''), ru: p[1], ex: p[2] || '', k: 'p', n: p.n, i: p.i })) : null);
    };
    const addErrOn = (day) => (e) => { set((s) => S.addMonoError(s, day, e)); toast('Added to the warm-up deck'); };
    // A session = warm-up + the main part + speaking that is checked. Rebuilt on result so the drill of missed phrases appears.
    const session = (build) => ({
      html: (t, w, m) => build(t, w, m).html,
      wire: (t, w, body) => {
        const b = build(t, w);
        wireRecall(body, t.date);
        if (b.speak) wireSpeak(body, { ...b.speak, addErr: addErrOn(t.date), onResult: () => { const fx = $('[data-rk="rc:' + t.id + ':fix"]', body); if (fx && !recallOf('rc:' + t.id + ':fix').tried.length) { set((s) => S.setNote(s, 'pool:rc:' + t.id + ':fix', '')); const tmp = document.createElement('div'); tmp.innerHTML = fixCard(t, b.speak.sk, b.speak.targets); const nc = tmp.firstElementChild; nc.hidden = fx.hidden; fx.replaceWith(nc); wireRecall(nc.parentElement, t.date); } } });
        if (b.wire) b.wire(body);
      }
    });
    const weekTargets = (pw) => PACKS[pw.n].phrases.map((p) => Object.assign(p.slice(), { n: pw.n }));
    // The week in numbers: what you can say now, how much and how fast you speak, how many mistakes in conversation.
    function weekScoreCard(day, streak = 0) {
      const pw = packWeek(day); if (!pw || day < P.NEW_FROM) return '';
      const pk = PACKS[pw.n], m = mastered(pw.n).length, all = pk.phrases.length;
      const res = S.allTasks().filter((x) => x.date >= P.NEW_FROM && x.date <= day).flatMap((x) => ['own', 'retell', 'speak'].map((k) => resOf('sp:' + x.id + ':' + k))).filter(Boolean);
      const wk = res.filter((r) => r.day >= pw.from), last = wk[wk.length - 1], wpms = res.map((r) => r.wpm).filter(Boolean);
      const talks = P.TALKS.filter((d) => d <= day).map((d) => S.talk(state, d)).filter((x) => (x.transcript || '').trim()).slice(-2).map((x) => x.errors.length);
      const row = (b, l, sub) => `<div><b>${b}</b><span>${esc(l)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
      return `<section class="sp-card sp-week-score"><span class="eyebrow">Week ${pw.n} · ${esc(pk.topic)}</span><h2>Where you are</h2><p class="small muted">${streak} ${plural(streak, 'day', 'days', 'days')} in a row</p>
        <div class="sp-stats sp-mini">${row(m + ' / ' + all, 'phrases you can say', m >= all * 0.8 ? 'goal reached' : 'goal: ' + Math.ceil(all * 0.8))}${row(last && last.used ? last.used.length : '—', 'phrases in your last speech', last ? last.w + ' words' : 'speak in a session')}${row(wpms.length ? wpms[wpms.length - 1] : '—', 'words / min', wpms.length > 1 ? 'first ' + wpms[0] : '')}${row(talks.length ? talks[talks.length - 1] : '—', 'mistakes, last conversation', talks.length > 1 ? 'before: ' + talks[0] : '')}</div>
        <i class="sp-meter"><i style="width:${Math.round(m / all * 100)}%"></i></i></section>`;
    }
    const WORKOUTS = {
      translate: translateWork(false), translateScript: translateWork(true),
      shadow: shadowWork, shadowScript: shadowWork, shadowRepeat: shadowWork,
      watch: {
        html: (t, w, m) => `<div class="sp-work">
          <section class="sp-card" data-step="watch catch"><span class="eyebrow">Which phrases to take</span><div class="sp-chunk-grid"><div><h4>Yes</h4>${P.WATCH_TIPS.good.map(([p, why]) => `<p><b lang="en">${esc(p)}</b><small>${esc(why)}</small></p>`).join('')}</div><div><h4>No</h4>${P.WATCH_TIPS.bad.map(([p, why]) => `<p><s lang="en">${esc(p)}</s><small>${esc(why)}</small></p>`).join('')}</div></div></section>
          <section class="sp-card" data-step="catch"><span class="eyebrow">Your 2 phrases</span><h2>Catch it — say it 3 times — into the bank</h2>${[1, 2].map((n) => `<div class="sp-catch"><div class="sp-reps" aria-label="Aloud repetitions"><span>Aloud:</span>${[1, 2, 3].map((r) => `<button type="button" class="sp-rep" aria-pressed="false">${r}</button>`).join('')}</div>${bankForm('from a video').replace('sp-bank-form', 'sp-bank-form sp-catch-form').replace('The whole phrase, as people say it', 'Phrase ' + n)}</div>`).join('')}<p class="small muted">In the bank this week: <b>${weekPhrases()}</b> of 10 new phrases. <a href="#/phrases">Whole bank →</a></p></section>
          ${methodAside(m)}</div>`,
        wire: (t, w, body) => { $$('.sp-rep', body).forEach((b) => { b.onclick = () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }; }); wireBankForms(); }
      },
      murphy: {
        html: (t, w, m) => {
          const fri = Study.date(t.date).getDay() === 5, units = h.grammar.weekUnits(t.date), closed = h.grammar.closed(t.date), n = closed || h.grammar.planned(t.date);
          return `<div class="sp-work"><div class="sp-murphy-unit" data-step="unit">${t.date === today() && !closed ? h.grammar.todayPlan() : `<section class="sp-card">${murphyLine(t)}${closed ? '<p class="small">Unit closed in Grammar in Use — the plan task is counted automatically.</p>' : '<p class="small muted">The unit is chosen in Grammar in Use on the day itself.</p>'}</section>`}</div>
            <section class="sp-card"><span class="eyebrow">How it connects</span>${DIAGRAMS.murphy()}<p class="small">The plan task ticks itself when that day’s unit is closed in Grammar in Use (exercises + exam).</p></section>
            <section class="sp-card" data-step="own"><span class="eyebrow">Your own words${n ? ' · Unit ' + n : ''}</span><h2>3–4 sentences about yourself</h2><p class="muted small">Using the unit’s grammar${n ? ` «<span lang="en">${esc(h.grammar.title(n))}</span>»` : ''}: about yourself, work, yesterday, plans. Aloud first, then type it.</p>${noteBox('own:' + t.date, 'My sentences', { rows: 5, lang: 'en', placeholder: 'I have been working on… / Yesterday I…' })}${recorderBlock()}${n ? `<p><a href="#/u/${n}/context">Practice in context, Unit ${n} →</a></p>` : ''}</section>
            ${fri ? `<section class="sp-card" data-step="own"><span class="eyebrow">Friday</span><h2>Retell aloud what you covered this week</h2>${units.length ? `<ul class="sp-units">${units.map((u) => `<li><a href="#/u/${u}">Unit ${u}</a> <span lang="en">${esc(h.grammar.title(u))}</span></li>`).join('')}</ul>` : '<p class="muted small">The week’s units will appear after practice.</p>'}<p class="muted small">One example sentence per unit: “This week I learned … For example, …”</p>${noteBox('recap:' + t.date, 'My week retelling', { rows: 4, lang: 'en' })}</section>` : ''}
            ${methodAside(m)}</div>`;
        }
      },
      prep: {
        html: (t, w) => {
          const qi = []; let flat = 0;
          return `<div class="sp-work">
            <section class="sp-card" data-step="memory"><span class="eyebrow">Text of the week from memory · third pass</span><h2>${ext(w.url, w.title)}</h2><p class="muted small">Retell it aloud without opening it. Stuck? Peek at your Tuesday Russian retelling.</p>${note('retell:w' + w.n) ? `<details><summary>Hint: my retelling</summary><p class="sp-retell">${esc(note('retell:w' + w.n))}</p></details>` : '<p class="small muted">No Tuesday retelling — retell from memory and compare with the original.</p>'}${recorderBlock()}${noteBox('weak:w' + w.n, 'What you forgot (weak spots)', { rows: 2, lang: 'en' })}</section>
            <section class="sp-card" data-step="story"><span class="eyebrow">A 2-minute story</span><h2>Build a story in five parts</h2><div class="sp-storybar">${P.STORY.parts.map((p) => `<span style="flex:${p.sec}"><b>${esc(p.title)}</b><small>${p.sec} s</small></span>`).join('')}</div>
              ${P.STORY.parts.map((p) => `<div class="sp-part"><h4>${esc(p.title)} <small>${esc(p.hint)}</small></h4><div class="sp-frames">${p.frames.map((f) => `<button type="button" class="sp-frame" data-part="${p.id}" lang="en">${esc(f)}</button>`).join('')}</div>${noteBox('story:' + t.date + ':' + p.id, '', { rows: 2, lang: 'en' })}</div>`).join('')}
              <p class="small"><b>Linkers:</b> ${P.STORY.linkers.map((l) => `<span class="sp-tag" lang="en">${esc(l)}</span>`).join(' ')}</p>
              <details class="sp-example"><summary>Example story (≈ 2 minutes)</summary><p lang="en" class="sp-sample">${esc(P.STORY.sample)}</p>${sayBtns(P.STORY.sample)}</details>
              <div class="sp-rehearse"><button class="btn primary sp-rehearse-go" type="button">${icon('play')} Rehearsal: 2 minutes</button><span class="sp-rehearse-now" aria-live="polite"></span></div>${recorderBlock('Record the rehearsal')}</section>
            ${talkKitCard('questions', 'For tomorrow’s call · ready phrases with audio')}
            <section class="sp-card" data-step="questions"><span class="eyebrow">5–7 questions for your partner</span>${P.QUESTIONS.map((g) => `<h4>${esc(g.g)}</h4><div class="sp-qs">${g.q.map((q) => { const i = flat++; qi.push(q); return `<label class="sp-q"><input type="checkbox" data-q="${i}"${checked('q:' + t.date, i) ? ' checked' : ''}><span lang="en">${esc(q)}</span></label>`; }).join('')}</div>`).join('')}<p class="small sp-qcount"></p>${noteBox('myq:' + t.date, 'Your own questions', { rows: 2, lang: 'en' })}</section>
            ${packOf(w) ? phraseCard(packOf(w), 'phrases', 'Suggested phrases of the week · tap + to keep') : ''}<section class="sp-card" data-step="phrases"><span class="eyebrow">10 phrases of the week into the bank</span><p>In the bank this week: <b>${weekPhrases()}</b> of 10. Take them from the text, videos and the last review.</p><i class="sp-meter"><i style="width:${Math.min(100, weekPhrases() * 10)}%"></i></i>${bankForm('from a text')}</section></div>`;
        },
        wire: (t, w, body) => {
          const key = 'q:' + t.date;
          const count = () => { const n = (state.checks[key] || []).length; $('.sp-qcount', body).textContent = `Chosen: ${n} ${n >= 5 && n <= 7 ? '— excellent' : n < 5 ? '— need 5–7' : '— fewer is fine'}`; };
          $$('[data-q]', body).forEach((c) => { c.onchange = () => { set((s) => S.toggleCheck(s, key, +c.dataset.q)); count(); }; });
          count();
          $$('.sp-frame', body).forEach((b) => { b.onclick = () => { const ta = $(`[data-note="story:${t.date}:${b.dataset.part}"]`, body); ta.value = (ta.value ? ta.value.trim() + ' ' : '') + b.textContent.replace(/…/g, ''); ta.focus(); ta.dispatchEvent(new Event('input')); }; });
          const go2 = $('.sp-rehearse-go', body), now = $('.sp-rehearse-now', body); let tm = null;
          go2.onclick = () => {
            if (tm) { clearInterval(tm); tm = null; go2.innerHTML = `${icon('play')} Rehearsal: 2 minutes`; now.textContent = ''; return; }
            let s = 0; go2.textContent = 'Stop';
            const step = () => { let acc = 0; const p = P.STORY.parts.find((x) => (acc += x.sec) > s) || P.STORY.parts[P.STORY.parts.length - 1]; now.innerHTML = `<b>${esc(p.title)}</b> · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $$('.sp-storybar span', body).forEach((x, i) => x.classList.toggle('is-now', P.STORY.parts[i] === p)); if (++s > 120) { clearInterval(tm); tm = null; go2.innerHTML = `${icon('play')} Again`; now.textContent = 'Two minutes — how did it go?'; } };
            step(); tm = setInterval(step, 1000);
          };
          cleanups.push(() => clearInterval(tm));
          wireBankForms(); wirePack(packOf(w), body);
        },
        askCtx: (t, w) => {
          const flat = P.QUESTIONS.flatMap((g) => g.q), picked = (state.checks['q:' + t.date] || []).map((i) => flat[i]).filter(Boolean);
          const story = P.STORY.parts.map((p) => note('story:' + t.date + ':' + p.id) ? `${p.title}: ${note('story:' + t.date + ':' + p.id)}` : '').filter(Boolean);
          return [`Tomorrow: a one-hour spoken conversation with a partner.`, story.length ? 'My 2-minute story notes:\n' + story.join('\n') : '', picked.length ? 'Questions I picked: ' + picked.join(' | ') : '', note('myq:' + t.date) ? 'My own questions: ' + note('myq:' + t.date) : '', note('retell:w' + w.n) ? 'My Russian retelling of the text of the week: ' + note('retell:w' + w.n).slice(0, 600) : ''].filter(Boolean).join('\n');
        },
        askPresets: (t, x) => x.id === 'questions' || x.id === 'story' ? [['Questions + my answers', 'From my notes, write 5 open questions I can ask my partner tomorrow, and for each a short B1 answer I could give about myself.', true], ['Polish my story', 'Rewrite my story notes as a natural 2-minute spoken story at B1, keeping my content. Put the best 5 lines in phrases.', true]] : []
      },
      talk: {
        html: (t) => {
          const prep = Study.shift(t.date, -1), flat = P.QUESTIONS.flatMap((g) => g.q), picked = (state.checks['q:' + prep] || []).map((i) => flat[i]).filter(Boolean);
          const story = P.STORY.parts.map((p) => [p.title, note('story:' + prep + ':' + p.id)]).filter(([, v]) => v);
          const unused = phrases().filter((p) => !p.used);
          const seed = Study.date(t.date).getDate(), five = unused.slice().sort((a, b) => ((a.phrase.length * seed) % 7) - ((b.phrase.length * seed) % 7)).slice(0, 5);
          const tk = S.talk(state, t.date);
          return `<div class="sp-work"><section class="sp-card" data-step="before"><span class="eyebrow">Before the call</span>${checklist('before:' + t.date, ['Recording on and partner told', 'The cheat sheet below is on a second screen or printed', 'Water nearby, 60 minutes with no rush', 'Rule: I don’t stop at a mistake — I keep talking'])}
            <div class="sp-two"><label class="sp-note"><span>With whom / where</span><input class="sp-partner" value="${esc(tk.partner)}" placeholder="Tandem, club, tutor…"></label><p class="small">Find a partner: ${P.PARTNERS.map(([n, u]) => ext(u, n)).join(', ')}</p></div></section>
            ${talkKitCard('before')}
            <section class="sp-card sp-cheat" data-step="call after"><span class="eyebrow">Cheat sheet</span><div class="sp-two"><div><h3>My story</h3>${story.length ? story.map(([ti, v]) => `<p><small>${esc(ti)}</small><span lang="en">${esc(v)}</span></p>`).join('') : `<p class="muted small">The story is built in Saturday’s task. <a href="#/plan/${prep}">Open Saturday →</a></p>`}</div><div><h3>My questions</h3>${picked.length || note('myq:' + prep) ? `<ul lang="en">${picked.map((q) => `<li>${esc(q)}</li>`).join('')}${note('myq:' + prep) ? `<li>${esc(note('myq:' + prep))}</li>` : ''}</ul>` : '<ul lang="en">' + P.QUESTIONS[0].q.slice(0, 3).concat(P.QUESTIONS[1].q.slice(0, 3)).map((q) => `<li>${esc(q)}</li>`).join('') + '</ul>'}</div></div>
              <h3>5 phrases from the bank — use them today</h3>${five.length ? `<ul class="sp-five">${five.map((p) => `<li><label><input type="checkbox" data-used="${esc(p.id)}"> <b lang="en">${esc(p.phrase)}</b></label><small>${esc(p.meaning === '—' ? '' : p.meaning)}</small></li>`).join('')}</ul><p class="muted small">Tick after the conversation — the phrase becomes “used” in the bank.</p>` : '<p class="muted small">The bank is empty — add phrases in the Watch task.</p>'}
              <h3>If you get stuck</h3><div class="sp-survival">${P.SURVIVAL.map(([en, ru]) => `<button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></button>`).join('')}</div></section>
            ${methodAside(P.METHODS.talk)}</div>`;
        },
        wire: (t, w, body) => {
          $$('[data-used]', body).forEach((c) => { c.onchange = () => h.phrases.setUsed(c.dataset.used, c.checked); });
          const pi = $('.sp-partner', body); pi.onchange = () => set((s) => S.setTalk(s, t.date, { partner: pi.value.slice(0, 80) }));
        },
        askCtx: (t) => { const prep = Study.shift(t.date, -1), story = P.STORY.parts.map((p) => note('story:' + prep + ':' + p.id)).filter(Boolean); return 'A one-hour spoken conversation with a partner today.' + (story.length ? '\nMy story notes: ' + story.join(' ') : '') + (note('myq:' + prep) ? '\nMy questions: ' + note('myq:' + prep) : ''); },
        askPresets: (t, x) => x.id === 'before' ? [['Openers and follow-ups', 'Using my notes, give me 3 ways to start the conversation, 4 follow-up questions and 2 ways to share my opinion.', true]] : []
      },
      debrief: {
        html: (t) => {
          const tk = S.talk(state, t.date), first = t.date === P.TALKS[0];
          return `<div class="sp-work"><section class="sp-card" data-step="transcript"><span class="eyebrow">Transcript</span><h2>Paste the transcript</h2><p class="muted small">Turn on automatic transcription in your call or recorder app. Keep only your own lines. Audio isn’t transcribed here — you need text.${first ? ' This is the first recording: we’ll compare your progress against it on 31 December.' : ''}</p>
              <textarea class="sp-transcript" rows="9" lang="en" placeholder="So, um, I work as a developer and I am agree that…">${esc(tk.transcript)}</textarea><div class="actions"><button class="btn primary sp-analyze" type="button">Check locally</button></div><div class="sp-analysis" aria-live="polite"></div><div class="sp-ai-host"></div></section>
            <section class="sp-card" data-step="stumbles"><span class="eyebrow">Where you stumbled</span><h2>3 phrases you stumbled on</h2>${[0, 1, 2].map((i) => `<input class="sp-stumble" data-i="${i}" lang="en" value="${esc(tk.stumbles[i] || '')}" placeholder="Phrase ${i + 1}">`).join('')}</section>
            <section class="sp-card" data-step="list"><span class="eyebrow">My mistake list</span><h2>Mistakes → Monday’s exercises</h2><p class="muted small">Add from the local check, the AI review or by hand. The Russian meaning is needed so that on Monday you translate from Russian aloud.</p>
              <form class="sp-err-form"><input name="said" lang="en" placeholder="What you said" aria-label="What you said"><input name="fix" lang="en" required placeholder="Correct version" aria-label="Correct version"><input name="ru" placeholder="In Russian" aria-label="In Russian"><select name="cat" aria-label="Type">${Object.entries(P.ERROR_CATS).map(([kk, v]) => `<option value="${kk}">${esc(v)}</option>`).join('')}</select><button class="btn small primary" type="submit">Add</button></form>
              <ul class="sp-errs">${tk.errors.map((e) => `<li class="c-${e.cat}"><span class="sp-dot c-${e.cat}"></span><div><s lang="en">${esc(e.said)}</s> → <b lang="en">${esc(e.fix)}</b>${e.ru ? `<small>${esc(e.ru)}</small>` : ''}</div><small>${esc(P.ERROR_CATS[e.cat])}</small><button class="btn small ghost" type="button" data-del="${e.id}" aria-label="Remove">×</button></li>`).join('') || '<li class="muted">Empty for now.</li>'}</ul></section>
            ${methodAside(P.METHODS.talk)}</div>`;
        },
        wire: (t, w, body) => {
          const ta = $('.sp-transcript', body);
          let tm = null; ta.oninput = () => { clearTimeout(tm); tm = setTimeout(() => set((s) => S.setTalk(s, t.date, { transcript: ta.value })), 500); };
          cleanups.push(() => { if (tm) { clearTimeout(tm); set((s) => S.setTalk(s, t.date, { transcript: ta.value })); } });
          const addErr = (e) => { set((s) => S.addError(s, t.date, e)); h.rerender(); toast('Mistake added to Monday’s deck'); };
          const analyze = () => {
            const a = S.analyze(ta.value);
            if (!a.words) { $('.sp-analysis', body).innerHTML = '<p class="muted">Paste the transcript.</p>'; return; }
            const maxF = Math.max(1, ...a.fillers.map((f) => f[1]));
            $('.sp-analysis', body).innerHTML = `<div class="sp-stats sp-mini"><div><b>${a.words}</b><span>words</span></div><div><b>${a.sentences}</b><span>sentences</span></div><div><b>${a.avg}</b><span>words per sentence</span></div><div><b>${a.fillers.reduce((n, f) => n + f[1], 0)}</b><span>filler words</span></div></div>
              ${a.fillers.length ? `<h4>Filler words</h4><div class="sp-hbars">${a.fillers.map(([f, n]) => `<div><span lang="en">${esc(f)}</span><i style="width:${n / maxF * 100}%"></i><b>${n}</b></div>`).join('')}</div><p class="small muted">Replace them with time-buying phrases: Let me think… / How can I put it…</p>` : ''}
              ${a.repeated.length ? `<h4>You often repeat</h4><p>${a.repeated.map(([w2, n]) => `<span class="sp-tag" lang="en">${esc(w2)} ×${n}</span>`).join(' ')}</p><p class="small muted">Find synonyms for 1–2 of them — variety is worth training too.</p>` : ''}
              <h4>Found by typical mistakes</h4>${a.flags.length ? `<ul class="sp-flags">${a.flags.map((f, i) => `<li><p lang="en">«${esc(f.sentence)}»</p><p><s lang="en">${esc(f.wrong)}</s> → <b lang="en">${esc(f.right)}</b> <small>${esc(f.why)}</small></p><button class="btn small" type="button" data-flag="${i}">+ To my list</button></li>`).join('')}</ul>` : '<p class="muted small">No typical mistakes from the database found. That doesn’t mean there are none: tenses, articles and word choice are better checked by the AI review or Claude in chat.</p>'}`;
            $$('[data-flag]', body).forEach((b) => { b.onclick = () => { const f = a.flags[+b.dataset.flag]; addErr({ said: f.sentence, fix: f.right, ru: P.COMMON_ERRORS[f.i].ru, cat: f.cat, note: f.why }); }; });
          };
          $('.sp-analyze', body).onclick = () => { set((s) => S.setTalk(s, t.date, { transcript: ta.value })); analyze(); };
          if (ta.value.trim()) analyze();
          if (h.aiAttach) aiAttachHeld($('.sp-ai-host', body), t.date, () => ta.value.slice(0, 4000), (corrections) => aiImport($('.sp-ai-host', body), corrections, addErr, 'conversation review'));
          $$('.sp-stumble', body).forEach((inp) => { inp.onchange = () => { const st = S.talk(state, t.date).stumbles.slice(); st[+inp.dataset.i] = inp.value; set((s) => S.setTalk(s, t.date, { stumbles: [0, 1, 2].map((i) => st[i] || '') })); }; });
          const f = $('.sp-err-form', body);
          f.onsubmit = (e) => { e.preventDefault(); addErr({ said: f.elements.said.value, fix: f.elements.fix.value, ru: f.elements.ru.value, cat: f.elements.cat.value }); };
          $$('[data-del]', body).forEach((b) => { b.onclick = () => { set((s) => S.removeError(s, t.date, b.dataset.del)); h.rerender(); }; });
        }
      },
      midTalk: {
        html: (t) => {
          const tk = S.talk(state, t.date), done = Object.keys(state.mono).filter((d) => d < t.date && S.mono(state, d).rounds.some((r) => r.sec)).sort();
          const topics = [...new Set(done.slice(-3).map((d) => S.monoTopic(state, d)))].map((i) => P.MONO_TOPICS[i]);
          const fallback = S.allTasks().filter((x) => x.type === 'monologue' && x.date < t.date).pop();
          const five = phrases().filter((p) => !p.used).slice(0, 5);
          return `<div class="sp-work"><section class="sp-card" data-step="setup"><span class="eyebrow">Partner</span><h2>Arrange it in advance — on Monday or Tuesday</h2><p class="small">Half an hour is easier to find than an hour: ${P.PARTNERS.map(([n, u]) => ext(u, n)).join(', ')}, a colleague, a speaking club. Easiest of all — a regular partner every Wednesday.</p>
              <div class="sp-two"><label class="sp-note"><span>With whom / where</span><input class="sp-partner" value="${esc(tk.partner)}" placeholder="Tandem, colleague, club…"></label>${checklist('midbefore:' + t.date, ['Time agreed', 'Recording on — optional', 'Rule: I don’t stop at a mistake'])}</div>
              <p class="muted small">No partner found? Don’t skip it: do two 4-3-2 monologues on different topics${fallback ? ` in the <a href="#/do/${fallback.id}">monologue trainer</a>` : ''} and find a partner for next Wednesday.</p></section>
            ${talkKitCard('setup')}
            <section class="sp-card sp-cheat" data-step="setup call"><span class="eyebrow">Topic — you’ve already talked it through</span>${topics.length ? topics.map((tp) => `<div class="sp-mid-topic"><h3 lang="en">${esc(tp.en)}</h3><ul lang="en">${tp.q.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div>`).join('') : `<p class="muted small">No monologues yet — take any topic from the question list.</p><ul lang="en">${P.QUESTIONS[0].q.slice(0, 4).map((q) => `<li>${esc(q)}</li>`).join('')}</ul>`}
              <h3>Questions for your partner</h3><ul lang="en"><li>What about you — how is it in your country?</li><li>Have you ever…?</li><li>What would you do if…?</li><li>What do you usually do on weekdays after work?</li></ul>
              ${five.length ? `<h3>Work in 2–3 phrases from the bank</h3><ul class="sp-five">${five.map((p) => `<li><label><input type="checkbox" data-used="${esc(p.id)}"> <b lang="en">${esc(p.phrase)}</b></label><small>${esc(p.meaning === '—' ? '' : p.meaning)}</small></li>`).join('')}</ul>` : ''}
              <h3>Last 5 minutes — ask for corrections</h3><div class="sp-survival">${[["Could you correct two or three mistakes I made today?", 'Could you correct 2–3 of my mistakes?'], ["Was there anything that sounded unnatural?", 'What sounded unnatural?'], ["How would you say what I tried to say about…?", 'How would you say what I was trying to say about…?']].map(([en, ru]) => `<button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></button>`).join('')}</div>
              <h3>If you get stuck</h3><div class="sp-survival">${P.SURVIVAL.slice(0, 6).map(([en, ru]) => `<button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></button>`).join('')}</div></section>
            <section class="sp-card" data-step="after"><span class="eyebrow">Right after</span><h2>What your partner corrected or what you couldn’t say</h2><p class="muted small">Each line becomes a card in Monday’s deck.</p>
              <form class="sp-err-form"><input name="said" lang="en" placeholder="What you said" aria-label="What you said"><input name="fix" lang="en" required placeholder="Correct version" aria-label="Correct version"><input name="ru" placeholder="In Russian" aria-label="In Russian"><select name="cat" aria-label="Type">${Object.entries(P.ERROR_CATS).map(([kk, v]) => `<option value="${kk}">${esc(v)}</option>`).join('')}</select><button class="btn small primary" type="submit">To the deck</button></form>
              <ul class="sp-errs">${tk.errors.map((e) => `<li class="c-${e.cat}"><span class="sp-dot c-${e.cat}"></span><div><s lang="en">${esc(e.said)}</s> → <b lang="en">${esc(e.fix)}</b>${e.ru ? `<small>${esc(e.ru)}</small>` : ''}</div><small>${esc(P.ERROR_CATS[e.cat])}</small><button class="btn small ghost" type="button" data-del="${e.id}" aria-label="Remove">×</button></li>`).join('')}</ul></section>
            ${methodAside(P.METHODS.talk)}</div>`;
        },
        wire: (t, w, body) => {
          $$('[data-used]', body).forEach((c) => { c.onchange = () => h.phrases.setUsed(c.dataset.used, c.checked); });
          const pi = $('.sp-partner', body); pi.onchange = () => set((s) => S.setTalk(s, t.date, { partner: pi.value.slice(0, 80) }));
          const f = $('.sp-err-form', body);
          f.onsubmit = (e) => { e.preventDefault(); set((s) => S.addError(s, t.date, { said: f.elements.said.value, fix: f.elements.fix.value, ru: f.elements.ru.value, cat: f.elements.cat.value })); h.rerender(); toast('Mistake added to Monday’s deck'); };
          $$('[data-del]', body).forEach((b) => { b.onclick = () => { set((s) => S.removeError(s, t.date, b.dataset.del)); h.rerender(); }; });
        },
        askCtx: (t) => { const done = Object.keys(state.mono).filter((d) => d < t.date && S.mono(state, d).rounds.some((r) => r.sec)).sort(); const tp = [...new Set(done.slice(-3).map((d) => S.monoTopic(state, d)))].map((i) => P.MONO_TOPICS[i].en); return 'A 30-minute spoken conversation with a partner today.' + (tp.length ? ' Topics I already practised in monologues: ' + tp.join('; ') + '.' : '') + (S.talk(state, t.date).partner ? ' Partner: ' + S.talk(state, t.date).partner + '.' : ''); },
        askPresets: (t, x) => x.id === 'setup' ? [['Openers for my topic', 'For the topics I already practised, give me 3 ways to start, 4 follow-up questions to ask my partner and 2 ways to share my opinion.', true]] : []
      },
      monologue: {
        html: (t, w, m) => {
          const mo = S.mono(state, t.date), ti = S.monoTopic(state, t.date), tp = P.MONO_TOPICS[ti], hist = S.monoHistory(state).filter((r) => r.day !== t.date).slice(-10);
          const unit = h.grammar.closed(t.date) || h.grammar.planned(t.date), unitTitle = unit ? h.grammar.title(unit) : '';
          return `<div class="sp-work"><section class="sp-card sp-mono-topic" data-step="topic rounds"><span class="eyebrow">Topic of the day</span><h2 lang="en">${esc(tp.en)}</h2><p class="muted">${esc(tp.ru)}</p><p><b>Grammar to help:</b> <span lang="en">${esc(tp.hook)}</span>${unit && Study.isLessonDay(t.date) ? ` · and the unit of the day: Unit ${unit} <span lang="en">${esc(unitTitle)}</span>` : ''}</p><ul class="sp-mono-q">${tp.q.map((q) => `<li lang="en">${esc(q)}</li>`).join('')}</ul>
              <div class="actions"><button class="btn small ghost sp-topic-next" type="button"${mo.rounds.length ? ' disabled title="The topic is locked after the first round"' : ''}>Another topic</button></div>
              ${t.optional ? `<details class="small"><summary>Video optional — not part of the 10 minutes</summary><div class="sp-links">${t.optional.map(([u, n, l]) => `${ext(u, n)}${l ? `<small>${esc(l)}</small>` : ''}`).join('')}</div><p class="muted">You can retell a video as your topic: who the people were, what they talked about, what stuck.</p></details>` : ''}</section>
            ${monoModelCard(ti, 'topic rounds')}
            <section class="sp-card" data-step="rounds"><span class="eyebrow">Three rounds, the same content</span><h2>4 → 3 → 2 minutes</h2>${h.SR ? '<p class="muted small">Press Start and talk. The text writes itself, and words per minute are counted at the end of the round. Speak at full voice, don’t stop.</p>' : '<p class="muted small">This browser can’t recognise speech — the timer and recording work, but words per minute won’t be counted. Chrome has recognition.</p>'}
              <div class="sp-rounds">${S.MONO_ROUNDS.map((sec, i) => { const r = mo.rounds[i], v = S.wpm(r); return `<div class="sp-round${r && r.sec ? ' is-done' : ''}" data-round="${i}"><header><b>Round ${i + 1}</b><span>${sec / 60} min</span></header><div class="sp-round-clock">${r && r.sec ? (v ? `<b>${v}</b><small>wpm</small>` : `<b>${Math.round(r.sec / 60 * 10) / 10}</b><small>min</small>`) : `<b>${sec / 60}:00</b><small>not started</small>`}</div><button class="btn small ${r && r.sec ? 'ghost' : 'primary'} sp-round-go" type="button">${r && r.sec ? 'Restart' : 'Start'}</button><p class="sp-round-text" lang="en">${r && r.text ? esc(r.text.slice(0, 400)) + (r.text.length > 400 ? '…' : '') : ''}</p></div>`; }).join('')}</div>
              ${recorderBlock('Record audio (optional)')}</section>
            <section class="sp-card" data-step="rounds"><span class="eyebrow">Last round review</span><div class="sp-mono-out" aria-live="polite"></div>
              <div class="sp-ai-host"><h4>AI review of the last round</h4><p class="muted small">Sends only the recognised text of your last round. Usually well under 1 ₽.</p></div>
              <ul class="sp-errs">${mo.errors.map((e) => `<li class="c-${e.cat}"><span class="sp-dot c-${e.cat}"></span><div><s lang="en">${esc(e.said)}</s> → <b lang="en">${esc(e.fix)}</b></div><small>${esc(P.ERROR_CATS[e.cat])}</small></li>`).join('')}</ul>
              <form class="sp-err-form sp-mono-err"><input name="said" lang="en" placeholder="What you said" aria-label="What you said"><input name="fix" lang="en" required placeholder="Correct version" aria-label="Correct version"><input name="ru" placeholder="In Russian" aria-label="In Russian"><select name="cat" aria-label="Type">${Object.entries(P.ERROR_CATS).map(([kk, v]) => `<option value="${kk}">${esc(v)}</option>`).join('')}</select><button class="btn small primary" type="submit">To the deck</button></form><p class="small muted">Noticed a mistake yourself? Write it down. It comes back as a card on Monday along with conversation mistakes.</p></section>
            ${hist.length ? `<section class="sp-card" data-step="extra"><span class="eyebrow">Fluency by day</span><h2>Words per minute, last round</h2><div class="sp-wpm">${hist.map((r) => `<div><i style="height:${Math.min(100, r.wpm / 1.6)}%"></i><b>${r.wpm}</b><small>${esc(short(r.day))}</small></div>`).join('')}</div><p class="small muted">Guide: 80–100 — slow but connected; 110–130 — a confident conversational pace.</p></section>` : ''}
            ${methodAside(m)}</div>`;
        },
        wire: (t, w, body) => {
          const nt = $('.sp-topic-next', body);
          nt.onclick = () => { set((s) => S.setMono(s, t.date, { topic: (S.monoTopic(s, t.date) + 1) % P.MONO_TOPICS.length })); h.rerender(); };
          const out = $('.sp-mono-out', body), mo = () => S.mono(state, t.date);
          const addErr = (e) => { set((s) => S.addMonoError(s, t.date, e)); h.rerender(); toast('Mistake added to Monday’s deck'); };
          const showAnalysis = () => {
            const last = mo().rounds.filter((r) => r.text).pop();
            if (!last) { out.innerHTML = '<p class="muted small">Appears after a round with recognised text.</p>'; return; }
            const a = S.analyze(last.text), f = a.fillers.reduce((n, x) => n + x[1], 0), vs = mo().rounds.map(S.wpm);
            out.innerHTML = `<div class="sp-stats sp-mini"><div><b>${S.wpm(last) || '—'}</b><span>words per minute</span></div><div><b>${a.words}</b><span>words</span></div><div><b>${f}</b><span>filler words</span></div><div><b>${vs.filter(Boolean).length > 1 ? (vs.filter(Boolean).pop() - vs.filter(Boolean)[0] >= 0 ? '+' : '') + (vs.filter(Boolean).pop() - vs.filter(Boolean)[0]) : '—'}</b><span>pace: last round vs first</span></div></div>
              ${a.fillers.length ? `<p>Fillers: ${a.fillers.map(([x, n]) => `<span class="sp-tag" lang="en">${esc(x)} ×${n}</span>`).join(' ')}</p>` : ''}
              ${a.repeated.length ? `<p>You repeat: ${a.repeated.map(([x, n]) => `<span class="sp-tag" lang="en">${esc(x)} ×${n}</span>`).join(' ')}</p>` : ''}
              ${a.flags.length ? `<ul class="sp-flags">${a.flags.map((fl, i) => `<li><p lang="en">«${esc(fl.sentence)}»</p><p><s lang="en">${esc(fl.wrong)}</s> → <b lang="en">${esc(fl.right)}</b> <small>${esc(fl.why)}</small></p><button class="btn small" type="button" data-flag="${i}">+ To the deck</button></li>`).join('')}</ul>` : '<p class="muted small">No typical mistakes from the database found. Recognition “fixes” some mistakes by itself, so listen to the recording and write what you notice below.</p>'}`;
            $$('[data-flag]', out).forEach((b) => { b.onclick = () => { const fl = a.flags[+b.dataset.flag]; addErr({ said: fl.sentence, fix: fl.right, ru: P.COMMON_ERRORS[fl.i].ru, cat: fl.cat, note: fl.why }); }; });
          };
          showAnalysis();
          const lastText = () => ((mo().rounds.filter((r) => r.text).pop() || {}).text || '').slice(0, 4000);
          if (h.aiAttach) aiAttachHeld($('.sp-ai-host', body), 'mono:' + t.date, lastText, (corrections) => aiImport($('.sp-ai-host', body), corrections, addErr, 'monologue'), 'Speech-to-text of my own 2-4 minute monologue on the topic "' + P.MONO_TOPICS[S.monoTopic(state, t.date)].en + '" (no punctuation, ignore fillers and recognition glitches). Find the 3-5 most important grammar and word-choice mistakes typical for a Russian speaker at B1, quote the original fragment and give a natural spoken correction. In "revised", give my monologue rewritten as natural B1 spoken English, keeping my content.');
          const f = $('.sp-mono-err', body);
          f.onsubmit = (e) => { e.preventDefault(); addErr({ said: f.elements.said.value, fix: f.elements.fix.value, ru: f.elements.ru.value, cat: f.elements.cat.value }); };
          // One active round at a time: countdown + continuous recognition, restarted if the browser ends it on a pause.
          const Rec = root.SpeechRecognition || root.webkitSpeechRecognition;
          let active = null;
          const finish = (save = true) => {
            if (!active) return;
            const a = active; active = null;
            clearInterval(a.tick); a.stopRec();
            const sec = Math.round((Date.now() - a.start) / 1000);
            if (save && sec >= 5) { set((s) => S.setRound(s, t.date, a.i, sec, a.text())); toast(`Round ${a.i + 1} recorded`); }
            h.rerender();
          };
          cleanups.push(() => finish(false));
          $$('.sp-round', body).forEach((el) => {
            const i = +el.dataset.round, limit = S.MONO_ROUNDS[i], btn = $('.sp-round-go', el), clock = $('.sp-round-clock', el), txt = $('.sp-round-text', el);
            btn.onclick = () => {
              if (active && active.i === i) return finish(true);
              if (active) finish(true);
              let finals = '', interim = '', rec = null, live = true;
              const start = Date.now();
              const startRec = () => {
                if (!Rec || !live) return;
                rec = new Rec(); rec.lang = h.lang ? h.lang() : 'en-US'; rec.continuous = true; rec.interimResults = true;
                rec.onresult = (e) => { interim = ''; for (let j = e.resultIndex; j < e.results.length; j++) { if (e.results[j].isFinal) finals += ' ' + e.results[j][0].transcript; else interim += ' ' + e.results[j][0].transcript; } txt.textContent = (finals + interim).trim().split(/\s+/).slice(-60).join(' '); };
                rec.onerror = (e) => { if (e.error === 'not-allowed') { toast('No microphone access — the round runs without recognition'); live = false; } };
                rec.onend = () => { if (live && active && active.i === i) { try { startRec(); } catch (err) { /* ignore */ } } };
                try { rec.start(); } catch (err) { /* ignore */ }
              };
              active = { i, start, text: () => (finals + ' ' + interim).trim(), stopRec: () => { live = false; if (rec) try { rec.stop(); } catch (err) { /* ignore */ } } };
              startRec();
              el.classList.add('is-live'); btn.textContent = 'Stop'; btn.className = 'btn small primary sp-round-go';
              const draw = () => { const left = Math.max(0, limit - Math.round((Date.now() - start) / 1000)); clock.innerHTML = `<b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b><small>${Rec ? 'talk — listening' : 'talk'}</small>`; if (!left) finish(true); };
              active.tick = setInterval(draw, 500); draw();
            };
          });
        }
      },
      errors: {
        html: (t) => {
          const last = S.lastTalkBefore(state, t.date), unused = phrases().filter((p) => !p.used).slice(0, 10);
          return `<div class="sp-work"><section class="sp-card" data-step="deck"><span class="eyebrow">${last ? 'Review ' + short(last) : 'No mistakes of your own yet'}</span><h2>Translate from Russian aloud, then type it</h2><p class="muted small">${last ? 'Cards from your reviews and monologues. Wrong — it comes back tomorrow; right — after 3, 7, 14 days.' : 'No review entered yet — the deck uses typical Russian speakers’ mistakes. Enter your review in Sunday’s task and your own sentences will appear here.'}</p><div class="sp-drill-host"></div></section>
            <section class="sp-card" data-step="bank"><span class="eyebrow">Phrase bank</span><h2>Read aloud the ones you haven’t used in conversation yet</h2>${unused.length ? `<ul class="sp-bank-list">${unused.map((p) => `<li><div><b lang="en">${esc(p.phrase)}</b><span>${esc(p.meaning === '—' ? '' : p.meaning)}</span></div>${sayBtns(p.phrase, '')}</li>`).join('')}</ul>` : '<p class="muted">All phrases have been used — a great sign.</p>'}</section></div>`;
        },
        wire: (t, w, body) => drillErrors($('.sp-drill-host', body), today())
      },
      repeatWeek: {
        html: (t, w, m) => {
          const pw = weekOfFri(t.date);
          if (!pw) return '';
          return `<div class="sp-work"><section class="sp-card" data-step="memory check"><span class="eyebrow">Last week’s text</span><h2>${esc(pw.title)}</h2><p class="muted small">From memory first — no hints. Then open the Russian retelling, and the original last.</p>${recorderBlock('Record from memory')}
            <details><summary>My Russian retelling</summary>${note('retell:w' + pw.n) ? `<p class="sp-retell">${esc(note('retell:w' + pw.n))}</p>` : '<p class="muted small">No retelling — reconstruct the text from the original.</p>'}</details>
            <details><summary>The original</summary><p>${ext(pw.url, pw.title)}</p></details>${noteBox('weak:w' + pw.n, 'Weak spots: what you forgot', { rows: 3, lang: 'en' })}</section>
            ${packOf(pw) ? modelCard(packOf(pw), 'video', 'Last week’s model text · speak along') : `<section class="sp-card" data-step="video"><span class="eyebrow">Speak along</span><h2>Speak along with last week’s video</h2><p>${ext(pw.video.url, pw.video.title)} — or any engVid video from past weeks.</p></section>`}${DIAGRAMS.curve()}</div>`;
        },
        wire: (t, w, body) => wirePack(packOf(weekOfFri(t.date)), body)
      },
      repeatAll: {
        html: (t) => {
          const ws = P.WEEKS.filter((w) => w.final === t.date);
          return `<div class="sp-work">${DIAGRAMS.curve()}${ws.map((w) => `<section class="sp-card" data-step="texts"><span class="eyebrow">Week ${w.n} · final review</span><h2>${ext(w.url, w.title)}</h2>${checklist('final:' + t.date + ':' + w.n, ['Said it from memory', 'Compared with the original', 'Said the forgotten parts again'], 'is-simple')}${note('weak:w' + w.n) ? `<p class="small"><b>Earlier weak spots:</b> ${esc(note('weak:w' + w.n))}</p>` : ''}${note('retell:w' + w.n) ? `<details><summary>My Russian retelling</summary><p class="sp-retell">${esc(note('retell:w' + w.n))}</p></details>` : ''}</section>`).join('')}<section class="sp-card" data-step="texts">${recorderBlock()}</section></div>`;
        }
      },
      final: {
        html: (t) => {
          const first = S.talk(state, P.TALKS[0]), stats = S.errorStats(state);
          return `<div class="sp-work"><section class="sp-card" data-step="record"><span class="eyebrow">Final recording</span><h2>2–3 minutes about yourself or the month</h2><p class="muted small">No preparation. Lean on the five story parts: opening, main point, opinion, plans, question.</p><div class="sp-storybar">${P.STORY.parts.map((p) => `<span style="flex:${p.sec}"><b>${esc(p.title)}</b></span>`).join('')}</div>${recorderBlock('Record the final')}</section>
            <section class="sp-card" data-step="compare"><span class="eyebrow">Compare with 29 November</span>${first.stumbles.filter(Boolean).length ? `<p><b>Back then you stumbled on:</b> ${first.stumbles.filter(Boolean).map((s) => `<span lang="en">${esc(s)}</span>`).join(' · ')}</p>` : '<p class="muted small">The first recording wasn’t entered — compare from memory.</p>'}${stats.length > 1 ? `<p class="small">Mistakes in reviews: ${stats.map((r) => r.errors).join(' → ')}</p>` : ''}${checklist('compare', ['Pauses got shorter', 'I use linkers instead of “um”', 'I build questions correctly first time', 'Stress in long words is right', 'I talk longer without stopping'], 'is-simple')}${noteBox('final:reflection', 'What got better, where I still stumble', { rows: 4 })}</section></div>`;
        }
      },
      // ---------- one session a day (from 8 December) ----------
      sGrammar: session((t) => {
        const pw = packWeek(t.date), pk = pw && PACKS[pw.n], closed = h.grammar.closed(t.date), n = closed || h.grammar.planned(t.date), sk = 'sp:' + t.id + ':own';
        const targets = pw ? weekTargets(pw) : [];
        return {
          html: `<div class="sp-work">${warmCard(t)}
            <div class="sp-murphy-unit" data-step="unit">${t.date === today() && !closed ? h.grammar.todayPlan() : `<section class="sp-card">${murphyLine(t)}${closed ? '<p class="small">Unit closed in Grammar in Use — this step is counted automatically.</p>' : '<p class="small muted">The unit is chosen in Grammar in Use on the day itself.</p>'}</section>`}</div>
            ${speakCard(sk, 'own', { title: `Use it${n ? ' · Unit ' + n : ''}${pk ? ' · ' + pk.topic : ''}`, prompt: `<h2>4–5 sentences with ${n ? `«<span lang="en">${esc(h.grammar.title(n))}</span>»` : 'today’s grammar'}</h2>${pk ? `<p class="small">About the week’s topic: <b lang="en">${esc(pk.topic)}</b>. Ideas:</p>${questionsBlock(pk)}` : ''}`, lead: 'Press Start speaking and talk; the text writes itself. A phrase of the week or two is a bonus.', targets, goals: { sentences: 4 } })}
            ${P.METHODS.grammar ? methodAside(P.METHODS.grammar) : ''}</div>`,
          speak: { sk, targets, goals: { sentences: 4 }, aiTask: `My spoken sentences practising the grammar of Murphy unit${n ? ' ' + n + ' "' + h.grammar.title(n) + '"' : ''}. Say whether each sentence uses that grammar correctly; fix the mistakes (kind error), suggest more natural wording (kind style). In "followUp", give 3 more example sentences with this grammar about ${pk ? pk.topic : 'everyday life'}, each with a Russian translation.` }
        };
      }),
      sLearn: session((t, w) => {
        const pw = packWeek(t.date), pk = PACKS[pw.n];
        return {
          html: `<div class="sp-work">${warmCard(t)}
            ${modelCard(pk, 'listen echo', 'Model dialogue · ' + pk.topic)}
            ${phraseCard(pk, 'learn', 'The phrases of the week · listen, say, keep')}
            ${recallCard('rc:' + t.id + ':learn', 'learn', 'Check · the phrases of the week', 'Every phrase of the week, Russian → English. What you get right counts as learned; the rest returns in the warm-ups.', () => pk.phrases.map(phraseItem(pw.n)))}
            ${methodAside(P.METHODS.shadow)}</div>`,
          wire: (body) => wirePack(pk, body)
        };
      }),
      sRetell: session((t) => {
        const pw = packWeek(t.date), pk = PACKS[pw.n], sk = 'sp:' + t.id + ':retell', targets = weekTargets(pw);
        return {
          html: `<div class="sp-work">${warmCard(t)}
            ${modelCard(pk, 'listen', 'Model dialogue · listen once more')}
            <section class="sp-card" data-step="retell"><span class="eyebrow">Russian plan</span><h2>Retell this in English</h2>${planBlock(pk)}<details><summary>Peek at the phrases of the week</summary><ul class="sp-pack-list">${pk.phrases.map(([en, ru]) => `<li><div><b lang="en">${esc(en)}</b><span>${esc(ru)}</span></div></li>`).join('')}</ul></details></section>
            ${speakCard(sk, 'retell', { title: 'Your retelling', lead: 'Start speaking and retell it from the plan above. Then Check: it counts the phrases of the week you used.', targets, goals: { phrases: 5, words: 80 } })}
            ${fixCard(t, sk, targets)}
            ${methodAside(P.METHODS.translate)}</div>`,
          speak: { sk, targets, goals: { phrases: 5, words: 80 }, aiTask: 'My spoken English retelling (speech-to-text, ignore punctuation) of this Russian plan: «' + pk.retell.slice(0, 1200) + '». Find 3-5 places where my English is wrong (kind error) or clearly less natural (kind style); quote my fragment and give a better B1 version. In "revised", my retelling improved. In "followUp", 3 phrases worth adding, each with a Russian translation.' },
          wire: (body) => wirePack(pk, body)
        };
      }),
      sRehearse: session((t) => {
        const pw = packWeek(t.date), pk = PACKS[pw.n], sk = 'sp:' + t.id + ':speak', targets = weekTargets(pw);
        return {
          html: `<div class="sp-work">${warmCard(t)}
            ${speakCard(sk, 'speak', { title: 'Rehearsal for the conversation · about 3 minutes', prompt: `${topicHead(pk, pw)}${questionsBlock(pk)}`, lead: 'No preparation. Start speaking and answer the questions one after another, like in a conversation. Then Check.', targets, goals: { words: 150, phrases: 5 } })}
            ${fixCard(t, sk, targets)}
            ${methodAside(P.METHODS.monologue)}</div>`,
          speak: { sk, targets, goals: { words: 150, phrases: 5 }, aiTask: 'Speech-to-text of my own 3-minute spoken answer to questions about "' + pk.topic + '". Find the 3-5 most important mistakes (kind error) and less natural wordings (kind style). In "revised", a better version of my answer, still B1. In "followUp", 3 follow-up questions a partner might ask me, each with a Russian translation.' }
        };
      }),
      sReview: session((t) => {
        const past = P.WEEKS.filter((x) => PACKS[x.n] && x.to < t.date), pw = past.length ? past[(Study.date(t.date).getDate()) % past.length] : packWeek(t.date), pk = PACKS[pw.n];
        const sk = 'sp:' + t.id + ':speak', targets = weekTargets(pw);
        return {
          html: `<div class="sp-work">${recallCard('rc:' + t.id + ':warm', 'warm', 'Warm-up · everything not nailed yet', 'All the phrases you haven’t got right yet, plus your mistakes. Say each one, then Check.', () => warmPool(t.date, 12, true))}
            ${speakCard(sk, 'speak', { title: 'A past topic', prompt: `${topicHead(pk, pw)}${questionsBlock(pk)}`, lead: 'Answer the questions aloud. Then Check — which of that week’s phrases are still yours.', targets, goals: { words: 100, phrases: 4 } })}
            ${fixCard(t, sk, targets)}
            ${DIAGRAMS.curve()}</div>`,
          speak: { sk, targets, goals: { words: 100, phrases: 4 } }
        };
      }),
      sTalk: {
        html: (t, w, m) => {
          const pw = packWeek(t.date), pk = pw && PACKS[pw.n];
          const weekCard = pk ? `<section class="sp-card" data-step="before call"><span class="eyebrow">Today’s topic · week ${pw.n}</span><h2 lang="en">${esc(pk.topic)}</h2>${questionsBlock(pk)}<h3>Your phrases of the week</h3><ul class="sp-pack-list">${pk.phrases.map(([en, ru], i) => `<li class="${mastered(pw.n).includes(i) ? 'is-mastered' : ''}"><div><b lang="en">${esc(en)}</b><span>${esc(ru)}</span></div>${mastered(pw.n).includes(i) ? `<small>${icon('check')} learned</small>` : ''}</li>`).join('')}</ul></section>` : '';
          const inner = (x) => x.trim().replace(/^<div class="sp-work">/, '').replace(/<\/div>$/, '');
          return '<div class="sp-work">' + weekCard + inner(WORKOUTS.talk.html(t, w, m)) + inner(WORKOUTS.debrief.html(t, w, m)) + '</div>';
        },
        wire: (t, w, body) => { WORKOUTS.talk.wire(t, w, body); WORKOUTS.debrief.wire(t, w, body); },
        askCtx: (t) => WORKOUTS.talk.askCtx(t)
      },
      january: { html: () => `<div class="sp-work"><div data-step="pick">${januaryTab()}</div></div>` }
    };

    // ---------- standalone drills ----------
    function drillPage(kind) {
      cleanup();
      const map = { shadow: ['Phrase shadowing', 'Rhythm, stress and linking: echo → overlap → mic check.', drillShadow], stress: ['Word stress', 'Long words and noun/verb pairs with different stress.', drillStress], translate: ['Translation from Russian', 'Short sentences with typical traps and a link to the Murphy unit.', drillTranslate], errors: ['My mistakes', 'Cards from conversation reviews; without a review — typical Russian speakers’ mistakes.', (el) => drillErrors(el, today())] }[kind];
      if (!map) return go('#/today');
      app.innerHTML = `<div class="sp-page page-narrow"><div class="crumbs"><a href="#/today">Today</a> / Trainers</div><span class="eyebrow">Trainer</span><h1>${esc(map[0])}</h1><p class="page-intro">${esc(map[1])}</p><nav class="sp-tabs">${[['shadow', 'Shadowing'], ['stress', 'Word stress'], ['translate', 'Translation'], ['errors', 'Mistakes']].map(([id, l]) => `<a href="#/drill/${id}"${id === kind ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav><section class="sp-card"><div class="sp-drill-host"></div></section></div>`;
      map[2]($('.sp-drill-host', app), kind === 'shadow' ? 10 : 8);
    }

    // One-time merge of marks from the old tracker if it was opened from the same origin.
    function migrateLegacy() {
      if (state.imported) return;
      const weeks = [];
      try { for (let n = 1; n <= 6; n++) { const v = localStorage.getItem('english-plan-v2-w' + n); if (v) weeks.push(JSON.parse(v)); } } catch (e) { /* ignore */ }
      let old = [];
      try { old = JSON.parse(localStorage.getItem('english-phrases-v1') || '[]'); } catch (e) { old = []; }
      if (!weeks.length && !(Array.isArray(old) && old.length)) return;
      const r = S.importLegacy(state, weeks); state = r.state; save();
      (Array.isArray(old) ? old : []).forEach((p) => { if (p && p.en && !phrases().some((x) => x.phrase.toLowerCase() === String(p.en).toLowerCase())) h.phrases.add({ en: String(p.en), ru: String(p.ru || ''), src: String(p.src || 'from tracker'), used: !!p.used, created: +p.created || Date.now() }); });
      if (r.tasks) setTimeout(() => toast(`Imported from the old tracker: ${r.tasks} ticks`), 400);
    }
    migrateLegacy();

    return { todayPage, planPage, doPage, drillPage, bankPanel, cleanup, isDone: (id) => S.isDone(state, S.task(id), ctx), todayProgress: () => S.dayProgress(state, today(), ctx) };
  };
})(window);
