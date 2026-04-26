/* ── HealthConnect Demo Website — script.js ── */

// ── Toast helper ──────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Smooth scroll for nav ─────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  });
});

// ── DEMO PHONE: screen switching ─────────────────────────────
const screens = {
  language: document.getElementById('screen-language'),
  login:    document.getElementById('screen-login'),
  home:     document.getElementById('screen-home'),
  symptom:  document.getElementById('screen-symptom'),
  booking:  document.getElementById('screen-booking'),
  emergency:document.getElementById('screen-emergency'),
  medicine: document.getElementById('screen-medicine'),
  records:  document.getElementById('screen-records'),
  videocall:document.getElementById('screen-videocall'),
};

function showScreen(name) {
  Object.values(screens).forEach(s => s && s.classList.remove('active'));
  if (screens[name]) screens[name].classList.add('active');
  document.querySelectorAll('.screen-btn').forEach(b => {
    b.classList.toggle('active-btn', b.dataset.screen === name);
  });
}

document.querySelectorAll('.screen-btn').forEach(btn => {
  btn.addEventListener('click', () => showScreen(btn.dataset.screen));
});

// Language card selection
document.querySelectorAll('.lang-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.lang-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    const code = card.dataset.code;
    if(typeof applyLanguage === 'function') applyLanguage(code);
    showToast(`Language set to ${card.querySelector('.native').textContent}. Continuing...`);
    setTimeout(() => showScreen('login'), 1200);
  });
});

// Login flow
const phoneInput  = document.getElementById('phone-input');
const otpRow      = document.getElementById('otp-row');
const loginBtn    = document.getElementById('login-btn');
let otpSent = false;

function updateLoginBtn() {
  if (!otpSent) {
    loginBtn.disabled = phoneInput.value.length !== 10;
  } else {
    loginBtn.disabled = document.getElementById('otp-input').value.length !== 6;
  }
}

phoneInput && phoneInput.addEventListener('input', () => {
  phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
  updateLoginBtn();
});

document.getElementById('otp-input') && document.getElementById('otp-input').addEventListener('input', () => {
  const el = document.getElementById('otp-input');
  el.value = el.value.replace(/\D/g, '').slice(0, 6);
  updateLoginBtn();
});

loginBtn && loginBtn.addEventListener('click', () => {
  if (!otpSent) {
    otpSent = true;
    otpRow.classList.add('visible');
    loginBtn.textContent = 'Verify OTP';
    loginBtn.disabled = true;
    showToast('OTP sent to +91 ' + phoneInput.value);
  } else {
    loginBtn.textContent = 'Verifying...';
    loginBtn.disabled = true;
    setTimeout(() => {
      showToast('Login successful! Welcome, Ramesh 👋');
      setTimeout(() => showScreen('home'), 800);
      otpSent = false;
      loginBtn.textContent = 'Login';
      otpRow.classList.remove('visible');
      if (phoneInput) phoneInput.value = '';
      const oi = document.getElementById('otp-input');
      if (oi) oi.value = '';
    }, 1000);
  }
});

document.getElementById('skip-demo') && document.getElementById('skip-demo').addEventListener('click', () => {
  showToast('Demo Mode → Entering Home');
  setTimeout(() => showScreen('home'), 600);
});

// Symptom checker interactions
document.querySelectorAll('.symptom-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('chip-selected');
  });
});

document.getElementById('check-btn') && document.getElementById('check-btn').addEventListener('click', () => {
  const selected = document.querySelectorAll('.symptom-chip.chip-selected');
  const text = document.getElementById('symptom-text')?.value;
  if (selected.length === 0 && !text) {
    showToast('Please select at least one symptom');
    return;
  }
  const result = document.getElementById('symptom-result');
  if (result) {
    result.style.display = 'none';
    document.getElementById('check-loading').style.display = 'flex';
  }
  setTimeout(() => {
    document.getElementById('check-loading').style.display = 'none';
    if (result) {
      result.style.display = 'block';
      result.style.animation = 'slideIn .4s ease';
    }
  }, 1500);
});

// Doctor booking: expand/collapse
document.querySelectorAll('.doc-row').forEach(row => {
  row.addEventListener('click', () => {
    const slots = row.nextElementSibling;
    if (!slots || !slots.classList.contains('slots-panel')) return;
    const isOpen = slots.style.display === 'block';
    document.querySelectorAll('.slots-panel').forEach(p => p.style.display = 'none');
    document.querySelectorAll('.doc-row').forEach(r => r.classList.remove('expanded'));
    if (!isOpen) { slots.style.display = 'block'; row.classList.add('expanded'); }
  });
});

document.querySelectorAll('.slot-chip').forEach(chip => {
  chip.addEventListener('click', e => {
    e.stopPropagation();
    const panel = chip.closest('.slots-panel');
    panel.querySelectorAll('.slot-chip').forEach(c => c.classList.remove('slot-selected'));
    chip.classList.add('slot-selected');
    panel.querySelector('.book-btn').disabled = false;
  });
});

document.querySelectorAll('.book-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const panel = btn.closest('.slots-panel');
    const slot = panel.querySelector('.slot-chip.slot-selected')?.textContent;
    const docName = panel.previousElementSibling?.querySelector('.doc-name')?.textContent;
    showToast(`✅ Appointment booked with ${docName} at ${slot}`);
    panel.style.display = 'none';
  });
});

// Emergency button
let calling = false, countdown = 3, callTimer = null;
const sosBtn = document.getElementById('sos-btn');
const sosLabel = document.getElementById('sos-label');
const sosSub = document.getElementById('sos-sub');
const cancelBtn = document.getElementById('cancel-call');
const calledDialog = document.getElementById('called-dialog');

sosBtn && sosBtn.addEventListener('click', () => {
  if (calling) return;
  calling = true; countdown = 3;
  sosLabel.textContent = 'Calling 108 Ambulance...';
  sosSub.textContent = 'Tap below to cancel';
  sosBtn.innerHTML = `<span style="font-size:48px;font-weight:800;color:#C62828">${countdown}</span><br><span style="font-size:11px;color:#C62828;font-weight:600">Calling...</span>`;
  cancelBtn.style.display = 'block';
  callTimer = setInterval(() => {
    countdown--;
    if (countdown <= 0) {
      clearInterval(callTimer);
      calling = false;
      sosBtn.innerHTML = `<span style="font-size:30px">🚑</span>`;
      cancelBtn.style.display = 'none';
      sosLabel.textContent = 'TAP to call 108 Ambulance';
      sosSub.textContent = 'One tap — instant help';
      calledDialog.style.display = 'flex';
    } else {
      sosBtn.innerHTML = `<span style="font-size:48px;font-weight:800;color:#C62828">${countdown}</span><br><span style="font-size:11px;color:#C62828;font-weight:600">Calling...</span>`;
    }
  }, 1000);
});

cancelBtn && cancelBtn.addEventListener('click', () => {
  clearInterval(callTimer); calling = false;
  sosBtn.innerHTML = `<span style="font-size:30px">🚑</span>`;
  cancelBtn.style.display = 'none';
  sosLabel.textContent = 'TAP to call 108 Ambulance';
  sosSub.textContent = 'One tap — instant help';
});

document.getElementById('called-back') && document.getElementById('called-back').addEventListener('click', () => {
  calledDialog.style.display = 'none';
  showScreen('home');
});

// Medicine tracker: dose checkboxes
document.querySelectorAll('.dose-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('dose-taken');
    updateMedProgress();
  });
});

function updateMedProgress() {
  const total = document.querySelectorAll('.dose-chip').length;
  const taken = document.querySelectorAll('.dose-chip.dose-taken').length;
  const pct = total > 0 ? Math.round((taken / total) * 100) : 0;
  const bar = document.getElementById('med-progress-bar');
  const label = document.getElementById('med-progress-label');
  const circle = document.getElementById('med-circle');
  if (bar) bar.style.width = pct + '%';
  if (label) label.textContent = `${taken} / ${total} doses`;
  if (circle) circle.textContent = pct + '%';
}

// Video call: join button
document.querySelectorAll('.join-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    showToast(`📹 Connecting to ${name}...`);
  });
});

// Records: filter chips
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('filter-active'));
    chip.classList.add('filter-active');
  });
});

// Home feature cards → navigate to screen
document.querySelectorAll('.feat-card-demo[data-nav]').forEach(card => {
  card.addEventListener('click', () => {
    showScreen(card.dataset.nav);
    document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
  });
});

// ── Nav highlight on scroll ────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 100) current = s.id; });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? 'var(--primary)' : '';
  });
}, { passive: true });

// ── Init ────────────────────────────────────────────────────────
showScreen('language');

// ── i18n Translation Logic ──────────────────────────────────────
const i18n = {
    'en': {
      'appName': 'HealthConnect',
      'tagline': 'Rural Health Assistant',
      'hello': 'Hello',
      'symptoms': 'Symptoms',
      'doctor': 'Doctor',
      'emergency': 'Emergency',
      'videoCall': 'Video Call',
      'medicine': 'Medicine',
      'records': 'Records',
      'checkSymptoms': 'Check Symptoms',
      'callAmbulance': 'Call',
      'login': 'Login',
      'phone': 'Phone Number',
      'otp': 'Enter OTP',
      'skip': 'Demo Mode',
      'fever': 'Fever',
      'cold': 'Cold',
      'pain': 'Pain',
      'vomiting': 'Vomiting',
      'langName': 'English'
    },
    'hi': {
      'appName': 'हेल्थकनेक्ट',
      'tagline': 'ग्रामीण स्वास्थ्य सहायक',
      'hello': 'नमस्ते',
      'symptoms': 'लक्षण',
      'doctor': 'डॉक्टर',
      'emergency': 'आपात',
      'videoCall': 'वीडियो कॉल',
      'medicine': 'दवाई',
      'records': 'रिकॉर्ड',
      'checkSymptoms': 'जाँचें',
      'callAmbulance': 'कॉल करें',
      'login': 'लॉगिन',
      'phone': 'फ़ोन नंबर',
      'otp': 'OTP दर्ज करें',
      'skip': 'डेमो मोड',
      'fever': 'बुखार',
      'cold': 'सर्दी',
      'pain': 'दर्द',
      'vomiting': 'उल्टी',
      'langName': 'हिन्दी'
    },
    'ta': {
      'appName': 'ஹெல்த்கனெக்ட்',
      'tagline': 'கிராமப்புற சுகாதார உதவியாளர்',
      'hello': 'வணக்கம்',
      'symptoms': 'அறிகுறிகள்',
      'doctor': 'மருத்துவர்',
      'emergency': 'அவசரம்',
      'videoCall': 'வீடியோ அழைப்பு',
      'medicine': 'மருந்து',
      'records': 'பதிவுகள்',
      'checkSymptoms': 'சரிபார்',
      'callAmbulance': 'அழைக்க',
      'login': 'உள்நுழை',
      'phone': 'தொலைபேசி எண்',
      'otp': 'OTP உள்ளிட',
      'skip': 'டெமோ முறை',
      'fever': 'காய்ச்சல்',
      'cold': 'சளி',
      'pain': 'வலி',
      'vomiting': 'வாந்தி',
      'langName': 'தமிழ்'
    },
    'te': {
      'appName': 'హెల్త్‌కనెక్ట్',
      'tagline': 'గ్రామీణ ఆరోగ్య సహాయకుడు',
      'hello': 'నమస్కారం',
      'symptoms': 'లక్షణాలు',
      'doctor': 'వైద్యుడు',
      'emergency': 'అత్యవసరం',
      'videoCall': 'వీడియో కాల్',
      'medicine': 'మందు',
      'records': 'రికార్డులు',
      'checkSymptoms': 'తనిఖీ',
      'callAmbulance': 'కాల్',
      'login': 'లాగిన్',
      'phone': 'ఫోన్ నంబర్',
      'otp': 'OTP నమోదు',
      'skip': 'డెమో మోడ్',
      'fever': 'జ్వరం',
      'cold': 'జలుబు',
      'pain': 'నొప్పి',
      'vomiting': 'వాంతి',
      'langName': 'తెలుగు'
    },
    'mr': {
      'appName': 'हेल्थकनेक्ट',
      'tagline': 'ग्रामीण स्वास्थ्य सहायक',
      'hello': 'नमस्कार',
      'symptoms': 'लक्षणे',
      'doctor': 'डॉक्टर',
      'emergency': 'आणीबाणी',
      'videoCall': 'व्हिडिओ कॉल',
      'medicine': 'औषध',
      'records': 'रेकॉर्ड',
      'checkSymptoms': 'तपासा',
      'callAmbulance': 'कॉल',
      'login': 'लॉगिन',
      'phone': 'फोन नंबर',
      'otp': 'OTP प्रविष्ट करा',
      'skip': 'डेमो मोड',
      'fever': 'ताप',
      'cold': 'सर्दी',
      'pain': 'वेदना',
      'vomiting': 'उलट्या',
      'langName': 'मराठी'
    },
    'bn': {
      'appName': 'হেলথকানেক্ট',
      'tagline': 'গ্রামীণ স্বাস্থ্য সহকারী',
      'hello': 'হ্যালো',
      'symptoms': 'উপসর্গ',
      'doctor': 'ডাক্তার',
      'emergency': 'জরুরী',
      'videoCall': 'ভিডিও কল',
      'medicine': 'ওষুধ',
      'records': 'রেকর্ড',
      'checkSymptoms': 'পরীক্ষা',
      'callAmbulance': 'কল',
      'login': 'লগইন',
      'phone': 'ফোন নম্বর',
      'otp': 'OTP লিখুন',
      'skip': 'ডেমো মোড',
      'fever': 'জ্বর',
      'cold': 'সর্দি',
      'pain': 'ব্যথা',
      'vomiting': 'বমি',
      'langName': 'বাংলা'
    },
    'kn': {
      'appName': 'ಹೆಲ್ತ್‌ಕನೆಕ್ಟ್',
      'tagline': 'ಗ್ರಾಮೀಣ ಆರೋಗ್ಯ ಸಹಾಯಕ',
      'hello': 'ಹಲೋ',
      'symptoms': 'ಲಕ್ಷಣಗಳು',
      'doctor': 'ವೈದ್ಯರು',
      'emergency': 'ತುರ್ತು',
      'videoCall': 'ವೀಡಿಯೊ ಕರೆ',
      'medicine': 'ಔಷಧ',
      'records': 'ದಾಖಲೆಗಳು',
      'checkSymptoms': 'ಪರಿಶೀಲಿಸಿ',
      'callAmbulance': 'ಕರೆ',
      'login': 'ಲಾಗಿನ್',
      'phone': 'ಫೋನ್ ಸಂಖ್ಯೆ',
      'otp': 'OTP ನಮೂದಿಸಿ',
      'skip': 'ಡೆಮೊ ಮೋಡ್',
      'fever': 'ಜ್ವರ',
      'cold': 'ಶೀತ',
      'pain': 'ನೋವು',
      'vomiting': 'ವಾಂತಿ',
      'langName': 'ಕನ್ನಡ'
    },
    'ml': {
      'appName': 'ഹെൽത്ത് കണക്ട്',
      'tagline': 'ഗ്രാമീണ ആരോഗ്യ സഹായി',
      'hello': 'ഹലോ',
      'symptoms': 'ലക്ഷണങ്ങൾ',
      'doctor': 'ഡോക്ടർ',
      'emergency': 'അടിയന്തരം',
      'videoCall': 'വീഡിയോ കോൾ',
      'medicine': 'മരുന്ന്',
      'records': 'രേഖകൾ',
      'checkSymptoms': 'പരിശോധിക്കുക',
      'callAmbulance': 'കോൾ',
      'login': 'ലോഗിൻ',
      'phone': 'ഫോൺ നമ്പർ',
      'otp': 'OTP നൽകുക',
      'skip': 'ഡെമോ മോഡ്',
      'fever': 'പനി',
      'cold': 'ജലദോഷം',
      'pain': 'വേദന',
      'vomiting': 'ഛർദ്ദി',
      'langName': 'മലയാളം'
    }
};

let currentLang = 'en';

function applyLanguage(code) {
  const t = i18n[code] || i18n['en'];
  currentLang = code;
  
  // Login Screen
  const loginTitle = document.querySelector('#screen-login .login-header h3');
  const loginDesc = document.querySelector('#screen-login .login-header p');
  const loginPhone = document.querySelector('#screen-login .input-label');
  const loginOtp = document.querySelector('#otp-row .input-label');
  const loginBtnEl = document.querySelector('#login-btn');
  const skipBtn = document.querySelector('#skip-demo');
  
  if(loginTitle) loginTitle.textContent = t.appName;
  if(loginDesc) loginDesc.textContent = t.tagline;
  if(loginPhone) loginPhone.innerHTML = '📱 ' + t.phone;
  if(loginOtp) loginOtp.innerHTML = '🔒 ' + t.otp;
  if(loginBtnEl && !otpSent) loginBtnEl.textContent = t.login;
  if(skipBtn) skipBtn.textContent = t.skip + ' →';

  // Home Screen
  const homeAppName = document.querySelector('#screen-home .app-name');
  const homeLangPill = document.querySelector('#screen-home .lang-pill');
  const homeGreeting = document.querySelector('#screen-home .hi');
  const fnames = document.querySelectorAll('#screen-home .fname');
  
  if(homeAppName) homeAppName.textContent = t.appName;
  if(homeLangPill) homeLangPill.textContent = '🌐 ' + t.langName;
  if(homeGreeting) homeGreeting.textContent = t.hello + ', Ramesh 👋';
  
  if(fnames.length >= 6) {
    fnames[0].textContent = t.symptoms;
    fnames[1].textContent = t.doctor;
    fnames[2].textContent = t.emergency;
    fnames[3].textContent = t.videoCall;
    fnames[4].textContent = t.medicine;
    fnames[5].textContent = t.records;
  }

  // Symptom Checker Screen
  const sympTitle = document.querySelector('#screen-symptom h3');
  const sympChips = document.querySelectorAll('#screen-symptom .symptom-chip');
  const sympCheckBtn = document.querySelector('#check-btn');
  
  if(sympTitle) sympTitle.textContent = t.symptoms;
  if(sympChips.length >= 4) {
    sympChips[0].innerHTML = '🤒 ' + t.fever;
    sympChips[1].innerHTML = '🤧 ' + t.cold;
    sympChips[2].innerHTML = '🤕 ' + t.pain;
    sympChips[3].innerHTML = '🤮 ' + t.vomiting;
  }
  if(sympCheckBtn) sympCheckBtn.textContent = t.checkSymptoms;

  // Emergency Screen
  const sosLabel = document.querySelector('#sos-label');
  if(sosLabel) sosLabel.textContent = 'TAP to ' + t.callAmbulance + ' 108';
}
