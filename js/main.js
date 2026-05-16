(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cursor spotlight
  const spotlight = document.querySelector('.cursor-spotlight');
  if (spotlight && !prefersReducedMotion) {
    let sx = 0, sy = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', (e) => {
      sx = e.clientX;
      sy = e.clientY;
    });
    function animateSpotlight() {
      cx += (sx - cx) * 0.12;
      cy += (sy - cy) * 0.12;
      spotlight.style.left = cx + 'px';
      spotlight.style.top = cy + 'px';
      requestAnimationFrame(animateSpotlight);
    }
    animateSpotlight();
  }

  // Mobile nav
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileMenu.hidden = open;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Hero reveal after popups
  const heroContent = document.querySelector('.hero-content');
  const glitchTarget = document.querySelector('.glitch-target');

  setTimeout(() => {
    if (heroContent) heroContent.classList.add('revealed');
    setTimeout(() => {
      if (glitchTarget && !prefersReducedMotion) {
        glitchTarget.classList.add('glitching');
        setTimeout(() => glitchTarget.classList.remove('glitching'), 1200);
      }
    }, 800);
  }, 2200);

  // Popup accept feedback
  document.querySelectorAll('.btn-accept').forEach((btn) => {
    btn.addEventListener('click', () => {
      const popup = btn.closest('.popup');
      if (popup) {
        popup.style.borderColor = 'var(--warning)';
        popup.style.opacity = '0.6';
      }
    });
  });

  // Scroll reveal
  const revealEls = document.querySelectorAll(
    '.section-title, .section-intro, .section-body, .feed-card, .risk-card, .quiz-card, .fact-card, .behavior-panel, .pola-headline, .pola-intro, .pola-explainer, .pola-tags, .pola-tips'
  );
  revealEls.forEach((el) => el.classList.add('reveal-on-scroll'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Data cards in shadow section
  const dataCards = document.querySelectorAll('.data-card');
  const shadowObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          dataCards.forEach((card, i) => {
            setTimeout(() => card.classList.add('visible'), i * 120);
          });
          setTimeout(scheduleShadowLines, dataCards.length * 120 + 700);
        }
      });
    },
    { threshold: 0.3 }
  );
  const shadowSection = document.querySelector('.section-shadow');
  if (shadowSection) shadowObserver.observe(shadowSection);

  // Garis penghubung gambar manusia → kartu data (posisi dinamis)
  const shadowStage = document.querySelector('.shadow-stage');
  const shadowLinesSvg = document.querySelector('.shadow-lines');
  const shadowCenter = document.querySelector('.shadow-center');
  const shadowGridCards = document.querySelectorAll('.shadow-grid .data-card');

  const cardAnchorSide = {
    tl: 'right',
    ml: 'right',
    bl: 'right',
    tr: 'left',
    mr: 'left',
    br: 'left',
    bc: 'top',
  };

  function getAnchor(rect, stageRect, side) {
    const l = rect.left - stageRect.left;
    const t = rect.top - stageRect.top;
    const w = rect.width;
    const h = rect.height;
    if (side === 'right') return { x: l + w, y: t + h / 2 };
    if (side === 'left') return { x: l, y: t + h / 2 };
    if (side === 'top') return { x: l + w / 2, y: t };
    return { x: l + w / 2, y: t + h / 2 };
  }

  function updateShadowLines() {
    if (!shadowStage || !shadowLinesSvg || !shadowCenter || window.innerWidth <= 767) {
      if (shadowLinesSvg) shadowLinesSvg.innerHTML = '';
      return;
    }

    const stageRect = shadowStage.getBoundingClientRect();
    const centerRect = shadowCenter.getBoundingClientRect();
    const origin = {
      x: centerRect.left - stageRect.left + centerRect.width / 2,
      y: centerRect.top - stageRect.top + centerRect.height / 2,
    };

    const w = stageRect.width;
    const h = stageRect.height;
    shadowLinesSvg.setAttribute('width', w);
    shadowLinesSvg.setAttribute('height', h);
    shadowLinesSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    const lines = [];

    lines.push(
      `<line class="shadow-line shadow-line--axis" x1="${origin.x}" y1="8" x2="${origin.x}" y2="${h - 8}" />`
    );

    shadowGridCards.forEach((card) => {
      const slot = card.dataset.slot;
      const side = cardAnchorSide[slot] || 'right';
      const cardRect = card.getBoundingClientRect();
      const anchor = getAnchor(cardRect, stageRect, side);
      lines.push(
        `<line class="shadow-line" x1="${origin.x}" y1="${origin.y}" x2="${anchor.x}" y2="${anchor.y}" />`
      );
    });

    shadowLinesSvg.innerHTML = lines.join('');
  }

  let shadowLinesRaf = 0;
  function scheduleShadowLines() {
    cancelAnimationFrame(shadowLinesRaf);
    shadowLinesRaf = requestAnimationFrame(updateShadowLines);
  }

  if (shadowStage) {
    const silhouetteImg = shadowStage.querySelector('.silhouette img');
    if (silhouetteImg) {
      if (silhouetteImg.complete) scheduleShadowLines();
      else silhouetteImg.addEventListener('load', scheduleShadowLines);
    }
    window.addEventListener('resize', scheduleShadowLines, { passive: true });
    window.addEventListener('load', scheduleShadowLines);
    if (shadowSection) {
      const linesObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) scheduleShadowLines();
        },
        { threshold: 0.1 }
      );
      linesObserver.observe(shadowSection);
    }
    dataCards.forEach((card) => {
      card.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'opacity') scheduleShadowLines();
      });
    });
  }

  // Pola Digital — behavioral prediction panel
  const behaviorPanel = document.getElementById('behavior-panel');
  const behaviorStatus = document.getElementById('behavior-status');
  const behaviorStatusMessages = [
    'MENGANALISIS POLA PENGGUNA...',
    'DATA DIPROSES...',
    'PREFERENSI TERIDENTIFIKASI',
    'MODEL PREDIKTIF DIOPTIMALKAN...',
  ];
  let behaviorStatusIndex = 0;
  let behaviorStatusTimer;

  function animateBehaviorMetrics() {
    if (!behaviorPanel) return;
    behaviorPanel.classList.add('is-active');
    const metrics = behaviorPanel.querySelectorAll('.behavior-metric');
    metrics.forEach((metric, i) => {
      const target = parseInt(metric.dataset.value, 10);
      const pctEl = metric.querySelector('.behavior-metric__pct');
      const fillEl = metric.querySelector('.behavior-metric__fill');
      setTimeout(() => {
        if (fillEl) fillEl.style.width = target + '%';
        if (!pctEl) return;
        let current = 0;
        const tick = setInterval(() => {
          current = Math.min(current + 2, target);
          pctEl.textContent = current + '%';
          if (current >= target) clearInterval(tick);
        }, 35);
      }, prefersReducedMotion ? 0 : 180 + i * 160);
    });
  }

  function cycleBehaviorStatus() {
    if (!behaviorStatus) return;
    behaviorStatus.classList.add('is-fading');
    setTimeout(() => {
      behaviorStatusIndex = (behaviorStatusIndex + 1) % behaviorStatusMessages.length;
      behaviorStatus.textContent = behaviorStatusMessages[behaviorStatusIndex];
      behaviorStatus.classList.remove('is-fading');
    }, 280);
  }

  if (behaviorPanel) {
    let behaviorStarted = false;
    const behaviorObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || behaviorStarted) return;
          behaviorStarted = true;
          animateBehaviorMetrics();
          if (!prefersReducedMotion) {
            behaviorStatusTimer = setInterval(cycleBehaviorStatus, 3200);
          }
        });
      },
      { threshold: 0.32 }
    );
    behaviorObserver.observe(behaviorPanel);
  }

  // Timeline items
  const timelineItems = document.querySelectorAll('.timeline-item');
  const timelineObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.2 }
  );
  timelineItems.forEach((item, i) => {
    item.style.transitionDelay = i * 0.1 + 's';
    timelineObserver.observe(item);
  });

  // Digital footprints on scroll
  const footprints = document.querySelector('.footprints');
  let lastFootprint = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (!footprints || prefersReducedMotion) return;
      const now = Date.now();
      if (now - lastFootprint < 400) return;
      lastFootprint = now;
      const dot = document.createElement('div');
      dot.className = 'footprint-dot';
      dot.style.left = Math.random() * 100 + '%';
      dot.style.bottom = '0';
      footprints.appendChild(dot);
      setTimeout(() => dot.remove(), 3000);
    },
    { passive: true }
  );

  // Quiz
  document.querySelectorAll('.quiz-card').forEach((card) => {
    const answer = card.dataset.answer;
    const resultEl = card.querySelector('.quiz-result');
    card.querySelectorAll('.quiz-actions button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (card.classList.contains('answered')) return;
        const choice = btn.dataset.choice;
        const correct = choice === answer;
        card.classList.add('answered');
        resultEl.hidden = false;
        resultEl.className = 'quiz-result ' + (correct ? 'correct' : 'wrong');
        resultEl.textContent = correct
          ? '✓ Benar. ' + (answer === 'asli' ? 'Informasi dapat diverifikasi melalui sumber resmi.' : 'Konten ini menunjukkan tanda manipulasi atau klaim tanpa dasar.')
          : '✗ Salah. Jawaban yang tepat: ' + (answer === 'asli' ? 'Asli' : 'Manipulasi') + '. Selalu verifikasi sebelum membagikan.';
      });
    });
  });

  // Password strength
  const passwordInput = document.getElementById('password-input');
  const strengthFill = document.getElementById('strength-fill');
  const strengthScore = document.getElementById('strength-score');
  const crackTime = document.getElementById('crack-time');
  const strengthAdvice = document.getElementById('strength-advice');

  const commonPasswords = ['123456', 'password', '12345678', 'qwerty', 'abc123', '111111', 'password1', 'admin', 'letmein', 'welcome'];

  function evaluatePassword(pw) {
    if (!pw) return { score: 0, time: '—', advice: 'Ketik untuk menguji kekuatan kata sandi Anda.', class: '' };

    let score = 0;
    if (pw.length >= 8) score += 15;
    if (pw.length >= 12) score += 15;
    if (pw.length >= 16) score += 10;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 15;
    if (/\d/.test(pw)) score += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) score += 15;
    if (new Set(pw).size > pw.length * 0.6) score += 10;

    const lower = pw.toLowerCase();
    if (commonPasswords.some((c) => lower.includes(c))) score = Math.min(score, 15);

    let time;
    if (score < 25) time = 'kurang dari 1 detik';
    else if (score < 45) time = 'beberapa menit';
    else if (score < 65) time = 'beberapa bulan';
    else if (score < 85) time = 'berabad-abad';
    else time = 'hampir mustahil';

    let advice;
    let cls = '';
    if (score < 30) {
      advice = 'Terlalu lemah. Gunakan frasa panjang dengan karakter campuran.';
      cls = 'weak';
    } else if (score < 60) {
      advice = 'Cukup, tetapi masih bisa diperkuat. Tambahkan panjang dan simbol.';
      cls = 'medium';
    } else {
      advice = 'Kuat. Pastikan unik untuk setiap akun dan aktifkan 2FA.';
      cls = 'strong';
    }

    return { score: Math.min(100, score), time, advice, class: cls };
  }

  if (passwordInput) {
    passwordInput.addEventListener('input', () => {
      const { score, time, advice, class: cls } = evaluatePassword(passwordInput.value);
      strengthFill.style.width = score + '%';
      strengthFill.className = 'strength-fill ' + cls;
      strengthScore.textContent = score;
      crackTime.textContent = time;
      strengthAdvice.textContent = advice;
    });
  }

  // Infinite feed
  const feedItems = [
    'berita yang membuat marah',
    'tubuh ideal yang difilter',
    'kehidupan orang yang dikurasi',
    'tren tarian 9 detik',
    'iklan yang menebak isi kepalamu',
    'drama selebriti yang tak kau kenal',
    'rekomendasi yang tahu rasa bosanmu',
    'video lucu pemecah konsentrasi',
    'headline provokatif tanpa konteks',
    'endorsement yang menyamar percakapan',
    'konten yang kamu tonton dua kali',
    'thread panjang penuh klaim',
  ];

  const infiniteFeed = document.getElementById('infinite-feed');
  if (infiniteFeed) {
    const buildFeed = () => {
      let html = '';
      for (let r = 0; r < 2; r++) {
        feedItems.forEach((title) => {
          const mins = Math.floor(Math.random() * 45) + 5;
          const secs = Math.floor(Math.random() * 9) + 1;
          html += '<div class="feed-item"><span>' + title + '</span><span>' + mins + ' mnt · disarankan · +' + secs + 's</span></div>';
        });
      }
      infiniteFeed.innerHTML = html;
    };
    buildFeed();
  }

  // Final section glitch on scroll
  const finalSection = document.querySelector('.section-final');
  if (finalSection && !prefersReducedMotion) {
    const finalObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            finalSection.classList.add('glitching');
            setTimeout(() => finalSection.classList.remove('glitching'), 2000);
          }
        });
      },
      { threshold: 0.5 }
    );
    finalObserver.observe(finalSection);
  }

  // Nav background on scroll
  const nav = document.querySelector('.nav');
  window.addEventListener(
    'scroll',
    () => {
      if (!nav) return;
      nav.style.boxShadow = window.scrollY > 50 ? '0 4px 30px rgba(42,42,42,0.06)' : 'none';
    },
    { passive: true }
  );

  // Tombol kembali ke hero (section atas)
  const ctaBackTop = document.getElementById('cta-back-top');
  if (ctaBackTop) {
    ctaBackTop.addEventListener('click', (e) => {
      const hero = document.getElementById('hero');
      if (!hero) return;
      e.preventDefault();
      hero.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }
})();
