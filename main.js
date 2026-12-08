/* ================================================================
   MAIN.JS v3 — Portfolio Interactions
   Mohamed Bassem Khemissi · DigiBuild Solutions
   Clean B2B Consultancy Edition + Multilingual (EN / FR / DE)
   ================================================================ */

'use strict';

/* ══════════════════════════════════
   I18N ENGINE
══════════════════════════════════ */
const I18N = (() => {
  let _currentLang = 'en';
  let _phrases = (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS.en)
    ? TRANSLATIONS.en.typewriterPhrases
    : ['BIM Consultant & Production Support', 'Founder · DigiBuild Solutions'];

  const LANG_CODES = { en: 'EN', fr: 'FR', de: 'DE' };
  const _listeners = [];

  function t(key, fallback = '') {
    if (typeof TRANSLATIONS === 'undefined') return fallback;
    const dict = TRANSLATIONS[_currentLang] || TRANSLATIONS.en || {};
    return dict[key] !== undefined ? dict[key] : (TRANSLATIONS.en?.[key] ?? fallback);
  }

  function applyLang(lang) {
    if (typeof TRANSLATIONS === 'undefined') return;
    const dict = TRANSLATIONS[lang];
    if (!dict) return;

    _currentLang = lang;

    // Update text content
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (dict[k] !== undefined) el.textContent = dict[k];
    });

    // Update innerHTML (for elements containing <strong> etc.)
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const k = el.dataset.i18nHtml;
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.dataset.i18nPh;
      if (dict[k] !== undefined) el.placeholder = dict[k];
    });

    // Update typewriter phrases
    if (dict.typewriterPhrases) _phrases = dict.typewriterPhrases;

    // Update html[lang]
    document.documentElement.lang = lang;

    // Persist preference
    try { localStorage.setItem('mbk-lang', lang); } catch (_) {}

    // Update switcher UI
    updateSwitcherUI(lang);

    // Notify listeners (e.g. typewriter, video labels)
    _listeners.forEach(fn => fn(lang));
  }

  function updateSwitcherUI(lang) {
    const codeEl = document.getElementById('langCode');
    if (codeEl) codeEl.textContent = LANG_CODES[lang] || lang.toUpperCase();

    document.querySelectorAll('.lang-option').forEach(btn => {
      const isActive = btn.dataset.lang === lang;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
  }

  function getPhrases() { return _phrases; }
  function getCurrentLang() { return _currentLang; }
  function onChange(fn) { _listeners.push(fn); }

  function getSavedLang() {
    try {
      const saved = localStorage.getItem('mbk-lang');
      if (saved && typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[saved]) return saved;
    } catch (_) {}
    return 'en';
  }

  return { applyLang, getPhrases, getSavedLang, getCurrentLang, t, onChange };
})();

/* ══════════════════════════════════
   LANGUAGE SWITCHER DROPDOWN
══════════════════════════════════ */
(() => {
  const switcher = document.getElementById('langSwitcher');
  const btn      = document.getElementById('langBtn');
  const dropdown = document.getElementById('langDropdown');
  if (!switcher || !btn) return;

  const toggle = () => {
    const open = switcher.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  };
  const close = () => {
    switcher.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });

  dropdown?.addEventListener('click', e => {
    const opt = e.target.closest('.lang-option');
    if (!opt) return;
    I18N.applyLang(opt.dataset.lang);
    close();
    btn.focus();
  });

  document.addEventListener('click', e => {
    if (!switcher.contains(e.target)) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && switcher.classList.contains('open')) {
      close();
      btn.focus();
    }
  });

  // Apply saved language preference on load (defaults to EN)
  I18N.applyLang(I18N.getSavedLang());
})();

/* ══════════════════════════════════
   CUSTOM CURSOR (Desktop pointer only)
══════════════════════════════════ */
(() => {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dot  = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0, active = false;

  const raf = () => {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(raf);
  };

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
    if (!active) {
      active = true;
      rx = mx; ry = my;
      document.body.classList.add('has-custom-cursor');
      raf();
    }
  });

  const els = 'a,button,.proj-card,.feature-card,.prod-card,.faq-q,.tab-btn,.filter-btn,.contact-item,.stat-item,.hero-trust-badge';
  document.addEventListener('mouseover', e => { if (e.target.closest(els)) document.body.classList.add('c-hover'); });
  document.addEventListener('mouseout',  e => { if (e.target.closest(els)) document.body.classList.remove('c-hover'); });
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });
})();

/* ══════════════════════════════════
   NAVIGATION & STICKY HEADER
══════════════════════════════════ */
(() => {
  const nav    = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const links  = document.getElementById('navLinks');
  const navAs  = document.querySelectorAll('.nav-link');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    links?.classList.remove('open');
    burger?.classList.remove('open');
    burger?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burger?.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links?.addEventListener('click', e => {
    if (e.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && links?.classList.contains('open')) {
      closeMenu();
      burger?.focus();
    }
  });

  // Active section tracking (single observer)
  const sections = document.querySelectorAll('section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { threshold: 0.25, rootMargin: '-80px 0px -45% 0px' });

    sections.forEach(s => sectionObserver.observe(s));
  }
})();

/* ══════════════════════════════════
   SMOOTH ANCHORS + CTA PREFILL
══════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();

    // Optional service/subject prefill for commercial CTAs
    const prefillService = a.dataset.prefillService;
    const prefillSubject = a.dataset.prefillSubject;
    if (prefillService) {
      const sel = document.getElementById('fService');
      if (sel) sel.value = prefillService;
    }
    if (prefillSubject) {
      const subj = document.getElementById('fSubject');
      if (subj && !subj.value.trim()) subj.value = prefillSubject;
    }

    const offset = (document.getElementById('nav')?.offsetHeight || 68) + 16;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });

    if (id === 'contact') {
      setTimeout(() => document.getElementById('fName')?.focus({ preventScroll: true }), 450);
    }
  });
});

/* ══════════════════════════════════
   TYPEWRITER (Multilingual aware)
══════════════════════════════════ */
(() => {
  const el = document.getElementById('typeText');
  if (!el) return;

  let pi = 0, ci = 0, del = false, timer = null;
  const TYPE = 60, DEL = 28, PAUSE = 2300, PREPAUSE = 300;

  const tick = () => {
    const phrases = I18N.getPhrases();
    if (!phrases || !phrases.length) return;
    if (pi >= phrases.length) pi = 0;
    const p = phrases[pi];

    if (!del) {
      el.textContent = p.slice(0, ++ci);
      if (ci >= p.length) {
        del = true;
        timer = setTimeout(tick, PAUSE);
        return;
      }
    } else {
      el.textContent = p.slice(0, --ci);
      if (ci <= 0) {
        del = false;
        pi = (pi + 1) % phrases.length;
        timer = setTimeout(tick, PREPAUSE);
        return;
      }
    }
    timer = setTimeout(tick, del ? DEL : TYPE);
  };

  I18N.onChange(() => {
    if (timer) clearTimeout(timer);
    pi = 0; ci = 0; del = false;
    const phrases = I18N.getPhrases();
    el.textContent = phrases?.[0] || '';
    ci = el.textContent.length;
    del = true;
    timer = setTimeout(tick, PAUSE);
  });

  // Start immediately with first phrase visible, then cycle
  const initial = I18N.getPhrases()[0] || '';
  el.textContent = initial;
  ci = initial.length;
  del = true;
  timer = setTimeout(tick, PAUSE);
})();

/* ══════════════════════════════════
   SCROLL REVEAL (Progressive — never hides in-viewport content)
══════════════════════════════════ */
(() => {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

  reveals.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight + 20) {
      el.classList.add('will-reveal');
      obs.observe(el);
    }
  });
})();

/* ══════════════════════════════════
   PROJECT FILTER
══════════════════════════════════ */
(() => {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.proj-card');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      btns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      cards.forEach(c => {
        const cats = (c.dataset.category || '').split(' ');
        const show = f === 'all' || cats.includes(f);
        c.classList.toggle('hidden', !show);
        if (show) c.style.animation = 'fadeInUp .35s ease both';
      });
    });
  });
})();

/* ══════════════════════════════════
   PROJECT DETAIL MODAL (Localized + Structured Disclosure)
══════════════════════════════════ */
(() => {
  const modal = document.getElementById('projModal');
  const panel = document.getElementById('projModalPanel');
  const bg    = document.getElementById('projModalBg');
  if (!modal || !panel) return;

  let lastTrigger = null;

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const openModal = (id, triggerEl) => {
    const lang = I18N.getCurrentLang();
    const dict = (typeof TRANSLATIONS !== 'undefined' && (TRANSLATIONS[lang] || TRANSLATIONS.en)) || {};
    const detailsMap = dict.projectDetails || TRANSLATIONS?.en?.projectDetails || {};
    const p = detailsMap[id];
    if (!p) return;

    lastTrigger = triggerEl || null;

    const delivs = p.deliverables.map(d => `<li>${d}</li>`).join('');
    const tools  = p.tools.map(t => `<li>${t}</li>`).join('');

    panel.innerHTML = `
      <button type="button" class="modal-close" id="projClose" aria-label="${I18N.t('modal.close', 'Close')}">✕</button>
      <div class="md-img">
        <img src="${p.img}" alt="${p.title}" />
        <div class="md-visual-caption">${I18N.t('modal.visualNote', 'Representative visual.')}</div>
      </div>
      <div class="md-body">
        <div class="md-meta">
          <span class="badge ${p.tagClass}">${p.tag}</span>
        </div>
        <h2 class="md-title">${p.title}</h2>

        <div class="md-contribution-box">
          <h4>${I18N.t('modal.contribution', 'My Role & Contribution')}</h4>
          <p>${p.contribution}</p>
        </div>

        <div class="md-disclosure-grid">
          <div class="md-disclosure-item">
            <div class="md-disclosure-lbl">${I18N.t('modal.discipline', 'Discipline')}</div>
            <div class="md-disclosure-val">${p.discipline}</div>
          </div>
          <div class="md-disclosure-item">
            <div class="md-disclosure-lbl">${I18N.t('modal.scope', 'Scope of Work')}</div>
            <div class="md-disclosure-val">${p.scope}</div>
          </div>
        </div>

        <div class="md-grid">
          <div class="md-section"><h4>${I18N.t('modal.deliverables', 'Deliverables')}</h4><ul>${delivs}</ul></div>
          <div class="md-section"><h4>${I18N.t('modal.software', 'Software Used')}</h4><ul>${tools}</ul></div>
        </div>

        <div class="md-note">
          <strong>${I18N.t('modal.status', 'Status & Confidentiality')}:</strong> ${p.status}
        </div>
      </div>`;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('projClose')?.addEventListener('click', closeModal);
    document.getElementById('projClose')?.focus();
  };

  document.getElementById('projectsGrid')?.addEventListener('click', e => {
    const card = e.target.closest('.proj-card');
    if (card) openModal(parseInt(card.dataset.id, 10), card);
  });
  document.getElementById('projectsGrid')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.proj-card');
      if (card) { e.preventDefault(); openModal(parseInt(card.dataset.id, 10), card); }
    }
  });
  bg?.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();

/* ══════════════════════════════════
   HERO VIDEO CONTROLLER — Turn On / Off + Fallback
══════════════════════════════════ */
(() => {
  const videoCard     = document.getElementById('heroVideoCard');
  const video         = document.getElementById('heroIntroVideo');
  const toggleBtn     = document.getElementById('heroVideoToggleBtn');
  const powerLabel    = document.getElementById('heroVideoPowerLabel');
  const centerPlayBtn = document.getElementById('heroVideoCenterPlay');
  const screen        = document.getElementById('heroVideoScreen');
  const statusText    = document.getElementById('heroVideoStatusText');
  const timeline      = document.getElementById('heroVideoTimeline');
  const progress      = document.getElementById('heroVideoProgress');
  const timeDisplay   = document.getElementById('heroVideoTime');
  const muteBtn       = document.getElementById('heroVideoMuteBtn');
  const fullscreenBtn = document.getElementById('heroVideoFullscreenBtn');
  const watchIntroBtn = document.getElementById('watchIntroBtn');
  const fallbackEl    = document.getElementById('heroVideoFallback');

  if (!videoCard || !video) return;

  let mediaFailed = false;

  function formatTime(sec) {
    if (isNaN(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateTimeDisplay() {
    if (!timeDisplay) return;
    const cur = formatTime(video.currentTime);
    const dur = formatTime(video.duration || 10);
    timeDisplay.textContent = `${cur} / ${dur}`;
  }

  function updateI18nLabels() {
    const isPlaying = !video.paused && !video.ended;
    if (powerLabel) {
      const key = isPlaying ? 'hero.video.turnOff' : 'hero.video.turnOn';
      const fallback = isPlaying ? 'Turn Off' : 'Turn On';
      powerLabel.setAttribute('data-i18n', key);
      powerLabel.textContent = I18N.t(key, fallback);
    }
    if (statusText) {
      let key = 'hero.video.ready';
      let fallback = 'Ready';
      if (isPlaying) {
        key = 'hero.video.playing';
        fallback = 'Playing';
      } else if (video.currentTime > 0 && !video.ended) {
        key = 'hero.video.paused';
        fallback = 'Paused';
      }
      statusText.setAttribute('data-i18n', key);
      statusText.textContent = I18N.t(key, fallback);
    }
  }

  function showFallback() {
    mediaFailed = true;
    fallbackEl?.classList.add('show');
    if (centerPlayBtn) centerPlayBtn.style.display = 'none';
  }

  function turnOn() {
    if (mediaFailed) return;
    if (video.ended) video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        if (video.error) showFallback();
      });
    }
  }

  function turnOff() {
    video.pause();
  }

  function togglePower() {
    if (video.paused || video.ended) turnOn();
    else turnOff();
  }

  // Track video load errors gracefully (check last <source>)
  const sources = video.querySelectorAll('source');
  if (sources.length) {
    sources[sources.length - 1].addEventListener('error', showFallback);
  }
  video.addEventListener('error', showFallback);

  video.addEventListener('play', () => {
    fallbackEl?.classList.remove('show');
    videoCard.classList.add('is-playing');
    toggleBtn?.classList.remove('is-off');
    toggleBtn?.classList.add('is-on');
    if (centerPlayBtn) {
      const playIcon = centerPlayBtn.querySelector('.center-icon-play');
      const pauseIcon = centerPlayBtn.querySelector('.center-icon-pause');
      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      centerPlayBtn.setAttribute('aria-label', 'Turn off video');
    }
    updateI18nLabels();
  });

  video.addEventListener('pause', () => {
    videoCard.classList.remove('is-playing');
    toggleBtn?.classList.remove('is-on');
    toggleBtn?.classList.add('is-off');
    if (centerPlayBtn) {
      const playIcon = centerPlayBtn.querySelector('.center-icon-play');
      const pauseIcon = centerPlayBtn.querySelector('.center-icon-pause');
      if (playIcon) playIcon.style.display = 'block';
      if (pauseIcon) pauseIcon.style.display = 'none';
      centerPlayBtn.setAttribute('aria-label', 'Turn on video');
    }
    updateI18nLabels();
  });

  video.addEventListener('ended', () => {
    videoCard.classList.remove('is-playing');
    toggleBtn?.classList.remove('is-on');
    toggleBtn?.classList.add('is-off');
    if (centerPlayBtn) {
      const playIcon = centerPlayBtn.querySelector('.center-icon-play');
      const pauseIcon = centerPlayBtn.querySelector('.center-icon-pause');
      if (playIcon) playIcon.style.display = 'block';
      if (pauseIcon) pauseIcon.style.display = 'none';
      centerPlayBtn.setAttribute('aria-label', 'Turn on video');
    }
    video.currentTime = 0;
    if (progress) progress.style.width = '0%';
    updateTimeDisplay();
    updateI18nLabels();
  });

  video.addEventListener('timeupdate', () => {
    if (video.duration) {
      const pct = (video.currentTime / video.duration) * 100;
      if (progress) progress.style.width = `${pct}%`;
      timeline?.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    updateTimeDisplay();
  });

  video.addEventListener('loadedmetadata', updateTimeDisplay);

  toggleBtn?.addEventListener('click', e => { e.preventDefault(); togglePower(); });
  centerPlayBtn?.addEventListener('click', e => { e.stopPropagation(); togglePower(); });
  screen?.addEventListener('click', e => {
    if (e.target.closest('.hero-video-watermark') || e.target.closest('.hero-video-fallback')) return;
    togglePower();
  });

  if (timeline) {
    timeline.addEventListener('click', e => {
      const rect = timeline.getBoundingClientRect();
      const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (video.duration) video.currentTime = pos * video.duration;
    });
    timeline.addEventListener('keydown', e => {
      if (!video.duration) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); video.currentTime = Math.min(video.duration, video.currentTime + 2); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); video.currentTime = Math.max(0, video.currentTime - 2); }
    });
  }

  muteBtn?.addEventListener('click', e => {
    e.stopPropagation();
    video.muted = !video.muted;
    const unmutedIcon = muteBtn.querySelector('.tool-icon-unmuted');
    const mutedIcon   = muteBtn.querySelector('.tool-icon-muted');
    if (video.muted) {
      if (unmutedIcon) unmutedIcon.style.display = 'none';
      if (mutedIcon) mutedIcon.style.display = 'block';
      muteBtn.setAttribute('aria-label', 'Unmute audio');
    } else {
      if (unmutedIcon) unmutedIcon.style.display = 'block';
      if (mutedIcon) mutedIcon.style.display = 'none';
      muteBtn.setAttribute('aria-label', 'Mute audio');
    }
  });

  fullscreenBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const target = screen || video;
    const isFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (!isFs) {
      if (target.requestFullscreen) target.requestFullscreen();
      else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  });

  watchIntroBtn?.addEventListener('click', e => {
    e.preventDefault();
    if (window.innerWidth <= 1024) {
      videoCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    turnOn();
    videoCard.classList.add('video-highlight');
    setTimeout(() => videoCard.classList.remove('video-highlight'), 1500);
  });

  videoCard.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); togglePower(); }
    else if (e.key === 'm') { e.preventDefault(); muteBtn?.click(); }
    else if (e.key === 'f') { e.preventDefault(); fullscreenBtn?.click(); }
  });

  I18N.onChange(updateI18nLabels);
})();

/* ══════════════════════════════════
   EXPERTISE TABS
══════════════════════════════════ */
(() => {
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  if (!tabBtns.length) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.getElementById(`tab-${target}`)?.classList.add('active');

      document.querySelectorAll(`#tab-${target} .reveal`).forEach(el => {
        el.classList.remove('in');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
      });
    });
  });

  document.querySelectorAll('#tab-arch .reveal').forEach(el => el.classList.add('in'));
})();

/* ══════════════════════════════════
   FAQ ACCORDION
══════════════════════════════════ */
(() => {
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    const ans = item.querySelector('.faq-a');
    if (!btn || !ans) return;

    btn.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      ans.setAttribute('aria-hidden', String(!open));
    });
  });
})();

/* ══════════════════════════════════
   B2B LEAD-QUALIFYING CONTACT FORM
══════════════════════════════════ */
(() => {
  const form        = document.getElementById('contactForm');
  const submit      = document.getElementById('fSubmit');
  const btnText     = document.getElementById('fBtnText');
  const success     = document.getElementById('fSuccess');
  const resetBtn    = document.getElementById('fResetBtn');
  const errorBanner = document.getElementById('fErrorBanner');
  if (!form) return;

  const TARGET_EMAIL = 'bassem@digibuild-solutions.com';
  const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

  function clearErrors() {
    form.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
    ['errName', 'errEmail', 'errSubject', 'errMsg'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
    if (errorBanner) {
      errorBanner.classList.remove('show');
      errorBanner.innerHTML = '';
    }
  }

  function setFieldError(inputId, errId, msg) {
    const input = document.getElementById(inputId);
    const err   = document.getElementById(errId);
    if (input) input.setAttribute('aria-invalid', 'true');
    if (err) err.textContent = msg;
    return input;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearErrors();

    const name       = document.getElementById('fName')?.value.trim() || '';
    const email      = document.getElementById('fEmail')?.value.trim() || '';
    const company    = document.getElementById('fCompany')?.value.trim() || 'Not specified';
    const country    = document.getElementById('fCountry')?.value.trim() || 'Not specified';
    const service    = document.getElementById('fService')?.value || 'Not specified';
    const stage      = document.getElementById('fStage')?.value || 'Not specified';
    const discipline = document.getElementById('fDiscipline')?.value || 'Not specified';
    const delivery   = document.getElementById('fDelivery')?.value || 'Not specified';
    const subj       = document.getElementById('fSubject')?.value.trim() || '';
    const deadline   = document.getElementById('fDeadline')?.value.trim() || 'Not specified';
    const msg        = document.getElementById('fMsg')?.value.trim() || '';
    const fileInput  = document.getElementById('fFile');
    const file       = fileInput?.files?.[0] || null;

    let firstInvalid = null;

    if (!name) {
      firstInvalid = firstInvalid || setFieldError('fName', 'errName', I18N.t('form.err.name', 'Please enter your full name.'));
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      firstInvalid = firstInvalid || setFieldError('fEmail', 'errEmail', I18N.t('form.err.email', 'Please enter a valid work email address.'));
    }
    if (!subj) {
      firstInvalid = firstInvalid || setFieldError('fSubject', 'errSubject', I18N.t('form.err.subj', 'Please enter a brief subject.'));
    }
    if (!msg) {
      firstInvalid = firstInvalid || setFieldError('fMsg', 'errMsg', I18N.t('form.err.msg', 'Please describe your project scope or question.'));
    }
    if (file && file.size > MAX_FILE_BYTES) {
      if (errorBanner) {
        errorBanner.textContent = I18N.t('form.err.file', 'Please keep attachments under 5 MB.');
        errorBanner.classList.add('show');
      }
      firstInvalid = firstInvalid || fileInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    submit.disabled = true;
    const origText = btnText.textContent;
    btnText.textContent = I18N.t('form.sending', 'Sending…');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('company', company);
    formData.append('project_country', country);
    formData.append('service_required', service);
    formData.append('project_stage', stage);
    formData.append('main_discipline', discipline);
    formData.append('delivery_needed', delivery);
    formData.append('subject', subj);
    formData.append('approximate_deadline', deadline);
    formData.append('message', msg);
    formData.append('_subject', `Project Inquiry: ${subj} [${company}] — DigiBuild Solutions`);
    formData.append('_template', 'table');
    formData.append('_captcha', 'false');
    if (file) {
      formData.append('attachment', file, file.name);
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });

      if (!response.ok) throw new Error('HTTP ' + response.status);
      const result = await response.json();
      if (result.success === 'false' || result.success === false) {
        throw new Error(result.message || 'Submission failed');
      }

      form.reset();
      form.style.display = 'none';
      if (success) success.style.display = 'block';
    } catch (err) {
      const bodySummary = [
        `Name: ${name}`,
        `Work Email: ${email}`,
        `Company: ${company}`,
        `Project Country: ${country}`,
        `Service Required: ${service}`,
        `Project Stage: ${stage}`,
        `Main Discipline: ${discipline}`,
        `Delivery Needed: ${delivery}`,
        `Approximate Deadline: ${deadline}`,
        file ? `Selected File (please attach manually): ${file.name}` : '',
        '',
        'Message:',
        msg
      ].filter(Boolean).join('\n');

      const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(bodySummary)}`;

      if (errorBanner) {
        errorBanner.innerHTML = `
          <p style="margin-bottom:10px;">${I18N.t('form.err.send', 'We could not submit the form directly right now. Please click below to send your inquiry by email.')}</p>
          <a href="${mailtoUrl}" class="btn btn-primary btn-sm">${I18N.t('form.err.mailto', 'Open Pre-filled Email')}</a>
        `;
        errorBanner.classList.add('show');
      }
    } finally {
      submit.disabled = false;
      btnText.textContent = origText;
    }
  });

  resetBtn?.addEventListener('click', () => {
    clearErrors();
    if (success) success.style.display = 'none';
    form.style.display = 'block';
    document.getElementById('fName')?.focus();
  });
})();
