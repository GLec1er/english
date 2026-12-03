/* Speaking plan 24 Nov – 31 Dec 2026: days, task ids (compatible with the old tracker CSV), texts and phrases. */
(function(root){
'use strict';
const TYPES={
 "translate": {
  "kind": "translate",
  "name": "Back-translation, first pass",
  "how": "Read the text, work out the unknown words and write a 6–8 sentence retelling in Russian. Close the text, say it in English aloud, then compare with the original.",
  "gain": "building English sentences from a Russian thought"
 },
 "shadow": {
  "kind": "shadow",
  "name": "Shadowing",
  "how": "Pick a 3–4 minute chunk of the video. First repeat each phrase after the speaker with pauses, then speak along at the same time without stopping.",
  "gain": "smooth speech without choppy pauses"
 },
 "watch": {
  "kind": "watch",
  "name": "Watch: simple speech",
  "how": "Watch with English subtitles without stopping at every word. Then pick 2 phrases you could say yourself, say each aloud 3 times and add them to the Phrase bank.",
  "gain": "simple real speech by ear and ready-made phrases"
 },
 "monologue": {
  "kind": "talk",
  "name": "Talk on my own: 4-3-2",
  "how": "One topic, three non-stop rounds: 4 minutes, then the same in 3, then in 2. Faster and tighter each time. The app writes the text, counts words per minute and looks for typical mistakes in the last round.",
  "gain": "fluency: your own sentences, unprepared and against the clock"
 },
 "midTalk": {
  "kind": "talk",
  "name": "Wednesday conversation, 30 minutes",
  "how": "A short real conversation mid-week: 5 minutes of small talk, 20 minutes on one topic, 5 minutes asking your partner to correct 2–3 of your mistakes. The topic is one you’ve already covered in your 4-3-2 monologues.",
  "gain": "spontaneous speech twice a week, not once"
 },
 "murphy": {
  "kind": "grammar",
  "name": "Murphy",
  "how": "The next unit from where you stopped. Say the exercises aloud in full sentences, then make up 3–4 sentences of your own on the unit’s topic.",
  "gain": "grammar and speaking in full sentences"
 },
 "shadowScript": {
  "kind": "shadow",
  "name": "Shadowing, video with transcript",
  "how": "Do the test first. The transcript opens after your answers: take 3–4 minutes of the recording and repeat after the speaker with the text.",
  "gain": "talking about personal experience, natural pace"
 },
 "translateScript": {
  "kind": "translate",
  "name": "Back-translation from a transcript",
  "how": "The same video as for shadowing, but now we work with the transcript. Take one speaker’s lines (3–4 minutes), write a 6–8 sentence first-person retelling in Russian, close the transcript and say it in English aloud. Then compare with the original.",
  "gain": "real spoken English, not bookish phrases"
 },
 "prep": {
  "kind": "translate",
  "name": "Preparation",
  "how": "Retell the text of the week aloud from memory (third pass). Prepare a 2-minute story about yourself or your week and 5–7 questions for your partner. Take conversation-starter questions from the lesson linked below. Add 10 phrases of the week to the Phrase bank: from the text, the videos and the review.",
  "gain": "connected speech without leaning on a text"
 },
 "talk": {
  "kind": "talk",
  "name": "Conversation with a foreigner",
  "how": "A language exchange, a trial lesson with a tutor or a speaking club: a full hour. Turn on recording and tell your partner. Keep talking without stopping at every mistake. Try to use 5 phrases from the Phrase bank.",
  "gain": "real speaking and understanding your partner by ear"
 },
 "debrief": {
  "kind": "talk",
  "name": "Recording review",
  "how": "Get a transcript of the recording (automatic transcription in your call or recorder app) and paste it into the review on this page (or send it to Claude in chat with the word “review”). Write down 3 phrases where you stumbled. This is the first recording: we’ll compare your progress against it.",
  "gain": "finding your recurring mistakes"
 },
 "errors": {
  "kind": "repeat",
  "name": "Working through mistakes",
  "how": "Exercises from Sunday’s review: translate from Russian into English aloud, check against the key and repeat the sentences you got wrong. Then read aloud the Phrase bank phrases not yet marked as used. If there’s no review yet, the trainer gives you a deck of typical Russian speakers’ mistakes.",
  "gain": "your own recurring mistakes"
 },
 "repeatWeek": {
  "kind": "repeat",
  "name": "Last week’s review",
  "how": "Say last week’s text in English without opening the original: first from memory, then from your Russian retelling. Check against the original what you forgot. For the rest of the time, speak along with any video from past weeks.",
  "gain": "memory: phrases don’t fade after a week"
 },
 "shadowRepeat": {
  "kind": "shadow",
  "name": "Shadowing, review",
  "how": "Go back to the dialogues from the Make Appointments lesson, reading both roles, and say it again along with the speaker, this time without stopping.",
  "gain": "a dialogue in two roles"
 },
 "repeatAll": {
  "kind": "repeat",
  "name": "Text review",
  "how": "For each text: say it in English from memory, then compare with the original. Say whatever you forgot aloud once more.",
  "gain": "memory: the month’s phrases stay with you"
 },
 "final": {
  "kind": "talk",
  "name": "Final recording",
  "how": "Record 2–3 minutes about yourself or the month. Listen and compare with the first recording from 29 November: what got better, where you still stumble.",
  "gain": "visible progress over the month"
 },
 "january": {
  "kind": "talk",
  "name": "Choose materials for January",
  "how": "Open the For January section of the plan and choose texts and videos for the coming weeks.",
  "gain": "a plan for the next period"
 }
};
const DAYS=[{"date":"2026-11-24","tasks":[{"id":"w1-1124-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"]]},{"id":"w1-1124-2","type":"shadow","min":15,"links":[["https://www.engvid.com/how-to-speak-english-more-fluently-fluidly/","How to speak English more fluently & fluidly","Emma, Intermediate"]]},{"id":"w1-1124-3","type":"watch","min":10,"links":[["https://easy-languages.org/easy-english","Easy English: street interviews","real people speaking simply, English subtitles in every video"]]}]},
{"date":"2026-11-25","tasks":[{"id":"w1-1125-1","type":"murphy","min":40},{"id":"w1-1125-2","type":"shadow","min":15,"gain":"word stress and word meaning","links":[["https://www.engvid.com/word-stress/","How to sound like a native speaker: Word Stress*"]]},{"id":"w1-1125-3","type":"watch","min":10,"links":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","British English, clear speech; pick any video about speaking and phrases"]]}]},
{"date":"2026-11-26","tasks":[{"id":"w1-1126-1","type":"shadowScript","min":15,"links":[["https://test-english.com/listening/b1/stories-of-school-and-education-b1-english-listening-test/","Stories of school and education","B1, with transcript"]]},{"id":"w1-1126-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/stories-of-school-and-education-b1-english-listening-test/","Stories of school and education","B1, with transcript"]]},{"id":"w1-1126-3","type":"watch","min":10,"links":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","short episodes about one spoken phrase"]]}]},
{"date":"2026-11-27","tasks":[{"id":"w1-1127-1","type":"murphy","min":40,"how":"The next unit from where you stopped. Say the exercises aloud in full sentences, then make up 3–4 sentences of your own on the unit’s topic. At the end, retell aloud what you covered this week."},{"id":"w1-1127-2","type":"shadow","min":15,"gain":"stress shift: noun and verb","links":[["https://www.engvid.com/change-word-meanings-with-syllable-stress/","Change word meanings with SYLLABLE STRESS*"]]},{"id":"w1-1127-3","type":"watch","min":10,"links":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","American English, slow and clear; pick a video about spoken phrases"]]}]},
{"date":"2026-11-28","tasks":[{"id":"w1-1128-1","type":"prep","min":15,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"],["https://www.engvid.com/5-questions-to-get-the-conversation-going/","5 questions to get the conversation going!*"]]},{"id":"w1-1128-2","type":"watch","min":10,"links":[["https://learningenglish.voanews.com/","VOA Learning English","news in simple language at a slow pace, with text"]]}]},
{"date":"2026-11-29","tasks":[{"id":"w1-1129-1","type":"talk","min":60},{"id":"w1-1129-2","type":"debrief","min":15},{"id":"w1-1129-3","type":"watch","min":10,"links":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","American spoken English and intonation; pick a dialogue or a phrase breakdown"]]}]},
{"date":"2026-11-30","tasks":[{"id":"w2-1130-1","type":"murphy","min":40},{"id":"w2-1130-2","type":"shadow","min":15,"gain":"sentence stress and phrase meaning","links":[["https://www.engvid.com/sentence-stress-english/","How SENTENCE STRESS changes meaning in English*"]]},{"id":"w2-1130-3","type":"errors","min":15},{"id":"w2-1130-4","type":"watch","min":10,"links":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","six minutes, two hosts discuss a topic; a transcript is alongside"]]}]},
{"date":"2026-12-01","tasks":[{"id":"w2-1201-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w2-1201-2","type":"shadow","min":15,"gain":"vowels and the schwa sound","links":[["https://www.engvid.com/improve-your-accent-ipa-vowels/","Improve your accent: Introduction to the IPA and vowel sound training*"]]},{"id":"w2-1201-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: street interviews","real people speaking simply, English subtitles in every video"]]}]},
{"date":"2026-12-02","tasks":[{"id":"w2-1202-1","type":"murphy","min":40},{"id":"w2-1202-2","type":"midTalk","min":30}]},
{"date":"2026-12-03","tasks":[{"id":"w2-1203-1","type":"shadowScript","min":15,"gain":"talking about everyday life, linking words","links":[["https://test-english.com/listening/b1/how-do-you-travel-to-work-b1-english-listening-test/","How do you travel to work?","B1, with transcript"]]},{"id":"w2-1203-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/how-do-you-travel-to-work-b1-english-listening-test/","How do you travel to work?","B1, with transcript"]]},{"id":"w2-1203-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","short episodes about one spoken phrase"]]}]},
{"date":"2026-12-04","tasks":[{"id":"w2-1204-1","type":"murphy","min":40,"how":"The next unit from where you stopped. Say the exercises aloud in full sentences, then make up 3–4 sentences of your own on the unit’s topic. At the end, retell aloud what you covered this week."},{"id":"w2-1204-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"]]},{"id":"w2-1204-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","American English, slow and clear; pick a video about spoken phrases"]]}]},
{"date":"2026-12-05","tasks":[{"id":"w2-1205-1","type":"prep","min":15,"how":"Retell the text of the week aloud from memory (third pass). Prepare a 2-minute story about yourself or your week and 5–7 questions for your partner. Add 10 phrases of the week to the Phrase bank: from the text, the videos and the review.","links":[["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w2-1205-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","news in simple language at a slow pace, with text"]]}]},
{"date":"2026-12-06","tasks":[{"id":"w2-1206-1","type":"talk","min":60},{"id":"w2-1206-2","type":"debrief","min":15,"how":"Get a transcript of the recording (automatic transcription in your call or recorder app) and paste it into the review on this page (or send it to Claude in chat with the word “review”). Write down 3 phrases where you stumbled."},{"id":"w2-1206-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","American spoken English and intonation; pick a dialogue or a phrase breakdown"]]}]},
{"date":"2026-12-07","tasks":[{"id":"w3-1207-1","type":"murphy","min":40},{"id":"w3-1207-2","type":"shadow","min":15,"gain":"talking about the past and answering questions in the Past Simple","links":[["https://www.engvid.com/interactive-past-tense-english-speaking-practice/","Interactive PAST TENSE ENGLISH SPEAKING Practice","Alex, Intermediate"]]},{"id":"w3-1207-3","type":"errors","min":15},{"id":"w3-1207-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","six minutes, two hosts discuss a topic; a transcript is alongside"]]}]},
{"date":"2026-12-08","tasks":[{"id":"w3-1208-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"]]},{"id":"w3-1208-2","type":"shadow","min":15,"gain":"phrasal verbs in real speech","links":[["https://www.engvid.com/15-minutes-of-english-speaking-practice-phrasal-verbs/","15 Minutes of English Speaking Practice: Phrasal Verbs","Alex, Intermediate"]]},{"id":"w3-1208-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: street interviews","real people speaking simply, English subtitles in every video"]]}]},
{"date":"2026-12-09","tasks":[{"id":"w3-1209-1","type":"murphy","min":40},{"id":"w3-1209-2","type":"midTalk","min":30}]},
{"date":"2026-12-10","tasks":[{"id":"w3-1210-1","type":"shadowScript","min":15,"gain":"talking about personal experience with past tenses","links":[["https://test-english.com/listening/b1/talking-about-money-b1-english-listening-test/","Talking About Money","B1, with transcript"]]},{"id":"w3-1210-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/talking-about-money-b1-english-listening-test/","Talking About Money","B1, with transcript"]]},{"id":"w3-1210-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","short episodes about one spoken phrase"]]}]},
{"date":"2026-12-11","tasks":[{"id":"w3-1211-1","type":"murphy","min":40,"how":"The next unit from where you stopped. Say the exercises aloud in full sentences, then make up 3–4 sentences of your own on the unit’s topic. At the end, retell aloud what you covered this week."},{"id":"w3-1211-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w3-1211-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","American English, slow and clear; pick a video about spoken phrases"]]}]},
{"date":"2026-12-12","tasks":[{"id":"w3-1212-1","type":"prep","min":15,"how":"Retell the text of the week aloud from memory (third pass). Prepare a 2-minute story about yourself or your week and 5–7 questions for your partner. Add 10 phrases of the week to the Phrase bank: from the text, the videos and the review.","links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"]]},{"id":"w3-1212-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","news in simple language at a slow pace, with text"]]}]},
{"date":"2026-12-13","tasks":[{"id":"w3-1213-1","type":"talk","min":60},{"id":"w3-1213-2","type":"debrief","min":15,"how":"Get a transcript of the recording (automatic transcription in your call or recorder app) and paste it into the review on this page (or send it to Claude in chat with the word “review”). Write down 3 phrases where you stumbled."},{"id":"w3-1213-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","American spoken English and intonation; pick a dialogue or a phrase breakdown"]]}]},
{"date":"2026-12-14","tasks":[{"id":"w4-1214-1","type":"murphy","min":40},{"id":"w4-1214-2","type":"shadow","min":15,"gain":"20 question types: requests, offers, checking","links":[["https://www.engvid.com/ask-perfect-english-questions-20-forms-you-should-know/","Ask Perfect English Questions: 20 Forms You Should Know","Alex, Intermediate"]]},{"id":"w4-1214-3","type":"errors","min":15},{"id":"w4-1214-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","six minutes, two hosts discuss a topic; a transcript is alongside"]]}]},
{"date":"2026-12-15","tasks":[{"id":"w4-1215-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w4-1215-2","type":"shadow","min":15,"gain":"polite questions: Could you tell me where…","links":[["https://www.engvid.com/conversational-english-embedded-questions/","Conversational English: What are Embedded Questions?*"]]},{"id":"w4-1215-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: street interviews","real people speaking simply, English subtitles in every video"]]}]},
{"date":"2026-12-16","tasks":[{"id":"w4-1216-1","type":"murphy","min":40},{"id":"w4-1216-2","type":"midTalk","min":30}]},
{"date":"2026-12-17","tasks":[{"id":"w4-1217-1","type":"shadowScript","min":15,"gain":"talking about habits and giving advice","links":[["https://test-english.com/listening/b1/how-do-you-keep-fit-b1-english-listening-test/","How do you keep fit?","B1, with transcript"]]},{"id":"w4-1217-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1/how-do-you-keep-fit-b1-english-listening-test/","How do you keep fit?","B1, with transcript"]]},{"id":"w4-1217-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","short episodes about one spoken phrase"]]}]},
{"date":"2026-12-18","tasks":[{"id":"w4-1218-1","type":"murphy","min":40,"how":"The next unit from where you stopped. Say the exercises aloud in full sentences, then make up 3–4 sentences of your own on the unit’s topic. At the end, retell aloud what you covered this week."},{"id":"w4-1218-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"]]},{"id":"w4-1218-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","American English, slow and clear; pick a video about spoken phrases"]]}]},
{"date":"2026-12-19","tasks":[{"id":"w4-1219-1","type":"prep","min":15,"how":"Retell the text of the week aloud from memory (third pass). Prepare a 2-minute story about yourself or your week and 5–7 questions for your partner. Add 10 phrases of the week to the Phrase bank: from the text, the videos and the review.","links":[["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w4-1219-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","news in simple language at a slow pace, with text"]]}]},
{"date":"2026-12-20","tasks":[{"id":"w4-1220-1","type":"talk","min":60},{"id":"w4-1220-2","type":"debrief","min":15,"how":"Get a transcript of the recording (automatic transcription in your call or recorder app) and paste it into the review on this page (or send it to Claude in chat with the word “review”). Write down 3 phrases where you stumbled."},{"id":"w4-1220-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","American spoken English and intonation; pick a dialogue or a phrase breakdown"]]}]},
{"date":"2026-12-21","tasks":[{"id":"w5-1221-1","type":"murphy","min":40},{"id":"w5-1221-2","type":"shadow","min":15,"gain":"pause phrases instead of silence","links":[["https://www.engvid.com/sound-more-fluent-in-english-hesitation-devices/","Sound more fluent in English: Hesitation devices*"]]},{"id":"w5-1221-3","type":"errors","min":15},{"id":"w5-1221-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","six minutes, two hosts discuss a topic; a transcript is alongside"]]}]},
{"date":"2026-12-22","tasks":[{"id":"w5-1222-1","type":"translate","min":30,"links":[["https://test-english.com/reading/b1-b2/world-walker-reading-test/","World walker","B1+"]]},{"id":"w5-1222-2","type":"shadow","min":15,"gain":"links between topics: by the way, speaking of","links":[["https://www.engvid.com/conversation-skills-3-expressions/","Improve your conversation skills with 3 expressions*"]]},{"id":"w5-1222-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: street interviews","real people speaking simply, English subtitles in every video"]]}]},
{"date":"2026-12-23","tasks":[{"id":"w5-1223-1","type":"murphy","min":40},{"id":"w5-1223-2","type":"midTalk","min":30}]},
{"date":"2026-12-24","tasks":[{"id":"w5-1224-1","type":"shadowScript","min":15,"gain":"talking about living abroad","links":[["https://test-english.com/listening/b1-b2/culture-shock-living-abroad-b1-english-listening-test/","Culture shock: Living abroad","B1+, with transcript"]]},{"id":"w5-1224-2","type":"translateScript","min":25,"links":[["https://test-english.com/listening/b1-b2/culture-shock-living-abroad-b1-english-listening-test/","Culture shock: Living abroad","B1+, with transcript"]]},{"id":"w5-1224-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","short episodes about one spoken phrase"]]}]},
{"date":"2026-12-25","tasks":[{"id":"w5-1225-1","type":"murphy","min":40,"how":"The next unit from where you stopped. Say the exercises aloud in full sentences, then make up 3–4 sentences of your own on the unit’s topic. At the end, retell aloud what you covered this week."},{"id":"w5-1225-2","type":"repeatWeek","min":15,"links":[["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w5-1225-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Speak+English+with+Vanessa","Speak English with Vanessa","American English, slow and clear; pick a video about spoken phrases"]]}]},
{"date":"2026-12-26","tasks":[{"id":"w5-1226-1","type":"prep","min":15,"how":"Retell the text of the week aloud from memory (third pass). Prepare a 2-minute story about yourself or your week and 5–7 questions for your partner. Add 10 phrases of the week to the Phrase bank: from the text, the videos and the review.","links":[["https://test-english.com/reading/b1-b2/world-walker-reading-test/","World walker","B1+"]]},{"id":"w5-1226-2","type":"monologue","min":10,"optional":[["https://learningenglish.voanews.com/","VOA Learning English","news in simple language at a slow pace, with text"]]}]},
{"date":"2026-12-27","tasks":[{"id":"w5-1227-1","type":"talk","min":60},{"id":"w5-1227-2","type":"debrief","min":15,"how":"Get a transcript of the recording (automatic transcription in your call or recorder app) and paste it into the review on this page (or send it to Claude in chat with the word “review”). Write down 3 phrases where you stumbled."},{"id":"w5-1227-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=Rachel's+English+conversation","Rachel's English","American spoken English and intonation; pick a dialogue or a phrase breakdown"]]}]},
{"date":"2026-12-28","tasks":[{"id":"w6-1228-1","type":"murphy","min":40},{"id":"w6-1228-2","type":"repeatAll","min":15,"links":[["https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/","Learning English Forum. Your answer!","B1"],["https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/","A town that lives in one building","B1"]]},{"id":"w6-1228-3","type":"errors","min":15},{"id":"w6-1228-4","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/6-minute-english","BBC 6 Minute English","six minutes, two hosts discuss a topic; a transcript is alongside"]]}]},
{"date":"2026-12-29","tasks":[{"id":"w6-1229-1","type":"repeatAll","min":15,"links":[["https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/","Underwater search for lost love","B1"],["https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/","How sleep transformed professional football","B1"]]},{"id":"w6-1229-2","type":"shadowRepeat","min":15,"how":"Go back to your favourite video of the month and speak along with it again, this time without stopping.","gain":"phrases that already come out right"},{"id":"w6-1229-3","type":"monologue","min":10,"optional":[["https://easy-languages.org/easy-english","Easy English: street interviews","real people speaking simply, English subtitles in every video"]]}]},
{"date":"2026-12-30","tasks":[{"id":"w6-1230-1","type":"murphy","min":40},{"id":"w6-1230-2","type":"repeatAll","min":15,"links":[["https://test-english.com/reading/b1-b2/world-walker-reading-test/","World walker","B1+"]]},{"id":"w6-1230-3","type":"monologue","min":10,"optional":[["https://www.youtube.com/results?search_query=English+with+Lucy+speaking","English with Lucy","British English, clear speech; pick any video about speaking and phrases"]]}]},
{"date":"2026-12-31","tasks":[{"id":"w6-1231-1","type":"final","min":20},{"id":"w6-1231-2","type":"january","min":10},{"id":"w6-1231-3","type":"monologue","min":10,"optional":[["https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak","The English We Speak","short episodes about one spoken phrase"]]}]}];
const START='2026-11-24',END='2026-12-31';
const KINDS={
 grammar:{label:'Grammar',short:'Murphy'},
 translate:{label:'Back-translation',short:'Translation'},
 shadow:{label:'Shadowing',short:'Shadowing'},
 repeat:{label:'Review',short:'Review'},
 talk:{label:'Conversation and recording',short:'Conversation'},
 watch:{label:'Simple video',short:'Watch'}
};
const SHORT={translate:'Translation',translateScript:'Video translation',shadow:'Shadowing',shadowScript:'Shadowing',shadowRepeat:'Shadowing',watch:'Watch',monologue:'Monologue 4-3-2',midTalk:'Conversation 30′',murphy:'Murphy',prep:'Text ×3',talk:'Conversation',debrief:'Review',errors:'Mistakes',repeatWeek:'Review',repeatAll:'Review',final:'Final rec.',january:'For January'};
const WEEKS=[
 {n:1,from:'2026-11-23',to:'2026-11-29',title:'Learning English Forum. Your answer!',url:'https://test-english.com/reading/b1/learning-english-forum-your-answer-reading-test/',lvl:'B1',tue:'2026-11-24',thu:'2026-11-26',video:{title:'Stories of school and education',url:'https://test-english.com/listening/b1/stories-of-school-and-education-b1-english-listening-test/'},sat:'2026-11-28',fri:'2026-12-04',final:'2026-12-28'},
 {n:2,from:'2026-11-30',to:'2026-12-06',title:'A town that lives in one building',url:'https://test-english.com/reading/b1/a-town-that-lives-in-one-building-b1-english-reading/',lvl:'B1',tue:'2026-12-01',thu:'2026-12-03',video:{title:'How do you travel to work?',url:'https://test-english.com/listening/b1/how-do-you-travel-to-work-b1-english-listening-test/'},sat:'2026-12-05',fri:'2026-12-11',final:'2026-12-28'},
 {n:3,from:'2026-12-07',to:'2026-12-13',title:'Underwater search for lost love',url:'https://test-english.com/reading/b1/underwater-search-for-lost-love-b1-english-reading-test/',lvl:'B1',tue:'2026-12-08',thu:'2026-12-10',video:{title:'Talking About Money',url:'https://test-english.com/listening/b1/talking-about-money-b1-english-listening-test/'},sat:'2026-12-12',fri:'2026-12-18',final:'2026-12-29'},
 {n:4,from:'2026-12-14',to:'2026-12-20',title:'How sleep transformed professional football',url:'https://test-english.com/reading/b1/how-sleep-transformed-professional-football-reading-test/',lvl:'B1',tue:'2026-12-15',thu:'2026-12-17',video:{title:'How do you keep fit?',url:'https://test-english.com/listening/b1/how-do-you-keep-fit-b1-english-listening-test/'},sat:'2026-12-19',fri:'2026-12-25',final:'2026-12-29'},
 {n:5,from:'2026-12-21',to:'2026-12-27',title:'World walker',url:'https://test-english.com/reading/b1-b2/world-walker-reading-test/',lvl:'B1+',tue:'2026-12-22',thu:'2026-12-24',video:{title:'Culture shock: Living abroad',url:'https://test-english.com/listening/b1-b2/culture-shock-living-abroad-b1-english-listening-test/'},sat:'2026-12-26',fri:null,final:'2026-12-30'},
 {n:6,from:'2026-12-28',to:'2026-12-31',title:'Results',final:null}
];
const TALKS=['2026-11-29','2026-12-06','2026-12-13','2026-12-20','2026-12-27'];
const PHRASES=[["Let me think for a second.","Дай подумать секунду."],["That's a good question.","Хороший вопрос."],["What I mean is…","Я имею в виду…"],["Could you say that again, please?","Можешь повторить, пожалуйста?"],["Sorry, I didn't catch that.","Извини, я не расслышал."],["I'm not sure I follow you.","Не уверен, что понимаю тебя."],["To be honest, I'd rather stay at home.","Честно говоря, я бы лучше остался дома."],["It depends on the situation.","Зависит от ситуации."],["As far as I know, …","Насколько я знаю, …"],["How do you say it in English?","Как это сказать по-английски?"],["I used to do it, but now I don't.","Раньше я так делал, а теперь нет."],["It's not a big deal.","Ничего страшного."],["I'm looking forward to it.","Жду с нетерпением."],["What do you do for a living?","Чем ты зарабатываешь на жизнь?"],["I couldn't agree more.","Полностью согласен."],["I see your point, but…","Понимаю твою мысль, но…"],["Let's get back to the topic.","Давай вернёмся к теме."],["I'm really into hiking.","Я очень увлекаюсь походами."],["It took me ages to get used to it.","Мне понадобилась вечность, чтобы привыкнуть."],["In my opinion, it's worth trying.","По-моему, стоит попробовать."],["What about you?","А ты?"],["That makes sense.","Логично. / Понятно."],["Have you ever been to London?","Ты когда-нибудь был в Лондоне?"],["The thing is, …","Дело в том, что…"],["By the way, …","Кстати, …"],["It's on the tip of my tongue.","Вертится на языке."],["I'm trying to get better at speaking.","Я стараюсь лучше говорить."],["Anyway, …","В общем, …"],["Do you mind if I ask you something?","Не против, если я кое-что спрошу?"],["What's it like living there?","Каково там жить?"],["I've never thought about it that way.","Никогда не думал об этом так."],["Sounds great!","Звучит отлично!"],["I'm running a bit late.","Я немного опаздываю."],["It was a long day, to be fair.","Если честно, день был длинный."],["I'd like to talk about my work.","Я бы хотел рассказать о своей работе."],["Correct me if I'm wrong.","Поправь меня, если я ошибаюсь."]];

/* Methods: why, steps, traps, how to make it harder or lighter. diagram = id of an inline visual in the UI. */
const METHODS={
 translate:{title:'Back-translation',diagram:'cycle',
  why:'You’re not memorising the text — you’re training the key conversation skill: quickly turning a Russian thought into an English sentence. Comparing with the original shows the gap between “how I’d say it” and “how native speakers say it”.',
  steps:[['Read and work it out','Read the whole text. Write down 5–7 unknown words together with the words around them: not “hire” but “hire a new manager”.'],['Retell it in Russian','6–8 sentences in your own words, not word for word. The Russian retelling is your prompt: you speak from it later.'],['Say it in English aloud','Close the original. Speak from the Russian retelling without stopping. Don’t know a word? Describe it in other words.'],['Compare and find the difference','Open the original. Mark 3 places where the native speaker said it differently: another tense, preposition, word order, a set phrase.']],
  traps:['Translating every Russian word literally. Go for the meaning of the whole sentence.','Writing English text instead of speaking. You only write the Russian retelling.','Stopping at every doubt. Say it to the end first, fix it later.'],
  harder:'Say the retelling twice: the second time 30% faster and with one new linker (however, on top of that, that\'s why).',
  lighter:'No energy for the whole text? Take one paragraph, but do all four steps.',
  example:{original:'Last year I decided to learn to cook. At first I burnt almost everything, but I didn\'t give up. Now I cook for my friends every Friday.',
   ru:'В прошлом году решил научиться готовить. Сначала почти всё сжигал, но не сдался. Теперь каждую пятницу готовлю для друзей.',
   attempt:'Last year I decided to learn cooking. In the beginning I burned almost all, but I didn\'t give up. Now I\'m cooking for my friends every Friday.',
   notes:[['learn cooking','learn to cook','both are possible; “learn to + verb” sounds more natural'],['almost all','almost everything','“all” without a noun sounds bookish; «всё» = everything'],['I\'m cooking every Friday','I cook every Friday','a habit, a regular action — Present Simple, not Continuous']]}},
 shadow:{title:'Shadowing',diagram:'lanes',
  why:'You’re copying not words but the music of speech: stress, linking, pauses. Your mouth gets used to English rhythm, and your speech stops sounding choppy, one word at a time.',
  steps:[['Listen without text','The first time, just listen to a 3–4 minute chunk. Notice where the speaker speeds up and where they pause.'],['Echo: repeat after a pause','Pause after each phrase and repeat it, copying the intonation, even exaggerating it.'],['Overlap with text','Turn on subtitles or the transcript and speak at the same time as the speaker, looking at the text.'],['Shadow without text','Speak with the speaker, half a word behind, without text and without stopping.']],
  traps:['Speaking flatly, without stress. Hitting the rhythm matters more than every word.','Taking too long a chunk. Better 2 minutes five times than 10 minutes once.','Whispering. Speak at full voice — otherwise the muscles don’t get trained.'],
  harder:'Record yourself at step three and compare with the original: where did you lose the rhythm?',
  lighter:'Just the Echo step on 10 phrases already helps.'},
 grammar:{title:'Murphy',diagram:'murphy',
  why:'Grammar becomes yours when you say it aloud about your own life. The book exercises are the warm-up; your own sentences are the workout.',
  steps:[['Book','The unit’s rule and exercises in Murphy. Say every exercise aloud as a full sentence.'],['Trainer','The unit’s tasks in Grammar in Use: choice, form, translation, writing, listening.'],['Exam','13 tasks with no hints; 80% or more closes the unit.'],['Your own words','3–4 sentences of your own on the unit’s topic: about yourself, work, yesterday. Say them aloud and write them down.']],
  traps:['Doing the exercises silently.','Writing your sentences about “Tom and Mary”. Only about yourself — that’s how grammar gets tied to real thoughts.'],
  harder:'Talk for 30 seconds on the unit’s topic without preparation and record it.',
  lighter:'Familiar unit? Do the exercises aloud and the exam, nothing extra.'},
 repeat:{title:'Review',diagram:'curve',
  why:'After a week the text is almost forgotten — the perfect moment to recall it. Every such effort locks the phrases in for longer.',
  steps:[['From memory','Say the text in English without opening anything. As much as you can.'],['From the Russian retelling','Open your Russian retelling and say the text from it once more.'],['Comparison','Open the original. Whatever you forgot is a weak spot.'],['Weak spots aloud','Say each weak spot 3 times in a sentence of your own.']],
  traps:['Opening the original straight away. First an honest attempt from memory.'],
  harder:'Retell the text as another person or in the past tense.',
  lighter:'Only steps 1 and 3.'},
 watch:{title:'Watch every day',diagram:'chunks',
  why:'10 minutes of simple real speech a day trains your ear to real pace. And 2 phrases from each video make 60 ready-made phrases a month.',
  steps:[['Watch with English subtitles','Don’t stop at every word: meaning comes first.'],['Catch 2 phrases','Whole phrases you could say yourself. Not single words.'],['Say it 3 times','Each phrase aloud three times, copying the intonation.'],['Into the phrase bank','Save both phrases with a translation — they’ll go into review.']],
  traps:['Writing down rare idioms. Take what you’ll need in a conversation tomorrow.','Stopping the video for every word.'],
  harder:'Retell the video aloud in 30 seconds.',
  lighter:'One phrase instead of two, but always aloud.'},
 monologue:{title:'Monologue 4-3-2',diagram:'fluency',
  why:'One conversation a week is too little for fluency. 4-3-2 gives you 9 minutes of your own speech every day: in round one you search for words, in round two you already know what to say, in round three you speak fast and smoothly. Fluency grows precisely from repeating your own content under time pressure.',
  steps:[['Choose a topic and think for 20 seconds','Don’t write a text. 3 key words at most.'],['Round 1 · 4 minutes','Talk without stopping. Don’t know a word? Go around it with other words.'],['Round 2 · 3 minutes','The same content, but shorter and faster. Drop the pauses and extra “um”s.'],['Round 3 · 2 minutes','The tightest version. The app analyses it: words per minute, fillers, mistakes.'],['One mistake into the deck','Add the mistake you found to the deck: it comes back as a card on Monday.']],
  traps:['Stopping and starting the sentence over. Correct yourself on the go: “I go… I went there”.','Changing the topic between rounds. The point is to say the same thing three times.','Reading from notes. Key words — yes; sentences — no.'],
  harder:'In round three, add two linkers: on top of that, that\'s why, the thing is.',
  lighter:'Rounds of 2-1-1 minutes — but all three, aloud.'},
 talk:{title:'Conversation with a foreigner',diagram:'talk',
  why:'Only real conversation teaches you not to fear pauses, to ask again and to keep going. The recording turns an hour of talk into a personal mistake list.',
  steps:[['Preparation','A 2-minute story about yourself or your week and 5–7 questions for your partner.'],['Conversation','An hour, recorded. Don’t stop at mistakes; use 5 phrases from the bank.'],['Review','Transcript → 3–5 recurring mistakes → a list with corrections.'],['Practice','15 minutes on Monday: you translate your mistakes from Russian aloud until they come out right.']],
  traps:['Waiting until you “know enough”. At B1 you already have enough words for 30 minutes of conversation.','Going silent when you don’t know a word. Use phrases to buy time.'],
  harder:'Pick a topic where you need to argue and explain your opinion.',
  lighter:'30 minutes instead of an hour — but recorded.'}
};

/* Shadowing lines: stressed syllables in CAPS, ‿ = linking. */
/* Topics for the daily 4-3-2 monologue: everyday B1 situations, each with a grammar hook and prompts. */
const MONO_TOPICS=[
 {en:'My typical working day',ru:'My usual working day',hook:'Present Simple + always / usually / hardly ever',q:['When does it start?','What takes most of your time?','What do you like and not like about it?']},
 {en:'The last weekend',ru:'Last weekend',hook:'Past Simple, ended up + -ing',q:['Where were you?','What went well?','What would you do differently?']},
 {en:'A trip I remember',ru:'A trip I remember',hook:'Past Simple vs Past Continuous',q:['Where and when?','What was happening when something unexpected happened?','Would you go again?']},
 {en:'Something I have been learning',ru:'What I’ve been learning lately',hook:'Present Perfect Continuous: I have been learning…',q:['How long?','What is hard?','What has changed?']},
 {en:'My plans for the New Year holidays',ru:'Plans for the New Year holidays',hook:'going to / Present Continuous for plans',q:['Who will you see?','What are you going to do?','What are you not going to do?']},
 {en:'A person who influenced me',ru:'A person who influenced me',hook:'used to, would',q:['Who is it?','What did they use to say?','How did they change you?']},
 {en:'My home town',ru:'My home town',hook:'there is / there are, comparatives',q:['What is it like?','How has it changed?','Would you recommend it?']},
 {en:'Technology I can\'t live without',ru:'A gadget I can’t live without',hook:'can / could / be able to',q:['What is it?','What could you do without it?','Any downsides?']},
 {en:'A problem at work and how I solved it',ru:'A problem at work and how I solved it',hook:'Past Simple + so / because / that\'s why',q:['What went wrong?','What did you try?','What did you learn?']},
 {en:'Food I love and hate',ru:'Food I love and hate',hook:'like + -ing, I\'m (not) into…',q:['What do you usually eat?','What can you cook?','What would you never eat?']},
 {en:'If I had a free month',ru:'If I had a free month',hook:'Second Conditional: If I had…, I would…',q:['Where would you go?','What would you learn?','Who would you spend it with?']},
 {en:'Advice for someone who starts learning English',ru:'Advice for someone starting to learn English',hook:'should / had better / If I were you',q:['What works?','What is a waste of time?','What do you wish you had known?']},
 {en:'A film or series I watched recently',ru:'A film or series I watched recently',hook:'Present Simple for plot, it\'s about…',q:['What is it about?','Who is your favourite character?','Would you recommend it?']},
 {en:'How my life has changed in five years',ru:'How life has changed in five years',hook:'Present Perfect: I have moved / started / stopped',q:['Work?','Habits?','What has stayed the same?']},
 {en:'My ideal weekend',ru:'My perfect day off',hook:'would + verb, I\'d rather…',q:['Morning?','Afternoon?','Evening?']},
 {en:'Something I am proud of',ru:'What I’m proud of',hook:'managed to, it took me…',q:['What did you do?','What was hard?','How did it feel?']},
 {en:'Remote work: pros and cons',ru:'Remote work: pros and cons',hook:'On the one hand… on the other hand…',q:['What do you like?','What do you miss?','What is your choice?']},
 {en:'A habit I want to change',ru:'A habit I want to change',hook:'I keep + -ing, I\'m trying to…',q:['What is it?','Why is it hard?','What is your plan?']},
 {en:'The best gift I have ever received',ru:'The best present I’ve ever had',hook:'Present Perfect with ever + Past Simple details',q:['What was it?','Who gave it?','Why was it special?']},
 {en:'How I would explain my job to a child',ru:'How to explain my job to a child',hook:'simple words, it\'s like…',q:['What do you do?','Why is it useful?','What is the fun part?']},
 {en:'A difficult decision I made',ru:'A difficult decision',hook:'had to, decided to, in the end',q:['What were the options?','What did you choose?','Do you regret it?']},
 {en:'What I usually do in December',ru:'What I usually do in December',hook:'Present Simple + time expressions',q:['Work?','Traditions?','What is different this year?']}
];
const SHADOW_LINES=[
 {en:"I've been learning English for a while.",mark:"I've been LEARN-ing ENG-lish for‿a WHILE",ru:'Я учу английский уже какое-то время.',tip:'“for a” links into [fərə]'},
 {en:"What do you do for a living?",mark:"WHAT d'you DO for‿a LIV-ing?",ru:'Чем ты зарабатываешь на жизнь?',tip:'do you → [dʒə]'},
 {en:"It depends on the situation.",mark:"It de-PENDS‿on the sit-u-A-tion",ru:'Зависит от ситуации.',tip:'depends‿on — no pause'},
 {en:"I'm trying to get better at speaking.",mark:"I'm TRY-ing to get BET-ter‿at SPEAK-ing",ru:'Стараюсь лучше говорить.',tip:'to → weak form [tə]'},
 {en:"Could you say that again, please?",mark:"COULD you SAY that‿a-GAIN, PLEASE?",ru:'Можешь повторить, пожалуйста?',tip:'rising intonation at the end'},
 {en:"It took me ages to get used to it.",mark:"It TOOK me AG-es to get USED to‿it",ru:'Мне понадобилась вечность, чтобы привыкнуть.',tip:'used to → [juːstə]'},
 {en:"The thing is, I don't have much time.",mark:"The THING is, I DON'T have MUCH TIME",ru:'Дело в том, что у меня мало времени.',tip:'pause after “is”'},
 {en:"I used to live in a small town.",mark:"I USED to LIVE‿in‿a SMALL TOWN",ru:'Раньше я жил в маленьком городе.',tip:'live in a → [lɪvɪnə]'},
 {en:"Have you ever been to London?",mark:"Have you EV-er been to LON-don?",ru:'Ты когда-нибудь был в Лондоне?',tip:'been → weak [bɪn]'},
 {en:"What's it like living there?",mark:"WHAT'S‿it LIKE LIV-ing THERE?",ru:'Каково там жить?',tip:"what's it → [wɒtsɪt]"},
 {en:"I'd rather stay at home tonight.",mark:"I'd RATH-er STAY‿at HOME to-NIGHT",ru:'Я бы лучше остался дома сегодня вечером.',tip:'stay‿at — linked with [j]'},
 {en:"Sorry, I didn't catch that.",mark:"SOR-ry, I DID-n't CATCH‿that",ru:'Извини, не расслышал.',tip:'didn\'t — the [t] is barely heard'},
 {en:"In my opinion, it's worth trying.",mark:"In my o-PIN-ion, it's WORTH TRY-ing",ru:'По-моему, стоит попробовать.',tip:'opinion — stress on PIN'},
 {en:"I'm looking forward to meeting you.",mark:"I'm LOOK-ing FOR-ward to MEET-ing you",ru:'Жду встречи с тобой.',tip:'forward to → [fɔːwədtə]'},
 {en:"Let me think for a second.",mark:"LET me THINK for‿a SEC-ond",ru:'Дай подумать секунду.',tip:'a pause phrase: say it calmly'},
 {en:"I see your point, but I'm not sure.",mark:"I SEE your POINT, but I'm NOT SURE",ru:'Понимаю твою мысль, но не уверен.',tip:'steady rhythm DA-da-DA'}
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
const ERROR_CATS={tense:'Tenses',article:'Articles',prep:'Prepositions',order:'Word order',question:'Questions',word:'Word choice',verb:'Verb forms',calque:'Calques from Russian',filler:'Filler words',other:'Other'};
const FILLERS=['um','uh','er','erm','like','you know','i mean','actually','basically','so','well','kind of','sort of'];
/* Saturday preparation: a two-minute story and questions for the partner. */
const STORY={
 parts:[
  {id:'open',title:'Opening',sec:15,hint:'Who you are and what you’ll talk about.',frames:["So, a little bit about me: I'm … and I work as …","Let me tell you about my week.","I'd like to start with something that happened on …"]},
  {id:'main',title:'Main point',sec:45,hint:'What happened. Past Simple, concrete details.',frames:['On Tuesday I had to …','The funny thing was that …','I was really surprised when …']},
  {id:'feel',title:'Opinion and feelings',sec:30,hint:'How you feel about it and why.',frames:['To be honest, I felt …','The thing is, I think …','It made me realise that …']},
  {id:'next',title:'Plans',sec:20,hint:'going to / will / I\'m planning to.',frames:["Next week I'm going to …","I'm planning to …","Hopefully, I'll …"]},
  {id:'close',title:'Hand over',sec:10,hint:'Finish and ask a question.',frames:['So, that was my week. What about you?','Anyway, enough about me. How was your week?']}
 ],
 linkers:['First of all','Then','After that','On top of that','The thing is','Anyway','To be honest','That\'s why','Long story short'],
 sample:"So, let me tell you about my week. It was quite busy, to be honest. On Tuesday I had a big meeting at work, and I had to present a new project. I was really nervous, because I don't often speak in front of people. The funny thing was that nobody asked difficult questions, and my boss said it went well. On top of that, I finally started cooking at home again. I made a soup on Wednesday, and it wasn't bad at all! The thing is, I think I need more routine in my life, and cooking helps. Next week I'm going to visit my parents, and hopefully I'll have some time to rest. So, that was my week. What about you?"
};
const QUESTIONS=[
 {g:'Warm-up',q:['Where are you from originally?','What do you do for a living?','How was your week?','Are you a morning person or a night owl?','What do you usually do at the weekend?','How long have you been learning languages?']},
 {g:'Go deeper',q:['What do you like most about your job?','If you could live anywhere, where would you live?','What\'s the best trip you\'ve ever had?','What\'s something you\'ve changed your mind about?','What would you do if you didn\'t have to work?','What\'s it like living in your city?']},
 {g:'Follow up',q:['Really? How come?','What was that like?','Why do you think so?','Can you give me an example?','How did you feel about it?','And what happened next?']},
 {g:'About language',q:['How do you say … in English?','Is there a better way to say that?','Did I say that correctly?','What does … mean exactly?']}
];
const SURVIVAL=[['Let me think for a second.','Дай подумать.'],['How can I put it…','Как бы это сказать…'],["What's the word…","Как же это слово…"],['Sorry, could you say that again?','Повтори, пожалуйста.'],['Do you mean …?','Ты имеешь в виду …?'],["I'm not sure how to say this, but…",'Не знаю, как сказать, но…'],['In other words…','Другими словами…'],["That's a good question.",'Хороший вопрос.']];
const MID_PHASES=[{t:'0–5',min:5,title:'Small talk',hint:'How was the week, what’s new'},{t:'5–25',min:20,title:'One topic',hint:'A topic from your monologues + questions for your partner'},{t:'25–30',min:5,title:'Correct me',hint:'Ask for 2–3 corrections'}];
const TALK_PHASES=[{t:'0–5',min:5,title:'Small talk',hint:'How are you, the weather, the week'},{t:'5–15',min:10,title:'Your story',hint:'2 minutes + questions to each other'},{t:'15–40',min:25,title:'Topics from the questions',hint:'Listen and follow up: How come? What was that like?'},{t:'40–55',min:15,title:'Opinions',hint:'One topic where you need to explain your position'},{t:'55–60',min:5,title:'Wrap-up',hint:'It was great talking to you! Same time next week?'}];
const WATCH_TIPS={good:[["I'm a bit of a night owl.",'a whole phrase, straight into conversation'],["It's not really my thing.",'universal, for any taste'],['I ended up staying home.','a natural end up + -ing structure']],bad:[['stubborn','one word without context'],["It's raining cats and dogs.",'a bookish idiom, native speakers hardly use it'],['notwithstanding','a rare formal word']]};
const RESULTS=[
 {id:'w2',when:'After 2 weeks',date:'2026-12-08',items:['I say Murphy exercises and texts aloud out of habit, without long pauses.','I stress long words consciously and hear my mistakes in recordings.','Two conversations of 30–45 minutes have happened.']},
 {id:'w4',when:'After 4 weeks',date:'2026-12-22',items:['I retell a 200–300 word text from a Russian outline almost without stopping.','I have 40–50 ready-made phrases for stories and questions.','In conversation I search for words less and build questions correctly first time.']},
 {id:'end',when:'By 31 December',date:'2026-12-31',items:['I talk for 2–3 minutes about work, my week or plans without preparation.','I use linkers and time-buying phrases instead of going silent.','The 31 December recording sounds noticeably smoother than the 29 November one.']},
 {id:'how',when:'How to check',date:null,items:['Every 4 weeks I record a 2–3 minute story about myself and compare it with the last one.','I count how many times I stumbled on the same spot in a conversation.','If it hasn’t got easier in 3 weeks, I add a lesson with a tutor.']}
];
const JANUARY=[
 {g:'B1 texts',items:[['The arm of Liberty','https://test-english.com/reading/b1/the-arm-of-liberty-reading-test/'],['Welcome to the home of the future','https://test-english.com/reading/b1/welcome-home-future/'],['Travel around Europe in 5 stops','https://test-english.com/reading/b1/travel-around-europe-in-5-stops-b1-english-reading-test/']]},
 {g:'Shadowing videos, B1',items:[['Borough Market','https://test-english.com/listening/b1/borough-market-b1-english-listening-test/']]},
 {g:'A bit harder, B1+',items:[['Fears and Phobias','https://test-english.com/listening/b1-b2/fears-and-phobias-b1-english-listening-test/'],['Air travel experiences','https://test-english.com/listening/b1-b2/air-travel-experiences-b1-english-listening-test/'],['Surviving in the jungle','https://test-english.com/listening/b1-b2/surviving-in-the-jungle/'],['The Ecocapsule','https://test-english.com/listening/b1-b2/the-ecocapsule/']]}
];
/* One task = a few steps whose minutes add up to the task's planned time.
   core: the one step that keeps the habit on a minimum day. aloud: counts as speaking time.
   tip / avoid: the coaching line shown with the step. timer:false — the step has its own clock or lives in another page. */
const st=(id,min,title,how,o={})=>Object.assign({id,min,title,do:how},o);
const translateFlow=(a,b,c,d,video)=>[
 video?st('read',a,'Watch, then read the model text','Watch the video once for the gist — no need to catch every word. Then read the model text below: same topic, with audio and translation. Tap + on 3 phrases you want to keep.',{tip:'Read the model text aloud once, line by line, with the Listen button.',avoid:'Rewinding the video to catch single words — the model text already gives you the language.'})
  :st('read',a,'Read and pick out phrases','Read the whole text once. Note 5–7 unknown words together with their neighbours: not “hire” but “hire a new manager”.',{tip:'Underline chunks you could use about your own life.',avoid:'Translating every word — go for the meaning of whole sentences.'}),
 st('retell',b,'Retell it in Russian','6–8 short sentences in your own words'+(video?' about the three speakers':'')+'. Not a translation — this is the prompt you will speak from.',{tip:video?'One or two sentences per speaker: who they are, how, why, what bothers them.':'Keep it simple: who, what happened, why it matters.',avoid:'Long Russian sentences — you will have to say them in English in a minute.'}),
 st('say',c,'Say it in English aloud','Close the original. Look only at your Russian retelling and talk without stopping. Don’t know a word? Describe it. Recording is optional.',{core:true,aloud:true,tip:'Use at least 3 phrases from the list — that is the whole point of the exercise.',avoid:'Stopping to fix a mistake. Finish the sentence, fix it next time.'}),
 st('compare',d,'Compare and steal 3 phrases','Paste one paragraph of the original'+(video?' (or press “Use the model text”)':'')+', press Compare, and write down 3 places where it is said better. With an AI key, press the AI check — it takes about a minute of this step.',{tip:'Say each stolen phrase aloud 3 times in your own sentence.',avoid:'Counting mistakes. Look for better ways to say it, not for a grade.'})];
const shadowFlow=(listen,video)=>[
 st('listen',3,video?'Listen for the gist':'Listen once',listen,{tip:video?'Then play the model text below once and follow it with your eyes.':'Notice where the voice speeds up and where it pauses.',avoid:'Speaking on the first listen — just listen.'}),
 st('echo',4,'Echo',video?'Model text, line by line: press Listen, then repeat the line straight away, copying the melody. Use the slow button for long lines.':'Pause after every phrase and repeat it, copying the melody — exaggerate if you like.',{aloud:true,tip:'Copy the stress: the loud words matter more than the small ones.',avoid:'Whispering. Full voice, or the muscles don’t learn.'}),
 st('overlap',4,'Overlap with the text',video?'Press Play all and speak at the same time as the voice, reading the model text.':'Subtitles or transcript on. Speak at the same time as the speaker, at full voice.',{core:true,aloud:true,tip:'If you fall behind, skip a few words and jump back in.',avoid:'Stopping when you lose the thread — rhythm first, words second.'}),
 st('shadow',4,'Shadow and record',video?'Hide the text (close your eyes or look away), press Play all and speak half a word behind. Record one pass at the end.':'No text, half a word behind the speaker. Record this pass and write where the rhythm broke.',{aloud:true,tip:'Listen to your recording once: where did you swallow a stressed word?',avoid:'Re-recording ten times — one honest pass is enough.'})];
const FLOWS={
 translate:translateFlow(7,8,10,5),
 translateScript:translateFlow(5,7,8,5,true),
 shadow:shadowFlow('Play a 3–4 minute chunk without speaking. Notice where the speaker speeds up and where they pause.'),
 shadowScript:shadowFlow('Watch the video once for the gist. You don’t need its transcript: the model text below covers the same topic, with audio and translation.',true),
 shadowRepeat:shadowFlow('Open the dialogue and listen to both roles once without speaking.'),
 watch:[st('watch',6,'Watch','English subtitles on. Don’t stop for single words — follow the meaning.',{tip:'Have the phrase box open — write a phrase the moment you hear it.',avoid:'Rare idioms. Take what you could say tomorrow.'}),
  st('catch',4,'Catch 2 phrases','Two whole phrases you could say tomorrow. Say each one 3 times aloud and save it to the bank.',{core:true,aloud:true,tip:'Say each phrase in a sentence about your own day.',avoid:'Single words without context.'})],
 murphy:[st('unit',30,'Book, exercises and exam','The unit in Murphy, then its exercises and exam in Grammar in Use. This step ticks itself when the unit closes.',{core:true,timer:false,tip:'Say every exercise answer aloud as a full sentence.',avoid:'Doing the exercises silently.'}),
  st('own',10,'Your own sentences','3–4 sentences about your life with the unit’s grammar. Say them aloud first, then type them.',{aloud:true,tip:'Real facts about you: work, yesterday, plans.',avoid:'Sentences about “Tom and Mary”.'})],
 prep:[st('memory',4,'Text of the week from memory','Retell it aloud without opening anything. Stuck — peek at your Russian retelling.',{core:true,aloud:true,tip:'Aim for the main line, not every detail.',avoid:'Opening the original before you have tried.'}),
  st('story',5,'A 2-minute story','Fill the five parts with a few words each, then run the 2-minute rehearsal aloud.',{aloud:true,tip:'Use the frame buttons — they give you ready openings.',avoid:'Writing a full text. Key words only.'}),
  st('questions',3,'Questions for your partner','Tick 5–7 questions you really want to ask. Stuck? “Questions + my answers” in the AI box drafts them from your notes.',{tip:'Pick questions you would also enjoy answering.',avoid:'Yes/no questions — they kill the conversation.'}),
  st('phrases',3,'Phrases into the bank','Add phrases of the week — tap + on the suggested ones below or add your own.',{tip:'Choose phrases you will actually say on Sunday.',avoid:'Adding more than 10 — you won’t use them.'})],
 talk:[st('before',5,'Get ready','Recording on, cheat sheet open. Say the “What to say” phrases below aloud — at least Start and React.',{tip:'Say your first two sentences aloud before the call.',avoid:'Starting the call cold.'}),
  st('call',50,'The conversation','Talk. Don’t stop at mistakes. Glance at the cheat sheet when you get stuck.',{core:true,aloud:true,tip:'Ask follow-up questions: How come? What was that like?',avoid:'Silence while you search for a word — use a time-buying phrase.'}),
  st('after',5,'Right after','Tick the bank phrases you actually used.',{tip:'Write one thing you couldn’t say — it goes to Monday’s deck.',avoid:'Leaving it for later — in an hour you won’t remember.'})],
 debrief:[st('transcript',7,'Paste the transcript','Your own lines only. Press Check locally and look at fillers and typical mistakes.',{core:true,tip:'Look for patterns, not single slips.',avoid:'Fixing every word — pick the repeated mistakes.'}),
  st('stumbles',3,'Where you stumbled','Three phrases where you got stuck.',{tip:'Write how you would say them now.',avoid:'Vague notes like “grammar”.'}),
  st('list',5,'Mistakes into the deck','3–5 recurring mistakes with the correct version and the Russian meaning.',{tip:'The Russian meaning is what Monday’s drill will show you.',avoid:'More than 5 — focus beats volume.'})],
 errors:[st('deck',10,'Translate your mistakes aloud','Say each card in English aloud first, then type it.',{core:true,aloud:true,tip:'If you got it wrong, say the right version 3 times.',avoid:'Typing before saying it.'}),
  st('bank',5,'Read unused phrases aloud','Say each one in a sentence about your life.',{aloud:true,tip:'Pick 2 to use in this week’s conversation.',avoid:'Just reading them — make a sentence.'})],
 monologue:[st('topic',1,'Pick the topic, hear the model','Read the questions, then play the model answer below once and read along.',{tip:'Say two or three model lines after the voice.',avoid:'Learning it by heart — it is a starting point, not a script.'}),
  st('rounds',9,'Three rounds: 4 → 3 → 2','The same story three times, shorter each round. Round 1 — glance at the model answer and change the details to yours; rounds 2 and 3 without it. It ticks itself after the third.',{core:true,aloud:true,timer:false,tip:'Round 3 should sound faster and smoother than round 1.',avoid:'Changing the story between rounds.'})],
 midTalk:[st('setup',2,'Partner and topic','Check the time is agreed, glance at the topic and say the Start phrases below aloud.',{tip:'Have two phrases from the bank ready.',avoid:'Choosing a new topic — use one you already practised.'}),
  st('call',25,'The conversation','5 minutes small talk, 20 on one topic, the last minutes — ask for corrections.',{core:true,aloud:true,tip:'Ask your partner to correct 2–3 mistakes at the end.',avoid:'Apologising for your English — just talk.'}),
  st('after',3,'Right after','Write what your partner corrected or what you couldn’t say.',{tip:'Each line becomes a card for Monday.',avoid:'Leaving it for later.'})],
 repeatWeek:[st('memory',6,'From memory','Say last week’s text in English without opening anything. Record it if you like.',{core:true,aloud:true,tip:'Start with the main line, then add details.',avoid:'Peeking in the first minute.'}),
  st('check',4,'Check what slipped','Open your Russian retelling, then the original. Write the weak spots.',{tip:'Weak spots are phrases you lost, not facts.',avoid:'Rereading everything — scan for what you forgot.'}),
  st('video',5,'Speak along','Last week’s model text: press Play all and speak along with it.',{aloud:true,tip:'Second time: try it without looking.',avoid:'Silent listening.'})],
 repeatAll:[st('texts',15,'Every text from memory','For each text: say it from memory, check the original, say the forgotten parts again.',{core:true,aloud:true,tip:'Two minutes per text is enough.',avoid:'Reading the texts — speaking is the point.'})],
 final:[st('record',10,'Final recording','2–3 minutes about yourself or the month, no preparation.',{core:true,aloud:true,tip:'Use the five story parts as a map.',avoid:'Preparing a script.'}),
  st('compare',10,'Compare with 29 November','Tick what got better and write where you still stumble.',{tip:'Listen to both recordings back to back.',avoid:'Judging only by mistakes — notice pace and pauses too.'})],
 january:[st('pick',10,'Choose January materials','Tick the texts and videos you’re taking into January.',{core:true,tip:'One text a week is enough.',avoid:'Ticking everything.'})]
};
const PARTNERS=[['Tandem','https://www.tandem.net/'],['HelloTalk','https://www.hellotalk.com/'],['italki','https://www.italki.com/']];
const api={FLOWS,START,END,KINDS,SHORT,TYPES,MONO_TOPICS,MID_PHASES,DAYS,WEEKS,TALKS,PHRASES,METHODS,SHADOW_LINES,STRESS_WORDS,STRESS_PAIRS,TRANSLATE,COMMON_ERRORS,ERROR_CATS,FILLERS,STORY,QUESTIONS,SURVIVAL,TALK_PHASES,WATCH_TIPS,RESULTS,JANUARY,PARTNERS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EGIUSpeakData=api;
})(typeof window==='undefined'?globalThis:window);
