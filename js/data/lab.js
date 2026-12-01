/* Pronunciation lab: kind snd — sort sounds, pair — what did you hear, speak — repeat aloud */

EGIU.lab.ed = {
  icon: '🔚',
  title: 'The -ed ending',
  short: 'how it sounds: /t/, /d/ or /ɪd/',
  tip: 'After voiceless sounds (p, k, f, s, ʃ, tʃ) -ed sounds like /t/: worked, stopped. After voiced sounds and vowels — /d/: played, lived. After t and d — /ɪd/ (an extra syllable): wanted, needed.',
  kind: 'snd',
  task: 'How does the -ed ending sound?',
  cats: [['t', '/t/'], ['d', '/d/'], ['id', '/ɪd/']],
  items: [
    ['worked', 't'], ['stopped', 't'], ['watched', 't'], ['washed', 't'], ['laughed', 't'], ['finished', 't'], ['kissed', 't'], ['looked', 't'], ['helped', 't'], ['danced', 't'], ['asked', 't'], ['cooked', 't'], ['missed', 't'], ['hoped', 't'],
    ['played', 'd'], ['lived', 'd'], ['opened', 'd'], ['called', 'd'], ['cleaned', 'd'], ['tried', 'd'], ['stayed', 'd'], ['changed', 'd'], ['listened', 'd'], ['arrived', 'd'], ['loved', 'd'], ['used', 'd'], ['moved', 'd'], ['enjoyed', 'd'],
    ['wanted', 'id'], ['needed', 'id'], ['started', 'id'], ['decided', 'id'], ['visited', 'id'], ['waited', 'id'], ['ended', 'id'], ['invited', 'id'], ['hated', 'id'], ['painted', 'id'], ['added', 'id'], ['created', 'id'], ['landed', 'id'], ['shouted', 'id'],
  ],
};

EGIU.lab.s = {
  icon: '🐍',
  title: 'The -s / -es ending',
  short: 'how it sounds: /s/, /z/ or /ɪz/',
  tip: 'After voiceless sounds (p, t, k, f) -s sounds /s/: works, cats. After voiced sounds and vowels — /z/: plays, dogs. After s, z, ʃ, tʃ, dʒ — /ɪz/ (an extra syllable): watches, buses, pages. The rule is the same for verbs (he works), plurals and \'s.',
  kind: 'snd',
  task: 'How does the -s ending sound?',
  cats: [['s', '/s/'], ['z', '/z/'], ['iz', '/ɪz/']],
  items: [
    ['works', 's'], ['cats', 's'], ['stops', 's'], ['books', 's'], ['laughs', 's'], ['shops', 's'], ['writes', 's'], ['likes', 's'], ['helps', 's'], ['students', 's'], ['walks', 's'], ['maps', 's'],
    ['plays', 'z'], ['dogs', 'z'], ['lives', 'z'], ['goes', 'z'], ['cars', 'z'], ['friends', 'z'], ['sings', 'z'], ['reads', 'z'], ['tries', 'z'], ['days', 'z'], ['calls', 'z'], ['trains', 'z'],
    ['watches', 'iz'], ['buses', 'iz'], ['washes', 'iz'], ['pages', 'iz'], ['boxes', 'iz'], ['dances', 'iz'], ['changes', 'iz'], ['misses', 'iz'], ['places', 'iz'], ['teaches', 'iz'], ['uses', 'iz'], ['languages', 'iz'],
  ],
};

EGIU.lab.contr = {
  icon: '👂',
  title: 'Contractions and weak forms',
  short: 'tell similar phrases apart by ear',
  tip: 'In real speech, auxiliary verbs are contracted and sound weak: I\'ll, I\'d, he\'s, we\'ve. The context and the next verb help you tell them apart: I\'d gone (had) / I\'d go (would). can sounds /kən/, can\'t — /kɑːnt/ (British) with a long vowel.',
  kind: 'pair',
  items: [
    ["I'll go to work.", 'I go to work.'],
    ["I'd like coffee.", 'I like coffee.'],
    ["She's working today.", 'She was working today.'],
    ["We've finished.", "We'd finished."],
    ['I can come tomorrow.', "I can't come tomorrow."],
    ["He's gone home.", "He'd gone home."],
    ["They're late.", 'They were late.'],
    ["I've lived here for years.", 'I lived here for years.'],
    ["You'll love it.", 'You love it.'],
    ["We'd better go.", "We'd rather go."],
    ['She can swim.', "She can't swim."],
    ["It's raining.", 'It was raining.'],
    ["I'd seen it before.", "I've seen it before."],
    ["He'll call you.", "He'd call you."],
    ['I used to play tennis.', "I'm used to playing tennis."],
    ["We're going to win.", 'We were going to win.'],
  ],
};

EGIU.lab.words = {
  icon: '🗣️',
  title: 'Tricky words',
  short: 'words that are often mispronounced',
  tip: 'Some letters in these words are silent: Wednesday /ˈwenzdeɪ/, comfortable /ˈkʌmftəbl/, vegetable /ˈvedʒtəbl/, clothes /kləʊðz/, island /ˈaɪlənd/, receipt /rɪˈsiːt/. Press 🎤 and check yourself.',
  kind: 'speak',
  items: [
    'Wednesday', 'comfortable', 'vegetable', 'clothes', 'island', 'receipt', 'chocolate', 'interesting', 'temperature', 'different',
    'world', 'thought', 'through', 'though', 'thorough', 'cupboard', 'answer', 'listen', 'castle', 'foreign',
    'necessary', 'library', 'February', 'business', 'knowledge', 'heard', 'bought', 'colleague', 'height', 'weight',
  ],
};

EGIU.lab.grammar = {
  icon: '🎙️',
  title: 'Grammar aloud',
  short: 'tongue twisters for tricky forms',
  tip: 'Practise connected speech: contractions, weak forms and linking. Listen slowly first, then repeat at normal speed.',
  kind: 'speak',
  items: [
    "I've been waiting for ages.",
    "If I'd known, I would have told you.",
    "She's used to getting up early.",
    "You'd better not be late again.",
    "He must have forgotten about it.",
    "We should've left a bit earlier.",
    "What would you do if you won the lottery?",
    "By this time next year, I'll have finished.",
    "It's the first time I've ever been here.",
    "I wish I could speak English fluently.",
    "Have you ever thought about moving abroad?",
    "Neither of them could have done it.",
  ],
};
