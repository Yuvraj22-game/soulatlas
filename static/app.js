'use strict';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'soulatlas.quiz.v1';
const rating = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
const questions = [
  ['Does your mood or energy change in different places?', ['Yes, totally', 'No, not really', 'I’m not sure']],
  ['I often feel like I’m in the wrong place for my goals.', rating],
  ['What personal insight are you seeking?', ['Personal growth and fulfilment', 'Finding real love', 'Career opportunities', 'Places that feel right to explore', 'Something else']],
  ['I’ve felt more alive and energized in certain places I’ve visited.', rating],
  ['What made you feel that way?', ['Natural beauty and scenery', 'Energy and pace', 'Calmness and peace', 'People and community', 'Something I can’t quite explain', 'Opportunities and possibilities']],
  ['What doesn’t feel right about your current place?', ['Limited career opportunities', 'Difficulty finding meaningful relationships', 'Feeling stuck or uninspired', 'Financial struggles', 'The environment doesn’t suit me', 'Nothing, I’m just curious']],
  ['Where I live now doesn’t fully support who I want to become.', rating],
  ['What’s keeping you from leaving?', ['Family and loved ones', 'My job or career', 'Financial concerns', 'Fear of the unknown', 'Nothing is holding me back', 'I’m not sure I want to leave']],
  ['What would make a place feel perfect for you?', ['Opportunities that align with my goals', 'A community where I belong', 'A place that inspires and energizes me', 'Somewhere that feels like home', 'A fresh start and new possibilities']],
  ['Which lifestyle resonates with you?', ['Vibrant city energy', 'Peaceful coastal living', 'Mountain serenity', 'Nature and countryside', 'Nomadic and adventurous', 'Cosmopolitan and cultural']],
  ['Where do you get your energy?', ['Extrovert', 'Introvert', 'Ambivert']],
  ['Which element do you feel most connected to?', ['Fire', 'Water', 'Earth', 'Air']],
  ['What’s your current relationship status?', ['In a relationship', 'Married', 'Recently ended a relationship', 'Single and open', 'Looking for my soulmate', 'It’s complicated']],
  ['What’s your career situation?', ['Building my career', 'Established, seeking growth', 'Considering a change', 'Student or in training', 'Entrepreneur or creative', 'Taking a break']],
  ['I believe moving to the right location could change my life.', rating],
  ['What are you hoping to find in your ideal location?', ['Career advancement', 'Romantic connection', 'Family harmony', 'Financial prosperity', 'Creative inspiration', 'Spiritual growth', 'Personal transformation', 'Adventure and travel']],
  ['How do you feel about the concept of home?', ['Home is where I grew up', 'Home is where my loved ones are', 'Home is wherever I feel at peace', 'Home is something I’m still searching for', 'Home is within me']],
  ['Do you believe the universe guides you to the right places?', ['Yes', 'No']],
  ['Have you ever felt a location was meant for you?', ['Yes', 'No']]
];
const questionSymbols = ['⌖', '✦', '◇', '✧', '☼', '◌', '✦', '↗', '⌂', '◉', '◐', '✣', '♡', '↗', '✧', '✦', '⌂', '☾', '✧'];
const questionTopics = ['PLACE & FEELING', 'INTENTION', 'WHAT YOU SEEK', 'EXPERIENCE', 'SENSORY MEMORY', 'WHAT IS MISSING', 'SELF & PLACE', 'WHAT HOLDS YOU', 'A SENSE OF HOME', 'YOUR RHYTHM', 'ENERGY', 'ELEMENTS', 'CONNECTION', 'WORK & PURPOSE', 'POSSIBILITY', 'YOUR PRIORITIES', 'BELONGING', 'INTUITION', 'DESTINY & PLACE'];
const priorityQuestionIndex = 15;
const planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
const planetColors = ['#ffc86a', '#8ca7ff', '#71dbd0', '#f093d1', '#ff887a', '#f0a66c', '#c4aa8b', '#68cdff', '#b69bff', '#ed88a8'];
const angles = ['MC', 'IC', 'AC', 'DC'];
const angleDescriptions = {
  MC: 'upper culmination — the planet at its highest point in the sky',
  IC: 'lower culmination — the planet at its lowest point below the horizon',
  AC: 'rising — the planet crossing the eastern horizon',
  DC: 'setting — the planet crossing the western horizon'
};
const highlights = {
  home: { title: 'Home & belonging', kicker: 'THE PLACE THAT FEELS LIKE HOME', icon: '⌂', line: 'Moon IC', className: 'chapter-home', description: 'Your home reference is the nearest Moon IC line in this model.' },
  career: { title: 'Career & recognition', kicker: 'WHERE YOUR WORK MEETS THE WORLD', icon: '↗', line: 'Sun MC', className: 'chapter-career', description: 'A career-focused city, selected from the existing career category scores.' },
  love: { title: 'Love & connection', kicker: 'A MAP FOR CONNECTION', icon: '♡', line: 'Venus DC', className: 'chapter-love', description: 'A connection-focused city, selected from the existing love category scores.' },
  peace: { title: 'Inner peace', kicker: 'ROOM TO FIND YOUR RHYTHM', icon: '☾', line: 'Venus IC', className: 'chapter-peace', description: 'A peace-focused city, selected from the existing peace category scores.' },
  growth: { title: 'Growth & prosperity', kicker: 'A HORIZON FOR EXPANSION', icon: '✧', line: 'Jupiter MC', className: 'chapter-growth', description: 'A growth reference selected by proximity to the Jupiter MC line.' },
  purpose: { title: 'Purpose & change', kicker: 'THE NEXT VERSION OF YOU', icon: '⌘', line: 'Uranus MC', className: 'chapter-purpose', description: 'A purpose-focused city, selected from the existing purpose category scores.' }
};
const countryCodes = {
  Afghanistan: 'AF', Albanien: 'AL', Algeria: 'DZ', Algerien: 'DZ', Andorra: 'AD', Angola: 'AO',
  Antigua: 'AG', Argentinien: 'AR', Argentina: 'AR', Australien: 'AU', Australia: 'AU', Austria: 'AT',
  Österreich: 'AT', Bahamas: 'BS', Bahrain: 'BH', Bangladesch: 'BD', Barbados: 'BB', Belgien: 'BE',
  Belgium: 'BE', Belize: 'BZ', Benin: 'BJ', 'Bermuda-Inseln': 'BM', Bhutan: 'BT', Bolivien: 'BO',
  'Bosnien-Herzegowina': 'BA', Botswana: 'BW', Brasilien: 'BR', Brazil: 'BR', Brunei: 'BN', Bulgarien: 'BG',
  'Burkina Faso': 'BF', Burundi: 'BI', Chile: 'CL', China: 'CN', 'Costa Rica': 'CR', Deutschland: 'DE',
  Germany: 'DE', Dominica: 'DM', 'Dominikanische Republik': 'DO', Dschibuti: 'DJ', Dänemark: 'DK',
  Denmark: 'DK', Ecuador: 'EC', 'El Salvador': 'SV', 'Elfenbeinküste': 'CI', 'Côte d’Ivoire': 'CI',
  Fidschi: 'FJ', Finnland: 'FI', Finland: 'FI', Frankreich: 'FR', France: 'FR',
  'Französisch-Guayana': 'GF', Gabun: 'GA', Gambia: 'GM', Ghana: 'GH', Gibraltar: 'GI',
  Griechenland: 'GR', Greece: 'GR', Großbritannien: 'GB', 'United Kingdom': 'GB', Wales: 'GB', Nordirland: 'GB',
  Guatemala: 'GT', Guinea: 'GN', 'Guinea-Bissau': 'GW', Guyana: 'GY', Haiti: 'HT', Honduras: 'HN',
  Hongkong: 'HK', India: 'IN', Indien: 'IN', Indonesien: 'ID', Irak: 'IQ', Iran: 'IR', Irland: 'IE',
  Ireland: 'IE', Island: 'IS', Iceland: 'IS', Israel: 'IL', Italien: 'IT', Italy: 'IT', Jamaika: 'JM',
  Japan: 'JP', Jemen: 'YE', Jordanien: 'JO', Kambodscha: 'KH', Kamerun: 'CM', Kanada: 'CA', Canada: 'CA',
  Kapverden: 'CV', Katar: 'QA', Kenia: 'KE', Kenya: 'KE', Kiribati: 'KI', Kolumbien: 'CO', Komoren: 'KM',
  Kongo: 'CG', Koratien: 'HR', Kroatien: 'HR', Korea: 'KR', 'Korea Dvr': 'KP', Kuba: 'CU', Kuwait: 'KW',
  Laos: 'LA', Lesotho: 'LS', Libanon: 'LB', Liberia: 'LR', Libyen: 'LY', Lichtenstein: 'LI',
  Luxemburg: 'LU', Macao: 'MO', Madagaskar: 'MG', Malawi: 'MW', Malaysia: 'MY', Malediven: 'MV', Mali: 'ML',
  Malta: 'MT', Marokko: 'MA', Martinique: 'MQ', Mauretanien: 'MR', Mauritius: 'MU', Mazedonien: 'MK',
  Mexiko: 'MX', Mexico: 'MX', Monaco: 'MC', Mongolei: 'MN', Mosambik: 'MZ', Myanmar: 'MM', Namibia: 'NA',
  Nauru: 'NR', Nepal: 'NP', Neuseeland: 'NZ', 'New Zealand': 'NZ', Nicaragua: 'NI', Niederlande: 'NL',
  Netherlands: 'NL', 'Niederländ. Antillen': 'AN', Niger: 'NE', Nigeria: 'NG', Norwegen: 'NO', Norway: 'NO',
  Oman: 'OM', Pakistan: 'PK', Panama: 'PA', 'Papua-Neuguinea': 'PG', Paraguay: 'PY', Peru: 'PE',
  Philippinen: 'PH', Philippines: 'PH', Polen: 'PL', Portugal: 'PT', Ruanda: 'RW', Rumänien: 'RO',
  Sahara: 'EH', Salomonen: 'SB', Sambia: 'ZM', 'San Marino': 'SM', 'Sao Tome und Principe': 'ST',
  'Saudi-Arabien': 'SA', Schweden: 'SE', Sweden: 'SE', Schweiz: 'CH', Switzerland: 'CH', Senegal: 'SN',
  'Sierra Leone': 'SL', Simbabwe: 'ZW', Singapur: 'SG', Slovakei: 'SK', Slowenien: 'SI', Somalia: 'SO',
  Spanien: 'ES', Spain: 'ES', 'Sri Lanka': 'LK', 'St. Kitts-Nevis': 'KN', 'St. Lucia': 'LC',
  'St. Vincent': 'VC', Sudan: 'SD', Surinam: 'SR', Swasiland: 'SZ', Syrien: 'SY', Südafrika: 'ZA',
  'South Africa': 'ZA', Tahiti: 'PF', Taiwan: 'TW', Tansania: 'TZ', Thailand: 'TH', Togo: 'TG', Tonga: 'TO',
  'Trinidad und Tobago': 'TT', Tschad: 'TD', Tschechien: 'CZ', Tunesien: 'TN', Tuvalu: 'TV', Türkei: 'TR',
  Türkiye: 'TR', Uganda: 'UG', Ungarn: 'HU', Uruguay: 'UY', Vanuatu: 'VU', Venezuela: 'VE',
  'Vereinigte Arabische Emirate': 'AE', Vietnam: 'VN', Westsamoa: 'WS', 'Solomon Islands': 'SB', Zaire: 'CD',
  'Zentralafrikanische Republik': 'CF', Zypern: 'CY', Ägypten: 'EG', 'Äquatorial-Guinea': 'GQ',
  Äthiopien: 'ET', 'United States': 'US', 'United States of America': 'US', USA: 'US'
};
const lineTint = Object.fromEntries(planets.map((planet, index) => [planet, planetColors[index]]));

let step = 0;
let answers = {};
let report = null;
let selectedForComparison = new Set();
let mapScale = 1;
let mapPan = { x: 0, y: 0 };
let dragStart = null;
let animationFrame = 0;
let messageTimer = 0;
let fullscreenMapOpen = false;
const world = new Image();
world.src = '/static/world.png';
world.onload = () => {
  if (report) {
    drawMap();
    drawSoulHomeMap();
  }
};
$('earthControl').addEventListener('click', event => {
  const earth = event.currentTarget;
  const paused = earth.classList.toggle('is-paused');
  earth.setAttribute('aria-pressed', String(paused));
  earth.setAttribute('aria-label', paused ? 'Resume rotating Earth illustration' : 'Pause rotating Earth illustration');
});

function restoreProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved || typeof saved !== 'object' || !saved.answers || typeof saved.answers !== 'object') return;
    for (const [indexText, value] of Object.entries(saved.answers)) {
      const index = Number(indexText);
      if (!Number.isInteger(index) || index < 0 || index >= questions.length) continue;
      if (index === priorityQuestionIndex && Array.isArray(value)) {
        answers[index] = [...new Set(value.filter(option => Number.isInteger(option) && option >= 0 && option < questions[index][1].length))].slice(0, 3);
      } else if (Number.isInteger(value) && value >= 0 && value < questions[index][1].length) {
        answers[index] = value;
      }
    }
    step = Number.isInteger(saved.step) ? Math.min(questions.length - 1, Math.max(0, saved.step)) : 0;
    updateResumeLabels();
  } catch {
    try {     clearSavedProgress(); } catch { /* Local progress is optional. */ }
  }
}

function renderPlanetExplanations() {
  const target = $('planetExplanations');
  target.replaceChildren();
  for (const planet of report.planets) {
    const details = document.createElement('details');
    details.className = 'planet-explanation';
    const summary = document.createElement('summary');
    summary.textContent = `${planet.planet} · MC ${formatScore(planet.mc)}° · IC ${formatScore(planet.ic)}°`;
    const copy = document.createElement('p');
    copy.textContent = `MC: ${angleDescriptions.MC}. IC: ${angleDescriptions.IC}. AC and DC trace the rising and setting pathways for this calculated planetary position. These describe chart geometry, not an outcome for any location.`;
    details.append(summary, copy);
    target.append(details);
  }
}

function clearSavedProgress() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* Birth details and results are never persisted. */ }
}

function persistProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers }));
    updateResumeLabels();
  } catch {
    document.querySelectorAll('.save-status').forEach(status => { status.textContent = 'Progress stays for this visit'; });
  }
}

function updateResumeLabels() {
  const hasProgress = Object.keys(answers).length > 0;
  for (const id of ['start', 'navStart', 'storyStart', 'footerStart']) {
    const button = $(id);
    if (!button) continue;
    if (id === 'start') {
      const text = button.querySelector('span:first-child');
      if (text) text.textContent = hasProgress ? 'Resume your journey' : 'Discover your soul home';
    } else if (id === 'navStart') {
      button.firstChild.textContent = hasProgress ? 'Resume journey ' : 'Begin your journey ';
    } else {
      button.textContent = hasProgress ? 'Resume your journey ↗' : 'Explore your map ↗';
    }
  }
}

function showScreen(id) {
  const landingVisible = id === 'landing';
  $('intro').hidden = !landingVisible;
  $('how-it-works').hidden = !landingVisible;
  for (const screen of ['quiz', 'review', 'birth', 'calculating', 'results']) $(screen).hidden = screen !== id;
  document.body.classList.toggle('is-app-mode', !landingVisible);
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  const heading = { quiz: 'question', review: 'review-title', birth: 'birth-title', calculating: 'loading-title', results: 'headline' }[id];
  if (heading) {
    const target = $(heading);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  document.querySelectorAll('.reveal').forEach(observeReveal);
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function startQuestionnaire() {
  renderQuestion();
}

for (const id of ['start', 'navStart', 'storyStart', 'footerStart']) $(id).addEventListener('click', startQuestionnaire);

function renderQuestion() {
  showScreen('quiz');
  $('step').textContent = `QUESTION ${String(step + 1).padStart(2, '0')} / ${questions.length}`;
  const progress = (step + 1) / questions.length * 100;
  $('bar').style.width = `${progress}%`;
  $('bar').parentElement.setAttribute('aria-valuenow', String(step + 1));
  $('bar').nextElementSibling.style.left = `${progress}%`;
  $('question').textContent = questions[step][0];
  $('question-kicker').textContent = questionTopics[step];
  $('question-symbol').textContent = questionSymbols[step];
  $('help').textContent = step === priorityQuestionIndex ? 'Choose up to three priorities. Your selection affects the overall ranking, not the calculated planetary positions.' : '';
  $('quizError').textContent = '';
  $('options').replaceChildren();
  $('options').classList.remove('question-enter');
  void $('options').offsetWidth;
  $('options').classList.add('question-enter');

  questions[step][1].forEach((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option';
    const active = step === priorityQuestionIndex ? (answers[step] || []).includes(index) : answers[step] === index;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
    if (questions[step][1] === rating) {
      button.classList.add('rating-option');
      const mark = document.createElement('span');
      mark.className = 'rating-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = `${'✦'.repeat(index + 1)}${'·'.repeat(rating.length - index - 1)}`;
      button.append(mark);
    }
    const text = document.createElement('span');
    text.textContent = label;
    const check = document.createElement('span');
    check.className = 'option-check';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = active ? '✓' : '';
    button.append(text, check);
    button.addEventListener('click', () => selectAnswer(index));
    button.addEventListener('keydown', event => {
      const options = [...$('options').querySelectorAll('.option')];
      let nextIndex = index;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % options.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + options.length) % options.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = options.length - 1;
      else return;
      event.preventDefault();
      options[nextIndex].focus();
    });
    $('options').append(button);
  });

  const complete = step === priorityQuestionIndex ? (answers[step] || []).length > 0 : answers[step] !== undefined;
  $('next').disabled = !complete;
  $('next').querySelector('span:first-child').textContent = step === questions.length - 1 ? 'Review your answers' : 'Continue';
  persistProgress();
  $('question').focus({ preventScroll: true });
}

function selectAnswer(index) {
  if (step === priorityQuestionIndex) {
    const chosen = answers[step] || [];
    if (chosen.includes(index)) answers[step] = chosen.filter(value => value !== index);
    else if (chosen.length < 3) answers[step] = [...chosen, index];
    else {
      $('quizError').textContent = 'Choose no more than three priorities.';
      return;
    }
  } else {
    answers[step] = index;
  }
  persistProgress();
  renderQuestion();
  const selected = [...$('options').querySelectorAll('.option')].find(button => button.getAttribute('aria-pressed') === 'true');
  selected?.focus({ preventScroll: true });
}

$('back').addEventListener('click', () => {
  if (step > 0) step--;
  else { showScreen('landing'); return; }
  persistProgress();
  renderQuestion();
});
$('next').addEventListener('click', () => {
  if ($('next').disabled) return;
  if (step < questions.length - 1) {
    step++;
    persistProgress();
    renderQuestion();
  } else {
    renderReview();
  }
});

function renderReview() {
  showScreen('review');
  $('reviewList').replaceChildren();
  questions.forEach((question, index) => {
    const value = index === priorityQuestionIndex
      ? (answers[index] || []).map(option => questions[index][1][option]).join(', ')
      : (answers[index] === undefined ? 'Not answered' : question[1][answers[index]]);
    const row = document.createElement('article');
    row.className = 'review-item';
    const number = document.createElement('span');
    number.className = 'review-number';
    number.textContent = String(index + 1).padStart(2, '0');
    const copy = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = question[0];
    const answer = document.createElement('span');
    answer.textContent = value || 'Not answered';
    copy.append(title, answer);
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => { step = index; persistProgress(); renderQuestion(); });
    row.append(number, copy, edit);
    $('reviewList').append(row);
  });
}

$('reviewBack').addEventListener('click', () => { step = questions.length - 1; persistProgress(); renderQuestion(); });
$('reviewContinue').addEventListener('click', () => showScreen('birth'));
$('birthBack').addEventListener('click', renderReview);

$('date').max = new Date().toISOString().slice(0, 10);
try {
  for (const timezone of Intl.supportedValuesOf('timeZone')) {
    const option = document.createElement('option');
    option.value = timezone;
    $('zones').append(option);
  }
} catch {
  // Browsers without supportedValuesOf can still use the IANA text field.
}
const deviceTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
if (deviceTimezone) $('deviceTimezone').textContent = deviceTimezone;
$('suggestTimezone').addEventListener('click', () => {
  if (deviceTimezone) $('tz').value = deviceTimezone;
});

$('birthForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  $('generate').disabled = true;
  $('birthError').textContent = '';
  $('generate').querySelector('.button-label').textContent = 'Calculating your map…';
  $('loadingMessage').textContent = 'Calculating your planetary positions...';
  showScreen('calculating');
  startLoadingMessages();

  const payload = {
    date: $('date').value,
    time: $('time').value,
    birthplace: $('place').value.trim(),
    timezone: $('tz').value.trim(),
    fold: Number($('fold').value),
    mode: $('mode').value,
    priorities: (answers[priorityQuestionIndex] || []).map(index => String.fromCharCode(65 + index)),
    answers: Object.fromEntries(Object.entries(answers).filter(([key]) => key !== String(priorityQuestionIndex)).map(([key, value]) => [key, String(value)]))
  };

  try {
    const response = await fetch('/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) {
      const detail = Array.isArray(data.detail) ? data.detail.map(item => item.msg).join(' ') : data.detail;
      throw new Error(detail || 'Please check the birth details and try again.');
    }
    report = data;
    selectedForComparison.clear();
    clearSavedProgress();
    answers = { ...answers };
    renderReport();
  } catch (error) {
    showScreen('birth');
    $('birthError').textContent = error.message === 'Failed to fetch'
      ? 'Unable to reach the calculation service. Check your connection and try again.'
      : error.message || 'Unable to calculate the report.';
  } finally {
    stopLoadingMessages();
    $('generate').disabled = false;
    $('generate').querySelector('.button-label').textContent = 'Calculate my map';
  }
});

function startLoadingMessages() {
  const messages = [
    'Calculating your planetary positions...',
    'Mapping your celestial pathways...',
    'Discovering your geographical connections...',
    'Preparing your personalized atlas...'
  ];
  let index = 0;
  $('loadingMessage').textContent = messages[index];
  window.clearInterval(messageTimer);
  messageTimer = window.setInterval(() => {
    index = (index + 1) % messages.length;
    $('loadingMessage').textContent = messages[index];
  }, 1650);
}

function stopLoadingMessages() {
  window.clearInterval(messageTimer);
  messageTimer = 0;
}

function textNode(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function countryFlag(country) {
  const code = /^USA, [A-Z]{2}$/.test(country) ? 'US' : countryCodes[country];
  if (!code) return '✦';
  return [...code].map(letter => String.fromCodePoint(0x1f1e6 + letter.charCodeAt(0) - 65)).join('');
}

function formatScore(value) {
  return Number(value).toFixed(2);
}

function renderTable(target, headers, rows) {
  const wrapper = document.createElement('div');
  wrapper.className = 'table-wrap';
  const table = document.createElement('table');
  const heading = table.createTHead().insertRow();
  headers.forEach(label => heading.append(textNode('th', label)));
  const body = table.createTBody();
  rows.forEach(values => {
    const row = body.insertRow();
    values.forEach(value => row.append(textNode('td', String(value))));
  });
  wrapper.append(table);
  $(target).replaceChildren(wrapper);
}

function renderReport() {
  showScreen('results');
  const home = report.highlights.home;
  $('resultUtc').textContent = report.utc;
  $('headline').textContent = `Your soul home: ${home.city}`;
  const lifestyle = answers[9] === undefined ? '' : questions[9][1][answers[9]];
  const focus = (answers[priorityQuestionIndex] || []).map(index => questions[priorityQuestionIndex][1][index]).join(', ');
  const archetype = answers[9] === 4 ? 'The Explorer' : 'Your personal profile';
  $('profile').textContent = [archetype, lifestyle, focus ? `Priorities: ${focus}` : ''].filter(Boolean).join(' · ');
  $('soul-home-title').textContent = home.city;
  $('homeCountry').textContent = home.country;
  $('homeFlag').textContent = countryFlag(home.country);
  $('homeLine').textContent = home.featured_line;
  $('homeDistance').textContent = `${Math.round(home.distance_km)} km`;
  $('homeScore').textContent = formatScore(home.score);
  $('homeDescription').textContent = 'Your home reference is the nearest Moon IC line in this model. Use this place as a prompt for reflection—not a recommendation or prediction.';
  $('homeCoordinate').textContent = `${Math.abs(home.lat).toFixed(2)}° ${home.lat >= 0 ? 'N' : 'S'}  /  ${Math.abs(home.lon).toFixed(2)}° ${home.lon >= 0 ? 'E' : 'W'}`;
  $('focusHome').onclick = () => focusMapCity(home);
  $('focusHomeMap').onclick = () => focusMapCity(home);
  const pin = document.querySelector('.destination-ping');
  pin.style.left = `${(home.lon + 180) / 360 * 100}%`;
  pin.style.top = `${(90 - home.lat) / 180 * 100}%`;

  renderHighlightCards();
  renderCityRows();
  renderPlanetFilters();
  renderAngleFilters();
  renderWeightBars();
  renderTable('japan', ['City', 'Model score', 'Nearest planetary line'], report.japan.map(city => [city.city, formatScore(city.score), `${city.nearest[0].line} · ${Math.round(city.nearest[0].km)} km`]));
  renderTable('planets', ['Planet', 'MC longitude', 'IC longitude'], report.planets.map(planet => [planet.planet, `${formatScore(planet.mc)}°`, `${formatScore(planet.ic)}°`]));
  renderPlanetExplanations();
  $('meta').textContent = `Swiss Ephemeris ${report.engine} · Moshier positions · ${report.count} historical city records · UTC ${report.utc} · Equal-weight leader: ${report.neutral_top[0].city}. ${report.ambiguous_time ? 'This local birth time occurs twice during a clock change; the selected occurrence is shown in the report. ' : ''}The city index includes historical names and approximate coordinates.`;
  updateCompareControls();
  drawSoulHomeMap();
  mapScale = 1;
  mapPan = { x: 0, y: 0 };
  drawMap();
  focusMapCity(home, false, 1.25);
  document.querySelectorAll('.reveal').forEach(observeReveal);
  requestAnimationFrame(() => $('results').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }));
}

function renderHighlightCards() {
  const root = $('highlights');
  root.replaceChildren();
  for (const [key, descriptor] of Object.entries(highlights)) {
    const city = report.highlights[key];
    const card = document.createElement('article');
    card.className = `chapter-card ${descriptor.className} reveal`;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${descriptor.title}: ${city.city}, ${city.country}. Focus on map.`);
    const icon = textNode('span', descriptor.icon, 'chapter-icon');
    icon.setAttribute('aria-hidden', 'true');
    const kicker = textNode('p', descriptor.kicker, 'chapter-kicker');
    const score = key === 'growth' ? city.score : city.categories?.[key];
    const scoreLabel = key === 'growth' ? 'OVERALL' : 'MODEL';
    const scoreElement = textNode('span', score === undefined ? '' : `${scoreLabel} ${formatScore(score)}`, 'chapter-score');
    const title = textNode('h3', descriptor.title);
    const place = textNode('p', `${countryFlag(city.country)}  ${city.city}, ${city.country}`, 'chapter-place');
    const line = textNode('p', `${city.featured_line} · ${Math.round(city.distance_km)} km from line`, 'chapter-detail');
    const explanation = textNode('p', descriptor.description, 'chapter-detail');
    card.append(icon, kicker, scoreElement, title, place, line, explanation);
    card.addEventListener('click', () => focusMapCity(city));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        focusMapCity(city);
      }
    });
    root.append(card);
  }
}

function mapCities() {
  const cities = new Map();
  for (const city of [...report.top, ...Object.values(report.highlights)]) {
    const key = `${city.city}:${city.lat}:${city.lon}`;
    if (!cities.has(key)) cities.set(key, city);
  }
  return [...cities.values()];
}

function renderPlanetFilters() {
  const target = $('planetLegend');
  target.replaceChildren();
  planets.forEach((planet, index) => {
    const label = document.createElement('label');
    label.className = 'planet-toggle';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    checkbox.addEventListener('change', () => drawMap());
    checkbox.dataset.planet = planet;
    const swatch = document.createElement('i');
    swatch.style.backgroundColor = planetColors[index];
    const name = textNode('span', planet);
    label.append(checkbox, swatch, name);
    target.append(label);
  });
}

function renderAngleFilters() {
  const target = $('angleFilters');
  target.replaceChildren();
  const title = textNode('span', 'Show line types', 'angle-filter-title');
  target.append(title);
  for (const angle of angles) {
    const label = document.createElement('label');
    label.className = 'angle-filter';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = true;
    input.dataset.angle = angle;
    input.addEventListener('change', drawMap);
    label.append(input, textNode('span', angle));
    target.append(label);
  }
}

function renderWeightBars() {
  const target = $('weights');
  target.replaceChildren();
  for (const [category, value] of Object.entries(report.weights)) {
    const row = document.createElement('div');
    row.className = 'weight';
    const bar = document.createElement('div');
    bar.className = 'track';
    const fill = document.createElement('div');
    fill.style.width = `${value * 100}%`;
    bar.append(fill);
    row.append(textNode('span', category), bar, textNode('span', `${(value * 100).toFixed(1)}%`));
    target.append(row);
  }
}

function renderCityRows() {
  const target = $('top');
  target.replaceChildren();
  const maximum = Math.max(1, ...report.top.map(city => city.score));
  const search = $('citySearch').value.trim().toLocaleLowerCase();
  const matches = report.top.filter(city => `${city.city} ${city.country}`.toLocaleLowerCase().includes(search));
  if (!matches.length) {
    target.append(textNode('p', 'No recommended city matches that search.', 'no-results'));
    return;
  }
  matches.forEach(city => {
    const rank = report.top.indexOf(city) + 1;
    const row = document.createElement('article');
    row.className = 'leader-row';
    row.dataset.city = city.city;
    row.dataset.country = city.country;
    const rankNode = textNode('span', String(rank).padStart(2, '0'), 'leader-rank');
    const cityIdentity = document.createElement('div');
    cityIdentity.className = 'leader-city';
    cityIdentity.append(textNode('span', countryFlag(city.country), 'country-flag'));
    const cityName = document.createElement('div');
    cityName.append(textNode('strong', city.city), textNode('small', city.country));
    cityIdentity.append(cityName);
    const meter = document.createElement('span');
    meter.className = 'leader-meter';
    const fill = document.createElement('i');
    fill.style.setProperty('--score-width', `${Math.max(3, city.score / maximum * 100)}%`);
    meter.append(fill);
    const score = textNode('span', formatScore(city.score), 'leader-score');
    const controls = document.createElement('div');
    controls.className = 'leader-controls';
    const compare = document.createElement('input');
    compare.type = 'checkbox';
    compare.className = 'compare-check';
    compare.checked = selectedForComparison.has(city.city);
    compare.setAttribute('aria-label', `Select ${city.city} for comparison`);
    compare.addEventListener('change', () => {
      if (compare.checked && selectedForComparison.size >= 2) {
        compare.checked = false;
        $('compareCount').textContent = 'Choose up to two cities';
        return;
      }
      if (compare.checked) selectedForComparison.add(city.city);
      else selectedForComparison.delete(city.city);
      updateCompareControls();
    });
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'leader-expand';
    toggle.textContent = '+';
    toggle.setAttribute('aria-label', `Show ${city.city} planetary details`);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      const expanded = row.classList.toggle('expanded');
      toggle.textContent = expanded ? '−' : '+';
      toggle.setAttribute('aria-expanded', String(expanded));
    });
    controls.append(compare, toggle);
    const details = document.createElement('div');
    details.className = 'leader-details';
    details.append(
      textNode('p', `Nearest calculated lines: ${city.nearest.map(line => `${line.line} · ${Math.round(line.km)} km`).join(' / ')}`),
      textNode('p', `Coordinates: ${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°`)
    );
    const mapButton = textNode('button', 'Focus this city on the map ↗');
    mapButton.type = 'button';
    mapButton.addEventListener('click', () => focusMapCity(city));
    details.append(mapButton);
    row.append(rankNode, cityIdentity, meter, score, controls, details);
    target.append(row);
  });
}

function updateCompareControls() {
  $('compareCount').textContent = `${selectedForComparison.size} / 2 selected`;
  $('compareButton').disabled = selectedForComparison.size !== 2;
  if (selectedForComparison.size !== 2) $('comparePanel').hidden = true;
}

$('compareButton').addEventListener('click', () => {
  const cities = [...selectedForComparison].map(name => report.top.find(city => city.city === name)).filter(Boolean);
  const panel = $('comparePanel');
  panel.replaceChildren();
  cities.forEach(city => {
    const article = document.createElement('article');
    article.className = 'compare-city';
    article.append(textNode('strong', `${countryFlag(city.country)} ${city.city}`));
    article.append(textNode('p', `${city.country} · model score ${formatScore(city.score)}`));
    article.append(textNode('p', `Nearest: ${city.nearest.slice(0, 3).map(line => `${line.line} (${Math.round(line.km)} km)`).join(' · ')}`));
    panel.append(article);
  });
  panel.hidden = false;
});

function canvasPoint(longitude, latitude, width, height) {
  return { x: (longitude + 180) / 360 * width, y: (90 - latitude) / 180 * height };
}

function transformedPoint(longitude, latitude, width, height) {
  const point = canvasPoint(longitude, latitude, width, height);
  return {
    x: width / 2 + mapPan.x + (point.x - width / 2) * mapScale,
    y: height / 2 + mapPan.y + (point.y - height / 2) * mapScale
  };
}

function clampMapPan() {
  const width = $('map').width;
  const height = $('map').height;
  if (mapScale < 1) {
    mapPan = { x: 0, y: 0 };
    return;
  }
  const maxX = width * (mapScale - 1) / 2;
  const maxY = height * (mapScale - 1) / 2;
  mapPan.x = Math.max(-maxX, Math.min(maxX, mapPan.x));
  mapPan.y = Math.max(-maxY, Math.min(maxY, mapPan.y));
}

function drawMap() {
  if (!report) return;
  const canvas = $('map');
  const context = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#0c1625';
  context.fillRect(0, 0, width, height);
  context.save();
  context.translate(width / 2 + mapPan.x, height / 2 + mapPan.y);
  context.scale(mapScale, mapScale);
  context.translate(-width / 2, -height / 2);

  if (world.complete && world.naturalWidth) {
    context.filter = 'brightness(.43) saturate(.45) hue-rotate(157deg) contrast(1.15)';
    context.drawImage(world, 0, 0, width, height);
    context.filter = 'none';
    context.globalCompositeOperation = 'multiply';
    context.fillStyle = 'rgba(32,52,80,.72)';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
  }
  context.strokeStyle = 'rgba(152,176,213,.13)';
  context.lineWidth = 1;
  for (let longitude = -150; longitude < 180; longitude += 30) {
    context.beginPath();
    context.moveTo((longitude + 180) / 360 * width, 0);
    context.lineTo((longitude + 180) / 360 * width, height);
    context.stroke();
  }
  for (let latitude = -60; latitude <= 60; latitude += 30) {
    context.beginPath();
    context.moveTo(0, (90 - latitude) / 180 * height);
    context.lineTo(width, (90 - latitude) / 180 * height);
    context.stroke();
  }

  const enabledPlanets = new Set([...document.querySelectorAll('[data-planet]:checked')].map(input => input.dataset.planet));
  const enabledAngles = new Set([...document.querySelectorAll('[data-angle]:checked')].map(input => input.dataset.angle));
  for (const [key, points] of Object.entries(report.lines)) {
    const [planet, angle] = key.split(' ');
    if (!enabledPlanets.has(planet) || !enabledAngles.has(angle)) continue;
    context.beginPath();
    context.strokeStyle = lineTint[planet];
    context.globalAlpha = .68;
    context.lineWidth = 1.35;
    context.setLineDash({ MC: [], IC: [7, 5], AC: [2, 4], DC: [9, 4, 2, 4] }[angle]);
    let previous = null;
    for (const [latitude, longitude] of points) {
      const point = canvasPoint(longitude, latitude, width, height);
      if (previous === null || Math.abs(longitude - previous) > 180) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
      previous = longitude;
    }
    context.stroke();
  }
  context.setLineDash([]);
  context.globalAlpha = 1;

  const homeKey = `${report.highlights.home.city}:${report.highlights.home.lat}:${report.highlights.home.lon}`;
  for (const city of mapCities()) {
    const point = canvasPoint(city.lon, city.lat, width, height);
    const isHome = `${city.city}:${city.lat}:${city.lon}` === homeKey;
    context.beginPath();
    context.arc(point.x, point.y, isHome ? 6 : 4, 0, Math.PI * 2);
    context.fillStyle = isHome ? '#f0d18a' : 'rgba(185,175,245,.94)';
    context.fill();
    context.strokeStyle = '#101426';
    context.lineWidth = 2;
    context.stroke();
    if (isHome) {
      context.beginPath();
      context.arc(point.x, point.y, 11, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(240,209,138,.6)';
      context.lineWidth = 1;
      context.stroke();
    }
  }
  context.restore();
}

function drawSoulHomeMap() {
  if (!report) return;
  const canvas = $('soulHomeMap');
  const context = canvas.getContext('2d');
  const city = report.highlights.home;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#0d1624';
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (world.complete && world.naturalWidth) {
    context.filter = 'brightness(.55) saturate(.52) hue-rotate(165deg)';
    context.drawImage(world, 0, 0, canvas.width, canvas.height);
    context.filter = 'none';
  }
  const point = canvasPoint(city.lon, city.lat, canvas.width, canvas.height);
  const gradient = context.createRadialGradient(point.x, point.y, 1, point.x, point.y, 95);
  gradient.addColorStop(0, 'rgba(232,201,135,.33)');
  gradient.addColorStop(1, 'rgba(232,201,135,0)');
  context.fillStyle = gradient;
  context.fillRect(point.x - 95, point.y - 95, 190, 190);
  context.beginPath();
  context.arc(point.x, point.y, 5, 0, Math.PI * 2);
  context.fillStyle = '#f1d491';
  context.shadowColor = '#f1d491';
  context.shadowBlur = 20;
  context.fill();
  context.shadowBlur = 0;
}

function focusMapCity(city, shouldScroll = true, scale = 1.75) {
  const width = $('map').width;
  const height = $('map').height;
  const point = canvasPoint(city.lon, city.lat, width, height);
  mapScale = scale;
  mapPan = { x: -(point.x - width / 2) * mapScale, y: -(point.y - height / 2) * mapScale };
  clampMapPan();
  drawMap();
  $('mapSelection').textContent = `${city.city}, ${city.country} · ${city.featured_line || city.nearest?.[0]?.line || 'recommended location'} · ${city.featured_line ? `${Math.round(city.distance_km)} km from reference line` : `model score ${formatScore(city.score)}`}`;
  if (shouldScroll) $('map').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
}

function resetMap() {
  mapScale = 1;
  mapPan = { x: 0, y: 0 };
  drawMap();
  $('mapSelection').textContent = 'Select a marker or planetary path to explore its details.';
}

$('resetMap').addEventListener('click', resetMap);
$('zoomIn').addEventListener('click', () => { mapScale = Math.min(4, mapScale * 1.25); clampMapPan(); drawMap(); });
$('zoomOut').addEventListener('click', () => { mapScale = Math.max(.75, mapScale / 1.25); clampMapPan(); drawMap(); });
$('fullscreenMap').addEventListener('click', () => {
  const container = $('mapContainer');
  fullscreenMapOpen = true;
  container.classList.add('map-fullscreen');
  $('exitFullscreenMap').hidden = false;
  $('fullscreenMap').setAttribute('aria-expanded', 'true');
  $('exitFullscreenMap').focus();
});
function closeFullscreenMap() {
  if (!fullscreenMapOpen) return;
  fullscreenMapOpen = false;
  $('mapContainer').classList.remove('map-fullscreen');
  $('exitFullscreenMap').hidden = true;
  $('fullscreenMap').setAttribute('aria-expanded', 'false');
  $('fullscreenMap').focus();
}
$('exitFullscreenMap').addEventListener('click', closeFullscreenMap);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeFullscreenMap();
});

function hitTest(offsetX, offsetY) {
  const canvas = $('map');
  const rect = canvas.getBoundingClientRect();
  const x = offsetX * canvas.width / rect.width;
  const y = offsetY * canvas.height / rect.height;
  let nearest = null;
  let distanceLimit = 15;
  for (const city of mapCities()) {
    const point = transformedPoint(city.lon, city.lat, canvas.width, canvas.height);
    const distance = Math.hypot(point.x - x, point.y - y);
    if (distance < distanceLimit) {
      nearest = { type: 'city', city };
      distanceLimit = distance;
    }
  }
  if (nearest) return nearest;
  const enabledPlanets = new Set([...document.querySelectorAll('[data-planet]:checked')].map(input => input.dataset.planet));
  const enabledAngles = new Set([...document.querySelectorAll('[data-angle]:checked')].map(input => input.dataset.angle));
  for (const [key, points] of Object.entries(report.lines)) {
    const [planet, angle] = key.split(' ');
    if (!enabledPlanets.has(planet) || !enabledAngles.has(angle)) continue;
    for (let index = 0; index < points.length; index += 8) {
      const point = transformedPoint(points[index][1], points[index][0], canvas.width, canvas.height);
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < distanceLimit) {
        nearest = { type: 'line', key };
        distanceLimit = distance;
      }
    }
  }
  return nearest;
}

function showMapHover(offsetX, offsetY) {
  const hit = hitTest(offsetX, offsetY);
  const tooltip = $('mapTooltip');
  const rect = $('map').getBoundingClientRect();
  if (!hit) {
    tooltip.hidden = true;
    return;
  }
  tooltip.textContent = hit.type === 'city'
    ? `${hit.city.city}, ${hit.city.country} · model score ${formatScore(hit.city.score)}`
    : `${hit.key} · ${angleDescriptions[hit.key.split(' ')[1]]}`;
  tooltip.hidden = false;
  const left = offsetX + 14;
  tooltip.style.left = `${Math.max(7, Math.min(rect.width - 235, left))}px`;
  tooltip.style.top = `${Math.max(7, offsetY - 38)}px`;
  $('map').style.cursor = hit.type === 'city' ? 'pointer' : 'crosshair';
}

const mapCanvas = $('map');
mapCanvas.addEventListener('wheel', event => {
  event.preventDefault();
  mapScale = Math.max(.75, Math.min(4, mapScale * (event.deltaY < 0 ? 1.1 : .91)));
  clampMapPan();
  drawMap();
}, { passive: false });
mapCanvas.addEventListener('pointerdown', event => {
  mapCanvas.setPointerCapture(event.pointerId);
  const rect = mapCanvas.getBoundingClientRect();
  dragStart = { x: event.clientX, y: event.clientY, panX: mapPan.x, panY: mapPan.y, moved: false, scaleX: mapCanvas.width / rect.width, scaleY: mapCanvas.height / rect.height };
});
mapCanvas.addEventListener('pointermove', event => {
  if (dragStart) {
    const dx = (event.clientX - dragStart.x) * dragStart.scaleX;
    const dy = (event.clientY - dragStart.y) * dragStart.scaleY;
    if (Math.abs(dx) + Math.abs(dy) > 4) dragStart.moved = true;
    mapPan.x = dragStart.panX + dx;
    mapPan.y = dragStart.panY + dy;
    clampMapPan();
    drawMap();
  }
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = requestAnimationFrame(() => showMapHover(event.offsetX, event.offsetY));
});
mapCanvas.addEventListener('pointerup', event => {
  if (!dragStart) return;
  const moved = dragStart.moved;
  dragStart = null;
  mapCanvas.releasePointerCapture(event.pointerId);
  if (moved) drawMap();
  else {
    const hit = hitTest(event.offsetX, event.offsetY);
    if (hit?.type === 'city') focusMapCity(hit.city);
    else if (hit?.type === 'line') $('mapSelection').textContent = `${hit.key} · ${angleDescriptions[hit.key.split(' ')[1]]}. This line is calculated from the birth moment.`;
  }
});
mapCanvas.addEventListener('pointerleave', () => { if (!dragStart) $('mapTooltip').hidden = true; });
mapCanvas.addEventListener('keydown', event => {
  const shift = event.shiftKey ? 60 : 25;
  if (event.key === '+' || event.key === '=') mapScale = Math.min(4, mapScale * 1.2);
  else if (event.key === '-') mapScale = Math.max(.75, mapScale / 1.2);
  else if (event.key === 'ArrowLeft') mapPan.x -= shift;
  else if (event.key === 'ArrowRight') mapPan.x += shift;
  else if (event.key === 'ArrowUp') mapPan.y -= shift;
  else if (event.key === 'ArrowDown') mapPan.y += shift;
  else if (event.key === '0') { resetMap(); return; }
  else return;
  event.preventDefault();
  clampMapPan();
  drawMap();
});

$('citySearch').addEventListener('input', () => {
  $('clearSearch').hidden = !$('citySearch').value;
  renderCityRows();
});
$('clearSearch').addEventListener('click', () => {
  $('citySearch').value = '';
  $('clearSearch').hidden = true;
  renderCityRows();
  $('citySearch').focus();
});
$('citySearch').addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  const query = $('citySearch').value.trim().toLocaleLowerCase();
  const city = mapCities().find(item => `${item.city} ${item.country}`.toLocaleLowerCase().includes(query));
  if (city) focusMapCity(city);
});

function saveBlob(blob, filename) {
  if (!blob) {
    $('mapSelection').textContent = 'This browser could not create the requested image. Try downloading the JSON report instead.';
    return;
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

$('downloadMap').addEventListener('click', () => mapCanvas.toBlob(blob => saveBlob(blob, 'soulatlas-world-map.png')));
$('downloadReport').addEventListener('click', () => saveBlob(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), 'soulatlas-report.json'));

const publicSiteUrl = document.querySelector('meta[name="public-site-url"]').content.replace(/\/+$/, '');
const archetypes = ['The City Seeker', 'The Tide Listener', 'The Quiet Ascent', 'The Grounded Wanderer', 'The Explorer', 'The World Curator'];

function drawWrappedText(context, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last && context.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last.trimEnd()}…`;
  }
  lines.forEach((value, index) => context.fillText(value, x, y + index * lineHeight));
}

function drawFittedText(context, text, x, y, maxWidth, fontSize, fontFamily, color) {
  let size = fontSize;
  context.font = `500 ${size}px ${fontFamily}`;
  while (context.measureText(text).width > maxWidth && size > 22) {
    size -= 2;
    context.font = `500 ${size}px ${fontFamily}`;
  }
  context.fillStyle = color;
  context.fillText(text, x, y);
}

function loadCardImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('A local share-card image could not be loaded.'));
    image.src = source;
  });
}

function drawMapIllustration(context, image, city, x, y, width, height) {
  context.fillStyle = '#0b1020';
  context.fillRect(x, y, width, height);
  const scale = Math.min(width / image.width, height / image.height);
  const imageWidth = image.width * scale;
  const imageHeight = image.height * scale;
  const imageX = x + (width - imageWidth) / 2;
  const imageY = y + (height - imageHeight) / 2;
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.filter = 'brightness(.68) saturate(.68)';
  context.drawImage(image, imageX, imageY, imageWidth, imageHeight);
  context.filter = 'none';
  context.fillStyle = 'rgba(7, 9, 20, .22)';
  context.fillRect(x, y, width, height);
  const markerX = imageX + ((city.lon + 180) / 360) * imageWidth;
  const markerY = imageY + ((90 - city.lat) / 180) * imageHeight;
  const radius = Math.max(8, width * .014);
  context.strokeStyle = 'rgba(231, 204, 143, .75)';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(markerX, markerY, radius * 2.4, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = '#f2d89d';
  context.shadowColor = '#e7cc8f';
  context.shadowBlur = 22;
  context.beginPath();
  context.arc(markerX, markerY, radius * .55, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.restore();
  context.strokeStyle = 'rgba(198, 207, 234, .2)';
  context.lineWidth = 1;
  context.strokeRect(x + .5, y + .5, width - 1, height - 1);
}

function drawShareBackground(context, width, height) {
  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, '#080b17');
  background.addColorStop(.58, '#11152a');
  background.addColorStop(1, '#211b32');
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  for (let index = 0; index < 85; index++) {
    const x = ((index * 7919) % 997) / 997 * width;
    const y = ((index * 6151) % 991) / 991 * height;
    context.globalAlpha = .14 + (index % 4) * .08;
    context.fillStyle = index % 7 === 0 ? '#e7cc8f' : '#d7d9f4';
    context.beginPath();
    context.arc(x, y, index % 9 === 0 ? 2 : 1, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawBrand(context, x, y) {
  context.fillStyle = '#e7cc8f';
  context.font = '600 26px sans-serif';
  context.fillText('✳', x, y);
  context.fillStyle = '#f0edf8';
  context.font = '500 19px sans-serif';
  context.fillText('SOULATLAS', x + 34, y);
}

function drawQr(context, image, x, y, size) {
  context.fillStyle = '#ffffff';
  context.fillRect(x, y, size, size);
  context.drawImage(image, x + size * .09, y + size * .09, size * .82, size * .82);
}

function drawShareCard(context, format, city, mapImage, qrImage) {
  const width = 1080;
  const height = format === 'story' ? 1920 : 1080;
  const margin = 72;
  const archetype = archetypes[answers[9]] || 'The Wayfinder';
  const line = city.featured_line || city.nearest?.[0]?.line || 'Planetary pathway';
  const explanation = city.distance_km === undefined
    ? `Your ${line} is part of the personal map leading you to ${city.city}.`
    : `Your ${line} lies ${Math.round(city.distance_km)} km from ${city.city}—a personal point of curiosity on your map.`;
  drawShareBackground(context, width, height);
  drawBrand(context, margin, format === 'story' ? 94 : 74);
  context.fillStyle = '#e7cc8f';
  context.font = '500 13px sans-serif';
  context.fillText('A PERSONAL MAP OF POSSIBILITY', margin, format === 'story' ? 151 : 124);
  context.fillStyle = '#f4f1f8';
  context.font = `500 ${format === 'story' ? 58 : 48}px Georgia, serif`;
  if (format === 'story') {
    context.fillText('Where in the world', margin, 235);
    context.fillText('do you belong?', margin, 306);
    drawMapIllustration(context, mapImage, city, margin, 366, width - margin * 2, 430);
    context.fillStyle = '#a58bff';
    context.font = '500 13px sans-serif';
    context.fillText('YOUR SOUL HOME', margin, 874);
    drawFittedText(context, city.city, margin, 943, width - margin * 2, 62, 'Georgia, serif', '#f4f1f8');
    context.fillStyle = '#c9c6d6';
    context.font = '24px sans-serif';
    context.fillText(`${countryFlag(city.country)}  ${city.country}`, margin, 989);
    context.fillStyle = '#e7cc8f';
    context.font = '500 16px sans-serif';
    context.fillText('YOUR PERSONALITY ARCHETYPE', margin, 1058);
    context.fillStyle = '#f0edf8';
    context.font = '500 26px Georgia, serif';
    context.fillText(archetype, margin, 1097);
    context.fillStyle = '#e7cc8f';
    context.font = '500 16px sans-serif';
    context.fillText(`PLANETARY LINE  ·  ${line}`, margin, 1154);
    context.fillStyle = '#b1b5c8';
    context.font = '19px sans-serif';
    drawWrappedText(context, explanation, margin, 1194, 850, 29, 3);
    drawQr(context, qrImage, margin, 1364, 204);
    context.fillStyle = '#9298ac';
    context.font = '500 12px sans-serif';
    context.fillText('SCAN TO EXPLORE', margin, 1595);
    context.fillStyle = '#f0edf8';
    context.font = '500 28px Georgia, serif';
    context.fillText('Discover your own Soul Home — Free.', margin, 1661);
    context.fillStyle = '#e7cc8f';
    context.font = '500 19px sans-serif';
    drawFittedText(context, publicSiteUrl, margin, 1706, width - margin * 2, 19, 'sans-serif', '#e7cc8f');
    context.fillStyle = '#777f96';
    context.font = '14px sans-serif';
    context.fillText('For reflection and entertainment—not a prediction.', margin, 1842);
  } else {
    context.fillText('Where in the world', margin, 188);
    context.fillText('do you belong?', margin, 245);
    drawMapIllustration(context, mapImage, city, margin, 276, width - margin * 2, 232);
    context.fillStyle = '#a58bff';
    context.font = '500 12px sans-serif';
    context.fillText('YOUR SOUL HOME', margin, 568);
    drawFittedText(context, city.city, margin, 622, 690, 48, 'Georgia, serif', '#f4f1f8');
    context.fillStyle = '#c9c6d6';
    context.font = '20px sans-serif';
    context.fillText(`${countryFlag(city.country)}  ${city.country}`, margin, 658);
    context.fillStyle = '#e7cc8f';
    context.font = '500 14px sans-serif';
    context.fillText('YOUR PERSONALITY ARCHETYPE', margin, 710);
    context.fillStyle = '#f0edf8';
    context.font = '500 23px Georgia, serif';
    context.fillText(archetype, margin, 743);
    context.fillStyle = '#e7cc8f';
    context.font = '500 14px sans-serif';
    context.fillText(`PLANETARY LINE  ·  ${line}`, margin, 783);
    context.fillStyle = '#b1b5c8';
    context.font = '16px sans-serif';
    drawWrappedText(context, explanation, margin, 813, 680, 23, 3);
    drawQr(context, qrImage, 822, 585, 184);
    context.fillStyle = '#9298ac';
    context.font = '500 11px sans-serif';
    context.fillText('SCAN TO EXPLORE', 840, 789);
    context.fillStyle = '#f0edf8';
    context.font = '500 22px Georgia, serif';
    context.fillText('Discover your own Soul Home — Free.', margin, 952);
    context.fillStyle = '#e7cc8f';
    context.font = '500 17px sans-serif';
    drawFittedText(context, publicSiteUrl, margin, 986, width - margin * 2, 17, 'sans-serif', '#e7cc8f');
    context.fillStyle = '#777f96';
    context.font = '13px sans-serif';
    context.fillText('For reflection and entertainment—not a prediction.', margin, 1040);
  }
  return { width, height };
}

async function createShareCard(format) {
  const city = report.highlights.home;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = format === 'story' ? 1920 : 1080;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not create a share card.');
  const [mapImage, qrImage] = await Promise.all([
    loadCardImage('/static/world.png'),
    loadCardImage('/api/share-qr.svg')
  ]);
  drawShareCard(context, format, city, mapImage, qrImage);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('This browser could not export a PNG share card.');
  return { blob, filename: `soulatlas-soul-home-${format}.png`, city };
}

function saveShareCard(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function shareMessage(city) {
  return `I discovered my Soul Home using SoulAtlas! Mine is ${city.city}, ${city.country}. 🌍✨\n\nWhere in the world do you belong?\n\nDiscover yours for free: ${publicSiteUrl}`;
}

async function copyPublicLink() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(publicSiteUrl);
    } else {
      throw new Error('Clipboard API unavailable');
    }
  } catch {
    const input = document.createElement('textarea');
    input.value = publicSiteUrl;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (!copied) throw new Error('Your browser did not allow the link to be copied.');
  }
}

$('downloadShareCard').addEventListener('click', async () => {
  try {
    const card = await createShareCard($('shareFormat').value);
    saveShareCard(card.blob, card.filename);
    $('shareStatus').textContent = 'Your high-resolution share card is ready.';
  } catch (error) {
    $('shareStatus').textContent = error.message || 'The share card could not be created.';
  }
});

$('shareHome').addEventListener('click', async () => {
  try {
    const card = await createShareCard($('shareFormat').value);
    const file = new File([card.blob], card.filename, { type: 'image/png' });
    const payload = {
      title: `My SoulAtlas Soul Home: ${card.city.city}`,
      text: shareMessage(card.city),
      url: publicSiteUrl
    };
    const canShareImage = navigator.canShare?.({ files: [file] }) || false;
    if (canShareImage) payload.files = [file];
    if (navigator.share) {
      await navigator.share(payload);
      if (!canShareImage) {
        saveShareCard(card.blob, card.filename);
        $('shareStatus').textContent = 'Your link was shared; the image card was downloaded because image sharing is not supported here.';
      } else {
        $('shareStatus').textContent = 'Your SoulAtlas card is ready to share.';
      }
    } else {
      saveShareCard(card.blob, card.filename);
      $('shareStatus').textContent = 'Image sharing is not available here, so your card was downloaded.';
    }
  } catch (error) {
    $('shareStatus').textContent = error.name === 'AbortError'
      ? 'Sharing was cancelled.'
      : error.message || 'The share card could not be shared. Try downloading it instead.';
  }
});

$('copyShareLink').addEventListener('click', async () => {
  try {
    await copyPublicLink();
    $('shareStatus').textContent = 'The public SoulAtlas link was copied.';
  } catch (error) {
    $('shareStatus').textContent = error.message || 'The public link could not be copied.';
  }
});

$('restart').addEventListener('click', () => {
  step = 0;
  answers = {};
  report = null;
  selectedForComparison.clear();
  clearSavedProgress();
  $('birthForm').reset();
  $('citySearch').value = '';
  updateResumeLabels();
  showScreen('landing');
});

let revealObserver;
if ('IntersectionObserver' in window) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  if (!prefersReducedMotion()) document.body.classList.add('motion-enabled');
}

function observeReveal(element) {
  if (!element.classList.contains('reveal')) return;
  if (prefersReducedMotion() || !revealObserver) {
    element.classList.add('is-visible');
    return;
  }
  revealObserver.observe(element);
}
document.querySelectorAll('.reveal').forEach(observeReveal);
restoreProgress();
