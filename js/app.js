/* English Grammar in Use — trainer */
(function () {
  'use strict';

  const D = window.EGIU;
  const Notes = window.EGIUNotes;
  const Exam = window.EGIUExam, Review = window.EGIUReview, Learning = window.EGIULearning, Disputes = window.EGIUDisputes, Corrections=window.EGIUCorrections;
  const app = document.getElementById('app');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);
  const ICONS = {
    book: 'M4 3h16v18H4zM8 3v18M12 8h4M12 12h4',
    check: 'M5 12l4 4L19 6',
    mc: 'M4 4h16v16H4zM8 12l3 3 5-6',
    fill: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3',
    order: 'M4 6h10M4 12h16M4 18h12M17 3l3 3-3 3',
    err: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15 15l6 6M7 10h6',
    search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15 15l6 6',
    tr: 'M4 7h15l-3-3M20 17H5l3 3M19 7l-3 3M5 17l3-3',
    write: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
    lgap: 'M12 3c-4 0-7 3-7 7M12 7c-2 0-3 2-3 4M12 3c4 0 7 3 7 7 0 4-4 5-5 8-1 4-6 4-7 0',
    dict: 'M4 14v-3a8 8 0 0 1 16 0v3M4 12h3v7H4zM17 12h3v7h-3z',
    speak: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8',
    arrow: 'M4 12h16M15 7l5 5-5 5',
    chevron: 'M9 5l7 7-7 7',
    close: 'M6 6l12 12M6 18L18 6',
    play: 'M8 4l12 8-12 8z',
    volume: 'M4 9h4l5-5v16l-5-5H4zM17 8a7 7 0 0 1 0 8M20 5a11 11 0 0 1 0 14',
    slow: 'M5 14a7 7 0 0 1 14 0M5 14h14v5H5zM8 19v2M16 19v2M19 14h2',
    lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
    save: 'M4 3h14l3 3v15H4zM8 3v6h9V3M8 21v-8h9v8',
    upload: 'M12 16V3M7 8l5-5 5 5M4 15v6h16v-6',
    mix: 'M4 5h3c5 0 5 14 10 14h3M16 15l4 4-4 3M4 19h3c2 0 3-2 4-4M13 9c1-2 2-4 4-4h3M16 2l4 3-4 4',
  };
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[name] || ICONS.book}"/></svg>`;
  const plurals = new Intl.PluralRules('en');
  const plural = (n, one, few, many) => ({ one, few, many })[plurals.select(n)] || many;
  $('.skip').onclick = (e) => { e.preventDefault(); app.focus(); };
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // ---------- storage ----------
  const Store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('egiu:' + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('egiu:' + k, JSON.stringify(v));
      } catch (e) { /* private mode — run without saving */ }
    },
  };

  const DEFAULTS = { accent: 'en-GB', voice: '', rate: 0.95, autoplay: true, mixCount: 15, theme: 'light' };
  const settings = Object.assign({}, DEFAULTS, Store.get('settings', {}));
  const saveSettings = () => Store.set('settings', settings);
  const themeMedia = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const dark = settings.theme === 'dark' || (settings.theme === 'system' && themeMedia.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    $('meta[name="theme-color"]').content = dark ? '#18222c' : '#f4f0e6';
  }
  applyTheme();
  themeMedia.addEventListener('change', applyTheme);

  let exams = Exam.normalize(Store.get('exams', {}));
  const saveExams = () => Store.set('exams', exams);
  const progress = Store.get('progress', {});
  const getProg = (key, t) => (progress[key] && progress[key][t]) || null;
  function saveProg(key, t, pct) {
    const p = (progress[key] = progress[key] || {});
    const prev = p[t] || { best: 0 };
    p[t] = { best: Math.max(prev.best, pct), last: pct, ts: Date.now() };
    Store.set('progress', progress);
  }

  const storedBook = Store.get('book', {});
  const book = storedBook && typeof storedBook === 'object' && !Array.isArray(storedBook) ? storedBook : {};
  const Study = window.EGIUStudy;
  const activity = Study.normalize(Store.get('activity', []));
  const storedPlan = Store.get('dailyPlan', {});
  const dailyPlan = storedPlan && typeof storedPlan === 'object' && !Array.isArray(storedPlan) ? storedPlan : {};
  const todayKey = () => Study.dateKey(new Date());
  const Steps = window.EGIUSteps, Course = window.EGIUCourse;
  const bookReady = n => Course.bookReady(book,n);
  let steps = Steps.normalize(Store.get('steps', {}));
  const storedCourse = Store.get('course', null);
  let course = Course.normalize(storedCourse);
  if (!storedCourse) {
    course.since = todayKey() > course.since ? todayKey() : course.since;
    for (let n = 1; n < 36; n++) book[n] = true;
    Store.set('book', book);
    Store.set('last', 36);
    if (Study.isLessonDay(todayKey())) dailyPlan[todayKey()] = 36;
  }
  const saveCourse = () => Store.set('course', course);
  saveCourse();
  const Club = window.EGIUClub;
  const club = Club.normalize(Store.get('club', null), todayKey());
  if (!storedCourse && todayKey() >= course.since && Study.isLessonDay(todayKey())) delete club.goals[todayKey()];
  const saveClub = () => Store.set('club', club);
  const ExamSchedule=window.EGIUExamSchedule;
  const examScheduleState=()=>({course,exams,club,dailyPlan,activity});
  const examDayRepair=ExamSchedule.repairToday(examScheduleState(),todayKey());
  if(examDayRepair.changes.length){
    course=examDayRepair.course;saveCourse();
    const moved=examDayRepair.changes[0].unit;
    if(club.goals[todayKey()]?.unit===moved)delete club.goals[todayKey()];
    if(dailyPlan[todayKey()]===moved)delete dailyPlan[todayKey()];
    Store.set('dailyPlan',dailyPlan);
  }
  saveClub();
  let learning = Learning.seedTopics(Learning.normalize(Store.get('learning', {}), todayKey()), course.closed, todayKey(),ExamSchedule.reviewDays(exams));
  const saveLearning = () => Store.set('learning', learning);
  saveLearning();
  const dayState = (day) => {
    const state = Club.dayStatus(activity, day, club, course);
    const goal = club.goals[day];
    if (day === todayKey() && goal && Study.isLessonDay(day)) state.completed = unitTypes(D.units[goal.unit]).filter((t) => modeStatus(D.units[goal.unit], t).complete);
    return state;
  };
  const clubLedger = () => Club.ledger(activity, club, todayKey(), course);
  function ensureGoal() {
    const day = todayKey();
    if (!Study.isLessonDay(day) || Weekly.status(weekly,day).blocked) return null;
    const u = plannedUnit(day);
    if (!club.goals[day] || (day >= course.since && club.goals[day].unit !== u.n)) {
      club.goals[day] = { unit: u.n, required: unitTypes(u) };
      dailyPlan[day] = u.n;
      Store.set('dailyPlan', dailyPlan);
      saveClub();
    }
    if (day >= course.since && !course.closed[day]) { club.goals[day].required = unitTypes(D.units[club.goals[day].unit]); saveClub(); }
    return club.goals[day];
  }
  function closeGoal(unit) {
    if (!bookReady(unit) || Weekly.status(weekly,todayKey()).blocked) return;
    course = ExamSchedule.close(examScheduleState(),unit,todayKey(),Exam.canClose(exams,unit,unitCompletion(D.units[unit]).complete));
    saveCourse();
    learning = Learning.seedTopics(learning, course.closed, todayKey(),ExamSchedule.reviewDays(exams)); saveLearning();
  }
  function recordActivity(context, results = []) {
    if (context.unit) ensureGoal();
    const before = clubLedger(), wasDone = dayState(todayKey()).done;
    const beforeRank = Course.rank(course, todayKey()).current.en;
    const ts = Date.now();
    const units = [...new Set(results.map((r) => r.item.ref && r.item.ref.u).filter((n) => D.units[n]))];
    const id = ts + '-' + Math.random().toString(36).slice(2);
    activity.push({ id, ts, day: todayKey(), session: context.session || null,
      kind: context.kind || 'practice', units: context.unit ? [context.unit] : units,
      answers: context.stepped ? 0 : results.length, correct: context.stepped ? 0 : results.filter((r) => r.ok).length,
      week: context.week || null, title: context.title || '', mode: context.mode || null });
    Store.set('activity', activity);
    if (context.unit && (context.kind === 'claim' || (context.kind === 'exam' && context.passed === true))) closeGoal(context.unit);
    const after = clubLedger();
    const rank = Course.rank(course, todayKey());
    return { id, xp: after.xp - before.xp, closed: !wasDone && dayState(todayKey()).done, week: after.weeks.length > before.weeks.length, rank: rank.current.en !== beforeRank ? rank.current : null };
  }
  let mistakes = Review.normalize(Store.get('mistakes', []), todayKey());
  const repaired=Corrections.repairSpelling({exams,mistakes,activity,learning},todayKey());
  if(repaired.changes.length){exams=repaired.exams;mistakes=repaired.mistakes;learning=repaired.learning;activity.splice(0,activity.length,...repaired.activity);saveExams();saveLearning();Store.set('activity',activity);}
  Store.set('mistakes', mistakes);
  const Weekly=window.EGIUWeekly;
  let weekly=Weekly.seed(Weekly.normalize(Store.get('weekly',{}),todayKey()),mistakes,activity,exams,steps,todayKey());
  const saveWeekly=()=>Store.set('weekly',weekly);
  saveWeekly();
  const mkey = Review.key;
  const activeMistakes = () => mistakes.filter((r) => Review.state(r).stage < 3);
  const mistakeAttentionCount = () => Weekly.attentionCount(weekly,mistakes,todayKey());
  function trackMistake(item, result, event, day=todayKey()) {
    if (!item.ref) return;
    mistakes = Review.record(mistakes, item.ref, { ...result, mode: item.t }, day, event);
    Store.set('mistakes', mistakes);
    weekly=Weekly.capture(weekly,item.ref,{...result,mode:item.t},day,event);saveWeekly();
  }
  function undoMistake(item, event) {
    if (!item.ref) return;
    mistakes = Review.undo(mistakes, item.ref, event);
    Store.set('mistakes', mistakes);
    weekly=Weekly.cancel(weekly,item.ref,event);saveWeekly();
  }
  function reinforcement(item) {
    let r = item.ref && mistakes.find((r) => mkey(r) === mkey(item.ref));
    if (!r) return '';
    r=Review.state(r);
    return `<p class="reinforcement">${r.stage === 3 ? 'Reinforced · three spaced checks done.' : `Reinforcement ${r.stage} / 3 · next review ${dateLabel(r.due)}.`}${r.lastReviewDay !== todayKey() && r.due > todayKey() ? ' Early practice doesn’t speed up the interval.' : ''}</p>`;
  }
  function attachAnswerDispute(container,item,user,onAccept){
    if(!container)return;
    try{const exercise=Disputes.exercise(item,D.units[item.ref&&item.ref.u]&&D.units[item.ref.u].tip);if(exercise)aiUI.attachDispute({container,exercise,text:user||'',onAccept});}catch(e){container.textContent=e.message;}
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2600);
  }

  // ---------- answer comparison ----------
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const TENS = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty', 6: 'sixty', 7: 'seventy', 8: 'eighty', 9: 'ninety' };
  function numWords(m) {
    const n = +m;
    if (n <= 20) return NUM[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + NUM[n % 10] : '');
    return m;
  }

  function norm(s) {
    s = String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”"«»]/g, ' ');
    s = s
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bshan't\b/g, 'shall not')
      .replace(/\bcan't\b/g, 'can not')
      .replace(/\bcannot\b/g, 'can not')
      .replace(/n't\b/g, ' not')
      .replace(/'re\b/g, ' are')
      .replace(/'m\b/g, ' am')
      .replace(/'ve\b/g, ' have')
      .replace(/'ll\b/g, ' will');
    s = s.replace(/\d+/g, (m) => ' ' + numWords(m) + ' ');
    s = s.replace(/[.,!?;:()…—–[\]]/g, ' ').replace(/(^|\s)-+(?=\s|$)/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  // 's can be is/has, 'd — would/had: check every reading
  function variants(s) {
    const out = new Set([s]);
    for (const a of [' is', ' has']) {
      out.add(s.replace(/'s\b/g, a));
      for (const b of [' would', ' had']) out.add(s.replace(/'s\b/g, a).replace(/'d\b/g, b));
    }
    for (const b of [' would', ' had']) out.add(s.replace(/'d\b/g, b));
    return out;
  }

  function same(user, answers) {
    const u = variants(norm(user));
    return answers.some((a) => {
      for (const v of variants(norm(a))) for(const supplied of u)if(Notes.spellingKey(supplied)===Notes.spellingKey(v))return true;
      return false;
    });
  }

  function wordDiff(expected, got) {
    const toks = expected.split(/\s+/).filter(Boolean)
      .map((raw) => ({ raw, parts: norm(raw).split(' ').filter(Boolean) }));
    const E = [];
    toks.forEach((t, ti) => t.parts.forEach((p) => E.push({ p, ti })));
    const G = norm(got).split(' ').filter(Boolean);
    const n = E.length, m = G.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i][j] = E[i].p === G[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const hit = new Array(n).fill(false);
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (E[i].p === G[j]) { hit[i] = true; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
    const html = toks.map((t, ti) => {
      const ok = E.every((e, k) => e.ti !== ti || hit[k]);
      return `<span class="${ok ? 'w-ok' : 'w-miss'}">${esc(t.raw)}</span>`;
    }).join(' ');
    return { html, ratio: n ? dp[0][0] / Math.max(n, m) : 1 };
  }

  // ---------- data parsing ----------
  const clean = (o) => (o === '-' || o === '—' ? '' : o);
  const showOpt = (o) => (o === '' ? '— (nothing)' : o);

  function join(b, x, a) {
    const s = (b + x + a).replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
    return s.replace(/^([^A-Za-z]*)([a-z])/, (m, p, c) => p + c.toUpperCase());
  }

  function parseGap(str) {
    const m = str.match(/^(.*?)\[([^\]]+)\](?:\(([^)]*)\))?(.*)$/);
    if (!m) return null;
    const opts = m[2].split('|').map((o) => o.trim());
    const answers = opts[0].split('/').map((o) => clean(o.trim()));
    const wrong = opts.slice(1).map((o) => clean(o.split('/')[0].trim()));
    const g = { before: m[1], after: m[4], hint: m[3] || '', answers, correct: answers[0], wrong };
    g.full = join(g.before, g.correct, g.after);
    return g;
  }

  function hl(g) {
    const s = esc(join(g.before, '\u0001' + g.correct + '\u0002', g.after));
    return s.replace('\u0001\u0002', '<b class="hl">∅</b>').replace('\u0001', '<b class="hl">').replace('\u0002', '</b>');
  }

  function parsePair(s) {
    const [q, a] = s.split('=>');
    if (!a) return null;
    return { q: q.trim(), a: a.split('||').map((x) => x.trim()).filter(Boolean) };
  }

  function prep(u) {
    if (u._p) return u;
    u.gaps = (u.g || []).map(parseGap).filter(Boolean);
    u.errs = (u.e || []).map(parsePair).filter(Boolean);
    u.trs = (u.t || []).map(parsePair).filter(Boolean);
    u.orderIdx = u.gaps.map((g, i) => [g.full.split(' ').length, i]).filter(([n]) => n >= 3 && n <= 14).map((x) => x[1]);
    u._p = true;
    return u;
  }

  const TYPES = {
    mc: { name: 'Multiple choice', icon: 'mc', group: 'g', kind: 'gap', desc: 'choose the correct form' },
    fill: { name: 'Write the form', icon: 'fill', group: 'g', kind: 'gap', desc: 'write the word in the right form' },
    order: { name: 'Word order', icon: 'order', group: 'g', kind: 'order', desc: 'build the sentence' },
    err: { name: 'Find the mistake', icon: 'err', group: 'g', kind: 'err', desc: 'correct the sentence' },
    tr: { name: 'Rephrase', icon: 'tr', group: 'w', kind: 'tr', desc: 'write the sentence as instructed' },
    write: { name: 'Free writing', icon: 'write', group: 'w', kind: 'write', desc: 'a short text on the unit’s topic' },
    lgap: { name: 'Listen and fill in', icon: 'lgap', group: 'l', kind: 'gap', desc: 'listen and fill the gap' },
    dict: { name: 'Dictation', icon: 'dict', group: 'l', kind: 'gap', desc: 'write the sentence you hear' },
    speak: { name: 'Say it', icon: 'speak', group: 'p', kind: 'gap', desc: 'say the phrase and compare the words' },
  };
  const GROUPS = { g: 'Grammar', w: 'Writing', l: 'Listening', p: 'Pronunciation' };

  function available(u, t) {
    prep(u);
    switch (TYPES[t].kind) {
      case 'gap': return u.gaps.length;
      case 'order': return u.orderIdx.length;
      case 'err': return u.errs.length;
      case 'tr': return u.trs.length;
      case 'write': return u.w ? 1 : 0;
    }
    return 0;
  }
  const unitTypes = (u) => Object.keys(TYPES).filter((t) => available(u, t));
  const stepKey = (item) => item.ref.k + ':' + item.ref.i;
  function modeStatus(u, t) {
    const keys = t === 'write' ? ['write:0'] : unitItems(u, t, false).map(stepKey);
    return Steps.status(steps[u.n + ':' + t], keys, !!getProg(u.n, t));
  }
  function unitCompletion(u) {
    const modes = unitTypes(u).map((t) => modeStatus(u, t));
    const done = modes.reduce((n, s) => n + s.done, 0), total = modes.reduce((n, s) => n + s.total, 0);
    return { done, total, pct: total ? Math.round(done / total * 100) : 0, complete: modes.length > 0 && modes.every((s) => s.complete) };
  }

  function makeItem(t, u, kind, i) {
    prep(u);
    const data = kind === 'gap' ? u.gaps[i] : kind === 'err' ? u.errs[i] : u.trs[i];
    const item = { t, data, ref: { u: u.n, k: kind, i } };
    if (kind === 'gap') item.data = { ...data, expectedAnswers: Notes.answers(item), grammarAnswers: Notes.answers({ ...item, t: 'fill' }) };
    if (kind === 'tr') item.data = { ...data, expectedAnswers: Notes.answers(item) };
    if (t === 'order') item.data.orderAnswers = Notes.orderAnswers(item);
    return item;
  }

  function unitItems(u, t, random = true) {
    prep(u);
    const k = TYPES[t].kind;
    const idx = k === 'gap' ? u.gaps.map((_, i) => i)
      : k === 'order' ? u.orderIdx
        : k === 'err' ? u.errs.map((_, i) => i)
          : u.trs.map((_, i) => i);
    return (random ? shuffle(idx) : idx).map((i) => makeItem(t, u, k === 'order' ? 'gap' : k, i));
  }

  // ---------- speech ----------
  const synth = window.speechSynthesis;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let voices = [];
  function loadVoices() {
    if (synth) voices = synth.getVoices().filter((v) => /^en/i.test(v.lang));
  }
  if (synth) {
    loadVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);
  }
  function pickVoice() {
    if (!voices.length) loadVoices();
    if (settings.voice) {
      const v = voices.find((x) => x.voiceURI === settings.voice);
      if (v) return v;
    }
    const acc = settings.accent.toLowerCase();
    const m = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === acc);
    const pool = m.length ? m : voices;
    return pool.find((v) => /natural|google|online/i.test(v.name)) || pool[0] || null;
  }
  function speak(text, rate) {
    if (!synth) { toast('This browser can’t read text aloud'); return; }
    const u = new SpeechSynthesisUtterance(String(text).replace(/[—–]/g, ', '));
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = settings.accent;
    u.rate = rate || settings.rate;
    const busy = synth.speaking || synth.pending;
    synth.cancel();
    if (busy) setTimeout(() => synth.speak(u), 60);
    else synth.speak(u);
  }
  const audioBtns = () => `<div class="audio"><button class="btn play" type="button">${icon('play')} Listen</button>
    <button class="btn play" type="button" data-rate="0.6">${icon('slow')} Slowly</button></div>`;
  function wireAudio(area, text) {
    $$('.play', area).forEach((b) => (b.onclick = () => speak(text, +b.dataset.rate || undefined)));
  }

  let recog = null;
  function listen(onAlts, onState, lang) {
    if (recog) { recog.abort(); recog = null; }
    const r = new SR();
    r.lang = lang || settings.accent;
    r.interimResults = false;
    r.maxAlternatives = 5;
    r.onresult = (e) => onAlts(Array.from(e.results[0]).map((a) => a.transcript));
    r.onerror = (e) => {
      if (e.error === 'not-allowed') toast('No access to the microphone');
      else if (e.error === 'no-speech') toast('Didn’t hear anything — try again');
      else if (e.error !== 'aborted') toast('Recognition error: ' + e.error);
    };
    r.onend = () => { recog = null; onState(false); };
    recog = r;
    onState(true);
    r.start();
  }

  // ---------- task rendering ----------
  const R = {
    mc(area, g, finish) {
      const opts = shuffle([g.correct, ...g.wrong]);
      area.innerHTML = `<div class="task">Choose the correct option</div>
        <p class="sent" lang="en">${esc(g.before)}<span class="gap">&nbsp;</span>${esc(g.after)}</p>
        <div class="opts">${opts.map((o, i) => `<button class="opt" type="button"><kbd>${i + 1}</kbd>${esc(showOpt(o))}</button>`).join('')}</div>`;
      const btns = $$('.opt', area);
      const choose = (i) => {
        const valid = (o) => same(o, g.expectedAnswers || g.answers);
        const ok = valid(opts[i]);
        btns.forEach((b, k) => {
          b.disabled = true;
          if (!g.exam && valid(opts[k])) b.classList.add('right');
        });
        if (!g.exam && !ok) btns[i].classList.add('wrong');
        if (!g.exam) $('.gap', area).textContent = showOpt(g.correct);
        finish({ ok, correct: hl(g), say: g.full, user: opts[i] });
      };
      btns.forEach((b, i) => (b.onclick = () => choose(i)));
      return { keys: (n) => n <= opts.length && choose(n - 1) };
    },

    fill(area, g, finish, listenMode) {
      area.innerHTML = `<div class="task">${listenMode ? 'Listen and write the missing words' : 'Write the correct form'}</div>
        ${listenMode ? audioBtns() : ''}
        <p class="sent" lang="en">${esc(g.before)}<input class="gapin" lang="en" aria-label="Missing words" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${!listenMode && g.hint ? `<span class="hint">(${esc(g.hint)})</span>` : ''}${esc(g.after)}</p>
        ${listenMode || g.exam || g.review ? '' : '<button class="btn link small showopts" type="button">Show options</button><div class="optlist"></div>'}`;
      const inp = $('.gapin', area);
      inp.style.width = Math.max(6, Math.max(...g.answers.map((a) => a.length)) + 3) + 'ch';
      if (listenMode) { wireAudio(area, g.full); speak(g.full); }
      const so = $('.showopts', area);
      if (so) so.onclick = () => {
        $('.optlist', area).innerHTML = shuffle([g.correct, ...g.wrong]).map((o) => `<span class="chip">${esc(showOpt(o))}</span>`).join('');
        so.remove();
      };
      return {
        check() {
          const v = inp.value;
          inp.disabled = true;
          const ok = same(v, g.expectedAnswers || g.answers);
          const note = listenMode && !ok && same(v, g.grammarAnswers || g.answers) ? 'this form is possible, but the recording uses a different one' : null;
          finish({ ok, correct: hl(g), say: listenMode ? null : g.full, user: v, override: true, note });
        },
      };
    },

    lgap(area, g, finish) {
      return R.fill(area, g, finish, true);
    },

    dict(area, g, finish) {
      area.innerHTML = `<div class="task">Listen and write the whole sentence</div>${audioBtns()}
        <textarea class="textin" lang="en" aria-label="Answer in English" rows="2" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Type here…"></textarea>`;
      wireAudio(area, g.full);
      speak(g.full);
      const ta = $('textarea', area);
      return {
        check() {
          const v = ta.value;
          if (!v.trim()) { toast('First write what you heard'); return; }
          ta.disabled = true;
          if (same(v, [g.full])) return finish({ ok: true, correct: esc(g.full), user: v });
          const d = wordDiff(g.full, v);
          finish({ ok: false, score: d.ratio, correct: d.html, user: v, override: true, note: `matched ${Math.round(d.ratio * 100)}% of words` });
        },
      };
    },

    order(area, g, finish) {
      const full = g.full;
      const end = /[.?!]$/.test(full) ? full.slice(-1) : '';
      const body = end ? full.slice(0, -1) : full;
      const toks = body.split(' ').map((t, i) => ({ t, i }));
      let bank = shuffle(toks);
      for (let k = 0; k < 5 && bank.map((x) => x.t).join(' ') === body; k++) bank = shuffle(toks);
      let ans = [];
      area.innerHTML = `<div class="task">${g.ru ? 'Say it in English — build the sentence from the words' : 'Build the sentence from the words'}</div>
        ${g.ru ? `<p class="order-ru" lang="ru">${esc(g.ru)}</p>` : ''}
        <div class="ans-line"></div><div class="bank"></div>
        <button class="btn link small reset" type="button">↺ Reset</button>`;
      const draw = () => {
        $('.ans-line', area).innerHTML = ans.map((x, k) => `<button class="tok in" type="button" data-k="${k}">${esc(x.t)}</button>`).join('') + (end ? `<span class="endp">${end}</span>` : '');
        $('.bank', area).innerHTML = bank.map((x, k) => `<button class="tok" type="button" data-k="${k}">${esc(x.t)}</button>`).join('');
        $$('.ans-line .tok', area).forEach((b) => (b.onclick = () => { bank.push(ans.splice(+b.dataset.k, 1)[0]); draw(); }));
        $$('.bank .tok', area).forEach((b) => (b.onclick = () => { ans.push(bank.splice(+b.dataset.k, 1)[0]); draw(); }));
      };
      $('.reset', area).onclick = () => { bank = bank.concat(ans); ans = []; draw(); };
      draw();
      return {
        check() {
          if (bank.length) { toast('Use all the words'); return; }
          const ok = same(ans.map((x) => x.t).join(' ') + end, g.orderAnswers || [full]);
          $$('.tok', area).forEach((b) => (b.disabled = true));
          finish({ ok, correct: esc(full), say: full, user: ans.map((x) => x.t).join(' ') + end });
        },
      };
    },

    err(area, e, finish) {
      area.innerHTML = `<div class="task">There’s a mistake in the sentence. Correct it.</div>
        <p class="sent wrongsent" lang="en">${esc(e.q)}</p>
        <textarea class="textin" lang="en" aria-label="Answer in English" rows="2" autocomplete="off" spellcheck="false"></textarea>`;
      const ta = $('textarea', area);
      ta.value = e.q;
      return {
        check() {
          const v = ta.value;
          ta.disabled = true;
          finish({ ok: same(v, e.a), correct: e.a.map(esc).join('<br><small>or:</small> '), say: e.a[0], user: v, override: true });
        },
      };
    },

    tr(area, t, finish) {
      area.innerHTML = `<div class="task">Write the sentence as instructed</div>
        <p class="sent" lang="en">${esc(t.q)}</p>
        <textarea class="textin" lang="en" aria-label="Answer in English" rows="2" autocomplete="off" spellcheck="false" placeholder="Your version…"></textarea>`;
      const ta = $('textarea', area);
      return {
        check() {
          const v = ta.value;
          if (!v.trim()) { toast('Write an answer'); return; }
          ta.disabled = true;
          finish({ ok: same(v, t.expectedAnswers || t.a), correct: t.a.map(esc).join('<br><small>or:</small> '), say: t.a[0], user: v, override: true });
        },
      };
    },

    speak(area, d, finish) {
      const text = d.full;
      let best = 0;
      area.innerHTML = `<div class="task">Listen and say it aloud</div>
        <p class="sent big" lang="en">${esc(text)}</p>
        <div class="audio">
          <button class="btn play" type="button">${icon('play')} Listen</button>
          <button class="btn play" type="button" data-rate="0.6">${icon('slow')} Slowly</button>
          ${SR ? `<button class="btn mic" type="button">${icon('speak')} Speak</button>` : `<button class="btn rec" type="button">${icon('speak')} Record yourself</button>`}
        </div>
        <div class="srres"></div>`;
      wireAudio(area, text);
      const res = $('.srres', area);
      if (SR) {
        const mic = $('.mic', area);
        mic.onclick = () => {
          if (recog) { recog.stop(); return; }
          if (synth) synth.cancel();
          listen((alts) => {
            let top = null;
            for (const a of alts) {
              const d2 = same(a, [text]) ? { ratio: 1, html: `<span class="w-ok">${esc(text)}</span>` } : wordDiff(text, a);
              if (!top || d2.ratio > top.d.ratio) top = { a, d: d2 };
            }
            best = Math.max(best, top.d.ratio);
            const pct = Math.round(top.d.ratio * 100);
            res.innerHTML = `<div class="said">Recognised: «${esc(top.a)}»</div>
              <div class="diff">${top.d.html}</div>
              <div class="meter"><i style="width:${pct}%"></i></div>
              <div class="pct">${pct}% ${pct >= 90 ? '— the words match' : pct >= 70 ? '— most of the words match' : '— try again (red words)'}</div>`;
          }, (on) => {
            mic.classList.toggle('on', on);
            mic.innerHTML = on ? `${icon('close')} Listening…` : `${icon('speak')} Speak`;
          });
        };
        return { check: () => finish({ ok: best >= 0.8, score: best, note: `best result: ${Math.round(best * 100)}%`, say: null }), label: 'Done' };
      }
      // no speech recognition: record yourself and compare by ear
      res.innerHTML = '<p class="muted small">This browser can’t recognise speech (Chrome works best). Record yourself, compare with the model and rate it yourself.</p><div class="recout"></div><div class="selfrate"><button class="btn good" type="button">Close enough</button><button class="btn bad" type="button">Needs more work</button></div>';
      wireRecorder($('.rec', area), $('.recout', area));
      $('.selfrate .good', area).onclick = () => finish({ ok: true });
      $('.selfrate .bad', area).onclick = () => finish({ ok: false, say: null });
      return {};
    },

    snd(area, d, finish) {
      area.innerHTML = `<div class="task">${esc(d.task)}</div>
        <p class="sent big" lang="en">${esc(d.word)} <button class="btn small play" type="button" aria-label="Listen to the word">${icon('volume')}</button></p>
        <div class="opts row">${d.cats.map((c, i) => `<button class="opt" type="button"><kbd>${i + 1}</kbd>${esc(c[1])}</button>`).join('')}</div>`;
      wireAudio(area, d.word);
      speak(d.word);
      const btns = $$('.opt', area);
      const choose = (i) => {
        const ok = d.cats[i][0] === d.cat;
        btns.forEach((b, k) => { b.disabled = true; if (d.cats[k][0] === d.cat) b.classList.add('right'); });
        if (!ok) btns[i].classList.add('wrong');
        const label = d.cats.find((c) => c[0] === d.cat)[1];
        finish({ ok, correct: `${esc(d.word)} → <b class="hl">${esc(label)}</b>`, say: d.word });
      };
      btns.forEach((b, i) => (b.onclick = () => choose(i)));
      return { keys: (n) => n <= d.cats.length && choose(n - 1) };
    },

    pair(area, d, finish) {
      const spoken = Math.random() < 0.5 ? d.a : d.b;
      const opts = shuffle([d.a, d.b]);
      area.innerHTML = `<div class="task">What did you hear?</div>${audioBtns()}
        <div class="opts">${opts.map((o, i) => `<button class="opt" type="button"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join('')}</div>`;
      wireAudio(area, spoken);
      speak(spoken);
      const btns = $$('.opt', area);
      const choose = (i) => {
        const ok = opts[i] === spoken;
        btns.forEach((b, k) => { b.disabled = true; if (opts[k] === spoken) b.classList.add('right'); });
        if (!ok) btns[i].classList.add('wrong');
        finish({ ok, correct: esc(spoken), say: spoken });
      };
      btns.forEach((b, i) => (b.onclick = () => choose(i)));
      return { keys: (n) => n <= 2 && choose(n - 1) };
    },
  };

  const recorderCleanups=[];
  function releaseRecorders(){recorderCleanups.splice(0).forEach(fn=>fn());}
  window.addEventListener('beforeunload',releaseRecorders);
  function wireRecorder(btn, out) {
    if (!btn) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) { btn.disabled = true; btn.textContent = 'Recording unavailable'; return; }
    const controller=window.EGIURecorder.create({
      getStream:()=>navigator.mediaDevices.getUserMedia({audio:true}),Recorder:window.MediaRecorder,
      makeBlob:(chunks,mime)=>new Blob(chunks,{type:mime}),makeURL:blob=>URL.createObjectURL(blob),revokeURL:url=>URL.revokeObjectURL(url),
      onState:state=>{btn.disabled=state==='pending';btn.textContent=state==='recording'?'Stop':state==='pending'?'Connecting the microphone…':'Record yourself';btn.classList.toggle('on',state==='recording');},
      onRecord:({url,mime})=>{out.innerHTML=`<audio controls src="${url}"></audio><a class="small" href="${url}" download="my-english-answer.${mime.includes('mp4')?'m4a':'webm'}">Download the recording</a>`;},
      onError:()=>toast('The microphone isn’t available. You can say the answer without recording and type it.'),
    });
    btn.onclick=controller.toggle;recorderCleanups.push(controller.dispose);
  }

  // ---------- exercise session ----------
  let keyHandler = null;
  document.addEventListener('keydown', (e) => keyHandler && keyHandler(e));

  function session({ title, back, items, onDone, context = {} }) {
    if(context.kind==='unit'&&!requireLesson(D.units[context.unit]))return;
    if(!requireBook(items.map(it=>it.ref&&it.ref.u),back,()=>session({title,back,items,onDone,context})))return;
    let pos = 0, ctl = {}, answered = false, ended = false, reward = null;
    const tracked = context.kind === 'unit' && context.unit && context.mode;
    const learningDraft = context.learningSession && learning.sessions[context.learningSession];
    const sessionId = learningDraft ? learningDraft.id : Date.now() + '-' + Math.random().toString(36).slice(2);
    const allItems = items, entryId = context.unit + ':' + context.mode;
    const saved = learningDraft || (tracked ? steps[entryId] : null);
    const savedKey = it => learningDraft ? Learning.key(it.ref) : stepKey(it);
    const alreadyComplete = tracked && modeStatus(D.units[context.unit], context.mode).complete;
    const baseline = (tracked || learningDraft) && !alreadyComplete ? allItems.filter((it) => saved && saved.answers[savedKey(it)]).map((it) => ({
      ...saved.answers[savedKey(it)], item: it, correct: it.ref.k === 'gap' ? hl(it.data) : esc(it.data.a[0]),
    })) : [];
    if (baseline.length) items = allItems.filter((it) => !saved.answers[savedKey(it)]);
    const res = [], total = allItems.length;
    const results = () => baseline.concat(res.filter(Boolean));
    const accuracy = () => Math.round(results().reduce((sum, r) => sum + r.score, 0) / results().length * 100);
    app.innerHTML = `<div class="session">
      <div class="sess-top">
        <button class="btn ghost quit" type="button" aria-label="Back to the exercise list" title="Exit">${icon('close')}</button>
        <div class="bar" role="progressbar" aria-label="Session progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${baseline.length}"><i></i></div><span class="count" aria-live="polite"></span>
      </div>
      <h1 class="sess-title">${esc(title)}</h1>
      ${learningDraft?'<p class="session-note">Answers and order are saved. New and familiar examples may alternate; early practice doesn’t move the schedule.</p>':''}
      ${tracked ? `<p class="session-note">${alreadyComplete ? 'Repeating a completed exercise.' : baseline.length ? 'Continuing with the remaining tasks.' : 'Every answer is saved right away. You can continue later.'}</p>` : ''}
      <div class="card ex"><div class="area"></div><div class="fb" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="actions"><button class="btn primary main" type="button"></button></div>
      </div></div>`;
    const area = $('.area'), fb = $('.fb'), btn = $('.main'), bar = $('.bar i'), count = $('.count');
    $('.quit').onclick = () => go(back);
    function drawProgress() {
      const done = baseline.length + res.filter(Boolean).length;
      count.textContent = `${done} / ${total} · ${Math.round(done / total * 100)}%`;
      bar.style.width = done / total * 100 + '%';
      $('.sess-top .bar').setAttribute('aria-valuenow', done);
    }
    function persistAnswer(r,recordMissingActivity=true) {
      if (learningDraft) {
        learning=Learning.answerSession(learning,context.learningSession,Learning.key(r.item.ref),r);
        if(r.ok)learning=Learning.acceptSessionAnswer(learning,context.learningSession,Learning.key(r.item.ref));
        saveLearning();return;
      }
      if (!tracked) return;
      if(context.mode==='mc'){learning=Learning.recordRecognition(learning,context.unit,[{key:Learning.key(r.item.ref),ok:r.ok}]);saveLearning();}
      let row = activity.find((e) => e.id === r.eventId);
      // Legacy answers predate the event link: correct their saved grade without inventing another attempt.
      if(!row&&!recordMissingActivity){steps[entryId]=Steps.record(steps[entryId],stepKey(r.item),r,r.ts);Store.set('steps',steps);return;}
      if (!row) {
        r.eventId = Date.now() + '-' + Math.random().toString(36).slice(2);
        row = { id: r.eventId, session: sessionId, ts: Date.now(), day: todayKey(), kind: 'step', units: [context.unit], mode: context.mode, title, answers: 1, correct: 0 };
        activity.push(row);
      }
      row.correct = r.ok ? 1 : 0;
      steps[entryId] = Steps.record(steps[entryId], stepKey(r.item), r, Date.now());
      Store.set('steps', steps);
      Store.set('activity', activity);
    }
    function scheduleGroup(r){
      const refs=context.errorGroups&&context.errorGroups[mkey(r.item.ref)];
      if(!r.ok||!refs)return;
      mistakes=Review.recordGroup(mistakes,refs,r,todayKey(),r.reviewEvent,{ref:r.item.ref,mode:r.item.t});Store.set('mistakes',mistakes);
    }
    function acceptResult(r){
      if(r.ok)return false;
      r.ok=true;r.score=1;undoMistake(r.item,r.reviewEvent);scheduleGroup(r);persistAnswer(r,!baseline.includes(r));
      if(reward&&onDone)onDone(accuracy(),results());
      if(reward&&!tracked){const row=activity.find(e=>e.session===sessionId);if(row){row.correct=results().filter(r=>r.ok).length;Store.set('activity',activity);}}
      updateNav();return true;
    }
    function commitCompleted() {
      if (reward) return;
      if(learningDraft){
        reward=activity.some(e=>e.session===sessionId)?{xp:0}:recordActivity({...context,session:sessionId,title},results());
        if(onDone)onDone(accuracy(),results());
      }else{
        if(onDone)onDone(accuracy(),results());
        reward=recordActivity({ ...context, session: sessionId, stepped: !!tracked, title }, tracked ? [] : res);
      }
    }
    function show() {
      answered = false;
      fb.className = 'fb'; fb.innerHTML = '';
      drawProgress(); area.innerHTML = '';
      ctl = R[items[pos].t](area, items[pos].t === 'order' ? { ...items[pos].data, ru: ruOf(items[pos]) } : items[pos].data, finish) || {};
      if(items[pos].ref && items[pos].ref.b && ['mc','fill','err'].includes(items[pos].t))area.insertAdjacentHTML('afterbegin',`<p class="muted small">Keep the meaning and the given words: ${esc(items[pos].data.meaning)}</p>`);
      btn.style.display = ctl.check ? '' : 'none';
      btn.textContent = ctl.label || 'Check';
      btn.onclick = () => ctl.check && ctl.check();
      const inp = $('input,textarea', area);
      if (inp && !matchMedia('(pointer: coarse)').matches) inp.focus();
    }
    function finish(r) {
      if (answered) return;
      answered = true;
      const it = items[pos];
      if (r.score == null) r.score = r.ok ? 1 : 0;
      r.item = it; res[pos] = r;
      r.reviewEvent = sessionId + ':' + pos;
      trackMistake(it, r, r.reviewEvent);scheduleGroup(r);
      persistAnswer(r); drawProgress();
      if (tracked && res.filter(Boolean).length === items.length) commitCompleted();
      const draw = () => {
        fb.className = 'fb ' + (r.ok ? 'good' : 'bad');
        fb.innerHTML = `<div class="verdict">${icon(r.ok ? 'check' : 'close')}${r.ok ? 'Correct' : 'Needs fixing'}${r.note ? ` <small>(${esc(r.note)})</small>` : ''}</div>
          ${r.correct ? `<div class="answer">${r.ok ? '' : '<span class="lbl">Correct:</span> '}${r.correct}</div>` : ''}
          <div class="fb-actions">
            ${r.say ? `<button class="btn small say" type="button">${icon('volume')} Listen</button>` : ''}
            ${!r.ok && r.override ? '<button class="btn small link ovr" type="button">My answer is also correct</button>' : ''}
          </div>${Notes.render(answerNote(it, r))}${reinforcement(it)}${!r.ok?'<div class="answer-dispute"></div>':''}`;
        const s = $('.say', fb); if (s) s.onclick = () => speak(r.say);
        const o = $('.ovr', fb);
        if (o) o.onclick = () => {
          acceptResult(r);draw();
        };
        if(!r.ok)attachAnswerDispute($('.answer-dispute',fb),it,r.user,()=>{if(!acceptResult(r))return false;draw();toast('Answer accepted. The false mistake was removed.');});
      };
      draw();
      if (r.say && settings.autoplay) speak(r.say);
      btn.style.display = ''; btn.textContent = pos + 1 < items.length ? 'Next →' : 'Result'; btn.onclick = next; btn.focus(); updateNav();
    }
    function next() { pos++; if (pos < items.length) show(); else end(); }
    function end() {
      if (ended) return;
      ended = true; keyHandler = null; drawProgress(); commitCompleted();
      drawSummary();
    }
    function drawSummary(){
      const pct = accuracy(), wrong = results().filter((r) => !r.ok);
      const msg = pct >= 90 ? 'Good result. You can move on to the next exercise.' : pct >= 70 ? 'Good result. Now go through the mistakes.' : pct >= 50 ? 'There’s work to do. Repeat the hard tasks.' : 'Go back to the rule in the book and try again.';
      $('.ex').innerHTML = `<div class="summary">
        <div class="bigpct">${pct}%</div><p>${msg}</p>
        ${rewardPanel(reward)}
        ${learningDraft?'<p><a href="#/retention">See the next review dates →</a></p>':''}
        ${context.kind==='review'?`<div class="week-context-next"><h3>Make it stick with your own words</h3><p>After the mixed check, pick a topic from this week: listen to the context and tell your own story. On Sunday, start with this block.</p>${[...new Set(results().map(r=>r.item.ref.u))].map(n=>`<a class="btn small" href="#/u/${n}/context">Unit ${n} · your own words</a>`).join('')}</div>`:''}
        ${wrong.length ? `<h3>Mistakes (${wrong.length})</h3><ul class="wronglist">${wrong.map((r) => `<li>${r.correct || esc(r.item.data.full || '')}${r.user ? `<div class="muted small">your answer: ${esc(r.user)}</div>` : ''}<div class="answer-dispute"></div></li>`).join('')}</ul>` : ''}
        <div class="actions">
          ${wrong.length ? '<button class="btn primary again-wrong" type="button">Repeat the mistakes</button>' : ''}
          <button class="btn again" type="button">Again</button><button class="btn ghost back" type="button">Back</button>
        </div></div>`;
      const aw = $('.again-wrong');
      $$('.wronglist .answer-dispute').forEach((el,i)=>attachAnswerDispute(el,wrong[i].item,wrong[i].user,()=>{if(!acceptResult(wrong[i]))return false;drawSummary();toast('Answer accepted. Result updated.');}));
      if (aw) aw.onclick = () => session({ title: title + ' · mistakes', back, items: shuffle(wrong.map((r) => r.item)), onDone: null });
      $('.again').onclick = () => learningDraft ? go('#/retention') : session({ title, back, items: shuffle(allItems), onDone, context });
      $('.back').onclick = () => go(back);
    }
    keyHandler = (e) => {
      const tag = e.target.tagName;
      if (e.key === 'Enter' && !e.shiftKey) {
        if (tag === 'BUTTON' || tag === 'A') return;
        if (btn.style.display !== 'none') { e.preventDefault(); btn.click(); }
      } else if (!answered && ctl.keys && /^[1-9]$/.test(e.key) && tag !== 'INPUT' && tag !== 'TEXTAREA') ctl.keys(+e.key);
    };
    if(items.length)show();else end();
  }

  // ---------- pages ----------
  function go(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }

  const bar = (pct) => `<div class="pbar"><i style="width:${pct}%"></i></div>`;

  // ---------- weekly plan ----------
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dateLabel = (key, options = { day: 'numeric', month: 'long' }) => Study.date(key).toLocaleDateString('en-GB', options);
  function weekLabel(key) {
    const days = Study.weekDays(key);
    return `${dateLabel(days[0], { day: 'numeric', month: 'short' })} — ${dateLabel(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }
  function weekGrid(key, selected) {
    const today = todayKey();
    return `<div class="week-grid" aria-label="Week plan">${Study.weekDays(key).map((day, i) => {
      const state = dayState(day);
      const past = day < today;
      const label = state.done ? 'Done' : state.active ? 'Practised' : past ? 'No session' : 'Planned';
      const className = state.done ? 'is-done' : state.active ? 'is-active' : past ? 'is-missed' : '';
      const speakDay = Study.isSpeakingDay(day) && !state.done, moved = !state.done && Course.isPostponed(course, day);
      const task = i >= 5 ? 'Review' : speakDay ? 'Speaking' : moved ? 'Moved' : 'Unit';
      return `<a class="week-day ${className}${speakDay ? ' is-speaking' : ''}${moved ? ' is-moved' : ''}${day === today ? ' is-today' : ''}${day === selected ? ' is-selected' : ''}" href="#/calendar/${day}" aria-label="${esc(dateLabel(day, { weekday: 'long', day: 'numeric', month: 'long' }))}. ${i >= 5 ? 'Weekly review' : speakDay ? 'Speaking day, no new unit' : moved ? 'Lesson moved to the next Murphy day' : 'One unit'}. ${speakDay ? 'Speaking plan' : label}"${day === today ? ' aria-current="date"' : ''}>
        <span class="day-name">${dayNames[i]}</span><b>${Study.date(day).getDate()}</b><span class="day-task">${task}</span>
        <span class="day-mark" aria-hidden="true">${state.done ? icon('check') : speakDay ? icon('speak') : moved ? '→' : state.active ? '·' : '—'}</span></a>`;
    }).join('')}</div>`;
  }
  function plannedUnit(day) {
    if (day >= course.since && day >= todayKey()) return D.units[course.closed[day] || Course.next(course, day) || 145];
    if (club.goals[day]) return D.units[club.goals[day].unit];
    const assigned = D.units[dailyPlan[day]];
    if (assigned) return assigned;
    if (day >= course.since) return D.units[Course.next(course, day) || 145];
    const done = activity.find((e) => e.day === day && ['unit', 'writing'].includes(e.kind));
    if (done) return D.units[done.units[0]];
    const learned = new Set(activity.filter((e) => ['unit', 'writing'].includes(e.kind)).flatMap((e) => e.units));
    const inBook = D.list.find((u) => bookReady(u.n) && !learned.has(u.n));
    if (inBook) return inBook;
    const latest = activity.slice().reverse().find((e) => ['unit', 'writing'].includes(e.kind));
    return latest ? D.units[latest.units[0] + 1] || D.units[145] : D.units[Store.get('last', 1)] || D.list[0];
  }
  function clubBoard() {
    const ledger = clubLedger(), rank = Course.rank(course, todayKey());
    return `<section class="club-board" aria-label="Rank, closed units and day streak">
      <div class="club-identity"><span class="club-monogram" aria-hidden="true">G<span>U</span></span><div><span class="club-kicker" lang="en">The Study Club</span><b lang="en">${rank.current.en}</b><span class="rank-caption">${rank.current.ru} · ${ledger.xp} XP</span><a class="rank-link" href="#/ranks">Rank ladder →</a></div></div>
      <div class="club-experience"><div><b>${rank.done} / 145 units closed</b><span>${rank.next ? `To ${rank.next.en} — ${rank.remaining} ${plural(rank.remaining, 'unit', 'units', 'units')}` : 'The whole course is done'}</span></div><div class="club-meter" role="progressbar" aria-label="Closed course units" aria-valuemin="0" aria-valuemax="145" aria-valuenow="${rank.done}"><i style="width:${rank.done / 145 * 100}%"></i></div></div>
      <div class="club-streak"><b>${ledger.streak}</b><span>${plural(ledger.streak, 'closed day', 'closed days', 'closed days')} in a row</span></div>
    </section>`;
  }
  function clubAwards() {
    const ledger = clubLedger();
    const awards = [{ id: 'first', en: 'First day', title: 'First closed day', hint: 'Finish the exercises and pass the exam.' },
      { id: 'weekend', en: 'Weekend', title: 'Both reviews', hint: 'Review on both Saturday and Sunday of one week.' },
      { id: 'week', en: 'Full week', title: 'Full week', hint: 'Close three Murphy days and both reviews.' }];
    return `<section class="club-awards" aria-label="Journal seals"><span class="eyebrow">Journal seals</span><div class="award-list">${awards.map((award) => `<div class="award ${ledger.awards[award.id] ? 'is-earned' : ''}" title="${esc(award.hint)}"><span class="award-seal" aria-hidden="true"><small lang="en">Study Club</small>${icon(ledger.awards[award.id] ? 'check' : 'book')}<em lang="en">${award.en}</em></span><b>${award.title}</b><span>${ledger.awards[award.id] ? 'Earned' : award.hint}</span></div>`).join('')}</div>
      <p>${ledger.weeks.length ? `${ledger.weeks.length} ${plural(ledger.weeks.length, 'weekly seal', 'weekly seals', 'weekly seals')} in the collection.` : 'Every fully closed week adds a new seal.'}</p></section>`;
  }
  function goalList(goal, state) {
    return `<ol class="goal-list" aria-label="Today’s sessions"><li><a class="goal-book ${bookReady(goal.unit)?'is-complete':''}" href="#/u/${goal.unit}"><span class="goal-check" aria-hidden="true">${icon(bookReady(goal.unit)?'check':'book')}</span><span>First — the book</span><small>${bookReady(goal.unit)?'done':'mark'}</small></a></li>${goal.required.map((t) => {
      const s = modeStatus(D.units[goal.unit], t);
      return `<li><a class="${s.complete ? 'is-complete' : ''}" href="#/u/${goal.unit}/${t}"><span class="goal-check" aria-hidden="true">${s.complete ? icon('check') : ''}</span><span>${TYPES[t].name}</span><small>${s.complete ? 'done' : s.done ? s.pct + '%' : s.done + '/' + s.total}</small></a></li>`;
    }).join('')}<li><a class="${Exam.status(exams, goal.unit).passed ? 'is-complete' : ''}" href="#/u/${goal.unit}/exam"><span class="goal-check" aria-hidden="true">${Exam.status(exams, goal.unit).passed ? icon('check') : ''}</span><span>Final exam</span><small>${Exam.status(exams, goal.unit).passed ? 'passed' : unitCompletion(D.units[goal.unit]).complete ? 'open' : 'after the exercises'}</small></a></li></ol>`;
  }
  function rewardPanel(reward) {
    const day = todayKey(), state = dayState(day), goal = club.goals[day];
    const celebrated=reward.closed?dayCelebration():'';
    if(celebrated)return celebrated;
    const next = goal && !Study.isWeekend(day) ? goal.required.find((t) => !state.completed.includes(t)) : null;
    const nextExam = goal && !next && !Study.isWeekend(day) && !state.done && !Exam.status(exams, goal.unit).passed;
    return `<div class="reward-panel${reward.closed ? ' just-closed' : ''}" role="status">
      ${reward.closed ? `<span class="day-stamp" lang="en">Day<br>complete</span>` : icon('check')}
      <div><b>${reward.week ? 'Full week — the seal is yours!' : reward.closed ? Study.isWeekend(day) ? 'Review closed. Good work.' : `Unit ${course.closed[day] || (goal && goal.unit)} closed. Good work.` : 'Session saved.'}</b>
        <p>${reward.xp ? `+${reward.xp} XP · ` : ''}${next ? `${state.completed.filter((t) => goal.required.includes(t)).length} of ${goal.required.length} sessions. Next — «${TYPES[next].name}».` : 'The result is in your journal.'}</p>
        ${reward.rank ? `<p class="rank-promoted">New rank: <b lang="en">${reward.rank.en}</b> · ${reward.rank.ru}</p>` : ''}
        ${next ? `<a class="btn small primary" href="#/u/${goal.unit}/${next}">Next session ${icon('arrow')}</a>` : nextExam ? `<a class="btn small primary" href="#/u/${goal.unit}/exam">Go to the exam ${icon('arrow')}</a>` : '<a href="#/calendar">See the week →</a>'}</div></div>`;
  }
  function dayCompletion(){
    const day=todayKey(),revision=Weekly.status(weekly,day);
    const pending=revision.debts.reduce((n,w)=>n+w.pending,0)+(Study.isWeekend(day)?revision.current.pending:0);
    return Club.completion(activity,club,course,day,pending);
  }
  function dayCelebration(link=true) {
    const completed=dayCompletion();
    if(!completed)return '';
    const day=completed.day,u=D.units[completed.unit],rank=Course.rank(course,day).current;
    const checks=completed.weekend?['Review complete']:u?[unitCompletion(u).complete?'All exercises done':'Unit closed',Exam.status(exams,u.n).passed?'Exam passed':null].filter(Boolean):[];
    return `<section class="day-celebration" role="status" aria-label="Today is fully closed">
      <div class="completion-seal" aria-hidden="true"><span lang="en">The Study Club</span>${icon('check')}<b lang="en">Day<br>complete</b><small>${dateLabel(day,{day:'numeric',month:'short'})}</small></div>
      <div class="completion-message"><span class="eyebrow">${dateLabel(day,{weekday:'long',day:'numeric',month:'long'})} · day closed</span><h2>That’s all for today<br><em>done.</em></h2><p>${u?`Unit ${u.n} · <span lang="en">${esc(u.title)}</span>`:'Weekly review complete.'}<br>Good work. You can close the notebook and rest.</p><ul class="completion-checks">${checks.map(label=>`<li>${icon('check')}${label}</li>`).join('')}</ul></div>
      <div class="completion-rewards"><div><b>+${completed.xp}<small> XP</small></b><span>earned today</span></div><div><b>${completed.streak}<small> ${plural(completed.streak,'day','days','days')}</small></b><span>in your streak</span></div><p lang="en">${esc(rank.en)} <span>· ${rank.ru}</span></p>${completed.weekSeal?'<p class="completion-week-seal">Full-week seal earned</p>':''}${link?'<a class="btn small" href="#/calendar">Open the journal →</a>':''}</div>
    </section>`;
  }
  function todayPlan() {
    const day = todayKey();
    if(!Study.isWeekend(day)&&Weekly.status(weekly,day).blocked)return `<div class="today-plan">${weeklyUI.banner()}<a class="btn ghost small" href="#/">Review a closed unit</a></div>`;
    if (Study.isSpeakingDay(day) && !course.closed[day]) {
      const next = Course.next(course, day), nextDay = [1, 2, 3].map((n) => Study.shift(day, n)).find(Study.isLessonDay);
      return `<div class="today-plan speaking-today"><span class="eyebrow">${dateLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })}</span><h3>Speaking day</h3><p>Murphy is on Mondays, Wednesdays and Fridays. No new unit today: the time goes to translation, shadowing and real speaking.</p>${next ? `<p class="plan-help">Next unit — Unit ${next}${nextDay ? `, ${dateLabel(nextDay, { weekday: 'long' })}` : ''}.</p>` : ''}<a class="btn primary" href="#/today">Today’s plan ${icon('arrow')}</a><a class="btn ghost small" href="#/mistakes">Go through grammar mistakes</a></div>`;
    }
    if (Course.isPostponed(course, day)) {
      const n = plannedSpeakUnit(day), to = Course.nextLessonDay(course, Study.shift(day, 1));
      return `<div class="today-plan postponed-today"><span class="eyebrow">${dateLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })}</span><h3>Lesson moved</h3><p>Unit ${n}${D.units[n] ? ` · <span lang="en">${esc(D.units[n].title)}</span>` : ''} isn’t going anywhere: it’s waiting for you ${to ? (Study.date(to).getDay() === 2 ? 'on ' : 'on ') + dayAcc(to) : 'on the next Murphy day'}. The other units shift by one lesson.</p><p class="plan-help">Your streak doesn’t break, but it doesn’t grow either. If you find the time after all, bring the lesson back to today.</p>${postponeButton(day, false, 'btn primary')}<a class="btn ghost small" href="#/mistakes">Meanwhile, go through grammar mistakes</a></div>`;
    }
    const goal = ensureGoal();
    const state = dayState(day);
    const weekend = Study.isWeekend(day);
    const u = plannedUnit(day);
    const allComplete = goal && unitCompletion(u).complete;
    const exam = Exam.status(exams, u.n);
    const canClaim = allComplete && exam.passed && !state.done && !Course.closedUnits(course, day).has(u.n) && day >= course.since;
    const next = goal && goal.required.find((t) => !modeStatus(u, t).complete);
    if (Course.rank(course, day).done === 145) return `<div class="today-plan"><span class="eyebrow" lang="en">The Study Club / King</span><h3>Course closed</h3><p>All 145 units are done. Come back to the topics you want to reinforce.</p><a class="btn" href="#/">Choose a topic ${icon('arrow')}</a></div>`;
    return `<div class="today-plan">
      <span class="eyebrow">${dateLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      <h3>${weekend ? 'Review the week' : 'Today’s unit'}</h3>
      ${state.done ? `<p class="plan-complete">${icon('check')}${dayCompletion()?'Everything is done today':'Review done · mistakes left to reinforce'}</p>` : ''}
      ${weekend ? `<p>${state.units.length ? `Recall ${state.units.length} ${plural(state.units.length, 'unit', 'units', 'units')} you practised on weekdays. The set has a task from each.` : 'No units recorded this week yet. Check answers on weekdays and a review set will appear here.'}</p>
        ${state.units.length && !state.done ? '<p class="plan-help">+25 XP for a full review today.</p>' : ''}
        ${Weekly.weekStatus(weekly,Study.weekStart(day)).pending ? `<a class="btn primary" href="#/weekly/${Study.weekStart(day)}">Week’s mistakes first ${icon('arrow')}</a>` : state.units.length ? `<a class="btn primary" href="#/review/${day}">${state.done ? 'Review again' : 'Start the review'} ${icon('arrow')}</a>` : '<a class="btn" href="#/">Choose a unit</a>'}`
        : `<a class="plan-unit" href="#/u/${u.n}"><span>Unit <b>${String(u.n).padStart(2,'0')}</b></span><strong lang="en">${esc(u.title)}</strong>${icon(state.done?'check':'arrow')}</a>
        <div class="goal-heading"><b>${state.completed.filter((t) => goal.required.includes(t)).length} / ${goal.required.length} exercises</b><span>+20 XP for the day</span></div>
        ${goalList(goal, state)}
        <p class="plan-help">All exercises → passed exam → closed day. Units go in order: Monday, Wednesday, Friday.</p>
        ${!state.done && Course.canPostpone(course, day, day) ? `<div class="postpone-row"><span>Can’t make it today?</span>${postponeButton(day, true)}</div>` : ''}
        ${!bookReady(u.n) ? `<a class="btn primary" href="#/u/${u.n}">First — mark the book ${icon('book')}</a>` : allComplete && !exam.passed && !state.done ? `<a class="btn primary" href="#/u/${u.n}/exam">${exam.draft ? 'Continue the exam' : 'Take the exam'} ${icon('arrow')}</a>` : canClaim ? '<button class="btn primary claim-unit" type="button">Close the unit today</button>' : `<a class="btn primary today-start" href="#/u/${u.n}${next && !state.done ? '/' + next : ''}">${state.done ? 'Continue practice' : next ? 'Next session' : 'Open the unit'} ${icon('arrow')}</a>`}`}
    </div>`+(state.done?afterDayPlan(day):'');
  }
  function afterDayPlan(day){
    const plan=Course.planAfter(course,day),topics=Learning.dueTopics(learning,day),errors=Review.groups(Review.due(mistakes,day));
    if(!plan)return '';
    const u=plan.kind==='unit'?plannedUnit(plan.day):null,closedUnit=course.closed[day];
    return `<section class="card after-day-plan" aria-label="After a closed day"><span class="eyebrow">Next page</span><h3>Tomorrow · ${dateLabel(plan.day,{weekday:'long',day:'numeric',month:'long'})}</h3><p>${u?`Unit ${u.n} · <span lang="en">${esc(u.title)}</span>`:plan.kind==='speak'?'Speaking day: translation, shadowing and real speaking. No new unit.':plan.kind==='review'?'Review of this week’s units. No new topic to close.':'All units are closed. You can come back to topics and your own speaking.'}</p><div class="actions"><a class="btn small" href="#/calendar/${plan.day}">See the plan</a>${closedUnit?`<a class="btn small" href="#/u/${closedUnit}/context">Unit ${closedUnit} · use it in your own speech</a>`:''}</div>${topics.length||errors.length?`<div class="after-day-review"><p>You can reinforce today — no new unit:</p><div class="actions">${topics.length?`<a class="btn small" href="#/retention">Topics to review · ${topics.length}</a>`:''}${errors.length?`<a class="btn small" href="#/mistakes">Mistakes for today · ${errors.length}</a>`:''}</div></div>`:'<p class="muted small">No required reviews today.</p>'}</section>`;
  }
  function calendarPage(day) {
    ensureGoal();
    const week = Study.weekStart(day), today = todayKey();
    const stats = Study.summary(activity, day);
    const rows = Study.approaches(activity, day);
    const state = dayState(day);
    const units = Study.weekUnits(activity, day);
    app.innerHTML = `<div class="calendar-page">
      <span class="eyebrow">Personal rhythm / Murphy 3 + speaking 2 + review 2</span><h1>Study calendar</h1>
      <p class="page-intro">Mon, Wed, Fri — one unit after the book. Tue and Thu — speaking days from the <a href="#/plan">plan</a>. Sat and Sun — review of the week.</p>
      ${dayCelebration(false)}
      ${weeklyUI.banner()}
      ${clubBoard()}
      <div class="calendar-layout">
        <section class="calendar-main" aria-labelledby="week-title">
          <div class="week-heading"><h2 id="week-title">${weekLabel(day)}</h2><div class="week-controls">
            <a class="btn ghost" href="#/calendar/${Study.shift(day, -7)}" aria-label="Previous week">←</a>
            <a class="btn ghost small" href="#/calendar/${today}">Today</a>
            <a class="btn ghost" href="#/calendar/${Study.shift(day, 7)}" aria-label="Next week">→</a></div></div>
          ${weekGrid(day, day)}
          <p class="calendar-legend"><span>${icon('check')} plan done</span><span><b>·</b> practised</span><span>— nothing recorded</span></p>
          <div class="week-stats" aria-label="Stats for the selected week">
            <div><b>${stats.days}<small>/ 7</small></b><span>${plural(stats.days, 'active day', 'active days', 'active days')}</span></div>
            <div><b>${stats.sessions}</b><span>${plural(stats.sessions, 'session', 'sessions', 'sessions')}</span></div>
            <div><b>${stats.answers}</b><span>${plural(stats.answers, 'task', 'tasks', 'tasks')}</span></div>
            <div><b>${stats.accuracy == null ? '—' : stats.accuracy + '%'}</b><span>correct answers</span></div>
          </div>
          <p class="stats-note">${stats.answers ? `${stats.correct} of ${stats.answers} ${plural(stats.answers, 'answers', 'answers', 'answers')} fully correct. ` : ''}Writing counts as a session, without a correctness score.</p>
          <section class="day-history" aria-labelledby="day-title"><div class="history-heading"><h2 id="day-title">${dateLabel(day, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>${state.done ? '<span class="status-done">Plan done</span>' : ''}</div>
            ${rows.length ? `<ol class="activity-list">${rows.map((e) => `<li><div><b>${esc(e.title || (e.kind === 'writing' ? 'Free writing' : 'Practice'))}</b><span>${e.kind === 'writing' ? 'Text saved · not scored' : e.kind === 'claim' ? 'All exercises done earlier' : `${e.partial ? 'Part of a session · ' : ''}${e.answers} ${plural(e.answers, 'task', 'tasks', 'tasks')} · ${e.correct} correct`}</span></div>${Number.isFinite(e.ts) ? `<time datetime="${new Date(e.ts).toISOString()}">${new Date(e.ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</time>` : ''}</li>`).join('')}</ol>`
              : `<p class="history-empty">${day > today ? 'The session is ahead. The first answer will appear here.' : 'No sessions recorded on this day yet.'}</p>`}
          </section>
          <p class="history-note">History is collected from this update on. Older best results are kept in the units. Dates use your device’s time.</p>
        </section>
        <aside class="calendar-aside" aria-label="Session and review">${todayPlan()}
          ${clubAwards()}
          <div class="week-topics"><span class="eyebrow">For review · ${weekLabel(week)}</span><h3>This week’s units</h3>
            ${units.length ? `<div class="review-units">${units.map((n) => `<a href="#/u/${n}"><small>${String(n).padStart(2, '0')}</small><span lang="en">${esc(D.units[n].title)}</span></a>`).join('')}</div><a class="btn" href="#/review/${week}">Review these units ${icon('arrow')}</a>` : '<p>Units with at least one checked answer on weekdays will appear here.</p>'}
          </div>
        </aside>
      </div></div>`;
    const weekUnits=Study.weekUnits(activity,day);if(Study.isWeekend(day)&&weekUnits.length)app.insertAdjacentHTML('beforeend',`<section class="card weekend-context"><h2>Sunday · your own words</h2><p>Take one topic from this week, listen to the lines and retell the situation in your own words.</p>${weekUnits.map(n=>`<a class="btn small" href="#/u/${n}/context">Unit ${n} →</a>`).join('')}</section>`);
  }
  function reviewPage(day) {
    const week = Study.weekStart(day), units = Study.weekUnits(activity, day);
    if(Weekly.weekStatus(weekly,week).pending){weeklyUI.page(week);return;}
    if (!units.length) {
      app.innerHTML = `<div class="page-narrow"><span class="eyebrow">Review / ${weekLabel(day)}</span><h1>Nothing to review yet</h1><p class="page-intro">No weekday unit sessions recorded this week. Check at least one answer after the book and its topic will join the weekly review.</p><a class="btn primary" href="#/">Choose a unit ${icon('arrow')}</a><a class="btn ghost" href="#/calendar/${day}">To the calendar</a></div>`;
      return;
    }
    // One form of each example; every studied unit is covered before filling the set.
    const pool = shuffle(units.flatMap((n) => {
      const u = D.units[n];
      return ['mc', 'fill', 'err', 'tr'].flatMap((t) => available(u, t) ? unitItems(u, t) : []);
    }));
    const errorGroups={},priority=Review.groups(Review.due(mistakes,todayKey()).filter(r=>units.includes(r.u))).map(g=>{const item=reviewItem(g.rows[0]);if(item)errorGroups[mkey(item.ref)]=g.rows;return item;}).filter(Boolean);
    const items = Study.reviewSelection(priority.concat(pool));
    session({ title: `Weekly review · ${weekLabel(day)}`, back: '#/calendar/' + day,
      items: shuffle(items), context: { kind: 'review', week, errorGroups } });
  }

  function bookCheckpoint(u) {
    const ready=bookReady(u.n);
    return `<section class="book-checkpoint${ready?' is-ready':''}" aria-label="Step one: the book">
      <span class="book-emblem" aria-hidden="true">${icon(ready?'check':'book')}</span>
      <div class="book-copy"><span class="eyebrow">01 / The book first</span><h2>${ready?'Book done. You can practise.':`First do Unit ${u.n} in the book`}</h2><p id="book-status">${ready?'Mark saved. Exercises, the exam and context practice are open.':'Read the rule and do the exercises in Murphy. Then confirm this step and practice opens.'}</p></div>
      <label class="book-confirm"><input type="checkbox" aria-label="Unit ${u.n} done in the book" aria-describedby="book-status"${ready?' checked':''}><span class="book-confirm-face"><span class="book-confirm-icon" aria-hidden="true">${icon(ready?'check':'book')}</span><span><b>${ready?'Done in the book':'Book done — open practice'}</b><small>${ready?'Click to remove the mark':'Confirm step one'}</small></span></span></label>
    </section>`;
  }
  function wireBookCheckpoint(u,onChange=()=>{route();const input=$('.book-confirm input');if(input)input.focus();}) {
    const input=$('.book-confirm input');if(!input)return;
    input.onchange=()=>{if(input.checked)book[u.n]=true;else delete book[u.n];Store.set('book',book);onChange();};
  }
  function requireBook(units,back='#/',resume=()=>go(back)) {
    const missing=[...new Set(units.filter(n=>D.units[n]&&!bookReady(n)))];
    if(!missing.length)return true;
    const first=D.units[missing[0]];
    keyHandler=null;
    app.innerHTML=`<div class="book-gate"><span class="eyebrow">Getting ready to practise</span><h1>Mark the book first</h1><p class="page-intro">This session needs the units confirmed as done in the book. Saved answers and results stay in place.</p>${bookCheckpoint(first)}${missing.length>1?`<p class="muted">Still waiting for confirmation: ${missing.slice(1).map(n=>`<a href="#/u/${n}">Unit ${n}</a>`).join(', ')}.</p>`:''}<a class="btn ghost" href="${esc(back)}">Go back without starting</a></div>`;
    wireBookCheckpoint(first,()=>{if(requireBook(units,back,resume))resume();});
    return false;
  }
  function requireLesson(u) {
    if(!Weekly.canStart(weekly,course,todayKey(),u.n)){weeklyUI.blockedPage();return false;}
    const access=Course.access(course,todayKey(),u.n);
    if(access.allowed)return true;
    keyHandler=null;
    const current=D.units[access.required],sameSection=current&&current.section===u.section;
    const heading=access.reason==='day-complete'?'Today’s unit is already closed':access.reason==='weekend'?'Weekends are for reinforcement':access.reason==='speaking'?'Today is a speaking day':access.reason==='postponed'?'Lesson moved':access.reason==='not-started'?'The course starts as planned':sameSection?'Finish the previous unit first':'This section opens later';
    const message=access.reason==='day-complete'?`Today you closed Unit ${course.closed[todayKey()]}. The next new unit starts on the next weekday. For now you can review what you’ve done.`:access.reason==='weekend'?'On Saturday and Sunday we go through mistakes and review the week. A new unit will be available on a weekday.':access.reason==='speaking'?'New Murphy units are on Mondays, Wednesdays and Fridays. On Tuesday and Thursday — translation, shadowing and speaking practice from today’s plan.':access.reason==='postponed'?'You moved today’s lesson — this unit waits for the next Murphy day. If you find the time, bring the lesson back to today in the Calendar or on the Today page.':access.reason==='not-started'?`First study day — ${dateLabel(course.since)}.`:current?`It’s Unit ${current.n}’s turn now. Do all its exercises and pass the exam. The next unit and new sections open in order.`:'All units are already closed.';
    app.innerHTML=`<div class="page-narrow sequence-page"><div class="crumbs"><a href="#/">Contents</a> / Unit ${u.n}</div><section class="sequence-gate" aria-label="Lesson not available yet"><span class="sequence-seal" aria-hidden="true">${icon('lock')}</span><span class="eyebrow" lang="en">The Study Club / One step at a time</span><h1>${heading}</h1><p class="page-intro">${message}</p>${current?`<div class="sequence-current"><span>Next in the course · Unit ${current.n}</span><b lang="en">${esc(current.title)}</b><small>${esc(current.section.en)}</small></div>`:''}<p class="muted small">Saved answers and closed units stay in place. Mistake review is available separately.</p><div class="actions">${current&&Course.access(course,todayKey(),current.n).allowed?`<a class="btn primary" href="#/u/${current.n}">Continue Unit ${current.n} ${icon('arrow')}</a>`:'<a class="btn primary" href="#/calendar">Open the calendar →</a>'}<a class="btn ghost" href="#/mistakes">Review mistakes</a><a class="btn ghost" href="#/">To contents</a></div></section></div>`;
    return false;
  }
  function unitRow(u) {
    const state=unitCompletion(u),access=Course.access(course,todayKey(),u.n),closed=access.reason==='review',background=access.reason==='background',ready=bookReady(u.n),locked=!access.allowed;
    const status=closed?'Unit closed':locked?access.reason==='day-complete'?'Next weekday':access.reason==='weekend'?'After the weekend':access.reason==='speaking'?'On a Murphy day':access.reason==='postponed'?'Moved':`First, Unit ${access.required}`:background?'Extra practice':!ready?'The book first':state.complete?(Exam.status(exams,u.n).passed?'Ready to close':'Exam needed'):state.done?'In progress':'Current unit';
    return `<a class="urow${closed?' is-closed':locked?' is-locked':background?'':' is-current'}${!closed&&state.done?' is-started':''}" href="#/u/${u.n}">
      <span class="unum">${String(u.n).padStart(2,'0')}</span><span class="urow-copy"><span class="utitle" lang="en">${esc(u.title)}</span><span class="urow-detail">${closed?'Closed in the course':locked?`${state.done?`Saved ${state.done} / ${state.total} tasks · `:''}Opens in order`:state.done?`${state.done} / ${state.total} tasks done`:background?'Skipped at the start · practice opens after the book':ready?'Book done · exercises open':'Practice opens after the book'}</span></span>
      <span class="unit-state${closed?' is-closed':''}">${icon(closed?'check':locked?'lock':ready?'book':'arrow')}<span>${status}${!closed&&state.done?` · ${state.pct}%`:''}</span></span>${!closed&&state.done?bar(state.pct):''}</a>`;
  }

  function home() {
    ensureGoal();
    const last = D.units[Store.get('last', 0)];
    const current = last || D.list[0];
    const started = D.list.filter((u) => unitCompletion(u).done > 0).length;
    const inBook = D.list.filter((u) => bookReady(u.n)).length;
    let filter = Store.get('homeFilter', 'all') === 'book' ? 'book' : 'all';
    app.innerHTML = `
      <section class="hero" aria-labelledby="home-title">
        <div><span class="eyebrow">English Grammar in Use / personal practice</span>
          <h1 id="home-title">After the book —<br><em>practice.</em></h1>
          <p>Do the unit in Murphy, then reinforce it here.<br>New lessons in order. Finished ones for review.</p></div>
        <div class="stats" aria-label="Your progress">
          <div><b>${inBook}<span class="sr-only"> of ${D.list.length}</span></b><span>done in the book</span></div>
          <div><b>${started}</b><span>${plural(started, 'unit', 'units', 'units')} in practice</span></div>
          <div><b>${mistakeAttentionCount()}</b><span>${plural(mistakeAttentionCount(), 'mistake', 'mistakes', 'mistakes')} to review</span></div>
        </div>
      </section>
      ${dayCelebration()}
      ${clubBoard()}
      <section class="home-week" aria-label="Current week"><div class="week-heading"><h2>This week <span>${weekLabel(todayKey())}</span></h2><a href="#/calendar">Calendar ${icon('arrow')}</a></div>${weekGrid(todayKey())}</section>
      ${weeklyUI.banner()}
      <div class="study-layout">
        <section class="study-library" aria-labelledby="library-title">
          <div class="library-head"><h2 id="library-title">Contents</h2>
            <div class="filters" role="group" aria-label="Show units">
              <button class="filter" type="button" data-filter="all">All ${D.list.length}</button>
              <button class="filter" type="button" data-filter="book">Done in the book · ${inBook}</button>
            </div>
          </div>
          <label class="search-label" for="unit-search">Find a unit or topic</label>
          <div class="search-wrap">${icon('search')}<input id="unit-search" class="search" type="search" placeholder="For example, 12 or present perfect" autocomplete="off"></div>
          <p class="results-note" role="status" aria-live="polite"></p>
          <div class="sections"></div>
        </section>
        <aside class="study-aside" aria-label="Current session">
          ${todayPlan()}
          ${last ? `<a class="aside-link" href="#/u/${current.n}">${icon('book')}<span>Back to Unit ${current.n}</span>${icon('arrow')}</a>` : ''}
          <p class="aside-note">Mark finished units on their pages so they’re easier to review in the mix.</p>
          <a class="aside-link" href="#/mix">${icon('mix')}<span>Review finished units</span>${icon('arrow')}</a>
          <a class="aside-link" href="#/mistakes">${icon('tr')}<span>Review mistakes</span><small>${mistakeAttentionCount()}</small></a>
        </aside>
      </div>`;
    const box = $('.sections'), search = $('.search'), note = $('.results-note');
    function drawSections() {
      const q = search.value.trim().toLowerCase();
      $$('.filter').forEach((b) => {
        const active = b.dataset.filter === filter;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      const matches = (u) => (!q || String(u.n) === q || u.title.toLowerCase().includes(q) || u.section.en.toLowerCase().includes(q) || u.section.ru.toLowerCase().includes(q)) && (filter !== 'book' || bookReady(u.n));
      const hits = D.list.filter(matches);
      note.textContent = q ? `Units found: ${hits.length}` : filter === 'book' ? `Done in the book: ${hits.length} of ${D.list.length}` : `${D.sections.length} sections · ${D.list.length} units`;
      if (!hits.length) {
        box.innerHTML = `<div class="empty"><h3>${q ? 'Nothing found' : 'No marks yet'}</h3><p>${q ? 'Try a unit number, the English title or another topic.' : 'Open a finished unit and mark it “Done in the book”. It will appear here.'}</p></div>`;
        return;
      }
      if (q) { box.innerHTML = `<div class="ulist search-results">${hits.map(unitRow).join('')}</div>`; return; }
      box.innerHTML = D.sections.map((section, i) => {
        const units = section.units.filter(matches);
        if (!units.length) return '';
        const open = filter === 'book' || (last ? last.section === section : i === 0);
        const completion = Course.sectionProgress(course, todayKey(), section.units.map(u => u.n));
        const current=D.units[Course.next(course,todayKey())],active=current&&current.section===section;
        const background=section.units.some(u=>Course.access(course,todayKey(),u.n).reason==='background');
        const sectionAccess=completion.remaining?(active?`Current section · Unit ${current.n}`:background?'Earlier units · practice open':`In order · first Unit ${current?.n}`):'Open for review';
        return `<details class="sec${completion.done?' has-progress':''}${!completion.remaining?' is-complete':''}" style="--section-progress:${completion.pct}"${open ? ' open' : ''}>
          <summary><span class="sec-index">${String(i + 1).padStart(2, '0')}</span><span class="sec-t"><span lang="en">${esc(section.en)}</span><small><span class="sec-range">· units ${String(section.units[0].n).padStart(2, '0')}–${String(section.units[section.units.length - 1].n).padStart(2, '0')}</span></small><span class="section-access${active?' is-current':''}">${icon(!completion.remaining?'check':active?'arrow':background?'book':'lock')}${sectionAccess}</span></span>
            <span class="sec-progress" aria-label="Closed ${completion.done} of ${completion.total} units. Remaining: ${completion.remaining}."><span class="sec-count"><b>${completion.done}</b><span>of ${completion.total}<small>units closed</small></span></span><span class="sec-slots" aria-hidden="true">${section.units.map(item=>`<i class="${Course.closedUnits(course,todayKey()).has(item.n)?'is-filled':''}" title="Unit ${item.n}${Course.closedUnits(course,todayKey()).has(item.n)?' · closed':' · not closed yet'}"></i>`).join('')}</span><small>${completion.remaining?`Left: ${completion.remaining}`:'Section fully closed ✓'}</small></span>${icon('chevron')}</summary>
          <div class="ulist">${units.map(unitRow).join('')}</div></details>`;
      }).join('');
    }
    search.oninput = drawSections;
    $$('.filter').forEach((b) => { b.onclick = () => { filter = b.dataset.filter; Store.set('homeFilter', filter); drawSections(); }; });
    drawSections();
  }

  function unitPage(u) {
    prep(u);
    const goal = ensureGoal(), state = dayState(todayKey());
    Store.set('last', u.n);
    const prev = D.units[u.n - 1], next = D.units[u.n + 1];
    const groups = {};
    unitTypes(u).forEach((t) => (groups[TYPES[t].group] = groups[TYPES[t].group] || []).push(t));
    const completion = unitCompletion(u), claimed = Course.closedUnits(course, todayKey()).has(u.n), ready=bookReady(u.n);
    const closedDay=Object.entries(course.closed).find(([day,n])=>n===u.n&&day<=todayKey())?.[0];
    app.innerHTML = `
      <div class="crumbs"><a href="#/">Contents</a> / <span lang="en">${esc(u.section.en)}</span></div>
      ${course.closed[todayKey()]===u.n?dayCelebration():''}
      <div class="unit-heading"><span class="unit-number"><small>UNIT</small>${String(u.n).padStart(2, '0')}</span><h1 lang="en">${esc(u.title)}</h1></div>
      ${claimed?`<section class="unit-closed-banner" aria-label="Unit closed"><span class="unit-closed-seal" aria-hidden="true">${icon('check')}</span><div><span class="eyebrow">The Study Club / Completed</span><h2>Unit ${u.n} closed</h2><p>Closed ${dateLabel(closedDay,{day:'numeric',month:'long'})}. You can come back to the exercises for review.</p></div></section>`:''}
      ${bookCheckpoint(u)}
      <div class="unit-layout">
        <aside class="unit-annotation" aria-label="Rule and book mark">
          ${u.tip ? `<div class="tip"><span class="eyebrow">The rule in short</span>${esc(u.tip)}</div>` : ''}
        </aside>
        <section class="unit-practice${ready?'':' is-locked'}" aria-labelledby="practice-title">
          <div class="practice-head"><h2 id="practice-title">Reinforce the topic</h2><span class="unit-completion">${completion.pct}% done <small>${completion.done} / ${completion.total} tasks</small></span></div>
          <p class="completion-help">Progress is saved after every answer. Accuracy is shown separately.</p>
          ${!ready?`<div class="practice-lock-note">${icon('lock')}<div><b>Practice is locked for now</b><p>Confirm step one in the book card above. Then you can start with any exercise in this unit.</p></div></div>`:goal && goal.unit === u.n ? `<section class="unit-goal" aria-label="Daily set"><div class="goal-heading"><b>${state.done ? 'Day closed' : `Exercises · ${state.completed.length} / ${goal.required.length}`}</b><a href="#/calendar">Journal →</a></div>${goalList(goal, state)}${completion.complete && Exam.status(exams, u.n).passed && !state.done && !claimed ? '<button class="btn primary small claim-unit" type="button">Close the unit today</button>' : ''}</section>` : `<div class="unit-goal-note">${claimed?'The unit is already closed. You can review it; the next new lesson follows the course plan.':`An earlier unit open for extra practice. Answers are saved. Today’s goal — Unit ${Course.next(course,todayKey())}; this unit will be closed when we come back to the start of the course.`}</div>`}
          ${Object.keys(GROUPS).filter((g) => groups[g]).map((g) => `
            <h3 class="grp">${GROUPS[g]}</h3>
            <div class="grid">${groups[g].map((t) => {
              const p = getProg(u.n, t), n = available(u, t), s = modeStatus(u, t);
              return `<${ready?'a':'article'} class="excard${ready?'':' is-locked'}"${ready?` href="#/u/${u.n}/${t}"`:''}>
                <span class="ico">${icon(TYPES[t].icon)}</span><span class="nm">${TYPES[t].name}</span>
                <span class="ds">${TYPES[t].desc}${t === 'write' ? '' : ` · ${n} ${plural(n, 'task', 'tasks', 'tasks')}`}</span>
                <span class="sc ${s.complete ? 'hi' : ''}" title="Completion">${s.complete ? '✓ ' : ''}${s.pct}%</span>
                <span class="exercise-progress"><b>${s.done} / ${s.total} done</b><span>${!ready?'After the book':s.complete ? 'Repeat' : s.done ? 'Continue' : 'Start'}</span></span>
                <span class="exercise-meter" aria-hidden="true"><i style="width:${s.pct}%"></i></span>
                ${p && t !== 'write' ? `<span class="exercise-accuracy">Best result: ${p.best}%</span>` : ''}
                ${icon(ready?'arrow':'lock').replace('class="icon"', 'class="icon ex-arrow"')}
              </${ready?'a':'article'}>`;
            }).join('')}</div>`).join('')}
          ${examCard(u)}
          ${ready?learnUI.unitCard(u.n):'<section class="card context-unit-card is-locked"><span class="eyebrow">Your own words</span><h3>Use the topic in context</h3><p>Reading, listening and writing open after you mark the book.</p></section>'}
        </section>
      </div>
      <div class="unav">
        ${prev ? `<a class="btn ghost" href="#/u/${prev.n}">← Unit ${prev.n}</a>` : '<span></span>'}
        ${next ? `<a class="btn ghost" href="#/u/${next.n}">Unit ${next.n} →</a>` : ''}
      </div>`;
    wireBookCheckpoint(u);
  }

  // ---------- final check ----------
  function usedForms(n) {
    const row=exams.units[n]||{history:[]},log=learning.forms[n]||[];
    const used=log.map(r=>r.v).concat(row.history.concat(row.draft?[row.draft]:[]).filter(a=>!log.some(r=>r.event===a.id)).map(a=>a.items[0].ref.v).filter(Boolean));
    if(!used.length)return [...new Set(learning.seen.filter(k=>k.startsWith(n+':transfer:')).map(k=>k.split(':')[2]))];
    return used;
  }
  function nextBank(n) { return Learning.nextForm(usedForms(n)); }
  function transferItem(it) { const q=Learning.question(it.ref);return q?{t:it.t,ref:{...it.ref},data:{...q.data,meaning:q.note.translation}}:null; }
  function transferPool(n,v) {
    const pool=[];
    for(let i=0;i<8;i++)for(const t of ['mc','fill','order','lgap','dict']){
      const item=transferItem({t,ref:{u:n,b:'transfer',v,k:'gap',i}});
      if(t!=='order'||item.data.full.split(' ').length<=14)pool.push(item);
    }
    for(const [k,count] of [['err',3],['tr',2]])for(let i=0;i<count;i++)pool.push(transferItem({t:k,ref:{u:n,b:'transfer',v,k,i}}));
    return pool;
  }
  function examItems(u) { return shuffle(Exam.select(transferPool(u.n,nextBank(u.n).form))); }
  function restoreExamItem(it) { return it.ref.b?transferItem(it):makeItem(it.t, D.units[it.ref.u], it.ref.k, it.ref.i); }
  function runTopics() {
    let draft=learning.sessions.topics;
    if(draft&&draft.items.some(it=>!Weekly.canStart(weekly,course,todayKey(),it.ref.u)))return weeklyUI.blockedPage();
    if(draft&&!requireBook(draft.items.map(it=>it.ref.u),'#/retention',runTopics))return;
    if(!draft){
      const due=Learning.dueTopics(learning,todayKey()).filter(r=>Weekly.canStart(weekly,course,todayKey(),r.unit)).slice(0,3);if(!due.length)return Weekly.status(weekly,todayKey()).blocked?weeklyUI.blockedPage():go('#/retention');
      if(!requireBook(due.map(r=>r.unit),'#/retention',runTopics))return;
      const items=shuffle(due.flatMap(r=>shuffle(Exam.select(transferPool(r.unit,nextBank(r.unit).form))).slice(0,6)));
      learning=Learning.startSession(learning,'topics',items,Date.now()+'-topics',todayKey());saveLearning();draft=learning.sessions.topics;
      due.forEach(r=>{const it=draft.items.find(it=>it.ref.u===r.unit);learning=Learning.useForm(learning,r.unit,it.ref.v,draft.id);});saveLearning();
    }
    const sessionId=draft.id;
    session({title:'Topic review · no hints',back:'#/retention',items:draft.items.map(restoreExamItem),context:{kind:'practice',learningSession:'topics'},onDone:(pct,results)=>{
      for(const n of [...new Set(results.map(r=>r.item.ref.u))]){
        const rows=results.filter(r=>r.item.ref.u===n);learning=Learning.reviewTopic(learning,n,rows.filter(r=>r.ok).length>=5,todayKey(),sessionId);
        learning=Learning.recordApplication(learning,n,rows.map(r=>({key:Learning.key(r.item.ref),ok:r.ok})));
      }
      learning=Learning.finishSession(learning,'topics');saveLearning();
    }});
  }
  // Russian meaning of an item, known before answering: word order needs it to know what to build.
  function ruOf(it) { const n=answerNote(it,{})||{};return it.data.meaning||n.translation||''; }
  function answerNote(it,r) {
    if(!r)return null;
    if(it.ref && it.ref.b) { const q=Learning.question(it.ref);return q?{translation:q.note.translation,explanation:q.note.why}:null; }
    return Notes.forResult(it,r);
  }
  function correctText(it) { return it.ref.k === 'gap' ? it.data.full : it.data.a[0]; }
  function examCard(u) {
    const ready = bookReady(u.n)&&unitCompletion(u).complete, status = Exam.status(exams,u.n);
    return `<section class="exam-card ${ready ? 'is-ready' : ''}" aria-label="Final exam">
      <div class="exam-seal" aria-hidden="true" lang="en">Study<br>Club<span>${status.passed ? '✓' : 'E'}</span></div>
      <div><span class="eyebrow" lang="en">Unit ${u.n} / Final examination</span><h3>${status.last?.manualPass ? 'Exam passed manually' : status.passed ? 'Exam passed' : 'Final exam'}</h3>
        <p>${ready ? '13 different examples · mixed formats · 80% to pass. Review after the last answer.' : bookReady(u.n)?'Opens after all the unit’s exercises. Passing the exam closes the current course unit and the weekday.':'Confirm the book first, then do the exercises. After that the final check opens.'}</p>
        ${status.best !== null ? `<p class="exam-best">Best result: ${status.best}% · attempts: ${status.attempts}</p>` : ''}
        ${ready ? `<a class="btn primary small" href="#/u/${u.n}/exam">${status.draft ? `Continue · ${status.answered}/13` : status.last ? 'Result and retake' : 'Open the exam'} ${icon('arrow')}</a>` : `<span class="muted small">Exercises: ${unitCompletion(u).done} / ${unitCompletion(u).total}</span>`}
      </div></section>`;
  }
  function finalizeExam(u) {
    const draft = Exam.status(exams,u.n).draft;
    if (draft && Object.keys(draft.answers).length === 13) {
      exams = Exam.finish(exams,u.n,todayKey(),ExamSchedule.resolve(examScheduleState(),u.n,todayKey(),draft)); saveExams();
    }
    const attempt = Exam.status(exams,u.n).last;
    if (!attempt) return;
    // Recover a manual credit saved before its course closure, including an older attempt.
    if(attempt.manualPass?.day===todayKey()){ensureGoal();closeGoal(u.n);}
    if (attempt.day !== todayKey()) return;
    learning=Learning.recordApplication(learning,u.n,attempt.items.filter(it=>it.ref.b).map(it=>({key:Learning.key(it.ref),ok:attempt.answers[Exam.key(it)].ok}))); saveLearning();
    if (activity.some(e => e.session === attempt.id && e.kind === 'exam')) {
      if (Exam.passed(attempt)) closeGoal(u.n);
      return;
    }
    const results = attempt.items.map(d => ({...attempt.answers[Exam.key(d)],item:restoreExamItem(d)}));
    // Recover an interrupted final save, using stable IDs for the attempt and errors.
    results.forEach(r => trackMistake(r.item,r,attempt.id + ':' + Exam.key(r.item),attempt.day));
    recordActivity({kind:'exam',unit:u.n,passed:Exam.passed(attempt),session:attempt.id,title:`Unit ${u.n} · Exam`},results);
    updateNav();
  }
  function examPage(u) {
    if(!requireLesson(u))return;
    prep(u);
    if (!unitCompletion(u).complete) {
      app.innerHTML = `<div class="page-narrow"><div class="crumbs"><a href="#/u/${u.n}">Unit ${u.n}</a> / Exam</div><h1>Exercises first</h1>${examCard(u)}<a class="btn" href="#/u/${u.n}">Continue the unit →</a></div>`;
      return;
    }
    finalizeExam(u);
    const status = Exam.status(exams,u.n);
    app.innerHTML = `<div class="page-narrow exam-page"><div class="crumbs"><a href="#/u/${u.n}">Unit ${u.n}</a> / Exam</div>
      <span class="eyebrow" lang="en">The Study Club / Examination room</span><h1>Exam for Unit ${u.n}</h1><p class="page-intro" lang="en">${esc(u.title)}</p>
      ${!status.draft?`<p class="exam-bank-note">Next attempt: form ${nextBank(u.n).form} · ${nextBank(u.n).fresh?'separate examples not yet checked here':'a familiar set again; both forms have been used'}.</p>`:''}
      ${status.draft ? `<div class="card exam-intro"><h2>Let’s continue where you left off</h2><p>Saved ${status.answered} of 13 answers. The order and answers of this attempt are kept.</p><button class="btn primary start-exam" type="button">Continue the exam</button></div>` : status.last ? examResult(u,status.last) : `<div class="card exam-intro"><h2>Test yourself without hints</h2><p>13 different examples: choice, form, word order, correction, rephrasing and listening. You need at least 11 correct answers to pass.</p><p>Answers are saved one by one. The full review and score appear at the end; you can’t change an answer in this attempt. In listening tasks you can replay the audio.</p><button class="btn primary start-exam" type="button">Start the exam</button></div>`}
    </div>`;
    if(status.last&&!status.draft)$$('[data-exam-appeal]').forEach(el=>{
      const descriptor=status.last.items[+el.dataset.examAppeal],item=restoreExamItem(descriptor),answer=status.last.answers[Exam.key(descriptor)];
      attachAnswerDispute(el,item,answer.user,()=>{
        const next=Exam.accept(exams,u.n,status.last.id,Exam.key(descriptor),answer.user);if(next===exams)return false;
        exams=next;saveExams();undoMistake(item,status.last.id+':'+Exam.key(descriptor));
        const attempt=exams.units[u.n].history.find(a=>a.id===status.last.id),count=Object.values(attempt.answers).filter(a=>a.ok).length;
        activity.forEach(e=>{if(e.kind==='exam'&&e.session===attempt.id)e.correct=count;});Store.set('activity',activity);
        examPage(u);wireClaim();updateNav();toast('Answer accepted. This attempt’s result was recalculated.');
      });
    });
    const credit=$('.credit-exam');
    if(credit)credit.onclick=()=>{
      if(!requireLesson(u)||!unitCompletion(u).complete)return;
      const next=Exam.credit(exams,u.n,status.last.id,todayKey());if(next===exams)return;
      exams=next;saveExams();examPage(u);wireClaim();updateNav();
      toast(course.closed[todayKey()]===u.n?'Exam passed manually · day closed':Course.closedUnits(course,todayKey()).has(u.n)?'Exam credited to the unit’s study day':'Manual exam pass saved');
    };
    const start = $('.start-exam');
    if(start)start.onclick=()=>{if(!requireLesson(u))return;if(!Exam.status(exams,u.n).draft){exams=Exam.start(exams,u.n,examItems(u),'exam-'+Date.now()+'-'+Math.random().toString(36).slice(2),todayKey(),ExamSchedule.resolve(examScheduleState(),u.n,todayKey()));saveExams();const a=Exam.status(exams,u.n).draft;if(a&&a.items[0].ref.b){learning=Learning.useForm(learning,u.n,a.items[0].ref.v,a.id);saveLearning();}}examRun(u);};
  }
  function examResult(u,attempt) {
    const results=attempt.items.map(d=>({...attempt.answers[Exam.key(d)],item:restoreExamItem(d)}));
    const correct=results.filter(r=>r.ok).length, passed=Exam.passed(attempt),manual=!!attempt.manualPass;
    const breakdown={};results.forEach(r=>{const b=breakdown[r.item.t]||(breakdown[r.item.t]={correct:0,total:0});b.total++;if(r.ok)b.correct++;});
    const goal=ensureGoal(), claimed=Course.closedUnits(course,todayKey()).has(u.n);
    const creditDay=ExamSchedule.resolve(examScheduleState(),u.n,todayKey(),attempt),delayed=creditDay&&creditDay<todayKey(),nextUnit=Course.next(course,todayKey());
    const claimable=goal&&goal.unit===u.n&&!dayState(todayKey()).done&&!claimed&&Exam.canClose(exams,u.n,true);
    return `${course.closed[todayKey()]===u.n?dayCelebration():''}<section class="card exam-result"><span class="eyebrow" lang="en">${manual?'Manual credit':passed?'Pass':'Try again'}</span><div class="exam-score"><b>${Math.round(correct/13*100)}%</b><span>${correct} / 13 correct</span></div>
      <h2>${manual?'Exam passed manually':passed?'Exam passed':'Not passed yet'}</h2><p>${passed ? claimed ? 'Unit closed. You can keep reinforcing and come back to the hard parts.' : 'Check passed. Units are closed in course order, one per weekday.' : 'You need at least 11 correct answers. Go through the hard parts, practise and try again.'}</p>
      ${delayed?`<p class="exam-manual-note">The unit’s study day — <b>${dateLabel(creditDay)}</b>. Exam finished ${dateLabel(attempt.day)}. ${claimed?'This pass doesn’t use up today.':'If you pass, it counts for that study day.'}</p>`:''}
      ${claimed&&delayed&&nextUnit&&!course.closed[todayKey()]?`<p><a class="btn primary" href="#/u/${nextUnit}">Today’s unit · Unit ${nextUnit} →</a></p>`:''}
      ${manual?`<p class="exam-manual-note">Manual pass · ${dateLabel(attempt.manualPass.day)}. The percentage reflects the original answers; mistakes stay for reinforcement.</p>`:''}
      <div class="exam-breakdown">${Object.entries(breakdown).map(([t,b])=>`<div><span>${TYPES[t].name}</span><b>${b.correct}/${b.total}</b></div>`).join('')}</div>
      ${!passed?'<p class="muted small">You can pass a finished exam manually. The score and answers are kept; the unit and day close by the course rules.</p>':''}
      <div class="actions">${claimable?`<button class="btn primary claim-unit" type="button">${delayed?'Credit to '+dateLabel(creditDay):'Close the unit today'}</button>`:''}${!passed?'<button class="btn primary credit-exam" type="button">Pass the exam manually</button>':''}<button class="btn start-exam" type="button">${passed?'Retake for yourself':'New attempt'}</button><a class="btn ghost" href="#/mistakes">Reinforce mistakes</a></div>
      ${course.closed[todayKey()]===u.n?`<p class="exam-day-complete">${icon('check')} Day closed · rank <span lang="en">${Course.rank(course,todayKey()).current.en}</span><a href="#/calendar">Journal →</a></p>`:''}
    </section><h2>Review of all answers</h2><p class="muted small">Mistakes are saved in the log. First review in a day, then after 3 and 7 days.</p>
      <div class="exam-analysis">${results.map((r,i)=>`<details class="exam-answer ${r.ok?'is-correct':'is-wrong'}"${!r.ok?' open':''}><summary><span>${i+1}. ${TYPES[r.item.t].name}</span><b>${r.correction==='spelling'?'Spelling variant accepted':r.accepted?'Accepted after review':r.ok?'Correct':'Review'}</b></summary><p class="exam-user">Your answer: <span lang="en">${esc(r.user || '∅')}</span></p><p class="answer" lang="en">${esc(correctText(r.item))}</p>${Notes.render(answerNote(r.item,r))}${!r.ok?`<div data-exam-appeal="${i}"></div>`:''}</details>`).join('')}</div>`;
  }
  function examRun(u) {
    if(!requireLesson(u))return;
    const draft=Exam.status(exams,u.n).draft;
    if(!draft)return examPage(u);
    const pending=draft.items.filter(it=>!draft.answers[Exam.key(it)]);
    let pos=0,answered=false,ctl={};
    app.innerHTML=`<div class="session exam-session"><div class="sess-top"><button class="btn ghost quit" aria-label="Leave the exam" type="button">${icon('close')}</button><div class="bar" role="progressbar" aria-label="Exam progress" aria-valuemin="0" aria-valuemax="13"><i></i></div><span class="count" aria-live="polite"></span></div>
      <h1 class="sess-title">Unit ${u.n} · Exam</h1><p class="session-note">${draft.items[0].ref.b?'Form '+draft.items[0].ref.v+' · a separate example bank.':'Saved attempt from the old bank.'} Answers are saved. Score and review at the end.</p><div class="card ex"><div class="area"></div><div class="fb" role="status" aria-live="polite"></div><div class="actions"><button class="btn primary main" type="button"></button></div></div></div>`;
    const area=$('.area'),fb=$('.fb'),btn=$('.main');
    $('.quit').onclick=()=>go('#/u/'+u.n+'/exam');
    const initial=Object.keys(draft.answers).length;
    function draw(done){$('.count').textContent=`${done} / 13 · ${Math.round(done/13*100)}%` ;$('.bar i').style.width=done/13*100+'%';$('.bar').setAttribute('aria-valuenow',done);}
    function show(){
      if(!pending[pos])return examPage(u);
      answered=false;fb.innerHTML='';fb.className='fb';draw(initial+pos);
      const item=restoreExamItem(pending[pos]);ctl=R[item.t](area,{...item.data,exam:true,...(item.t==='order'?{ru:ruOf(item)}:{})},finish)||{};
      if(item.ref.b&&['mc','fill','err'].includes(item.t))area.insertAdjacentHTML('afterbegin',`<p class="muted small">Keep the meaning and the given words: ${esc(item.data.meaning)}</p>`);
      btn.style.display=ctl.check?'':'none';btn.textContent='Save answer';btn.onclick=()=>ctl.check&&ctl.check();
      const input=$('input,textarea',area);if(input&&!matchMedia('(pointer: coarse)').matches)input.focus();
    }
    function finish(result){
      if(answered)return;answered=true;
      exams=Exam.answer(exams,u.n,Exam.key(pending[pos]),result);saveExams();draw(initial+pos+1);
      if(pos+1===pending.length)finalizeExam(u);
      fb.className='fb exam-saved';fb.innerHTML='<p>Answer saved. We’ll check it at the end of the exam.</p>';
      btn.style.display='';btn.textContent=pos+1<pending.length?'Next →':'Exam result';btn.onclick=()=>{pos++;if(pos<pending.length)show();else{keyHandler=null;examPage(u);wireClaim();}};btn.focus();
    }
    keyHandler=e=>{const tag=e.target.tagName;if(e.key==='Enter'&&!e.shiftKey&&tag!=='BUTTON'&&tag!=='A'&&btn.style.display!=='none'){e.preventDefault();btn.click();}else if(!answered&&ctl.keys&&/^[1-9]$/.test(e.key)&&tag!=='INPUT'&&tag!=='TEXTAREA')ctl.keys(+e.key);};
    show();
  }
  function wireClaim() {
    const claim=$('.claim-unit');
    if(claim)claim.onclick=()=>{const goal=ensureGoal();if(!goal || !Exam.canClose(exams,goal.unit,unitCompletion(D.units[goal.unit]).complete))return;
      if(!requireBook([goal.unit],location.hash,()=>{route();}))return;
      const reward=recordActivity({kind:'claim',unit:goal.unit,title:`Unit ${goal.unit} · Closing the unit`});
      toast(reward.rank?`Unit closed · new rank ${reward.rank.en}`:`Unit closed · +${reward.xp} XP`);route();};
  }

  function startUnit(u, t) {
    if(!requireLesson(u))return;
    if(!bookReady(u.n))return unitPage(u);
    if (!TYPES[t] || !available(u, t)) return go('#/u/' + u.n);
    ensureGoal();
    Store.set('last', u.n);
    if (t === 'write') return writePage(u);
    session({
      title: `Unit ${u.n} · ${TYPES[t].name}`,
      back: '#/u/' + u.n,
      items: unitItems(u, t),
      onDone: (pct) => saveProg(u.n, t, pct),
      context: { kind: 'unit', unit: u.n, mode: t },
    });
  }

  function writePage(u) {
    const [task, model] = u.w;
    const key = 'write:' + u.n;
    app.innerHTML = `<div class="page-narrow">
      <div class="crumbs"><a href="#/">Topics</a> › <a href="#/u/${u.n}">Unit ${u.n}</a></div>
      <span class="eyebrow">Unit ${u.n} / writing</span><h1>Free writing</h1>
      <div class="card">
        <p class="task">${esc(task)}</p>
        ${u.tip ? `<p class="muted small">Rule: ${esc(u.tip)}</p>` : ''}
        <textarea class="essay" aria-label="Text in English" rows="9" spellcheck="true" lang="en" placeholder="Write here…"></textarea>
        <div class="wbar"><span class="wc"></span>
          <button class="btn small listen-me" type="button">${icon('volume')} Read my text aloud</button>
          <button class="btn small show-model" type="button">Show an example</button>
        </div>
        <div class="model" hidden><b>Example:</b> <span lang="en">${esc(model || '')}</span>
          ${Notes.render(Notes.forResult({ref:{u:u.n,k:'write',i:0},data:{full:model}}, {ok:true}))}
          <div><button class="btn small say-model" type="button">${icon('volume')} Listen to the example</button></div></div>
        <details class="check"><summary>Check yourself</summary><ul>
          <li>Does every sentence have a subject and a verb?</li>
          <li>Did you use this unit’s grammar at least 3–4 times?</li>
          <li>Do the verb forms match the time (yesterday → past, now → present…)?</li>
          <li>Listen to your text — where it sounds odd, there’s often a mistake.</li>
        </ul></details>
        <div class="actions"><button class="btn primary done" type="button">Done</button>
          <a class="btn ghost" href="#/u/${u.n}">Back</a></div>
      </div></div>`;
    const ta = $('.essay');
    ta.value = Store.get(key, '');
    learnUI.writingTools(u.n,$('.card'),ta);
    const wc = () => ($('.wc').textContent = `words: ${(ta.value.match(/[A-Za-z']+/g) || []).length}`);
    wc();
    ta.oninput = () => { Store.set(key, ta.value); wc(); };
    $('.listen-me').onclick = () => ta.value.trim() ? speak(ta.value) : toast('Write a text first');
    $('.show-model').onclick = () => { $('.model').hidden = false; };
    $('.say-model').onclick = () => speak(model);
    $('.done').onclick = () => {
      if ((ta.value.match(/[A-Za-z']+/g) || []).length < 15) { toast('Write at least 15 words'); return; }
      saveProg(u.n, 'write', 100);
      const reward = recordActivity({ kind: 'writing', unit: u.n, mode: 'write', title: `Unit ${u.n} · Free writing` });
      toast(reward.rank ? `Unit ${u.n} closed · ${reward.rank.en} · +${reward.xp} XP` : reward.closed ? `Day closed · +${reward.xp} XP` : reward.xp ? `Text saved · +${reward.xp} XP` : 'Text saved');
      go('#/u/' + u.n);
    };
  }

  function mixPage() {
    const eligible=u=>bookReady(u.n)&&Course.access(course,todayKey(),u.n).allowed&&Weekly.canStart(weekly,course,todayKey(),u.n);
    const bookUnits = D.list.filter(eligible);
    const mixTypes = ['mc', 'fill', 'order', 'err', 'tr', 'lgap', 'dict', 'speak'];
    const sel = Store.get('mixTypes', ['mc', 'fill']);
    app.innerHTML = `<div class="page-narrow">
      <span class="eyebrow">Review / practice</span><h1>Mixed practice</h1>
      <p class="page-intro">Random tasks from the topics you choose — a good way to review.</p>
      ${weeklyUI.banner()}
      ${Weekly.status(weekly,todayKey()).blocked?'<p class="muted small">Only closed units are in the mix until the mistake review is finished.</p>':''}
      <div class="mix-grid"><div class="card form mix-secs">
        <p class="mix-book-note">${icon('book')} Available: <b>${bookUnits.length} ${plural(bookUnits.length,'unit','units','units')}</b>. The mix has closed and earlier units, plus the current lesson once the book is marked. <a href="#/">Contents →</a></p>
        <h2>Sections <button class="btn link small all" type="button">all</button> <button class="btn link small none" type="button">none</button></h2>
        <div class="checks secs">${D.sections.map((s, i) => `<label><input type="checkbox" value="${i}" checked> ${esc(s.en)}</label>`).join('')}</div>
      </div><div class="card form mix-types">
        <h2>Task types</h2>
        <div class="checks types">${mixTypes.map((t) => `<label><input type="checkbox" value="${t}"${sel.includes(t) ? ' checked' : ''}> ${icon(TYPES[t].icon)} ${TYPES[t].name}</label>`).join('')}</div>
        <label class="row">Number of tasks: <input type="number" class="cnt" min="5" max="60" value="${settings.mixCount}"></label>
        <div class="actions"><button class="btn primary start" type="button">Start</button></div>
      </div></div></div>`;
    $('.all').onclick = () => $$('.secs input').forEach((c) => (c.checked = true));
    $('.none').onclick = () => $$('.secs input').forEach((c) => (c.checked = false));
    $('.start').onclick = () => {
      const secs = $$('.secs input:checked').map((c) => D.sections[+c.value]);
      const types = $$('.types input:checked').map((c) => c.value);
      const cnt = Math.min(60, Math.max(5, +$('.cnt').value || 15));
      settings.mixCount = cnt;
      saveSettings();
      Store.set('mixTypes', types);
      let units = [].concat(...secs.map((s) => s.units));
      units = units.filter(eligible);
      if(!units.length&&secs.length&&Weekly.status(weekly,todayKey()).blocked){toast('There are no closed units in the chosen topics. Finish the week’s mistakes first.');return;}
      if(!secs.length||!types.length){toast('Choose at least one section and task type.');return;}
      if(!units.length){toast('No units available here yet. Choose closed topics or the current lesson after the book.');return;}
      const pool = [];
      units.forEach((u) => types.forEach((t) => { if (available(u, t)) pool.push([u, t]); }));
      if (!pool.length) { toast('No matching tasks'); return; }
      const items = [];
      for (let k = 0; k < cnt; k++) {
        const [u, t] = pool[Math.floor(Math.random() * pool.length)];
        const list = unitItems(u, t);
        if (list.length) items.push(list[0]);
      }
      session({ title: 'Mixed practice', back: '#/mix', items });
    };
  }

  function reviewItem(r) {
    const u = D.units[r.u];
    if (!u) return null;
    const stage=Review.state(r).stage,listening=Review.topic(r).endsWith(':listening'),modes=listening?['dict','lgap']:['fill','order'];
    if(r.b){let t=r.k==='gap'?modes[stage%modes.length]:r.k;let it=transferItem({t,ref:r});if(t==='order'&&it.data.full.split(' ').length>14)it.t='fill';it.data.review=true;return it;}
    prep(u);
    let t = r.k === 'gap' ? modes[stage % modes.length] : r.k;
    if (t === 'order' && !u.orderIdx.includes(r.i)) t = 'fill';
    const it = makeItem(t, u, r.k, r.i);
    if (it.data) it.data = { ...it.data, review: true };
    return it.data ? it : null;
  }
  const errorCategories={review:'Needs review',grammar:'Grammar form',meaning:'Meaning and choice of structure',spelling:'Spelling',order:'Word order',listening:'Listening comprehension'};
  function mistakesPage() {
    const stats = Review.summary(mistakes, todayKey());
    const due = Review.due(mistakes, todayKey());
    const active = activeMistakes().sort((a,b) => Review.state(a).due.localeCompare(Review.state(b).due) || b.lapses - a.lapses);
    const dueGroups=Review.groups(due);
    const scheduled = Review.groups(active.filter(r=>Review.state(r).due>todayKey()));
    const rows = (list) => list.map((r) => {
      const state=Review.state(r),item = reviewItem(r), note = item && answerNote(item, { ok: false });
      const full = item && (item.data.full || item.data.q);
      return `<article class="error-entry"><div class="error-entry-top"><a href="#/u/${r.u}">Unit ${r.u} · ${esc(D.units[r.u].title)}</a><span>${state.stage === 3 ? 'Reinforced' : state.due <= todayKey() ? 'Time to review' : dateLabel(state.due)}</span></div>
        <p lang="en">${esc(full || '')}</p>${r.lastAnswer||TYPES[r.lastMode] ? `<p class="muted small">Last mistake: <span lang="en">${esc(r.lastAnswer||'∅')}</span> · ${esc(TYPES[r.lastMode] ? TYPES[r.lastMode].name : 'practice')}</p>` : ''}
        <div class="error-entry-bottom"><span>Reinforcement ${state.stage} / 3</span><span>Mistakes: ${r.lapses}</span></div><label class="error-category">Cause (your call) <select data-error-key="${esc(mkey(r))}" aria-label="Cause of the mistake in Unit ${r.u}">${Object.entries(errorCategories).map(([k,label])=>`<option value="${k}"${r.category===k?' selected':''}>${esc(label)}</option>`).join('')}</select></label>
        ${note ? `<details class="error-rule"><summary>Recall the translation and rule</summary>${Notes.render(note)}</details>` : ''}${state.stage<3&&TYPES[r.lastMode]?`<div data-journal-appeal="${esc(mkey(r))}"></div>`:''}</article>`;
    }).join('');
    const groupCards=list=>list.map(g=>`<article class="card revision-group"><div class="weekly-error-heading"><b>Unit ${g.unit} · ${esc(D.units[g.unit].title)}</b><span>${g.kind==='listening'?'Listening':'Grammar'}</span></div><p class="revision-topic-meta">Original mistakes: ${g.rows.length} · one topic check</p><details class="revision-examples"><summary>See your examples and notes</summary>${rows(g.rows)}</details></article>`).join('');
    app.innerHTML = `<div class="page-narrow review-page">
      <span class="eyebrow" lang="en">The Study Club / Revision desk</span><h1>Mistake review</h1>
      <p class="page-intro">Go back to the rule, recall without a hint, check again after a while.</p>
      ${weeklyUI.banner()}
      <a class="btn small" href="#/weekly">Weekly mistake review →</a>
      <h2 class="review-schedule-title">Spaced reviews</h2>
      <div class="review-stats"><div><b>${dueGroups.length}</b><span>topics today</span></div><div><b>${scheduled.length}</b><span>topics later</span></div><div><b>${stats.mastered}</b><span>examples reinforced</span></div></div>
      <div class="card review-plan"><h2>${stats.due ? 'Time to recall' : stats.active ? 'Reviews scheduled' : stats.mastered ? 'Hard parts reinforced' : 'No mistakes yet'}</h2>
        <p>Similar mistakes in one unit are reviewed with one topic check. Listening separately. After a mistake: in a day, then after 3 and 7 days. Three spaced checks reinforce the examples. A new mistake reopens the topic.</p>
        ${due.length ? `<button class="btn primary start-due" type="button">Review for today · ${Math.min(20,dueGroups.length)}</button>` : active.length ? `<p class="muted">Next review — ${dateLabel(Review.state(active[0]).due)}. You can practise earlier; the interval stays.</p>` : '<a class="btn" href="#/">Choose a unit →</a>'}
        ${active.length ? '<button class="btn ghost start-early" type="button">Free mistake practice</button>' : ''}
      </div>
      ${due.length ? `<h2>Review today · ${dueGroups.length}</h2><div class="error-list">${groupCards(dueGroups)}</div>` : ''}
      ${scheduled.length ? `<details class="scheduled-errors"><summary>Scheduled later · ${scheduled.length}</summary><p class="muted small">These reviews aren’t due yet. They’ll appear in today’s list on the given date. Early practice doesn’t speed up the interval.</p>${groupCards(scheduled)}</details>` : ''}
      ${stats.mastered ? `<details class="mastered-errors"><summary>Reinforced examples · ${stats.mastered}</summary>${rows(mistakes.filter(r=>Review.state(r).stage===3))}</details>` : ''}
    </div>`;
    $$('[data-error-key]').forEach(el=>el.onchange=()=>{mistakes=mistakes.map(r=>mkey(r)===el.dataset.errorKey?{...r,category:el.value}:r);Store.set('mistakes',mistakes);});
    $$('[data-journal-appeal]').forEach(el=>{
      const row=mistakes.find(r=>mkey(r)===el.dataset.journalAppeal);let item=null;
      if(row&&TYPES[row.lastMode]){const u=D.units[row.u];prep(u);item=row.b?transferItem({t:row.lastMode,ref:row}):makeItem(row.lastMode,u,row.k,row.i);}
      if(!item)return;
      attachAnswerDispute(el,item,row.lastAnswer,()=>{
        const state={mistakes,steps,exams,activity},next=Disputes.resolve(state,row);if(next===state)return false;
        mistakes=next.mistakes;steps=next.steps;exams=next.exams;activity.splice(0,activity.length,...next.activity);
        weekly=Weekly.cancel(weekly,row,row.lapses===1&&row.createdEvent?row.createdEvent:row.lastEvent);saveWeekly();
        Store.set('mistakes',mistakes);Store.set('steps',steps);saveExams();Store.set('activity',activity);
        if(!row.b&&getProg(row.u,row.lastMode)&&modeStatus(D.units[row.u],row.lastMode).complete){const answers=Object.values(steps[row.u+':'+row.lastMode]?.answers||{});if(answers.length)saveProg(row.u,row.lastMode,Math.round(answers.reduce((s,a)=>s+a.score,0)/answers.length*100));}
        mistakesPage();updateNav();toast('False mistake removed. Previous reviews are kept.');
      });
    });
    function run(list) {
      const groups=Review.groups(list).slice(0,20),items=[],errorGroups={};
      for(const g of groups){const item=reviewItem(g.rows[0]);if(item){items.push(item);errorGroups[mkey(item.ref)]=g.rows;}}
      session({title:'Topic reinforcement',back:'#/mistakes',items,context:{errorGroups}});
    }
    const start = $('.start-due'); if(start)start.onclick = () => run(due);
    const early = $('.start-early'); if(early)early.onclick = () => run(active);
  }

  function labPage() {
    const L = D.lab;
    app.innerHTML = `
      <span class="eyebrow">Listening / pronunciation</span><h1>Sounds and pronunciation</h1>
      <p class="page-intro">Pronunciation topics most often tied to grammar: endings, contractions, weak forms.</p>
      <div class="grid">${Object.keys(L).map((k) => {
        const p = getProg('lab', k);
        return `<a class="excard" href="#/pron/${k}"><span class="ico">${icon(k === 'grammar' ? 'speak' : 'dict')}</span><span class="nm">${esc(L[k].title)}</span><span class="ds">${esc(L[k].short)}</span>${p ? `<span class="sc ${p.best >= 80 ? 'hi' : ''}">${p.best}%</span>` : ''}</a>`;
      }).join('')}</div>
      ${Object.keys(L).map((k) => `<div class="tip card"><b>${esc(L[k].title)}.</b> ${esc(L[k].tip)}</div>`).join('')}
      ${SR ? '' : '<p class="card muted">Your browser doesn’t support speech recognition — “Say it” tasks will record your voice for self-checking. For automatic checking, open the site in Chrome.</p>'}`;
  }

  function labRun(k) {
    const L = D.lab[k];
    if (!L) return go('#/pron');
    let items;
    if (L.kind === 'snd') items = shuffle(L.items).slice(0, 15).map(([word, cat]) => ({ t: 'snd', data: { word, cat, cats: L.cats, task: L.task }, noteRef:{lab:k} }));
    else if (L.kind === 'pair') items = shuffle(L.items).slice(0, 12).map(([a, b]) => ({ t: 'pair', data: { a, b }, noteRef:{lab:k} }));
    else items = shuffle(L.items).slice(0, 10).map((w) => ({ t: 'speak', data: { full: w }, noteRef:{lab:k} }));
    session({ title: L.title, back: '#/pron', items, onDone: (pct) => saveProg('lab', k, pct) });
  }

  function ranksPage() {
    const rank = Course.rank(course, todayKey());
    app.innerHTML = `<div class="page-narrow ranks-page"><span class="eyebrow" lang="en">The Study Club</span><h1>Rank ladder</h1>
      <p class="page-intro">${rank.done} of 145 units closed. ${rank.next ? `Next rank — ${rank.next.en}, remaining: ${rank.remaining} ${plural(rank.remaining, 'unit', 'units', 'units')}.` : 'You’ve finished the whole course.'}</p>
      <p class="rank-rules">All the unit’s exercises and the exam, in parts. One unit in course order per weekday. Book progress and XP are counted separately.</p>
      <ol class="rank-ladder">${Course.RANKS.map((r, i) => `<li class="${r.en === rank.current.en ? 'is-current' : r.at <= rank.done ? 'is-earned' : ''}"><span class="rank-index">${String(i + 1).padStart(2, '0')}</span><div><b lang="en">${r.en}</b><span>${r.ru}</span></div><span class="rank-threshold">${r.at} ${plural(r.at, 'unit', 'units', 'units')}<small>${r.en === rank.current.en ? 'Your rank' : r.at <= rank.done ? 'Unlocked' : 'Ahead'}</small></span></li>`).join('')}</ol>
      <p class="muted small">A game ladder inspired by English ranks and titles.</p><a class="btn ghost" href="#/calendar">Back to the journal →</a></div>`;
  }

  function settingsPage() {
    loadVoices();
    app.innerHTML = `<div class="page-narrow settings-page">
      <span class="eyebrow">Your workspace</span><h1>Settings</h1>
      <div class="card form"><h2>Appearance</h2>
        <label class="row">Theme:
          <select class="theme"><option value="light">Light paper</option><option value="dark">Dark</option><option value="system">System</option></select></label>
      </div>
      <div class="card form"><h2>Daily plan</h2>
        <p>All the unit’s exercises → exam at 80%+ → closed day. Units and sections open in order, at most one unit per Murphy day (Mon, Wed, Fri); Tue and Thu — the speaking plan; weekends — weekly review.</p>
        <p class="muted small">Next course unit: ${Course.next(course, todayKey()) || 'all done'}. Closed topics are available for review. Your rank grows with each new closed unit.</p>
        <p class="muted small">10 XP for a new completed exercise of the day · 20 XP for a closed weekday unit · 25 XP for a weekend review · 50 XP for a full week.</p>
        <a href="#/ranks">Rank ladder →</a>
      </div>
      <div class="card form"><h2>Voice</h2>
        <label class="row">Accent:
          <select class="accent"><option value="en-GB">British (as in the book)</option><option value="en-US">American</option></select></label>
        <label class="row">Voice:
          <select class="voice"><option value="">automatic</option>${voices.map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select></label>
        <label class="row">Speech rate: <input type="range" class="rate" min="0.5" max="1.3" step="0.05"> <span class="ratev"></span></label>
        <div><button class="btn small test" type="button">${icon('volume')} Test the voice</button></div>
        <label class="row"><input type="checkbox" class="autoplay"> Read the correct answer aloud after checking</label>
        <p class="muted small">Text-to-speech: ${synth ? 'available' : 'unavailable'} · Speech recognition: ${SR ? 'available' : 'unavailable (use Chrome)'}</p>
      </div>
      <div class="card form">
        <h2>Progress</h2>
        <p class="muted small">Progress is stored only in this browser. To move it to another device, save a file and load it there.</p>
        <p class="small"><b>Last saved:</b> ${Store.get('lastBackup', '') ? dateLabel(Store.get('lastBackup', ''), { day: 'numeric', month: 'long', year: 'numeric' }) : 'never'}. The Today page reminds you once a week.</p>
        <div class="actions">
          <button class="btn export" type="button">${icon('save')} Save to file</button>
          <button class="btn import-trigger" type="button">${icon('upload')} Load from file</button>
          <input type="file" class="import" accept=".json,application/json" aria-label="Progress file" hidden>
          <button class="btn ghost danger reset" type="button">Reset everything</button>
        </div>
      </div></div>`;
    $('.theme').value = ['light', 'dark', 'system'].includes(settings.theme) ? settings.theme : 'light';
    $('.theme').onchange = (e) => { settings.theme = e.target.value; saveSettings(); applyTheme(); };
    aiUI.settings($('.page-narrow'));
    $('.import-trigger').onclick = () => $('.import').click();
    $('.accent').value = settings.accent;
    $('.voice').value = settings.voice;
    $('.rate').value = settings.rate;
    $('.ratev').textContent = settings.rate;
    $('.autoplay').checked = settings.autoplay;
    $('.accent').onchange = (e) => { settings.accent = e.target.value; settings.voice = ''; saveSettings(); settingsPage(); };
    $('.voice').onchange = (e) => { settings.voice = e.target.value; saveSettings(); };
    $('.rate').oninput = (e) => { settings.rate = +e.target.value; $('.ratev').textContent = settings.rate; saveSettings(); };
    $('.autoplay').onchange = (e) => { settings.autoplay = e.target.checked; saveSettings(); };
    $('.test').onclick = () => speak('I have been learning English for two years, and I am getting better every day.');
    $('.export').onclick = () => { exportProgress(); settingsPage(); };
    $('.import').onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      f.text().then((txt) => {
        const data = JSON.parse(txt);
        Object.keys(data).forEach((k) => k.startsWith('egiu:') && localStorage.setItem(k, data[k]));
        location.reload();
      }).catch(() => toast('Couldn’t read the file'));
    };
    $('.reset').onclick = () => {
      if (!confirm('Delete all progress, mistakes and texts?')) return;
      aiUI.forget();
      Object.keys(localStorage).filter((k) => k.startsWith('egiu:')).forEach((k) => localStorage.removeItem(k));
      location.reload();
    };
  }

  // Progress file: everything under the egiu: prefix (the API key lives elsewhere and never goes in).
  function exportProgress() {
    Store.set('lastBackup', todayKey());
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith('egiu:')) data[k] = localStorage.getItem(k);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = 'grammar-in-use-progress-' + todayKey() + '.json';
    a.click();
  }
  const backup = {
    last: () => Store.get('lastBackup', ''),
    // Due when never saved or saved 7+ days ago, unless snoozed for today.
    due: () => { const t = todayKey(), last = Store.get('lastBackup', ''); if (Store.get('backupSnooze', '') === t) return false; return !last || Study.shift(last, 7) <= t; },
    save: exportProgress,
    snooze: () => Store.set('backupSnooze', todayKey())
  };

  // ---------- routing ----------
  function updateAIMeter() {
    const el = $('#ai-meter');
    if (!el || typeof aiUI === 'undefined') return;
    let m; try { m = aiUI.meter(); } catch (e) { return; }
    el.innerHTML = m.html; el.title = m.title; el.hidden = false;
  }
  function updateNav() {
    updateAIMeter();
    const c = $('#mcount');
    const count=mistakeAttentionCount();
    c.textContent = count || '';
    c.hidden = !count;
    c.parentElement.title = 'Mistake topics that need the weekly review or a review now. Future reviews aren’t counted.';
  }

  function route() {
    keyHandler = null;
    if (speakUI) speakUI.cleanup();
    releaseRecorders();
    if (synth) synth.cancel();
    if (recog) { recog.abort(); recog = null; }
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!p.length && !location.hash) p.push('today');
    const nav = { today: 'today', plan: 'plan', do: 'plan', drill: 'today', u: 'home', calendar: 'calendar', review: 'calendar', weekly:'mistakes', mix: 'mix', retention:'retention', phrases:'phrases', mistakes: 'mistakes', pron: 'pron', settings: 'settings' }[p[0]] || 'home';
    $$('[data-nav]').forEach((a) => {
      const active = a.dataset.nav === nav;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (p[0] === 'u' && D.units[p[1]]) {
      const u = D.units[p[1]];
      if(requireLesson(u)){
        if(p[2]&&!bookReady(u.n))unitPage(u);
        else if (p[2] === 'exam') examPage(u);
        else if (p[2] === 'context') learnUI.contextPage(u.n);
        else if (p[2]) startUnit(u, p[2]);
        else unitPage(u);
      }
    } else if (p[0] === 'calendar') calendarPage(Study.date(p[1]) ? p[1] : todayKey());
    else if (p[0] === 'review') reviewPage(Study.date(p[1]) ? p[1] : todayKey());
    else if(p[0]==='weekly'){
      const week=Study.date(p[1])?Study.weekStart(p[1]):null;
      let source=null;try{source=p[2]?decodeURIComponent(p[2]):null;}catch(e){}
      if(week&&source)weeklyUI.run(week,source);else weeklyUI.page(week);
    }
    else if (p[0] === 'retention') learnUI.retentionPage();
    else if (p[0] === 'phrases') { learnUI.phrasesPage(); speakUI.bankPanel(); }
    else if (p[0] === 'today') speakUI.todayPage();
    else if (p[0] === 'plan') speakUI.planPage(p[1] || '', p[2] || '');
    else if (p[0] === 'do') speakUI.doPage(p[1]);
    else if (p[0] === 'drill') speakUI.drillPage(p[1]);
    else if (p[0] === 'mix') mixPage();
    else if (p[0] === 'mistakes') mistakesPage();
    else if (p[0] === 'pron') (p[1] ? labRun(p[1]) : labPage());
    else if (p[0] === 'ranks') ranksPage();
    else if (p[0] === 'settings') settingsPage();
    else home();
    wireClaim();
    updateNav();
    window.scrollTo(0, 0);
  }

  const Tutor=window.EGIUAITutor;
  const apiOptions=()=>{const o=Store.get('apiSettings',{});return {model:Tutor.models[o.model]?o.model:Tutor.DEFAULT_MODEL,limit:Number.isFinite(o.limit)&&o.limit>=.1&&o.limit<=200?o.limit:15};};
  const aiUI=window.EGIUAITutorUI({onUsage:()=>updateAIMeter(),A:Tutor,Disputes,esc,$,getOptions:apiOptions,setOptions:o=>Store.set('apiSettings',o),getRows:()=>Tutor.normalizeUsage(Store.get('aiUsage',[])),setRows:r=>Store.set('aiUsage',r),today:todayKey,getDisputes:()=>Disputes.normalize(Store.get('aiDisputes',[])),setDisputes:r=>Store.set('aiDisputes',r),getReview:(n,k)=>learning.reviews[n]&&learning.reviews[n][k],saveReview:(n,k,r)=>{learning=Learning.saveReview(learning,n,k,r,todayKey());saveLearning();}});
  aiUI.refreshBalance(false);
  const learnUI = window.EGIULearningUI({app,$,$$,esc,L:Learning,getState:()=>learning,setState:s=>{learning=s;saveLearning();},today:todayKey,dateLabel,units:D.units,speak,toast,go,runTopics,wireRecorder,aiUI});
  const weeklyUI=window.EGIUWeeklyUI({W:Weekly,P:window.EGIUWeeklyPractice,app,$,esc,getState:()=>weekly,setState:s=>{weekly=s;saveWeekly();updateNav();},today:todayKey,dateLabel,weekLabel,shift:Study.shift,units:D.units,R,Notes,go,speak,answerNote,
    nextReview:rows=>{const keys=new Set(rows.map(r=>mkey(r.ref)));return mistakes.filter(r=>keys.has(mkey(r))&&Review.state(r).stage<3).map(r=>Review.state(r).due).sort()[0]||null;},
    sourceItem:row=>{const ref=row.ref,u=D.units[ref.u],mode=TYPES[row.mode]?row.mode:ref.k==='gap'?'fill':ref.k;return ref.b?transferItem({t:mode,ref}):makeItem(mode,u,ref.k,ref.i);},
    record:(row,it,r,event)=>recordActivity({kind:'practice',session:'weekly:'+Study.weekStart(row.day)+':'+Weekly.key(row.ref),title:`Unit ${row.ref.u} · Week’s mistakes`},[{...r,item:{ref:row.ref}}]).id,
    correctActivity:id=>{const e=activity.find(e=>e.id===id);if(e){e.correct=1;Store.set('activity',activity);}},
    groupClosed:(rows,event,source)=>{mistakes=Review.recordGroup(mistakes,rows.map(r=>r.ref),{ok:true},todayKey(),event,source);Store.set('mistakes',mistakes);updateNav();},
    originalAnswer:(item,r,event)=>{mistakes=Review.record(mistakes,item.ref,{...r,mode:item.t},todayKey(),event);Store.set('mistakes',mistakes);updateNav();},
    undoOriginal:(item,event)=>{mistakes=Review.undo(mistakes,item.ref,event);Store.set('mistakes',mistakes);updateNav();},appeal:attachAnswerDispute,setKeys:fn=>{keyHandler=fn;},dayCelebration,beforePractice:n=>requireBook([n],location.hash,()=>route())});
  // ---------- speaking plan ----------
  const speakAIKey = 'speakAI';
  let aiTalkWaiter = null;
  const aiTalk = window.EGIUAITutorUI({onUsage:()=>updateAIMeter(),getAsks:()=>{const v=Store.get('aiAsk',[]);return Array.isArray(v)?v:[];},saveAsk:a=>{const v=Store.get('aiAsk',[]);Store.set('aiAsk',(Array.isArray(v)?v:[]).concat(a).slice(-200));},A:Tutor,Disputes,esc,$,getOptions:apiOptions,setOptions:o=>Store.set('apiSettings',o),getRows:()=>Tutor.normalizeUsage(Store.get('aiUsage',[])),setRows:r=>Store.set('aiUsage',r),today:todayKey,getDisputes:()=>Disputes.normalize(Store.get('aiDisputes',[])),setDisputes:r=>Store.set('aiDisputes',r),
    getReview:(n,k)=>{const r=Store.get(speakAIKey,{})[k];if(r&&aiTalkWaiter)setTimeout(()=>aiTalkWaiter&&aiTalkWaiter(r.review.corrections),0);return r||null;},
    saveReview:(n,k,r)=>{const all=Store.get(speakAIKey,{});all[k]=r;Store.set(speakAIKey,all);if(aiTalkWaiter)setTimeout(()=>aiTalkWaiter&&aiTalkWaiter(r.review.corrections),0);}});
  function plannedSpeakUnit(day) {
    if (course.closed[day]) return course.closed[day];
    const t = todayKey(), moved = course.postponed[day];
    if (day < t) return Number.isInteger(moved) ? moved : dailyPlan[day] || (club.goals[day] && club.goals[day].unit) || null;
    if (day === t && !moved) return Study.isLessonDay(day) ? plannedUnit(day).n : null;
    // Future: every lesson day that is neither closed nor postponed takes the next unit; a postponed day keeps it for later.
    let n = Course.next(course, t); if (!n) return null;
    for (let d = t; d < day; d = Study.shift(d, 1)) if (Study.isLessonDay(d) && !course.closed[d] && !course.postponed[d]) n++;
    return Math.min(145, n);
  }
  // "Wednesday, 2 December" — weekday plus date.
  const dayAcc = (d) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][Study.date(d).getDay()] + ', ' + dateLabel(d, { day: 'numeric', month: 'long' });
  function postponeDay(day, on) {
    const before = course;
    course = Course.postpone(course, day, on, todayKey());
    if (course === before) return false;
    saveCourse();
    if (on) { delete club.goals[day]; delete dailyPlan[day]; saveClub(); Store.set('dailyPlan', dailyPlan); }
    const to = Course.nextLessonDay(course, Study.shift(day, 1)), n = plannedSpeakUnit(day);
    toast(on ? `Unit ${n} moves to ${to ? dayAcc(to) : 'the next Murphy day'}` : `Unit ${n} is back in the plan for ${day === todayKey() ? 'today' : dayAcc(day)}`);
    return true;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-postpone]');
    if (!b) return;
    e.preventDefault();
    if (postponeDay(b.dataset.postpone, b.dataset.on === '1')) { const y = window.scrollY; route(); window.scrollTo(0, y); }
  });
  const postponeButton = (day, on, cls = 'btn ghost small') => `<button class="${cls}" type="button" data-postpone="${day}" data-on="${on ? 1 : 0}">${on ? 'Can’t make it — move the lesson' : day === todayKey() ? 'Bring the lesson back to today' : 'Bring the lesson back to this day'}</button>`;
  const speakUI = window.EGIUSpeakUI({app,$,$$,esc,icon,plural,S:window.EGIUSpeak,P:window.EGIUSpeakData,Study,today:todayKey,dateLabel,toast,go,
    load:()=>Store.get('speak',{}),save:s=>Store.set('speak',s),
    rerender:()=>{const y=window.scrollY;route();window.scrollTo(0,y);},
    speak,listen:(a,b,c)=>listen(a,b,c),SR:!!SR,lang:()=>settings.accent,wordDiff,same,wireRecorder,
    grammar:{closed:d=>course.closed[d]||null,postponed:d=>Course.isPostponed(course,d),canPostpone:d=>Course.canPostpone(course,d,todayKey()),
      movedTo:d=>Course.nextLessonDay(course,Study.shift(d,1)),postponeButton,title:n=>D.units[n]?D.units[n].title:'',planned:plannedSpeakUnit,
      status:n=>{if(!bookReady(n))return 'book first';const c=unitCompletion(D.units[n]);return Exam.status(exams,n).passed?'exam passed':c.complete?'exam pending':`${c.done} / ${c.total} exercises`;},
      todayPlan,weekUnits:d=>Study.weekUnits(activity,d),
      extras:()=>{const t=todayKey(),out=[],m=mistakeAttentionCount(),topics=Learning.dueTopics(learning,t).length,ph=Learning.duePhrases(learning,t).length;
        if(m)out.push({n:m,label:plural(m,'mistake topic','mistake topics','mistake topics')+' to review',href:'#/mistakes'});
        if(topics)out.push({n:topics,label:plural(topics,'topic','topics','topics')+' to review',href:'#/retention'});
        if(ph)out.push({n:ph,label:plural(ph,'phrase','phrases','phrases')+' to recall',href:'#/phrases'});
        return out;}},
    phrases:{list:()=>Object.values(learning.phrases),
      add:({en,ru,src,used,created})=>{learning=Learning.addPhrase(learning,{id:'bank-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),phrase:String(en).slice(0,300),meaning:String(ru||'').trim().slice(0,500)||'—',example:'',src:String(src||'').slice(0,40),...(used?{used:true}:{}),created:Number(created)||Date.now()},todayKey());saveLearning();},
      setUsed:(id,v)=>{const ph=learning.phrases[id];if(!ph)return;const next={...ph};if(v)next.used=true;else delete next.used;learning={...learning,phrases:{...learning.phrases,[id]:next}};saveLearning();}},
    aiAsk:(o)=>aiTalk.attachAsk(o),backup,aiAsks:()=>{const v=Store.get('aiAsk',[]);return Array.isArray(v)?v:[];},
    aiAttach:(container,day,readText,onCorrections,task,onBusy)=>{aiTalkWaiter=onCorrections;aiTalk.attach({container,n:0,kind:day,readText,onBusy,task:task||'Transcript of my own turns in a one-hour spoken conversation (automatic speech-to-text, so ignore punctuation and filler words). Find the 3-5 most repeated or important grammar and word-choice mistakes, typical for a Russian speaker at B1. Quote the original fragment and give a natural correction.',rule:''});}});
  window.addEventListener('hashchange', route);
  route();
  if(examDayRepair.changes.length){const change=examDayRepair.changes[0];toast(`Unit ${change.unit} credited to ${dateLabel(change.to)}. The next unit is available today.`);}
})();
