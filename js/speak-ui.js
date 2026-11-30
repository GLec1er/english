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
    const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
    const long = (d) => dateLabel(d, { weekday: 'long', day: 'numeric', month: 'long' });
    const short = (d) => dateLabel(d, { day: 'numeric', month: 'short' });
    const k = (t) => 'k-' + t.kind;
    const ext = (url, text) => `<a class="sp-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}<span aria-hidden="true"> ↗</span></a>`;
    const sayBtns = (text, label = 'Слушать') => `<span class="sp-say"><button class="btn small" type="button" data-say="${esc(text)}">${icon('play')} ${label}</button><button class="btn small ghost" type="button" data-say-slow="${esc(text)}" aria-label="Медленно">${icon('slow')}</button></span>`;
    const note = (key) => state.notes[key] || '';
    const checked = (key, i) => (state.checks[key] || []).includes(i);
    const phrases = () => h.phrases.list().slice().sort((a, b) => (b.created || 0) - (a.created || 0));
    function ring(pct, label, sub, size = 132) {
      const r = 52, c = 2 * Math.PI * r;
      return `<div class="sp-ring" style="--size:${size}px" role="img" aria-label="${esc(label + ' ' + sub)}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="${r}"/><circle class="fg" cx="60" cy="60" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}"/></svg><div><b>${esc(label)}</b><span>${esc(sub)}</span></div></div>`;
    }
    function weekLabelOf(d) { const w = S.weekOf(d); return w ? (w.n === 6 ? 'итоговые дни' : `неделя ${w.n} из 6`) : ''; }

    // Delegated controls that work on every speaking page.
    app.addEventListener('click', (e) => {
      const say = e.target.closest('[data-say],[data-say-slow]');
      if (say && app.contains(say)) { h.speak(say.dataset.say || say.dataset.saySlow, say.dataset.saySlow ? 0.65 : undefined); return; }
      const tg = e.target.closest('[data-task-toggle]');
      if (tg && app.contains(tg)) {
        const id = tg.dataset.taskToggle, t = S.task(id);
        const wasComplete = S.dayProgress(state, t.date, ctx).complete;
        const on = !S.isDone(state, t, ctx);
        if (!on && t.type === 'murphy' && ctx.grammarClosed(t.date)) { toast('Murphy засчитан по закрытому юниту в Grammar in Use'); return; }
        set((s) => S.setDone(s, id, on));
        if (!wasComplete && S.dayProgress(state, t.date, ctx).complete) { confetti(); toast('День плана закрыт. Отличная работа!'); }
        else if (on) toast('«' + t.name + '» — готово');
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
    function timer(el, minutes, phases) {
      if (!el) return;
      const total = minutes * 60;
      let left = total, run = null;
      el.innerHTML = `<div class="sp-timer"><div class="sp-timer-face"><b class="sp-time">${fmt(left)}</b><span>${minutes} мин по плану</span></div><div class="sp-timer-bar"><i></i></div>${phases ? `<ol class="sp-phases">${phases.map((p) => `<li style="flex:${p.min}"><b>${esc(p.title)}</b><span>${esc(p.t)} мин</span></li>`).join('')}</ol>` : ''}<div class="sp-timer-ctrl"><button class="btn small primary sp-go" type="button">${icon('play')} Старт</button><button class="btn small ghost sp-reset" type="button">Сбросить</button></div></div>`;
      const time = $('.sp-time', el), bar = $('.sp-timer-bar i', el), btn = $('.sp-go', el);
      function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
      function draw() {
        time.textContent = fmt(left); bar.style.width = ((total - left) / total * 100) + '%';
        if (phases) { let acc = 0; const pass = (total - left) / 60; $$('.sp-phases li', el).forEach((li, i) => { const from = acc; acc += phases[i].min; li.classList.toggle('is-now', run && pass >= from && pass < acc); li.classList.toggle('is-past', pass >= acc); }); }
      }
      function stop() { clearInterval(run); run = null; btn.innerHTML = `${icon('play')} ${left < total ? 'Дальше' : 'Старт'}`; draw(); }
      btn.onclick = () => {
        if (run) return stop();
        run = setInterval(() => { left = Math.max(0, left - 1); draw(); if (!left) { stop(); toast('Время вышло — можно отметить задание'); } }, 1000);
        btn.innerHTML = 'Пауза'; draw();
      };
      $('.sp-reset', el).onclick = () => { clearInterval(run); run = null; left = total; stop(); };
      cleanups.push(() => clearInterval(run));
      draw();
    }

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
        ta.oninput = () => { clearTimeout(t); t = setTimeout(() => { set((s) => S.setNote(s, ta.dataset.note, ta.value)); const m = ta.parentElement.querySelector('.sp-saved'); if (m) m.textContent = 'Сохранено'; }, 400); };
        cleanups.push(() => { if (t) { clearTimeout(t); set((s) => S.setNote(s, ta.dataset.note, ta.value)); } });
      });
    }
    function recorderBlock(label = 'Записать себя') {
      return `<div class="sp-rec"><button class="btn sp-rec-btn" type="button">${icon('speak')} ${esc(label)}</button><div class="sp-rec-out"></div><small class="muted">Запись живёт только на этой странице. Нужна надолго — скачай файл.</small></div>`;
    }
    function wireRecorders(root2 = app) { $$('.sp-rec', root2).forEach((b) => h.wireRecorder($('.sp-rec-btn', b), $('.sp-rec-out', b))); }
    // Speech check: recognise what was said and show which words of the target were missed.
    function micBtn(target) { return h.SR ? `<button class="btn small sp-mic" type="button" data-target="${esc(target)}">${icon('speak')} Сказать</button>` : ''; }
    function wireMics(root2 = app, onResult) {
      $$('.sp-mic', root2).forEach((btn) => {
        btn.onclick = () => {
          const target = btn.dataset.target;
          let out = btn.parentElement.querySelector('.sp-heard');
          if (!out) { out = document.createElement('div'); out.className = 'sp-heard'; btn.parentElement.appendChild(out); }
          h.listen((alts) => {
            const best = alts.map((a) => ({ a, d: h.wordDiff(target, a) })).sort((x, y) => y.d.ratio - x.d.ratio)[0];
            const pct = Math.round(best.d.ratio * 100);
            out.innerHTML = `<p class="sp-diff">${best.d.html}</p><p class="small ${pct >= 85 ? 'sp-good' : 'muted'}">Распознано: «${esc(best.a)}» · совпадение ${pct}%${pct >= 85 ? ' — отлично' : ' — повтори медленнее, выделенные слова не прозвучали'}</p>`;
            if (onResult) onResult(target, pct);
          }, (on) => { btn.classList.toggle('on', on); btn.innerHTML = on ? 'Слушаю…' : `${icon('speak')} Сказать`; });
        };
      });
    }
    function wireAll() { wireChecklists(); wireNotes(); wireRecorders(); wireMics(); }

    // ---------- visuals ----------
    function tube(todayKey) {
      const pd = S.planDay(todayKey), f = Math.min(1, Math.max(0, (pd.n - 1) / (pd.total - 1)));
      const st = P.WEEKS.map((w) => ({ d: w.from < P.START ? P.START : w.from, t: w.n === 6 ? 'Итоги' : 'Неделя ' + w.n })).concat([{ d: P.END, t: 'Финиш' }]);
      const pos = (d) => (Study.date(d) - Study.date(P.START)) / ((Study.date(P.END) - Study.date(P.START)) || 1);
      return `<div class="sp-tube" role="img" aria-label="${pd.before ? 'План ещё не начался' : pd.after ? 'План завершён' : `День ${pd.n} из ${pd.total}`}"><div class="sp-tube-line"><i style="width:${f * 100}%"></i></div>${st.map((x) => `<span class="sp-station${x.d <= todayKey ? ' is-past' : ''}" style="left:${pos(x.d) * 100}%"><b>${esc(x.t)}</b><small>${short(x.d)}</small></span>`).join('')}${!pd.before && !pd.after ? `<span class="sp-you" style="left:${f * 100}%"><b>ты здесь</b><small>день ${pd.n} из ${pd.total}</small></span>` : ''}</div>`;
    }
    const DIAGRAMS = {
      fluency: () => `<figure class="sp-fig sp-432"><div><i style="--w:100%"></i><b>4 мин</b><span>ищешь слова</span></div><div><i style="--w:75%"></i><b>3 мин</b><span>то же, плотнее</span></div><div><i style="--w:50%"></i><b>2 мин</b><span>быстро и связно</span></div><figcaption>Одно и то же содержание трижды, каждый раз меньше времени: мозг перестаёт искать слова и начинает их выдавать.</figcaption></figure>`,
      cycle: () => `<figure class="sp-fig sp-cycle"><ol><li><b>EN</b><span>текст</span></li><li><b>RU</b><span>свой пересказ</span></li><li><b>EN</b><span>вслух, без текста</span></li><li><b>≠</b><span>сверка: 3 отличия</span></li></ol><figcaption>Круг обратного перевода: каждое отличие от оригинала — готовая фраза, которой у тебя не было.</figcaption></figure>`,
      lanes: () => `<figure class="sp-fig sp-lanes"><div class="lane"><b>Диктор</b><span class="bar s1">I've been learning</span><span class="gap"></span><span class="bar s2">English for a while</span></div><div class="lane"><b>1 · Эхо</b><span class="gap"></span><span class="bar you s1">I've been learning</span><span class="gap"></span></div><div class="lane"><b>2 · С текстом</b><span class="bar you s1 sync">I've been learning</span><span class="gap"></span><span class="bar you s2 sync">English for a while</span></div><div class="lane"><b>3 · Тень</b><span class="lag"></span><span class="bar you s1">I've been learning</span><span class="bar you s2">English for a while</span></div><figcaption>От повтора с паузой к «тени» с отставанием в полслова. Цель — ритм, а не идеальные слова.</figcaption></figure>`,
      murphy: () => `<figure class="sp-fig sp-flow"><ol><li>Книга</li><li>Упражнения</li><li>Экзамен 80%</li><li>Своя речь</li></ol><figcaption>Юнит по пн, ср, пт. Последний шаг превращает правило в твою фразу.</figcaption></figure>`,
      curve: () => {
        const pts = [[0, 100], [60, 40], [60, 100], [150, 62], [150, 100], [300, 78], [300, 100], [560, 88]];
        const path = 'M ' + pts.map(([x, y]) => `${x + 20} ${120 - y}`).join(' L ');
        return `<figure class="sp-fig sp-curve"><svg viewBox="0 0 600 140" role="img" aria-label="Кривая забывания с повторами"><path class="sp-curve-line" d="${path}"/>${[[20, 'Вт'], [80, 'Сб'], [170, 'Пт+1'], [320, 'Итог']].map(([x, t]) => `<g><line x1="${x}" x2="${x}" y1="10" y2="125" class="sp-curve-tick"/><text x="${x + 4}" y="136">${t}</text></g>`).join('')}</svg><figcaption>Каждый повтор возвращает текст в память — и после каждого он забывается медленнее.</figcaption></figure>`;
      },
      chunks: () => `<figure class="sp-fig sp-chunks"><div><span class="bad">stubborn</span><span class="good">I'm a bit of a night owl.</span></div><figcaption>Бери фразу целиком — её можно сказать завтра, не собирая из слов.</figcaption></figure>`,
      talk: () => `<figure class="sp-fig sp-phasebar">${P.TALK_PHASES.map((p) => `<span style="flex:${p.min}"><b>${esc(p.title)}</b><small>${p.t}′</small></span>`).join('')}<figcaption>Час разговора по фазам: от small talk к мнениям.</figcaption></figure>`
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
      el.innerHTML = `<div class="sp-drill sp-shadow-drill"><div class="sp-drill-head"><b>Тренажёр shadowing</b><div class="sp-seg" role="group" aria-label="Режим"><button type="button" data-mode="echo" aria-pressed="true">Эхо</button><button type="button" data-mode="overlap" aria-pressed="false">Наложение</button></div><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        const l = set2[pos];
        $('.sp-count', el).textContent = `${pos + 1} / ${set2.length}`;
        body.innerHTML = `<p class="sp-rhythm" lang="en">${rhythm(l.mark)}</p><p class="sp-line-ru">${esc(l.ru)}</p><p class="sp-tip">${icon('volume')} ${esc(l.tip)}</p>
          <div class="actions"><button class="btn primary sp-play" type="button">${icon('play')} ${mode === 'echo' ? 'Послушать и повторить' : 'Говорить вместе'}</button>${micBtn(l.en)}<button class="btn ghost sp-next" type="button">${pos + 1 < set2.length ? 'Следующая →' : 'Сначала'}</button></div><div class="sp-countdown" aria-live="polite"></div>`;
        $('.sp-play', body).onclick = () => {
          const cd = $('.sp-countdown', body);
          h.speak(l.en, mode === 'echo' ? undefined : 0.75);
          if (mode === 'echo') {
            const wait = Math.max(2, Math.round(l.en.split(' ').length * 0.45));
            let n = wait + 2; cd.textContent = '';
            const t = setInterval(() => { n--; cd.innerHTML = n > wait ? 'Слушай…' : n > 0 ? `<b>Твоя очередь</b> · ${n}` : 'Ещё раз или дальше'; if (n <= 0) clearInterval(t); }, 1000);
            cleanups.push(() => clearInterval(t));
          } else cd.innerHTML = '<b>Говори одновременно</b>, глядя на крупные кружки — это ударные слоги.';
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
      el.innerHTML = `<div class="sp-drill"><div class="sp-drill-head"><b>Где ударение?</b><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        if (pos >= words.length) {
          body.innerHTML = `<p class="sp-score"><b>${score} / ${words.length}</b> с первого раза.</p><h4>Одно слово — два ударения</h4><p class="muted small">Существительное — ударение на первом слоге, глагол — на втором.</p><div class="sp-pairs">${P.STRESS_PAIRS.map((p) => `<div class="sp-pair"><div><span class="sp-pos">сущ.</span><b lang="en">${esc(p.noun)}</b><small lang="en">${esc(p.n)}</small>${sayBtns(p.n, '')}</div><div><span class="sp-pos">гл.</span><b lang="en">${esc(p.verb)}</b><small lang="en">${esc(p.v)}</small>${sayBtns(p.v, '')}</div></div>`).join('')}</div><button class="btn sp-again" type="button">Ещё раунд</button>`;
          $('.sp-again', body).onclick = () => drillStress(el);
          return;
        }
        const w = words[pos]; let first = true;
        $('.sp-count', el).textContent = `${pos + 1} / ${words.length}`;
        body.innerHTML = `<p class="muted small">Нажми на ударный слог, потом послушай.</p><div class="sp-syllables" lang="en">${w.s.map((s, i) => `<button type="button" class="sp-sylbtn" data-i="${i}">${esc(s)}</button>`).join('')}</div><div class="sp-res" aria-live="polite"></div>`;
        $$('.sp-sylbtn', body).forEach((b) => {
          b.onclick = () => {
            const ok = +b.dataset.i === w.i;
            if (ok && first) score++;
            first = false;
            b.classList.add(ok ? 'right' : 'wrong');
            if (!ok) return;
            h.speak(w.w, 0.8);
            $('.sp-res', body).innerHTML = `<p><b lang="en">${w.s.map((s, i) => i === w.i ? s.toUpperCase() : s).join('·')}</b></p><button class="btn small primary sp-n" type="button">Дальше →</button>`;
            $('.sp-n', body).onclick = () => { pos++; show(); };
          };
        });
      }
      show();
    }
    function drillTranslate(el, count = 6) {
      const items = P.TRANSLATE.slice().sort(() => Math.random() - .5).slice(0, count);
      let pos = 0, ok = 0;
      el.innerHTML = `<div class="sp-drill"><div class="sp-drill-head"><b>Из русской мысли — в английскую фразу</b><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        if (pos >= items.length) { body.innerHTML = `<p class="sp-score"><b>${ok} / ${items.length}</b> верно с первой попытки.</p><button class="btn sp-again" type="button">Новые фразы</button>`; $('.sp-again', body).onclick = () => drillTranslate(el, count); return; }
        const it = items[pos];
        $('.sp-count', el).textContent = `${pos + 1} / ${items.length}`;
        body.innerHTML = `<p class="sp-prompt">${esc(it.ru)}</p><p class="muted small">Сначала скажи вслух, потом впиши.</p><div class="sp-answer-row"><input class="sp-answer" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Перевод"><button class="btn primary sp-check-btn" type="button">Проверить</button></div><div class="sp-res" aria-live="polite"></div>`;
        const inp = $('.sp-answer', body); inp.focus({ preventScroll: true });
        const check = () => {
          const good = h.same(inp.value, it.a);
          if (good) ok++;
          const d = h.wordDiff(it.a[0], inp.value);
          $('.sp-res', body).innerHTML = `<div class="sp-verdict ${good ? 'is-ok' : 'is-bad'}"><b>${good ? 'Верно' : 'Сравни'}</b><p lang="en" class="sp-diff">${d.html}</p>${it.a.length > 1 ? `<p class="small muted" lang="en">Тоже верно: ${it.a.slice(1).map(esc).join(' · ')}</p>` : ''}<p class="small"><b>Ловушка:</b> ${esc(it.trap)}${it.unit ? ` <a href="#/u/${it.unit}">Unit ${it.unit} →</a>` : ''}</p></div><div class="actions">${sayBtns(it.a[0])}${micBtn(it.a[0])}<button class="btn small primary sp-n" type="button">Дальше →</button></div>`;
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
      el.innerHTML = `<div class="sp-drill"><div class="sp-drill-head"><b>${deck.some((d) => d.own) ? 'Твои ошибки из разговоров' : 'Типичные ошибки русскоговорящих'}</b><span class="sp-count"></span></div><div class="sp-drill-body"></div></div>`;
      const body = $('.sp-drill-body', el);
      function show() {
        if (!deck.length) { body.innerHTML = '<p>На сегодня всё повторено. Следующие карточки вернутся по расписанию: через 1, 3, 7 и 14 дней.</p>'; return; }
        if (pos >= deck.length) { body.innerHTML = `<p class="sp-score"><b>${ok} / ${deck.length}</b> верно. Ошибочные вернутся завтра, верные — позже.</p>`; return; }
        const c = deck[pos];
        $('.sp-count', el).textContent = `${pos + 1} / ${deck.length}`;
        body.innerHTML = `<span class="sp-cat">${esc(P.ERROR_CATS[c.cat] || '')}${c.own ? ` · разговор ${short(c.day)}` : ''}</span>${c.ru ? `<p class="sp-prompt">${esc(c.ru)}</p><p class="muted small">Скажи по-английски, потом впиши.${c.wrong ? ` В разговоре было: <s lang="en">${esc(c.wrong)}</s>` : ''}</p>` : `<p class="sp-prompt" lang="en"><s>${esc(c.wrong)}</s></p><p class="muted small">Исправь фразу и скажи её вслух.</p>`}<div class="sp-answer-row"><input class="sp-answer" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Правильная фраза"><button class="btn primary sp-check-btn" type="button">Проверить</button></div><div class="sp-res" aria-live="polite"></div>`;
        const inp = $('.sp-answer', body);
        const check = () => {
          const good = h.same(inp.value, [c.right]);
          if (good) ok++;
          set((s) => S.drill(s, c.key, good, today()));
          $('.sp-res', body).innerHTML = `<div class="sp-verdict ${good ? 'is-ok' : 'is-bad'}"><b>${good ? 'Верно' : 'Правильно так'}</b><p lang="en" class="sp-diff">${h.wordDiff(c.right, inp.value).html}</p>${c.why ? `<p class="small">${esc(c.why)}</p>` : ''}</div><div class="actions">${sayBtns(c.right)}${micBtn(c.right)}<button class="btn small primary sp-n" type="button">Дальше →</button></div>`;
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
      const html = `<section class="sp-card sp-pod" aria-label="Фраза дня"><span class="eyebrow">Фраза дня</span><div class="sp-pod-body"></div><p class="muted small">Послушай, повтори вслух 3 раза в том же ритме, потом скажи свою фразу с ней.</p></section>`;
      function wire(el) {
        const body = $('.sp-pod-body', el);
        const show = () => {
          const [en, ru] = P.PHRASES[i], have = phrases().some((p) => p.phrase.toLowerCase() === en.toLowerCase());
          body.innerHTML = `<p class="sp-pod-en" lang="en">${esc(en)}</p><p class="sp-pod-ru">${esc(ru)}</p><div class="actions">${sayBtns(en)}${micBtn(en.replace(/[…,]+\s*$/, ''))}<button class="btn small ghost sp-pod-next" type="button">Следующая</button><button class="btn small sp-pod-save" type="button"${have ? ' disabled' : ''}>${have ? 'Уже в банке' : '+ В банк фраз'}</button></div><small class="muted">${i + 1} из ${P.PHRASES.length}</small>`;
          $('.sp-pod-next', body).onclick = () => { i = (i + 1) % P.PHRASES.length; show(); };
          $('.sp-pod-save', body).onclick = () => { h.phrases.add({ en, ru, src: 'фраза дня' }); toast('Фраза в банке и в повторении'); show(); };
          wireMics(body);
        };
        show();
      }
      return { html, wire };
    }
    function weekPhrases() {
      const from = new Date(Study.date(Study.weekStart(today()))).setHours(0, 0, 0, 0);
      return phrases().filter((p) => p.created && p.created >= from && p.src !== 'фраза дня').length;
    }
    function bankForm(src = 'из ролика') {
      return `<form class="sp-bank-form"><input name="en" lang="en" required maxlength="300" placeholder="Фраза целиком, как её говорят" aria-label="Фраза по-английски"><input name="ru" maxlength="500" placeholder="Перевод или заметка" aria-label="По-русски"><select name="src" aria-label="Откуда">${['из ролика', 'из текста', 'из разбора', 'из разговора'].map((x) => `<option${x === src ? ' selected' : ''}>${x}</option>`).join('')}</select><button class="btn primary small" type="submit">Добавить</button></form>`;
    }
    function wireBankForms(onAdd) {
      $$('.sp-bank-form', app).forEach((f) => {
        f.onsubmit = (e) => {
          e.preventDefault();
          const en = f.elements.en.value.trim(); if (!en) return;
          if (phrases().some((p) => p.phrase.toLowerCase() === en.toLowerCase())) { toast('Эта фраза уже в банке'); return; }
          h.phrases.add({ en, ru: f.elements.ru.value.trim(), src: f.elements.src.value });
          f.reset(); f.elements.en.focus(); toast('Фраза добавлена — она придёт на повторение');
          if (onAdd) onAdd();
        };
      });
    }
    // Panel injected at the top of «Выражения».
    function bankPanel() {
      const all = phrases(), used = all.filter((p) => p.used).length, wk = weekPhrases();
      const pod = phraseOfDay();
      const host = $('.phrases-page') || app;
      const h1 = $('h1', host), intro = $('.page-intro', host);
      if (h1) h1.textContent = 'Банк фраз и выражения';
      if (intro) intro.textContent = 'Одно место для всех фраз: из роликов, текстов, разборов разговоров и уроков. Каждая фраза приходит на интервальное повторение. Отмечай «сказал в разговоре», когда она стала активной.';
      (intro || h1 || host.firstChild).insertAdjacentHTML('afterend', `<div class="sp-bank">
        <div class="sp-bank-stats"><div><b>${wk}<small> / 10</small></b><span>новых на этой неделе</span><i class="sp-meter"><i style="width:${Math.min(100, wk * 10)}%"></i></i></div><div><b>${all.length}</b><span>всего в банке</span></div><div><b>${used}</b><span>сказал в разговоре</span></div></div>
        ${pod.html}
        <section class="sp-card"><h2>Быстро добавить</h2>${bankForm()}</section>
        <section class="sp-card"><div class="sp-bank-head"><h2>Все фразы</h2><div class="sp-seg" role="group" aria-label="Фильтр"><button type="button" data-f="all" aria-pressed="true">Все</button><button type="button" data-f="new" aria-pressed="false">Ещё не в разговоре</button><button type="button" data-f="used" aria-pressed="false">Уже в разговоре</button></div></div><ul class="sp-bank-list"></ul></section></div>`);
      pod.wire($('.sp-pod', host));
      wireBankForms(() => h.rerender());
      let filter = 'all';
      const list = $('.sp-bank-list', host);
      const draw = () => {
        const rows = phrases().filter((p) => filter === 'all' || (filter === 'used' ? p.used : !p.used));
        list.innerHTML = rows.length ? rows.map((p) => `<li><div><b lang="en">${esc(p.phrase)}</b><span>${esc(p.meaning === '—' ? '' : p.meaning)}</span></div><small>${esc(p.src || (p.unit ? 'Unit ' + p.unit : 'урок'))}</small><label class="sp-used"><input type="checkbox" data-used="${esc(p.id)}"${p.used ? ' checked' : ''}> сказал в разговоре</label>${sayBtns(p.phrase, '')}</li>`).join('') : '<li class="muted">Пока пусто.</li>';
        $$('[data-used]', list).forEach((c) => { c.onchange = () => h.phrases.setUsed(c.dataset.used, c.checked); });
      };
      $$('[data-f]', host).forEach((b) => { b.onclick = () => { filter = b.dataset.f; $$('[data-f]', host).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }; });
      draw();
    }

    // ---------- task cards ----------
    function murphyLine(t) {
      const closed = h.grammar.closed(t.date);
      if (closed) return `<a class="sp-unit" href="#/u/${closed}"><span>Unit <b>${String(closed).padStart(2, '0')}</b></span><em lang="en">${esc(h.grammar.title(closed))}</em><span class="sp-unit-state">${icon('check')} закрыт</span></a>`;
      const n = h.grammar.planned(t.date);
      if (h.grammar.postponed(t.date)) {
        const to = h.grammar.movedTo(t.date);
        return `<div class="sp-unit is-moved"><span>Unit <b>${n ? String(n).padStart(2, '0') : '—'}</b></span><em lang="en">${n ? esc(h.grammar.title(n)) : ''}</em><span class="sp-unit-state">→ перенесён${to ? ' на ' + esc(dateLabel(to, { weekday: 'short', day: 'numeric', month: 'short' })) : ''}</span></div>${t.date >= today() ? `<div class="sp-postpone">${h.grammar.postponeButton(t.date, false)}</div>` : ''}`;
      }
      if (!n) return '';
      const st = t.date === today() ? h.grammar.status(n) : null;
      return `<a class="sp-unit" href="#/u/${n}"><span>Unit <b>${String(n).padStart(2, '0')}</b></span><em lang="en">${esc(h.grammar.title(n))}</em>${st ? `<span class="sp-unit-state">${esc(st)}</span>` : t.date > today() ? '<span class="sp-unit-state">по плану</span>' : ''}</a>${h.grammar.canPostpone(t.date) ? `<div class="sp-postpone"><span>Не успеваешь${t.date === today() ? ' сегодня' : ''}? Тот же юнит уйдёт на следующий день Мёрфи.</span>${h.grammar.postponeButton(t.date, true)}</div>` : ''}`;
    }
    function taskCard(t, { compact = false } = {}) {
      const done = S.isDone(state, t, ctx), moved = S.isMoved(state, t, ctx);
      const how = t.how || '';
      return `<article class="sp-task ${k(t)}${done ? ' is-done' : ''}${moved ? ' is-moved' : ''}${compact ? ' is-compact' : ''}">
        <button class="sp-tick" type="button" data-task-toggle="${t.id}" aria-pressed="${done}" aria-label="${done ? 'Снять отметку' : 'Отметить выполненным'}: ${esc(t.name)}">${icon('check')}</button>
        <div class="sp-task-main"><span class="sp-kind">${esc(P.KINDS[t.kind].label)} · ${t.min} мин</span><h3><a href="#/do/${t.id}">${esc(t.name)}</a></h3>
          ${t.type === 'murphy' ? murphyLine(t) : ''}
          ${compact ? '' : `<p>${esc(how)}</p>`}
          ${t.links ? `<div class="sp-links">${t.links.map(([u, n, l]) => `${ext(u, n)}${l ? `<small>${esc(l)}</small>` : ''}`).join('')}</div>` : ''}
          ${compact ? '' : `<p class="sp-gain"><b>Прокачиваешь:</b> ${esc(t.gain)}</p>`}</div>
        <a class="btn small${done ? ' ghost' : ' primary'} sp-open" href="#/do/${t.id}">${done ? 'Открыть' : 'Начать'} ${icon('arrow')}</a></article>`;
    }

    // ---------- today: one entry point ----------
    function todayPage() {
      cleanup();
      const day = today(), dp = S.dayProgress(state, day, ctx), pd = S.planDay(day), talkNext = S.nextTalk(day), w = S.weekOf(day), tx = S.textFor(day);
      const pct = dp.total ? Math.round(dp.done / dp.total * 100) : 0;
      const ex = h.grammar.extras(), pod = phraseOfDay();
      const grammarCard = Study.isLessonDay(day) || Study.isWeekend(day) ? h.grammar.todayPlan() : '';
      const nextDay = pd.after ? null : [1, 2, 3, 4, 5, 6, 7].map((n) => Study.shift(day, n)).find((d) => S.tasksFor(d).length);
      app.innerHTML = `<div class="sp-page sp-today">
        <header class="sp-hero"><div class="sp-hero-text"><span class="eyebrow">${esc(long(day))}${w ? ' · ' + weekLabelOf(day) : ''}</span>
          <h1>${dp.total ? (dp.complete ? 'Сегодня всё <em>сделано.</em>' : `Сегодня — <em>${dp.minutes} минут</em> английского`) : pd.after ? 'План речи <em>завершён.</em>' : 'Сегодня — <em>грамматика</em>'}</h1>
          <p class="sp-lead">${dp.total ? `${dp.total} ${plural(dp.total, 'задание', 'задания', 'заданий')}: ${dp.tasks.map((t) => P.SHORT[t.type]).join(' · ')}.` : pd.after ? 'Пять недель позади. Выбери материалы на январь и продолжай Мёрфи.' : 'По плану речи на сегодня заданий нет.'} ${Study.isLessonDay(day) ? 'Мёрфи по расписанию: пн, ср, пт.' : Study.isSpeakingDay(day) ? 'Сегодня без Мёрфи — день речи.' : ''}</p>
          ${tx ? `<p class="sp-text-of-week">${icon('book')} Текст недели · <b>${esc(tx.label)}</b>: ${ext(tx.week.url, tx.week.title)}</p>` : ''}</div>
          ${dp.total ? ring(pct, `${dp.done}/${dp.total}`, dp.complete ? 'день закрыт' : `${dp.doneMin} из ${dp.minutes} мин`) : ''}</header>
        <div class="sp-stats"><div><b>${S.streak(state, day, ctx)}</b><span>${plural(S.streak(state, day, ctx), 'день', 'дня', 'дней')} подряд всё сделано</span></div><div><b>${S.weekMinutes(state, day, ctx)}</b><span>минут на этой неделе</span></div><div><b>${talkNext ? (talkNext.days === 0 ? 'сегодня' : talkNext.days) : '—'}</b><span>${talkNext ? (talkNext.days === 0 ? 'разговор с иностранцем' : plural(talkNext.days, 'день', 'дня', 'дней') + ' до разговора') : 'разговоров больше нет'}</span></div><div><b>${S.progress(state, ctx).pct}%</b><span>плана выполнено</span></div></div>
        ${tube(day)}
        <div class="sp-today-grid"><section class="sp-tasks" aria-label="Задания на сегодня">
          ${dp.complete ? `<div class="sp-done-banner">${icon('check')}<div><b>План речи на сегодня закрыт</b><p>${nextDay ? `Дальше — ${long(nextDay)}: ${S.tasksFor(nextDay).map((t) => P.SHORT[t.type]).join(', ')}.` : 'Это был последний день плана.'}</p></div></div>` : ''}
          ${dp.tasks.map((t) => taskCard(t)).join('') || (pd.after ? `<div class="sp-card"><h2>Дальше</h2><p>Отметь, что берёшь на январь, и сохрани ритм: Мёрфи пн/ср/пт, ролик каждый день, разговор по воскресеньям.</p><a class="btn primary" href="#/plan/january">Материалы на январь ${icon('arrow')}</a></div>` : '')}
          <p class="sp-more"><a href="#/plan/${day}">Весь план по дням →</a> · <a href="#/plan/methods">Как делать каждый блок →</a></p></section>
          <aside class="sp-side">${grammarCard}
            ${ex.length ? `<section class="sp-card sp-extras"><span class="eyebrow">Грамматика · закрепить</span>${ex.map((x) => `<a href="${x.href}"><b>${x.n}</b><span>${esc(x.label)}</span>${icon('arrow')}</a>`).join('')}</section>` : ''}
            ${pod.html}
            <section class="sp-card sp-quick"><span class="eyebrow">Тренажёры</span><a href="#/drill/shadow">${icon('speak')}<span>Shadowing по фразам</span></a><a href="#/drill/stress">${icon('volume')}<span>Ударения</span></a><a href="#/drill/translate">${icon('tr')}<span>Перевод с русского</span></a><a href="#/drill/errors">${icon('err')}<span>Мои ошибки из разговоров</span></a><a href="#/phrases">${icon('book')}<span>Банк фраз · ${phrases().length}</span></a></section>
          </aside></div></div>`;
      pod.wire($('.sp-pod', app));
      wireAll();
    }

    // ---------- plan with tabs ----------
    const TABS = [['', 'Календарь'], ['methods', 'Методы'], ['texts', 'Тексты'], ['talks', 'Разборы'], ['results', 'Результат'], ['january', 'На январь']];
    function planPage(tab, selected) {
      cleanup();
      const day = today(), pr = S.progress(state, ctx), talkNext = S.nextTalk(day), pd = S.planDay(day);
      const active = Study.date(tab) ? '' : tab || '';
      app.innerHTML = `<div class="sp-page sp-plan"><header class="sp-hero"><div class="sp-hero-text"><span class="eyebrow">Speak English · B1 · 24 ноября — 31 декабря</span><h1>План по <em>говорению</em></h1><p class="sp-lead">Каждый день что-то произносишь вслух, по воскресеньям — час живого разговора с записью и разбором ошибок. ~7 часов в неделю: Мёрфи 3 × 40 мин, shadowing, простое видео каждый день, разговор по воскресеньям.</p></div>${ring(pr.pct, pr.pct + '%', `${pr.done} из ${pr.total} заданий`)}</header>
        <div class="sp-stats"><div><b>${S.streak(state, day, ctx)}</b><span>дней подряд всё сделано</span></div><div><b>${S.weekMinutes(state, day, ctx)}</b><span>минут на этой неделе</span></div><div><b>${talkNext ? (talkNext.days === 0 ? 'сегодня' : talkNext.days) : '—'}</b><span>${talkNext ? 'до разговора' : 'разговоров больше нет'}</span></div><div><b>${pd.left}</b><span>${plural(pd.left, 'день', 'дня', 'дней')} до 31 декабря</span></div></div>
        ${tube(day)}
        <nav class="sp-tabs" aria-label="Разделы плана">${TABS.map(([id, l]) => `<a href="#/plan${id ? '/' + id : ''}"${id === active ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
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
      const day = today(), names = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
      const legend = Object.entries(P.KINDS).map(([kk, v]) => `<span class="k-${kk}"><i></i>${v.label}</span>`).join('');
      const rows = P.WEEKS.map((w) => {
        const days = Study.weekDays(w.from), tasks = days.flatMap(S.tasksFor), done = tasks.filter((t) => S.isDone(state, t, ctx)).length;
        return `<div class="sp-wlabel"><b>${w.n === 6 ? 'Итоги' : 'Неделя ' + w.n}</b><small>${short(days[0])}–${short(days[6])}</small>${w.url ? `<span lang="en">${esc(w.title)}</span>` : '<span>повтор и итоговая запись</span>'}<em>${done} из ${tasks.length}</em></div>` + days.map((d) => {
          const ts = S.tasksFor(d), dp = S.dayProgress(state, d, ctx);
          if (!ts.length) return `<span class="sp-cell is-empty" aria-hidden="true"><b>${Study.date(d).getDate()}</b></span>`;
          return `<a class="sp-cell${dp.complete ? ' is-complete' : ''}${d === day ? ' is-today' : ''}${d < day && !dp.complete ? ' is-missed' : ''}" href="#/plan/${d}" data-date="${d}" aria-pressed="${d === sel}" aria-label="${esc(long(d))}: ${dp.done} из ${dp.total}"><span class="sp-cell-top"><b>${Study.date(d).getDate()}</b><small>${dp.minutes}′</small></span>${ts.map((t) => `<span class="sp-chip ${k(t)}${S.isDone(state, t, ctx) ? ' is-done' : ''}${S.isMoved(state, t, ctx) ? ' is-moved' : ''}"><span>${esc(P.SHORT[t.type])}</span><i>${t.min}</i></span>`).join('')}</a>`;
        }).join('');
      }).join('');
      return `<div class="sp-legend">${legend}</div><div class="sp-cal-layout"><div class="sp-cal"><span></span>${names.map((n) => `<span class="sp-dname">${n}</span>`).join('')}${rows}</div>${dayDetail(sel)}</div>
        <section class="sp-card sp-import"><h2>Перенести прогресс из старого трекера</h2><p>Скачай CSV в старом файле плана («Сохранить прогресс → Скачать CSV») и загрузи сюда: отметки встанут на свои дни, фразы попадут в банк. Существующие отметки не снимаются.</p><div class="actions"><label class="btn">${icon('upload')} Загрузить CSV<input type="file" accept=".csv,text/csv" class="sp-csv" hidden></label><button class="btn ghost sp-csv-out" type="button">${icon('save')} Скачать CSV</button><button class="btn ghost sp-week1" type="button">Отметить неделю 1 целиком</button></div><p class="sp-csv-msg muted small" role="status"></p></section>`;
    }
    function dayDetail(d) {
      const ts = S.tasksFor(d), dp = S.dayProgress(state, d, ctx);
      return `<aside class="sp-day-detail" aria-live="polite"><span class="eyebrow">${d === today() ? 'Сегодня · ' : ''}${esc(weekLabelOf(d))}</span><h2>${esc(long(d))}</h2><p class="muted small">${dp.minutes} мин · ${dp.done} из ${dp.total} выполнено${Study.isLessonDay(d) ? ' · день Мёрфи' : ''}</p>${ts.map((t) => taskCard(t, { compact: true })).join('')}</aside>`;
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
          toast(`Загружено: отметок ${r.tasks}, новых фраз ${added}`);
          h.rerender();
        }).catch(() => { msg.textContent = 'Не удалось прочитать файл.'; });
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
        save(); toast(n ? `Неделя 1: отмечено ${n} ${plural(n, 'задание', 'задания', 'заданий')}` : 'Неделя 1 уже отмечена'); h.rerender();
      };
    }
    function methodCard(kk) {
      const m = P.METHODS[kk], drills = { shadow: [['shadow', 'Тренажёр shadowing'], ['stress', 'Ударения']], translate: [['translate', 'Перевод с русского']], talk: [['errors', 'Мои ошибки']], repeat: [['errors', 'Колода ошибок']] }[kk] || [];
      const kind = P.KINDS[kk] ? kk : 'talk';
      return `<article class="sp-method k-${kind}"><header><span class="sp-kind">${esc(kk === 'monologue' ? 'Каждый день' : P.KINDS[kind].label)}</span><h2>${esc(m.title)}</h2><p>${esc(m.why)}</p></header>${DIAGRAMS[m.diagram]()}
        <ol class="sp-steps">${m.steps.map(([t, b]) => `<li><b>${esc(t)}</b><span>${esc(b)}</span></li>`).join('')}</ol>
        <div class="sp-method-foot"><div><h4>Частые ловушки</h4><ul>${m.traps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Сложнее</h4><p>${esc(m.harder)}</p><h4>Легче, если мало сил</h4><p>${esc(m.lighter)}</p></div></div>
        ${m.example ? exampleBlock(m.example) : ''}
        ${drills.length ? `<div class="actions">${drills.map(([d, l]) => `<a class="btn small" href="#/drill/${d}">${l} ${icon('arrow')}</a>`).join('')}</div>` : ''}${kk === 'talk' ? `<p class="small">Где найти собеседника: ${P.PARTNERS.map(([n, u]) => ext(u, n)).join(', ')} или разговорный клуб. Выбери один вариант и держись его.</p>` : ''}</article>`;
    }
    function exampleBlock(ex) {
      let attempt = esc(ex.attempt);
      ex.notes.forEach(([bad]) => { attempt = attempt.replace(esc(bad), `<mark>${esc(bad)}</mark>`); });
      return `<details class="sp-example"><summary>Пример: как выглядит один круг</summary><div class="sp-ex-grid"><div><span>1 · Оригинал</span><p lang="en">${esc(ex.original)}</p></div><div><span>2 · Твой русский пересказ</span><p>${esc(ex.ru)}</p></div><div><span>3 · Что сказал вслух</span><p lang="en">${attempt}</p></div><div><span>4 · Сверка</span><ul>${ex.notes.map(([bad, good, why]) => `<li><s lang="en">${esc(bad)}</s> → <b lang="en">${esc(good)}</b><small>${esc(why)}</small></li>`).join('')}</ul></div></div></details>`;
    }
    const methodsTab = () => `<div class="sp-methods">${['monologue', 'translate', 'shadow', 'grammar', 'repeat', 'talk', 'watch'].map(methodCard).join('')}</div>`;
    function textsTab() {
      const typeFor = { first: 'translate', video: 'translateScript', memory: 'prep', repeat: 'repeatWeek', final: 'repeatAll' };
      return `<p class="sp-lead">Текст недели проходит четыре круга: первый проход во вторник, пересказ по памяти в субботу, повтор в пятницу следующей недели и итоговый — в конце декабря. В четверг — видео той же недели: живая разговорная речь вместо книжной.</p>${DIAGRAMS.curve()}
        <div class="sp-texts">${P.WEEKS.filter((w) => w.url).map((w) => `<article class="sp-card sp-text"><header><span class="sp-wnum">${w.n}</span><div><h3>${ext(w.url, w.title)} <small>${esc(w.lvl)}</small></h3><p class="small">Видео недели: ${ext(w.video.url, w.video.title)}</p></div></header>
          <ol class="sp-passes">${S.textPasses(w).map(([pass, d, label]) => { const t = S.tasksFor(d).find((x) => x.type === typeFor[pass]); const done = t && S.isDone(state, t, ctx); return `<li class="${done ? 'is-done' : ''}${d === today() ? ' is-today' : ''}"><a href="${t ? '#/do/' + t.id : '#/plan/' + d}"><i></i><b>${esc(label)}</b><small>${short(d)}</small></a></li>`; }).join('')}</ol>
          ${note('retell:w' + w.n) ? `<details><summary>Мой русский пересказ</summary><p class="sp-retell">${esc(note('retell:w' + w.n))}</p></details>` : '<p class="muted small">Русский пересказ появится здесь после вторника.</p>'}
          ${note('weak:w' + w.n) ? `<p class="small"><b>Слабые места:</b> ${esc(note('weak:w' + w.n))}</p>` : ''}</article>`).join('')}</div>`;
    }
    function talksTab() {
      const stats = S.errorStats(state), max = Math.max(1, ...stats.map((r) => r.errors));
      const cats = Object.keys(P.ERROR_CATS);
      const totals = {}; stats.forEach((r) => Object.entries(r.cats).forEach(([c, n]) => { totals[c] = (totals[c] || 0) + n; }));
      const top = Object.entries(totals).sort((a, b) => b[1] - a[1]);
      return `<p class="sp-lead">Каждое воскресенье — час разговора с записью. Запись превращается в личный список ошибок, а список — в упражнения на понедельник. Исправляешь не общие правила, а свои привычные промахи.</p>
        ${DIAGRAMS.talk()}
        <div class="sp-talks">${P.TALKS.map((d) => {
          const t = S.talk(state, d), talkTask = S.tasksFor(d).find((x) => x.type === 'talk'), deb = S.tasksFor(d).find((x) => x.type === 'debrief');
          const byCat = {}; t.errors.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + 1; });
          return `<article class="sp-card sp-talk-card${d === today() ? ' is-today' : ''}"><header><b>${esc(dateLabel(d, { weekday: 'short', day: 'numeric', month: 'short' }))}</b><span>${talkTask && S.isDone(state, talkTask, ctx) ? 'разговор состоялся' : d < today() ? 'не отмечен' : 'впереди'}</span></header>
            ${t.errors.length ? `<div class="sp-stack" role="img" aria-label="Ошибки по категориям">${cats.filter((c) => byCat[c]).map((c) => `<i class="c-${c}" style="flex:${byCat[c]}" title="${esc(P.ERROR_CATS[c])}: ${byCat[c]}"></i>`).join('')}</div><p class="small">${t.errors.length} ${plural(t.errors.length, 'ошибка', 'ошибки', 'ошибок')} · ${cats.filter((c) => byCat[c]).map((c) => `${esc(P.ERROR_CATS[c])} ${byCat[c]}`).join(', ')}</p>` : `<p class="muted small">${d <= today() ? 'Разбор ещё не внесён.' : 'Ждёт записи.'}</p>`}
            ${t.stumbles.filter(Boolean).length ? `<p class="small"><b>Запнулся:</b> ${t.stumbles.filter(Boolean).map(esc).join(' · ')}</p>` : ''}
            <div class="actions">${talkTask ? `<a class="btn small" href="#/do/${talkTask.id}">Разговор</a>` : ''}${deb ? `<a class="btn small primary" href="#/do/${deb.id}">Разбор ${icon('arrow')}</a>` : ''}</div></article>`;
        }).join('')}</div>
        <section class="sp-card"><h2>Динамика</h2>${stats.length ? `<div class="sp-bars" role="img" aria-label="Ошибки по разговорам">${stats.map((r) => `<div><span class="sp-bar-v">${r.errors}</span><i style="height:${Math.max(4, r.errors / max * 120)}px"></i><small>${short(r.day)}</small></div>`).join('')}</div>${top.length ? `<h4>Чаще всего</h4><ul class="sp-top">${top.map(([c, n]) => `<li><span class="sp-dot c-${c}"></span>${esc(P.ERROR_CATS[c])}<b>${n}</b></li>`).join('')}</ul>` : ''}` : '<p class="muted">После первого разбора здесь появится график: сколько ошибок и каких типов в каждом разговоре. Цель — чтобы одни и те же категории уменьшались.</p>'}</section>`;
    }
    function resultsTab() {
      const day = today();
      return `<p class="sp-lead">Это ориентиры, а не гарантия. Они рассчитаны на 6 занятых дней из 7. Отмечай то, что уже правда про тебя.</p><div class="sp-results">${P.RESULTS.map((r) => `<article class="sp-card sp-result${r.date && r.date <= day ? ' is-reached' : ''}"><header><b>${esc(r.when)}</b>${r.date ? `<small>${r.date <= day ? 'контрольная точка пройдена' : 'к ' + short(r.date)}</small>` : ''}</header>${checklist('result:' + r.id, r.items, 'is-simple')}</article>`).join('')}</div>`;
    }
    const januaryTab = () => `<p class="sp-lead">Отметь, что берёшь на январь. Тексты — по одному в неделю по той же схеме, видео — для shadowing.</p><div class="sp-results">${P.JANUARY.map((g, gi) => `<article class="sp-card"><h3>${esc(g.g)}</h3><ul class="sp-jan">${g.items.map(([n, u], i) => `<li><label><input type="checkbox" data-jan="${gi * 10 + i}"${checked('jan', gi * 10 + i) ? ' checked' : ''}></label>${ext(u, n)}</li>`).join('')}</ul></article>`).join('')}</div><p class="muted small">Тексты и видео: test-english.com, ролики: engVid. Грамматика: Murphy, English Grammar in Use.</p>`;
    app.addEventListener('change', (e) => { const i = e.target.dataset && e.target.dataset.jan; if (i != null) set((s) => S.toggleCheck(s, 'jan', +i)); });

    // ---------- workout page for one task ----------
    function doPage(id) {
      cleanup();
      const t = S.task(id);
      if (!t) return go('#/today');
      const day = t.date, done = S.isDone(state, t, ctx), w = S.weekOf(day), list = S.tasksFor(day), next = list[t.index + 1];
      const m = P.METHODS[t.type] || P.METHODS[t.kind];
      app.innerHTML = `<div class="sp-page sp-do ${k(t)}"><div class="crumbs"><a href="#/today">Сегодня</a> / <a href="#/plan/${day}">${esc(short(day))}</a> / ${esc(t.name)}</div>
        <header class="sp-do-head"><div><span class="sp-kind">${esc(P.KINDS[t.kind].label)} · ${t.min} мин · ${esc(long(day))}${w ? ' · ' + weekLabelOf(day) : ''}</span><h1>${esc(t.name)}</h1><p class="sp-lead">${esc(t.how)}</p><p class="sp-gain"><b>Прокачиваешь:</b> ${esc(t.gain)}</p>${t.links ? `<div class="sp-links">${t.links.map(([u, n, l]) => `${ext(u, n)}${l ? `<small>${esc(l)}</small>` : ''}`).join('')}</div>` : ''}</div><div class="sp-do-timer"></div></header>
        <div class="sp-do-body"></div>
        <footer class="sp-do-foot"><button class="btn ${done ? '' : 'primary'} sp-big" type="button" data-task-toggle="${t.id}">${done ? icon('check') + ' Выполнено · снять отметку' : 'Отметить выполненным'}</button>${next ? `<a class="btn ghost" href="#/do/${next.id}">Дальше: ${esc(next.name)} ${icon('arrow')}</a>` : `<a class="btn ghost" href="#/today">К плану на сегодня</a>`}</footer></div>`;
      if (t.type !== 'monologue') timer($('.sp-do-timer', app), t.min, t.type === 'talk' ? P.TALK_PHASES : t.type === 'midTalk' ? P.MID_PHASES : null);
      const body = $('.sp-do-body', app);
      const W = WORKOUTS[t.type];
      body.innerHTML = W ? W.html(t, w, m) : '';
      wireAll();
      if (W && W.wire) W.wire(t, w, body);
    }
    const methodAside = (m) => m ? `<section class="sp-card sp-why"><span class="eyebrow">Зачем</span><p>${esc(m.why)}</p>${DIAGRAMS[m.diagram]()}<details><summary>Ловушки и варианты</summary><ul>${m.traps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p><b>Сложнее:</b> ${esc(m.harder)}</p><p><b>Легче:</b> ${esc(m.lighter)}</p></details></section>` : '';
    const weekOfFri = (d) => P.WEEKS.find((w) => w.fri === d) || null;
    const stepsBlock = (t, m) => `<section class="sp-card"><h2>Шаги</h2>${checklist('steps:' + t.id, m.steps)}</section>`;

    const translateWork = (video) => ({
      html: (t, w, m) => {
        const key = (video ? 'retellv:w' : 'retell:w') + w.n;
        return `<div class="sp-work">${stepsBlock(t, m)}
          <section class="sp-card"><span class="eyebrow">Шаг 1 · материал</span><h2>${video ? 'Видео недели' : 'Текст недели'}</h2><p>${video ? ext(w.video.url, w.video.title) + ' — сначала тест, после ответов откроется расшифровка. Возьми реплики одного говорящего, 3–4 минуты.' : ext(w.url, w.title) + ' · ' + esc(w.lvl)}</p>${noteBox('words:w' + w.n + (video ? 'v' : ''), 'Незнакомые слова — вместе с соседними словами', { rows: 3, lang: 'en', placeholder: 'hire a new manager, take part in…' })}</section>
          <section class="sp-card"><span class="eyebrow">Шаг 2 · русский пересказ</span><h2>Пульт для речи</h2><p class="muted small">6–8 предложений своими словами${video ? ', от первого лица' : ''}. Сохраняется: этот пересказ понадобится в субботу и в пятницу следующей недели.</p>${noteBox(key, 'Мой пересказ', { rows: 7, placeholder: 'В тексте рассказывается о…' })}</section>
          <section class="sp-card"><span class="eyebrow">Шаг 3 · вслух</span><h2>Скажи по-английски, не глядя в оригинал</h2><p class="muted small">Смотри только на русский пересказ. Не знаешь слово — опиши его.</p>${recorderBlock('Записать пересказ')}${h.SR ? `<button class="btn small sp-dictate" type="button">${icon('speak')} Надиктовать текстом</button>` : ''}${noteBox('attempt:' + t.id, 'Что получилось (можно надиктовать или вписать)', { rows: 5, lang: 'en' })}</section>
          <section class="sp-card"><span class="eyebrow">Шаг 4 · сверка</span><h2>Найди разницу</h2><p class="muted small">Вставь абзац оригинала — подсветятся слова, которых не было в твоём варианте. Это и есть готовые фразы, которых тебе не хватило.</p>${noteBox('orig:' + t.id, 'Абзац оригинала', { rows: 4, lang: 'en' })}<button class="btn small sp-compare" type="button">Сравнить</button><div class="sp-compare-out" aria-live="polite"></div>${noteBox('diff:' + t.id, '3 места, где носитель сказал иначе', { rows: 3, lang: 'en', placeholder: 'I said … → they say …' })}</section>
          ${exampleBlock(P.METHODS.translate.example)}
          <section class="sp-card"><span class="eyebrow">Разминка · 5 минут</span><div class="sp-drill-host"></div></section>
          ${methodAside(m)}</div>`;
      },
      wire: (t, w, body) => {
        drillTranslate($('.sp-drill-host', body), 5);
        $('.sp-compare', body).onclick = () => {
          const o = $('[data-note="orig:' + t.id + '"]', body).value, a = $('[data-note="attempt:' + t.id + '"]', body).value;
          if (!o.trim() || !a.trim()) { toast('Нужны оба текста: оригинал и твой вариант'); return; }
          const d = h.wordDiff(o, a);
          $('.sp-compare-out', body).innerHTML = `<p class="sp-diff" lang="en">${d.html}</p><p class="small muted">Совпадение слов ${Math.round(d.ratio * 100)}%. Выделенное — то, что ты сказал иначе или пропустил. Не обязательно ошибка: ищи 3 удачные чужие фразы.</p>`;
        };
        const dict = $('.sp-dictate', body);
        if (dict) dict.onclick = () => {
          const ta = $('[data-note="attempt:' + t.id + '"]', body);
          h.listen((alts) => { ta.value = (ta.value ? ta.value.trim() + ' ' : '') + alts[0]; ta.dispatchEvent(new Event('input')); }, (on) => { dict.classList.toggle('on', on); dict.innerHTML = on ? 'Слушаю… скажи одно-два предложения' : `${icon('speak')} Надиктовать ещё`; });
        };
      }
    });
    const shadowWork = {
      html: (t, w, m) => {
        const stressDay = /ударени|stress/i.test(t.gain + ' ' + (t.links || []).map((l) => l[1]).join(' '));
        return `<div class="sp-work">${stepsBlock(t, m)}
          ${t.type === 'shadowScript' ? `<section class="sp-card"><span class="eyebrow">Видео недели</span><p>${ext(w.video.url, w.video.title)}: сначала тест, после ответов откроется расшифровка — по ней и говоришь.</p></section>` : ''}
          <section class="sp-card"><span class="eyebrow">Разминка в приложении · 5 минут</span><p class="muted small">Крупный кружок — ударный слог, ‿ — слова сливаются. Сначала «Эхо», потом «Наложение».</p><div class="sp-drill-host sp-shadow-host"></div></section>
          <section class="sp-card"><details${stressDay ? ' open' : ''}><summary><b>Ударения</b>${stressDay ? ' — тема сегодняшнего ролика' : ' — короткая игра'}</summary><div class="sp-drill-host sp-stress-host"></div></details></section>
          <section class="sp-card"><span class="eyebrow">Контроль</span><h2>Запиши третий проход</h2><p class="muted small">Включи ролик и запиши себя на «тени». Послушай: где ты отстал, где проглотил ударение?</p>${recorderBlock()}${noteBox('shadow:' + t.id, 'Что заметил: где сбился ритм, какие слова не успел', { rows: 3 })}</section>
          ${methodAside(m)}</div>`;
      },
      wire: (t, w, body) => { drillShadow($('.sp-shadow-host', body)); drillStress($('.sp-stress-host', body)); }
    };
    const WORKOUTS = {
      translate: translateWork(false), translateScript: translateWork(true),
      shadow: shadowWork, shadowScript: shadowWork, shadowRepeat: shadowWork,
      watch: {
        html: (t, w, m) => `<div class="sp-work">${stepsBlock(t, m)}
          <section class="sp-card"><span class="eyebrow">Какие фразы брать</span><div class="sp-chunk-grid"><div><h4>Да</h4>${P.WATCH_TIPS.good.map(([p, why]) => `<p><b lang="en">${esc(p)}</b><small>${esc(why)}</small></p>`).join('')}</div><div><h4>Нет</h4>${P.WATCH_TIPS.bad.map(([p, why]) => `<p><s lang="en">${esc(p)}</s><small>${esc(why)}</small></p>`).join('')}</div></div></section>
          <section class="sp-card"><span class="eyebrow">Твои 2 фразы</span><h2>Поймал — скажи 3 раза — в банк</h2>${[1, 2].map((n) => `<div class="sp-catch"><div class="sp-reps" aria-label="Повторы вслух"><span>Вслух:</span>${[1, 2, 3].map((r) => `<button type="button" class="sp-rep" aria-pressed="false">${r}</button>`).join('')}</div>${bankForm('из ролика').replace('sp-bank-form', 'sp-bank-form sp-catch-form').replace('Фраза целиком, как её говорят', 'Фраза ' + n)}</div>`).join('')}<p class="small muted">На этой неделе в банке: <b>${weekPhrases()}</b> из 10 новых фраз. <a href="#/phrases">Весь банк →</a></p></section>
          ${methodAside(m)}</div>`,
        wire: (t, w, body) => { $$('.sp-rep', body).forEach((b) => { b.onclick = () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }; }); wireBankForms(); }
      },
      murphy: {
        html: (t, w, m) => {
          const fri = Study.date(t.date).getDay() === 5, units = h.grammar.weekUnits(t.date), closed = h.grammar.closed(t.date), n = closed || h.grammar.planned(t.date);
          return `<div class="sp-work"><div class="sp-two">${t.date === today() && !closed ? h.grammar.todayPlan() : `<section class="sp-card">${murphyLine(t)}${closed ? '<p class="small">Юнит закрыт в Grammar in Use — задание плана засчитано автоматически.</p>' : '<p class="small muted">Юнит выбирается в Grammar in Use в сам день занятия.</p>'}</section>`}
            <section class="sp-card"><span class="eyebrow">Как связано</span>${DIAGRAMS.murphy()}<p class="small">Задание плана отмечается само, когда в Grammar in Use закрыт юнит этого дня (упражнения + экзамен).</p></section></div>
            <section class="sp-card"><span class="eyebrow">Своя речь${n ? ' · Unit ' + n : ''}</span><h2>3–4 предложения про себя</h2><p class="muted small">На грамматику юнита${n ? ` «<span lang="en">${esc(h.grammar.title(n))}</span>»` : ''}: про себя, работу, вчерашний день, планы. Сначала вслух, потом впиши.</p>${noteBox('own:' + t.date, 'Мои предложения', { rows: 5, lang: 'en', placeholder: 'I have been working on… / Yesterday I…' })}${recorderBlock()}${n ? `<p><a href="#/u/${n}/context">Практика в контексте Unit ${n} →</a></p>` : ''}</section>
            ${fri ? `<section class="sp-card"><span class="eyebrow">Пятница</span><h2>Перескажи вслух, что прошёл за неделю</h2>${units.length ? `<ul class="sp-units">${units.map((u) => `<li><a href="#/u/${u}">Unit ${u}</a> <span lang="en">${esc(h.grammar.title(u))}</span></li>`).join('')}</ul>` : '<p class="muted small">Юниты недели появятся после практики.</p>'}<p class="muted small">По одному предложению-примеру на каждый юнит: «This week I learned … For example, …»</p>${noteBox('recap:' + t.date, 'Мой пересказ недели', { rows: 4, lang: 'en' })}</section>` : ''}
            ${methodAside(m)}</div>`;
        }
      },
      prep: {
        html: (t, w) => {
          const qi = []; let flat = 0;
          return `<div class="sp-work">
            <section class="sp-card"><span class="eyebrow">1 · Текст недели по памяти · третий проход</span><h2>${ext(w.url, w.title)}</h2><p class="muted small">Перескажи вслух, не открывая. Застрял — подсмотри свой русский пересказ вторника.</p>${note('retell:w' + w.n) ? `<details><summary>Подсказка: мой пересказ</summary><p class="sp-retell">${esc(note('retell:w' + w.n))}</p></details>` : '<p class="small muted">Пересказа вторника нет — перескажи по памяти и сверь с оригиналом.</p>'}${recorderBlock()}${noteBox('weak:w' + w.n, 'Что забылось (слабые места)', { rows: 2, lang: 'en' })}</section>
            <section class="sp-card"><span class="eyebrow">2 · Рассказ на 2 минуты</span><h2>Собери историю из пяти частей</h2><div class="sp-storybar">${P.STORY.parts.map((p) => `<span style="flex:${p.sec}"><b>${esc(p.title)}</b><small>${p.sec} с</small></span>`).join('')}</div>
              ${P.STORY.parts.map((p) => `<div class="sp-part"><h4>${esc(p.title)} <small>${esc(p.hint)}</small></h4><div class="sp-frames">${p.frames.map((f) => `<button type="button" class="sp-frame" data-part="${p.id}" lang="en">${esc(f)}</button>`).join('')}</div>${noteBox('story:' + t.date + ':' + p.id, '', { rows: 2, lang: 'en' })}</div>`).join('')}
              <p class="small"><b>Связки:</b> ${P.STORY.linkers.map((l) => `<span class="sp-tag" lang="en">${esc(l)}</span>`).join(' ')}</p>
              <details class="sp-example"><summary>Пример рассказа (≈ 2 минуты)</summary><p lang="en" class="sp-sample">${esc(P.STORY.sample)}</p>${sayBtns(P.STORY.sample)}</details>
              <div class="sp-rehearse"><button class="btn primary sp-rehearse-go" type="button">${icon('play')} Репетиция: 2 минуты</button><span class="sp-rehearse-now" aria-live="polite"></span></div>${recorderBlock('Записать репетицию')}</section>
            <section class="sp-card"><span class="eyebrow">3 · 5–7 вопросов собеседнику</span>${P.QUESTIONS.map((g) => `<h4>${esc(g.g)}</h4><div class="sp-qs">${g.q.map((q) => { const i = flat++; qi.push(q); return `<label class="sp-q"><input type="checkbox" data-q="${i}"${checked('q:' + t.date, i) ? ' checked' : ''}><span lang="en">${esc(q)}</span></label>`; }).join('')}</div>`).join('')}<p class="small sp-qcount"></p>${noteBox('myq:' + t.date, 'Свои вопросы', { rows: 2, lang: 'en' })}</section>
            <section class="sp-card"><span class="eyebrow">4 · 10 фраз недели в банк</span><p>В банке на этой неделе: <b>${weekPhrases()}</b> из 10. Бери из текста, роликов и прошлого разбора.</p><i class="sp-meter"><i style="width:${Math.min(100, weekPhrases() * 10)}%"></i></i>${bankForm('из текста')}</section></div>`;
        },
        wire: (t, w, body) => {
          const key = 'q:' + t.date;
          const count = () => { const n = (state.checks[key] || []).length; $('.sp-qcount', body).textContent = `Выбрано: ${n} ${n >= 5 && n <= 7 ? '— отлично' : n < 5 ? '— нужно 5–7' : '— можно меньше'}`; };
          $$('[data-q]', body).forEach((c) => { c.onchange = () => { set((s) => S.toggleCheck(s, key, +c.dataset.q)); count(); }; });
          count();
          $$('.sp-frame', body).forEach((b) => { b.onclick = () => { const ta = $(`[data-note="story:${t.date}:${b.dataset.part}"]`, body); ta.value = (ta.value ? ta.value.trim() + ' ' : '') + b.textContent.replace(/…/g, ''); ta.focus(); ta.dispatchEvent(new Event('input')); }; });
          const go2 = $('.sp-rehearse-go', body), now = $('.sp-rehearse-now', body); let tm = null;
          go2.onclick = () => {
            if (tm) { clearInterval(tm); tm = null; go2.innerHTML = `${icon('play')} Репетиция: 2 минуты`; now.textContent = ''; return; }
            let s = 0; go2.textContent = 'Стоп';
            const step = () => { let acc = 0; const p = P.STORY.parts.find((x) => (acc += x.sec) > s) || P.STORY.parts[P.STORY.parts.length - 1]; now.innerHTML = `<b>${esc(p.title)}</b> · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $$('.sp-storybar span', body).forEach((x, i) => x.classList.toggle('is-now', P.STORY.parts[i] === p)); if (++s > 120) { clearInterval(tm); tm = null; go2.innerHTML = `${icon('play')} Ещё раз`; now.textContent = 'Две минуты — как прошло?'; } };
            step(); tm = setInterval(step, 1000);
          };
          cleanups.push(() => clearInterval(tm));
          wireBankForms();
        }
      },
      talk: {
        html: (t) => {
          const prep = Study.shift(t.date, -1), flat = P.QUESTIONS.flatMap((g) => g.q), picked = (state.checks['q:' + prep] || []).map((i) => flat[i]).filter(Boolean);
          const story = P.STORY.parts.map((p) => [p.title, note('story:' + prep + ':' + p.id)]).filter(([, v]) => v);
          const unused = phrases().filter((p) => !p.used);
          const seed = Study.date(t.date).getDate(), five = unused.slice().sort((a, b) => ((a.phrase.length * seed) % 7) - ((b.phrase.length * seed) % 7)).slice(0, 5);
          const tk = S.talk(state, t.date);
          return `<div class="sp-work"><section class="sp-card"><span class="eyebrow">Перед звонком</span>${checklist('before:' + t.date, ['Включил запись и предупредил собеседника', 'Шпаргалка ниже открыта на втором экране или распечатана', 'Вода рядом, 60 минут без спешки', 'Правило: не останавливаюсь на ошибке — говорю дальше'])}
            <div class="sp-two"><label class="sp-note"><span>С кем / где</span><input class="sp-partner" value="${esc(tk.partner)}" placeholder="Tandem, клуб, репетитор…"></label><p class="small">Найти собеседника: ${P.PARTNERS.map(([n, u]) => ext(u, n)).join(', ')}</p></div></section>
            <section class="sp-card sp-cheat"><span class="eyebrow">Шпаргалка</span><div class="sp-two"><div><h3>Мой рассказ</h3>${story.length ? story.map(([ti, v]) => `<p><small>${esc(ti)}</small><span lang="en">${esc(v)}</span></p>`).join('') : `<p class="muted small">Рассказ собирается в субботнем задании. <a href="#/plan/${prep}">Открыть субботу →</a></p>`}</div><div><h3>Мои вопросы</h3>${picked.length || note('myq:' + prep) ? `<ul lang="en">${picked.map((q) => `<li>${esc(q)}</li>`).join('')}${note('myq:' + prep) ? `<li>${esc(note('myq:' + prep))}</li>` : ''}</ul>` : '<ul lang="en">' + P.QUESTIONS[0].q.slice(0, 3).concat(P.QUESTIONS[1].q.slice(0, 3)).map((q) => `<li>${esc(q)}</li>`).join('') + '</ul>'}</div></div>
              <h3>5 фраз из банка — использовать сегодня</h3>${five.length ? `<ul class="sp-five">${five.map((p) => `<li><label><input type="checkbox" data-used="${esc(p.id)}"> <b lang="en">${esc(p.phrase)}</b></label><small>${esc(p.meaning === '—' ? '' : p.meaning)}</small></li>`).join('')}</ul><p class="muted small">Отметь после разговора — фраза станет «использованной» в банке.</p>` : '<p class="muted small">Банк пуст — добавь фразы в задании «Смотреть».</p>'}
              <h3>Если застрял</h3><div class="sp-survival">${P.SURVIVAL.map(([en, ru]) => `<button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></button>`).join('')}</div></section>
            ${methodAside(P.METHODS.talk)}</div>`;
        },
        wire: (t, w, body) => {
          $$('[data-used]', body).forEach((c) => { c.onchange = () => h.phrases.setUsed(c.dataset.used, c.checked); });
          const pi = $('.sp-partner', body); pi.onchange = () => set((s) => S.setTalk(s, t.date, { partner: pi.value.slice(0, 80) }));
        }
      },
      debrief: {
        html: (t) => {
          const tk = S.talk(state, t.date), first = t.date === P.TALKS[0];
          return `<div class="sp-work"><section class="sp-card"><span class="eyebrow">1 · Расшифровка</span><h2>Вставь текст записи</h2><p class="muted small">Включи автоматическую расшифровку в приложении звонка или диктофона. Оставь только свои реплики. Аудио здесь не расшифровывается — нужен текст.${first ? ' Это первая запись: с ней будем сравнивать прогресс 31 декабря.' : ''}</p>
              <textarea class="sp-transcript" rows="9" lang="en" placeholder="So, um, I work as a developer and I am agree that…">${esc(tk.transcript)}</textarea><div class="actions"><button class="btn primary sp-analyze" type="button">Разобрать локально</button></div><div class="sp-analysis" aria-live="polite"></div><div class="sp-ai-host"></div></section>
            <section class="sp-card"><span class="eyebrow">2 · Где запнулся</span><h2>3 фразы, на которых споткнулся</h2>${[0, 1, 2].map((i) => `<input class="sp-stumble" data-i="${i}" lang="en" value="${esc(tk.stumbles[i] || '')}" placeholder="Фраза ${i + 1}">`).join('')}</section>
            <section class="sp-card"><span class="eyebrow">3 · Мой список ошибок</span><h2>Ошибки → упражнения на понедельник</h2><p class="muted small">Добавляй из локального разбора, разбора ИИ или вручную. Русский смысл нужен, чтобы в понедельник переводить с русского вслух.</p>
              <form class="sp-err-form"><input name="said" lang="en" placeholder="Как сказал" aria-label="Как сказал"><input name="fix" lang="en" required placeholder="Как правильно" aria-label="Как правильно"><input name="ru" placeholder="По-русски" aria-label="По-русски"><select name="cat" aria-label="Тип">${Object.entries(P.ERROR_CATS).map(([kk, v]) => `<option value="${kk}">${esc(v)}</option>`).join('')}</select><button class="btn small primary" type="submit">Добавить</button></form>
              <ul class="sp-errs">${tk.errors.map((e) => `<li class="c-${e.cat}"><span class="sp-dot c-${e.cat}"></span><div><s lang="en">${esc(e.said)}</s> → <b lang="en">${esc(e.fix)}</b>${e.ru ? `<small>${esc(e.ru)}</small>` : ''}</div><small>${esc(P.ERROR_CATS[e.cat])}</small><button class="btn small ghost" type="button" data-del="${e.id}" aria-label="Убрать">×</button></li>`).join('') || '<li class="muted">Пока пусто.</li>'}</ul></section>
            ${methodAside(P.METHODS.talk)}</div>`;
        },
        wire: (t, w, body) => {
          const ta = $('.sp-transcript', body);
          let tm = null; ta.oninput = () => { clearTimeout(tm); tm = setTimeout(() => set((s) => S.setTalk(s, t.date, { transcript: ta.value })), 500); };
          cleanups.push(() => { if (tm) { clearTimeout(tm); set((s) => S.setTalk(s, t.date, { transcript: ta.value })); } });
          const addErr = (e) => { set((s) => S.addError(s, t.date, e)); h.rerender(); toast('Ошибка добавлена в колоду понедельника'); };
          const analyze = () => {
            const a = S.analyze(ta.value);
            if (!a.words) { $('.sp-analysis', body).innerHTML = '<p class="muted">Вставь расшифровку.</p>'; return; }
            const maxF = Math.max(1, ...a.fillers.map((f) => f[1]));
            $('.sp-analysis', body).innerHTML = `<div class="sp-stats sp-mini"><div><b>${a.words}</b><span>слов</span></div><div><b>${a.sentences}</b><span>предложений</span></div><div><b>${a.avg}</b><span>слов в предложении</span></div><div><b>${a.fillers.reduce((n, f) => n + f[1], 0)}</b><span>слов-паразитов</span></div></div>
              ${a.fillers.length ? `<h4>Слова-паразиты</h4><div class="sp-hbars">${a.fillers.map(([f, n]) => `<div><span lang="en">${esc(f)}</span><i style="width:${n / maxF * 100}%"></i><b>${n}</b></div>`).join('')}</div><p class="small muted">Замени их фразами «выиграть время»: Let me think… / How can I put it…</p>` : ''}
              ${a.repeated.length ? `<h4>Часто повторяешь</h4><p>${a.repeated.map(([w2, n]) => `<span class="sp-tag" lang="en">${esc(w2)} ×${n}</span>`).join(' ')}</p><p class="small muted">Подбери к 1–2 из них синонимы — однообразие тоже стоит прокачать.</p>` : ''}
              <h4>Найдено по типичным ошибкам</h4>${a.flags.length ? `<ul class="sp-flags">${a.flags.map((f, i) => `<li><p lang="en">«${esc(f.sentence)}»</p><p><s lang="en">${esc(f.wrong)}</s> → <b lang="en">${esc(f.right)}</b> <small>${esc(f.why)}</small></p><button class="btn small" type="button" data-flag="${i}">+ В мой список</button></li>`).join('')}</ul>` : '<p class="muted small">Типичных ошибок из базы не найдено. Это не значит, что их нет: времена, артикли и выбор слов надёжнее проверяет разбор ИИ или Claude в чате.</p>'}`;
            $$('[data-flag]', body).forEach((b) => { b.onclick = () => { const f = a.flags[+b.dataset.flag]; addErr({ said: f.sentence, fix: f.right, ru: P.COMMON_ERRORS[f.i].ru, cat: f.cat, note: f.why }); }; });
          };
          $('.sp-analyze', body).onclick = () => { set((s) => S.setTalk(s, t.date, { transcript: ta.value })); analyze(); };
          if (ta.value.trim()) analyze();
          if (h.aiAttach) h.aiAttach($('.sp-ai-host', body), t.date, () => ta.value.slice(0, 4000), (corrections) => {
            const host = $('.sp-ai-host', body);
            const box = document.createElement('div'); box.className = 'sp-ai-import';
            box.innerHTML = `<h4>Перенести исправления ИИ в список</h4>${corrections.filter((c) => c.kind === 'error').map((c, i) => `<button class="btn small" type="button" data-ai="${i}" lang="en">+ ${esc(c.suggestion)}</button>`).join(' ') || '<p class="muted small">Ошибок для переноса нет.</p>'}`;
            host.appendChild(box);
            $$('[data-ai]', box).forEach((b) => { b.onclick = () => { const c = corrections.filter((x) => x.kind === 'error')[+b.dataset.ai]; addErr({ said: c.original, fix: c.suggestion, note: c.reason, cat: 'other' }); }; });
          });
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
          return `<div class="sp-work"><section class="sp-card"><span class="eyebrow">Собеседник</span><h2>Договорись заранее — в понедельник или вторник</h2><p class="small">Полчаса проще найти, чем час: ${P.PARTNERS.map(([n, u]) => ext(u, n)).join(', ')}, коллега, разговорный клуб. Удобнее всего — постоянный партнёр на каждую среду.</p>
              <div class="sp-two"><label class="sp-note"><span>С кем / где</span><input class="sp-partner" value="${esc(tk.partner)}" placeholder="Tandem, коллега, клуб…"></label>${checklist('midbefore:' + t.date, ['Время договорено', 'Запись включена — по желанию', 'Правило: не останавливаюсь на ошибке'])}</div>
              <p class="muted small">Не нашёлся собеседник? Не пропускай: сделай два монолога 4-3-2 на разные темы${fallback ? ` в <a href="#/do/${fallback.id}">тренажёре монолога</a>` : ''} и найди партнёра к следующей среде.</p></section>
            <section class="sp-card sp-cheat"><span class="eyebrow">Тема — ты её уже проговаривал</span>${topics.length ? topics.map((tp) => `<div class="sp-mid-topic"><h3 lang="en">${esc(tp.en)}</h3><ul lang="en">${tp.q.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></div>`).join('') : `<p class="muted small">Монологов пока нет — возьми любую тему из списка вопросов.</p><ul lang="en">${P.QUESTIONS[0].q.slice(0, 4).map((q) => `<li>${esc(q)}</li>`).join('')}</ul>`}
              <h3>Вопросы собеседнику</h3><ul lang="en"><li>What about you — how is it in your country?</li><li>Have you ever…?</li><li>What would you do if…?</li><li>What do you usually do on weekdays after work?</li></ul>
              ${five.length ? `<h3>Вставь 2–3 фразы из банка</h3><ul class="sp-five">${five.map((p) => `<li><label><input type="checkbox" data-used="${esc(p.id)}"> <b lang="en">${esc(p.phrase)}</b></label><small>${esc(p.meaning === '—' ? '' : p.meaning)}</small></li>`).join('')}</ul>` : ''}
              <h3>Последние 5 минут — попроси исправить</h3><div class="sp-survival">${[["Could you correct two or three mistakes I made today?", 'Исправишь 2–3 моих ошибки?'], ["Was there anything that sounded unnatural?", 'Что звучало неестественно?'], ["How would you say what I tried to say about…?", 'Как бы ты сказал то, что я пытался про…?']].map(([en, ru]) => `<button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></button>`).join('')}</div>
              <h3>Если застрял</h3><div class="sp-survival">${P.SURVIVAL.slice(0, 6).map(([en, ru]) => `<button type="button" data-say="${esc(en)}"><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></button>`).join('')}</div></section>
            <section class="sp-card"><span class="eyebrow">Сразу после — 3 минуты</span><h2>Что исправил собеседник или что не смог сказать</h2><p class="muted small">Каждая строка — карточка в колоду понедельника.</p>
              <form class="sp-err-form"><input name="said" lang="en" placeholder="Как сказал" aria-label="Как сказал"><input name="fix" lang="en" required placeholder="Как правильно" aria-label="Как правильно"><input name="ru" placeholder="По-русски" aria-label="По-русски"><select name="cat" aria-label="Тип">${Object.entries(P.ERROR_CATS).map(([kk, v]) => `<option value="${kk}">${esc(v)}</option>`).join('')}</select><button class="btn small primary" type="submit">В колоду</button></form>
              <ul class="sp-errs">${tk.errors.map((e) => `<li class="c-${e.cat}"><span class="sp-dot c-${e.cat}"></span><div><s lang="en">${esc(e.said)}</s> → <b lang="en">${esc(e.fix)}</b>${e.ru ? `<small>${esc(e.ru)}</small>` : ''}</div><small>${esc(P.ERROR_CATS[e.cat])}</small><button class="btn small ghost" type="button" data-del="${e.id}" aria-label="Убрать">×</button></li>`).join('')}</ul></section>
            ${methodAside(P.METHODS.talk)}</div>`;
        },
        wire: (t, w, body) => {
          $$('[data-used]', body).forEach((c) => { c.onchange = () => h.phrases.setUsed(c.dataset.used, c.checked); });
          const pi = $('.sp-partner', body); pi.onchange = () => set((s) => S.setTalk(s, t.date, { partner: pi.value.slice(0, 80) }));
          const f = $('.sp-err-form', body);
          f.onsubmit = (e) => { e.preventDefault(); set((s) => S.addError(s, t.date, { said: f.elements.said.value, fix: f.elements.fix.value, ru: f.elements.ru.value, cat: f.elements.cat.value })); h.rerender(); toast('Ошибка добавлена в колоду понедельника'); };
          $$('[data-del]', body).forEach((b) => { b.onclick = () => { set((s) => S.removeError(s, t.date, b.dataset.del)); h.rerender(); }; });
        }
      },
      monologue: {
        html: (t, w, m) => {
          const mo = S.mono(state, t.date), ti = S.monoTopic(state, t.date), tp = P.MONO_TOPICS[ti], hist = S.monoHistory(state).filter((r) => r.day !== t.date).slice(-10);
          const unit = h.grammar.closed(t.date) || h.grammar.planned(t.date), unitTitle = unit ? h.grammar.title(unit) : '';
          return `<div class="sp-work"><section class="sp-card sp-mono-topic"><span class="eyebrow">Тема дня</span><h2 lang="en">${esc(tp.en)}</h2><p class="muted">${esc(tp.ru)}</p><p><b>Грамматика в помощь:</b> <span lang="en">${esc(tp.hook)}</span>${unit && Study.isLessonDay(t.date) ? ` · и юнит дня: Unit ${unit} <span lang="en">${esc(unitTitle)}</span>` : ''}</p><ul class="sp-mono-q">${tp.q.map((q) => `<li lang="en">${esc(q)}</li>`).join('')}</ul>
              <div class="actions"><button class="btn small ghost sp-topic-next" type="button"${mo.rounds.length ? ' disabled title="Тема закреплена после первого раунда"' : ''}>Другая тема</button></div>
              ${t.optional ? `<details class="small"><summary>Видео по желанию — не входит в 10 минут</summary><div class="sp-links">${t.optional.map(([u, n, l]) => `${ext(u, n)}${l ? `<small>${esc(l)}</small>` : ''}`).join('')}</div><p class="muted">Можно взять темой пересказ ролика: что за люди, о чём говорили, что запомнилось.</p></details>` : ''}</section>
            <section class="sp-card"><span class="eyebrow">Три раунда, одно содержание</span><h2>4 → 3 → 2 минуты</h2>${h.SR ? '<p class="muted small">Нажми «Старт» и говори. Текст пишется сам, по окончании раунда считаются слова в минуту. Говори в полный голос, не останавливайся.</p>' : '<p class="muted small">Браузер не распознаёт речь — таймер и запись работают, слова в минуту не посчитаются. Распознавание есть в Chrome.</p>'}
              <div class="sp-rounds">${S.MONO_ROUNDS.map((sec, i) => { const r = mo.rounds[i], v = S.wpm(r); return `<div class="sp-round${r && r.sec ? ' is-done' : ''}" data-round="${i}"><header><b>Раунд ${i + 1}</b><span>${sec / 60} мин</span></header><div class="sp-round-clock">${r && r.sec ? (v ? `<b>${v}</b><small>слов/мин</small>` : `<b>${Math.round(r.sec / 60 * 10) / 10}</b><small>мин</small>`) : `<b>${sec / 60}:00</b><small>не начат</small>`}</div><button class="btn small ${r && r.sec ? 'ghost' : 'primary'} sp-round-go" type="button">${r && r.sec ? 'Заново' : 'Старт'}</button><p class="sp-round-text" lang="en">${r && r.text ? esc(r.text.slice(0, 400)) + (r.text.length > 400 ? '…' : '') : ''}</p></div>`; }).join('')}</div>
              ${recorderBlock('Записать звук (по желанию)')}</section>
            <section class="sp-card"><span class="eyebrow">Разбор последнего раунда</span><div class="sp-mono-out" aria-live="polite"></div>
              <ul class="sp-errs">${mo.errors.map((e) => `<li class="c-${e.cat}"><span class="sp-dot c-${e.cat}"></span><div><s lang="en">${esc(e.said)}</s> → <b lang="en">${esc(e.fix)}</b></div><small>${esc(P.ERROR_CATS[e.cat])}</small></li>`).join('')}</ul>
              <form class="sp-err-form sp-mono-err"><input name="said" lang="en" placeholder="Как сказал" aria-label="Как сказал"><input name="fix" lang="en" required placeholder="Как правильно" aria-label="Как правильно"><input name="ru" placeholder="По-русски" aria-label="По-русски"><select name="cat" aria-label="Тип">${Object.entries(P.ERROR_CATS).map(([kk, v]) => `<option value="${kk}">${esc(v)}</option>`).join('')}</select><button class="btn small primary" type="submit">В колоду</button></form><p class="small muted">Заметил ошибку сам — впиши. Она придёт карточкой в понедельник вместе с ошибками из разговоров.</p></section>
            ${hist.length ? `<section class="sp-card"><span class="eyebrow">Беглость по дням</span><h2>Слова в минуту, последний раунд</h2><div class="sp-wpm">${hist.map((r) => `<div><i style="height:${Math.min(100, r.wpm / 1.6)}%"></i><b>${r.wpm}</b><small>${esc(short(r.day))}</small></div>`).join('')}</div><p class="small muted">Ориентир: 80–100 — медленно, но связно; 110–130 — уверенный разговорный темп.</p></section>` : ''}
            ${methodAside(m)}</div>`;
        },
        wire: (t, w, body) => {
          const nt = $('.sp-topic-next', body);
          nt.onclick = () => { set((s) => S.setMono(s, t.date, { topic: (S.monoTopic(s, t.date) + 1) % P.MONO_TOPICS.length })); h.rerender(); };
          const out = $('.sp-mono-out', body), mo = () => S.mono(state, t.date);
          const addErr = (e) => { set((s) => S.addMonoError(s, t.date, e)); h.rerender(); toast('Ошибка добавлена в колоду понедельника'); };
          const showAnalysis = () => {
            const last = mo().rounds.filter((r) => r.text).pop();
            if (!last) { out.innerHTML = '<p class="muted small">Появится после раунда с распознанным текстом.</p>'; return; }
            const a = S.analyze(last.text), f = a.fillers.reduce((n, x) => n + x[1], 0), vs = mo().rounds.map(S.wpm);
            out.innerHTML = `<div class="sp-stats sp-mini"><div><b>${S.wpm(last) || '—'}</b><span>слов в минуту</span></div><div><b>${a.words}</b><span>слов</span></div><div><b>${f}</b><span>слов-паразитов</span></div><div><b>${vs.filter(Boolean).length > 1 ? (vs.filter(Boolean).pop() - vs.filter(Boolean)[0] >= 0 ? '+' : '') + (vs.filter(Boolean).pop() - vs.filter(Boolean)[0]) : '—'}</b><span>темп: последний раунд к первому</span></div></div>
              ${a.fillers.length ? `<p>Паразиты: ${a.fillers.map(([x, n]) => `<span class="sp-tag" lang="en">${esc(x)} ×${n}</span>`).join(' ')}</p>` : ''}
              ${a.repeated.length ? `<p>Повторяешь: ${a.repeated.map(([x, n]) => `<span class="sp-tag" lang="en">${esc(x)} ×${n}</span>`).join(' ')}</p>` : ''}
              ${a.flags.length ? `<ul class="sp-flags">${a.flags.map((fl, i) => `<li><p lang="en">«${esc(fl.sentence)}»</p><p><s lang="en">${esc(fl.wrong)}</s> → <b lang="en">${esc(fl.right)}</b> <small>${esc(fl.why)}</small></p><button class="btn small" type="button" data-flag="${i}">+ В колоду</button></li>`).join('')}</ul>` : '<p class="muted small">Типичных ошибок из базы не найдено. Распознавание само «исправляет» часть ошибок, так что слушай запись и вписывай замеченное ниже.</p>'}`;
            $$('[data-flag]', out).forEach((b) => { b.onclick = () => { const fl = a.flags[+b.dataset.flag]; addErr({ said: fl.sentence, fix: fl.right, ru: P.COMMON_ERRORS[fl.i].ru, cat: fl.cat, note: fl.why }); }; });
          };
          showAnalysis();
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
            if (save && sec >= 5) { set((s) => S.setRound(s, t.date, a.i, sec, a.text())); toast(`Раунд ${a.i + 1} записан`); }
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
                rec.onerror = (e) => { if (e.error === 'not-allowed') { toast('Нет доступа к микрофону — раунд идёт без распознавания'); live = false; } };
                rec.onend = () => { if (live && active && active.i === i) { try { startRec(); } catch (err) { /* ignore */ } } };
                try { rec.start(); } catch (err) { /* ignore */ }
              };
              active = { i, start, text: () => (finals + ' ' + interim).trim(), stopRec: () => { live = false; if (rec) try { rec.stop(); } catch (err) { /* ignore */ } } };
              startRec();
              el.classList.add('is-live'); btn.textContent = 'Стоп'; btn.className = 'btn small primary sp-round-go';
              const draw = () => { const left = Math.max(0, limit - Math.round((Date.now() - start) / 1000)); clock.innerHTML = `<b>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b><small>${Rec ? 'говори — слушаю' : 'говори'}</small>`; if (!left) finish(true); };
              active.tick = setInterval(draw, 500); draw();
            };
          });
        }
      },
      errors: {
        html: (t) => {
          const last = S.lastTalkBefore(state, t.date), unused = phrases().filter((p) => !p.used).slice(0, 10);
          return `<div class="sp-work"><section class="sp-card"><span class="eyebrow">${last ? 'Разбор ' + short(last) : 'Своих ошибок пока нет'}</span><h2>Переведи с русского вслух, потом впиши</h2><p class="muted small">${last ? 'Карточки из твоих разборов и монологов. Ошибся — вернётся завтра, верно — через 3, 7, 14 дней.' : 'Пока нет внесённого разбора — колода из типичных ошибок русскоговорящих. Внеси свой разбор в задании воскресенья, и здесь будут твои фразы.'}</p><div class="sp-drill-host"></div></section>
            <section class="sp-card"><span class="eyebrow">Банк фраз</span><h2>Перечитай вслух то, что ещё не говорил в разговоре</h2>${unused.length ? `<ul class="sp-bank-list">${unused.map((p) => `<li><div><b lang="en">${esc(p.phrase)}</b><span>${esc(p.meaning === '—' ? '' : p.meaning)}</span></div>${sayBtns(p.phrase, '')}</li>`).join('')}</ul>` : '<p class="muted">Все фразы уже использованы — отличный знак.</p>'}</section></div>`;
        },
        wire: (t, w, body) => drillErrors($('.sp-drill-host', body), today())
      },
      repeatWeek: {
        html: (t, w, m) => {
          const pw = weekOfFri(t.date);
          if (!pw) return '';
          return `<div class="sp-work">${stepsBlock(t, m)}<section class="sp-card"><span class="eyebrow">Текст прошлой недели</span><h2>${esc(pw.title)}</h2><p class="muted small">Сначала по памяти — без подсказок. Потом открой русский пересказ, в конце — оригинал.</p>${recorderBlock('Записать по памяти')}
            <details><summary>Шаг 2 · мой русский пересказ</summary>${note('retell:w' + pw.n) ? `<p class="sp-retell">${esc(note('retell:w' + pw.n))}</p>` : '<p class="muted small">Пересказа нет — восстанови текст по оригиналу.</p>'}</details>
            <details><summary>Шаг 3 · оригинал</summary><p>${ext(pw.url, pw.title)}</p></details>${noteBox('weak:w' + pw.n, 'Слабые места: что забылось', { rows: 3, lang: 'en' })}</section>
            <section class="sp-card"><span class="eyebrow">Остаток времени</span><h2>Проговори с диктором прошлый ролик</h2><p>${ext(pw.video.url, pw.video.title)} — или любой ролик engVid из прошлых недель.</p></section>${DIAGRAMS.curve()}</div>`;
        }
      },
      repeatAll: {
        html: (t) => {
          const ws = P.WEEKS.filter((w) => w.final === t.date);
          return `<div class="sp-work">${DIAGRAMS.curve()}${ws.map((w) => `<section class="sp-card"><span class="eyebrow">Неделя ${w.n} · итоговый повтор</span><h2>${ext(w.url, w.title)}</h2>${checklist('final:' + t.date + ':' + w.n, ['Сказал по памяти', 'Сверил с оригиналом', 'Забытое проговорил ещё раз'], 'is-simple')}${note('weak:w' + w.n) ? `<p class="small"><b>Слабые места раньше:</b> ${esc(note('weak:w' + w.n))}</p>` : ''}${note('retell:w' + w.n) ? `<details><summary>Мой русский пересказ</summary><p class="sp-retell">${esc(note('retell:w' + w.n))}</p></details>` : ''}</section>`).join('')}${recorderBlock()}</div>`;
        }
      },
      final: {
        html: (t) => {
          const first = S.talk(state, P.TALKS[0]), stats = S.errorStats(state);
          return `<div class="sp-work"><section class="sp-card"><span class="eyebrow">Итоговая запись</span><h2>2–3 минуты о себе или о месяце</h2><p class="muted small">Без подготовки. Опора — пять частей рассказа: начало, главное, мнение, планы, вопрос.</p><div class="sp-storybar">${P.STORY.parts.map((p) => `<span style="flex:${p.sec}"><b>${esc(p.title)}</b></span>`).join('')}</div>${recorderBlock('Записать итог')}</section>
            <section class="sp-card"><span class="eyebrow">Сравни с 29 ноября</span>${first.stumbles.filter(Boolean).length ? `<p><b>Тогда запинался на:</b> ${first.stumbles.filter(Boolean).map((s) => `<span lang="en">${esc(s)}</span>`).join(' · ')}</p>` : '<p class="muted small">Первая запись не внесена — сравни по памяти.</p>'}${stats.length > 1 ? `<p class="small">Ошибок в разборах: ${stats.map((r) => r.errors).join(' → ')}</p>` : ''}${checklist('compare', ['Паузы стали короче', 'Использую связки вместо «um»', 'Строю вопросы сразу правильно', 'Ударения в длинных словах на месте', 'Говорю дольше без остановки'], 'is-simple')}${noteBox('final:reflection', 'Что стало лучше, где ещё запинаюсь', { rows: 4 })}</section></div>`;
        }
      },
      january: { html: () => `<div class="sp-work">${januaryTab()}</div>` }
    };

    // ---------- standalone drills ----------
    function drillPage(kind) {
      cleanup();
      const map = { shadow: ['Shadowing по фразам', 'Ритм, ударения и связки: эхо → наложение → проверка микрофоном.', drillShadow], stress: ['Ударения', 'Длинные слова и пары сущ./гл. с разным ударением.', drillStress], translate: ['Перевод с русского', 'Короткие фразы с типичными ловушками и ссылкой на юнит Мёрфи.', drillTranslate], errors: ['Мои ошибки', 'Карточки из разборов разговоров; без разбора — типичные ошибки русскоговорящих.', (el) => drillErrors(el, today())] }[kind];
      if (!map) return go('#/today');
      app.innerHTML = `<div class="sp-page page-narrow"><div class="crumbs"><a href="#/today">Сегодня</a> / Тренажёры</div><span class="eyebrow">Тренажёр</span><h1>${esc(map[0])}</h1><p class="page-intro">${esc(map[1])}</p><nav class="sp-tabs">${[['shadow', 'Shadowing'], ['stress', 'Ударения'], ['translate', 'Перевод'], ['errors', 'Ошибки']].map(([id, l]) => `<a href="#/drill/${id}"${id === kind ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav><section class="sp-card"><div class="sp-drill-host"></div></section></div>`;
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
      (Array.isArray(old) ? old : []).forEach((p) => { if (p && p.en && !phrases().some((x) => x.phrase.toLowerCase() === String(p.en).toLowerCase())) h.phrases.add({ en: String(p.en), ru: String(p.ru || ''), src: String(p.src || 'из трекера'), used: !!p.used, created: +p.created || Date.now() }); });
      if (r.tasks) setTimeout(() => toast(`Перенесено из старого трекера: ${r.tasks} отметок`), 400);
    }
    migrateLegacy();

    return { todayPage, planPage, doPage, drillPage, bankPanel, cleanup, isDone: (id) => S.isDone(state, S.task(id), ctx), todayProgress: () => S.dayProgress(state, today(), ctx) };
  };
})(window);
