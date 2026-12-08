/* ================================================================
   MAIN.JS v4 — DigiBuild Solutions
   Clean International B2B Interactions (EN / FR Native Routes)
   ================================================================ */

'use strict';

(() => {
  const isFr = () => (document.documentElement.lang || 'en').toLowerCase().startsWith('fr');

  const UI = {
    en: {
      turnOn:     'Turn On',
      turnOff:    'Turn Off',
      ready:      'Ready',
      playing:    'Playing',
      paused:     'Paused',
      sending:    'Sending…',
      errName:    'Please enter your name.',
      errEmail:   'Please enter a valid business email address.',
      errCompany: 'Please enter your company or organization name.',
      errDesc:    'Please briefly describe your project scope.',
      errUrl:     'Please enter a valid URL starting with https:// or http:// (or leave blank).',
      errSend:    'We could not submit the form directly right now. Use the button below to email your inquiry to bassem@digibuild-solutions.com.',
      errMailto:  'Open Pre-filled Email'
    },
    fr: {
      turnOn:     'Allumer',
      turnOff:    'Éteindre',
      ready:      'Prêt',
      playing:    'En lecture',
      paused:     'En pause',
      sending:    'Envoi en cours…',
      errName:    'Veuillez indiquer votre nom.',
      errEmail:   'Veuillez saisir une adresse email professionnelle valide.',
      errCompany: 'Veuillez indiquer le nom de votre entreprise.',
      errDesc:    'Veuillez décrire brièvement votre besoin ou périmètre.',
      errUrl:     'Veuillez saisir un lien valide commençant par https:// ou http:// (ou laisser vide).',
      errSend:    'L\'envoi direct a rencontré un problème. Cliquez ci-dessous pour envoyer votre demande par email à bassem@digibuild-solutions.com.',
      errMailto:  'Ouvrir l\'email pré-rempli'
    }
  };

  const t = (key) => (isFr() ? UI.fr[key] : UI.en[key]) || UI.en[key] || '';

  /* ══════════════════════════════════
     NAVIGATION & STICKY HEADER
  ══════════════════════════════════ */
  (() => {
    const nav    = document.getElementById('nav');
    const burger = document.getElementById('navBurger');
    const links  = document.getElementById('navLinks');
    const navAs  = document.querySelectorAll('.nav-link');
    if (!nav) return;

    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 36);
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

    const sections = document.querySelectorAll('section[id]');
    if ('IntersectionObserver' in window && sections.length) {
      const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
          }
        });
      }, { threshold: 0.2, rootMargin: '-80px 0px -45% 0px' });

      sections.forEach(s => sectionObserver.observe(s));
    }
  })();

  /* ══════════════════════════════════
     SMOOTH ANCHORS + CTA SERVICE PREFILL
  ══════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();

      const prefillService = a.dataset.prefillService;
      if (prefillService) {
        const sel = document.getElementById('fService');
        if (sel) sel.value = prefillService;
      }

      const offset = (document.getElementById('nav')?.offsetHeight || 68) + 16;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });

      if (id === 'contact') {
        setTimeout(() => document.getElementById('fName')?.focus({ preventScroll: true }), 420);
      }
    });
  });

  /* ══════════════════════════════════
     PROGRESSIVE SCROLL REVEAL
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
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight + 20) {
        el.classList.add('will-reveal');
        obs.observe(el);
      }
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

    const formatTime = (sec) => {
      if (isNaN(sec) || sec < 0) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const updateTimeDisplay = () => {
      if (!timeDisplay) return;
      timeDisplay.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration || 10)}`;
    };

    const updateLabels = () => {
      const playing = !video.paused && !video.ended;
      if (powerLabel) powerLabel.textContent = playing ? t('turnOff') : t('turnOn');
      if (statusText) {
        if (playing) statusText.textContent = t('playing');
        else if (video.currentTime > 0 && !video.ended) statusText.textContent = t('paused');
        else statusText.textContent = t('ready');
      }
    };

    const showFallback = () => {
      mediaFailed = true;
      fallbackEl?.classList.add('show');
      if (centerPlayBtn) centerPlayBtn.style.display = 'none';
    };

    const turnOn = () => {
      if (mediaFailed) return;
      if (video.ended) video.currentTime = 0;
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => { if (video.error) showFallback(); });
      }
    };

    const turnOff = () => video.pause();
    const togglePower = () => (video.paused || video.ended) ? turnOn() : turnOff();

    const sources = video.querySelectorAll('source');
    if (sources.length) sources[sources.length - 1].addEventListener('error', showFallback);
    video.addEventListener('error', showFallback);

    video.addEventListener('play', () => {
      fallbackEl?.classList.remove('show');
      videoCard.classList.add('is-playing');
      toggleBtn?.classList.remove('is-off');
      toggleBtn?.classList.add('is-on');
      if (centerPlayBtn) {
        const pi = centerPlayBtn.querySelector('.center-icon-play');
        const pa = centerPlayBtn.querySelector('.center-icon-pause');
        if (pi) pi.style.display = 'none';
        if (pa) pa.style.display = 'block';
      }
      updateLabels();
    });

    video.addEventListener('pause', () => {
      videoCard.classList.remove('is-playing');
      toggleBtn?.classList.remove('is-on');
      toggleBtn?.classList.add('is-off');
      if (centerPlayBtn) {
        const pi = centerPlayBtn.querySelector('.center-icon-play');
        const pa = centerPlayBtn.querySelector('.center-icon-pause');
        if (pi) pi.style.display = 'block';
        if (pa) pa.style.display = 'none';
      }
      updateLabels();
    });

    video.addEventListener('ended', () => {
      videoCard.classList.remove('is-playing');
      toggleBtn?.classList.remove('is-on');
      toggleBtn?.classList.add('is-off');
      if (centerPlayBtn) {
        const pi = centerPlayBtn.querySelector('.center-icon-play');
        const pa = centerPlayBtn.querySelector('.center-icon-pause');
        if (pi) pi.style.display = 'block';
        if (pa) pa.style.display = 'none';
      }
      video.currentTime = 0;
      if (progress) progress.style.width = '0%';
      updateTimeDisplay();
      updateLabels();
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

    timeline?.addEventListener('click', e => {
      const rect = timeline.getBoundingClientRect();
      const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (video.duration) video.currentTime = pos * video.duration;
    });
    timeline?.addEventListener('keydown', e => {
      if (!video.duration) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); video.currentTime = Math.min(video.duration, video.currentTime + 2); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); video.currentTime = Math.max(0, video.currentTime - 2); }
    });

    muteBtn?.addEventListener('click', e => {
      e.stopPropagation();
      video.muted = !video.muted;
      const u = muteBtn.querySelector('.tool-icon-unmuted');
      const m = muteBtn.querySelector('.tool-icon-muted');
      if (u) u.style.display = video.muted ? 'none' : 'block';
      if (m) m.style.display = video.muted ? 'block' : 'none';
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
      setTimeout(() => videoCard.classList.remove('video-highlight'), 1400);
    });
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
     QUOTE REQUEST CONTACT FORM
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

    const clearErrors = () => {
      form.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
      ['errName', 'errEmail', 'errCompany', 'errDesc', 'errFileLink'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
      if (errorBanner) {
        errorBanner.classList.remove('show');
        errorBanner.innerHTML = '';
      }
    };

    const setFieldError = (inputId, errId, msg) => {
      const input = document.getElementById(inputId);
      const err   = document.getElementById(errId);
      if (input) input.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = msg;
      return input;
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      clearErrors();

      // Honeypot check (bot protection)
      const honey = document.getElementById('fHoney')?.value.trim();
      if (honey) {
        form.reset();
        form.style.display = 'none';
        if (success) success.style.display = 'block';
        return;
      }

      const name         = document.getElementById('fName')?.value.trim() || '';
      const email        = document.getElementById('fEmail')?.value.trim() || '';
      const company      = document.getElementById('fCompany')?.value.trim() || '';
      const country      = document.getElementById('fCountry')?.value.trim() || 'Not specified';
      const service      = document.getElementById('fService')?.value || 'Not specified';
      const deliverables = document.getElementById('fDeliverables')?.value.trim() || 'Not specified';
      const desc         = document.getElementById('fDesc')?.value.trim() || '';
      const deadline     = document.getElementById('fDeadline')?.value.trim() || 'Not specified';
      const fileLink     = document.getElementById('fFileLink')?.value.trim() || '';

      let firstInvalid = null;

      if (!name) firstInvalid = firstInvalid || setFieldError('fName', 'errName', t('errName'));
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        firstInvalid = firstInvalid || setFieldError('fEmail', 'errEmail', t('errEmail'));
      }
      if (!company) firstInvalid = firstInvalid || setFieldError('fCompany', 'errCompany', t('errCompany'));
      if (!desc) firstInvalid = firstInvalid || setFieldError('fDesc', 'errDesc', t('errDesc'));
      if (fileLink && !/^https?:\/\/\S+$/i.test(fileLink)) {
        firstInvalid = firstInvalid || setFieldError('fFileLink', 'errFileLink', t('errUrl'));
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      submit.disabled = true;
      const origText = btnText.textContent;
      btnText.textContent = t('sending');

      const payload = {
        name,
        email,
        company,
        country,
        service_required: service,
        expected_deliverables: deliverables,
        project_description: desc,
        target_deadline: deadline,
        project_files_link: fileLink || 'None provided',
        page_language: document.documentElement.lang || 'en',
        _subject: `Estimate Request: ${service} [${company} · ${country}] — DigiBuild Solutions`,
        _template: 'table',
        _captcha: 'false'
      };

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('HTTP ' + response.status);
        const result = await response.json();
        if (result.success === 'false' || result.success === false) {
          throw new Error(result.message || 'Submission failed');
        }

        form.reset();
        form.style.display = 'none';
        if (success) success.style.display = 'block';
      } catch (_) {
        const subjectLine = `Project Estimate Request — ${service} (${company})`;
        const bodySummary = [
          `Name: ${name}`,
          `Business Email: ${email}`,
          `Company: ${company}`,
          `Country: ${country}`,
          `Service Required: ${service}`,
          `Expected Deliverables: ${deliverables}`,
          `Target Deadline: ${deadline}`,
          fileLink ? `Project Files Link: ${fileLink}` : '',
          '',
          'Project Description:',
          desc
        ].filter(Boolean).join('\n');

        const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(bodySummary)}`;

        if (errorBanner) {
          errorBanner.innerHTML = `
            <p style="margin-bottom:10px;">${t('errSend')}</p>
            <a href="${mailtoUrl}" class="btn btn-primary btn-sm">${t('errMailto')}</a>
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
})();
