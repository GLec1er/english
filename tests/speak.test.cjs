const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/speak.js');
const P = require('../js/speak-data.js');
const Study = require('../js/study.js');

test('the plan keeps the done days and, from 8 December, holds one session a day; Murphy only on lesson days', () => {
  assert.equal(S.allTasks().filter((t) => t.date <= '2026-12-31').length, 65);
  assert.equal(S.allTasks().length, 124);
  assert.equal(new Set(S.allTasks().map((t) => t.id)).size, 124, 'task ids stay unique');
  assert.equal(S.task('w3-1207-1').type, 'murphy', 'Monday 7 December stays as it was done');
  P.DAYS.filter((d) => d.date >= P.NEW_FROM).forEach((d) => assert.equal(d.tasks.length, 1, d.date + ' has one session'));
  S.allTasks().filter((t) => t.type === 'sGrammar').forEach((t) => assert.ok(Study.isLessonDay(t.date), t.date + ' is not a Murphy day'));
  assert.deepEqual(['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-12', '2026-12-13'].map((d) => S.tasksFor(d)[0].type), ['sLearn', 'sGrammar', 'sRetell', 'sRehearse', 'sTalk']);
  assert.ok(S.task('w1-1124-1'));
  const murphy = S.allTasks().filter((t) => t.type === 'murphy');
  assert.ok(murphy.length > 0);
  murphy.forEach((t) => assert.ok(Study.isLessonDay(t.date), t.date + ' is not a Murphy day'));
});

test('marks, day progress and streak; Murphy counts once the grammar course closed that day', () => {
  let s = S.normalize(null);
  S.tasksFor('2026-11-24').forEach((t) => { s = S.setDone(s, t.id, true); });
  const ctx = { grammarClosed: (d) => d === '2026-11-25' };
  S.tasksFor('2026-11-25').filter((t) => t.type !== 'murphy').forEach((t) => { s = S.setDone(s, t.id, true); });
  assert.equal(S.dayProgress(s, '2026-11-25', ctx).complete, true);
  assert.equal(S.dayProgress(s, '2026-11-25', {}).complete, false);
  assert.equal(S.streak(s, '2026-11-25', ctx), 2);
  assert.equal(S.streak(s, '2026-11-26', ctx), 2, 'an unfinished today does not break yesterday\'s streak');
  s = S.setDone(s, 'w1-1124-1', false);
  assert.equal(S.streak(s, '2026-11-25', ctx), 1);
  assert.deepEqual(S.normalize({ done: { 'bogus': 1, 'w1-1124-2': 1 } }).done, { 'w1-1124-2': 1 });
});

test('the old tracker CSV restores marks and returns its phrases without removing marks', () => {
  const csv = '﻿type,id,date,name,done,en,ru,source,used,created\r\ntask,w1-1124-1,2026-11-24,Перевод,1,,,,,\r\ntask,w1-1124-2,2026-11-24,Shadowing,0,,,,,\r\ntask,zzz,2026-11-24,x,1,,,,,\r\nphrase,,,,,"Hello, there",Привет,из ролика,1,1764000000000\r\n';
  let s = S.setDone(S.normalize(null), 'w1-1124-2', true);
  const r = S.importCsv(s, csv);
  assert.equal(r.tasks, 1); assert.equal(r.missing, 1);
  assert.equal(r.state.done['w1-1124-1'], 1);
  assert.equal(r.state.done['w1-1124-2'], 1, 'import never clears an existing mark');
  assert.deepEqual(r.phrases[0], { en: 'Hello, there', ru: 'Привет', src: 'из ролика', used: true, created: 1764000000000 });
  assert.ok(S.importCsv(s, 'a,b\n1,2').error);
  const back = S.parseCsv(S.buildCsv(r.state, [{ phrase: 'a "b", c', meaning: 'м', src: 'x', used: true, created: 5 }]));
  assert.deepEqual(back[0], ['type', 'id', 'date', 'name', 'done', 'en', 'ru', 'source', 'used', 'created']);
  assert.ok(back.some((row) => row[5] === 'a "b", c'));
});

test('legacy localStorage weeks of the tracker are merged', () => {
  const r = S.importLegacy(S.normalize(null), [{ 'w1-1124-1': 1, 'w1-1124-3': 1 }, null, { nope: 1 }]);
  assert.equal(r.tasks, 2);
  assert.equal(Object.keys(r.state.done).length, 2);
});

test('answers accept contractions, case and punctuation but not a different sentence', () => {
  assert.ok(S.matches("i have been learning english for two years", P.TRANSLATE[0].a));
  assert.ok(S.matches("I've been learning English for two years!", P.TRANSLATE[0].a));
  assert.ok(!S.matches('I learn English two years.', P.TRANSLATE[0].a));
  assert.ok(S.matches("I can not afford a new car", ["I can't afford a new car."]));
  assert.ok(!S.matches('', ['x']));
});

test('every common error detector catches its wrong form and leaves the correction alone', () => {
  P.COMMON_ERRORS.forEach((e) => {
    assert.ok(new RegExp(e.re, 'im').test(e.wrong), e.wrong);
    assert.ok(!new RegExp(e.re, 'im').test(e.right), e.right);
  });
});

test('transcript analysis counts words and fillers and flags typical errors', () => {
  const a = S.analyze('Um, I am agree with you. You know, it depends of the weather. Um so yeah. I go to home every day.');
  assert.ok(a.words > 15);
  assert.equal(a.fillers.find(([f]) => f === 'um')[1], 2);
  const wrong = a.flags.map((f) => f.right);
  assert.ok(wrong.includes('I agree with you.'));
  assert.ok(wrong.includes('It depends on the weather.'));
  assert.ok(wrong.includes('I go home.'));
});

test('error deck: own talk errors first, common deck as fallback, spaced by result', () => {
  let s = S.normalize(null);
  assert.equal(S.deck(s, '2026-11-30')[0].own, false);
  s = S.addError(s, '2026-11-29', { said: 'I very like it', fix: 'I really like it', cat: 'order', ru: 'Мне очень нравится' });
  s = S.addError(s, '2026-11-29', { said: 'x', fix: '' });
  assert.equal(S.talk(s, '2026-11-29').errors.length, 1);
  const deck = S.deck(s, '2026-11-30');
  assert.equal(deck.length, 1); assert.equal(deck[0].own, true);
  s = S.drill(s, deck[0].key, true, '2026-11-30');
  assert.equal(s.drill[deck[0].key].due, '2026-12-01');
  assert.equal(S.deck(s, '2026-11-30').length, 0);
  s = S.drill(s, deck[0].key, false, '2026-12-01');
  assert.equal(s.drill[deck[0].key].stage, 0);
  assert.equal(S.errorStats(s)[0].cats.order, 1);
});

test('texts know their passes and the plan clock is bounded', () => {
  assert.equal(S.textFor('2026-12-01').pass, 'first');
  assert.equal(S.textFor('2026-12-04').week.n, 1);
  assert.equal(S.textFor('2026-12-04').pass, 'repeat');
  assert.equal(S.planDay('2026-11-24').n, 1);
  assert.equal(S.planDay('2027-02-01').after, false);
  assert.equal(S.planDay('2027-03-01').after, true);
  assert.equal(S.nextTalk('2026-11-30').day, '2026-12-02');
  assert.equal(S.nextTalk('2026-11-30').days, 2);
  assert.equal(S.nextTalk('2026-12-28').day, '2027-01-10');
  assert.equal(S.nextTalk('2027-02-25'), null);
  assert.equal(S.textFor('2027-01-05').week.n, 7);
  assert.equal(S.textFor('2027-01-15').pass, 'repeat');
  assert.equal(S.textFor('2027-02-02').week.lvl, 'B1+');
});

test('a postponed Murphy task leaves the day tally instead of staying undone', () => {
  let s = S.normalize(null);
  const day = '2026-11-30', ctx = { grammarPostponed: (d) => d === day };
  S.tasksFor(day).filter((t) => t.type !== 'murphy').forEach((t) => { s = S.setDone(s, t.id, true); });
  const murphy = S.tasksFor(day).find((t) => t.type === 'murphy');
  assert.ok(murphy);
  assert.equal(S.isMoved(s, murphy, ctx), true);
  const dp = S.dayProgress(s, day, ctx);
  assert.equal(dp.moved, 1); assert.equal(dp.complete, true);
  assert.equal(S.dayProgress(s, day, {}).complete, false);
  assert.equal(S.isMoved(s, murphy, { ...ctx, grammarClosed: (d) => d === day }), false);
});

test('from December the daily watch slot becomes a 4-3-2 monologue whose errors join the Monday deck', () => {
  const tasks = S.allTasks();
  assert.equal(tasks.filter((t) => t.type === 'watch' && t.date >= '2026-12-01').length, 0);
  assert.equal(tasks.filter((t) => t.type === 'monologue' && t.date <= '2026-12-31').length, 6, 'the 4-3-2 slot ran until 7 December');
  assert.ok(S.task('w1-1124-3').type === 'watch', 'week 1 stays as it was done');
  let s = S.normalize(null);
  const day = '2026-12-01', topic = S.monoTopic(s, day);
  assert.equal(S.monoTopic(s, day), topic, 'stable topic for the day');
  s = S.setRound(s, day, 0, 240, 'I work as a developer. '.repeat(40));
  s = S.setRound(s, day, 2, 120, 'I work as a developer. '.repeat(40));
  assert.equal(S.wpm(S.mono(s, day).rounds[0]), 50);
  assert.equal(S.wpm(S.mono(s, day).rounds[2]), 100);
  assert.equal(S.mono(s, day).rounds[1].sec, 0, 'a skipped round is a placeholder');
  assert.deepEqual(S.monoHistory(s), [{ day, wpm: 100, rounds: [50, 100] }]);
  assert.equal(S.mono(S.normalize(JSON.parse(JSON.stringify(s))), day).topic, topic, 'survives storage');
  s = S.addMonoError(s, day, { said: 'I am agree', fix: 'I agree', cat: 'verb' });
  const deck = S.deck(s, '2026-12-07');
  assert.equal(deck.length, 1); assert.equal(deck[0].own, true); assert.equal(deck[0].right, 'I agree');
});

test('an unpunctuated recognised monologue flags a short fragment, not the whole round', () => {
  const text = 'so today I want to tell you about my work and um I am agree with my boss that we need more time for testing because it depends of the team and the project';
  const a = S.analyze(text);
  const f = a.flags.find((x) => x.right === 'I agree with you.');
  assert.ok(f);
  assert.ok(f.sentence.split(' ').length < 18, f.sentence);
  assert.ok(f.sentence.includes('I am agree'));
});

test('Wednesday 2 December held a 30-minute talk next to Murphy and counts as a talk day', () => {
  ['2026-12-02'].forEach((d) => {
    assert.deepEqual(S.tasksFor(d).map((t) => [t.type, t.min]), [['murphy', 40], ['midTalk', 30]]);
  });
  assert.equal(S.task('w2-1202-2').type, 'midTalk');
  assert.equal(S.nextTalk('2026-11-30').day, '2026-12-02');
  assert.equal(S.nextTalk('2026-12-03').day, '2026-12-06');
});

test('task steps add up to the planned minutes and each task has exactly one key step', () => {
  for (const t of S.allTasks()) {
    const f = S.flowOf(t);
    assert.ok(f.length, 'steps for ' + t.type);
    assert.equal(f.reduce((n, x) => n + x.min, 0), t.min, t.id);
    assert.equal(f.filter((x) => x.core).length, 1, t.id);
  }
});

test('steps drive progress: the key steps keep the streak, all steps close the day, the monologue ticks itself', () => {
  const day = '2026-12-03', ts = S.tasksFor(day);
  let s = S.normalize({});
  assert.equal(S.dayProgress(s, day, {}).kept, false);
  ts.forEach((t) => { const c = S.flowOf(t).find((x) => x.core); if (c.timer !== false) s = S.setStep(s, t.id, c.id, true); });
  assert.equal(S.dayProgress(s, day, {}).kept, false, 'the monologue key step needs three rounds');
  [0, 1, 2].forEach((i) => { s = S.setRound(s, day, i, [240, 180, 120][i], 'I usually go to work by bus'); });
  const dp = S.dayProgress(s, day, {});
  assert.equal(dp.kept, true);
  assert.equal(dp.complete, false);
  assert.equal(S.streak(s, day, {}), 1);
  ts.forEach((t) => S.flowOf(t).forEach((x) => { s = S.setStep(s, t.id, x.id, true); }));
  assert.equal(S.dayProgress(s, day, {}).complete, true);
  assert.equal(S.dayProgress(s, day, {}).doneMin, 50);
  const back = S.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back.steps, s.steps);
  assert.equal(S.normalize({ steps: { 'w2-1203-1': ['nope', 'echo'] } }).steps['w2-1203-1'].join(), 'echo');
  const re = S.reopen(back, 'w2-1203-1');
  assert.equal(S.isDone(re, S.task('w2-1203-1'), {}), false);
});

test('every monologue topic has a model answer and every line has a translation', () => {
  const M = require('../js/speak-models.js');
  assert.equal(M.MONO_MODELS.length, P.MONO_TOPICS.length);
  for (const lines of [...M.MONO_MODELS, ...M.TALK_KIT.map((g) => g.lines)]) {
    assert.ok(lines.length >= 5);
    for (const [en, ru] of lines) { assert.ok(en && /[a-z]/i.test(en), en); assert.ok(ru && /[а-я]/i.test(ru), en); }
  }
});
