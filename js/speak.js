/* Speaking plan state: task marks, notes, talk debriefs and drills. Pure functions, testable with Node.js. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const P = node ? require('./speak-data.js') : root.EGIUSpeakData;
  const Study = node ? require('./study.js') : root.EGIUStudy;
  const object = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  const TASKS = new Map();
  P.DAYS.forEach((d) => d.tasks.forEach((t, i) => TASKS.set(t.id, { ...P.TYPES[t.type], ...t, date: d.date, index: i })));
  // Sunday hour-long talks plus the short Wednesday ones.
  const TALK_DAYS = [...new Set(P.TALKS.concat(P.DAYS.filter((d) => d.tasks.some((t) => t.type === 'midTalk')).map((d) => d.date)))].sort();
  const DAY_BY = new Map(P.DAYS.map((d) => [d.date, d]));
  const task = (id) => TASKS.get(id) || null;
  const tasksFor = (day) => (DAY_BY.get(day) ? DAY_BY.get(day).tasks.map((t) => TASKS.get(t.id)) : []);
  const allTasks = () => [...TASKS.values()];
  const inPlan = (day) => day >= P.START && day <= P.END;
  const weekOf = (day) => P.WEEKS.find((w) => day >= w.from && day <= w.to) || null;

  function cleanError(e) {
    e = object(e);
    const said = str(e.said, 500).trim(), fix = str(e.fix, 500).trim();
    if (!fix) return null;
    return { id: /^[\w-]{1,60}$/.test(e.id) ? e.id : 'e' + Math.random().toString(36).slice(2, 10), said, fix, ru: str(e.ru, 500).trim(), cat: P.ERROR_CATS[e.cat] ? e.cat : 'other', note: str(e.note, 500).trim() };
  }
  function normalize(raw) {
    raw = object(raw);
    const s = { version: 1, done: {}, notes: {}, checks: {}, talks: {}, drill: {}, mono: {}, steps: {}, topup: {}, imported: raw.imported === true };
    Object.entries(object(raw.steps)).forEach(([id, v]) => {
      const t = TASKS.get(id); if (!t || !Array.isArray(v)) return;
      const ids = flowOf(t).map((x) => x.id), ok = [...new Set(v.filter((x) => ids.includes(x)))];
      if (ok.length) s.steps[id] = ok;
    });
    Object.entries(object(raw.topup)).forEach(([day, v]) => { if (Study.date(day) && v === 1) s.topup[day] = 1; });
    Object.entries(object(raw.done)).forEach(([id, v]) => { if (TASKS.has(id) && (v === 1 || v === true)) s.done[id] = 1; });
    Object.entries(object(raw.notes)).forEach(([k, v]) => { if (/^[\w:.-]{1,80}$/.test(k) && typeof v === 'string' && v.trim()) s.notes[k] = v.slice(0, 8000); });
    Object.entries(object(raw.checks)).forEach(([k, v]) => { if (/^[\w:.-]{1,80}$/.test(k) && Array.isArray(v)) s.checks[k] = [...new Set(v.filter((x) => Number.isInteger(x) && x >= 0 && x < 50))].sort((a, b) => a - b); });
    Object.entries(object(raw.talks)).forEach(([day, t]) => {
      if (!Study.date(day)) return;
      t = object(t);
      s.talks[day] = { transcript: str(t.transcript, 20000), stumbles: (Array.isArray(t.stumbles) ? t.stumbles : []).map((x) => str(x, 300)).slice(0, 3),
        errors: (Array.isArray(t.errors) ? t.errors : []).map(cleanError).filter(Boolean).slice(0, 40), minutes: Number.isInteger(t.minutes) && t.minutes >= 0 && t.minutes <= 300 ? t.minutes : null,
        partner: str(t.partner, 80), ai: t.ai && typeof t.ai === 'object' ? t.ai : null };
    });
    Object.entries(object(raw.drill)).forEach(([k, v]) => {
      v = object(v);
      if (/^[\w:.-]{1,80}$/.test(k) && Number.isInteger(v.stage) && v.stage >= 0 && v.stage <= 4 && Study.date(v.due)) s.drill[k] = { stage: v.stage, due: v.due, last: Study.date(v.last) ? v.last : null };
    });
    Object.entries(object(raw.mono)).forEach(([day, m]) => {
      if (!Study.date(day)) return;
      m = object(m);
      const rounds = (Array.isArray(m.rounds) ? m.rounds : []).slice(0, 3).map((r) => {
        r = object(r);
        return { sec: Number.isInteger(r.sec) && r.sec > 0 && r.sec <= 600 ? r.sec : 0, words: Number.isInteger(r.words) && r.words >= 0 && r.words < 5000 ? r.words : 0, text: str(r.text, 6000) };
      });
      s.mono[day] = { topic: Number.isInteger(m.topic) && m.topic >= 0 ? m.topic % P.MONO_TOPICS.length : null, rounds, errors: (Array.isArray(m.errors) ? m.errors : []).map(cleanError).filter(Boolean).slice(0, 20) };
    });
    return s;
  }

  const flowOf = (t) => (t && P.FLOWS && P.FLOWS[t.type]) || [];
  // ---------- daily 4-3-2 monologue ----------
  const MONO_ROUNDS = [240, 180, 120], S_ROUNDS = 3;
  const mono = (s, day) => s.mono[day] || { topic: null, rounds: [], errors: [] };
  const setMono = (s, day, patch) => normalize({ ...s, mono: { ...s.mono, [day]: { ...mono(s, day), ...patch } } });
  // A day's topic: the saved choice, otherwise a stable pick by date so the whole day talks about one thing.
  const monoTopic = (s, day) => { const m = mono(s, day); if (m.topic != null) return m.topic; const d = Study.date(day); return d ? Math.round(d / 864e5) % P.MONO_TOPICS.length : 0; };
  function setRound(s, day, i, sec, text) {
    const rounds = mono(s, day).rounds.slice();
    while (rounds.length < i) rounds.push({ sec: 0, words: 0, text: '' });
    const clean = String(text || '').trim();
    rounds[i] = { sec: Math.max(1, Math.round(sec)), words: clean ? clean.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length : 0, text: clean };
    return setMono(s, day, { rounds, topic: monoTopic(s, day) });
  }
  const wpm = (r) => r && r.sec >= 10 && r.words ? Math.round(r.words / r.sec * 60) : null;
  // Fluency per day: words per minute of the shortest (last recorded) round.
  function monoHistory(s) {
    return Object.keys(s.mono).sort().map((day) => {
      const rs = mono(s, day).rounds.filter((r) => wpm(r));
      return rs.length ? { day, wpm: wpm(rs[rs.length - 1]), rounds: rs.map(wpm) } : null;
    }).filter(Boolean);
  }
  const addMonoError = (s, day, e) => { const row = cleanError(e); return row ? setMono(s, day, { errors: mono(s, day).errors.concat(row) }) : s; };

  // ---------- marks and progress ----------
  // ctx.grammarClosed(day): Murphy tasks count as done when the grammar course closed a unit that day.
  // ---------- steps inside a task ----------
  // A step is done when ticked, or automatically: Murphy's unit step when the grammar course closed it, the monologue rounds after round three.
  function autoStep(s, t, id, ctx) {
    if (id === 'unit' && (t.type === 'murphy' || t.type === 'sGrammar')) return !!(ctx.grammarClosed && ctx.grammarClosed(t.date));
    if (id === 'rounds' && t.type === 'monologue') return mono(s, t.date).rounds.filter((r) => r && r.sec).length === S_ROUNDS;
    return false;
  }
  const stepDone = (s, t, id, ctx = {}) => !!(t && (s.done[t.id] || (s.steps && (s.steps[t.id] || []).includes(id)) || autoStep(s, t, id, ctx)));
  const isDone = (s, t, ctx = {}) => !!(t && (s.done[t.id] || (t.type === 'murphy' && ctx.grammarClosed && ctx.grammarClosed(t.date)) || (flowOf(t).length > 0 && flowOf(t).every((x) => stepDone(s, t, x.id, ctx)))));
  function setStep(s, id, step, value) {
    const t = TASKS.get(id); if (!t || !flowOf(t).some((x) => x.id === step)) return s;
    const cur = (s.steps && s.steps[id]) || [], next = value ? [...new Set(cur.concat(step))] : cur.filter((x) => x !== step);
    const steps = { ...(s.steps || {}) }; if (next.length) steps[id] = next; else delete steps[id];
    return { ...s, steps };
  }
  // Reopen a task: clears the legacy whole-task mark and its ticked steps.
  const reopen = (s, id) => { const done = { ...s.done }, steps = { ...(s.steps || {}) }; delete done[id]; delete steps[id]; return { ...s, done, steps }; };
  // Where the task stands: index of the first open step (or -1 when all done), minutes done/left.
  function taskState(s, t, ctx = {}) {
    const f = flowOf(t), done = f.map((x) => stepDone(s, t, x.id, ctx)), all = isDone(s, t, ctx);
    const doneMin = all ? t.min : f.reduce((n, x, i) => n + (done[i] ? x.min : 0), 0);
    const aloud = f.reduce((n, x, i) => n + (x.aloud && (all || done[i]) ? x.min : 0), 0);
    const core = f.find((x) => x.core), coreDone = all || !core || stepDone(s, t, core.id, ctx);
    return { steps: f, done, next: all ? -1 : done.indexOf(false), count: all ? f.length : done.filter(Boolean).length, all, doneMin, left: t.min - doneMin, aloud, core, coreDone, started: done.some(Boolean) };
  }

  // ctx.grammarPostponed(day): a Murphy lesson moved to the next lesson day leaves this day's tally.
  const isMoved = (s, t, ctx = {}) => !!(t && (t.type === 'murphy' || t.type === 'sGrammar') && !isDone(s, t, ctx) && ctx.grammarPostponed && ctx.grammarPostponed(t.date));
  const counted = (s, tasks, ctx) => tasks.filter((t) => !isMoved(s, t, ctx));
  const setDone = (s, id, value) => {
    if (!TASKS.has(id)) return s;
    const done = { ...s.done };
    if (value) done[id] = 1; else delete done[id];
    return { ...s, done };
  };
  function dayProgress(s, day, ctx) {
    const all = tasksFor(day), tasks = counted(s, all, ctx), states = tasks.map((t) => taskState(s, t, ctx)), done = tasks.filter((t, i) => states[i].all);
    const minutes = tasks.reduce((n, t) => n + t.min, 0), doneMin = states.reduce((n, x) => n + x.doneMin, 0);
    const coreMin = states.reduce((n, x) => n + (x.core ? x.core.min : 0), 0), kept = tasks.length > 0 && states.every((x) => x.coreDone);
    const nextIdx = states.findIndex((x) => !x.all), next = nextIdx < 0 ? null : { task: tasks[nextIdx], step: states[nextIdx].steps[states[nextIdx].next], state: states[nextIdx] };
    const coreLeft = states.reduce((n, x) => n + (x.coreDone || !x.core ? 0 : x.core.min), 0);
    return { tasks, states, moved: all.length - tasks.length, done: done.length, total: tasks.length, minutes, doneMin, aloud: states.reduce((n, x) => n + x.aloud, 0), coreMin, coreLeft, kept, next, started: states.some((x) => x.started), complete: tasks.length > 0 && done.length === tasks.length };
  }
  function progress(s, ctx) {
    const tasks = counted(s, allTasks(), ctx), done = tasks.filter((t) => isDone(s, t, ctx)).length;
    return { done, total: tasks.length, pct: tasks.length ? Math.round(done / tasks.length * 100) : 0 };
  }
  function streak(s, today, ctx) {
    // A day counts once its minimum (the key step of every task) is done; a full day is a bonus, not a condition.
    let day = dayProgress(s, today, ctx).kept ? today : Study.shift(today, -1), n = 0;
    while (DAY_BY.has(day) && dayProgress(s, day, ctx).kept) { n++; day = Study.shift(day, -1); }
    return n;
  }
  function weekMinutes(s, today, ctx) {
    return Study.weekDays(today).reduce((n, d) => n + dayProgress(s, d, ctx).doneMin, 0);
  }
  // Minutes spoken aloud per day of the current week (Mon…Sun).
  const weekAloud = (s, today, ctx) => Study.weekDays(today).map((d) => ({ day: d, min: dayProgress(s, d, ctx).aloud }));
  const fullDays = (s, today, ctx) => [...DAY_BY.keys()].filter((d) => d <= today && dayProgress(s, d, ctx).complete).length;
  const setTopup = (s, day, on) => { const topup = { ...(s.topup || {}) }; if (on) topup[day] = 1; else delete topup[day]; return { ...s, topup }; };
  function nextTalk(today) {
    const day = TALK_DAYS.find((d) => d >= today);
    return day ? { day, days: Math.round((Study.date(day) - Study.date(today)) / 864e5) } : null;
  }
  function planDay(today) {
    const total = Math.round((Study.date(P.END) - Study.date(P.START)) / 864e5) + 1;
    const n = Math.round((Study.date(today) - Study.date(P.START)) / 864e5) + 1;
    return { n: Math.max(0, Math.min(total, n)), total, before: today < P.START, after: today > P.END, left: Math.max(0, Math.round((Study.date(P.END) - Study.date(today)) / 864e5)) };
  }
  // Which text the day works with, and which pass it is.
  function textFor(day) {
    for (const w of P.WEEKS) {
      if (!w.url) continue;
      if (w.tue === day) return { week: w, pass: 'first', label: 'First pass' };
      if (w.thu === day) return { week: w, pass: 'video', label: 'resting today, it’s a video day' };
      if (w.sat === day) return { week: w, pass: 'memory', label: 'From memory' };
      if (w.fri === day) return { week: w, pass: 'repeat', label: 'Repeat a week later' };
    }
    return null;
  }
  const textPasses = (w) => [['first', w.tue, 'Tue · first pass'], ['video', w.thu, 'Thu · video of the week'], ['memory', w.sat, 'Sat · from memory'], ['repeat', w.fri, 'Fri · repeat'], ['final', w.final, 'Final repeat']].filter((p) => p[1]);

  // ---------- notes and checklists ----------
  const setNote = (s, key, text) => {
    const notes = { ...s.notes };
    if (typeof text === 'string' && text.trim()) notes[key] = text.slice(0, 8000); else delete notes[key];
    return { ...s, notes };
  };
  const toggleCheck = (s, key, i) => {
    const cur = new Set(s.checks[key] || []);
    if (cur.has(i)) cur.delete(i); else cur.add(i);
    return { ...s, checks: { ...s.checks, [key]: [...cur].sort((a, b) => a - b) } };
  };

  // ---------- talks and error deck ----------
  const talk = (s, day) => s.talks[day] || { transcript: '', stumbles: [], errors: [], minutes: null, partner: '', ai: null };
  const setTalk = (s, day, patch) => normalize({ ...s, talks: { ...s.talks, [day]: { ...talk(s, day), ...patch } } });
  const addError = (s, day, e) => { const row = cleanError(e); return row ? setTalk(s, day, { errors: talk(s, day).errors.concat(row) }) : s; };
  const removeError = (s, day, id) => setTalk(s, day, { errors: talk(s, day).errors.filter((e) => e.id !== id) });
  function lastTalkBefore(s, day) {
    return [...Object.keys(s.talks), ...Object.keys(s.mono)].filter((d) => d <= day && (talk(s, d).errors.length || mono(s, d).errors.length)).sort().pop() || null;
  }
  // Own errors first (newest talk first), then the common deck as a warm-up when nothing personal is logged.
  function deck(s, day, { limit = 12 } = {}) {
    const row = (d) => (e) => ({ key: 'own:' + e.id, own: true, day: d, wrong: e.said, right: e.fix, ru: e.ru, cat: e.cat, why: e.note });
    const own = [...new Set([...Object.keys(s.talks), ...Object.keys(s.mono)])].sort().reverse()
      .flatMap((d) => talk(s, d).errors.map(row(d)).concat(mono(s, d).errors.map(row(d))));
    const common = P.COMMON_ERRORS.map((e, i) => ({ key: 'common:' + i, own: false, ...e }));
    const due = (r) => !s.drill[r.key] || s.drill[r.key].due <= day;
    const fresh = own.filter(due).concat(own.length ? [] : common.filter(due));
    return fresh.sort((a, b) => (s.drill[a.key] ? s.drill[a.key].stage : -1) - (s.drill[b.key] ? s.drill[b.key].stage : -1)).slice(0, limit);
  }
  const GAPS = [1, 3, 7, 14];
  function drill(s, key, ok, day) {
    const old = s.drill[key] || { stage: 0 };
    const stage = ok ? Math.min(4, old.stage + 1) : 0;
    return { ...s, drill: { ...s.drill, [key]: { stage, due: Study.shift(day, ok ? GAPS[Math.min(3, stage - 1)] : 1), last: day } } };
  }
  function errorStats(s) {
    return Object.keys(s.talks).sort().map((day) => {
      const t = talk(s, day), cats = {};
      t.errors.forEach((e) => { cats[e.cat] = (cats[e.cat] || 0) + 1; });
      return { day, errors: t.errors.length, cats, stumbles: t.stumbles.filter(Boolean).length, words: t.transcript ? t.transcript.split(/\s+/).filter(Boolean).length : 0 };
    }).filter((r) => r.errors || r.words || r.stumbles);
  }

  // ---------- answer checking ----------
  const CONTRACTIONS = [[/\bi'm\b/g, 'i am'], [/\b(you|we|they)'re\b/g, '$1 are'], [/\b(he|she|it|that|what|there)'s\b/g, '$1 is'], [/\b(i|you|we|they)'ve\b/g, '$1 have'], [/\b(i|you|he|she|we|they)'d\b/g, '$1 would'], [/\b(i|you|he|she|we|they|it)'ll\b/g, '$1 will'], [/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\b(\w+)n't\b/g, '$1 not'], [/\bshould've\b/g, 'should have']];
  function norm(text) {
    let t = String(text || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ');
    CONTRACTIONS.forEach(([re, to]) => { t = t.replace(re, to); });
    return t.replace(/\bcan not\b/g, 'cannot').replace(/\s+/g, ' ').trim();
  }
  const matches = (answer, accepted) => !!norm(answer) && accepted.some((a) => norm(a) === norm(answer));

  // ---------- transcript analysis (local, no network) ----------
  // Speech recognition gives no punctuation: show ~8 words around a hit instead of the whole "sentence".
  function around(text, at, len) {
    if (text.split(/\s+/).length <= 20) return text.slice(0, 300);
    const before = text.slice(0, at).split(/\s+/).filter(Boolean).slice(-6).join(' '), after = text.slice(at + len).split(/\s+/).filter(Boolean).slice(0, 6).join(' ');
    return ('… ' + before + ' ' + text.slice(at, at + len) + ' ' + after + ' …').replace(/\s+/g, ' ').trim();
  }
  function analyze(text) {
    const raw = String(text || '').slice(0, 20000), lower = ' ' + raw.toLowerCase().replace(/[’`]/g, "'") + ' ';
    const words = raw.split(/\s+/).filter((w) => /[a-z]/i.test(w));
    const sentences = raw.split(/[.!?]+/).map((x) => x.trim()).filter((x) => x.split(/\s+/).length > 1);
    const fillers = P.FILLERS.map((f) => {
      const re = new RegExp('(^|[^a-z\'])' + f.replace(/ /g, '\\s+') + '(?=[^a-z\']|$)', 'g');
      return [f, (lower.match(re) || []).length];
    }).filter(([f, n]) => n > (['so', 'well', 'like', 'actually'].includes(f) ? 2 : 0)).sort((a, b) => b[1] - a[1]);
    const flags = [];
    sentences.forEach((sent) => P.COMMON_ERRORS.forEach((e, i) => {
      const clean = sent.replace(/[’`]/g, "'"), hit = new RegExp(e.re, 'im').exec(clean);
      if (hit) flags.push({ i, sentence: around(clean, hit.index, hit[0].length), wrong: e.wrong, right: e.right, cat: e.cat, why: e.why });
    }));
    const STOP = new Set(['the', 'a', 'an', 'and', 'to', 'of', 'i', 'you', 'it', 'is', 'in', 'that', 'was', 'for', 'on', 'my', 'me', 'we', 'he', 'she', 'they', 'but', 'so', 'with', 'be', 'have', 'do', 'at', 'this', 'are', 'not', 'it\'s', 'i\'m', 'like', 'just', 'what', 'yeah', 'yes', 'no', 'or', 'um', 'uh']);
    const freq = {};
    words.map((w) => w.toLowerCase().replace(/[^a-z']/g, '')).filter((w) => w.length > 2 && !STOP.has(w)).forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
    const repeated = Object.entries(freq).filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return { words: words.length, sentences: sentences.length, avg: sentences.length ? Math.round(words.length / sentences.length * 10) / 10 : 0, fillers, flags: flags.slice(0, 20), repeated };
  }

  // ---------- old tracker CSV / localStorage ----------
  function parseCsv(text) {
    const rows = []; let row = [], f = '', q = false;
    text = String(text || '').replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += ch;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.some((x) => x !== ''));
  }
  // Returns marks merged into state (a mark is never removed by an import) and phrases to add.
  function importCsv(s, text) {
    const rows = parseCsv(text), head = rows.shift() || [], ix = (n) => head.indexOf(n);
    if (ix('type') < 0 || ix('id') < 0 || ix('done') < 0) return { error: 'This isn’t a tracker progress file: no type, id, done columns.' };
    let out = s, tasks = 0, missing = 0;
    rows.filter((r) => r[ix('type')] === 'task').forEach((r) => {
      if (!TASKS.has(r[ix('id')])) { missing++; return; }
      if (r[ix('done')] === '1') { out = setDone(out, r[ix('id')], true); tasks++; }
    });
    const phrases = rows.filter((r) => r[ix('type')] === 'phrase' && (r[ix('en')] || '').trim()).map((r) => ({
      en: r[ix('en')].trim().slice(0, 300), ru: (r[ix('ru')] || '').trim().slice(0, 500), src: (r[ix('source')] || 'from tracker').slice(0, 40), used: r[ix('used')] === '1', created: Number(r[ix('created')]) || null }));
    return { state: { ...out, imported: true }, tasks, missing, phrases };
  }
  function importLegacy(s, weeks) {
    let out = s, tasks = 0;
    (weeks || []).forEach((w) => Object.entries(object(w)).forEach(([id, v]) => { if (v && TASKS.has(id) && !out.done[id]) { out = setDone(out, id, true); tasks++; } }));
    return { state: { ...out, imported: true }, tasks };
  }
  const csvCell = (v) => { const t = String(v == null ? '' : v); return /[",\n\r;]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  function buildCsv(s, phrases, ctx) {
    const out = [['type', 'id', 'date', 'name', 'done', 'en', 'ru', 'source', 'used', 'created']];
    allTasks().forEach((t) => out.push(['task', t.id, t.date, t.name, isDone(s, t, ctx) ? 1 : 0, '', '', '', '', '']));
    (phrases || []).forEach((p) => out.push(['phrase', '', '', '', '', p.phrase, p.meaning === '—' ? '' : p.meaning, p.src || '', p.used ? 1 : 0, p.created || '']));
    return '﻿' + out.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  }
  const phraseOfDay = (today) => {
    const n = Math.max(0, Math.round((Study.date(today) - Study.date(P.START)) / 864e5));
    return n % P.PHRASES.length;
  };

  const api = { flowOf, stepDone, setStep, reopen, taskState, weekAloud, fullDays, setTopup, task, tasksFor, allTasks, inPlan, weekOf, normalize, isDone, isMoved, setDone, MONO_ROUNDS, mono, setMono, monoTopic, setRound, wpm, monoHistory, addMonoError, dayProgress, progress, streak, weekMinutes, nextTalk, planDay, textFor, textPasses,
    setNote, toggleCheck, talk, setTalk, addError, removeError, lastTalkBefore, deck, drill, errorStats, norm, matches, analyze, parseCsv, importCsv, importLegacy, buildCsv, phraseOfDay };
  if (node) module.exports = api; else root.EGIUSpeak = api;
})(typeof window === 'undefined' ? globalThis : window);
