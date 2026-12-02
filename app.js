// ==================== CLOUDINARY CONFIG (RECOMMENDED FOR SHORT PHOTO LINKS) ====================
const CLOUDINARY_CLOUD_NAME = 'lhyw1pqk'; // e.g. 'dxyz123abc'
const CLOUDINARY_UPLOAD_PRESET = 'gradpulse_unsigned'; // e.g. 'gradpulse_unsigned'

const THEMES = [
  { id: 'obsidian-gold', name: 'Obsidian & Gold', tag: 'Luxury', icon: '🎓', swatch: '#eab308', colors: ['#eab308', '#ffffff', '#f59e0b'] },
  { id: 'blush-pearl', name: 'Blush & Pearl', tag: 'Girlish', icon: '🌸', swatch: '#e11d48', colors: ['#e11d48', '#fb7185', '#fde047'] },
  { id: 'midnight-slate', name: 'Midnight Slate', tag: 'Manly', icon: '🥂', swatch: '#38bdf8', colors: ['#38bdf8', '#818cf8', '#f8fafc'] },
  { id: 'classic-academic', name: 'Classic Academic', tag: 'Formal', icon: '📜', swatch: '#881337', colors: ['#881337', '#d97706', '#fef3c7'] },
  { id: 'tech-cyber', name: 'Tech & Cyber', tag: 'IT / CS', icon: '💻', swatch: '#10b981', colors: ['#10b981', '#34d399', '#ecfdf5'] },
  { id: 'clinical-scrubs', name: 'Clinical & Scrubs', tag: 'Medical', icon: '🩺', swatch: '#0d9488', colors: ['#0d9488', '#2dd4bf', '#ffffff'] },
  { id: 'edu-chalkboard', name: 'Chalkboard', tag: 'Education', icon: '📚', swatch: '#facc15', colors: ['#facc15', '#a3e635', '#fefce8'] },
  { id: 'law-gavel', name: 'Law & Gavel', tag: 'Legal', icon: '⚖️', swatch: '#d97706', colors: ['#d97706', '#fbbf24', '#fef3c7'] },
];

const DEFAULT_FRIEND_MSG =
  "You actually did it! After all those endless library nights, tough exams, and pushing through when things got hectic, seeing you cross that stage is the best feeling.\n\nSo proud of everything you've earned—here's to celebrating big!";

const DEFAULT_GRADUAND_MSG =
  "I officially made it! Massive thank you to my family, lecturers, and friends who carried me through the late nights, CATs, and final projects.\n\nCome celebrate this milestone with me—check the ceremony and after-party details below and let me know if you'll make it!";

const state = {
  creatorRole: 'friend',
  recipientName: 'Faith Chepkoech',
  degree: 'BSc. Computer Science',
  institution: 'Moi University',
  senderName: 'Brian & the Squad',
  message: DEFAULT_FRIEND_MSG,
  themeId: 'obsidian-gold',
  photos: [],
  hasEvent: true,
  eventDate: '',
  eventVenue: '',
  afterParty: 'Venue to be communicated',
  rsvpPhone: '',
  hasMpesa: false,
  mpesaType: 'send',
  mpesaNum: '',
  mpesaAcc: '',
  mpesaNote: "Can't make it in person? Buy me a graduation chai / lunch! 🥂",
};

let cheers = 1;
let activeRecipientCard = null;

// DOM Elements
const creatorView = document.getElementById('creator-view');
const recipientView = document.getElementById('recipient-view');

const roleBtnFriend = document.getElementById('role-btn-friend');
const roleBtnGraduand = document.getElementById('role-btn-graduand');

const inpRecipient = document.getElementById('inp-recipient');
const inpDegree = document.getElementById('inp-degree');
const inpInstitution = document.getElementById('inp-institution');
const inpSender = document.getElementById('inp-sender');
const inpRelationship = document.getElementById('inp-relationship');
const inpTone = document.getElementById('inp-tone');
const inpMemory = document.getElementById('inp-memory');
const inpMessage = document.getElementById('inp-message');
const charCount = document.getElementById('char-count');
const themeGrid = document.getElementById('theme-grid');

const inpPhotos = document.getElementById('inp-photos');
const photoThumbs = document.getElementById('photo-thumbs');
const photoCountLabel = document.getElementById('photo-count-label');
const photoUploadStatus = document.getElementById('photo-upload-status');

const eventSectionCard = document.getElementById('event-section-card');
const toggleEvent = document.getElementById('toggle-event');
const eventFields = document.getElementById('event-fields');
const inpEventDate = document.getElementById('inp-event-date');
const inpEventVenue = document.getElementById('inp-event-venue');
const inpAfterParty = document.getElementById('inp-afterparty');
const inpRsvpPhone = document.getElementById('inp-rsvp-phone');

const mpesaSectionCard = document.getElementById('mpesa-section-card');
const toggleMpesa = document.getElementById('toggle-mpesa');
const mpesaFields = document.getElementById('mpesa-fields');
const inpMpesaType = document.getElementById('inp-mpesa-type');
const inpMpesaNum = document.getElementById('inp-mpesa-num');
const inpMpesaAcc = document.getElementById('inp-mpesa-acc');
const inpMpesaNote = document.getElementById('inp-mpesa-note');

function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

function fireConfetti(themeId) {
  if (typeof confetti !== 'function') return;
  const theme = getTheme(themeId);
  confetti({
    particleCount: 75,
    spread: 70,
    origin: { y: 0.65 },
    colors: theme.colors,
  });
}

// Reliable cross-browser clipboard helper (works in Chrome, Safari & WhatsApp WebView)
async function copyTextSafely(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  try {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'fixed';
    tempInput.style.top = '-9999px';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    tempInput.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(tempInput);
    if (copied) return true;
  } catch {
    // Fall through to manual prompt
  }

  window.prompt('Copy your shareable link below:', text);
  return true;
}

function formatWhatsAppPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) return '254' + digits.slice(1);
  if (digits.startsWith('7') || digits.startsWith('1')) return '254' + digits;
  return digits;
}

function getMpesaLabel(type) {
  if (type === 'till') return 'Buy Goods (Till)';
  if (type === 'paybill') return 'Paybill';
  return 'Send Money / Pochi';
}

function packPhotoForUrl(src) {
  const match = src.match(/^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(?:w_900,q_auto,f_auto\/)?(.+)$/i);
  if (match) return `cld:${match[1]}:${match[2]}`;
  return src;
}

function unpackPhotoFromUrl(raw) {
  if (typeof raw === 'string' && raw.startsWith('cld:')) {
    const parts = raw.split(':');
    if (parts.length >= 3) {
      return `https://res.cloudinary.com/${parts[1]}/image/upload/w_900,q_auto,f_auto/${parts.slice(2).join(':')}`;
    }
  }
  return raw;
}

function setCreatorRole(role) {
  const prevRole = state.creatorRole;
  state.creatorRole = role;
  const isGraduand = role === 'graduand';

  roleBtnFriend.className = `py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
    !isGraduand ? 'bg-amber-400 text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
  }`;
  roleBtnGraduand.className = `py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer ${
    isGraduand ? 'bg-amber-400 text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
  }`;

  document.getElementById('step1-title').querySelector('span:last-child').textContent = isGraduand
    ? 'Your Graduation Details'
    : 'Graduand & Sender Details';
  document.getElementById('lbl-recipient').textContent = isGraduand
    ? 'Your Full Name (Graduand) *'
    : "Graduand's Name *";
  document.getElementById('sender-field-wrap').classList.toggle('hidden', isGraduand);

  document.getElementById('step3-title').querySelector('span:last-child').textContent = isGraduand
    ? 'Write Your Announcement & Thank-You Note'
    : 'Write or Generate a Humanized Wish';
  document.getElementById('relationship-wrap').classList.toggle('hidden', isGraduand);
  document.getElementById('lbl-memory').textContent = isGraduand
    ? 'Special Shoutout or Note to Guests (Optional)'
    : 'Personal Memory or Inside Joke (Optional)';
  inpMemory.placeholder = isGraduand
    ? 'e.g. Thanking Mum, Dad, and my classmates for carrying me through'
    : 'e.g. Surviving 7am lectures and debugging our final year project at 2am';

  eventSectionCard.classList.toggle('hidden', !isGraduand);
  mpesaSectionCard.classList.toggle('hidden', !isGraduand);

  if (prevRole !== role) {
    if (isGraduand && state.message === DEFAULT_FRIEND_MSG) {
      state.message = DEFAULT_GRADUAND_MSG;
      inpMessage.value = state.message;
    } else if (!isGraduand && state.message === DEFAULT_GRADUAND_MSG) {
      state.message = DEFAULT_FRIEND_MSG;
      inpMessage.value = state.message;
    }
  }

  syncPreview();
}

// Compact array encoding produces ~40% shorter /c?d=... links
function buildShareUrl() {
  const isGraduand = state.creatorRole === 'graduand';
  const recipient = state.recipientName.trim() || 'Graduate';
  const sender = isGraduand ? '' : state.senderName.trim() || 'A Proud Friend';

  const eventArr =
    isGraduand && state.hasEvent && (state.eventDate.trim() || state.eventVenue.trim() || state.afterParty.trim())
      ? [state.eventDate.trim(), state.eventVenue.trim(), state.afterParty.trim(), state.rsvpPhone.trim()]
      : null;

  const mpesaArr =
    isGraduand && state.hasMpesa && state.mpesaNum.trim()
      ? [state.mpesaType, state.mpesaNum.trim(), state.mpesaAcc.trim(), state.mpesaNote.trim()]
      : null;

  const compactPayload = [
    isGraduand ? 'g' : 'f',
    recipient,
    state.degree.trim() || 'Graduate',
    state.institution.trim(),
    sender,
    state.message.trim(),
    state.themeId,
    state.photos.map(packPhotoForUrl),
    eventArr,
    mpesaArr,
  ];

  const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(compactPayload));
  return `${window.location.origin}/c?d=${compressed}`;
}

function parseCardState() {
  const params = new URLSearchParams(window.location.search);

  // 1. New compact /c?d=... format
  const shortData = params.get('d');
  if (shortData) {
    try {
      const json = LZString.decompressFromEncodedURIComponent(shortData);
      if (json) {
        const arr = JSON.parse(json);
        if (Array.isArray(arr)) {
          const isGraduand = arr[0] === 'g';
          const ev = Array.isArray(arr[8]) ? arr[8] : null;
          const mp = Array.isArray(arr[9]) ? arr[9] : null;
          return {
            creatorRole: isGraduand ? 'graduand' : 'friend',
            recipientName: arr[1] || 'Graduate',
            degree: arr[2] || '',
            institution: arr[3] || '',
            senderName: isGraduand ? arr[1] || 'Graduate' : arr[4] || 'A Friend',
            message: arr[5] || '',
            themeId: arr[6] || 'obsidian-gold',
            photos: Array.isArray(arr[7]) ? arr[7].map(unpackPhotoFromUrl) : [],
            hasEvent: Boolean(ev),
            eventDate: ev?.[0] || '',
            eventVenue: ev?.[1] || '',
            afterParty: ev?.[2] || '',
            rsvpPhone: ev?.[3] || '',
            hasMpesa: Boolean(mp && mp[1]),
            mpesaType: mp?.[0] || 'send',
            mpesaNum: mp?.[1] || '',
            mpesaAcc: mp?.[2] || '',
            mpesaNote: mp?.[3] || '',
          };
        }
      }
    } catch {
      return null;
    }
  }

  // 2. Backwards compatibility for legacy /card?c=... or #card=... links
  let legacyEncoded = params.get('c');
  if (!legacyEncoded && window.location.hash.startsWith('#card=')) {
    legacyEncoded = window.location.hash.replace('#card=', '');
  }
  if (!legacyEncoded) return null;

  try {
    const json = LZString.decompressFromEncodedURIComponent(legacyEncoded);
    if (!json) return null;
    const data = JSON.parse(json);
    return {
      creatorRole: data.rl || 'friend',
      recipientName: data.r || 'Graduate',
      degree: data.d || '',
      institution: data.i || '',
      senderName: data.s || 'A Friend',
      message: data.m || '',
      themeId: data.t || 'obsidian-gold',
      photos: Array.isArray(data.p) ? data.p.map(unpackPhotoFromUrl) : [],
      hasEvent: Boolean(data.ev),
      eventDate: data.ev?.dt || '',
      eventVenue: data.ev?.vn || '',
      afterParty: data.ev?.ap || '',
      rsvpPhone: data.ev?.ph || '',
      hasMpesa: Boolean(data.mp && data.mp.num),
      mpesaType: data.mp?.tp || 'send',
      mpesaNum: data.mp?.num || '',
      mpesaAcc: data.mp?.acc || '',
      mpesaNote: data.mp?.nt || '',
    };
  } catch {
    return null;
  }
}

function renderPhotoGallery(containerEl, photos, clickable = false) {
  containerEl.innerHTML = '';
  if (!photos || photos.length === 0) {
    containerEl.classList.add('hidden');
    containerEl.classList.remove('grid', 'grid-cols-1', 'grid-cols-2');
    return;
  }

  containerEl.classList.remove('hidden');
  containerEl.classList.add('grid', photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2');

  photos.forEach((src, idx) => {
    const img = document.createElement('img');
    if (src.startsWith('https://')) img.crossOrigin = 'anonymous';
    img.src = src;
    img.alt = `Graduation memory ${idx + 1}`;
    img.className = `w-full object-cover rounded-2xl border border-current/15 ${
      photos.length === 1 ? 'max-h-72' : photos.length === 3 && idx === 0 ? 'col-span-2 h-48' : 'h-40'
    } ${clickable ? 'cursor-zoom-in hover:opacity-95 transition' : ''}`;

    if (clickable) {
      img.addEventListener('click', () => {
        document.getElementById('lightbox-img').src = src;
        document.getElementById('photo-lightbox').classList.remove('hidden');
      });
    }
    containerEl.appendChild(img);
  });
}

function compressImageLocally(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 320;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.5));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadPhoto(file) {
  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Cloudinary upload failed');
    const data = await res.json();
    return data.secure_url.replace('/upload/', '/upload/w_900,q_auto,f_auto/');
  }
  return compressImageLocally(file);
}

function renderPhotoThumbnails() {
  photoCountLabel.textContent = `${state.photos.length} / 3 photos`;
  if (state.photos.length === 0) {
    photoThumbs.classList.add('hidden');
    photoThumbs.innerHTML = '';
    return;
  }

  photoThumbs.classList.remove('hidden');
  photoThumbs.innerHTML = '';

  state.photos.forEach((src, index) => {
    const wrap = document.createElement('div');
    wrap.className = 'relative group rounded-xl overflow-hidden border border-zinc-800 aspect-square bg-zinc-950';
    wrap.innerHTML = `
      <img src="${src}" class="w-full h-full object-cover" alt="Uploaded memory" />
      <button type="button" class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white text-xs font-bold flex items-center justify-center hover:bg-rose-600 transition cursor-pointer">✕</button>
    `;
    wrap.querySelector('button').addEventListener('click', () => {
      state.photos.splice(index, 1);
      renderPhotoThumbnails();
      syncPreview();
    });
    photoThumbs.appendChild(wrap);
  });
}

function renderThemeButtons() {
  themeGrid.innerHTML = '';
  THEMES.forEach((theme) => {
    const active = state.themeId === theme.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `p-3 rounded-xl border text-left transition flex flex-col gap-1.5 cursor-pointer ${
      active
        ? 'bg-zinc-800 border-amber-400 ring-1 ring-amber-400'
        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
    }`;
    btn.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-base">${theme.icon}</span>
        <span class="w-3 h-3 rounded-full" style="background:${theme.swatch}"></span>
      </div>
      <div>
        <p class="text-xs font-semibold text-white truncate">${theme.name}</p>
        <p class="text-[10px] text-zinc-400">${theme.tag}</p>
      </div>
    `;
    btn.addEventListener('click', () => {
      state.themeId = theme.id;
      renderThemeButtons();
      syncPreview();
    });
    themeGrid.appendChild(btn);
  });
}

function syncPreview() {
  const theme = getTheme(state.themeId);
  const isGraduand = state.creatorRole === 'graduand';
  const previewCard = document.getElementById('preview-card');
  previewCard.setAttribute('data-theme', theme.id);

  document.getElementById('prev-badge').textContent = theme.name;
  document.getElementById('prev-icon').textContent = theme.icon;
  document.getElementById('prev-pill').textContent = isGraduand ? 'Official Grad Invite' : 'Class of 2026';
  document.getElementById('prev-kicker').textContent = isGraduand ? "You're Invited to Celebrate" : 'Congratulations';
  document.getElementById('prev-recipient').textContent = state.recipientName || 'Graduand Name';
  document.getElementById('prev-degree').textContent = state.degree || 'Degree / Qualification';

  const instEl = document.getElementById('prev-institution');
  instEl.textContent = state.institution;
  instEl.style.display = state.institution ? 'block' : 'none';

  renderPhotoGallery(document.getElementById('prev-gallery'), state.photos, false);

  document.getElementById('prev-message').textContent = state.message || 'Your message will appear here...';
  document.getElementById('prev-footer-label').textContent = isGraduand ? 'Hosted by,' : 'With pride,';
  document.getElementById('prev-sender').textContent = isGraduand
    ? state.recipientName || 'The Graduand'
    : state.senderName || 'Your Name';
  charCount.textContent = `${state.message.length} chars`;

  const prevEventBox = document.getElementById('prev-event-box');
  if (isGraduand && state.hasEvent && (state.eventDate || state.eventVenue || state.afterParty)) {
    prevEventBox.classList.remove('hidden');
    document.getElementById('prev-event-date').textContent = state.eventDate ? `🗓️ ${state.eventDate}` : '';
    document.getElementById('prev-event-venue').textContent = state.eventVenue ? `🎓 Ceremony: ${state.eventVenue}` : '';
    document.getElementById('prev-afterparty').textContent = state.afterParty ? `🥂 After-Party: ${state.afterParty}` : '';
    const rsvpBadge = document.getElementById('prev-rsvp-badge');
    rsvpBadge.classList.toggle('hidden', !formatWhatsAppPhone(state.rsvpPhone));
  } else {
    prevEventBox.classList.add('hidden');
  }

  const prevMpesaBox = document.getElementById('prev-mpesa-box');
  if (isGraduand && state.hasMpesa && state.mpesaNum.trim()) {
    prevMpesaBox.classList.remove('hidden');
    document.getElementById('prev-mpesa-note').textContent = state.mpesaNote;
    const accPart = state.mpesaType === 'paybill' && state.mpesaAcc.trim() ? ` • Acc: ${state.mpesaAcc.trim()}` : '';
    document.getElementById('prev-mpesa-details').textContent = `${getMpesaLabel(state.mpesaType)}: ${state.mpesaNum.trim()}${accPart}`;
  } else {
    prevMpesaBox.classList.add('hidden');
  }
}

function openRecipientMode(cardData) {
  activeRecipientCard = cardData;
  creatorView.classList.add('hidden');
  recipientView.classList.remove('hidden');

  const theme = getTheme(cardData.themeId);
  const isGraduand = cardData.creatorRole === 'graduand';
  recipientView.setAttribute('data-theme', theme.id);

  document.getElementById('seal-pill').textContent = isGraduand ? 'Official Graduation Invite' : 'Graduation Tribute';
  document.getElementById('seal-subtitle').textContent = isGraduand
    ? "You're invited to celebrate the graduation of"
    : 'A special congratulations note for';
  document.getElementById('seal-recipient-name').textContent = cardData.recipientName;
  document.getElementById('seal-byline').innerHTML = isGraduand
    ? `Tap below to view ceremony & after-party details`
    : `Sent by <strong class="font-semibold">${cardData.senderName}</strong>`;

  document.getElementById('rec-badge').textContent = isGraduand ? 'Official Invite' : `${theme.tag} Edition`;
  document.getElementById('rec-icon').textContent = theme.icon;
  document.getElementById('rec-kicker').textContent = isGraduand
    ? 'Celebrating the Graduation of'
    : 'Congratulations, Graduate';
  document.getElementById('rec-recipient').textContent = cardData.recipientName;
  document.getElementById('rec-degree').textContent = cardData.degree;

  const recInst = document.getElementById('rec-institution');
  recInst.textContent = cardData.institution;
  recInst.style.display = cardData.institution ? 'block' : 'none';

  renderPhotoGallery(document.getElementById('rec-gallery'), cardData.photos, true);

  document.getElementById('rec-message').textContent = cardData.message;
  document.getElementById('rec-footer-label').textContent = isGraduand ? 'Hosted by' : 'Warmest wishes from';
  document.getElementById('rec-sender').textContent = isGraduand ? cardData.recipientName : cardData.senderName;

  const recEventBox = document.getElementById('rec-event-box');
  if (isGraduand && cardData.hasEvent && (cardData.eventDate || cardData.eventVenue || cardData.afterParty)) {
    recEventBox.classList.remove('hidden');
    document.getElementById('rec-event-date').textContent = cardData.eventDate ? `🗓️ ${cardData.eventDate}` : '';
    document.getElementById('rec-event-venue').textContent = cardData.eventVenue ? `🎓 Ceremony: ${cardData.eventVenue}` : '';
    document.getElementById('rec-afterparty').textContent = cardData.afterParty ? `🥂 After-Party: ${cardData.afterParty}` : '';

    const cleanPhone = formatWhatsAppPhone(cardData.rsvpPhone);
    const rsvpWrap = document.getElementById('rec-rsvp-wrap');
    if (cleanPhone) {
      rsvpWrap.classList.remove('hidden');
      const rsvpMsg = `Congrats ${cardData.recipientName} on your graduation! Confirming my RSVP for your celebration 🎓🥂`;
      document.getElementById('rec-rsvp-link').href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(rsvpMsg)}`;
    } else {
      rsvpWrap.classList.add('hidden');
    }
  } else {
    recEventBox.classList.add('hidden');
  }

  const recMpesaBox = document.getElementById('rec-mpesa-box');
  if (isGraduand && cardData.hasMpesa && cardData.mpesaNum) {
    recMpesaBox.classList.remove('hidden');
    document.getElementById('rec-mpesa-badge').textContent = getMpesaLabel(cardData.mpesaType);
    document.getElementById('rec-mpesa-note').textContent = cardData.mpesaNote || 'Send a graduation gift via M-Pesa:';
    document.getElementById('rec-mpesa-num').textContent = cardData.mpesaNum;

    const accEl = document.getElementById('rec-mpesa-acc');
    const copyAccBtn = document.getElementById('btn-copy-mpesa-acc');
    if (cardData.mpesaType === 'paybill' && cardData.mpesaAcc) {
      accEl.textContent = `Account: ${cardData.mpesaAcc}`;
      accEl.classList.remove('hidden');
      copyAccBtn.classList.remove('hidden');
    } else {
      accEl.classList.add('hidden');
      copyAccBtn.classList.add('hidden');
    }
  } else {
    recMpesaBox.classList.add('hidden');
  }

  document.getElementById('seal-screen').classList.remove('hidden');
  document.getElementById('unsealed-card').classList.add('hidden');
}

function localFallbackWish() {
  const name = state.recipientName.split(' ')[0] || 'Graduate';
  const deg = state.degree || 'my degree';
  if (state.creatorRole === 'graduand') {
    return `I officially made it! Earning ${deg} took late nights, tough exams, and endless resilience, and I'm so grateful to everyone who stood by me.\n\nCome celebrate this milestone with me—check the ceremony and after-party details below and RSVP on WhatsApp!`;
  }
  const mem = inpMemory.value ? ` Remembering ${inpMemory.value} makes today even sweeter.` : '';
  return `Massive congratulations, ${name}! Earning ${deg} is no small feat, and watching you push through every late night, deadline, and exam to make it here has been inspiring.${mem}\n\nTake today in, celebrate with the people who love you, and enjoy every second of this win!`;
}

// Role Switcher Events
roleBtnFriend.addEventListener('click', () => setCreatorRole('friend'));
roleBtnGraduand.addEventListener('click', () => setCreatorRole('graduand'));

// Bind Text Inputs
[
  [inpRecipient, 'recipientName'],
  [inpDegree, 'degree'],
  [inpInstitution, 'institution'],
  [inpSender, 'senderName'],
  [inpMessage, 'message'],
  [inpEventDate, 'eventDate'],
  [inpEventVenue, 'eventVenue'],
  [inpAfterParty, 'afterParty'],
  [inpRsvpPhone, 'rsvpPhone'],
  [inpMpesaNum, 'mpesaNum'],
  [inpMpesaAcc, 'mpesaAcc'],
  [inpMpesaNote, 'mpesaNote'],
].forEach(([el, key]) => {
  el.value = state[key];
  el.addEventListener('input', (e) => {
    state[key] = e.target.value;
    syncPreview();
  });
});

// Event Toggle & Quick Chips
toggleEvent.addEventListener('change', (e) => {
  state.hasEvent = e.target.checked;
  eventFields.classList.toggle('hidden', !state.hasEvent);
  syncPreview();
});

document.querySelectorAll('.quick-ap-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const val = btn.getAttribute('data-quick-ap');
    state.afterParty = val;
    inpAfterParty.value = val;
    syncPreview();
  });
});

// M-Pesa Toggle & Type Selector
toggleMpesa.addEventListener('change', (e) => {
  state.hasMpesa = e.target.checked;
  mpesaFields.classList.toggle('hidden', !state.hasMpesa);
  syncPreview();
});

inpMpesaType.addEventListener('change', (e) => {
  state.mpesaType = e.target.value;
  const lbl = document.getElementById('lbl-mpesa-num');
  const accWrap = document.getElementById('mpesa-acc-wrap');
  if (state.mpesaType === 'till') {
    lbl.textContent = 'Buy Goods Till Number';
    inpMpesaNum.placeholder = 'e.g. 849201';
    accWrap.classList.add('hidden');
  } else if (state.mpesaType === 'paybill') {
    lbl.textContent = 'Paybill Business Number';
    inpMpesaNum.placeholder = 'e.g. 247247';
    accWrap.classList.remove('hidden');
  } else {
    lbl.textContent = 'Phone / Pochi Number';
    inpMpesaNum.placeholder = 'e.g. 0712 345 678';
    accWrap.classList.add('hidden');
  }
  syncPreview();
});

// Recipient M-Pesa Copy Buttons
document.getElementById('btn-copy-mpesa').addEventListener('click', async (e) => {
  if (!activeRecipientCard?.mpesaNum) return;
  const btn = e.currentTarget;
  const orig = btn.innerHTML;
  await copyTextSafely(activeRecipientCard.mpesaNum.replace(/\s+/g, ''));
  btn.innerHTML = '✅ Copied!';
  setTimeout(() => (btn.innerHTML = orig), 2200);
});

document.getElementById('btn-copy-mpesa-acc').addEventListener('click', async (e) => {
  if (!activeRecipientCard?.mpesaAcc) return;
  const btn = e.currentTarget;
  const orig = btn.innerHTML;
  await copyTextSafely(activeRecipientCard.mpesaAcc);
  btn.innerHTML = '✅ Copied!';
  setTimeout(() => (btn.innerHTML = orig), 2200);
});

// Download Keepsake Image (PNG)
document.getElementById('btn-download-card').addEventListener('click', async (e) => {
  if (typeof html2canvas !== 'function') return;
  const btn = e.currentTarget;
  const orig = btn.innerHTML;
  btn.innerHTML = '⏳ Saving...';
  btn.disabled = true;

  try {
    const captureEl = document.getElementById('unsealed-card-capture');
    const canvas = await html2canvas(captureEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
    });
    const link = document.createElement('a');
    const safeName = (activeRecipientCard?.recipientName || 'Graduate').replace(/[^a-z0-9]/gi, '_');
    link.download = `GradPulse_${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    btn.innerHTML = '✅ Saved!';
  } catch {
    btn.innerHTML = '⚠️ Retry';
  } finally {
    btn.disabled = false;
    setTimeout(() => (btn.innerHTML = orig), 2200);
  }
});

// Photo Upload Handler
inpPhotos.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;

  const hasCloudinary = Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);
  const maxAllowed = hasCloudinary ? 3 : 1;
  const remaining = maxAllowed - state.photos.length;
  if (remaining <= 0) {
    photoUploadStatus.textContent =
      maxAllowed === 1
        ? 'Local photo mode supports 1 photo (add free Cloudinary keys in app.js for short links + 3 HD photos).'
        : 'Maximum of 3 photos reached.';
    return;
  }

  photoUploadStatus.textContent = '⏳ Optimizing & adding photo...';
  for (const file of files.slice(0, remaining)) {
    try {
      const url = await uploadPhoto(file);
      state.photos.push(url);
    } catch {
      photoUploadStatus.textContent = '⚠️ Could not process image. Try a smaller photo.';
    }
  }

  inpPhotos.value = '';
  renderPhotoThumbnails();
  syncPreview();
  photoUploadStatus.textContent = hasCloudinary
    ? 'Supports JPG, PNG, WEBP (up to 3 HD photos)'
    : 'Photo added! Note: Without Cloudinary keys in app.js, local photos make share links very long.';
});

// AI Message Generator
document.getElementById('btn-generate-ai').addEventListener('click', async () => {
  const btn = document.getElementById('btn-generate-ai');
  const status = document.getElementById('ai-status');
  btn.disabled = true;
  btn.innerHTML = '<span>⏳ Crafting message...</span>';
  status.textContent = '';

  try {
    const res = await fetch('/api/generate-wish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creatorRole: state.creatorRole,
        recipientName: state.recipientName,
        degree: state.degree,
        institution: state.institution,
        senderName: state.senderName,
        relationship: inpRelationship.value,
        tone: inpTone.value,
        personalNote: inpMemory.value,
      }),
    });

    if (!res.ok) throw new Error('API unavailable');
    const data = await res.json();
    state.message = data.wish;
    status.textContent = '✨ Generated! Feel free to tweak any word below.';
  } catch {
    state.message = localFallbackWish();
    status.textContent = '✨ Drafted template (check GEMINI_API_KEY if offline).';
  } finally {
    inpMessage.value = state.message;
    syncPreview();
    btn.disabled = false;
    btn.innerHTML = '<span>✨ Write with AI</span>';
  }
});

// Share & Preview Actions
document.getElementById('btn-copy-link').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const original = btn.innerHTML;
  const url = buildShareUrl();
  await copyTextSafely(url);
  btn.innerHTML = '✅ Link Copied!';
  setTimeout(() => (btn.innerHTML = original), 2200);
});

document.getElementById('btn-whatsapp').addEventListener('click', () => {
  const url = buildShareUrl();
  const isGraduand = state.creatorRole === 'graduand';
  const text = isGraduand
    ? `🎓 I'm graduating! Come celebrate with me—tap here to view my official graduation & after-party invite:\n${url}`
    : `🎓 Congratulations ${state.recipientName}! I made a special interactive graduation card for you—tap here to open it:\n${url}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

document.getElementById('btn-test-recipient').addEventListener('click', () => {
  openRecipientMode({ ...state });
});

document.getElementById('btn-unseal').addEventListener('click', () => {
  document.getElementById('seal-screen').classList.add('hidden');
  document.getElementById('unsealed-card').classList.remove('hidden');
  fireConfetti((activeRecipientCard || state).themeId);
});

document.getElementById('btn-cheers').addEventListener('click', () => {
  cheers += 1;
  document.getElementById('cheers-count').textContent = cheers;
  fireConfetti((activeRecipientCard || state).themeId);
});

document.getElementById('btn-replay-confetti').addEventListener('click', () => {
  fireConfetti((activeRecipientCard || state).themeId);
});

document.getElementById('btn-create-own').addEventListener('click', () => {
  history.pushState('', document.title, '/');
  recipientView.classList.add('hidden');
  creatorView.classList.remove('hidden');
  renderThemeButtons();
  setCreatorRole(state.creatorRole);
});

document.getElementById('btn-close-lightbox').addEventListener('click', () => {
  document.getElementById('photo-lightbox').classList.add('hidden');
});

function init() {
  const sharedCard = parseCardState();
  if (sharedCard) {
    openRecipientMode(sharedCard);
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const prefillWish = params.get('wish');
  const prefillTheme = params.get('theme');
  if (prefillWish) {
    state.message = prefillWish;
    inpMessage.value = prefillWish;
  }
  if (prefillTheme && THEMES.some((t) => t.id === prefillTheme)) {
    state.themeId = prefillTheme;
  }

  recipientView.classList.add('hidden');
  creatorView.classList.remove('hidden');
  renderThemeButtons();
  setCreatorRole('friend');
}

init();