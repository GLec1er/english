/* Speaking plan 24 Nov – 31 Dec 2026: days, task ids (compatible with the old tracker CSV), texts and phrases. */
(function(root){
'use strict';
const TYPES={
 "translate": {
  "kind": "translate",
  "name": "Обратный перевод, первый проход",
  "how": "Прочитай текст, разбери незнакомые слова, напиши русский пересказ в 6–8 предложений. Закрой текст и скажи его по-английски вслух, потом сверь с оригиналом.",
  "gain": "построение английских фраз из русской мысли"
 },
 "shadow": {
  "kind": "shadow",
  "name": "Shadowing",
  "how": "Выбери кусок ролика на 3–4 минуты. Сначала повторяй фразу вслед за диктором с паузами, потом одновременно с ним, не останавливаясь.",
  "gain": "плавная речь без «рубленых» пауз"
 },
 "watch": {
  "kind": "watch",
  "name": "Смотреть: простая речь",
  "how": "Смотри с английскими субтитрами, без остановок на каждое слово. Потом выбери 2 фразы, которые можешь сказать сам, проговори каждую вслух 3 раза и добавь в «Банк фраз».",
  "gain": "на слух простая живая речь и готовые фразы"
 },
 "monologue": {
  "kind": "talk",
  "name": "Говорю сам: 4-3-2",
  "how": "Одна тема — три раунда без остановки: 4 минуты, потом то же самое за 3, потом за 2. Каждый раз быстрее и короче. Приложение пишет текст, считает слова в минуту и ищет типичные ошибки в последнем раунде.",
  "gain": "беглость: собственные фразы без подготовки и под таймером"
 },
 "murphy": {
  "kind": "grammar",
  "name": "Murphy",
  "how": "Следующий юнит с того места, где остановился. Упражнения проговаривай вслух полными предложениями, потом придумай 3–4 своих предложения по теме юнита.",
  "gain": "грамматика и говорение целыми предложениями"
 },
 "shadowScript": {
  "kind": "shadow",
  "name": "Shadowing, видео с расшифровкой",
  "how": "Сначала пройди тест. После ответов откроется расшифровка: возьми 3–4 минуты записи и повторяй вслед за диктором по тексту.",
  "gain": "рассказ о личном опыте, живой темп речи"
 },
 "translateScript": {
  "kind": "translate",
  "name": "Обратный перевод по расшифровке",
  "how": "Тот же ролик, что для shadowing, но теперь работаем с расшифровкой. Возьми реплики одного говорящего (3–4 минуты), напиши по-русски пересказ в 6–8 предложений от первого лица, закрой расшифровку и скажи это по-английски вслух. Потом сверь с оригиналом.",
  "gain": "живая разговорная речь, а не книжные фразы"
 },
 "prep": {
  "kind": "translate",
  "name": "Подготовка",
  "how": "Перескажи текст недели вслух по памяти (третий проход). Заготовь рассказ о себе или о неделе на 2 минуты и 5–7 вопросов собеседнику. Вопросы для начала разговора возьми из урока по ссылке ниже. Добавь в «Банк фраз» 10 фраз недели: из текста, роликов и разбора.",
  "gain": "связная речь без опоры на текст"
 },
 "talk": {
  "kind": "talk",
  "name": "Разговор с иностранцем",
  "how": "Языковой обмен, пробный урок с репетитором или разговорный клуб: целый час. Включи запись и предупреди собеседника. Говори, не останавливаясь на каждой ошибке. Постарайся использовать 5 фраз из «Банка фраз».",
  "gain": "живая речь и понимание собеседника на слух"
 },
 "debrief": {
  "kind": "talk",
  "name": "Разбор записи",
  "how": "Получи расшифровку записи (автоматическая расшифровка в приложении звонка или диктофона) и вставь её в разбор на этой странице (или отправь в чат Claude со словом «разбери»). Выпиши 3 фразы, где запнулся. Это первая запись: с ней будем сравнивать прогресс.",
  "gain": "находим твои повторяющиеся ошибки"
 },
 "errors": {
  "kind": "repeat",
  "name": "Проработка ошибок",
  "how": "Упражнения из воскресного разбора: переведи с русского на английский вслух, проверь по ключу и повтори фразы, где ошибался. Потом перечитай вслух фразы из «Банка фраз», которые ещё не отмечены как использованные. Если разбора ещё нет, тренажёр даст колоду типичных ошибок русскоговорящих.",
  "gain": "твои личные повторяющиеся ошибки"
 },
 "repeatWeek": {
  "kind": "repeat",
  "name": "Повтор прошлой недели",
  "how": "Скажи по-английски текст прошлой недели, не открывая оригинал: сначала по памяти, потом по своему русскому пересказу. Проверь по оригиналу, что забылось. Остаток времени: проговори вместе с диктором любой ролик из прошлых недель.",
  "gain": "память: фразы не забываются через неделю"
 },
 "shadowRepeat": {
  "kind": "shadow",
  "name": "Shadowing, повтор",
  "how": "Вернись к диалогам из урока Make Appointments, читая обе роли и проговори его ещё раз вместе с диктором, на этот раз без остановок.",
  "gain": "диалог в двух ролях"
 },
 "repeatAll": {
  "kind": "repeat",
  "name": "Повтор текстов",
  "how": "Для каждого текста: скажи его по-английски по памяти, потом сверь с оригиналом. Что забыл, проговори ещё раз вслух.",
  "gain": "память: фразы месяца остаются с тобой"
 },
 "final": {
  "kind": "talk",
  "name": "Итоговая запись",
  "how": "Запиши 2–3 минуты о себе или о месяце. Прослушай и сравни с первой записью 29 ноября: что стало лучше, где ещё запинаешься.",
  "gain": "заметный прогресс за месяц"
 },
 "january": {
  "kind": "talk",
  "name": "Выбери материалы на январь",
  "how": "Открой раздел «На январь» в плане и выбери тексты и видео на ближайшие недели.",
  "gain": "план на следующий период"
 }
};
const DAYS=[{"date":"2026-11-24","tasks":[{"id":"w1-1124-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"]]},{"id":"w1-1124-2","type":"shadow","min":15,"links":[["https://www.engvid.com/how-to-speak-english-more-fluently-fluidly/","How to speak English more fluently & fluidly","Emma, Intermediate"]]},{"id":"w1-1124-3","type":"watch","min":10,"links":[["https://easy-languages.org/easy-english","Easy English: уличные интервью","настоящие люди говорят просто, английские субтитры в каждом видео"]]}]},
{"date":"2026-11-25","tasks":[{"id":"w1-1125-1","type":"murphy","min":40},{"id":"w1-1125-2","type":"shadow","min":15,"gain":"ударение в словах и смысл слова","links":[["https://www.engvid.com/word-stress/","How to sound like a native speaker: Word Stress*"]]},{"id":"w1-1125-3","type":"watch","min":10,"links":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","британский английский, чёткая речь; выбери любое видео про речь и фразы"]]}]},
{"date":"2026-11-26","tasks":[{"id":"w1-1126-1","type":"shadowScript","min":15,"links":[["https://test-english.com/listening/b1/stories-of-school-and-education-b1-english-listening-test/","Stories of school and education","B1, с расшифровкой"]]},{"id":"w1-1126-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/stories-of-school-and-education-b1-english-listening-test/","Stories of school and education","B1, с расшифровкой"]]},{"id":"w1-1126-3","type":"watch","min":10,"links":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","короткие выпуски про одну разговорную фразу"]]}]},
{"date":"2026-11-27","tasks":[{"id":"w1-1127-1","type":"murphy","min":40,"how":"Следующий юнит с того места, где остановился. Упражнения проговаривай вслух полными предложениями, потом придумай 3–4 своих предложения по теме юнита. В конце перескажи вслух, что прошла за неделю."},{"id":"w1-1127-2","type":"shadow","min":15,"gain":"сдвиг ударения: существительное и глагол","links":[["https://www.engvid.com/change-word-meanings-with-syllable-stress/","Change word meanings with SYLLABLE STRESS*"]]},{"id":"w1-1127-3","type":"watch","min":10,"links":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","американский английский, медленно и ясно; выбери видео про разговорные фразы"]]}]},
{"date":"2026-11-28","tasks":[{"id":"w1-1128-1","type":"prep","min":15,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"],["https://www.engvid.com/5-questions-to-get-the-conversation-going/","5 questions to get the conversation going!*"]]},{"id":"w1-1128-2","type":"watch","min":10,"links":[["https://learningenglish.voanews.com/","VOA Learning English","новости простым языком и в медленном темпе, с текстом"]]}]},
{"date":"2026-11-29","tasks":[{"id":"w1-1129-1","type":"talk","min":60},{"id":"w1-1129-2","type":"debrief","min":15},{"id":"w1-1129-3","type":"watch","min":10,"links":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","американская разговорная речь и интонация; выбери диалог или разбор фраз"]]}]},
{"date":"2026-11-30","tasks":[{"id":"w2-1130-1","type":"murphy","min":40},{"id":"w2-1130-2","type":"shadow","min":15,"gain":"ударение в предложении и смысл фразы","links":[["https://www.engvid.com/sentence-stress-english/","How SENTENCE STRESS changes meaning in English*"]]},{"id":"w2-1130-3","type":"errors","min":15},{"id":"w2-1130-4","type":"watch","min":10,"links":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","шесть минут, два ведущих говорят о теме; рядом есть расшифровка"]]}]},
{"date":"2026-12-01","tasks":[{"id":"w2-1201-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w2-1201-2","type":"shadow","min":15,"gain":"гласные и звук schwa","links":[["https://www.engvid.com/improve-your-accent-ipa-vowels/","Improve your accent: Introduction to the IPA and vowel sound training*"]]},{"id":"w2-1201-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: уличные интервью","настоящие люди говорят просто, английские субтитры в каждом видео"]]}]},
{"date":"2026-12-02","tasks":[{"id":"w2-1202-1","type":"murphy","min":40},{"id":"w2-1202-2","type":"shadow","min":15,"gain":"слитная речь: что в потоке речи «проглатывается»","links":[["https://www.engvid.com/elision-the-best-pronunciation-advice/","Sound like a native speaker: the BEST pronunciation advice*"]]},{"id":"w2-1202-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","британский английский, чёткая речь; выбери любое видео про речь и фразы"]]}]},
{"date":"2026-12-03","tasks":[{"id":"w2-1203-1","type":"shadowScript","min":15,"gain":"рассказ о повседневных делах, связки в речи","links":[["https://test-english.com/listening/b1/how-do-you-travel-to-work-b1-english-listening-test/","How do you travel to work?","B1, с расшифровкой"]]},{"id":"w2-1203-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/how-do-you-travel-to-work-b1-english-listening-test/","How do you travel to work?","B1, с расшифровкой"]]},{"id":"w2-1203-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","короткие выпуски про одну разговорную фразу"]]}]},
{"date":"2026-12-04","tasks":[{"id":"w2-1204-1","type":"murphy","min":40,"how":"Следующий юнит с того места, где остановился. Упражнения проговаривай вслух полными предложениями, потом придумай 3–4 своих предложения по теме юнита. В конце перескажи вслух, что прошла за неделю."},{"id":"w2-1204-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"]]},{"id":"w2-1204-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","американский английский, медленно и ясно; выбери видео про разговорные фразы"]]}]},
{"date":"2026-12-05","tasks":[{"id":"w2-1205-1","type":"prep","min":15,"how":"Перескажи текст недели вслух по памяти (третий проход). Заготовь рассказ о себе или о неделе на 2 минуты и 5–7 вопросов собеседнику. Добавь в «Банк фраз» 10 фраз недели: из текста, роликов и разбора.","links":[["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w2-1205-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","новости простым языком и в медленном темпе, с текстом"]]}]},
{"date":"2026-12-06","tasks":[{"id":"w2-1206-1","type":"talk","min":60},{"id":"w2-1206-2","type":"debrief","min":15,"how":"Получи расшифровку записи (автоматическая расшифровка в приложении звонка или диктофона) и вставь её в разбор на этой странице (или отправь в чат Claude со словом «разбери»). Выпиши 3 фразы, где запнулся."},{"id":"w2-1206-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","американская разговорная речь и интонация; выбери диалог или разбор фраз"]]}]},
{"date":"2026-12-07","tasks":[{"id":"w3-1207-1","type":"murphy","min":40},{"id":"w3-1207-2","type":"shadow","min":15,"gain":"рассказ о прошлом и ответы на вопросы в Past Simple","links":[["https://www.engvid.com/interactive-past-tense-english-speaking-practice/","Interactive PAST TENSE ENGLISH SPEAKING Practice","Alex, Intermediate"]]},{"id":"w3-1207-3","type":"errors","min":15},{"id":"w3-1207-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","шесть минут, два ведущих говорят о теме; рядом есть расшифровка"]]}]},
{"date":"2026-12-08","tasks":[{"id":"w3-1208-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"]]},{"id":"w3-1208-2","type":"shadow","min":15,"gain":"phrasal verbs в живой речи","links":[["https://www.engvid.com/15-minutes-of-english-speaking-practice-phrasal-verbs/","15 Minutes of English Speaking Practice: Phrasal Verbs","Alex, Intermediate"]]},{"id":"w3-1208-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: уличные интервью","настоящие люди говорят просто, английские субтитры в каждом видео"]]}]},
{"date":"2026-12-09","tasks":[{"id":"w3-1209-1","type":"murphy","min":40},{"id":"w3-1209-2","type":"shadow","min":15,"gain":"вопросы о настоящем и Present Perfect Continuous","links":[["https://www.engvid.com/english-conversation-practice-the-present-tenses/","English Conversation Practice: The Present Tenses","Alex, Intermediate"]]},{"id":"w3-1209-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","британский английский, чёткая речь; выбери любое видео про речь и фразы"]]}]},
{"date":"2026-12-10","tasks":[{"id":"w3-1210-1","type":"shadowScript","min":15,"gain":"рассказ о личном опыте с прошедшими временами","links":[["https://test-english.com/listening/b1/talking-about-money-b1-english-listening-test/","Talking About Money","B1, с расшифровкой"]]},{"id":"w3-1210-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/talking-about-money-b1-english-listening-test/","Talking About Money","B1, с расшифровкой"]]},{"id":"w3-1210-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","короткие выпуски про одну разговорную фразу"]]}]},
{"date":"2026-12-11","tasks":[{"id":"w3-1211-1","type":"murphy","min":40,"how":"Следующий юнит с того места, где остановился. Упражнения проговаривай вслух полными предложениями, потом придумай 3–4 своих предложения по теме юнита. В конце перескажи вслух, что прошла за неделю."},{"id":"w3-1211-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w3-1211-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","американский английский, медленно и ясно; выбери видео про разговорные фразы"]]}]},
{"date":"2026-12-12","tasks":[{"id":"w3-1212-1","type":"prep","min":15,"how":"Перескажи текст недели вслух по памяти (третий проход). Заготовь рассказ о себе или о неделе на 2 минуты и 5–7 вопросов собеседнику. Добавь в «Банк фраз» 10 фраз недели: из текста, роликов и разбора.","links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"]]},{"id":"w3-1212-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","новости простым языком и в медленном темпе, с текстом"]]}]},
{"date":"2026-12-13","tasks":[{"id":"w3-1213-1","type":"talk","min":60},{"id":"w3-1213-2","type":"debrief","min":15,"how":"Получи расшифровку записи (автоматическая расшифровка в приложении звонка или диктофона) и вставь её в разбор на этой странице (или отправь в чат Claude со словом «разбери»). Выпиши 3 фразы, где запнулся."},{"id":"w3-1213-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","американская разговорная речь и интонация; выбери диалог или разбор фраз"]]}]},
{"date":"2026-12-14","tasks":[{"id":"w4-1214-1","type":"murphy","min":40},{"id":"w4-1214-2","type":"shadow","min":15,"gain":"20 типов вопросов: просьбы, предложения, подтверждения","links":[["https://www.engvid.com/ask-perfect-english-questions-20-forms-you-should-know/","Ask Perfect English Questions: 20 Forms You Should Know","Alex, Intermediate"]]},{"id":"w4-1214-3","type":"errors","min":15},{"id":"w4-1214-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","шесть минут, два ведущих говорят о теме; рядом есть расшифровка"]]}]},
{"date":"2026-12-15","tasks":[{"id":"w4-1215-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w4-1215-2","type":"shadow","min":15,"gain":"вежливые вопросы: Could you tell me where…","links":[["https://www.engvid.com/conversational-english-embedded-questions/","Conversational English: What are Embedded Questions?*"]]},{"id":"w4-1215-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: уличные интервью","настоящие люди говорят просто, английские субтитры в каждом видео"]]}]},
{"date":"2026-12-16","tasks":[{"id":"w4-1216-1","type":"murphy","min":40},{"id":"w4-1216-2","type":"shadow","min":15,"gain":"диалог: договориться о встрече и уточнить детали","links":[["https://www.engvid.com/speak-english-make-appointments-practice-dialogues/","Speak English with Confidence! Make Appointments (2 Practice Dialogues)","Intermediate"]]},{"id":"w4-1216-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","британский английский, чёткая речь; выбери любое видео про речь и фразы"]]}]},
{"date":"2026-12-17","tasks":[{"id":"w4-1217-1","type":"shadowScript","min":15,"gain":"рассказ о привычках и совет собеседнику","links":[["https://test-english.com/listening/b1/how-do-you-keep-fit-b1-english-listening-test/","How do you keep fit?","B1, с расшифровкой"]]},{"id":"w4-1217-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/how-do-you-keep-fit-b1-english-listening-test/","How do you keep fit?","B1, с расшифровкой"]]},{"id":"w4-1217-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","короткие выпуски про одну разговорную фразу"]]}]},
{"date":"2026-12-18","tasks":[{"id":"w4-1218-1","type":"murphy","min":40,"how":"Следующий юнит с того места, где остановился. Упражнения проговаривай вслух полными предложениями, потом придумай 3–4 своих предложения по теме юнита. В конце перескажи вслух, что прошла за неделю."},{"id":"w4-1218-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"]]},{"id":"w4-1218-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","американский английский, медленно и ясно; выбери видео про разговорные фразы"]]}]},
{"date":"2026-12-19","tasks":[{"id":"w4-1219-1","type":"prep","min":15,"how":"Перескажи текст недели вслух по памяти (третий проход). Заготовь рассказ о себе или о неделе на 2 минуты и 5–7 вопросов собеседнику. Добавь в «Банк фраз» 10 фраз недели: из текста, роликов и разбора.","links":[["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w4-1219-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","новости простым языком и в медленном темпе, с текстом"]]}]},
{"date":"2026-12-20","tasks":[{"id":"w4-1220-1","type":"talk","min":60},{"id":"w4-1220-2","type":"debrief","min":15,"how":"Получи расшифровку записи (автоматическая расшифровка в приложении звонка или диктофона) и вставь её в разбор на этой странице (или отправь в чат Claude со словом «разбери»). Выпиши 3 фразы, где запнулся."},{"id":"w4-1220-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","американская разговорная речь и интонация; выбери диалог или разбор фраз"]]}]},
{"date":"2026-12-21","tasks":[{"id":"w5-1221-1","type":"murphy","min":40},{"id":"w5-1221-2","type":"shadow","min":15,"gain":"фразы-паузы вместо молчания","links":[["https://www.engvid.com/sound-more-fluent-in-english-hesitation-devices/","Sound more fluent in English: Hesitation devices*"]]},{"id":"w5-1221-3","type":"errors","min":15},{"id":"w5-1221-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","шесть минут, два ведущих говорят о теме; рядом есть расшифровка"]]}]},
{"date":"2026-12-22","tasks":[{"id":"w5-1222-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1-b2/world-walker-reading-test/","World walker","B1+"]]},{"id":"w5-1222-2","type":"shadow","min":15,"gain":"связки между темами: by the way, speaking of","links":[["https://www.engvid.com/conversation-skills-3-expressions/","Improve your conversation skills with 3 expressions*"]]},{"id":"w5-1222-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: уличные интервью","настоящие люди говорят просто, английские субтитры в каждом видео"]]}]},
{"date":"2026-12-23","tasks":[{"id":"w5-1223-1","type":"murphy","min":40},{"id":"w5-1223-2","type":"shadowRepeat","min":15},{"id":"w5-1223-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","британский английский, чёткая речь; выбери любое видео про речь и фразы"]]}]},
{"date":"2026-12-24","tasks":[{"id":"w5-1224-1","type":"shadowScript","min":15,"gain":"рассказ об опыте жизни за границей","links":[["https://test-english.com/listening/b1-b2/culture-shock-living-abroad-b1-english-listening-test/","Culture shock: Living abroad","B1+, с расшифровкой"]]},{"id":"w5-1224-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1-b2/culture-shock-living-abroad-b1-english-listening-test/","Culture shock: Living abroad","B1+, с расшифровкой"]]},{"id":"w5-1224-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","короткие выпуски про одну разговорную фразу"]]}]},
{"date":"2026-12-25","tasks":[{"id":"w5-1225-1","type":"murphy","min":40,"how":"Следующий юнит с того места, где остановился. Упражнения проговаривай вслух полными предложениями, потом придумай 3–4 своих предложения по теме юнита. В конце перескажи вслух, что прошла за неделю."},{"id":"w5-1225-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w5-1225-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","американский английский, медленно и ясно; выбери видео про разговорные фразы"]]}]},
{"date":"2026-12-26","tasks":[{"id":"w5-1226-1","type":"prep","min":15,"how":"Перескажи текст недели вслух по памяти (третий проход). Заготовь рассказ о себе или о неделе на 2 минуты и 5–7 вопросов собеседнику. Добавь в «Банк фраз» 10 фраз недели: из текста, роликов и разбора.","links":[["https://test-english.com/reading/b1-b2/world-walker-reading-test/","World walker","B1+"]]},{"id":"w5-1226-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","новости простым языком и в медленном темпе, с текстом"]]}]},
{"date":"2026-12-27","tasks":[{"id":"w5-1227-1","type":"talk","min":60},{"id":"w5-1227-2","type":"debrief","min":15,"how":"Получи расшифровку записи (автоматическая расшифровка в приложении звонка или диктофона) и вставь её в разбор на этой странице (или отправь в чат Claude со словом «разбери»). Выпиши 3 фразы, где запнулся."},{"id":"w5-1227-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","американская разговорная речь и интонация; выбери диалог или разбор фраз"]]}]},
{"date":"2026-12-28","tasks":[{"id":"w6-1228-1","type":"murphy","min":40},{"id":"w6-1228-2","type":"repeatAll","min":15,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"],["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w6-1228-3","type":"errors","min":15},{"id":"w6-1228-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","шесть минут, два ведущих говорят о теме; рядом есть расшифровка"]]}]},
{"date":"2026-12-29","tasks":[{"id":"w6-1229-1","type":"repeatAll","min":15,"links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"],["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w6-1229-2","type":"shadowRepeat","min":15,"how":"Вернись к любимому ролику месяца и проговори его ещё раз вместе с диктором, на этот раз без остановок.","gain":"фразы, которые уже получаются"},{"id":"w6-1229-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: уличные интервью","настоящие люди говорят просто, английские субтитры в каждом видео"]]}]},
{"date":"2026-12-30","tasks":[{"id":"w6-1230-1","type":"murphy","min":40},{"id":"w6-1230-2","type":"repeatAll","min":15,"links":[["https://test-english.com/reading/b1-b2/world-walker-reading-test/","World walker","B1+"]]},{"id":"w6-1230-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","британский английский, чёткая речь; выбери любое видео про речь и фразы"]]}]},
{"date":"2026-12-31","tasks":[{"id":"w6-1231-1","type":"final","min":20},{"id":"w6-1231-2","type":"january","min":10},{"id":"w6-1231-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","короткие выпуски про одну разговорную фразу"]]}]}];
const START='2026-11-24',END='2026-12-31';
const KINDS={
 grammar:{label:'Грамматика',short:'Murphy'},
 translate:{label:'Обратный перевод',short:'Перевод'},
 shadow:{label:'Shadowing',short:'Shadowing'},
 repeat:{label:'Повтор',short:'Повтор'},
 talk:{label:'Разговор и запись',short:'Разговор'},
 watch:{label:'Простое видео',short:'Смотреть'}
};
const SHORT={translate:'Перевод',translateScript:'Перевод видео',shadow:'Shadowing',shadowScript:'Shadowing',shadowRepeat:'Shadowing',watch:'Смотреть',monologue:'Монолог 4-3-2',murphy:'Murphy',prep:'Текст ×3',talk:'Разговор',debrief:'Разбор',errors:'Ошибки',repeatWeek:'Повтор',repeatAll:'Повтор',final:'Итог. запись',january:'На январь'};
const WEEKS=[
 {n:1,from:'2026-11-23',to:'2026-11-29',title:'Learning English Forum. Your answer!',url:'https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/',lvl:'B1',tue:'2026-11-24',thu:'2026-11-26',video:{title:'Stories of school and education',url:'https://test-english.com/listening/b1/stories-of-school-and-education-b1-english-listening-test/'},sat:'2026-11-28',fri:'2026-12-04',final:'2026-12-28'},
 {n:2,from:'2026-11-30',to:'2026-12-06',title:'A town that lives in one building',url:'https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/',lvl:'B1',tue:'2026-12-01',thu:'2026-12-03',video:{title:'How do you travel to work?',url:'https://test-english.com/listening/b1/how-do-you-travel-to-work-b1-english-listening-test/'},sat:'2026-12-05',fri:'2026-12-11',final:'2026-12-28'},
 {n:3,from:'2026-12-07',to:'2026-12-13',title:'Underwater search for lost love',url:'https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/',lvl:'B1',tue:'2026-12-08',thu:'2026-12-10',video:{title:'Talking About Money',url:'https://test-english.com/listening/b1/talking-about-money-b1-english-listening-test/'},sat:'2026-12-12',fri:'2026-12-18',final:'2026-12-29'},
 {n:4,from:'2026-12-14',to:'2026-12-20',title:'How sleep transformed professional football',url:'https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/',lvl:'B1',tue:'2026-12-15',thu:'2026-12-17',video:{title:'How do you keep fit?',url:'https://test-english.com/listening/b1/how-do-you-keep-fit-b1-english-listening-test/'},sat:'2026-12-19',fri:'2026-12-25',final:'2026-12-29'},
 {n:5,from:'2026-12-21',to:'2026-12-27',title:'World walker',url:'https://test-english.com/reading/b1-b2/world-walker-reading-test/',lvl:'B1+',tue:'2026-12-22',thu:'2026-12-24',video:{title:'Culture shock: Living abroad',url:'https://test-english.com/listening/b1-b2/culture-shock-living-abroad-b1-english-listening-test/'},sat:'2026-12-26',fri:null,final:'2026-12-30'},
 {n:6,from:'2026-12-28',to:'2026-12-31',title:'Итоги',final:null}
];
const TALKS=['2026-11-29','2026-12-06','2026-12-13','2026-12-20','2026-12-27'];
const PHRASES=[["Let me think for a second.","Дай подумать секунду."],["That's a good question.","Хороший вопрос."],["What I mean is…","Я имею в виду…"],["Could you say that again, please?","Можешь повторить, пожалуйста?"],["Sorry, I didn't catch that.","Извини, я не расслышал."],["I'm not sure I follow you.","Не уверен, что понимаю тебя."],["To be honest, I'd rather stay at home.","Честно говоря, я бы лучше остался дома."],["It depends on the situation.","Зависит от ситуации."],["As far as I know, …","Насколько я знаю, …"],["How do you say it in English?","Как это сказать по-английски?"],["I used to do it, but now I don't.","Раньше я так делал, а теперь нет."],["It's not a big deal.","Ничего страшного."],["I'm looking forward to it.","Жду с нетерпением."],["What do you do for a living?","Чем ты зарабатываешь на жизнь?"],["I couldn't agree more.","Полностью согласен."],["I see your point, but…","Понимаю твою мысль, но…"],["Let's get back to the topic.","Давай вернёмся к теме."],["I'm really into hiking.","Я очень увлекаюсь походами."],["It took me ages to get used to it.","Мне понадобилась вечность, чтобы привыкнуть."],["In my opinion, it's worth trying.","По-моему, стоит попробовать."],["What about you?","А ты?"],["That makes sense.","Логично. / Понятно."],["Have you ever been to London?","Ты когда-нибудь был в Лондоне?"],["The thing is, …","Дело в том, что…"],["By the way, …","Кстати, …"],["It's on the tip of my tongue.","Вертится на языке."],["I'm trying to get better at speaking.","Я стараюсь лучше говорить."],["Anyway, …","В общем, …"],["Do you mind if I ask you something?","Не против, если я кое-что спрошу?"],["What's it like living there?","Каково там жить?"],["I've never thought about it that way.","Никогда не думал об этом так."],["Sounds great!","Звучит отлично!"],["I'm running a bit late.","Я немного опаздываю."],["It was a long day, to be fair.","Если честно, день был длинный."],["I'd like to talk about my work.","Я бы хотел рассказать о своей работе."],["Correct me if I'm wrong.","Поправь меня, если я ошибаюсь."]];

/* Methods: why, steps, traps, how to make it harder or lighter. diagram = id of an inline visual in the UI. */
const METHODS={
 translate:{title:'Обратный перевод',diagram:'cycle',
  why:'Ты не учишь текст наизусть, а тренируешь главный навык разговора: из русской мысли быстро собрать английскую фразу. Сверка с оригиналом показывает разницу между «как скажу я» и «как говорят носители».',
  steps:[['Прочитай и разбери','Прочитай текст целиком. Выпиши 5–7 незнакомых слов вместе с соседними словами: не «hire», а «hire a new manager».'],['Перескажи по-русски','6–8 предложений своими словами, не дословно. Русский пересказ — это твой «пульт»: по нему потом говоришь.'],['Скажи по-английски вслух','Закрой оригинал. Говори по русскому пересказу, не останавливаясь. Не знаешь слово — опиши его другими словами.'],['Сверь и найди разницу','Открой оригинал. Отметь 3 места, где носитель сказал иначе: другое время, предлог, порядок слов, готовое выражение.']],
  traps:['Переводить дословно каждое русское слово. Ищи смысл фразы целиком.','Писать английский текст вместо того, чтобы говорить. Пишешь только русский пересказ.','Останавливаться на каждом сомнении. Сначала проговори до конца, исправляй потом.'],
  harder:'Скажи пересказ дважды: второй раз на 30% быстрее и с одной новой связкой (however, on top of that, that\'s why).',
  lighter:'Нет сил на весь текст — возьми один абзац, но пройди все четыре шага.',
  example:{original:'Last year I decided to learn to cook. At first I burnt almost everything, but I didn\'t give up. Now I cook for my friends every Friday.',
   ru:'В прошлом году решил научиться готовить. Сначала почти всё сжигал, но не сдался. Теперь каждую пятницу готовлю для друзей.',
   attempt:'Last year I decided to learn cooking. In the beginning I burned almost all, but I didn\'t give up. Now I\'m cooking for my friends every Friday.',
   notes:[['learn cooking','learn to cook','оба варианта возможны; «learn to + глагол» звучит естественнее'],['almost all','almost everything','«all» без существительного звучит книжно; «всё» = everything'],['I\'m cooking every Friday','I cook every Friday','привычка, регулярное действие — Present Simple, а не Continuous']]}},
 shadow:{title:'Shadowing',diagram:'lanes',
  why:'Ты копируешь не слова, а музыку речи: ударения, связки, паузы. Мышцы рта привыкают к английскому ритму, и речь перестаёт звучать «рублено», по одному слову.',
  steps:[['Слушай без текста','Первый раз просто слушай кусок на 3–4 минуты. Отметь, где диктор ускоряется и где делает паузу.'],['Эхо: повтор с паузой','Ставь на паузу после каждой фразы и повторяй, копируя интонацию, даже если преувеличенно.'],['Наложение с текстом','Включи субтитры или расшифровку и говори одновременно с диктором, глядя в текст.'],['Тень без текста','Говори вместе с диктором с отставанием на полслова, без текста и без остановок.']],
  traps:['Говорить ровно, без ударений. Важнее попасть в ритм, чем в каждое слово.','Брать слишком длинный кусок. Лучше 2 минуты пять раз, чем 10 минут один раз.','Шептать. Говори в полный голос — иначе мышцы не тренируются.'],
  harder:'Запиши себя на третьем шаге и сравни с оригиналом: где ты сбился с ритма?',
  lighter:'Только шаг «Эхо» на 10 фразах — уже польза.'},
 grammar:{title:'Murphy',diagram:'murphy',
  why:'Грамматика становится твоей, когда ты говоришь её вслух про свою жизнь. Упражнения из книги — разминка, свои предложения — тренировка.',
  steps:[['Книга','Правило и упражнения юнита у Мёрфи. Каждое упражнение произноси вслух полным предложением.'],['Тренажёр','Задания юнита в Grammar in Use: выбор, форма, перевод, письмо, аудирование.'],['Экзамен','13 заданий без подсказок, от 80% — юнит закрыт.'],['Своя речь','3–4 своих предложения по теме юнита: про себя, работу, вчерашний день. Скажи вслух и запиши.']],
  traps:['Делать упражнения молча.','Писать свои предложения «про Тома и Мэри». Только про себя — так грамматика привязывается к реальным мыслям.'],
  harder:'Расскажи 30 секунд на тему юнита без подготовки и запиши.',
  lighter:'Юнит знаком — пройди упражнения вслух и экзамен, без лишнего.'},
 repeat:{title:'Повтор',diagram:'curve',
  why:'Через неделю текст почти забыт — и это идеальный момент вспомнить его. Каждое такое усилие закрепляет фразы надолго.',
  steps:[['По памяти','Скажи текст по-английски, не открывая ничего. Сколько получится.'],['По русскому пересказу','Открой свой русский пересказ и скажи текст по нему ещё раз.'],['Сверка','Открой оригинал. Что забылось — это слабые места.'],['Слабые места вслух','Каждое слабое место проговори 3 раза в своём предложении.']],
  traps:['Сразу открывать оригинал. Сначала честная попытка по памяти.'],
  harder:'Расскажи текст от лица другого человека или в прошедшем времени.',
  lighter:'Только шаги 1 и 3.'},
 watch:{title:'Смотреть каждый день',diagram:'chunks',
  why:'10 минут живой простой речи в день приучают ухо к реальному темпу. А 2 фразы из каждого видео — это 60 готовых фраз за месяц.',
  steps:[['Смотри с английскими субтитрами','Без остановок на каждое слово: смысл главнее.'],['Поймай 2 фразы','Целые фразы, которые ты сам можешь сказать. Не отдельные слова.'],['Скажи 3 раза','Каждую фразу вслух трижды, копируя интонацию.'],['В банк фраз','Запиши обе фразы с переводом — они попадут в повторение.']],
  traps:['Выписывать редкие идиомы. Бери то, что пригодится в разговоре завтра.','Останавливать видео ради каждого слова.'],
  harder:'Перескажи видео вслух за 30 секунд.',
  lighter:'Одна фраза вместо двух, но обязательно вслух.'},
 monologue:{title:'Монолог 4-3-2',diagram:'fluency',
  why:'Разговор раз в неделю — слишком мало, чтобы речь стала беглой. 4-3-2 даёт каждый день 9 минут собственной речи: в первом раунде ищешь слова, во втором уже знаешь, что сказать, в третьем говоришь быстро и связно. Беглость растёт именно от повторения своего содержания под давлением времени.',
  steps:[['Выбери тему и 20 секунд подумай','Не пиши текст. Максимум — 3 опорных слова.'],['Раунд 1 · 4 минуты','Говори без остановок. Не знаешь слово — обойди его другими словами.'],['Раунд 2 · 3 минуты','То же содержание, но короче и быстрее. Выкинь паузы и лишние «um».'],['Раунд 3 · 2 минуты','Самая плотная версия. Её приложение разбирает: слова в минуту, паразиты, ошибки.'],['Одну ошибку — в колоду','Найденную ошибку добавь в колоду: в понедельник она вернётся карточкой.']],
  traps:['Останавливаться и начинать фразу заново. Исправляйся на ходу: «I go… I went there».','Менять тему между раундами. Смысл в том, чтобы одно и то же сказать трижды.','Читать с бумажки. Опорные слова — да, предложения — нет.'],
  harder:'В третьем раунде добавь две связки: on top of that, that\'s why, the thing is.',
  lighter:'Раунды 2-1-1 минута — но все три и вслух.'},
 talk:{title:'Разговор с иностранцем',diagram:'talk',
  why:'Только живой разговор учит не бояться пауз, переспрашивать и говорить дальше. Запись превращает час разговора в персональный список ошибок.',
  steps:[['Подготовка','Рассказ о себе или о неделе на 2 минуты и 5–7 вопросов собеседнику.'],['Разговор','Час, с записью. Не останавливайся на ошибках, используй 5 фраз из банка.'],['Разбор','Расшифровка → 3–5 повторяющихся ошибок → список с исправлениями.'],['Проработка','В понедельник 15 минут: переводишь свои ошибки с русского вслух, пока не станут правильными.']],
  traps:['Ждать, пока будет «достаточно знаний». На B1 слов уже хватает на 30 минут разговора.','Молчать, когда не знаешь слово. Используй фразы, чтобы выиграть время.'],
  harder:'Возьми тему, где нужно спорить и объяснять своё мнение.',
  lighter:'30 минут вместо часа — но с записью.'}
};

/* Shadowing lines: stressed syllables in CAPS, ‿ = linking. */
/* Topics for the daily 4-3-2 monologue: everyday B1 situations, each with a grammar hook and prompts. */
const MONO_TOPICS=[
 {en:'My typical working day',ru:'Мой обычный рабочий день',hook:'Present Simple + always / usually / hardly ever',q:['When does it start?','What takes most of your time?','What do you like and not like about it?']},
 {en:'The last weekend',ru:'Прошлые выходные',hook:'Past Simple, ended up + -ing',q:['Where were you?','What went well?','What would you do differently?']},
 {en:'A trip I remember',ru:'Поездка, которую помню',hook:'Past Simple vs Past Continuous',q:['Where and when?','What was happening when something unexpected happened?','Would you go again?']},
 {en:'Something I have been learning',ru:'Что я учу последнее время',hook:'Present Perfect Continuous: I have been learning…',q:['How long?','What is hard?','What has changed?']},
 {en:'My plans for the New Year holidays',ru:'Планы на новогодние праздники',hook:'going to / Present Continuous for plans',q:['Who will you see?','What are you going to do?','What are you not going to do?']},
 {en:'A person who influenced me',ru:'Человек, который на меня повлиял',hook:'used to, would',q:['Who is it?','What did they use to say?','How did they change you?']},
 {en:'My home town',ru:'Мой родной город',hook:'there is / there are, comparatives',q:['What is it like?','How has it changed?','Would you recommend it?']},
 {en:'Technology I can\'t live without',ru:'Техника, без которой не могу',hook:'can / could / be able to',q:['What is it?','What could you do without it?','Any downsides?']},
 {en:'A problem at work and how I solved it',ru:'Проблема на работе и как я её решил',hook:'Past Simple + so / because / that\'s why',q:['What went wrong?','What did you try?','What did you learn?']},
 {en:'Food I love and hate',ru:'Еда, которую люблю и не люблю',hook:'like + -ing, I\'m (not) into…',q:['What do you usually eat?','What can you cook?','What would you never eat?']},
 {en:'If I had a free month',ru:'Если бы у меня был свободный месяц',hook:'Second Conditional: If I had…, I would…',q:['Where would you go?','What would you learn?','Who would you spend it with?']},
 {en:'Advice for someone who starts learning English',ru:'Совет тому, кто начинает учить английский',hook:'should / had better / If I were you',q:['What works?','What is a waste of time?','What do you wish you had known?']},
 {en:'A film or series I watched recently',ru:'Фильм или сериал, который недавно смотрел',hook:'Present Simple for plot, it\'s about…',q:['What is it about?','Who is your favourite character?','Would you recommend it?']},
 {en:'How my life has changed in five years',ru:'Как изменилась жизнь за пять лет',hook:'Present Perfect: I have moved / started / stopped',q:['Work?','Habits?','What has stayed the same?']},
 {en:'My ideal weekend',ru:'Мой идеальный выходной',hook:'would + verb, I\'d rather…',q:['Morning?','Afternoon?','Evening?']},
 {en:'Something I am proud of',ru:'Чем я горжусь',hook:'managed to, it took me…',q:['What did you do?','What was hard?','How did it feel?']},
 {en:'Remote work: pros and cons',ru:'Удалённая работа: плюсы и минусы',hook:'On the one hand… on the other hand…',q:['What do you like?','What do you miss?','What is your choice?']},
 {en:'A habit I want to change',ru:'Привычка, которую хочу изменить',hook:'I keep + -ing, I\'m trying to…',q:['What is it?','Why is it hard?','What is your plan?']},
 {en:'The best gift I have ever received',ru:'Лучший подарок в жизни',hook:'Present Perfect with ever + Past Simple details',q:['What was it?','Who gave it?','Why was it special?']},
 {en:'How I would explain my job to a child',ru:'Как объяснить мою работу ребёнку',hook:'simple words, it\'s like…',q:['What do you do?','Why is it useful?','What is the fun part?']},
 {en:'A difficult decision I made',ru:'Трудное решение',hook:'had to, decided to, in the end',q:['What were the options?','What did you choose?','Do you regret it?']},
 {en:'What I usually do in December',ru:'Что я обычно делаю в декабре',hook:'Present Simple + time expressions',q:['Work?','Traditions?','What is different this year?']}
];
const SHADOW_LINES=[
 {en:"I've been learning English for a while.",mark:"I've been LEARN-ing ENG-lish for‿a WHILE",ru:'Я учу английский уже какое-то время.',tip:'«for a» сливается в [fərə]'},
 {en:"What do you do for a living?",mark:"WHAT d'you DO for‿a LIV-ing?",ru:'Чем ты зарабатываешь на жизнь?',tip:'do you → [dʒə]'},
 {en:"It depends on the situation.",mark:"It de-PENDS‿on the sit-u-A-tion",ru:'Зависит от ситуации.',tip:'depends‿on — без паузы'},
 {en:"I'm trying to get better at speaking.",mark:"I'm TRY-ing to get BET-ter‿at SPEAK-ing",ru:'Стараюсь лучше говорить.',tip:'to → слабая форма [tə]'},
 {en:"Could you say that again, please?",mark:"COULD you SAY that‿a-GAIN, PLEASE?",ru:'Можешь повторить, пожалуйста?',tip:'интонация вверх в конце'},
 {en:"It took me ages to get used to it.",mark:"It TOOK me AG-es to get USED to‿it",ru:'Мне понадобилась вечность, чтобы привыкнуть.',tip:'used to → [juːstə]'},
 {en:"The thing is, I don't have much time.",mark:"The THING is, I DON'T have MUCH TIME",ru:'Дело в том, что у меня мало времени.',tip:'пауза после «is»'},
 {en:"I used to live in a small town.",mark:"I USED to LIVE‿in‿a SMALL TOWN",ru:'Раньше я жил в маленьком городе.',tip:'live in a → [lɪvɪnə]'},
 {en:"Have you ever been to London?",mark:"Have you EV-er been to LON-don?",ru:'Ты когда-нибудь был в Лондоне?',tip:'been → слабое [bɪn]'},
 {en:"What's it like living there?",mark:"WHAT'S‿it LIKE LIV-ing THERE?",ru:'Каково там жить?',tip:"what's it → [wɒtsɪt]"},
 {en:"I'd rather stay at home tonight.",mark:"I'd RATH-er STAY‿at HOME to-NIGHT",ru:'Я бы лучше остался дома сегодня вечером.',tip:'stay‿at — связка через [j]'},
 {en:"Sorry, I didn't catch that.",mark:"SOR-ry, I DID-n't CATCH‿that",ru:'Извини, не расслышал.',tip:'didn\'t — [t] почти не слышно'},
 {en:"In my opinion, it's worth trying.",mark:"In my o-PIN-ion, it's WORTH TRY-ing",ru:'По-моему, стоит попробовать.',tip:'opinion — ударение на PIN'},
 {en:"I'm looking forward to meeting you.",mark:"I'm LOOK-ing FOR-ward to MEET-ing you",ru:'Жду встречи с тобой.',tip:'forward to → [fɔːwədtə]'},
 {en:"Let me think for a second.",mark:"LET me THINK for‿a SEC-ond",ru:'Дай подумать секунду.',tip:'фраза-«пауза»: говори спокойно'},
 {en:"I see your point, but I'm not sure.",mark:"I SEE your POINT, but I'm NOT SURE",ru:'Понимаю твою мысль, но не уверен.',tip:'ровный ритм ТА-та-ТА'}
];
/* Word stress: syllables + index of the stressed one. */
const STRESS_WORDS=[
 {w:'photograph',s:['pho','to','graph'],i:0},{w:'photographer',s:['pho','to','gra','pher'],i:1},{w:'photographic',s:['pho','to','gra','phic'],i:2},
 {w:'economy',s:['e','co','no','my'],i:1},{w:'economic',s:['e','co','no','mic'],i:2},{w:'develop',s:['de','ve','lop'],i:1},
 {w:'comfortable',s:['com','for','ta','ble'],i:0},{w:'interesting',s:['in','te','res','ting'],i:0},{w:'vegetable',s:['ve','ge','ta','ble'],i:0},
 {w:'hotel',s:['ho','tel'],i:1},{w:'opinion',s:['o','pi','nion'],i:1},{w:'communication',s:['com','mu','ni','ca','tion'],i:3},
 {w:'decide',s:['de','cide'],i:1},{w:'information',s:['in','for','ma','tion'],i:2},{w:'experience',s:['ex','pe','ri','ence'],i:1},
 {w:'necessary',s:['ne','ces','sa','ry'],i:0},{w:'technology',s:['tech','no','lo','gy'],i:1},{w:'event',s:['e','vent'],i:1}
];
/* Same spelling, different stress: noun/adjective first syllable, verb second. */
const STRESS_PAIRS=[
 {w:'record',noun:'REcord',verb:'reCORD',n:'She broke the world record.',v:'Can I record our call?'},
 {w:'present',noun:'PREsent',verb:'preSENT',n:'Thanks for the present!',v:'I have to present the project tomorrow.'},
 {w:'object',noun:'OBject',verb:'obJECT',n:'What is that strange object?',v:'Nobody will object to the plan.'},
 {w:'increase',noun:'INcrease',verb:'inCREASE',n:'There was an increase in prices.',v:'They want to increase prices.'},
 {w:'contract',noun:'CONtract',verb:'conTRACT',n:'I signed a new contract.',v:'Metal contracts in the cold.'},
 {w:'permit',noun:'PERmit',verb:'perMIT',n:'You need a parking permit.',v:'They don\'t permit photos here.'},
 {w:'project',noun:'PROject',verb:'proJECT',n:'It\'s a big project.',v:'We project growth next year.'},
 {w:'conflict',noun:'CONflict',verb:'conFLICT',n:'There\'s a conflict in the team.',v:'The two reports conflict.'},
 {w:'export',noun:'EXport',verb:'exPORT',n:'Oil is the main export.',v:'They export cars to Europe.'},
 {w:'progress',noun:'PROgress',verb:'proGRESS',n:'I can see real progress.',v:'Work will progress slowly.'}
];
/* Russian → English mini translations. a: accepted answers, trap: what usually goes wrong. */
const TRANSLATE=[
 {ru:'Я учу английский уже два года.',a:["I've been learning English for two years.","I have been learning English for two years."],trap:'Действие длится до сих пор → Present Perfect Continuous + for. Не «I learn English two years».',unit:9},
 {ru:'Раньше я жил в маленьком городе.',a:['I used to live in a small town.','I used to live in a small city.'],trap:'Прошлая привычка или состояние, которого больше нет → used to.',unit:18},
 {ru:'Я привык вставать рано.',a:["I'm used to getting up early.",'I am used to getting up early.',"I'm used to waking up early."],trap:'be used to + -ing = «привык». Не путать с used to (раньше).',unit:61},
 {ru:'Он сказал мне, что опоздает.',a:['He told me he would be late.','He told me that he would be late.',"He told me he'd be late."],trap:'tell somebody, say something. Время сдвигается: will → would.',unit:48},
 {ru:'Это зависит от погоды.',a:['It depends on the weather.'],trap:'depend ON, не «of» и не «from».',unit:null},
 {ru:'Я с тобой согласен.',a:['I agree with you.'],trap:'agree — глагол. Не «I am agree».',unit:null},
 {ru:'Сколько времени у тебя уходит на дорогу до работы?',a:['How long does it take you to get to work?','How long does it take you to get to the office?'],trap:'Готовая конструкция: How long does it take (you) to …?',unit:null},
 {ru:'Если бы у меня было больше времени, я бы путешествовал.',a:['If I had more time, I would travel.',"If I had more time, I'd travel.",'If I had more time I would travel more.'],trap:'Нереальное условие: if + Past Simple, would + глагол.',unit:38},
 {ru:'Мне нужно, чтобы ты мне помог.',a:['I need you to help me.'],trap:'need/want somebody TO do. Не «I need that you help me».',unit:55},
 {ru:'Я думаю о переезде за границу.',a:["I'm thinking of moving abroad.","I'm thinking about moving abroad.",'I am thinking of moving abroad.'],trap:'think of/about + -ing; abroad без предлога.',unit:62},
 {ru:'Я не могу себе позволить новую машину.',a:["I can't afford a new car.",'I cannot afford a new car.'],trap:'afford — без «myself».',unit:null},
 {ru:'Мы вчера обсуждали эту проблему.',a:['We discussed this problem yesterday.','We were discussing this problem yesterday.','We discussed the problem yesterday.'],trap:'discuss — без about.',unit:null},
 {ru:'Мне трудно говорить быстро.',a:["It's hard for me to speak fast.","I find it hard to speak fast.","It's difficult for me to speak quickly.","It's hard for me to speak quickly."],trap:'Не «For me is hard». Нужен формальный it: It\'s hard for me…',unit:null},
 {ru:'Жду не дождусь нашей встречи.',a:["I'm looking forward to meeting you.","I'm looking forward to seeing you.","I can't wait to see you."],trap:'look forward to + -ing: to здесь предлог.',unit:61},
 {ru:'Она спросила, где я работаю.',a:['She asked me where I worked.','She asked where I worked.','She asked me where I work.','She asked where I work.'],trap:'В косвенном вопросе прямой порядок слов: where I work, не «where do I work».',unit:50},
 {ru:'Я здесь живу с 2020 года.',a:["I've lived here since 2020.","I've been living here since 2020.",'I have lived here since 2020.'],trap:'since + момент начала → Present Perfect.',unit:12},
 {ru:'Ты когда-нибудь пробовал суши?',a:['Have you ever tried sushi?'],trap:'Опыт в жизни → Present Perfect с ever.',unit:8},
 {ru:'Я не знаю, что это значит.',a:["I don't know what it means.",'I do not know what it means.',"I don't know what this means."],trap:'Не «what does it mean» внутри предложения.',unit:50},
 {ru:'Мне стоило выйти пораньше.',a:['I should have left earlier.',"I should've left earlier."],trap:'Сожаление о прошлом: should have + V3.',unit:33},
 {ru:'Как долго ты здесь работаешь?',a:['How long have you been working here?','How long have you worked here?'],trap:'Не «How long do you work here» — это «сколько часов в день».',unit:11}
];
/* Typical errors of Russian speakers. re: detector for transcript analysis. */
const COMMON_ERRORS=[
 {wrong:'I am agree with you.',right:'I agree with you.',ru:'Я с тобой согласен.',cat:'verb',why:'agree — глагол, ему не нужен am.',re:'\\b(i|we|they|you)\\s+(am|are|\'m|\'re)\\s+agree'},
 {wrong:'He said me the truth.',right:'He told me the truth.',ru:'Он сказал мне правду.',cat:'word',why:'tell somebody; say something (to somebody).',re:'\\bsaid\\s+(me|him|her|us|them)\\b'},
 {wrong:'I have 30 years.',right:"I'm 30.",ru:'Мне 30 лет.',cat:'calque',why:'Возраст — через be: I\'m 30 (years old).',re:'\\bi\\s+have\\s+\\d+\\s+years'},
 {wrong:'It depends of the weather.',right:'It depends on the weather.',ru:'Это зависит от погоды.',cat:'prep',why:'depend on.',re:'\\bdepends?\\s+(of|from)\\b'},
 {wrong:"I'm living here since 2020.",right:"I've been living here since 2020.",ru:'Я живу здесь с 2020 года.',cat:'tense',why:'since/for до сих пор → Present Perfect (Continuous).',re:"\\b(i'm|i am)\\s+\\w+ing\\s+here\\s+since\\b"},
 {wrong:'Yesterday I have seen him.',right:'I saw him yesterday.',ru:'Я видел его вчера.',cat:'tense',why:'Конкретное время в прошлом → Past Simple.',re:'\\b(yesterday|last\\s+\\w+|ago)\\b[^.?!]*\\b(have|has)\\s+\\w+(ed|en)\\b'},
 {wrong:'How it works?',right:'How does it work?',ru:'Как это работает?',cat:'question',why:'В вопросе нужен вспомогательный глагол.',re:'^\\s*(how|where|what|why|when)\\s+(it|you|he|she|they|we)\\s+\\w+\\s*\\?'},
 {wrong:'Where you live?',right:'Where do you live?',ru:'Где ты живёшь?',cat:'question',why:'do/does перед подлежащим.',re:'\\bwhere\\s+you\\s+live\\b'},
 {wrong:'I very like it.',right:'I really like it.',ru:'Мне очень нравится.',cat:'order',why:'very не ставится перед глаголом: really like / like it very much.',re:'\\bvery\\s+(like|love|want|enjoy)\\b'},
 {wrong:'Explain me, please.',right:'Explain it to me, please.',ru:'Объясни мне, пожалуйста.',cat:'prep',why:'explain something TO somebody.',re:'\\bexplain\\s+me\\b'},
 {wrong:"I'm interesting in music.",right:"I'm interested in music.",ru:'Я интересуюсь музыкой.',cat:'word',why:'interested — что я чувствую; interesting — какой предмет.',re:"\\b(i'm|i am|we're|we are)\\s+interesting\\s+in\\b"},
 {wrong:'She is married with a doctor.',right:'She is married to a doctor.',ru:'Она замужем за врачом.',cat:'prep',why:'married to.',re:'\\bmarried\\s+with\\b'},
 {wrong:'I go to home.',right:'I go home.',ru:'Я иду домой.',cat:'prep',why:'home после глаголов движения — без to.',re:'\\b(go|went|come|came|get|got)\\s+to\\s+home\\b'},
 {wrong:'We discussed about the plan.',right:'We discussed the plan.',ru:'Мы обсудили план.',cat:'prep',why:'discuss — без about.',re:'\\bdiscuss(ed|ing)?\\s+about\\b'},
 {wrong:'I will call you when I will arrive.',right:"I'll call you when I arrive.",ru:'Я позвоню, когда приеду.',cat:'tense',why:'После when/if о будущем — Present Simple.',re:'\\b(when|if|as soon as)\\s+i\\s+will\\b'},
 {wrong:"I'm programmer.",right:"I'm a programmer.",ru:'Я программист.',cat:'article',why:'Профессия в единственном числе — с a/an.',re:"\\b(i'm|i am|he's|she's|he is|she is)\\s+(programmer|manager|developer|designer|teacher|doctor|engineer|student|lawyer)\\b"},
 {wrong:'The life is beautiful.',right:'Life is beautiful.',ru:'Жизнь прекрасна.',cat:'article',why:'Абстрактные понятия в общем смысле — без the.',re:'^\\s*the\\s+(life|love|money|nature|time)\\s+is\\b'},
 {wrong:'Can you give me some advices?',right:'Can you give me some advice?',ru:'Дашь мне пару советов?',cat:'word',why:'advice, information, news — неисчисляемые.',re:'\\b(advices|informations|knowledges|furnitures)\\b'},
 {wrong:"I don't know what does it mean.",right:"I don't know what it means.",ru:'Я не знаю, что это значит.',cat:'question',why:'Косвенный вопрос — прямой порядок слов.',re:"\\bknow\\s+(what|where|why|how)\\s+(does|do|did|is)\\s+\\w+"},
 {wrong:'The party was very funny.',right:'The party was really fun.',ru:'Вечеринка была очень весёлой.',cat:'word',why:'fun — приятно и весело; funny — смешно.',re:'\\b(party|trip|weekend|evening|day)\\s+was\\s+(very\\s+|so\\s+)?funny\\b'},
 {wrong:'I need to make my homework.',right:'I need to do my homework.',ru:'Мне нужно сделать домашку.',cat:'calque',why:'do homework / a job / exercise; make a decision / a mistake.',re:'\\bmake\\s+(my\\s+|the\\s+)?(homework|job|exercise|sport)\\b'},
 {wrong:'I listen music every day.',right:'I listen to music every day.',ru:'Я каждый день слушаю музыку.',cat:'prep',why:'listen TO.',re:'\\blisten(ed|ing)?\\s+(music|him|her|me|it|this|the)\\b'},
 {wrong:'He is more taller than me.',right:'He is taller than me.',ru:'Он выше меня.',cat:'word',why:'Либо -er, либо more — не вместе.',re:'\\bmore\\s+\\w+er\\s+than\\b'},
 {wrong:"I didn't went there.",right:"I didn't go there.",ru:'Я туда не ходил.',cat:'verb',why:'После did — начальная форма.',re:"\\b(didn't|did not|does not|doesn't)\\s+(went|saw|did|was|had|came|made|took)\\b"},
 {wrong:'How do you call it in English?',right:'What do you call it in English?',ru:'Как это называется по-английски?',cat:'calque',why:'«Как называется» → What do you call…',re:'\\bhow\\s+do\\s+you\\s+call\\b'}
];
const ERROR_CATS={tense:'Времена',article:'Артикли',prep:'Предлоги',order:'Порядок слов',question:'Вопросы',word:'Выбор слова',verb:'Формы глагола',calque:'Кальки с русского',filler:'Слова-паразиты',other:'Другое'};
const FILLERS=['um','uh','er','erm','like','you know','i mean','actually','basically','so','well','kind of','sort of'];
/* Saturday preparation: a two-minute story and questions for the partner. */
const STORY={
 parts:[
  {id:'open',title:'Начало',sec:15,hint:'Кто ты и о чём расскажешь.',frames:["So, a little bit about me: I'm … and I work as …","Let me tell you about my week.","I'd like to start with something that happened on …"]},
  {id:'main',title:'Главное',sec:45,hint:'Что произошло. Past Simple, конкретные детали.',frames:['On Tuesday I had to …','The funny thing was that …','I was really surprised when …']},
  {id:'feel',title:'Мнение и чувства',sec:30,hint:'Как ты к этому относишься и почему.',frames:['To be honest, I felt …','The thing is, I think …','It made me realise that …']},
  {id:'next',title:'Планы',sec:20,hint:'going to / will / I\'m planning to.',frames:["Next week I'm going to …","I'm planning to …","Hopefully, I'll …"]},
  {id:'close',title:'Передать слово',sec:10,hint:'Закончи и задай вопрос.',frames:['So, that was my week. What about you?','Anyway, enough about me. How was your week?']}
 ],
 linkers:['First of all','Then','After that','On top of that','The thing is','Anyway','To be honest','That\'s why','Long story short'],
 sample:"So, let me tell you about my week. It was quite busy, to be honest. On Tuesday I had a big meeting at work, and I had to present a new project. I was really nervous, because I don't often speak in front of people. The funny thing was that nobody asked difficult questions, and my boss said it went well. On top of that, I finally started cooking at home again. I made a soup on Wednesday, and it wasn't bad at all! The thing is, I think I need more routine in my life, and cooking helps. Next week I'm going to visit my parents, and hopefully I'll have some time to rest. So, that was my week. What about you?"
};
const QUESTIONS=[
 {g:'Разогрев',q:['Where are you from originally?','What do you do for a living?','How was your week?','Are you a morning person or a night owl?','What do you usually do at the weekend?','How long have you been learning languages?']},
 {g:'Глубже',q:['What do you like most about your job?','If you could live anywhere, where would you live?','What\'s the best trip you\'ve ever had?','What\'s something you\'ve changed your mind about?','What would you do if you didn\'t have to work?','What\'s it like living in your city?']},
 {g:'Подхватить ответ',q:['Really? How come?','What was that like?','Why do you think so?','Can you give me an example?','How did you feel about it?','And what happened next?']},
 {g:'Про язык',q:['How do you say … in English?','Is there a better way to say that?','Did I say that correctly?','What does … mean exactly?']}
];
const SURVIVAL=[['Let me think for a second.','Дай подумать.'],['How can I put it…','Как бы это сказать…'],["What's the word…","Как же это слово…"],['Sorry, could you say that again?','Повтори, пожалуйста.'],['Do you mean …?','Ты имеешь в виду …?'],["I'm not sure how to say this, but…",'Не знаю, как сказать, но…'],['In other words…','Другими словами…'],["That's a good question.",'Хороший вопрос.']];
const TALK_PHASES=[{t:'0–5',min:5,title:'Small talk',hint:'Как дела, погода, неделя'},{t:'5–15',min:10,title:'Твой рассказ',hint:'2 минуты + вопросы друг другу'},{t:'15–40',min:25,title:'Темы из вопросов',hint:'Слушай и подхватывай: How come? What was that like?'},{t:'40–55',min:15,title:'Мнения',hint:'Одна тема, где нужно объяснить свою позицию'},{t:'55–60',min:5,title:'Завершение',hint:'It was great talking to you! Same time next week?'}];
const WATCH_TIPS={good:[["I'm a bit of a night owl.",'целая фраза, сразу в разговор'],["It's not really my thing.",'универсальная, про любые вкусы'],['I ended up staying home.','живая конструкция end up + -ing']],bad:[['stubborn','одно слово без контекста'],["It's raining cats and dogs.",'книжная идиома, носители так почти не говорят'],['notwithstanding','редкое официальное слово']]};
const RESULTS=[
 {id:'w2',when:'Через 2 недели',date:'2026-12-08',items:['Упражнения Murphy и тексты произношу вслух по привычке, без долгих пауз.','Ставлю ударение в длинных словах осознанно и слышу свои ошибки в записи.','Состоялись два разговора по 30–45 минут.']},
 {id:'w4',when:'Через 4 недели',date:'2026-12-22',items:['Пересказываю текст на 200–300 слов по русскому плану почти без остановок.','В запасе 40–50 готовых фраз для рассказа и вопросов.','В разговоре реже ищу слово и строю вопросы сразу правильно.']},
 {id:'end',when:'К 31 декабря',date:'2026-12-31',items:['Рассказываю 2–3 минуты о работе, неделе или планах без подготовки.','Использую связки и фразы «выиграть время» вместо молчания.','Запись 31 декабря звучит заметно ровнее записи 29 ноября.']},
 {id:'how',when:'Как проверять',date:null,items:['Раз в 4 недели записываю рассказ о себе на 2–3 минуты и сравниваю с прошлым.','Считаю, сколько раз в разговоре запнулся на одном и том же месте.','Если за 3 недели не стало легче — добавляю урок с репетитором.']}
];
const JANUARY=[
 {g:'Тексты B1',items:[['The arm of Liberty','https://test-english.com/reading/b1/the-arm-of-liberty-reading-test/'],['Welcome to the home of the future','https://test-english.com/reading/b1/welcome-home-future/'],['Travel around Europe in 5 stops','https://test-english.com/reading/b1/travel-around-europe-in-5-stops-b1-english-reading-test/']]},
 {g:'Видео для shadowing, B1',items:[['Borough Market','https://test-english.com/listening/b1/borough-market-b1-english-listening-test/']]},
 {g:'Чуть сложнее, B1+',items:[['Fears and Phobias','https://test-english.com/listening/b1-b2/fears-and-phobias-b1-english-listening-test/'],['Air travel experiences','https://test-english.com/listening/b1-b2/air-travel-experiences-b1-english-listening-test/'],['Surviving in the jungle','https://test-english.com/listening/b1-b2/surviving-in-the-jungle/'],['The Ecocapsule','https://test-english.com/listening/b1-b2/the-ecocapsule/']]}
];
const PARTNERS=[['Tandem','https://www.tandem.net/'],['HelloTalk','https://www.hellotalk.com/'],['italki','https://www.italki.com/']];
const api={START,END,KINDS,SHORT,TYPES,MONO_TOPICS,DAYS,WEEKS,TALKS,PHRASES,METHODS,SHADOW_LINES,STRESS_WORDS,STRESS_PAIRS,TRANSLATE,COMMON_ERRORS,ERROR_CATS,FILLERS,STORY,QUESTIONS,SURVIVAL,TALK_PHASES,WATCH_TIPS,RESULTS,JANUARY,PARTNERS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EGIUSpeakData=api;
})(typeof window==='undefined'?globalThis:window);
